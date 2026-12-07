import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  isAllowedAmcUrl,
  normalizeAssetRecord,
} from './_lib/assetPiiScrubber.js';
import {
  extractAllowlistedPdfUrls,
  inspectAmcPdfAttachment,
} from './_lib/pdfAssetExtractor.js';
import { politeFetch } from './_lib/politeFetch.js';
import { getVietnamIsoTimestamp } from './_lib/rateUpdater.js';

export const BAMC_PORTAL_URL = 'https://bamc.com.vn/trang-chu/';
export const BAMC_WP_POSTS_URL =
  'https://bamc.com.vn/wp-json/wp/v2/posts?per_page=80&_fields=id,date,link,title,excerpt,content';

const ASSET_SIGNAL_RE =
  /đấu\s*giá|bán\s*tài\s*sản|thanh\s*lý|phát\s*mại|khoản\s*nợ|quyền\s*sử\s*dụng\s*đất|nhà\s*ở|căn\s*hộ|xe\s*ô\s*tô|dây\s*chuyền/i;

function upgradeBamcUrl(rawUrl, baseUrl = BAMC_PORTAL_URL) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const resolved = new URL(rawUrl.trim(), baseUrl);
    if (resolved.protocol === 'http:') resolved.protocol = 'https:';
    return resolved.href;
  } catch {
    return '';
  }
}

export function parseBamcWpPosts(posts = [], { scrapedAt = getVietnamIsoTimestamp(), maxItems = 25 } = {}) {
  if (!Array.isArray(posts)) return [];
  const seenUrls = new Set();
  const items = [];

  for (const post of posts) {
    if (!post || typeof post !== 'object') continue;
    const rawTitle = typeof post.title === 'object' ? post.title?.rendered : post.title;
    const rawExcerpt = typeof post.excerpt === 'object' ? post.excerpt?.rendered : post.excerpt;
    const rawContent = typeof post.content === 'object' ? post.content?.rendered : post.content;
    const candidateUrl = upgradeBamcUrl(post.link || post.guid?.rendered || '');
    const safeUrl = isAllowedAmcUrl(candidateUrl, 'bamc');
    if (!safeUrl || seenUrls.has(safeUrl)) continue;

    const pdfUrls = extractAllowlistedPdfUrls(`${rawContent || ''} ${rawExcerpt || ''}`, 'bamc', safeUrl);
    const pdfAttachments = pdfUrls.slice(0, 3).map((u) => ({
      url: u,
      filename: path.posix.basename(new URL(u).pathname) || 'document.pdf',
      status: 'LINK_ONLY',
    }));

    const summarySource = rawExcerpt && String(rawExcerpt).trim().length > 25 ? rawExcerpt : rawContent || rawTitle;
    const auctionHintMatch = String(rawContent || rawExcerpt || '')
      .replace(/<[^>]+>/g, ' ')
      .match(/(?:đấu\s*giá|tổ\s*chức\s*đấu\s*giá)[^0-9]{0,24}(\d{1,2}[/.-]\d{1,2}[/.-]20\d{2})/i);

    const record = normalizeAssetRecord({
      bankId: 'bamc',
      title: rawTitle,
      summary: summarySource,
      sourceUrl: safeUrl,
      publishedDate: typeof post.date === 'string' ? post.date.slice(0, 10) : null,
      auctionDate: auctionHintMatch ? auctionHintMatch[1] : null,
      pdfAttachments,
      scrapedAt,
    });
    if (!record) continue;

    seenUrls.add(safeUrl);
    items.push(record);
    if (items.length >= maxItems) break;
  }

  return items;
}

export function parseBamcHtml(
  html = '',
  { baseUrl = BAMC_PORTAL_URL, scrapedAt = getVietnamIsoTimestamp(), maxItems = 25 } = {}
) {
  if (!html || typeof html !== 'string') return [];
  const seenUrls = new Set();
  const items = [];
  const anchorRe = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{10,400}?)<\/a>/gi;

  for (const match of html.matchAll(anchorRe)) {
    const rawHref = match[1];
    const innerHtml = match[2];
    const titleText = innerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (titleText.length < 18 || !ASSET_SIGNAL_RE.test(titleText)) continue;

    const candidateUrl = upgradeBamcUrl(rawHref, baseUrl);
    const safeUrl = isAllowedAmcUrl(candidateUrl, 'bamc');
    if (!safeUrl || seenUrls.has(safeUrl)) continue;
    if (/\/(?:trang-chu|gioi-thieu|lien-he|tuyen-dung)\/?$/i.test(new URL(safeUrl).pathname)) {
      continue;
    }

    const startIdx = (match.index || 0) + match[0].length;
    const trailingRaw = html.slice(startIdx, startIdx + 500);
    const trailingContext = trailingRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const pubMatch = trailingContext.match(/\b(\d{1,2}[/.-]\d{1,2}[/.-]20\d{2})\b/);
    const pdfUrls = extractAllowlistedPdfUrls(trailingRaw, 'bamc', baseUrl);

    const record = normalizeAssetRecord({
      bankId: 'bamc',
      title: titleText,
      summary: trailingContext || titleText,
      sourceUrl: safeUrl,
      publishedDate: pubMatch ? pubMatch[1] : null,
      pdfAttachments: pdfUrls.slice(0, 3).map((u) => ({ url: u, status: 'LINK_ONLY' })),
      scrapedAt,
    });
    if (!record) continue;

    seenUrls.add(safeUrl);
    items.push(record);
    if (items.length >= maxItems) break;
  }

  return items;
}

export async function runBamcScraper({
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
  maxItems = 25,
  existingItemsMap = null,
  maxPdfInspect = 8,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  let items = [];
  let liveFetchSucceeded = false;
  let portalTotalCount = null;
  let portalTotalSource = null;
  let portalPages = null;
  let note = 'Fetched via BIDV AMC WP REST API.';

  try {
    const wpRes = await politeFetch(BAMC_WP_POSTS_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
      headers: { Accept: 'application/json' },
    });
    const wpTotal = Number(wpRes.headers?.xWpTotal);
    const wpPages = Number(wpRes.headers?.xWpTotalPages);
    if (Number.isFinite(wpTotal) && wpTotal > 0) {
      portalTotalCount = wpTotal;
      portalTotalSource = 'exact_header';
    }
    if (Number.isFinite(wpPages) && wpPages > 0) {
      portalPages = wpPages;
    }
    const posts = JSON.parse(wpRes.html);
    items = parseBamcWpPosts(posts, { scrapedAt, maxItems });
    liveFetchSucceeded = true;
    if (items.length === 0) {
      note = 'BIDV AMC WP JSON responded with 0 eligible asset items; checking HTML portal.';
    }
  } catch (err) {
    note = `BIDV AMC WP JSON fallback (${err?.message || 'error'}); checking HTML portal.`;
  }

  if (items.length === 0) {
    try {
      const htmlRes = await politeFetch(BAMC_PORTAL_URL, {
        retries: 1,
        minDelayMs,
        respectRobots,
        fetchImpl,
      });
      items = parseBamcHtml(htmlRes.html, {
        baseUrl: htmlRes.finalUrl || BAMC_PORTAL_URL,
        scrapedAt,
        maxItems,
      });
      liveFetchSucceeded = true;
      note = items.length > 0 ? 'Fetched via BIDV AMC SSR HTML fallback.' : 'BIDV AMC SSR HTML returned 0 asset matches.';
    } catch (err) {
      note = `BIDV AMC live fetch unavailable (${err?.message || 'error'}).`;
    }
  }

  // Enrich allowlisted PDF attachments politely (reusing previously inspected cache first)
  let pdfInspected = 0;
  for (const item of items) {
    if (!Array.isArray(item.pdfAttachments) || item.pdfAttachments.length === 0) continue;
    const prior = existingItemsMap?.get?.(item.sourceUrl);
    const enrichedPdfs = [];

    for (const att of item.pdfAttachments.slice(0, 2)) {
      const cachedPdf = prior?.pdfAttachments?.find(
        (p) => p.url === att.url && p.status && p.status !== 'LINK_ONLY'
      );
      if (cachedPdf) {
        enrichedPdfs.push(cachedPdf);
      } else if (pdfInspected < maxPdfInspect) {
        pdfInspected++;
        const inspected = await inspectAmcPdfAttachment(att.url, 'bamc', {
          fetchImpl,
          minDelayMs,
          respectRobots,
        });
        enrichedPdfs.push(inspected || att);
      } else {
        enrichedPdfs.push(att);
      }
    }

    const updated = normalizeAssetRecord({
      ...item,
      startingPriceVnd:
        item.startingPriceVnd || enrichedPdfs.find((p) => p.startingPriceVnd)?.startingPriceVnd || null,
      auctionDate: item.auctionDate || enrichedPdfs.find((p) => p.auctionDate)?.auctionDate || null,
      publishedDate: item.publishedDate || enrichedPdfs.find((p) => p.publishedDate)?.publishedDate || null,
      pdfAttachments: enrichedPdfs,
    });
    if (updated) {
      Object.assign(item, updated);
    }
  }

  return {
    bankId: 'bamc',
    bankName: AMC_REGISTRY.bamc.bankName,
    portalUrl: BAMC_PORTAL_URL,
    portalTotalCount,
    portalTotalSource,
    portalPages,
    scrapedAt,
    liveFetchSucceeded,
    items,
    note,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runBamcScraper()
    .then((res) => {
      console.log(`✔ BAMC: ${res.items.length} items (portalTotal=${res.portalTotalCount}, ${res.note})`);
    })
    .catch((err) => {
      console.error('✘ BAMC scraper failed:', err);
      process.exitCode = 1;
    });
}
