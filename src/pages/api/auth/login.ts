import type { APIRoute } from 'astro';
import { checkIsAdminUser } from '../../../lib/auth';
import { createSupabaseServerClient, hasSupabaseConfig } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!hasSupabaseConfig()) {
    return new Response(JSON.stringify({ error: 'Supabase configuration is missing.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { email?: string; password?: string; next?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const email = body.email?.trim() ?? '';
  const password = body.password ?? '';

  if (!email || !password) {
    return new Response(JSON.stringify({ error: 'Email and password are required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const responseHeaders = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
  });

  const supabase = createSupabaseServerClient(request, cookies, responseHeaders);
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    return new Response(JSON.stringify({ error: error?.message || 'Invalid email or password.' }), {
      status: 401,
      headers: responseHeaders,
    });
  }

  const isAdmin = await checkIsAdminUser(supabase, data.user);
  if (!isAdmin) {
    await supabase.auth.signOut();
    return new Response(
      JSON.stringify({
        error: 'Access denied: this authenticated user is not listed in admin_users.',
      }),
      { status: 403, headers: responseHeaders }
    );
  }

  const requestedNext = body.next && body.next.startsWith('/admin') ? body.next : '/admin';

  return new Response(JSON.stringify({ ok: true, redirectTo: requestedNext }), {
    status: 200,
    headers: responseHeaders,
  });
};
