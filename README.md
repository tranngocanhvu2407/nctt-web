# NCTT Learning Hub · Ôn tập Nghiên cứu truyền thông

Web miễn phí để sinh viên tự ôn học phần **Nghiên cứu truyền thông** qua tóm tắt, flashcard, quiz, tình huống và thi thử. Không cần đăng nhập; tiến độ được lưu trên trình duyệt của từng sinh viên.

Giao diện mới (12/2026): trang chủ cá nhân hóa với tiến độ và thẻ học tiếp, 4 bước Học · Ghi nhớ · Luyện tập · Vận dụng cho mỗi phần, tìm kiếm toàn web (phím `/`), bộ công cụ nghiên cứu, thanh điều hướng dưới trên điện thoại. Giao diện cũ lưu ở nhánh `ban-luu-giao-dien-cu`.

**Link web:** xem mục *About* ở góc phải trang repo này (dạng `https://<tài-khoản>.github.io/nctt-web/`).

## Nội dung

| Phần | Chủ đề |
|---|---|
| Chương 1 | Tổng quan nghiên cứu truyền thông |
| Chương 2 | Xác định vấn đề nghiên cứu truyền thông |
| Chương 3 | Cơ sở khoa học |
| Chương 4 | Phương pháp nghiên cứu |
| Chương 5 · P1 | Phân tích dữ liệu định tính và phân tích nội dung |
| Chương 5 · P2 | Phân tích dữ liệu định lượng (PLS-SEM) |

Tổng cộng 66 flashcard, 88 câu quiz có giải thích (Chương 1 có 31 câu), 12 tình huống nhiều bước và đề thi thử 15 câu.

**Mục riêng: Hướng dẫn trích dẫn APA 7** (`#apa`): lý thuyết trích dẫn trong bài, cách làm danh mục tài liệu tham khảo, các trường hợp và lỗi thường gặp, cùng 11 bài thực hành sắp xếp (sắp xếp danh mục, ghép một mục TLTK, sắp xếp trích dẫn trong ngoặc).

**Điểm danh buổi học** (`#diemdanh`): sinh viên làm đúng 10/10 câu trắc nghiệm trong thời gian điểm danh đầu buổi; kết quả ghi về Google Sheet của giảng viên qua Google Apps Script (`tools/diem_danh_apps_script.gs`).

**Mục riêng: Communication Theory** (`#theory`): giới thiệu lần lượt các lý thuyết nền. Lý thuyết đầu tiên là Encoding/Decoding của Stuart Hall (1980): mô hình, khái niệm then chốt, ba vị thế giải mã, phân tích trường hợp MILO và Bắc Bling, cách vận dụng trong nghiên cứu, phê bình, tài liệu tham khảo và 8 câu luyện tập phân loại.

**Mục riêng: Hướng dẫn viết Khóa luận tốt nghiệp** (`#kltn`): bố cục 5 chương và phần kết luận, kiến nghị; cách viết, lỗi thường gặp và tiêu chí chấm liên quan của từng chương; lộ trình K29; tỉ trọng điểm, máy tính điểm và 3 rubric chấm; quy định liêm chính học thuật và sử dụng AI.

## Các file

- `index.html`: toàn bộ web (một file duy nhất).
- `CLAUDE.md`: ghi chú phát triển, cấu trúc dữ liệu và cách cập nhật. Đưa file này cho Claude khi muốn thêm chức năng.
- `tools/`: script R dùng để đóng gói và đẩy bản cập nhật lên GitHub.

## Cập nhật web

Mở file `day_len_github.R` mới nhất trong RStudio và bấm **Source**. Script ghi đè các file, commit, đẩy lên GitHub; trang web tự cập nhật sau 1–2 phút.
