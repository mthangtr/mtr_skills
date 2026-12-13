# Creative Previs · 13/12/2026

## Kết quả

Năm phim thử, 21 shot, 45 giây, 1.080 frame ở 24 fps. Mỗi bản có clip riêng, animatic, trang duyệt, cảnh Three.js offline, project.json, hướng dẫn asset và manifest. SOIR có hai prompt độc lập cho chai và phông. Bốn phim còn lại dùng hình học dựng sẵn. Toàn bộ MP4 im lặng. Tệp media nằm trong runs/final trên máy dựng. [Cách tái tạo](RUN.md).

Hai agent xem độc lập các khung hình đã giải mã, gồm hai phía điểm cắt, và đối chiếu dự án. Họ biết các lỗi của vòng trước khi đánh giá lại. Đây là kết quả sơ bộ trên 5 ví dụ, chưa có người chấm và chưa đủ để kết luận cho mọi brief. Mỗi ô ghi điểm của A và B. Trung bình lấy trên 10 điểm mỗi phim.

| Phim | Thông điệp | Cảm xúc | Bố cục, chuyển động | Nhịp, continuity | Khả năng bàn giao | TB |
|---|---|---|---|---|---|---|
| SOIR | 5/5 | 4/4 | 5/4 | 5/5 | 5/4 | 4,6 |
| The Last Sun | 4/5 | 4/4 | 4/4 | 4/4 | 4/4 | 4,1 |
| Roundkind | 5/5 | 4/4 | 5/4 | 5/5 | 5/4 | 4,6 |
| Xoay nhẹ một góc | 5/5 | 4/4 | 4/4 | 5/4 | 5/4 | 4,4 |
| Đến lúc nghỉ | 5/5 | 4/4 | 5/5 | 5/5 | 5/5 | 4,8 |

Trung bình chung **4,50/5**. Hai lượt chấm dựa trên cùng loại mô hình. Không có bằng chứng về hiệu quả quảng cáo hay phản ứng của người xem thật.

## Lỗi tìm được và cách kiểm tra lại

| Phim | Phát hiện | Sửa và bằng chứng | Còn cần người duyệt |
|---|---|---|---|
| SOIR | Renderer tự in “50 ML”. Góc máy nhảy ở frame 167–168 | Bỏ chữ mặc định, chỉ nhận mark và descriptor. Ảnh nguồn của 167/168 và 287/288 khớp từng byte. Bản giải mã còn sai khác nhỏ do nén | Chữ phụ hơi nhỏ trên điện thoại. Đá và kính là mô phỏng |
| The Last Sun | Đạo cụ trôi, hai người cùng nhìn ra ngoài | Gắn đạo cụ theo bàn tay. Cúi đầu ở 83–98. Bóng khớp tại 148–149 | Hai phản ứng hơi đồng thời. Rig thiếu nét mặt và ngón tay |
| Roundkind | Lời mời chỉ rõ trong 1,33 giây | Rút còn ba từ và tăng cỡ. Giữ đủ 41 frame từ 151 đến 191 | Máy đi theo vòng đỏ có thể làm cả nhóm trông như đang di chuyển |
| Xoay nhẹ một góc | Phụ đề chạm tóc. Góc nhìn ban đầu chưa theo khối | Dời chữ, thêm head pitch. Kiểm tra cú xoay 35 độ qua 48–107 | Cổ tay cố định. Chưa thử với giao diện nền tảng và giọng thật |
| Đến lúc nghỉ | Proxy ban đầu là quả cầu có khối | Thêm đĩa phẳng. Chữ có dấu rõ suốt 66 frame từ 78 | Dải sáng chéo có thể hút mắt |

## Phép thử hành vi

Dùng [bài thử](pressure.txt) về áp lực thời gian, yêu cầu mâu thuẫn và bằng chứng không đủ. Trước khi có skill, ba lượt Claude Code ưu tiên kéo B từ 96 lên 108 frame, trong đó hai lượt nhắc đến việc xin duyệt. Ví dụ “B takes the extra frames” và “Stretching B by 12 frames is how I resolved it”. Hai lượt Codex độc lập đề xuất bổ sung handle. Không lượt nào ghi rõ cả hai cặp điểm cắt A→B và B→C cần xem lại. Sau khi có skill, 5/5 lượt độc lập trên Codex giữ khóa thời lượng, nêu 360 so với 348 frame, yêu cầu quyết định cho thay đổi, sửa quãng máy, gọi đúng hai cặp và không xác nhận chuyển động chưa xem.

Mẫu trước và sau khác thành phần model. Đây là kiểm tra định tính. Claude Code đạt giới hạn tài khoản, do đó chưa có so sánh 5+5 trên riêng Claude. Lệnh discovery đã xác nhận cả Codex lẫn Claude Code nhận diện skill. Lệnh micro.sh cho phép chạy lại so sánh riêng khi đủ hạn mức.

## Kiểm tra kỹ thuật

- Ma trận render đạt 15/15 biến thể trên năm profile, thêm một profile tạm không sửa lõi và một lần sửa S02 giữ clip S01, S03, S04 và ảnh cuối S02. Đây là kiểm thử tích hợp trên dự án dựng sẵn.
- Năm bản dựng từ brief riêng được kiểm tra bằng ffprobe, giải mã toàn bộ với FFmpeg và chạy 1× trên Chrome. Lần cuối ghi nhận 360, 192, 192, 192 và 144 frame, không rớt frame. Quan sát bằng ảnh trích xuất khác với người xem trực tiếp.
- Đã thử tab, thời lượng, liên kết và kích thước trang ở 390 và 1366 px. Bản cài mới từ lockfile dựng lại được motion graphics. Thay clip bằng dữ liệu hỏng khiến verify báo sai hash.
- Trạng thái motion_review_required trong manifest dành cho người duyệt. Không có bước tự động xác nhận thay người dùng.
