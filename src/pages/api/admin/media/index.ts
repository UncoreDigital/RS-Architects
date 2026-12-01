import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { resolveMediaUrl, STORAGE_BUCKET } from '../../../../lib/supabase';
import type { MediaType } from '../../../../types/database';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB limit for Vercel Serverless & web performance
const VALID_MEDIA_TYPES: MediaType[] = ['photo', 'render', 'drawing', 'other'];

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-');
}

export const POST: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return new Response(JSON.stringify({ error: 'Expected multipart/form-data payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const projectId = String(formData.get('projectId') ?? '').trim();
  const role = String(formData.get('role') ?? 'gallery');
  const file = formData.get('file');

  if (!projectId) {
    return new Response(JSON.stringify({ error: 'projectId is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!(file instanceof File) || file.size === 0) {
    return new Response(JSON.stringify({ error: 'Please choose a valid image file.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return new Response(
      JSON.stringify({ error: 'Unsupported file type. Upload JPG, PNG, WebP, or AVIF images.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return new Response(
      JSON.stringify({ error: 'File exceeds the 4 MB upload limit. Please compress and retry.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const safeName = sanitizeFileName(file.name || 'image.jpg');
  const storagePath = `projects/${projectId}/${Date.now()}-${safeName}`;
  const buffer = new Uint8Array(await file.arrayBuffer());

  const { error: uploadError } = await auth.supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return new Response(JSON.stringify({ error: `Storage upload failed: ${uploadError.message}` }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const publicUrl = resolveMediaUrl(storagePath);

  if (role === 'cover') {
    const { error: updateErr } = await auth.supabase
      .from('projects')
      .update({ cover_image_path: storagePath, updated_at: new Date().toISOString() })
      .eq('id', projectId);

    if (updateErr) {
      return new Response(JSON.stringify({ error: updateErr.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ storagePath, publicUrl }), {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
    });
  }

  const rawMediaType = String(formData.get('mediaType') ?? 'photo') as MediaType;
  const mediaType = VALID_MEDIA_TYPES.includes(rawMediaType) ? rawMediaType : 'photo';
  const altText = String(formData.get('altText') ?? '').trim() || null;
  const caption = String(formData.get('caption') ?? '').trim() || null;
  const displayOrder = Number.isFinite(Number(formData.get('displayOrder')))
    ? Number(formData.get('displayOrder'))
    : 0;

  const { data: insertedMedia, error: insertErr } = await auth.supabase
    .from('project_media')
    .insert({
      project_id: projectId,
      storage_path: storagePath,
      media_type: mediaType,
      alt_text: altText,
      caption,
      display_order: displayOrder,
    })
    .select('*')
    .single();

  if (insertErr) {
    await auth.supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    return new Response(JSON.stringify({ error: insertErr.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ media: insertedMedia, publicUrl }), {
    status: 201,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  let body: {
    items?: Array<{
      id: string;
      media_type?: MediaType;
      alt_text?: string | null;
      caption?: string | null;
      display_order?: number;
    }>;
  };

  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const items = body.items ?? [];
  for (const item of items) {
    if (!item.id) continue;
    const updates: Record<string, unknown> = {};
    if (item.media_type && VALID_MEDIA_TYPES.includes(item.media_type)) {
      updates.media_type = item.media_type;
    }
    if (item.alt_text !== undefined) {
      updates.alt_text = item.alt_text ? item.alt_text.trim() : null;
    }
    if (item.caption !== undefined) {
      updates.caption = item.caption ? item.caption.trim() : null;
    }
    if (item.display_order !== undefined && Number.isFinite(Number(item.display_order))) {
      updates.display_order = Number(item.display_order);
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await auth.supabase.from('project_media').update(updates).eq('id', item.id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};
