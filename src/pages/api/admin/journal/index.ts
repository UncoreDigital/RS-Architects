import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { slugifyTitle } from '../../../../lib/projects';
import type { JournalStatus } from '../../../../types/database';

const VALID_STATUSES: JournalStatus[] = ['draft', 'published'];
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' };

export const GET: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('journal_articles')
    .select('*')
    .order('published_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    const isMissing = error.code === 'PGRST205' || error.code === '42P01';
    if (!isMissing) {
      console.error('[RS Architects /api/admin/journal GET] Database error:', error.code || 'UNKNOWN');
    }
    return new Response(
      JSON.stringify({
        error: isMissing
          ? 'The journal_articles table is not initialized yet. Run supabase/migrations/003_journal_articles.sql in Supabase.'
          : 'Unable to load journal articles.',
      }),
      { status: isMissing ? 503 : 500, headers: JSON_HEADERS }
    );
  }

  return new Response(JSON.stringify({ articles: data ?? [] }), { status: 200, headers: JSON_HEADERS });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const title = String(body.title ?? '').trim();
  const slug = slugifyTitle(String(body.slug ?? title));
  const category = String(body.category ?? '').trim() || 'Spatial Thinking';
  const author = String(body.author ?? '').trim() || 'Roshan Shah';
  const status = VALID_STATUSES.includes(body.status as JournalStatus)
    ? (body.status as JournalStatus)
    : 'draft';
  const rawDate = String(body.published_date ?? '').trim();
  const publishedDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
    ? rawDate
    : new Date().toISOString().slice(0, 10);

  if (title.length < 2 || !slug) {
    return new Response(JSON.stringify({ error: 'Article title (min 2 characters) and valid URL slug are required.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const nowIso = new Date().toISOString();
  const payload = {
    title,
    slug,
    excerpt: String(body.excerpt ?? '').trim() || null,
    content: String(body.content ?? '').trim(),
    category,
    cover_image_path: body.cover_image_path ? String(body.cover_image_path).trim() : null,
    cover_alt_text: String(body.cover_alt_text ?? '').trim() || null,
    author,
    status,
    published_date: publishedDate,
    updated_at: nowIso,
  };

  const { data, error } = await auth.supabase.from('journal_articles').insert(payload).select('*').single();

  if (error) {
    const isMissing = error.code === 'PGRST205' || error.code === '42P01';
    const isDuplicate = error.code === '23505';
    const statusCode = isMissing ? 503 : isDuplicate ? 409 : 400;
    if (!isMissing && !isDuplicate) {
      console.error('[RS Architects /api/admin/journal POST] Database error:', error.code || 'UNKNOWN');
    }
    return new Response(
      JSON.stringify({
        error: isMissing
          ? 'The journal_articles table is not initialized yet. Run supabase/migrations/003_journal_articles.sql in Supabase.'
          : isDuplicate
            ? 'An article with this URL slug already exists. Please choose a unique slug.'
            : 'Unable to create journal article.',
      }),
      { status: statusCode, headers: JSON_HEADERS }
    );
  }

  return new Response(JSON.stringify({ article: data }), { status: 201, headers: JSON_HEADERS });
};
