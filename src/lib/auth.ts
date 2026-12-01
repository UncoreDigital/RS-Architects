import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';
import type { AdminUserRow } from '../types/database';
import { createSupabaseServerClient, hasSupabaseConfig } from './supabase';

export interface AdminAuthResult {
  authenticated: boolean;
  isAdmin: boolean;
  user: User | null;
  supabase: SupabaseClient | null;
  reason?: string;
}

/**
 * Checks whether a Supabase user row is authorized in `admin_users`.
 * Queries via the user's own authenticated SSR client so RLS policies stay intact.
 */
export async function checkIsAdminUser(supabase: SupabaseClient, user: User): Promise<boolean> {
  const { data, error } = await supabase.from('admin_users').select('*');
  if (error || !data || data.length === 0) {
    return false;
  }

  return (data as AdminUserRow[]).some((row) => {
    const matchesId = row.id === user.id || row.user_id === user.id;
    const matchesEmail =
      typeof row.email === 'string' &&
      typeof user.email === 'string' &&
      row.email.toLowerCase() === user.email.toLowerCase();
    return matchesId || matchesEmail;
  });
}

/**
 * Server-side session & `admin_users` verification using `supabase.auth.getUser()`.
 */
export async function getVerifiedAdminSession(
  request: Request,
  cookies: AstroCookies,
  responseHeaders?: Headers
): Promise<AdminAuthResult> {
  if (!hasSupabaseConfig()) {
    return {
      authenticated: false,
      isAdmin: false,
      user: null,
      supabase: null,
      reason: 'Supabase is not configured.',
    };
  }

  try {
    const supabase = createSupabaseServerClient(request, cookies, responseHeaders);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        authenticated: false,
        isAdmin: false,
        user: null,
        supabase,
        reason: 'Not signed in.',
      };
    }

    const isAdmin = await checkIsAdminUser(supabase, user);

    return {
      authenticated: true,
      isAdmin,
      user,
      supabase,
      reason: isAdmin ? undefined : 'Account is not registered in admin_users.',
    };
  } catch {
    return {
      authenticated: false,
      isAdmin: false,
      user: null,
      supabase: null,
      reason: 'Unable to verify authentication session.',
    };
  }
}

/**
 * Guard helper for `/api/admin/*` routes. Never relies on client-side checks alone.
 */
export async function requireAdminApi(
  request: Request,
  cookies: AstroCookies
): Promise<
  | { ok: true; user: User; supabase: SupabaseClient }
  | { ok: false; response: Response }
> {
  const auth = await getVerifiedAdminSession(request, cookies);

  if (!auth.authenticated || !auth.user || !auth.supabase) {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Authentication required.' }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'private, no-store',
        },
      }),
    };
  }

  if (!auth.isAdmin) {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Admin privileges required.' }), {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'private, no-store',
        },
      }),
    };
  }

  return {
    ok: true,
    user: auth.user,
    supabase: auth.supabase,
  };
}
