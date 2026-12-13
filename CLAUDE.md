# Ghi chú phát triển: Web ôn tập Nghiên cứu truyền thông

File này là "bộ nhớ" của dự án. Khi muốn phát triển thêm, hãy đưa file này (hoặc link repo GitHub) cho Claude để tiếp tục đúng chỗ.

## Dự án là gì

- Web miễn phí giúp sinh viên tự ôn học phần **Nghiên cứu truyền thông** (Communication Research, HK261, Th.S Trần Ngọc Anh Vũ, Khoa Quan hệ công chúng và Truyền thông).
- Nội dung tóm tắt từ bài giảng 5 chương: (1) Tổng quan NCTT, (2) Xác định vấn đề NC, (3) Cơ sở khoa học, (4) Phương pháp NC, (5) Phân tích dữ liệu: phần 1 định tính và content analysis, phần 2 định lượng PLS-SEM.
- Câu quiz, flashcard và tình huống do Claude biên soạn từ slide; giảng viên đã xem thử và đồng ý (06/12/2026).

## Kiến trúc

- Toàn bộ web nằm trong **một file `index.html`**: HTML, CSS, JavaScript và dữ liệu. Không cần build, không dùng thư viện. Chỉ tải font Be Vietnam Pro từ Google Fonts (không có mạng thì dùng font hệ thống).
- Chạy được khi mở file trực tiếp, trên GitHub Pages hoặc bất kỳ host tĩnh nào.
- Điều hướng bằng hash: `#home`, `#c1`, `#c2`, `#c3`, `#c4`, `#c5a`, `#c5b`, `#exam`, `#apa`, `#kltn`, `#theory`, `#theory/<id>` (ví dụ `#theory/hall`).
- Mỗi chương có 4 tab: Tóm tắt, Flashcard, Quiz, Tình huống. Thêm thi thử (`EXN = 15` câu, 15 phút) và ôn lại câu sai.
- Tiến độ lưu trong `localStorage`, key `nctt-progress-v2`, dạng
  `{ "<chapterId>": {read, known:[cardIdx], best, cases:[caseIdx]}, wrong:["c1-3", ...] }`.
  Đổi key (ví dụ sang `v3`) sẽ xóa tiến độ cũ của mọi sinh viên, chỉ làm khi đổi cấu trúc dữ liệu.
- Thứ tự đáp án được xáo trộn khi hiển thị, nên trong dữ liệu đáp án đúng nằm ở vị trí nào cũng được.

## Cấu trúc dữ liệu (`const D = {chapters:[...]}` trong `index.html`)

```js
{
  id: "c4", no: "4", sh: "Chương 4",          // id dùng cho URL và tiến độ; sh là nhãn ngắn trong bảng kết quả
  title: "...", short: "...",                    // tiêu đề và mô tả trên trang chủ
  figs: [                                        // hình minh họa ở đầu tab Tóm tắt
    {type:"route",  title, cap, items:["Bước 1", ...]},                  // quy trình có số thứ tự
    {type:"ladder", title, cap, items:[["Tên","Mô tả","Ví dụ"], ...]},   // bậc thang (4 mục)
    {type:"funnel", title, cap, items:[["Nhãn","Nội dung"], ...]},       // phễu rộng → hẹp
    {type:"table",  title, cap, head:["Cột 1",...], rows:[["...",...], ...]}
  ],
  summary: [{h:"Tiêu đề khối", p:"Đoạn văn (có thể bỏ)", terms:[["Thuật ngữ","Giải thích"], ...]}],
  cards:   [["Mặt trước","Mặt sau"], ...],
  quiz:    [{q:"Câu hỏi", o:["A","B","C","D"], a:1, why:"Giải thích"}],   // a = chỉ số đáp án đúng trong o
  cases:   [{title, ctx, wrap, steps:[{q, o:[{t:"Lựa chọn", ok:true|false, fb:"Phản hồi"}]}]}]  // mỗi bước đúng 1 ok:true
}
```

Lưu ý khi sửa dữ liệu:

- Mã câu sai lưu theo `"<chapterId>-<vị trí câu>"`. **Thêm câu mới vào cuối mảng `quiz`** là an toàn; chèn giữa hoặc xóa câu sẽ làm lệch danh sách câu sai đã lưu của sinh viên.
- Chuỗi JS dùng nháy kép `"`; trong nội dung dùng ngoặc kép cong “ ” cho tiếng Việt, nếu cần nháy thẳng thì viết `\"`.
- Số thập phân viết theo kiểu Việt Nam (0,70), dấu gạch nối khoảng (0,70–0,95).

## Mục riêng: Hướng dẫn trích dẫn APA 7 (`#apa`, thêm ngày 06/12/2026)

- Không thuộc chương nào; trang chủ có thẻ riêng ở mục “Kỹ năng học thuật”. Không tính vào tiến độ toàn môn và không có câu trong thi thử.
- 4 tab: Trích dẫn trong bài (`it`), Danh mục TLTK (`ref`), Các trường hợp (`case`, có phần “Lỗi thường gặp”), Thực hành sắp xếp (`prac`).
- Nguồn ví dụ lấy từ danh mục tài liệu tham khảo của bài “Mapping the landscape of green customer citizenship behavior: A bibliometric analysis and systematic review” (Tran, Huynh, & Pham), đã chuẩn hóa theo APA 7 (gạch ngang ngắn cho khoảng trang, chữ Article cho mã bài, bỏ “Advance online publication”).
- Dữ liệu trong `index.html`:
  - `const R = {khóa: "mục TLTK đầy đủ"}`: kho nguồn dùng chung. Phần in nghiêng đánh dấu bằng `*...*`, hàm `fmt()` đổi thành `<i>`.
  - `const APA = {source, tabs:[...], ex:[...]}`. Mỗi tab có `intro`, tùy chọn `table` {title, cap, head, rows}, `anat` (sơ đồ 4 phần của một mục), `blocks` [{h, p, list, rules:[[quy tắc, ví dụ]], tpl:[mẫu], ex:[chuỗi hoặc [nhãn, chuỗi]], note}], `errors` [[sai, đúng, giải thích]].
  - Bài thực hành `ex`: `{id, type, title, task, items, extra?, why}`. `type` là `list` (sắp xếp danh mục), `parts` (ghép các mảnh thành một mục) hoặc `intext` (sắp xếp trong một ngoặc). **`items` ghi theo đúng thứ tự đáp án**; web tự xáo khi hiển thị. `extra` là các mảnh thừa (mảnh gây nhiễu) không được dùng.
- Cách làm bài: chạm từng mục theo thứ tự (dùng tốt trên điện thoại, không cần kéo thả), chạm lại để trả về, bấm Kiểm tra; sai thì Thử lại hoặc Xem đáp án.
- Tiến độ lưu ở `P.apa = {read:{it,ref,case}, done:{a1,...}}` trong cùng key localStorage. `id` bài thực hành phải ổn định; thêm bài mới thì dùng id mới.

## Mục riêng: Hướng dẫn viết Khóa luận tốt nghiệp (`#kltn`, thêm ngày 06/12/2026)

- Chỉ tổng hợp kiến thức, không có quiz và không lưu tiến độ. Thẻ thứ hai trong mục “Kỹ năng học thuật” ở trang chủ.
- Nguồn: buổi phổ biến thực hiện KLTN K29 (30/10/2026, Th.S Trần Ngọc Anh Vũ) và đề cương chi tiết học phần Khóa luận tốt nghiệp 71BATH40676 (bản 16/10/2026), theo QĐ 1526/QĐ-ĐHVL-ĐT và QĐ 983/QĐ-ĐHVL-ĐT.
- 9 tab: Tổng quan (sơ đồ bố cục bấm được, lộ trình 8 mốc K29, điều kiện), Chương 1–5, Kết luận & kiến nghị, Tỉ trọng & chấm điểm (thanh 25/25/50, máy tính điểm, 3 rubric dạng mở rộng), Liêm chính & AI.
- Tỉ trọng dùng **GVHD 25% – phản biện 25% – hội đồng 50%** (bảng 4.4.1, 4.4.2 của đề cương và slide phổ biến). Mục 9.3 của đề cương ghi “30% – 20% – 50%”, mâu thuẫn; đã báo giảng viên.
- Dữ liệu trong `index.html`:
  - `const RUB = [{id, name, w, when, crit:[[tiêu chí, trọng số %, Tốt, Khá, Trung bình, Yếu]], after}]` và `const LEV` (4 mức điểm).
  - `const KL = {note, tabs:[...]}`. Mỗi tab: `id, label, title?, role?, intro`, tùy chọn `stack` (sơ đồ bố cục), `steps` (lộ trình), `weights:true` (thanh tỉ trọng, máy tính, rubric), `outline` (mục cần có), `rubric` [[người chấm, tiêu chí, %]], `figs` (dùng chung `fig()`), `blocks` (dùng chung `apaBlock`, thêm `link:[href, nhãn]`), `table`, `errs` [[chưa đúng, nên viết]].
- Mốc thời gian là của K29. Khóa sau cần cập nhật `steps` trong tab `tq` và dòng `KL.note`.

## Điểm danh bằng quiz (`#diemdanh`, thêm ngày 12/12/2026)

- Quy tắc giảng viên chọn: mỗi buổi mở điểm danh trong N phút đầu giờ (mặc định 30); sinh viên chọn lớp, nhập MSSV và họ tên, làm 10 câu ngẫu nhiên; đúng 10/10 mới ghi “Có mặt”, chưa đạt thì làm lượt mới với bộ câu khác; quá giờ thì không ghi nhận. Không dùng mã buổi học, không kiểm tra MSSV với danh sách lớp, hỗ trợ nhiều lớp học phần.
- Máy chủ: Google Apps Script gắn vào Google Sheet của giảng viên, mã ở `tools/diem_danh_apps_script.gs`. Sheet “Lịch học” (Lớp, Ngày dd/mm/yyyy, Giờ bắt đầu hh:mm, Số phút, Chương c1,c2… để trống = tất cả), “Điểm danh” (mỗi MSSV một dòng mỗi buổi khi đạt), “Nhật ký” (mọi lượt nộp), menu “Điểm danh NCTT” có Cài đặt lần đầu và Tạo bảng tổng hợp theo lớp (sheet “TH <lớp>”).
- Giờ tính theo máy chủ (UTC+7). Máy chủ chọn câu, giữ lượt bằng token trong CacheService, chấm bằng `diemdanh-bank.json` lấy từ GitHub Pages (cache 1 giờ). Web chỉ hiển thị câu theo id `chương:chỉ số` từ `D.chapters[].quiz`, không báo câu nào sai.
- Chương ra câu hỏi do giảng viên chọn theo từng buổi ở cột E sheet “Lịch học” (ô chọn gợi ý: Chương 1 … Chương 1-5, Tất cả; gõ tay được “Chương 2, 3”, “c1,c2”, “5” = 5A và 5B; hàm `parseChuong`). Web hiện chương của buổi trong danh sách lớp và thanh thời gian. Sinh viên không tự chọn chương.
- Câu có `fix:1` giữ nguyên thứ tự phương án (không xáo) vì lời giải thích nhắc chữ cái A–D; phần xem lại bài thi hiện kèm chữ cái cho các câu này. Áp dụng cho 20 câu Chương 1 thêm ngày 12/12/2026 (c1 chỉ số 11–30).
- Sửa mã Apps Script thì giảng viên phải dán lại mã và triển khai Phiên bản mới (Quản lý triển khai); link /exec giữ nguyên. Cache đáp án trên máy chủ 10 phút (khóa `bank2`).
- **Khi thêm hoặc sửa câu quiz**: chạy `node tools/make_bank.js` để tạo lại `diemdanh-bank.json` trước khi build. Chỉ thêm câu vào cuối mảng để không lệch id.
- Link Web App nằm trong `diemdanh.json` trên repo (`{"url":"https://script.google.com/macros/s/.../exec"}`). File này KHÔNG nằm trong danh sách build; người dùng gắn link bằng biến `DIEM_DANH_URL` ở đầu `day_len_github.R`, các lần đẩy sau để trống thì link được giữ nguyên. Thiếu file thì trang báo “Điểm danh chưa được bật”.
- Kiểm thử: `/tmp/ddtest/gas_mock.js` giả lập Apps Script (SpreadsheetApp, CacheService…) chạy HTTP ở cổng 8787; Playwright chạy các luồng đạt, chưa đạt rồi làm lại, đã điểm danh, chưa mở, đã đóng, nộp trễ, token giả.
- Giới hạn đã báo giảng viên: không chứng minh sinh viên có mặt trong lớp (có thể làm từ xa hoặc làm hộ); đáp án quiz vốn công khai trên web ôn tập.

## Mục riêng: Communication Theory (`#theory`, thêm ngày 12/12/2026)

- Giới thiệu lần lượt từng lý thuyết nền. Trang chủ có mục “Communication Theory” (lưới thẻ `thGrid()`, kèm thẻ “Lý thuyết tiếp theo · Đang biên soạn”); `#theory` là trang danh sách; `#theory/<id>` là trang một lý thuyết, có tab (`tTab`, action `ttab`).
- Lý thuyết 01: Encoding/Decoding, Hall (1980). Nguồn: bài luận gốc (bản trích tr. 117–127, sách gốc tr. 128–138, chênh 11) và bài giảng pptx “Encoding/Decoding: Lý thuyết tiếp nhận và thực hành phân tích truyền thông” (ví dụ MILO, Bắc Bling; mọi phát ngôn khán giả là giả định). 7 tab: Tổng quan, Mô hình & khái niệm (có sơ đồ `edDiag()` vẽ lại từ tr. 120), Ba vị thế giải mã, Trường hợp phân tích, Vận dụng trong nghiên cứu (codebook, câu hỏi phỏng vấn, mẫu viết lý thuyết nền), Phê bình & tài liệu (Parkin 1971, Morley 1980, Hall 1994, Shaw 2017), Luyện tập phân loại 8 câu (trạng thái `TP`, không lưu localStorage).
- **Thêm lý thuyết mới**: thêm một object vào mảng `TH` (`id, no, name, vn, author, tag, blurb, src, tabs:[{id,label,parts:[...]}]`, tùy chọn `pos`, `prac`). Các loại `parts` (`k`): `p` đoạn dẫn, `q` trích dẫn ngắn (t, c, v), `b` khối nội dung dùng chung `apaBlock` (+`link`), `t` bảng (`apaTable`), `h` tiêu đề mục, `e` bảng hiểu sai (`rows`), `diag` sơ đồ riêng của Hall, `pos` ba vị thế, `steps` quy trình, `refs` danh mục APA, `prac` bài luyện tập. Các khối `b` liền nhau tự gom thành lưới 2 cột. Không cần sửa route hay trang chủ.
- Giữ quy tắc bản quyền: mỗi nguồn trích nguyên văn tối đa một câu ngắn; còn lại diễn giải kèm số trang.

## Thiết kế: NCTT Learning Hub (Phase 1, 13/12/2026)

- Phong cách “Modern Academic Minimalism”. Brief gốc: bảng màu nền #F6F7FA, hero #DCE7F5, chữ và nút chính #22252A, nhấn #E3EE66 (lime, chỉ làm nền hoặc điểm nhấn, không làm màu chữ), viền #E5E8EE, chữ phụ #5F6875 (đã sẫm hơn #68717F của brief để đạt AA trên nền xám). Chỉ chế độ sáng; chế độ tối để Phase 2.
- Token ở khối `<style>` trong `<head>`: `--page --surface --hero --ink --ink2 --mute --line --line2 --accent --soft --sky --skyink --amber --ok --bad`, khoảng cách `--s1…--s8` (bội số 8px), bo góc `--r1 12 / --r2 16 / --r3 24 / --pill`, bóng `--sh1 --sh2`, chiều cao `--navh --bnh`. Tên cũ `--red`, `--card`, `--bg` vẫn giữ để các khối cũ tự đổi màu (`--red` = màu mực #22252A, `--card` = nền xám nhạt, `--bg` = trắng).
- Khối CSS “Khung app” cuối cùng (ngay trước `<div id="app">`) chứa: thanh điều hướng dính, thanh điều hướng dưới (≤860px), hộp tìm kiếm, trang chủ mới, thẻ học phần, bộ công cụ, và các ghi đè màu cho mục APA/KLTN/lý thuyết/điểm danh.
- JS khung app nằm trước `const A={`: `I` (icon nét SVG), `MODES` (Học/Ghi nhớ/Luyện tập/Vận dụng ↔ `sum/fc/qz/cs`), `shell()` chèn skip link, nav, bnav, `<dialog id="sdlg">`; `setNav()`, `goTo({r,tab,fc,cs,atab,ktab,ttab,focus})` (điều hướng sâu, tô sáng khối theo tiêu đề), `renderHome()`, `renderToolkit()` (route mới `#toolkit`), `ddCard()/ddPeek()` (thẻ điểm danh sáng lên khi có buổi đang mở, gọi `config` tối đa 1 lần/phút), `buildIdx()/sRender()` (tìm kiếm không dấu trên tóm tắt, flashcard, quiz, tình huống, lý thuyết, APA, KLTN, rubric), `updModes()`.
- `top(title, tabsHtml, [backHref, backLabel])`: tiêu đề trang sáng, liên kết quay lại (mặc định Trang chủ; APA/KLTN/Theory quay về Công cụ nghiên cứu; trang một lý thuyết quay về Communication Theory).
- localStorage `nctt-progress-v2` giữ nguyên cấu trúc; chỉ thêm `P.last = {r, tab?}` để nhớ chỗ đang học (thẻ “Học tiếp”). Không đổi id câu hỏi.
- Phím tắt: `/` mở tìm kiếm, Esc đóng. Chạm tối thiểu 44px. Đã chạy axe-core (WCAG 2.2 AA) trên mọi route ở 1280 và 390px: không còn lỗi.
- Bản giao diện cũ được sao lưu trên GitHub ở nhánh `ban-luu-giao-dien-cu` (biến `BACKUP_BRANCH` trong `day_len_github.R`, chỉ tạo 1 lần, không ghi đè).

## Kiểm tra trước khi phát hành

1. Cú pháp: tách `<script>` cuối rồi `node --check`.
2. Dữ liệu: mọi `quiz.a` nằm trong `o`, mỗi bước tình huống có đúng một `ok:true`, không trùng lựa chọn.
3. Playwright ở 360, 390, 768, 1024, 1440px trên mọi route và tab: không `pageerror`, không cuộn ngang. Bộ test mẫu: `regress.py` (tiến độ cũ, học tiếp, tìm kiếm, điều hướng sâu, thi thử, skip link), `axe.py` (WCAG), test điểm danh với máy chủ giả lập.

## Triển khai (GitHub Pages)

- Repo: `nctt-web` trên tài khoản GitHub của giảng viên, Pages chạy từ nhánh `main`, thư mục gốc. Link: `https://<tài-khoản>.github.io/nctt-web/`.
- Trên máy giảng viên, mã nguồn nằm ở `~/nctt-web` (trên Windows là thư mục Documents/nctt-web).
- Cập nhật web: Claude sửa file, chạy `tools/build_push_script.R` để tạo `day_len_github.R` mới (chứa toàn bộ file đã nén), giảng viên mở file đó trong RStudio và bấm **Source**. Script tự commit và push; GitHub Pages cập nhật sau 1–2 phút.
- Script dùng gói `gert` và `gh` (không cần cài Git), xác thực bằng GitHub token classic có quyền `repo`, lưu trong `~/.Renviron` nếu giảng viên đồng ý.

## Ý tưởng phát triển tiếp (chưa làm)

- Phase 2 (đề xuất sau redesign): chế độ tối theo token; ôn tập ngắt quãng cho flashcard (lưu ngày ôn trong `P`); mục tiêu tuần và chuỗi ngày học nhẹ nhàng; bản đồ khái niệm liên chương; PWA/offline; thêm lý thuyết thứ 2–6; giảng viên xem thống kê điểm danh và câu sai phổ biến (cần backend).

- Thêm câu hỏi, chương hoặc tài liệu mới khi giảng viên cập nhật bài giảng.
- Bảng xếp hạng hoặc để giảng viên xem kết quả của lớp: cần nơi lưu dữ liệu chung (ví dụ Google Sheets qua Apps Script, Supabase, Firebase), không làm được với host tĩnh đơn thuần.
- Lọc thi thử theo chương, chọn số câu và thời gian.
- In hoặc xuất bộ flashcard.
- APA 7: thêm bài thực hành “tìm lỗi trong một mục TLTK”, bài chuyển trích dẫn trong ngoặc ↔ trong câu, mẫu cho luận văn, báo chí, phương tiện truyền thông (video YouTube, bài đăng mạng xã hội).
