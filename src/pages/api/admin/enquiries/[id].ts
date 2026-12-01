import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import type { EnquiryStatus } from '../../../../types/database';

const VALID_STATUSES: EnquiryStatus[] = ['new', 'contacted', 'in_progress', 'completed'];

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id;
  if (!id) {
    return new Response(JSON.stringify({ error: 'Enquiry ID is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!body.status || !VALID_STATUSES.includes(body.status as EnquiryStatus)) {
    return new Response(JSON.stringify({ error: 'Invalid status value.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { data, error } = await auth.supabase
    .from('contact_enquiries')
    .update({ status: body.status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ enquiry: data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id;
  if (!id) {
    return new Response(JSON.stringify({ error: 'Enquiry ID is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { error } = await auth.supabase.from('contact_enquiries').delete().eq('id', id);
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
