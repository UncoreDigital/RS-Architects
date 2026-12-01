-- Newsletter Subscribers Table & Restrictive RLS Policies
-- Run this migration once in your Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE CHECK (char_length(trim(email)) BETWEEN 3 AND 160),
  status TEXT NOT NULL DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'unsubscribed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.newsletter_subscribers TO authenticated;

-- Public visitors may subscribe only (INSERT-only; cannot read, update, or delete).
DROP POLICY IF EXISTS "Public can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Public can subscribe to newsletter"
  ON public.newsletter_subscribers
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'subscribed'
    AND char_length(trim(email)) BETWEEN 3 AND 160
  );

-- Only verified admin users listed in public.admin_users may read, update, or delete subscribers.
DROP POLICY IF EXISTS "Verified admins can read newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Verified admins can read newsletter subscribers"
  ON public.newsletter_subscribers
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

DROP POLICY IF EXISTS "Verified admins can update newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Verified admins can update newsletter subscribers"
  ON public.newsletter_subscribers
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
  WITH CHECK (status IN ('subscribed', 'unsubscribed'));

DROP POLICY IF EXISTS "Verified admins can delete newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Verified admins can delete newsletter subscribers"
  ON public.newsletter_subscribers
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
