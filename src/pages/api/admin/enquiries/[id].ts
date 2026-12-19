import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { isValidUuid } from '../../../../lib/request';
import type { EnquiryStatus } from '../../../../types/database';

const VALID_STATUSES: EnquiryStatus[] = ['new', 'contacted', 'in_progress', 'completed'];
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' };

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id?.trim();
  if (!isValidUuid(id)) {
    return new Response(JSON.stringify({ error: 'Invalid enquiry ID.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (!body.status || !VALID_STATUSES.includes(body.status as EnquiryStatus)) {
    return new Response(JSON.stringify({ error: 'Invalid status value.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const { data, error } = await auth.supabase
    .from('contact_enquiries')
    .update({ status: body.status })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    return new Response(JSON.stringify({ error: 'Unable to update enquiry status.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (!data) {
    return new Response(JSON.stringify({ error: 'Enquiry not found.' }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  }

  return new Response(JSON.stringify({ enquiry: data }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id?.trim();
  if (!isValidUuid(id)) {
    return new Response(JSON.stringify({ error: 'Invalid enquiry ID.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const { error } = await auth.supabase.from('contact_enquiries').delete().eq('id', id);
  if (error) {
    return new Response(JSON.stringify({ error: 'Unable to delete enquiry.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};
