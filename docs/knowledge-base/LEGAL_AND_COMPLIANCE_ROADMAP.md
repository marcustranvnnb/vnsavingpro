# VnSavingPro — Legal & Network Information Security Compliance Roadmap (2026)

> **Last Synced**: 2026-12-01 14:20 (Current: `v2.7.4.5` Legal L1–L4 & Wave 2 `/assets` Complete Locally -> Ready for Batch Push/Deploy under Option B or Priority Wave 3)
> **Objective**: Eliminate legal, privacy, trademark, scraping, and content-licensing risks in Vietnam before scaling multi-device Cloud Sync (`v2.7.3.x`) and launching the Bank Liquidated Assets Dashboard (`/assets` in `v2.7.4.x`).

---

## 1. Vietnam 2026 Statutory & Regulatory Framework

| Regulation | Effective Date | Scope on VnSavingPro | Required Safeguard |
| :--- | :---: | :--- | :--- |
| **Personal Data Protection Law `91/2025/QH15` & Decree `356/2025/NĐ-CP`** *(replaces Decree `13/2023/NĐ-CP`)* | `01/01/2026` | Analytics cookies, user accounts (`profiles`), wealth cloud sync (`user_wealth_state`), CIC/financial briefs, AMC collateral listings | Strict opt-in cookie consent (`false` when `consent === null`), explicit signup consent (`consent_accepted_at`), self-service Right to Erasure (`delete_account`), zero Decree 13 outdated copy, PII scrubbing on scraped collateral notices |
| **Amended Property Auction Law `37/2024/QH15`** | `01/01/2025` | Bank collateral & debt liquidation announcements listed on `/assets` (`dgts.moj.gov.vn` & bank AMC portals) | Clearly distinguish *auction announcements* from direct brokerage, keep auction timelines & conditions on official AMC source portals, surface due-diligence checklist |
| **Decree `147/2024/NĐ-CP`** *(Management, provision & use of Internet services and online information)* | `25/12/2024` | Public reference pages (`/assets`, `/rates`, `/blog`) | **Zero user comments, forums, or UGC threads** on `/assets` or `/rates` so VnSavingPro remains a pure calculation & reference utility rather than a social network or licensed news aggregator |
| **Intellectual Property Law & Bank Trademark Non-Affiliation** | Standing | Digital bank rates (`/rates`), Sky Island/Passbook trackers, bank AMC directory (`/assets`) | Zero copyrighted bank logos in `public/` (text/initials `BankMark` only), prominent non-affiliation disclaimer in Footer & `/legal`, outbound `rel="noopener noreferrer"` links to official bank domains, and a 24–48h Notice-and-Takedown contact channel |

---

## 2. Current Compliance Gaps Identified (Baseline `v2.7.2.0`)

1. **Resolved in `v2.7.3.0`** — *Opt-out Analytics Cookie Default (`src/utils/cookieManager.js:137-141`, `src/components/CookieBanner.jsx`)*: Switched `isAnalyticsAllowed()` to return `false` when `consent === null` and defaulted non-essential toggles to unchecked (`false`).
2. **Resolved in `v2.7.3.0`** — *Outdated Decree `13/2023/NĐ-CP` Citations*: Replaced all references in `src/pages/CicLoanSimulator.jsx` and `api/_lib/cicAndLoanVietnam.js` with **Law `91/2025/QH15` & Decree `356/2025/NĐ-CP`** (effective `01/01/2026`). Only planned `v2.7.19.x` remains to ship under `91/2025/QH15`.
3. **Resolved in `v2.7.3.1`** — *Trilingual `/legal` Center & Non-Affiliation Footer*: Built `src/pages/Legal.jsx` (`/legal`, `/privacy`, `/terms`, `/notice-takedown`) covering Law `91/2025/QH15` rights, financial disclaimers, bank trademark non-affiliation, and 24–48h Notice-and-Takedown channel, linked directly from Footer (`src/components/Layout.jsx`).
4. **Resolved in `v2.7.3.2`–`v2.7.3.3`** — *Self-Service Right to Erasure & Explicit Consent*: Implemented `sbAdminDeleteUser` + `POST /api/ecosystem` (`action: 'delete_account'`), 2-step confirmation modal in `src/pages/Profile.jsx`, unchecked explicit consent checkbox in `src/components/AuthModal.jsx`, and `profiles.consent_accepted_at` column in [20261201_v273_wealth_cloud_sync.sql](../../supabase/migrations/20261201_v273_wealth_cloud_sync.sql). *(Owner to execute SQL once in Supabase SQL Editor.)*
5. **Resolved in `v2.7.3.5`** — *Standardized Scraper Polite-Fetch Controls*: Built [scripts/_lib/politeFetch.js](../../scripts/_lib/politeFetch.js) (`robots.txt` validation, transparent `VnSavingProBot/2.7 (+https://vnsavingpro.vercel.app/legal)` User-Agent, `>= 2000ms` per-host throttle) and wired `fetchHtmlWithRetry` in [scripts/_lib/rateUpdater.js](../../scripts/_lib/rateUpdater.js) across all digital bank scrapers.

---

## 3. Compliance Rollout Waves (L1 -> L4)

### Wave L1 — Privacy Cookie Opt-In, 2026 Law Citations & `/legal` Hub (`v2.7.3.0` -> `v2.7.3.1`)
- [x] **`v2.7.3.0` (Completed 2026-12-01)**:
  - Updated `isAnalyticsAllowed()` in [src/utils/cookieManager.js](../../src/utils/cookieManager.js) so `consent === null` returns `false` (strict opt-in), and defaulted `prefsEnabled`/`analyticsEnabled` to `false` in [src/components/CookieBanner.jsx](../../src/components/CookieBanner.jsx).
  - Replaced all `13/2023` references in [src/pages/CicLoanSimulator.jsx](../../src/pages/CicLoanSimulator.jsx) and [api/_lib/cicAndLoanVietnam.js](../../api/_lib/cicAndLoanVietnam.js) with **Law `91/2025/QH15` & Decree `356/2025/NĐ-CP`** (effective `01/01/2026`).
- [x] **`v2.7.3.1` (Completed 2026-12-01)**:
  - Built trilingual (`vi`/`en`/`ja`) [src/pages/Legal.jsx](../../src/pages/Legal.jsx) accessible via `/legal` (aliases `/privacy`, `/terms`, `/phap-ly`, `/bao-mat`, `/dieu-khoan`, `/notice-takedown`) with 3 tabs: Privacy Policy (`91/2025/QH15` & `NĐ 356/2025`), Terms & Financial Disclaimers, and Bank Non-Affiliation + 24–48h Notice-and-Takedown (`legal@vnsavingpro.vn` + GitHub Issues).
  - Wired routes & reactive `pathname` in [src/tools.js](../../src/tools.js), [src/state.jsx](../../src/state.jsx), & [src/App.jsx](../../src/App.jsx), and added Footer links + bank non-affiliation notice in [src/components/Layout.jsx](../../src/components/Layout.jsx).

### Wave L2 — Right to Erasure & Explicit Signup Consent (`v2.7.3.2` -> `v2.7.3.3`)
- [x] **`v2.7.3.2` (Completed 2026-12-01)**:
  - Implemented `sbAdminDeleteUser(userId)` in [api/_lib/supabase.js](../../api/_lib/supabase.js) and `POST /api/ecosystem` (`action: 'delete_account'`) calling `DELETE /auth/v1/admin/users/:id` via `service_role`, explicitly blocking `demo@vnsavingpro.vn` (`403`) and requiring `confirmText` (`DELETE`).
  - Added 2-step confirmation `<Modal>` + Danger Zone card in [src/pages/Profile.jsx](../../src/pages/Profile.jsx), `deleteAccount()` + signup consent metadata in [src/contexts/AuthContext.jsx](../../src/contexts/AuthContext.jsx), and unchecked explicit consent checkbox linking to `/privacy` & `/terms` in [src/components/AuthModal.jsx](../../src/components/AuthModal.jsx).
- [x] **`v2.7.3.3` (Completed 2026-12-01)**:
  - Created one-time migration [supabase/migrations/20261201_v273_wealth_cloud_sync.sql](../../supabase/migrations/20261201_v273_wealth_cloud_sync.sql) (mirrored in Section 9 of [supabase/schema.sql](../../supabase/schema.sql)) adding `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS consent_accepted_at TIMESTAMPTZ;`, `public.user_wealth_state`, and `household_collaborations.shared_garden_snapshot` strictly `service_role`-only (Zero Direct Client DB Access preserved).
  - Added 6 schema-validated encrypted keys (`ISLAND_CONFIG_STATE`, `PASSBOOK_ARCHIVE_STATE`, `GOLD_PORTFOLIO_STATE`, `GOAL_BUCKETS_STATE`, `STREAK_STATE`, `QUEST_STATE`) + non-destructive `migrateLegacyIslandConfig()` in [src/utils/cryptoStorage.js](../../src/utils/cryptoStorage.js).

### Wave L3 — Polite Scraper Guard (`v2.7.3.5`)
- [x] **`v2.7.3.5` (Completed 2026-12-01)**:
  - Created [scripts/_lib/politeFetch.js](../../scripts/_lib/politeFetch.js) enforcing automatic `robots.txt` disallow checks (`RobotsDisallowedError`), transparent `User-Agent: VnSavingProBot/2.7 (+https://vnsavingpro.vercel.app/legal)`, and `>= 2000ms` per-host rate throttling.
  - Wired `fetchHtmlWithRetry()` in [scripts/_lib/rateUpdater.js](../../scripts/_lib/rateUpdater.js) through `politeFetch()` for all existing bank scrapers and upcoming AMC asset scrapers.

### Wave L4 — Bank Liquidated Assets `/assets` Safeguards (`v2.7.4.0` -> `v2.7.4.5`)
- [x] **Strict PII Scrubber & Official AMC Domain Allowlist (`v2.7.4.0`, Completed 2026-12-01)**: Created [scripts/_lib/assetPiiScrubber.js](../../scripts/_lib/assetPiiScrubber.js) and [src/data/scraped/bank-assets.json](../../src/data/scraped/bank-assets.json) to scrub individual debtor/guarantor names, CCCD/CMND IDs, personal mobile numbers, and emails, exclude vendor procurement notices, and lock HTTPS URLs strictly to `bamc.com.vn`, `agribankamc.com`, `vietinbankamc.vn`, and `mbamc.com.vn`.
- [x] **Zero Brokerage / Zero UGC (`v2.7.4.3` -> `v2.7.4.4`, Completed 2026-12-01)**: Built `/assets` summary dashboard + official AMC outbound links only, implemented `src/utils/assetBridge.js` (`5%–20%` Law `37/2024/QH15` deposit preview + 6-point trilingual due-diligence checklist section & modal in `BankAssets.jsx`, plus 1-click bridges to `/plan` & `/cic`), and strictly prohibited user comment sections (preserving Decree `147/2024/NĐ-CP` exemption).
- [x] **Automated Audit Gate (`v2.7.4.5`, Completed 2026-12-01)**: Created [scripts/audit-bank-assets.js](../../scripts/audit-bank-assets.js) (`npm run audit:assets`) + CI gate in [sync-bank-assets.yml](../../.github/workflows/sync-bank-assets.yml) verifying `100%` of outbound URLs pass the 4-AMC HTTPS domain allowlist, `0` PII patterns / vendor notices / HTML leaks / duplicates appear in `src/data/scraped/bank-assets.json`, `0` UGC forms (`Decree 147/2024`), `0` copyrighted logos in `public/`, `0` outdated Decree `13/2023` citations in runtime files, and `<= 12` Vercel Serverless Functions.
