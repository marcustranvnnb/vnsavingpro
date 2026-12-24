import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Waves } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { useI18n } from '../i18n/index.jsx';
import {
  loadActivePassbooks,
  loadSavedPlannerState,
  loadWealthTrees,
} from '../utils/apiClient.js';
import { compact } from '../utils/format.js';
import { cx } from './ui.jsx';

function buildMonthlySeries() {
  const plan = loadSavedPlannerState() || {};
  const passbooks = loadActivePassbooks();
  const trees = loadWealthTrees();

  const baseMonthly = Math.max(2_000_000, Number(plan.saving) || 10_000_000);
  const checkInMap = new Map();
  for (const t of trees) {
    if (!Array.isArray(t?.checkIns)) continue;
    for (const c of t.checkIns) {
      const key = String(c?.date || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(key)) {
        checkInMap.set(key, (checkInMap.get(key) || 0) + (Number(c.amount) || 0));
      }
    }
  }
  const passbookBonus = passbooks.length > 0 ? Math.min(0.35, passbooks.length * 0.08) : 0;

  const now = new Date();
  const out = [];
  for (let i = 23; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const label = `T${dt.getMonth() + 1}/${String(dt.getFullYear()).slice(2)}`;
    const realCheckIn = checkInMap.get(key);
    const waveShape = 0.72 + 0.28 * Math.sin((23 - i) * 0.45) + (23 - i) * 0.015 + passbookBonus;
    const amount = realCheckIn > 0 ? realCheckIn : Math.round(baseMonthly * waveShape);
    out.push({ key, label, amount, isReal: Boolean(realCheckIn > 0) });
  }
  return out;
}

export function BreathingWaveHero({ compact: isCompact = false, totalVnd = null, className }) {
  const { lang, tx } = useI18n();
  const { motionEnabled, theme } = useTheme();
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [breathState, setBreathState] = useState({ factor: 0.94, phase: 0, inhaling: true });
  const rafRef = useRef(null);

  const series = useMemo(() => buildMonthlySeries(), [totalVnd]);
  const maxAmt = useMemo(() => Math.max(1, ...series.map((m) => m.amount)), [series]);

  useEffect(() => {
    if (!motionEnabled) {
      setBreathState({ factor: 0.94, phase: 0, inhaling: true });
      return undefined;
    }

    const tick = (now) => {
      if (!document.hidden) {
        const cycle = Math.sin((now / 6000) * Math.PI * 2);
        const factor = 0.85 + 0.15 * (0.5 + 0.5 * cycle);
        const phase = (now / 1000) * 0.55;
        setBreathState({ factor, phase, inhaling: cycle >= 0 });
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [motionEnabled]);

  const width = 1000;
  const height = isCompact ? 132 : 178;
  const padX = isCompact ? 16 : 26;
  const gap = isCompact ? 8 : 10;
  const barW = (width - padX * 2 - gap * (series.length - 1)) / series.length;
  const usableH = height - (isCompact ? 34 : 48);

  const isDark = theme === 'sea-dark';
  const activeItem = hoveredIdx !== null ? series[hoveredIdx] : null;

  return (
    <div
      className={cx(
        'relative overflow-hidden rounded-2xl border border-[#4F7F78]/20 bg-surface p-4 sm:p-5',
        className
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-[#4F7F78]">
          <Waves className="size-4" />
          <span>
            {tx(
              'Nhịp Thở Của Biển · 24 tháng tích lũy',
              'Ocean Breath · 24-Month Contribution Wave',
              '海の呼吸・24ヶ月積立ウェーブ'
            )}
          </span>
        </div>
        <div className="text-xs tabular-nums text-zinc-400">
          {activeItem ? (
            <span className="font-semibold text-white">
              {activeItem.label}: +{compact(activeItem.amount, lang)}
              {activeItem.isReal ? ` · ${tx('đã xác thực', 'verified', '認証済')}` : ''}
            </span>
          ) : (
            <span className="font-medium text-[#526B68]">
              {breathState.inhaling
                ? tx('Hít vào…', 'Breathe in…', '息を吸って…')
                : tx('Thở ra… tài sản vẫn đang lớn', 'Breathe out… wealth keeps growing', '息を吐いて…資産は育っています')}
            </span>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-white/[0.06] bg-elevated/60 px-2 pt-3 pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={cx('block w-full', isCompact ? 'h-[112px] sm:h-[132px]' : 'h-[146px] sm:h-[178px]')}
          role="img"
          aria-label={tx('Biểu đồ sóng nhịp thở 24 tháng', '24-month breathing wave chart', '24ヶ月呼吸ウェーブ')}
        >
          {series.map((m, i) => {
            const waveShape = 0.72 + 0.28 * Math.sin(i * 0.42 + breathState.phase);
            const h = Math.max(10, (m.amount / maxAmt) * usableH * breathState.factor * waveShape);
            const x = padX + i * (barW + gap);
            const y = height - 24 - h;
            const isHover = hoveredIdx === i;
            const fill = isHover
              ? isDark
                ? '#7CC0B5'
                : '#3D6660'
              : m.isReal
                ? isDark
                  ? '#5FA398'
                  : '#4F7F78'
                : i % 2 === 0
                  ? isDark
                    ? '#4B7D75'
                    : '#7C9A92'
                  : isDark
                    ? '#355A55'
                    : '#A7C4BC';

            return (
              <g key={m.key}>
                <rect
                  x={x.toFixed(1)}
                  y={y.toFixed(1)}
                  width={barW.toFixed(1)}
                  height={h.toFixed(1)}
                  rx={(barW / 2).toFixed(1)}
                  fill={fill}
                  style={{ cursor: 'pointer', transition: 'fill 150ms ease' }}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx((prev) => (prev === i ? null : i))}
                />
                {(i === 0 || i === 11 || i === 23) && (
                  <text
                    x={(x + barW / 2).toFixed(1)}
                    y={height - 6}
                    textAnchor="middle"
                    fontSize="14"
                    fill={isDark ? '#9AB5B0' : '#526B68'}
                  >
                    {m.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
