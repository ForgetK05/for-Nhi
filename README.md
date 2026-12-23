# Món Quà Giáng Sinh 16-Bit

Trang web Giáng sinh **toàn màn hình tối ưu cho iPhone & Android** phong cách **16-bit Retro Pixel Art** (không thư viện ngoài, deploy trực tiếp trên GitHub Pages).

## Link gửi bạn bè

`https://forgetk05.github.io/Christmas-Tree/`

## Nơi bạn tự chỉnh sửa thông số & lời chúc

### 1. Chỉnh thông số Pixel Art Video — [`settings.js`](./settings.js)
Mở file `settings.js` để đổi trực tiếp (có ghi chú gợi ý chi tiết ngay trong file):
- **`pixelSize` (5 mức khuyên dùng cho 9:16):**
  - `2` — Siêu nét 16-bit HD (`216×384`)
  - `3` — Chuẩn 16-bit SNES/GBA *(mặc định khuyên dùng, `144×256`)*
  - `4` — Retro 16-bit Đậm nét (`108×192`)
  - `5` — Arcade 8-bit Cổ điển (`86×154`)
  - `6` — Chunky Pixel Nghệ thuật (`72×128`)
- **`palette`:** `'christmas'` *(mặc định — 20 màu Giáng sinh 1990)*, `'retro'` *(màu gốc 6 mức/kênh)*, `'gameboy'` *(4 sắc xanh cổ điển)*
- **`fps`:** `24` *(mặc định)*, `15`, hoặc `12`
- **`dithering`:** `true` *(mặc định — Bayer 4×4)* / `false`
- **`crt`:** `false` *(mặc định cho màn hình điện thoại)* / `true` *(bật scanline TV 1990)*

### 2. Sửa lời chúc Giáng sinh — [`index.html`](./index.html)
Tìm dòng comment `<!-- SỬA NỘI DUNG THIỆP CHÚC MỪNG NGAY TẠI ĐÂY -->` và sửa trực tiếp chữ trong `.card-to`, `.card-title`, `.card-body p`, `.card-sign`, `.card-date`.

### 3. Thay video mặc định
Thay file [`assets/video.mp4`](./assets/video.mp4) bằng file `.mp4` chuẩn H.264/AAC.

## Chạy thử cục bộ & Kiểm thử

```powershell
python -m http.server 8765
node tests/smoke.test.mjs
```
