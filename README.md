# Đêm Giáng Sinh Pixel (Christmas Tree Diorama)

Bức tranh Giáng sinh **2D Pixel Art** tương tác: rừng thông phủ tuyết đung đưa theo từng cơn gió đông, sương mù chiều sâu, sao băng, cú tuyết, thỏ tuyết, đèn lồng ấm, cây thông trung tâm rực rỡ ánh đèn, nhà mái ngói ấm cúng có ông già Noel ngồi đọc thư bên lò sưởi, các chú yêu tinh gói quà, đàn tuần lộc nằm nghỉ và 5 hộp quà chứa lời chúc.

Tương thích mượt cả **điện thoại (iPhone 11+ trở lên)** lẫn **máy tính**. Chạm vào **bầu trời hoặc rừng thông** để gọi một cơn gió tuyết lướt qua làm cây cối đung đưa & rụng tuyết.

## Link xem công khai

`https://forgetk05.github.io/Christmas-Tree/`

*(Nếu chưa bật GitHub Pages: vào repo trên GitHub → **Settings** → **Pages** → chọn **Branch: `main`**, thư mục **`/ (root)`** → bấm **Save**.)*

## Cách bạn tự sửa lời chúc & nhạc mặc định (người xem không sửa được)

Tất cả nội dung đều nằm trong duy nhất file [`config.js`](./config.js):

1. Mở file `config.js` ngay trên GitHub → bấm **Edit this file**.
2. Sửa `gifts` để thêm/bớt/sửa tiêu đề, người gửi và lời chúc (dùng `\n` để xuống dòng).
3. Để đặt nhạc **`.mp3`** mặc định:
   - Upload file `.mp3` vào thư mục `music/` trên GitHub (ví dụ `music/noel.mp3`).
   - Cập nhật `music.defaultFile: './music/noel.mp3'` và `music.defaultLabel` trong `config.js`.
   - Nếu để `defaultFile: ''`, web sẽ phát hộp nhạc Giáng sinh pixel tích hợp sẵn.
4. Bấm **Commit changes...** — web công khai tự cập nhật sau khoảng 30 giây.

> Người xem chỉ đọc thư trong hộp quà; họ có thể chọn hoặc kéo thả file `.mp3` từ máy mình vào ngăn **Nhạc** để nghe tạm (tải lại trang sẽ quay về nhạc mặc định bạn cài).

## Chạy kiểm thử cục bộ

```powershell
node tests/smoke.test.mjs
```
