import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Cloud, Landmark, Pencil, RefreshCw, Save, Sparkles, Wallet } from 'lucide-react';
import { AdaptiveGrid } from './AdaptiveLayout.jsx';
import { Badge, Button, Card, CardHeader, Modal, Progress, cx } from './ui.jsx';
import { BreathingWaveHero } from './BreathingWaveHero.jsx';
import { HumanGreetingBar } from './HumanGreetingBar.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useI18n } from '../i18n/index.jsx';
import { href, useToast } from '../state.jsx';
import {
  loadActivePassbooks,
  loadSavedCicLoanState,
  loadSavedFxState,
  loadSavedPlannerState,
  loadSavedSalaryState,
} from '../utils/apiClient.js';
import { cryptoStorage } from '../utils/cryptoStorage.js';
import { WEALTH_CLOUD_HYDRATED_EVENT, pullWealthState, pushWealthState } from '../utils/wealthCloudSync.js';
import { compact } from '../utils/format.js';

export const ASSETS_UPDATED_EVENT = 'vnsaving:assets-updated';

export function emitAssetsUpdated() {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(ASSETS_UPDATED_EVENT));
  }
}

const REFERENCE_FX_TO_VND = {
  USD: 25_450,
  EUR: 27_150,
  JPY: 166,
  GBP: 32_350,
  SGD: 18_950,
  AUD: 16_620,
  CAD: 18_120,
  CHF: 28_680,
  KRW: 18.2,
  CNY: 3_510,
};

export function UnifiedNetWorthCard({ compact: isCompact = false, className }) {
  const { lang, tx } = useI18n();
  const { user, isDemoSession, getAccessToken } = useAuth();
  const notify = useToast();

  const [rev, setRev] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [quickForm, setQuickForm] = useState({
    capital: 0,
    saving: 5_000_000,
    monthlyFixedExpense: 12_000_000,
  });

  useEffect(() => {
    const bump = () => setRev((r) => r + 1);
    window.addEventListener(ASSETS_UPDATED_EVENT, bump);
    window.addEventListener(WEALTH_CLOUD_HYDRATED_EVENT, bump);
    return () => {
      window.removeEventListener(ASSETS_UPDATED_EVENT, bump);
      window.removeEventListener(WEALTH_CLOUD_HYDRATED_EVENT, bump);
    };
  }, []);

  const summary = useMemo(() => {
    const plan = loadSavedPlannerState() || {};
    const passbooks = loadActivePassbooks();
    const fx = loadSavedFxState() || {};
    const salary = loadSavedSalaryState() || {};
    const cic = loadSavedCicLoanState() || {};

    const passbooksVnd = passbooks.reduce((s, p) => s + (Number(p.principal) || 0), 0);
    const planCapitalVnd = Number(plan.capital) || 0;
    const vndSavingsCapital = Math.max(passbooksVnd, planCapitalVnd);

    const fxHoldings = Array.isArray(fx.holdings) ? fx.holdings : [];
    const fxTotalVnd = fxHoldings.reduce((sum, h) => {
      const code = String(h.code || '').toUpperCase();
      if (code === 'VND') return sum + Math.round(Number(h.amount) || 0);
      const rate = REFERENCE_FX_TO_VND[code] || 25_450;
      return sum + Math.round((Number(h.amount) || 0) * rate);
    }, 0);

    const totalLiquidWealthVnd = vndSavingsCapital + fxTotalVnd;
    const vndSharePct = totalLiquidWealthVnd > 0 ? Math.round((vndSavingsCapital / totalLiquidWealthVnd) * 100) : 100;

    const grossIncomeMonthly =
      Number(salary.amount) > 0
        ? Number(salary.amount) + Number(salary.partnerAmount || 0)
        : Number(plan.salaryFullTime || 25_000_000) + Number(plan.partnerSalaryFullTime || 0);
    const estNetMonthly = Math.round(grossIncomeMonthly * 0.85);
    const monthlySaving = Number(plan.saving) || 5_000_000;
    const savingRatePct = estNetMonthly > 0 ? Math.min(100, Math.round((monthlySaving / estNetMonthly) * 100)) : 0;

    const fixedExpense = Math.max(1, (Number(plan.monthlyFixedExpense) || 12_000_000) + (Number(plan.monthlyDependentsCost) || 0));
    const emergencyVnd = passbooks.filter((p) => p.fundTag === 'EMERGENCY').reduce((s, p) => s + p.principal, 0) || Math.round(vndSavingsCapital * 0.35);
    const emergencyMonths = Number((emergencyVnd / fixedExpense).toFixed(1));

    const existingDebt = Number(cic.existingMonthlyDebtPayment) || 0;
    const dtiPct = estNetMonthly > 0 ? Number(((existingDebt / estNetMonthly) * 100).toFixed(1)) : 0;

    const efScore = Math.min(25, Math.round((emergencyMonths / 6) * 25));
    const savScore = Math.min(25, Math.round((savingRatePct / 25) * 25));
    const divScore =
      passbooks.length >= 2 && fxTotalVnd > 0 ? 25 : passbooks.length >= 1 || fxTotalVnd > 0 ? 18 : 12;
    const dtiScore = dtiPct <= 25 ? 25 : dtiPct <= 40 ? 20 : dtiPct <= 55 ? 10 : 4;
    const healthScore = efScore + savScore + divScore + dtiScore;

    return {
      vndSavingsCapital,
      planCapitalVnd,
      passbooksVnd,
      passbooksCount: passbooks.length,
      fxTotalVnd,
      fxCount: fxHoldings.length,
      totalLiquidWealthVnd,
      vndSharePct,
      estNetMonthly,
      monthlySaving,
      fixedExpense,
      savingRatePct,
      emergencyMonths,
      dtiPct,
      healthScore,
    };
  }, [rev]);

  const handleRefreshAndSync = useCallback(async () => {
    setSyncing(true);
    try {
      const token = user && !isDemoSession ? getAccessToken() : null;
      if (token) {
        await pullWealthState(token, { isDemo: isDemoSession });
        await pushWealthState(token, { isDemo: isDemoSession });
        notify(tx('Đã đồng bộ — mọi con sóng đều khớp.', 'Synced — every wave is up to date.', '同期完了 — すべての波が一致しました。'));
      } else {
        notify(tx('Đã đồng bộ cục bộ — số liệu 360° đã mới nhất.', 'Refreshed local 360° wealth metrics.', 'ローカル360°資産を更新しました。'));
      }
      setRev((r) => r + 1);
    } catch {
      notify(tx('Đã làm mới dữ liệu cục bộ (Cloud tạm chưa phản hồi)', 'Refreshed local data (Cloud temporarily unavailable)', 'ローカルデータを更新しました'));
      setRev((r) => r + 1);
    } finally {
      setSyncing(false);
    }
  }, [user, isDemoSession, getAccessToken, notify, tx]);

  const openQuickUpdate = () => {
    const plan = loadSavedPlannerState() || {};
    setQuickForm({
      capital: Number(plan.capital) || summary.vndSavingsCapital || 0,
      saving: Number(plan.saving) || summary.monthlySaving || 5_000_000,
      monthlyFixedExpense: Number(plan.monthlyFixedExpense) || summary.fixedExpense || 12_000_000,
    });
    setEditOpen(true);
  };

  const handleSaveQuickUpdate = (e) => {
    e.preventDefault();
    const existing = loadSavedPlannerState() || {};
    cryptoStorage.save('PLANNER_STATE', {
      ...existing,
      capital: Math.max(0, Number(quickForm.capital) || 0),
      saving: Math.max(0, Number(quickForm.saving) || 0),
      monthlyFixedExpense: Math.max(500_000, Number(quickForm.monthlyFixedExpense) || 12_000_000),
    });
    setEditOpen(false);
    emitAssetsUpdated();
    notify(tx('Đã cập nhật vốn & dòng tiền tài sản 360°!', 'Updated 360° wealth capital & cashflow!', '360°資産とキャッシュフローを更新しました！'));
  };

  return (
    <Card className={cx('border-indigo-400/25 bg-gradient-to-br from-indigo-500/[0.07] via-surface to-emerald-500/[0.04] p-5', className)}>
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Wallet className="size-4 text-indigo-300" />
            {tx('Bảng Cân Đối Tài Sản 360° Hợp Nhất', '360° Unified Household Net Worth', '360° 統合世帯資産バランス')}
          </span>
        }
        description={
          !isCompact
            ? tx(
                'Tự động gộp vốn Sổ tiết kiệm VND, danh mục Ngoại tệ FX quy đổi VND và dòng tiền Lương Net 2026.',
                'Consolidates VND savings capital, converted FX holdings, 2026 Net Salary flow, and debt safety.',
                'VND預金残高・外貨資産・2026年手取り収入・債務安全度をリアルタイムに統合表示します。'
              )
            : undefined
        }
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={summary.healthScore >= 75 ? 'success' : summary.healthScore >= 50 ? 'brand' : 'warning'}>
              <Sparkles className="size-3" />
              {tx(`Sức khỏe: ${summary.healthScore}/100`, `Score: ${summary.healthScore}/100`, `健全度: ${summary.healthScore}/100`)}
            </Badge>
            <Button type="button" size="sm" variant="secondary" onClick={openQuickUpdate}>
              <Pencil className="size-3.5 text-emerald-300" />
              {tx('Cập nhật nhanh', 'Quick Update', 'クイック更新')}
            </Button>
            <Button type="button" size="sm" variant="ghost" className="ring-1 ring-inset ring-white/10" disabled={syncing} onClick={handleRefreshAndSync}>
              {user && !isDemoSession ? (
                <Cloud className={cx('size-3.5 text-indigo-300', syncing && 'animate-pulse')} />
              ) : (
                <RefreshCw className={cx('size-3.5 text-indigo-300', syncing && 'animate-spin')} />
              )}
              {tx('Đồng bộ', 'Sync', '同期')}
            </Button>
          </div>
        }
      />

      <div className="mt-3 space-y-3">
        {!isCompact && <HumanGreetingBar compact />}
        <BreathingWaveHero compact={isCompact} totalVnd={summary.totalLiquidWealthVnd} />
        <Progress value={summary.healthScore} tone={summary.healthScore >= 75 ? 'emerald' : 'indigo'} />
        {summary.totalLiquidWealthVnd > 0 && (
          <div className="flex items-center justify-between text-[11px] tabular-nums text-zinc-400">
            <span>
              {tx('Cơ cấu thanh khoản:', 'Liquid Mix:', '流動資産構成:')}{' '}
              <strong className="text-emerald-300">VND {summary.vndSharePct}%</strong> ·{' '}
              <strong className="text-indigo-300">FX {100 - summary.vndSharePct}%</strong>
            </span>
            <span>
              {summary.passbooksCount} {tx('sổ tiết kiệm', 'passbooks', '預金')} · {summary.fxCount} {tx('mã FX', 'FX items', '外貨')}
            </span>
          </div>
        )}
      </div>

      <AdaptiveGrid cols={{ mobile: 2, tablet: 4, duo: 4, desktop: 4 }} className="mt-4">
        <div className="rounded-xl border border-white/[0.07] bg-canvas/55 p-3">
          <div className="text-[11px] text-zinc-500">{tx('Tổng Tài Sản Thanh Khoản', 'Total Liquid Wealth', '総流動資産（VND換算）')}</div>
          <div className="mt-1 text-lg font-bold text-white tabular-nums">{compact(summary.totalLiquidWealthVnd, lang)}</div>
          <div className="mt-0.5 text-[11px] text-emerald-300">
            VND {compact(summary.vndSavingsCapital, lang)} + FX {compact(summary.fxTotalVnd, lang)}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-canvas/55 p-3">
          <div className="text-[11px] text-zinc-500">{tx('Dòng tiền / Tỷ lệ Tiết kiệm', 'Est. Net & Saving Rate', '手取り・貯蓄率')}</div>
          <div className="mt-1 text-lg font-bold text-emerald-300 tabular-nums">{summary.savingRatePct}%</div>
          <div className="mt-0.5 text-[11px] text-zinc-400">
            {compact(summary.monthlySaving, lang)} / {compact(summary.estNetMonthly, lang)}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-canvas/55 p-3">
          <div className="text-[11px] text-zinc-500">{tx('Độ phủ Quỹ dự phòng', 'Emergency Buffer', '緊急資金カバー')}</div>
          <div className="mt-1 text-lg font-bold text-indigo-300 tabular-nums">
            {summary.emergencyMonths} {tx('tháng', 'mo', 'ヶ月')}
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-400">
            {summary.passbooksCount > 0
              ? tx(`${summary.passbooksCount} sổ thực tế`, `${summary.passbooksCount} real passbooks`, `${summary.passbooksCount}件の預金`)
              : tx('Dựa trên vốn kế hoạch', 'From planner capital', '計画元本ベース')}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-canvas/55 p-3">
          <div className="text-[11px] text-zinc-500">{tx('Áp lực nợ (DTI)', 'Debt Burden (DTI)', '返済負担率')}</div>
          <div className="mt-1 text-lg font-bold text-amber-300 tabular-nums">{summary.dtiPct}%</div>
          <div className="mt-0.5 text-[11px] text-zinc-400">
            {summary.dtiPct <= 40
              ? tx('Trong ngưỡng an toàn', 'Healthy (<40%)', '安全圏 (<40%)')
              : tx('Nên giảm dư nợ', 'Trim debt load', '債務圧縮推奨')}
          </div>
        </div>
      </AdaptiveGrid>

      {!isCompact && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3">
          <Button as="a" href={href('plan')} size="sm" variant="secondary">
            {tx('Điều chỉnh /plan', 'Edit /plan', '/plan 調整')} <ArrowRight className="size-3" />
          </Button>
          <Button as="a" href={href('fx')} size="sm" variant="secondary">
            {tx('Cập nhật Ngoại tệ /fx', 'Update /fx', '/fx 更新')} <ArrowRight className="size-3" />
          </Button>
          <Button as="a" href={href('salary')} size="sm" variant="secondary">
            {tx('Tính Lương Net /salary', 'Calc /salary', '/salary 試算')} <ArrowRight className="size-3" />
          </Button>
          <Button as="a" href={href('cic')} size="sm" variant="secondary">
            <Landmark className="size-3 text-emerald-300" />
            {tx('Điểm CIC & Vay mua nhà /cic', 'CIC & Home Loan /cic', 'CIC・住宅ローン /cic')}
          </Button>
        </div>
      )}

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={tx('Cập nhật nhanh Tài sản 360°', 'Quick Update 360° Wealth Assets', '360°資産クイック更新')}
      >
        <form onSubmit={handleSaveQuickUpdate} className="space-y-3.5">
          <p className="text-xs text-zinc-400">
            {tx(
              'Cập nhật nhanh vốn tiết kiệm gốc, mức tích lũy hàng tháng và chi phí cố định. Số liệu sẽ đồng bộ sang Kế hoạch (/plan) và Điểm Sức khỏe Tài sản.',
              'Quickly update core savings capital, monthly contribution, and fixed expenses. Changes sync directly with Planner (/plan) and your Wealth Score.',
              '基本元本・毎月の積立額・固定費を素早く更新します。プランナー(/plan)と資産健全度に即時反映されます。'
            )}
          </p>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">{tx('Vốn tiết kiệm VND hiện có (₫)', 'Current VND Savings Capital (₫)', '現在のVND預金元本 (₫)')}</label>
            <input
              type="number"
              min={0}
              step={5_000_000}
              value={quickForm.capital}
              onChange={(e) => setQuickForm((f) => ({ ...f, capital: Number(e.target.value) }))}
              className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-sm font-semibold text-white tabular-nums focus:border-indigo-400/60 focus:outline-none"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">{tx('Tiết kiệm mỗi tháng (₫)', 'Monthly Saving (₫)', '毎月の積立 (₫)')}</label>
              <input
                type="number"
                min={0}
                step={500_000}
                value={quickForm.saving}
                onChange={(e) => setQuickForm((f) => ({ ...f, saving: Number(e.target.value) }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-sm font-semibold text-white tabular-nums focus:border-indigo-400/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">{tx('Chi phí cố định / tháng (₫)', 'Monthly Fixed Expense (₫)', '毎月の固定費 (₫)')}</label>
              <input
                type="number"
                min={500_000}
                step={500_000}
                value={quickForm.monthlyFixedExpense}
                onChange={(e) => setQuickForm((f) => ({ ...f, monthlyFixedExpense: Number(e.target.value) }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-sm font-semibold text-white tabular-nums focus:border-indigo-400/60 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-white/[0.08] pt-3">
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditOpen(false)}>
              {tx('Hủy', 'Cancel', 'キャンセル')}
            </Button>
            <Button type="submit" size="sm" variant="primary">
              <Save className="size-3.5" />
              {tx('Lưu cập nhật', 'Save Update', '更新を保存')}
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
