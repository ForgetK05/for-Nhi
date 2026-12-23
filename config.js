/**
 * ============================================================================
 *  CẤU HÌNH DÀNH RIÊNG CHO CHỦ SỞ HỮU (OWNER CONFIG)
 * ============================================================================
 *  Cách sửa lời chúc & nhạc mặc định trực tiếp trên GitHub (người xem không sửa được):
 *    1. Mở file `config.js` trong repo GitHub của bạn
 *    2. Bấm biểu tượng cây bút (Edit this file)
 *    3. Sửa chữ trong dấu nháy kép "..." bên dưới
 *    4. Bấm "Commit changes..." -> web tự cập nhật sau khoảng 30 giây!
 *
 *  Cách đặt file nhạc .mp3 mặc định:
 *    - Upload file nhạc `.mp3` của bạn vào thư mục `music/` trên GitHub
 *      (ví dụ: `music/noel.mp3`).
 *    - Điền đường dẫn vào `music.defaultFile`: `'./music/noel.mp3'`
 *    - Nếu để trống `''`, web sẽ phát hộp nhạc Giáng sinh pixel tích hợp sẵn.
 *    - Người xem vẫn có thể chọn/kéo thả file `.mp3` từ máy của họ để nghe tạm.
 *
 *  Lưu ý:
 *    - Dùng `\n` để xuống dòng trong lời chúc.
 *    - `boxStyle` nhận một trong 5 kiểu hộp quà:
 *        'ruby' | 'emerald' | 'sapphire' | 'ginger' | 'starlight'
 * ============================================================================
 */

export const CONFIG = {
  site: {
    title: 'Đêm Giáng Sinh Pixel',
    subtitle: 'Chạm hộp quà mở thư • Chạm bầu trời hoặc rừng thông gọi gió tuyết',
  },

  music: {
    // Để trống '' để dùng hộp nhạc Giáng sinh tích hợp, hoặc đặt './music/ten-file.mp3'.
    defaultFile: '',
    defaultLabel: 'Hộp nhạc Đêm Giáng Sinh',
  },

  // Bạn có thể thêm, bớt hoặc sửa nội dung từng hộp quà (khuyên dùng 1–8 hộp).
  gifts: [
    {
      id: 'gift-1',
      boxStyle: 'ruby',
      label: 'Hộp Đỏ',
      title: 'Gửi chút ấm áp đêm đông',
      from: 'Ông già Noel & Tôi',
      message:
        'Chúc bạn một mùa Giáng sinh thật bình an và ấm áp.\n' +
        'Giữa những ngày cuối năm se lạnh, mong bạn luôn có một ngọn đèn sáng, ' +
        'một tách ca cao nóng và những nụ cười ở thật gần.',
    },
    {
      id: 'gift-2',
      boxStyle: 'emerald',
      label: 'Hộp Xanh Lá',
      title: 'Cảm ơn vì đã ở đây',
      from: 'Một người luôn quý bạn',
      message:
        'Một năm qua có lúc vui, có lúc mỏi mệt, nhưng cảm ơn bạn vì đã luôn cố gắng đến tận hôm nay.\n' +
        'Mong mọi điều dịu dàng nhất sẽ tìm đến bạn trong mùa lễ này.',
    },
    {
      id: 'gift-3',
      boxStyle: 'starlight',
      label: 'Hộp Vàng',
      title: 'Điều ước dưới cây thông',
      from: 'Rừng thông tuyết trắng',
      message:
        'Hãy nhắm mắt lại và giữ một điều ước thật đẹp trong tim.\n' +
        'Chúc bạn sang năm mới thật nhiều sức khoẻ, bình yên trong lòng ' +
        'và luôn đủ rực rỡ như ánh đèn trên cây thông này.',
    },
    {
      id: 'gift-4',
      boxStyle: 'sapphire',
      label: 'Hộp Xanh Biển',
      title: 'Nhắc nhẹ đêm Noel',
      from: 'Xưởng gói quà Bắc Cực',
      message:
        'Đừng quên nghỉ ngơi thật ngon sau những ngày bận rộn nhé!\n' +
        'Các chú tuần lộc đã nằm nghỉ dưới tuyết rồi, bạn cũng xứng đáng có một buổi tối thật thư giãn.',
    },
    {
      id: 'gift-5',
      boxStyle: 'ginger',
      label: 'Hộp Bánh Gừng',
      title: 'Mùa lễ ngập tràn niềm vui',
      from: 'Chú yêu tinh gói quà',
      message:
        'Giáng sinh an lành! Chúc bạn có thật nhiều khoảnh khắc đáng nhớ bên người thương, ' +
        'ăn thật ngon, cười thật giòn và đón năm mới đầy hy vọng.\n\n' +
        'Merry Christmas!',
    },
  ],

  // Câu thoại ngắn khi người xem chạm vào từng vùng trong cảnh.
  characterQuotes: {
    santa: [
      'Ho ho ho! Ta đang đọc thư của bạn đấy!',
      'Mái ngói ấm quá, thêm củi vào lò nào!',
      'Bạn năm nay ngoan lắm, mở quà đi nhé!',
    ],
    reindeer: [
      'Khò khò... tuyết êm quá chừng!',
      'Mũi đỏ đã sạc pin sẵn sàng bay đêm Noel!',
      'Nghỉ thêm xíu rồi kéo xe phát quà nhé!',
    ],
    elves: [
      'Nhanh tay buộc nơ kẻo trễ giờ giao quà!',
      'Thêm kim tuyến vào hộp màu vàng nào!',
      'Suỵt! Trong hộp có lời chúc bí mật đấy!',
    ],
    tree: [
      'Đèn cây thông: Ấm Áp',
      'Đèn cây thông: Rực Rỡ',
      'Đèn cây thông: Cực Quang',
    ],
  },
};
