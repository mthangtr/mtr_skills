# Kiểu cuối

Dựng thử 30 giây ở 24 fps. Ý tưởng gốc về hai chị em đóng cửa tiệm ảnh. Tham khảo cách bố trí đối thoại trong [video Bhavya Shah](https://youtu.be/Sl2n1j7w6xI).

Chạy từ thư mục này sau khi cài dependencies của skill. Cần Chrome, FFmpeg, Node 22+ cho bản câm. Chỉ cần Linh trên macOS hoặc bản thu cục bộ khi yêu cầu âm thanh. Đọc scene.mjs trước khi chạy với quyền nạp module.

```sh
cli=../../../../plugins/mtr/skills/creative-previs/scripts/previs.mjs
node "$cli" check film.json
node "$cli" board film.json ../../runs/dialogue-board --trust-scene
node "$cli" render film.json ../../runs/dialogue-v2 --trust-scene
node "$cli" verify ../../runs/dialogue-v2
```

Chỉnh lines, voices, events và markers trong film.json. Mặc định xuất bản câm. Thêm --with-audio để nghe giọng tạm và --with-subtitles nếu muốn phụ đề. Câu line7 phát ngoài hình. Mốc press điều khiển chuyển động tay, nút, đèn và tiếng bấm. Cảnh studio dùng kit.portrait và điểm chạm trong hệ tọa độ của nút.

Xem index.html hoặc master.mp4. Ở S07 hãy thử xem quyết định của Hà đã rõ trước khi chuyển tới S08 chưa. Bản diễn xuất chỉ ước lượng chuyển động miệng từ năng lượng âm thanh. Bản cũ tại commit 3865300.
