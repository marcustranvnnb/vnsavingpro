import {
  ArrowLeftRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  Gift,
  Landmark,
  Layers,
  Receipt,
  Target,
  Trees,
  TrendingDown,
  Users,
} from 'lucide-react';
import versionInfo from './version.json';

export const APP_VERSION = versionInfo.displayVersion;
export const APP_VERSION_RAW = versionInfo.version;
export const APP_VERSION_DATE = versionInfo.releaseDate;
export const APP_VERSION_LABEL = versionInfo.label;

export const VERSION_HIGHLIGHTS = [
  {
    version: 'v2.9.0.0',
    date: '28/12/2026',
    title: 'Nâng Cấp Giao Diện Mobile-First Toàn Diện ("Nhịp Thở Của Biển") · Workspace 2 Tab/Cuộn · Filter Drawer & Bảng Cố Định Cột',
    items: [
      'Khung Shell & Điều hướng Mobile mới: Header ngữ cảnh hiển thị nút quay về Trang chủ + tên trang hiện tại (touch target 40px), thanh tab nổi Floating Glass Dock chuẩn màu Sea Teal #4F7F78, Bottom Sheet "Thêm" chia lưới 3 nhóm công cụ 2 cột gọn gàng và Footer thu gọn danh mục công cụ.',
      'WorkspaceSplit 2 chế độ trên Mobile (/plan, /fx, /salary, /cic, /calculator, /ladder, /career, /inflation): Mặc định chia 2 Tab dính đầu trang "Thiết lập | Kết quả" (bấm Chạy tự trượt sang Kết quả, 1 chạm Chỉnh thông số, tự resize biểu đồ Chart.js) kèm nút chuyển sang chế độ Cuộn dọc + thanh nhảy 2 chiều và sửa lỗi props trên /cic.',
      'Tối ưu trải nghiệm chạm & dữ liệu di động: Chống tự zoom input trên iOS (16px), đồng bộ màu thanh trình duyệt (theme-color), đưa Toast lên đầu trang tránh đè thanh đáy, Modal/Drawer có header ghim cố định, bảng Table cố định cột đầu + gợi ý vuốt ngang.',
      'Nâng cấp các trang trọng điểm trên Mobile: Trang chủ (3 thẻ KPI không cắt chữ, Spotlight 3 tab vừa 1 hàng, vuốt ngang snap-rail AMC/Blog, lưới công cụ 2×2 & dải tin cậy 2×2), /assets (dải 4 AMC ngang gọn + Filter Bottom Drawer), /rates (dải kỳ hạn vuốt ngang) và /garden (thanh gỗ 6 nút đặt gọn dưới Đảo Mây).',
    ],
  },
  {
    version: 'v2.8.1.1',
    date: '24/12/2026',
    title: 'Đồng Bộ Màn Hình Khởi Động (Loading) & Metadata Theo Giao Diện "Nhịp Thở Của Biển"',
    items: [
      'Thiết kế lại SplashScreen.jsx theo chuẩn "Nhịp Thở Của Biển" (tự động khớp Sea Light #F4F7F6 / #4F7F78 & Sea Dark #0A1618, thanh sóng 7 cột nhấp nhô mượt và bỏ hoàn toàn nền đen tĩnh cũ gây chớp màn hình).',
      'Cập nhật index.html mặc định data-theme="sea-light" cùng tiêu đề & mô tả OpenGraph chuẩn v2.8 để link chia sẻ trên Unikorn & mạng xã hội hiển thị đồng bộ.',
    ],
  },
  {
    version: 'v2.8.1.0',
    date: '24/12/2026',
    title: 'Header Tinh Gọn 7 Điểm Chạm, Mega-Menu 3 Cột & Trang Chủ Bento Command Hub 5 Tầng',
    items: [
      'Tinh gọn Header Desktop lên 64px thoáng đãng (giảm từ 13 → 7 điểm chạm): Logo, 3 trụ cột chính (Kế hoạch · Tài sản AMC · Lương & BHXH), Mega-Menu 3 cột Khám phá và 1 nút DisplayPrefsPopover gom Giao diện Sáng/Biển Đêm, Nhịp sóng, Ngôn ngữ & Phiên bản.',
      'Tái cấu trúc Trang chủ từ 10 tầng xuống 5 tầng tập trung (giảm ~45% chiều dài cuộn): Hero 2 cột tích hợp thẻ 2-in-1 (Ước tính nhanh | Sóng 24 tháng), Spotlight 3 tab tương tác (Tài sản 4 AMC · Lãi suất 4 NH số · Blog Lập luận) và khu Hộ gia đình + 4 công cụ gợi ý theo giai đoạn (kèm mở rộng 14 công cụ).',
      'Gom gọn Bản tin Email (opt-in Luật 91/2025) song song thẻ Cộng đồng Unikorn & Quẻ Lộc Miu Vàng cùng dải Tin Cậy & Pháp lý 1 hàng ngang sắc nét, đồng bộ 100% hệ màu "Nhịp Thở Của Biển".',
    ],
  },
  {
    version: 'v2.8.0.0',
    date: '24/12/2026',
    title: 'Hệ Thống Giao Diện "Nhịp Thở Của Biển" (Sea Light & Sea Dark) + Ngăn Drawer & Lời Chào Thân Thiện',
    items: [
      'Ra mắt hệ thống theme đôi "Nhịp Thở Của Biển" (Sea Light dịu mắt mặc định #F4F7F6 / #4F7F78 & Biển Đêm Sea Dark #0A1618) kèm công tắc Sáng/Đêm và Bật/Tắt chuyển động sóng ngay trên Header & menu Mobile (lưu mã hóa UI_PREFS_STATE).',
      'Bổ sung 3 component mới tái sử dụng: BreathingWaveHero (24 thanh tháng tạo dáng sóng thở nhịp 6 giây lấy từ dữ liệu thực), HumanGreetingBar (lời chào theo khung giờ + nhắc nhẹ duy nhất cho sổ sắp đáo hạn ≤14 ngày) và WaveCrestProgress / PassbookWaveFill.',
      'Nâng cấp primitive Drawer (ngăn trượt bên phải trên Desktop / Bottom Sheet trên Mobile) áp dụng cho Thêm/Cập nhật tài sản trên /assets kèm hiệu ứng gợn sóng và thông báo thân thiện, giữ nguyên 10/12 Vercel Functions & Zero UGC.',
    ],
  },
  {
    version: 'v2.7.5.0',
    date: '24/12/2026',
    title: 'Redesign Quản Lý & Cập Nhật Tài Sản Toàn Diện (/assets · /profile · /fx · /garden)',
    items: [
      'Trang Tài sản Thanh lý (/assets): Nâng cấp nút Thêm / Cập nhật Asset, Làm mới dữ liệu, chuyển chế độ Thẻ / Danh sách gọn, lưu Watchlist (Bookmark), cập nhật giá/trạng thái/tiến độ khảo sát & ghi chú riêng mã hóa cục bộ (BANK_ASSETS_OVERRIDES_STATE — Zero UGC theo NĐ 147/2024).',
      'Hồ sơ Tài sản 360° & Kệ Sổ (/profile): Bổ sung nút Cập nhật nhanh & Đồng bộ Cloud trên Bảng Cân Đối 360° (tự động tính lại theo sự kiện cập nhật), thêm Chỉnh sửa sổ, Tái tục gốc + lãi 1 chạm, lọc quỹ & sắp xếp trên Kệ Sổ Tiết Kiệm.',
      'Ngoại tệ FX (/fx) & Đảo Mây (/garden): Hỗ trợ chỉnh sửa trực tiếp từng khoản nắm giữ FX, xóa nhanh dòng mẫu Bot, chọn nhanh tiền tệ từ bảng tỷ giá Vietcombank, xóa mốc cảnh báo và thêm hộp thoại Cập nhật Cây Tài Sản (mục tiêu, vốn, kỳ hạn, giống cây, ô đất 1–12).',
    ],
  },
  {
    version: 'v2.7.4.9',
    date: '07/12/2026',
    title: 'Làm Mới Giao Diện, Responsive Đa Màn Hình & Trang Chủ Mới (Tài Sản AMC · Blog · Bản Tin)',
    items: [
      'Trang chủ mới: Hero co giãn mượt từ 320px đến màn hình lớn, bộ KPI 4 ô (lãi 12T, ~5.861 tin 4 AMC, số bài Blog, Vườn Ảo), khu Spotlight Sàn Tài sản Thanh lý (tổng tin từng cổng AMC, 3 tài sản nổi bật kèm số ngày đã đăng & PDF), Blog lập luận kèm #tag và ô Đăng ký Bản tin email ngay trên trang chủ.',
      'Responsive toàn trang: mở rộng khung Mobile lên 600px cho điện thoại lớn, thanh tab dưới gồm Trang chủ · Kế hoạch · Tài sản NH · Lương, menu Thêm không trùng/thiếu công cụ kèm lối tắt Blog · Pháp lý · Vinh danh, thanh điều hướng PC ghim /assets và tự thu gọn trên laptop 1024–1180px.',
      'Tinh chỉnh giao diện: thẻ kính mờ (glass), nền hero đa sắc, dải chip vuốt ngang trên màn hình hẹp, viền focus dễ nhìn khi dùng bàn phím và huy hiệu Unikorn co giãn không tràn khung.',
    ],
  },
  {
    version: 'v2.7.4.8',
    date: '01/12/2026',
    title: 'Đọc File PDF Tài Sản AMC, Tuổi Tin Theo Ngày Đăng & Thống Kê Tổng Tin Trên Từng Cổng',
    items: [
      'Trang bị bộ trích xuất file PDF đính kèm (scripts/_lib/pdfAssetExtractor.js) tự động tải lịch sự các file .pdf thuộc allowlist 4 AMC, tách văn bản FlateDecode/ToUnicode CMap (đồng thời che PII theo Luật 91/2025/QH15) để bổ sung giá/diện tích/tóm tắt hoặc nhận diện bản scan đóng dấu.',
      'Tách bạch Ngày bắt đầu đăng (publishedDate) với Ngày đấu giá (auctionDate) và hiển thị trực tiếp số ngày đã đăng so với hôm nay (VD: Đăng từ 18/11/2026 · 13 ngày trước) cùng bộ lọc Có file PDF trên /assets.',
      'Tự động đọc tổng số tài sản đang niêm yết trên từng trang gốc (X-WP-Total, huy hiệu portal MB AMC, ước lượng phân trang Agribank & VietinBank AMC) hiển thị ngay trên từng thẻ ngân hàng và KPI tổng quan.',
    ],
  },
  {
    version: 'v2.7.4.7',
    date: '01/12/2026',
    title: 'Blog Lập Luận & Giải Pháp, Đăng Ký Bản Tin Email & Đồng Bộ Tài Sản AMC Hằng Ngày',
    items: [
      'Nâng cấp Blog (/blog) thêm 2 chuyên mục Tư duy Lập luận Tài chính & Tài sản Thanh lý AMC, bộ lọc dạng bài (Lập luận & Giải pháp / Hướng dẫn), bộ lọc #tag có đếm, khung 3 bước (Vấn đề → Lập luận → Giải quyết) và tìm kiếm toàn văn.',
      'Ra mắt tính năng Subscribe Bản tin Email (Blog, Lãi suất NH số, Tài sản AMC) tuân thủ opt-in Luật 91/2025/QH15 với 1 chạm Hủy đăng ký, đồng bộ vào bảng Supabase newsletter_subscribers & Resend mà giữ nguyên 10/12 Vercel Functions.',
      'Nâng cấp Sàn Tài Sản /assets tự động đồng bộ hằng ngày (09:00 AM UTC+7), phát hiện tài sản mới/đổi giá và tự gắn thẻ Đã thanh lý / Đã gỡ tại trang gốc giúp người dùng không cần bấm vào tin hết hạn.',
    ],
  },
  {
    version: 'v2.7.4.6',
    date: '01/12/2026',
    title: 'Nâng Cấp Backend Supabase Server (@supabase/server, JWKS & New API Keys)',
    items: [
      'Cài đặt gói chính thức @supabase/server v1.4.1 cùng skill supabase-server, bổ sung SUPABASE_JWKS_URL trên Vercel & môi trường local (cùng SUPABASE_PUBLISHABLE_KEY / SUPABASE_SECRET_KEY).',
      'Nâng cấp api/_lib/supabase.js hỗ trợ xác thực JWT bất đối xứng tốc độ cao qua JWKS (verifyCredentials @supabase/server/core kèm fallback /auth/v1/user), tách header apikey chuẩn cho khóa sb_secret_ và chặn an toàn chuỗi bị che.',
    ],
  },
  {
    version: 'v2.7.4.5',
    date: '01/12/2026',
    title: 'Wave 2 Hoàn Tất (/assets): Cổng Kiểm Toán Tự Động PII & Domain Allowlist 4 AMC',
    items: [
      'Bổ sung script scripts/audit-bank-assets.js (npm run audit:assets) kiểm tra tự động 100% URL chuẩn HTTPS thuộc 4 AMC chính thức, 0 PII tồn dư theo Luật 91/2025/QH15, 0 HTML thô/bản ghi trùng lặp và 0 tin chọn đơn vị thẩm định/đấu giá.',
      'Rà soát tự động tuân thủ Luật 91/2025 (cấm NĐ 13/2023), Nghị định 147/2024 (Zero UGC), không logo ngân hàng có bản quyền trong public/, giữ nguyên giới hạn 10/12 Vercel Functions và khóa cổng CI trong sync-bank-assets.yml.',
    ],
  },
  {
    version: 'v2.7.4.4',
    date: '01/12/2026',
    title: 'Wave 2 (/assets) Đợt 4: Cầu Nối 1 Chạm (/assets → /plan & /cic) & Checklist Luật 37/2024/QH15',
    items: [
      'Bổ sung cầu nối 1 chạm từ từng thẻ tài sản trên /assets sang Kế hoạch Tích lũy (/plan — nạp tự động mục tiêu quỹ cọc 20%) và Mô phỏng Vay & CIC (/cic — nạp giá khởi điểm & vốn trả trước 30%, kèm banner quay lại /assets).',
      'Tích hợp Checklist Thẩm Định Đấu Giá 6 bước theo Luật Đấu giá tài sản sửa đổi 37/2024/QH15 & Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (tính sẵn khung tiền đặt trước 5%–20%, không mở bình luận UGC theo NĐ 147/2024).',
    ],
  },
  {
    version: 'v2.7.4.3',
    date: '01/12/2026',
    title: 'Ra Mắt Dashboard Tài Sản Thanh Lý Ngân Hàng (/assets) Với 78 Tin Thực Tế Từ 4 AMC',
    items: [
      'Khai trương trang /assets (/tai-san-thanh-ly, /amc) tổng hợp 78 tin thanh lý thực tế đã qua lọc PII từ 4 cổng AMC chính thức (BIDV AMC 15 · Agribank AMC 30 · VietinBank AMC 10 · MB AMC 23).',
      'Trang bị bộ KPI tổng quan, thẻ mở thẳng từng trang ngân hàng chính thức (khóa domain allowlist HTTPS), lọc nhanh theo từ khóa, ngân hàng, loại tài sản, tỉnh thành, khoảng giá khởi điểm và Cổng Đấu giá Quốc gia.',
    ],
  },
  {
    version: 'v2.7.4.2',
    date: '01/12/2026',
    title: 'Wave 2 (/assets) Đợt 2: VietinBank AMC & MB AMC, Bộ Gộp Dữ Liệu & GitHub Actions Sync',
    items: [
      'Hoàn thiện đủ bộ 4 scraper AMC ngân hàng với scripts/scrape-vietinbankamc.js (VietinBank AMC) và scripts/scrape-mbamc.js (MB AMC), hợp nhất vào scripts/scrape-bank-assets.js (npm run scrape:assets) có chế độ bảo toàn dữ liệu khi mất mạng tạm thời.',
      'Thiết lập lịch đồng bộ định kỳ .github/workflows/sync-bank-assets.yml (Node 24 LTS) cập nhật trực tiếp src/data/scraped/bank-assets.json và giữ nguyên giới hạn 10/12 Vercel Free-Tier Functions.',
    ],
  },
  {
    version: 'v2.7.4.1',
    date: '01/12/2026',
    title: 'Wave 2 (/assets) Đợt 1: Bộ Thu Thập BIDV AMC & Agribank AMC Qua PoliteFetch + PII Scrubber',
    items: [
      'Xây dựng scripts/scrape-bamc.js (BIDV AMC) đọc WP REST JSON + fallback HTML trang chủ, tự động loại tin chọn đơn vị thẩm định/đấu giá/luật sư.',
      'Xây dựng scripts/scrape-agribankamc.js (Agribank AMC) tách riêng luồng Đấu giá tài sản và Đấu giá khoản nợ (DEBT), cùng chạy qua politeFetch & assetPiiScrubber.',
    ],
  },
  {
    version: 'v2.7.4.0',
    date: '01/12/2026',
    title: 'Wave 2 Khởi Động (/assets): Schema Tài Sản Thanh Lý Ngân Hàng, PII Scrubber & Allowlist 4 AMC',
    items: [
      'Khởi tạo chuẩn dữ liệu src/data/scraped/bank-assets.json và bộ lọc pháp lý scripts/_lib/assetPiiScrubber.js chuẩn bị cho Dashboard Tài sản Thanh lý Ngân hàng (/assets — BIDV AMC, Agribank AMC, VietinBank AMC, MB AMC).',
      'Khóa chặt Domain Allowlist chỉ cho phép liên kết HTTPS chính chủ từ 4 cổng AMC, tự động loại tin tuyển dụng/chọn đơn vị thẩm định và che sạch thông tin cá nhân người vay (tên cá nhân, CCCD/CMND, SĐT, email) theo Luật 91/2025/QH15.',
    ],
  },
  {
    version: 'v2.7.3.5',
    date: '01/12/2026',
    title: 'Sync-3 & Pháp lý L3: Engine Đồng Bộ Client & Polite Scraper Guard',
    items: [
      'Xây dựng client sync engine src/utils/wealthCloudSync.js (pullWealthState, pushWealthState, scheduleWealthPush debounce 1500ms, gộp 3 chiều mergeWealthStates không làm mất cây/cấp nhà và tự động bỏ qua Demo) — hoàn tất trọn vẹn Priority Wave 1 (v2.7.3.0 → v2.7.3.5).',
      'Chuẩn hóa thu thập dữ liệu công khai với scripts/_lib/politeFetch.js: tự động đọc robots.txt, gửi User-Agent minh bạch VnSavingProBot/2.7 và giãn cách tối thiểu 2 giây/request trên toàn bộ bộ cập nhật lãi suất số.',
    ],
  },
  {
    version: 'v2.7.3.4',
    date: '01/12/2026',
    title: 'Sync-2: API Đồng Bộ Tài Sản Đám Mây (wealth_sync · Optimistic Locking 409)',
    items: [
      'Xây dựng module server-only api/_lib/wealthSync.js và tích hợp GET ?resource=wealth_sync + POST action sync_wealth_state ngay trong /api/ecosystem (giữ nguyên 10/12 Vercel Functions).',
      'Kiểm soát khóa lạc quan theo sync_version (trả về 409 Conflict kèm serverState nếu lệch phiên bản từ thiết bị khác), giới hạn payload <= 64KB, bảo vệ tài khoản Demo (403) và lưu bền vững qua service_role.',
    ],
  },
  {
    version: 'v2.7.3.3',
    date: '01/12/2026',
    title: 'Sync-1: Hạ Tầng SQL Cloud Wealth Sync & 6 Khóa Lưu Trữ Mã Hóa Mới',
    items: [
      'Chuẩn bị migration SQL dùng chung 1 lần (user_wealth_state, shared_garden_snapshot và profiles.consent_accepted_at) với khóa cứng Zero Direct Client DB Access (service_role only).',
      'Bổ sung 6 khóa lưu trữ mã hóa kèm schema validator & chống XSS trong cryptoStorage.js (ISLAND_CONFIG_STATE, PASSBOOK_ARCHIVE_STATE, GOLD_PORTFOLIO_STATE, GOAL_BUCKETS_STATE, STREAK_STATE, QUEST_STATE) và hàm tự động chuyển đổi an toàn vnsaving_sky_island_config_v2.',
    ],
  },
  {
    version: 'v2.7.3.2',
    date: '01/12/2026',
    title: 'Pháp lý L2: Quyền Tự Xóa Dữ Liệu Cloud (delete_account) & Đồng Ý Tường Minh',
    items: [
      'Bổ sung tính năng tự xóa vĩnh viễn tài khoản & toàn bộ dữ liệu Cloud (Right to Erasure theo Luật 91/2025/QH15) qua Modal xác nhận 2 bước (nhập DELETE) trong Hồ sơ (/profile) và API server-only delete_account gọi Supabase Auth Admin service_role (bảo vệ tuyệt đối Tài khoản Demo).',
      'Thêm checkbox đồng ý tường minh (mặc định bỏ tích, liên kết /privacy và /terms) kèm ghi nhận thời điểm consent_accepted_at khi đăng ký tài khoản mới trong AuthModal.',
    ],
  },
  {
    version: 'v2.7.3.1',
    date: '01/12/2026',
    title: 'Pháp lý L1.2: Trung Tâm Pháp Lý /legal & Tuyên Bố Độc Lập Ngân Hàng',
    items: [
      'Ra mắt trang Trung tâm Pháp lý 3 ngôn ngữ (/legal, /privacy, /terms, /notice-takedown) gồm 3 mục: Chính sách Bảo mật Luật 91/2025/QH15 & NĐ 356/2025, Điều khoản & Miễn trừ Tư vấn tài chính, và Tuyên bố Độc lập Ngân hàng & Kênh gỡ bỏ 24–48h.',
      'Bổ sung hộp Tuyên bố Độc lập Ngân hàng cùng các liên kết nhanh Bảo mật / Điều khoản / Độc lập & Gỡ bỏ ngay tại Footer của toàn nền tảng.',
    ],
  },
  {
    version: 'v2.7.3.0',
    date: '01/12/2026',
    title: 'Pháp lý L1: Strict Opt-In Cookie & Cập Nhật Luật 91/2025/QH15 + NĐ 356/2025/NĐ-CP',
    items: [
      'Chuyển toàn bộ cơ chế cookie sang Strict Opt-In: isAnalyticsAllowed() trả false mặc định và các tuỳ chọn không thiết yếu trong CookieBanner đều bỏ tích sẵn cho tới khi người dùng chủ động đồng ý.',
      'Cập nhật thông báo bảo vệ dữ liệu trên /cic và engine CIC/Vay mua nhà từ Nghị định 13/2023/NĐ-CP sang Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 & Nghị định 356/2025/NĐ-CP (hiệu lực 01/01/2026).',
    ],
  },
  {
    version: 'v2.7.2.0',
    date: '27/11/2026',
    title: 'Tăng Cường Bảo Mật Lớp Sâu: Chống CPU DoS, Origin Guard, Timing-Safe & CSP Cứng',
    items: [
      'Bổ sung module bảo mật dùng chung api/_lib/security.js: so sánh khóa bí mật chống Timing Attack (SHA-256 + timingSafeEqual), chặn request POST/DELETE trái phép từ domain lạ (Origin Guard) và gắn bộ Security Headers trên mọi API.',
      'Chống treo CPU & spam: giới hạn mảng đầu vào trong /api/calculate (tối đa 12 ngân hàng so sánh, 30 danh mục FX, 120 tháng bậc thang) và siết /api/feedback (8 req/phút, ID UUID, giới hạn snapshot 4KB).',
      'Siết chặt Content-Security-Policy trong vercel.json (loại bỏ unsafe-inline khỏi script-src) và bổ sung COOP / CORP / X-Permitted-Cross-Domain-Policies.',
    ],
  },
  {
    version: 'v2.7.1.0',
    date: '27/11/2026',
    title: 'Khóa Cứng Bảo Mật Zero Direct DB Access, Chống DoS & Chống Chiếm Quyền API',
    items: [
      'Đóng toàn bộ quyền truy cập trực tiếp schema & bảng public từ trình duyệt (anon/authenticated): chuyển đọc/cập nhật hồ sơ (profiles) sang Vercel API (/api/ecosystem) với whitelist cột an toàn để người dùng không thể xem cấu trúc DB hay nâng quyền.',
      'Bịt các lỗ hổng chiếm quyền & bơm dữ liệu: chống chiếm quyền ủy quyền tài chính (accept_steward_mandate), kiểm tra email khớp lời mời (/api/collaborations), cấm ghi đè mã chia sẻ ẩn danh (/api/plans với crypto.randomBytes 8 ký tự), và tính lại điểm bình chọn từ DB.',
      'Chống sập hệ thống (Anti-DoS): tách ngưỡng email Resend (chỉ tạm dừng gửi mail, không khóa toàn app), fail-closed /api/cron/sync-rates, khóa cache-busting & header X-Forwarded-For giả mạo, và giới hạn 128KB payload trong readJsonBody.',
    ],
  },
  {
    version: 'v2.7.0.1',
    date: '26/11/2026',
    title: 'Hotfix Portal Modal, Sửa Lỗi Đảo Mây & Nạp Sẵn Tài Khoản Demo 1 Chạm',
    items: [
      'Khắc phục thiếu import Card trong IsometricSkyIsland.jsx và chuẩn hoá nạp dữ liệu mẫu Tài khoản Demo (cryptoStorage.load/save, vị trí plotIndex, monthlyFixedExpense) trong AuthContext.jsx.',
      'Nâng cấp Modal dùng chung (ui.jsx) render qua ReactDOM.createPortal vào document.body để hộp thoại luôn căn giữa chuẩn viewport trên các trang dài có hiệu ứng animate-fade như /garden.',
    ],
  },
  {
    version: 'v2.7.0.0',
    date: '25/11/2026',
    title: 'Bộ Asset 2.5D Đảo Mây · 8 Chu Kỳ Cây · 5 Cấp Nhà Gắn Core Plan & Hiệu Ứng Động',
    items: [
      'Trang bị bộ 63 asset 2.5D tách nền chuẩn game (public/assets/garden/): Bản đồ Đảo Mây 2.5D, 14 cây Việt Nam trưởng thành, 28 sprite 7 chu kỳ sinh trưởng đầu, 5 cấp Ngôi Nhà tiến hóa, Ô đất khóa, 4 dáng Miu Vàng 3D & Bộ Quả Bí Ẩn.',
      'Nâng cấp cây kế hoạch lên đủ 8 Chu Kỳ Sinh Trưởng (Gieo Hạt → Nảy Mầm → Cây Con → Cây Non → Trưởng Thành → Đơm Hoa → Kết Trái Non → Thu Hoạch & Quả Bí Ẩn) kèm thanh xem trước từng chu kỳ 1→8.',
      'Liên kết trực tiếp Đảo Mây với Kế Hoạch Core (/plan, Kệ Sổ, /fx, /cic): nâng cấp Nhà Lv.1→Lv.5 để mở khóa từ 6 lên 12 ô đất cùng 4 công trình (Đài Phun Nước, Cổng Ngọc, Thác Nước Bứt Tốc, Rương Kho Báu) và bộ hiệu ứng gió thổi, tưới nước bay chữ +VND, mưa rào & đêm trăng đom đóm.',
    ],
  },
  {
    version: 'v2.6.0.0',
    date: '25/11/2026',
    title: 'Đảo Mây Tài Sản 2.5D Isometric Cá Nhân Hóa (/garden)',
    items: [
      'Nâng cấp Khu Vườn Ảo thành Hòn Đảo Mây 2.5D Isometric lơ lửng giữa bầu trời xanh với 12 ô đất 3D, thác nước xanh biếc, hồ sen, chòi tranh vàng, đài phun nước pha lê và cổng thần kỳ.',
      'Bổ sung thanh HUD Game (Cấp độ Đảo Lv, XP, số Quả Bí Ẩn 💎, Tổng tài sản 🪙, đổi 3 thời tiết & Zoom) và thanh Công cụ gỗ bên trái (Bách khoa 14 cây, Trồng cây, Tưới cây, Thu hoạch Quả Bí Ẩn, Trang trí Đảo, gọi Miu Vàng).',
      'Cho phép bấm chọn từng ô đất để gieo cây mới, bật chế độ Di chuyển cây giữa 12 ô đất và tùy chỉnh công trình trang trí / đặt tên khu vườn riêng.',
    ],
  },
  {
    version: 'v2.5.1.0',
    date: '24/11/2026',
    title: 'Đồng Bộ Toàn Nền Tảng v2.5 & Tài Khoản Demo 1 Chạm (demo@vnsavingpro.vn)',
    items: [
      'Ra mắt Tài khoản Demo 1 chạm (demo@vnsavingpro.vn / VnSavingDemo2026!) trong Đăng nhập, Hồ sơ & Trang chủ: tự động nạp sẵn 4 cây Việt Nam trong Khu Vườn Ảo (/garden), Kệ Sổ Thực Tế, thông số Cặp đôi (/plan) và Tài Sản 360° để dùng thử trọn vẹn không cần đăng ký.',
      'Đồng bộ toàn bộ tiêu đề, nhãn phiên bản động theo v2.5.1.0 và nội dung nổi bật trên Trang chủ, Hệ sinh thái, Hồ sơ, Vườn Ảo, Blog, CIC & Bảo mật ngân hàng số.',
    ],
  },
  {
    version: 'v2.5.0.0',
    date: '24/11/2026',
    title: 'Khu Vườn Ảo Việt Nam 3 Thời Tiết & 14 Giống Cây Đặc Sản (/garden)',
    items: [
      'Nâng cấp /garden thành Khu Vườn Ảo Toàn Cảnh: nhìn thấy tất cả các cây kế hoạch của bạn cùng mọc trên một mảnh vườn với 3 chế độ thời tiết (Ban mai nắng ấm ☀️ · Mưa rào tưới mát 🌧️ · Đêm trăng đom đóm 🌙) và Mèo Chiêu Tài Miu Vàng tuần tra chăm vườn.',
      'Mở rộng từ 6 lên 14 giống cây Việt Nam 3 miền: Sen Hồng Đồng Tháp (0.25–1N), Quất Tứ Liên Hà Nội (0.5–1.5N), Thanh Long Bình Thuận (0.5–2N), Đào Bích Nhật Tân (1–2.5N), Dừa Xiêm Xanh Bến Tre (2–3.5N), Cà Phê Tây Nguyên (2–4N), Vải Thiều Lục Ngạn (3–5N), Xoài Cát Hòa Lộc (3–5N), Vú Sữa Lò Rèn (4–6N), Bưởi Da Xanh (4–7N), Sầu Riêng Ri6 (5–10N), Chè Shan Tuyết Cổ Thụ Hà Giang (6–12N), Tre Ngà Thánh Gióng (8–25N), Mai Vàng & Trầm Hương (10–40N).',
      'Thêm Bách Khoa 14 Loài Cây & Quả Bí Ẩn cùng thao tác chạm trực tiếp vào từng cây trong vườn ảo để tưới cây và thu hoạch Quả Bí Ẩn.',
    ],
  },
  {
    version: 'v2.4.0.0',
    date: '24/11/2026',
    title: 'Linh vật Mèo Chiêu Tài Miu Vàng & Trải nghiệm Dễ thương',
    items: [
      'Ra mắt linh vật Mèo Chiêu Tài "Miu Vàng" (Maneki-neko) đồng hành xuyên suốt VnSavingPro với 5 biểu cảm SVG (Vẫy tay chiêu tài, Mèo làm vườn đội nón lá, Mèo cố vấn đeo kính, Mèo ăn mừng tung hoa vàng & Mèo cổ vũ).',
      'Thêm tính năng Xoa đầu Mèo Chiêu Tài tích điểm Hên & Rút Quẻ Lộc Tiết Kiệm mỗi ngày (8 quẻ đại cát 3 ngôn ngữ VI/EN/JA) ngay trên Header, Footer & Trang chủ.',
      'Đưa Mèo Làm Vườn Miu Vàng đứng canh bên cạnh từng Cây Kế Hoạch Việt Nam trong /garden và hướng dẫn từng bước Onboarding 30 giây.',
    ],
  },
  {
    version: 'v2.3.0.0',
    date: '24/11/2026',
    title: 'Khu Vườn Cây Kế Hoạch Việt Nam & Quả Bí Ẩn (/garden)',
    items: [
      'Gieo hạt giống kế hoạch tài chính với 6 loài cây đặc sản Việt Nam khớp theo số năm dự kiến (Thanh Long 1–2N, Cà Phê Tây Nguyên 2–4N, Xoài Cát Hòa Lộc 3–5N, Bưởi Da Xanh 4–7N, Sầu Riêng Ri6 5–10N, Mai Vàng & Trầm Hương 10+N).',
      'Xác thực tiền đã đóng hàng tháng (hoặc đối chiếu Kệ Sổ Thực Tế) giúp cây nảy mầm, trổ hoa và tự động tăng tốc sinh trưởng nếu bạn gửi vượt kế hoạch; theo dõi cùng lúc nhiều cây cho nhiều kế hoạch.',
      'Chạm mốc 100% thu hoạch để mở khóa Quả Bí Ẩn hiếm (Quả Hồng Ngọc Thanh Long, Xoài Kim Cương Hòa Lộc, Sầu Riêng Hoàng Kim Ri6, Trầm Hương Kỳ Nam...).',
    ],
  },
  {
    version: 'v2.2.0.1',
    date: '24/11/2026',
    title: 'Minh bạch Dữ liệu Mẫu / Bot Tham khảo trên Toàn Nền tảng',
    items: [
      'Gắn nhãn rõ ràng 🤖 "Bot tạo · Dữ liệu mẫu tham khảo" trên toàn bộ mẫu kế hoạch seed, hồ sơ chuyên gia minh họa (/ecosystem), bài viết Blog biên soạn mẫu (/blog), sổ tiết kiệm mẫu, danh mục FX khởi tạo, mã giới thiệu mẫu (/referral) và nhóm đóng góp minh họa (/contributors).',
    ],
  },
  {
    version: 'v2.2.0.0',
    date: '24/11/2026',
    title: 'Kệ Sổ Tiết Kiệm Thực Tế (.ics) · Tài Sản 360° · CIC & Mua Nhà 2 Giai Đoạn Lãi · Blog Tương Tác',
    items: [
      'Ra mắt Kệ Sổ Tiết Kiệm Thực Tế trong Hồ sơ: theo dõi sổ đang gửi tại Cake, Timo, LioBank, TNEX, tính lãi thực tế tới hôm nay theo chuẩn TT14 và xuất file lịch nhắc đáo hạn .ics (Google/Apple Calendar).',
      'Bổ sung Bảng Cân Đối Tài Sản 360° Hợp Nhất (VND Tiết kiệm + Ngoại tệ FX Vietcombank + Lương Net 2026 + Điểm sức khoẻ 0–100) ngay trên Hồ sơ & Lập kế hoạch.',
      'Ra mắt Trình mô phỏng Điểm Tín dụng CIC (403–706 · Hạng 1–10 · Cầm cố sổ tiết kiệm) & Bài toán Mua nhà 2 giai đoạn lãi suất vs. Thuê nhà (/cic), cùng Mini-Calculator chạy API trực tiếp trong từng bài viết Blog.',
    ],
  },
  {
    version: 'v2.1.0.0',
    date: '24/11/2026',
    title: 'Bảo mật & Ưu đãi mở tài khoản Ngân hàng số · Blog Tài chính VnSavingPro · Tối ưu v2.0',
    items: [
      'Bổ sung chuyên mục Bảo mật Pháp lý (NHNN, Bảo hiểm tiền gửi DIV, sinh trắc học QĐ 2345, khóa vòng chính chủ) & Ưu đãi mở tài khoản cho Cake, Timo, LioBank, TNEX (/referral & tab Bảo mật & Ưu đãi trong Lãi suất) kèm bộ quản lý Mã giới thiệu cá nhân & QR.',
      'Ra mắt Blog Kiến thức & Chiến lược Tài chính (/blog) với 8 bài phân tích chuyên sâu 3 ngôn ngữ (VI · EN · JA), tìm kiếm, lưu bài đọc sau và liên kết trực tiếp tới từng công cụ tính toán.',
      'Khắc phục lưu bình chọn/clone mẫu cộng đồng lên Supabase, khôi phục Tab Trợ cấp BHXH từ Hồ sơ, đồng bộ 2 chiều Hồ sơ Quản trị viên và mở rộng sao lưu Cloud/JSON cho Ngoại tệ FX & Lương 2026.',
    ],
  },
  {
    version: 'v2.0.0.0',
    date: '23/11/2026',
    title: 'VnSavingPro v2.0: Nền tảng Quản lý Tài sản 4 Vai trò, Ngoại tệ FX & Lương–BHXH 2026',
    items: [
      'Định vị nền tảng quản lý tài sản cho Cá nhân, Cặp đôi & Gia đình với vòng đời linh hoạt (đổi Cặp đôi, nâng cấp Cặp đôi -> Gia đình, hoặc tạo Gia đình từ đầu).',
      'Hệ sinh thái 4 Vai trò mới: Cá nhân, Chuyên gia tài chính xác thực, Người lập kế hoạch được cộng đồng bình chọn (kèm tính năng Clone mẫu thực tế 1 chạm) và Người quản trị tài chính.',
      'Ra mắt Bộ công cụ Tỷ giá Ngoại tệ FX (Vietcombank trực tiếp + so sánh lãi tiết kiệm VND) và Bộ Lương–Thuế TNCN 5 bậc (NQ 110 & Luật 109/2025)–BHXH–Trợ cấp theo Luật 2026.',
    ],
  },
  {
    version: 'v1.12.0.0',
    date: '23/11/2026',
    title: 'Tinh gọn Header, Màn hình mở đầu, Onboarding 3 bước & Mời lập kế hoạch chung',
    items: [
      'Ẩn nút chuyển chế độ màn hình thủ công để giao diện tự động tối ưu âm thầm trên Mobile, Tablet, Foldable Duo và Desktop.',
      'Tinh gọn thanh Header với spotlight nổi bật cho Lập kế hoạch & Lãi suất, thêm màn hình mở đầu thương hiệu và làm mới CTA Trang chủ theo từng ngữ cảnh.',
      'Ra mắt luồng Onboarding 3 bước (Hồ sơ -> Mục tiêu -> Con số mẫu) cùng tính năng mời bạn đời/gia đình lập kế hoạch chung trong Profile.',
    ],
  },
  {
    version: 'v1.11.0.0',
    date: '23/11/2026',
    title: 'Tối ưu Free-Tier 0đ, Giảm 40%+ JS Trang chủ, Siết RLS & Chống Auto-Pause',
    items: [
      'Cắt ~80% Vercel invocations trên Trang chủ bằng CDN Edge Cache 24h cho lãi suất, pre-seed Ước tính nhanh và gom batch telemetry Supabase Free-Tier.',
      'Lazy-load Supabase Auth SDK ra chunk riêng (-40%+ JS tải đầu cho khách), tối ưu tải GTM theo đồng thuận cookie & thêm cache bất biến cho /assets/*.',
      'Siết chặt RLS bảng saved_plans/user_feedback, thêm cron giữ ấm Supabase mỗi 5 ngày, nâng chuẩn Node 24 LTS và dọn cấu hình dư thừa.',
    ],
  },
  {
    version: 'v1.10.0.0',
    date: '23/11/2026',
    title: 'Đồng bộ lãi suất đầu tháng, Nút chạy mô hình + Lazy Loading & Lịch sử kết quả Profile',
    items: [
      'Chuyển lịch tự động đồng bộ lãi suất ngân hàng số sang định kỳ đầu mỗi tháng (mùng 1 hàng tháng lúc 09:00 UTC+7).',
      'Bổ sung nút bấm thực hiện mô hình khi chỉnh sửa thông số trên mọi công cụ kèm hiệu ứng Lazy Loading & skeleton trực quan.',
      'Lưu lại lịch sử các lần lập kế hoạch & chạy công cụ ngay trong Hồ sơ cá nhân (đồng bộ Cloud khi đăng nhập) và hiển thị CTA mời lưu kế hoạch cho khách.',
    ],
  },
  {
    version: 'v1.9.0.0',
    date: '20/11/2026',
    title: 'Vuốt/Slide lộ trình năm, Trang Vinh Danh Cộng Đồng & Unikorn Showcase',
    items: [
      'Nâng cấp Chi tiết lộ trình & Kệ sổ bậc thang cho phép vuốt trái/phải, kéo chuột ngang hoặc kéo thanh trượt năm để duyệt nhanh qua mọi giai đoạn.',
      'Ra mắt trang Vinh Danh Cộng Đồng (/contributors), tích hợp Unikorn Badge tại Footer và khu vực Unikorn Showcase ngay trên Trang chủ.',
    ],
  },
  {
    version: 'v1.8.0.0',
    date: '20/11/2026',
    title: 'Hệ thống Layout đa màn hình đồng nhất (Mobile · Tablet · Duo/Fold · Desktop)',
    items: [
      'Chuẩn hoá kiến trúc layout Adaptive dùng chung cho toàn bộ trang (PageContainer, WorkspaceSplit, DualPaneSection, AdaptiveGrid): chỉnh sửa 1 nơi tự động đồng bộ khắp mọi màn hình.',
      'Thêm tuỳ chọn chế độ màn hình Auto / Mobile / Tablet / Duo & Fold / PC cùng 2 tư thế Book (2 cột né nếp gấp) và Flex / Tabletop (trên-dưới) cho Galaxy Fold, iPhone Duo, Pixel Fold và Surface Duo (hỗ trợ chuẩn W3C Viewport Segments).',
    ],
  },
  {
    version: 'v1.7.0.0',
    date: '19/11/2026',
    title: 'Đa ngôn ngữ Việt · Anh · Nhật (VI · EN · JA)',
    items: [
      'Bổ sung chuyển đổi nhanh 3 ngôn ngữ Tiếng Việt, English và 日本語 trên thanh điều hướng, chân trang và menu di động.',
      'Bản địa hoá đồng bộ từ giao diện, định dạng số/tiền tệ (tỷ/triệu · B/M/K · 億/万), kỳ hạn, điểm khả thi phía Server API cho tới báo cáo Google Docs & CSV.',
    ],
  },
  {
    version: 'v1.6.0.0',
    date: '19/11/2026',
    title: 'Làm mới Trang chủ, tối ưu Responsive Mobile/Tablet/PC & Chuẩn phiên bản 4 số',
    items: [
      'Cập nhật Trang chủ với bộ chọn Cá nhân / Cặp đôi / Gia đình ngay trên Ước tính nhanh, thẻ giới thiệu 3 mô hình tài chính và thông tin đồng bộ Cloud & Google.',
      'Tối ưu UI/UX Responsive toàn trang cho Mobile, Tablet và PC/Desktop (thanh chạm mượt, bảng không tràn ngang, sticky bar không che footer).',
      'Chuẩn hoá quản lý phiên bản 4 chữ số (v1.6.0.0) và tự động tăng build sau mỗi lần cập nhật nhỏ.',
    ],
  },
  {
    version: 'v1.5.5',
    date: '19/11/2026',
    title: 'Tài chính Cá nhân / Cặp đôi / Gia đình, Google OAuth & Supabase Cloud',
    items: [
      'Hỗ trợ 3 mô hình tài chính (Cá nhân, Cặp đôi, Gia đình) với lấp Quỹ dự phòng trước (Fund-First), chia đóng góp 2 người và Stress-test thu nhập.',
      'Đăng nhập Google OAuth / Email + Hồ sơ cá nhân + lưu nhiều kịch bản tiết kiệm trên Supabase Cloud.',
      'Kích hoạt bảo vệ hạn mức Free-Tier Quota Guard & cảnh báo Resend Email tự động.',
    ],
  },
  {
    version: 'v1.5.2',
    date: '18/11/2026',
    title: 'Đồng bộ tự động lãi suất 4 Ngân hàng số hằng ngày (09:00 AM)',
    items: [
      'Scraper chuyên biệt cho Cake by VPBank (Tiêu chuẩn & Tích lũy), LioBank (biểu lãi suất mặc định + tự động phát hiện PDF CTKM mới nhất), TIMO và TNEX.',
      'Hiển thị trực tiếp phiên bản web tool & nhật ký cập nhật ngay trên thanh điều hướng và chân trang.',
    ],
  },
  {
    version: 'v1.4.0',
    date: '17/11/2026',
    title: 'Chế độ Cơ bản / Nâng cao, Google Docs & Đánh giá kết quả',
    items: [
      'Tách giao diện nhập liệu thành 2 chế độ: Cơ bản (gọn nhanh) và Nâng cao (lạm phát, gửi bù hàng tháng).',
      'Xuất báo cáo trực tiếp sang Google Docs (hoặc tải file .doc / .html) và sao lưu đánh giá, góp ý JSON/CSV.',
    ],
  },
  {
    version: 'v1.3.0',
    date: '16/11/2026',
    title: 'Kiến trúc Tier 1 Serverless & Bảo mật thuật toán',
    items: [
      'Chuyển toàn bộ công thức tính tích lũy, điểm khả thi (Feasibility Score) và tối ưu phân bổ ngân hàng lên Vercel Serverless API (/api/calculate).',
      'Tự động đồng bộ lãi suất qua API /api/rates kèm cache server 24h.',
    ],
  },
];

export const HOME_PAGE = {
  id: 'home',
  path: '/',
  aliases: ['/trang-chu'],
  label: 'Trang chủ',
  pageTitle: `VnSavingPro ${APP_VERSION} — Tiết Kiệm Số, Tài Sản Thanh Lý 4 AMC, Blog Tài Chính & Quản Lý Tài Sản Gia Đình`,
};

export const ALL_TOOLS = [
  {
    id: 'plan',
    path: '/plan',
    aliases: ['/ke-hoach', '/thu-nhap-thu-dong'],
    pageTitle: 'Kế Hoạch Tài Sản & Tiết Kiệm Số — VnSavingPro',
    label: 'Thu nhập thụ động',
    short: 'Kế hoạch',
    desc: 'Lập lộ trình thu nhập thụ động hoặc mục tiêu tài sản cho Cá nhân, Cặp đôi & Gia đình, kèm Quỹ dự phòng và Stress-test.',
    icon: Target,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'fx',
    path: '/fx',
    aliases: ['/ngoai-te', '/ty-gia', '/currency'],
    pageTitle: 'Quản Trị Tỷ Giá Ngoại Tệ FX — VnSavingPro',
    label: 'Quản trị ngoại tệ',
    short: 'Ngoại tệ',
    desc: 'Theo dõi tỷ giá Vietcombank, quy đổi đa ngoại tệ, Stress-test biến động và so sánh với ngưỡng lãi tiết kiệm VND.',
    icon: ArrowLeftRight,
    primary: true,
    suite: 'fx',
  },
  {
    id: 'salary',
    path: '/salary',
    aliases: ['/luong', '/bhxh', '/thue-tncn', '/tro-cap'],
    pageTitle: 'Lương Gross–Net, Thuế TNCN 5 Bậc & BHXH 2026 — VnSavingPro',
    label: 'Lương, Thuế & BHXH 2026',
    short: 'Lương & BHXH',
    desc: 'Tính lương Gross–Net 2026 (giảm trừ 15,5tr/6,2tr, thuế 5 bậc), BHXH, BHTN, thai sản & BHXH 1 lần theo luật mới.',
    icon: Receipt,
    primary: true,
    suite: 'salary',
  },
  {
    id: 'ecosystem',
    path: '/ecosystem',
    aliases: ['/he-sinh-thai', '/chuyen-gia', '/mau-ke-hoach', '/quan-tri'],
    pageTitle: 'Hệ Sinh Thái 4 Vai Trò, Cộng Đồng & Chuyên Gia — VnSavingPro',
    label: 'Hệ sinh thái & Chuyên gia',
    short: 'Hệ sinh thái',
    desc: 'Clone mẫu kế hoạch thực tế được cộng đồng bình chọn, kết nối Chuyên gia xác thực và ủy quyền Quản trị tài chính.',
    icon: Users,
    primary: true,
    suite: 'ecosystem',
  },
  {
    id: 'cic',
    path: '/cic',
    aliases: ['/diem-tin-dung', '/tin-dung-cic', '/mua-nha', '/vay-mua-nha'],
    pageTitle: 'Điểm Tín Dụng CIC & Vay Mua Nhà 2 Giai Đoạn Lãi — VnSavingPro',
    label: 'CIC & Vay mua nhà',
    short: 'CIC & Mua nhà',
    desc: 'Ước tính điểm CIC 403–706 (không thu thập CCCD), so sánh Cầm cố sổ tiết kiệm & bài toán Mua nhà 2 giai đoạn lãi vs. Thuê nhà.',
    icon: Landmark,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'garden',
    path: '/garden',
    aliases: ['/vuon-tai-san', '/cay-ke-hoach', '/cay-tai-san', '/vuon-ao'],
    pageTitle: 'Khu Vườn Ảo 14 Giống Cây Việt Nam & Quả Bí Ẩn — VnSavingPro',
    label: 'Vườn cây ảo',
    short: 'Vườn ảo',
    desc: 'Dạo bước trong Khu Vườn Ảo 3 thời tiết, gieo trồng 14 giống cây Việt Nam khớp số năm mục tiêu, xác thực tiền đóng & mở Quả Bí Ẩn.',
    icon: Trees,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'rates',
    path: '/rates',
    aliases: ['/lai-suat', '/so-sanh-lai-suat'],
    pageTitle: 'So Sánh Lãi Suất Ngân Hàng Số — VnSavingPro',
    label: 'So sánh lãi suất',
    short: 'Lãi suất',
    desc: 'Lãi suất TNEX, LioBank, Cake và Timo tự động đồng bộ đầu mỗi tháng theo từng kỳ hạn.',
    icon: BarChart3,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'assets',
    path: '/assets',
    aliases: ['/tai-san-thanh-ly', '/liquidation', '/amc'],
    pageTitle: 'Tài Sản Thanh Lý Ngân Hàng (BIDV · Agribank · VietinBank · MB AMC) — VnSavingPro',
    label: 'Tài sản thanh lý NH',
    short: 'Tài sản NH',
    desc: 'Tổng hợp tham khảo tài sản bảo đảm, phương tiện & khoản nợ thanh lý từ trang AMC chính thức của BIDV, Agribank, VietinBank & MB.',
    icon: Building2,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'calculator',
    path: '/calculator',
    aliases: ['/tinh-lai', '/tinh-lai-tiet-kiem'],
    pageTitle: 'Tính Lãi Tiết Kiệm Chuẩn TT14 NHNN — VnSavingPro',
    label: 'Tính lãi tiết kiệm',
    short: 'Tính lãi',
    desc: 'So sánh 3 cách tính lãi: ngày thực tế, tháng tròn và lãi kép.',
    icon: Calculator,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'ladder',
    path: '/ladder',
    aliases: ['/bac-thang', '/tiet-kiem-bac-thang'],
    pageTitle: 'Tiết Kiệm Bậc Thang — VnSavingPro',
    label: 'Tiết kiệm bậc thang',
    short: 'Bậc thang',
    desc: 'Chia tiền gửi bậc thang nhiều kỳ hạn, theo dõi mức phủ Quỹ dự phòng 1T–3T và chia khoản góp 2 người.',
    icon: Layers,
    primary: true,
    suite: 'savings',
  },
  {
    id: 'career',
    path: '/career',
    aliases: ['/tang-luong', '/lo-trinh-tang-luong'],
    pageTitle: 'Lộ Trình Tăng Lương & Tự Do Tài Chính — VnSavingPro',
    label: 'Lộ trình tăng lương',
    short: 'Tăng lương',
    desc: 'Mô phỏng tác động tăng lương & nhảy việc cho 1 hoặc 2 người đi làm để rút ngắn thời gian tự do tài chính.',
    icon: Briefcase,
    suite: 'savings',
  },
  {
    id: 'inflation',
    path: '/inflation',
    aliases: ['/lam-phat', '/lam-phat-suc-mua'],
    pageTitle: 'Lạm Phát & Sức Mua Thực Tế — VnSavingPro',
    label: 'Lạm phát & sức mua',
    short: 'Lạm phát',
    desc: 'Lãi suất thực sau lạm phát và sức mua của khoản thu nhập thụ động theo thời gian.',
    icon: TrendingDown,
    suite: 'savings',
  },
  {
    id: 'contributors',
    path: '/contributors',
    aliases: ['/vinh-danh', '/cong-dong', '/dong-gop', '/hall-of-fame'],
    pageTitle: 'Vinh Danh Cộng Đồng Đóng Góp — VnSavingPro',
    label: 'Vinh danh cộng đồng',
    short: 'Vinh danh',
    desc: 'Tri ân người dùng và cộng đồng Unikorn đã góp ý, đánh giá & tiếp sức giúp VnSavingPro hoàn thiện qua từng phiên bản.',
    icon: Award,
    suite: 'ecosystem',
  },
  {
    id: 'blog',
    path: '/blog',
    aliases: ['/kien-thuc', '/cam-nang', '/bai-viet', '/articles'],
    pageTitle: 'Blog Kiến Thức & Chiến Lược Tài Chính — VnSavingPro',
    label: 'Blog tài chính',
    short: 'Blog',
    desc: 'Cẩm nang bảo mật ngân hàng số, săn ưu đãi, Thuế TNCN 5 bậc – BHXH 2026, ngoại tệ FX & quản trị tài sản hộ gia đình.',
    icon: BookOpen,
    suite: 'ecosystem',
  },
  {
    id: 'referral',
    path: '/referral',
    aliases: ['/uu-dai', '/uu-dai-mo-tai-khoan', '/bao-mat-ngan-hang'],
    pageTitle: 'Bảo Mật & Ưu Đãi Mở Tài Khoản Ngân Hàng Số — VnSavingPro',
    label: 'Bảo mật & Ưu đãi TK',
    short: 'Bảo mật & Ưu đãi',
    desc: 'Pháp lý NHNN, Bảo hiểm tiền gửi, sinh trắc học QĐ 2345 và mã quà mở tài khoản Cake, Timo, LioBank & TNEX.',
    icon: Gift,
    suite: 'savings',
  },
];

export const TOOLS = ALL_TOOLS.filter((t) => !t.hidden);

export const EXTRA_ROUTES = [
  {
    id: 'auth',
    path: '/auth',
    aliases: ['/login', '/dang-nhap', '/register', '/dang-ky'],
    pageTitle: 'Đăng nhập & Tài khoản — VnSavingPro',
  },
  {
    id: 'profile',
    path: '/profile',
    aliases: ['/ho-so', '/tai-khoan', '/account'],
    pageTitle: 'Hồ sơ cá nhân — VnSavingPro',
  },
  {
    id: 'legal',
    path: '/legal',
    aliases: ['/privacy', '/terms', '/phap-ly', '/bao-mat', '/dieu-khoan', '/notice-takedown'],
    pageTitle: 'Trung tâm Pháp lý, Bảo mật & Độc lập Ngân hàng — VnSavingPro',
  },
];

const ROUTE_LOOKUP = [...TOOLS, ...EXTRA_ROUTES];

export const toolById = (id) => ROUTE_LOOKUP.find((t) => t.id === id);

/** Normalize URL pathname (leading slash, no trailing slash except root `/`). */
export function normalizePath(p = '/') {
  if (!p || typeof p !== 'string') return '/';
  const trimmed = p.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const clean = withSlash.replace(/\/+$/, '');
  return (clean || '/').toLowerCase();
}

/** Resolve URL pathname (`/`, `/plan`, `/ke-hoach`, ...) to an internal route ID. */
export function resolveRouteId(pathname = '/') {
  const normalized = normalizePath(pathname);
  if (
    normalized === '/' ||
    normalized === normalizePath(HOME_PAGE.path) ||
    HOME_PAGE.aliases?.some((a) => normalizePath(a) === normalized)
  ) {
    return HOME_PAGE.id;
  }
  const matched = ROUTE_LOOKUP.find(
    (t) =>
      normalizePath(t.path) === normalized ||
      t.aliases?.some((a) => normalizePath(a) === normalized) ||
      `/${t.id}` === normalized
  );
  return matched ? matched.id : HOME_PAGE.id;
}

/** Return the canonical URL path configured for a route ID. */
export function getRoutePath(routeId) {
  if (!routeId || routeId === HOME_PAGE.id) return normalizePath(HOME_PAGE.path);
  const tool = toolById(routeId);
  return tool ? normalizePath(tool.path) : normalizePath(HOME_PAGE.path);
}

/** Return the browser document title configured for a route ID. */
export function getPageTitle(routeId) {
  if (!routeId || routeId === HOME_PAGE.id) return HOME_PAGE.pageTitle;
  return toolById(routeId)?.pageTitle || HOME_PAGE.pageTitle;
}

const TOOL_I18N = {
  plan: {
    en: {
      label: 'Passive Income',
      short: 'Plan',
      pageTitle: 'Passive Income & Household Roadmap — VnSavingPro',
      desc: 'Plan monthly passive income or target capital for Individuals, Couples & Families with Emergency Fund & Stress-tests.',
    },
    ja: {
      label: '不労所得プラン',
      short: 'プラン',
      pageTitle: '不労所得・世帯別ロードマップ — VnSavingPro',
      desc: '個人・カップル・家族向けに目標金額や毎月の不労所得、緊急資金、ストレステストを一括設計します。',
    },
  },
  fx: {
    en: {
      label: 'FX Currency Manager',
      short: 'FX Rates',
      pageTitle: 'Live FX Exchange Rates & Portfolio Manager — VnSavingPro',
      desc: 'Live Vietcombank FX table, multi-currency portfolio valuation, sensitivity stress-test & VND bank hurdle comparison.',
    },
    ja: {
      label: '外貨・為替管理',
      short: '外貨FX',
      pageTitle: '外貨為替レート・マルチ通貨資産管理 — VnSavingPro',
      desc: 'Vietcombankリアルタイムレート、多通貨評価、為替ストレステスト、VND定期預金との損益分岐比較。',
    },
  },
  salary: {
    en: {
      label: 'Salary, Tax & Social Ins. 2026',
      short: 'Salary 2026',
      pageTitle: 'Vietnam 2026 Salary Gross–Net, PIT & Social Insurance — VnSavingPro',
      desc: 'Calculate Gross/Net under 2026 5-bracket PIT & deductions (15.5M/6.2M), BHXH 41/2024 & Employment Law 74/2025 benefits.',
    },
    ja: {
      label: '給与・所得税・社会保険 2026',
      short: '給与2026',
      pageTitle: 'ベトナム2026年新法対応 給与・所得税・社会保険試算 — VnSavingPro',
      desc: '2026年5段階個人所得税・基礎控除15.5M/6.2M対応のGross⇔Net計算および失業・出産・一時金給付試算。',
    },
  },
  ecosystem: {
    en: {
      label: 'Ecosystem & Advisors',
      short: 'Ecosystem',
      pageTitle: '4-Role Ecosystem, Voted Templates & Experts — VnSavingPro',
      desc: 'Clone community-voted plan templates, connect with verified financial experts, and delegate to a Financial Steward.',
    },
    ja: {
      label: 'エコシステム・専門家',
      short: '専門家・型',
      pageTitle: '4役割エコシステム・人気プラン複製・専門家連携 — VnSavingPro',
      desc: 'コミュニティ選出の実証プラン複製、認定ファイナンシャル専門家検索、資産管理スチュワード委任。',
    },
  },
  cic: {
    en: {
      label: 'CIC Score & Home Loan',
      short: 'CIC & Loan',
      pageTitle: 'CIC Credit Health & 2-Stage Home Loan Simulator — VnSavingPro',
      desc: 'Estimate zero-PII CIC readiness (403–706), passbook pledge vs. early break, and 2-stage mortgage vs. renting.',
    },
    ja: {
      label: 'CIC信用＆住宅ローン',
      short: 'CIC・住宅',
      pageTitle: 'CIC信用スコア＆2段階金利住宅ローン比較 — VnSavingPro',
      desc: '匿名CIC信用スコア（403〜706）、定期預金担保vs中途解約、2段階金利ローンvs賃貸貯蓄を試算します。',
    },
  },
  garden: {
    en: {
      label: 'Virtual Wealth Orchard',
      short: 'Virtual Orchard',
      pageTitle: 'Virtual Vietnamese Wealth Orchard (14 Species) & Mystery Fruits — VnSavingPro',
      desc: 'Walk through your living 3-weather Virtual Orchard with 14 native Vietnamese trees, verify deposits to accelerate growth, and unlock Mystery Fruits.',
    },
    ja: {
      label: 'バーチャル資産果樹園',
      short: 'バーチャル園',
      pageTitle: 'ベトナム仮想資産果樹園（14樹種）＆神秘の実 — VnSavingPro',
      desc: '3種類の天候が切り替わるバーチャル果樹園で14種のベトナム在来樹を育て、入金認証で成長加速＆神秘の実を収穫できます。',
    },
  },
  rates: {
    en: {
      label: 'Bank Rates',
      short: 'Rates',
      pageTitle: 'Vietnam Digital Bank Savings Rates — VnSavingPro',
      desc: 'Monthly interest rates (auto-synced on the 1st of every month) across TNEX, LioBank, Cake and Timo for every tenure.',
    },
    ja: {
      label: '金利比較',
      short: '金利',
      pageTitle: 'ベトナム主要ネット銀行の金利比較 — VnSavingPro',
      desc: 'TNEX・LioBank・Cake・Timoの定期預金金利を毎月1日に自動同期し、期間別に比較できます。',
    },
  },
  assets: {
    en: {
      label: 'Bank Liquidated Assets',
      short: 'Bank Assets',
      pageTitle: 'Vietnam Bank Liquidated & Auctioned Assets — VnSavingPro',
      desc: 'PII-scrubbed reference dashboard linking directly to BIDV, Agribank, VietinBank & MB AMC liquidation portals.',
    },
    ja: {
      label: '銀行処分資産一覧',
      short: '銀行資産',
      pageTitle: 'ベトナム銀行 担保処分・競売資産ダッシュボード — VnSavingPro',
      desc: 'BIDV・Agribank・VietinBank・MB AMCの公開担保・債権売却情報を整理し公式リンクへ案内します。',
    },
  },
  calculator: {
    en: {
      label: 'Interest Calculator',
      short: 'Calculator',
      pageTitle: 'Savings Interest Calculator (SBV Circ. 14) — VnSavingPro',
      desc: 'Compare 3 calculation methods: Actual Days/365, Nominal Months/12, and Monthly Compounding.',
    },
    ja: {
      label: '利息計算',
      short: '利息計算',
      pageTitle: '預金利息シミュレーター（中銀通達14号準拠） — VnSavingPro',
      desc: '実日数/365日・月割り・毎月複利の3通りの計算方法と一部解約メリットを比較します。',
    },
  },
  ladder: {
    en: {
      label: 'Savings Ladder',
      short: 'Ladder',
      pageTitle: 'Savings Ladder Simulator — VnSavingPro',
      desc: 'Split monthly deposits across tenures, track 1M–3M Emergency Fund liquidity, and split 2-earner contributions.',
    },
    ja: {
      label: 'ラダー貯蓄',
      short: 'ラダー',
      pageTitle: '階段式定期預金（ラダー）シミュレーション — VnSavingPro',
      desc: '毎月の積立を短期・長期に分散し、緊急資金カバー率や2人の拠出配分を最適化します。',
    },
  },
  career: {
    en: {
      label: 'Salary Growth',
      short: 'Career',
      pageTitle: 'Career Raise & Financial Freedom — VnSavingPro',
      desc: 'Simulate how annual raises or job hopping accelerate financial freedom for 1 or 2 earners.',
    },
    ja: {
      label: 'キャリア収入',
      short: '昇給',
      pageTitle: '昇給・転職ロードマップ — VnSavingPro',
      desc: '1人または2人分の昇給・転職シナリオが資産目標達成をどれだけ早めるか試算します。',
    },
  },
  inflation: {
    en: {
      label: 'Inflation & Power',
      short: 'Inflation',
      pageTitle: 'Inflation & Real Purchasing Power — VnSavingPro',
      desc: 'Calculate Fisher real yield after inflation and future purchasing power of passive income.',
    },
    ja: {
      label: 'インフレ実質値',
      short: 'インフレ',
      pageTitle: 'インフレ率と実質購買力 — VnSavingPro',
      desc: 'フィッシャー方程式による実質利回りと将来の不労所得の購買力目減りを試算します。',
    },
  },
  contributors: {
    en: {
      label: 'Hall of Fame',
      short: 'Community',
      pageTitle: 'Contributors Hall of Fame & Unikorn — VnSavingPro',
      desc: 'Honoring users and the Unikorn community whose feedback, reviews, and support shape VnSavingPro.',
    },
    ja: {
      label: '貢献者・コミュニティ',
      short: '貢献者',
      pageTitle: 'コミュニティ貢献者表彰・Unikorn — VnSavingPro',
      desc: 'VnSavingProの改善に貢献くださった利用者とUnikornコミュニティの皆様をご紹介します。',
    },
  },
  blog: {
    en: {
      label: 'Financial Blog',
      short: 'Blog',
      pageTitle: 'Financial Knowledge & Strategy Blog — VnSavingPro',
      desc: 'Actionable guides on digital bank security, welcome perks, 2026 5-bracket PIT & BHXH, FX break-even & household wealth.',
    },
    ja: {
      label: '資産運用ブログ',
      short: 'ブログ',
      pageTitle: '資産形成・法制ナレッジブログ — VnSavingPro',
      desc: 'ネット銀行の安全性、開設特典、2026年所得税・社会保険、為替損益分岐、家族資産設計を解説します。',
    },
  },
  referral: {
    en: {
      label: 'Security & Bank Perks',
      short: 'Security & Perks',
      pageTitle: 'Digital Bank Security & Account-Opening Perks — VnSavingPro',
      desc: 'SBV parent licensing, DIV deposit insurance, NFC Decision 2345 security audit & referral perks for Cake, Timo, LioBank & TNEX.',
    },
    ja: {
      label: '安全性・開設特典',
      short: '安全性・特典',
      pageTitle: 'ネット銀行の安全性＆口座開設特典 — VnSavingPro',
      desc: '母体銀行認可・預金保険・生体認証とCake・Timo・LioBank・TNEXの新規口座開設特典をまとめて確認。',
    },
  },
};

const EXTRA_TITLE_I18N = {
  home: {
    en: `VnSavingPro ${APP_VERSION} — Personal, Couple & Family Wealth Platform & Virtual Orchard`,
    ja: `VnSavingPro ${APP_VERSION} — 個人・カップル・家族向け総合資産管理＆バーチャル果樹園`,
  },
  auth: {
    en: 'Sign In & Account — VnSavingPro',
    ja: 'ログイン・新規登録 — VnSavingPro',
  },
  profile: {
    en: 'Profile, Role Journey & Shared Spaces — VnSavingPro',
    ja: 'プロフィール・役割・世帯スペース管理 — VnSavingPro',
  },
  legal: {
    en: 'Legal Center, Privacy Policy & Bank Non-Affiliation — VnSavingPro',
    ja: '法務センター・プライバシーポリシー・銀行独立宣言 — VnSavingPro',
  },
};

export function getLocalizedTools(lang = 'vi') {
  if (lang !== 'en' && lang !== 'ja') return TOOLS;
  return TOOLS.map((t) => {
    const tr = TOOL_I18N[t.id]?.[lang];
    return tr ? { ...t, ...tr } : t;
  });
}

export function getLocalizedPageTitle(routeId, lang = 'vi') {
  if (lang === 'en' || lang === 'ja') {
    if (!routeId || routeId === HOME_PAGE.id) return EXTRA_TITLE_I18N.home[lang];
    if (TOOL_I18N[routeId]?.[lang]?.pageTitle) return TOOL_I18N[routeId][lang].pageTitle;
    if (EXTRA_TITLE_I18N[routeId]?.[lang]) return EXTRA_TITLE_I18N[routeId][lang];
  }
  return getPageTitle(routeId);
}

export function getLocalizedVersionLabel(lang = 'vi') {
  if (lang === 'en') return 'Wealth OS v2.9 · Mobile-First Sea-Breath Shell · Dual-Mode Workspace · Filter Drawer & Sticky Tables';
  if (lang === 'ja') return '資産管理OS v2.9・モバイル最適化・2モード作業画面・絞込ドロワー＆固定列テーブル';
  return APP_VERSION_LABEL;
}

const HIGHLIGHTS_I18N = {
  'v2.9.0.0': {
    en: {
      title: 'Comprehensive Mobile-First Layout Upgrade ("Ocean Breathing Wave") · Dual-Mode Workspace · Filter Drawer & Sticky Tables',
      items: [
        'New Mobile Navigation Shell: Contextual header with Back-to-Home button & active page title (40px touch targets), Sea-Breath Floating Glass Dock (#4F7F78 active pills), 3-Suite grouped "More" Bottom Sheet (2-col tiles), and collapsible Footer tool directory.',
        'Dual-Mode Mobile WorkspaceSplit (/plan, /fx, /salary, /cic, /calculator, /ladder, /career, /inflation): Defaults to sticky 2-Tab ("Controls | Results") with auto-switch on Run, Chart.js resize dispatch, and 1-tap Edit Inputs header, plus toggleable continuous Scroll view with 2-way jump bar and /cic prop fix.',
        'Mobile Touch & Data Ergonomics: 16px coarse-pointer input anti-zoom on iOS, theme-color browser bar sync, top-center mobile toasts avoiding dock overlap, sticky-header Modal/Drawer bottom sheets, and sticky-first-column Tables with swipe cue.',
        'Mobile-Polished Key Pages: Home (non-truncating 3-KPI cards, 1-row Spotlight tabs, horizontal snap-rail carousels, 2×2 tools & trust grids), /assets (horizontal 4-AMC strip + Filter Bottom Drawer), /rates (swipeable tenure strip), and /garden (6-button horizontal wooden action bar below Sky Island).',
      ],
    },
    ja: {
      title: 'モバイル最適化レイアウト全面刷新（「海の呼吸」）・2モード作業画面・絞込ドロワー＆固定列テーブル',
      items: [
        '新しいモバイルナビ：サブページにホームへ戻るボタン＋ページ名を表示するヘッダー（40pxタッチ領域）、フローティングガラスドック（Sea Teal #4F7F78）、3群2列タイル構成の「その他」ボトムシート、折りたたみ式フッター一覧。',
        'モバイル2モードWorkspaceSplit（/plan・/fx・/salary・/cic等）：既定で「設定｜結果」の2タブ切替（実行で結果へ自動移動・Chart.js自動リサイズ・1タップ条件変更バー）に加え、縦スクロール＋上下ジャンプ切替に対応し、/cicのprops不整合を修正。',
        '操作性と視認性の向上：iOS入力自動ズーム防止（16px）、theme-color同期、下部ドックと重ならない上部トースト、ヘッダー固定ボトムシート、左端列固定＆スワイプ案内付きテーブル。',
        '主要ページのモバイル改善：ホーム（KPI省略なし・注目3タブ1行化・横スナップカード・2×2ツール／信頼バー）、/assets（4行AMC横スクロール＋絞込ドロワー）、/rates（期間横スクロール）、/garden（天空島下部の6ボタン横バー）。',
      ],
    },
  },
  'v2.8.1.1': {
    en: {
      title: 'Synced Splash Loading Screen & Metadata with Ocean Breathing Wave Theme',
      items: [
        'Redesigned SplashScreen.jsx for Ocean Breathing Wave (automatically adapts to Sea Light #F4F7F6 / #4F7F78 and Sea Dark #0A1618 with a 7-bar wave crest loader, eliminating the old dark initial flash).',
        'Updated index.html default data-theme="sea-light" and v2.8 OpenGraph title/description for clean previews on Unikorn & social shares.',
      ],
    },
    ja: {
      title: 'ローディング画面＆メタデータを「海の呼吸」デザインに同期',
      items: [
        'SplashScreen.jsx を「海の呼吸」（Sea Light／Sea Dark両対応・7本波バー）へ刷新し、初回読み込み時の暗転フラッシュを解消しました。',
        'index.html の初期 data-theme="sea-light" と v2.8 OpenGraph メタ情報を最新化しました。',
      ],
    },
  },
  'v2.8.1.0': {
    en: {
      title: 'Airy 7-Touch Header, 3-Column Mega-Menu & Focused 5-Tier Bento Command Hub Homepage',
      items: [
        'Decluttered the desktop header to a breathable 64px bar (13 -> 7 touchpoints): Logo, 3 core pillars (Plan · Bank Assets · Salary), a 3-column Explore Mega-Menu, and a unified DisplayPrefsPopover combining Theme, Wave Motion, Language & Version.',
        'Condensed the homepage from 10 sprawling sections to 5 focused tiers (~45% shorter): 2-column Hero with a tabbed Quick Estimate / 24M Breathing Wave card, a 3-tab Live Spotlight (4 AMC Assets · Bank Rates · Reasoning Blog), and a unified Household Mode + 4 tailored tools hub (with expandable all-tools drawer).',
        'Paired the Law 91/2025 Email Digest beside a compact Unikorn Community & Miu Vang Fortune card and a crisp 1-row Privacy/Legal Trust strip fully synced with Ocean Breathing Wave themes.',
      ],
    },
    ja: {
      title: '7タッチの洗練ヘッダー・3列メガメニュー・5層Bentoホーム刷新',
      items: [
        'デスクトップヘッダーを64px・7要素へ整理：ロゴ、主要3軸（プラン・銀行資産・給与）、3列探索メガメニュー、テーマ・波モーション・言語・バージョンをまとめた設定ポップオーバー。',
        'ホームを10層から5層へ凝縮（スクロール約45%短縮）：クイック試算／24ヶ月ウェーブ切替カード付きヒーロー、3タブ注目データ（AMC・金利・ブログ）、世帯モデル連動のおすすめ4ツール＋全ツール展開。',
        'メール配信登録とUnikornコミュニティ＆ミウちゃんおみくじを2列に配置し、法務91/2025・クラウド同期の信頼バーを1行に集約しました。',
      ],
    },
  },
  'v2.7.4.9': {
    en: {
      title: 'UI Refresh, Multi-Screen Responsive Upgrade & New Homepage (AMC Assets · Blog · Digest)',
      items: [
        'New homepage: fluid hero from 320px to wide monitors, 4-tile KPI strip (top 12M rate, ~5,861 4-AMC listings, blog posts, Virtual Orchard), Bank Assets spotlight (per-portal totals, 3 featured listings with posting age & PDF badge), reasoning blog cards with #tags and an on-page Email Digest signup.',
        'Site-wide responsive: mobile container widened to 600px for large phones, bottom tabs now Home · Plan · Bank Assets · Salary, More sheet lists every remaining tool once plus Blog · Legal · Hall of Fame shortcuts, and desktop nav pins /assets and compacts itself on 1024–1180px laptops.',
        'Visual polish: glass cards, multi-tone hero aura, swipeable chip strips on narrow screens, clearer keyboard focus rings and a fluid Unikorn badge that never overflows.',
      ],
    },
    ja: {
      title: 'UI刷新・マルチ画面レスポンシブ強化・新ホーム（AMC資産・ブログ・メール配信）',
      items: [
        '新ホーム：320pxから大画面まで滑らかに拡縮するヒーロー、4つのKPI（12ヶ月最高金利・AMC約5,861件・ブログ記事数・果樹園）、銀行資産スポットライト（各サイト総数・掲載日数・PDF付き注目3件）、#タグ付きブログ、メール配信登録を追加。',
        '全体レスポンシブ：モバイル幅を600pxに拡張、下部タブをホーム・プラン・銀行資産・給与に、「その他」は重複なく全ツール表示＋ブログ・法務・表彰ショートカット、PCナビは/assetsを固定で1024〜1180pxで自動コンパクト化。',
        'デザイン調整：ガラスカード、多色ヒーロー背景、狭い画面でスワイプ可能なチップ、見やすいフォーカスリング、はみ出さないUnikornバッジ。',
      ],
    },
  },
  'v2.7.4.8': {
    en: {
      title: 'AMC PDF Attachment Extraction, Original Posting Age & Per-Portal Total Count',
      items: [
        'Added pure-Node PDF extraction (scripts/_lib/pdfAssetExtractor.js) politely inspecting allowlisted AMC PDFs with FlateDecode/ToUnicode CMap decoding + Law 91/2025 PII scrubbing, while clearly labeling scanned image PDFs.',
        'Separated bank posting date (publishedDate) from auction date and surfaced live elapsed days since posting vs. today alongside a With PDF filter chip on /assets.',
        'Tracked total active listings reported on each AMC source portal (X-WP-Total, portal badges, pagination estimates) directly inside AMC cards and the overview KPI banner.',
      ],
    },
    ja: {
      title: 'AMC添付PDF解析・掲載経過日数表示・各銀行サイト総掲載数の集計',
      items: [
        '純Node製のPDF解析エンジン（scripts/_lib/pdfAssetExtractor.js）により、許可ドメインのPDFから価格・面積・要約（PII除去済）を抽出し、スキャンPDFも識別表示します。',
        '元サイトの掲載開始日（publishedDate）と競売日を明確に分離し、本日から何日経過したか（例: 13日前）とPDFフィルターを追加しました。',
        '4行AMC公式サイト上の総掲載件数（X-WP-Total・バッジ・ページ数推定）を各カードと概要KPIに表示しました。',
      ],
    },
  },
  'v2.7.4.7': {
    en: {
      title: 'Reasoning Blog Filters & Tags, Opt-In Email Digest & Daily Bank Asset Diff Sync',
      items: [
        'Upgraded /blog with Financial Reasoning & Bank Auction categories, article format filters, clickable #tag counters, 3-step (Problem -> Logic -> Solution) reasoning cards, and full-text search.',
        'Added Law 91/2025/QH15 opt-in Email Digest subscription & 1-click Unsubscribe (Blog, Digital Bank Rates, Daily AMC Assets) wired into Supabase newsletter_subscribers & Resend with 0 extra Vercel functions (10/12).',
        'Upgraded /assets daily crawler diff tracking (09:00 AM UTC+7) to highlight new/repriced listings and tag liquidated or source-removed collateral so users skip dead links.',
      ],
    },
    ja: {
      title: '金融思考ブログ検索・タグ機能、メール配信登録＆4行AMC毎日差分同期',
      items: [
        '/blog に金融思考・AMC競売カテゴリー、記事形式フィルター、#タグ絞り込み、3段階フレームワーク（課題→論理→解決策）、全文検索を追加しました。',
        '個人情報保護法91/2025準拠のオプトインメール登録＆ワンクリック配信停止（ブログ・銀行金利・競売資産）を Vercel 10/12 枠内で実装しました。',
        '/assets に毎日9時(UTC+7)の差分同期を導入し、新着・価格変更表示および売却済・元サイト削除済タグで無効リンクのクリックを防ぎます。',
      ],
    },
  },
  'v2.7.4.6': {
    en: {
      title: 'Backend Upgrade with @supabase/server, JWKS Auth & Modern API Keys',
      items: [
        'Installed @supabase/server v1.4.1 and the supabase-server skill, configured SUPABASE_JWKS_URL across Vercel and local env templates alongside modern publishable/secret keys.',
        'Upgraded api/_lib/supabase.js for fast JWKS asymmetric JWT verification via @supabase/server/core (with GoTrue /auth/v1/user fallback), opaque sb_secret_ apikey handling, and masked-secret rejection.',
      ],
    },
    ja: {
      title: '@supabase/server 導入・JWKS非対称JWT検証・新APIキー対応',
      items: [
        '@supabase/server v1.4.1 と supabase-server スキルを導入し、Vercel・ローカル設定に SUPABASE_JWKS_URL および新Publishable/Secretキーを追加しました。',
        'api/_lib/supabase.js を @supabase/server/core による高速JWKS検証（GoTrueフォールバック付）、sb_secret_ヘッダー最適化、マスク値ガードへ刷新しました。',
      ],
    },
  },
  'v2.7.4.5': {
    en: {
      title: 'Wave 2 Complete (/assets): Automated PII & 4-AMC Domain Allowlist Audit Gate',
      items: [
        'Added scripts/audit-bank-assets.js (npm run audit:assets) enforcing 100% official 4-AMC HTTPS URL allowlist compliance, zero Law 91/2025/QH15 residual PII, zero raw HTML leaks/duplicates, and zero non-asset vendor notices.',
        'Automated runtime regression checks for Decree 147/2024 zero-UGC, zero outdated Decree 13/2023 citations, zero copyrighted bank logos in public/, 10/12 Vercel Function ceiling, and GitHub Actions CI gating.',
      ],
    },
    ja: {
      title: 'Wave 2完了（/assets）：PII除去＆4行AMC限定ドメイン自動監査ゲート',
      items: [
        'scripts/audit-bank-assets.js（npm run audit:assets）を実装し、4行公式AMCのHTTPSドメイン100%準拠・法律91/2025個人情報ゼロ・HTML漏洩/重複ゼロ・業者選定通知ゼロを自動検証します。',
        '政令147/2024 UGC禁止、旧政令13/2023記述排除、public/著作権ロゴ排除、Vercel 10/12上限確認、およびGitHub Actions CIゲートを統合しました。',
      ],
    },
  },
  'v2.7.4.4': {
    en: {
      title: 'Wave 2 (/assets) Part 4: 1-Click Bridges (/assets → /plan & /cic) & Law 37/2024 Checklist',
      items: [
        'Added 1-click asset card bridges to Savings Planner (/plan prefilling the 20% earnest-money target) and Loan & CIC Simulator (/cic prefilling starting price & 30% down payment, with return banner).',
        'Launched an interactive 6-step Auction Due-Diligence Checklist under Amended Property Auction Law 37/2024/QH15 & Law 91/2025/QH15 alongside 5%–20% deposit brackets and zero UGC (Decree 147/2024).',
      ],
    },
    ja: {
      title: 'Wave 2（/assets）第4弾：/plan・/cic ワンクリック連携＆競売法37/2024チェックリスト',
      items: [
        '/assetsの各資産カードから積立プラン（/plan：保証金20%目標を自動入力）およびCICローン試算（/cic：開始価格・頭金30%を自動入力）へのワンクリック連携を追加しました。',
        '改正競売法37/2024/QH15・個人情報保護法91/2025準拠の6項目事前確認チェックリストと保証金5%〜20%目安表示を実装しました（UGCコメント欄非設置）。',
      ],
    },
  },
  'v2.7.4.3': {
    en: {
      title: 'Launched Vietnam Bank Liquidated Assets Dashboard (/assets) with 78 Live Verified Listings',
      items: [
        'Opened /assets (/tai-san-thanh-ly, /amc) presenting 78 live, PII-scrubbed liquidation notices across 4 official bank AMCs (BIDV AMC 15 · Agribank AMC 30 · VietinBank AMC 10 · MB AMC 23).',
        'Built overview KPIs, official AMC quick-launch cards (strict HTTPS allowlist), multi-faceted filters (keyword, bank, category, province, price bracket, sort), and direct dgts.moj.gov.vn access.',
      ],
    },
    ja: {
      title: '銀行担保処分・競売資産ダッシュボード（/assets）を公開（公開案件78件取得済）',
      items: [
        '/assets（/tai-san-thanh-ly, /amc）を公開し、公式4行AMC（BIDV 15件・Agribank 30件・VietinBank 10件・MB 23件）から取得・PII除去済の78件を一覧化しました。',
        '概要KPI、公式AMC直リンクカード、キーワード・銀行・種別・省都市・価格帯フィルター、並び替え機能を実装しました。',
      ],
    },
  },
  'v2.7.4.2': {
    en: {
      title: 'Wave 2 (/assets) Part 2: VietinBank & MB AMC Scrapers, Aggregator & GitHub Actions Sync',
      items: [
        'Completed all 4 official AMC scrapers with scripts/scrape-vietinbankamc.js and scripts/scrape-mbamc.js, unified in scripts/scrape-bank-assets.js (npm run scrape:assets) with transient failure fallback preservation.',
        'Configured scheduled GitHub Actions workflow .github/workflows/sync-bank-assets.yml (Node 24 LTS) updating src/data/scraped/bank-assets.json while keeping 10/12 Vercel Free-Tier Functions.',
      ],
    },
    ja: {
      title: 'Wave 2（/assets）第2弾：VietinBank・MB AMCスクレイパー＆統合CI同期',
      items: [
        'scripts/scrape-vietinbankamc.js および scripts/scrape-mbamc.js を実装し、4行統合スクリプト scripts/scrape-bank-assets.js（通信失敗時の既存データ保護機能付き）を完成させました。',
        '定期実行ワークフロー .github/workflows/sync-bank-assets.yml（Node 24 LTS）を追加し、Vercel関数の10/12制限を増やさず静的JSONを更新します。',
      ],
    },
  },
  'v2.7.4.1': {
    en: {
      title: 'Wave 2 (/assets) Part 1: BIDV AMC & Agribank AMC Scrapers with PoliteFetch + PII Scrubbing',
      items: [
        'Added scripts/scrape-bamc.js (BIDV AMC) parsing WordPress REST JSON with SSR HTML fallback while excluding vendor/appraisal selection notices.',
        'Added scripts/scrape-agribankamc.js (Agribank AMC) cleanly separating collateral auctions and debt (DEBT) auctions through politeFetch & assetPiiScrubber.',
      ],
    },
    ja: {
      title: 'Wave 2（/assets）第1弾：BIDV AMC・Agribank AMC スクレイパー実装',
      items: [
        'scripts/scrape-bamc.js（BIDV AMC）を実装し、WP REST JSON＋HTMLフォールバック取得と業者選定通知の自動除外を実現しました。',
        'scripts/scrape-agribankamc.js（Agribank AMC）を実装し、担保資産競売と債権売却（DEBT）を分離取得し、politeFetch・PII除去を適用しました。',
      ],
    },
  },
  'v2.7.4.0': {
    en: {
      title: 'Wave 2 Kickoff (/assets): Bank Liquidated Assets Schema, PII Scrubber & 4-AMC Allowlist',
      items: [
        'Established src/data/scraped/bank-assets.json schema and scripts/_lib/assetPiiScrubber.js to power the upcoming Vietnam Bank Liquidated Assets Dashboard (/assets across BIDV, Agribank, VietinBank & MB AMC).',
        'Enforced strict HTTPS official 4-AMC domain allowlisting, vendor/appraisal notice exclusion, and automated personal debtor PII scrubbing (names, CCCD/CMND IDs, mobile phones, emails) compliant with Law 91/2025/QH15.',
      ],
    },
    ja: {
      title: 'Wave 2開始（/assets）：銀行担保・売却資産スキーマ、PIIマスキング＆4行AMC限定リスト',
      items: [
        '銀行担保・売却資産ダッシュボード（/assets：BIDV・Agribank・VietinBank・MB AMC）向けの src/data/scraped/bank-assets.json スキーマと scripts/_lib/assetPiiScrubber.js を整備しました。',
        '公式4行AMCのHTTPSドメイン限定（Allowlist）、業者選定通知の除外、法律91/2025準拠の債務者個人情報（氏名・CCCD・携帯番号・メール）自動除去を実装しました。',
      ],
    },
  },
  'v2.7.3.5': {
    en: {
      title: 'Sync-3 & Legal L3: Client Cloud Sync Engine & Polite Scraper Guard',
      items: [
        'Implemented client sync engine src/utils/wealthCloudSync.js (pullWealthState, pushWealthState, 1500ms debounced scheduleWealthPush, deterministic 3-way mergeWealthStates preserving trees & higher house levels, Demo-safe skip) — completing Priority Wave 1.',
        'Standardized ethical public data fetching via scripts/_lib/politeFetch.js enforcing robots.txt checks, transparent VnSavingProBot/2.7 User-Agent, and >= 2s per-host throttling across rate scrapers.',
      ],
    },
    ja: {
      title: 'Sync-3・法令L3：クライアント同期エンジン＆Polite Scraper Guard',
      items: [
        'クライアント同期エンジン src/utils/wealthCloudSync.js（pull/push、1500msデバウンス送信、樹木・住宅Lvを保護する3方向マージ mergeWealthStates、Demo除外）を実装し、Wave 1（v2.7.3.0〜.5）を完了しました。',
        '公開データ取得を scripts/_lib/politeFetch.js に統合し、robots.txt検証・明示的 User-Agent（VnSavingProBot/2.7）・ホスト別2秒以上の待機を強制しました。',
      ],
    },
  },
  'v2.7.3.4': {
    en: {
      title: 'Sync-2: Serverless Cloud Wealth Sync API (wealth_sync & 409 Optimistic Locking)',
      items: [
        'Added server-only api/_lib/wealthSync.js and wired GET ?resource=wealth_sync + POST sync_wealth_state directly inside /api/ecosystem (preserving 10/12 Vercel Functions).',
        'Enforced sync_version optimistic locking (409 Conflict returning serverState on stale writes), <= 64KB payload cap, Demo account write lock (403), and service_role persistence.',
      ],
    },
    ja: {
      title: 'Sync-2：サーバーレスCloud資産同期API（wealth_sync・409楽観的ロック）',
      items: [
        '/api/ecosystem 内にサーバー限定モジュール api/_lib/wealthSync.js を統合し、GET ?resource=wealth_sync と POST sync_wealth_state を実装しました（10/12 Vercel関数制限を維持）。',
        'sync_version による楽観的ロック（競合時 409 Conflict＋serverState返却）、64KB上限、Demo書き込み禁止（403）、service_role 永続化を強制しています。',
      ],
    },
  },
  'v2.7.3.3': {
    en: {
      title: 'Sync-1: One-Time Cloud Wealth SQL Migration & 6 Hardened Storage Keys',
      items: [
        'Created the shared one-time SQL migration (user_wealth_state, household_collaborations.shared_garden_snapshot, and profiles.consent_accepted_at) locked strictly to service_role under Zero Direct Client DB Access.',
        'Added 6 schema-validated encrypted keys in cryptoStorage.js (ISLAND_CONFIG_STATE, PASSBOOK_ARCHIVE_STATE, GOLD_PORTFOLIO_STATE, GOAL_BUCKETS_STATE, STREAK_STATE, QUEST_STATE) plus seamless legacy vnsaving_sky_island_config_v2 migration.',
      ],
    },
    ja: {
      title: 'Sync-1：Cloud資産同期SQLマイグレーション＆6種の暗号化ストレージキー追加',
      items: [
        'Zero Direct Client DB Accessを維持した service_role 専用の統合SQLマイグレーション（user_wealth_state、shared_garden_snapshot、profiles.consent_accepted_at）を追加しました。',
        'cryptoStorage.js に6種の新規検証済み暗号化キー（ISLAND_CONFIG_STATE、PASSBOOK_ARCHIVE_STATE、GOLD_PORTFOLIO_STATE、GOAL_BUCKETS_STATE、STREAK_STATE、QUEST_STATE）および旧設定の自動移行機能を追加しました。',
      ],
    },
  },
  'v2.7.3.2': {
    en: {
      title: 'Legal L2: Self-Service Right to Erasure (delete_account) & Explicit Signup Consent',
      items: [
        'Added self-service permanent account & Cloud data deletion (Law 91/2025/QH15 Right to Erasure) via a 2-step confirmation modal (typing DELETE) on /profile backed by server-only delete_account calling Supabase Auth Admin service_role (Demo account strictly protected).',
        'Added a mandatory unchecked-by-default explicit consent checkbox linking to /privacy & /terms and recording consent_accepted_at during account signup in AuthModal.',
      ],
    },
    ja: {
      title: '法令準拠L2：アカウント自己削除権（delete_account）＆新規登録時の明示的同意',
      items: [
        '法律91/2025/QH15に基づき、/profile から DELETE 入力による2段階確認で認証アカウントと全クラウドデータを完全削除できる機能を追加しました（サーバー限定 service_role API・Demoアカウントは保護）。',
        '新規登録モーダル（AuthModal）に /privacy・/terms リンク付きの明示的同意チェックボックス（既定未チェック・consent_accepted_at記録）を必須化しました。',
      ],
    },
  },
  'v2.7.3.1': {
    en: {
      title: 'Legal L1.2: Trilingual /legal Center, Bank Non-Affiliation & Notice-Takedown',
      items: [
        'Launched the trilingual Legal Hub (/legal, /privacy, /terms, /notice-takedown) with 3 tabs: Law 91/2025/QH15 Privacy Policy, Terms & Financial Non-Advice Disclaimers, and Bank Non-Affiliation + 24–48h Notice-and-Takedown channel.',
        'Added a prominent Bank Non-Affiliation disclaimer box and quick Footer links for Privacy, Terms, and Takedown across desktop and mobile views.',
      ],
    },
    ja: {
      title: '法令準拠L1.2：3言語対応 /legal 法務センター＆銀行独立宣言',
      items: [
        '3言語対応の法務センター（/legal、/privacy、/terms、/notice-takedown）を公開し、個人情報保護法91/2025/QH15方針・免責事項・銀行非提携および24〜48時間削除窓口を整備しました。',
        'フッターに銀行独立宣言ボックスとプライバシー・規約・削除要請リンクを追加しました。',
      ],
    },
  },
  'v2.7.3.0': {
    en: {
      title: 'Legal L1: Strict Opt-In Cookie Consent & Law 91/2025/QH15 Compliance',
      items: [
        'Enforced Strict Opt-In cookies: isAnalyticsAllowed() now defaults to false when consent is unset, and all non-essential toggles in CookieBanner start unchecked until explicitly accepted.',
        'Updated all personal data protection notices across /cic and the CIC/Home Loan engine from Decree 13/2023/ND-CP to Law 91/2025/QH15 & Decree 356/2025/ND-CP (effective 01/01/2026).',
      ],
    },
    ja: {
      title: '法令準拠L1：厳格オプトインCookie＆個人情報保護法91/2025/QH15対応',
      items: [
        '厳格オプトイン方式に移行：未同意時は isAnalyticsAllowed() を既定で false に変更し、CookieBanner の任意項目も初期状態では未チェックとしました。',
        '/cic およびCIC・住宅ローンエンジン内の個人データ保護表示を政令13/2023から「個人情報保護法91/2025/QH15・政令356/2025（2026年1月1日施行）」へ更新しました。',
      ],
    },
  },
  'v2.7.2.0': {
    en: {
      title: 'Defense-in-Depth Hardening: Anti-CPU DoS, Origin Guard, Timing-Safe Auth & Strict CSP',
      items: [
        'Added shared api/_lib/security.js: SHA-256 constant-time secret verification (timingSafeEqual), cross-site Origin Guard blocking unauthorized POST/DELETE API leeching, and hardened API security headers.',
        'Bounded CPU-DoS and spam vectors: clamped /api/calculate arrays (max 12 banks, 30 FX holdings, 120 ladder months) and tightened /api/feedback (8 req/min, UUID IDs, 4KB snapshot cap).',
        'Removed unsafe-inline from production script-src CSP in vercel.json and added COOP, CORP, and X-Permitted-Cross-Domain-Policies isolation headers.',
      ],
    },
    ja: {
      title: '多層防御セキュリティ強化：CPU DoS対策・Origin検証・タイミング耐性認証・厳格CSP',
      items: [
        '共通セキュリティモジュール api/_lib/security.js を導入（SHA-256＋timingSafeEqual によるシークレット比較、他サイトからの不正POST/DELETE遮断、API応答ヘッダー強化）。',
        '/api/calculate の配列入力上限（銀行比較12件・FX資産30件・積立120ヶ月）および /api/feedback のスパム耐性（8回/分・UUID・4KB上限）を実装しました。',
        'vercel.json の本番 script-src から unsafe-inline を削除し、COOP / CORP / X-Permitted-Cross-Domain-Policies ヘッダーを追加しました。',
      ],
    },
  },
  'v2.7.1.0': {
    en: {
      title: 'Zero Direct DB Access Lockdown, Anti-DoS & API Hijack Protection',
      items: [
        'Revoked all public schema/table/function privileges from browser roles (anon/authenticated) and moved profile reads/updates to Vercel API (/api/ecosystem) with strict column whitelisting.',
        'Closed privilege & hijack vectors: prevented steward mandate takeovers (accept_steward_mandate), enforced invited_email checks (/api/collaborations), blocked anonymous plan overwrites (/api/plans with 8-char crypto.randomBytes codes), and recalculated community votes from DB.',
        'Hardened Anti-DoS defenses: decoupled Resend email cap from global site lock, made /api/cron/sync-rates fail-closed, gated cache-busting & trusted edge IP extraction, and capped readJsonBody at 128KB.',
      ],
    },
    ja: {
      title: 'Zero Direct DB Accessロック・DoS対策＆API権限乗っ取り防止強化',
      items: [
        'ブラウザ権限（anon/authenticated）からpublicスキーマと全テーブルの直接アクセス権を完全剥奪し、プロフィール読取・更新をVercel API (/api/ecosystem) 経由・ホワイトリスト制限へ移行しました。',
        '権限乗っ取り・不正上書きを防止：管理者委任の横取り防止（accept_steward_mandate）、招待メール一致検証、匿名プランの上書き禁止（暗号乱数8桁化）、DB集計による投票スコア算出を実装しました。',
        'システム停止（DoS）対策：Resendメール上限をサイト全体ロックから分離し、Cron同期をFail-Closed化、キャッシュ回避制限・エッジIP検証・128KBペイロード上限を導入しました。',
      ],
    },
  },
  'v2.7.0.1': {
    en: {
      title: 'Portal Modal Viewport Fix, Sky Island Card Hotfix & 1-Click Demo Seeding',
      items: [
        'Fixed missing Card import in IsometricSkyIsland.jsx and standardized 1-Click Demo Account workspace pre-seeding (cryptoStorage.load/save, plotIndex, monthlyFixedExpense) in AuthContext.jsx.',
        'Upgraded shared Modal (ui.jsx) to render via ReactDOM.createPortal into document.body so dialogs always stay centered in the viewport on tall animated pages like /garden.',
      ],
    },
    ja: {
      title: 'ポータルModal表示位置修正・天空島Cardホットフィックス＆Demo初期データ修正',
      items: [
        'IsometricSkyIsland.jsx の Card インポート漏れを修正し、AuthContext.jsx のワンクリックDemo初期データ（cryptoStorage.load/save・plotIndex・monthlyFixedExpense）を正常化しました。',
        '共通 Modal (ui.jsx) を ReactDOM.createPortal(..., document.body) 経由で描画するよう改善し、/garden のような縦長ページでも常に画面中央に表示されるようにしました。',
      ],
    },
  },
  'v2.7.0.0': {
    en: {
      title: '2.5D Sky Island Game Assets, 8 Growth Stages, Core-Linked Homes & Live FX',
      items: [
        'Integrated 63 transparent 2.5D game assets: painted floating Sky Island map, 14 mature Vietnamese trees, 28 progressive growth sprites (stages 1–7), 5 evolving house tiers, 3D Miu Vang poses, and glowing Mystery Fruits.',
        'Expanded biological evolution from 6 to 8 stages (Planted Seed → Sprout → Seedling → Sapling → Mature Green → Full Blossom → Young Fruit → Harvest & Mystery Fruit) with interactive stage 1–8 preview.',
        'Linked Sky Island House Upgrades (Lv.1→Lv.5 unlocking 6→12 plots) and 4 Landmarks directly to /plan, Real Passbooks, /fx, and /cic, paired with live tree sway, pouring watering-can bursts, rain streaks, and starry fireflies.',
      ],
    },
    ja: {
      title: '2.5D天空島アセット・8段階成長サイクル・プラン連動の進化ハウス＆アニメーション',
      items: [
        '63点の切り抜き2.5Dゲームアセット（天空島マップ、ベトナム名木14種、成長段階1〜7スプライト28種、進化ハウス5段階、3Dミウちゃん、神秘の実）を一括実装。',
        '樹木の成長を8段階（種まき→発芽→幼苗→若木→成木→開花→若い果実→収穫＆神秘の実）に拡充し、1〜8段階プレビューにも対応。',
        '住まいの増築（Lv.1→Lv.5・6〜12区画開放）と4名所を /plan・保有預金・FX・CICと直結させ、風揺れ・水やりエフェクト・雨・蛍のアニメーションを同時適用しました。',
      ],
    },
  },
  'v2.6.0.0': {
    en: {
      title: 'Personal 2.5D Isometric Sky Island Garden (/garden)',
      items: [
        'Transformed /garden into a floating 2.5D Isometric Sky Island featuring 12 3D soil plots, a cascading waterfall, lotus pond, thatched pavilion, crystal fountain, and mystic portal.',
        'Added a top game HUD (Island Level, XP progress, Mystery Fruit gems 💎, total orchard VND 🪙, weather & zoom controls) and a left wooden action dock.',
        'Tap empty plots to plant directly, activate Move Mode to rearrange trees across all 12 island plots, and customize island decorations & garden name.',
      ],
    },
    ja: {
      title: '自分専用の2.5Dアイソメトリック天空ガーデン (/garden)',
      items: [
        '/garden を3D感あふれる2.5Dアイソメトリック天空島へ刷新（12区画・滝と蓮池・あずまや・噴水・魔法のポータル）。',
        'ゲーム風の木製＆黄金HUDバー（島レベル・経験値・神秘の実💎・資産合計🪙・天候・ズーム）と左サイド木製ドックを実装。',
        '空き区画をタップして植樹、移動モードで12区画に自由配置、島の装飾オン/オフや庭園名のカスタマイズが可能です。',
      ],
    },
  },
  'v2.5.1.0': {
    en: {
      title: 'Full Platform Version Sync & 1-Click Demo Account (demo@vnsavingpro.vn)',
      items: [
        'Added 1-Click Demo Account (demo@vnsavingpro.vn / VnSavingDemo2026!) inside Sign-In, Profile, and Home: pre-seeds 4 Vietnamese trees in the Virtual Orchard (/garden), sample Passbooks, Couple Roadmap, and 360° Net Worth for instant hands-on exploration.',
        'Synced all pages, dynamic titles, and hero showcases across Home, Ecosystem, Profile, Virtual Orchard, CIC, Security & Perks, and Blog to v2.5.1.0.',
      ],
    },
    ja: {
      title: '全画面バージョン統一＆ワンクリックDemoアカウント (demo@vnsavingpro.vn)',
      items: [
        'ワンクリックDemoアカウント（demo@vnsavingpro.vn / VnSavingDemo2026!）を搭載。ログイン不要でバーチャル果樹園4種・保有定期預金・カップル計画・統合360°純資産を即体験できます。',
        'トップページ・エコシステム・プロフィール・仮想果樹園・CIC・ブログ・安全性ページすべてのバージョン表記を v2.5.1.0 に統一しました。',
      ],
    },
  },
  'v2.5.0.0': {
    en: {
      title: 'Interactive Virtual Wealth Orchard & 14 Native Vietnamese Tree Species (/garden)',
      items: [
        'Elevated /garden into an interactive Virtual Orchard Panorama showing all of your followed plan trees side-by-side across 3 dynamic weather modes (Sunny Morning, Nourishing Rain, Starry Firefly Night) with Miu Vang patrolling the garden.',
        'Expanded from 6 to 14 native Vietnamese trees across all 3 regions and horizons (0.25Y to 40Y), including Dong Thap Pink Lotus, Tu Lien Kumquat, Nhat Tan Peach Blossom, Ben Tre Coconut, Luc Ngan Lychee, Vinh Kim Star Apple, Ha Giang Ancient Shan Tuyet Tea, and Thanh Giong Ivory Bamboo.',
        'Added a 14-Species Botanical & Mystery Fruit Almanac modal and tap-to-inspect plots inside the Virtual Orchard.',
      ],
    },
    ja: {
      title: '3天候バーチャル果樹園パノラマ＆ベトナム名木14樹種へ拡大 (/garden)',
      items: [
        '保有プランの木々をひとつの仮想庭園に並べて眺められる「バーチャル果樹園パノラマ」を新実装（晴天・恵みの雨・蛍の夜空の3モード＋ミウちゃん園長が巡回）。',
        'ベトナム全土の名木を6種から14種へ拡大（ドンタップ蓮・トゥーリエン金柑・ニャッタン桃花・ベンチェココナッツ・ルックガンライチ・ヴィンキムスターアップル・ハザン古茶樹・プードン竹など）。',
        '14種の樹木と神秘の実を一覧できる「植物図鑑（アルマナック）」を追加しました。',
      ],
    },
  },
  'v2.4.0.0': {
    en: {
      title: 'Miu Vang — Lucky Fortune Cat Mascot & Cute Wealth Experience',
      items: [
        'Introduced Miu Vang, our animated SVG Lucky Fortune Cat (Maneki-neko) mascot with 5 expressive moods (Waving Koban Paw, Straw-Hat Gardener, Scholar Glasses, Mystery Harvest Celebration, and Cheerleader).',
        'Added interactive "Pet Miu Vang" lucky counter and Daily Lucky Wealth Fortune Drawer (8 trilingual fortunes) accessible from TopNav, Footer, and Home.',
        'Integrated Gardener Miu Vang directly into the Vietnamese Wealth Tree canvas (/garden) and step-by-step Onboarding guidance.',
      ],
    },
    ja: {
      title: '招き猫「ミウちゃん」マスコット＆かわいい資産形成体験',
      items: [
        '金運招き猫マスコット「ミウちゃん」を新実装（招きポーズ・麦わら園芸・メガネ先生・収穫お祝い・応援の5種類のSVGアニメーション表情）。',
        'ヘッダー・フッター・ホーム画面からいつでも遊べる「ミウちゃん撫で撫で＆今日の金運おみくじ（8種・3言語）」を搭載しました。',
        'ベトナム資産ツリーガーデン (/garden) のイラスト内や30秒クイック設定にもミウちゃんが登場し、毎月の貯蓄を応援します。',
      ],
    },
  },
  'v2.3.0.0': {
    en: {
      title: 'Vietnamese Wealth Tree Garden & Mystery Fruit Harvest (/garden)',
      items: [
        'Plant multiple financial plan seeds using 6 native Vietnamese trees matched to goal horizons (Binh Thuan Dragon Fruit 1–2Y, Highlands Coffee 2–4Y, Hoa Loc Mango 3–5Y, Ben Tre Pomelo 4–7Y, Ri6 Durian 5–10Y, Golden Apricot & Agarwood 10+Y).',
        'Verify monthly deposits (or sync from Real Passbooks) to grow blossoms, boost growth speed automatically when over-depositing, and unlock a rare Mystery Fruit at 100% completion.',
      ],
    },
    ja: {
      title: 'ベトナム資産育成ツリーガーデン＆神秘の実の収穫 (/garden)',
      items: [
        '目標年数に応じた6種類のベトナム在来樹（ドラゴンフルーツ・コーヒー・マンゴー・ポメロ・ドリアン・黄金梅/沈香）を選んで複数プランを育成できます。',
        '毎月の積立入金を認証（保有定期預金とも同期）すると開花・成長し、計画以上の入金で加速ブーストがかかり、100%達成で神秘の実が開きます。',
      ],
    },
  },
  'v2.2.0.1': {
    en: {
      title: 'Transparent Bot-Created & Dummy Reference Data Labeling Across All Modules',
      items: [
        'Explicitly badged every built-in seed, placeholder, or bot-generated reference item across Ecosystem experts/templates, Blog guides, sample Passbooks, default FX holdings, placeholder bank referral codes, and contributor placeholders so users always distinguish real vs. reference data.',
      ],
    },
    ja: {
      title: 'Bot作成・参考ダミーデータの全画面明示ラベル対応',
      items: [
        'エコシステムのサンプル専門家・雛形プラン、ブログ記事、サンプル定期預金・外貨残高、銀行紹介コード例、貢献者プレースホルダーのすべてに「Bot作成・参考ダミーデータ」バッジを明示し、実データとの混同を防止しました。',
      ],
    },
  },
  'v2.2.0.0': {
    en: {
      title: 'Real Passbook Tracker (.ics) · 360° Net Worth · CIC & 2-Stage Home Loan · Interactive Blog Widgets',
      items: [
        'Added Real Passbooks Tracker in Profile to track actual Cake/Timo/LioBank/TNEX deposits, live Circular-14 accrued interest, and export 1-click .ics maturity reminder calendars.',
        'Launched the 360° Unified Household Net Worth & 0–100 Health Score cockpit uniting VND savings, FX portfolio, and 2026 Net income on Profile & Planner.',
        'Added the zero-PII CIC Credit Health (403–706) + Passbook Pledge + 2-Stage Home Loan vs. Rent simulator (/cic) and embedded live API Mini-Calculators inside Blog posts.',
      ],
    },
    ja: {
      title: '保有定期預金(.ics)・360°統合資産・CIC＆2段階住宅ローン・記事内シミュレーター',
      items: [
        '保有中の実定期預金（Cake・Timo・LioBank・TNEX）の日割り経過利息を自動計算し、1クリックで満期リマインダー(.ics)を出力できるようになりました。',
        'VND貯蓄・外貨FX資産・2026年手取り収入・返済負担率を一元化した360°世帯資産ダッシュボードを搭載しました。',
        '匿名CIC信用スコア＆定期担保＆2段階金利住宅ローン比較（/cic）を公開し、ブログ記事内から直接API試算ができるようになりました。',
      ],
    },
  },
  'v2.1.0.0': {
    en: {
      title: 'Digital Bank Security & Account-Opening Perks · Financial Blog (/blog) · v2.0 Stability',
      items: [
        'Added comprehensive Digital Bank Security safeguards (SBV parent licenses, DIV Deposit Insurance, Decision 2345 NFC biometrics, closed-loop settlement, 5-point self-audit) & Account-Opening Perks with Custom Referral Codes & QR for Cake, Timo, LioBank & TNEX.',
        'Launched the trilingual VnSavingPro Financial Blog (/blog) featuring 8 deep-dive strategy & 2026 law articles with search, category filters, reading bookmarks, and interactive tool links.',
        'Fixed user template DB persistence in Ecosystem, restored Social Benefits run history into Salary Tab 2, added 2-way Steward snapshot sync, and extended Cloud/JSON backups to FX & Salary states.',
      ],
    },
    ja: {
      title: 'ネット銀行の安全性＆開設特典・資産運用ブログ (/blog)・v2.0改善アップデート',
      items: [
        'Cake・Timo・LioBank・TNEXの法的保護（SBV認可・預金保険・決定2345生体認証）＆新規口座開設特典・個人紹介コード管理（QR対応）を追加しました。',
        '3言語対応の資産運用ブログ（/blog）を公開し、銀行セキュリティ・ラダー貯蓄・2026年税制/社会保険・為替・家族設計に関する8本の解説記事を搭載しました。',
        'コミュニティテンプレートのDB永続化修正、給与履歴タブ2復元、スチュワード双方向同期、FX/給与データのクラウド・JSONバックアップ対応を実施しました。',
      ],
    },
  },
  'v2.0.0.0': {
    en: {
      title: 'VnSavingPro v2.0: 4-Role Wealth Ecosystem, FX Manager & Vietnam 2026 Payroll/BHXH',
      items: [
        'Evolved into a complete Personal, Couple & Family Wealth Platform with flexible household lifecycle actions (switch Couples, upgrade Couple -> Family, or create a Family space from scratch).',
        'Introduced 4 distinct User Roles: Individual, Verified Financial Expert, Community-Voted Planner (with 1-click plan template cloning — also open to Experts), and Financial Steward.',
        'Added the FX Currency & Exchange Rate Manager (live Vietcombank feed + VND bank yield hurdle) and Vietnam 2026 Salary/PIT (5-bracket Law 109/2025 + NQ 110)/BHXH 41/2024 Calculator.',
      ],
    },
    ja: {
      title: 'VnSavingPro v2.0：4役割エコシステム・外貨FX管理・2026年新法給与＆社会保険',
      items: [
        '個人・カップル・家族の総合資産管理へ進化し、パートナー変更やカップルから家族へのアップグレードに対応しました。',
        '個人、認定専門家、コミュニティ選出プランナー（実証プランの1クリック複製・専門家も取得可能）、資産管理スチュワードの4役割を新設。',
        'Vietcombank連動の外貨FX管理と、2026年新5段階所得税・社会保険・給付金シミュレーターを公開しました。',
      ],
    },
  },
  'v1.12.0.0': {
    en: {
      title: 'Streamlined Header, Branded Splash, 3-Step Onboarding & Shared Household Planning',
      items: [
        'Hid manual screen-mode toggles so the responsive layout adapts silently across Mobile, Tablet, Foldable Duo, and Desktop.',
        'Streamlined TopNav with highlighted Planning & Bank Rates spotlights, added a smooth branded Splash Screen, and replaced repetitive Homepage CTAs.',
        'Launched a 3-step Onboarding wizard plus Collaborative Household Planning invites for Couples & Families inside Profile.',
      ],
    },
    ja: {
      title: 'ヘッダー刷新・起動画面・3ステップ初期設定・家族共同プラン対応',
      items: [
        '手動の画面モード切替ボタンを非表示にし、Mobile・Tablet・折りたたみDuo・Desktopへ自動最適化しました。',
        'ヘッダーを整理してプラン作成と金利比較を強調し、起動画面と文脈別のトップページCTAを追加しました。',
        '3ステップの初期設定ウィザードと、プロフィールから家族・パートナーを招待できる共同プラン機能を追加しました。',
      ],
    },
  },
  'v1.11.0.0': {
    en: {
      title: 'Free-Tier Optimization, -40% Initial JS Bundle, Hardened RLS & Anti-Pause',
      items: [
        'Cut homepage serverless invocations via 24h Edge CDN caching for /api/rates, server-seeded QuickEstimate defaults, and batched 5-minute quota telemetry.',
        'Lazy-loaded Supabase Auth SDK into its own deferred chunk (-40%+ initial JS for guests), deferred GTM behind consent checks, and enabled immutable /assets/* caching.',
        'Tightened Postgres RLS policies on saved_plans & user_feedback, enforced row retention caps, added a 5-day free keepalive ping, and standardized on Node 24 LTS.',
      ],
    },
    ja: {
      title: 'Free-Tier極小化・初期JS約40%軽量化・RLSセキュリティ強化・休止防止',
      items: [
        '24時間CDNキャッシュ、初期クイック試算のサーバー事前同梱、5分バッチ計測によりトップページのServerless呼び出しを大幅削減しました。',
        'Supabase Auth SDKを別チャンクへ遅延読み込み化して未ログイン時の初期JSを約40%以上削減し、同意後GTM読込と不変アセットキャッシュを追加しました。',
        'saved_plans/user_feedbackのRLSを厳格化し、履歴件数上限管理・5日ごとの無料Keep-Alive・Node 24 LTS統一を適用しました。',
      ],
    },
  },
  'v1.10.0.0': {
    en: {
      title: 'Monthly 1st Rate Sync, Explicit Run CTA + Lazy Loading & Profile Run History',
      items: [
        'Switched automated digital bank rate syncing from daily to monthly on the 1st of every month (09:00 AM UTC+7).',
        'Added explicit "Run Model / Generate Plan" CTA buttons whenever tool inputs change, paired with smooth Lazy Loading & shimmer skeletons.',
        'Saved past Planner & Tool runs inside Profile (synced to Cloud when signed in) plus an interactive Save Prompt CTA for guest users.',
      ],
    },
    ja: {
      title: '毎月1日金利同期・実行ボタン＆遅延読み込み・計算履歴保存',
      items: [
        'ネット銀行金利の自動同期スケジュールを毎日から毎月1日（09:00 UTC+7）に変更しました。',
        '入力変更時に「プラン作成／シミュレーション実行」ボタンを表示し、待機中のローディングバー＆スケルトンを追加しました。',
        '過去の試算・プラン実行履歴をプロフィールに保存（ログイン時はクラウド同期）し、未ログイン向け保存案内CTAを追加しました。',
      ],
    },
  },
  'v1.9.0.0': {
    en: {
      title: 'Swipeable Stage Timeline, Contributors Showcase & Unikorn Integration',
      items: [
        'Added horizontal swipe, mouse drag-scroll, chevron controls, and continuous year scrubber to Planner & Ladder stage shelves.',
        'Launched the Community Hall of Fame (/contributors), embedded Unikorn badge in Footer, and added a Unikorn Showcase section on Home.',
      ],
    },
    ja: {
      title: 'スワイプ式年次タイムライン・コミュニティ表彰・Unikorn連携',
      items: [
        'プランナーとラダー貯蓄のステージ明細に横スワイプ・ドラッグ・年次スライダー操作を追加しました。',
        '貢献者表彰ページ (/contributors)、フッターのUnikorn公式バッジ、トップページのUnikorn特集セクションを公開しました。',
      ],
    },
  },
  'v1.8.0.0': {
    en: {
      title: 'Unified Multi-Screen Adaptive Layout (Mobile · Tablet · Duo/Fold · Desktop)',
      items: [
        'Unified PageContainer, WorkspaceSplit, DualPaneSection, and AdaptiveGrid primitives across every page so layout updates propagate consistently to all screen types.',
        'Added Auto / Mobile / Tablet / Duo & Fold / Desktop switcher plus hinge-safe Book (side-by-side) and Flex/Tabletop (top-bottom) postures for Galaxy Fold, iPhone Duo, Pixel Fold & W3C Viewport Segments.',
      ],
    },
    ja: {
      title: 'マルチ画面統合レイアウト（Mobile · Tablet · Duo/Fold · Desktop）',
      items: [
        '全ページ共通の PageContainer / WorkspaceSplit / DualPaneSection / AdaptiveGrid を導入し、どの画面サイズでも一貫したレイアウト更新を実現しました。',
        'Auto / Mobile / Tablet / Duo・Fold / PC 切替および Galaxy Fold・iPhone Duo 等向けのヒンジ回避 Book（左右2画面）・Flex/Tabletop（上下2画面）モードに対応しました。',
      ],
    },
  },
  'v1.7.0.0': {
    en: {
      title: 'Full 3-Language Support (Vietnamese · English · Japanese)',
      items: [
        'Added instant VI / EN / JA language switcher across navigation, footer, and mobile tool drawer.',
        'End-to-end localization spanning number/tenure formatting, server API calculations, feasibility scoring, and Google Docs / CSV exports.',
      ],
    },
    ja: {
      title: '3言語フル対応（ベトナム語・英語・日本語）',
      items: [
        'ヘッダー・フッター・モバイルメニューに VI / EN / JA の即時切り替え機能を追加しました。',
        'UI・通貨/期間フォーマット（億/万・ヶ月）・サーバー計算・診断コメント・エクスポート帳票まで全面多言語化しました。',
      ],
    },
  },
  'v1.6.0.0': {
    en: {
      title: 'Refreshed Homepage, Responsive Mobile/Tablet/PC UX & 4-Part Versioning',
      items: [
        'Updated Homepage with compact Individual/Couple/Family switch in Quick Estimate, 3 household cards, and Google/Cloud sync guide.',
        'Polished responsive layout across Mobile, Tablet, and Desktop (touch targets, horizontal-scroll safe tables, non-overlapping sticky bars).',
        'Adopted 4-part versioning (v1.6.0.0+) auto-incremented on every update.',
      ],
    },
    ja: {
      title: 'トップページ刷新・マルチデバイス対応・4桁バージョン管理導入',
      items: [
        'トップページに「個人・カップル・家族」別クイック試算とGoogle/Cloud連携案内を追加しました。',
        'スマホ・タブレット・PC向けにタッチ操作性・テーブル表示・下部バーの重なりを最適化しました。',
        'アップデートごとに自動更新される4桁バージョン管理（v1.6.0.0〜）を導入しました。',
      ],
    },
  },
  'v1.5.5': {
    en: {
      title: 'Individual / Couple / Family Planning, Google OAuth & Supabase Cloud',
      items: [
        'Supports Individual, Couple, and Family profiles with Fund-First Emergency Fund mode, 2-earner contribution splits, and stress tests.',
        'Google OAuth / Email Sign-In, Personal Profile, and multi-scenario Cloud persistence on Supabase.',
        'Free-Tier Quota Guardian and automated Resend email alerts.',
      ],
    },
    ja: {
      title: '個人/カップル/家族モード・Google認証・Supabaseクラウド保存',
      items: [
        '個人・カップル・家族の3モデルに対応し、緊急資金優先積立や2人の負担比率、収入停止ストレステストを実装しました。',
        'Google OAuth / メール認証、プロフィール設定、複数プランのクラウド保存に対応しました。',
        '無料枠クォータ監視とResend自動通知アラートを導入しました。',
      ],
    },
  },
  'v1.5.2': {
    en: {
      title: 'Automated Daily Rate Sync for 4 Digital Banks (09:00 AM UTC+7)',
      items: [
        'Dedicated scrapers for Cake by VPBank, LioBank (with dynamic CTKM promo PDF parsing), Timo, and TNEX.',
        'Displays live web app version & changelog in navigation and footer.',
      ],
    },
    ja: {
      title: 'ベトナム主要4ネット銀行の金利毎日自動同期（09:00 AM）',
      items: [
        'Cake by VPBank、LioBank（優遇PDF自動解析）、Timo、TNEX専用スクレイパーを毎日自動実行します。',
        'ナビゲーションとフッターから最新バージョンと更新履歴を直接確認できます。',
      ],
    },
  },
  'v1.4.0': {
    en: {
      title: 'Basic/Pro Modes, Google Docs Export & Feedback Backup',
      items: [
        'Split planner inputs into Basic (fast) and Pro (inflation, step-up deposits, multi-source income).',
        'Direct Google Docs / .DOC report export and local JSON/CSV feedback backup.',
      ],
    },
    ja: {
      title: '基本/詳細モード・Googleドキュメント出力・フィードバック保存',
      items: [
        '入力画面を基本モード（簡易）と詳細モード（インフレ・昇給・副収入）に分割しました。',
        'Googleドキュメント / .DOC形式でのレポート出力とJSON/CSVバックアップを追加しました。',
      ],
    },
  },
  'v1.3.0': {
    en: {
      title: 'Tier 1 Serverless Architecture & Proprietary Algorithm Protection',
      items: [
        'Moved compounding, Feasibility Score, and bank optimization math exclusively to Vercel Serverless API (/api/calculate).',
        'Automatic live rate delivery via /api/rates with 24h cache.',
      ],
    },
    ja: {
      title: 'サーバーレス構成（Tier 1）＆独自計算ロジックのサーバー保護',
      items: [
        '複利・達成可能性スコア・銀行最適化ロジックをすべてVercelサーバーレスAPI（/api/calculate）へ移行しました。',
        '/api/rates経由で最新金利と24時間キャッシュを自動配信します。',
      ],
    },
  },
};

export function getLocalizedVersionHighlights(lang = 'vi') {
  if (lang !== 'en' && lang !== 'ja') return VERSION_HIGHLIGHTS;
  return VERSION_HIGHLIGHTS.map((r) => {
    const tr = HIGHLIGHTS_I18N[r.version]?.[lang];
    return tr ? { ...r, title: tr.title, items: tr.items } : r;
  });
}
