-- Journal Articles Table & Restrictive RLS Policies
-- Run this migration once in your Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.journal_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 220),
  slug TEXT NOT NULL UNIQUE CHECK (char_length(trim(slug)) BETWEEN 2 AND 200),
  excerpt TEXT,
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Spatial Thinking',
  cover_image_path TEXT,
  cover_alt_text TEXT,
  author TEXT NOT NULL DEFAULT 'Roshan Shah',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_articles_status_date
  ON public.journal_articles (status, published_date DESC, created_at DESC);

ALTER TABLE public.journal_articles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.journal_articles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.journal_articles TO authenticated;

-- Public visitors may read published articles only (drafts are strictly blocked).
DROP POLICY IF EXISTS "Public can read published journal articles" ON public.journal_articles;
CREATE POLICY "Public can read published journal articles"
  ON public.journal_articles
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

-- Verified studio administrators listed in public.admin_users have full control over all articles.
DROP POLICY IF EXISTS "Verified admins can read all journal articles" ON public.journal_articles;
CREATE POLICY "Verified admins can read all journal articles"
  ON public.journal_articles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE (to_jsonb(au)->>'id' = auth.uid()::text)
         OR (to_jsonb(au)->>'user_id' = auth.uid()::text)
         OR (lower(coalesce(to_jsonb(au)->>'email', '')) = lower(coalesce(auth.jwt()->>'email', '')))
    )
  );

DROP POLICY IF EXISTS "Verified admins can create journal articles" ON public.journal_articles;
CREATE POLICY "Verified admins can create journal articles"
  ON public.journal_articles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE (to_jsonb(au)->>'id' = auth.uid()::text)
         OR (to_jsonb(au)->>'user_id' = auth.uid()::text)
         OR (lower(coalesce(to_jsonb(au)->>'email', '')) = lower(coalesce(auth.jwt()->>'email', '')))
    )
  );

DROP POLICY IF EXISTS "Verified admins can update journal articles" ON public.journal_articles;
CREATE POLICY "Verified admins can update journal articles"
  ON public.journal_articles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE (to_jsonb(au)->>'id' = auth.uid()::text)
         OR (to_jsonb(au)->>'user_id' = auth.uid()::text)
         OR (lower(coalesce(to_jsonb(au)->>'email', '')) = lower(coalesce(auth.jwt()->>'email', '')))
    )
  )
  WITH CHECK (
    status IN ('draft', 'published')
    AND EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE (to_jsonb(au)->>'id' = auth.uid()::text)
         OR (to_jsonb(au)->>'user_id' = auth.uid()::text)
         OR (lower(coalesce(to_jsonb(au)->>'email', '')) = lower(coalesce(auth.jwt()->>'email', '')))
    )
  );

DROP POLICY IF EXISTS "Verified admins can delete journal articles" ON public.journal_articles;
CREATE POLICY "Verified admins can delete journal articles"
  ON public.journal_articles
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE (to_jsonb(au)->>'id' = auth.uid()::text)
         OR (to_jsonb(au)->>'user_id' = auth.uid()::text)
         OR (lower(coalesce(to_jsonb(au)->>'email', '')) = lower(coalesce(auth.jwt()->>'email', '')))
    )
  );
