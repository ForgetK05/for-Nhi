/**
 * ============================================================================
 *  CẤU HÌNH DÀNH RIÊNG CHO CHỦ TRANG (OWNER CONFIG)
 * ============================================================================
 *  Chỉ bạn chỉnh sửa được nội dung này trực tiếp trên GitHub:
 *    1. Mở file `config.js` trong repo GitHub -> bấm biểu tượng bút chì (Edit)
 *    2. Sửa lời chúc, chữ ký, ảnh Polaroid hoặc đường dẫn nhạc .mp3
 *    3. Bấm "Commit changes..." -> web tự cập nhật sau khoảng 30 giây!
 *
 *  Hướng dẫn thêm nhạc .mp3 mặc định (tự chạy ở mức 60% âm lượng):
 *    - Upload file nhạc của bạn vào thư mục `music/` và đặt tên `christmas.mp3`
 *      (hoặc đổi đường dẫn trong `music.src` bên dưới).
 *    - Khi chưa có file `music/christmas.mp3`, web tự phát giai điệu piano
 *      Jingle Bells nhẹ nhàng tích hợp sẵn + tiếng chuông leng keng khi mở quà.
 *
 *  Hướng dẫn thêm ảnh kỷ niệm Polaroid (tuỳ chọn):
 *    - Upload ảnh vào thư mục `assets/` (ví dụ `assets/ky-niem.jpg`)
 *    - Điền `card.photo: './assets/ky-niem.jpg'`
 *    - Nếu để trống `''`, khung Polaroid hiển thị tranh cây thông Noel vẽ tay.
 * ============================================================================
 */

export const CONFIG = {
  site: {
    title: 'Chuyến Giao Quà Đêm Giáng Sinh',
    subtitle: 'Một món quà nhỏ gửi riêng đến bạn giữa đêm đông ấm áp',
  },

  music: {
    src: './music/christmas.mp3',
    volume: 0.6, // 60% âm lượng mặc định
    autoplay: true,
  },

  // Nội dung tấm thiệp ở Cảnh 3 (người xem chỉ đọc, không sửa được)
  card: {
    title: 'Merry Christmas!',
    paragraphs: [
      'Giữa những ngày cuối năm se lạnh, chúc bạn luôn có một ngọn đèn ấm áp để quay về, một tách ca cao nóng và những nụ cười thật dịu dàng bên cạnh.',
      'Cảm ơn bạn vì đã luôn kiên nhẫn, chân thành và cố gắng thật nhiều suốt một năm qua. Mọi điều tốt đẹp nhất đều đang trên đường tìm đến bạn đấy.',
      'Mong mùa Giáng sinh này mang đến cho bạn thật nhiều bình an, sức khoẻ và một năm mới ngập tràn ánh sáng!',
    ],
    signature: 'Gửi trọn ấm áp đêm Noel',
    photo: '',
    photoCaption: 'Đêm Giáng Sinh 2026',
  },

  // Thẻ lời chúc có sẵn trên cây thông ở Cảnh 4 (mặc định trống để bạn bè tự treo)
  initialWishes: [],
};
