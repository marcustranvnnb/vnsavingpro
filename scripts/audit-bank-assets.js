import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  AMC_REGISTRY,
  containsResidualPii,
  isAllowedAmcUrl,
  isNonAssetVendorNotice,
  validateBankAssetsPayload,
} from './_lib/assetPiiScrubber.js';

const RAW_HTML_TAG_RE = /<[a-z/!][^>]*>/i;
const NUMERIC_HTML_ENTITY_RE = /&#\d+;|&#x[0-9a-f]+;/i;
const COPYRIGHTED_LOGO_RE = /(?:bidv|agribank|vietinbank|mbamc|vcb|vpbank|cake|timo|tnex|liobank).*\.(?:png|jpe?g|svg|webp)$/i;
const DECREE_13_RE = /13\/2023\/N[ĐD]-CP/i;

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

/**
 * Audit the bank-assets JSON payload against Law 91/2025/QH15 zero-PII,
 * Law 37/2024/QH15 disclosure, and strict 4-AMC HTTPS domain allowlist rules.
 */
export function auditBankAssetsPayload(payload) {
  const errors = [];
  const baseValidation = validateBankAssetsPayload(payload);
  if (!baseValidation.ok) {
    errors.push(...baseValidation.errors);
  }

  const disclaimer = String(payload?.disclaimer || '');
  if (!disclaimer.includes('37/2024/QH15')) {
    errors.push('Payload disclaimer must reference Law 37/2024/QH15');
  }
  if (!disclaimer.includes('91/2025/QH15')) {
    errors.push('Payload disclaimer must reference Law 91/2025/QH15');
  }
  if (!payload?.updatedAt || Number.isNaN(Date.parse(payload.updatedAt))) {
    errors.push(`Invalid or missing updatedAt timestamp: ${payload?.updatedAt}`);
  }

  for (const bankId of Object.keys(AMC_REGISTRY)) {
    const portalUrl = payload?.sources?.[bankId]?.portalUrl;
    if (!isAllowedAmcUrl(portalUrl, bankId)) {
      errors.push(`sources.${bankId}.portalUrl failed 4-AMC allowlist: ${portalUrl}`);
    }
  }

  const countsByBank = { bamc: 0, agribankamc: 0, vietinbankamc: 0, mbamc: 0 };
  const seenIds = new Set();
  const seenUrls = new Set();

  let allowlistedUrlCount = 0;
  let activeCount = 0;
  let closedCount = 0;
  let withPdfCount = 0;
  let withPublishedDateCount = 0;
  let piiViolations = 0;
  let vendorNoticeViolations = 0;
  let duplicateViolations = 0;
  let htmlLeakViolations = 0;

  const items = Array.isArray(payload?.items) ? payload.items : [];
  items.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      errors.push(`items[${idx}] is not an object`);
      return;
    }

    if (item.status === 'LIQUIDATED' || item.status === 'REMOVED_AT_SOURCE') {
      closedCount++;
    } else {
      activeCount++;
    }

    if (countsByBank[item.bankId] !== undefined) {
      countsByBank[item.bankId]++;
    }

    if (isAllowedAmcUrl(item.sourceUrl, item.bankId)) {
      allowlistedUrlCount++;
    } else {
      errors.push(`items[${idx}] (${item.id}) non-allowlisted HTTPS AMC URL: ${item.sourceUrl}`);
    }

    const piiFields = [
      ['title', item.title],
      ['summary', item.summary],
      ['pdfExcerpt', item.pdfExcerpt],
      ['province', item.province],
      ['bankName', item.bankName],
      ['shortBankName', item.shortBankName],
    ];
    for (const [fieldName, value] of piiFields) {
      if (!value) continue;
      const check = containsResidualPii(value);
      if (check.hasPii) {
        piiViolations++;
        errors.push(`items[${idx}] (${item.id}) residual PII (${(check.matches || []).join(',')}) in ${fieldName}`);
      }
    }

    if (item.publishedDate) {
      withPublishedDateCount++;
    }
    if (Array.isArray(item.pdfAttachments) && item.pdfAttachments.length > 0) {
      withPdfCount++;
      item.pdfAttachments.forEach((pdf, pIdx) => {
        if (!pdf || !isAllowedAmcUrl(pdf.url, item.bankId)) {
          errors.push(`items[${idx}] (${item.id}) pdfAttachments[${pIdx}] disallowed URL: ${pdf?.url}`);
        }
        if (pdf?.excerpt && containsResidualPii(pdf.excerpt).hasPii) {
          piiViolations++;
          errors.push(`items[${idx}] (${item.id}) pdfAttachments[${pIdx}] residual PII in excerpt`);
        }
      });
    }

    if (isNonAssetVendorNotice(item.title)) {
      vendorNoticeViolations++;
      errors.push(`items[${idx}] (${item.id}) is a prohibited non-asset vendor/recruitment notice`);
    }

    if (seenIds.has(item.id)) {
      duplicateViolations++;
      errors.push(`items[${idx}] duplicate id: ${item.id}`);
    } else if (item.id) {
      seenIds.add(item.id);
    }

    if (seenUrls.has(item.sourceUrl)) {
      duplicateViolations++;
      errors.push(`items[${idx}] duplicate sourceUrl: ${item.sourceUrl}`);
    } else if (item.sourceUrl) {
      seenUrls.add(item.sourceUrl);
    }

    for (const [fieldName, value] of [['title', item.title], ['summary', item.summary]]) {
      const text = String(value || '');
      if (RAW_HTML_TAG_RE.test(text) || NUMERIC_HTML_ENTITY_RE.test(text)) {
        htmlLeakViolations++;
        errors.push(`items[${idx}] (${item.id}) raw HTML tag or numeric entity leak in ${fieldName}`);
      }
    }
  });

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      itemCount: items.length,
      activeCount,
      closedCount,
      withPdfCount,
      withPublishedDateCount,
      countsByBank,
      allowlistedUrlCount,
      piiViolations,
      vendorNoticeViolations,
      duplicateViolations,
      htmlLeakViolations,
    },
  };
}

/**
 * Audit runtime source files and public/ assets for Legal L1–L4 guarantees:
 * Zero UGC on /assets, safe outbound anchors, zero copyrighted bank logos,
 * zero outdated Decree 13/2023 citations in runtime code, and <= 12 Vercel functions.
 */
export function auditBankAssetsSourceFiles(rootDir = process.cwd()) {
  const errors = [];
  let ugcViolations = 0;

  const bankAssetsPage = path.join(rootDir, 'src', 'pages', 'BankAssets.jsx');
  if (!fs.existsSync(bankAssetsPage)) {
    errors.push('Missing src/pages/BankAssets.jsx');
  } else {
    const src = fs.readFileSync(bankAssetsPage, 'utf8');
    if (!src.includes('isSafeAmcUrl')) {
      errors.push('src/pages/BankAssets.jsx missing isSafeAmcUrl guard');
    }
    if (!src.includes('rel="noopener noreferrer"')) {
      errors.push('src/pages/BankAssets.jsx missing rel="noopener noreferrer" outbound link protection');
    }
    if (!src.includes('LAW_37_2024_CHECKLIST_ITEMS')) {
      errors.push('src/pages/BankAssets.jsx missing LAW_37_2024_CHECKLIST_ITEMS checklist');
    }
    if (/<textarea\b/i.test(src)) {
      ugcViolations++;
      errors.push('src/pages/BankAssets.jsx contains prohibited <textarea> UGC input (Decree 147/2024/ND-CP)');
    }
  }

  const publicFiles = walkFiles(path.join(rootDir, 'public'));
  let copyrightedLogoMatches = 0;
  for (const filePath of publicFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    if (COPYRIGHTED_LOGO_RE.test(path.basename(filePath))) {
      copyrightedLogoMatches++;
      errors.push(`Potential copyrighted bank logo asset in public/: ${rel}`);
    }
  }

  const runtimeFiles = [
    ...walkFiles(path.join(rootDir, 'src')),
    ...walkFiles(path.join(rootDir, 'api')),
  ].filter((f) => /\.(?:js|jsx)$/i.test(f));

  let decree13Matches = 0;
  for (const filePath of runtimeFiles) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (filePath.endsWith(`${path.sep}tools.js`) || filePath.endsWith('/tools.js')) {
      // Allow historical release-note copy in VERSION_HIGHLIGHTS / HIGHLIGHTS_I18N while still auditing active tool descriptions
      content = content
        .replace(/export const VERSION_HIGHLIGHTS = \[[\s\S]*?\n\];/, '')
        .replace(/const HIGHLIGHTS_I18N = \{[\s\S]*?\n\};/, '');
    }
    if (DECREE_13_RE.test(content)) {
      decree13Matches++;
      errors.push(`Outdated Decree 13/2023 citation in runtime file: ${path.relative(rootDir, filePath)}`);
    }
  }

  const apiDir = path.join(rootDir, 'api');
  const apiCronDir = path.join(apiDir, 'cron');
  const topFuncs = fs.existsSync(apiDir)
    ? fs.readdirSync(apiDir, { withFileTypes: true }).filter((d) => d.isFile() && d.name.endsWith('.js'))
    : [];
  const cronFuncs = fs.existsSync(apiCronDir)
    ? fs.readdirSync(apiCronDir, { withFileTypes: true }).filter((d) => d.isFile() && d.name.endsWith('.js'))
    : [];
  const vercelFunctionCount = topFuncs.length + cronFuncs.length;
  if (vercelFunctionCount > 12) {
    errors.push(`Vercel Free-Tier Serverless Function limit exceeded: ${vercelFunctionCount} / 12`);
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      vercelFunctionCount,
      decree13Matches,
      copyrightedLogoMatches,
      ugcViolations,
    },
  };
}

function main() {
  const rootDir = process.cwd();
  const dataPath = path.join(rootDir, 'src', 'data', 'scraped', 'bank-assets.json');
  const payload = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const payloadAudit = auditBankAssetsPayload(payload);
  const sourceAudit = auditBankAssetsSourceFiles(rootDir);
  const allErrors = [...payloadAudit.errors, ...sourceAudit.errors];

  if (allErrors.length > 0) {
    console.error('❌ Legal L4 & 4-AMC Allowlist Audit Gate FAILED:');
    for (const err of allErrors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const summary = {
    ...payloadAudit.stats,
    ...sourceAudit.stats,
  };
  console.log(`✔ AUDIT_BANK_ASSETS_PASSED ${JSON.stringify(summary)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
