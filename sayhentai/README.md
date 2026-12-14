# SayHentai VBook Extension

## Cài đặt
1. Nén toàn bộ `plugin.json`, thư mục `src/`, `icon.png` và `README.md` thành ZIP (đã đóng gói sẵn).
2. Import ZIP vào VBook.
3. Mở trang truyện SayHentai rồi thử tải mục lục và mở một chương.

## Selector đã đối chiếu với HTML người dùng cung cấp
- Mục lục: `.list-chapter.phihi ul.list-item.box-list-chapter li.wp-manga-chapter a[href]`
- Trang đọc: `#chapter_content .page-break img.chapter-img`
- URL ảnh lấy nguyên từ thuộc tính `src`, bao gồm query `token` và `expires` do CDN ký. Không tự xóa hoặc tạo lại các tham số này.

## Ghi chú
- SayHentai có nút “Xem thêm” dùng endpoint `data-ajax-url` (`/story/{id}/more-chapters`). Phiên bản này lấy các chương có sẵn trong HTML trả về ban đầu; chưa tự gọi endpoint mở rộng vì cần xác minh chính xác payload AJAX.
- Nếu website đổi cấu trúc HTML hoặc CDN hết hạn chữ ký ảnh, hãy tải lại trang/chương để lấy URL ảnh mới.
