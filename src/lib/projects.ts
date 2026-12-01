import { DEMO_PUBLIC_PROJECTS, DEMO_SLUG_SET } from '../data/demoProjects';
import type { ProjectMediaRow, ProjectRow, PublicMediaItem, PublicProject } from '../types/database';
import { createSupabasePublicClient, resolveMediaUrl } from './supabase';

export interface PublicProjectsResult {
  projects: PublicProject[];
  source: 'supabase' | 'demo-fallback';
  error: string | null;
}

export interface PublicProjectDetailResult {
  project: PublicProject | null;
  adjacent: { prev: PublicProject | null; next: PublicProject | null };
  source: 'supabase' | 'demo-fallback';
  error: string | null;
}

function mapMediaRow(row: ProjectMediaRow, fallbackAlt: string): PublicMediaItem {
  return {
    id: row.id,
    storagePath: row.storage_path,
    url: resolveMediaUrl(row.storage_path),
    mediaType: row.media_type ?? 'photo',
    altText: row.alt_text?.trim() || fallbackAlt,
    caption: row.caption?.trim() || '',
    displayOrder: row.display_order ?? 0,
  };
}

function mapProjectRow(row: ProjectRow, mediaRows: ProjectMediaRow[]): PublicProject {
  const isDemo =
    DEMO_SLUG_SET.has(row.slug) ||
    (row.short_description?.includes('Concept / Demo Study') ?? false) ||
    (row.description?.includes('[Concept / Demo Study]') ?? false);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description?.trim() || '',
    description: row.description?.trim() || row.short_description?.trim() || '',
    category: row.category || 'Architecture',
    location: row.location?.trim() || 'Location undisclosed',
    year: row.year !== null && row.year !== undefined ? String(row.year) : '—',
    status: row.status,
    coverImagePath: row.cover_image_path,
    coverImageUrl: resolveMediaUrl(row.cover_image_path),
    coverAltText: `${row.title} — ${row.category} architectural photograph`,
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order ?? 0,
    isDemo,
    media: mediaRows.map((m) => mapMediaRow(m, `${row.title} architectural media`)),
  };
}

/**
 * Fetches published projects from Supabase (`status = 'published'`).
 * Never exposes `draft` or `archived` entries publicly.
 * Falls back cleanly to local demonstration projects when Supabase has zero published rows.
 */
export async function getPublicProjects(): Promise<PublicProjectsResult> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      projects: DEMO_PUBLIC_PROJECTS,
      source: 'demo-fallback',
      error: null,
    };
  }

  try {
    const { data: projectRows, error: projError } = await supabase
      .from('projects')
      .select(
        'id, title, slug, short_description, description, category, location, year, status, cover_image_path, is_featured, display_order, created_at, updated_at, published_at'
      )
      .eq('status', 'published')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (projError) {
      return {
        projects: DEMO_PUBLIC_PROJECTS,
        source: 'demo-fallback',
        error: 'Unable to load live projects right now; displaying demonstration studies.',
      };
    }

    const rows = (projectRows ?? []) as ProjectRow[];
    if (rows.length === 0) {
      return {
        projects: DEMO_PUBLIC_PROJECTS,
        source: 'demo-fallback',
        error: null,
      };
    }

    const projectIds = rows.map((r) => r.id);
    const { data: mediaRows } = await supabase
      .from('project_media')
      .select('id, project_id, storage_path, media_type, alt_text, caption, display_order, created_at')
      .in('project_id', projectIds)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    const mediaByProject = new Map<string, ProjectMediaRow[]>();
    for (const item of (mediaRows ?? []) as ProjectMediaRow[]) {
      const list = mediaByProject.get(item.project_id) ?? [];
      list.push(item);
      mediaByProject.set(item.project_id, list);
    }

    return {
      projects: rows.map((row) => mapProjectRow(row, mediaByProject.get(row.id) ?? [])),
      source: 'supabase',
      error: null,
    };
  } catch {
    return {
      projects: DEMO_PUBLIC_PROJECTS,
      source: 'demo-fallback',
      error: 'Unable to connect to the live project catalogue; displaying demonstration studies.',
    };
  }
}

/**
 * Fetches a single published project by slug.
 * Draft and archived projects in Supabase are strictly excluded (`status = 'published'`).
 */
export async function getPublicProjectBySlug(slug: string): Promise<PublicProjectDetailResult> {
  const { projects, source, error } = await getPublicProjects();
  const index = projects.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return {
      project: null,
      adjacent: { prev: null, next: null },
      source,
      error,
    };
  }

  return {
    project: projects[index],
    adjacent: {
      prev: index > 0 ? projects[index - 1] : null,
      next: index < projects.length - 1 ? projects[index + 1] : null,
    },
    source,
    error,
  };
}

export function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
