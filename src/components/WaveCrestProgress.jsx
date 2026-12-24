import React from 'react';
import { cx } from './ui.jsx';

export function WaveCrestProgress({ pct = 0, tone = 'teal', rippling = false, className }) {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  const width = 140;
  const fillW = Math.max(8, Math.round((safePct / 100) * width));
  const strokeColor = tone === 'coral' ? '#F2705E' : tone === 'deep' ? '#3D6660' : '#4F7F78';
  const trackPath = `M0 7 Q17.5 3.5 35 7 T70 7 T105 7 T${width} 7`;

  const pts = [];
  for (let x = 0; x <= fillW; x += 6) {
    const y = 7 + Math.sin((x / 22) * Math.PI) * 2.8;
    pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
  }
  const dotY = (7 + Math.sin((fillW / 22) * Math.PI) * 2.8).toFixed(1);

  return (
    <svg
      viewBox={`0 0 ${width} 14`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cx('block h-3.5 w-full', rippling && 'animate-crest-ripple', className)}
    >
      <path d={trackPath} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.8" strokeLinecap="round" />
      <path d={pts.join(' ')} fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={fillW} cy={dotY} r="3" fill={strokeColor} />
    </svg>
  );
}

export function PassbookWaveFill({ progressPct = 0, isSoon = false, className }) {
  const hPct = Math.max(20, Math.min(82, Math.round((Number(progressPct) || 0) * 0.65)));
  const color = isSoon ? '#F2705E' : '#7C9A92';

  return (
    <svg
      viewBox="0 0 320 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ height: `${hPct}%` }}
      className={cx('pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-[0.17] transition-[height] duration-500', className)}
    >
      <path d="M0 90 L0 32 Q40 16 80 32 T160 32 T240 32 T320 26 L320 90 Z" fill={color} />
    </svg>
  );
}
