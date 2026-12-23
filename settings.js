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
 *  4) dithering, crt & showLyrics — HIỆU ỨNG & PHỤ ĐỀ LYRICS
 *  --------------------------------------------------------------------------
 *    - dithering:  true  -> Bật Bayer 4×4 (tạo chiều sâu ánh đèn & tuyết đêm)
 *                  false -> Tắt dithering (mảng màu phẳng gọn gàng)
 *    - crt:        false -> [MẶC ĐỊNH] Sạch sắc nét nhất cho màn hình OLED điện thoại
 *                  true  -> Bật vệt scanline mờ & bo góc tối kiểu TV thập niên 1990
 *    - showLyrics:   true  -> [MẶC ĐỊNH] Hiện lời bài hát song ngữ Anh–Việt theo video
 *                    false -> Ẩn lyrics
 *    - reduceMotion: false -> [MẶC ĐỊNH] Luôn chạy đầy đủ hoạt hoạ (cực quang, Santa,
 *                             người tuyết, hộp quà bật nắp, pháo hoa) trên mọi máy Windows/iPhone/Android
 *                    true  -> Bật chế độ giảm chuyển động nếu muốn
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
  showLyrics: true, // true | false
  reduceMotion: false, // false (khuyên dùng để luôn thấy hoạt hoạ sống động) | true
});

/**
 * Lời bài hát "It's Beginning to Look a Lot Like Christmas" khớp mốc giây
 * trực tiếp từ file `./assets/video.mp4` (00:00 -> 00:41).
 * Bạn có thể tự chỉnh câu dịch tiếng Việt tại đây.
 */
export const VIDEO_LYRICS = Object.freeze([
  {
    start: 0.2,
    end: 5.3,
    en: "It's beginning to look a lot like Christmas",
    vi: 'Giáng sinh đang thật sự đến rất gần rồi',
  },
  {
    start: 5.8,
    end: 9.8,
    en: 'Everywhere you go',
    vi: 'Khắp mọi nẻo đường bạn đi qua',
  },
  {
    start: 10.3,
    end: 12.9,
    en: 'Take a look at the five and ten',
    vi: 'Nhìn những cửa tiệm nhỏ xinh kìa',
  },
  {
    start: 13.0,
    end: 15.4,
    en: "It's glistening once again",
    vi: 'Lại lung linh lấp lánh ánh đèn',
  },
  {
    start: 15.5,
    end: 20.2,
    en: 'With candy canes and silver lanes that glow',
    vi: 'Với kẹo gậy ngọt ngào và lối bạc sáng rực',
  },
  {
    start: 20.8,
    end: 25.8,
    en: "It's beginning to look a lot like Christmas",
    vi: 'Không khí Giáng sinh đang ngập tràn khắp nơi',
  },
  {
    start: 26.2,
    end: 30.4,
    en: 'Toys in every store',
    vi: 'Đồ chơi rực rỡ trong từng khung cửa kính',
  },
  {
    start: 30.8,
    end: 33.5,
    en: 'But the prettiest sight to see',
    vi: 'Nhưng khung cảnh đẹp đẽ nhất',
  },
  {
    start: 33.6,
    end: 35.9,
    en: 'Is the holly that will be',
    vi: 'Chính là vòng lá ô rô xanh thắm',
  },
  {
    start: 36.0,
    end: 40.8,
    en: 'On your own front door',
    vi: 'Treo trước cánh cửa nhà của riêng bạn',
  },
]);

export function getActiveLyric(timeSec, lyrics = VIDEO_LYRICS) {
  if (!Number.isFinite(timeSec) || timeSec < 0) return null;
  for (let i = 0; i < lyrics.length; i += 1) {
    const cue = lyrics[i];
    if (timeSec >= cue.start && timeSec <= cue.end) {
      return cue;
    }
  }
  return null;
}
