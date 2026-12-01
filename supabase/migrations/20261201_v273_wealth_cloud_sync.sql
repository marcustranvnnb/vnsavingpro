-- ============================================================================
-- VnSavingPro v2.7.3.3 — Cloud Wealth Sync, Co-op Garden Snapshot & Consent
-- Shared one-time schema migration covering Wave 1–4 (`v2.7.3.x` -> `v2.7.20.x`)
-- Preserves Zero Direct Client Database Access (service_role only).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_wealth_state (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  wealth_trees JSONB NOT NULL DEFAULT '[]'::jsonb,
  island_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  active_passbooks JSONB NOT NULL DEFAULT '[]'::jsonb,
  passbook_archive JSONB NOT NULL DEFAULT '[]'::jsonb,
  fx_portfolio JSONB NOT NULL DEFAULT '{}'::jsonb,
  gold_portfolio JSONB NOT NULL DEFAULT '{}'::jsonb,
  goal_buckets JSONB NOT NULL DEFAULT '[]'::jsonb,
  streak_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  quest_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  sync_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_wealth_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.user_wealth_state FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.user_wealth_state TO service_role;

DROP POLICY IF EXISTS "Service role full access" ON public.user_wealth_state;
CREATE POLICY "Service role full access"
  ON public.user_wealth_state
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

ALTER TABLE public.household_collaborations
  ADD COLUMN IF NOT EXISTS shared_garden_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS consent_accepted_at TIMESTAMPTZ;
