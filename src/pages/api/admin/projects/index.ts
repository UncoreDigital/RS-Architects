import type { APIRoute } from 'astro';
import { requireAdminApi } from '../../../../lib/auth';
import { slugifyTitle } from '../../../../lib/projects';
import type { ProjectStatus } from '../../../../types/database';

const VALID_STATUSES: ProjectStatus[] = ['draft', 'published', 'archived'];

export const GET: APIRoute = async ({ request, cookies }) => {
  const auth = await requireAdminApi(request, cookies);
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[RS Architects /api/admin/projects GET] Database error:', error.code || 'UNKNOWN');
    return new Response(JSON.stringify({ error: 'Unable to load projects.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
    });
  }

  return new Response(JSON.stringify({ projects: data ?? [] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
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
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const title = String(body.title ?? '').trim();
  const slug = slugifyTitle(String(body.slug ?? title));
  const category = String(body.category ?? '').trim() || 'Residential';
  const status = VALID_STATUSES.includes(body.status as ProjectStatus)
    ? (body.status as ProjectStatus)
    : 'draft';

  if (!title || !slug) {
    return new Response(JSON.stringify({ error: 'Title and valid slug are required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const yearRaw = body.year !== undefined && body.year !== null && String(body.year).trim() !== ''
    ? Number(body.year)
    : null;
  const displayOrder = Number.isFinite(Number(body.display_order)) ? Number(body.display_order) : 0;

  const nowIso = new Date().toISOString();
  const payload = {
    title,
    slug,
    short_description: String(body.short_description ?? '').trim() || null,
    description: String(body.description ?? '').trim() || null,
    category,
    location: String(body.location ?? '').trim() || null,
    year: yearRaw && Number.isFinite(yearRaw) ? yearRaw : null,
    status,
    cover_image_path: body.cover_image_path ? String(body.cover_image_path).trim() : null,
    is_featured: Boolean(body.is_featured),
    display_order: displayOrder,
    published_at: status === 'published' ? nowIso : null,
    updated_at: nowIso,
  };

  const { data, error } = await auth.supabase.from('projects').insert(payload).select('*').single();

  if (error) {
    const isDuplicate = error.code === '23505';
    const statusCode = isDuplicate ? 409 : 400;
    if (!isDuplicate) {
      console.error('[RS Architects /api/admin/projects POST] Database error:', error.code || 'UNKNOWN');
    }
    return new Response(
      JSON.stringify({
        error: isDuplicate
          ? 'A project with this slug already exists. Please use a unique slug.'
          : 'Unable to create project.',
      }),
      { status: statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' } }
    );
  }

  return new Response(JSON.stringify({ project: data }), {
    status: 201,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};
