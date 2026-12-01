import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  isAllowedAmcUrl,
  normalizeAssetRecord,
} from './_lib/assetPiiScrubber.js';
import { politeFetch } from './_lib/politeFetch.js';
import { getVietnamIsoTimestamp } from './_lib/rateUpdater.js';

export const VIETINBANK_AMC_PORTAL_URL = 'https://vietinbankamc.vn/';
export const VIETINBANK_AMC_SEARCH_URL =
  'https://vietinbankamc.vn/tim-kiem?type=1&loaigiaodich=1&phanloaitaisan=0&loaitaisancon=0&mataisan=&tentaisan=&trigia=0&tinhthanh=0&quanhuyen=0&phuongxa=0&namsanxuat=';

const VTB_DETAIL_PATH_RE = /^\/(?:xu-ly-tai-san\/\d+\/|chi-tiet\/)/i;

function upgradeVietinbankUrl(rawUrl, baseUrl = VIETINBANK_AMC_PORTAL_URL) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const resolved = new URL(rawUrl.trim(), baseUrl);
    if (resolved.protocol === 'http:') resolved.protocol = 'https:';
    return resolved.href;
  } catch {
    return '';
  }
}

export function parseVietinbankAmcHtml(
  html = '',
  { baseUrl = VIETINBANK_AMC_PORTAL_URL, scrapedAt = getVietnamIsoTimestamp(), maxItems = 25 } = {}
) {
  if (!html || typeof html !== 'string') return [];
  const seenUrls = new Set();
  const items = [];
  const anchorRe = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{10,450}?)<\/a>/gi;

  for (const match of html.matchAll(anchorRe)) {
    const rawHref = match[1];
    const titleText = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (titleText.length < 16) continue;

    const candidateUrl = upgradeVietinbankUrl(rawHref, baseUrl);
    const safeUrl = isAllowedAmcUrl(candidateUrl, 'vietinbankamc');
    if (!safeUrl || seenUrls.has(safeUrl)) continue;

    const pathname = new URL(safeUrl).pathname;
    if (!VTB_DETAIL_PATH_RE.test(pathname)) continue;

    const startIdx = (match.index || 0) + match[0].length;
    const trailingContext = html
      .slice(startIdx, startIdx + 360)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const record = normalizeAssetRecord({
      bankId: 'vietinbankamc',
      title: titleText,
      summary: trailingContext || titleText,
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

export async function runVietinbankAmcScraper({
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
  maxItems = 25,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  let items = [];
  let liveFetchSucceeded = false;
  let note = 'Fetched via VietinBank AMC search listings.';

  try {
    const searchRes = await politeFetch(VIETINBANK_AMC_SEARCH_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
    });
    items = parseVietinbankAmcHtml(searchRes.html, {
      baseUrl: searchRes.finalUrl || VIETINBANK_AMC_PORTAL_URL,
      scrapedAt,
      maxItems,
    });
    liveFetchSucceeded = true;
    if (items.length === 0) {
      note = 'VietinBank AMC search returned 0 asset items; checking portal homepage.';
    }
  } catch (err) {
    note = `VietinBank AMC search fallback (${err?.message || 'error'}); checking portal homepage.`;
  }

  if (items.length === 0) {
    try {
      const homeRes = await politeFetch(VIETINBANK_AMC_PORTAL_URL, {
        retries: 1,
        minDelayMs,
        respectRobots,
        fetchImpl,
      });
      items = parseVietinbankAmcHtml(homeRes.html, {
        baseUrl: homeRes.finalUrl || VIETINBANK_AMC_PORTAL_URL,
        scrapedAt,
        maxItems,
      });
      liveFetchSucceeded = true;
      note =
        items.length > 0
          ? 'Fetched via VietinBank AMC homepage fallback.'
          : 'VietinBank AMC portal returned 0 asset items.';
    } catch (err) {
      note = `VietinBank AMC live fetch unavailable (${err?.message || 'error'}).`;
    }
  }

  return {
    bankId: 'vietinbankamc',
    bankName: AMC_REGISTRY.vietinbankamc.bankName,
    portalUrl: VIETINBANK_AMC_PORTAL_URL,
    scrapedAt,
    liveFetchSucceeded,
    items,
    note,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runVietinbankAmcScraper()
    .then((res) => {
      console.log(`✔ VIETINBANK AMC: ${res.items.length} asset items (${res.note})`);
    })
    .catch((err) => {
      console.error('✘ VIETINBANK AMC scraper failed:', err);
      process.exitCode = 1;
    });
}
