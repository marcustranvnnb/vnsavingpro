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

export const MB_AMC_PORTAL_URL = 'https://mbamc.com.vn/tai-san';

const MB_DETAIL_PATH_RE = /^\/tai-san-ban\/(?!bat-dong-san$|phuong-tien$|may-moc-thiet-bi$|khoan-no$)[a-z0-9-]+/i;

function upgradeMbAmcUrl(rawUrl, baseUrl = MB_AMC_PORTAL_URL) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const resolved = new URL(rawUrl.trim(), baseUrl);
    if (resolved.protocol === 'http:') resolved.protocol = 'https:';
    return resolved.href;
  } catch {
    return '';
  }
}

export function extractMbPortalTotal(html = '') {
  const cleanText = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const m = cleanText.match(/(\d[\d.,]*)\s*tài\s*sản/i);
  if (!m) return null;
  const num = Number(m[1].replace(/[.,]/g, ''));
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function parseMbAmcHtml(
  html = '',
  { baseUrl = MB_AMC_PORTAL_URL, scrapedAt = getVietnamIsoTimestamp(), maxItems = 25 } = {}
) {
  if (!html || typeof html !== 'string') return [];
  const seenUrls = new Set();
  const items = [];
  const anchorRe = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{10,450}?)<\/a>/gi;

  for (const match of html.matchAll(anchorRe)) {
    const rawHref = match[1];
    const titleText = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (titleText.length < 16) continue;

    const candidateUrl = upgradeMbAmcUrl(rawHref, baseUrl);
    const safeUrl = isAllowedAmcUrl(candidateUrl, 'mbamc');
    if (!safeUrl || seenUrls.has(safeUrl)) continue;

    const pathname = new URL(safeUrl).pathname;
    if (!MB_DETAIL_PATH_RE.test(pathname) && !pathname.startsWith('/tai-san/')) continue;

    const startIdx = (match.index || 0) + match[0].length;
    const trailingRaw = html.slice(startIdx, startIdx + 480);
    const trailingContext = trailingRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    const dateMatch = trailingContext.match(/\b(\d{1,2}\/\d{1,2}\/20\d{2})\b/);
    const publishedDate = dateMatch ? normalizeDateIso(dateMatch[1]) : null;
    const pdfUrls = extractAllowlistedPdfUrls(trailingRaw, 'mbamc', baseUrl);

    const record = normalizeAssetRecord({
      bankId: 'mbamc',
      title: titleText,
      summary: trailingContext || titleText,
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

export async function runMbAmcScraper({
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
  maxItems = 25,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  let items = [];
  let liveFetchSucceeded = false;
  let portalTotalCount = null;
  let portalTotalSource = null;
  let note = 'Fetched via MB AMC asset portal.';

  try {
    const res = await politeFetch(MB_AMC_PORTAL_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
    });
    portalTotalCount = extractMbPortalTotal(res.html);
    if (portalTotalCount) {
      portalTotalSource = 'exact_portal_badge';
    }
    items = parseMbAmcHtml(res.html, {
      baseUrl: res.finalUrl || MB_AMC_PORTAL_URL,
      scrapedAt,
      maxItems,
    });
    liveFetchSucceeded = true;
    if (items.length === 0) {
      note = 'MB AMC fetched live but matched 0 asset cards.';
    }
  } catch (err) {
    note = `MB AMC live fetch unavailable (${err?.message || 'error'}).`;
  }

  return {
    bankId: 'mbamc',
    bankName: AMC_REGISTRY.mbamc.bankName,
    portalUrl: MB_AMC_PORTAL_URL,
    portalTotalCount,
    portalTotalSource,
    portalPages: null,
    scrapedAt,
    liveFetchSucceeded,
    items,
    note,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runMbAmcScraper()
    .then((res) => {
      console.log(`✔ MB AMC: ${res.items.length} asset items (portalTotal=${res.portalTotalCount}, ${res.note})`);
    })
    .catch((err) => {
      console.error('✘ MB AMC scraper failed:', err);
      process.exitCode = 1;
    });
}
