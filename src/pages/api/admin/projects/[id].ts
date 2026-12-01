import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { slugifyTitle } from '../../../../lib/projects';
import { STORAGE_BUCKET } from '../../../../lib/supabase';
import type { ProjectStatus } from '../../../../types/database';

const VALID_STATUSES: ProjectStatus[] = ['draft', 'published', 'archived'];

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id;
  if (!id) {
    return new Response(JSON.stringify({ error: 'Project ID is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.title !== undefined) {
    const title = String(body.title).trim();
    if (!title) {
      return new Response(JSON.stringify({ error: 'Title cannot be empty.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    updates.title = title;
  }

  if (body.slug !== undefined) {
    const slug = slugifyTitle(String(body.slug));
    if (!slug) {
      return new Response(JSON.stringify({ error: 'Slug cannot be empty.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    updates.slug = slug;
  }

  if (body.short_description !== undefined) {
    updates.short_description = String(body.short_description).trim() || null;
  }
  if (body.description !== undefined) {
    updates.description = String(body.description).trim() || null;
  }
  if (body.category !== undefined) {
    updates.category = String(body.category).trim() || 'Residential';
  }
  if (body.location !== undefined) {
    updates.location = String(body.location).trim() || null;
  }
  if (body.year !== undefined) {
    const yr = String(body.year).trim() !== '' ? Number(body.year) : null;
    updates.year = yr && Number.isFinite(yr) ? yr : null;
  }
  if (body.cover_image_path !== undefined) {
    updates.cover_image_path = body.cover_image_path ? String(body.cover_image_path).trim() : null;
  }
  if (body.is_featured !== undefined) {
    updates.is_featured = Boolean(body.is_featured);
  }
  if (body.display_order !== undefined && Number.isFinite(Number(body.display_order))) {
    updates.display_order = Number(body.display_order);
  }
  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status as ProjectStatus)) {
      return new Response(JSON.stringify({ error: 'Invalid project status.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    updates.status = body.status;
    if (body.status === 'published') {
      updates.published_at = new Date().toISOString();
    }
  }

  const { data, error } = await auth.supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    const statusCode = error.code === '23505' ? 409 : 400;
    return new Response(
      JSON.stringify({
        error:
          error.code === '23505'
            ? 'Another project already uses this slug.'
            : error.message,
      }),
      { status: statusCode, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(JSON.stringify({ project: data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id;
  if (!id) {
    return new Response(JSON.stringify({ error: 'Project ID is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { data: projectRow } = await auth.supabase
    .from('projects')
    .select('id, cover_image_path')
    .eq('id', id)
    .maybeSingle();

  const { data: mediaRows } = await auth.supabase
    .from('project_media')
    .select('id, storage_path')
    .eq('project_id', id);

  const storagePaths = [
    projectRow?.cover_image_path,
    ...(mediaRows ?? []).map((m) => m.storage_path),
  ].filter(
    (p): p is string =>
      Boolean(p) && !p!.startsWith('/') && !p!.startsWith('http://') && !p!.startsWith('https://')
  );

  if (storagePaths.length > 0) {
    await auth.supabase.storage.from(STORAGE_BUCKET).remove(Array.from(new Set(storagePaths)));
  }

  await auth.supabase.from('project_media').delete().eq('project_id', id);

  const { error } = await auth.supabase.from('projects').delete().eq('id', id);
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};
