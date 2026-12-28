# VnSavingPro — Living Review Checklist & Technical Backlog

Use this document whenever reviewing the codebase, auditing financial calculations, or providing product/UX feedback. Update item statuses as issues are fixed or new findings emerge.

---

## 0ad. Completed in Version 2.9.0.0 (2026-12-28 — Comprehensive Mobile-First Layout Upgrade)

- [x] Mobile browser chrome & touch ergonomics (`index.html`, `ThemeContext.jsx`, `index.css`): dynamic `<meta name="theme-color">`, `--mobile-dock-offset`, `.mobile-dock-glass`, `.mobile-snap-rail`, `.table-sticky-first`, `.animate-sheet-up`, coarse-pointer `16px` input anti-zoom & `24px` range thumbs, and `sea-light` white-text guard on `#4F7F78`.
- [x] Viewport sync & zero bottom-layer collisions (`DisplayModeContext.jsx`, `App.jsx`, `state.jsx`, `CookieBanner.jsx`): `mobile` `--app-max-width` aligned to `600px`, QA preview frame `430px`, `pb-36` mobile clearance, top-center mobile toast below sticky header, and `CookieBanner` positioned above floating dock with 2-col button grid.
- [x] Shared UI primitives & Mobile Shell (`ui.jsx`, `Layout.jsx`, `LuckyCatMascot.jsx`): `40px`/`44px` mobile touch targets, `Segmented fullWidth`, `Table stickyFirstCol` + swipe hint, sticky-header mobile `Modal`/`Drawer` bottom sheets, contextual mobile `TopNav`, Sea-Breath Floating Glass Dock, 3-Suite grouped `Drawer` sheet, and collapsible mobile `Footer`.
- [x] Dual-Mode Mobile `WorkspaceSplit` & `/cic` fix (`AdaptiveLayout.jsx`, `CicLoanSimulator.jsx`): fixed broken `CicLoanSimulator` prop names, added sticky mobile workspace bar switching between 2-Tab mode (`Thiết lập | Kết quả`) and Scroll mode (`Cuộn dọc`) with Chart.js resize dispatch, inline non-sticky mobile `RunActionFooter`, and 2-way `IntersectionObserver` jump bar.
- [x] Page-level mobile polish (`Home.jsx`, `BankAssets.jsx`, `Rates.jsx`, `IsometricSkyIsland.jsx`): non-truncating 3-KPI hero cards, 1-row Spotlight tabs, snap-rail cards, 2×2 tools & trust grids on Home; horizontal AMC strip + Filter Bottom Drawer on `/assets`; full-width tabs & horizontal tenure strip on `/rates`; horizontal 6-button wooden dock below Sky Island on `/garden`.

## 0ac. Completed in Version 2.8.1.0 (2026-12-24 — Option 1 Bento Command Hub Header & 5-Tier Home)

- [x] Desktop Header decluttered from 13 to 7 touchpoints (`h-16`, `DisplayPrefsPopover` consolidating Theme + Wave Motion + Language + Version, 3-column `MoreMenu` Mega-Menu).
- [x] Home page condensed from 10 sections to 5 focused Bento tiers (~45% shorter): 2-in-1 Hero Workbench (`QuickEstimate` | `BreathingWaveHero`), 3-tab Live Spotlight (`4 AMC` | `Rates` | `Blog`), unified Household Mode + 4 tailored tools + expandable all-tools drawer, balanced Newsletter + Community row, and 1-row Trust/Legal strip.
- [x] Preserved 100% of `v2.8.0.0` "Nhịp Thở Của Biển" (`sea-light` / `sea-dark` / motion toggle) compatibility, `10/12` Vercel functions, and Zero PII/UGC compliance.

## 0ab. Completed in Version 2.7.4.9 (2026-12-07 — UI Refresh, Responsive Shell & New Homepage)

- [x] Home hero uses `.fluid-h1` + `.hero-aura`; KPI strip is `grid-cols-2 sm:grid-cols-4` (no 3-column cramping at 320–375px).
- [x] `BankAssetsSpotlight` on Home (4 AMC portal totals, 3 active listings with posting age & PDF badge) linking to `/assets`.
- [x] Reasoning-first blog cards with `#tags` + `<NewsletterSubscribeCard source="home" />` + `/legal` trust button on Home.
- [x] `/assets` pinned in Desktop/Duo nav and Mobile tab bar; More sheet no longer uses `localizedTools.slice(3)` (no duplicated/missing tools).
- [x] Mobile container `600px`, mobile modal `540px`; Unikorn badges responsive (no inline `256px` styles); footer grid `2 → 3 → 2` columns.
- [x] Verified: `ALL_V2749_RESPONSIVE_CHECKS_PASSED`, `AUDIT_BANK_ASSETS_PASSED` (10 functions, 0 PII, 0 Decree 13), `npm run build` ✓.
- [ ] Follow-up: `index-*.js` grew to ~487 kB because Home statically imports `bank-assets.json`; consider a slim build-time summary JSON for the spotlight.

## 0aa. Completed in Version 2.7.4.8 (2026-12-01 — AMC PDF Extractor, Original Posting Age & Per-Portal Totals)

- [x] **PDF Discovery & Content Extractor ([scripts/_lib/politeFetch.js](../../scripts/_lib/politeFetch.js), [scripts/_lib/pdfAssetExtractor.js](../../scripts/_lib/pdfAssetExtractor.js), [scripts/_lib/assetPiiScrubber.js](../../scripts/_lib/assetPiiScrubber.js))**: Added `politeFetchBuffer`, `extractAllowlistedPdfUrls`, pure-Node `extractTextFromPdfBuffer` (FlateDecode + ToUnicode CMap + literal/hex decoding + `SCANNED_IMAGE_PDF` classification), `extractStructuredFieldsFromPdfText` (Law `91/2025/QH15` PII scrubbing on `pdfExcerpt`), and strict audit validation of `pdfAttachments[].url` & `pdfExcerpt` in [scripts/audit-bank-assets.js](../../scripts/audit-bank-assets.js).
- [x] **Posting Age vs. Today & Per-Portal Coverage ([scripts/scrape-{bamc,agribankamc,vietinbankamc,mbamc,bank-assets}.js](../../scripts/scrape-bank-assets.js), [src/utils/assetBridge.js](../../src/utils/assetBridge.js), [src/pages/BankAssets.jsx](../../src/pages/BankAssets.jsx))**: Separated authoritative `publishedDate` from `auctionDate`, extracted `portalTotalCount` across all 4 portals (`BIDV 214`, `Agribank ~3,450`, `VietinBank ~1,920`, `MB 277` = `~5,861` total), added `computeListingAge()` (`Đăng từ DD/MM/YYYY · N ngày trước`), PDF preview card (`Có file PDF` chip + `Mở PDF gốc ↗`), and captured live diff (`79` items: `78` active + `1` live `REMOVED_AT_SOURCE`).

---

## 0z. Completed in Version 2.7.4.7 (2026-12-01 — Blog Reasoning & Tags, Email Subscribe Digest & Daily AMC Diff Sync)

- [x] **Financial Blog Reasoning Frameworks, Tags & Full-Text Search ([src/data/blogData.js](../../src/data/blogData.js), [src/pages/Blog.jsx](../../src/pages/Blog.jsx))**: Added `mental_models` & `auction_assets` categories, `BLOG_ARTICLE_TYPES`, clickable `#tag` counters (`getAllBlogTags()`), 3-step `reasoningFlow` cards (*Problem -> Financial Logic -> Actionable Solution*), 2 trilingual framework essays (`lap-luan-san-tai-san-thanh-ly-amc-2026`, `khung-ra-quyet-dinh-gui-tiet-kiem-hay-tra-no-truoc-han`), and full-text search across sections & takeaways.
- [x] **Opt-In Email Subscribe Digest (`Law 91/2025/QH15`) ([20261201_v274_newsletter_subscribers.sql](../../supabase/migrations/20261201_v274_newsletter_subscribers.sql), [api/_lib/newsletter.js](../../api/_lib/newsletter.js), [api/_lib/resend.js](../../api/_lib/resend.js), [api/ecosystem.js](../../api/ecosystem.js), [src/components/NewsletterSubscribeCard.jsx](../../src/components/NewsletterSubscribeCard.jsx))**: Implemented `newsletter_subscribers` (`service_role`-only RLS), `sendNewsletterWelcomeEmail`, `subscribe_newsletter` & `unsubscribe_newsletter` via `/api/ecosystem` (`10 / 12` Vercel functions preserved), topic chips (`blog`, `rates`, `assets`), mandatory unchecked consent checkbox, and 1-click unsubscribe embedded in `/blog` & `/assets`.
- [x] **Daily Bank-Asset Diff Sync & Closed-Listing Tagging ([scripts/scrape-bank-assets.js](../../scripts/scrape-bank-assets.js), [scripts/_lib/assetPiiScrubber.js](../../scripts/_lib/assetPiiScrubber.js), [scripts/audit-bank-assets.js](../../scripts/audit-bank-assets.js), [.github/workflows/sync-bank-assets.yml](../../.github/workflows/sync-bank-assets.yml), [src/pages/BankAssets.jsx](../../src/pages/BankAssets.jsx))**: Scheduled daily sync (`02:00 UTC` = `09:00 AM UTC+7`), preserved prior records that disappear at bank portals as `REMOVED_AT_SOURCE` (up to `30` days) alongside `LIQUIDATED` notice detection, tracked `firstSeenAt`/`lastSeenAt`/`isNew`/`previousPriceVnd`, shielded transient failures via `preserved_fallback`, and tagged closed cards visually so users avoid dead links.

---

## 0y. Completed in Version 2.7.4.6 (2026-12-01 — `@supabase/server` Backend, JWKS Verification & Modern Keys)

- [x] **Official `@supabase/server` v1.4.1 & Skill Integration ([package.json](../../package.json), [.agents/skills/supabase-server/SKILL.md](../../.agents/skills/supabase-server/SKILL.md))**: Added `@supabase/server` (`^1.4.1`) and installed the `supabase-server` agent skill (`npx skills add supabase/server -y`).
- [x] **Environment & Vercel Config ([.env.example](../../.env.example), Vercel `prj_T5xQViY4Oyqu6BSqGxO4Pi8oN6IB`)**: Provisioned `SUPABASE_JWKS_URL` across Vercel (`production`/`preview`/`development`) and `.env.local` (alongside `SUPABASE_PUBLISHABLE_KEY`, keeping unmasked secret keys intact and ignoring `••••` placeholders).
- [x] **Backend Auth & Opaque Key Support ([api/_lib/supabase.js](../../api/_lib/supabase.js))**: Added JWKS asymmetric JWT verification via `verifyCredentials` (`@supabase/server/core`) with automatic `/auth/v1/user` fallback, handled `sb_secret_...` / `sb_publishable_...` headers safely (`apikey` only without invalid `Bearer sb_*`), rejected masked placeholders (`•`), and exported `withSupabase`, `createSupabaseContext`, `createServerAdminClient`, and `createServerContextClient` while keeping `10 / 12` Vercel functions.

---

## 0x. Completed in Version 2.7.4.5 (2026-12-01 — Wave 2 `/assets` Complete: Automated PII & 4-AMC Allowlist Audit Gate)

- [x] **Automated Legal L4 Audit Gate ([scripts/audit-bank-assets.js](../../scripts/audit-bank-assets.js), [package.json](../../package.json), [.github/workflows/sync-bank-assets.yml](../../.github/workflows/sync-bank-assets.yml))**: Implemented `auditBankAssetsPayload()` (Law `37/2024` & `91/2025` disclosures, `100%` HTTPS 4-AMC allowlist, zero residual PII, zero vendor notices, zero duplicates, zero HTML/entity leaks) and `auditBankAssetsSourceFiles()` (`BankAssets.jsx` safety & zero `<textarea>` UGC check, zero copyrighted bank logos in `public/`, zero outdated Decree `13/2023` in runtime `src/` & `api/`, and `10/12` Vercel function cap), exposed via `npm run audit:assets` and gated inside `sync-bank-assets.yml`.

---

## 0w. Completed in Version 2.7.4.4 (2026-12-01 — Wave 2 `/assets` Step 5: 1-Click Bridges `/assets → /plan` & `/cic` + Law `37/2024/QH15` Checklist)

- [x] **Pure Bridge & Law `37/2024/QH15` Checklist Module ([src/utils/assetBridge.js](../../src/utils/assetBridge.js))**: Implemented `computeAuctionFinancialPreview` (`5%–20%` Art. 39 deposit bounds + `30%`/`70%` financing split), `buildPlannerBridgePayload` (`TARGET_AMOUNT` clamped `50M–500B` VND), `buildCicLoanBridgePayload` (`home_loan` tab, `7Y` for vehicles / `20Y` for real estate), and trilingual `LAW_37_2024_CHECKLIST_ITEMS` (6 checks citing Law `37/2024/QH15` & Law `91/2025/QH15`).
- [x] **1-Click Card Bridges, Checklist Card & Modal ([src/pages/BankAssets.jsx](../../src/pages/BankAssets.jsx), [src/pages/Planner.jsx](../../src/pages/Planner.jsx), [src/pages/CicLoanSimulator.jsx](../../src/pages/CicLoanSimulator.jsx))**: Wired `Lập quỹ cọc 20%` (`/plan`) and `Mô phỏng vay` (`/cic`) on priced assets, added inline `5%–20%` earnest-money preview, interactive 6-step due-diligence section & contextual modal (zero UGC comments per Decree `147/2024/NĐ-CP`), and dismissible bridge Callout banners inside `/plan` and `/cic` while keeping `bridgedFromAsset` isolated from `CIC_LOAN_STATE` & `/api/calculate`.

---

## 0v. Completed in Version 2.7.4.3 (2026-12-01 — Wave 2 `/assets` Step 4: Dashboard UI `BankAssets.jsx` & 78 Live Verified 4-AMC Listings)

- [x] **Trilingual `/assets` Dashboard UI ([src/pages/BankAssets.jsx](../../src/pages/BankAssets.jsx), [src/tools.js](../../src/tools.js), [src/App.jsx](../../src/App.jsx))**: Built `/assets` (`/tai-san-thanh-ly`, `/liquidation`, `/amc`) with 4 KPI `Stat` cards, 4 official AMC portal cards, search/bank/category/province/price/sort filters, Law `91/2025` & `37/2024` reference Callout, `isSafeAmcUrl` client guard, zero copyrighted logos, and zero UGC comments (Decree `147/2024/NĐ-CP`).
- [x] **Live 4-AMC Scrape & Scrubber Polish ([scripts/_lib/assetPiiScrubber.js](../../scripts/_lib/assetPiiScrubber.js), [src/data/scraped/bank-assets.json](../../src/data/scraped/bank-assets.json))**: Populated `78` live PII-scrubbed items (`15` BIDV AMC + `30` Agribank AMC + `10` VietinBank AMC + `23` MB AMC), decoded numeric HTML entities, removed truncated tag fragments, extracted Agribank auction dates & MB AMC real summary prices, and scrubbed ALL-CAPS / Unicode individual customer names (`Ý`, `KHÁCH HÀNG ...`).

---

## 0u. Completed in Version 2.7.4.2 (2026-12-01 — Wave 2 `/assets` Step 3: VietinBank & MB AMC Scrapers, Aggregator & GitHub Actions Workflow)

- [x] **Wave 2 AMC Scrapers & CI Automation ([scripts/scrape-vietinbankamc.js](../../scripts/scrape-vietinbankamc.js), [scripts/scrape-mbamc.js](../../scripts/scrape-mbamc.js), [scripts/scrape-bank-assets.js](../../scripts/scrape-bank-assets.js), [.github/workflows/sync-bank-assets.yml](../../.github/workflows/sync-bank-assets.yml))**: Completed all 4 official AMC scrapers (`bamc`, `agribankamc`, `vietinbankamc`, `mbamc`), added `aggregateBankAssets()` with transient-failure fallback preservation + strict `validateBankAssetsPayload()` gate, wired `"scrape:assets"` in `package.json`, and scheduled Node 24 CI sync preserving `10/12` Vercel functions.

---

## 0t. Completed in Version 2.7.4.1 (2026-12-01 — Wave 2 `/assets` Step 2: BIDV AMC & Agribank AMC Scrapers)

- [x] **Wave 1 AMC Scrapers ([scripts/scrape-bamc.js](../../scripts/scrape-bamc.js), [scripts/scrape-agribankamc.js](../../scripts/scrape-agribankamc.js))**: Implemented `parseBamcWpPosts` + `parseBamcHtml` fallback for BIDV AMC (excluding vendor selection notices) and `parseAgribankAmcHtml` separating collateral auctions from debt auctions (`DEBT`) for Agribank AMC, routed via `politeFetch` + `normalizeAssetRecord`.

---

## 0s. Completed in Version 2.7.4.0 (2026-12-01 — Wave 2 `/assets` Step 1: Schema, Legal L4 PII Scrubber & 4-AMC Allowlist)

- [x] **PII Scrubber & 4-AMC Domain Allowlist ([scripts/_lib/assetPiiScrubber.js](../../scripts/_lib/assetPiiScrubber.js), [src/data/scraped/bank-assets.json](../../src/data/scraped/bank-assets.json))**: Created initial structured JSON schema + normalizer (`normalizeAssetRecord`, `validateBankAssetsPayload`, `parseVietnamesePriceVnd`, `extractProvince`, `classifyAssetType`) enforcing Law `91/2025/QH15` debtor PII redaction, non-asset vendor notice filtering, and strict HTTPS domain allowlist (`bamc.com.vn`, `agribankamc.com`, `vietinbankamc.vn`, `mbamc.com.vn`).

---

## 0r. Completed in Version 2.7.3.5 (2026-12-01 — Sync-3 & Legal L3: Client Sync Engine & Polite Scraper Guard · Priority Wave 1 Complete)

- [x] **Client Cloud Wealth Sync Engine ([src/utils/wealthCloudSync.js](../../src/utils/wealthCloudSync.js))**: Added `pullWealthState`, `pushWealthState`, `scheduleWealthPush` (`1500ms` debounce coalescing), `mergeWealthStates` (tree union by ID, `checkIns` dedup, `Math.max(builtHouseLevel)`, passbook/FX/gold/streak union), Demo-safe skip, and `WEALTH_CLOUD_HYDRATED_EVENT` / `WEALTH_SYNC_STATUS_EVENT` dispatchers.
- [x] **Shared Polite Scraper Guard ([scripts/_lib/politeFetch.js](../../scripts/_lib/politeFetch.js), [scripts/_lib/rateUpdater.js](../../scripts/_lib/rateUpdater.js))**: Enforced RFC-9309 `robots.txt` checks, transparent `VnSavingProBot/2.7` User-Agent, and `>= 2000ms` per-host throttling across all existing bank rate scrapers (`fetchHtmlWithRetry`).

---

## 0q. Completed in Version 2.7.3.4 (2026-12-01 — Sync-2: Serverless `wealth_sync` API & `409` Optimistic Locking)

- [x] **Server-Only Wealth Sync Engine ([api/_lib/wealthSync.js](../../api/_lib/wealthSync.js), [api/ecosystem.js](../../api/ecosystem.js))**: Implemented `GET /api/ecosystem?resource=wealth_sync` and `POST /api/ecosystem` (`action: 'sync_wealth_state'`) preserving `10/12` Vercel functions, sanitizing all 9 wealth fields, enforcing `<= 64KB` payload bounds (`413`), protecting Demo accounts (`403`), and checking `expectedVersion` optimistic locking (`409 Conflict` returning `serverState` + atomic `sync_version` patch or `forceOverwrite`).

---

## 0p. Completed in Version 2.7.3.3 (2026-12-01 — Sync-1: One-Time SQL Migration & 6 Hardened Storage Keys)

- [x] **One-Time Cloud Wealth Sync SQL Migration ([20261201_v273_wealth_cloud_sync.sql](../../supabase/migrations/20261201_v273_wealth_cloud_sync.sql), [supabase/schema.sql](../../supabase/schema.sql))**: Added `public.user_wealth_state` (`wealth_trees`, `island_config`, `active_passbooks`, `passbook_archive`, `fx_portfolio`, `gold_portfolio`, `goal_buckets`, `streak_state`, `quest_state`, `sync_version`), `household_collaborations.shared_garden_snapshot`, and `profiles.consent_accepted_at`, strictly locked to `service_role` with Zero Direct Client DB Access.
- [x] **6 Hardened Keys & Safe Legacy Migration ([src/utils/cryptoStorage.js](../../src/utils/cryptoStorage.js))**: Added strict validators for `ISLAND_CONFIG_STATE`, `PASSBOOK_ARCHIVE_STATE`, `GOLD_PORTFOLIO_STATE`, `GOAL_BUCKETS_STATE`, `STREAK_STATE`, and `QUEST_STATE` plus `migrateLegacyIslandConfig()` (automatically sealing `vnsaving_sky_island_config_v2` on load while keeping the legacy key readable until `v2.7.5.0`, and wiping it inside `clearAll()`).
- [x] **Manual Owner SQL Action (`gvgyztwpjvjvztwhwnue`)**: Executed [20261201_v273_wealth_cloud_sync.sql](../../supabase/migrations/20261201_v273_wealth_cloud_sync.sql) in Supabase SQL Editor and verified live (`public.user_wealth_state`, `profiles.consent_accepted_at`, `household_collaborations.shared_garden_snapshot`).

---

## 0o. Completed in Version 2.7.3.2 (2026-12-01 — Legal L2: Self-Service Right to Erasure & Explicit Signup Consent)

- [x] **Server-Only Account Erasure (`delete_account`) ([api/_lib/supabase.js](../../api/_lib/supabase.js), [api/ecosystem.js](../../api/ecosystem.js))**: Added `sbAdminDeleteUser(userId)` using `service_role` Auth Admin `DELETE /auth/v1/admin/users/:id`, requiring trusted origin, Bearer JWT, and explicit `confirmText` (`DELETE`), while protecting `demo@vnsavingpro.vn` (`403`) and clearing in-memory caches.
- [x] **Profile 2-Step Delete Modal & Auth Explicit Consent ([src/contexts/AuthContext.jsx](../../src/contexts/AuthContext.jsx), [src/pages/Profile.jsx](../../src/pages/Profile.jsx), [src/components/AuthModal.jsx](../../src/components/AuthModal.jsx))**: Added Danger Zone 2-step confirmation `<Modal>` + `deleteAccount()` (clearing Cloud + `cryptoStorage`) and mandatory unchecked explicit consent checkbox linking to `/privacy` & `/terms` (`consent_accepted_at` metadata).

---

## 0n. Completed in Version 2.7.3.1 (2026-12-01 — Legal L1.2: Trilingual `/legal` Hub, Bank Non-Affiliation & Notice-Takedown)

- [x] **Trilingual Legal Hub ([src/pages/Legal.jsx](../../src/pages/Legal.jsx), [src/tools.js](../../src/tools.js), [src/state.jsx](../../src/state.jsx), [src/App.jsx](../../src/App.jsx))**: Added `/legal` (aliases `/privacy`, `/terms`, `/phap-ly`, `/bao-mat`, `/dieu-khoan`, `/notice-takedown`) with URL-synced 3-tab interface (`Privacy 91/2025`, `Terms & Disclaimers`, `Bank Non-Affiliation & 24–48h Takedown`).
- [x] **Bank Non-Affiliation Footer ([src/components/Layout.jsx](../../src/components/Layout.jsx))**: Added prominent independence disclaimer and Footer legal navigation links across responsive layouts.

---

## 0m. Completed in Version 2.7.3.0 (2026-12-01 — Legal L1: Strict Opt-In Cookie Consent & Law `91/2025/QH15`)

- [x] **Strict Opt-In Cookie Consent ([src/utils/cookieManager.js](../../src/utils/cookieManager.js), [src/components/CookieBanner.jsx](../../src/components/CookieBanner.jsx))**: Switched `isAnalyticsAllowed()` to return `false` when `consent === null`, initialized non-essential preference and analytics toggles to `false` (unchecked by default), and updated trilingual banner/modal notices for Law `91/2025/QH15` & Decree `356/2025/NĐ-CP`.
- [x] **Vietnam 2026 Statutory Citations ([src/pages/CicLoanSimulator.jsx](../../src/pages/CicLoanSimulator.jsx), [api/_lib/cicAndLoanVietnam.js](../../api/_lib/cicAndLoanVietnam.js))**: Replaced all outdated Decree `13/2023/NĐ-CP` mentions across `vi`/`en`/`ja` copy and server comments with **Law `91/2025/QH15` & Decree `356/2025/NĐ-CP`** (`01/01/2026`).

---

## 0l. Completed in Version 2.7.2.0 (2026-11-27 — Tier 2 Defense-in-Depth Hardening)

- [x] **Shared Security Guard & Timing-Safe Verification ([api/_lib/security.js](../../api/_lib/security.js))**: Replaced `===` secret checks across `cron/sync-rates`, `quota-status`, `feedback`, `rates`, and `fx` with SHA-256 `timingSafeEqual`; added `isTrustedOrigin` cross-site CSRF/leeching defense and `applyApiSecurityHeaders` across all 10 API functions.
- [x] **CPU-DoS Array Bounds & Feedback Anti-Spam ([api/calculate.js](../../api/calculate.js), [api/feedback.js](../../api/feedback.js))**: Clamped `bankComparisons` (`12`), `customAllocations` (`12`), `totalMonths` (`120`), `holdings` (`30`), and `targetRates` (`20`); lowered feedback write limiter to `8/min`, enforced server timestamps, `randomUUID()`, and `4KB` snapshot limit.
- [x] **Strict Script CSP & Isolation Headers ([vercel.json](../../vercel.json), [vite.config.js](../../vite.config.js))**: Removed `'unsafe-inline'` from production `script-src` CSP and added `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and `X-Permitted-Cross-Domain-Policies`.
- [ ] **Recommended Edge WAF Rules (Vercel Dashboard Free Tier — 3 Custom Rules)**: Configure 2 zero-cost edge rules on Vercel Firewall (`RATE_LIMIT` on `/api/*` + block empty User-Agent on `/api/plans` & `/api/feedback`).

---

## 0k. Completed in Version 2.7.1.0 (2026-11-27 — Zero Direct DB Access Lockout & Full API Security Hardening)

- [x] **Zero Direct Client DB Access ([supabase/migrations/20261127_v271_zero_direct_db_access.sql](../../supabase/migrations/20261127_v271_zero_direct_db_access.sql), [src/contexts/AuthContext.jsx](../../src/contexts/AuthContext.jsx), [api/ecosystem.js](../../api/ecosystem.js))**: Migrated `profiles` reads/updates out of browser Supabase client to authenticated Vercel API (`/api/ecosystem?resource=profile` + `action: 'update_profile'`) with 4-column whitelist; revoked all `anon`/`authenticated` grants on `public` schema, tables, sequences, and routines; enabled `service_role` RLS policies across all 12 tables (resolving `rls_enabled_no_policy` on `user_feedback`).
- [x] **Anti-DoS & Fail-Closed Infrastructure ([api/_lib/http.js](../../api/_lib/http.js), [api/_lib/rateLimit.js](../../api/_lib/rateLimit.js), [api/_lib/quotaGuard.js](../../api/_lib/quotaGuard.js), [api/cron/sync-rates.js](../../api/cron/sync-rates.js), [api/quota-status.js](../../api/quota-status.js), [api/rates.js](../../api/rates.js), [api/fx.js](../../api/fx.js))**: Bounded JSON body stream to 128KB, prioritized Vercel edge IP headers, separated `resend_daily`/`resend_monthly` (`emailQuotaBlocked`) from global site lockdown, required non-empty `CRON_SECRET` fail-closed on cron sync, and locked unauthenticated cache-busting query params.
- [x] **Anti-Hijacking on Collaborative & Financial APIs ([api/plans.js](../../api/plans.js), [api/collaborations.js](../../api/collaborations.js), [api/ecosystem.js](../../api/ecosystem.js))**: Cryptographic 8-char share codes + immutable anonymous plans, fixed `PUBLIC_APP_ORIGIN` (no Host Header Injection), `invited_email` matching on invite accept, `accept_steward_mandate` anti-overwrite/expiry/email guards, DB-authoritative vote aggregation, and per-user row/email caps.
- [ ] **Manual Auth Setting Recommended (Supabase Dashboard)**: Enable **Leaked Password Protection** (`auth_leaked_password_protection` WARN in Security Advisor) via Supabase Auth settings.

---

## 0j. Completed in Version 2.7.0.1 (2026-11-26 — Modal Portal Viewport Fix, Garden Card Import & Demo Seeding)

- [x] **Modal Viewport Centering via Portal ([ui.jsx](../../src/components/ui.jsx))**: Wrapped `<Modal>` output in `createPortal(modalContent, document.body)` so `position: fixed` overlays always center in the viewport on tall pages using `animate-fade` (`transform` containing block), including the `/garden` House Upgrade modal.
- [x] **Garden `Card` Import & Demo Workspace Pre-Seeding Hotfix ([IsometricSkyIsland.jsx](../../src/components/IsometricSkyIsland.jsx), [AuthContext.jsx](../../src/contexts/AuthContext.jsx))**: Restored missing `Card` import in `IsometricSkyIsland.jsx` and switched Demo workspace seeding to `cryptoStorage.load`/`save` with `plotIndex` and `monthlyFixedExpense`.
- [x] **Headless CDP Smoke-Test Verification**: Verified `/`, `/garden`, House Upgrade Modal (`Lv.1–5`), and `/profile` end-to-end after Demo 1-click sign-in via headless CDP capture with zero console or page errors.

---

## 0i. Completed in Version 2.7.0.0 (2026-11-25 — 2.5D Sky Island Asset Pack, 8-Stage Tree Evolution, Core-Linked Homes & Live FX)

- [x] **63 Transparent 2.5D Game Assets (`scripts/slice-garden-assets.ps1`, `public/assets/garden/`)**: Sliced & edge flood-fill background-removed `sky-island-map.jpg`, 14 mature Vietnamese tree PNGs, 28 stage 1–7 progression sprites across 4 botanical families (`fruit`, `bonsai`, `tropical`, `lotus`), 5 evolving Vietnamese House PNGs (`house_lv1..5.png`) + locked plot sprite (`plot_locked.png`), 4 3D chibi Miu Vang poses (`mascot/miu_*.png`), and Mystery Fruits + Garden Props (`props/*.png`).
- [x] **8 Biological Growth Stages & Core-Linked House Upgrades ([wealthTreesData.js](../../src/data/wealthTreesData.js), [islandProgressionData.js](../../src/data/islandProgressionData.js), [IsometricSkyIsland.jsx](../../src/components/IsometricSkyIsland.jsx), [WealthTreeGarden.jsx](../../src/components/WealthTreeGarden.jsx), [LuckyCatMascot.jsx](../../src/components/LuckyCatMascot.jsx))**: Upgraded to 8 stages (`SEED`, `SPROUT`, `SEEDLING`, `SAPLING`, `MATURE`, `FLOWERING`, `YOUNG_FRUIT`, `HARVEST`) with clickable 1–8 stage preview; linked House Lv.1–5 (`6→12` plots) and 4 Island Landmarks directly to `/plan`, Real Passbooks, `/fx`, and `/cic`; added live `.animate-tree-sway`, watering-can pour + floating `+VND` reward FX, rain streaks, and starry fireflies.

---

## 0h. Completed in Version 2.6.0.0 (2026-11-25 — Personal 2.5D Isometric Sky Island Garden `/garden`)

- [x] **2.5D Isometric Sky Island Scene ([IsometricSkyIsland.jsx](../../src/components/IsometricSkyIsland.jsx))**: Implemented painter-sorted 2.5D isometric cube terrain (`isoProject`, `<IsoVoxel />`) floating on clouds with a cascading cliff waterfall, lotus water stream, Vietnamese thatched hut, crystal fountain, mystic portal, 12 interactive 3D farm plots (`plotIndex` persisted in [cryptoStorage.js](../../src/utils/cryptoStorage.js)), Move-Plot rearrangement mode, top Wooden Game HUD (Island Level ★, XP progress, Mystery Fruit gems 💎, VND gold 🪙, 3 weather modes, zoom), left wooden action dock, and Island Decoration / Custom Garden Name modal.
- [x] **Connected Sky Island to 14 Species & Mystery Fruit Flow ([WealthTreeGarden.jsx](../../src/components/WealthTreeGarden.jsx), [Garden.jsx](../../src/pages/Garden.jsx))**: Empty island plots open targeted planting (`targetPlotIndex`), dock actions scroll to deposit check-ins / open Mystery Fruit harvest / open Lucky Cat Fortune modal, and Miu Vang stands beside the selected tree plot.

---

## 0g. Completed in Version 2.5.1.0 (2026-11-24 — Platform Version Sync & 1-Click Demo Account)

- [x] **1-Click Interactive Demo Account (`demo@vnsavingpro.vn` / `VnSavingDemo2026!`) ([AuthContext.jsx](../../src/contexts/AuthContext.jsx), [AuthModal.jsx](../../src/components/AuthModal.jsx), [Layout.jsx](../../src/components/Layout.jsx), [Profile.jsx](../../src/pages/Profile.jsx), [Home.jsx](../../src/pages/Home.jsx))**: Added instant 1-click Demo sign-in (and direct credential match) stored cleanly in `sessionStorage` (`vnsaving_demo_session_v1`), automatically pre-seeding 4 Vietnamese Virtual Orchard trees (`/garden`), sample Couple roadmap (`PLANNER_STATE`), and 2 demo passbooks (`ACTIVE_PASSBOOKS_STATE`), badged `Demo` in Header/Profile with zero impact on live Supabase tables or RLS.
- [x] **Dynamic Version & Cross-Page Copy Sync ([tools.js](../../src/tools.js), [index.html](../../index.html), [Ecosystem.jsx](../../src/pages/Ecosystem.jsx), [Home.jsx](../../src/pages/Home.jsx), [Profile.jsx](../../src/pages/Profile.jsx))**: Replaced remaining hardcoded `v2.0` strings with dynamic `APP_VERSION` (`v2.5.1.0`) and refreshed Home hero showcase & stats to surface the 14-Tree Virtual Orchard, Miu Vang Mascot, CIC Simulator, 360° Net Worth, Security & Blog.

---

## 0f. Completed in Version 2.5.0.0 (2026-11-24 — Interactive 3-Weather Virtual Orchard & 14 Native Vietnamese Tree Species)

- [x] **14 Native Vietnamese Tree Species & 14 Mystery Fruits ([wealthTreesData.js](../../src/data/wealthTreesData.js), [cryptoStorage.js](../../src/utils/cryptoStorage.js))**: Expanded from 6 to 14 regional Vietnamese trees (`sen_dong_thap`, `quat_tu_lien`, `thanh_long`, `dao_nhat_tan`, `dua_xiem_ben_tre`, `ca_phe`, `vai_thieu_luc_ngan`, `xoai_hoa_loc`, `vusua_lo_ren`, `buoi_da_xanh`, `sau_rieng_ri6`, `che_shan_tuyet`, `tre_nga_thanh_giong`, `mai_tram_huong`) across 8 distinct botanical SVG styles (`lotus`, `bushy`, `pillar`, `bonsai`, `palm`, `broad`, `tall`, `bamboo`) and expanded `WEALTH_TREES_STATE` cap to 30 trees.
- [x] **Interactive 3-Weather Virtual Orchard Panorama & Botanical Almanac ([WealthTreeGarden.jsx](../../src/components/WealthTreeGarden.jsx), [Garden.jsx](../../src/pages/Garden.jsx))**: Built `<VirtualOrchardScene />` showing all followed plan trees side-by-side across 3 toggleable atmospheres (`SUNNY_MORNING`, `NOURISHING_RAIN`, `STARRY_FIREFLY`), with Miu Vang patrolling the selected plot, 1-click plot inspection, 4-tree Bot Demo orchard generator, and a 14-Species Botanical & Mystery Fruit Almanac modal.

---

## 0e. Completed in Version 2.4.0.0 (2026-11-24 — Lucky Fortune Cat Mascot "Miu Vàng" & Cute Wealth UX)

- [x] **Animated SVG Lucky Fortune Cat Mascot ([LuckyCatMascot.jsx](../../src/components/LuckyCatMascot.jsx), [index.css](../../src/index.css))**: Built zero-external-asset animated Maneki-neko SVG mascot ("Mèo Chiêu Tài Miu Vàng") with 5 expressive moods (`wave`, `gardener`, `scholar`, `celebrate`, `cheer`), CSS `.animate-paw-wave`, `.animate-cat-float`, `.animate-coin-sparkle`, and warm `.cute-cat-card` styling.
- [x] **Interactive Petting, Daily Lucky Fortune & Cross-App Integration ([Home.jsx](../../src/pages/Home.jsx), [Layout.jsx](../../src/components/Layout.jsx), [SplashScreen.jsx](../../src/components/SplashScreen.jsx), [WealthTreeGarden.jsx](../../src/components/WealthTreeGarden.jsx), [OnboardingModal.jsx](../../src/components/OnboardingModal.jsx), [Planner.jsx](../../src/pages/Planner.jsx))**: Added pettable lucky pat counter (`vnsaving_lucky_cat_pats_v1`), 8 trilingual Daily Lucky Wealth Fortunes in `<LuckyCatFortuneModal />` accessible from `TopNav`, `Footer`, and `Home`, waving Miu Vang on `SplashScreen`, gardener Miu Vang inside the `/garden` Vietnamese tree illustration & Mystery Fruit harvest modal, and scholar Miu Vang guiding `OnboardingModal`.

---

## 0d. Completed in Version 2.3.0.0 (2026-11-24 — Vietnamese Wealth Tree Garden & Mystery Fruit Harvest `/garden`)

- [x] **Vietnamese Heritage Wealth Tree Dataset & Accelerated Growth Engine ([wealthTreesData.js](../../src/data/wealthTreesData.js))**: Added 6 native Vietnamese trees mapped by goal horizon (`Thanh Long 1–2Y`, `Cà Phê Tây Nguyên 2–4Y`, `Xoài Cát Hòa Lộc 3–5Y`, `Bưởi Da Xanh Bến Tre 4–7Y`, `Sầu Riêng Ri6 5–10Y`, `Mai Vàng & Trầm Hương 10+Y`), 6 growth stages (`SEED` → `HARVEST`), over-deposit multiplier (`1.0x–2.0x`), months-shortened tracker, and 6 rare Mystery Fruits.
- [x] **Interactive SVG Orchard, Deposit Verification & Mystery Fruit Unboxing ([WealthTreeGarden.jsx](../../src/components/WealthTreeGarden.jsx), [Garden.jsx](../../src/pages/Garden.jsx), [Planner.jsx](../../src/pages/Planner.jsx), [Profile.jsx](../../src/pages/Profile.jsx))**: Supports following multiple plan trees simultaneously (`WEALTH_TREES_STATE` in [cryptoStorage.js](../../src/utils/cryptoStorage.js) & [DataModal.jsx](../../src/components/DataModal.jsx)), 1-click seeding from `/plan`, passbook verification check-ins (and sync with Real Passbooks), `🤖 Bot Dummy` demo orchard option, and Mystery Fruit celebration unboxing modal.

---

## 0c. Completed in Version 2.2.0.1 (2026-11-24 — Bot-Created & Dummy Reference Data Transparency)

- [x] **Explicit Bot / Dummy Reference Badges Across Platform**: Tagged all `SEED_EXPERTS` & `SEED_TEMPLATES` in [ecosystem.js](../../api/ecosystem.js) and [Ecosystem.jsx](../../src/pages/Ecosystem.jsx) (`isDummyData`/`isBotCreated`), standardized all [blogData.js](../../src/data/blogData.js) posts & [Blog.jsx](../../src/pages/Blog.jsx) cards to `🤖 VnSavingPro AI Bot` / `Bot biên soạn · Kịch bản mẫu tham khảo`, and badged seeded sample passbooks ([ActivePassbooksTracker.jsx](../../src/components/ActivePassbooksTracker.jsx)), starter FX holdings ([FxManager.jsx](../../src/pages/FxManager.jsx)), placeholder referral codes ([Rates.jsx](../../src/pages/Rates.jsx)), and placeholder contributor groups ([contributorsData.js](../../src/data/contributorsData.js), [Contributors.jsx](../../src/pages/Contributors.jsx)).

---

## 0b. Completed in Version 2.2.0.0 (2026-11-24 — Real Passbooks Tracker (.ics), 360° Unified Net Worth, CIC & 2-Stage Home Loan `/cic` & Interactive Blog Widgets)

- [x] **Real Passbooks Tracker & `.ics` Maturity Calendar ([ActivePassbooksTracker.jsx](../../src/components/ActivePassbooksTracker.jsx), `ACTIVE_PASSBOOKS_STATE`)**: Tracks actual digital bank deposits across Cake, Timo, LioBank, and TNEX with live Circular-14 accrued interest to today, maturity countdowns, Plan vs. Actual % tracking, and RFC-5545 `.ics` calendar export (1-day `VALARM`).
- [x] **360° Unified Household Net Worth & 0–100 Health Score ([UnifiedNetWorthCard.jsx](../../src/components/UnifiedNetWorthCard.jsx), [Profile.jsx](../../src/pages/Profile.jsx), [Planner.jsx](../../src/pages/Planner.jsx))**: Consolidates VND savings capital, converted FX holdings, 2026 Net salary savings rate, Emergency Fund coverage, and DTI burden into one unified cockpit.
- [x] **Zero-PII CIC Credit Health, Passbook Pledge & 2-Stage Home Loan Simulator ([cicAndLoanVietnam.js](../../api/_lib/cicAndLoanVietnam.js), [CicLoanSimulator.jsx](../../src/pages/CicLoanSimulator.jsx), `/cic`)**: Server-only 5-pillar CIC scoring (`403–706`, Rank `1–10`, SBV Debt Groups `1–5`), 90-day What-If boost, Passbook Pledge vs. Early Break arbitrage, and Vietnam 2-stage mortgage vs. Rent-and-Save modeling with zero additional Vercel functions (`10 / 12`).
- [x] **Interactive Server-Backed Blog Mini-Calculators ([Blog.jsx](../../src/pages/Blog.jsx))**: Embedded live `useServerCalc` sandboxes inside Blog articles (`salary_gross_net` for 2026 5-bracket PIT, `inflation` for Fisher real yield, and `quick_estimate` for savings compounding).

---

## 0a. Completed in Version 2.1.0.0 (2026-11-24 — Digital Bank Security & Account Perks, Trilingual Blog `/blog` & v2.0 Stability Fixes)

- [x] **Digital Bank Security & Account-Opening Perks ([bankSecurityAndPerksData.js](../../src/data/bankSecurityAndPerksData.js), [Rates.jsx](../../src/pages/Rates.jsx), `/referral`)**: Added Tab 3 (`Bảo mật & Ưu đãi mở TK`) + `/referral` route detailing 4 legal/technical protection pillars (SBV commercial bank parent licenses, Deposit Insurance DIV, SBV Decision 2345 / Circular 17/2024 NFC biometrics, closed-loop principal settlement), per-bank welcome bonus breakdowns, 1-click referral copy, QR preview, editable `CUSTOM_REFERRAL_CODES` manager, and 5-step interactive user security self-check.
- [x] **Financial Knowledge & Strategy Blog ([blogData.js](../../src/data/blogData.js), [Blog.jsx](../../src/pages/Blog.jsx), `/blog`)**: Created 7 comprehensive trilingual (`VI/EN/JA`) deep-dive articles across 4 categories (`savings`, `tax_bhxh`, `fx_macro`, `family_wealth`) with keyword search, reading bookmarks, key takeaways cards, metric tables, deep-linked reader mode (`/blog?post=<slug>`), and interactive tool CTAs, highlighted on [Home.jsx](../../src/pages/Home.jsx).
- [x] **v2.0 Post-Audit Bug Fixes ([ecosystem.js](../../api/ecosystem.js), [SalaryInsurance.jsx](../../src/pages/SalaryInsurance.jsx), [Ecosystem.jsx](../../src/pages/Ecosystem.jsx), [DataModal.jsx](../../src/components/DataModal.jsx))**: Replaced `!templateId.startsWith('tpl_')` with `!SEED_TEMPLATE_IDS.has(templateId)` so user-published templates persist votes/clones/planner promotions to Supabase; fixed `consumeToolRestoreState('salary')` Tab 2 (`social_benefits`) history reopen; implemented 2-way `sync_steward_snapshot` mandate sync; and added `FX_PORTFOLIO_STATE` & `SALARY_STATE` to Cloud Share Codes & JSON backup/restore.
- [ ] **Optional DB Advisor Polish (`gvgyztwpjvjvztwhwnue`)**: Run [supabase/migrations/20261124_v210_advisor_hardening.sql](../../supabase/migrations/20261124_v210_advisor_hardening.sql) in Supabase SQL Editor (`idx_community_template_votes_voter` + explicit `service_role` policy on `user_feedback`).

---

## 0. Completed in Version 2.0.0.0 (2026-11-23 — Wealth Platform, 4 Roles, FX Manager & Vietnam 2026 Statutory Payroll/BHXH)

- [x] **4-Role Ecosystem (`/ecosystem`, [api/ecosystem.js](../../api/ecosystem.js))**: Built Individual (with Couple switching & Couple→Family upgrade via `household_spaces`), Verified Financial Expert (degrees/certifications verification + Expert eligibility to also earn Community-Voted Planner status), Community-Voted Planner (`proofVerified + >=10 votes + >=4.2★ + >=3 clones` enabling 1-click template cloning into `/plan`), and Financial Steward (revocable delegation mandates via `steward_mandates`).
- [x] **FX Currency & Exchange Rate Manager (`/fx`, [FxManager.jsx](../../src/pages/FxManager.jsx), [api/fx.js](../../api/fx.js))**: Live Vietcombank XML feed (`15m` Edge cache), Cash/Transfer/Sell converter, multi-currency holdings portfolio (`FX_PORTFOLIO_STATE`), `-5%..+10%` sensitivity stress-test, target rate watchlist & VND bank savings hurdle.
- [x] **Vietnam 2026 Salary, PIT & Social Insurance Calculator (`/salary`, [SalaryInsurance.jsx](../../src/pages/SalaryInsurance.jsx), [salaryVietnam.js](../../api/_lib/salaryVietnam.js))**: Implements NQ 110/2025 (`15.5M/6.2M`), 5-bracket PIT Law 109/2025 (+ comparison vs 2025 7-bracket tax savings), Decree 161/2026 (`2.53M` reference salary), Decrees 293/2025 & 399/2026 regional minimum wages, Employment Law 74/2025 (`5×` UI cap), and BHXH Law 41/2024 (Maternity + Điều 70 Lump-Sum) with 1-click Net-to-Planner transfer.
- [x] **Profile Lifecycle & Multi-Suite History ([Profile.jsx](../../src/pages/Profile.jsx), [Home.jsx](../../src/pages/Home.jsx), [Layout.jsx](../../src/components/Layout.jsx), [OnboardingModal.jsx](../../src/components/OnboardingModal.jsx))**: Added v2.0 role badges, Couple switch / Couple→Family upgrade controls, `fx`/`salary` history filters, and updated Home/Header/Onboarding across `vi`/`en`/`ja`.
- [x] **Verified Live in Supabase (`gvgyztwpjvjvztwhwnue`)**: Confirmed all 12 RLS-enabled tables live via `supabase_mcp:list_tables` (`bank_rate_snapshots`, `user_feedback`, `saved_plans`, `profiles`, `usage_quotas`, `quota_alerts_log`, `calculation_history`, `household_collaborations`, `household_spaces`, `community_plan_templates`, `community_template_votes`, `steward_mandates`).

---

## 0a. Completed in Version 1.12.0.0 (2026-11-23 — Silent Auto-Layout, Highlighted Header, Branded Splash, Onboarding, Shared Household Planning & CIC/Advisors Roadmap)

- [x] **Hidden Display Mode Selector (`v1.12.0.0`)**: Removed manual `DisplayModeSwitcher`, Footer display pills, `MobileTabBar` display grid, and `Profile` display card; restricted [DisplayModeContext.jsx](../../src/layout/DisplayModeContext.jsx) & `LayoutModeBanner` strictly to QA `?layout=`/`?posture=` query params so responsive/foldable layouts adapt silently.
- [x] **Streamlined Header & Flagship Spotlights ([Layout.jsx](../../src/components/Layout.jsx))**: Consolidated Desktop/Duo/Tablet `TopNav` to highlight **Lập kế hoạch** (gradient pill) and **Lãi suất** (live 12M yield badge) alongside `Khám phá`, `LanguageSwitcher`, and `UserMenu`.
- [x] **Branded Initial Splash & 3-Step Onboarding ([SplashScreen.jsx](../../src/components/SplashScreen.jsx), [OnboardingModal.jsx](../../src/components/OnboardingModal.jsx), [App.jsx](../../src/App.jsx))**: Added smooth initial loading overlay for all visitors plus gentle first-visit 3-step setup wizard persisted in `ONBOARDING_STATE` & `PLANNER_STATE` ([cryptoStorage.js](../../src/utils/cryptoStorage.js) `raw` schema validator).
- [x] **Deduplicated Homepage CTAs ([Home.jsx](../../src/pages/Home.jsx))**: Replaced repetitive Hero/Household/Toolkit "Lập kế hoạch" labels with `"Thiết lập nhanh trong 30 giây"` + distinct per-card action copy and highlighted flagship cards.
- [x] **Collaborative Household Planning (`Cặp đôi` · `Gia đình`)**: Added [20261123_v112_collaborative_planning.sql](../../supabase/migrations/20261123_v112_collaborative_planning.sql), [api/collaborations.js](../../api/collaborations.js) (`GET ?preview=`, auth-gated `GET`/`POST`/`DELETE`, Resend invite email, memory fallback), [vite.config.js](../../vite.config.js) route, [apiClient.js](../../src/utils/apiClient.js) helpers, and [Profile.jsx](../../src/pages/Profile.jsx) invite/accept/sync UI.
- [x] **Strategic Roadmap & Vietnam Advisor Research**: Published [PRODUCT_ROADMAP_CIC_AND_ADVISORS.md](./PRODUCT_ROADMAP_CIC_AND_ADVISORS.md) covering the 5-factor CIC estimator (`/cic`) and Vietnam Wealth Advisor research (`FIDT`, `AFA Capital`, `FinPeace`, `TOPI`, `MoneyGain`, `VWA/VWAS`, `Private Banking`) + `/advisors` connector plan.
- [ ] **Manual Owner SQL Action Pending**:
  - Run [supabase/migrations/20261123_v112_collaborative_planning.sql](../../supabase/migrations/20261123_v112_collaborative_planning.sql) (and `v1.11.0.0` migration if not yet applied) in Supabase SQL Editor (`gvgyztwpjvjvztwhwnue`).

---

## 0b. Completed in Version 1.11.0.0 (2026-11-23 — Infrastructure, Cost, Security & Bundle Optimization)

- [x] **Free-Tier Invocation & DB RPC Reduction (`Phase 1`)**: Edge cached `/api/rates` (`24h` CDN + `6h` memory + pre-computed `defaultQuickEstimate`), removed redundant `/api/quota-status` mount call in `App.jsx`, batched `quotaGuard.js` (`5m` window / `50` hits), and added bounded sliding-window rate limiters ([rateLimit.js](../../api/_lib/rateLimit.js)) across `calculate`, `feedback`, `plans`, and `history`.
- [x] **Database Security, Retention & Keepalive (`Phase 2`)**: Created [20261123_v111_security_and_history.sql](../../supabase/migrations/20261123_v111_security_and_history.sql) & updated [schema.sql](../../supabase/schema.sql) (adding `calculation_history`, revoking `anon` direct Data API table access on `saved_plans`/`user_feedback`, dropping unused `idx_bank_rate_snapshots_updated_date`), locked unauthenticated admin `GET /api/feedback`, enforced retention caps (50 runs/user, 24 rate snapshots), and added [keepalive-supabase.yml](../../.github/workflows/keepalive-supabase.yml) (5-day ping).
- [x] **Entry JS Reduction `-40%+` & CDN Cache (`Phase 3`)**: Lazy-loaded `@supabase/supabase-js` into deferred `supabase` chunk only when stored session/callback or auth prompt opens, lazy-probed Google OAuth provider settings in `AuthModal.jsx`, deferred GTM behind `initAnalyticsIfAllowed()` cookie consent check, and enabled 1-year `immutable` cache on `/assets/(.*)` in `vercel.json`.
- [x] **CI/CD & Runtime Cleanup (`Phase 4`)**: Upgraded GitHub Actions workflow to **Node.js 24 LTS** + `engines.node = "24.x"`, consolidated monthly Day-1 sync on GitHub Actions, removed unused Cloudflare config (`wrangler.jsonc`, `public/_redirects`, `public/_headers`, `cf:*` scripts), and ignored `unikorn-assets/`.
- [ ] **Manual Owner Dashboard Actions Pending**:
  - Run [supabase/migrations/20261123_v111_security_and_history.sql](../../supabase/migrations/20261123_v111_security_and_history.sql) in Supabase SQL Editor (`gvgyztwpjvjvztwhwnue`).
  - Enable **Leaked Password Protection** under Supabase Auth Settings (`auth_leaked_password_protection`).
  - Reconnect the **Vercel** plugin account in Plugins Manager to restore MCP visibility.

---

## 1. Completed in Version 1.5 (2026-11-18)

- [x] **Dedicated TNEX Scraper (`scripts/scrape-tnex.js`)**: Scrapes `https://www.tnex.vn/san-pham/tiet-kiem` (`parseTnexHtml`, extracting 8 tenures `1M–36M` live: `4.75%`, `8.40%`, `8.60%`) and updates `banksData.js`, `bankPackagesData.js`, and `src/data/scraped/tnex-latest.json`.
- [x] **Dedicated TIMO Scraper (`scripts/scrape-timo.js`)**: Scrapes `https://timo.vn/tiet-kiem-co-ky-han/` (extracting 7 tenures live: `4.75%`, `6.70%`, `6.90%`) and updates `banksData.js`, `bankPackagesData.js`, and `src/data/scraped/timo-latest.json`.
- [x] **Dedicated LioBank Tariff + Dynamic Promo PDF Scraper (`scripts/scrape-liobank.js`)**: Scrapes `https://liobank.vn/vn/deposit-tariffs` (15 terms: `4.75%`, `5.90%`, `6.20%`), dynamically discovers & decompresses the latest CTKM promo PDF (`Liobank_The_Le_CTKM_Cong_Lai_suat_Tiet_kiem_11.11.2026.pdf`, 10 terms up to `8.20%`), and surfaces clickable `CTKM (PDF)` badges in `Rates.jsx`.
- [x] **Dedicated CakeBank Scraper (`scripts/scrape-cake.js`)**: Scrapes `https://cake.vn/tien-gui/tien-gui-tieu-chuan` (17 standard terms `4.75%–6.90%`, `36M: 6.30%`, bonus `+2.2%`) and `https://cake.vn/tien-gui/tien-gui-co-ky-han-tich-luy`, updating `banksData.js`, `bankPackagesData.js` (`cake-standard`, `cake-accumulate`), and `src/data/scraped/cake-latest.json`.
- [x] **Daily 9:00 AM Auto-Run Pipeline (All 4 Banks)**: Configured GitHub Actions workflow (`.github/workflows/daily-rates-sync.yml` at `0 2 * * *` UTC = 09:00 AM Vietnam time), Vercel Cron (`/api/cron/sync-rates` in `vercel.json` updating `api/_lib/liveRatesCache.js`), and local Windows Scheduled Task helper (`scripts/register-daily-9am-task.ps1`).

---

## 2. Completed in Version 1.4 (2026-11-18)

- [x] **Basic vs. Advanced Input Modes**: Added `Cơ bản` / `Nâng cao` toggle on `Planner.jsx`, `Calculator.jsx`, and `Ladder.jsx` (persisted in `PLANNER_STATE` on Planner) with compact collapsed summaries.
- [x] **Google Docs Export & Linking (`src/utils/googleDocsExporter.js`, `Planner.jsx`)**: Added rich HTML/text clipboard copy + 1-click `docs.new` launch and `.doc` file download compatible with Google Docs / Word.
- [x] **Post-Result Rating & Feedback Backup (`FeedbackWidget.jsx`, `api/feedback.js`, `DataModal.jsx`)**: Added interactive 1–5 star rating, feedback tags, comment box, serverless `/api/feedback` endpoint, local `USER_FEEDBACK_LOG` backup, and JSON/CSV export in `DataModal.jsx`.
- [x] **UI/UX Refinements**: Fixed sticky sidebar viewport height overflow (`lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto`), moved Feasibility insights directly below KPI stats in `Planner.jsx`, displayed active secondary tool names in `TopNav` `MoreMenu`, and tightened `MoneyField` spacing.

---

## 2. Completed in Version 1.3 (2026-11-18)

- [x] **Secret Server-Side Calculation Engine**: Moved `calculator.js` and `feasibilityEvaluator.js` from `src/utils/` into server-only `api/_lib/`, exposed via rate-limited `POST /api/calculate` (`api/calculate.js`) and `src/utils/apiClient.js`. Verified zero algorithm symbols or `.map` sourcemaps in `dist/assets/*.js`.
- [x] **Tier 1 Serverless Rate Feed (`GET /api/rates`)**: Added `api/rates.js` (Edge cached 1h) and updated `src/state.jsx` + `Home.jsx` + `Rates.jsx` to display a single `RATES_UPDATED_AT` (`18/11/2026`) timestamp.
- [x] **4 Digital Banks Market Rate & SBV Cap Audit**: Updated `CakeBank` (`6.90%` 6–24M + promo `9.1%` note), `Timo` (`4.75%` <6M cap, `6.20%–6.90%` + `8.20%` promo note), `LioBank` (`4.75%` 1M Pigg, `5.90%–6.70%`), and `TNEX` (`4.75%` <6M cap, `5.80%–6.50%` / `7.00%` special).
- [x] **6 UI/UX Fixes**: Added mobile sticky summary bar in `Planner.jsx`, cross-tool `PLANNER_STATE` pre-filling via `loadSavedPlannerState()`, caret-safe `NumberInput` in `ui.jsx`, direct `"Lập kế hoạch"` CTAs in `Rates.jsx`, expanded `@media print` tables in `index.css`, and unified `RATES_UPDATED_AT`.

---

## 2. Completed in Version 1.2 (2026-11-17)

- [x] **Dead v1 Files Cleanup**: Removed all 11 orphaned v1 files (`src/components/{Header,PassiveIncomePlanner,BankRateMatrix,BankInfoHub,InterestCalculatorPanel,LadderStrategyPlanner,CareerSalaryPlanner,MacroEconomicMode,ReferralHub}.jsx` and `src/utils/{pdfExporter,translations}.js`).
- [x] **Modernized `vercel.json` & `.gitignore`**: Updated `vercel.json` to `"framework": "vite"` and bumped `package.json` to `1.2.0`.
- [x] **`calculatePassiveIncomeRoadmap` Calculation Mode & Full Monthly Log**: Wired `calculationMode` (`NOMINAL_MONTHS` 1/12 vs `ACTUAL_DAYS` 30/365) and removed 24-month truncation in `monthByMonthLog`.
- [x] **Planner State Persistence, Shareable Link & Print/PDF**: Added `PLANNER_STATE` auto-save in `cryptoStorage`, included in `DataModal.jsx` backup/restore, added deep-link sharing and `@media print` styling.
- [x] **Custom Savings Ladder Split (`Ladder.jsx`)**: Exposed `"CUSTOM"` 2-term allocation strategy in UI.
- [x] **Partial vs. Full Early Withdrawal Simulator (`Calculator.jsx`)**: Added `calculateEarlyWithdrawalComparison` and interactive breakeven UI.
- [x] **Fisher Real Interest Rate (`Inflation.jsx`) & BankPicker in `Career.jsx`**: Added exact Fisher equation display and connected `Career.jsx` to `useRates()`.
- [x] **Rate Transparency (`Rates.jsx`, `banksData.js`, `bankPackagesData.js`)**: Reconciled Cake accumulate 6.70% rates, added `partialWithdrawal` badges and `rateTierNote`.

---

## 3. Future Backlog (`v1.13+` Roadmap)

- **CIC Credit Health & Loan Readiness Simulator (`/cic`)**: 5-pillar weighted simulator (`403–706` / Rank 1–10 + SBV Debt Groups 1–5) integrated with `/plan` passbooks; full spec in [PRODUCT_ROADMAP_CIC_AND_ADVISORS.md](./PRODUCT_ROADMAP_CIC_AND_ADVISORS.md).
- **Vietnam Financial Advisor & Wealth Butler Connector (`/advisors`)**: Verified advisor directory (`FIDT`, `FinPeace`, `AFA Capital`, VWA/CFP/CFA independents) with 1-click anonymized read-only snapshot sharing; full benchmark & architecture in [PRODUCT_ROADMAP_CIC_AND_ADVISORS.md](./PRODUCT_ROADMAP_CIC_AND_ADVISORS.md).
- **Multi-Goal Portfolio Tracking**: Allow users to track multiple active savings books (e.g., entering actual start dates and maturity dates) with maturity reminders.
- **Automated Unit Tests**: Add Vitest suite for `api/_lib/calculator.js` and `api/_lib/feasibilityEvaluator.js`.

---

## 4. Active Re-Sequenced `v2.7` Roadmap (`v2.7.3.0` → `v2.7.20.0` — 18 Planned Releases)

Full technical & legal blueprints in [PHASE1_V27_ENHANCEMENT_PLAN.md](./PHASE1_V27_ENHANCEMENT_PLAN.md) and [LEGAL_AND_COMPLIANCE_ROADMAP.md](./LEGAL_AND_COMPLIANCE_ROADMAP.md).

### Priority Wave 1 & Wave 2 — Legal Compliance, Cloud Sync Core & Bank Liquidated Assets (`/assets`) (`v2.7.3.x` → `v2.7.4.x`)
- [x] **`v2.7.3.x`** *(Priority 1 · `v2.7.3.0–.5` ✅ Wave 1 Complete)*: **Legal Compliance (L1–L3) & Cloud Wealth Sync Foundation** — strict opt-in cookie (`cookieManager.js`), Law `91/2025/QH15` + Decree `356/2025/NĐ-CP` citations, trilingual `/legal` center & bank non-affiliation footer, self-service Right to Erasure (`delete_account`) + explicit signup consent, one-time SQL migration (`user_wealth_state` + `shared_garden_snapshot` + `consent_accepted_at`), optimistic-locked `wealth_sync` API, 6 hardened keys in `cryptoStorage.js`, `wealthCloudSync.js`, & `scripts/_lib/politeFetch.js`. *(Next up: Priority Wave 2 `v2.7.4.0` Bank Liquidated Assets `/assets`.)*
- [ ] **`v2.7.4.x`** *(Priority 2 · `v2.7.4.0–.3` ✅ Done · Next `v2.7.4.4`→`.5`)*: **Vietnam Bank Liquidated Assets Dashboard (`/assets`) & Legal L4** *(replaces Big4)* — ~~`v2.7.4.0` PII Scrubber & allowlist; `v2.7.4.1–.2` all 4 AMC scrapers & CI workflow; `v2.7.4.3` `/assets` Dashboard UI with 78 live listings~~; remaining: `/plan` + `/cic` bridges & Law `37/2024/QH15` due-diligence checklist (`.4`), and PII/allowlist audit tests (`.5`).

### Wave 3 — Auto Cloud Sync, Passbooks v2, Multi-Goal & Co-op Sky Island (`v2.7.5.x` → `v2.7.13.x`)
- [ ] **`v2.7.5.x`** (`.0`→`.4`): Multi-Device Sky Island 2.5D & 8-Stage Trees Auto Sync (HUD Sync Pill + 3-way Conflict Resolver Modal).
- [ ] **`v2.7.6.x`** (`.0`→`.2`): Auto Cloud Sync for Real Passbooks & FX Portfolio + 1-Click Cloud Restore (`DataModal.jsx`).
- [ ] **`v2.7.7.x`** (`.0`→`.3`): Real Passbooks Tracker v2 — Edit Passbook, 1-Click TT14 Rollover & Archived Settled Passbooks tab.
- [ ] **`v2.7.8.x`** (`.0`→`.2`): Smart Maturity Alerts (`<=7d`) & Unwatered Tree (`>30d`) Reminder Center + recurring monthly `.ics`.
- [ ] **`v2.7.9.x`** (`.0`→`.2`): 2-Way Passbook ↔ Wealth Tree Auto-Link (`linkedTreeId`, `syncedPassbookIds` dedup, burst FX & auto House Lv.2–5 check).
- [ ] **`v2.7.10.x`** (`.0`→`.2`): Multi-Goal Parallel Buckets (`2–5` buckets = 100%) in `/plan` → Batch Plant onto unlocked Sky Island plots.
- [ ] **`v2.7.11.x`** (`.0`→`.2`): Couple & Family Co-op Sky Island — Part 1 (`sync_garden` RBAC blocking `viewer` + Personal ↔ Shared HUD toggle).
- [ ] **`v2.7.12.x`** (`.0`→`.2`): Couple & Family Co-op Sky Island — Part 2 (Named Co-op Activity Feed `<=30`, Partner 1 vs. 2 Ratio Bar & Household Badges).
- [ ] **`v2.7.13.x`** (`.0`→`.2`): Monthly Saving Streak, Net Worth Timeline Chart, Automated `tests/phase1-v27-suite.test.mjs` & `ARCHITECTURE.md` sync.

### Wave 4 — Gold 9999, Safe-Asset Mix, Tet Bonus Tax, PWA, Share Card, Advisor Brief & Graduation (`v2.7.14.x` → `v2.7.20.x`)
- [ ] **`v2.7.14.x`** (`.0`→`.2`): Gold 9999 & SJC Basket (`/fx?include=gold` + `GOLD_PORTFOLIO_STATE` Cloud Sync + Gold slice in `360° Net Worth`).
- [ ] **`v2.7.15.x`** (`.0`→`.1`): Safe-Asset Mix Simulator (`/plan` blend of VND Term Deposits + Gold + FX vs. Fisher inflation baseline).
- [ ] **`v2.7.16.x`** (`.0`→`.1`): 13th-Month Salary, Tet Bonus & Annual 2026 PIT Reconciliation (`/salary` under `NQ 110/2025` & `Luật 109/2025`) + 1-click garden bonus.
- [ ] **`v2.7.17.x`** (`.0`→`.2`): Installable PWA (`manifest.webmanifest` + `sw.js` caching `public/assets/garden/*`, strict network-only for `/api/*`).
- [ ] **`v2.7.18.x`** (`.0`→`.1`): Privacy-Safe Sky Island & Milestone Share Card (Canvas PNG `1080×1350` / `1200×630`, VND hidden by default).
- [ ] **`v2.7.19.x`** (`.0`→`.1`): 1-Click Anonymous Financial Brief (**Law `91/2025/QH15`** compliant) & 7-Day Read-Only Advisor Token (`/ecosystem` Beta + Profile Action Checklist).
- [ ] **`v2.7.20.x`** (`.0`→`.2`): Branch `v2.7` Graduation — Miu Vang Monthly Quests, Modular Refactor (`Planner.jsx` & `api/ecosystem.js`) & GitHub Actions CI Quality Gate before `v2.8.0.0`.
