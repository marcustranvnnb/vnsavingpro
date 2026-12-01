import { cryptoStorage, isPlainObject } from './cryptoStorage.js';

export const WEALTH_CLOUD_HYDRATED_EVENT = 'vnsaving:wealth-cloud-hydrated';
export const WEALTH_SYNC_STATUS_EVENT = 'vnsaving:wealth-sync-status';

export const WEALTH_STORAGE_KEY_MAP = {
  wealthTrees: { storageKey: 'WEALTH_TREES_STATE', defaultValue: [] },
  islandConfig: { storageKey: 'ISLAND_CONFIG_STATE', defaultValue: {} },
  activePassbooks: { storageKey: 'ACTIVE_PASSBOOKS_STATE', defaultValue: [] },
  passbookArchive: { storageKey: 'PASSBOOK_ARCHIVE_STATE', defaultValue: [] },
  fxPortfolio: { storageKey: 'FX_PORTFOLIO_STATE', defaultValue: {} },
  goldPortfolio: { storageKey: 'GOLD_PORTFOLIO_STATE', defaultValue: {} },
  goalBuckets: { storageKey: 'GOAL_BUCKETS_STATE', defaultValue: [] },
  streakState: { storageKey: 'STREAK_STATE', defaultValue: {} },
  questState: { storageKey: 'QUEST_STATE', defaultValue: {} },
};

let syncMeta = {
  status: 'idle', // 'idle' | 'syncing' | 'synced' | 'conflict' | 'offline' | 'error'
  syncVersion: null,
  lastSyncedAt: null,
  lastError: '',
  conflictServerState: null,
};

let debounceTimer = null;
let pendingPatch = {};

function emitWindowEvent(name, detail) {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    const EventCtor = typeof CustomEvent === 'function' ? CustomEvent : null;
    if (EventCtor) {
      window.dispatchEvent(new EventCtor(name, { detail }));
    }
  } catch {
    // Ignore non-DOM environment errors
  }
}

function updateSyncMeta(patch) {
  syncMeta = { ...syncMeta, ...patch };
  emitWindowEvent(WEALTH_SYNC_STATUS_EVENT, { ...syncMeta });
}

export function getSyncMeta() {
  return { ...syncMeta };
}

export function cancelScheduledWealthPush() {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  pendingPatch = {};
}

export function resetSyncMeta() {
  cancelScheduledWealthPush();
  updateSyncMeta({
    status: 'idle',
    syncVersion: null,
    lastSyncedAt: null,
    lastError: '',
    conflictServerState: null,
  });
}

export function readLocalWealthState() {
  const out = {};
  for (const [apiKey, cfg] of Object.entries(WEALTH_STORAGE_KEY_MAP)) {
    const loaded = cryptoStorage.load(cfg.storageKey, cfg.defaultValue);
    if (Array.isArray(cfg.defaultValue)) {
      out[apiKey] = Array.isArray(loaded) ? loaded : [];
    } else {
      out[apiKey] = isPlainObject(loaded) ? loaded : {};
    }
  }
  return out;
}

export function applyWealthStateLocally(state = {}) {
  if (!isPlainObject(state)) return readLocalWealthState();
  for (const [apiKey, cfg] of Object.entries(WEALTH_STORAGE_KEY_MAP)) {
    if (state[apiKey] === undefined) continue;
    if (Array.isArray(cfg.defaultValue) && Array.isArray(state[apiKey])) {
      cryptoStorage.save(cfg.storageKey, state[apiKey]);
    } else if (!Array.isArray(cfg.defaultValue) && isPlainObject(state[apiKey])) {
      cryptoStorage.save(cfg.storageKey, state[apiKey]);
    }
  }
  const hydrated = readLocalWealthState();
  emitWindowEvent(WEALTH_CLOUD_HYDRATED_EVENT, { state: hydrated });
  return hydrated;
}

function unionById(localArr = [], remoteArr = [], maxItems = 60, mergeItem = null) {
  const map = new Map();
  const ingest = (list, fromRemote) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!isPlainObject(item)) continue;
      const id = String(item.id || '').trim();
      if (!id) continue;
      if (!map.has(id)) {
        map.set(id, { ...item });
      } else if (mergeItem) {
        map.set(id, mergeItem(map.get(id), item, fromRemote));
      } else if (fromRemote) {
        map.set(id, { ...map.get(id), ...item });
      }
    }
  };
  ingest(localArr, false);
  ingest(remoteArr, true);
  return Array.from(map.values()).slice(0, maxItems);
}

function mergeSingleTree(a, b) {
  const checkIns = unionById(a.checkIns, b.checkIns, 60);
  const aCheckLen = Array.isArray(a.checkIns) ? a.checkIns.length : 0;
  const bCheckLen = Array.isArray(b.checkIns) ? b.checkIns.length : 0;
  const preferred = bCheckLen > aCheckLen ? b : a;
  return {
    ...preferred,
    mysteryUnlocked: Boolean(a.mysteryUnlocked || b.mysteryUnlocked),
    syncedPassbookIds: Array.from(
      new Set([
        ...(Array.isArray(a.syncedPassbookIds) ? a.syncedPassbookIds : []),
        ...(Array.isArray(b.syncedPassbookIds) ? b.syncedPassbookIds : []),
      ])
    ).slice(0, 40),
    checkIns,
  };
}

export function mergeWealthStates(local = {}, remote = {}) {
  const l = isPlainObject(local) ? local : {};
  const r = isPlainObject(remote) ? remote : {};

  const lIsland = isPlainObject(l.islandConfig) ? l.islandConfig : {};
  const rIsland = isPlainObject(r.islandConfig) ? r.islandConfig : {};
  const lTime = Date.parse(lIsland.updatedAt || '') || 0;
  const rTime = Date.parse(rIsland.updatedAt || '') || 0;
  const newerIsland = rTime >= lTime ? rIsland : lIsland;

  const mergedIslandConfig = {
    ...lIsland,
    ...rIsland,
    ...newerIsland,
    gardenName: newerIsland.gardenName || lIsland.gardenName || rIsland.gardenName || '',
    builtHouseLevel: Math.max(
      1,
      Math.min(
        5,
        Math.max(Number(lIsland.builtHouseLevel) || 1, Number(rIsland.builtHouseLevel) || 1)
      )
    ),
    unlockedDecor: Array.from(
      new Set([
        ...(Array.isArray(lIsland.unlockedDecor) ? lIsland.unlockedDecor : []),
        ...(Array.isArray(rIsland.unlockedDecor) ? rIsland.unlockedDecor : []),
      ])
    ).slice(0, 24),
  };

  const lFx = isPlainObject(l.fxPortfolio) ? l.fxPortfolio : {};
  const rFx = isPlainObject(r.fxPortfolio) ? r.fxPortfolio : {};
  const fxHoldingsMap = new Map();
  for (const h of [...(Array.isArray(lFx.holdings) ? lFx.holdings : []), ...(Array.isArray(rFx.holdings) ? rFx.holdings : [])]) {
    if (!isPlainObject(h) || !h.code) continue;
    const code = String(h.code).toUpperCase();
    fxHoldingsMap.set(code, { ...h, code });
  }
  const fxTargetsMap = new Map();
  for (const t of [...(Array.isArray(lFx.targetRates) ? lFx.targetRates : []), ...(Array.isArray(rFx.targetRates) ? rFx.targetRates : [])]) {
    if (!isPlainObject(t) || !t.code) continue;
    const code = String(t.code).toUpperCase();
    const dir = t.direction === 'below' ? 'below' : 'above';
    fxTargetsMap.set(`${code}:${dir}`, { ...t, code, direction: dir });
  }

  const lGold = isPlainObject(l.goldPortfolio) ? l.goldPortfolio : {};
  const rGold = isPlainObject(r.goldPortfolio) ? r.goldPortfolio : {};

  const lStreak = isPlainObject(l.streakState) ? l.streakState : {};
  const rStreak = isPlainObject(r.streakState) ? r.streakState : {};
  const activeMonths = Array.from(
    new Set([
      ...(Array.isArray(lStreak.activeMonths) ? lStreak.activeMonths : []),
      ...(Array.isArray(rStreak.activeMonths) ? rStreak.activeMonths : []),
    ])
  )
    .sort()
    .slice(-36);

  const lQuest = isPlainObject(l.questState) ? l.questState : {};
  const rQuest = isPlainObject(r.questState) ? r.questState : {};
  const lMonth = String(lQuest.monthKey || '');
  const rMonth = String(rQuest.monthKey || '');
  let mergedQuest = { ...(rMonth >= lMonth ? rQuest : lQuest) };
  if (lMonth && lMonth === rMonth) {
    mergedQuest = {
      ...mergedQuest,
      monthKey: lMonth,
      completedQuestIds: Array.from(
        new Set([...(lQuest.completedQuestIds || []), ...(rQuest.completedQuestIds || [])])
      ).slice(0, 20),
      claimedRewardIds: Array.from(
        new Set([...(lQuest.claimedRewardIds || []), ...(rQuest.claimedRewardIds || [])])
      ).slice(0, 20),
    };
  }

  return {
    wealthTrees: unionById(l.wealthTrees, r.wealthTrees, 30, mergeSingleTree),
    islandConfig: mergedIslandConfig,
    activePassbooks: unionById(l.activePassbooks, r.activePassbooks, 30),
    passbookArchive: unionById(l.passbookArchive, r.passbookArchive, 60),
    fxPortfolio: {
      ...lFx,
      ...rFx,
      holdings: Array.from(fxHoldingsMap.values()).slice(0, 20),
      targetRates: Array.from(fxTargetsMap.values()).slice(0, 12),
    },
    goldPortfolio: {
      ...lGold,
      ...rGold,
      holdings: unionById(lGold.holdings, rGold.holdings, 20),
    },
    goalBuckets: unionById(l.goalBuckets, r.goalBuckets, 5),
    streakState: {
      currentStreak: Math.max(Number(lStreak.currentStreak) || 0, Number(rStreak.currentStreak) || 0),
      longestStreak: Math.max(Number(lStreak.longestStreak) || 0, Number(rStreak.longestStreak) || 0),
      totalCheckIns: Math.max(Number(lStreak.totalCheckIns) || 0, Number(rStreak.totalCheckIns) || 0),
      activeMonths,
      lastActiveMonth: activeMonths[activeMonths.length - 1] || rStreak.lastActiveMonth || lStreak.lastActiveMonth || '',
    },
    questState: mergedQuest,
  };
}

export async function pullWealthState(token, { isDemo = false, fetchImpl = globalThis.fetch } = {}) {
  if (isDemo || !token) {
    return { ok: false, skipped: true, reason: isDemo ? 'demo' : 'unauthenticated' };
  }
  updateSyncMeta({ status: 'syncing', lastError: '' });
  try {
    const res = await fetchImpl('/api/ecosystem?resource=wealth_sync', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.ok) {
      updateSyncMeta({ status: 'error', lastError: json?.error || `HTTP ${res.status}` });
      return { ok: false, status: res.status, error: json?.error || 'Không thể tải dữ liệu Cloud.' };
    }
    updateSyncMeta({
      status: 'synced',
      syncVersion: Number(json.syncVersion ?? 0),
      lastSyncedAt: json.updatedAt || new Date().toISOString(),
      lastError: '',
      conflictServerState: null,
    });
    return {
      ok: true,
      state: json.state || {},
      syncVersion: Number(json.syncVersion ?? 0),
      updatedAt: json.updatedAt || null,
      storage: json.storage || 'supabase',
    };
  } catch (err) {
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    updateSyncMeta({
      status: isOffline ? 'offline' : 'error',
      lastError: err?.message || 'Network error',
    });
    return { ok: false, error: err?.message || 'Lỗi kết nối đồng bộ Cloud.' };
  }
}

export async function pushWealthState(
  token,
  patch = {},
  { expectedVersion, forceOverwrite = false, isDemo = false, fetchImpl = globalThis.fetch } = {}
) {
  if (isDemo || !token) {
    return { ok: false, skipped: true, reason: isDemo ? 'demo' : 'unauthenticated' };
  }
  const hasPayload = Object.keys(patch).some((k) => Object.prototype.hasOwnProperty.call(WEALTH_STORAGE_KEY_MAP, k));
  if (!hasPayload) {
    return { ok: false, skipped: true, reason: 'empty_patch' };
  }

  const versionToUse = expectedVersion !== undefined ? expectedVersion : syncMeta.syncVersion;
  updateSyncMeta({ status: 'syncing', lastError: '' });

  try {
    const res = await fetchImpl('/api/ecosystem', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: 'sync_wealth_state',
        ...patch,
        ...(versionToUse !== null && versionToUse !== undefined ? { expectedVersion: versionToUse } : {}),
        ...(forceOverwrite ? { forceOverwrite: true } : {}),
      }),
    });
    const json = await res.json().catch(() => ({}));

    if (res.status === 409 && json?.conflict) {
      updateSyncMeta({
        status: 'conflict',
        syncVersion: Number(json.syncVersion ?? syncMeta.syncVersion),
        conflictServerState: json.serverState || null,
        lastError: json.error || 'Sync conflict detected',
      });
      return {
        ok: false,
        status: 409,
        conflict: true,
        serverState: json.serverState || {},
        syncVersion: Number(json.syncVersion ?? 0),
        updatedAt: json.updatedAt || null,
        error: json.error || 'Dữ liệu Cloud vừa được cập nhật từ thiết bị khác.',
      };
    }

    if (!res.ok || !json?.ok) {
      updateSyncMeta({ status: 'error', lastError: json?.error || `HTTP ${res.status}` });
      return { ok: false, status: res.status, error: json?.error || 'Đồng bộ Cloud thất bại.' };
    }

    updateSyncMeta({
      status: 'synced',
      syncVersion: Number(json.syncVersion ?? 1),
      lastSyncedAt: json.updatedAt || new Date().toISOString(),
      lastError: '',
      conflictServerState: null,
    });
    return {
      ok: true,
      state: json.state || {},
      syncVersion: Number(json.syncVersion ?? 1),
      updatedAt: json.updatedAt || null,
      storage: json.storage || 'supabase',
    };
  } catch (err) {
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    updateSyncMeta({
      status: isOffline ? 'offline' : 'error',
      lastError: err?.message || 'Network error',
    });
    return { ok: false, error: err?.message || 'Lỗi kết nối khi đẩy dữ liệu Cloud.' };
  }
}

export function scheduleWealthPush(
  token,
  patch = {},
  { delayMs = 1500, isDemo = false, fetchImpl = globalThis.fetch, onResult } = {}
) {
  if (isDemo || !token || !isPlainObject(patch)) {
    return false;
  }
  pendingPatch = { ...pendingPatch, ...patch };
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(async () => {
    const batch = { ...pendingPatch };
    pendingPatch = {};
    debounceTimer = null;
    const result = await pushWealthState(token, batch, { isDemo, fetchImpl });
    if (typeof onResult === 'function') {
      onResult(result);
    }
  }, Math.max(0, Number(delayMs) || 0));
  return true;
}
