/**
 * Shared Polite Fetcher & Robots.txt Guard for VnSavingPro Scrapers
 * Enforces transparent User-Agent identification, robots.txt compliance,
 * and per-host throttling before hitting bank or AMC public pages.
 */

export const VNSAVINGPRO_BOT_UA = 'VnSavingProBot/2.7 (+https://vnsavingpro.vercel.app/legal)';
export const DEFAULT_MIN_DELAY_MS = 2000;

export class RobotsDisallowedError extends Error {
  constructor(url) {
    super(`Robots.txt disallows VnSavingProBot from fetching: ${url}`);
    this.name = 'RobotsDisallowedError';
    this.url = url;
  }
}

const robotsCache = new Map(); // origin -> { loadedAt, rules }
const hostLastRequestAt = new Map(); // hostname -> timestamp ms

export function clearPoliteFetchCaches() {
  robotsCache.clear();
  hostLastRequestAt.clear();
}

/**
 * Parse robots.txt selecting the most relevant agent group (`VnSavingProBot` over `*`).
 */
export function parseRobotsTxt(robotsText = '', userAgent = 'VnSavingProBot') {
  const lines = String(robotsText || '').split(/\r?\n/);
  const targetToken = String(userAgent || 'VnSavingProBot').toLowerCase().split('/')[0];

  const groups = [];
  let current = null;
  let lastDirectiveWasAgent = false;

  for (const rawLine of lines) {
    const commentIdx = rawLine.indexOf('#');
    const cleaned = (commentIdx >= 0 ? rawLine.slice(0, commentIdx) : rawLine).trim();
    if (!cleaned) continue;

    const colonIdx = cleaned.indexOf(':');
    if (colonIdx <= 0) continue;
    const field = cleaned.slice(0, colonIdx).trim().toLowerCase();
    const value = cleaned.slice(colonIdx + 1).trim();

    if (field === 'user-agent') {
      if (!current || !lastDirectiveWasAgent) {
        current = { agents: [], allow: [], disallow: [], crawlDelayMs: 0 };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastDirectiveWasAgent = true;
    } else if (current) {
      lastDirectiveWasAgent = false;
      if (field === 'disallow') {
        if (value) current.disallow.push(value);
      } else if (field === 'allow') {
        if (value) current.allow.push(value);
      } else if (field === 'crawl-delay') {
        const secs = Number(value);
        if (Number.isFinite(secs) && secs > 0) {
          current.crawlDelayMs = Math.min(30_000, Math.round(secs * 1000));
        }
      }
    }
  }

  const specific = [];
  const wildcard = [];
  for (const g of groups) {
    if (g.agents.some((a) => a !== '*' && targetToken.includes(a))) {
      specific.push(g);
    } else if (g.agents.includes('*')) {
      wildcard.push(g);
    }
  }

  const selected = specific.length > 0 ? specific : wildcard;
  const allow = [];
  const disallow = [];
  let crawlDelayMs = 0;

  for (const g of selected) {
    allow.push(...g.allow);
    disallow.push(...g.disallow);
    if (g.crawlDelayMs > crawlDelayMs) {
      crawlDelayMs = g.crawlDelayMs;
    }
  }

  return { allow, disallow, crawlDelayMs };
}

function matchesRule(pathname, rulePattern) {
  if (!rulePattern) return false;
  if (rulePattern === '/') return true;
  const escaped = rulePattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  const endAnchored = escaped.endsWith('\\$');
  const finalRegex = endAnchored ? `^${escaped.slice(0, -2)}$` : `^${escaped}`;
  try {
    return new RegExp(finalRegex).test(pathname);
  } catch {
    return pathname.startsWith(rulePattern.replace(/\*.*$/, ''));
  }
}

export function isPathAllowedByRobots(pathname = '/', rules = { allow: [], disallow: [] }) {
  const pathStr = String(pathname || '/');
  let bestLen = -1;
  let bestDecision = true; // default allowed

  for (const dis of rules?.disallow || []) {
    if (matchesRule(pathStr, dis) && dis.length > bestLen) {
      bestLen = dis.length;
      bestDecision = false;
    }
  }
  for (const alw of rules?.allow || []) {
    // Allow beats Disallow on equal or longer match length (RFC 9309)
    if (matchesRule(pathStr, alw) && alw.length >= bestLen) {
      bestLen = alw.length;
      bestDecision = true;
    }
  }
  return bestDecision;
}

export async function checkRobotsAllowed(
  targetUrl,
  { userAgent = 'VnSavingProBot', timeoutMs = 6000, fetchImpl = globalThis.fetch } = {}
) {
  const parsedUrl = new URL(targetUrl);
  const origin = parsedUrl.origin;
  const pathWithQuery = `${parsedUrl.pathname}${parsedUrl.search}`;

  let cached = robotsCache.get(origin);
  if (!cached) {
    let rules = { allow: [], disallow: [], crawlDelayMs: 0 };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`${origin}/robots.txt`, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': VNSAVINGPRO_BOT_UA },
      });
      if (res.ok) {
        const text = await res.text();
        rules = parseRobotsTxt(text, userAgent);
      }
    } catch {
      // If robots.txt is absent or unreachable, default to allowed with standard throttle
    } finally {
      clearTimeout(timer);
    }
    cached = { loadedAt: Date.now(), rules };
    robotsCache.set(origin, cached);
  }

  return {
    allowed: isPathAllowedByRobots(pathWithQuery, cached.rules),
    crawlDelayMs: cached.rules.crawlDelayMs || 0,
    rules: cached.rules,
  };
}

async function waitForHostSlot(hostname, requiredDelayMs) {
  if (requiredDelayMs <= 0) {
    hostLastRequestAt.set(hostname, Date.now());
    return;
  }
  const prev = hostLastRequestAt.get(hostname) || 0;
  const elapsed = Date.now() - prev;
  if (prev > 0 && elapsed < requiredDelayMs) {
    await new Promise((resolve) => setTimeout(resolve, requiredDelayMs - elapsed));
  }
  hostLastRequestAt.set(hostname, Date.now());
}

/**
 * Politely fetch public HTML/JSON with robots.txt verification, transparent Bot User-Agent,
 * per-host rate throttling, and bounded retries for transient errors.
 */
export async function politeFetch(
  url,
  {
    retries = 2,
    timeoutMs = 15_000,
    minDelayMs = DEFAULT_MIN_DELAY_MS,
    respectRobots = true,
    headers = {},
    fetchImpl = globalThis.fetch,
  } = {}
) {
  const parsedUrl = new URL(url);
  let crawlDelayMs = 0;

  if (respectRobots) {
    const robotsStatus = await checkRobotsAllowed(url, { fetchImpl });
    if (!robotsStatus.allowed) {
      throw new RobotsDisallowedError(url);
    }
    crawlDelayMs = robotsStatus.crawlDelayMs || 0;
  }

  const effectiveDelayMs = Math.max(Number(minDelayMs) || 0, crawlDelayMs);
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    await waitForHostSlot(parsedUrl.hostname, effectiveDelayMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': VNSAVINGPRO_BOT_UA,
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
          'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
          ...headers,
        },
      });
      clearTimeout(timer);

      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} ${res.statusText}`);
        err.status = res.status;
        if (res.status === 403 || res.status === 404) {
          throw err;
        }
        throw err;
      }

      const html = await res.text();
      return {
        html,
        finalUrl: res.url || url,
        status: res.status,
        headers: {
          xWpTotal: res.headers?.get?.('x-wp-total') || null,
          xWpTotalPages: res.headers?.get?.('x-wp-totalpages') || null,
          contentType: res.headers?.get?.('content-type') || null,
        },
      };
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof RobotsDisallowedError || err?.status === 403 || err?.status === 404) {
        throw err;
      }
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
      }
    }
  }

  throw lastError || new Error(`Failed to fetch ${url}`);
}

/**
 * Politely fetch binary/PDF attachments with robots.txt verification, transparent User-Agent,
 * per-host rate throttling, and strict maxBytes guard.
 */
export async function politeFetchBuffer(
  url,
  {
    retries = 1,
    timeoutMs = 15_000,
    minDelayMs = DEFAULT_MIN_DELAY_MS,
    respectRobots = true,
    maxBytes = 6 * 1024 * 1024,
    headers = {},
    fetchImpl = globalThis.fetch,
  } = {}
) {
  const parsedUrl = new URL(url);
  let crawlDelayMs = 0;

  if (respectRobots) {
    const robotsStatus = await checkRobotsAllowed(url, { fetchImpl });
    if (!robotsStatus.allowed) {
      throw new RobotsDisallowedError(url);
    }
    crawlDelayMs = robotsStatus.crawlDelayMs || 0;
  }

  const effectiveDelayMs = Math.max(Number(minDelayMs) || 0, crawlDelayMs);
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    await waitForHostSlot(parsedUrl.hostname, effectiveDelayMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': VNSAVINGPRO_BOT_UA,
          Accept: 'application/pdf,application/octet-stream,*/*;q=0.8',
          ...headers,
        },
      });
      clearTimeout(timer);

      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} ${res.statusText}`);
        err.status = res.status;
        throw err;
      }

      const contentLen = Number(res.headers?.get?.('content-length') || 0);
      if (contentLen > maxBytes) {
        const err = new Error(`Attachment exceeds maxBytes (${contentLen} > ${maxBytes})`);
        err.code = 'MAX_BYTES_EXCEEDED';
        throw err;
      }

      const arr = await res.arrayBuffer();
      const buffer = Buffer.from(arr);
      if (buffer.byteLength > maxBytes) {
        const err = new Error(`Attachment exceeds maxBytes (${buffer.byteLength} > ${maxBytes})`);
        err.code = 'MAX_BYTES_EXCEEDED';
        throw err;
      }

      return {
        buffer,
        finalUrl: res.url || url,
        status: res.status,
        contentType: res.headers?.get?.('content-type') || 'application/pdf',
        sizeBytes: buffer.byteLength,
      };
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof RobotsDisallowedError || err?.status === 403 || err?.status === 404 || err?.code === 'MAX_BYTES_EXCEEDED') {
        throw err;
      }
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
      }
    }
  }

  throw lastError || new Error(`Failed to fetch attachment ${url}`);
}
