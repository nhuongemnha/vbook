VIET69 - VBook video plugin

Cấu trúc đóng gói tương thích kiểu plugin KKphim:
- plugin.json ở thư mục gốc.
- Các file JavaScript nằm trong src/.
- Trong plugin.json, script khai báo tên file (ví dụ home.js), không thêm tiền tố src/.

Luồng:
- home / genre / search: lấy danh sách video.
- detail / toc: thông tin video và mục phát.
- chap: tìm server data-video; nếu không có thì thử iframe hoặc video/source nhúng trực tiếp.
- track: mở iframe bằng webview hoặc phát media trực tiếp bằng native.

Lưu ý:
- Plugin giữ bộ lọc chặn nhãn có dấu hiệu độ tuổi không rõ ràng.
- Bộ chọn HTML và endpoint của website có thể thay đổi; chưa thể xác nhận phát được mọi video nếu chưa chạy thử trực tiếp trong VBook.
