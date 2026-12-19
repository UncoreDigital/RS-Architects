import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';

export const STORAGE_BUCKET = 'project-media';

const getSupabaseConfig = () => {
  const url = import.meta.env.PUBLIC_SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL || '';
  const key =
    import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
  return { url, key };
};

export function hasSupabaseConfig(): boolean {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key);
}

/**
 * Anonymous read-only client for public queries (`projects` where status = 'published').
 */
export function createSupabasePublicClient(): SupabaseClient | null {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Per-request SSR client backed by Astro cookies.
 * Uses only public URL + publishable key; authorization is enforced by Supabase Auth + RLS.
 */
export function createSupabaseServerClient(
  request: Request,
  cookies: AstroCookies,
  responseHeaders?: Headers
): SupabaseClient {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    throw new Error('Supabase public environment variables are not configured.');
  }

  const isProd = import.meta.env.PROD;

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        const parsed = parseCookieHeader(request.headers.get('cookie') ?? '');
        return parsed.map((c) => ({ name: c.name, value: c.value ?? '' }));
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value, options } of cookiesToSet) {
          cookies.set(name, value, {
            path: options.path ?? '/',
            maxAge: options.maxAge,
            expires: options.expires,
            domain: options.domain,
            httpOnly: options.httpOnly ?? true,
            sameSite: (options.sameSite as 'lax' | 'strict' | 'none' | undefined) ?? 'lax',
            secure: options.secure ?? isProd,
          });
        }
        if (responseHeaders && headers) {
          for (const [headerName, headerVal] of Object.entries(headers)) {
            responseHeaders.set(headerName, headerVal);
          }
        }
      },
    },
  });
}

/**
 * Resolves either a local public path (`/images/demo/...`), an external URL,
 * or a Supabase Storage object path inside `project-media`.
 */
export function resolveMediaUrl(storagePath: string | null | undefined): string {
  if (!storagePath) return '/images/demo/hero-poster.jpg';
  if (storagePath.startsWith('/') || storagePath.startsWith('http://') || storagePath.startsWith('https://')) {
    return storagePath;
  }

  const client = createSupabasePublicClient();
  if (!client) return '/images/demo/hero-poster.jpg';

  const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

export function isManagedStoragePath(storagePath: string | null | undefined): storagePath is string {
  if (!storagePath) return false;
  const trimmed = storagePath.trim();
  if (!trimmed) return false;
  return !trimmed.startsWith('/') && !trimmed.startsWith('http://') && !trimmed.startsWith('https://');
}

/**
 * Safely deletes a previously replaced/cleared Storage object only if it is managed in
 * `project-media`, differs from the new path, and is no longer referenced in Postgres.
 * Failures are treated as non-fatal so successful DB updates are never rolled back.
 */
export async function cleanupUnusedStorageObject(
  supabase: SupabaseClient,
  previousPath: string | null | undefined,
  nextPath: string | null | undefined
): Promise<void> {
  if (!isManagedStoragePath(previousPath)) return;
  const oldPath = previousPath.trim();
  if (nextPath && oldPath === nextPath.trim()) return;

  try {
    const [projRef, mediaRef, journalRef] = await Promise.all([
      supabase.from('projects').select('id').eq('cover_image_path', oldPath).limit(1),
      supabase.from('project_media').select('id').eq('storage_path', oldPath).limit(1),
      supabase.from('journal_articles').select('id').eq('cover_image_path', oldPath).limit(1),
    ]);

    if (projRef.error || mediaRef.error || journalRef.error) {
      return;
    }

    const stillReferenced =
      (projRef.data?.length ?? 0) > 0 ||
      (mediaRef.data?.length ?? 0) > 0 ||
      (journalRef.data?.length ?? 0) > 0;

    if (stillReferenced) return;

    await supabase.storage.from(STORAGE_BUCKET).remove([oldPath]);
  } catch {
    // Non-fatal cleanup failure
  }
}
