import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  containsResidualPii,
  isAllowedAmcUrl,
  isNonAssetVendorNotice,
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

export function aggregateBankAssets({
  results = [],
  existingPayload = null,
  scrapedAt = getVietnamIsoTimestamp(),
  updatedDate = getVietnamDateFormatted(),
  maxTotalItems = 120,
} = {}) {
  const resultMap = new Map();
  for (const r of results) {
    if (r?.bankId) {
      resultMap.set(r.bankId, r);
    }
  }

  const existingItems = Array.isArray(existingPayload?.items) ? existingPayload.items : [];
  const existingSources = existingPayload?.sources && typeof existingPayload.sources === 'object' ? existingPayload.sources : {};

  const sources = {};
  const mergedItemsMap = new Map();

  for (const bankId of BANK_ORDER) {
    const bankMeta = AMC_REGISTRY[bankId];
    const res = resultMap.get(bankId);
    const liveItems = Array.isArray(res?.items) ? res.items : [];

    let bankItems = [];
    let status = 'empty';
    let lastSyncedAt = existingSources?.[bankId]?.lastSyncedAt || null;

    if (liveItems.length > 0) {
      bankItems = liveItems;
      status = 'synced';
      lastSyncedAt = res?.scrapedAt || scrapedAt;
    } else {
      const priorForBank = existingItems.filter((item) => isCleanExistingRecord(item, bankId));
      if (priorForBank.length > 0) {
        bankItems = priorForBank;
        status = 'preserved_fallback';
      } else {
        status = res?.liveFetchSucceeded ? 'empty' : 'pending_scraper';
      }
    }

    let acceptedCount = 0;
    for (const item of bankItems) {
      const safeUrl = isAllowedAmcUrl(item.sourceUrl, bankId);
      if (!safeUrl || mergedItemsMap.has(safeUrl)) continue;
      if (containsResidualPii(item.title).hasPii || containsResidualPii(item.summary).hasPii) continue;
      mergedItemsMap.set(safeUrl, { ...item, sourceUrl: safeUrl });
      acceptedCount++;
    }

    sources[bankId] = {
      bankId,
      bankName: bankMeta.bankName,
      portalUrl: bankMeta.portalUrl,
      count: acceptedCount,
      lastSyncedAt,
      status,
    };
  }

  const items = Array.from(mergedItemsMap.values())
    .sort((a, b) => {
      const timeA = Date.parse(a.scrapedAt || '') || 0;
      const timeB = Date.parse(b.scrapedAt || '') || 0;
      if (timeB !== timeA) return timeB - timeA;
      return BANK_ORDER.indexOf(a.bankId) - BANK_ORDER.indexOf(b.bankId);
    })
    .slice(0, maxTotalItems);

  const payload = {
    schemaVersion: '1.0',
    updatedAt: scrapedAt,
    updatedDate,
    disclaimer:
      'Dữ liệu tổng hợp tham khảo từ trang công bố công khai của các AMC ngân hàng theo Luật Đấu giá tài sản sửa đổi 37/2024/QH15 & Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15. Vui lòng xem chi tiết pháp lý và nộp hồ sơ trực tiếp tại website chính thức của ngân hàng hoặc dgts.moj.gov.vn.',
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

  const bamc = await runBamcScraper({ fetchImpl, minDelayMs, respectRobots });
  const agribankamc = await runAgribankAmcScraper({ fetchImpl, minDelayMs, respectRobots });
  const vietinbankamc = await runVietinbankAmcScraper({ fetchImpl, minDelayMs, respectRobots });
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
  console.log('=== VnSavingPro Bank Liquidated Assets Sync (ALL 4 AMCs) ===');
  runAllBankAssetScrapers({ writeFiles: true })
    .then(({ payload, results }) => {
      for (const res of results) {
        console.log(`✔ ${res.bankId.toUpperCase()}: ${payload.sources[res.bankId]?.count || 0} items (${res.note})`);
      }
      console.log(`✔ Saved ${payload.items.length} total allowlisted & PII-scrubbed records to bank-assets.json`);
    })
    .catch((err) => {
      console.error('✘ Bank assets sync failed:', err);
      process.exitCode = 1;
    });
}
