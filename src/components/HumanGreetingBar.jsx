import React, { useMemo } from 'react';
import { Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useI18n } from '../i18n/index.jsx';
import { href } from '../state.jsx';
import { loadActivePassbooks } from '../utils/apiClient.js';
import { cx } from './ui.jsx';

function daysUntilMaturity(openDate, tenureMonths) {
  const [y, m, d] = String(openDate || '2026-10-01').split('-').map(Number);
  const maturityMs = Date.UTC(y || 2026, (m || 1) - 1 + (Number(tenureMonths) || 12), d || 1);
  const now = new Date();
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((maturityMs - todayMs) / 86_400_000);
}

export function HumanGreetingBar({ compact = false, className }) {
  const { user, profile } = useAuth();
  const { tx } = useI18n();

  const { greeting, soonPassbook } = useMemo(() => {
    const hour = new Date().getHours();
    const rawName = profile?.full_name || user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : '');
    const displayName = rawName.trim() ? rawName.trim().split(' ').slice(-1)[0] : tx('bạn', 'you', 'あなた');

    const greet =
      hour >= 5 && hour < 12
        ? tx(`Chào buổi sáng, ${displayName} 👋`, `Good morning, ${displayName} 👋`, `おはようございます、${displayName}さん 👋`)
        : hour >= 12 && hour < 18
          ? tx(`Chào buổi chiều, ${displayName} 👋`, `Good afternoon, ${displayName} 👋`, `こんにちは、${displayName}さん 👋`)
          : tx(`Chào buổi tối, ${displayName} 👋`, `Good evening, ${displayName} 👋`, `こんばんは、${displayName}さん 👋`);

    const passbooks = loadActivePassbooks();
    let nearest = null;
    for (const pb of passbooks) {
      const daysLeft = daysUntilMaturity(pb.openDate, pb.tenureMonths);
      if (daysLeft >= 0 && daysLeft <= 14) {
        if (!nearest || daysLeft < nearest.daysLeft) {
          nearest = { label: pb.label || pb.bankId, daysLeft };
        }
      }
    }
    return { greeting: greet, soonPassbook: nearest };
  }, [user, profile, tx]);

  return (
    <div
      className={cx(
        'flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#4F7F78]/20 bg-surface px-4',
        compact ? 'py-2.5' : 'py-3',
        className
      )}
    >
      <div className="min-w-0">
        <div className={cx('font-semibold text-white', compact ? 'text-xs' : 'text-sm')}>{greeting}</div>
        <div className="text-xs text-zinc-400">
          {tx(
            'Không vội vã — từng nhịp tích lũy nhỏ đều đang làm con sóng của bạn lớn dần.',
            'No rush — every steady step quietly builds a bigger wave.',
            '焦らずに。毎回の小さな積み上げが大きな波になります。'
          )}
        </div>
      </div>

      {soonPassbook && (
        <a
          href={href('profile')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#F2705E]/35 bg-[#F2705E]/12 px-3 py-1 text-xs font-medium text-[#F2705E] transition hover:bg-[#F2705E]/20"
        >
          <Clock className="size-3.5" />
          <span>
            {tx(
              `Sổ "${soonPassbook.label}" sắp đáo hạn sau ${soonPassbook.daysLeft} ngày — tái tục hay rút về?`,
              `"${soonPassbook.label}" matures in ${soonPassbook.daysLeft}d — renew or withdraw?`,
              `「${soonPassbook.label}」満期まで残り${soonPassbook.daysLeft}日`
            )}
          </span>
        </a>
      )}
    </div>
  );
}
