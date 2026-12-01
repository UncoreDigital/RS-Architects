import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { STORAGE_BUCKET } from '../../../../lib/supabase';

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id;
  if (!id) {
    return new Response(JSON.stringify({ error: 'Media ID is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { data: row, error: fetchErr } = await auth.supabase
    .from('project_media')
    .select('id, storage_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr) {
    return new Response(JSON.stringify({ error: fetchErr.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (row?.storage_path && !row.storage_path.startsWith('/') && !row.storage_path.startsWith('http')) {
    await auth.supabase.storage.from(STORAGE_BUCKET).remove([row.storage_path]);
  }

  const { error: deleteErr } = await auth.supabase.from('project_media').delete().eq('id', id);
  if (deleteErr) {
    return new Response(JSON.stringify({ error: deleteErr.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};
