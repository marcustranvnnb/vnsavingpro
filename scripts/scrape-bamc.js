import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  isAllowedAmcUrl,
  normalizeAssetRecord,
} from './_lib/assetPiiScrubber.js';
import { politeFetch } from './_lib/politeFetch.js';
import { getVietnamIsoTimestamp } from './_lib/rateUpdater.js';

export const BAMC_PORTAL_URL = 'https://bamc.com.vn/trang-chu/';
export const BAMC_WP_POSTS_URL =
  'https://bamc.com.vn/wp-json/wp/v2/posts?per_page=80&_fields=id,date,link,title,excerpt';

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
    const candidateUrl = upgradeBamcUrl(post.link || post.guid?.rendered || '');
    const safeUrl = isAllowedAmcUrl(candidateUrl, 'bamc');
    if (!safeUrl || seenUrls.has(safeUrl)) continue;

    const record = normalizeAssetRecord({
      bankId: 'bamc',
      title: rawTitle,
      summary: rawExcerpt || rawTitle,
      sourceUrl: safeUrl,
      auctionDate: typeof post.date === 'string' ? post.date.slice(0, 10) : null,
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
    const trailingContext = html
      .slice(startIdx, startIdx + 320)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const record = normalizeAssetRecord({
      bankId: 'bamc',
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

export async function runBamcScraper({
  fetchImpl = globalThis.fetch,
  minDelayMs = 2000,
  respectRobots = true,
  maxItems = 25,
} = {}) {
  const scrapedAt = getVietnamIsoTimestamp();
  let items = [];
  let liveFetchSucceeded = false;
  let note = 'Fetched via BIDV AMC WP REST API.';

  try {
    const wpRes = await politeFetch(BAMC_WP_POSTS_URL, {
      retries: 1,
      minDelayMs,
      respectRobots,
      fetchImpl,
      headers: { Accept: 'application/json' },
    });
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

  return {
    bankId: 'bamc',
    bankName: AMC_REGISTRY.bamc.bankName,
    portalUrl: BAMC_PORTAL_URL,
    scrapedAt,
    liveFetchSucceeded,
    items,
    note,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runBamcScraper()
    .then((res) => {
      console.log(`✔ BAMC: ${res.items.length} asset items (${res.note})`);
    })
    .catch((err) => {
      console.error('✘ BAMC scraper failed:', err);
      process.exitCode = 1;
    });
}
