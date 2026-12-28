import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  ChevronDown,
  Clock,
  Cloud,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Gift,
  Heart,
  Home as HomeIcon,
  Lock,
  LogIn,
  Newspaper,
  Scale,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  Users,
  Waves,
  Zap,
} from 'lucide-react';
import { APP_VERSION, getLocalizedTools } from '../tools.js';
import { BLOG_POSTS } from '../data/blogData.js';
import bankAssetsData from '../data/scraped/bank-assets.json';
import { UNIKORN_BADGE_IMG_URL, UNIKORN_EMBED_URL, UNIKORN_PRODUCT_URL } from '../data/contributorsData.js';
import { useI18n } from '../i18n/index.jsx';
import { href, navigate, useRates, useToast } from '../state.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useServerCalc } from '../utils/apiClient.js';
import { computeListingAge } from '../utils/assetBridge.js';
import { compact, chip, fmt, pct } from '../utils/format.js';
import { HouseholdModeSwitch } from '../components/HouseholdModeSwitch.jsx';
import { NewsletterSubscribeCard } from '../components/NewsletterSubscribeCard.jsx';
import { BreathingWaveHero } from '../components/BreathingWaveHero.jsx';
import { HumanGreetingBar } from '../components/HumanGreetingBar.jsx';
import { AdaptiveGrid, DualPaneSection, PageContainer } from '../components/AdaptiveLayout.jsx';
import { LuckyCatFortuneModal } from '../components/LuckyCatMascot.jsx';
import { useDisplayMode } from '../layout/DisplayModeContext.jsx';
import { Badge, BankMark, Button, Card, Chip, Segmented, cx } from '../components/ui.jsx';

const TARGETS = [5_000_000, 10_000_000, 20_000_000, 30_000_000];
const SAVINGS = [3_000_000, 5_000_000, 10_000_000, 20_000_000];

const HOUSEHOLD_EF_NOTE = {
  vi: {
    INDIVIDUAL: 'Cá nhân · Quỹ dự phòng khuyến nghị: 4 tháng chi tiêu',
    COUPLE: 'Cặp đôi · Quỹ dự phòng khuyến nghị: 6 tháng chi tiêu',
    FAMILY: 'Gia đình · Quỹ dự phòng khuyến nghị: 6–12 tháng chi tiêu',
  },
  en: {
    INDIVIDUAL: 'Individual · Recommended Emergency Fund: 4 months of expenses',
    COUPLE: 'Couple · Recommended Emergency Fund: 6 months of expenses',
    FAMILY: 'Family · Recommended Emergency Fund: 6–12 months of expenses',
  },
  ja: {
    INDIVIDUAL: '個人 · 推奨緊急資金：生活費4ヶ月分',
    COUPLE: 'カップル · 推奨緊急資金：生活費6ヶ月分',
    FAMILY: '家族 · 推奨緊急資金：生活費6〜12ヶ月分',
  },
};

const HOUSEHOLD_CONFIG = {
  INDIVIDUAL: {
    id: 'INDIVIDUAL',
    icon: User,
    badge: { vi: 'Dự phòng 4 tháng', en: '4-Month Buffer', ja: '緊急資金 4ヶ月分' },
    title: { vi: 'Cá nhân độc lập', en: 'Individual Planner', ja: '個人（シングル）' },
    subtitle: { vi: 'Tối ưu 1 nguồn thu + thu nhập phụ', en: '1 primary earner + side income', ja: '本業＋副収入を効率運用' },
    highlights: {
      vi: [
        'Gộp lương chính, freelance & đầu tư thành dòng tiền rõ ràng',
        'Theo dõi Quỹ dự phòng 4 tháng & tỷ lệ phủ chi tiêu',
        'So sánh nhanh ngân hàng lãi cao cho khoản gửi linh hoạt',
      ],
      en: [
        'Combine full-time salary, freelance & investments in one cash flow',
        'Track your 4-month Emergency Fund and expense coverage ratio',
        'Spot the highest-yield digital bank for flexible or term deposits',
      ],
      ja: [
        '本業・副業・投資収入を1つの明確なキャッシュフローに統合',
        '4ヶ月分の緊急防衛資金と生活費カバー率をリアルタイム追跡',
        '柔軟性の高い高金利ネット銀行をひと目で比較',
      ],
    },
    cta: { vi: 'Lập kế hoạch Cá nhân', en: 'Start Individual Plan', ja: '個人プランを作成' },
    tools: ['plan', 'assets', 'salary', 'fx'],
  },
  COUPLE: {
    id: 'COUPLE',
    icon: Users,
    badge: { vi: 'Dự phòng 6 tháng', en: '6-Month Buffer', ja: '緊急資金 6ヶ月分' },
    title: { vi: 'Cặp đôi (2 người)', en: 'Couple (2 Earners)', ja: 'カップル（2人）' },
    subtitle: { vi: 'Đồng bộ mục tiêu tài chính chung', en: 'Align shared financial milestones', ja: 'ふたりの資産目標を同期' },
    highlights: {
      vi: [
        'Chia khoản góp theo tỷ lệ thu nhập, 50/50 hoặc tự chỉnh %',
        'Quỹ dự phòng 6 tháng thanh khoản tách biệt kỳ hạn dài',
        'Stress-test sức chịu đựng khi 1 trong 2 tạm giảm thu nhập',
      ],
      en: [
        'Split monthly contributions proportionally, 50/50, or custom %',
        'Keep a liquid 6-month buffer separate from long-term deposits',
        'Stress-test household resilience if either partner pauses income',
      ],
      ja: [
        '収入比例・50/50・自由割合で毎月の積立負担を公平に配分',
        '6ヶ月分の緊急資金と長期定期預金を明確に分離管理',
        'どちらか一方の収入が減った場合の耐久力をストレステスト',
      ],
    },
    cta: { vi: 'Lập kế hoạch Cặp đôi', en: 'Start Couple Plan', ja: 'カップル配分を作成' },
    tools: ['plan', 'cic', 'assets', 'ladder'],
  },
  FAMILY: {
    id: 'FAMILY',
    icon: HomeIcon,
    badge: { vi: 'Dự phòng 6–12 tháng', en: '6–12 Mo Buffer', ja: '緊急資金 6〜12ヶ月分' },
    title: { vi: 'Gia đình có người phụ thuộc', en: 'Family with Dependents', ja: 'ファミリー（扶養家族あり）' },
    subtitle: { vi: 'Bảo vệ an toàn tài chính trụ cột', en: 'Protect household & dependents', ja: '家族と大黒柱の安全網を保護' },
    highlights: {
      vi: [
        'Tách riêng chi phí cố định & chi phí nuôi con / bố mẹ',
        'Bật chế độ Ưu tiên lấp Quỹ dự phòng trước (Fund-First)',
        'Cảnh báo tự động khi tỷ trọng thu nhập trụ cột từ ≥ 75%',
      ],
      en: [
        'Separate fixed household costs from child & dependent expenses',
        'Toggle Fund-First mode to fill your Emergency Fund before compounding',
        'Auto-warn on breadwinner income concentration at >= 75%',
      ],
      ja: [
        '固定生活費と養育・扶養コストを分けて正確に把握',
        '緊急資金優先モード（Fund-First）で安全網を先に完成',
        '1人の収入比率が75%以上のとき集中リスクを自動警告',
      ],
    },
    cta: { vi: 'Lập kế hoạch Gia đình', en: 'Start Family Plan', ja: '家族の防衛資金を試算' },
    tools: ['plan', 'salary', 'cic', 'ecosystem'],
  },
};

const INITIAL_ESTIMATE = {
  timeText: '...',
  requiredPrincipal: 0,
  compoundSharePct: 0,
  monthsNeeded: 0,
};

const AMC_SOURCES = Object.values(bankAssetsData?.sources || {});
const AMC_PORTAL_TOTAL =
  Number(bankAssetsData?.portalCoverage?.estimatedPortalTotal) ||
  AMC_SOURCES.reduce((sum, s) => sum + (Number(s?.portalTotalCount) || 0), 0);

const hasPdf = (item) => Array.isArray(item?.pdfAttachments) && item.pdfAttachments.length > 0;

const SPOTLIGHT_ASSETS = (Array.isArray(bankAssetsData?.items) ? bankAssetsData.items : [])
  .filter((item) => item?.status === 'ACTIVE' && Number(item?.startingPriceVnd) > 0)
  .sort((a, b) => {
    const pdfDiff = Number(hasPdf(b)) - Number(hasPdf(a));
    if (pdfDiff !== 0) return pdfDiff;
    const pubA = a.publishedDate || '';
    const pubB = b.publishedDate || '';
    if (Boolean(pubA) !== Boolean(pubB)) return pubB ? 1 : -1;
    if (pubA !== pubB) return pubB.localeCompare(pubA);
    return (Number(b.startingPriceVnd) || 0) - (Number(a.startingPriceVnd) || 0);
  })
  .slice(0, 3);

const parseDmy = (s) => {
  const m = String(s || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? Number(`${m[3]}${m[2]}${m[1]}`) : 0;
};

const HOME_BLOG_POSTS = [...BLOG_POSTS]
  .sort((a, b) => {
    const rA = a.reasoningFlow || a.articleType === 'framework' ? 1 : 0;
    const rB = b.reasoningFlow || b.articleType === 'framework' ? 1 : 0;
    if (rA !== rB) return rB - rA;
    const fA = a.featured ? 1 : 0;
    const fB = b.featured ? 1 : 0;
    if (fA !== fB) return fB - fA;
    return parseDmy(b.publishedAt) - parseDmy(a.publishedAt);
  })
  .slice(0, 3);

function QuickEstimate() {
  const { best, ratesSyncMeta } = useRates();
  const { lang, tx } = useI18n();
  const [householdMode, setHouseholdMode] = useState('INDIVIDUAL');
  const [target, setTarget] = useState(10_000_000);
  const [saving, setSaving] = useState(5_000_000);
  const [hasInteracted, setHasInteracted] = useState(false);
  const top = best('12M');

  const serverDefault = ratesSyncMeta?.defaultQuickEstimate;
  const seededEstimate =
    serverDefault && serverDefault.timeText
      ? {
          timeText: serverDefault.timeText[lang] || serverDefault.timeText.vi || '...',
          requiredPrincipal: serverDefault.requiredPrincipal || 0,
          compoundSharePct: serverDefault.compoundSharePct || 0,
          monthsNeeded: serverDefault.monthsNeeded || 0,
        }
      : INITIAL_ESTIMATE;

  const matchesServerSeed =
    Boolean(serverDefault) &&
    target === serverDefault.target &&
    saving === serverDefault.saving &&
    Math.abs((top?.rate || 0) - serverDefault.rate) < 0.001;

  const shouldFetchLive =
    hasInteracted || (Boolean(ratesSyncMeta?.loaded) && !matchesServerSeed);

  const { data: r, loading } = useServerCalc(
    'quick_estimate',
    {
      targetMonthlyInterest: target,
      monthlySavingsAmount: saving,
      initialCapital: 0,
      annualInterestRate: top.rate,
    },
    seededEstimate,
    { enabled: shouldFetchLive }
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-400">
          {tx('Lãi suất tham chiếu 12T', '12M reference yield', '12ヶ月基準金利')}
        </span>
        <Badge tone="success">
          <Zap className="size-3" /> {top.bank.name} {pct(top.rate, 2, lang)}
        </Badge>
      </div>

      <div className="mt-3">
        <HouseholdModeSwitch value={householdMode} onChange={setHouseholdMode} compact />
        <p className="mt-1.5 text-[11px] text-zinc-400">{HOUSEHOLD_EF_NOTE[lang][householdMode]}</p>
      </div>

      <div className="mt-3.5 text-[13px] text-zinc-400">
        {tx('Tôi muốn nhận mỗi tháng', 'Desired monthly passive income', '毎月の目標不労所得')}
      </div>
      <div className="scroll-strip no-scrollbar mt-1.5 flex gap-1.5 pb-0.5 sm:flex-wrap">
        {TARGETS.map((v) => (
          <Chip
            key={v}
            className="scroll-strip-item"
            active={target === v}
            onClick={() => {
              setHasInteracted(true);
              setTarget(v);
            }}
          >
            {chip(v, lang)}
          </Chip>
        ))}
      </div>

      <div className="mt-3.5 text-[13px] text-zinc-400">
        {tx('Mỗi tháng tôi tiết kiệm được', 'Monthly savings deposit', '毎月の積立可能額')}
      </div>
      <div className="scroll-strip no-scrollbar mt-1.5 flex gap-1.5 pb-0.5 sm:flex-wrap">
        {SAVINGS.map((v) => (
          <Chip
            key={v}
            className="scroll-strip-item"
            active={saving === v}
            onClick={() => {
              setHasInteracted(true);
              setSaving(v);
            }}
          >
            {chip(v, lang)}
          </Chip>
        ))}
      </div>

      <div className={cx('mt-4 border-t border-white/[0.06] pt-4 transition-opacity', loading && 'opacity-70')}>
        <div className="text-xs text-zinc-500">
          {tx('Bạn sẽ đạt mục tiêu sau', 'Time to reach target', '目標達成までの期間')}
        </div>
        <div className="mt-1 break-words text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
          {r.timeText}
        </div>
        <div className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
          {tx('Cần tích luỹ', 'Target principal', '必要元本')}{' '}
          <span className="font-medium text-white">{compact(r.requiredPrincipal, lang)}</span> —{' '}
          {tx('lãi kép đóng góp', 'compound interest share', '複利利息の割合')}{' '}
          <span className="font-medium text-emerald-300">{pct(r.compoundSharePct, 0, lang)}</span>.
        </div>
      </div>

      <Button
        as="a"
        href={href('plan', { target, saving, hh: householdMode })}
        variant="primary"
        className="mt-4 w-full"
      >
        {tx('Xem lộ trình chi tiết', 'Open Detailed Roadmap', '詳細ロードマップを見る')} <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}

function HeroWorkbenchCard() {
  const { tx } = useI18n();
  const [panelTab, setPanelTab] = useState('estimate');

  return (
    <Card className="glass-panel relative overflow-hidden p-4 sm:p-6">
      <div className="pointer-events-none absolute -right-20 -top-20 size-52 rounded-full bg-[#4F7F78]/15 blur-3xl" />
      <div className="relative">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Segmented
            size="sm"
            value={panelTab}
            onChange={setPanelTab}
            options={[
              { value: 'estimate', label: tx('Ước tính nhanh', 'Quick Estimate', 'クイック試算') },
              { value: 'wave', label: tx('Sóng 24 tháng', '24M Wave', '24ヶ月ウェーブ') },
            ]}
          />
          <Badge tone="brand">{APP_VERSION}</Badge>
        </div>

        {panelTab === 'estimate' ? (
          <QuickEstimate />
        ) : (
          <div className="space-y-4">
            <BreathingWaveHero compact className="border-0 bg-transparent p-0" />
            <p className="text-xs leading-relaxed text-zinc-400">
              {tx(
                'Biểu đồ tổng hợp tự động từ kế hoạch tích lũy, sổ tiết kiệm thực tế và các mốc check-in trong Khu Vườn Ảo của bạn.',
                'Automatically reflects your saved plan, active bank passbooks, and Virtual Orchard check-ins.',
                '保存済みプラン・定期預金・バーチャル果樹園のチェックイン履歴を自動反映します。'
              )}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button as="a" href={href('garden')} variant="primary" size="md">
                <Waves className="size-4" /> {tx('Mở Vườn Ảo', 'Open Orchard', '果樹園へ')}
              </Button>
              <Button as="a" href={href('profile')} variant="secondary" size="md">
                {tx('Tài sản 360°', '360° Net Worth', '資産360°')} <ArrowUpRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function BankAssetsSpotlight() {
  const { lang, tx } = useI18n();
  const { mode } = useDisplayMode();
  const isMobileMode = mode === 'mobile';

  const renderAssetCard = (item, extraClass = '') => {
    const age = computeListingAge(item.publishedDate, item.firstSeenAt);
    return (
      <a
        key={item.id}
        href={href('assets')}
        className={cx(
          'card-interactive flex min-w-0 flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 hover:border-[#4F7F78]/40 hover:bg-elevated',
          extraClass
        )}
      >
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{item.shortBankName || item.bankName}</Badge>
            {hasPdf(item) && (
              <Badge tone="brand">
                <FileText className="size-3" /> PDF
              </Badge>
            )}
          </div>
          <h3 className="mt-2.5 line-clamp-2 text-sm font-semibold text-white">{item.title}</h3>
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="text-base font-semibold text-[#4F7F78] tabular-nums">
              {compact(item.startingPriceVnd, lang)}
            </div>
            {item.province && <div className="truncate text-[11px] text-zinc-500">{item.province}</div>}
          </div>
          {age && (
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 tabular-nums">
              <Clock className="size-3" />
              {age.isEstimatedFromSync ? `${tx('Thấy từ', 'Seen', '確認')} ` : ''}
              {age.ageLabel[lang] || age.ageLabel.vi}
            </span>
          )}
        </div>
      </a>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="warning">
            <Building2 className="size-3" /> {tx('4 AMC chính thức', '4 Official AMCs', '公式AMC 4行')}
          </Badge>
          <Badge tone="brand">
            <FileText className="size-3" /> {tx('Đọc PDF tự động', 'Auto PDF Reader', 'PDF自動解析')}
          </Badge>
          <Badge tone="success">
            <Scale className="size-3" /> {tx('Luật 37/2024/QH15', 'Law 37/2024/QH15', '法37/2024/QH15')}
          </Badge>
        </div>
        <Button as="a" href={href('assets')} variant="primary" size="sm">
          {tx('Mở toàn bộ Sàn Tài Sản', 'Open Full Assets Board', '全件を見る')}
          <ArrowRight className="size-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {AMC_SOURCES.map((src) => (
          <a
            key={src.bankId || src.bankName}
            href={href('assets')}
            className="card-interactive min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 hover:border-[#4F7F78]/40"
          >
            <div className="truncate text-xs font-medium text-zinc-400">{src.bankName}</div>
            <div className="mt-1 text-lg font-semibold tracking-tight text-white tabular-nums sm:text-xl">
              {src.portalTotalSource === 'pagination_estimate' ? '~' : ''}
              {fmt(src.portalTotalCount || src.count || 0, lang)}
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
              {tx(`${fmt(src.activeCount || 0, lang)} tin đang hoạt động`, `${fmt(src.activeCount || 0, lang)} active`, `${fmt(src.activeCount || 0, lang)}件公開中`)}
            </div>
          </a>
        ))}
      </div>

      {SPOTLIGHT_ASSETS.length > 0 && (
        isMobileMode ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-end text-[11px] font-medium text-zinc-500">
              <span>{tx('Vuốt ngang →', 'Swipe →', '横スワイプ →')}</span>
            </div>
            <div className="mobile-snap-rail no-scrollbar -mx-1 px-1">
              {SPOTLIGHT_ASSETS.map((item) => renderAssetCard(item, 'mobile-snap-card'))}
            </div>
          </div>
        ) : (
          <AdaptiveGrid cols={{ mobile: 1, tablet: 2, duo: 2, desktop: 3 }} hingeAligned>
            {SPOTLIGHT_ASSETS.map((item) => renderAssetCard(item))}
          </AdaptiveGrid>
        )
      )}
    </div>
  );
}

function RateSnapshot() {
  const { banks, getRate, updatedAt } = useRates();
  const { lang, tx } = useI18n();
  const rows = banks.map((b) => ({ bank: b, rate: getRate(b, '12M') })).sort((a, b) => b.rate - a.rate);
  const max = rows[0]?.rate || 1;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-white">
              {tx('Xếp hạng lãi suất 12 tháng (%/năm)', '12-Month Savings Ranking (% p.a.)', '12ヶ月定期預金ランキング')}
            </h3>
            <Badge tone="brand">{tx(`Đồng bộ ${updatedAt}`, `Synced ${updatedAt}`, `同期 ${updatedAt}`)}</Badge>
          </div>
          <a href={href('rates')} className="inline-flex items-center gap-1 text-xs font-medium text-[#4F7F78] hover:underline">
            {tx('Tất cả kỳ hạn', 'All tenures', '全期間')} <ArrowUpRight className="size-3.5" />
          </a>
        </div>
        <div className="mt-4 space-y-3.5">
          {rows.map(({ bank, rate }, i) => (
            <div key={bank.id} className="flex items-center gap-3">
              <BankMark bank={bank} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium text-zinc-200">{bank.name}</span>
                  <span className={cx('shrink-0 text-sm font-semibold tabular-nums', i === 0 ? 'text-emerald-300' : 'text-white')}>
                    {pct(rate, 2, lang)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={cx('h-full rounded-full', i === 0 ? 'bg-[#4F7F78]' : 'bg-zinc-500/50')}
                    style={{ width: `${(rate / max) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="success">
              <ShieldCheck className="size-3" /> {tx('Pháp lý NHNN · QĐ 2345', 'SBV Security & 2345', '安全性＆生体認証')}
            </Badge>
            <Badge tone="warning">
              <Gift className="size-3" /> {tx('Ưu đãi 20k–50k', '20k–50k Perks', '開設特典')}
            </Badge>
          </div>
          <h3 className="text-sm font-semibold text-white">
            {tx('Kiểm chứng Bảo mật & Ưu đãi Mở tài khoản', 'Verify Bank Security & Welcome Perks', 'ネット銀行の安全性＆口座開設特典')}
          </h3>
          <p className="text-xs leading-relaxed text-zinc-400">
            {tx(
              'Tra cứu ngân hàng mẹ bảo trợ, Bảo hiểm tiền gửi Việt Nam (DIV) và mã ưu đãi chính thức cho Cake, Timo, LioBank & TNEX.',
              'Check parent bank licenses, DIV deposit insurance, and official welcome perks for Cake, Timo, LioBank & TNEX.',
              '母体銀行の認可・預金保険と主要4行の口座開設特典をまとめて確認できます。'
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as="a" href={href('rates', { tab: 'security' })} variant="primary" size="sm">
            <ShieldCheck className="size-3.5" /> {tx('Bảo mật & Ưu đãi', 'Security & Perks', '安全性・特典')}
          </Button>
          <Button as="a" href={href('rates')} variant="secondary" size="sm">
            <BarChart3 className="size-3.5" /> {tx('Bảng lãi suất đầy đủ', 'Full Rate Table', '金利一覧')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Home({ onOpenAuth, onOpenData, onOpenOnboarding }) {
  const { best, updatedAt } = useRates();
  const { user, signInAsDemo } = useAuth();
  const { lang, tx } = useI18n();
  const notify = useToast();
  const { mode, duoPosture } = useDisplayMode();
  const [fortuneOpen, setFortuneOpen] = useState(false);
  const [spotlightTab, setSpotlightTab] = useState('assets');
  const [selectedHousehold, setSelectedHousehold] = useState('INDIVIDUAL');
  const [showAllTools, setShowAllTools] = useState(false);

  const top = best('12M');
  const localizedTools = getLocalizedTools(lang);
  const isMobileMode = mode === 'mobile';
  const compactFold = mode === 'duo' && duoPosture === 'tabletop';

  const activeHousehold = HOUSEHOLD_CONFIG[selectedHousehold] || HOUSEHOLD_CONFIG.INDIVIDUAL;
  const ActiveHouseholdIcon = activeHousehold.icon;
  const recommendedTools = activeHousehold.tools
    .map((id) => localizedTools.find((t) => t.id === id))
    .filter(Boolean);
  const remainingTools = localizedTools.filter((t) => !activeHousehold.tools.includes(t.id));

  return (
    <>
      {/* TIER 1 — Hero "Nhịp Thở" 2 Cột (Left: Greeting + Copy + 3 KPIs · Right: 2-in-1 Estimate / 24M Wave) */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="hero-aura pointer-events-none absolute inset-0" />
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <PageContainer
          className={cx(
            'relative',
            compactFold ? 'pb-8 pt-5' : isMobileMode ? 'pb-7 pt-3' : 'pb-12 pt-8 sm:pb-14 sm:pt-11 lg:pb-16 lg:pt-14'
          )}
        >
          <DualPaneSection
            ratio="wide-left"
            align="center"
            left={
              <div className="animate-rise min-w-0">
                <HumanGreetingBar compact className="mb-4" />
                <h1 className="fluid-h1 font-semibold text-white">
                  {tx('Tài sản lớn dần theo ', 'Grow wealth at ', '穏やかなリズムで育てる')}
                  <span className="text-gradient">
                    {tx('nhịp thở vững vàng', 'your own steady rhythm', 'あなたと家族の資産')}
                  </span>
                </h1>
                <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-zinc-400 sm:text-base">
                  {tx(
                    'Hợp nhất Tiết kiệm ngân hàng số, Sàn Tài sản Thanh lý 4 AMC (kèm đọc PDF), Lương–BHXH 2026, Ngoại tệ FX và Blog lập luận cho Cá nhân, Cặp đôi & Gia đình.',
                    'Unifies digital bank savings, daily 4-AMC liquidated assets (with PDF reader), 2026 Payroll/BHXH, live FX, and reasoning guides for individuals, couples & families.',
                    'ネット銀行貯蓄・毎日更新の4行AMC資産（PDF解析付き）・2026年給与＆社保・外貨FX・金融思考ブログを1つに統合。'
                  )}
                </p>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <Button
                    type="button"
                    onClick={onOpenOnboarding}
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    <Sparkles className="size-4" />
                    {tx('Thiết lập nhanh 30 giây', '30-Second Quick Setup', '30秒クイック設定')}
                    <ArrowRight className="size-4" />
                  </Button>
                  {!user ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      onClick={async () => {
                        await signInAsDemo();
                        notify(tx('🎭 Đã bật Tài khoản Demo! Mời bạn vào Vườn Ảo & Hồ sơ khám phá.', '🎭 Demo Account active! Exploring Virtual Orchard & Profile.', '🎭 Demoアカウントを有効化しました！'));
                        navigate(href('garden'));
                      }}
                      className="w-full sm:w-auto"
                    >
                      🎭 {tx('Dùng thử Demo 1 chạm', 'Try 1-Click Demo', '1タップDemo体験')}
                    </Button>
                  ) : (
                    <Button as="a" href={href('garden')} variant="secondary" size="lg" className="w-full sm:w-auto">
                      🏡 {tx('Vào Khu Vườn Ảo', 'Enter Virtual Orchard', 'バーチャル果樹園へ')}
                    </Button>
                  )}
                </div>

                <dl className="mt-6 grid max-w-xl grid-cols-3 gap-2 border-t border-white/[0.07] pt-4 sm:mt-7 sm:gap-6 sm:pt-5">
                  {[
                    {
                      k: pct(top.rate, 2, lang),
                      shortV: tx('Lãi 12T', '12M Top', '12ヶ月'),
                      v: tx(`Lãi 12T · ${top.bank.name}`, `12M top · ${top.bank.name}`, `12ヶ月 · ${top.bank.name}`),
                      to: href('rates'),
                    },
                    {
                      k: `~${fmt(AMC_PORTAL_TOTAL, lang)}`,
                      shortV: tx('Tin 4 AMC', '4 AMCs', 'AMC 4行'),
                      v: tx('Tin 4 AMC hằng ngày', '4-AMC daily listings', 'AMC 4行 毎日同期'),
                      to: href('assets'),
                    },
                    {
                      k: `${fmt(BLOG_POSTS.length, lang)} ${tx('bài', 'posts', '記事')}`,
                      shortV: tx('Blog 3 bước', 'Blog', 'ブログ'),
                      v: tx('Blog lập luận & #tags', 'Reasoning & #tags', '金融思考・#タグ'),
                      to: href('blog'),
                    },
                  ].map((s) => (
                    <a
                      key={s.v}
                      href={s.to}
                      className="group min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 transition-colors hover:border-[#4F7F78]/35 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                    >
                      <dt className="text-base font-semibold tracking-tight text-white tabular-nums transition-colors group-hover:text-[#4F7F78] sm:truncate sm:text-2xl">
                        {s.k}
                      </dt>
                      <dd className="mt-0.5 text-[11px] leading-tight text-zinc-500 sm:hidden">{s.shortV}</dd>
                      <dd className="mt-0.5 hidden truncate text-xs text-zinc-500 sm:block">{s.v}</dd>
                    </a>
                  ))}
                </dl>
              </div>
            }
            right={
              <div className="animate-rise min-w-0 [animation-delay:100ms]">
                <HeroWorkbenchCard />
              </div>
            }
          />
        </PageContainer>
      </section>

      {/* TIER 2 — Spotlight "Hôm nay có gì mới?" (3 Interactive Tabs: 4 AMC · Lãi suất · Blog Lập luận) */}
      <PageContainer as="section" className="pt-8 sm:pt-14">
        <Card className="glass-panel p-4 sm:p-7">
          <div className="flex flex-col gap-3.5 border-b border-white/[0.06] pb-4 sm:gap-4 sm:pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#4F7F78]">
                <Sparkles className="size-3.5" />
                {tx(`Cập nhật trực tiếp · ${updatedAt}`, `Live Market Pulse · ${updatedAt}`, `最新アップデート · ${updatedAt}`)}
              </div>
              <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {tx('Hôm nay trên VnSavingPro có gì nổi bật?', 'What’s live on VnSavingPro today?', '今日の注目データ')}
              </h2>
            </div>

            <Segmented
              fullWidth={isMobileMode}
              value={spotlightTab}
              onChange={setSpotlightTab}
              options={
                isMobileMode
                  ? [
                      { value: 'assets', label: tx('4 AMC', '4 AMC', 'AMC') },
                      { value: 'rates', label: tx('Lãi suất', 'Rates', '金利') },
                      { value: 'blog', label: tx('Blog', 'Blog', 'ブログ') },
                    ]
                  : [
                      { value: 'assets', label: tx(`Tài sản 4 AMC (~${fmt(AMC_PORTAL_TOTAL, lang)})`, `4 AMC (~${fmt(AMC_PORTAL_TOTAL, lang)})`, `AMC資産`) },
                      { value: 'rates', label: tx(`Lãi suất (${pct(top.rate, 1, lang)})`, `Rates (${pct(top.rate, 1, lang)})`, `金利 (${pct(top.rate, 1, lang)})`) },
                      { value: 'blog', label: tx(`Blog (${BLOG_POSTS.length})`, `Blog (${BLOG_POSTS.length})`, `ブログ (${BLOG_POSTS.length})`) },
                    ]
              }
            />
          </div>

          <div className="mt-5">
            {spotlightTab === 'assets' && <BankAssetsSpotlight />}
            {spotlightTab === 'rates' && <RateSnapshot />}
            {spotlightTab === 'blog' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-zinc-400 sm:text-sm">
                    {tx(
                      'Các bài phân tích có khung lập luận 3 bước (Vấn đề → Lập luận → Giải quyết), bộ lọc #tag và tìm kiếm toàn văn.',
                      'Deep-dive articles with 3-step reasoning frameworks, clickable #tags, and full-text search.',
                      '3段階の思考フレームワーク・#タグ絞り込み・全文検索に対応した解説記事。'
                    )}
                  </p>
                  <Button as="a" href={href('blog')} variant="primary" size="sm">
                    <BookOpen className="size-3.5" />
                    {tx('Đọc tất cả Blog', 'Browse All Blog', 'ブログ一覧')}
                  </Button>
                </div>

                {(() => {
                  const renderBlogCard = (post, extraClass = '') => (
                    <a
                      key={post.slug}
                      href={href('blog', { post: post.slug })}
                      className={cx(
                        'card-interactive flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 hover:border-[#4F7F78]/40 hover:bg-elevated',
                        extraClass
                      )}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone="brand">{post.badge[lang] || post.badge.vi}</Badge>
                            {post.reasoningFlow && (
                              <Badge tone="success">
                                <Newspaper className="size-3" /> {tx('Lập luận 3 bước', '3-Step', '3段階')}
                              </Badge>
                            )}
                          </div>
                          <span className="text-[11px] text-zinc-500 tabular-nums">{post.readMinutes} {tx('phút', 'min', '分')}</span>
                        </div>
                        <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-white">
                          {post.title[lang] || post.title.vi}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                          {post.excerpt[lang] || post.excerpt.vi}
                        </p>
                        {Array.isArray(post.tags) && post.tags.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {post.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-0.5 rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-zinc-400 ring-1 ring-inset ring-white/[0.06]"
                              >
                                <Tag className="size-2.5" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#4F7F78]">
                        {tx('Đọc bài phân tích', 'Read article', '記事を読む')} <ArrowRight className="size-3" />
                      </span>
                    </a>
                  );

                  return isMobileMode ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-end text-[11px] font-medium text-zinc-500">
                        <span>{tx('Vuốt ngang →', 'Swipe →', '横スワイプ →')}</span>
                      </div>
                      <div className="mobile-snap-rail no-scrollbar -mx-1 px-1">
                        {HOME_BLOG_POSTS.map((post) => renderBlogCard(post, 'mobile-snap-card'))}
                      </div>
                    </div>
                  ) : (
                    <AdaptiveGrid cols={{ mobile: 1, tablet: 3, duo: 3, desktop: 3 }} hingeAligned>
                      {HOME_BLOG_POSTS.map((post) => renderBlogCard(post))}
                    </AdaptiveGrid>
                  );
                })()}
              </div>
            )}
          </div>
        </Card>
      </PageContainer>

      {/* TIER 3 — Lộ trình theo Hộ gia đình & Bộ công cụ (Unified Interactive Hub) */}
      <PageContainer as="section" className="pt-8 sm:pt-14">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#4F7F78]">
              <Users className="size-3.5" /> {tx('Theo đúng giai đoạn của bạn', 'Tailored to your stage', 'ライフステージ別ツール')}
            </div>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {tx('Chọn mô hình tài chính & công cụ phù hợp nhất', 'Pick your household mode & go-to tools', '世帯モデルとおすすめツールを選ぶ')}
            </h2>
          </div>
          <HouseholdModeSwitch value={selectedHousehold} onChange={setSelectedHousehold} />
        </div>

        {/* Active Household Concise Banner */}
        <Card className="mt-5 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#4F7F78]/15 ring-1 ring-inset ring-[#4F7F78]/30">
                <ActiveHouseholdIcon className="size-5 text-[#4F7F78]" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-white">{activeHousehold.title[lang]}</h3>
                  <Badge tone="brand">{activeHousehold.badge[lang]}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{activeHousehold.subtitle[lang]}</p>
                <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-300">
                  {activeHousehold.highlights[lang].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <span className="size-1.5 shrink-0 rounded-full bg-[#4F7F78]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <Button
              as="a"
              href={href('plan', { hh: activeHousehold.id })}
              variant="primary"
              size="md"
              className="w-full shrink-0 lg:w-auto"
            >
              {activeHousehold.cta[lang]} <ArrowRight className="size-4" />
            </Button>
          </div>
        </Card>

        {/* 4 Curated Tools for Selected Household */}
        <AdaptiveGrid cols={{ mobile: 2, tablet: 2, duo: 2, desktop: 4 }} hingeAligned className="mt-4">
          {recommendedTools.map((t) => (
            <a
              key={t.id}
              href={href(t.id)}
              className="card-interactive group flex min-w-0 flex-col rounded-2xl border border-white/[0.07] bg-surface p-3.5 hover:border-[#4F7F78]/40 hover:bg-elevated sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#4F7F78]/12 ring-1 ring-inset ring-[#4F7F78]/25 sm:size-10">
                  <t.icon className="size-4 text-[#4F7F78] sm:size-5" />
                </span>
                {t.id === 'assets' && <Badge tone="warning">{tx('Mới · PDF', 'New · PDF', '新・PDF')}</Badge>}
                {t.id === 'salary' && <Badge tone="success">{tx('Luật 2026', '2026 Law', '2026法')}</Badge>}
                {t.id === 'fx' && <Badge tone="neutral">Live VCB</Badge>}
                {t.id === 'cic' && <Badge tone="brand">CIC 403–706</Badge>}
              </div>
              <span className="mt-3 text-sm font-semibold text-white sm:mt-4 sm:text-[15px]">{t.label}</span>
              <span className="mt-1 flex-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-400 sm:mt-1.5 sm:text-xs">{t.desc}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#4F7F78] transition-colors group-hover:text-white sm:mt-4">
                {tx('Mở công cụ', 'Open tool', '開く')} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </AdaptiveGrid>

        {/* Expandable Secondary Tools Drawer */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowAllTools((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            <span>
              {showAllTools
                ? tx('Thu gọn danh sách công cụ', 'Hide extra tools', 'ツール一覧を閉じる')
                : tx(`Xem thêm ${remainingTools.length} công cụ khác (Tổng ${localizedTools.length})`, `Show ${remainingTools.length} more tools (${localizedTools.length} total)`, `他${remainingTools.length}ツールを表示`)}
            </span>
            <ChevronDown className={cx('size-3.5 transition-transform', showAllTools && 'rotate-180')} />
          </button>

          {showAllTools && (
            <AdaptiveGrid cols={{ mobile: 1, tablet: 2, duo: 2, desktop: 3 }} hingeAligned className="mt-3 animate-fade">
              {remainingTools.map((t) => (
                <a
                  key={t.id}
                  href={href(t.id)}
                  className="card-interactive group flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-surface p-3.5 hover:bg-elevated"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.07]">
                    <t.icon className="size-4 text-[#4F7F78]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white">{t.label}</span>
                    <span className="mt-0.5 block truncate text-xs text-zinc-500">{t.desc}</span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
                </a>
              ))}
            </AdaptiveGrid>
          )}
        </div>
      </PageContainer>

      {/* TIER 4 — Bản tin Email & Góc Cộng đồng (Balanced 2-Column Row) */}
      <PageContainer as="section" className="pt-8 sm:pt-14">
        <DualPaneSection
          ratio="equal"
          align="stretch"
          left={<NewsletterSubscribeCard source="home" className="h-full" />}
          right={
            <Card className="glass-panel flex h-full flex-col justify-between gap-5 p-4 sm:p-6">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="warning">
                      <Sparkles className="size-3" /> Unikorn.vn
                    </Badge>
                    <Badge tone="brand">
                      <Heart className="size-3" /> {tx('Cộng đồng & Miu Vàng', 'Community & Miu Vang', 'コミュニティ＆招き猫')}
                    </Badge>
                  </div>
                  <a href={href('contributors')} className="text-xs font-medium text-[#4F7F78] hover:underline">
                    {tx('Bảng Vinh Danh →', 'Hall of Fame →', '表彰一覧 →')}
                  </a>
                </div>

                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                    {tx('Góp ý sản phẩm & Rút Quẻ Lộc Tiết Kiệm mỗi ngày', 'Shape VnSavingPro & Draw Your Daily Wealth Fortune', 'フィードバック＆毎日の金運おみくじ')}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                    {tx(
                      'Theo dõi tiến độ cải thiện sản phẩm, Clap / Review trên Unikorn hoặc chạm Miu Vàng để rút Quẻ Lộc & chăm Khu Vườn Ảo 14 giống cây Việt Nam.',
                      'Track live upgrades, Clap or review on Unikorn, or pat Miu Vang for a daily fortune card in the 14-Tree Virtual Orchard.',
                      'Unikorn.vnでの開発進捗チェック・応援や、招き猫ミウちゃんの毎日おみくじ＆14樹種バーチャル果樹園を楽しめます。'
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                  <a
                    href={UNIKORN_EMBED_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-xl transition hover:opacity-95"
                  >
                    <img
                      src={UNIKORN_BADGE_IMG_URL}
                      alt="VnSavingPro trên Unikorn.vn"
                      width={256}
                      height={64}
                      loading="lazy"
                      className="h-12 w-auto max-w-full rounded-xl shadow-sm sm:h-14"
                    />
                  </a>
                  <Button
                    as="a"
                    href={UNIKORN_PRODUCT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="sm"
                  >
                    <ExternalLink className="size-3.5" /> {tx('Mở Unikorn', 'Visit Unikorn', 'Unikornへ')}
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
                <Button type="button" variant="primary" size="sm" onClick={() => setFortuneOpen(true)}>
                  🐾 {tx('Rút Quẻ Lộc Miu Vàng', 'Draw Miu Vang Fortune', 'ミウちゃんおみくじ')}
                </Button>
                <Button as="a" href={href('garden')} variant="secondary" size="sm">
                  🏡 {tx('Thăm Vườn Cây Ảo', 'Visit Virtual Orchard', 'バーチャル果樹園')}
                </Button>
                <Button as="a" href={href('contributors')} variant="ghost" size="sm">
                  <Award className="size-3.5 text-amber-300" /> {tx('Cộng đồng đóng góp', 'Contributors', '協力者一覧')}
                </Button>
              </div>
              <LuckyCatFortuneModal open={fortuneOpen} onClose={() => setFortuneOpen(false)} />
            </Card>
          }
        />
      </PageContainer>

      {/* TIER 5 — Dải Tin Cậy, Bảo mật & Pháp lý (Compact 1-Row Trust Strip) */}
      <PageContainer as="section" className="py-8 sm:py-14">
        <Card className="p-4 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid flex-1 grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                {
                  icon: Lock,
                  tone: 'text-emerald-300',
                  title: tx('Mã hoá cục bộ', 'Local Encryption', '端末暗号化'),
                  desc: tx('Dùng ngay miễn phí, không bắt buộc đăng ký', 'Free instant access, no mandatory sign-up', '登録不要で無料利用'),
                },
                {
                  icon: Cloud,
                  tone: 'text-[#4F7F78]',
                  title: tx('Supabase Cloud Sync', 'Supabase Cloud Sync', 'クラウド同期'),
                  desc: tx('Đồng bộ đa thiết bị & lập kế hoạch gia đình', 'Cross-device sync & shared family plans', 'マルチ端末・家族共有'),
                },
                {
                  icon: Scale,
                  tone: 'text-amber-300',
                  title: tx('Luật 91/2025 & 37/2024', 'Law 91/2025 & 37/2024', '法91/2025準拠'),
                  desc: tx('Minh bạch dữ liệu, không PII, không UGC', 'Privacy-first, zero PII, zero UGC', '個人情報・法令準拠'),
                },
                {
                  icon: FileSpreadsheet,
                  tone: 'text-sky-300',
                  title: tx('API bảo mật & Xuất file', 'Secured API & Export', '安全API・帳票出力'),
                  desc: tx('Xuất Google Docs, .DOC, .CSV & lịch .ICS', 'Export Google Docs, .DOC, .CSV & .ICS', 'Docs / CSV / ICS出力'),
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <item.icon className={cx('mt-0.5 size-4 shrink-0', item.tone)} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white">{item.title}</div>
                    <div className="mt-0.5 text-[11px] leading-snug text-zinc-500">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex shrink-0 flex-wrap gap-2 border-t border-white/[0.06] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              {user ? (
                <Button as="a" href={href('profile')} variant="primary" size="sm">
                  <User className="size-3.5" /> {tx('Hồ sơ & Kế hoạch', 'Profile & Plans', 'プロフィール')}
                </Button>
              ) : (
                onOpenAuth && (
                  <Button type="button" variant="primary" size="sm" onClick={onOpenAuth}>
                    <LogIn className="size-3.5" /> {tx('Đăng nhập', 'Sign in', 'ログイン')}
                  </Button>
                )
              )}
              {onOpenData && (
                <Button type="button" variant="secondary" size="sm" onClick={onOpenData}>
                  <Cloud className="size-3.5" /> {tx('Sao lưu', 'Backup', '保存')}
                </Button>
              )}
              <Button as="a" href="/legal" variant="ghost" size="sm">
                <Scale className="size-3.5 text-amber-300" /> {tx('Pháp lý', 'Legal', '法務')}
              </Button>
            </div>
          </div>
        </Card>
      </PageContainer>
    </>
  );
}
