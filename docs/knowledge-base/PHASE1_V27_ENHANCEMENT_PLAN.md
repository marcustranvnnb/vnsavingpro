# VnSavingPro — Complete Re-Sequenced `v2.7` Enhancement Plan (`v2.7.3.0` → `v2.7.20.0`)

> **Baseline Architecture**: `v2.7.2.0` (Living Wealth OS · Zero Direct Client DB Access · Defense-in-Depth `10/12` Vercel Free-Tier Functions · 63 Sky Island Assets · 8 Tree Stages · Houses Lv.1–5 · Demo Account)
> **Execution Priority (Updated 2026-12-01)**:
> - **Priority Wave 1 (`v2.7.3.0` → `v2.7.3.5`)**: **Vietnam 2026 Legal & Cybersecurity Compliance (L1–L3)** + **Cloud Wealth Sync Foundation**
> - **Priority Wave 2 (`v2.7.4.0` → `v2.7.4.5`)**: **Vietnam Bank Liquidated Assets Dashboard (`/assets`) & Legal L4** *(Promoted from old `v2.7.14.x`; Big4 comparison dropped for this phase)*
> - **Wave 3 (`v2.7.5.x` → `v2.7.13.x`)**: **Auto Cloud Sync (Sky Island, Passbooks, FX), Passbooks v2, Alerts, Multi-Goal & Co-op Sky Island**
> - **Wave 4 (`v2.7.14.x` → `v2.7.20.x`)**: **Gold 9999/SJC, Safe-Asset Mix, Tet Bonus Tax 2026, PWA, Privacy Share Card, Advisor Brief & `v2.7` Graduation**
> **Micro-Versioning Rule**: Every major feature release (`v2.7.X.0`) rolls out via incremental build sub-versions (`v2.7.X.0` → `v2.7.X.N`) using `node scripts/bump-version.js patch` (for `.0`) and `node scripts/bump-version.js build` (for `.1..N`).
> **Standing Invariants**:
> 1. **Vercel Hobby Cap**: Stay strictly at **`10 / 12` Vercel Functions** (`/assets` uses GitHub Actions static scraped JSON `src/data/scraped/bank-assets.json`, zero extra serverless files; Cloud Sync & Account Deletion extend `/api/ecosystem`, `/api/collaborations`, `/api/fx`, and `/api/calculate`).
> 2. **Zero Direct DB Access**: All new tables & columns strictly `service_role`-only (`REVOKE ALL FROM PUBLIC, anon, authenticated` + RLS enabled), exposed solely via `/api/*` with `applyApiSecurityHeaders`, `isTrustedOrigin`, and Bearer JWT auth.
> 3. **Guest & Demo Parity**: Guest `localStorage` (`cryptoStorage`) and 1-Click Demo (`demo@vnsavingpro.vn`) continue working 100% locally without login, cloud writes, or account deletion risk.
> 4. **Vietnam 2026 Legal Hygiene & Trilingual UI**: Every feature complies with Law `91/2025/QH15` & Decree `356/2025/NĐ-CP` (strict opt-in, Zero PII leakage, Right to Erasure), Auction Law `37/2024/QH15`, Decree `147/2024/NĐ-CP` (zero user comments on `/assets`), uses `tx(vi, en, ja)`, formatting helpers in `src/utils/format.js`, and primitives in `src/components/ui.jsx`.

---

## 1. Re-Sequenced 18-Release Master Map (`v2.7.3.0` → `v2.7.20.0`)

### Priority Wave 1 & Wave 2 — Legal Foundation, Cloud Sync Core & Bank Liquidated Assets (`v2.7.3.x` → `v2.7.4.x`)

| # | Version | Release Title | Micro-Builds | Primary Modules Touched | Core Deliverable |
| :-: | :---: | :--- | :---: | :--- | :--- |
| **1** | **`v2.7.3.x`** *(Priority 1)* | **Legal Compliance (L1–L3) & Cloud Wealth Sync Foundation** | `.0` → `.5` | `cookieManager.js`, `CicLoanSimulator.jsx`, `Legal.jsx`, `Layout.jsx`, `Profile.jsx`, `AuthModal.jsx`, `supabase/migrations/`, `ecosystem.js`, `cryptoStorage.js`, `wealthCloudSync.js`, `politeFetch.js` | Strict opt-in cookies, Law `91/2025/QH15` update, `/legal` center, Right to Erasure (`delete_account`), explicit consent, SQL migration, `wealth_sync` API, `ISLAND_CONFIG_STATE`, & `politeFetch` guard |
| **2** | **`v2.7.4.x`** *(Priority 2)* | **Vietnam Bank Liquidated Assets Dashboard (`/assets` — BIDV, Agribank, VietinBank, MB AMC)** | `.0` → `.5` | `assetPiiScrubber.js`, `scrape-{bamc,agribankamc,vietinbankamc,mbamc,bank-assets}.js`, `.github/workflows/sync-bank-assets.yml`, `src/pages/BankAssets.jsx`, `tools.js`, `App.jsx` | PII-scrubbed bank collateral & debt liquidation directory linking out directly to official AMC portals, Law `37/2024/QH15` checklist, & 1-click bridges to `/plan` & `/cic` *(0 extra Vercel functions; replaces Big4)* |

### Wave 3 — Multi-Device Cloud Sync, Passbooks v2, Multi-Goal & Co-op Sky Island (`v2.7.5.x` → `v2.7.13.x`)

| # | Version | Release Title | Micro-Builds | Primary Modules Touched | Core Deliverable |
| :-: | :---: | :--- | :---: | :--- | :--- |
| **3** | `v2.7.5.x` | **Auto Multi-Device Sync: Sky Island 2.5D & 8-Stage Trees** | `.0` → `.4` | `IsometricSkyIsland.jsx`, `WealthTreeGarden.jsx`, `AuthContext.jsx` | Auto-sync `/garden` trees + houses + 12 plots across devices, HUD Sync Pill, & 3-way Conflict Resolver modal |
| **4** | `v2.7.6.x` | **Auto Cloud Sync: Real Passbooks & FX Portfolio + 1-Click Restore** | `.0` → `.2` | `ActivePassbooksTracker.jsx`, `FxManager.jsx`, `DataModal.jsx` | Cloud sync for real passbooks & FX holdings + 1-click Cloud Restore with per-module sync timestamps |
| **5** | `v2.7.7.x` | **Real Passbooks Tracker v2: Edit, TT14 1-Click Rollover & Archive** | `.0` → `.3` | `ActivePassbooksTracker.jsx`, `cryptoStorage.js`, `apiClient.js` | In-place passbook editor, 1-click maturity rollover (compound or withdraw interest at live rates), & Archived passbooks ledger |
| **6** | `v2.7.8.x` | **Smart Maturity Alerts & Monthly Saving Reminder Center** | `.0` → `.2` | `MaturityAlertBanner.jsx`, `Layout.jsx`, `Profile.jsx`, `Garden.jsx`, `ActivePassbooksTracker.jsx` | `<=7d` maturity alerts + `>30d` unwatered tree nudge + recurring monthly `.ics` deposit reminder |
| **7** | `v2.7.9.x` | **2-Way Passbook ↔ Wealth Tree Auto-Link & House Evolution** | `.0` → `.2` | `ActivePassbooksTracker.jsx`, `WealthTreeGarden.jsx`, `IsometricSkyIsland.jsx` | `linkedTreeId` binding + `syncedPassbookIds` dedup + 1-click "Water Tree with This Passbook" burst & automatic House unlock check |
| **8** | `v2.7.10.x` | **Multi-Goal Parallel Buckets in `/plan` → Batch Seed on Island** | `.0` → `.2` | `Planner.jsx`, `apiClient.js`, `WealthTreeGarden.jsx` | 2–5 parallel goal buckets (100% split check) + 1-click batch seed onto Sky Island plots matching native species |
| **9** | `v2.7.11.x` | **Couple & Family Co-op Sky Island — Part 1: Shared Island Space** | `.0` → `.2` | `api/collaborations.js`, `IsometricSkyIsland.jsx`, `Garden.jsx` | `sync_garden` RBAC action (`viewer` blocked `403`) + Personal ↔ Shared Island switcher on Sky Island HUD |
| **10** | `v2.7.12.x` | **Couple & Family Co-op Sky Island — Part 2: Activity Feed & Split Ratio** | `.0` → `.2` | `IsometricSkyIsland.jsx`, `WealthTreeGarden.jsx`, `HouseholdInsightsCard.jsx`, `api/collaborations.js` | Named co-op watering feed (`<=30`) + actual Partner 1 vs. Partner 2 contribution bar vs. `/plan` target ratio + household badges |
| **11** | `v2.7.13.x` | **Monthly Saving Streak, Net Worth Timeline Chart & Automated Test Suite** | `.0` → `.2` | `Profile.jsx`, `Garden.jsx`, `tests/phase1-v27-suite.test.mjs`, `ARCHITECTURE.md` | Saving Streak counter + Net Worth Timeline chart + consolidated security, `/assets` & Wave 1–3 regression tests |

### Wave 4 — Gold 9999, Safe-Asset Mix, Tet Bonus Tax, PWA, Share Card, Advisor Brief & Graduation (`v2.7.14.x` → `v2.7.20.x`)

| # | Version | Release Title | Micro-Builds | Primary Modules Touched | Core Deliverable |
| :-: | :---: | :--- | :---: | :--- | :--- |
| **12** | `v2.7.14.x` | **Gold 9999 & SJC Basket (`/fx` + `360° Net Worth`)** | `.0` → `.2` | `api/fx.js`, `api/_lib/fxCalculator.js`, `FxManager.jsx`, `UnifiedNetWorthCard.jsx`, `cryptoStorage.js` | Gold 9999/SJC reference pricing (`?include=gold`), chỉ/lượng P&L tracker, Cloud Sync (`gold_portfolio`), & Gold slice in 360° Net Worth |
| **13** | `v2.7.15.x` | **Safe-Asset Mix Simulator (`/plan`)** | `.0` → `.1` | `api/calculate.js`, `api/_lib/calculator.js`, `Planner.jsx`, `GrowthChart.jsx` | Blend **Term Deposits + Gold + FX** allocation in `/plan` showing real Fisher inflation-adjusted curve vs. 100% VND baseline |
| **14** | `v2.7.16.x` | **13th-Month Salary, Tet Bonus & Annual 2026 PIT Reconciliation (`/salary`)** | `.0` → `.1` | `api/_lib/salaryVietnam.js`, `api/calculate.js`, `SalaryInsurance.jsx` | Tet bonus tax withholding & year-end 2026 PIT settlement estimator (`NQ 110/2025` & `Luật 109/2025`) + 1-click plant/water bonus |
| **15** | `v2.7.17.x` | **Installable PWA & Offline Sky Island Asset Cache** | `.0` → `.2` | `public/manifest.webmanifest`, `public/sw.js`, `index.html`, `src/main.jsx`, `vercel.json` | Home-screen installability on iOS/Android, cache-first for 63 `public/assets/garden/*` sprites, & strict network-only `/api/*` |
| **16** | `v2.7.18.x` | **Privacy-Safe Sky Island & Milestone Share Card** | `.0` → `.1` | `src/components/ShareAchievementModal.jsx`, `Garden.jsx`, `Profile.jsx` | High-res Canvas PNG generator (`1080×1350` & `1200×630`) showcasing Island, House Tier, Fruit & Health Score with **hidden VND by default** |
| **17** | `v2.7.19.x` | **1-Click Anonymous Financial Brief & 7-Day Advisor Token (`/ecosystem`)** | `.0` → `.1` | `api/ecosystem.js`, `Ecosystem.jsx`, `Profile.jsx`, `CicLoanSimulator.jsx` | PII-stripped **Law `91/2025/QH15`** snapshot (`/plan` + `/cic` + `360° Net Worth`) + revocable 7-day read-only share token & Action Plan Checklist |
| **18** | `v2.7.20.x` | **Branch `v2.7` Graduation: Miu Vang Monthly Quests, Refactor & CI Gate** | `.0` → `.2` | `WealthTreeGarden.jsx`, `src/components/planner/*`, `api/_lib/ecosystem/*`, `.github/workflows/ci-quality-gate.yml` | Monthly discipline quests unlocking island decor with 3D Miu Vang, modular split of large files & automated CI test gate before `v2.8.0.0` |

### Shifted Next Major Line (`v2.8.0.0+`)
- **`v2.8.0.0`**: Open Banking / CSV Bank Statement Importer + Multi-Currency Goal Tracks + AI-free Rule-Based Financial Rebalancing Advisor on top of the stabilized `v2.7.20.0` core.

---

## 2. Shared One-Time SQL Migration (Applied Once in `v2.7.3.3`)

File: `supabase/migrations/20261201_v273_wealth_cloud_sync.sql` (mirrored in Section 9 of `supabase/schema.sql`). Including `gold_portfolio`, `quest_state`, `shared_garden_snapshot`, and `consent_accepted_at` in one migration ensures zero further DB DDL changes across `v2.7.3.x` → `v2.7.20.x`.

```sql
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
```

---

## 3. Granular Micro-Version Execution Plan — Priority Wave 1 (`v2.7.3.0` → `v2.7.3.5`)

> Detailed blueprint also documented in [LEGAL_AND_COMPLIANCE_ROADMAP.md](./LEGAL_AND_COMPLIANCE_ROADMAP.md).

### `v2.7.3.0` — Legal L1: Strict Opt-In Cookie & Vietnam 2026 Law `91/2025/QH15` Citation Update
- **Goal**: Enforce Law `91/2025/QH15` + Decree `356/2025/NĐ-CP` (effective `01/01/2026`) default opt-in consent and remove all outdated Decree `13/2023/NĐ-CP` strings.
- **Files & Symbols**:
  - `src/utils/cookieManager.js`: change `isAnalyticsAllowed()` so `consent === null` returns `false` (analytics blocked until explicit consent).
  - `src/pages/CicLoanSimulator.jsx` (`DEFAULT_CIC_LOAN_STATE.privacyNotice` + eyebrow copy) & `api/_lib/cicAndLoanVietnam.js`: replace Decree `13/2023/NĐ-CP` references with **Luật Bảo vệ dữ liệu cá nhân `91/2025/QH15` & Nghị định `356/2025/NĐ-CP`** across `vi`/`en`/`ja`.
- **Verification**: Assert `isAnalyticsAllowed()` returns `false` when `CONSENT_COOKIE` is unset, verify `0` matches of `13/2023` in `src/` & `api/`, and run `npm run build`.

### `v2.7.3.1` — Legal L1.2: Trilingual `/legal` Center & Non-Affiliation Footer
- **Goal**: Publish transparent privacy, disclaimer, bank trademark non-affiliation, and 24–48h Notice-and-Takedown terms accessible site-wide.
- **Files & Symbols**:
  - `src/pages/Legal.jsx` *(new)*: trilingual (`vi`/`en`/`ja`) hub with 3 tabs: **(1) Privacy Policy (`91/2025/QH15` & `NĐ 356/2025`)**, **(2) Terms & Financial Non-Advice Disclaimers**, **(3) Bank Non-Affiliation, Trademarks & Notice-and-Takedown (24–48h)**.
  - `src/tools.js` & `src/App.jsx`: register `/legal` (`aliases: ['/privacy', '/terms']`).
  - `src/components/Layout.jsx`: add `/legal` navigation links and explicit Bank Non-Affiliation statement in Footer.
- **Verification**: Verify `/legal`, `/privacy`, and `/terms` route cleanly to the right tab and confirm Footer links render on both Desktop & Mobile + `npm run build`.

### `v2.7.3.2` — Legal L2: Self-Service Right to Erasure & Explicit Signup Consent
- **Goal**: Give signed-in users real data deletion autonomy (Right to Erasure) and enforce explicit consent before account registration.
- **Files & Symbols**:
  - `api/ecosystem.js`: add `POST /api/ecosystem` (`action: 'delete_account'`, Bearer JWT required, `isTrustedOrigin`, `DELETE /auth/v1/admin/users/:id` via `service_role`, hard block if email is `demo@vnsavingpro.vn`), clearing user records cleanly.
  - `src/pages/Profile.jsx`: add Danger Zone 2-step confirmation `Modal` (*"Xóa tài khoản & toàn bộ dữ liệu Cloud"*).
  - `src/components/AuthModal.jsx`: add required explicit consent checkbox linking to `/legal` during account sign-up and pass consent timestamp.
- **Verification**: Unit test `delete_account` unauthenticated (`401`) and Demo-account protection (`403`), verify signup button remains disabled without consent checked, and `npm run build`.

### `v2.7.3.3` — Cloud Sync Prep 1: One-Time SQL Migration & 6 Hardened Storage Keys
- **Goal**: Establish the shared `service_role`-only Postgres schema and encrypted local keys with legacy Sky Island config migration.
- **Files & Symbols**:
  - `supabase/migrations/20261201_v273_wealth_cloud_sync.sql` & `supabase/schema.sql`: apply Section 2 SQL (`user_wealth_state`, `shared_garden_snapshot`, `profiles.consent_accepted_at`).
  - `src/utils/cryptoStorage.js`: add `ISLAND_CONFIG_STATE`, `PASSBOOK_ARCHIVE_STATE`, `GOLD_PORTFOLIO_STATE`, `GOAL_BUCKETS_STATE`, `STREAK_STATE`, `QUEST_STATE` to `ALLOWED_KEYS` with strict validators, and auto-migrate legacy raw `vnsaving_sky_island_config_v2` once on load.
- **Verification**: Apply migration in Supabase SQL Editor, verify via `supabase_mcp` (`rls_enabled = true`, `client_grants = NONE`), and unit test legacy `vnsaving_sky_island_config_v2` migration.

### `v2.7.3.4` — Cloud Sync Prep 2: Serverless `wealth_sync` API (Optimistic Locking)
- **Goal**: Expose authenticated read/write Cloud Wealth Sync endpoints inside `/api/ecosystem` while staying at `10/12` Vercel functions.
- **Files & Symbols**:
  - `api/ecosystem.js`:
    - `GET /api/ecosystem?resource=wealth_sync` (Bearer required `401`): returns `{ ok: true, state, syncVersion, updatedAt }`.
    - `POST /api/ecosystem` (`action: 'sync_wealth_state'`, Bearer required `401`, `isTrustedOrigin`): validates fields, enforces `<= 64KB` JSON size, compares `expectedVersion` (returns `409 Conflict` with `{ serverState, syncVersion }` unless `forceOverwrite: true`).
- **Verification**: Automated unit tests covering `401` unauth, `> 64KB` size rejection, `409 Conflict` on stale `expectedVersion`, and successful `sync_version` increment.

### `v2.7.3.5` — Cloud Sync Prep 3 & Legal L3: Client Sync Engine + Polite Scraper Guard
- **Goal**: Complete the reusable client merge/debounce sync engine and standardize ethical scraping rules before building `/assets`.
- **Files & Symbols**:
  - `src/utils/wealthCloudSync.js` *(new)*: exports `pullWealthState(token)`, `pushWealthState(token, patch, opts)` (1500ms debounce, Demo-skip), `mergeWealthStates(local, remote)` (union by Tree ID + `Math.max(builtHouseLevel)`), and `getSyncMeta()`.
  - `scripts/_lib/politeFetch.js` *(new)*: shared scraper HTTP helper checking `robots.txt`, sending `User-Agent: VnSavingProBot/2.7 (+https://vnsavingpro.vercel.app/legal)`, and enforcing `>= 2000ms` delay between requests across rate & asset scrapers.
- **Verification**: Unit test `mergeWealthStates` conflict preservation + test `politeFetch` `robots.txt` disallow handling & `2s` throttling.

---

## 4. Granular Micro-Version Execution Plan — Priority Wave 2 (`v2.7.4.0` → `v2.7.4.5`)

> **Vietnam Bank Liquidated Assets Dashboard (`/assets`)**: Curated overview dashboard listing collateral & debt liquidation announcements from **BIDV AMC, Agribank AMC, VietinBank AMC, and MB AMC** with direct outbound links to official bank portals (`0` new Vercel Functions; replaces Big4 comparison).

### `v2.7.4.0` — Data Schema, Legal PII Scrubber & Official AMC Domain Allowlist
- **Goal**: Guarantee every listed asset record is sanitized against PII leakage and locked exclusively to verified bank AMC domains.
- **Files & Symbols**:
  - `src/data/scraped/bank-assets.json` *(new)*: initial structured schema (`items[]`, `bankId`, `assetType`, `province`, `startingPriceVnd`, `auctionDate`, `sourceUrl`, `scrapedAt`, `status`).
  - `scripts/_lib/assetPiiScrubber.js` *(new)*: regex/token scrubber stripping individual debtor/borrower full names (*"ông/bà ..."*), 9/12-digit CCCD/CMND numbers, and personal mobile numbers from scraped titles/snippets, plus strict official domain allowlist (`bamc.com.vn`, `agribankamc.com`, `vietinbankamc.vn`, `mbamc.com.vn`).
- **Verification**: Unit tests confirming debtor names/CCCD/phones are scrubbed cleanly and non-allowlisted URLs are rejected.

### `v2.7.4.1` — Wave 1 Official AMC Scrapers (BIDV AMC & Agribank AMC)
- **Goal**: Reliably parse collateral & debt listings from `bamc.com.vn` and `agribankamc.com` using `politeFetch.js`.
- **Files & Symbols**:
  - `scripts/scrape-bamc.js` *(new)*: fetches BIDV AMC WordPress REST/SSR listings via `politeFetch.js`, explicitly filtering out non-asset vendor notices (*lựa chọn đơn vị thẩm định giá / tổ chức đấu giá / luật sư*), normalizing price & location through `assetPiiScrubber.js`.
  - `scripts/scrape-agribankamc.js` *(new)*: scrapes `agribankamc.com` cleanly separating `/dau-gia-tai-san.html` (`REAL_ESTATE`/`VEHICLE`/`EQUIPMENT`) from `/dau-gia-khoan-no.html` (`DEBT`).
- **Verification**: Dry-run both scrapers against fixtures/live SSR and verify categorized output matches `bank-assets.json` schema.

### `v2.7.4.2` — Wave 2 Official AMC Scrapers (VietinBank AMC & MB AMC) + Auto Workflow
- **Goal**: Complete the 4-AMC coverage and automate periodic updates on GitHub Actions without adding Vercel Serverless Functions.
- **Files & Symbols**:
  - `scripts/scrape-vietinbankamc.js` *(new)* & `scripts/scrape-mbamc.js` *(new)*: parse `vietinbankamc.vn` SSR search listings and `mbamc.com.vn/tai-san` SSR property/vehicle cards via `politeFetch.js` + `assetPiiScrubber.js`.
  - `scripts/scrape-bank-assets.js` *(new)* & `package.json` script `scrape:assets`: merges all 4 AMC outputs, deduplicates by canonical URL, preserves safe fallback on transient network error, and writes `src/data/scraped/bank-assets.json`.
  - `.github/workflows/sync-bank-assets.yml` *(new)*: scheduled GitHub Action (Node 24 LTS) committing `src/data/scraped/bank-assets.json` diffs automatically.
- **Verification**: Run `npm run scrape:assets` and inspect `src/data/scraped/bank-assets.json` counts per AMC (`bamc`, `agribankamc`, `vietinbankamc`, `mbamc`).

### `v2.7.4.3` — Dashboard UI `/assets`: Overview KPIs, Filters & Direct Bank Portal Links
- **Goal**: Deliver a clean, fast, trilingual Bank Liquidated Assets Dashboard linking users straight to bank AMC pages for full details.
- **Files & Symbols**:
  - `src/pages/BankAssets.jsx` *(new)*: built with `Card`, `Badge`, `Chip`, `Stat`, `PageHeader` (`ui.jsx`) and `vnd`, `compact`, `fmt` (`format.js`, `tabular-nums`):
    - Overview KPI cards (total active announcements, by asset type, price brackets, latest sync timestamp).
    - Interactive filters: **Ngân hàng AMC** (`BIDV`, `Agribank`, `VietinBank`, `MB`), **Loại tài sản** (`Bất động sản`, `Phương tiện`, `Khoản nợ`, `Máy móc/Khác`), **Tỉnh/Thành phố**, and **Khoảng giá khởi điểm**.
    - Mandatory reference banner + **1-click external CTA** opening verified `sourceUrl` (`target="_blank" rel="noopener noreferrer"`).
  - `src/tools.js`, `src/App.jsx`, `src/components/Layout.jsx`: add `/assets` route (`aliases: ['/tai-san-thanh-ly', '/liquidation']`) and discoverable navigation entry.
- **Verification**: `npm run build` + verify every rendered card link belongs to allowlisted bank AMC domains and all text uses `tx(vi, en, ja)`.

### `v2.7.4.4` — Ecosystem Bridges (`/plan` + `/cic`) & Law `37/2024/QH15` Auction Checklist
- **Goal**: Connect liquidated asset price discovery directly into personal financial planning while enforcing Decree `147/2024/NĐ-CP` & Auction Law `37/2024/QH15` safeguards.
- **Files & Symbols**:
  - `src/pages/BankAssets.jsx`: add 1-click **"Đưa vào /plan (Tích lũy đối ứng 30%)"** & **"Ước lượng vay tại /cic"** handoff buttons (using existing tool state hydration) + collapsible **Checklist Pháp lý Đấu giá (`Luật 37/2024/QH15`)** (deposit `5–20%`, viewing asset & legal dossier directly at auction org/AMC, no brokerage fees). Zero user comments/reviews to comply with Decree `147/2024/NĐ-CP`.
- **Verification**: Test `/assets` → `/plan` & `/assets` → `/cic` deep-link/state handoffs and confirm zero UGC input forms exist.

### `v2.7.4.5` — Legal L4 Audit, Security Tests & Living Brain Sync
- **Goal**: Lock PII scrubbing, domain allowlisting, and schema invariants under automated tests before moving to Wave 3 (`v2.7.5.x`).
- **Files & Symbols**:
  - Unit tests verifying: `100%` of `bank-assets.json` URLs pass the official 4-AMC domain allowlist, `0` CCCD/phone/personal debtor name patterns remain, fallback merge keeps valid items on partial source failure.
  - `docs/knowledge-base/{INDEX,ARCHITECTURE,REVIEW_CHECKLIST,CHANGELOG_AND_DECISIONS}.md`: complete Wave 2 sync.
- **Verification**: All automated `/assets` + security unit tests pass, `npm run build` passes, `snapshot.ps1` reports `0` unsynced files.

---

## 5. Shifted Specifications Summary — Wave 3 & Wave 4 (`v2.7.5.x` → `v2.7.20.x`)

- **`v2.7.5.x` (`.0`→`.4`) — Auto Sync Đảo Thiên Đường 2.5D & Cây 8 Giai đoạn**: Migrate `IsometricSkyIsland.jsx` to `ISLAND_CONFIG_STATE` (`.0`), auto-pull on login in `AuthContext` (`.1`), debounced push on mutate (`.2`), HUD Sync Status Pill (`.3`), and 3-way Conflict Resolver Modal (`.4`).
- **`v2.7.6.x` (`.0`→`.2`) — Auto Cloud Sync Sổ Thật & Ngoại tệ + 1-Click Restore**: Debounced push for `ActivePassbooksTracker.jsx` (`.0`), `FxManager.jsx` + `vnsaving:wealth-cloud-hydrated` event (`.1`), and **"Khôi phục toàn bộ từ Cloud (1 chạm)"** in `DataModal.jsx` (`.2`).
- **`v2.7.7.x` (`.0`→`.3`) — Real Passbooks Tracker v2**: In-place editor (`.0`), TT14 1-Click Rollover compounding/withdrawing interest at live `useRates()` (`.1`), Archived Passbooks tab in `PASSBOOK_ARCHIVE_STATE` (`.2`), & TT14 math unit tests (`.3`).
- **`v2.7.8.x` (`.0`→`.2`) — Smart Maturity Alerts & Monthly Reminder Center**: `MaturityAlertBanner.jsx` checking `<=7d` maturity & `>30d` unwatered trees (`.0`), badge counts across `Layout.jsx`/`Profile.jsx`/`Garden.jsx` (`.1`), & recurring monthly `RRULE:FREQ=MONTHLY` `.ics` export (`.2`).
- **`v2.7.9.x` (`.0`→`.2`) — 2-Way Passbook ↔ Wealth Tree Auto-Link**: `linkedTreeId` dropdown in Passbook form (`.0`), 1-click **"💧 Tưới cây bằng sổ này"** with `syncedPassbookIds` dedup + delta rollover (`.1`), & burst FX + `computeIslandProgression()` House `Lv.2–5` auto-check (`.2`).
- **`v2.7.10.x` (`.0`→`.2`) — Multi-Goal Parallel Buckets (`/plan`) → Batch Seed**: 2–5 parallel goal split drawer validating `100%` total (`.0`), `batchPlantGoalBuckets()` auto-picking native Vietnamese trees (`.1`), & unlocked plot capacity guard `6→12` (`.2`).
- **`v2.7.11.x` (`.0`→`.2`) — Couple & Family Co-op Sky Island P1**: `POST /api/collaborations` `action: 'sync_garden'` enforcing `viewer` `403` lock & `<= 32KB` cap (`.0`), **Đảo Cá Nhân ↔ Đảo Chung** HUD switcher (`.1`), & read-only lock badge (`.2`).
- **`v2.7.12.x` (`.0`→`.2`) — Couple & Family Co-op Sky Island P2**: `shared_garden_snapshot.activityLog` capped at `<= 30` sanitized events (`.0`), Partner 1 vs. Partner 2 contribution bar vs. `/plan` ratio in `HouseholdInsightsCard.jsx` (`.1`), & 2-Person Milestone Badges (`.2`).
- **`v2.7.13.x` (`.0`→`.2`) — Monthly Saving Streak, Net Worth Timeline & Regression Suite**: `STREAK_STATE` counter (`.0`), lazy Chart.js Net Worth Timeline chart (`.1`), & consolidated `tests/phase1-v27-suite.test.mjs` (`npm test`) + `ARCHITECTURE.md` update (`.2`).
- **`v2.7.14.x` (`.0`→`.2`) — Gold 9999 & SJC Basket (`/fx` + `360° Net Worth`)**: `GET /api/fx?include=gold` benchmark feed (`.0`), Rổ Vàng (chỉ/lượng P&L + `GOLD_PORTFOLIO_STATE` sync) in `FxManager.jsx` (`.1`), & Gold slice in `UnifiedNetWorthCard.jsx` (`.2`).
- **`v2.7.15.x` (`.0`→`.1`) — Safe-Asset Mix Simulator (`/plan`)**: Server-only `assetMix` (`vndSavingsPct` + `goldPct` + `fxPct = 100%`) in `api/_lib/calculator.js` (`.0`), & blended real purchasing-power comparison in `Planner.jsx` + `GrowthChart.jsx` (`.1`).
- **`v2.7.16.x` (`.0`→`.1`) — 13th-Month Salary, Tet Bonus & Annual 2026 PIT Reconciliation (`/salary`)**: Server-only `tet_bonus_reconcile` (`NQ 110/2025` & `Luật 109/2025`) in `api/_lib/salaryVietnam.js` (`.0`), & Tab Thưởng Tết + 1-click `/plan` or `/garden` bonus transfer (`.1`).
- **`v2.7.17.x` (`.0`→`.2`) — Installable PWA & Offline Sky Island Asset Cache**: `manifest.webmanifest` + `<link rel="manifest">` (`.0`), `public/sw.js` caching `public/assets/garden/*` with strict network-only `/api/*` & `supabase.co` (`.1`), & `vercel.json` headers (`.2`).
- **`v2.7.18.x` (`.0`→`.1`) — Privacy-Safe Sky Island & Milestone Share Card**: Client Canvas `1080×1350` & `1200×630` PNG generator with **exact VND masked by default** (`.0`), & `/garden` + `/profile` share modal integration (`.1`).
- **`v2.7.19.x` (`.0`→`.1`) — 1-Click Anonymous Financial Brief (`Law 91/2025/QH15`) & 7-Day Advisor Token**: `create_advisor_brief` / `get_advisor_brief` / `submit_advisor_notes` / `revoke_advisor_brief` in `api/ecosystem.js` using high-entropy 12-char tokens (`.0`), & `/ecosystem` anonymized extractor + `/profile` Action Plan Checklist (`.1`).
- **`v2.7.20.x` (`.0`→`.2`) — Branch `v2.7` Graduation**: Miu Vang Monthly Quests (`QUEST_STATE`) unlocking golden island decor (`.0`), modular split of `src/pages/Planner.jsx` (`src/components/planner/*`) and `api/ecosystem.js` (`api/_lib/ecosystem/*`) (`.1`), & `.github/workflows/ci-quality-gate.yml` (`npm test` + `npm run build`) before `v2.8.0.0` (`.2`).
