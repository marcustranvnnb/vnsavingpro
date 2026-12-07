import { randomBytes } from 'node:crypto';
import { isResendConfigured, sendNewsletterWelcomeEmail } from './resend.js';
import { sbPatch, sbUpsert } from './supabase.js';

export const ALLOWED_NEWSLETTER_TOPICS = ['blog', 'rates', 'assets'];
const ALLOWED_LANGS = new Set(['vi', 'en', 'ja']);
const ALLOWED_SOURCES = new Set(['blog', 'assets', 'home', 'rates']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const memorySubscribers = new Map();

export function normalizeNewsletterEmail(raw) {
  const email = String(raw || '').trim().toLowerCase().slice(0, 160);
  if (!email || !EMAIL_REGEX.test(email)) return '';
  return email;
}

export function sanitizeNewsletterTopics(topics) {
  const arr = Array.isArray(topics) ? topics : [];
  const filtered = Array.from(
    new Set(
      arr
        .map((t) => String(t || '').trim().toLowerCase())
        .filter((t) => ALLOWED_NEWSLETTER_TOPICS.includes(t))
    )
  );
  return filtered.length > 0 ? filtered : [...ALLOWED_NEWSLETTER_TOPICS];
}

/**
 * Subscribe or reactivate an email address under Law 91/2025/QH15 explicit opt-in consent.
 */
export async function subscribeNewsletter(
  { email: rawEmail, topics: rawTopics, lang = 'vi', source = 'blog', consentAccepted = false } = {},
  { supabaseConnected = false, sendWelcomeEmail = sendNewsletterWelcomeEmail } = {}
) {
  const email = normalizeNewsletterEmail(rawEmail);
  if (!email) {
    return {
      ok: false,
      status: 400,
      error: 'Email không hợp lệ. Vui lòng kiểm tra lại.',
    };
  }
  if (consentAccepted !== true) {
    return {
      ok: false,
      status: 400,
      error: 'Vui lòng đánh dấu đồng ý nhận bản tin theo Luật 91/2025/QH15.',
    };
  }

  const topics = sanitizeNewsletterTopics(rawTopics);
  const safeLang = ALLOWED_LANGS.has(lang) ? lang : 'vi';
  const safeSource = ALLOWED_SOURCES.has(String(source || '').toLowerCase())
    ? String(source).toLowerCase()
    : 'blog';

  const existingMem = memorySubscribers.get(email);
  const unsubscribeToken = existingMem?.unsubscribeToken || randomBytes(18).toString('hex');
  const nowIso = new Date().toISOString();

  let welcomeEmailSent = false;
  if (isResendConfigured() && typeof sendWelcomeEmail === 'function') {
    try {
      const mailRes = await sendWelcomeEmail({ email, topics, lang: safeLang, unsubscribeToken });
      welcomeEmailSent = Boolean(mailRes?.ok);
    } catch {
      welcomeEmailSent = false;
    }
  }

  const memRecord = {
    email,
    topics,
    lang: safeLang,
    status: 'active',
    source: safeSource,
    consentAcceptedAt: nowIso,
    unsubscribeToken,
    welcomeSentAt: welcomeEmailSent ? nowIso : existingMem?.welcomeSentAt || null,
    updatedAt: nowIso,
  };
  memorySubscribers.set(email, memRecord);

  let storage = 'memory';
  if (supabaseConnected) {
    const dbRes = await sbUpsert(
      'newsletter_subscribers',
      {
        email,
        topics,
        lang: safeLang,
        status: 'active',
        source: safeSource,
        consent_accepted_at: nowIso,
        unsubscribe_token: unsubscribeToken,
        welcome_sent_at: welcomeEmailSent ? nowIso : null,
        updated_at: nowIso,
      },
      'email'
    );
    if (dbRes.ok) {
      storage = 'supabase';
    }
  }

  return {
    ok: true,
    status: 200,
    email,
    topics,
    lang: safeLang,
    storage,
    welcomeEmailSent,
    unsubscribeToken,
  };
}

/**
 * Opt out / unsubscribe an email address from future newsletter digests.
 */
export async function unsubscribeNewsletter(
  { email: rawEmail, token = '' } = {},
  { supabaseConnected = false } = {}
) {
  const email = normalizeNewsletterEmail(rawEmail);
  if (!email) {
    return {
      ok: false,
      status: 400,
      error: 'Email không hợp lệ.',
    };
  }

  const nowIso = new Date().toISOString();
  const cleanToken = String(token || '').trim();
  const existingMem = memorySubscribers.get(email);
  if (existingMem) {
    memorySubscribers.set(email, {
      ...existingMem,
      status: 'unsubscribed',
      updatedAt: nowIso,
    });
  } else {
    memorySubscribers.set(email, {
      email,
      status: 'unsubscribed',
      unsubscribeToken: cleanToken,
      updatedAt: nowIso,
    });
  }

  let storage = 'memory';
  if (supabaseConnected) {
    const filter = cleanToken
      ? `email=eq.${encodeURIComponent(email)}&unsubscribe_token=eq.${encodeURIComponent(cleanToken)}`
      : `email=eq.${encodeURIComponent(email)}`;
    const patchRes = await sbPatch('newsletter_subscribers', filter, {
      status: 'unsubscribed',
      updated_at: nowIso,
    });
    if (patchRes.ok) {
      storage = 'supabase';
    }
  }

  return {
    ok: true,
    status: 200,
    email,
    statusText: 'unsubscribed',
    storage,
  };
}
