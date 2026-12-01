import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookmarkPlus,
  Check,
  Clock,
  Cloud,
  Copy,
  Crown,
  ExternalLink,
  History,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  User as UserIcon,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Modal, PageHeader, Progress, cx } from '../components/ui.jsx';
import { DualPaneSection } from '../components/AdaptiveLayout.jsx';
import { ActivePassbooksTracker } from '../components/ActivePassbooksTracker.jsx';
import { UnifiedNetWorthCard } from '../components/UnifiedNetWorthCard.jsx';
import { WealthTreeGarden } from '../components/WealthTreeGarden.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { APP_VERSION } from '../tools.js';
import { useI18n } from '../i18n/index.jsx';
import { href, navigate, useRates, useToast } from '../state.jsx';
import {
  CALC_HISTORY_UPDATED_EVENT,
  acceptCollabInviteFromApi,
  createCollabInviteFromApi,
  deleteCalculationHistoryFromApi,
  deleteCloudPlanFromApi,
  fetchCollaborationsFromApi,
  fetchEcosystemOverviewFromApi,
  fetchMyCalculationHistoryFromApi,
  fetchMyCloudPlansFromApi,
  loadLocalCalculationHistory,
  manageHouseholdLifecycleApi,
  openAuthPrompt,
  previewCollabInviteFromApi,
  removeLocalCalculationHistoryEntry,
  revokeCollabInviteFromApi,
  saveCloudPlanToApi,
  saveToolRestoreState,
  syncCollabPlanFromApi,
  syncLocalHistoryToCloud,
} from '../utils/apiClient.js';
import { cryptoStorage, isPlainObject } from '../utils/cryptoStorage.js';

function getHistoryToolMeta(tool, tx) {
  const map = {
    plan: { label: tx('Kế hoạch', 'Planner', 'プラン'), tone: 'brand' },
    fx: { label: tx('Ngoại tệ', 'FX Rates', '外貨FX'), tone: 'success' },
    salary: { label: tx('Lương & BHXH', 'Salary 2026', '給与2026'), tone: 'warning' },
    cic: { label: tx('CIC & Mua nhà', 'CIC & Loan', 'CIC・住宅'), tone: 'brand' },
    calculator: { label: tx('Tính lãi', 'Calculator', '利息計算'), tone: 'success' },
    ladder: { label: tx('Bậc thang', 'Ladder', 'ラダー'), tone: 'brand' },
    career: { label: tx('Tăng lương', 'Career', 'キャリア'), tone: 'warning' },
    inflation: { label: tx('Lạm phát', 'Inflation', 'インフレ'), tone: 'neutral' },
  };
  return map[tool] || { label: tool, tone: 'neutral' };
}

function getHouseholdBadgeLabel(mode, tx) {
  if (mode === 'COUPLE') return tx('Cặp đôi', 'Couple', 'カップル');
  if (mode === 'FAMILY') return tx('Gia đình', 'Family', '家族');
  return tx('Cá nhân', 'Individual', '個人');
}

export default function Profile({ params }) {
  const {
    user,
    profile,
    isDemoSession,
    signInAsDemo,
    authLoading,
    getAccessToken,
    updateProfile,
    updatePassword,
    deleteAccount,
    signOut,
  } = useAuth();
  const { banks, replaceAll } = useRates();
  const { lang, tx } = useI18n();
  const notify = useToast();

  const inviteFromUrl = String(params?.invite || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');

  const [fullName, setFullName] = useState('');
  const [defaultBankId, setDefaultBankId] = useState('cake');
  const [preferredGoalType, setPreferredGoalType] = useState('PASSIVE_INCOME');
  const [defaultHouseholdMode, setDefaultHouseholdMode] = useState('INDIVIDUAL');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [savingPlan, setSavingPlan] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  const [collabs, setCollabs] = useState([]);
  const [collabsLoading, setCollabsLoading] = useState(false);
  const [collabMode, setCollabMode] = useState('COUPLE');
  const [collabRole, setCollabRole] = useState('partner');
  const [collabTitle, setCollabTitle] = useState('');
  const [collabEmail, setCollabEmail] = useState('');
  const [creatingCollab, setCreatingCollab] = useState(false);
  const [latestInviteUrl, setLatestInviteUrl] = useState('');
  const [manualInviteCode, setManualInviteCode] = useState('');
  const [joiningCollab, setJoiningCollab] = useState(false);
  const [syncingCollabId, setSyncingCollabId] = useState('');
  const [invitePreview, setInvitePreview] = useState(null);
  const [invitePreviewError, setInvitePreviewError] = useState('');

  const [ecoStatus, setEcoStatus] = useState(null);
  const [mySpaces, setMySpaces] = useState([]);
  const [lifecycleBusy, setLifecycleBusy] = useState('');

  const [historyItems, setHistoryItems] = useState(() => loadLocalCalculationHistory());
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('all');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setDefaultBankId(profile.default_bank_id || 'cake');
      setPreferredGoalType(profile.preferred_goal_type || 'PASSIVE_INCOME');
      setDefaultHouseholdMode(profile.default_household_mode || 'INDIVIDUAL');
    } else if (user) {
      setFullName(user.user_metadata?.full_name || user.email?.split('@')[0] || '');
    }
  }, [profile, user]);

  const loadMyPlans = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;
    setPlansLoading(true);
    try {
      const res = await fetchMyCloudPlansFromApi(token);
      setPlans(Array.isArray(res.plans) ? res.plans : []);
    } catch {
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  }, [getAccessToken]);

  const loadMyHistory = useCallback(async () => {
    const local = loadLocalCalculationHistory();
    const token = getAccessToken();
    if (!token) {
      setHistoryItems(local);
      return;
    }
    setHistoryLoading(true);
    try {
      await syncLocalHistoryToCloud(token);
      const cloud = await fetchMyCalculationHistoryFromApi(token, { limit: 50 });
      const byRun = new Map();
      for (const item of [...cloud, ...local]) {
        const k = item.clientRunId || item.id;
        if (k && !byRun.has(k)) byRun.set(k, item);
      }
      const merged = Array.from(byRun.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setHistoryItems(merged);
    } catch {
      setHistoryItems(local);
    } finally {
      setHistoryLoading(false);
    }
  }, [getAccessToken]);

  const loadCollaborations = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;
    setCollabsLoading(true);
    try {
      const [collabRes, ecoRes] = await Promise.all([
        fetchCollaborationsFromApi(token),
        fetchEcosystemOverviewFromApi(token, 'overview').catch(() => null),
      ]);
      setCollabs(collabRes.items || []);
      if (ecoRes) {
        setEcoStatus(ecoRes.myStatus || null);
        setMySpaces(ecoRes.mySpaces || []);
      }
    } catch {
      // ignore if collaborations table is not yet migrated
    } finally {
      setCollabsLoading(false);
    }
  }, [getAccessToken]);

  useEffect(() => {
    if (!inviteFromUrl || !/^[A-Z0-9]{6,10}$/.test(inviteFromUrl)) {
      setInvitePreview(null);
      setInvitePreviewError('');
      return;
    }
    let cancelled = false;
    previewCollabInviteFromApi(inviteFromUrl)
      .then((res) => {
        if (!cancelled) {
          setInvitePreview(res.preview || null);
          setInvitePreviewError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setInvitePreview(null);
          setInvitePreviewError(err?.message || '');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [inviteFromUrl]);

  useEffect(() => {
    const onUpdated = () => {
      if (!user) {
        setHistoryItems(loadLocalCalculationHistory());
      }
    };
    window.addEventListener(CALC_HISTORY_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(CALC_HISTORY_UPDATED_EVENT, onUpdated);
  }, [user]);

  useEffect(() => {
    if (user) {
      loadMyPlans();
      loadMyHistory();
      loadCollaborations();
    }
  }, [user, loadMyPlans, loadMyHistory, loadCollaborations]);

  const getCollabInviteUrl = (code) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://vnsavingpro.vercel.app';
    return `${origin}/profile?invite=${code}`;
  };

  const handleCopyText = async (text, label) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedCode(text);
      notify(label || tx('Đã sao chép', 'Copied', 'コピーしました'));
      setTimeout(() => setCopiedCode(''), 1500);
    } catch {
      notify(text);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-3xl py-12 text-center text-sm text-zinc-400">
        {tx('Đang tải thông tin tài khoản...', 'Loading account profile...', 'アカウント情報を読み込み中...')}
      </div>
    );
  }

  if (!user) {
    const guestLocale = lang === 'en' ? 'en-US' : lang === 'ja' ? 'ja-JP' : 'vi-VN';
    return (
      <div className="mx-auto max-w-2xl space-y-5 py-8">
        {inviteFromUrl && (
          <Card className="border-emerald-400/30 bg-gradient-to-br from-emerald-500/[0.09] via-surface to-indigo-500/[0.06] p-5 sm:p-6">
            {invitePreview ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="success">{getHouseholdBadgeLabel(invitePreview.householdMode, tx)}</Badge>
                    <Badge tone="brand">{invitePreview.inviteCode}</Badge>
                  </div>
                  <h2 className="text-base font-semibold text-white">
                    {tx(
                      `${invitePreview.ownerDisplayName} mời bạn cùng lập "${invitePreview.title}"`,
                      `${invitePreview.ownerDisplayName} invited you to co-plan "${invitePreview.title}"`,
                      `${invitePreview.ownerDisplayName} さんから共同プラン「${invitePreview.title}」への招待`
                    )}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {tx(
                      'Đăng nhập bằng Google hoặc Email để xác nhận tham gia không gian tài chính chung.',
                      'Sign in with Google or Email to join this shared planning workspace.',
                      'Googleまたはメールでログインして共同プランへ参加してください。'
                    )}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="shrink-0"
                  onClick={() => openAuthPrompt('login')}
                >
                  <UserPlus className="size-4" />
                  {tx('Đăng nhập & Tham gia', 'Sign In to Join', 'ログインして参加')}
                </Button>
              </div>
            ) : (
              <p className="text-xs text-amber-300">
                {invitePreviewError ||
                  tx('Không tìm thấy thông tin lời mời hoặc mã mời đã hết hạn.', 'Invite not found or expired.', '招待が見つからないか期限切れです。')}
              </p>
            )}
          </Card>
        )}
        <Card className="border-indigo-400/25 bg-gradient-to-br from-indigo-500/[0.08] via-surface to-emerald-500/[0.05] p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
            <BookmarkPlus className="size-6" />
          </div>
          <h1 className="text-lg font-semibold text-white sm:text-xl">
            {tx(
              'Bạn muốn lưu và xem lại các kế hoạch & kết quả tính toán không?',
              'Want to save and revisit your plans & calculation results?',
              '作成したプランや試算結果を保存して見返しますか？'
            )}
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-zinc-400">
            {tx(
              'Đăng nhập bằng Google hoặc Email để lưu bản ghi kết quả từ mọi công cụ (Kế hoạch, Tính lãi, Bậc thang, Tăng lương, Lạm phát) vào Hồ sơ cá nhân và mở lại bất kỳ lúc nào.',
              'Sign in with Google or Email to store run results across all tools (Planner, Calculator, Ladder, Career, Inflation) inside your Profile and reopen them anytime.',
              'Googleまたはメールでログインすると、全ツールの試算結果・プラン履歴をプロフィールに永続保存し、いつでもワンタップで復元できます。'
            )}
          </p>
          {historyItems.length > 0 && (
            <div className="mt-3 flex justify-center">
              <Badge tone="brand">
                {tx(
                  `Đang có ${historyItems.length} lần chạy trên trình duyệt này chờ đồng bộ Cloud`,
                  `${historyItems.length} local runs ready to sync to Cloud`,
                  `このブラウザに ${historyItems.length}件の履歴が保存中`
                )}
              </Badge>
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Button type="button" variant="primary" onClick={() => openAuthPrompt('login')}>
              <LogIn className="size-4" />
              {tx('Có, vào đây để lưu & xem lại', 'Yes, enter here to save & review', 'はい、保存・確認する')}
            </Button>
            <Button as="a" href={href('auth')} variant="secondary">
              <UserIcon className="size-4" />
              {tx('Mở trang Đăng nhập / Đăng ký', 'Sign In / Sign Up Page', 'ログインページへ')}
            </Button>
            <Button as="a" href={href('plan')} variant="ghost">
              {tx('Về trang Kế hoạch', 'Open Planner', 'プランナーへ')}
            </Button>
          </div>
        </Card>

        <UnifiedNetWorthCard />
        <WealthTreeGarden compact />
        <ActivePassbooksTracker />

        {historyItems.length > 0 && (
          <Card className="p-5">
            <CardHeader
              title={tx('Lịch sử tạm trên trình duyệt này', 'Temporary Browser Run History', 'ブラウザ内の一時試算履歴')}
              description={tx(
                'Đăng nhập ở nút phía trên để đồng bộ các bản ghi này lên tài khoản Cloud của bạn.',
                'Sign in above to sync these local runs permanently into your account.',
                '上のボタンからログインすると、これらの履歴がクラウドアカウントに同期されます。'
              )}
              right={<History className="size-4 text-indigo-300" />}
            />
            <div className="mt-4 space-y-2.5">
              {historyItems.slice(0, 5).map((item) => {
                const meta = getHistoryToolMeta(item.tool, tx);
                return (
                  <div
                    key={item.id || item.clientRunId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="truncate text-xs font-medium text-white">{item.title}</span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-zinc-400">
                        {item.summary} · {new Date(item.createdAt).toLocaleString(guestLocale)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    );
  }

  const provider =
    user.app_metadata?.provider === 'google'
      ? 'Google'
      : tx('Email & Mật khẩu', 'Email & Password', 'メール＆パスワード');
  const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture || '';
  const displayName = profile?.full_name || user.email?.split('@')[0] || tx('Người dùng', 'User', 'ユーザー');
  const initials = displayName.slice(0, 2).toUpperCase();
  const dateLocale = lang === 'en' ? 'en-US' : lang === 'ja' ? 'ja-JP' : 'vi-VN';

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        full_name: fullName,
        default_bank_id: defaultBankId,
        preferred_goal_type: preferredGoalType,
        default_household_mode: defaultHouseholdMode,
      });
      notify(tx('Đã cập nhật hồ sơ cá nhân', 'Profile updated', 'プロフィールを更新しました'));
    } catch (err) {
      notify(err?.message || tx('Không thể cập nhật hồ sơ', 'Could not update profile', 'プロフィールを更新できませんでした'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      notify(tx('Mật khẩu mới cần tối thiểu 6 ký tự', 'New password needs at least 6 characters', 'パスワードは6文字以上必要です'));
      return;
    }
    setSavingPass(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      notify(tx('Đã đổi mật khẩu thành công', 'Password changed successfully', 'パスワードを変更しました'));
    } catch (err) {
      notify(err?.message || tx('Không thể đổi mật khẩu', 'Could not change password', 'パスワードを変更できませんでした'));
    } finally {
      setSavingPass(false);
    }
  };

  const canConfirmAccountDelete = ['DELETE', 'XOA', 'XÓA'].includes(deleteConfirmInput.trim().toUpperCase());

  const handleDeleteAccountConfirm = async (e) => {
    e.preventDefault();
    if (!canConfirmAccountDelete || deletingAccount) return;
    setDeletingAccount(true);
    setDeleteError('');
    try {
      await deleteAccount(deleteConfirmInput.trim());
      setDeleteModalOpen(false);
      setDeleteConfirmInput('');
      notify(
        tx(
          'Đã xóa vĩnh viễn tài khoản và toàn bộ dữ liệu Cloud theo Luật 91/2025/QH15.',
          'Permanently deleted account and all Cloud data under Law 91/2025/QH15.',
          '個人情報保護法91/2025に基づきアカウントと全クラウドデータを完全削除しました。'
        )
      );
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteError(
        err?.message ||
          tx('Không thể xóa tài khoản lúc này.', 'Unable to delete account right now.', '現在アカウントを削除できません。')
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSaveCurrentPlan = async (e) => {
    e.preventDefault();
    const token = getAccessToken();
    if (!token) return;
    setSavingPlan(true);
    try {
      const plannerState = cryptoStorage.load('PLANNER_STATE', null);
      const customRates = cryptoStorage.load('CUSTOM_RATES', {});
      const title =
        newPlanTitle.trim() ||
        `${tx('Kế hoạch', 'Plan', 'プラン')} ${new Date().toLocaleDateString(dateLocale)}`;
      await saveCloudPlanToApi({
        title,
        isShared: true,
        accessToken: token,
        payload: {
          plan: isPlainObject(plannerState) ? plannerState : {},
          customRates: isPlainObject(customRates) ? customRates : {},
        },
      });
      setNewPlanTitle('');
      notify(tx('Đã lưu kịch bản vào tài khoản', 'Saved scenario to your account', 'アカウントにプランを保存しました'));
      await loadMyPlans();
    } catch (err) {
      notify(err?.message || tx('Không thể lưu kế hoạch', 'Could not save scenario', 'プランを保存できませんでした'));
    } finally {
      setSavingPlan(false);
    }
  };

  const handleApplyPlan = (planRow) => {
    const payload = planRow?.payload;
    if (isPlainObject(payload?.customRates)) {
      replaceAll(payload.customRates);
    }
    if (isPlainObject(payload?.plan) && Object.keys(payload.plan).length > 0) {
      cryptoStorage.save('PLANNER_STATE', payload.plan);
    }
    notify(tx(`Đã nạp kịch bản "${planRow.title}"`, `Loaded "${planRow.title}"`, `プラン「${planRow.title}」を読み込みました`));
    navigate(href('plan'));
  };

  const handleDeletePlan = async (code) => {
    const token = getAccessToken();
    if (
      !token ||
      !confirm(tx('Xoá kịch bản này khỏi tài khoản?', 'Delete this scenario from your account?', 'このプランをアカウントから削除しますか？'))
    ) {
      return;
    }
    try {
      await deleteCloudPlanFromApi(code, token);
      setPlans((prev) => prev.filter((p) => p.shareCode !== code));
      notify(tx('Đã xoá kịch bản', 'Deleted scenario', 'プランを削除しました'));
    } catch (err) {
      notify(err?.message || tx('Không thể xoá kịch bản', 'Could not delete scenario', 'プランを削除できませんでした'));
    }
  };

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopiedCode(code);
      notify(tx(`Đã sao chép mã ${code}`, `Copied code ${code}`, `コード ${code} をコピーしました`));
      setTimeout(() => setCopiedCode(''), 1500);
    } catch {
      notify(tx(`Mã chia sẻ: ${code}`, `Share code: ${code}`, `共有コード：${code}`));
    }
  };

  const handleRestoreHistory = (item) => {
    if (!item?.tool) return;
    saveToolRestoreState(item.tool, item.inputs || {});
    if (item.tool === 'plan' && isPlainObject(item.inputs) && Object.keys(item.inputs).length > 0) {
      cryptoStorage.save('PLANNER_STATE', item.inputs);
    }
    notify(
      tx(
        `Đã khôi phục "${item.title}"`,
        `Restored "${item.title}"`,
        `履歴「${item.title}」を読み込みました`
      )
    );
    navigate(href(item.tool));
  };

  const handleDeleteHistory = async (item) => {
    const key = item.clientRunId || item.id;
    removeLocalCalculationHistoryEntry(key);
    setHistoryItems((prev) => prev.filter((x) => (x.clientRunId || x.id) !== key && x.id !== item.id));
    const token = getAccessToken();
    if (token) {
      try {
        await deleteCalculationHistoryFromApi(item.id || key, token);
      } catch {
        // Retain clean optimistic UI state if record was local-only
      }
    }
    notify(tx('Đã xoá bản ghi khỏi lịch sử', 'Deleted history record', '履歴を削除しました'));
  };

  const handleCreateCollabInvite = async (e) => {
    e.preventDefault();
    const token = getAccessToken();
    if (!token) return;
    setCreatingCollab(true);
    try {
      const plannerState = cryptoStorage.load('PLANNER_STATE', {});
      const title =
        collabTitle.trim() ||
        (collabMode === 'FAMILY'
          ? tx('Kế hoạch Gia đình chung', 'Shared Family Roadmap', '家族共同プラン')
          : tx('Kế hoạch Cặp đôi chung', 'Shared Couple Roadmap', 'カップル共同プラン'));
      const res = await createCollabInviteFromApi({
        householdMode: collabMode,
        role: collabRole,
        title,
        invitedEmail: collabEmail.trim(),
        planPayload: isPlainObject(plannerState) ? { ...plannerState, householdMode: collabMode } : { householdMode: collabMode },
        accessToken: token,
      });
      setCollabTitle('');
      setCollabEmail('');
      const shareUrl = getCollabInviteUrl(res.item.inviteCode);
      setLatestInviteUrl(shareUrl);
      setCollabs((prev) => [res.item, ...prev.filter((c) => c.id !== res.item.id)]);
      notify(
        res.emailSent
          ? tx('Đã tạo lời mời & gửi email tới người đồng hành!', 'Created invite & emailed your partner!', '招待を作成しメール送信しました')
          : tx(`Đã tạo mã mời ${res.item.inviteCode} · Hãy sao chép link gửi ngay!`, `Invite ${res.item.inviteCode} ready · Copy & share!`, `招待コード ${res.item.inviteCode} を作成しました`)
      );
    } catch (err) {
      notify(err?.message || tx('Không thể tạo lời mời chung', 'Could not create invite', '招待を作成できませんでした'));
    } finally {
      setCreatingCollab(false);
    }
  };

  const handleAcceptCollabInvite = async (rawCode) => {
    const token = getAccessToken();
    const cleanCode = String(rawCode || '').trim().toUpperCase();
    if (!token || !cleanCode) return;
    setJoiningCollab(true);
    try {
      const res = await acceptCollabInviteFromApi({ inviteCode: cleanCode, accessToken: token });
      setManualInviteCode('');
      setInvitePreview(null);
      if (isPlainObject(res.item?.planPayload) && Object.keys(res.item.planPayload).length > 0) {
        cryptoStorage.save('PLANNER_STATE', {
          ...res.item.planPayload,
          householdMode: res.item.householdMode,
        });
      }
      await loadCollaborations();
      notify(
        tx(
          `Đã tham gia "${res.item.title}"! Có thể mở ngay trong Lập kế hoạch.`,
          `Joined "${res.item.title}"! Ready to open in Planner.`,
          `「${res.item.title}」に参加しました！`
        )
      );
    } catch (err) {
      notify(err?.message || tx('Không thể tham gia lời mời này', 'Could not accept invite', '招待に参加できませんでした'));
    } finally {
      setJoiningCollab(false);
    }
  };

  const handleOpenCollabPlan = (item) => {
    const prev = cryptoStorage.load('PLANNER_STATE', {});
    const nextPlan = {
      ...(isPlainObject(prev) ? prev : {}),
      ...(isPlainObject(item.planPayload) ? item.planPayload : {}),
      householdMode: item.householdMode || 'COUPLE',
      householdConfigured: true,
    };
    cryptoStorage.save('PLANNER_STATE', nextPlan);
    notify(tx(`Đã nạp "${item.title}" (${getHouseholdBadgeLabel(item.householdMode, tx)})`, `Loaded "${item.title}"`, `「${item.title}」を開きました`));
    navigate(href('plan', { hh: item.householdMode || 'COUPLE' }));
  };

  const handleSyncCollabPlan = async (item) => {
    const token = getAccessToken();
    if (!token || !item?.id) return;
    setSyncingCollabId(item.id);
    try {
      const currentPlan = cryptoStorage.load('PLANNER_STATE', {});
      const res = await syncCollabPlanFromApi({
        collabId: item.id,
        planPayload: {
          ...(isPlainObject(currentPlan) ? currentPlan : {}),
          householdMode: item.householdMode || currentPlan?.householdMode || 'COUPLE',
        },
        accessToken: token,
      });
      setCollabs((prev) => prev.map((c) => (c.id === res.item.id ? res.item : c)));
      notify(tx('Đã đồng bộ thông số kế hoạch mới nhất lên không gian chung!', 'Synced latest plan numbers to shared space!', '最新プランを共有スペースに同期しました'));
    } catch (err) {
      notify(err?.message || tx('Không thể đồng bộ kế hoạch chung', 'Could not sync shared plan', '共有プランを同期できませんでした'));
    } finally {
      setSyncingCollabId('');
    }
  };

  const handleRevokeCollab = async (item) => {
    const token = getAccessToken();
    if (
      !token ||
      !confirm(tx('Thu hồi lời mời / Rời khỏi không gian kế hoạch chung này?', 'Revoke or leave this shared workspace?', 'この共同プランを解除しますか？'))
    ) {
      return;
    }
    try {
      await revokeCollabInviteFromApi(item.id, token);
      setCollabs((prev) => prev.filter((c) => c.id !== item.id));
      notify(tx('Đã gỡ bỏ kế hoạch chung', 'Removed shared workspace', '共同プランを解除しました'));
    } catch (err) {
      notify(err?.message || tx('Không thể cập nhật trạng thái lời mời', 'Could not remove invite', '解除できませんでした'));
    }
  };

  const handleHouseholdLifecycle = async (action, extra = {}) => {
    const token = getAccessToken();
    if (!token) return;
    setLifecycleBusy(action);
    try {
      const currentPlan = cryptoStorage.load('PLANNER_STATE', {});
      const res = await manageHouseholdLifecycleApi(
        {
          action,
          planPayload: isPlainObject(currentPlan) ? currentPlan : {},
          ...extra,
        },
        token
      );
      if (res?.space) {
        setMySpaces((prev) => [
          res.space,
          ...prev.map((s) => {
            if (action === 'switch_couple' && s.id === res.archivedSpaceId) return { ...s, status: 'archived' };
            if (action === 'upgrade_couple_to_family' && s.id === res.upgradedFromId) return { ...s, status: 'upgraded' };
            return s;
          }),
        ]);
        if (isPlainObject(res.space.planPayload)) {
          cryptoStorage.save('PLANNER_STATE', res.space.planPayload);
        }
      }
      if (action === 'switch_couple') {
        notify(tx('Đã lưu trữ Cặp đôi cũ (giữ nguyên lịch sử) và mở không gian Cặp đôi mới!', 'Archived previous Couple safely & opened a fresh Couple space!', '旧カップルをアーカイブし新しいカップルを作成しました！'));
      } else if (action === 'upgrade_couple_to_family') {
        notify(tx('Đã nâng cấp từ Cặp đôi → Gia đình giữ nguyên vốn và lộ trình!', 'Upgraded Couple → Family while preserving capital & plan!', 'カップルから家族プランへアップグレードしました！'));
      } else {
        notify(tx('Đã tạo không gian Gia đình mới từ đầu!', 'Created new Family space!', '新しい家族スペースを作成しました！'));
      }
    } catch (err) {
      notify(err?.message || tx('Không thể cập nhật vòng đời không gian', 'Could not update household lifecycle', '更新できませんでした'));
    } finally {
      setLifecycleBusy('');
    }
  };

  const filteredHistory =
    historyFilter === 'all' ? historyItems : historyItems.filter((item) => item.tool === historyFilter);

  const historyTabs = [
    { id: 'all', label: tx('Tất cả', 'All', 'すべて') },
    { id: 'plan', label: tx('Kế hoạch', 'Planner', 'プラン') },
    { id: 'fx', label: tx('Ngoại tệ', 'FX Rates', '外貨FX') },
    { id: 'salary', label: tx('Lương & BHXH', 'Salary 2026', '給与2026') },
    { id: 'cic', label: tx('CIC & Mua nhà', 'CIC & Loan', 'CIC・住宅') },
    { id: 'calculator', label: tx('Tính lãi', 'Calculator', '利息計算') },
    { id: 'ladder', label: tx('Bậc thang', 'Ladder', 'ラダー') },
    { id: 'career', label: tx('Tăng lương', 'Career', 'キャリア') },
    { id: 'inflation', label: tx('Lạm phát', 'Inflation', 'インフレ') },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UserIcon}
        eyebrow={tx(`Hồ sơ & Tài khoản · ${APP_VERSION}`, `Profile & Account · ${APP_VERSION}`, `プロフィール · ${APP_VERSION}`)}
        title={isDemoSession ? tx('Hồ sơ Tài khoản Demo', 'Demo Account Profile', 'Demoアカウントプロフィール') : tx('Hồ sơ cá nhân', 'Personal Profile', 'マイプロフィール')}
        description={
          isDemoSession
            ? tx(
                'Bạn đang trải nghiệm Tài khoản Demo (demo@vnsavingpro.vn) với dữ liệu mẫu minh họa đầy đủ 4 cây Vườn Ảo, Kệ Sổ Thực Tế & Tài Sản 360°.',
                'You are exploring the interactive Demo Account (demo@vnsavingpro.vn) preloaded with Virtual Orchard trees, sample Passbooks & 360° Net Worth.',
                'Demoアカウント（demo@vnsavingpro.vn）でバーチャル果樹園・保有預金・統合360°純資産のサンプルを体験中です。'
              )
            : tx(
                'Quản lý thông tin tài khoản, tuỳ chọn ngân hàng mặc định và danh sách các kịch bản tiết kiệm của bạn.',
                'Manage account preferences, default digital bank, household mode, and saved Cloud scenarios.',
                'アカウント情報・優先ネット銀行・世帯モデル・保存済みクラウドプランを管理します。'
              )
        }
        actions={
          <Button
            variant="danger"
            size="sm"
            onClick={async () => {
              await signOut();
              notify(tx('Đã đăng xuất', 'Signed out', 'ログアウトしました'));
              navigate(href('home'));
            }}
          >
            <LogOut className="size-4" /> {tx('Đăng xuất', 'Sign Out', 'ログアウト')}
          </Button>
        }
      />

      {isDemoSession && (
        <Card className="border-amber-400/35 bg-gradient-to-r from-amber-500/[0.10] via-surface to-emerald-500/[0.06] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-semibold text-amber-200">
                <Badge tone="warning">🎭 Tài khoản Demo</Badge>
                <span>demo@vnsavingpro.vn</span>
              </div>
              <p className="text-zinc-300">
                {tx(
                  'Mọi thay đổi ở chế độ Demo lưu tạm trên trình duyệt của bạn. Đăng nhập bằng Email/Google thật bất cứ lúc nào để đồng bộ Cloud Supabase.',
                  'Changes in Demo Mode stay locally in your browser session. Sign in with your real Google/Email anytime for Supabase Cloud Sync.',
                  'Demoモードの変更はブラウザに一時保存されます。Googleまたはメールでログインするとクラウド同期に切り替わります。'
                )}
              </p>
            </div>
            <Button type="button" size="sm" variant="secondary" onClick={() => openAuthPrompt('login')}>
              {tx('Đổi sang Tài khoản thật', 'Switch to Real Account', '本アカウントに切替')}
            </Button>
          </div>
        </Card>
      )}

      <UnifiedNetWorthCard />
      <WealthTreeGarden compact />
      <ActivePassbooksTracker />

      <DualPaneSection
        ratio="wide-right"
        left={
          <div className="space-y-6">
            <Card className="p-5">
              <div className="flex items-center gap-4">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="size-14 rounded-2xl object-cover ring-1 ring-white/15"
                  />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-base font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-white">{displayName}</h2>
                  <p className="truncate text-xs text-zinc-400">{user.email}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Badge tone="brand">{provider}</Badge>
                    {isDemoSession ? (
                      <Badge tone="warning">🎭 Demo Account</Badge>
                    ) : (
                      <Badge tone="success">{tx('Đã xác thực', 'Verified', '認証済み')}</Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-indigo-400/20 bg-gradient-to-br from-indigo-500/[0.06] via-surface to-amber-500/[0.04] p-5">
              <CardHeader
                title={tx(`Vai trò & Danh hiệu (${APP_VERSION})`, `Wealth Roles & Badges (${APP_VERSION})`, `役割・認定ステータス (${APP_VERSION})`)}
                description={tx(
                  '4 vai trò: Cá nhân · Chuyên gia xác thực · Cộng đồng bình chọn · Quản trị tài chính.',
                  '4 roles: Individual · Verified Expert · Community Voted · Steward.',
                  '4つの役割：個人・認定専門家・選出プランナー・スチュワード。'
                )}
                right={<Crown className="size-4 text-amber-300" />}
              />
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                <Badge tone="brand">{tx('Cá nhân / Gia đình', 'Individual / Household', '個人・世帯')}</Badge>
                {(profile?.is_verified_expert || ecoStatus?.isVerifiedExpert) && (
                  <Badge tone="success">
                    <UserCheck className="size-3" /> {tx('Chuyên gia xác thực', 'Verified Expert', '認定専門家')}
                  </Badge>
                )}
                {!profile?.is_verified_expert &&
                  (profile?.expert_verification_status === 'pending' ||
                    ecoStatus?.expertVerificationStatus === 'pending') && (
                    <Badge tone="warning">
                      {tx('Chờ duyệt Chuyên gia', 'Expert Pending', '専門家審査中')}
                    </Badge>
                  )}
                {(profile?.is_community_voted_planner || ecoStatus?.isCommunityVotedPlanner) && (
                  <Badge tone="warning">
                    <Award className="size-3" /> {tx('Cộng đồng bình chọn', 'Community Voted', 'コミュニティ選出')}
                  </Badge>
                )}
                {(profile?.steward_enabled || ecoStatus?.stewardEnabled) && (
                  <Badge tone="success">{tx('Người Quản trị Tài chính', 'Financial Steward', '資産管理スチュワード')}</Badge>
                )}
              </div>

              <div className="mt-3.5 rounded-xl bg-white/[0.03] p-3 text-xs">
                <div className="flex items-center justify-between gap-2 text-zinc-300">
                  <span>{tx('Tiến độ danh hiệu Cộng đồng bình chọn:', 'Community Planner Progress:', 'コミュニティ選出進捗：')}</span>
                  <span className="font-mono font-semibold text-amber-300">
                    {ecoStatus?.communityTotalVotes ?? profile?.community_total_votes ?? 0}/10 Votes ·{' '}
                    {ecoStatus?.communityTotalClones ?? profile?.community_total_clones ?? 0}/3 Clones
                  </span>
                </div>
                <Progress
                  value={Math.min(
                    100,
                    ((ecoStatus?.communityTotalVotes ?? profile?.community_total_votes ?? 0) / 10) * 100
                  )}
                  tone="emerald"
                  className="mt-2"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button as="a" href={href('ecosystem')} size="sm" variant="secondary" className="w-full">
                  <Sparkles className="size-3.5 text-indigo-300" />
                  {tx('Mở Hệ sinh thái (Clone · Chuyên gia · Quản trị)', 'Open Ecosystem Hub', 'エコシステムを開く')}
                  <ArrowUpRight className="size-3.5" />
                </Button>
              </div>
            </Card>

            <Card className="p-5">
              <CardHeader
                title={tx('Tuỳ chọn cá nhân', 'Preferences', '個人設定')}
                description={tx('Đồng bộ tự động trên Supabase Postgres.', 'Auto-synced via Supabase Postgres.', 'Supabase Postgres に自動同期されます。')}
              />
              <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    {tx('Tên hiển thị', 'Display Name', '表示名')}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    maxLength={80}
                    className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-base text-white focus:border-indigo-400/60 focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    {tx('Ngân hàng số ưu tiên', 'Preferred Digital Bank', '優先ネット銀行')}
                  </label>
                  <select
                    value={defaultBankId}
                    onChange={(e) => setDefaultBankId(e.target.value)}
                    className="select h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-base text-white focus:border-indigo-400/60 focus:outline-none sm:text-sm"
                  >
                    {banks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    {tx('Mục tiêu mặc định', 'Default Goal Type', 'デフォルト目標タイプ')}
                  </label>
                  <select
                    value={preferredGoalType}
                    onChange={(e) => setPreferredGoalType(e.target.value)}
                    className="select h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-base text-white focus:border-indigo-400/60 focus:outline-none sm:text-sm"
                  >
                    <option value="PASSIVE_INCOME">
                      {tx('Thu nhập thụ động hàng tháng', 'Monthly Passive Income', '毎月の不労所得')}
                    </option>
                    <option value="TARGET_AMOUNT">
                      {tx('Số tiền mục tiêu cụ thể', 'Target Savings Capital', '目標積立元本')}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    {tx('Chế độ tài chính mặc định', 'Default Household Mode', 'デフォルト世帯モデル')}
                  </label>
                  <select
                    value={defaultHouseholdMode}
                    onChange={(e) => setDefaultHouseholdMode(e.target.value)}
                    className="select h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-base text-white focus:border-indigo-400/60 focus:outline-none sm:text-sm"
                  >
                    <option value="INDIVIDUAL">{tx('Cá nhân', 'Individual', '個人')}</option>
                    <option value="COUPLE">{tx('Cặp đôi (2 người có thu nhập)', 'Couple (2 Earners)', 'カップル（2人収入）')}</option>
                    <option value="FAMILY">{tx('Gia đình (Có người phụ thuộc)', 'Family (With Dependents)', 'ファミリー（扶養家族あり）')}</option>
                  </select>
                </div>

                <Button type="submit" variant="primary" className="w-full" disabled={savingProfile}>
                  <Save className="size-4" />
                  {savingProfile
                    ? tx('Đang lưu...', 'Saving...', '保存中...')
                    : tx('Lưu thông tin hồ sơ', 'Save Profile', 'プロフィールを保存')}
                </Button>
              </form>
            </Card>

            <Card className="p-5">
              <CardHeader
                title={tx('Bảo mật & Mật khẩu', 'Security & Password', 'セキュリティ・パスワード')}
                description={tx('Đặt hoặc cập nhật mật khẩu đăng nhập bằng Email.', 'Set or change your Email sign-in password.', 'メールログイン用のパスワードを設定・更新します。')}
                right={<Shield className="size-4 text-zinc-500" />}
              />
              <form onSubmit={handleUpdatePassword} className="mt-4 space-y-3">
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={tx('Nhập mật khẩu mới (tối thiểu 6 ký tự)', 'Enter new password (min 6 chars)', '新しいパスワード（6文字以上）')}
                  autoComplete="new-password"
                  className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-base text-white placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none sm:text-sm"
                />
                <Button type="submit" variant="secondary" className="w-full" disabled={savingPass}>
                  <KeyRound className="size-4" />
                  {savingPass
                    ? tx('Đang cập nhật...', 'Updating...', '更新中...')
                    : tx('Cập nhật mật khẩu', 'Update Password', 'パスワードを更新')}
                </Button>
              </form>
            </Card>

            <Card className="border-red-500/20 p-5">
              <CardHeader
                title={tx('Quyền Xóa Dữ Liệu & Tài Khoản (Luật 91/2025)', 'Right to Erasure & Account Deletion', 'データ消去権・アカウント削除')}
                description={tx(
                  'Theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, bạn có thể xóa vĩnh viễn tài khoản Supabase Auth, hồ sơ, kịch bản Cloud, lịch sử tính toán và dữ liệu mã hóa cục bộ trên trình duyệt.',
                  'Under Law 91/2025/QH15, permanently delete your Supabase Auth account, profile, Cloud scenarios, history, and locally encrypted browser data.',
                  '法律91/2025に基づき、認証アカウント・プロフィール・クラウド保存データおよび端末内の暗号化データを完全に削除できます。'
                )}
                right={<AlertTriangle className="size-4 text-red-400" />}
              />
              <div className="mt-4 space-y-3">
                {isDemoSession ? (
                  <p className="rounded-xl bg-amber-500/10 px-3 py-2.5 text-xs leading-relaxed text-amber-200 ring-1 ring-inset ring-amber-400/20">
                    {tx(
                      'Tài khoản Demo dùng chung không thể xóa. Nếu muốn dọn dữ liệu thử nghiệm trên trình duyệt, bạn chỉ cần Đăng xuất.',
                      'Shared Demo Account cannot be deleted. Simply Sign Out to clear local session preview state.',
                      '共有Demoアカウントは削除できません。ログアウトすると体験状態を終了できます。'
                    )}
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-zinc-400">
                    {tx('Xem chi tiết quyền dữ liệu tại ', 'Review full data rights at ', 'データ保護権利の詳細は ')}
                    <a href="/privacy" className="font-medium text-indigo-300 underline hover:text-indigo-200">
                      /privacy
                    </a>
                    .
                  </p>
                )}
                <Button
                  type="button"
                  variant="danger"
                  className="w-full"
                  disabled={isDemoSession}
                  onClick={() => {
                    setDeleteError('');
                    setDeleteConfirmInput('');
                    setDeleteModalOpen(true);
                  }}
                >
                  <Trash2 className="size-4" />
                  {tx('Xóa tài khoản & Toàn bộ dữ liệu Cloud', 'Delete Account & All Cloud Data', 'アカウントと全データを完全削除')}
                </Button>
              </div>
            </Card>
          </div>
        }
        right={
          <div className="space-y-6">
            <Card className="border-indigo-400/20 p-5">
              <CardHeader
                title={tx('Mời lập kế hoạch cùng nhau (Cặp đôi · Gia đình)', 'Shared Household Planning & Lifecycle (Couple · Family)', '共同プラン・世帯ライフサイクル管理')}
                description={tx(
                  'Tạo không gian chung cho 2 người hoặc gia đình, chuyển sang Cặp đôi mới, nâng cấp Cặp đôi → Gia đình giữ nguyên vốn hoặc tạo Gia đình từ đầu.',
                  'Collaborate with partners, switch Couples safely while archiving old spaces, upgrade Couple → Family, or create a Family space from scratch.',
                  'パートナー招待、カップル切替（履歴保護）、カップル→家族昇格、新規家族作成に対応しています。'
                )}
                right={<Users className="size-4 text-indigo-300" />}
              />

              {/* v2.0 Household Lifecycle Controls */}
              <div className="mt-4 rounded-xl border border-indigo-400/20 bg-indigo-500/[0.04] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-200">
                    {tx('Vòng đời Không gian Cặp đôi & Gia đình', 'Household Space Lifecycle', '世帯ライフサイクル操作')}
                  </span>
                  <a href={href('ecosystem')} className="text-[11px] font-medium text-emerald-300 hover:underline">
                    {tx('Ủy quyền Người Quản trị Tài chính →', 'Delegate to Financial Steward →', 'スチュワード委任 →')}
                  </a>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={Boolean(lifecycleBusy)}
                    onClick={() => handleHouseholdLifecycle('switch_couple')}
                  >
                    {lifecycleBusy === 'switch_couple'
                      ? tx('Đang chuyển...', 'Switching...', '処理中...')
                      : tx('Chuyển sang Cặp đôi mới', 'Switch to New Couple', '新カップルへ切替')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    disabled={Boolean(lifecycleBusy)}
                    onClick={() => handleHouseholdLifecycle('upgrade_couple_to_family', { dependentsCount: 1 })}
                  >
                    {lifecycleBusy === 'upgrade_couple_to_family'
                      ? tx('Đang nâng cấp...', 'Upgrading...', '昇格中...')
                      : tx('Nâng cấp Cặp đôi → Gia đình', 'Upgrade Couple → Family', 'カップル→家族へ昇格')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="ring-1 ring-inset ring-white/10"
                    disabled={Boolean(lifecycleBusy)}
                    onClick={() =>
                      handleHouseholdLifecycle('create_household', {
                        householdMode: 'FAMILY',
                        dependentsCount: 1,
                      })
                    }
                  >
                    <Plus className="size-3.5" />
                    {tx('Tạo Gia đình từ đầu', 'New Family from Scratch', '最初から家族を作成')}
                  </Button>
                </div>

                {mySpaces.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-2.5">
                    {mySpaces.slice(0, 4).map((sp) => (
                      <div
                        key={sp.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-black/25 px-3 py-1.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-white">{sp.title}</span>
                          <Badge tone="brand">{getHouseholdBadgeLabel(sp.householdMode, tx)}</Badge>
                          <Badge tone={sp.status === 'active' ? 'success' : sp.status === 'upgraded' ? 'warning' : 'neutral'}>
                            {sp.status === 'active'
                              ? tx('Đang dùng', 'Active', '利用中')
                              : sp.status === 'upgraded'
                                ? tx('Đã nâng cấp', 'Upgraded', '昇格済')
                                : tx('Đã lưu trữ', 'Archived', '保管済')}
                          </Badge>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (isPlainObject(sp.planPayload) && Object.keys(sp.planPayload).length > 0) {
                              cryptoStorage.save('PLANNER_STATE', sp.planPayload);
                            }
                            navigate(href('plan', { hh: sp.householdMode }));
                          }}
                          className="text-[11px] font-medium text-indigo-300 hover:text-white"
                        >
                          {tx('Mở kế hoạch →', 'Open Plan →', '開く →')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {invitePreview && invitePreview.status !== 'revoked' && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="success">{tx('Lời mời đang chờ bạn', 'Pending Invite', '招待が届いています')}</Badge>
                      <Badge tone="brand">{invitePreview.inviteCode}</Badge>
                      <Badge tone="neutral">{getHouseholdBadgeLabel(invitePreview.householdMode, tx)}</Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-white">
                      {tx(
                        `${invitePreview.ownerDisplayName} mời bạn tham gia "${invitePreview.title}"`,
                        `${invitePreview.ownerDisplayName} invited you to "${invitePreview.title}"`,
                        `${invitePreview.ownerDisplayName} さんからの招待：「${invitePreview.title}」`
                      )}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    disabled={joiningCollab}
                    onClick={() => handleAcceptCollabInvite(invitePreview.inviteCode)}
                  >
                    <UserPlus className="size-3.5" />
                    {joiningCollab
                      ? tx('Đang tham gia...', 'Joining...', '参加処理中...')
                      : tx('Chấp nhận tham gia', 'Accept Invite', '承諾して参加')}
                  </Button>
                </div>
              )}

              <form onSubmit={handleCreateCollabInvite} className="mt-4 space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                      {tx('Tên kế hoạch chung', 'Shared Plan Name', '共同プラン名')}
                    </label>
                    <input
                      type="text"
                      value={collabTitle}
                      onChange={(e) => setCollabTitle(e.target.value)}
                      maxLength={120}
                      placeholder={tx('VD: Quỹ mua nhà 2028', 'e.g. Home Fund 2028', '例：2028年住宅資金')}
                      className="h-9 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                      {tx('Email người đồng hành (tuỳ chọn)', 'Partner Email (optional)', '相手のメール（任意）')}
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="pointer-events-none absolute left-3 size-3.5 text-zinc-500" />
                      <input
                        type="email"
                        value={collabEmail}
                        onChange={(e) => setCollabEmail(e.target.value)}
                        maxLength={140}
                        placeholder="partner@email.com"
                        className="h-9 w-full rounded-xl border border-white/10 bg-canvas/80 pl-8 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl bg-black/30 p-0.5 ring-1 ring-inset ring-white/10">
                      {['COUPLE', 'FAMILY'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setCollabMode(m)}
                          className={cx(
                            'rounded-lg px-2.5 py-1 text-xs font-medium transition',
                            collabMode === m ? 'bg-indigo-500/25 text-white' : 'text-zinc-400 hover:text-white'
                          )}
                        >
                          {getHouseholdBadgeLabel(m, tx)}
                        </button>
                      ))}
                    </div>
                    <select
                      value={collabRole}
                      onChange={(e) => setCollabRole(e.target.value)}
                      className="select h-8 rounded-xl border border-white/10 bg-canvas/80 px-2.5 text-xs text-zinc-200 focus:border-indigo-400/60 focus:outline-none"
                    >
                      <option value="partner">{tx('Bạn đời · Cùng chỉnh sửa', 'Partner · Co-editor', 'パートナー（共同編集）')}</option>
                      <option value="family_member">{tx('Thành viên gia đình · Đồng bộ', 'Family · Sync access', '家族メンバー（同期）')}</option>
                      <option value="viewer">{tx('Chỉ xem lộ trình', 'View only', '閲覧のみ')}</option>
                    </select>
                  </div>

                  <Button type="submit" variant="primary" size="sm" disabled={creatingCollab}>
                    <UserPlus className="size-3.5" />
                    {creatingCollab
                      ? tx('Đang tạo lời mời...', 'Creating invite...', '作成中...')
                      : tx('Tạo link mời chung', 'Create Invite Link', '招待リンクを作成')}
                  </Button>
                </div>

                {latestInviteUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] px-3 py-2 text-xs">
                    <span className="truncate font-mono text-emerald-200">{latestInviteUrl}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleCopyText(
                          latestInviteUrl,
                          tx('Đã sao chép link mời!', 'Invite link copied!', '招待リンクをコピーしました')
                        )
                      }
                    >
                      <Copy className="size-3" /> {tx('Sao chép link', 'Copy Link', 'コピー')}
                    </Button>
                  </div>
                )}
              </form>

              <div className="mt-4 space-y-2.5">
                {collabsLoading ? (
                  <p className="py-4 text-center text-xs text-zinc-500">
                    {tx('Đang tải danh sách không gian chung...', 'Loading shared workspaces...', '共同プランを読み込み中...')}
                  </p>
                ) : collabs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-zinc-400">
                    {tx(
                      'Chưa có kế hoạch chung nào. Hãy tạo link mời phía trên hoặc nhập mã mời từ người thân ở bên dưới.',
                      'No shared plans yet. Create an invite link above or enter a code below.',
                      'まだ共同プランがありません。上から招待を作成するか、下のコード入力欄から参加できます。'
                    )}
                  </div>
                ) : (
                  collabs.map((c) => {
                    const isOwner = c.ownerUserId === user.id;
                    const inviteUrl = getCollabInviteUrl(c.inviteCode);
                    const partnerName = isOwner
                      ? c.memberDisplayName || c.invitedEmail || tx('Đang chờ người tham gia', 'Waiting for partner', '参加待ち')
                      : c.ownerDisplayName;
                    return (
                      <div
                        key={c.id || c.inviteCode}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-medium text-white">{c.title}</span>
                              <Badge tone="brand">{getHouseholdBadgeLabel(c.householdMode, tx)}</Badge>
                              <Badge tone={c.status === 'active' ? 'success' : 'warning'}>
                                {c.status === 'active'
                                  ? tx('Đã kết nối', 'Active', '連携中')
                                  : tx('Chờ tham gia', 'Pending', '承認待ち')}
                              </Badge>
                              <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                                {c.inviteCode}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-zinc-400">
                              {isOwner
                                ? tx(`Thành viên: ${partnerName}`, `Partner: ${partnerName}`, `メンバー：${partnerName}`)
                                : tx(`Chủ kế hoạch: ${partnerName}`, `Owner: ${partnerName}`, `オーナー：${partnerName}`)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <Button size="sm" variant="secondary" onClick={() => handleOpenCollabPlan(c)}>
                              <ExternalLink className="size-3.5" /> {tx('Mở', 'Open', '開く')}
                            </Button>
                            {(isOwner || c.role !== 'viewer') && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={syncingCollabId === c.id}
                                onClick={() => handleSyncCollabPlan(c)}
                                title={tx('Đẩy thông số Kế hoạch hiện tại lên không gian chung', 'Sync active plan from this browser', 'この端末のプランを同期')}
                              >
                                <RefreshCw className={cx('size-3.5 text-emerald-300', syncingCollabId === c.id && 'animate-spin')} />
                                {tx('Đồng bộ', 'Sync', '同期')}
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                handleCopyText(
                                  inviteUrl,
                                  tx(`Đã chép link mời ${c.inviteCode}`, `Copied link ${c.inviteCode}`, `招待リンク ${c.inviteCode} をコピー`)
                                )
                              }
                              title={tx('Sao chép link mời', 'Copy invite link', '招待リンクをコピー')}
                            >
                              <Share2 className="size-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleRevokeCollab(c)}
                              title={isOwner ? tx('Thu hồi lời mời', 'Revoke invite', '招待を取り消す') : tx('Rời nhóm', 'Leave workspace', 'グループを退出')}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.06] pt-3 sm:flex-row">
                <input
                  type="text"
                  value={manualInviteCode}
                  onChange={(e) => setManualInviteCode(e.target.value.toUpperCase())}
                  maxLength={10}
                  placeholder={tx('Nhập mã mời từ người thân (VD: A7K9P2Q4)', 'Enter partner invite code', '招待コードを入力')}
                  className="h-9 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 font-mono text-xs uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none sm:flex-1"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={joiningCollab || manualInviteCode.trim().length < 6}
                  onClick={() => handleAcceptCollabInvite(manualInviteCode)}
                >
                  <Check className="size-3.5" /> {tx('Tham gia bằng mã', 'Join with Code', 'コードで参加')}
                </Button>
              </div>
            </Card>

            <Card className="p-5">
              <CardHeader
                title={tx('Lịch sử lập kế hoạch & chạy công cụ', 'Plan & Tool Run History', 'プラン・シミュレーション実行履歴')}
                description={tx(
                  'Tự động ghi nhận kết quả mỗi lần bạn bấm tạo kế hoạch hoặc chạy mô hình, bấm Mở lại để nạp nguyên vẹn thông số cũ.',
                  'Records each plan and tool run so you can inspect key outcomes and reload exact inputs anytime.',
                  'プラン作成や各ツール実行の結果を自動記録します。「再読み込み」で当時の設定をそのまま復元できます。'
                )}
                right={
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={loadMyHistory}
                    disabled={historyLoading}
                    title={tx('Làm mới lịch sử', 'Refresh history', '履歴を更新')}
                  >
                    <RefreshCw className={cx('size-3.5', historyLoading && 'animate-spin')} />
                    {tx('Đồng bộ', 'Refresh', '更新')}
                  </Button>
                }
              />

              <div className="mt-4 flex flex-wrap gap-1.5">
                {historyTabs.map((tab) => {
                  const active = historyFilter === tab.id;
                  const count =
                    tab.id === 'all' ? historyItems.length : historyItems.filter((x) => x.tool === tab.id).length;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHistoryFilter(tab.id)}
                      className={cx(
                        'inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition',
                        active
                          ? 'bg-indigo-500/20 text-white ring-indigo-400/45'
                          : 'bg-white/[0.03] text-zinc-400 ring-white/[0.08] hover:text-white'
                      )}
                    >
                      <span>{tab.label}</span>
                      <span className="text-[10px] text-zinc-400 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-3">
                {historyLoading && filteredHistory.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">
                    {tx('Đang tải lịch sử tính toán...', 'Loading run history...', '実行履歴を読み込み中...')}
                  </p>
                ) : filteredHistory.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                    {tx(
                      'Chưa có bản ghi chạy mô hình nào trong mục này. Hãy mở công cụ và bấm nút thực hiện để hệ thống ghi lại kết quả.',
                      'No runs recorded here yet. Open any tool and press its Run button to store a snapshot.',
                      'まだ履歴がありません。各ツールで実行ボタンを押すと結果が記録されます。'
                    )}
                  </div>
                ) : (
                  filteredHistory.map((item) => {
                    const meta = getHistoryToolMeta(item.tool, tx);
                    return (
                      <div
                        key={item.id || item.clientRunId}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition hover:border-white/[0.14]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge tone={meta.tone}>{meta.label}</Badge>
                              {item.householdMode && (
                                <Badge tone="neutral">{getHouseholdBadgeLabel(item.householdMode, tx)}</Badge>
                              )}
                              <span className="truncate text-sm font-medium text-white">{item.title}</span>
                            </div>
                            {item.summary && <p className="mt-1 text-xs text-zinc-300">{item.summary}</p>}
                            <p className="mt-1 flex items-center gap-1 text-[11px] text-zinc-500">
                              <Clock className="size-3" />
                              {new Date(item.createdAt).toLocaleString(dateLocale)}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <Button size="sm" variant="secondary" onClick={() => handleRestoreHistory(item)}>
                              <RotateCcw className="size-3.5 text-indigo-300" /> {tx('Mở lại', 'Reopen', '再読み込み')}
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteHistory(item)}
                              title={tx('Xoá khỏi lịch sử', 'Delete run', '削除')}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>

                        {Array.isArray(item.metrics) && item.metrics.length > 0 && (
                          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {item.metrics.slice(0, 3).map((m, idx) => (
                              <div key={idx} className="rounded-lg bg-black/25 px-2.5 py-1.5">
                                <div className="truncate text-[10px] text-zinc-500">{m.label}</div>
                                <div
                                  className={cx(
                                    'mt-0.5 truncate text-xs font-semibold tabular-nums',
                                    m.tone === 'emerald'
                                      ? 'text-emerald-300'
                                      : m.tone === 'indigo'
                                        ? 'text-indigo-300'
                                        : m.tone === 'amber'
                                          ? 'text-amber-300'
                                          : 'text-white'
                                  )}
                                >
                                  {m.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            <Card className="p-5">
            <CardHeader
              title={tx('Kịch bản tiết kiệm đã lưu', 'Saved Savings Scenarios', '保存済み貯蓄プラン')}
              description={tx(
                'Lưu nhiều phương án khác nhau (VD: Mua nhà 2028, Nghỉ hưu sớm) để mở lại nhanh.',
                'Store multiple plans (e.g., Home 2028, Early Retirement) for quick switching.',
                '目的別に複数のシナリオ（例：住宅購入、早期リタイア）をクラウド保存できます。'
              )}
              right={<Cloud className="size-4 text-emerald-400" />}
            />

            <form onSubmit={handleSaveCurrentPlan} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newPlanTitle}
                onChange={(e) => setNewPlanTitle(e.target.value)}
                placeholder={tx('Đặt tên kịch bản hiện tại (VD: Mua nhà 2028)', 'Name current plan (e.g. Home 2028)', 'プラン名を入力（例：2028年マイホーム）')}
                maxLength={120}
                className="h-10 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 text-base text-white placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none sm:flex-1 sm:text-sm"
              />
              <Button type="submit" variant="primary" className="w-full sm:w-auto" disabled={savingPlan}>
                <Plus className="size-4" />
                {savingPlan
                  ? tx('Đang lưu...', 'Saving...', '保存中...')
                  : tx('Lưu kế hoạch hiện tại', 'Save Active Plan', '現在のプランを保存')}
              </Button>
            </form>

            <div className="mt-5 space-y-2.5">
              {plansLoading ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  {tx('Đang tải danh sách kịch bản...', 'Loading saved plans...', '保存済みプランを読み込み中...')}
                </p>
              ) : plans.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                  {tx(
                    'Bạn chưa lưu kịch bản nào vào tài khoản. Hãy nhập kế hoạch ở trang Kế hoạch rồi bấm nút Lưu kế hoạch hiện tại ở trên.',
                    'No scenarios saved yet. Configure a roadmap in the Planner page, then click Save Active Plan above.',
                    'まだ保存済みプランがありません。プランナーで設定後、上の「現在のプランを保存」を押してください。'
                  )}
                </div>
              ) : (
                plans.map((p) => (
                  <div
                    key={p.shareCode}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-white">{p.title}</span>
                        <Badge tone="brand">{p.shareCode}</Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {tx('Cập nhật:', 'Updated:', '更新日時：')} {new Date(p.updatedAt).toLocaleString(dateLocale)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => handleApplyPlan(p)}>
                        <ExternalLink className="size-3.5" /> {tx('Mở', 'Load', '開く')}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCopy(p.shareCode)}
                        title={tx('Sao chép mã chia sẻ', 'Copy share code', '共有コードをコピー')}
                      >
                        {copiedCode === p.shareCode ? (
                          <Check className="size-3.5 text-emerald-300" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeletePlan(p.shareCode)}
                        title={tx('Xoá kịch bản', 'Delete scenario', 'プランを削除')}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
          </div>
        }
      />

      <Modal
        open={deleteModalOpen}
        onClose={() => {
          if (!deletingAccount) setDeleteModalOpen(false);
        }}
        title={tx('Xác nhận Xóa Vĩnh Viễn Tài Khoản', 'Confirm Permanent Account Deletion', 'アカウント完全削除の確認')}
        className="max-w-md"
      >
        <form onSubmit={handleDeleteAccountConfirm} className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <span>
              {tx(
                'Hành động này KHÔNG THỂ HOÀN TÁC. Tài khoản đăng nhập, hồ sơ, kế hoạch đã lưu trên Cloud, lịch sử tính toán, không gian cộng tác và bộ nhớ cục bộ sẽ bị xóa sạch.',
                'This action CANNOT BE UNDONE. Your login account, profile, Cloud scenarios, history, collaborations, and local encrypted storage will be permanently erased.',
                'この操作は取り消せません。ログインアカウント、プロフィール、クラウド保存プラン、履歴、共同スペース、端末内暗号化データが完全に消去されます。'
              )}
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              {tx('Nhập chữ DELETE để xác nhận:', 'Type DELETE to confirm:', '確認のため DELETE と入力してください：')}
            </label>
            <input
              type="text"
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
              className="h-10 w-full rounded-xl border border-red-400/30 bg-canvas/80 px-3 font-mono text-sm uppercase text-white placeholder:text-zinc-500 focus:border-red-400 focus:outline-none"
            />
          </div>

          {deleteError && (
            <div className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-300 ring-1 ring-inset ring-red-500/25">
              {deleteError}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={deletingAccount}
              onClick={() => setDeleteModalOpen(false)}
            >
              {tx('Hủy bỏ', 'Cancel', 'キャンセル')}
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="danger"
              disabled={!canConfirmAccountDelete || deletingAccount}
            >
              <Trash2 className="size-3.5" />
              {deletingAccount
                ? tx('Đang xóa...', 'Deleting...', '削除中...')
                : tx('Xóa vĩnh viễn ngay', 'Delete Forever', '完全に削除する')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
