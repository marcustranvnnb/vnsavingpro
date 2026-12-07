import React, { useMemo, useState } from 'react';
import {
  ArchiveX,
  Building2,
  Calculator,
  Calendar,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  Landmark,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import { NewsletterSubscribeCard } from '../components/NewsletterSubscribeCard.jsx';
import { useI18n } from '../i18n/index.jsx';
import { navigate, useToast } from '../state.jsx';
import { saveToolRestoreState } from '../utils/apiClient.js';
import {
  buildCicLoanBridgePayload,
  buildPlannerBridgePayload,
  computeAuctionFinancialPreview,
  computeListingAge,
  LAW_37_2024_CHECKLIST_ITEMS,
} from '../utils/assetBridge.js';
import { compact, fmt, vnd } from '../utils/format.js';
import bankAssetsData from '../data/scraped/bank-assets.json';
import { Badge, BankMark, Button, Callout, Card, CardHeader, Chip, Modal, PageHeader, Progress, Stat } from '../components/ui.jsx';

const AMC_BANK_META = {
  bamc: { id: 'bamc', name: 'BIDV AMC', logoText: 'BIDV', color: '#0ea5e9', portalUrl: 'https://bamc.com.vn/trang-chu/' },
  agribankamc: { id: 'agribankamc', name: 'Agribank AMC', logoText: 'AGRI', color: '#be123c', portalUrl: 'https://www.agribankamc.com/' },
  vietinbankamc: {
    id: 'vietinbankamc',
    name: 'VietinBank AMC',
    logoText: 'VTB',
    color: '#2563eb',
    portalUrl:
      'https://vietinbankamc.vn/tim-kiem?type=1&loaigiaodich=1&phanloaitaisan=0&loaitaisancon=0&mataisan=&tentaisan=&trigia=0&tinhthanh=0&quanhuyen=0&phuongxa=0&namsanxuat=',
  },
  mbamc: { id: 'mbamc', name: 'MB AMC', logoText: 'MB', color: '#4f46e5', portalUrl: 'https://mbamc.com.vn/tai-san' },
};

const ALLOWED_AMC_HOSTS = new Set([
  'bamc.com.vn',
  'www.bamc.com.vn',
  'agribankamc.com',
  'www.agribankamc.com',
  'vietinbankamc.vn',
  'www.vietinbankamc.vn',
  'mbamc.com.vn',
  'www.mbamc.com.vn',
]);

export function isSafeAmcUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_AMC_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

const ASSET_TYPE_LABELS = {
  REAL_ESTATE: { vi: 'Bất động sản', en: 'Real Estate', ja: '不動産', tone: 'brand', icon: Landmark },
  VEHICLE: { vi: 'Phương tiện', en: 'Vehicles', ja: '車両・輸送機', tone: 'success', icon: Car },
  DEBT: { vi: 'Khoản nợ', en: 'Debt / NPL', ja: '債権', tone: 'warning', icon: FileSpreadsheet },
  EQUIPMENT: { vi: 'Máy móc / Khác', en: 'Equipment / Other', ja: '設備・その他', tone: 'neutral', icon: Wrench },
};

export default function BankAssets() {
  const { lang, tx } = useI18n();
  const notify = useToast();
  const [query, setQuery] = useState('');
  const [selectedBank, setSelectedBank] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [onlyWithPdf, setOnlyWithPdf] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState('ALL');
  const [priceBracket, setPriceBracket] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(12);
  const [checkedIds, setCheckedIds] = useState({});
  const [checklistModalOpen, setChecklistModalOpen] = useState(false);
  const [checklistAsset, setChecklistAsset] = useState(null);

  const completedCount = useMemo(
    () => LAW_37_2024_CHECKLIST_ITEMS.filter((c) => Boolean(checkedIds[c.id])).length,
    [checkedIds]
  );
  const checklistPct = Math.round((completedCount / LAW_37_2024_CHECKLIST_ITEMS.length) * 100);

  const toggleChecklistItem = (id) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openChecklistModal = (item = null) => {
    setChecklistAsset(item);
    setChecklistModalOpen(true);
  };

  const handleBridgeToPlan = (item) => {
    const payload = buildPlannerBridgePayload(item);
    if (!payload) return;
    saveToolRestoreState('plan', payload);
    notify(
      tx(
        `Đã chuyển mục tiêu quỹ cọc ${compact(payload.targetAmount, lang)} sang Kế hoạch Tích lũy`,
        `Bridged ${compact(payload.targetAmount, lang)} earnest-money goal to Planner`,
        `保証金目標 ${compact(payload.targetAmount, lang)} を積立プランへ連携しました`
      )
    );
    navigate('/plan');
  };

  const handleBridgeToCic = (item) => {
    const payload = buildCicLoanBridgePayload(item);
    if (!payload) return;
    saveToolRestoreState('cic', payload);
    notify(
      tx(
        `Đã nạp tài sản ${compact(payload.assetPrice, lang)} sang Mô phỏng Vay & CIC`,
        `Bridged ${compact(payload.assetPrice, lang)} asset to Loan & CIC Simulator`,
        `資産価格 ${compact(payload.assetPrice, lang)} をCICローン試算へ連携しました`
      )
    );
    navigate('/cic');
  };

  const safeItems = useMemo(() => {
    const rawItems = Array.isArray(bankAssetsData?.items) ? bankAssetsData.items : [];
    return rawItems.filter((item) => Boolean(item && isSafeAmcUrl(item.sourceUrl) && AMC_BANK_META[item.bankId]));
  }, []);

  const provinces = useMemo(() => {
    const set = new Set();
    for (const item of safeItems) {
      if (item.province) set.add(item.province);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [safeItems]);

  const countsByBank = useMemo(() => {
    const out = { bamc: 0, agribankamc: 0, vietinbankamc: 0, mbamc: 0 };
    for (const item of safeItems) {
      if (out[item.bankId] !== undefined) out[item.bankId]++;
    }
    return out;
  }, [safeItems]);

  const countsByType = useMemo(() => {
    const out = { REAL_ESTATE: 0, VEHICLE: 0, DEBT: 0, EQUIPMENT: 0 };
    for (const item of safeItems) {
      if (out[item.assetType] !== undefined) out[item.assetType]++;
    }
    return out;
  }, [safeItems]);

  const countsByStatus = useMemo(() => {
    let active = 0;
    let newlyAdded = 0;
    let liquidated = 0;
    let removed = 0;
    let withPdf = 0;
    for (const item of safeItems) {
      if (Array.isArray(item.pdfAttachments) && item.pdfAttachments.some((p) => Boolean(p && isSafeAmcUrl(p.url)))) {
        withPdf++;
      }
      if (item.status === 'LIQUIDATED') {
        liquidated++;
      } else if (item.status === 'REMOVED_AT_SOURCE') {
        removed++;
      } else {
        active++;
        if (item.isNew) newlyAdded++;
      }
    }
    return { active, newlyAdded, liquidated, removed, closed: liquidated + removed, withPdf };
  }, [safeItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = safeItems.filter((item) => {
      const isClosed = item.status === 'LIQUIDATED' || item.status === 'REMOVED_AT_SOURCE';
      if (statusFilter === 'ACTIVE' && isClosed) return false;
      if (statusFilter === 'NEW' && (isClosed || !item.isNew)) return false;
      if (statusFilter === 'CLOSED' && !isClosed) return false;
      if (onlyWithPdf && !(Array.isArray(item.pdfAttachments) && item.pdfAttachments.some((p) => Boolean(p && isSafeAmcUrl(p.url))))) {
        return false;
      }
      if (selectedBank !== 'ALL' && item.bankId !== selectedBank) return false;
      if (selectedType !== 'ALL' && item.assetType !== selectedType) return false;
      if (selectedProvince !== 'ALL' && item.province !== selectedProvince) return false;
      const p = Number(item.startingPriceVnd);
      if (priceBracket === 'UNDER_1B' && (!Number.isFinite(p) || p <= 0 || p >= 1_000_000_000)) return false;
      if (priceBracket === '1B_3B' && (!Number.isFinite(p) || p < 1_000_000_000 || p > 3_000_000_000)) return false;
      if (priceBracket === '3B_10B' && (!Number.isFinite(p) || p <= 3_000_000_000 || p > 10_000_000_000)) return false;
      if (priceBracket === 'OVER_10B' && (!Number.isFinite(p) || p <= 10_000_000_000)) return false;
      if (priceBracket === 'UNDISCLOSED' && Number.isFinite(p) && p > 0) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.summary || ''} ${item.pdfExcerpt || ''} ${item.province || ''} ${item.bankName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => (a.startingPriceVnd || 1e18) - (b.startingPriceVnd || 1e18));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => (b.startingPriceVnd || -1) - (a.startingPriceVnd || -1));
    } else {
      sorted.sort((a, b) => {
        const aClosed = a.status === 'LIQUIDATED' || a.status === 'REMOVED_AT_SOURCE' ? 1 : 0;
        const bClosed = b.status === 'LIQUIDATED' || b.status === 'REMOVED_AT_SOURCE' ? 1 : 0;
        if (aClosed !== bClosed) return aClosed - bClosed;
        return (
          (Date.parse(b.publishedDate || b.lastSeenAt || b.scrapedAt || '') || 0) -
          (Date.parse(a.publishedDate || a.lastSeenAt || a.scrapedAt || '') || 0)
        );
      });
    }
    return sorted;
  }, [safeItems, query, selectedBank, selectedType, statusFilter, onlyWithPdf, selectedProvince, priceBracket, sortBy]);

  const hasActiveFilter =
    query.trim() !== '' ||
    selectedBank !== 'ALL' ||
    selectedType !== 'ALL' ||
    statusFilter !== 'ALL' ||
    onlyWithPdf ||
    selectedProvince !== 'ALL' ||
    priceBracket !== 'ALL';

  const resetFilters = () => {
    setQuery('');
    setSelectedBank('ALL');
    setSelectedType('ALL');
    setStatusFilter('ALL');
    setOnlyWithPdf(false);
    setSelectedProvince('ALL');
    setPriceBracket('ALL');
    setSortBy('newest');
    setVisibleCount(12);
  };

  const pricedValues = safeItems.map((i) => i.startingPriceVnd).filter((p) => Number.isFinite(p) && p > 0);
  const minPrice = pricedValues.length ? Math.min(...pricedValues) : null;
  const maxPrice = pricedValues.length ? Math.max(...pricedValues) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Building2}
        eyebrow={tx(
          'Tổng hợp từ 4 AMC Ngân hàng · Luật Đấu giá 37/2024/QH15',
          '4 Bank AMC Directory · Property Auction Law 37/2024/QH15',
          '4行AMC公開情報まとめ・競売法37/2024/QH15準拠'
        )}
        title={tx(
          'Tài Sản Thanh Lý & Phát Mại Ngân Hàng',
          'Vietnam Bank Liquidated & Auctioned Assets',
          'ベトナム銀行 担保処分・競売資産一覧'
        )}
        description={tx(
          'Bảng tổng hợp thông tin tham khảo tài sản bảo đảm, phương tiện và khoản nợ đang được BIDV AMC, Agribank AMC, VietinBank AMC & MB AMC công bố thanh lý. Bấm từng thẻ để mở thẳng trang nguồn ngân hàng.',
          'Curated overview of collateral real estate, vehicles, and debt liquidations publicly listed by BIDV AMC, Agribank AMC, VietinBank AMC & MB AMC. Click any card to view official details directly on the bank portal.',
          'BIDV・Agribank・VietinBank・MBの各AMCが公開している担保不動産・車両・債権情報を一覧表示。詳細確認と申込は各銀行公式ページへ直接移動できます。'
        )}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => openChecklistModal(null)}>
              <ClipboardCheck className="size-3.5 text-emerald-300" />
              {tx('Checklist Luật 37/2024', 'Law 37/2024 Checklist', '競売法37/2024チェック')}
              {completedCount > 0 && (
                <Badge tone={completedCount === LAW_37_2024_CHECKLIST_ITEMS.length ? 'success' : 'brand'} className="ml-1 tabular-nums">
                  {completedCount}/{LAW_37_2024_CHECKLIST_ITEMS.length}
                </Badge>
              )}
            </Button>
            <Button as="a" href="https://dgts.moj.gov.vn/" target="_blank" rel="noopener noreferrer" size="sm" variant="secondary">
              <Scale className="size-3.5 text-amber-300" />
              {tx('Cổng Đấu giá Quốc gia ↗', 'National Auction Portal ↗', '国家競売ポータル ↗')}
            </Button>
          </div>
        }
      />

      <Callout icon={ShieldAlert} tone="warning">
        <div className="space-y-1 text-xs">
          <div className="font-semibold text-amber-200">
            {tx(
              'Dữ liệu tổng hợp tham khảo · Không liên kết & Không phải môi giới',
              'Reference Directory Only · Independent & Non-Brokerage',
              '参考一覧ツール・銀行非提携および仲介非該当'
            )}
          </div>
          <p className="text-zinc-300">
            {tx(
              'VnSavingPro chỉ liệt kê thông tin công khai và tự động che dữ liệu cá nhân theo Luật 91/2025/QH15. Giá khởi điểm, tình trạng pháp lý và hồ sơ tham gia đấu giá được quyết định duy nhất tại trang chính thức của từng AMC ngân hàng. ',
              'VnSavingPro summarizes public AMC announcements with debtor PII scrubbed under Law 91/2025/QH15. Official starting prices, legal status, and bidding registration exist solely on each bank AMC website. ',
              'VnSavingProは法律91/2025に基づき個人情報をマスクした公開要約のみを表示します。正式な価格・権利関係・入札条件は必ず各銀行AMC公式サイトでご確認ください。'
            )}
            <a href="/legal?tab=banks" className="font-medium text-amber-200 underline hover:text-white">
              {tx('Xem Tuyên bố Độc lập & Kênh Gỡ bỏ', 'View Non-Affiliation & Takedown Policy', '銀行独立宣言・削除窓口を見る')}
            </a>
          </p>
        </div>
      </Callout>

      {/* Overview KPI Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={Building2}
          tone="indigo"
          label={tx('Tin tổng hợp sạch PII', 'Verified Listings', '登録済み公開案件')}
          value={fmt(safeItems.length)}
          hint={
            bankAssetsData?.portalCoverage?.estimatedPortalTotal
              ? tx(
                  `~${fmt(bankAssetsData.portalCoverage.estimatedPortalTotal)} tin đang đăng trên 4 cổng AMC`,
                  `~${fmt(bankAssetsData.portalCoverage.estimatedPortalTotal)} total across 4 AMC sites`,
                  `公式4行サイト計 約${fmt(bankAssetsData.portalCoverage.estimatedPortalTotal)}件`
                )
              : tx('Từ 4 cổng AMC chính thức', 'Across 4 official AMC portals', '公式4行AMCから取得')
          }
        />
        <Stat
          icon={Landmark}
          tone="emerald"
          label={tx('Bất động sản (Nhà/Đất)', 'Real Estate Lots', '不動産案件')}
          value={fmt(countsByType.REAL_ESTATE)}
          hint={tx('Quyền sử dụng đất, nhà xưởng', 'Land rights, homes & plants', '土地使用権・住宅・工場')}
        />
        <Stat
          icon={Car}
          tone="amber"
          label={tx('Xe · Máy móc · Khoản nợ', 'Vehicles · Equip · Debt', '車両・設備・債権')}
          value={fmt(countsByType.VEHICLE + countsByType.EQUIPMENT + countsByType.DEBT)}
          hint={`${fmt(countsByType.VEHICLE)} ${tx('xe', 'veh', '車')} · ${fmt(countsByType.DEBT)} ${tx('nợ', 'debt', '債権')}`}
        />
        <Stat
          icon={Calendar}
          label={tx('Cập nhật & Biên độ giá', 'Sync Date & Price Span', '更新日・価格帯')}
          value={bankAssetsData?.updatedDate || '01/12/2026'}
          hint={
            minPrice && maxPrice
              ? `${compact(minPrice, lang)} – ${compact(maxPrice, lang)}`
              : tx('Sẵn sàng đồng bộ lịch tự động', 'Scheduled GitHub Actions sync', '定期自動同期に対応')
          }
        />
      </div>

      {/* 4 Official AMC Source Portals */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.values(AMC_BANK_META).map((bank) => {
          const active = selectedBank === bank.id;
          const count = countsByBank[bank.id] || 0;
          const srcMeta = bankAssetsData?.sources?.[bank.id];
          const portalTotal = srcMeta?.portalTotalCount;
          const isEst = srcMeta?.portalTotalSource === 'pagination_estimate';
          return (
            <Card
              key={bank.id}
              className={`p-4 transition ${
                active ? 'border-indigo-400/50 bg-indigo-500/[0.06]' : 'hover:border-white/15'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBank((prev) => (prev === bank.id ? 'ALL' : bank.id));
                    setVisibleCount(12);
                  }}
                  className="flex min-w-0 items-center gap-2.5 text-left"
                >
                  <BankMark bank={bank} size="md" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{bank.name}</div>
                    <div className="text-xs tabular-nums text-zinc-300">
                      {count} {tx('đã nạp', 'synced', '取得済')}
                      {portalTotal ? (
                        <span className="text-zinc-500">
                          {' '}
                          · {isEst ? '~' : ''}
                          {fmt(portalTotal)} {tx('trên trang gốc', 'on portal', '掲載総数')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </button>
                <a
                  href={bank.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={tx(`Mở trang chính thức ${bank.name}`, `Open ${bank.name} portal`, `${bank.name}公式を開く`)}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.1] hover:text-white"
                >
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Filter Bar */}
      <Card className="p-4 sm:p-5">
        <CardHeader
          title={tx('Bộ lọc Tài sản Thanh lý', 'Filter Liquidated Assets', '売却資産フィルター')}
          description={tx(
            'Lọc theo ngân hàng, phân loại, tỉnh thành hoặc khoảng giá khởi điểm.',
            'Filter by bank AMC, category, province, or starting price range.',
            '銀行・種別・省都市・最低価格帯で絞り込みます。'
          )}
          right={
            hasActiveFilter && (
              <Button type="button" size="sm" variant="ghost" onClick={resetFilters}>
                <RotateCcw className="size-3.5" />
                {tx('Đặt lại bộ lọc', 'Reset filters', 'リセット')}
              </Button>
            )
          }
        />

        <div className="mt-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder={tx('Tìm theo địa chỉ, loại tài sản, KCN...', 'Search address, asset, region...', 'キーワード検索（住所・種別など）...')}
                className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none"
              />
            </div>

            <select
              value={selectedProvince}
              onChange={(e) => {
                setSelectedProvince(e.target.value);
                setVisibleCount(12);
              }}
              aria-label={tx('Tỉnh / Thành phố', 'Province / City', '省・都市')}
              className="select h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
            >
              <option value="ALL">{tx('Tất cả tỉnh / thành phố', 'All provinces / cities', 'すべての省・都市')}</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={priceBracket}
                onChange={(e) => {
                  setPriceBracket(e.target.value);
                  setVisibleCount(12);
                }}
                aria-label={tx('Khoảng giá khởi điểm', 'Starting price range', '価格帯')}
                className="select h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-2.5 text-xs text-white focus:border-indigo-400/60 focus:outline-none"
              >
                <option value="ALL">{tx('Mọi mức giá', 'All prices', 'すべての価格')}</option>
                <option value="UNDER_1B">{tx('Dưới 1 tỷ', '< 1B VND', '10億VND未満')}</option>
                <option value="1B_3B">{tx('1 – 3 tỷ', '1B – 3B VND', '10億〜30億VND')}</option>
                <option value="3B_10B">{tx('3 – 10 tỷ', '3B – 10B VND', '30億〜100億VND')}</option>
                <option value="OVER_10B">{tx('Trên 10 tỷ', '> 10B VND', '100億VND超')}</option>
                <option value="UNDISCLOSED">{tx('Chưa công bố giá', 'Undisclosed price', '価格非公開')}</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label={tx('Sắp xếp', 'Sort', '並び替え')}
                className="select h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-2.5 text-xs text-white focus:border-indigo-400/60 focus:outline-none"
              >
                <option value="newest">{tx('Mới nhất', 'Newest', '新着順')}</option>
                <option value="price_asc">{tx('Giá thấp → cao', 'Price: Low → High', '価格の安い順')}</option>
                <option value="price_desc">{tx('Giá cao → thấp', 'Price: High → Low', '価格の高い順')}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <Filter className="size-3.5" /> {tx('Loại:', 'Category:', '種別：')}
            </span>
            <Chip active={selectedType === 'ALL'} onClick={() => { setSelectedType('ALL'); setVisibleCount(12); }}>
              {tx('Tất cả', 'All', 'すべて')} ({safeItems.length})
            </Chip>
            {Object.entries(ASSET_TYPE_LABELS).map(([typeKey, meta]) => (
              <Chip
                key={typeKey}
                active={selectedType === typeKey}
                onClick={() => {
                  setSelectedType(typeKey);
                  setVisibleCount(12);
                }}
              >
                {meta[lang] || meta.vi} ({countsByType[typeKey] || 0})
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                <Sparkles className="size-3.5 text-emerald-300" /> {tx('Trạng thái:', 'Status:', '状態:')}
              </span>
              <Chip active={statusFilter === 'ALL'} onClick={() => { setStatusFilter('ALL'); setVisibleCount(12); }}>
                {tx('Tất cả', 'All', 'すべて')} ({safeItems.length})
              </Chip>
              <Chip active={statusFilter === 'ACTIVE'} onClick={() => { setStatusFilter('ACTIVE'); setVisibleCount(12); }}>
                {tx('Đang mở bán', 'Active', '公開中')} ({countsByStatus.active})
              </Chip>
              <Chip active={statusFilter === 'NEW'} onClick={() => { setStatusFilter('NEW'); setVisibleCount(12); }}>
                {tx('Mới đăng hôm nay', 'Newly Listed', '新着')} ({countsByStatus.newlyAdded})
              </Chip>
              <Chip active={statusFilter === 'CLOSED'} onClick={() => { setStatusFilter('CLOSED'); setVisibleCount(12); }}>
                {tx('Đã thanh lý / Gỡ nguồn', 'Liquidated / Removed', '売却済・削除済')} ({countsByStatus.closed})
              </Chip>
              {countsByStatus.withPdf > 0 && (
                <Chip active={onlyWithPdf} onClick={() => { setOnlyWithPdf((v) => !v); setVisibleCount(12); }}>
                  <FileText className="mr-1 inline size-3 text-indigo-300" />
                  {tx('Có file PDF', 'With PDF', 'PDF添付')} ({countsByStatus.withPdf})
                </Chip>
              )}
            </div>

            {bankAssetsData?.dailyDiff && (
              <div className="text-[11px] tabular-nums text-zinc-400">
                {tx('Đồng bộ ngày', 'Daily sync', '日次同期')}{' '}
                <strong className="text-zinc-200">{bankAssetsData.dailyDiff.syncedDate}</strong> ·{' '}
                <span className="text-emerald-300">+{bankAssetsData.dailyDiff.addedCount || 0} {tx('mới', 'new', '新着')}</span> ·{' '}
                <span className="text-rose-300">{countsByStatus.closed} {tx('đã thanh lý/gỡ', 'closed/removed', '終了')}</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Results Grid or Empty State */}
      {filteredItems.length === 0 ? (
        <Card className="p-8 text-center">
          <Building2 className="mx-auto size-10 text-zinc-600" />
          <h3 className="mt-3 text-base font-semibold text-white">
            {safeItems.length === 0
              ? tx(
                  'Chưa có bản ghi tài sản thanh lý nào được nạp cục bộ',
                  'No local bank asset listings loaded yet',
                  'まだローカル資産データが読み込まれていません'
                )
              : tx(
                  'Không tìm thấy tài sản phù hợp bộ lọc hiện tại',
                  'No assets matched the selected filters',
                  '条件に一致する資産が見つかりませんでした'
                )}
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-zinc-400">
            {safeItems.length === 0
              ? tx(
                  'Chạy lệnh `npm run scrape:assets` hoặc kích hoạt workflow GitHub Actions sync-bank-assets để tổng hợp dữ liệu mới nhất từ BIDV, Agribank, VietinBank & MB AMC, hoặc mở trực tiếp các cổng AMC ở trên.',
                  'Run `npm run scrape:assets` or trigger the GitHub Actions workflow to populate listings from BIDV, Agribank, VietinBank & MB AMC, or visit each official AMC portal above directly.',
                  '`npm run scrape:assets` またはGitHub Actionsワークフローを実行して最新データを取得するか、上の各銀行AMC公式ポータルを直接開いてください。'
                )
              : tx(
                  'Thử nới rộng khoảng giá, chuyển tỉnh thành sang "Tất cả" hoặc đặt lại từ khóa.',
                  'Try widening your price bracket, selecting All provinces, or clearing search keywords.',
                  '価格帯を広げるか、都道府県・検索キーワードをリセットしてみてください。'
                )}
          </p>
          {hasActiveFilter && (
            <Button type="button" size="sm" variant="secondary" className="mt-4" onClick={resetFilters}>
              <RotateCcw className="size-3.5" /> {tx('Đặt lại bộ lọc', 'Reset filters', 'リセット')}
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <span>
              {tx('Hiển thị', 'Showing', '表示中')}{' '}
              <strong className="tabular-nums text-white">{Math.min(visibleCount, filteredItems.length)}</strong> /{' '}
              <strong className="tabular-nums text-white">{filteredItems.length}</strong>{' '}
              {tx('tài sản phù hợp', 'matching assets', '件の資産')}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.slice(0, visibleCount).map((item) => {
              const bank = AMC_BANK_META[item.bankId] || AMC_BANK_META.bamc;
              const typeMeta = ASSET_TYPE_LABELS[item.assetType] || ASSET_TYPE_LABELS.REAL_ESTATE;
              const safeHref = isSafeAmcUrl(item.sourceUrl) || bank.portalUrl;
              const hasPrice = Number.isFinite(Number(item.startingPriceVnd)) && Number(item.startingPriceVnd) > 0;
              const preview = hasPrice ? computeAuctionFinancialPreview(item.startingPriceVnd) : null;
              const isLiquidated = item.status === 'LIQUIDATED';
              const isRemovedAtSource = item.status === 'REMOVED_AT_SOURCE';
              const isClosed = isLiquidated || isRemovedAtSource;
              const listingAge = computeListingAge(item.publishedDate, item.firstSeenAt);
              const safePdfs = (Array.isArray(item.pdfAttachments) ? item.pdfAttachments : []).filter((p) =>
                Boolean(p && isSafeAmcUrl(p.url))
              );
              const primaryPdf = safePdfs[0] || null;
              const auctionFormatted =
                item.auctionDate && item.auctionDate !== item.publishedDate
                  ? item.auctionDate.split('-').reverse().join('/')
                  : null;

              return (
                <Card
                  key={item.id}
                  className={`flex flex-col justify-between p-4 sm:p-5 transition ${
                    isClosed ? 'border-rose-400/20 bg-rose-500/[0.02] opacity-80' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <BankMark bank={bank} size="sm" />
                        <span className="text-xs font-semibold text-zinc-200">{bank.name}</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        {isLiquidated ? (
                          <Badge tone="danger">
                            {tx('Đã thanh lý tại NH', 'Liquidated at Bank', '売却完了')}
                          </Badge>
                        ) : isRemovedAtSource ? (
                          <Badge tone="danger">
                            {tx('Đã gỡ tại trang gốc', 'Removed at Source', '元サイト削除済')}
                          </Badge>
                        ) : item.isNew ? (
                          <Badge tone="success">
                            {tx('Mới đăng', 'New Listing', '新着')}
                          </Badge>
                        ) : (
                          <Badge tone="brand">
                            {tx('Đang mở bán', 'Active', '公開中')}
                          </Badge>
                        )}
                        <Badge tone={typeMeta.tone}>{typeMeta[lang] || typeMeta.vi}</Badge>
                      </div>
                    </div>

                    <h3 className={`line-clamp-2 text-sm font-semibold leading-snug ${isClosed ? 'text-zinc-300' : 'text-white'}`}>
                      {item.title}
                    </h3>

                    {item.summary && item.summary !== item.title && (
                      <p className="line-clamp-3 text-xs leading-relaxed text-zinc-400">{item.summary}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                      <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.03] px-2 py-0.5 ring-1 ring-inset ring-white/[0.06]">
                        <MapPin className="size-3 text-indigo-300" />
                        {item.province || 'Toàn quốc'}
                      </span>
                      {listingAge && (
                        <span
                          title={
                            listingAge.isEstimatedFromSync
                              ? tx('Ngày hệ thống VnSavingPro ghi nhận lần đầu', 'First tracked date on VnSavingPro', 'システム初回取得日')
                              : tx('Ngày bắt đầu đăng tin tại trang ngân hàng', 'Original bank AMC posting date', '銀行公式サイト掲載日')
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-500/[0.08] px-2 py-0.5 tabular-nums text-indigo-200 ring-1 ring-inset ring-indigo-400/20"
                        >
                          <Clock className="size-3 text-indigo-300" />
                          {listingAge.isEstimatedFromSync
                            ? tx(`Ghi nhận ${listingAge.formattedDate}`, `Tracked ${listingAge.formattedDate}`, `取得 ${listingAge.formattedDate}`)
                            : tx(`Đăng từ ${listingAge.formattedDate}`, `Posted ${listingAge.formattedDate}`, `掲載 ${listingAge.formattedDate}`)}{' '}
                          · {listingAge.ageLabel[lang] || listingAge.ageLabel.vi}
                        </span>
                      )}
                      {auctionFormatted && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.03] px-2 py-0.5 tabular-nums ring-1 ring-inset ring-white/[0.06]">
                          <Calendar className="size-3 text-emerald-300" />
                          {tx(`Đấu giá ${auctionFormatted}`, `Auction ${auctionFormatted}`, `競売日 ${auctionFormatted}`)}
                        </span>
                      )}
                      {isClosed && item.closedDetectedAt && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-0.5 tabular-nums text-rose-200 ring-1 ring-inset ring-rose-400/20">
                          <ArchiveX className="size-3" />
                          {new Date(item.closedDetectedAt).toLocaleDateString('vi-VN')}
                        </span>
                      )}
                    </div>

                    {primaryPdf && (
                      <div className="space-y-1.5 rounded-xl border border-indigo-400/20 bg-indigo-500/[0.05] p-2.5 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex min-w-0 items-center gap-1 font-medium text-indigo-200">
                            <FileText className="size-3.5 shrink-0 text-indigo-300" />
                            <span className="truncate">{primaryPdf.filename || 'document.pdf'}</span>
                          </span>
                          <Badge tone={primaryPdf.status === 'TEXT_EXTRACTED' ? 'success' : 'neutral'}>
                            {primaryPdf.status === 'TEXT_EXTRACTED'
                              ? tx('Đã đọc nội dung PDF', 'PDF Text Parsed', 'PDFテキスト抽出済')
                              : primaryPdf.status === 'SCANNED_IMAGE_PDF'
                                ? tx(
                                    `Bản scan · ${primaryPdf.pageCount || '?'} trang`,
                                    `Scanned · ${primaryPdf.pageCount || '?'}p`,
                                    `スキャンPDF · ${primaryPdf.pageCount || '?'}頁`
                                  )
                                : tx('File PDF chính thức', 'Official PDF', '公式PDF')}
                          </Badge>
                        </div>
                        {(primaryPdf.excerpt || item.pdfExcerpt) && (
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-zinc-300">
                            {primaryPdf.excerpt || item.pdfExcerpt}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-400">
                          <span className="tabular-nums">
                            {primaryPdf.sizeBytes ? `${(primaryPdf.sizeBytes / 1024).toFixed(0)} KB` : ''}
                            {primaryPdf.areaSqm ? ` · ${primaryPdf.areaSqm} m²` : ''}
                          </span>
                          <a
                            href={primaryPdf.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-indigo-300 underline hover:text-white"
                          >
                            {tx('Mở PDF gốc ↗', 'Open Official PDF ↗', '公式PDFを開く ↗')}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 space-y-3 border-t border-white/[0.06] pt-3.5">
                    <div>
                      <div className="text-[11px] text-zinc-500">
                        {tx('Giá khởi điểm tham khảo', 'Reference Starting Price', '参考開始価格')}
                      </div>
                      {hasPrice ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className={`text-base font-semibold tabular-nums ${isClosed ? 'text-zinc-300 line-through' : 'text-emerald-300'}`}>
                              {compact(item.startingPriceVnd, lang)}
                            </span>
                            <span className="text-[11px] tabular-nums text-zinc-500">
                              ({vnd(item.startingPriceVnd, lang)})
                            </span>
                            {Number.isFinite(Number(item.previousPriceVnd)) &&
                              Number(item.previousPriceVnd) > 0 &&
                              Number(item.previousPriceVnd) !== Number(item.startingPriceVnd) && (
                                <span className="text-[11px] tabular-nums text-amber-300/80 line-through">
                                  {tx('Giá cũ:', 'Prev:', '旧価格:')} {compact(item.previousPriceVnd, lang)}
                                </span>
                              )}
                          </div>
                          {!isClosed && preview && (
                            <div className="text-[11px] tabular-nums text-zinc-400">
                              {tx('Cọc 5%–20% (Luật 37/2024):', 'Earnest 5%–20% (Law 37/2024):', '保証金 5%〜20%:')}{' '}
                              <span className="font-medium text-indigo-300">
                                {compact(preview.depositMinVnd, lang)} – {compact(preview.depositMaxVnd, lang)}
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs font-medium text-amber-200/90">
                          {isClosed
                            ? tx('Tài sản đã kết thúc / gỡ niêm yết', 'Listing closed or removed', '公開終了・削除済み')
                            : tx('Xem giá trực tiếp tại trang ngân hàng', 'View price on bank portal', '銀行公式ページで確認')}
                        </div>
                      )}
                    </div>

                    {isClosed ? (
                      <div className="rounded-xl border border-rose-400/25 bg-rose-500/[0.08] px-3 py-2 text-center text-xs font-medium text-rose-200">
                        <ArchiveX className="mr-1.5 inline size-3.5" />
                        {isLiquidated
                          ? tx('Đã thanh lý — Không cần bấm vào trang gốc', 'Liquidated — No need to visit source', '売却済のためリンク不要')
                          : tx('Đã gỡ khỏi trang gốc — Không cần bấm vào', 'Removed at source — No need to click', '元サイトから削除済・閲覧不要')}
                      </div>
                    ) : (
                      <>
                        {hasPrice && (
                          <div className="grid grid-cols-2 gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => handleBridgeToPlan(item)}
                              className="w-full text-[11px]"
                            >
                              <Target className="size-3.5 text-emerald-300" />
                              {tx('Lập quỹ cọc 20%', 'Plan 20% Deposit', '保証金20%積立')}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => handleBridgeToCic(item)}
                              className="w-full text-[11px]"
                            >
                              <Calculator className="size-3.5 text-indigo-300" />
                              {tx('Mô phỏng vay', 'Loan & CIC Sim', 'ローン＆CIC試算')}
                            </Button>
                          </div>
                        )}

                        <div className="flex flex-col gap-1.5 sm:flex-row">
                          <Button
                            as="a"
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="sm"
                            variant="primary"
                            className="flex-1"
                          >
                            <ExternalLink className="size-3.5" />
                            {tx(`Xem tại ${bank.name}`, `View on ${bank.name}`, `${bank.name} で見る`)}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => openChecklistModal(item)}
                            className="shrink-0 ring-1 ring-inset ring-white/10"
                          >
                            <ClipboardCheck className="size-3.5 text-amber-300" />
                            {tx('Thẩm định 37/2024', 'Due Diligence', '法務確認')}
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          {filteredItems.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="secondary" onClick={() => setVisibleCount((n) => n + 12)}>
                {tx(
                  `Xem thêm (${filteredItems.length - visibleCount} tài sản còn lại)`,
                  `Load more (${filteredItems.length - visibleCount} remaining)`,
                  `さらに表示（残り ${filteredItems.length - visibleCount} 件）`
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Law 37/2024/QH15 Auction Due-Diligence Checklist (Zero UGC per Decree 147/2024) */}
      <Card className="p-5 sm:p-6">
        <CardHeader
          title={tx(
            'Checklist Thẩm Định Đấu Giá Theo Luật 37/2024/QH15',
            'Auction Due-Diligence Checklist (Law 37/2024/QH15)',
            '財産競売法 37/2024/QH15 事前チェックリスト'
          )}
          description={tx(
            '6 bước tự kiểm tra pháp lý & dòng tiền trước khi nộp tiền đặt trước tham gia đấu giá tài sản ngân hàng (hiệu lực từ 01/01/2025).',
            '6 legal & cash-flow checks before wiring earnest money for bank collateral auctions (effective Jan 1, 2025).',
            '銀行担保資産の競売へ入札・保証金預託を行う前に確認すべき6つの法務・資金チェック項目です。'
          )}
          right={
            <div className="flex items-center gap-2">
              <Badge tone={completedCount === LAW_37_2024_CHECKLIST_ITEMS.length ? 'success' : 'brand'} className="tabular-nums">
                {completedCount} / {LAW_37_2024_CHECKLIST_ITEMS.length}
              </Badge>
              {completedCount > 0 && (
                <Button type="button" size="sm" variant="ghost" onClick={() => setCheckedIds({})}>
                  <RotateCcw className="size-3.5" />
                </Button>
              )}
            </div>
          }
        />

        <div className="mt-3">
          <Progress value={checklistPct} tone={completedCount === LAW_37_2024_CHECKLIST_ITEMS.length ? 'emerald' : 'indigo'} />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {LAW_37_2024_CHECKLIST_ITEMS.map((entry) => {
            const checked = Boolean(checkedIds[entry.id]);
            return (
              <label
                key={entry.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  checked
                    ? 'border-emerald-400/40 bg-emerald-500/[0.06]'
                    : 'border-white/[0.08] bg-white/[0.02] hover:border-white/15'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChecklistItem(entry.id)}
                  className="mt-0.5 size-4 shrink-0 rounded border-white/20 bg-canvas text-emerald-400 focus:ring-emerald-400"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-xs font-semibold ${checked ? 'text-emerald-200' : 'text-white'}`}>
                      {entry.title[lang] || entry.title.vi}
                    </span>
                    <Badge tone={checked ? 'success' : 'neutral'}>{entry.ref}</Badge>
                  </div>
                  <p className="text-[11px] leading-relaxed text-zinc-400">{entry.detail[lang] || entry.detail.vi}</p>
                </div>
              </label>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-400">
          <span>
            {tx(
              'Không mở phần bình luận / đăng tin rao vặt trung gian nhằm tuân thủ Nghị định 147/2024/NĐ-CP & Luật 91/2025/QH15.',
              'Zero user comments or brokerage postings in compliance with Decree 147/2024/NĐ-CP & Law 91/2025/QH15.',
              '政令147/2024および個人情報保護法91/2025準拠のため、ユーザー投稿や仲介フォームは設置していません。'
            )}
          </span>
          <a href="/legal?tab=banks" className="font-medium text-indigo-300 underline hover:text-white">
            {tx('Chính sách Miễn trừ & Gỡ bỏ ↗', 'Legal & Takedown Policy ↗', '免責・削除窓口を見る ↗')}
          </a>
        </div>
      </Card>

      <NewsletterSubscribeCard source="assets" defaultTopics={['assets', 'rates']} />

      {/* Due-Diligence & Quick Bridge Modal */}
      <Modal
        open={checklistModalOpen}
        onClose={() => setChecklistModalOpen(false)}
        title={tx(
          'Thẩm định Đấu giá Tài sản Ngân hàng (Luật 37/2024/QH15)',
          'Bank Asset Auction Due Diligence (Law 37/2024/QH15)',
          '競売物件法務チェック（法 37/2024/QH15）'
        )}
      >
        <div className="space-y-4">
          {checklistAsset && (() => {
            const modalBank = AMC_BANK_META[checklistAsset.bankId] || AMC_BANK_META.bamc;
            const modalHref = isSafeAmcUrl(checklistAsset.sourceUrl) || modalBank.portalUrl;
            const modalPreview = computeAuctionFinancialPreview(checklistAsset.startingPriceVnd);
            return (
              <div className="space-y-3 rounded-xl border border-indigo-400/25 bg-indigo-500/[0.06] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BankMark bank={modalBank} size="sm" />
                    <span className="text-xs font-semibold text-white">{modalBank.name}</span>
                  </div>
                  {modalPreview && (
                    <Badge tone="success" className="tabular-nums">
                      {compact(modalPreview.startingPriceVnd, lang)}
                    </Badge>
                  )}
                </div>
                <div className="text-xs font-medium leading-snug text-zinc-100">{checklistAsset.title}</div>
                {modalPreview && (
                  <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums text-zinc-300">
                    <div className="rounded-lg bg-black/25 px-2.5 py-1.5">
                      <span className="text-zinc-400">{tx('Cọc 5%–20%:', 'Deposit 5%–20%:', '保証金 5%〜20%:')}</span>{' '}
                      <strong className="text-indigo-200">
                        {compact(modalPreview.depositMinVnd, lang)} – {compact(modalPreview.depositMaxVnd, lang)}
                      </strong>
                    </div>
                    <div className="rounded-lg bg-black/25 px-2.5 py-1.5">
                      <span className="text-zinc-400">{tx('Vay dự kiến 70%:', 'Est. 70% Loan:', '70%融資想定:')}</span>{' '}
                      <strong className="text-emerald-300">{compact(modalPreview.estLoan70Vnd, lang)}</strong>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  {modalPreview && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setChecklistModalOpen(false);
                          handleBridgeToPlan(checklistAsset);
                        }}
                      >
                        <Target className="size-3.5 text-emerald-300" />
                        {tx('Lập quỹ cọc (/plan)', 'Plan Deposit (/plan)', '保証金積立 (/plan)')}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setChecklistModalOpen(false);
                          handleBridgeToCic(checklistAsset);
                        }}
                      >
                        <Calculator className="size-3.5 text-indigo-300" />
                        {tx('Mô phỏng vay (/cic)', 'Simulate Loan (/cic)', '融資試算 (/cic)')}
                      </Button>
                    </>
                  )}
                  <Button as="a" href={modalHref} target="_blank" rel="noopener noreferrer" size="sm" variant="primary">
                    <ExternalLink className="size-3.5" />
                    {tx('Mở trang AMC ↗', 'Open AMC Portal ↗', 'AMC公式ページ ↗')}
                  </Button>
                </div>
              </div>
            );
          })()}

          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
            <span>
              {tx('Tiến độ rà soát hồ sơ:', 'Review Progress:', '確認進捗:')} <strong className="tabular-nums text-white">{completedCount}/{LAW_37_2024_CHECKLIST_ITEMS.length}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="size-3.5" /> Luật 37/2024/QH15
            </span>
          </div>
          <Progress value={checklistPct} tone={completedCount === LAW_37_2024_CHECKLIST_ITEMS.length ? 'emerald' : 'indigo'} />

          <div className="max-h-[45vh] space-y-2.5 overflow-y-auto pr-1">
            {LAW_37_2024_CHECKLIST_ITEMS.map((entry) => {
              const checked = Boolean(checkedIds[entry.id]);
              return (
                <label
                  key={entry.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                    checked ? 'border-emerald-400/40 bg-emerald-500/[0.06]' : 'border-white/[0.08] bg-white/[0.02]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleChecklistItem(entry.id)}
                    className="mt-0.5 size-4 shrink-0 rounded border-white/20 bg-canvas text-emerald-400"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-white">{entry.title[lang] || entry.title.vi}</span>
                      <Badge tone={checked ? 'success' : 'neutral'}>{entry.ref}</Badge>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-400">{entry.detail[lang] || entry.detail.vi}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
}
