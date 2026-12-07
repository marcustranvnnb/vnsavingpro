import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  isAllowedAmcUrl,
  normalizeAssetRecord,
  normalizeDateIso,
} from './_lib/assetPiiScrubber.js';
import {
  extractAllowlistedPdfUrls,
  inspectAmcPdfAttachment,
} from './_lib/pdfAssetExtractor.js';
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

export function extractVietinbankMaxPage(html = '') {
  const pageNums = [...String(html || '').matchAll(/[?&](?:page|p|trang)=(\d+)/gi)]
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 2000);
  return pageNums.length > 0 ? Math.max(...pageNums) : 1;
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
    const trailingRaw = html.slice(startIdx, startIdx + 480);
    const trailingContext = trailingRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    const postedMatch = trailingContext.match(/Ngày\s*đăng\s*tin\s*:?\s*(\d{1,2}[/.-]\d{1,2}[/.-]20\d{2})/i);
    const publishedDate = postedMatch ? normalizeDateIso(postedMatch[1]) : null;
    const pdfUrls = extractAllowlistedPdfUrls(trailingRaw, 'vietinbankamc', baseUrl);

    const record = normalizeAssetRecord({
      bankId: 'vietinbankamc',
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

function parseVietinbankDetailHtml(detailHtml = '', baseUrl) {
  const cleanText = String(detailHtml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const postedMatch = cleanText.match(/Ngày\s*đăng\s*tin\s*:?\s*(\d{1,2}[/.-]\d{1,2}[/.-]20\d{2})/i);
  const publishedDate = postedMatch ? normalizeDateIso(postedMatch[1]) : null;
  const pdfUrls = extractAllowlistedPdfUrls(detailHtml, 'vietinbankamc', baseUrl);
  return { publishedDate, pdfUrls, cleanText };
}

export async function runVietinbankAmcScraper({
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
  maxItems = 25,
  existingItemsMap = null,
  maxDetailEnrich = 5,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  let items = [];
  let liveFetchSucceeded = false;
  let portalMaxPage = 1;
  let note = 'Fetched via VietinBank AMC search listings.';

  try {
    const searchRes = await politeFetch(VIETINBANK_AMC_SEARCH_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
    });
    portalMaxPage = extractVietinbankMaxPage(searchRes.html);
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
      portalMaxPage = Math.max(portalMaxPage, extractVietinbankMaxPage(homeRes.html));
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

  // Enrich missing publishedDate & detail PDF attachments politely (reusing cached records first)
  let detailFetched = 0;
  for (const item of items) {
    const prior = existingItemsMap?.get?.(item.sourceUrl);
    if (prior?.publishedDate && !item.publishedDate) {
      item.publishedDate = prior.publishedDate;
    }
    if ((!item.pdfAttachments || item.pdfAttachments.length === 0) && prior?.pdfAttachments?.length > 0) {
      item.pdfAttachments = prior.pdfAttachments;
    }

    if (!item.publishedDate && detailFetched < maxDetailEnrich) {
      detailFetched++;
      try {
        const detailRes = await politeFetch(item.sourceUrl, {
          retries: 1,
          minDelayMs,
          respectRobots,
          fetchImpl,
        });
        const parsed = parseVietinbankDetailHtml(detailRes.html, detailRes.finalUrl || item.sourceUrl);
        const enrichedPdfs = [];
        for (const u of parsed.pdfUrls.slice(0, 2)) {
          const inspected = await inspectAmcPdfAttachment(u, 'vietinbankamc', {
            fetchImpl,
            minDelayMs,
            respectRobots,
          });
          if (inspected) enrichedPdfs.push(inspected);
        }
        const updated = normalizeAssetRecord({
          ...item,
          publishedDate: parsed.publishedDate || item.publishedDate,
          summary: parsed.cleanText ? parsed.cleanText.slice(0, 320) : item.summary,
          pdfAttachments: enrichedPdfs.length > 0 ? enrichedPdfs : item.pdfAttachments,
        });
        if (updated) Object.assign(item, updated);
      } catch {
        // Ignore single detail timeout cleanly
      }
    }
  }

  const portalTotalCount =
    items.length > 0 ? Math.max(items.length, items.length * Math.max(1, portalMaxPage)) : null;

  return {
    bankId: 'vietinbankamc',
    bankName: AMC_REGISTRY.vietinbankamc.bankName,
    portalUrl: VIETINBANK_AMC_PORTAL_URL,
    portalTotalCount,
    portalTotalSource: portalTotalCount ? (portalMaxPage > 1 ? 'pagination_estimate' : 'page_count') : null,
    portalPages: portalMaxPage,
    scrapedAt,
    liveFetchSucceeded,
    items,
    note,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runVietinbankAmcScraper()
    .then((res) => {
      console.log(`✔ VIETINBANK AMC: ${res.items.length} asset items (portalTotal~${res.portalTotalCount}, ${res.note})`);
    })
    .catch((err) => {
      console.error('✘ VIETINBANK AMC scraper failed:', err);
      process.exitCode = 1;
    });
}
