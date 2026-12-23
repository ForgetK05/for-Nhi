# Đêm Giáng Sinh Pixel (Christmas Tree Diorama)

Bức tranh Giáng sinh **2D Pixel Art** tương tác: rừng thông phủ tuyết, cây thông trung tâm rực rỡ ánh đèn, nhà mái ngói ấm cúng có ông già Noel ngồi đọc thư bên lò sưởi, các chú yêu tinh gói quà, đàn tuần lộc nằm nghỉ và 5 hộp quà chứa lời chúc.

Tương thích mượt cả **điện thoại (iPhone 11+ trở lên)** lẫn **máy tính**.

## Link xem công khai

`https://forgetk05.github.io/Christmas-Tree/`

*(Nếu chưa bật GitHub Pages: vào repo trên GitHub → **Settings** → **Pages** → chọn **Branch: `main`**, thư mục **`/ (root)`** → bấm **Save**.)*

## Cách bạn tự sửa lời chúc & nhạc mặc định (người xem không sửa được)

Tất cả nội dung đều nằm trong duy nhất file [`config.js`](./config.js):

1. Mở file `config.js` ngay trên GitHub.
2. Bấm biểu tượng cây bút (**Edit this file**).
3. Sửa:
   - `gifts`: thêm/bớt/sửa tiêu đề, người gửi và nội dung từng hộp quà (dùng `\n` để xuống dòng).
   - `music.defaultUrl` và `music.defaultLabel`: dán link **YouTube** (`watch?v=`, `youtu.be/`, `shorts/`, `playlist?list=`) hoặc **Spotify** (`track`, `playlist`, `album`, `episode`).
4. Bấm **Commit changes...** — web công khai tự cập nhật sau khoảng 30 giây.

> Người xem chỉ mở hộp quà để đọc thư; họ có thể dán link YouTube/Spotify tạm để nghe trong phiên hiện tại, nhưng khi tải lại trang nhạc sẽ quay về bài mặc định bạn cài.

## Chạy kiểm thử cục bộ

```powershell
node tests/smoke.test.mjs
```
