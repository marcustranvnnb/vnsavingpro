import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  containsResidualPii,
  isAllowedAmcUrl,
  isNonAssetVendorNotice,
  sanitizePdfAttachments,
  validateBankAssetsPayload,
} from './_lib/assetPiiScrubber.js';
import {
  PROJECT_ROOT,
  getVietnamDateFormatted,
  getVietnamIsoTimestamp,
} from './_lib/rateUpdater.js';
import { runAgribankAmcScraper } from './scrape-agribankamc.js';
import { runBamcScraper } from './scrape-bamc.js';
import { runMbAmcScraper } from './scrape-mbamc.js';
import { runVietinbankAmcScraper } from './scrape-vietinbankamc.js';

export const BANK_ASSETS_OUTPUT_PATH = path.join(PROJECT_ROOT, 'src/data/scraped/bank-assets.json');

const BANK_ORDER = ['bamc', 'agribankamc', 'vietinbankamc', 'mbamc'];
const CLOSED_NOTICE_RE =
  /(?:đã\s+(?:bán|thanh\s*lý|đấu\s*giá\s*thành(?:\s*công)?|xử\s*lý\s*xong|kết\s*thúc)|ngừng\s+(?:bán|giao\s*dịch)|hết\s+hạn\s+(?:đăng\s*ký|nộp\s*hồ\s*sơ))/i;

/** Detect whether an asset announcement text states it has already been sold/liquidated/closed. */
export function detectClosedStatusFromText(title = '', summary = '') {
  const combined = `${String(title || '')} ${String(summary || '')}`;
  return CLOSED_NOTICE_RE.test(combined) ? 'LIQUIDATED' : null;
}

function isCleanExistingRecord(item, bankId) {
  if (!item || typeof item !== 'object') return false;
  if (item.bankId !== bankId) return false;
  if (!isAllowedAmcUrl(item.sourceUrl, bankId)) return false;
  if (isNonAssetVendorNotice(item.title)) return false;
  if (containsResidualPii(item.title).hasPii || containsResidualPii(item.summary).hasPii) {
    return false;
  }
  return Boolean(String(item.title || '').trim());
}

function isClosedStatus(status) {
  return status === 'LIQUIDATED' || status === 'REMOVED_AT_SOURCE';
}

export function aggregateBankAssets({
  results = [],
  existingPayload = null,
  scrapedAt = getVietnamIsoTimestamp(),
  updatedDate = getVietnamDateFormatted(),
  maxTotalItems = 200,
  maxArchivedDays = 30,
} = {}) {
  const resultMap = new Map();
  for (const r of results) {
    if (r?.bankId) {
      resultMap.set(r.bankId, r);
    }
  }

  const existingItems = Array.isArray(existingPayload?.items) ? existingPayload.items : [];
  const existingSources =
    existingPayload?.sources && typeof existingPayload.sources === 'object' ? existingPayload.sources : {};

  const refNowMs = Date.parse(scrapedAt) || Date.now();
  const maxArchivedMs = Math.max(1, Number(maxArchivedDays) || 30) * 86_400_000;

  const dailyDiff = {
    syncedDate: updatedDate,
    syncedAt: scrapedAt,
    addedCount: 0,
    updatedCount: 0,
    priceChangedCount: 0,
    markedRemovedCount: 0,
    markedLiquidatedCount: 0,
    activeCount: 0,
    closedCount: 0,
  };

  const sources = {};
  const mergedItemsMap = new Map();
  let estimatedPortalTotal = 0;

  for (const bankId of BANK_ORDER) {
    const bankMeta = AMC_REGISTRY[bankId];
    const res = resultMap.get(bankId);
    const liveItems = Array.isArray(res?.items) ? res.items : [];
    const prevSource = existingSources?.[bankId] || {};

    const priorMap = new Map();
    for (const oldItem of existingItems) {
      if (!isCleanExistingRecord(oldItem, bankId)) continue;
      const safeOldUrl = isAllowedAmcUrl(oldItem.sourceUrl, bankId);
      if (safeOldUrl && !priorMap.has(safeOldUrl)) {
        priorMap.set(safeOldUrl, { ...oldItem, sourceUrl: safeOldUrl });
      }
    }

    let bankActiveCount = 0;
    let bankClosedCount = 0;
    let status = 'empty';
    let lastSyncedAt = prevSource?.lastSyncedAt || null;

    if (liveItems.length > 0) {
      status = 'synced';
      lastSyncedAt = res?.scrapedAt || scrapedAt;
      const liveUrls = new Set();

      for (const rawItem of liveItems) {
        const safeUrl = isAllowedAmcUrl(rawItem.sourceUrl, bankId);
        if (!safeUrl || liveUrls.has(safeUrl) || mergedItemsMap.has(safeUrl)) continue;
        if (containsResidualPii(rawItem.title).hasPii || containsResidualPii(rawItem.summary).hasPii) continue;
        if (isNonAssetVendorNotice(rawItem.title)) continue;

        liveUrls.add(safeUrl);
        const prior = priorMap.get(safeUrl) || null;
        const firstSeenAt = prior?.firstSeenAt || prior?.scrapedAt || rawItem.scrapedAt || scrapedAt;
        const isNew = !prior;

        if (isNew) {
          dailyDiff.addedCount++;
        } else {
          dailyDiff.updatedCount++;
        }

        let previousPriceVnd = prior?.previousPriceVnd || null;
        let priceChangedAt = prior?.priceChangedAt || null;
        if (
          prior?.startingPriceVnd &&
          rawItem.startingPriceVnd &&
          Number(prior.startingPriceVnd) !== Number(rawItem.startingPriceVnd)
        ) {
          previousPriceVnd = Number(prior.startingPriceVnd);
          priceChangedAt = scrapedAt;
          dailyDiff.priceChangedCount++;
        }

        const publishedDate = rawItem.publishedDate || prior?.publishedDate || null;
        const rawPdfs =
          Array.isArray(rawItem.pdfAttachments) && rawItem.pdfAttachments.length > 0
            ? rawItem.pdfAttachments
            : prior?.pdfAttachments || [];
        const pdfAttachments = sanitizePdfAttachments(rawPdfs, bankId);
        const pdfExcerpt =
          rawItem.pdfExcerpt ||
          pdfAttachments.find((p) => p.excerpt)?.excerpt ||
          prior?.pdfExcerpt ||
          '';

        const closedTextStatus = detectClosedStatusFromText(rawItem.title, rawItem.summary);
        let itemStatus = 'ACTIVE';
        let closedDetectedAt = null;
        let closedReason = null;

        if (closedTextStatus === 'LIQUIDATED') {
          itemStatus = 'LIQUIDATED';
          closedDetectedAt = prior?.closedDetectedAt || scrapedAt;
          closedReason = 'liquidated_notice';
          if (prior?.status !== 'LIQUIDATED') {
            dailyDiff.markedLiquidatedCount++;
          }
          bankClosedCount++;
        } else {
          bankActiveCount++;
        }

        mergedItemsMap.set(safeUrl, {
          ...rawItem,
          sourceUrl: safeUrl,
          publishedDate,
          pdfAttachments,
          ...(pdfExcerpt ? { pdfExcerpt } : {}),
          firstSeenAt,
          lastSeenAt: scrapedAt,
          isNew,
          status: itemStatus,
          closedDetectedAt,
          closedReason,
          previousPriceVnd,
          priceChangedAt,
        });
      }

      for (const [oldUrl, prior] of priorMap.entries()) {
        if (liveUrls.has(oldUrl) || mergedItemsMap.has(oldUrl)) continue;

        const closedAt = prior.closedDetectedAt || scrapedAt;
        const closedMs = Date.parse(closedAt);
        if (Number.isFinite(closedMs) && refNowMs - closedMs > maxArchivedMs) {
          continue;
        }

        const archivedStatus = prior.status === 'LIQUIDATED' ? 'LIQUIDATED' : 'REMOVED_AT_SOURCE';
        if (!prior.status || prior.status === 'ACTIVE') {
          dailyDiff.markedRemovedCount++;
        }
        bankClosedCount++;

        mergedItemsMap.set(oldUrl, {
          ...prior,
          sourceUrl: oldUrl,
          pdfAttachments: sanitizePdfAttachments(prior.pdfAttachments, bankId),
          isNew: false,
          firstSeenAt: prior.firstSeenAt || prior.scrapedAt || scrapedAt,
          lastSeenAt: prior.lastSeenAt || prior.scrapedAt || scrapedAt,
          status: archivedStatus,
          closedDetectedAt: closedAt,
          closedReason: prior.closedReason || 'missing_from_source',
        });
      }
    } else if (priorMap.size > 0) {
      status = 'preserved_fallback';
      for (const [oldUrl, prior] of priorMap.entries()) {
        if (mergedItemsMap.has(oldUrl)) continue;
        const itemStatus = prior.status || 'ACTIVE';
        if (isClosedStatus(itemStatus)) {
          bankClosedCount++;
        } else {
          bankActiveCount++;
        }
        mergedItemsMap.set(oldUrl, {
          ...prior,
          sourceUrl: oldUrl,
          pdfAttachments: sanitizePdfAttachments(prior.pdfAttachments, bankId),
          firstSeenAt: prior.firstSeenAt || prior.scrapedAt || scrapedAt,
          lastSeenAt: prior.lastSeenAt || prior.scrapedAt || scrapedAt,
          status: itemStatus,
        });
      }
    } else {
      status = res?.liveFetchSucceeded ? 'empty' : 'pending_scraper';
    }

    const portalTotalCount =
      Number.isFinite(Number(res?.portalTotalCount)) && Number(res.portalTotalCount) > 0
        ? Math.round(Number(res.portalTotalCount))
        : prevSource?.portalTotalCount || null;
    const portalTotalSource = res?.portalTotalSource || prevSource?.portalTotalSource || null;
    const portalPages = res?.portalPages || prevSource?.portalPages || null;

    if (portalTotalCount) {
      estimatedPortalTotal += portalTotalCount;
    } else {
      estimatedPortalTotal += bankActiveCount;
    }

    dailyDiff.activeCount += bankActiveCount;
    dailyDiff.closedCount += bankClosedCount;

    sources[bankId] = {
      bankId,
      bankName: bankMeta.bankName,
      portalUrl: bankMeta.portalUrl,
      count: bankActiveCount + bankClosedCount,
      activeCount: bankActiveCount,
      closedCount: bankClosedCount,
      portalTotalCount,
      portalTotalSource,
      portalPages,
      lastSyncedAt,
      status,
    };
  }

  const items = Array.from(mergedItemsMap.values())
    .sort((a, b) => {
      const aClosed = isClosedStatus(a.status) ? 1 : 0;
      const bClosed = isClosedStatus(b.status) ? 1 : 0;
      if (aClosed !== bClosed) return aClosed - bClosed;

      if (!aClosed) {
        if (Boolean(b.isNew) !== Boolean(a.isNew)) return b.isNew ? 1 : -1;
        const pubA = Date.parse(a.publishedDate || a.firstSeenAt || a.scrapedAt || '') || 0;
        const pubB = Date.parse(b.publishedDate || b.firstSeenAt || b.scrapedAt || '') || 0;
        if (pubB !== pubA) return pubB - pubA;
        return BANK_ORDER.indexOf(a.bankId) - BANK_ORDER.indexOf(b.bankId);
      }

      const closedA = Date.parse(a.closedDetectedAt || '') || 0;
      const closedB = Date.parse(b.closedDetectedAt || '') || 0;
      return closedB - closedA;
    })
    .slice(0, maxTotalItems);

  dailyDiff.activeCount = items.filter((i) => !isClosedStatus(i.status)).length;
  dailyDiff.closedCount = items.filter((i) => isClosedStatus(i.status)).length;

  const portalCoverage = {
    syncedTotal: items.length,
    activeTotal: dailyDiff.activeCount,
    estimatedPortalTotal,
    checkedAt: scrapedAt,
  };

  const payload = {
    schemaVersion: '1.0',
    updatedAt: scrapedAt,
    updatedDate,
    disclaimer:
      'Dữ liệu tổng hợp tham khảo từ trang công bố công khai của các AMC ngân hàng theo Luật Đấu giá tài sản sửa đổi 37/2024/QH15 & Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15. Vui lòng xem chi tiết pháp lý và nộp hồ sơ trực tiếp tại website chính thức của ngân hàng hoặc dgts.moj.gov.vn.',
    dailyDiff,
    portalCoverage,
    sources,
    items,
  };

  const validation = validateBankAssetsPayload(payload);
  if (!validation.ok) {
    throw new Error(`Invalid bank-assets payload blocked: ${validation.errors.join('; ')}`);
  }

  return { payload, validation };
}

export async function runAllBankAssetScrapers({
  writeFiles = true,
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  const updatedDate = getVietnamDateFormatted();

  let existingPayload = null;
  try {
    const raw = await fs.readFile(BANK_ASSETS_OUTPUT_PATH, 'utf8');
    existingPayload = JSON.parse(raw);
  } catch {
    existingPayload = null;
  }

  const existingItemsMap = new Map();
  for (const oldItem of existingPayload?.items || []) {
    if (oldItem?.sourceUrl) existingItemsMap.set(oldItem.sourceUrl, oldItem);
  }

  const bamc = await runBamcScraper({ fetchImpl, minDelayMs, respectRobots, existingItemsMap });
  const agribankamc = await runAgribankAmcScraper({ fetchImpl, minDelayMs, respectRobots });
  const vietinbankamc = await runVietinbankAmcScraper({ fetchImpl, minDelayMs, respectRobots, existingItemsMap });
  const mbamc = await runMbAmcScraper({ fetchImpl, minDelayMs, respectRobots });

  const results = [bamc, agribankamc, vietinbankamc, mbamc];
  const { payload, validation } = aggregateBankAssets({
    results,
    existingPayload,
    scrapedAt,
    updatedDate,
  });

  if (writeFiles) {
    await fs.mkdir(path.dirname(BANK_ASSETS_OUTPUT_PATH), { recursive: true });
    await fs.writeFile(BANK_ASSETS_OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  }

  return { payload, validation, results };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log('=== VnSavingPro Daily Bank Liquidated Assets Sync & Diff (ALL 4 AMCs) ===');
  runAllBankAssetScrapers({ writeFiles: true })
    .then(({ payload, results }) => {
      for (const res of results) {
        const src = payload.sources[res.bankId];
        console.log(
          `✔ ${res.bankId.toUpperCase()}: ${src?.activeCount || 0} active / portalTotal=${src?.portalTotalCount || '?'} (${res.note})`
        );
      }
      console.log(
        `✔ Saved ${payload.items.length} records (portalCoverage=${payload.portalCoverage?.estimatedPortalTotal || 0}, added=${payload.dailyDiff?.addedCount || 0}, removed=${payload.dailyDiff?.markedRemovedCount || 0})`
      );
    })
    .catch((err) => {
      console.error('✘ Bank assets sync failed:', err);
      process.exitCode = 1;
    });
}
