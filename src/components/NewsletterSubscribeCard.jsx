import React, { useState } from 'react';
import { BellRing, CheckCircle2, Mail, ShieldCheck, UserX } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { useToast } from '../state.jsx';
import { subscribeNewsletterApi, unsubscribeNewsletterApi } from '../utils/apiClient.js';
import { Badge, Button, Card } from './ui.jsx';

const SUB_STORAGE_KEY = 'vnsaving_newsletter_sub_v1';

const TOPIC_OPTIONS = [
  {
    id: 'blog',
    label: {
      vi: 'Blog Phân tích & Lập luận',
      en: 'Reasoning & Strategy Blog',
      ja: '金融思考・分析ブログ',
    },
  },
  {
    id: 'rates',
    label: {
      vi: 'Lãi suất NH số hằng tháng',
      en: 'Monthly Bank Rates',
      ja: 'ネット銀行金利更新',
    },
  },
  {
    id: 'assets',
    label: {
      vi: 'Tài sản Thanh lý AMC hằng ngày',
      en: 'Daily Bank AMC Assets',
      ja: '毎日更新 銀行AMC資産',
    },
  },
];

function loadSavedSubscription() {
  try {
    const raw = window.localStorage?.getItem(SUB_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

function persistSubscription(sub) {
  try {
    if (!sub) {
      window.localStorage?.removeItem(SUB_STORAGE_KEY);
    } else {
      window.localStorage?.setItem(SUB_STORAGE_KEY, JSON.stringify(sub));
    }
  } catch {
    // ignore storage limits
  }
}

export function NewsletterSubscribeCard({ source = 'blog', defaultTopics = ['blog', 'rates', 'assets'], className = '' }) {
  const { lang, tx } = useI18n();
  const notify = useToast();

  const [savedSub, setSavedSub] = useState(loadSavedSubscription);
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState(() =>
    Array.isArray(defaultTopics) && defaultTopics.length > 0 ? defaultTopics : ['blog', 'rates', 'assets']
  );
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleTopic = (id) => {
    setTopics((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((t) => t !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setErrorMsg(tx('Vui lòng nhập địa chỉ email hợp lệ.', 'Please enter a valid email address.', '有効なメールアドレスを入力してください。'));
      return;
    }
    if (!consent) {
      setErrorMsg(
        tx(
          'Vui lòng tích đồng ý nhận bản tin theo Luật 91/2025/QH15.',
          'Please check the Law 91/2025/QH15 opt-in consent box first.',
          '個人情報保護法91/2025に基づく同意チェックを入れてください。'
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await subscribeNewsletterApi({
        email: cleanEmail,
        topics,
        lang,
        source,
        consentAccepted: true,
      });
      const subRecord = {
        email: res.email,
        topics: res.topics,
        unsubscribeToken: res.unsubscribeToken || '',
        welcomeEmailSent: Boolean(res.welcomeEmailSent),
        subscribedAt: new Date().toISOString(),
      };
      persistSubscription(subRecord);
      setSavedSub(subRecord);
      setEmail('');
      setConsent(false);
      notify(
        res.welcomeEmailSent
          ? tx('Đã đăng ký và gửi email xác nhận thành công!', 'Subscribed and sent confirmation email!', '登録完了・確認メールを送信しました！')
          : tx('Đã lưu đăng ký nhận bản tin thành công!', 'Subscription saved successfully!', 'メール配信の登録を保存しました！')
      );
    } catch (err) {
      setErrorMsg(err?.message || tx('Không thể đăng ký lúc này.', 'Subscription failed.', '登録に失敗しました。'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!savedSub?.email) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      await unsubscribeNewsletterApi({
        email: savedSub.email,
        token: savedSub.unsubscribeToken || '',
      });
      persistSubscription(null);
      setSavedSub(null);
      notify(tx('Đã hủy đăng ký bản tin email.', 'Unsubscribed from email digest.', 'メール配信を停止しました。'));
    } catch (err) {
      setErrorMsg(err?.message || tx('Không thể hủy đăng ký lúc này.', 'Unsubscribe failed.', '配信停止に失敗しました。'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className={`border-indigo-400/25 bg-gradient-to-br from-indigo-500/[0.07] via-surface to-emerald-500/[0.04] p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">
              <BellRing className="size-3" /> {tx('Bản tin Email Tự động', 'Email Digest Opt-In', 'メール通知登録')}
            </Badge>
            <Badge tone="neutral">
              <ShieldCheck className="size-3 text-emerald-300" /> Luật 91/2025/QH15
            </Badge>
          </div>
          <h3 className="text-base font-semibold text-white">
            {source === 'assets'
              ? tx(
                  'Nhận email khi có Tài sản Thanh lý Mới hoặc Đổi Giá từ 4 AMC',
                  'Get Notified of New & Price-Updated Bank AMC Assets',
                  '4行AMCの新着・価格変更競売資産をメールでお知らせ'
                )
              : tx(
                  'Nhận bài phân tích Tài chính, Lãi suất NH số & Tài sản AMC qua Email',
                  'Subscribe to Strategy Essays, Bank Rates & AMC Digests',
                  '金融考察ブログ・銀行金利・競売資産ダイジェストを受信'
                )}
          </h3>
          <p className="text-xs leading-relaxed text-zinc-400">
            {tx(
              'Chọn đúng chủ đề bạn quan tâm. Không spam, không chia sẻ email cho bên thứ ba và hủy bất cứ lúc nào chỉ với 1 chạm.',
              'Pick only the topics you care about. Zero spam, zero third-party sharing, and 1-click unsubscribe anytime.',
              '興味のあるトピックだけを選択できます。迷惑メールなし・第三者提供なし・いつでもワンクリック解除可能です。'
            )}
          </p>
        </div>
      </div>

      {savedSub ? (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="size-4 text-emerald-300" />
              {tx('Đang nhận bản tin:', 'Subscribed with:', '配信登録済み:')} <span className="text-white">{savedSub.email}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-zinc-300">
              {(savedSub.topics || []).map((t) => {
                const found = TOPIC_OPTIONS.find((opt) => opt.id === t);
                return (
                  <Badge key={t} tone="success">
                    {found?.label?.[lang] || found?.label?.vi || t}
                  </Badge>
                );
              })}
            </div>
          </div>
          <Button type="button" size="sm" variant="ghost" disabled={submitting} onClick={handleUnsubscribe} className="shrink-0 ring-1 ring-inset ring-white/10">
            <UserX className="size-3.5 text-rose-300" />
            {tx('Hủy đăng ký', 'Unsubscribe', '配信停止')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {TOPIC_OPTIONS.map((opt) => {
              const active = topics.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleTopic(opt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition ${
                    active
                      ? 'bg-indigo-500/20 text-indigo-200 ring-indigo-400/50'
                      : 'bg-white/[0.03] text-zinc-400 ring-white/10 hover:text-zinc-200'
                  }`}
                >
                  <CheckCircle2 className={`size-3 ${active ? 'text-indigo-300' : 'text-zinc-600'}`} />
                  {opt.label[lang] || opt.label.vi}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tx('nhap-email-cua-ban@domain.com', 'your-email@domain.com', 'your-email@domain.com')}
                className="h-10 w-full rounded-xl border border-white/10 bg-canvas/85 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none"
                required
              />
            </div>
            <Button type="submit" variant="primary" size="md" disabled={submitting} className="shrink-0">
              <BellRing className="size-3.5" />
              {submitting ? tx('Đang lưu...', 'Saving...', '登録中...') : tx('Đăng ký nhận tin', 'Subscribe', '登録する')}
            </Button>
          </div>

          <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-relaxed text-zinc-400">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 size-3.5 shrink-0 rounded border-white/20 bg-canvas text-indigo-400 focus:ring-indigo-400"
            />
            <span>
              {tx(
                'Tôi đồng ý tự nguyện cung cấp email để VnSavingPro gửi bản tin các chủ đề đã chọn theo Luật 91/2025/QH15. ',
                'I explicitly consent to receive digest emails for the selected topics under Law 91/2025/QH15. ',
                '個人情報保護法91/2025に基づき、選択したトピックのメール配信に明示的に同意します。'
              )}
              <a href="/privacy" className="text-indigo-300 underline hover:text-white">
                {tx('Chính sách Quyền riêng tư', 'Privacy Policy', 'プライバシーポリシー')}
              </a>
            </span>
          </label>

          {errorMsg && <div className="text-xs font-medium text-rose-300">{errorMsg}</div>}
        </form>
      )}
    </Card>
  );
}
