import fs from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { DEMO_PROJECTS_SEED } from '../../../data/demoProjects';
import { requireAdminApi } from '../../../lib/auth';
import { STORAGE_BUCKET } from '../../../lib/supabase';

async function loadLocalAssetBytes(localPublicPath: string, requestUrl: string): Promise<Uint8Array> {
  const normalized = localPublicPath.startsWith('/') ? localPublicPath.slice(1) : localPublicPath;
  const fsPath = path.join(process.cwd(), 'public', normalized);

  try {
    const fileBuf = await fs.readFile(fsPath);
    return new Uint8Array(fileBuf);
  } catch {
    const assetUrl = new URL(localPublicPath, requestUrl);
    const res = await fetch(assetUrl);
    if (!res.ok) {
      throw new Error(`Unable to load local demo asset: ${localPublicPath}`);
    }
    return new Uint8Array(await res.arrayBuffer());
  }
}

export const POST: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const isProd = Boolean(import.meta.env?.PROD) || process.env.NODE_ENV === 'production';
  if (isProd) {
    return new Response(JSON.stringify({ error: 'Demo seeding is disabled in production.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
    });
  }

  const { data: existingRows, error: existingErr } = await auth.supabase
    .from('projects')
    .select('id, slug');

  if (existingErr) {
    console.error('[RS Architects /api/admin/seed-demo POST] Database lookup error:', existingErr.code || 'UNKNOWN');
    return new Response(JSON.stringify({ error: 'Unable to check existing projects.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
    });
  }

  const existingSlugs = new Set((existingRows ?? []).map((r) => r.slug));
  let created = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const seed of DEMO_PROJECTS_SEED) {
    if (existingSlugs.has(seed.slug)) {
      skipped += 1;
      continue;
    }

    try {
      const coverStoragePath = `demo/${seed.slug}/${seed.coverStorageFileName}`;
      const coverBytes = await loadLocalAssetBytes(seed.coverLocalPath, request.url);

      const { error: coverUploadErr } = await auth.supabase.storage
        .from(STORAGE_BUCKET)
        .upload(coverStoragePath, coverBytes, { contentType: 'image/jpeg', upsert: true });

      if (coverUploadErr) {
        errors.push(`${seed.slug} cover upload: ${coverUploadErr.message}`);
        continue;
      }

      const nowIso = new Date().toISOString();
      const { data: insertedProj, error: projErr } = await auth.supabase
        .from('projects')
        .insert({
          title: seed.title,
          slug: seed.slug,
          short_description: seed.shortDescription,
          description: seed.description,
          category: seed.category,
          location: seed.location,
          year: seed.year,
          status: 'published',
          cover_image_path: coverStoragePath,
          is_featured: seed.isFeatured,
          display_order: seed.displayOrder,
          published_at: nowIso,
          updated_at: nowIso,
        })
        .select('id')
        .single();

      if (projErr || !insertedProj) {
        errors.push(`${seed.slug} insert: ${projErr?.message ?? 'Unknown error'}`);
        continue;
      }

      for (const item of seed.gallery) {
        const mediaPath = `demo/${seed.slug}/${item.storageFileName}`;
        const mediaBytes = await loadLocalAssetBytes(item.localPublicPath, request.url);

        const { error: mediaUploadErr } = await auth.supabase.storage
          .from(STORAGE_BUCKET)
          .upload(mediaPath, mediaBytes, { contentType: 'image/jpeg', upsert: true });

        if (mediaUploadErr) {
          errors.push(`${seed.slug} (${item.storageFileName}): ${mediaUploadErr.message}`);
          continue;
        }

        const { error: mediaRowErr } = await auth.supabase.from('project_media').insert({
          project_id: insertedProj.id,
          storage_path: mediaPath,
          media_type: item.mediaType,
          alt_text: item.altText,
          caption: item.caption,
          display_order: item.displayOrder,
        });

        if (mediaRowErr) {
          errors.push(`${seed.slug} media row: ${mediaRowErr.message}`);
        }
      }

      created += 1;
    } catch (err) {
      errors.push(`${seed.slug}: ${err instanceof Error ? err.message : 'Unexpected error'}`);
    }
  }

  return new Response(JSON.stringify({ created, skipped, errors }), {
    status: errors.length > 0 && created === 0 ? 500 : 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};
