import type { APIRoute } from 'astro';
import { createSupabaseServerClient, hasSupabaseConfig } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies }) => {
  const responseHeaders = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
  });

  if (hasSupabaseConfig()) {
    const supabase = createSupabaseServerClient(request, cookies, responseHeaders);
    await supabase.auth.signOut();
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: responseHeaders,
  });
};
