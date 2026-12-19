import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { slugifyTitle } from '../../../../lib/projects';
import { isValidUuid } from '../../../../lib/request';
import { cleanupUnusedStorageObject, STORAGE_BUCKET } from '../../../../lib/supabase';
import type { JournalStatus } from '../../../../types/database';

const VALID_STATUSES: JournalStatus[] = ['draft', 'published'];
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' };

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id?.trim();
  if (!isValidUuid(id)) {
    return new Response(JSON.stringify({ error: 'Invalid article ID.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.title !== undefined) {
    const title = String(body.title).trim();
    if (title.length < 2) {
      return new Response(JSON.stringify({ error: 'Title must be at least 2 characters.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
    updates.title = title;
  }

  if (body.slug !== undefined) {
    const slug = slugifyTitle(String(body.slug));
    if (!slug) {
      return new Response(JSON.stringify({ error: 'Valid slug is required.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
    updates.slug = slug;
  }

  if (body.excerpt !== undefined) {
    updates.excerpt = String(body.excerpt).trim() || null;
  }
  if (body.content !== undefined) {
    updates.content = String(body.content).trim();
  }
  if (body.category !== undefined) {
    updates.category = String(body.category).trim() || 'Spatial Thinking';
  }
  if (body.cover_image_path !== undefined) {
    updates.cover_image_path = body.cover_image_path ? String(body.cover_image_path).trim() : null;
  }
  if (body.cover_alt_text !== undefined) {
    updates.cover_alt_text = String(body.cover_alt_text).trim() || null;
  }
  if (body.author !== undefined) {
    updates.author = String(body.author).trim() || 'Roshan Shah';
  }
  if (body.published_date !== undefined) {
    const rawDate = String(body.published_date).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      updates.published_date = rawDate;
    }
  }
  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status as JournalStatus)) {
      return new Response(JSON.stringify({ error: 'Invalid article status.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
    updates.status = body.status;
  }

  let previousCoverPath: string | null = null;
  if (updates.cover_image_path !== undefined) {
    const { data: existingArticle, error: lookupErr } = await auth.supabase
      .from('journal_articles')
      .select('id, cover_image_path')
      .eq('id', id)
      .maybeSingle();

    if (lookupErr) {
      return new Response(JSON.stringify({ error: 'Unable to load existing article.' }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }

    if (!existingArticle) {
      return new Response(JSON.stringify({ error: 'Article not found.' }), {
        status: 404,
        headers: JSON_HEADERS,
      });
    }

    previousCoverPath = existingArticle.cover_image_path ?? null;
  }

  const { data, error } = await auth.supabase
    .from('journal_articles')
    .update(updates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    const statusCode = error.code === '23505' ? 409 : 400;
    return new Response(
      JSON.stringify({
        error: error.code === '23505' ? 'Another article already uses this slug.' : 'Unable to update article.',
      }),
      { status: statusCode, headers: JSON_HEADERS }
    );
  }

  if (!data) {
    return new Response(JSON.stringify({ error: 'Article not found.' }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  }

  if (updates.cover_image_path !== undefined) {
    await cleanupUnusedStorageObject(
      auth.supabase,
      previousCoverPath,
      data.cover_image_path ?? null,
    );
  }

  return new Response(JSON.stringify({ article: data }), { status: 200, headers: JSON_HEADERS });
};

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const id = params.id?.trim();
  if (!isValidUuid(id)) {
    return new Response(JSON.stringify({ error: 'Invalid article ID.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const { data: existing, error: fetchErr } = await auth.supabase
    .from('journal_articles')
    .select('id, cover_image_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr) {
    return new Response(JSON.stringify({ error: 'Unable to look up article.' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  if (!existing) {
    return new Response(JSON.stringify({ error: 'Article not found.' }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  }

  const coverPath = existing.cover_image_path;
  if (
    coverPath &&
    !coverPath.startsWith('/') &&
    !coverPath.startsWith('http://') &&
    !coverPath.startsWith('https://')
  ) {
    await auth.supabase.storage.from(STORAGE_BUCKET).remove([coverPath]);
  }

  const { error } = await auth.supabase.from('journal_articles').delete().eq('id', id);
  if (error) {
    return new Response(JSON.stringify({ error: 'Unable to delete article.' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
};
