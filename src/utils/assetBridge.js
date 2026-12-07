/**
 * Pure bridge payload builders & Amended Property Auction Law 37/2024/QH15 checklist
 * for connecting `/assets` (Vietnam Bank AMC Liquidated Assets) to `/plan` and `/cic`.
 *
 * Kept strictly free of DOM/JSX imports so both Vite and Node ESM verification scripts
 * can import it directly.
 */

export const AUCTION_DEPOSIT_MIN_PCT = 0.05;
export const AUCTION_DEPOSIT_MAX_PCT = 0.20;
export const DEFAULT_DOWN_PAYMENT_PCT = 0.30;

const MIN_TARGET_VND = 50_000_000;
const MAX_TARGET_VND = 500_000_000_000;

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function roundToMillionFloor(amount, minFloor = 1_000_000) {
  return Math.max(minFloor, Math.round(amount / 1_000_000) * 1_000_000);
}

/**
 * Compute earnest money deposit bracket (5%–20% under Art. 39 Law 37/2024/QH15)
 * and standard 30% down-payment / 70% mortgage estimate for an asset listing.
 */
export function computeAuctionFinancialPreview(startingPriceVnd) {
  const num = Number(startingPriceVnd);
  if (!Number.isFinite(num) || num <= 0) return null;
  const price = Math.round(num);
  const depositMinVnd = roundToMillionFloor(price * AUCTION_DEPOSIT_MIN_PCT);
  const depositMaxVnd = roundToMillionFloor(price * AUCTION_DEPOSIT_MAX_PCT);
  const downPayment30Vnd = roundToMillionFloor(price * DEFAULT_DOWN_PAYMENT_PCT);
  const estLoan70Vnd = Math.max(0, price - downPayment30Vnd);
  return {
    startingPriceVnd: price,
    depositMinVnd,
    depositMaxVnd,
    downPayment30Vnd,
    estLoan70Vnd,
  };
}

/**
 * Build a restore payload for `/plan` (`Planner.jsx`) targeting the earnest money deposit
 * (default 20% upper ceiling under Law 37/2024/QH15).
 */
export function buildPlannerBridgePayload(item, { targetRatio = AUCTION_DEPOSIT_MAX_PCT } = {}) {
  if (!item || typeof item !== 'object') return null;
  const numPrice = Number(item.startingPriceVnd);
  if (!Number.isFinite(numPrice) || numPrice <= 0) return null;

  const rawTarget = Math.round((numPrice * targetRatio) / 1_000_000) * 1_000_000;
  const targetAmount = clamp(rawTarget, MIN_TARGET_VND, MAX_TARGET_VND);

  return {
    goalType: 'TARGET_AMOUNT',
    targetAmount,
    solveMode: 'TIME',
    bridgedFromAsset: {
      id: item.id || '',
      bankId: item.bankId || '',
      bankName: item.bankName || '',
      title: String(item.title || '').slice(0, 140),
      startingPriceVnd: Math.round(numPrice),
      targetRatio,
      sourceUrl: item.sourceUrl || '',
    },
  };
}

/**
 * Build a restore payload for `/cic` (`CicLoanSimulator.jsx`, 2-stage home/asset loan tab)
 * using starting price and down payment ratio (default 30%).
 */
export function buildCicLoanBridgePayload(item, { downPaymentRatio = DEFAULT_DOWN_PAYMENT_PCT } = {}) {
  if (!item || typeof item !== 'object') return null;
  const numPrice = Number(item.startingPriceVnd);
  if (!Number.isFinite(numPrice) || numPrice <= 0) return null;

  const assetPrice = clamp(Math.round(numPrice), MIN_TARGET_VND, MAX_TARGET_VND);
  const rawDown = clamp(
    Math.round((assetPrice * downPaymentRatio) / 1_000_000) * 1_000_000,
    0,
    Math.round(assetPrice * 0.9)
  );
  const loanYears = item.assetType === 'VEHICLE' ? 7 : 20;

  return {
    activeTab: 'home_loan',
    assetPrice,
    downPayment: rawDown,
    loanYears,
    bridgedFromAsset: {
      id: item.id || '',
      bankId: item.bankId || '',
      bankName: item.bankName || '',
      title: String(item.title || '').slice(0, 140),
      startingPriceVnd: assetPrice,
      downPaymentRatio,
      sourceUrl: item.sourceUrl || '',
    },
  };
}

/**
 * Compute elapsed posting age relative to `nowInput` cleanly from either an authoritative
 * bank `publishedDateIso` ("YYYY-MM-DD" or ISO) or `fallbackFirstSeenIso` (marked `isEstimatedFromSync`).
 */
export function computeListingAge(publishedDateIso, fallbackFirstSeenIso = null, nowInput = new Date()) {
  const isEstimatedFromSync = !publishedDateIso && Boolean(fallbackFirstSeenIso);
  const raw = publishedDateIso || fallbackFirstSeenIso;
  if (!raw) return null;

  let y;
  let m;
  let d;
  const isoPrefix = String(raw).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoPrefix) {
    y = Number(isoPrefix[1]);
    m = Number(isoPrefix[2]);
    d = Number(isoPrefix[3]);
  } else {
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;
    y = parsed.getFullYear();
    m = parsed.getMonth() + 1;
    d = parsed.getDate();
  }

  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  if (Number.isNaN(now.getTime())) return null;

  const postedUtcMs = Date.UTC(y, m - 1, d);
  const todayUtcMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const daysAgo = Math.max(0, Math.floor((todayUtcMs - postedUtcMs) / 86_400_000));

  const dateIso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const formattedDate = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;

  const ageLabel =
    daysAgo === 0
      ? { vi: 'Hôm nay', en: 'Today', ja: '本日' }
      : daysAgo === 1
        ? { vi: '1 ngày trước', en: '1 day ago', ja: '1日前' }
        : { vi: `${daysAgo} ngày trước`, en: `${daysAgo} days ago`, ja: `${daysAgo}日前` };

  return {
    dateIso,
    formattedDate,
    daysAgo,
    isEstimatedFromSync,
    ageLabel,
  };
}

/**
 * 6-point due-diligence checklist aligned with Amended Property Auction Law 37/2024/QH15
 * (effective 01/01/2025) and Personal Data Protection Law 91/2025/QH15 (effective 01/01/2026).
 */
export const LAW_37_2024_CHECKLIST_ITEMS = [
  {
    id: 'verify_portal',
    ref: 'Điều 57 · Luật 37/2024/QH15',
    title: {
      vi: 'Đối chiếu tin công khai trên Cổng Đấu giá Quốc gia & Website AMC chính thức',
      en: 'Verify official notice on National Auction Portal (dgts.moj.gov.vn) & Bank AMC',
      ja: '国家競売ポータル（dgts.moj.gov.vn）および銀行AMC公式ページで公示内容を確認',
    },
    detail: {
      vi: 'Chỉ tham khảo thông báo chính thức của BIDV/Agribank/VietinBank/MB AMC hoặc dgts.moj.gov.vn; tuyệt đối không chuyển tiền cọc vào tài khoản cá nhân.',
      en: 'Cross-check auction organization license and escrow instructions directly on official bank AMC pages or dgts.moj.gov.vn. Never transfer deposits to personal accounts.',
      ja: '必ず銀行AMC公式サイトまたは法務省ポータルで競売組織・エスクロー口座を確認し、個人名義口座へ手付金を送金しないでください。',
    },
  },
  {
    id: 'deposit_rules',
    ref: 'Điều 39 · Luật 37/2024/QH15',
    title: {
      vi: 'Chuẩn bị tiền đặt trước 5%–20% & hiểu chế tài bỏ cọc',
      en: 'Prepare 5%–20% earnest money deposit & forfeiture/ban sanctions',
      ja: '保証金（開始価格の5%〜20%）の準備と落札辞退時の制裁確認',
    },
    detail: {
      vi: 'Mức tiền đặt trước thông thường 5%–20% giá khởi điểm nộp vào tài khoản phong tỏa đúng hạn; bỏ cọc sau trúng đấu giá có thể bị truất quyền tham gia 6 tháng–5 năm tùy loại tài sản.',
      en: 'Earnest money is 5%–20% of starting price paid into designated escrow. Abandoning a winning bid forfeits the deposit and triggers auction bans (6 months–5 years for regulated assets).',
      ja: '手付金は開始価格の5%〜20%を期限内に指定口座へ預託する必要があります。落札放棄時は没収に加え入札禁止処分となる場合があります。',
    },
  },
  {
    id: 'inspect_asset',
    ref: 'Điều 36 · Luật 37/2024/QH15',
    title: {
      vi: 'Xem tài sản thực tế, hiện trạng sử dụng & quy hoạch trước khi trả giá',
      en: 'Complete on-site asset inspection, occupancy, dispute & zoning check',
      ja: '現地確認・占有状況・紛争の有無・都市計画の事前調査',
    },
    detail: {
      vi: 'Tài sản bảo đảm thường bán theo hiện trạng thực tế ("nguyên trạng"). Cần kiểm tra thực địa, giấy chứng nhận, tranh chấp hoặc người đang cư trú thực tế trước giờ nộp hồ sơ.',
      en: 'Bank collateral is typically sold as-is ("nguyên trạng"). Inspect physical condition, title boundaries, zoning status, and whether occupants have vacated.',
      ja: '担保処分資産は原則「現状有姿」取引です。入札締切前に必ず現地で登記面積・権利侵害・居住者退去状況を確認してください。',
    },
  },
  {
    id: 'legal_encumbrance',
    ref: 'Quy chế Đấu giá · Nghĩa vụ thuế',
    title: {
      vi: 'Làm rõ trách nhiệm nộp thuế TNCN, lệ phí trước bạ & phí công chứng',
      en: 'Confirm tax, registration fee, notary & arrears allocation in Auction Rules',
      ja: '譲渡税・登録免許税・公証費用および滞納管理費の負担区分を確認',
    },
    detail: {
      vi: 'Đọc kỹ Quy chế cuộc đấu giá để biết bên mua hay bên có tài sản chịu thuế TNCN/VAT, lệ phí trước bạ, phí công chứng hợp đồng mua bán và nợ phí dịch vụ/điện nước cũ.',
      en: 'Read the Auction Rules carefully to verify who bears transfer taxes (PIT/VAT), registration fees, notarization costs, and any unpaid utility or management arrears.',
      ja: '競売規程で所得税・付加価値税・登録費用・公証料および過去の管理費・光熱費滞納分を買主・売主のどちらが負担するか確認してください。',
    },
  },
  {
    id: 'payment_deadline',
    ref: 'Kế hoạch thanh toán & Vay ngân hàng',
    title: {
      vi: 'Kiểm tra hạn mức CIC & thời hạn tất toán phần tiền còn lại (15–30 ngày)',
      en: 'Verify pre-approved loan capacity (CIC) & 15–30 day full settlement window',
      ja: 'CIC融資枠の事前審査と残代金決済期限（通常15〜30日）の確認',
    },
    detail: {
      vi: 'Thời hạn nộp đủ 100% tiền trúng đấu giá thường chỉ 15–30 ngày. Nếu dùng đòn bẩy, hãy thẩm định trước hạn mức CIC và điều kiện giải ngân ba bên với ngân hàng cho vay.',
      en: 'Winning bids usually require full settlement within 15–30 days. If financing, run your CIC/DTI check and confirm tripartite mortgage disbursement timeline before bidding.',
      ja: '落札後15〜30日以内の全額決済が求められるのが一般的です。ローン利用時は入札前にCIC信用力と銀行の融資実行スケジュールを確認してください。',
    },
  },
  {
    id: 'privacy_notice',
    ref: 'Luật BVDLCN 91/2025/QH15',
    title: {
      vi: 'Bảo vệ CCCD & chỉ nộp hồ sơ cho tổ chức hành nghề đấu giá được ủy quyền',
      en: 'Submit CCCD/KYC dossier strictly to authorized licensed auctioneers',
      ja: '個人情報保護法91/2025に基づき認可競売機関以外へID書類を提出しない',
    },
    detail: {
      vi: 'VnSavingPro không thu thập CCCD hay trung gian nhận hồ sơ. Chỉ cung cấp căn cước và giấy tờ pháp lý trực tiếp tại tổ chức đấu giá hợp pháp được ngân hàng AMC chỉ định.',
      en: 'VnSavingPro never collects national IDs or acts as a broker. Submit identity documents solely through the licensed auction house designated by the bank AMC.',
      ja: 'VnSavingProは個人情報収集や仲介を行いません。本人確認書類は必ず銀行AMC指定の認可競売機関へ直接提出してください。',
    },
  },
];
