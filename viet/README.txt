VIET69 VBook video extension

Cài đặt:
1. Giải nén hoặc nhập trực tiếp plugin.zip trong VBook.
2. Chọn nguồn VIET69.
3. Tìm kiếm hoặc mở danh mục để chọn video.

Cấu trúc:
- home / genre / search: danh sách video.
- detail / toc: thông tin và mục phát.
- chap: lấy danh sách server từ data-video, data-type.
- track: POST tới get.video.php hoặc get.xvideo.php, sau đó mở iframe bằng resolver webview.

Lưu ý:
- Plugin lọc bỏ trang có tiêu đề/tag gợi ý độ tuổi không rõ ràng (ví dụ teen, học sinh, nữ sinh, sinh viên, loli...).
- Cấu trúc POST và resolver được dựng theo HTML mẫu và tài liệu API VBook.
- Chưa thể kiểm thử trực tiếp phản hồi runtime của get.video.php / get.xvideo.php trong môi trường tạo file; nếu website thay đổi endpoint hoặc chặn request, cần log lỗi từ VBook để hiệu chỉnh.
