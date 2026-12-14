# Một tiếng bật

Bản dựng thử quảng cáo độc lập 60 giây. Xe mô phỏng và trường đua hư cấu. Hình lon lấy từ [Red Bull](https://www.redbull.com/int-en/energydrink/products/red-bull-energy-drink) để chiếu lên thân lon 3D. Họa tiết trên xe và bảng đường đua là ký hiệu dựng thử.

Chạy từ thư mục này sau khi cài dependencies của creative-previs cùng Chrome, FFmpeg, uv, Python 3 và Node 22+. Cần kết nối mạng để lấy nhãn lon và các thư viện âm thanh.

```sh
bash build.sh ../../runs/redline-v2
```

Đọc index.html để duyệt hoặc mở Red-Bull-Mot-tieng-bat.mp4. Mỗi nhịp dài 10 frame ở 24 fps. edit.mjs định nghĩa 59 shot và phân đoạn. race.js dựng riêng bối cảnh Three.js. prep.py ghép cảnh vào bản sao engine của skill. timing.py thêm thời lượng chính xác từng clip khi nối bằng FFmpeg. sound.py tạo nhạc và tiếng xe. finish.sh kết xuất và ghép âm. review.py tạo trang duyệt.

Giữ các mã góc máy cuối trường cut vì rig dùng chúng để chọn chuyển động. Khi sửa số nhịp cần đồng bộ lại các mốc frame tuyệt đối trong race.js, sound.py, prep.py và review.py. Preview Three.js và clip rời chỉ có hình. Phần âm thanh thuộc bản phối MP4.
