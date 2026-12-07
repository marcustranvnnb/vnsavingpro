import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  isAllowedAmcUrl,
  normalizeAssetRecord,
  normalizeDateIso,
} from './_lib/assetPiiScrubber.js';
import { extractAllowlistedPdfUrls } from './_lib/pdfAssetExtractor.js';
import { politeFetch } from './_lib/politeFetch.js';
import { getVietnamIsoTimestamp } from './_lib/rateUpdater.js';

export const AGRIBANK_AMC_PORTAL_URL = 'https://www.agribankamc.com/';
export const AGRIBANK_AMC_ASSETS_URL = 'https://www.agribankamc.com/dau-gia-tai-san.html';
export const AGRIBANK_AMC_DEBTS_URL = 'https://www.agribankamc.com/dau-gia-khoan-no.html';

const SKIP_PATH_RE = /^\/(?:|gioi-thieu|lien-he|tuyen-dung|tin-tuc|van-ban|dau-gia-tai-san|dau-gia-khoan-no)(?:\.html)?\/?$/i;

function upgradeAgribankAmcUrl(rawUrl, baseUrl = AGRIBANK_AMC_PORTAL_URL) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const resolved = new URL(rawUrl.trim(), baseUrl);
    if (resolved.protocol === 'http:') resolved.protocol = 'https:';
    if (resolved.hostname.toLowerCase() === 'agribankamc.com') {
      resolved.hostname = 'www.agribankamc.com';
    }
    return resolved.href;
  } catch {
    return '';
  }
}

export function extractAgribankMaxPage(html = '') {
  const pageNums = [...String(html || '').matchAll(/[?&](?:page|p)=(\d+)/gi)]
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 2000);
  return pageNums.length > 0 ? Math.max(...pageNums) : 1;
}

export function parseAgribankAmcHtml(
  html = '',
  { typeHint = '', baseUrl = AGRIBANK_AMC_PORTAL_URL, scrapedAt = getVietnamIsoTimestamp(), maxItems = 20 } = {}
) {
  if (!html || typeof html !== 'string') return [];
  const seenUrls = new Set();
  const items = [];
  const anchorRe = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{10,450}?)<\/a>/gi;

  for (const match of html.matchAll(anchorRe)) {
    const rawHref = match[1];
    const titleText = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (titleText.length < 16) continue;

    const candidateUrl = upgradeAgribankAmcUrl(rawHref, baseUrl);
    const safeUrl = isAllowedAmcUrl(candidateUrl, 'agribankamc');
    if (!safeUrl || seenUrls.has(safeUrl)) continue;

    const pathname = new URL(safeUrl).pathname;
    if (SKIP_PATH_RE.test(pathname)) continue;

    const startIdx = (match.index || 0) + match[0].length;
    const trailingRaw = html.slice(startIdx, startIdx + 480);
    const trailingText = trailingRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    const postedMatch = trailingText.match(/(?:ngày\s*đăng|cập\s*nhật|đăng\s*ngày)\s*:?\s*(\d{1,2}[/.-]\d{1,2}[/.-]20\d{2})/i);
    const publishedDate = postedMatch ? normalizeDateIso(postedMatch[1]) : null;
    const pdfUrls = extractAllowlistedPdfUrls(trailingRaw, 'agribankamc', baseUrl);

    const record = normalizeAssetRecord({
      bankId: 'agribankamc',
      title: titleText,
      summary: trailingText || titleText,
      typeHint,
      assetType: typeHint === 'DEBT' ? 'DEBT' : undefined,
      publishedDate,
      pdfAttachments: pdfUrls.slice(0, 3).map((u) => ({ url: u, status: 'LINK_ONLY' })),
      sourceUrl: safeUrl,
      scrapedAt,
    });
    if (!record) continue;

    seenUrls.add(safeUrl);
    items.push(record);
    if (items.length >= maxItems) break;
  }

  return items;
}

export async function runAgribankAmcScraper({
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
  maxItems = 30,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  const combinedMap = new Map();
  let assetsCount = 0;
  let debtsCount = 0;
  let assetsMaxPage = 1;
  let debtsMaxPage = 1;
  let liveFetchSucceeded = false;
  const notes = [];

  try {
    const resAssets = await politeFetch(AGRIBANK_AMC_ASSETS_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
    });
    assetsMaxPage = extractAgribankMaxPage(resAssets.html);
    const assetItems = parseAgribankAmcHtml(resAssets.html, {
      typeHint: '',
      baseUrl: resAssets.finalUrl || AGRIBANK_AMC_ASSETS_URL,
      scrapedAt,
      maxItems: Math.ceil(maxItems / 2),
    });
    liveFetchSucceeded = true;
    assetsCount = assetItems.length;
    for (const item of assetItems) combinedMap.set(item.sourceUrl, item);
    notes.push(`assets=${assetsCount} (p1/${assetsMaxPage})`);
  } catch (err) {
    notes.push(`assets_err(${err?.message || 'failed'})`);
  }

  try {
    const resDebts = await politeFetch(AGRIBANK_AMC_DEBTS_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
    });
    debtsMaxPage = extractAgribankMaxPage(resDebts.html);
    const debtItems = parseAgribankAmcHtml(resDebts.html, {
      typeHint: 'DEBT',
      baseUrl: resDebts.finalUrl || AGRIBANK_AMC_DEBTS_URL,
      scrapedAt,
      maxItems: Math.ceil(maxItems / 2),
    });
    liveFetchSucceeded = true;
    debtsCount = debtItems.length;
    for (const item of debtItems) combinedMap.set(item.sourceUrl, item);
    notes.push(`debts=${debtsCount} (p1/${debtsMaxPage})`);
  } catch (err) {
    notes.push(`debts_err(${err?.message || 'failed'})`);
  }

  if (combinedMap.size === 0) {
    try {
      const homeRes = await politeFetch(AGRIBANK_AMC_PORTAL_URL, {
        retries: 1,
        minDelayMs,
        respectRobots,
        fetchImpl,
      });
      const homeItems = parseAgribankAmcHtml(homeRes.html, {
        baseUrl: homeRes.finalUrl || AGRIBANK_AMC_PORTAL_URL,
        scrapedAt,
        maxItems,
      });
      liveFetchSucceeded = true;
      for (const item of homeItems) combinedMap.set(item.sourceUrl, item);
      notes.push(`portal_fallback=${homeItems.length}`);
    } catch (err) {
      notes.push(`portal_err(${err?.message || 'failed'})`);
    }
  }

  const estimatedTotal =
    assetsCount * Math.max(1, assetsMaxPage) + debtsCount * Math.max(1, debtsMaxPage);
  const portalTotalCount = estimatedTotal > 0 ? estimatedTotal : null;

  return {
    bankId: 'agribankamc',
    bankName: AMC_REGISTRY.agribankamc.bankName,
    portalUrl: AGRIBANK_AMC_PORTAL_URL,
    portalTotalCount,
    portalTotalSource: portalTotalCount ? 'pagination_estimate' : null,
    portalPages: { assets: assetsMaxPage, debts: debtsMaxPage },
    scrapedAt,
    liveFetchSucceeded,
    items: Array.from(combinedMap.values()).slice(0, maxItems),
    counts: {
      assets: assetsCount,
      debts: debtsCount,
    },
    note: `Agribank AMC (${notes.join(', ')})`,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runAgribankAmcScraper()
    .then((res) => {
      console.log(`✔ AGRIBANK AMC: ${res.items.length} items (portalTotal~${res.portalTotalCount}, ${res.note})`);
    })
    .catch((err) => {
      console.error('✘ AGRIBANK AMC scraper failed:', err);
      process.exitCode = 1;
    });
}
