# SayHentai VBook Extension

Extension comic riêng cho `https://sayhentai.cx`. Project này độc lập với `truyenqq-vn`.

## Chức năng
- Trang mới cập nhật
- Tab Manhwa / Manga
- Tìm kiếm (thử các route phổ biến)
- Chi tiết truyện
- Mục lục chương
- Nội dung chương dạng danh sách ảnh

## Cấu trúc
- `plugin.json`: metadata, NSFW flag và script map
- `src/common.js`: helper URL, fetch, nhận diện truyện và phân trang
- `src/home.js`, `src/homecontent.js`: tab và danh sách
- `src/genre.js`: danh mục
- `src/search.js`: tìm kiếm
- `src/detail.js`: thông tin truyện
- `src/toc.js`: mục lục
- `src/chap.js`: ảnh chương

## Dữ liệu đã quan sát
- Trang chủ: `https://sayhentai.cx/`
- URL truyện có dạng `/truyen-...html`
- URL chương có dạng `/truyen-slug/chuong-N`
- Ảnh chương được phục vụ từ CDN, ví dụ host `cdn.pubtranxzyzz.store`.

## Lưu ý kiểm thử
Bản này dựa trên HTML công khai được trình duyệt đọc và các URL đã quan sát. Chưa thể xác nhận các selector nội bộ, route tìm kiếm và phân trang trên mọi trang. Chạy từng script bằng vBook Tester; nếu `homecontent`, `search`, `toc` hoặc `chap` trả về rỗng, kiểm tra Log và cập nhật selector/route. Không vượt đăng nhập, paywall, CAPTCHA hay cơ chế bảo vệ truy cập.

## Mở cùng project TruyenQQ trong VS Code
Tạo workspace cha chứa cả hai project:
```text
VBook-Extensions/
  truyenqq-vn/
  sayhentai/
```
Mở thư mục cha:
```bash
code ~/VBook-Extensions
```
Không chép đè thư mục `truyenqq-vn`.

## Kiểm thử với VBook
Theo tài liệu `Darkrai9x/vbook-extensions`:
1. Clone repo công cụ:
   ```bash
   git clone https://github.com/Darkrai9x/vbook-extensions.git
   ```
2. Chép thư mục `sayhentai` vào repo đã clone.
3. Bật Developer mode trong VBook (chạm 7 lần vào tên phiên bản), bật Developer Server.
4. Cài VS Code Tester từ `vbook-vscode-tester-0.0.5.vsix` trong repo.
5. Mở file trong `sayhentai/src`, chạy `vBook: Open Tester`, nhập IP:port Developer Server.
6. Chạy theo thứ tự:
   - `home.js` (không input)
   - `homecontent.js` với `https://sayhentai.cx/`
   - `search.js` với từ khóa phổ biến
   - `detail.js` với URL truyện có đuôi `.html`
   - `toc.js` với URL truyện
   - `chap.js` với URL chương dạng `/truyen-slug/chuong-N`
7. TestAll và xem log; kiểm tra số lượng ảnh có đúng thứ tự trang hay không.

## Đóng gói
Dùng CLI chính thức từ thư mục gốc repo:
```bash
node .agents/skills/vbook-extensions/scripts/vbook.js build sayhentai ./sayhentai.zip
```
Cài vào điện thoại:
```bash
node .agents/skills/vbook-extensions/scripts/vbook.js connect
node .agents/skills/vbook-extensions/scripts/vbook.js install sayhentai
```
Nếu chỉ cần ZIP để import thủ công, dùng file build sinh ra. ZIP source đi kèm trong gói tải về chỉ là bản source archive, chưa phải ZIP đã được xác nhận build bởi developer server.
