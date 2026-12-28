import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Cookie,
  Database,
  Globe,
  Home,
  Info,
  LayoutGrid,
  LogIn,
  LogOut,
  MonitorSmartphone,
  Moon,
  RotateCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  User,
  Waves,
} from 'lucide-react';
import {
  APP_VERSION,
  APP_VERSION_DATE,
  getLocalizedTools,
  getLocalizedVersionHighlights,
  getLocalizedVersionLabel,
} from '../tools.js';
import { SUPPORTED_LANGS, useI18n } from '../i18n/index.jsx';
import { DISPLAY_MODES, useDisplayMode } from '../layout/DisplayModeContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { href, navigate, useRates, useToast } from '../state.jsx';
import { pct } from '../utils/format.js';
import { PageContainer } from './AdaptiveLayout.jsx';
import { LuckyCatHeaderButton } from './LuckyCatMascot.jsx';
import { Badge, Button, Drawer, Modal, cx } from './ui.jsx';

export function SeaThemeControls({ compact = false }) {
  const { theme, toggleTheme, motionEnabled, toggleMotion } = useTheme();
  const { tx } = useI18n();
  const isLight = theme === 'sea-light';

  return (
    <div className="inline-flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={toggleTheme}
        title={
          isLight
            ? tx('Chuyển sang Biển Đêm (Sea Dark)', 'Switch to Sea Dark', 'シー・ダークへ切替')
            : tx('Chuyển sang Nhịp Thở Sáng (Sea Light)', 'Switch to Sea Light', 'シー・ライトへ切替')
        }
        aria-label={isLight ? tx('Bật nền tối', 'Enable dark theme', 'ダークモード') : tx('Bật nền sáng', 'Enable light theme', 'ライトモード')}
        className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]"
      >
        {isLight ? <Moon className="size-3.5 text-[#4F7F78]" /> : <Sun className="size-3.5 text-amber-300" />}
        {!compact && <span>{isLight ? tx('Đêm', 'Dark', '夜') : tx('Sáng', 'Light', '昼')}</span>}
      </button>
      {!compact && (
        <button
          type="button"
          onClick={toggleMotion}
          aria-pressed={motionEnabled}
          title={
            motionEnabled
              ? tx('Đang bật nhịp thở sóng (bấm để tắt)', 'Breathing wave motion ON (click to pause)', '波アニメーションON')
              : tx('Đang tắt chuyển động (bấm để bật)', 'Motion OFF (click to enable)', 'アニメーションOFF')
          }
          aria-label={tx('Bật/tắt chuyển động sóng', 'Toggle wave motion', '波アニメーション切替')}
          className={cx(
            'inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-medium transition',
            motionEnabled
              ? 'border-[#4F7F78]/35 bg-[#4F7F78]/12 text-[#3D6660]'
              : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08]'
          )}
        >
          <Waves className="size-3.5" />
          <span className="hidden xl:inline">{motionEnabled ? tx('Sóng', 'Wave', '波') : tx('Tĩnh', 'Still', '静')}</span>
        </button>
      )}
    </div>
  );
}

export function DisplayPrefsPopover({ compact = false, touch = false, className }) {
  const { theme, toggleTheme, motionEnabled, toggleMotion } = useTheme();
  const { lang, setLang, tx } = useI18n();
  const [open, setOpen] = useState(false);
  const isLight = theme === 'sea-light';
  const currentLang = SUPPORTED_LANGS.find((l) => l.code === lang) || SUPPORTED_LANGS[0];

  return (
    <div className={cx('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={tx('Cài đặt giao diện & ngôn ngữ', 'Display & language settings', '表示・言語設定')}
        title={tx('Giao diện · Nhịp sóng · Ngôn ngữ', 'Theme · Wave motion · Language', 'テーマ・波・言語')}
        className={cx(
          'inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white',
          touch ? 'h-10 px-2.5' : 'h-9 px-2.5'
        )}
      >
        {isLight ? <Sun className="size-3.5 text-[#4F7F78]" /> : <Moon className="size-3.5 text-amber-300" />}
        {!compact && <span className="font-mono text-[11px]">{currentLang.short}</span>}
        <SlidersHorizontal className="size-3 text-zinc-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-64 animate-pop rounded-2xl border border-white/10 bg-elevated p-3 shadow-2xl">
            <div className="space-y-3">
              <div>
                <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  {tx('Giao diện', 'Theme', 'テーマ')}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => { if (!isLight) toggleTheme(); }}
                    className={cx(
                      'flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium ring-1 ring-inset transition',
                      isLight
                        ? 'bg-[#4F7F78]/18 text-[#3D6660] ring-[#4F7F78]/40'
                        : 'bg-white/[0.03] text-zinc-400 ring-white/[0.08] hover:text-white'
                    )}
                  >
                    <Sun className="size-3.5" /> {tx('Sáng', 'Light', '昼')}
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (isLight) toggleTheme(); }}
                    className={cx(
                      'flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium ring-1 ring-inset transition',
                      !isLight
                        ? 'bg-[#4F7F78]/25 text-white ring-[#7CC0B5]/40'
                        : 'bg-white/[0.03] text-zinc-400 ring-white/[0.08] hover:text-white'
                    )}
                  >
                    <Moon className="size-3.5" /> {tx('Biển đêm', 'Dark', '夜')}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                <span className="flex items-center gap-1.5 text-xs text-zinc-300">
                  <Waves className="size-3.5 text-[#4F7F78]" />
                  {tx('Nhịp thở sóng', 'Wave motion', '波モーション')}
                </span>
                <button
                  type="button"
                  onClick={toggleMotion}
                  aria-pressed={motionEnabled}
                  className={cx(
                    'rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset transition',
                    motionEnabled
                      ? 'bg-[#4F7F78]/20 text-[#3D6660] ring-[#4F7F78]/40'
                      : 'bg-white/[0.04] text-zinc-400 ring-white/10'
                  )}
                >
                  {motionEnabled ? tx('Bật', 'ON', 'ON') : tx('Tĩnh', 'OFF', 'OFF')}
                </button>
              </div>

              <div className="border-t border-white/[0.06] pt-2.5">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  <Globe className="size-3" /> {tx('Ngôn ngữ', 'Language', '言語')}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {SUPPORTED_LANGS.map((item) => {
                    const active = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLang(item.code);
                          setOpen(false);
                        }}
                        className={cx(
                          'rounded-xl px-2 py-1.5 text-center text-xs font-medium ring-1 ring-inset transition',
                          active
                            ? 'bg-[#4F7F78]/20 text-white ring-[#4F7F78]/45'
                            : 'bg-white/[0.03] text-zinc-400 ring-white/[0.07] hover:text-white'
                        )}
                      >
                        {item.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-zinc-400">
                <span>{tx('Phiên bản', 'Version', 'バージョン')}</span>
                <VersionBadge compact />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function LanguageSwitcher({ compact = false, className }) {
  const { lang, setLang, tx } = useI18n();
  const [open, setOpen] = useState(false);
  const current = SUPPORTED_LANGS.find((l) => l.code === lang) || SUPPORTED_LANGS[0];

  return (
    <div className={cx('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={tx('Chọn ngôn ngữ', 'Select language', '言語を選択')}
        title={tx('Đổi ngôn ngữ (VI · EN · JA)', 'Switch language (VI · EN · JA)', '言語切替 (VI · EN · JA)')}
        className="flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
      >
        <Globe className="size-3.5 text-indigo-300" />
        <span>{compact ? current.short : current.label}</span>
        <ChevronDown className={cx('size-3 text-zinc-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-40 animate-pop rounded-2xl border border-white/10 bg-elevated p-1.5 shadow-2xl">
            {SUPPORTED_LANGS.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLang(item.code);
                    setOpen(false);
                  }}
                  className={cx(
                    'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition',
                    active ? 'bg-indigo-500/15 font-semibold text-white' : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                  )}
                >
                  <span>
                    <span className="mr-2 font-mono text-[11px] text-indigo-300">{item.short}</span>
                    {item.label}
                  </span>
                  {active && <Check className="size-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function LayoutModeBanner() {
  const { lang, tx } = useI18n();
  const { mode, duoPosture, isForced, resetAuto } = useDisplayMode();
  const hasQueryOverride =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).has('layout') ||
      new URLSearchParams(window.location.search).has('posture'));
  if (!isForced || !hasQueryOverride) return null;

  const activeLabel = (DISPLAY_MODES.find((m) => m.id === mode) || DISPLAY_MODES[0]).label[lang];

  return (
    <div className="print-hidden border-b border-indigo-400/20 bg-indigo-500/[0.07] text-xs text-indigo-100">
      <PageContainer className="flex flex-wrap items-center justify-between gap-2 py-1.5">
        <span className="flex items-center gap-2">
          <MonitorSmartphone className="size-3.5 text-indigo-300" />
          <span>
            {tx('Đang xem chế độ QA:', 'QA layout preview:', 'QAレイアウト表示：')}{' '}
            <strong className="text-white">{activeLabel}</strong>
            {mode === 'duo' && (
              <span className="ml-1 text-indigo-300">
                ({duoPosture === 'book' ? 'Book' : 'Flex/Tabletop'})
              </span>
            )}
          </span>
        </span>
        <button
          type="button"
          onClick={resetAuto}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-medium text-white transition hover:bg-indigo-500/40"
        >
          <RotateCcw className="size-3" /> {tx('Về Tự động', 'Reset Auto', '自動に戻す')}
        </button>
      </PageContainer>
    </div>
  );
}

export function VersionBadge({ compact = false, className }) {
  const [open, setOpen] = useState(false);
  const { updatedAt, source } = useRates();
  const { lang, tx } = useI18n();
  const highlights = getLocalizedVersionHighlights(lang);
  const versionLabel = getLocalizedVersionLabel(lang);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={tx(
          `Thông tin phiên bản ${APP_VERSION} (${versionLabel})`,
          `Version ${APP_VERSION} (${versionLabel})`,
          `バージョン ${APP_VERSION} (${versionLabel})`
        )}
        aria-label={tx(`Xem thông tin phiên bản ${APP_VERSION}`, `View release notes for ${APP_VERSION}`, `${APP_VERSION} の更新履歴を見る`)}
        className={cx(
          'inline-flex shrink-0 items-center rounded-full transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
          className
        )}
      >
        <Badge tone="brand" className="cursor-pointer gap-1 px-2 py-0.5 text-[11px] font-medium">
          <Info className="size-3" />
          <span>{compact ? APP_VERSION : tx(`Phiên bản ${APP_VERSION}`, `Version ${APP_VERSION}`, `バージョン ${APP_VERSION}`)}</span>
        </Badge>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={tx(`Thông tin phiên bản VnSavingPro ${APP_VERSION}`, `VnSavingPro ${APP_VERSION} Release Notes`, `VnSavingPro ${APP_VERSION} リリース情報`)}
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3.5 py-2.5 ring-1 ring-inset ring-white/[0.06]">
            <div>
              <p className="text-xs font-medium text-white">{versionLabel}</p>
              <p className="text-[11px] text-zinc-400">
                {tx('Phát hành:', 'Released:', 'リリース：')} {APP_VERSION_DATE} ·{' '}
                {tx('Lãi suất cập nhật:', 'Rates synced:', '金利更新：')} {updatedAt}
                {source === 'live-api' ? ' (Live API)' : ''}
              </p>
            </div>
            <Badge tone="success">{tx('Đang hoạt động', 'Active', '稼働中')}</Badge>
          </div>

          <div className="max-h-[52vh] space-y-3 overflow-y-auto pr-1">
            {highlights.map((release) => (
              <div
                key={release.version}
                className="rounded-xl bg-white/[0.02] p-3.5 ring-1 ring-inset ring-white/[0.06]"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={release.version === APP_VERSION ? 'brand' : 'neutral'}>
                      {release.version}
                    </Badge>
                    <span className="text-xs font-semibold text-white">{release.title}</span>
                  </div>
                  <span className="shrink-0 text-[11px] text-zinc-500">{release.date}</span>
                </div>
                <ul className="space-y-1 text-xs text-zinc-300">
                  {release.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-1">
            <Button size="sm" onClick={() => setOpen(false)}>
              {tx('Đóng', 'Close', '閉じる')}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function Logo({ className }) {
  const { tx } = useI18n();
  return (
    <a
      href={href('home')}
      className={cx('flex items-center gap-2.5', className)}
      aria-label={tx('VnSavingPro – Trang chủ', 'VnSavingPro – Home', 'VnSavingPro – トップページ')}
    >
      <img
        src="/logo.png"
        alt=""
        width={32}
        height={32}
        className="size-8 rounded-[10px] object-cover ring-1 ring-white/15 shadow-[0_6px_20px_-6px_rgba(99,102,241,0.75)]"
      />
      <span className="text-[15px] font-semibold tracking-tight text-white">
        VnSaving<span className="text-indigo-300">Pro</span>
      </span>
    </a>
  );
}

function MoreMenu({ route, extraTools = [], topRateLabel = '', onOpenData, onOpenOnboarding, align = 'center' }) {
  const { lang, tx } = useI18n();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  const allTools = getLocalizedTools(lang);
  const items = extraTools.length ? extraTools : allTools.filter((t) => !t.primary);
  const activeTool = items.find((t) => t.id === route);

  const byIds = (ids) => ids.map((id) => allTools.find((t) => t.id === id)).filter(Boolean);
  const groups = [
    {
      title: tx('Tiết kiệm & Hoạch định', 'Savings & Planning', '貯蓄・計画'),
      tools: byIds(['rates', 'calculator', 'ladder', 'garden', 'cic', 'inflation']),
    },
    {
      title: tx('Thu nhập, FX & Tài sản', 'Income, FX & Assets', '収入・外貨・資産'),
      tools: byIds(['fx', 'salary', 'career', 'assets']),
    },
    {
      title: tx('Blog & Hệ sinh thái', 'Blog & Ecosystem', 'ブログ・コミュニティ'),
      tools: byIds(['blog', 'ecosystem', 'referral', 'contributors']),
    },
  ];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cx(
          'flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium transition-colors lg:text-sm',
          activeTool
            ? 'bg-[#4F7F78]/15 text-white ring-1 ring-inset ring-[#4F7F78]/35'
            : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
        )}
      >
        <span>
          {activeTool ? activeTool.short : tx('Khám phá', 'Explore', 'ツール一覧')}
        </span>
        <ChevronDown className={cx('size-3.5 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className={cx(
              'absolute top-full z-50 mt-2.5 max-h-[78dvh] w-[660px] max-w-[94vw] overflow-y-auto animate-pop rounded-2xl border border-white/10 bg-elevated p-3.5 shadow-2xl',
              align === 'right' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0'
            )}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {groups.map((g) => (
                <div key={g.title} className="space-y-1">
                  <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {g.title}
                  </div>
                  {g.tools.map((t) => (
                    <a
                      key={t.id}
                      href={href(t.id)}
                      onClick={() => setOpen(false)}
                      className={cx(
                        'flex items-start gap-2.5 rounded-xl p-2 transition-colors',
                        route === t.id
                          ? 'bg-[#4F7F78]/15 ring-1 ring-inset ring-[#4F7F78]/35'
                          : 'hover:bg-white/[0.04]'
                      )}
                    >
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] ring-1 ring-inset ring-white/[0.07]">
                        <t.icon className="size-3.5 text-[#4F7F78]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-1.5 text-xs font-medium text-white">
                          <span className="truncate">{t.label}</span>
                          {t.id === 'rates' && topRateLabel && (
                            <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                              {topRateLabel}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block line-clamp-1 text-[11px] text-zinc-500">{t.desc}</span>
                      </span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {onOpenOnboarding && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenOnboarding();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F7F78]/15 px-3 py-1.5 text-xs font-medium text-[#3D6660] transition hover:bg-[#4F7F78]/25"
                  >
                    <Sparkles className="size-3.5" />
                    {tx('Thiết lập nhanh 30s', '30s Quick Setup', '30秒クイック設定')}
                  </button>
                )}
                {onOpenData && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenData();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <Database className="size-3.5 text-emerald-300" />
                    {tx('Dữ liệu & Cloud', 'Data & Cloud', 'データ管理')}
                  </button>
                )}
              </div>
              <a
                href="/legal"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <Scale className="size-3 text-amber-300" />
                {tx('Pháp lý 91/2025 & 37/2024', 'Legal 91/2025 & 37/2024', '法務センター')}
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function UserMenu({ onOpenAuth, onOpenData, onOpenOnboarding, compact = false, touch = false }) {
  const { user, profile, isDemoSession, signOut } = useAuth();
  const { tx } = useI18n();
  const notify = useToast();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <Button
        variant="secondary"
        size="sm"
        className={touch ? 'size-10 px-0 sm:h-10 sm:w-auto sm:px-3' : undefined}
        onClick={onOpenAuth}
        aria-label={tx('Đăng nhập & Demo', 'Sign in & Demo', 'ログイン・Demo')}
      >
        <LogIn className="size-4" />
        {!compact && <span className="hidden sm:inline">{tx('Đăng nhập', 'Sign in', 'ログイン')}</span>}
      </Button>
    );
  }

  const displayName = profile?.full_name || user.email?.split('@')[0] || tx('Tài khoản', 'Account', 'アカウント');
  const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture || '';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cx(
          'flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] pl-1.5 pr-2 text-xs font-medium text-white transition hover:bg-white/[0.08]',
          touch ? 'h-10' : 'h-8'
        )}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="size-5 rounded-lg object-cover" />
        ) : (
          <span className="flex size-5 items-center justify-center rounded-lg bg-indigo-500/25 text-[10px] font-semibold text-indigo-200">
            {initials}
          </span>
        )}
        {!compact && <span className="hidden max-w-[100px] truncate sm:inline">{displayName}</span>}
        {isDemoSession && (
          <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-semibold text-amber-200">
            Demo
          </span>
        )}
        <ChevronDown className={cx('size-3 text-zinc-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-pop rounded-2xl border border-white/10 bg-elevated p-1.5 shadow-2xl">
            <div className="border-b border-white/[0.06] px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                {isDemoSession && <Badge tone="warning">Demo</Badge>}
              </div>
              <p className="truncate text-[11px] text-zinc-400">{user.email}</p>
            </div>
            <a
              href={href('profile')}
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-zinc-200 transition hover:bg-white/[0.05] hover:text-white"
            >
              <User className="size-3.5 text-indigo-300" /> {tx('Hồ sơ & Kế hoạch chung', 'Profile & Shared Plans', 'プロフィール・共同プラン')}
            </a>
            {onOpenOnboarding && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenOnboarding();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-200 transition hover:bg-white/[0.05] hover:text-white"
              >
                <Sparkles className="size-3.5 text-indigo-300" /> {tx('Hướng dẫn nhanh 30s', '30s Quick Setup', '30秒クイック設定')}
              </button>
            )}
            {onOpenData && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenData();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-200 transition hover:bg-white/[0.05] hover:text-white"
              >
                <Database className="size-3.5 text-emerald-300" /> {tx('Dữ liệu & Sao lưu', 'Data & Backup', 'データ管理')}
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                setOpen(false);
                await signOut();
                notify(tx('Đã đăng xuất', 'Signed out', 'ログアウトしました'));
                navigate(href('home'));
              }}
              className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl border-t border-white/[0.06] px-3 py-2 text-left text-xs text-red-300 transition hover:bg-red-500/10"
            >
              <LogOut className="size-3.5" /> {tx('Đăng xuất', 'Sign out', 'ログアウト')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function renderFeaturedNavLink({ t, route, compact = false }) {
  const active = route === t.id;
  const isPlan = t.id === 'plan';

  if (isPlan) {
    return (
      <a
        key={t.id}
        href={href(t.id)}
        data-on-dark={active ? 'true' : undefined}
        className={cx(
          'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl font-semibold transition-all',
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-[13px] lg:text-sm',
          active
            ? 'btn-sea-primary bg-[#4F7F78] text-white shadow-sm'
            : 'bg-[#4F7F78]/12 text-[#3D6660] ring-1 ring-inset ring-[#4F7F78]/30 hover:bg-[#4F7F78]/20'
        )}
      >
        <t.icon className="size-3.5 shrink-0" />
        <span>{t.short}</span>
      </a>
    );
  }

  return (
    <a
      key={t.id}
      href={href(t.id)}
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl font-medium transition-colors',
        compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-[13px] lg:text-sm',
        active
          ? 'bg-[#4F7F78]/15 text-white ring-1 ring-inset ring-[#4F7F78]/35'
          : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
      )}
    >
      <span>{t.short}</span>
    </a>
  );
}

function TabletToolBar({ route, topRateLabel }) {
  const { lang, tx } = useI18n();
  const all = [{ id: 'home', short: tx('Trang chủ', 'Home', 'ホーム'), icon: Home }, ...getLocalizedTools(lang)];

  return (
    <div className="border-t border-white/[0.05] bg-canvas/60">
      <PageContainer>
        <nav className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1.5">
          {all.map((t) => {
            const active = route === t.id;
            const isPlan = t.id === 'plan';
            const isRates = t.id === 'rates';
            return (
              <a
                key={t.id}
                href={href(t.id)}
                className={cx(
                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'bg-indigo-500/20 text-white ring-1 ring-inset ring-indigo-400/35'
                    : isPlan
                      ? 'bg-indigo-500/10 text-indigo-100 ring-1 ring-inset ring-indigo-400/25 hover:bg-indigo-500/20'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                )}
              >
                <t.icon className="size-3.5 text-indigo-300" />
                <span>{t.short}</span>
                {isRates && topRateLabel && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    {topRateLabel}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </PageContainer>
    </div>
  );
}

export function TopNav({ route, onOpenData, onOpenAuth, onOpenOnboarding }) {
  const { lang, tx } = useI18n();
  const { mode, duoPosture, width, isCoverScreen } = useDisplayMode();
  const { banks, getRate } = useRates();
  const allTools = getLocalizedTools(lang);
  const featuredIds = ['plan', 'assets', 'salary'];
  const featured = featuredIds.map((id) => allTools.find((t) => t.id === id)).filter(Boolean);
  const overflowTools = allTools.filter((t) => !featuredIds.includes(t.id));

  const top12m = banks.reduce((best, b) => {
    const r = getRate(b, '12M');
    return r > best ? r : best;
  }, 0);
  const topRateLabel = top12m > 0 ? pct(top12m, 1, lang) : '';

  if (mode === 'mobile') {
    const extraRouteMeta = {
      profile: { short: tx('Hồ sơ', 'Profile', 'プロフィール'), icon: User },
      legal: { short: tx('Pháp lý', 'Legal', '法務'), icon: Scale },
      auth: { short: tx('Đăng nhập', 'Sign in', 'ログイン'), icon: LogIn },
    };
    const activeMeta = allTools.find((t) => t.id === route) || extraRouteMeta[route] || null;
    const ActiveIcon = activeMeta?.icon || null;

    return (
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-canvas/90 backdrop-blur-xl">
        <PageContainer className="flex h-14 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {route === 'home' || !activeMeta ? (
              <Logo />
            ) : (
              <>
                <a
                  href={href('home')}
                  aria-label={tx('Về Trang chủ', 'Back to Home', 'ホームへ戻る')}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:bg-white/[0.08] active:scale-95"
                >
                  <ChevronLeft className="size-4" />
                </a>
                <div className="flex min-w-0 items-center gap-2">
                  {ActiveIcon && (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#4F7F78]/14 ring-1 ring-inset ring-[#4F7F78]/30">
                      <ActiveIcon className="size-3.5 text-[#4F7F78]" />
                    </span>
                  )}
                  <span className="truncate text-sm font-semibold text-white">{activeMeta.short}</span>
                </div>
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <DisplayPrefsPopover compact touch />
            <LuckyCatHeaderButton compact touch />
            <UserMenu onOpenAuth={onOpenAuth} onOpenData={onOpenData} onOpenOnboarding={onOpenOnboarding} compact touch />
          </div>
        </PageContainer>
      </header>
    );
  }

  if (mode === 'tablet') {
    return (
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-canvas/80 backdrop-blur-xl">
        <PageContainer className="flex h-15 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <MoreMenu
              route={route}
              extraTools={overflowTools}
              topRateLabel={topRateLabel}
              onOpenData={onOpenData}
              onOpenOnboarding={onOpenOnboarding}
              align="right"
            />
            <DisplayPrefsPopover compact />
            <LuckyCatHeaderButton compact />
            <UserMenu onOpenAuth={onOpenAuth} onOpenData={onOpenData} onOpenOnboarding={onOpenOnboarding} />
          </div>
        </PageContainer>
        <TabletToolBar route={route} topRateLabel={topRateLabel} />
      </header>
    );
  }

  if (mode === 'duo' && duoPosture === 'book' && width >= 560) {
    return (
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-canvas/85 backdrop-blur-xl">
        <PageContainer>
          <div className="duo-book-grid min-h-14 py-1.5">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <Logo />
              <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto">
                {featured.map((t) => renderFeaturedNavLink({ t, route, compact: true }))}
              </nav>
            </div>
            <div className="duo-hinge-vertical" aria-hidden="true" />
            <div className="flex min-w-0 items-center justify-between gap-1.5">
              <MoreMenu
                route={route}
                extraTools={overflowTools}
                topRateLabel={topRateLabel}
                onOpenData={onOpenData}
                onOpenOnboarding={onOpenOnboarding}
                align="left"
              />
              <div className="flex shrink-0 items-center gap-1.5">
                <DisplayPrefsPopover compact />
                <LuckyCatHeaderButton compact />
                <UserMenu onOpenAuth={onOpenAuth} onOpenData={onOpenData} onOpenOnboarding={onOpenOnboarding} compact />
              </div>
            </div>
          </div>
        </PageContainer>
      </header>
    );
  }

  if (mode === 'duo') {
    return (
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-canvas/85 backdrop-blur-xl">
        <PageContainer className="flex h-12 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Logo />
            <nav className="no-scrollbar hidden items-center gap-1 overflow-x-auto sm:flex">
              {featured.map((t) => renderFeaturedNavLink({ t, route, compact: true }))}
            </nav>
            <MoreMenu
              route={route}
              extraTools={overflowTools}
              topRateLabel={topRateLabel}
              onOpenData={onOpenData}
              onOpenOnboarding={onOpenOnboarding}
              align="left"
            />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <DisplayPrefsPopover compact />
            <LuckyCatHeaderButton compact />
            <UserMenu onOpenAuth={onOpenAuth} onOpenData={onOpenData} onOpenOnboarding={onOpenOnboarding} compact />
          </div>
        </PageContainer>
      </header>
    );
  }

  // Desktop mode (v2.8.1.0 Bento Command Hub): 7 airy touchpoints (Logo · 3 Pillars + 3-col Explore · Prefs + Miu + User)
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-canvas/80 backdrop-blur-xl">
      <PageContainer className="flex h-16 items-center justify-between gap-4">
        <div className="flex shrink-0 items-center">
          <Logo />
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          <nav className="flex items-center gap-1">
            {featured.map((t) => renderFeaturedNavLink({ t, route, compact: width < 1120 }))}
          </nav>
          <MoreMenu
            route={route}
            extraTools={overflowTools}
            topRateLabel={topRateLabel}
            onOpenData={onOpenData}
            onOpenOnboarding={onOpenOnboarding}
            align="center"
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <DisplayPrefsPopover />
          <LuckyCatHeaderButton compact />
          <UserMenu onOpenAuth={onOpenAuth} onOpenData={onOpenData} onOpenOnboarding={onOpenOnboarding} />
        </div>
      </PageContainer>
    </header>
  );
}

export function MobileTabBar({ route, onOpenData, onOpenAuth, onOpenOnboarding }) {
  const [sheet, setSheet] = useState(false);
  const { user, authConfigured } = useAuth();
  const { lang, setLang, tx } = useI18n();
  const { banks, getRate } = useRates();
  const { mode, duoPosture, width } = useDisplayMode();
  useEffect(() => setSheet(false), [route]);

  const showMobileBar = mode === 'mobile' || (mode === 'duo' && duoPosture === 'tabletop' && width < 640);
  if (!showMobileBar) return null;

  const localizedTools = getLocalizedTools(lang);
  const pinnedToolIds = ['plan', 'assets', 'salary'];
  const dockShortMap = {
    plan: tx('Kế hoạch', 'Plan', '計画'),
    assets: tx('Tài sản', 'Assets', '資産'),
    salary: tx('Lương', 'Salary', '給与'),
  };
  const pinnedTools = pinnedToolIds
    .map((id) => localizedTools.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => ({ ...t, dockShort: dockShortMap[t.id] || t.short }));
  const items = [
    { id: 'home', short: tx('Trang chủ', 'Home', 'ホーム'), dockShort: tx('Trang chủ', 'Home', 'ホーム'), icon: Home },
    ...pinnedTools,
  ];
  const moreActive = !items.some((i) => i.id === route);

  const top12m = banks.reduce((best, b) => {
    const r = getRate(b, '12M');
    return r > best ? r : best;
  }, 0);
  const topRateLabel = top12m > 0 ? pct(top12m, 1, lang) : '';

  const byIds = (ids) => ids.map((id) => localizedTools.find((t) => t.id === id)).filter(Boolean);
  const sheetGroups = [
    {
      title: tx('Tiết kiệm & Hoạch định', 'Savings & Planning', '貯蓄・計画'),
      tiles: byIds(['rates', 'calculator', 'ladder', 'garden', 'cic', 'inflation']),
    },
    {
      title: tx('Ngoại tệ, Sự nghiệp & Hệ sinh thái', 'FX, Career & Ecosystem', '外貨・キャリア・連携'),
      tiles: byIds(['fx', 'career', 'ecosystem', 'referral']),
    },
    {
      title: tx('Kiến thức, Cộng đồng & Pháp lý', 'Knowledge, Community & Legal', '知識・コミュニティ・法務'),
      tiles: [
        ...byIds(['blog', 'contributors']),
        {
          id: 'legal',
          hrefOverride: '/legal',
          short: tx('Pháp lý 91/2025', 'Legal 91/2025', '法務 91/2025'),
          label: tx('Pháp lý 91/2025', 'Legal 91/2025', '法務 91/2025'),
          desc: tx('Bảo mật, điều khoản & gỡ bỏ 24–48h', 'Privacy, terms & 24–48h takedown', 'プライバシー・規約・削除窓口'),
          icon: Scale,
        },
      ],
    },
  ];

  return (
    <>
      <nav
        aria-label={tx('Điều hướng chính di động', 'Mobile primary navigation', 'モバイルナビゲーション')}
        className="print-hidden pointer-events-none fixed inset-x-0 bottom-0 z-40 px-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="mobile-dock-glass pointer-events-auto mx-auto grid max-w-[540px] grid-cols-5 items-center gap-0.5 rounded-2xl border p-1.5 backdrop-blur-xl">
          {items.map((t) => {
            const active = route === t.id;
            return (
              <a
                key={t.id}
                href={href(t.id)}
                data-on-dark={active ? 'true' : undefined}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition active:scale-95',
                  active
                    ? 'bg-[#4F7F78] text-white shadow-sm'
                    : 'text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200'
                )}
              >
                <t.icon className="size-[19px] shrink-0" />
                <span className="max-w-full truncate leading-tight">{t.dockShort || t.short}</span>
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => setSheet(true)}
            data-on-dark={moreActive ? 'true' : undefined}
            aria-expanded={sheet}
            className={cx(
              'flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition active:scale-95',
              moreActive
                ? 'bg-[#4F7F78] text-white shadow-sm'
                : 'text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200'
            )}
          >
            <LayoutGrid className="size-[19px] shrink-0" />
            <span className="max-w-full truncate leading-tight">{tx('Thêm', 'More', 'その他')}</span>
          </button>
        </div>
      </nav>

      <Drawer
        open={sheet}
        onClose={() => setSheet(false)}
        title={tx('Khám phá công cụ & Tài khoản', 'Explore Tools & Account', 'ツール・アカウント')}
        subtitle={tx('Điều hướng nhanh 3 bộ công cụ VnSavingPro', 'Quick hub for all 3 tool suites', '3ツール群クイックナビ')}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {user ? (
              <Button as="a" href={href('profile')} variant="secondary" size="sm" onClick={() => setSheet(false)}>
                <User className="size-3.5 text-[#4F7F78]" /> {tx('Hồ sơ & Kế hoạch', 'Profile & Plans', 'プロフィール')}
              </Button>
            ) : (
              authConfigured &&
              onOpenAuth && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSheet(false);
                    onOpenAuth();
                  }}
                >
                  <LogIn className="size-3.5" /> {tx('Đăng nhập', 'Sign in', 'ログイン')}
                </Button>
              )
            )}
            {onOpenData && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSheet(false);
                  onOpenData();
                }}
              >
                <ShieldCheck className="size-3.5 text-emerald-300" /> {tx('Dữ liệu & Cloud', 'Data & Cloud', 'データ管理')}
              </Button>
            )}
            {onOpenOnboarding && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="col-span-2 ring-1 ring-inset ring-[#4F7F78]/30 bg-[#4F7F78]/[0.08]"
                onClick={() => {
                  setSheet(false);
                  onOpenOnboarding();
                }}
              >
                <Sparkles className="size-3.5 text-[#4F7F78]" />
                {tx('Thiết lập nhanh trong 30 giây', '30-Second Quick Setup', '30秒クイック初期設定')}
              </Button>
            )}
          </div>

          {sheetGroups.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {group.title}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {group.tiles.map((t) => {
                  const active = route === t.id;
                  const targetHref = t.hrefOverride || href(t.id);
                  return (
                    <a
                      key={t.id}
                      href={targetHref}
                      onClick={() => setSheet(false)}
                      className={cx(
                        'flex min-h-[58px] items-start gap-2.5 rounded-xl border p-2.5 transition-colors active:scale-[0.98]',
                        active
                          ? 'border-[#4F7F78]/45 bg-[#4F7F78]/12'
                          : 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05]'
                      )}
                    >
                      <span
                        className={cx(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                          active
                            ? 'bg-[#4F7F78]/20 ring-[#4F7F78]/40'
                            : 'bg-white/[0.04] ring-white/[0.07]'
                        )}
                      >
                        <t.icon className="size-4 text-[#4F7F78]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-1 text-xs font-semibold text-white">
                          <span className="truncate">{t.short || t.label}</span>
                          {t.id === 'rates' && topRateLabel && (
                            <span className="shrink-0 rounded bg-emerald-500/15 px-1 py-0.5 font-mono text-[9px] font-semibold text-emerald-300">
                              {topRateLabel}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block line-clamp-1 text-[10px] leading-snug text-zinc-500">
                          {t.desc}
                        </span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400">
                {tx('Giao diện & Nhịp sóng', 'Theme & Motion', 'テーマ・波')}
              </span>
              <SeaThemeControls />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Globe className="size-3.5 text-[#4F7F78]" />
                {tx('Ngôn ngữ:', 'Language:', '言語：')}
              </span>
              <div className="flex gap-1">
                {SUPPORTED_LANGS.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    data-on-dark={lang === item.code ? 'true' : undefined}
                    onClick={() => setLang(item.code)}
                    className={cx(
                      'min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition',
                      lang === item.code
                        ? 'bg-[#4F7F78] text-white ring-[#4F7F78]'
                        : 'bg-white/[0.03] text-zinc-400 ring-white/[0.08] hover:text-white'
                    )}
                  >
                    {item.short}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-xs text-zinc-400">
              <span>{tx('Phiên bản hiện tại', 'Current version', 'バージョン')}</span>
              <VersionBadge compact />
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}

export function Footer({ onOpenCookies }) {
  const { lang, setLang, tx } = useI18n();
  const { mode, isTabletSplit } = useDisplayMode();
  const [mobileLinksOpen, setMobileLinksOpen] = useState(false);
  const localizedTools = getLocalizedTools(lang);

  const bottomPadClass =
    mode === 'mobile'
      ? 'pb-32'
      : mode === 'tablet' && !isTabletSplit
        ? 'pb-20'
        : 'pb-6';

  return (
    <footer className={cx('border-t border-white/[0.06]', bottomPadClass)}>
      <PageContainer
        className={cx(
          'flex flex-col gap-6 py-8 sm:py-10',
          (mode === 'desktop' || mode === 'tablet' || mode === 'duo') && 'sm:flex-row sm:items-start sm:justify-between'
        )}
      >
        <div className="max-w-md">
          <Logo />
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            {tx(
              'Công cụ lập kế hoạch tiết kiệm cá nhân, cặp đôi và gia đình. Thông tin lãi suất được lấy từ trang chính thức public của từng ngân hàng; chi tiết gói gửi và ưu đãi vui lòng tải ứng dụng ngân hàng để tham khảo trực tiếp. Mọi kết quả tính toán chỉ mang tính chất tham khảo.',
              'Personal, couple & family savings planner for Vietnam digital banks. Interest rates are collected from public official pages; check each bank’s official app for exact promotional terms. All results are for reference only.',
              'ベトナムのネット銀行向け個人・カップル・家族用貯蓄プランナー。金利情報は各銀行の公式公開ページから取得しています。キャンペーン等の詳細は必ず各行公式アプリにてご確認ください。試算結果は参考値です。'
            )}
          </p>
          <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-amber-400/15 bg-amber-500/[0.04] px-3 py-2 text-[11px] leading-relaxed text-zinc-400">
            <Scale className="mt-0.5 size-3.5 shrink-0 text-amber-300" />
            <span>
              {tx(
                'Tuyên bố độc lập: VnSavingPro là công cụ tổng hợp độc lập, không liên kết, không được tài trợ và không đại diện cho bất kỳ ngân hàng hay công ty AMC nào.',
                'Independence Notice: VnSavingPro is an independent reference platform and is not affiliated with, sponsored by, or representing any bank or AMC.',
                '独立宣言：VnSavingProは独立した試算・比較ツールであり、いかなる銀行やAMCとも提携・代理関係にありません。'
              )}
            </span>
          </p>
          <a
            href="https://unikorn.vn/p/vnsavingpro?ref=embed-vnsavingpro"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block rounded-xl transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <img
              src="https://unikorn.vn/api/widgets/badge/vnsavingpro?theme=light"
              alt="VnSavingPro trên Unikorn.vn"
              width={256}
              height={64}
              loading="lazy"
              className="h-14 w-auto max-w-full rounded-xl shadow-sm sm:h-16"
            />
          </a>
        </div>

        {mode === 'mobile' ? (
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02]">
            <button
              type="button"
              onClick={() => setMobileLinksOpen((v) => !v)}
              aria-expanded={mobileLinksOpen}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-zinc-200"
            >
              <span>
                {tx(
                  `Danh mục ${localizedTools.length} công cụ & Lối tắt`,
                  `${localizedTools.length} Tools & Quick Links`,
                  `全${localizedTools.length}ツール・リンク`
                )}
              </span>
              <ChevronDown className={cx('size-4 text-zinc-400 transition-transform', mobileLinksOpen && 'rotate-180')} />
            </button>
            {mobileLinksOpen && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/[0.06] px-3.5 py-3 text-xs">
                {localizedTools.map((t) => (
                  <a key={t.id} href={href(t.id)} className="truncate py-1 text-zinc-400 transition-colors hover:text-white">
                    {t.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3 sm:gap-x-10 lg:grid-cols-2">
            {localizedTools.map((t) => (
              <a key={t.id} href={href(t.id)} className="py-0.5 text-zinc-500 transition-colors hover:text-white">
                {t.label}
              </a>
            ))}
          </div>
        )}
      </PageContainer>
      <div className="border-t border-white/[0.04]">
        <PageContainer className="flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-zinc-600">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 VnSavingPro</span>
            <VersionBadge />
            <LuckyCatHeaderButton />
            {onOpenCookies && (
              <button
                type="button"
                onClick={onOpenCookies}
                className="inline-flex items-center gap-1 rounded-full bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-zinc-400 ring-1 ring-inset ring-white/[0.08] transition hover:bg-white/[0.07] hover:text-white"
              >
                <Cookie className="size-3" /> {tx('Cài đặt Cookie', 'Cookie Settings', 'Cookie設定')}
              </button>
            )}
            <nav aria-label={tx('Pháp lý', 'Legal', '法務情報')} className="inline-flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
              <a href="/privacy" className="rounded-md px-1.5 py-0.5 transition hover:bg-white/[0.05] hover:text-white">
                {tx('Bảo mật (91/2025)', 'Privacy (91/2025)', 'プライバシー')}
              </a>
              <a href="/terms" className="rounded-md px-1.5 py-0.5 transition hover:bg-white/[0.05] hover:text-white">
                {tx('Điều khoản', 'Terms', '利用規約')}
              </a>
              <a href="/legal?tab=banks" className="rounded-md px-1.5 py-0.5 transition hover:bg-white/[0.05] hover:text-white">
                {tx('Độc lập Ngân hàng & Gỡ bỏ', 'Bank Non-Affiliation & Takedown', '銀行独立・削除窓口')}
              </a>
            </nav>
            <div className="inline-flex items-center gap-1 rounded-full bg-white/[0.03] p-0.5 ring-1 ring-inset ring-white/[0.08]">
              {SUPPORTED_LANGS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={cx(
                    'rounded-full px-2 py-0.5 text-[11px] font-medium transition',
                    lang === item.code ? 'bg-indigo-500/25 text-indigo-200' : 'text-zinc-400 hover:text-white'
                  )}
                >
                  {item.short}
                </button>
              ))}
            </div>
          </div>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 shrink-0" />{' '}
            {tx(
              'Tính toán bảo mật trên API — không lưu dữ liệu cá nhân lên server.',
              'Encrypted calculation via Serverless API — personal inputs stay on your device.',
              'サーバーAPIで安全に計算 — 個人データは許可なくサーバーへ保存されません。'
            )}
          </span>
        </PageContainer>
      </div>
    </footer>
  );
}
