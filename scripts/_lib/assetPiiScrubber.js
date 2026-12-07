import crypto from 'node:crypto';

export const ASSET_TYPES = ['REAL_ESTATE', 'VEHICLE', 'DEBT', 'EQUIPMENT'];
export const ASSET_STATUSES = ['ACTIVE', 'LIQUIDATED', 'REMOVED_AT_SOURCE'];

export const AMC_REGISTRY = {
  bamc: {
    id: 'bamc',
    bankName: 'BIDV AMC',
    shortName: 'BIDV',
    portalUrl: 'https://bamc.com.vn/trang-chu/',
    allowedHosts: ['bamc.com.vn', 'www.bamc.com.vn'],
  },
  agribankamc: {
    id: 'agribankamc',
    bankName: 'Agribank AMC',
    shortName: 'Agribank',
    portalUrl: 'https://www.agribankamc.com/',
    allowedHosts: ['agribankamc.com', 'www.agribankamc.com'],
  },
  vietinbankamc: {
    id: 'vietinbankamc',
    bankName: 'VietinBank AMC',
    shortName: 'VietinBank',
    portalUrl: 'https://vietinbankamc.vn/',
    allowedHosts: ['vietinbankamc.vn', 'www.vietinbankamc.vn'],
  },
  mbamc: {
    id: 'mbamc',
    bankName: 'MB AMC',
    shortName: 'MB',
    portalUrl: 'https://mbamc.com.vn/tai-san',
    allowedHosts: ['mbamc.com.vn', 'www.mbamc.com.vn'],
  },
};

export const ALLOWED_AMC_HOSTS = new Set(
  Object.values(AMC_REGISTRY).flatMap((entry) => entry.allowedHosts.map((h) => h.toLowerCase()))
);

const VN_CAP_TOKEN = '[A-ZĐÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĂĨŨƠƯẠ-Ỹ][\\p{L}Đđ]{0,18}';
const HONORIFIC_PREFIX =
  '(?:vợ\\s*chồng\\s+(?:ông|bà|ông\\s*\\/\\s*bà|bà\\s*\\/\\s*ông)|VỢ\\s*CHỒNG\\s+(?:ÔNG|BÀ)|ông\\s*\\/\\s*bà|bà\\s*\\/\\s*ông|ông\\s+và\\s+bà|khách\\s*hàng(?:\\s+cá\\s*nhân)?(?:\\s+là)?(?:\\s+(?:ông|bà))?\\s*:?|KHÁCH\\s*HÀNG(?:\\s+CÁ\\s*NHÂN)?(?:\\s+LÀ)?\\s*:?|ông|bà|ÔNG|BÀ|anh|chị)';

const HONORIFIC_NAME_RE = new RegExp(
  `(?<![\\p{L}Đđ])${HONORIFIC_PREFIX}\\s+(?!Công\\s+ty|CÔNG\\s+TY|Doanh\\s+nghiệp|Ngân\\s+hàng|Tổ\\s+chức)(?:${VN_CAP_TOKEN})(?:\\s+(?!VÀ\\b)(?:${VN_CAP_TOKEN})){1,4}(?:\\s*(?:và|VÀ|&|,)\\s*(?:${HONORIFIC_PREFIX}\\s+)?(?:${VN_CAP_TOKEN})(?:\\s+(?!VÀ\\b)(?:${VN_CAP_TOKEN})){1,4})*`,
  'gu'
);

const LABELED_ID_RE =
  /(?:\b(?:cccd|cmnd|căn\s*cước\s*công\s*dân|căn\s*cước|số\s*định\s*danh|hộ\s*chiếu)\b\s*(?:số|:|mã)?\s*)([0-9]{8,12})/giu;
const STANDALONE_CCCD_RE = /(?<![\d.])0\d{11}(?![\d.])/g;
const VN_MOBILE_RE = /(?<!\d)(?:\+?84|0)(?:3|5|7|8|9)(?:[\s.-]?\d){8}(?!\d)/g;
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;

const VENDOR_NOTICE_PATTERNS = [
  /(?:lựa\s*chọn|tìm\s*kiếm)\s+(?:tổ\s*chức|đơn\s*vị|doanh\s*nghiệp)\s+(?:hành\s*nghề\s+)?(?:đấu\s*giá|thẩm\s*định|đo\s*đạc|tư\s*vấn|luật|cung\s*cấp)/i,
  /^\[[^\]]+\]\s*thông\s*báo\s+tổ\s*chức\s+hành\s*nghề\s+đấu\s*giá/i,
  /kết\s*quả\s+lựa\s*chọn\s+(?:tổ\s*chức|đơn\s*vị|doanh\s*nghiệp)/i,
  /mời\s+(?:chào\s*giá|thầu|nộp\s*hồ\s*sơ\s*năng\s*lực)/i,
  /thông\s*báo\s+tuyển\s*dụng/i,
];

const PROVINCE_MATCHERS = [
  ['TP. Hồ Chí Minh', ['tp. hồ chí minh', 'tp.hcm', 'tp hcm', 'tphcm', 'hồ chí minh', 'sài gòn', 'thủ đức']],
  ['Hà Nội', ['hà nội', 'ha noi', 'tp hà nội', 'quận ba đình', 'quận đống đa', 'quận thanh xuân', 'quận cầu giấy', 'quận hoàn kiếm', 'quận hai bà trưng', 'quận hoàng mai', 'quận nam từ liêm', 'quận bắc từ liêm']],
  ['Đà Nẵng', ['đà nẵng', 'da nang']],
  ['Hải Phòng', ['hải phòng', 'hai phong']],
  ['Cần Thơ', ['cần thơ', 'can tho']],
  ['Bình Dương', ['bình dương', 'binh duong']],
  ['Đồng Nai', ['đồng nai', 'dong nai']],
  ['Bà Rịa - Vũng Tàu', ['bà rịa - vũng tàu', 'bà rịa', 'vũng tàu']],
  ['Khánh Hòa', ['khánh hòa', 'khanh hoa', 'nha trang']],
  ['Lâm Đồng', ['lâm đồng', 'lam dong', 'đà lạt']],
  ['Quảng Ninh', ['quảng ninh', 'quang ninh', 'hạ long']],
  ['Quảng Ngãi', ['quảng ngãi', 'quang ngai']],
  ['Quảng Bình', ['quảng bình', 'quang binh', 'phong nha', 'đồng hới']],
  ['Lạng Sơn', ['lạng sơn', 'lang son']],
  ['Long An', ['long an']],
  ['Bắc Ninh', ['bắc ninh', 'bac ninh']],
  ['Nghệ An', ['nghệ an', 'nghe an', 'tp vinh']],
  ['Thanh Hóa', ['thanh hóa', 'thanh hoa']],
  ['Thừa Thiên Huế', ['thừa thiên huế', 'tp huế', 'thua thien hue']],
  ['Bình Định', ['bình định', 'binh dinh', 'quy nhơn']],
  ['Gia Lai', ['gia lai', 'pleiku']],
  ['Đắk Lắk', ['đắk lắk', 'dak lak', 'buôn ma thuột']],
  ['Kiên Giang', ['kiên giang', 'kien giang', 'phú quốc']],
  ['An Giang', ['an giang', 'long xuyên']],
  ['Tiền Giang', ['tiền giang', 'tien giang', 'mỹ tho']],
  ['Vĩnh Phúc', ['vĩnh phúc', 'vinh phuc']],
  ['Hưng Yên', ['hưng yên', 'hung yen']],
  ['Hải Dương', ['hải dương', 'hai duong']],
  ['Quảng Nam', ['quảng nam', 'quang nam', 'hội an']],
  ['Bình Thuận', ['bình thuận', 'binh thuan', 'phan thiết']],
  ['Tây Ninh', ['tây ninh', 'tay ninh']],
  ['Bình Phước', ['bình phước', 'binh phuoc']],
  ['Thái Nguyên', ['thái nguyên', 'thai nguyen']],
  ['Nam Định', ['nam định', 'nam dinh']],
  ['Ninh Bình', ['ninh bình', 'ninh binh']],
  ['Phú Yên', ['phú yên', 'phu yen']],
  ['Cà Mau', ['cà mau', 'ca mau']],
  ['Đồng Tháp', ['đồng tháp', 'dong thap']],
  ['Bến Tre', ['bến tre', 'ben tre']],
  ['Vĩnh Long', ['vĩnh long', 'vinh long']],
  ['Lào Cai', ['lào cai', 'lao cai']],
  ['Hòa Bình', ['hòa bình', 'hoa binh']],
];

function decodeBasicEntities(str) {
  return String(str || '')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isInteger(n) && n >= 32 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isInteger(n) && n >= 32 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&ndash;|&#8211;/gi, '-')
    .replace(/&mdash;|&#8212;/gi, '-')
    .replace(/&rarr;/gi, '→');
}

function cleanRawText(raw) {
  return decodeBasicEntities(
    String(raw ?? '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/<[^>]*$/g, ' ')
  )
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Strict official AMC HTTPS domain allowlist check. */
export function isAllowedAmcUrl(rawUrl, expectedBankId = null) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_AMC_HOSTS.has(host)) return null;
    if (expectedBankId) {
      const bankMeta = AMC_REGISTRY[expectedBankId];
      if (!bankMeta || !bankMeta.allowedHosts.some((h) => h.toLowerCase() === host)) {
        return null;
      }
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/** Scrub personal debtor names, CCCD/CMND numbers, personal phones, and emails per Law 91/2025/QH15. */
export function scrubAssetPii(rawText, { maxLen = 220 } = {}) {
  let clean = cleanRawText(rawText);
  if (!clean) return '';

  clean = clean
    .replace(LABELED_ID_RE, '[Đã ẩn định danh]')
    .replace(STANDALONE_CCCD_RE, '[Đã ẩn định danh]')
    .replace(VN_MOBILE_RE, '[Xem SĐT tại trang ngân hàng]')
    .replace(EMAIL_RE, '[Xem liên hệ tại trang ngân hàng]')
    .replace(HONORIFIC_NAME_RE, '[Khách hàng cá nhân]')
    .replace(/(?:\[Khách hàng cá nhân\]\s*(?:,|và|&)?\s*){2,}/g, '[Khách hàng cá nhân] ')
    .replace(/(?:\[Đã ẩn định danh\]\s*){2,}/g, '[Đã ẩn định danh] ')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean.length > maxLen) {
    clean = `${clean.slice(0, maxLen - 1).trimEnd()}…`;
  }
  return clean;
}

/** Detect any residual unredacted personal data in text. */
export function containsResidualPii(text) {
  const input = String(text || '');
  const matches = [];
  for (const re of [LABELED_ID_RE, STANDALONE_CCCD_RE, VN_MOBILE_RE, EMAIL_RE, HONORIFIC_NAME_RE]) {
    re.lastIndex = 0;
    const found = input.match(re);
    if (found && found.length > 0) {
      matches.push(...found.slice(0, 3));
    }
  }
  return {
    hasPii: matches.length > 0,
    matches,
  };
}

export function isNonAssetVendorNotice(title = '') {
  const clean = cleanRawText(title);
  if (!clean) return true;
  return VENDOR_NOTICE_PATTERNS.some((re) => re.test(clean));
}

export function classifyAssetType(title = '', hint = '') {
  const text = `${cleanRawText(title)} ${cleanRawText(hint)}`.toLowerCase();
  if (/khoản\s*nợ|mua\s*bán\s*nợ|xử\s*lý\s*nợ|quyền\s*đòi\s*nợ/.test(text) || hint === 'DEBT') {
    return 'DEBT';
  }
  if (
    /xe\s*(?:ô\s*tô|tải|khách|chuyên\s*dụng|bồn|đầu\s*kéo|máy)|phương\s*tiện|tàu\s*(?:thủy|cá|chở)|sà\s*lan|rơ\s*moóc|semitrailer/i.test(
      text
    )
  ) {
    return 'VEHICLE';
  }
  if (
    /dây\s*chuyền|máy\s*móc|thiết\s*bị|hàng\s*hóa|vật\s*tư|tồn\s*kho|cần\s*trục|máy\s*phát|máy\s*in/i.test(text)
  ) {
    return 'EQUIPMENT';
  }
  return 'REAL_ESTATE';
}

export function parseVietnamesePriceVnd(rawText = '') {
  const clean = cleanRawText(rawText).toLowerCase();
  if (!clean) return null;

  const unitMatch = clean.match(/(\d{1,5}(?:[.,]\d{1,3})?)\s*(tỷ|tỉ|triệu)/i);
  if (unitMatch) {
    const num = Number(unitMatch[1].replace(',', '.'));
    if (Number.isFinite(num) && num > 0) {
      const mult = /tỷ|tỉ/i.test(unitMatch[2]) ? 1_000_000_000 : 1_000_000;
      const vnd = Math.round(num * mult);
      return vnd >= 1_000_000 ? vnd : null;
    }
  }

  const fullDigitsMatch = clean.match(/(\d{1,3}(?:[.,]\d{3}){2,4})\s*(?:đ|đồng|vnđ|vnd)?/);
  if (fullDigitsMatch) {
    const digits = fullDigitsMatch[1].replace(/[.,]/g, '');
    const vnd = Number(digits);
    if (Number.isFinite(vnd) && vnd >= 1_000_000 && vnd <= 10_000_000_000_000) {
      return Math.round(vnd);
    }
  }

  return null;
}

export function extractProvince(rawText = '') {
  const lower = cleanRawText(rawText).toLowerCase();
  if (!lower) return 'Toàn quốc';
  for (const [canonical, keywords] of PROVINCE_MATCHERS) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return canonical;
    }
  }
  return 'Toàn quốc';
}

export function normalizeDateIso(rawDate) {
  if (!rawDate) return null;
  const s = String(rawDate).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return null;
}

export function sanitizePdfAttachments(rawAttachments, bankId) {
  if (!Array.isArray(rawAttachments)) return [];
  const seen = new Set();
  const out = [];
  for (const att of rawAttachments) {
    if (!att || typeof att !== 'object') continue;
    const safeUrl = isAllowedAmcUrl(att.url, bankId);
    if (!safeUrl || seen.has(safeUrl)) continue;
    seen.add(safeUrl);
    const cleanExcerpt = att.excerpt ? scrubAssetPii(att.excerpt, { maxLen: 260 }) : '';
    const safeExcerpt = cleanExcerpt && !containsResidualPii(cleanExcerpt).hasPii ? cleanExcerpt : '';
    out.push({
      url: safeUrl,
      filename: cleanRawText(att.filename || 'document.pdf').slice(0, 90),
      status: ['TEXT_EXTRACTED', 'SCANNED_IMAGE_PDF', 'LINK_ONLY', 'UNREADABLE'].includes(att.status)
        ? att.status
        : 'LINK_ONLY',
      pageCount: Number.isFinite(Number(att.pageCount)) && Number(att.pageCount) > 0 ? Math.round(Number(att.pageCount)) : null,
      imageCount: Number.isFinite(Number(att.imageCount)) && Number(att.imageCount) >= 0 ? Math.round(Number(att.imageCount)) : 0,
      sizeBytes: Number.isFinite(Number(att.sizeBytes)) && Number(att.sizeBytes) > 0 ? Math.round(Number(att.sizeBytes)) : null,
      excerpt: safeExcerpt,
      startingPriceVnd:
        Number.isFinite(Number(att.startingPriceVnd)) && Number(att.startingPriceVnd) >= 1_000_000
          ? Math.round(Number(att.startingPriceVnd))
          : null,
      auctionDate: normalizeDateIso(att.auctionDate),
      publishedDate: normalizeDateIso(att.publishedDate),
      areaSqm: Number.isFinite(Number(att.areaSqm)) && Number(att.areaSqm) > 0 ? Number(att.areaSqm) : null,
    });
    if (out.length >= 3) break;
  }
  return out;
}

export function normalizeAssetRecord(raw = {}) {
  const bankId = String(raw.bankId || '').trim().toLowerCase();
  const bankMeta = AMC_REGISTRY[bankId];
  if (!bankMeta) return null;

  const sourceUrl = isAllowedAmcUrl(raw.sourceUrl, bankId);
  if (!sourceUrl) return null;

  const rawTitle = cleanRawText(raw.title || '');
  if (!rawTitle || rawTitle.length < 10 || isNonAssetVendorNotice(rawTitle)) {
    return null;
  }

  const title = scrubAssetPii(rawTitle, { maxLen: 200 });
  const summary = scrubAssetPii(raw.summary || '', { maxLen: 260 });
  if (!title || containsResidualPii(title).hasPii || containsResidualPii(summary).hasPii) {
    return null;
  }

  const assetType = ASSET_TYPES.includes(raw.assetType)
    ? raw.assetType
    : classifyAssetType(rawTitle, raw.typeHint || '');

  const province =
    raw.province && raw.province !== 'Toàn quốc'
      ? cleanRawText(raw.province).slice(0, 48)
      : extractProvince(`${rawTitle} ${raw.summary || ''}`);

  let startingPriceVnd = null;
  if (Number.isFinite(Number(raw.startingPriceVnd)) && Number(raw.startingPriceVnd) >= 1_000_000) {
    startingPriceVnd = Math.round(Number(raw.startingPriceVnd));
  } else if (raw.priceText) {
    startingPriceVnd = parseVietnamesePriceVnd(raw.priceText);
  } else {
    startingPriceVnd = parseVietnamesePriceVnd(raw.summary || '') ?? parseVietnamesePriceVnd(rawTitle);
  }

  const publishedDate = normalizeDateIso(raw.publishedDate);

  let auctionDate = normalizeDateIso(raw.auctionDate);
  if (!auctionDate) {
    const dateMatch = `${raw.summary || ''} ${rawTitle}`.match(/(?:đấu\s*giá\s+)?ngày\s+(\d{1,2}[/.-]\d{1,2}[/.-]\d{4})/i);
    if (dateMatch) auctionDate = normalizeDateIso(dateMatch[1]);
  }

  const pdfAttachments = sanitizePdfAttachments(raw.pdfAttachments, bankId);
  const rawPdfExcerpt = raw.pdfExcerpt ? scrubAssetPii(raw.pdfExcerpt, { maxLen: 260 }) : '';
  const pdfExcerpt =
    rawPdfExcerpt && !containsResidualPii(rawPdfExcerpt).hasPii
      ? rawPdfExcerpt
      : pdfAttachments.find((p) => p.excerpt)?.excerpt || '';

  const digest = crypto.createHash('sha1').update(`${bankId}:${sourceUrl}`).digest('hex').slice(0, 12);

  return {
    id: `${bankId}_${digest}`,
    bankId,
    bankName: bankMeta.bankName,
    shortBankName: bankMeta.shortName,
    title,
    summary,
    assetType,
    province,
    startingPriceVnd,
    publishedDate,
    auctionDate,
    pdfAttachments,
    ...(pdfExcerpt ? { pdfExcerpt } : {}),
    status: raw.status === 'UPCOMING' ? 'UPCOMING' : 'ACTIVE',
    sourceUrl,
    scrapedAt: raw.scrapedAt || new Date().toISOString(),
  };
}

export function validateBankAssetsPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, errors: ['Payload must be a JSON object'], itemCount: 0 };
  }
  if (!Array.isArray(payload.items)) {
    return { ok: false, errors: ['payload.items must be an array'], itemCount: 0 };
  }

  payload.items.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      errors.push(`items[${idx}] is not an object`);
      return;
    }
    if (!AMC_REGISTRY[item.bankId]) {
      errors.push(`items[${idx}] invalid bankId: ${item.bankId}`);
    }
    if (!ASSET_TYPES.includes(item.assetType)) {
      errors.push(`items[${idx}] invalid assetType: ${item.assetType}`);
    }
    if (item.status && !ASSET_STATUSES.includes(item.status)) {
      errors.push(`items[${idx}] invalid status: ${item.status}`);
    }
    if (!isAllowedAmcUrl(item.sourceUrl, item.bankId)) {
      errors.push(`items[${idx}] non-allowlisted sourceUrl: ${item.sourceUrl}`);
    }
    const titlePii = containsResidualPii(item.title);
    if (titlePii.hasPii) {
      errors.push(`items[${idx}] residual PII in title`);
    }
    const sumPii = containsResidualPii(item.summary);
    if (sumPii.hasPii) {
      errors.push(`items[${idx}] residual PII in summary`);
    }
    if (item.pdfExcerpt && containsResidualPii(item.pdfExcerpt).hasPii) {
      errors.push(`items[${idx}] residual PII in pdfExcerpt`);
    }
    if (Array.isArray(item.pdfAttachments)) {
      item.pdfAttachments.forEach((pdf, pIdx) => {
        if (!pdf || !isAllowedAmcUrl(pdf.url, item.bankId)) {
          errors.push(`items[${idx}].pdfAttachments[${pIdx}] non-allowlisted URL: ${pdf?.url}`);
        }
        if (pdf?.excerpt && containsResidualPii(pdf.excerpt).hasPii) {
          errors.push(`items[${idx}].pdfAttachments[${pIdx}] residual PII in excerpt`);
        }
      });
    }
  });

  return {
    ok: errors.length === 0,
    errors,
    itemCount: payload.items.length,
  };
}
