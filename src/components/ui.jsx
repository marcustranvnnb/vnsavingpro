import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info, Loader2, X } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { useDisplayMode } from '../layout/DisplayModeContext.jsx';
import { fmt } from '../utils/format.js';

export const cx = (...c) => c.filter(Boolean).join(' ');

/* ── Surfaces ───────────────────────────────────────────── */

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cx(
        'rounded-2xl border border-white/[0.07] bg-surface shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, right, className }) {
  return (
    <div className={cx('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold tracking-tight text-white">{title}</h2>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">{description}</p>}
      </div>
      {right}
    </div>
  );
}

export function PageHeader({ icon: Icon, eyebrow, title, description, actions }) {
  const { mode, duoPosture } = useDisplayMode();
  const compactFlex = mode === 'duo' && duoPosture === 'tabletop';
  const isMobileMode = mode === 'mobile';

  return (
    <div
      className={cx(
        'flex flex-col justify-between',
        compactFlex
          ? 'mb-4 gap-2 sm:flex-row sm:items-center'
          : isMobileMode
            ? 'mb-4 gap-2.5'
            : 'mb-6 gap-4 sm:mb-8 sm:flex-row sm:items-end'
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-indigo-300 sm:mb-3">
            {Icon && <Icon className="size-3.5" />}
            {eyebrow}
          </div>
        )}
        <h1
          className={cx(
            'font-semibold tracking-tight text-white',
            compactFlex
              ? 'text-xl sm:text-2xl'
              : isMobileMode
                ? 'text-[22px] leading-snug'
                : 'text-2xl sm:text-[32px] sm:leading-tight'
          )}
        >
          {title}
        </h1>
        {description && !compactFlex && (
          <p className={cx('mt-2 leading-relaxed text-zinc-400', isMobileMode ? 'text-sm' : 'text-sm sm:text-[15px]')}>
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className={cx('flex shrink-0 flex-wrap gap-2', isMobileMode ? 'w-full' : 'w-full sm:w-auto')}>
          {actions}
        </div>
      )}
    </div>
  );
}

/* ── Controls ───────────────────────────────────────────── */

export function Button({ variant = 'secondary', size = 'md', as: Comp = 'button', className, ...props }) {
  const variants = {
    primary:
      'btn-sea-primary bg-[#4F7F78] text-white hover:bg-[#3D6660] shadow-sm',
    secondary: 'bg-white/[0.04] text-zinc-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.08]',
    ghost: 'text-zinc-400 hover:bg-white/[0.05] hover:text-white',
    danger: 'bg-red-500/10 text-red-300 ring-1 ring-inset ring-red-500/20 hover:bg-red-500/15',
  };
  const sizes = {
    sm: 'h-9 sm:h-8 gap-1.5 px-3 text-xs',
    md: 'h-11 sm:h-10 gap-2 px-4 text-sm',
    lg: 'h-12 gap-2 px-5 text-[15px]',
  };
  return (
    <Comp
      data-on-dark={variant === 'primary' ? 'true' : undefined}
      className={cx(
        'inline-flex select-none items-center justify-center whitespace-nowrap rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7F78]/50 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Badge({ tone = 'neutral', className, children }) {
  const tones = {
    neutral: 'bg-white/[0.05] text-zinc-300 ring-white/10',
    brand: 'bg-[#4F7F78]/12 text-[#7C9A92] ring-[#4F7F78]/25',
    success: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/20',
    warning: 'bg-amber-500/10 text-amber-300 ring-amber-400/20',
    danger: 'bg-[#F2705E]/12 text-[#F2705E] ring-[#F2705E]/25',
  };
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Segmented({ value, onChange, options, size = 'md', fullWidth = false, className }) {
  return (
    <div
      className={cx(
        'scroll-strip no-scrollbar max-w-full rounded-xl bg-white/[0.03] p-1 ring-1 ring-inset ring-white/[0.07]',
        fullWidth ? 'flex w-full' : 'inline-flex',
        className
      )}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cx(
              'min-h-[36px] shrink-0 whitespace-nowrap rounded-lg font-medium transition-all sm:min-h-0',
              fullWidth && 'flex-1 text-center',
              size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
              active
                ? 'bg-white/[0.09] text-white shadow-sm ring-1 ring-inset ring-white/10'
                : 'text-zinc-400 hover:text-zinc-200'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Chip({ active, className, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors sm:min-h-0 sm:px-2.5 sm:py-1',
        active
          ? 'bg-[#4F7F78]/15 text-[#3D6660] ring-[#4F7F78]/35'
          : 'bg-white/[0.03] text-zinc-400 ring-white/[0.07] hover:bg-white/[0.06] hover:text-zinc-200',
        className
      )}
      {...props}
    />
  );
}

export function Range({ value, min, max, step = 1, onChange, ariaLabel }) {
  const v = Math.min(max, Math.max(min, Number(value) || 0));
  const p = ((v - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      aria-label={ariaLabel}
      min={min}
      max={max}
      step={step}
      value={v}
      onChange={(e) => onChange(Number(e.target.value))}
      className="range"
      style={{ '--p': `${p}%` }}
    />
  );
}

/** Text input that formats with thousand separators (vi-VN) without caret jump while editing. */
export function NumberInput({ value, onChange, suffix, max, className, ariaLabel }) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const handleFocus = (e) => {
    setFocused(true);
    setDraft(value ? String(value) : '');
    requestAnimationFrame(() => e.target?.select?.());
  };

  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '');
    const clamped = digits === '' ? '' : String(max ? Math.min(max, Number(digits)) : Number(digits));
    setDraft(clamped);
    onChange(clamped === '' ? 0 : Number(clamped));
  };

  return (
    <div
      className={cx(
        'flex h-11 sm:h-10 items-center rounded-xl bg-black/30 px-3 ring-1 ring-inset ring-white/10 transition focus-within:ring-indigo-400/60',
        className
      )}
    >
      <input
        aria-label={ariaLabel}
        inputMode="numeric"
        value={focused ? draft : fmt(value)}
        onFocus={handleFocus}
        onBlur={() => setFocused(false)}
        onChange={handleChange}
        className="w-full min-w-0 bg-transparent text-right text-base font-medium tabular-nums text-white outline-none sm:text-sm"
      />
      {suffix && <span className="ml-2 shrink-0 text-xs text-zinc-500">{suffix}</span>}
    </div>
  );
}

export function DecimalInput({ value, onChange, suffix, min = 0, max = 100, step = 0.1, className, ariaLabel }) {
  return (
    <div
      className={cx(
        'flex h-11 sm:h-10 items-center rounded-xl bg-black/30 px-3 ring-1 ring-inset ring-white/10 transition focus-within:ring-indigo-400/60',
        className
      )}
    >
      <input
        aria-label={ariaLabel}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : Math.min(max, Math.max(min, Number(e.target.value))))}
        className="w-full min-w-0 bg-transparent text-right text-base font-medium tabular-nums text-white outline-none sm:text-sm"
      />
      {suffix && <span className="ml-2 shrink-0 text-xs text-zinc-500">{suffix}</span>}
    </div>
  );
}

/** Label + formatted number input + slider + quick presets. */
export function MoneyField({ label, hint, value, onChange, min, max, step, presets, suffix = '₫', inputMax }) {
  const { mode } = useDisplayMode();
  const isMobile = mode === 'mobile';
  return (
    <div className="space-y-2.5">
      <div className={cx('flex flex-col gap-2', !isMobile && 'sm:flex-row sm:items-center sm:justify-between sm:gap-3')}>
        <label className="text-[13px] font-medium text-zinc-300">{label}</label>
        <NumberInput
          value={value}
          onChange={onChange}
          suffix={suffix}
          max={inputMax}
          className={isMobile ? 'w-full' : 'w-full sm:w-44'}
          ariaLabel={label}
        />
      </div>
      <Range value={value} min={min} max={max} step={step} onChange={onChange} ariaLabel={label} />
      {presets && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <Chip key={p.value} active={value === p.value} onClick={() => onChange(p.value)}>
              {p.label}
            </Chip>
          ))}
        </div>
      )}
      {hint && <p className="text-xs leading-relaxed text-zinc-500">{hint}</p>}
    </div>
  );
}

/** Label + value readout + slider (for %, months, years…). */
export function SliderField({ label, display, value, onChange, min, max, step, hint }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[13px] font-medium text-zinc-300">{label}</label>
        <span className="shrink-0 rounded-lg bg-white/[0.04] px-2.5 py-1 text-sm font-semibold tabular-nums text-white ring-1 ring-inset ring-white/[0.07]">
          {display}
        </span>
      </div>
      <Range value={value} min={min} max={max} step={step} onChange={onChange} ariaLabel={label} />
      {hint && <p className="text-xs leading-relaxed text-zinc-500">{hint}</p>}
    </div>
  );
}

/* ── Data display ───────────────────────────────────────── */

const TONES = {
  emerald: 'text-emerald-300',
  indigo: 'text-indigo-300',
  amber: 'text-amber-300',
  red: 'text-red-300',
  violet: 'text-violet-300',
};

export function Stat({ label, value, hint, tone, icon: Icon, className }) {
  return (
    <div className={cx('min-w-0 rounded-xl bg-white/[0.02] p-3 ring-1 ring-inset ring-white/[0.06] sm:p-4', className)}>
      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
        {Icon && <Icon className="size-3.5 shrink-0" />}
        <span className="truncate">{label}</span>
      </div>
      <div className={cx('mt-1.5 break-words text-base font-semibold tabular-nums tracking-tight sm:text-xl', TONES[tone] || 'text-white')}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs leading-relaxed text-zinc-500">{hint}</div>}
    </div>
  );
}

export function Progress({ value, className, tone = 'indigo' }) {
  const bar = tone === 'emerald' ? 'from-[#4F7F78] to-[#7C9A92]' : tone === 'coral' ? 'from-[#F2705E] to-[#F59B8E]' : 'from-[#4F7F78] to-[#A7C4BC]';
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]', className)}>
      <div
        className={cx('h-full rounded-full bg-gradient-to-r transition-[width] duration-500', bar)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Table({ head, children, className, stickyFirstCol = true }) {
  const { tx } = useI18n();
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-end text-[11px] font-medium text-zinc-500 sm:hidden">
        <span>{tx('← Vuốt ngang →', '← Swipe →', '← 横スクロール →')}</span>
      </div>
      <div className="overflow-auto overscroll-x-contain rounded-xl ring-1 ring-inset ring-white/[0.06]">
        <table className={cx('w-full min-w-[560px] text-left text-[13px]', stickyFirstCol && 'table-sticky-first')}>
          <thead className="sticky top-0 z-10 bg-elevated/95 backdrop-blur">
            <tr>
              {head.map((h, i) => (
                <th
                  key={i}
                  className={cx(
                    'whitespace-nowrap px-3 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500 sm:px-4 sm:py-3',
                    i > 0 && 'text-right'
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] tabular-nums">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function Callout({ icon: Icon, tone = 'neutral', children, className }) {
  const tones = {
    neutral: 'bg-white/[0.02] text-zinc-400 ring-white/[0.06]',
    brand: 'bg-indigo-500/[0.06] text-indigo-200/90 ring-indigo-400/15',
    warning: 'bg-amber-500/[0.06] text-amber-200/90 ring-amber-400/15',
    success: 'bg-emerald-500/[0.06] text-emerald-200/90 ring-emerald-400/15',
  };
  return (
    <div className={cx('flex gap-3 rounded-xl p-4 text-[13px] leading-relaxed ring-1 ring-inset', tones[tone], className)}>
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" />}
      <div>{children}</div>
    </div>
  );
}

export function BankMark({ bank, size = 'md' }) {
  const s = { sm: 'size-7 text-[9px] rounded-lg', md: 'size-9 text-[10px] rounded-xl', lg: 'size-11 text-xs rounded-xl' }[size];
  return (
    <div
      className={cx('flex shrink-0 items-center justify-center font-bold tracking-tight text-white', s)}
      style={{
        background: `linear-gradient(145deg, ${bank.color}, ${bank.color}aa)`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 6px 16px -8px ${bank.color}`,
      }}
    >
      {bank.logoText.slice(0, 4)}
    </div>
  );
}

/* ── Overlay ────────────────────────────────────────────── */

export function Modal({ open, onClose, title, children, className }) {
  const { tx } = useI18n();
  const { mode, duoPosture, width } = useDisplayMode();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const isMobileSheet = mode === 'mobile';
  const isDuoBook = mode === 'duo' && duoPosture === 'book' && width >= 560;

  const modalContent = (
    <div
      className={cx(
        'fixed inset-0 z-[60] flex',
        isMobileSheet
          ? 'items-end justify-center'
          : isDuoBook
            ? 'items-center justify-end p-4 pr-5'
            : 'items-center justify-center p-4'
      )}
    >
      <div className="absolute inset-0 animate-fade bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          'relative w-full border border-white/10 bg-elevated shadow-2xl',
          isMobileSheet
            ? 'flex max-h-[90dvh] max-w-[540px] flex-col overflow-hidden rounded-t-2xl p-0 animate-sheet-up'
            : isDuoBook
              ? 'max-h-[90dvh] max-w-[min(460px,calc(50vw-28px))] animate-pop overflow-y-auto rounded-2xl p-5'
              : 'max-h-[90dvh] max-w-md animate-pop overflow-y-auto rounded-2xl p-5',
          className
        )}
      >
        {isMobileSheet ? (
          <>
            <div className="shrink-0 border-b border-white/[0.07] px-4 pt-3 pb-3">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/15" aria-hidden="true" />
              <div className="flex items-center justify-between gap-3">
                <h3 className="min-w-0 truncate text-base font-semibold text-white">{title}</h3>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={tx('Đóng', 'Close', '閉じる')}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-white/5 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
              {children}
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold text-white">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label={tx('Đóng', 'Close', '閉じる')}
                className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/5 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            {children}
          </>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}

export function Drawer({ open, onClose, title, subtitle, children, className }) {
  const { tx } = useI18n();
  const { mode } = useDisplayMode();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const isMobileSheet = mode === 'mobile';

  const drawerContent = (
    <div
      className={cx(
        'fixed inset-0 z-[60] flex',
        isMobileSheet ? 'items-end justify-center' : 'items-end justify-center sm:items-stretch sm:justify-end'
      )}
    >
      <div className="absolute inset-0 animate-fade bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          'relative flex w-full flex-col border border-white/10 bg-elevated shadow-2xl',
          isMobileSheet
            ? 'max-h-[90dvh] max-w-[560px] overflow-hidden rounded-t-2xl p-0 animate-sheet-up'
            : 'max-h-[88dvh] animate-pop overflow-y-auto rounded-t-2xl p-5 sm:h-full sm:max-h-none sm:max-w-[440px] sm:rounded-l-2xl sm:rounded-tr-none sm:border-y-0 sm:border-r-0',
          className
        )}
      >
        {isMobileSheet ? (
          <>
            <div className="shrink-0 border-b border-white/[0.07] px-4 pt-3 pb-3">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/15" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {subtitle && <div className="mb-0.5 text-[11px] font-medium text-[#7C9A92]">{subtitle}</div>}
                  <h3 className="truncate text-base font-semibold text-white">{title}</h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={tx('Đóng', 'Close', '閉じる')}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-white/5 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
              {children}
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15 sm:hidden" aria-hidden="true" />
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-white/[0.07] pb-3">
              <div className="min-w-0">
                {subtitle && <div className="mb-0.5 text-[11px] font-medium text-[#7C9A92]">{subtitle}</div>}
                <h3 className="text-base font-semibold text-white">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={tx('Đóng', 'Close', '閉じる')}
                className="shrink-0 rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/5 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1">{children}</div>
          </>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : drawerContent;
}

/* ── Skeletons & Disclaimer ─────────────────────────────── */

export function Skeleton({ className }) {
  return <div aria-hidden="true" className={cx('skeleton-shimmer rounded-xl', className)} />;
}

export function ResultsSkeleton() {
  const { tx } = useI18n();
  const { mode } = useDisplayMode();
  return (
    <div className="space-y-5 animate-fade" aria-busy="true" aria-label={tx('Đang tải kết quả', 'Loading results', '結果を読み込み中')}>
      <Card className="p-5 sm:p-7">
        <Skeleton className="h-4 w-56 rounded-full" />
        <Skeleton className="mt-4 h-11 w-64 rounded-xl" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <Skeleton className="mt-6 h-2 w-full rounded-full" />
      </Card>
      <div className={cx('grid gap-3', mode === 'desktop' ? 'grid-cols-4' : 'grid-cols-2')}>
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="p-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="mt-2.5 h-6 w-28" />
            <Skeleton className="mt-2 h-3 w-20" />
          </Card>
        ))}
      </div>
      <Card className="p-5 sm:p-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-4 h-56 w-full" />
      </Card>
    </div>
  );
}

export function CalculationLoader({ title, subtitle, compact = false }) {
  const { tx } = useI18n();
  const defaultTitle = tx(
    'Đang chạy mô hình & tổng hợp kết quả...',
    'Running model & preparing results...',
    'モデルを実行し結果を計算中...'
  );
  const defaultSubtitle = tx(
    'Đang xử lý công thức phía máy chủ bảo mật và chuẩn hoá biểu đồ lộ trình.',
    'Computing projections securely on server and refreshing charts.',
    'サーバー上でシミュレーションを計算し、チャートを更新しています。'
  );

  return (
    <div className="space-y-4 animate-fade" aria-busy="true" aria-live="polite">
      <div className="loading-bar rounded-full" />
      <Card className="border-indigo-400/25 bg-indigo-500/[0.06] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
            <Loader2 className="size-4 animate-spin" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white">{title || defaultTitle}</div>
            <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{subtitle || defaultSubtitle}</p>
          </div>
        </div>
      </Card>
      {!compact && <ResultsSkeleton />}
    </div>
  );
}

export function PageSkeleton() {
  const { mode, duoPosture, width } = useDisplayMode();
  const maxWClass =
    mode === 'mobile'
      ? 'max-w-[600px]'
      : mode === 'tablet'
        ? 'max-w-[940px]'
        : mode === 'duo'
          ? 'max-w-[1360px]'
          : 'max-w-[1280px]';
  const isTwoCol = mode === 'desktop' || (mode === 'tablet' && width >= 768) || (mode === 'duo' && duoPosture === 'book' && width >= 560);

  return (
    <div className={cx('mx-auto w-full space-y-6 px-4 py-10 sm:px-6 animate-fade', maxWClass)} aria-busy="true">
      <div className="space-y-3">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-9 w-80 max-w-full" />
        <Skeleton className="h-4 w-[480px] max-w-full" />
      </div>
      <div className={cx('grid items-start gap-5', isTwoCol && 'grid-cols-[380px_minmax(0,1fr)]')}>
        <Card className="space-y-4 p-5 sm:p-6">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
        </Card>
        <ResultsSkeleton />
      </div>
    </div>
  );
}

export function RateDisclaimer({ className }) {
  const { tx } = useI18n();
  return (
    <Callout icon={Info} tone="neutral" className={cx('print-hidden text-xs', className)}>
      <div className="space-y-1">
        <div className="font-medium text-zinc-200">
          {tx(
            'Lưu ý về dữ liệu lãi suất & Kết quả tính toán',
            'Notice on Bank Rate Data & Estimates',
            '金利データおよび試算結果に関するご注意'
          )}
        </div>
        <p className="leading-relaxed text-zinc-400">
          {tx(
            'Thông tin lãi suất được tổng hợp tự động vào mùng 1 đầu mỗi tháng từ trang thông tin chính thức (public) của từng ngân hàng. Để nắm rõ chi tiết hạn mức, điều kiện áp dụng và các gói chương trình ưu đãi mới nhất, bạn nên tải ứng dụng chính thức của từng ngân hàng để tham khảo trực tiếp. Mọi số liệu và kết quả tính toán trên VnSavingPro chỉ mang tính chất tham khảo.',
            'Interest rates are auto-synced on the 1st of every month from each bank’s official public website. For exact deposit limits, eligibility criteria, and active promotional packages, please check each bank’s official mobile app directly. All calculations on VnSavingPro are for reference only.',
            '金利情報は各銀行の公式公開ページから毎月1日に自動収集しています。最新の適用条件・上限額・キャンペーン特典の詳細は、必ず各銀行の公式アプリにて直接ご確認ください。VnSavingProの試算結果は参考値です。'
          )}
        </p>
      </div>
    </Callout>
  );
}
