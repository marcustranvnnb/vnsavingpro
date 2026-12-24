import React, { useEffect, useState } from 'react';
import { ShieldCheck, Waves } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { useI18n } from '../i18n/index.jsx';
import { APP_VERSION } from '../tools.js';
import { LuckyCatMascot } from './LuckyCatMascot.jsx';

const WAVE_BARS = [14, 22, 30, 38, 30, 22, 14];

export default function SplashScreen({ onDone }) {
  const { tx } = useI18n();
  const { theme, motionEnabled } = useTheme();
  const isDark = theme === 'sea-dark';
  const [progress, setProgress] = useState(14);
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const prefersReduced =
      !motionEnabled ||
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      setProgress(100);
      const t1 = window.setTimeout(() => setFading(true), 120);
      const t2 = window.setTimeout(() => {
        setHidden(true);
        onDone?.();
      }, 260);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const tStart = window.setTimeout(() => setProgress(62), 60);
    const tMid = window.setTimeout(() => setProgress(94), 340);
    const tFull = window.setTimeout(() => setProgress(100), 600);
    const tFade = window.setTimeout(() => setFading(true), 680);
    const tDone = window.setTimeout(() => {
      setHidden(true);
      onDone?.();
    }, 960);

    return () => {
      window.clearTimeout(tStart);
      window.clearTimeout(tMid);
      window.clearTimeout(tFull);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, [onDone, motionEnabled]);

  if (hidden) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={tx('Đang khởi động VnSavingPro', 'Loading VnSavingPro', 'VnSavingPro を読み込み中')}
      className={`fixed inset-0 z-[95] flex flex-col items-center justify-center bg-canvas px-6 transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(620px circle at 50% 42%, rgba(95,163,152,0.20), transparent 65%), radial-gradient(440px circle at 56% 58%, rgba(124,154,146,0.12), transparent 65%)'
            : 'radial-gradient(620px circle at 50% 42%, rgba(79,127,120,0.14), transparent 65%), radial-gradient(440px circle at 56% 58%, rgba(167,196,188,0.18), transparent 65%)',
        }}
      />

      <div className="relative flex w-full max-w-xs flex-col items-center rounded-3xl border border-[#4F7F78]/20 bg-surface/90 px-6 py-7 text-center shadow-[0_20px_50px_-24px_rgba(30,50,49,0.28)] backdrop-blur-xl">
        <div className="relative flex items-center justify-center gap-3">
          <div className="absolute -inset-4 rounded-full bg-[#4F7F78]/15 blur-2xl" />
          <LuckyCatMascot mood="wave" size="md" className="relative z-10" />
          <img
            src="/logo.png"
            alt="VnSavingPro"
            width={56}
            height={56}
            className="relative z-10 size-14 rounded-[18px] object-cover ring-1 ring-[#4F7F78]/25 shadow-[0_12px_32px_-8px_rgba(79,127,120,0.5)]"
          />
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="text-xl font-semibold tracking-tight text-white">
            VnSaving<span className="text-[#4F7F78]">Pro</span>
          </span>
          <span className="rounded-full bg-[#4F7F78]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#4F7F78] ring-1 ring-inset ring-[#4F7F78]/25">
            {APP_VERSION}
          </span>
        </div>

        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4F7F78]">
          <Waves className="size-3.5" />
          <span>{tx('Nhịp Thở Của Biển', 'Ocean Breathing Wave', '海の呼吸デザイン')}</span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
          {tx(
            'Đang đồng bộ lãi suất số, Sàn Tài sản 4 AMC & không gian hoạch định của bạn...',
            'Syncing bank rates, 4-AMC assets & your calm wealth workspace...',
            'ネット銀行金利・AMC資産・資産管理ワークスペースを準備中...'
          )}
        </p>

        {/* Breathing wave crest loader */}
        <div className="mt-4 flex h-9 items-end justify-center gap-1.5" aria-hidden="true">
          {WAVE_BARS.map((barH, idx) => (
            <span
              key={idx}
              className="w-1.5 rounded-full bg-gradient-to-t from-[#4F7F78] to-[#A7C4BC] transition-all duration-300"
              style={{
                height: `${Math.round(barH * (0.55 + (progress / 100) * 0.45))}px`,
                opacity: 0.45 + (progress / 100) * 0.55,
              }}
            />
          ))}
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#4F7F78]/12 ring-1 ring-inset ring-[#4F7F78]/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4F7F78] via-[#7C9A92] to-[#A7C4BC] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-4 flex items-center gap-1.5 text-[11px] text-zinc-500">
          <ShieldCheck className="size-3.5 text-[#4F7F78]" />
          <span>
            {tx(
              'Cá nhân · Cặp đôi · Gia đình · Luật 91/2025',
              'Personal · Couple · Family · Law 91/2025',
              '個人・カップル・家族向け・法91/2025準拠'
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
