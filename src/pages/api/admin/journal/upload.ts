import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { isValidUuid, validateImageUpload } from '../../../../lib/request';
import { cleanupUnusedStorageObject, resolveMediaUrl, STORAGE_BUCKET } from '../../../../lib/supabase';

const VALID_ROLES = new Set(['cover', 'inline']);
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

  const rawArticleId = String(formData.get('articleId') ?? 'general').trim() || 'general';
  const role = String(formData.get('role') ?? 'cover').trim();
  const file = formData.get('file');

  if (!VALID_ROLES.has(role)) {
    return new Response(JSON.stringify({ error: 'Invalid upload role. Allowed roles: cover, inline.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const isGeneral = rawArticleId === 'general';
  if (!isGeneral && !isValidUuid(rawArticleId)) {
    return new Response(JSON.stringify({ error: 'articleId must be "general" or a valid UUID.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (role === 'cover' && isGeneral) {
    return new Response(JSON.stringify({ error: 'Cover image uploads require a valid article UUID.' }), {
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

  let previousCoverPath: string | null = null;
  if (!isGeneral) {
    const { data: articleRow, error: articleErr } = await auth.supabase
      .from('journal_articles')
      .select('id, cover_image_path')
      .eq('id', rawArticleId)
      .maybeSingle();

    if (articleErr) {
      return new Response(JSON.stringify({ error: 'Unable to verify target journal article.' }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }

    if (!articleRow) {
      return new Response(JSON.stringify({ error: 'Target journal article not found.' }), {
        status: 404,
        headers: JSON_HEADERS,
      });
    }

    previousCoverPath = articleRow.cover_image_path ?? null;
  }

  const storagePath = `journal/${rawArticleId}/${Date.now()}-${validatedFile.safeName}`;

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
      .from('journal_articles')
      .update({ cover_image_path: storagePath, updated_at: new Date().toISOString() })
      .eq('id', rawArticleId);

    if (updateErr) {
      await auth.supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
      return new Response(JSON.stringify({ error: 'Unable to update article cover image.' }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }

    await cleanupUnusedStorageObject(auth.supabase, previousCoverPath, storagePath);
  }

  return new Response(JSON.stringify({ storagePath, publicUrl }), {
    status: 201,
    headers: JSON_HEADERS,
  });
};
