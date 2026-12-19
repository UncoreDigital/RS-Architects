import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { isValidUuid, validateImageUpload } from '../../../../lib/request';
import { cleanupUnusedStorageObject, resolveMediaUrl, STORAGE_BUCKET } from '../../../../lib/supabase';
import type { MediaType } from '../../../../types/database';

const VALID_MEDIA_TYPES: MediaType[] = ['photo', 'render', 'drawing', 'other'];
const VALID_ROLES = new Set(['cover', 'gallery']);
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' };

export const POST: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return new Response(JSON.stringify({ error: 'Expected multipart/form-data payload.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const rawProjectId = String(formData.get('projectId') ?? '').trim();
  const role = String(formData.get('role') ?? 'gallery').trim();
  const file = formData.get('file');

  if (!isValidUuid(rawProjectId)) {
    return new Response(JSON.stringify({ error: 'A valid projectId UUID is required.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }
  const projectId = rawProjectId;

  if (!VALID_ROLES.has(role)) {
    return new Response(JSON.stringify({ error: 'Invalid upload role. Allowed roles: cover, gallery.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const validatedFile = await validateImageUpload(file);
  if (!validatedFile.ok) {
    return new Response(JSON.stringify({ error: validatedFile.error }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const { data: projectRow, error: projectErr } = await auth.supabase
    .from('projects')
    .select('id, cover_image_path')
    .eq('id', projectId)
    .maybeSingle();

  if (projectErr) {
    return new Response(JSON.stringify({ error: 'Unable to verify target project.' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  if (!projectRow) {
    return new Response(JSON.stringify({ error: 'Target project not found.' }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  }

  const storagePath = `projects/${projectId}/${Date.now()}-${validatedFile.safeName}`;

  const { error: uploadError } = await auth.supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, validatedFile.buffer, {
      contentType: validatedFile.contentType,
      upsert: false,
    });

  if (uploadError) {
    return new Response(JSON.stringify({ error: 'Storage upload failed.' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  const publicUrl = resolveMediaUrl(storagePath);

  if (role === 'cover') {
    const { error: updateErr } = await auth.supabase
      .from('projects')
      .update({ cover_image_path: storagePath, updated_at: new Date().toISOString() })
      .eq('id', projectId);

    if (updateErr) {
      await auth.supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
      return new Response(JSON.stringify({ error: 'Unable to update project cover image.' }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }

    await cleanupUnusedStorageObject(auth.supabase, projectRow.cover_image_path, storagePath);

    return new Response(JSON.stringify({ storagePath, publicUrl }), {
      status: 201,
      headers: JSON_HEADERS,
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
    return new Response(JSON.stringify({ error: 'Unable to save gallery media record.' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  return new Response(JSON.stringify({ media: insertedMedia, publicUrl }), {
    status: 201,
    headers: JSON_HEADERS,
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
      headers: JSON_HEADERS,
    });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  for (const item of items) {
    if (!item || !isValidUuid(item.id)) {
      return new Response(JSON.stringify({ error: 'Each media item requires a valid UUID id.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
  }

  for (const item of items) {
    const itemId = item.id.trim();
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
      const { error } = await auth.supabase.from('project_media').update(updates).eq('id', itemId);
      if (error) {
        return new Response(JSON.stringify({ error: 'Unable to update media metadata.' }), {
          status: 400,
          headers: JSON_HEADERS,
        });
      }
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};
