# Sáu trailer mới · biên bản thử nghiệm

Mỗi concept bắt đầu bằng một session Codex độc lập, tự đọc creative-previs. Các agent nhận thời lượng, thể loại, quyền quyết định sáng tạo và thư mục riêng. Trường hợp Ngược Triều chuyển sang một session mới sau khi bị gián đoạn ở bước storyboard. Phiên chính góp ý góc máy cho Ngày Thứ Hai, sửa âm thanh Ngược Triều và kiểm tra chéo. Đèn gọi người được yêu cầu dùng trực tiếp kit.standing và mix. Không dùng hai phim cũ làm bài dựng. Các kiểm thử hồi quy vẫn kiểm tra hợp đồng dữ liệu cũ.

| Phim | Giây | Shot | FPS | Frame | Nút tua | LUFS | Đỉnh dBTP |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ngày Thứ Hai | 48 | 11 | 24 | 1152 | 73 | −17,04 | −4,58 |
| Tiếng Gõ | 45 | 12 | 20 | 900 | 72 | −21,87 | −8,07 |
| Ngược Triều | 54 | 14 | 20 | 1080 | 85 | −17,30 | −4,63 |
| Rơi Lên | 60 | 15 | 18 | 1080 | 97 | −21,03 | −6,33 |
| Đáy Thở | 45 | 18 | 20 | 900 | 108 | −19,67 | −4,03 |
| Đèn gọi người | 90 | 17 | 18 | 1620 | 102 | −21,07 | −8,53 |

## Các vòng sửa

1. Thư mục lồng nhau gây lỗi init. CLI tạo thư mục cha, vẫn từ chối ghi đè. Bộ thử tua đọc FPS từng phim. Hướng dẫn trailer bổ sung cách thay đổi điểm nhìn và giữ nhịp. Hai cảnh buồng lái thay thế bố cục ngoại cảnh lặp ở Ngày Thứ Hai. Tiếng Gõ sửa tóc, độ nhiễu và vị trí chữ.
2. Thêm drone, riser và mix để thử âm thanh riêng. Engine từng bỏ qua seconds và hz. Đã giới hạn thời gian, sửa cao độ và kiểm tra cả phần âm trước mốc. Giảm gain nhạc và hiệu ứng Ngược Triều. Mức tích hợp từ −12,39 xuống −17,30 LUFS. Track ngắn trong compile nay có stop làm tròn lên theo frame. Một số timeline.json đã xuất trước vòng sửa vẫn ghi giới hạn slot cũ. Dùng compile trên film.json để đọc mốc mới.
3. Thêm kit.standing sau khi Ngược Triều phải tự bổ sung chân và động tác tay. Thử trên Đèn gọi người với hai người, chuyển động đầu và cử chỉ. Sửa góc máy khi nhân vật bay khỏi khung. Cần duyệt tư thế bay, biên độ vẫy tay và đoạn tựa 7 giây. Rig này mô phỏng tư thế đứng, chưa có bước đi.
4. Hai agent tự ghép ảnh kiểm tra bản mã hóa. Lệnh inspect nay xuất bảng ảnh ba mốc mỗi shot, độ lớn âm thanh và khoảng tối hoặc ít chuyển động. Board phát hiện trạng thái bị giữ lại sau khi nhảy cảnh. Thử từ source trong thư mục tạm cho sáu WAV giống hệt bản dựng. Board mặc định khớp 260/261 ảnh tham chiếu. Khung call-40 ở Ngược Triều dùng khẩu hình ước lượng. Chạy lại board với --with-audio cho 42/42 ảnh phim đó trùng byte.

## Giới hạn và bằng chứng

Sáu master 768 × 384 qua verify. Chrome phát 1× tắt tiếng đủ 6.732 frame. Ngược Triều rớt 2 frame ở lượt đầu, sau đó 0 ở lượt chạy lại và bản phối cuối. Năm master còn lại ghi nhận 0. Đã kiểm tra 537 nút tua, 87 lần nhảy về giữa shot trong renderer, liên kết và phát luân phiên ở phòng duyệt. Kiểm tra bố cục trên viewport 390 và 1440 px. Phát tự động và xem ảnh theo mốc không thay thế đánh giá chuyển động hay nghe toàn phim bởi con người.

Linh là giọng máy tạm cho các phim có thoại. Cẳng tay đôi lúc che miệng ở Ngược Triều. Máy dò trong Đáy Thở hơi khó tìm ở toàn cảnh. Kiểm tra khoảng lặng 44–50 giây ở Rơi Lên. Mọi phim vẫn cần module cảnh riêng. Thử nghiệm đa thể loại này chưa chứng minh agent nào cũng đạt chất lượng tương đương. Claude Code được kiểm tra nhận diện plugin, chưa chạy lại sáu brief trong Claude.

[Số đo từng shot và mã SHA-256 của master](trailers/results.json) · [Brief, source và hướng dẫn tái dựng](trailers/README.md)
