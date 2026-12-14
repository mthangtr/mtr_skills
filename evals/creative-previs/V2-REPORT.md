# Creative Previs v2 · Biên bản nghiệm thu kỹ thuật

Mốc đối chiếu là commit `3865300`. Hai bản phim là previs để duyệt, chưa có xác nhận sáng tạo của người dùng. Mở index.html ở thư mục gói duyệt. Bấm tên mốc để chạy đoạn cần xem. Mỗi trang chi tiết có thoại khi dự án khai báo lines, storyboard và nút tiến lùi từng frame.

## Bốn đợt triển khai

1. **Nền tảng.** CLI nhận v1 hoặc v2. Bộ biên dịch tính frame từ thời lượng, beat, thay đổi BPM, overlap và mốc có tên. Kiểm tra mốc trùng phụ thuộc, vòng lặp, người nói, thời lượng và tham số module. FFmpeg được truyền thời lượng từng clip để tránh sai lệch tích lũy.
2. **Dựng hình và âm thanh.** Module Three.js dùng lại cho chân dung, tiếp xúc, xe, đường cong, ánh sáng, lon, camera và overlay. Lời thoại tách khỏi phụ đề. Độ mở miệng dựa vào năng lượng từng frame âm thanh. Các track tạo tiếng tạm, đọc take, nhạc theo phách, hiệu ứng và trộn stereo. Bản phim có tiếng, video câm, HTML, JSON nguồn, scene và tài sản được kiểm hash trong cùng thư mục.
3. **Quy trình agent.** Một skill, năm profile. Agent chọn preset hoặc tạo module riêng với giao diện createScene/sample/dispose. Thực thi module cục bộ phải qua --trust-scene. Không sao chép engine, thay chuỗi source hoặc viết review UI riêng từng phim. Các project vẫn cần code riêng khi cảnh có hình học đặc thù. Bộ trợ giúp và template không tự thay thế đạo diễn.
4. **Hồi quy.** Kiểm tra ba lỗi cache, hai phim, 15 fixture cơ sở, sửa cục bộ, thêm profile, sáu bài thử từ hai CLI, điều hướng, phát phim và tái dựng có cache. Kiểm tra bảng hình riêng với người chấm là agent không được cung cấp thứ tự phiên bản.

## Kết quả đo trên máy dựng

| Hạng mục | Kiểu cuối | Red Bull |
|---|---:|---:|
| Thời lượng, độ phân giải | 30 s · 1152 × 576 | 60 s · 1200 × 600 |
| Shot và frame | 10 · 720 | 59 · 1.440 |
| Frame rate | 24 | 24 |
| Tìm lại frame giữa sau khi nhảy shot | 10/10 | 59/59 |
| Nút tìm mốc đã thử | 63 | 242 |
| Frame bị rớt khi phát Chrome 1× tắt tiếng | 0 | 0 |
| AAC | 48 kHz stereo | 48 kHz stereo |
| Độ lớn tích hợp | −18,8 LUFS | −15,7 LUFS |
| Đỉnh thực | −6,7 dBTP | −1,7 dBTP |
| Clip tái sử dụng trên bản dựng không đổi | 10/10 | 59/59 |
| So sánh master dựng sạch và dựng lại có cache | Trùng SHA-256 | Trùng SHA-256 |

Tổng mã thực thi riêng của hai phim giảm từ 54.981 byte xuống 16.168 byte, tương đương 70,6%. Cách đo cộng file .js, .mjs, .py, .sh trong hai thư mục example ở mốc cũ và bản mới. Không tính JSON, tài liệu, ảnh hay mã chung của skill. Đây là mức giảm mã riêng, không đo thời gian dựng hay tổng kích thước phần mềm.

### Ba lỗi cache

| Ca thử | Kết quả |
|---|---|
| Kiểu cuối S08 F22, dời 12 frame | Khóa clip đổi và JPEG đổi. Tay, đèn và tiếng tách cùng bám sự kiện press. |
| Red Bull S51 F20, dời 12 frame | Khóa đổi. Khi xuất phát và cán đích cùng dịch, hình tại frame cục bộ giữ nguyên. Dời riêng finish 6 frame làm cả hình và khóa đổi. |
| Kiểu cuối S02 F25, đổi người nói | Khóa và ảnh đổi. Tắt phụ đề vẫn giữ lịch thoại. Thay riêng ghi chú cut không đổi khóa hình. |

Cache thận trọng khi thay sự kiện toàn cục, tài sản hoặc mã cảnh. Có thể cần render lại nhiều clip hơn mức tối thiểu. Việc cache cho một dự án bất kỳ chỉ đáng tin khi module tuân thủ giao diện thuần theo frame.

### Thử agent và độ phủ

Codex và Claude Code cùng nhận nội dung SKILL.md, hướng dẫn v2 và ba yêu cầu. Mỗi CLI trả JSON để ghép vào dự án hai shot có hình học cho sẵn. Lần đầu cả hai đặt bpm trong track âm thanh. Đã bổ sung ví dụ vào hướng dẫn và chạy lại trong phiên mới. Cả sáu bản JSON mới qua kiểm tra nội dung, render và verify. Gồm điện thoại có người ngoài hình, đua xe đạp bằng hình khối đổi từ 120 sang 180 BPM, và brand film có một câu thoại cùng cảnh sản phẩm. Đây là thử nghiệm tác vụ có khung sẵn. Chưa đo tỷ lệ thành công từ brief trắng đến phim hoàn chỉnh của từng CLI. Kiểm tra discovery của repo và xác thực plugin Claude đều qua. CLI Codex từ chối model mặc định của tài khoản nên lượt thử dùng gpt-6.2-sol.

### Đánh giá sáng tạo và giới hạn

- Kiểm tra mù hai bộ ảnh tĩnh cho mỗi phim trước lần chỉnh tiếp xúc cuối. Agent chọn bản mới ở cả hai cặp, chấm 4/5 so với 3/5 ở bản cũ. Mức điểm chỉ áp dụng cho độ rõ của storyboard và tính liên tục nhìn thấy. Không suy ra điểm cho diễn xuất, nhịp dựng hay chất lượng âm thanh.
- Kiểu cuối giữ chị trái và em phải. Cận tay lần đầu che nút. Đã đổi góc S08, thêm đầu ngón, hành trình nút và vị trí đích theo tọa độ máy. Xem giây 17–23. Hai vai dùng chung giọng Linh với tốc độ và cao độ riêng. Đồng bộ miệng chưa mô phỏng âm vị. Cảnh cuối giữ hình tĩnh có chủ ý.
- Red Bull thêm khán đài, mặt nhựa, vệt đèn và góc trên cao để nhìn thứ tự xe. Xem giây 33–48. Xe, đường đua, tiếng máy và vật lý là mô phỏng. Hình lon tham chiếu từ Red Bull. Đây là concept độc lập.
- Đã kiểm tra phát phim bằng trình duyệt, ảnh mốc, thông số audio và timeline. Chưa có kiểm âm chủ quan độc lập hoặc người thật đánh giá. Cần người duyệt xác nhận hai khoảnh khắc chính.

## Tái lập trong repository

Chạy từ root. Cài dependency trong thư mục skill theo references/production.md. Dùng thư mục đích mới cho mỗi lần chạy. Xem README trong từng example trước khi chạy mã cảnh cục bộ.

```sh
V=evals/creative-previs
S=plugins/mtr/skills/creative-previs
node "$V/check.mjs"
node "$V/v2.mjs"
node "$V/probe-revisions.mjs"
python3 "$V/discovery.py"
node "$V/matrix.mjs"
node "$V/agent-trials/check.mjs" "$V/runs/trials-new"
out="$V/runs/review-new"
mkdir "$out"
for name in kieu-cuoi redline; do
  node "$S/scripts/previs.mjs" render "$V/examples/$name/film.json" "$out/$name" --trust-scene
  node "$S/scripts/previs.mjs" verify "$out/$name"
  node "$S/scripts/previs.mjs" render "$out/$name/film.json" "$out/$name-copy" "$out/$name" --trust-scene
  cmp "$out/$name/master.mp4" "$out/$name-copy/master.mp4"
done
node "$V/verify-review.mjs" "$out/kieu-cuoi" "$out/redline"
node "$V/release.mjs" "$out"
```

Bộ thử agent phát lại phản hồi thật đã lưu ở agent-trials, không gọi dịch vụ thêm. Lệnh phát kiểm tra hai phim 24 fps. Với gói ZIP độc lập, cài dependency tại creative-previs, sau đó dùng film.json trong mỗi thư mục phim để dựng sang nơi mới. Dựng giọng Linh yêu cầu macOS có giọng này, hoặc cung cấp file take tại chỗ. Xem phim đã xuất không cần cài công cụ.
