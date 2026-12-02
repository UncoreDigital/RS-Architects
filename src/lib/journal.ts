import { JOURNAL_ARTICLES, type JournalArticle } from '../data/journalArticles';
import type { JournalArticleRow, PublicJournalArticle } from '../types/database';
import { createSupabasePublicClient, resolveMediaUrl } from './supabase';

export interface PublicJournalResult {
  articles: PublicJournalArticle[];
  source: 'supabase' | 'static-fallback';
  error: string | null;
}

export interface PublicJournalDetailResult {
  article: PublicJournalArticle | null;
  related: PublicJournalArticle[];
  source: 'supabase' | 'static-fallback';
  error: string | null;
}

export function formatJournalDate(dateValue: string | null | undefined): string {
  if (!dateValue) return '';
  const parsed = new Date(dateValue.includes('T') ? dateValue : `${dateValue}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function calculateReadingMinutesFromText(text: string): number {
  const plain = text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_>`~-]/g, ' ');
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 190));
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSafeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

function formatInlineMarkdown(rawLine: string): string {
  let out = escapeHtml(rawLine);

  // Links: [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
    const safeUrl = sanitizeSafeUrl(url);
    if (!safeUrl) return label;
    const isExternal = /^https?:\/\//i.test(safeUrl);
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safeUrl)}"${attrs}>${label}</a>`;
  });

  // Bold & italic
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

/**
 * Safely converts Markdown-style architectural article content to semantic HTML.
 * All HTML characters are escaped prior to formatting to prevent script injection.
 */
export function renderArticleHtml(markdown: string): string {
  const normalized = (markdown ?? '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return '';

  const blocks = normalized.split(/\n{2,}/);
  const htmlParts: string[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);
    if (lines.length === 0) continue;

    // Single image block: ![alt](url)
    if (lines.length === 1) {
      const imgMatch = lines[0].trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        const alt = escapeHtml(imgMatch[1] || 'Article illustration');
        const safeUrl = sanitizeSafeUrl(imgMatch[2]);
        if (safeUrl) {
          htmlParts.push(
            `<figure class="article-inline-figure"><img src="${escapeHtml(safeUrl)}" alt="${alt}" loading="lazy" decoding="async" />${
              alt && alt !== 'Article illustration' ? `<figcaption>${alt}</figcaption>` : ''
            }</figure>`
          );
          continue;
        }
      }
    }

    // Heading block
    if (lines.length === 1 && lines[0].startsWith('### ')) {
      htmlParts.push(`<h3 class="article-section__subheading">${formatInlineMarkdown(lines[0].slice(4).trim())}</h3>`);
      continue;
    }
    if (lines.length === 1 && lines[0].startsWith('## ')) {
      htmlParts.push(`<h2 class="article-section__heading">${formatInlineMarkdown(lines[0].slice(3).trim())}</h2>`);
      continue;
    }
    if (lines.length === 1 && lines[0].startsWith('# ')) {
      htmlParts.push(`<h2 class="article-section__heading">${formatInlineMarkdown(lines[0].slice(2).trim())}</h2>`);
      continue;
    }

    // Blockquote
    if (lines.every((l) => l.startsWith('> '))) {
      const quoteText = lines.map((l) => formatInlineMarkdown(l.slice(2).trim())).join(' ');
      htmlParts.push(`<blockquote class="article-inline-quote"><p>${quoteText}</p></blockquote>`);
      continue;
    }

    // Unordered list
    if (lines.every((l) => /^[-*]\s+/.test(l))) {
      const items = lines.map((l) => `<li>${formatInlineMarkdown(l.replace(/^[-*]\s+/, '').trim())}</li>`).join('');
      htmlParts.push(`<ul class="article-inline-list">${items}</ul>`);
      continue;
    }

    // Ordered list
    if (lines.every((l) => /^\d+\.\s+/.test(l))) {
      const items = lines.map((l) => `<li>${formatInlineMarkdown(l.replace(/^\d+\.\s+/, '').trim())}</li>`).join('');
      htmlParts.push(`<ol class="article-inline-list article-inline-list--ordered">${items}</ol>`);
      continue;
    }

    // Mixed paragraph lines (may start with a heading line followed by paragraph lines)
    if (lines[0].startsWith('## ') || lines[0].startsWith('### ')) {
      const tag = lines[0].startsWith('### ') ? 'h3' : 'h2';
      const cls = tag === 'h3' ? 'article-section__subheading' : 'article-section__heading';
      const headText = lines[0].replace(/^#{2,3}\s+/, '').trim();
      const restText = lines.slice(1).map((l) => formatInlineMarkdown(l.trim())).join(' ');
      htmlParts.push(`<${tag} class="${cls}">${formatInlineMarkdown(headText)}</${tag}>`);
      if (restText) {
        htmlParts.push(`<p class="article-section__para">${restText}</p>`);
      }
      continue;
    }

    const paraHtml = lines.map((l) => formatInlineMarkdown(l.trim())).join(' ');
    htmlParts.push(`<p class="article-section__para">${paraHtml}</p>`);
  }

  return htmlParts.join('\n');
}

function mapStaticArticle(a: JournalArticle): PublicJournalArticle {
  const html = a.sections
    .map(
      (sec) =>
        `<section class="article-section"><h2 class="article-section__heading">${escapeHtml(sec.heading)}</h2>${sec.paragraphs
          .map((p) => `<p class="article-section__para">${escapeHtml(p)}</p>`)
          .join('')}</section>`
    )
    .join('\n');

  return {
    id: `static-${a.slug}`,
    slug: a.slug,
    title: a.title,
    category: a.category,
    publishedAt: a.publishedAt,
    publishedLabel: a.publishedLabel,
    author: a.author,
    coverImage: a.coverImage,
    coverAlt: a.coverAlt,
    excerpt: a.excerpt,
    contentHtml: html,
    readingMinutes: a.readingMinutes,
    keyTakeaway: a.keyTakeaway,
  };
}

function mapSupabaseArticle(row: JournalArticleRow): PublicJournalArticle {
  const resolvedCover = row.cover_image_path ? resolveMediaUrl(row.cover_image_path) : '/images/demo/studio-atelier.jpg';
  const dateIso = row.published_date || row.created_at.slice(0, 10);
  const fullText = `${row.title} ${row.excerpt ?? ''} ${row.content}`;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category || 'Spatial Thinking',
    publishedAt: dateIso,
    publishedLabel: formatJournalDate(dateIso),
    author: row.author?.trim() || 'Roshan Shah',
    coverImage: resolvedCover,
    coverAlt: row.cover_alt_text?.trim() || `${row.title}, ${row.category || 'Journal'} architectural photograph`,
    excerpt: row.excerpt?.trim() || '',
    contentHtml: renderArticleHtml(row.content),
    readingMinutes: calculateReadingMinutesFromText(fullText),
  };
}

export async function getPublicJournalArticles(): Promise<PublicJournalResult> {
  const fallback = JOURNAL_ARTICLES.map(mapStaticArticle);
  const supabase = createSupabasePublicClient();

  if (!supabase) {
    return { articles: fallback, source: 'static-fallback', error: null };
  }

  try {
    const { data, error } = await supabase
      .from('journal_articles')
      .select(
        'id, title, slug, excerpt, content, category, cover_image_path, cover_alt_text, author, status, published_date, created_at, updated_at'
      )
      .eq('status', 'published')
      .order('published_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      return {
        articles: fallback,
        source: 'static-fallback',
        error: null,
      };
    }

    const rows = (data ?? []) as JournalArticleRow[];
    if (rows.length === 0) {
      // Also check if admin has created any articles at all? No: public anon only sees published.
      // Return empty if Supabase has 0 rows only? Keep initial fallback until CMS articles exist?
      // Wait: if someone publishes a single article, rows.length >= 1 immediately shows live DB articles.
      // If all DB articles are drafts or deleted, fallback only triggers if unconfigured/missing table, OR let's check count cleanly:
      return { articles: fallback, source: 'static-fallback', error: null };
    }

    return {
      articles: rows.map(mapSupabaseArticle),
      source: 'supabase',
      error: null,
    };
  } catch {
    return { articles: fallback, source: 'static-fallback', error: null };
  }
}

export async function getPublicJournalArticleBySlug(slug: string): Promise<PublicJournalDetailResult> {
  const { articles, source, error } = await getPublicJournalArticles();
  const idx = articles.findIndex((a) => a.slug === slug);
  if (idx === -1) {
    return {
      article: null,
      related: [],
      source,
      error,
    };
  }

  return {
    article: articles[idx],
    related: articles.filter((a) => a.slug !== slug).slice(0, 2),
    source,
    error,
  };
}
