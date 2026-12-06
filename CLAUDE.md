# Ghi chú phát triển: Web ôn tập Nghiên cứu truyền thông

File này là "bộ nhớ" của dự án. Khi muốn phát triển thêm, hãy đưa file này (hoặc link repo GitHub) cho Claude để tiếp tục đúng chỗ.

## Dự án là gì

- Web miễn phí giúp sinh viên tự ôn học phần **Nghiên cứu truyền thông** (Communication Research, HK261, Th.S Trần Ngọc Anh Vũ, Khoa Quan hệ công chúng và Truyền thông).
- Nội dung tóm tắt từ bài giảng 5 chương: (1) Tổng quan NCTT, (2) Xác định vấn đề NC, (3) Cơ sở khoa học, (4) Phương pháp NC, (5) Phân tích dữ liệu: phần 1 định tính và content analysis, phần 2 định lượng PLS-SEM.
- Câu quiz, flashcard và tình huống do Claude biên soạn từ slide; giảng viên đã xem thử và đồng ý (06/12/2026).

## Kiến trúc

- Toàn bộ web nằm trong **một file `index.html`**: HTML, CSS, JavaScript và dữ liệu. Không cần build, không dùng thư viện. Chỉ tải font Be Vietnam Pro từ Google Fonts (không có mạng thì dùng font hệ thống).
- Chạy được khi mở file trực tiếp, trên GitHub Pages hoặc bất kỳ host tĩnh nào.
- Điều hướng bằng hash: `#home`, `#c1`, `#c2`, `#c3`, `#c4`, `#c5a`, `#c5b`, `#exam`.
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

## Thiết kế

- Màu: đỏ tín hiệu `#d13b23` (chủ đạo), xanh nhạt `--sky`, chữ gần đen; có chế độ tối qua `light-dark()`.
- Font Be Vietnam Pro. Không dùng emoji làm biểu tượng.
- Phải đọc tốt ở 390px (điện thoại), 720px và desktop; không có thanh cuộn ngang.

## Kiểm tra trước khi phát hành

1. Cú pháp: tách `<script>` cuối rồi `node --check`.
2. Dữ liệu: mọi `quiz.a` nằm trong `o`, mỗi bước tình huống có đúng một `ok:true`, không trùng lựa chọn.
3. Chụp màn hình bằng Playwright ở 1280px và 390px, không có `pageerror`.

## Triển khai (GitHub Pages)

- Repo: `nctt-web` trên tài khoản GitHub của giảng viên, Pages chạy từ nhánh `main`, thư mục gốc. Link: `https://<tài-khoản>.github.io/nctt-web/`.
- Trên máy giảng viên, mã nguồn nằm ở `~/nctt-web` (trên Windows là thư mục Documents/nctt-web).
- Cập nhật web: Claude sửa file, chạy `tools/build_push_script.R` để tạo `day_len_github.R` mới (chứa toàn bộ file đã nén), giảng viên mở file đó trong RStudio và bấm **Source**. Script tự commit và push; GitHub Pages cập nhật sau 1–2 phút.
- Script dùng gói `gert` và `gh` (không cần cài Git), xác thực bằng GitHub token classic có quyền `repo`, lưu trong `~/.Renviron` nếu giảng viên đồng ý.

## Ý tưởng phát triển tiếp (chưa làm)

- Thêm câu hỏi, chương hoặc tài liệu mới khi giảng viên cập nhật bài giảng.
- Bảng xếp hạng hoặc để giảng viên xem kết quả của lớp: cần nơi lưu dữ liệu chung (ví dụ Google Sheets qua Apps Script, Supabase, Firebase), không làm được với host tĩnh đơn thuần.
- Lọc thi thử theo chương, chọn số câu và thời gian.
- In hoặc xuất bộ flashcard.
