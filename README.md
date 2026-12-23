# Giáng Sinh 16-Bit — Video Toàn Màn Hình & Thiệp Hộp Quà Pop-Up

Trang web Giáng sinh **toàn màn hình cho iPhone & Android** phong cách **16-bit Retro Pixel Art** (không thư viện ngoài, triển khai trực tiếp trên GitHub Pages).

## Link gửi bạn bè

`https://forgetk05.github.io/Christmas-Tree/`

## Trải nghiệm

1. **Vào trang:** Chỉ hiện video pixel 16-bit toàn màn hình kèm **1 nút Play `▶` nhỏ trong suốt** (chạm để mở khóa âm thanh gốc).
2. **Đang phát (41s, 24 FPS):** Tràn viền iPhone/Android với **lyrics song ngữ Anh–Việt** và 1 nút Loa góc trên phải.
3. **Khi video kết thúc:** Màn tuyết pixel phủ xuống chuyển sang cảnh **Đêm Giáng Sinh 2D Pixel Art động** (cực quang lượn sóng, Ông già Noel & tuần lộc Rudolph bay, biệt thự gạch đỏ sáng đèn, người tuyết vẫy tay, tuần lộc con & bánh gừng nhảy nhót) → **Hộp quà 2D pixel bật nảy từ dưới lên, tung nắp nổ pháo hoa + kẹo gậy** → **Thiệp Giáng sinh retro viền kẹo gậy có Ông già Noel ló đầu vẫy tay** tự bung ra chúc mừng!

## Nơi tự chỉnh tay

- **[`settings.js`](./settings.js):** `pixelSize` (5 gợi ý `2`–`6`), `palette` (`'christmas'` / `'retro'` / `'gameboy'`), `fps` (`24` mặc định), `dithering`, `crt`, `showLyrics`, `VIDEO_LYRICS`, và `reduceMotion` (`false` mặc định để luôn chạy đủ hoạt hoạ trên mọi máy).
- **[`index.html`](./index.html):** Tìm `<!-- SỬA NỘI DUNG THIỆP CHÚC MỪNG NGAY TẠI ĐÂY -->` để sửa trực tiếp lời chúc.
- **[`assets/video.mp4`](./assets/video.mp4):** Thay video `.mp4` chuẩn H.264/AAC nếu muốn.

## Kiểm thử cục bộ

```powershell
node tests/smoke.test.mjs
python -m http.server 8765
```
