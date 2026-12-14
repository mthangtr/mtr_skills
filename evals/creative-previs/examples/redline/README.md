# Một tiếng bật

Previs độc lập 60 giây. Xe và đường đua hư cấu. Hình lon [Red Bull](https://www.redbull.com/int-en/energydrink/products/red-bull-energy-drink) được giữ cục bộ trong label.webp để tái tạo cùng texture, không tải lại khi build. Không phải quảng cáo được thương hiệu phê duyệt.

Chạy từ thư mục này sau khi cài dependencies của skill. Cần Chrome, FFmpeg, Node 22+. Đọc scene.mjs trước khi cho phép nạp module.

```sh
cli=../../../../plugins/mtr/skills/creative-previs/scripts/previs.mjs
node "$cli" check film.json
node "$cli" board film.json ../../runs/race-board --trust-scene
node "$cli" render film.json ../../runs/race-v2 --trust-scene
node "$cli" verify ../../runs/race-v2
```

Chỉnh beats, tempo, events, views và audio trong film.json. Toàn bộ 144 phách ở 144 BPM tương ứng 1.440 frame. Khi đổi nhịp, giữ tổng khóa bằng cách phân phối lại số phách. Mốc pass điều khiển lúc hai xe ngang nhau. Mốc finish điều khiển vị trí vạch đích và tiếng nhấn. Xem master.mp4 hoặc index.html. So các mốc chase, pass, finish để đánh giá diễn biến trước khi duyệt nhịp cắt.

Đường chạy dùng motors.ribbon, xe dùng motors.car và follow. Thông số quỹ đạo và bố trí đường thuộc scene.mjs. Bản cũ tại commit 3865300.
