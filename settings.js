/**
 * ============================================================================
 *  CẤU HÌNH HIỂN THỊ VIDEO PIXEL ART (BẠN CHỈ CẦN CHỈNH TAY TRONG FILE NÀY)
 * ============================================================================
 *  Sau khi sửa và lưu file `settings.js`, commit & push lên GitHub là web
 *  tự cập nhật khoảng 30–90 giây sau.
 *
 *  --------------------------------------------------------------------------
 *  1) pixelSize — GỢI Ý 5 MỨC ĐỘ PHÂN GIẢI PIXEL (CHO VIDEO DỌC 9:16)
 *  --------------------------------------------------------------------------
 *    - 2 : Siêu nét 16-bit HD       (216×384) — rõ biểu cảm & ánh đèn, hạt mịn
 *    - 3 : Chuẩn 16-bit SNES/GBA    (144×256) — [MẶC ĐỊNH KHUYÊN DÙNG] cân bằng nhất
 *    - 4 : Retro 16-bit Đậm nét     (108×192) — ô vuông nổi rõ, hợp màn hình nhỏ
 *    - 5 : Arcade 8-bit Cổ điển     (86×154)  — chất máy game thùng hoài cổ
 *    - 6 : Chunky Pixel Nghệ thuật  (72×128)  — hạt pixel lớn, đậm chất tranh chấm
 *
 *  --------------------------------------------------------------------------
 *  2) palette — GỢI Ý 3 BẢNG MÀU
 *  --------------------------------------------------------------------------
 *    - 'christmas' : [MẶC ĐỊNH] 20 màu Giáng Sinh 1990 ấm áp kiểu Home Alone
 *    - 'retro'     : Full Retro (giữ màu gốc, giảm bit 6 mức/kênh rực rỡ)
 *    - 'gameboy'   : GameBoy Classic (4 sắc độ xanh lá cổ điển DMG-01)
 *
 *  --------------------------------------------------------------------------
 *  3) fps — TỐC ĐỘ KHUNG HÌNH HOẠT HÌNH PIXEL
 *  --------------------------------------------------------------------------
 *    - 24 : [MẶC ĐỊNH] Mượt điện ảnh pixel
 *    - 15 : Chuẩn game 16-bit cổ điển
 *    - 12 : Stop-motion giật nhẹ nghệ thuật
 *
 *  --------------------------------------------------------------------------
 *  4) dithering & crt — HIỆU ỨNG HÌNH ẢNH
 *  --------------------------------------------------------------------------
 *    - dithering: true  -> Bật Bayer 4×4 (tạo chiều sâu ánh đèn & tuyết đêm)
 *                 false -> Tắt dithering (mảng màu phẳng gọn gàng)
 *    - crt:       false -> [MẶC ĐỊNH] Sạch sắc nét nhất cho màn hình OLED điện thoại
 *                 true  -> Bật vệt scanline mờ & bo góc tối kiểu TV thập niên 1990
 * ============================================================================
 */

export const PIXEL_SIZE_OPTIONS = Object.freeze([2, 3, 4, 5, 6]);

export const SETTINGS = Object.freeze({
  videoSrc: './assets/video.mp4',
  pixelSize: 3, // Chọn 2, 3, 4, 5 hoặc 6 theo gợi ý phía trên
  palette: 'christmas', // 'christmas' | 'retro' | 'gameboy'
  fps: 24, // 24 | 15 | 12
  dithering: true, // true | false
  crt: false, // false (khuyên dùng cho điện thoại) | true (bật TV CRT 1990)
});
