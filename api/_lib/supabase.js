// ============================================================================
// Server-only Supabase client (backed by @supabase/server + PostgREST fetch)
// Runs strictly inside Vercel / Node serverless functions (`api/`).
// Supports both modern `sb_secret_`/`sb_publishable_` + JWKS keys and legacy keys.
// Gracefully falls back when SUPABASE_URL / keys are not configured yet.
// ============================================================================

import { withSupabase, createSupabaseContext } from '@supabase/server';
import {
  verifyCredentials,
  createAdminClient as createServerAdminClient,
  createContextClient as createServerContextClient,
} from '@supabase/server/core';

export { withSupabase, createSupabaseContext, createServerAdminClient, createServerContextClient };

const DEFAULT_TIMEOUT_MS = 3500;

function sanitizeEnvKey(raw) {
  const val = String(raw || '').trim();
  if (!val || val.includes('your-') || val.includes('•')) {
    return '';
  }
  return val;
}

function isOpaqueSupabaseKey(key) {
  return /^sb_(?:secret|publishable)_/i.test(String(key || '').trim());
}

function buildSupabaseAuthHeaders(apiKey) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) return {};
  return isOpaqueSupabaseKey(cleanKey)
    ? { apikey: cleanKey }
    : { apikey: cleanKey, Authorization: `Bearer ${cleanKey}` };
}

export function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const secretKey =
    sanitizeEnvKey(process.env.SUPABASE_SECRET_KEY) ||
    sanitizeEnvKey(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const publishableKey =
    sanitizeEnvKey(process.env.SUPABASE_PUBLISHABLE_KEY) ||
    sanitizeEnvKey(process.env.SUPABASE_ANON_KEY);
  const apiKey = secretKey || publishableKey;
  const rawJwksUrl = String(process.env.SUPABASE_JWKS_URL || '').trim();
  const jwksUrl = rawJwksUrl || (url ? `${url}/auth/v1/.well-known/jwks.json` : '');

  return {
    url,
    apiKey,
    secretKey,
    publishableKey,
    jwksUrl,
    hasServiceRole: Boolean(secretKey),
    isOpaqueSecretKey: /^sb_secret_/i.test(apiKey),
  };
}

export function isSupabaseConfigured() {
  const { url, apiKey } = getSupabaseConfig();
  return Boolean(
    url &&
      apiKey &&
      /^https?:\/\/[a-z0-9.-]+/i.test(url) &&
      !url.includes('your-project-id') &&
      !apiKey.includes('your-')
  );
}

async function sbFetch(pathWithQuery, { method = 'GET', body, headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const { url, apiKey } = getSupabaseConfig();
  if (!isSupabaseConfigured()) {
    return { ok: false, status: 0, data: null, error: 'Supabase not configured' };
  }

  try {
    const endpoint = `${url}/rest/v1/${String(pathWithQuery).replace(/^\/+/, '')}`;
    const res = await fetch(endpoint, {
      method,
      headers: {
        ...buildSupabaseAuthHeaders(apiKey),
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined,
    });

    const text = await res.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: typeof parsed === 'object' && parsed?.message ? parsed.message : `Supabase HTTP ${res.status}`,
      };
    }

    return { ok: true, status: res.status, data: parsed, error: null };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err?.message || 'Supabase request failed',
    };
  }
}

export async function sbSelect(table, queryString = '') {
  const path = queryString ? `${table}?${queryString}` : table;
  return sbFetch(path, { method: 'GET' });
}

export async function sbInsert(table, rowOrRows, { returning = false } = {}) {
  return sbFetch(table, {
    method: 'POST',
    headers: {
      Prefer: `return=${returning ? 'representation' : 'minimal'}`,
    },
    body: rowOrRows,
  });
}

export async function sbUpsert(table, rowOrRows, onConflictColumn) {
  const path = onConflictColumn ? `${table}?on_conflict=${encodeURIComponent(onConflictColumn)}` : table;
  return sbFetch(path, {
    method: 'POST',
    headers: {
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: rowOrRows,
  });
}

export async function sbDelete(table, queryString = '') {
  const path = queryString ? `${table}?${queryString}` : table;
  return sbFetch(path, { method: 'DELETE' });
}

export async function sbPatch(table, queryString, patchFields) {
  const path = queryString ? `${table}?${queryString}` : table;
  return sbFetch(path, {
    method: 'PATCH',
    headers: {
      Prefer: 'return=representation',
    },
    body: patchFields,
  });
}

export async function sbRpc(fnName, params = {}) {
  return sbFetch(`rpc/${encodeURIComponent(fnName)}`, {
    method: 'POST',
    body: params,
  });
}

export async function getUserFromBearerToken(req) {
  const authHeader = String(req?.headers?.authorization || '').trim();
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return { ok: false, user: null };
  }
  const token = authHeader.slice(7).trim();
  if (!token || token.length < 20 || token.startsWith('sb_') || !isSupabaseConfigured()) {
    return { ok: false, user: null };
  }

  const { url, apiKey, publishableKey, jwksUrl } = getSupabaseConfig();

  // Fast asymmetric JWKS verification via @supabase/server/core when JWKS URL is configured
  if (jwksUrl && /^https:\/\//i.test(jwksUrl)) {
    try {
      const { data: verified, error } = await verifyCredentials(
        { token, apikey: null },
        {
          auth: 'user',
          env: {
            url,
            jwks: new URL(jwksUrl),
          },
        }
      );
      if (!error && verified?.userClaims?.id) {
        return {
          ok: true,
          user: {
            id: verified.userClaims.id,
            email: verified.userClaims.email || '',
            role: verified.userClaims.role || 'authenticated',
            app_metadata: verified.userClaims.appMetadata || {},
            user_metadata: verified.userClaims.userMetadata || {},
          },
        };
      }
    } catch {
      // Fall back to GoTrue /auth/v1/user lookup for HS256 tokens or offline JWKS
    }
  }

  try {
    const res = await fetch(`${url}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: publishableKey || apiKey,
        Authorization: `Bearer ${token}`,
      },
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(DEFAULT_TIMEOUT_MS) : undefined,
    });
    if (!res.ok) {
      return { ok: false, user: null };
    }
    const user = await res.json();
    if (!user?.id) {
      return { ok: false, user: null };
    }
    return { ok: true, user };
  } catch {
    return { ok: false, user: null };
  }
}

/** Delete an auth user completely using the server-only secret/service_role Auth Admin API (Right to Erasure). */
export async function sbAdminDeleteUser(userId) {
  const cleanId = String(userId || '').trim();
  if (!cleanId) {
    return { ok: false, status: 400, error: 'Missing userId' };
  }
  const { url, apiKey, hasServiceRole } = getSupabaseConfig();
  if (!isSupabaseConfigured() || !hasServiceRole) {
    return { ok: false, status: 500, error: 'Supabase secret/service_role key not configured' };
  }

  try {
    const endpoint = `${url}/auth/v1/admin/users/${encodeURIComponent(cleanId)}`;
    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: buildSupabaseAuthHeaders(apiKey),
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined,
    });

    const text = await res.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: typeof parsed === 'object' && parsed?.message ? parsed.message : `Supabase Auth HTTP ${res.status}`,
      };
    }

    return { ok: true, status: res.status, error: null };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err?.message || 'Supabase Auth admin delete failed',
    };
  }
}
