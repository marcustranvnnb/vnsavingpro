# VnSavingPro — Living Brain Index

> **Last Synced**: 2026-12-16 (Version 2.7.4.10: Repeatable Cloud Dev Environment Setup — `.agents/environment.json` for Node 24 LTS & `npm ci`)
> **Current Architecture Version**: v2.7.4.10 (Living Wealth OS · Legal L1–L4 Complete · Blog Frameworks & Subscribe Digest · Daily AMC Diff + PDF Reader + Portal Totals · Responsive 600px Mobile Shell + `/assets` Pinned Nav · `@supabase/server` Backend · Zero Direct Client DB Access · 10/12 Vercel Functions · Demo Account · Node 24 Cloud Dev Config)
> **Deployment Status**: Clean URLs (`/`, `/plan`, `/fx`, `/salary`, `/ecosystem`, `/rates`, `/referral`, `/blog`, ...) live on `main` (`https://github.com/marcustranvnnb/vnsavingpro.git`).

---

## Knowledge Base Map

| Document | Purpose | When to Read |
| :--- | :--- | :--- |
| [INDEX.md](./INDEX.md) | Master project snapshot, route map, and active vs. legacy file registry | Start of every review, feedback, or planning task |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Active v2 component tree, state management, routing, build chunks, and UI system | Before modifying UI, pages, state, or build/deployment configs |
| [DOMAIN_AND_FORMULAS.md](./DOMAIN_AND_FORMULAS.md) | Financial formulas (SBV Circular 14, passive income solver, ladder matrix) & bank data | Before reviewing calculations, financial accuracy, or bank rates |
| [REVIEW_CHECKLIST.md](./REVIEW_CHECKLIST.md) | Living audit rubric, known technical debt, UX/financial feedback items, and backlog | When asked to review the project or suggest improvements |
| [CHANGELOG_AND_DECISIONS.md](./CHANGELOG_AND_DECISIONS.md) | Chronological Architecture Decision Records (ADRs) and change history | To understand why past changes were made and log new updates |
| [LEGAL_AND_COMPLIANCE_ROADMAP.md](./LEGAL_AND_COMPLIANCE_ROADMAP.md) | Vietnam 2026 privacy & cybersecurity compliance (`Law 91/2025/QH15`, `NĐ 356/2025`, `Law 37/2024`, `NĐ 147/2024`, bank non-affiliation, L1–L4 rollout) | Before touching cookies/auth/consent, `/legal`, `/assets`, or web scrapers |
| [PHASE1_V27_ENHANCEMENT_PLAN.md](./PHASE1_V27_ENHANCEMENT_PLAN.md) | Re-sequenced 18-release `v2.7` roadmap (`v2.7.3.x` Legal L1–L3 + Sync Core → `v2.7.4.x` Bank Liquidated Assets `/assets` → `v2.7.5.x–v2.7.20.x`) | Before implementing any `v2.7.3+` feature |
| [PRODUCT_ROADMAP_CIC_AND_ADVISORS.md](./PRODUCT_ROADMAP_CIC_AND_ADVISORS.md) | Strategic design for CIC Credit Health estimator (`/cic`) & Vietnam Advisor/Butler connector (`/advisors`) + domestic competitor benchmark | Before building or scoping CIC scoring or financial advisor integrations |

---

## Product Summary

**VnSavingPro v2.0** is a Vietnamese **Personal, Couple & Family Wealth Management Platform** structured around **4 User Roles** (`Individual` with Couple/Family switching & upgrades, `Verified Financial Expert`, `Community-Voted Planner` with 1-click plan cloning — also earnable by Experts, and `Financial Steward`) and **3 Tool Suites** (**Digital Bank Savings**, **Live FX Currency Management**, and **Vietnam 2026 Statutory Payroll, 5-Bracket PIT & Social Insurance**).

### Active Routes & Feature Modules (`src/pages/`)

| Route | Tool ID | Active File | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `home` | [src/pages/Home.jsx](../../src/pages/Home.jsx) | Platform landing page featuring 3 Tool Suites, 4 User Roles, Bank Security & Blog Spotlight, QuickEstimate & Unikorn Showcase |
| `/plan` | `plan` | [src/pages/Planner.jsx](../../src/pages/Planner.jsx) | Flagship Passive Income & Household Roadmap solver (Cá nhân/Cặp đôi/Gia đình, Fund-First EF, stress test), feasibility score, Chart.js projection, and Google Docs/CSV export |
| `/fx` | `fx` | [src/pages/FxManager.jsx](../../src/pages/FxManager.jsx) | Live Vietcombank FX rates, bidirectional Cash/Transfer/Sell converter, multi-currency wealth valuation, `-5%..+10%` stress-test, target watchlist & VND bank savings hurdle |
| `/salary` | `salary` | [src/pages/SalaryInsurance.jsx](../../src/pages/SalaryInsurance.jsx) | Vietnam 2026 Gross↔Net, 5-bracket PIT (`Law 109/2025` + `NQ 110/2025`), `2.53M` reference salary (`NĐ 161/2026`), regional wages (`NĐ 293/2025` / `NĐ 399/2026`), BHTN (`74/2025`), Maternity & Lump-Sum (`41/2024`) |
| `/ecosystem` | `ecosystem` | [src/pages/Ecosystem.jsx](../../src/pages/Ecosystem.jsx) | 4-Role Ecosystem hub: vote & 1-click Clone community-voted plan templates, browse/apply Verified Experts, and issue/accept/sync Financial Steward mandates |
| `/cic` | `cic` | [src/pages/CicLoanSimulator.jsx](../../src/pages/CicLoanSimulator.jsx) | Zero-PII CIC Credit Health (`403–706`, Rank `1–10`, SBV Debt Groups `1–5`), Passbook Pledge vs. Early Break, & 2-Stage Home Loan vs. Rent simulator (`api/_lib/cicAndLoanVietnam.js`) |
| `/garden` | `garden` | [src/pages/Garden.jsx](../../src/pages/Garden.jsx) | Personal 2.5D Isometric Sky Island Garden ([IsometricSkyIsland.jsx](../../src/components/IsometricSkyIsland.jsx), [WealthTreeGarden.jsx](../../src/components/WealthTreeGarden.jsx), [wealthTreesData.js](../../src/data/wealthTreesData.js), [islandProgressionData.js](../../src/data/islandProgressionData.js), `public/assets/garden/`): 63 transparent 2.5D game sprites, 8-stage biological growth (`SEED` → `HARVEST`), 5 evolving House levels (`Lv.1–5` unlocking `6→12` plots) & 4 landmarks linked directly to Core Plan (`/plan`, Passbooks, `/fx`, `/cic`), live tree sway, watering-can burst FX & 3D Miu Vang |
| `/rates` | `rates` | [src/pages/Rates.jsx](../../src/pages/Rates.jsx) | Interactive rate comparison matrix (`1W`–`36M`), inline custom rate overrides, detailed bank packages & Tab 3 **Security & Account-Opening Perks** (`CUSTOM_REFERRAL_CODES` + QR + 5-step audit) |
| `/assets` | `assets` | [src/pages/BankAssets.jsx](../../src/pages/BankAssets.jsx) | Vietnam Bank Liquidated Assets Dashboard (`/assets`, `/tai-san-thanh-ly`, `/amc`): PII-scrubbed overview & filters for BIDV AMC, Agribank AMC, VietinBank AMC & MB AMC linking directly to official bank portals (`0` extra Vercel functions) |
| `/referral` | `referral` | [src/pages/Rates.jsx](../../src/pages/Rates.jsx) | Direct entry to Digital Bank Legal Security (SBV parent licenses, DIV, Decision 2345 NFC, Closed-Loop rule) & New-Account Referral Perks (`/uu-dai`, `/bao-mat-ngan-hang`) |
| `/blog` | `blog` | [src/pages/Blog.jsx](../../src/pages/Blog.jsx) | Trilingual Financial Knowledge & Strategy Blog (`/blog`, `/blog?post=<slug>`) with category filters, search, reading bookmarks & direct calculator CTAs |
| `/calculator` | `calculator` | [src/pages/Calculator.jsx](../../src/pages/Calculator.jsx) | Side-by-side comparison of 3 interest calculation methods: Actual Days/365 (SBV Circular 14), Nominal Months/12, and Monthly Compounding |
| `/ladder` | `ladder` | [src/pages/Ladder.jsx](../../src/pages/Ladder.jsx) | Multi-tranche Savings Ladder simulator with household 1M–3M Emergency Fund liquidity coverage & 2-earner split |
| `/career` | `career` | [src/pages/Career.jsx](../../src/pages/Career.jsx) | Models how annual raises vs. job hopping accelerate financial freedom for 1 or 2 earners (`SAME`/`STATIC`) |
| `/inflation` | `inflation` | [src/pages/Inflation.jsx](../../src/pages/Inflation.jsx) | Real interest rate & future purchasing power erosion calculator |
| `/contributors` | `contributors` | [src/pages/Contributors.jsx](../../src/pages/Contributors.jsx) | Community Hall of Fame honoring opt-in contributors, transparent feedback-to-shipped timeline, and Unikorn showcase |
| `/profile` | `profile` | [src/pages/Profile.jsx](../../src/pages/Profile.jsx) | Personal profile, v2.0 role progress & badges, Couple switch / Couple→Family upgrade lifecycle, shared invites & multi-tool run history |
| `/legal` | `legal` | [src/pages/Legal.jsx](../../src/pages/Legal.jsx) | Trilingual Legal Hub (`/legal`, `/privacy`, `/terms`, `/notice-takedown`): Law `91/2025/QH15` Privacy Policy, Financial Disclaimers, Bank Non-Affiliation & 24–48h Notice-Takedown |

---

## File Registry (v2.7.4.10 Living Wealth OS · Node 24 Cloud Dev Config · 63 Sky Island Assets · 8 Tree Growth Stages · Core-Linked Houses · 3D Miu Vang · Demo Account)

- **Cloud Environment & Agent Skills (`.agents/`)**: `.agents/environment.json` (idempotent Node 24 LTS + `npm ci` install config), `.agents/skills/{project-brain,supabase-server}/SKILL.md`
- **Database & Schema (`supabase/`)**: `supabase/schema.sql`, `supabase/migrations/{20261123_v111_security_and_history,20261123_v112_collaborative_planning,20261123_v200_wealth_platform,20261124_v210_advisor_hardening,20261127_v271_zero_direct_db_access,20261201_v273_wealth_cloud_sync,20261201_v274_newsletter_subscribers}.sql` (`bank_rate_snapshots`, `user_feedback`, `saved_plans`, `profiles`, `calculation_history`, `household_collaborations`, `household_spaces`, `community_plan_templates`, `community_template_votes`, `steward_mandates`, `usage_quotas`, `quota_alerts_log`, `user_wealth_state`, `newsletter_subscribers` + `service_role`-only RLS)
- **Serverless API (`api/`, `10/12` Vercel Free-Tier functions)**: `api/rates.js`, `api/fx.js`, `api/calculate.js`, `api/ecosystem.js`, `api/feedback.js`, `api/plans.js`, `api/history.js`, `api/collaborations.js`, `api/quota-status.js`, `api/cron/sync-rates.js`, `api/_lib/{calculator,feasibilityEvaluator,householdAnalytics,fxRatesCache,fxCalculator,salaryVietnam,cicAndLoanVietnam,http,liveRatesCache,rateLimit,security,supabase,resend,quotaGuard,wealthSync,newsletter}.js`
- **Automated Scrapers, Audit Gate, Keepalive & Scheduling (`scripts/`, `.github/`)**: `scripts/scrape-{tnex,timo,liobank,cake,all,bamc,agribankamc,vietinbankamc,mbamc,bank-assets}.js`, `scripts/audit-bank-assets.js`, `scripts/bump-version.js`, `scripts/_lib/{rateUpdater,politeFetch,assetPiiScrubber,pdfAssetExtractor}.js`, `scripts/register-daily-9am-task.ps1` (Monthly 1st `09:00`), `.github/workflows/{daily-rates-sync,sync-bank-assets,keepalive-supabase}.yml` (Node 24 LTS)
- **Root, i18n, Layout & State (`src/`)**: `src/main.jsx`, `src/App.jsx`, `src/state.jsx`, `src/tools.js`, `src/version.json`, `src/index.css`, `src/i18n/index.jsx`, `src/layout/{DisplayModeContext.jsx,viewportMetrics.js}`
- **Pages (`src/pages/`)**: `src/pages/{Home,Planner,FxManager,SalaryInsurance,Ecosystem,CicLoanSimulator,Garden,Rates,BankAssets,Blog,Calculator,Ladder,Career,Inflation,Contributors,Auth,Profile,Legal}.jsx` (`referral` routed directly to `Rates` Tab 3)
- **Shared Components**: `src/components/{Layout,AdaptiveLayout,LuckyCatMascot,IsometricSkyIsland,SplashScreen,OnboardingModal,StageCarousel,SavePlanPromptCard,ActivePassbooksTracker,UnifiedNetWorthCard,WealthTreeGarden,NewsletterSubscribeCard,ui,BankPicker,GrowthChart,DataModal,FeedbackWidget,CookieBanner,AuthModal,PocValidationOverlay,HouseholdModeSwitch,HouseholdInsightsCard}.jsx`
- **Data & Assets**: `src/data/{banksData,bankPackagesData,bankSecurityAndPerksData,blogData,wealthTreesData,islandProgressionData,contributorsData}.js`, `src/data/scraped/{tnex-latest,timo-latest,liobank-latest,cake-latest,bank-assets}.json`, `public/assets/garden/{sky-island-map.jpg,trees/*.png,stages/*.png,houses/*.png,mascot/*.png,props/*.png}`
- **Client Utilities**: `src/utils/{apiClient,assetBridge,supabaseClient,googleDocsExporter,format,cryptoStorage,cookieManager,wealthCloudSync}.js`
