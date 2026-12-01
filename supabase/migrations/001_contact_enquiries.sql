-- Stage 5: Contact Enquiries Table & Restrictive RLS Policies
-- Run this migration once in your Supabase SQL Editor if contact_enquiries does not yet exist.

CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (char_length(trim(email)) BETWEEN 3 AND 160),
  phone TEXT CHECK (phone IS NULL OR char_length(phone) <= 40),
  project_type TEXT CHECK (project_type IS NULL OR char_length(project_type) <= 80),
  location TEXT CHECK (location IS NULL OR char_length(location) <= 120),
  budget TEXT CHECK (budget IS NULL OR char_length(budget) <= 80),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 4000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.contact_enquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_enquiries TO authenticated;

-- Public visitors may submit new enquiries only (cannot read, update, or delete).
DROP POLICY IF EXISTS "Public can submit contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Public can submit contact enquiries"
  ON public.contact_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND char_length(trim(name)) BETWEEN 2 AND 120
    AND char_length(trim(email)) BETWEEN 3 AND 160
    AND char_length(trim(message)) BETWEEN 10 AND 4000
  );

-- Only verified admin users listed in public.admin_users may read, update, or delete enquiries.
DROP POLICY IF EXISTS "Verified admins can read contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Verified admins can read contact enquiries"
  ON public.contact_enquiries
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

DROP POLICY IF EXISTS "Verified admins can update contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Verified admins can update contact enquiries"
  ON public.contact_enquiries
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
  WITH CHECK (status IN ('new', 'contacted', 'in_progress', 'completed'));

DROP POLICY IF EXISTS "Verified admins can delete contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Verified admins can delete contact enquiries"
  ON public.contact_enquiries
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
