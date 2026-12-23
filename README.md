# Chuyến Giao Quà Đêm Giáng Sinh

Trang web Giáng sinh 2D kể chuyện theo dạng cuộn trang (**Scrollytelling**) phong cách **Paper Cut Parallax + Storybook SVG**, tối ưu mượt 60fps trên mọi điện thoại (Android & iOS) và máy tính:

1. **Cảnh 1 — Bầu trời đêm & Mở đầu:** Mặt trăng tròn lớn, núi rừng thông phủ tuyết cắt giấy xếp lớp có chiều sâu Parallax, ông già Noel cưỡi xe tuần lộc bay ngang để lại bụi phép thuật vàng và thả hộp quà đỏ buộc dù trắng.
2. **Cảnh 2 — Chạm đất & Mở quà:** Hộp quà tiếp đất trước ngôi nhà gỗ ấm cúng đang nhả khói, rung nhẹ kèm gợi ý *"Chạm để mở quà"* — mở ra kèm tiếng chuông leng keng & pháo giấy.
3. **Cảnh 3 — Tấm thiệp Lời chúc & Polaroid:** Thiệp giấy da cổ điển với tiêu đề viết tay *"Merry Christmas!"*, lời chúc chạy chữ từng dòng và khung ảnh Polaroid.
4. **Cảnh 4 — Góc tương tác vui vẻ:** Tự tay chạm hoặc kéo thả quả châu, chuông, kẹo gậy, bật dây đèn nháy, đặt ngôi sao đỉnh lên cây thông — và nút **"Gửi lời chúc của bạn"** để treo thẻ lên cây + tạo link gửi ngược lời chúc lại cho bạn!

## Link xem công khai

`https://forgetk05.github.io/Christmas-Tree/`

## Cách bạn tự chỉnh sửa nội dung (chỉ bạn sửa được)

- **Sửa lời chúc & chữ ký:** mở [`config.js`](./config.js) trên GitHub → bấm **Edit** → sửa chữ → **Commit changes**.
- **Thêm nhạc `.mp3` mặc định (tự chạy 60% âm lượng):** upload file nhạc vào thư mục [`music/`](./music) và đặt tên `christmas.mp3` (hoặc đổi `music.src` trong `config.js`). Khi chưa có file `.mp3`, web tự phát giai điệu piano *Jingle Bells* nhẹ nhàng tích hợp sẵn.
- **Thêm ảnh kỷ niệm Polaroid (tuỳ chọn):** upload ảnh vào thư mục [`assets/`](./assets) rồi điền `card.photo: './assets/ten-anh.jpg'` trong `config.js`.

> Lưu ý: Trình duyệt di động hiện đại có chính sách chặn tự phát âm thanh trước cú chạm đầu tiên — vì vậy nếu máy chặn phát ngay lúc mở trang, nhạc sẽ tự vang lên ở mức **60%** ngay ở cú chạm/nhấn đầu tiên của người xem (kèm nút Loa góc trên bên phải).

## Chạy kiểm thử cục bộ

```powershell
node tests/smoke.test.mjs
```
