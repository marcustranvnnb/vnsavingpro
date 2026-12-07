import path from 'node:path';
import zlib from 'node:zlib';
import {
  containsResidualPii,
  isAllowedAmcUrl,
  parseVietnamesePriceVnd,
  scrubAssetPii,
} from './assetPiiScrubber.js';
import { politeFetchBuffer } from './politeFetch.js';

const PDF_URL_RE = /(?:https?:\/\/[^"'<>\s)]+|\/[^"'<>\s)]+)\.pdf(?:\?[^"'<>\s)]*)?/gi;

function normalizeDateToIso(day, month, year) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) return null;
  if (d < 1 || d > 31 || m < 1 || m > 12 || y < 2000 || y > 2100) return null;
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * Discover `.pdf` URLs inside HTML/markup, resolve relative links against `baseUrl`,
 * upgrade `http:` -> `https:`, and keep ONLY URLs matching the bank's AMC domain allowlist.
 */
export function extractAllowlistedPdfUrls(htmlOrText = '', bankId, baseUrl = '') {
  const raw = String(htmlOrText || '');
  if (!raw || !bankId) return [];
  const seen = new Set();
  const out = [];

  for (const match of raw.matchAll(PDF_URL_RE)) {
    const candidateRaw = String(match[0] || '').trim().replace(/&amp;/gi, '&');
    if (!candidateRaw) continue;
    try {
      const resolved = baseUrl ? new URL(candidateRaw, baseUrl) : new URL(candidateRaw);
      if (resolved.protocol === 'http:') resolved.protocol = 'https:';
      const safeUrl = isAllowedAmcUrl(resolved.href, bankId);
      if (safeUrl && !seen.has(safeUrl)) {
        seen.add(safeUrl);
        out.push(safeUrl);
      }
    } catch {
      // ignore invalid URLs
    }
  }
  return out;
}

function decodeHexToCodePoints(hexStr) {
  const clean = String(hexStr || '').replace(/\s+/g, '');
  if (!clean) return '';
  if (clean.length % 4 === 0 && clean.length >= 4) {
    let out = '';
    for (let i = 0; i < clean.length; i += 4) {
      const cp = parseInt(clean.slice(i, i + 4), 16);
      if (Number.isInteger(cp) && cp >= 32) out += String.fromCodePoint(cp);
    }
    return out;
  }
  let out = '';
  for (let i = 0; i + 1 < clean.length; i += 2) {
    const cp = parseInt(clean.slice(i, i + 2), 16);
    if (Number.isInteger(cp) && cp >= 32 && cp <= 126) out += String.fromCharCode(cp);
  }
  return out;
}

function parseToUnicodeCMap(str, cmap) {
  for (const sec of str.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const row of sec[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) {
      const src = row[1].toUpperCase();
      const dst = decodeHexToCodePoints(row[2]);
      if (src && dst) cmap.set(src, dst);
    }
  }
  for (const sec of str.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const row of sec[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) {
      const start = parseInt(row[1], 16);
      const end = parseInt(row[2], 16);
      const dstStart = parseInt(row[3], 16);
      const hexLen = row[1].length;
      if (end >= start && end - start <= 256) {
        for (let i = 0; i <= end - start; i++) {
          const key = (start + i).toString(16).toUpperCase().padStart(hexLen, '0');
          cmap.set(key, String.fromCodePoint(dstStart + i));
        }
      }
    }
  }
}

function decodePdfLiteralString(raw) {
  return String(raw || '')
    .replace(/\\n/g, ' ')
    .replace(/\\r/g, ' ')
    .replace(/\\t/g, ' ')
    .replace(/\\([()\\])/g, '$1')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

function decodePdfHexString(hex, cmap) {
  const clean = String(hex || '').replace(/\s+/g, '').toUpperCase();
  if (!clean) return '';
  if (cmap && cmap.size > 0) {
    let out = '';
    const step = clean.length % 4 === 0 ? 4 : 2;
    for (let i = 0; i + step <= clean.length; i += step) {
      const key = clean.slice(i, i + step);
      if (cmap.has(key)) {
        out += cmap.get(key);
      } else {
        const cp = parseInt(key, 16);
        if (Number.isInteger(cp) && cp >= 32) out += String.fromCodePoint(cp);
      }
    }
    if (out) return out;
  }
  return decodeHexToCodePoints(clean);
}

function tryInflatePdfStream(streamLatin) {
  const rawBuf = Buffer.from(streamLatin, 'latin1');
  try {
    return zlib.inflateSync(rawBuf).toString('latin1');
  } catch {
    try {
      return zlib.inflateRawSync(rawBuf).toString('latin1');
    } catch {
      return null;
    }
  }
}

/**
 * Pure-Node PDF text & scan classifier (zero external binaries).
 * Distinguishes selectable-text PDFs (`TEXT_EXTRACTED`) from scanned image-only PDFs (`SCANNED_IMAGE_PDF`).
 */
export function extractTextFromPdfBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.byteLength < 16 || !buf.subarray(0, 8).toString('latin1').includes('%PDF-')) {
    return {
      status: 'UNREADABLE',
      text: '',
      pageCount: 0,
      imageCount: 0,
      textStreamCount: 0,
      sizeBytes: Buffer.isBuffer(buf) ? buf.byteLength : 0,
    };
  }

  const rawLatin = buf.toString('latin1');
  const pageMatches = rawLatin.match(/\/Type\s*\/Page\b(?!s)/g) || [];
  const imageMatches = rawLatin.match(/\/Subtype\s*\/Image\b/g) || [];
  const pageCount = Math.max(1, pageMatches.length);
  const imageCount = imageMatches.length;

  const inflatedStrings = [];
  const cmap = new Map();

  for (const m of rawLatin.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) {
    const rawBody = m[1];
    if (rawBody.includes('beginbfchar') || rawBody.includes('beginbfrange')) {
      parseToUnicodeCMap(rawBody, cmap);
    }
    const inflated = tryInflatePdfStream(rawBody);
    if (inflated) {
      if (inflated.includes('beginbfchar') || inflated.includes('beginbfrange')) {
        parseToUnicodeCMap(inflated, cmap);
      }
      inflatedStrings.push(inflated);
    } else if (rawBody.includes('BT') && rawBody.includes('ET')) {
      inflatedStrings.push(rawBody);
    }
  }

  const chunks = [];
  let textStreamCount = 0;

  for (const streamStr of inflatedStrings) {
    if (!streamStr.includes('BT') || !streamStr.includes('ET')) continue;
    textStreamCount++;

    for (const bt of streamStr.matchAll(/BT([\s\S]*?)ET/g)) {
      const block = bt[1];
      for (const lit of block.matchAll(/\(((?:\\.|[^\\()])*)\)\s*(?:Tj|'|")/g)) {
        const s = decodePdfLiteralString(lit[1]);
        if (s.trim()) chunks.push(s);
      }
      for (const hex of block.matchAll(/<([0-9a-fA-F\s]{2,})>\s*(?:Tj|'|")/g)) {
        const s = decodePdfHexString(hex[1], cmap);
        if (s.trim()) chunks.push(s);
      }
      for (const tjArr of block.matchAll(/\[([\s\S]*?)\]\s*TJ/g)) {
        let piece = '';
        for (const item of tjArr[1].matchAll(/\(((?:\\.|[^\\()])*)\)|<([0-9a-fA-F\s]{2,})>/g)) {
          if (item[1] !== undefined) piece += decodePdfLiteralString(item[1]);
          else if (item[2] !== undefined) piece += decodePdfHexString(item[2], cmap);
        }
        if (piece.trim()) chunks.push(piece);
      }
    }
  }

  const text = chunks
    .join(' ')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length >= 24 && /[\p{L}\d]{3,}/u.test(text)) {
    return {
      status: 'TEXT_EXTRACTED',
      text,
      pageCount,
      imageCount,
      textStreamCount,
      sizeBytes: buf.byteLength,
    };
  }

  if (imageCount > 0) {
    return {
      status: 'SCANNED_IMAGE_PDF',
      text: '',
      pageCount,
      imageCount,
      textStreamCount,
      sizeBytes: buf.byteLength,
    };
  }

  return {
    status: 'UNREADABLE',
    text: '',
    pageCount,
    imageCount,
    textStreamCount,
    sizeBytes: buf.byteLength,
  };
}

/**
 * Extract structured financial & auction fields from PDF text while strictly scrubbing
 * any Law 91/2025/QH15 personal debtor data before surfacing `excerpt`.
 */
export function extractStructuredFieldsFromPdfText(text = '') {
  const cleanRaw = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleanRaw) {
    return {
      excerpt: '',
      startingPriceVnd: null,
      auctionDate: null,
      publishedDate: null,
      areaSqm: null,
    };
  }

  let excerpt = scrubAssetPii(cleanRaw, { maxLen: 260 });
  if (containsResidualPii(excerpt).hasPii) {
    excerpt = '';
  }

  const startingPriceVnd = parseVietnamesePriceVnd(cleanRaw);

  let auctionDate = null;
  const auctionMatch = cleanRaw.match(/(?:đấu\s*giá|mở\s*cuộc\s*đấu\s*giá|thời\s*gian\s*tổ\s*chức)[^0-9]{0,28}(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})/i);
  if (auctionMatch) {
    auctionDate = normalizeDateToIso(auctionMatch[1], auctionMatch[2], auctionMatch[3]);
  }

  let publishedDate = null;
  const pubDmy = cleanRaw.match(/(?:ngày\s*đăng|ban\s*hành|thông\s*báo\s*ngày)[^0-9]{0,20}(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})/i);
  if (pubDmy) {
    publishedDate = normalizeDateToIso(pubDmy[1], pubDmy[2], pubDmy[3]);
  } else {
    const pubWords = cleanRaw.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(20\d{2})/i);
    if (pubWords) {
      publishedDate = normalizeDateToIso(pubWords[1], pubWords[2], pubWords[3]);
    }
  }

  let areaSqm = null;
  const areaMatch = cleanRaw.match(/diện\s*tích[^0-9]{0,16}(\d[\d.,]*)\s*(?:m2|m²)/i);
  if (areaMatch) {
    const parsedArea = Number(areaMatch[1].replace(/\./g, '').replace(',', '.'));
    if (Number.isFinite(parsedArea) && parsedArea > 0 && parsedArea < 10_000_000) {
      areaSqm = Math.round(parsedArea * 100) / 100;
    }
  }

  return {
    excerpt,
    startingPriceVnd,
    auctionDate,
    publishedDate,
    areaSqm,
  };
}

function getSafePdfFilename(pdfUrl) {
  try {
    const pathname = new URL(pdfUrl).pathname;
    const base = path.posix.basename(pathname) || 'document.pdf';
    return decodeURIComponent(base).slice(0, 90);
  } catch {
    return 'document.pdf';
  }
}

/**
 * Download an allowlisted bank AMC PDF politely and inspect its text or scanned-image metadata.
 * Gracefully degrades to `LINK_ONLY` if robots/size/network blocks inspection.
 */
export async function inspectAmcPdfAttachment(
  pdfUrl,
  bankId,
  { fetchImpl = globalThis.fetch, minDelayMs = 2000, respectRobots = true, maxBytes = 6 * 1024 * 1024 } = {}
) {
  const safeUrl = isAllowedAmcUrl(pdfUrl, bankId);
  if (!safeUrl) return null;

  const filename = getSafePdfFilename(safeUrl);
  try {
    const { buffer, sizeBytes } = await politeFetchBuffer(safeUrl, {
      retries: 1,
      minDelayMs,
      respectRobots,
      maxBytes,
      fetchImpl,
    });
    const extracted = extractTextFromPdfBuffer(buffer);
    const fields =
      extracted.status === 'TEXT_EXTRACTED'
        ? extractStructuredFieldsFromPdfText(extracted.text)
        : { excerpt: '', startingPriceVnd: null, auctionDate: null, publishedDate: null, areaSqm: null };

    return {
      url: safeUrl,
      filename,
      status: extracted.status,
      pageCount: extracted.pageCount || null,
      imageCount: extracted.imageCount || 0,
      sizeBytes: sizeBytes || extracted.sizeBytes || null,
      excerpt: fields.excerpt || '',
      startingPriceVnd: fields.startingPriceVnd,
      auctionDate: fields.auctionDate,
      publishedDate: fields.publishedDate,
      areaSqm: fields.areaSqm,
    };
  } catch {
    return {
      url: safeUrl,
      filename,
      status: 'LINK_ONLY',
      pageCount: null,
      imageCount: 0,
      sizeBytes: null,
      excerpt: '',
      startingPriceVnd: null,
      auctionDate: null,
      publishedDate: null,
      areaSqm: null,
    };
  }
}
