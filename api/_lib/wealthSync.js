import { sbPatch, sbSelect, sbUpsert } from './supabase.js';

export const MAX_WEALTH_STATE_BYTES = 65_536; // 64KB UTF-8 payload cap
const MAX_ARRAY_ITEMS = 60;

export const WEALTH_FIELD_SPECS = [
  { apiKey: 'wealthTrees', dbCol: 'wealth_trees', type: 'array' },
  { apiKey: 'islandConfig', dbCol: 'island_config', type: 'object' },
  { apiKey: 'activePassbooks', dbCol: 'active_passbooks', type: 'array' },
  { apiKey: 'passbookArchive', dbCol: 'passbook_archive', type: 'array' },
  { apiKey: 'fxPortfolio', dbCol: 'fx_portfolio', type: 'object' },
  { apiKey: 'goldPortfolio', dbCol: 'gold_portfolio', type: 'object' },
  { apiKey: 'goalBuckets', dbCol: 'goal_buckets', type: 'array' },
  { apiKey: 'streakState', dbCol: 'streak_state', type: 'object' },
  { apiKey: 'questState', dbCol: 'quest_state', type: 'object' },
];

const memoryWealthStates = new Map();

function isPlainObj(val) {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function buildEmptyWealthState() {
  const out = {};
  for (const spec of WEALTH_FIELD_SPECS) {
    out[spec.apiKey] = spec.type === 'array' ? [] : {};
  }
  return out;
}

export function stripUnsafeKeys(value) {
  try {
    const serialized = JSON.stringify(value, (key, val) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
      if (typeof val === 'number' && !Number.isFinite(val)) return null;
      if (typeof val === 'function' || typeof val === 'symbol') return undefined;
      return val;
    });
    if (serialized === undefined) return undefined;
    return JSON.parse(serialized);
  } catch {
    return undefined;
  }
}

export function estimateByteSize(obj) {
  try {
    return Buffer.byteLength(JSON.stringify(obj), 'utf8');
  } catch {
    return MAX_WEALTH_STATE_BYTES + 1;
  }
}

export function sanitizeWealthPatch(body = {}) {
  if (!isPlainObj(body)) {
    return { ok: false, status: 400, error: 'Payload đồng bộ không hợp lệ.' };
  }

  const patch = {};
  let suppliedCount = 0;

  for (const spec of WEALTH_FIELD_SPECS) {
    if (body[spec.apiKey] === undefined) continue;
    const raw = body[spec.apiKey];

    if (spec.type === 'array' && !Array.isArray(raw)) {
      return { ok: false, status: 400, error: `Trường ${spec.apiKey} phải là danh sách (array).` };
    }
    if (spec.type === 'object' && !isPlainObj(raw)) {
      return { ok: false, status: 400, error: `Trường ${spec.apiKey} phải là đối tượng (object).` };
    }

    const bounded = spec.type === 'array' ? raw.slice(0, MAX_ARRAY_ITEMS) : raw;
    const cleaned = stripUnsafeKeys(bounded);
    if (
      cleaned === undefined ||
      (spec.type === 'array' && !Array.isArray(cleaned)) ||
      (spec.type === 'object' && !isPlainObj(cleaned))
    ) {
      return { ok: false, status: 400, error: `Trường ${spec.apiKey} chứa dữ liệu không hợp lệ.` };
    }

    patch[spec.apiKey] = cleaned;
    suppliedCount++;
  }

  if (suppliedCount === 0) {
    return { ok: false, status: 400, error: 'Thiếu dữ liệu đồng bộ hợp lệ.' };
  }

  return { ok: true, patch };
}

function rowToClientState(row) {
  const base = buildEmptyWealthState();
  if (!row || typeof row !== 'object') return base;
  for (const spec of WEALTH_FIELD_SPECS) {
    const val = row[spec.dbCol];
    if (spec.type === 'array') {
      base[spec.apiKey] = Array.isArray(val) ? val : [];
    } else {
      base[spec.apiKey] = isPlainObj(val) ? val : {};
    }
  }
  return base;
}

function clientStateToDbColumns(state) {
  const cols = {};
  for (const spec of WEALTH_FIELD_SPECS) {
    if (spec.type === 'array') {
      cols[spec.dbCol] = Array.isArray(state[spec.apiKey]) ? state[spec.apiKey] : [];
    } else {
      cols[spec.dbCol] = isPlainObj(state[spec.apiKey]) ? state[spec.apiKey] : {};
    }
  }
  return cols;
}

export function clearMemoryWealthState(userId) {
  if (userId) {
    memoryWealthStates.delete(String(userId));
  }
}

export async function getWealthSyncState(userId, supabaseConnected) {
  if (supabaseConnected) {
    const res = await sbSelect('user_wealth_state', `user_id=eq.${encodeURIComponent(userId)}&limit=1`);
    if (res.ok && Array.isArray(res.data)) {
      const row = res.data[0];
      if (!row) {
        return {
          state: buildEmptyWealthState(),
          syncVersion: 0,
          updatedAt: null,
          storage: 'supabase',
          exists: false,
        };
      }
      return {
        state: rowToClientState(row),
        syncVersion: Math.max(1, Number(row.sync_version) || 1),
        updatedAt: row.updated_at || null,
        storage: 'supabase',
        exists: true,
      };
    }
  }

  const mem = memoryWealthStates.get(userId);
  if (!mem) {
    return {
      state: buildEmptyWealthState(),
      syncVersion: 0,
      updatedAt: null,
      storage: 'memory',
      exists: false,
    };
  }
  return {
    state: { ...buildEmptyWealthState(), ...mem.state },
    syncVersion: mem.syncVersion,
    updatedAt: mem.updatedAt,
    storage: 'memory',
    exists: true,
  };
}

export async function syncWealthState(userId, body = {}, { supabaseConnected = false, nowIso = new Date().toISOString() } = {}) {
  const sanitized = sanitizeWealthPatch(body);
  if (!sanitized.ok) {
    return sanitized;
  }

  const current = await getWealthSyncState(userId, supabaseConnected);
  const currentVersion = Number(current.syncVersion) || 0;
  const forceOverwrite = Boolean(body.forceOverwrite);

  if (body.expectedVersion !== undefined && body.expectedVersion !== null && !forceOverwrite) {
    const expected = Number(body.expectedVersion);
    if (!Number.isInteger(expected) || expected < 0) {
      return { ok: false, status: 400, error: 'expectedVersion không hợp lệ.' };
    }
    if (expected !== currentVersion) {
      return {
        ok: false,
        status: 409,
        conflict: true,
        error: 'Dữ liệu Cloud vừa được cập nhật từ thiết bị khác.',
        serverState: current.state,
        syncVersion: currentVersion,
        updatedAt: current.updatedAt,
      };
    }
  }

  const mergedState = {
    ...current.state,
    ...sanitized.patch,
  };

  if (estimateByteSize(mergedState) > MAX_WEALTH_STATE_BYTES) {
    return {
      ok: false,
      status: 413,
      error: 'Dữ liệu đồng bộ vượt quá giới hạn 64KB.',
    };
  }

  const nextVersion = currentVersion + 1;
  const dbCols = clientStateToDbColumns(mergedState);
  const dbRow = {
    ...dbCols,
    sync_version: nextVersion,
    updated_at: nowIso,
  };

  let persistedStorage = 'memory';

  if (supabaseConnected) {
    if (!current.exists) {
      const upRes = await sbUpsert(
        'user_wealth_state',
        {
          user_id: userId,
          ...dbRow,
          created_at: nowIso,
        },
        'user_id'
      );
      if (upRes.ok && Array.isArray(upRes.data) && upRes.data[0]) {
        const savedRow = upRes.data[0];
        const savedState = rowToClientState(savedRow);
        const savedVersion = Number(savedRow.sync_version) || nextVersion;
        const savedUpdatedAt = savedRow.updated_at || nowIso;
        memoryWealthStates.set(userId, { state: savedState, syncVersion: savedVersion, updatedAt: savedUpdatedAt });
        return {
          ok: true,
          status: 200,
          state: savedState,
          syncVersion: savedVersion,
          updatedAt: savedUpdatedAt,
          storage: 'supabase',
        };
      }
    } else if (forceOverwrite) {
      const patchRes = await sbPatch('user_wealth_state', `user_id=eq.${encodeURIComponent(userId)}`, dbRow);
      if (patchRes.ok && Array.isArray(patchRes.data) && patchRes.data[0]) {
        const savedRow = patchRes.data[0];
        const savedState = rowToClientState(savedRow);
        const savedVersion = Number(savedRow.sync_version) || nextVersion;
        const savedUpdatedAt = savedRow.updated_at || nowIso;
        memoryWealthStates.set(userId, { state: savedState, syncVersion: savedVersion, updatedAt: savedUpdatedAt });
        return {
          ok: true,
          status: 200,
          state: savedState,
          syncVersion: savedVersion,
          updatedAt: savedUpdatedAt,
          storage: 'supabase',
        };
      }
    } else {
      const patchRes = await sbPatch(
        'user_wealth_state',
        `user_id=eq.${encodeURIComponent(userId)}&sync_version=eq.${currentVersion}`,
        dbRow
      );
      if (patchRes.ok && Array.isArray(patchRes.data)) {
        if (patchRes.data.length === 0) {
          const latest = await getWealthSyncState(userId, true);
          return {
            ok: false,
            status: 409,
            conflict: true,
            error: 'Dữ liệu Cloud vừa được cập nhật từ thiết bị khác.',
            serverState: latest.state,
            syncVersion: latest.syncVersion,
            updatedAt: latest.updatedAt,
          };
        }
        const savedRow = patchRes.data[0];
        const savedState = rowToClientState(savedRow);
        const savedVersion = Number(savedRow.sync_version) || nextVersion;
        const savedUpdatedAt = savedRow.updated_at || nowIso;
        memoryWealthStates.set(userId, { state: savedState, syncVersion: savedVersion, updatedAt: savedUpdatedAt });
        return {
          ok: true,
          status: 200,
          state: savedState,
          syncVersion: savedVersion,
          updatedAt: savedUpdatedAt,
          storage: 'supabase',
        };
      }
    }
  }

  memoryWealthStates.set(userId, {
    state: mergedState,
    syncVersion: nextVersion,
    updatedAt: nowIso,
  });

  return {
    ok: true,
    status: 200,
    state: mergedState,
    syncVersion: nextVersion,
    updatedAt: nowIso,
    storage: persistedStorage,
  };
}
