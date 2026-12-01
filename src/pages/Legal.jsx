import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Cookie,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { href, navigate, useToast } from '../state.jsx';
import { APP_VERSION } from '../tools.js';
import { Badge, Button, Card, CardHeader, PageHeader, Segmented } from '../components/ui.jsx';

const TAKEDOWN_EMAIL = 'legal@vnsavingpro.vn';
const REPO_ISSUES_URL = 'https://github.com/marcustranvnnb/vnsavingpro/issues';

/** Resolve active Legal Hub tab (`privacy` | `terms` | `banks`) from URL pathname and query params. */
export function resolveLegalTab(pathname = '/legal', params = {}) {
  const queryTab = typeof params?.tab === 'string' ? params.tab.trim().toLowerCase() : '';
  if (queryTab === 'terms') return 'terms';
  if (queryTab === 'banks') return 'banks';
  if (queryTab === 'privacy') return 'privacy';

  const normalized = String(pathname || '/legal')
    .trim()
    .replace(/\/+$/, '')
    .toLowerCase();

  if (normalized === '/terms' || normalized === '/dieu-khoan') return 'terms';
  if (normalized === '/notice-takedown') return 'banks';
  return 'privacy';
}

function LegalBullet({ icon: Icon = CheckCircle2, tone = 'emerald', title, desc }) {
  const toneClass =
    tone === 'amber'
      ? 'bg-amber-500/15 text-amber-300 ring-amber-400/25'
      : tone === 'indigo'
        ? 'bg-indigo-500/15 text-indigo-300 ring-indigo-400/25'
        : 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/25';

  return (
    <div className="flex items-start gap-3 rounded-xl bg-white/[0.02] p-3.5 ring-1 ring-inset ring-white/[0.06]">
      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${toneClass}`}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 space-y-1">
        <div className="text-sm font-medium text-white">{title}</div>
        <p className="text-xs leading-relaxed text-zinc-400">{desc}</p>
      </div>
    </div>
  );
}

export default function Legal({ params = {}, pathname = '/legal', onOpenCookies }) {
  const { tx } = useI18n();
  const notify = useToast();
  const [activeTab, setActiveTab] = useState(() => resolveLegalTab(pathname, params));

  useEffect(() => {
    setActiveTab(resolveLegalTab(pathname, params));
  }, [pathname, params?.tab]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    if (nextTab === 'privacy') {
      navigate('/privacy', { replace: true });
    } else if (nextTab === 'terms') {
      navigate('/terms', { replace: true });
    } else {
      navigate('/legal?tab=banks', { replace: true });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(TAKEDOWN_EMAIL);
      notify(tx(`Đã sao chép ${TAKEDOWN_EMAIL}`, `Copied ${TAKEDOWN_EMAIL}`, `${TAKEDOWN_EMAIL} をコピーしました`));
    } catch {
      notify(TAKEDOWN_EMAIL);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Scale}
        eyebrow={tx(
          `Trung tâm Pháp lý & Tuân thủ ${APP_VERSION} · Hiệu lực 01/01/2026`,
          `Legal & Compliance Hub ${APP_VERSION} · Effective 01/01/2026`,
          `法務・コンプライアンスセンター ${APP_VERSION} · 2026年1月1日発効`
        )}
        title={tx(
          'Chính sách Bảo mật, Điều khoản & Độc lập Ngân hàng',
          'Privacy Policy, Terms & Bank Non-Affiliation',
          'プライバシーポリシー・利用規約・銀行独立宣言'
        )}
        description={tx(
          'Minh bạch hóa quyền bảo vệ dữ liệu cá nhân theo Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP, miễn trừ tư vấn tài chính và quy trình tiếp nhận phản hồi từ các ngân hàng / AMC trong 24–48 giờ.',
          'Transparent personal data safeguards under Law 91/2025/QH15 & Decree 356/2025/ND-CP, financial non-advice disclaimers, and a 24–48h Notice & Takedown channel for banks and AMCs.',
          'ベトナム個人情報保護法91/2025/QH15および政令356/2025に基づくデータ保護、金融助言の免責事項、銀行・AMC向けの24〜48時間削除窓口を明示しています。'
        )}
        actions={
          <Segmented
            size="sm"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              { value: 'privacy', label: tx('Bảo mật (91/2025)', 'Privacy (91/2025)', '個人情報保護') },
              { value: 'terms', label: tx('Điều khoản & Miễn trừ', 'Terms & Disclaimers', '利用規約・免責') },
              { value: 'banks', label: tx('Độc lập Ngân hàng & Gỡ bỏ', 'Bank Non-Affiliation', '銀行独立・削除窓口') },
            ]}
          />
        }
      />

      {activeTab === 'privacy' && (
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <CardHeader
              title={tx(
                '1. Bảo vệ Dữ liệu Cá nhân (Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP)',
                '1. Personal Data Protection (Law 91/2025/QH15 & Decree 356/2025/ND-CP)',
                '1. 個人データ保護方針（法律91/2025/QH15・政令356/2025）'
              )}
              description={tx(
                'VnSavingPro được thiết kế theo nguyên tắc tối thiểu hóa dữ liệu (Zero-PII): mọi mô phỏng tiết kiệm, lương, CIC và ngoại tệ vận hành không cần giấy tờ tùy thân.',
                'VnSavingPro follows strict data minimization (Zero-PII): savings, payroll, CIC, and FX simulations operate without collecting government IDs or bank account numbers.',
                'VnSavingProはデータ最小化（Zero-PII）を徹底し、身分証番号や銀行口座番号を一切収集せずに試算機能を提供します。'
              )}
              right={<Badge tone="success">{tx('Hiệu lực 01/01/2026', 'Effective 01/01/2026', '2026/01/01 施行')}</Badge>}
            />

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <LegalBullet
                icon={Lock}
                tone="emerald"
                title={tx('Không thu thập CCCD, số tài khoản hay OTP', 'Zero ID Numbers, Bank Accounts or OTPs', 'CCCD・口座番号・OTPは一切非収集')}
                desc={tx(
                  'Công cụ CIC (/cic), Sổ tiết kiệm, Lương 2026 và Vườn Tài Sản chỉ xử lý con số giả định hoặc sổ tự ghi chú — tuyệt đối không yêu cầu CCCD/CMND, số thẻ hay mật khẩu ngân hàng.',
                  'The CIC estimator (/cic), Passbook tracker, Payroll 2026, and Orchard only process user-entered estimates — never national IDs, card numbers, or bank credentials.',
                  'CIC試算・通帳管理・給与税計算・仮想果樹園はいずれもユーザー入力の試算値のみを扱い、身分証や銀行認証情報は要求しません。'
                )}
              />
              <LegalBullet
                icon={ShieldCheck}
                tone="indigo"
                title={tx('Kiến trúc Zero Direct Client DB Access', 'Zero Direct Client DB Access', 'クライアントからのDB直接アクセス遮断')}
                desc={tx(
                  'Dữ liệu cục bộ được mã hóa qua cryptoStorage. Khi đăng nhập tự nguyện, quyền truy cập bảng public trên Supabase bị khóa hoàn toàn khỏi trình duyệt (anon/authenticated bị thu hồi, chỉ API backend service_role được phép xử lý).',
                  'Local data is encrypted via cryptoStorage. When optionally signed in, direct browser access to public Supabase tables is revoked; requests pass exclusively through hardened Vercel APIs.',
                  '端末内データはcryptoStorageで暗号化され、任意ログイン時もブラウザからのSupabase直接参照は遮断され、安全なAPI経由でのみ処理されます。'
                )}
              />
              <LegalBullet
                icon={Cookie}
                tone="amber"
                title={tx('Cookie Strict Opt-In (Tắt mặc định)', 'Strict Opt-In Cookies (Off by Default)', '厳格オプトインCookie（既定オフ）')}
                desc={tx(
                  'Cookie tuỳ chọn và đo lường Google Tag Manager mặc định luôn tắt cho đến khi bạn chủ động bấm đồng ý. Bạn có thể thu hồi bất kỳ lúc nào.',
                  'Preference and Google Tag Manager analytics cookies remain strictly disabled until you explicitly opt in, and may be revoked at any time.',
                  '環境設定・分析用GTM Cookieは明示的な同意があるまで既定で無効化されており、いつでも撤回できます。'
                )}
              />
              <LegalBullet
                icon={UserCheck}
                tone="emerald"
                title={tx('Quyền truy cập, xuất JSON & xóa dữ liệu', 'Rights of Access, Export & Erasure', 'アクセス権・JSON出力・削除権')}
                desc={tx(
                  'Theo Luật 91/2025/QH15, bạn có quyền xem, xuất toàn bộ dữ liệu sang JSON từ hộp Công cụ Dữ liệu, tắt cookie không thiết yếu hoặc yêu cầu xóa tài khoản tại Hồ sơ (/profile).',
                  'Under Law 91/2025/QH15, you can inspect or export your data as JSON via the Data modal, revoke non-essential cookies, or delete account data from /profile.',
                  '法律91/2025に基づき、データモーダルでのJSON出力、任意Cookieの撤回、/profileからのアカウント削除が可能です。'
                )}
              />
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/[0.06] pt-4">
              {onOpenCookies && (
                <Button type="button" variant="secondary" size="sm" onClick={onOpenCookies}>
                  <Cookie className="size-3.5 text-amber-300" />
                  {tx('Mở Cài đặt Cookie', 'Open Cookie Settings', 'Cookie設定を開く')}
                </Button>
              )}
              <Button as="a" href={href('profile')} variant="secondary" size="sm">
                <UserCheck className="size-3.5 text-indigo-300" />
                {tx('Quản lý Tài khoản (/profile)', 'Manage Account (/profile)', 'アカウント管理 (/profile)')}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'terms' && (
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <CardHeader
              title={tx(
                '2. Điều khoản Sử dụng & Miễn trừ Trách nhiệm',
                '2. Terms of Use & Financial Disclaimers',
                '2. 利用規約および免責事項'
              )}
              description={tx(
                'Bằng việc sử dụng VnSavingPro, bạn hiểu rõ phạm vi công cụ mô phỏng giáo dục tài chính và tự chịu trách nhiệm cho mọi quyết định giao dịch thực tế.',
                'By using VnSavingPro, you acknowledge that all outputs are educational financial models and not binding advice or brokerage.',
                'VnSavingProの試算結果は教育・参考目的のシミュレーションであり、投資助言や仲介ではありません。'
              )}
              right={<Badge tone="brand">{tx('Tham khảo · Không tư vấn', 'Reference Only', '参考試算ツール')}</Badge>}
            />

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <LegalBullet
                icon={AlertTriangle}
                tone="amber"
                title={tx('Không phải Tư vấn Đầu tư / Tín dụng / Môi giới', 'Not Financial, Credit or Auction Brokerage Advice', '投資助言・信用仲介・競売代理ではありません')}
                desc={tx(
                  'VnSavingPro không cung cấp dịch vụ nhận tiền gửi, cho vay, tư vấn chứng khoán được cấp phép hay môi giới mua bán tài sản bảo đảm. Mọi hợp đồng phải được xác lập trực tiếp với tổ chức tín dụng hoặc tổ chức đấu giá hợp pháp.',
                  'VnSavingPro never accepts deposits, extends credit, gives licensed securities advice, or brokers collateral purchases. Actual transactions occur solely with licensed banks or auction bodies.',
                  '当社は預金受入・融資・投資顧問・担保資産仲介を行いません。実取引は必ず認可金融機関または正規の競売機関と直接行ってください。'
                )}
              />
              <LegalBullet
                icon={FileText}
                tone="indigo"
                title={tx('Độ trễ dữ liệu Lãi suất, Tỷ giá & Thuế/BHXH 2026', 'Rate, FX & Statutory 2026 Reference Freshness', '金利・為替・2026年税制/社会保険の参照精度')}
                desc={tx(
                  'Lãi suất ngân hàng số, tỷ giá Vietcombank và mô hình thuế/BHXH (Luật 109/2025, NQ 110/2025, Luật 41/2024, Luật 74/2025) cập nhật từ nguồn công bố công khai; ưu đãi cá nhân hoá trên app ngân hàng có thể khác biệt theo thời điểm.',
                  'Digital bank yields, Vietcombank FX tables, and 2026 payroll/PIT/BHXH models reflect publicly announced terms and may vary from in-app targeted promos.',
                  'ネット銀行金利・Vietcombank為替・2026年税制/社会保険試算は公開情報に基づく参考値であり、各行アプリ内の個別優遇と異なる場合があります。'
                )}
              />
              <LegalBullet
                icon={Scale}
                tone="emerald"
                title={tx('Thông tin Đấu giá & Pháp lý liên quan (Luật 37/2024/QH15)', 'Collateral Auctions & Statutory Verification', '担保資産競売の確認原則（法律37/2024/QH15）')}
                desc={tx(
                  'Đối với các thông báo thanh lý tài sản ngân hàng hoặc điểm tín dụng CIC, người dùng cần trực tiếp đối chiếu hồ sơ pháp lý gốc tại Cổng Đấu giá Quốc gia (dgts.moj.gov.vn), trang AMC chính thức và cic.gov.vn.',
                  'Users must verify primary auction dossiers and credit reports directly on official portals such as dgts.moj.gov.vn, official bank AMC pages, and cic.gov.vn.',
                  '担保資産の競売情報や信用情報は、必ず国家競売ポータル（dgts.moj.gov.vn）、各行AMC公式サイト、cic.gov.vnの一次情報をご確認ください。'
                )}
              />
              <LegalBullet
                icon={ShieldCheck}
                tone="indigo"
                title={tx('Không mở bình luận công cộng (Tuân thủ NĐ 147/2024/NĐ-CP)', 'No Public User Comment Threads (Decree 147/2024/ND-CP)', '公開コメント欄の非設置（政令147/2024準拠）')}
                desc={tx(
                  'VnSavingPro vận hành thuần túy như công cụ tính toán & dẫn nguồn tra cứu cá nhân hóa, không mở diễn đàn thảo luận hay bình luận công cộng trên trang lãi suất và thông tin tài sản ngân hàng.',
                  'VnSavingPro operates strictly as a calculation and reference utility without open comment threads or forums on bank rate and asset listings.',
                  'VnSavingProは純粋な試算・参照ユーティリティとして設計されており、銀行金利や資産情報ページに公開コメント欄を設けません。'
                )}
              />
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'banks' && (
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <CardHeader
              title={tx(
                '3. Tuyên bố Độc lập Ngân hàng, Nhãn hiệu & Kênh Gỡ bỏ Nội dung',
                '3. Bank Non-Affiliation, Trademarks & Notice-and-Takedown (24–48h)',
                '3. 銀行との非提携宣言・商標および削除要請窓口（24〜48時間対応）'
              )}
              description={tx(
                'Tôn trọng quyền sở hữu trí tuệ, bảo vệ danh tiếng thương hiệu của các ngân hàng Việt Nam và duy trì quy chuẩn thu thập dữ liệu công khai lịch sự.',
                'Committed to respecting Vietnamese bank trademarks, public-only data integrity, and rapid Notice & Takedown response.',
                'ベトナム各銀行の商標権尊重、公開データのみを対象とした礼儀正しい取得、および迅速な削除対応を約束します。'
              )}
              right={<Badge tone="warning">{tx('SLA 24–48 giờ', '24–48h Takedown SLA', '24〜48時間対応')}</Badge>}
            />

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <LegalBullet
                icon={Building2}
                tone="amber"
                title={tx('Không liên kết, không đại diện cho bất kỳ Ngân hàng hay AMC nào', 'No Bank or AMC Affiliation or Endorsement', 'いかなる銀行・AMCとも提携・代理関係なし')}
                desc={tx(
                  'VnSavingPro là dự án công cụ tài chính độc lập, không phải đối tác chính thức, không nhận ủy quyền và không thay mặt Cake by VPBank, LioBank, Timo, TNEX, BIDV AMC, Agribank AMC, VietinBank AMC, MB AMC hay bất kỳ tổ chức tín dụng nào.',
                  'VnSavingPro is an independent utility and is neither partnered with nor authorized by Cake by VPBank, LioBank, Timo, TNEX, BIDV AMC, Agribank AMC, VietinBank AMC, MB AMC, or any financial institution.',
                  'VnSavingProは独立ツールであり、Cake、LioBank、Timo、TNEX、BIDV AMC、Agribank AMC、VietinBank AMC、MB AMC等のいずれの機関とも提携・公認関係にありません。'
                )}
              />
              <LegalBullet
                icon={ShieldCheck}
                tone="emerald"
                title={tx('Không lưu trữ Logo bản quyền & Dẫn link về trang chính thức', 'Zero Copyrighted Logos & Direct Official Outbound Links', 'ロゴ非保存・公式ページへの直接リンク')}
                desc={tx(
                  'Hệ thống không sử dụng file ảnh logo thương hiệu của ngân hàng trong mã nguồn (chỉ hiển thị chữ cái viết tắt BankMark tham chiếu). Mọi thẻ thông tin đều gắn đường dẫn mở trực tiếp tới trang công bố chính thức của ngân hàng.',
                  'No copyrighted bank logo files are hosted in the codebase (only neutral BankMark initials are displayed). Every summary links directly to the bank’s official source page.',
                  '銀行の著作権ロゴ画像は一切保持せず（中立的なイニシャル表記のみ）、各カードから銀行公式ページへ直接遷移するよう設計しています。'
                )}
              />
              <LegalBullet
                icon={CheckCircle2}
                tone="indigo"
                title={tx('Thu thập công khai lịch sự & Lọc bỏ thông tin cá nhân (PII)', 'Polite Public Fetching & Debtor PII Scrubbing', '公開情報のみの礼儀正しい取得＆個人情報除去')}
                desc={tx(
                  'Các script tổng hợp chỉ đọc trang công khai cho phép trong robots.txt với User-Agent minh bạch (VnSavingProBot), tần suất thưa (>= 2 giây/yêu cầu), không bao giờ vượt đăng nhập/CAPTCHA và tự động lọc bỏ tên cá nhân, CCCD, SĐT trong tin phát mại.',
                  'Automated fetchers respect robots.txt with a transparent User-Agent (VnSavingProBot), enforce >= 2s request delays, never bypass auth/CAPTCHA, and scrub individual debtor PII.',
                  '自動取得はrobots.txtを遵守し、透明なUser-Agent・2秒以上の間隔・認証/CAPTCHA非迂回・個人債務者情報の自動マスキングを徹底しています。'
                )}
              />
              <LegalBullet
                icon={Mail}
                tone="amber"
                title={tx('Quy trình Tiếp nhận Điều chỉnh / Gỡ bỏ (Notice & Takedown 24–48h)', 'Notice & Takedown Request Channel (24–48h SLA)', '訂正・削除要請（Notice & Takedown）手続き')}
                desc={tx(
                  'Nếu đại diện ngân hàng, AMC hoặc chủ thể quyền phát hiện sai lệch số liệu hoặc cần gỡ bỏ liên kết/nội dung, vui lòng gửi yêu cầu kèm URL cụ thể — VnSavingPro cam kết xác minh và xử lý trong vòng 24–48 giờ làm việc.',
                  'If a bank, AMC representative, or rights holder requires a correction or immediate removal, send the exact URL — VnSavingPro commits to resolving verified requests within 24–48 business hours.',
                  '銀行・AMC関係者または権利者様からの訂正・削除要請には、該当URLをご連絡いただいてから24〜48営業時間以内に対応いたします。'
                )}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.02] p-4 ring-1 ring-inset ring-white/[0.07]">
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-white">
                  {tx('Kênh liên hệ Pháp lý & Takedown chính thức', 'Official Legal & Notice-Takedown Contacts', '公式法務・削除要請窓口')}
                </div>
                <p className="text-zinc-400">
                  Email: <span className="font-mono text-indigo-200">{TAKEDOWN_EMAIL}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={handleCopyEmail}>
                  <Copy className="size-3.5" />
                  {tx('Sao chép Email', 'Copy Email', 'メールをコピー')}
                </Button>
                <Button
                  as="a"
                  href={REPO_ISSUES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="sm"
                  variant="primary"
                >
                  <ExternalLink className="size-3.5" />
                  {tx('Gửi yêu cầu qua GitHub Issues', 'Report via GitHub Issues', 'GitHub Issuesで報告')}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
