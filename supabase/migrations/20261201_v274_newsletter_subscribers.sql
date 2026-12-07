-- ============================================================================
-- VnSavingPro v2.7.4.7 — Newsletter Subscribers (Blog, Bank Rates & Daily AMC Assets)
-- Strictly service_role-only (Zero Direct Client DB Access preserved).
-- Compliant with Personal Data Protection Law 91/2025/QH15 (explicit opt-in & erasure).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  topics TEXT[] NOT NULL DEFAULT ARRAY['blog', 'rates', 'assets']::TEXT[],
  lang TEXT NOT NULL DEFAULT 'vi' CHECK (lang IN ('vi', 'en', 'ja')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unsubscribed')),
  source TEXT NOT NULL DEFAULT 'blog',
  consent_accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribe_token TEXT NOT NULL,
  welcome_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_status
  ON public.newsletter_subscribers (status, updated_at DESC);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.newsletter_subscribers FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.newsletter_subscribers TO service_role;

DROP POLICY IF EXISTS "Service role full access" ON public.newsletter_subscribers;
CREATE POLICY "Service role full access"
  ON public.newsletter_subscribers
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
