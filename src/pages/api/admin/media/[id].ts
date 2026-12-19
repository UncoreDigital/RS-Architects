import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { isValidUuid } from '../../../../lib/request';
import { STORAGE_BUCKET } from '../../../../lib/supabase';

const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' };

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id?.trim();
  if (!isValidUuid(id)) {
    return new Response(JSON.stringify({ error: 'Invalid media ID.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const { data: row, error: fetchErr } = await auth.supabase
    .from('project_media')
    .select('id, storage_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr) {
    return new Response(JSON.stringify({ error: 'Unable to look up media item.' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  if (row?.storage_path && !row.storage_path.startsWith('/') && !row.storage_path.startsWith('http')) {
    await auth.supabase.storage.from(STORAGE_BUCKET).remove([row.storage_path]);
  }

  const { error: deleteErr } = await auth.supabase.from('project_media').delete().eq('id', id);
  if (deleteErr) {
    return new Response(JSON.stringify({ error: 'Unable to delete media item.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};
