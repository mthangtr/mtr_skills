# Kiểu cuối

Ví dụ phim đối thoại gốc, 30 giây, 24 fps. Dùng bố cục toàn cảnh, hai góc qua vai, hai cận và khoảng ngừng như phương pháp trong [video của Bhavya Shah](https://youtu.be/Sl2n1j7w6xI). Câu chuyện và nhân vật mới.

## Dựng lại

Cần macOS có giọng Linh, uv, Python 3, Node, Chrome và FFmpeg. Cài dependencies theo references/production.md của creative-previs. Chạy trong thư mục này với đích chưa tồn tại.

```sh
bash build.sh ../../runs/kieu-cuoi-v2
```

Mở index.html trong thư mục kết quả. Kieu-cuoi.mp4 có tiếng. cut/ chứa đầu ra chuẩn của skill, gồm phim câm, từng shot, trang kiểm tra, prompt, project.json và Three.js.

## Chỉnh sửa

- story.mjs sinh JSON. Sửa thoại, máy, mốc cắt và chỉ dẫn tại đây. Các frame của cue tính từ đầu shot.
- studio.js dựng riêng tiệm ảnh, hai chị em và máy ảnh. prepare.py thay hàm dựng trong một bản sao của skill và thêm hiệu ứng chớp. Không sửa renderer dùng chung. Để tái tạo hình này cần giữ bản sao hoặc chạy build.sh. Renderer gốc chỉ hiểu hình khối cơ bản.
- mix.py tạo lời tạm bằng giọng hệ thống và âm thanh tổng hợp. Cả hai giọng cùng nguồn. Nếu đổi thời lượng phải đồng bộ lại các mốc tuyệt đối trong studio.js, mix.py và review.py. Đây là rig riêng của phim.
- review.py dựng trang duyệt có âm thanh. Thẻ Storyboard cho phép nhảy tới từng hình kiểm tra.

## Nhật ký duyệt

- S07 F95 từng cắt mất cằm khi Hà cúi xuống. Tăng góc nhìn lên 23 độ và hạ điểm ngắm khi máy tiến vào.
- S10 F0 từng thấy thân máy ở góc nhìn của chính nó. Đưa điểm nhìn tới máy trên chân, ẩn thân máy trong shot này và kiểm lại hình cuối.
- S08 F22 kiểm tra tiếp xúc nút bằng khối bàn tay. Chưa có ngón tay độc lập. S09 mô phỏng dời vị trí, chưa có chu kỳ bước. Không dùng chuyển động môi để duyệt khớp âm vị.
- Mốc cần người xem đánh giá là S07 F54–95. Khoảng lặng có đủ để hiểu vì sao Hà chạm nút hẹn giờ không?
