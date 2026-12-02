import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { resolveMediaUrl, STORAGE_BUCKET } from '../../../../lib/supabase';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' };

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
      headers: JSON_HEADERS,
    });
  }

  const articleId = String(formData.get('articleId') ?? 'general').trim() || 'general';
  const role = String(formData.get('role') ?? 'cover');
  const file = formData.get('file');

  if (!(file instanceof File) || file.size === 0) {
    return new Response(JSON.stringify({ error: 'Please choose a valid image file.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return new Response(
      JSON.stringify({ error: 'Unsupported file type. Upload JPG, PNG, WebP, or AVIF images.' }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return new Response(
      JSON.stringify({ error: 'File exceeds the 4 MB upload limit. Please compress and retry.' }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const safeName = sanitizeFileName(file.name || 'article-image.jpg');
  const storagePath = `journal/${articleId}/${Date.now()}-${safeName}`;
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
      headers: JSON_HEADERS,
    });
  }

  const publicUrl = resolveMediaUrl(storagePath);

  if (role === 'cover' && articleId !== 'general') {
    const { error: updateErr } = await auth.supabase
      .from('journal_articles')
      .update({ cover_image_path: storagePath, updated_at: new Date().toISOString() })
      .eq('id', articleId);

    if (updateErr) {
      return new Response(JSON.stringify({ error: updateErr.message }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }
  }

  return new Response(JSON.stringify({ storagePath, publicUrl }), {
    status: 201,
    headers: JSON_HEADERS,
  });
};
