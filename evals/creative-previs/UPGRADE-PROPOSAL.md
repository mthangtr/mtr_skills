# Đề xuất nâng cấp creative-previs sau hai dự án

Trạng thái đề xuất để duyệt. Đối chiếu skill tại `d4b2a27` với hai example trong workspace. Chưa thay đổi runtime. Hai thư mục example đang nằm ngoài Git, nên cần lưu source và fixture trước khi dùng chúng làm mốc hồi quy cho máy khác.

## Quyết định kiến trúc

Giữ một skill cho Codex và Claude Code, năm profile và renderer Three.js. Tách quyết định sáng tạo, dữ liệu dùng để dựng, và mã thực thi. Agent chịu trách nhiệm lựa chọn và kiểm tra. Một lệnh build có thể tái tạo những lựa chọn đã lưu mà không cần gọi lại model.

Tiêu chí thành công là agent nhận một brief mới, tạo được dự án trong thư mục trống, render bản có tiếng, rồi sửa một yêu cầu mà không chép engine hoặc sửa file chung. Với chuyển động chưa có sẵn, agent được phép viết một module cục bộ có kiểm thử và khai báo rõ giới hạn mô phỏng.

## 1. Phần nào đã có và phần nào phải tự làm

Skill hiện có [router](../../plugins/mtr/skills/creative-previs/SKILL.md), [schema và lịch dựng](../../plugins/mtr/skills/creative-previs/scripts/contract.mjs), [dựng và xuất clip](../../plugins/mtr/skills/creative-previs/scripts/render.mjs), [phiếu shot](../../plugins/mtr/skills/creative-previs/scripts/cards.mjs) và [trang duyệt](../../plugins/mtr/skills/creative-previs/scripts/review.mjs). Nó đã hỗ trợ pose, đầu và cuối chuyển động, phụ đề, overlap, ảnh kiểm tra và tái sử dụng clip. Cần giữ các khả năng này.

| Công đoạn | Kiểu cuối · 10 shot | Red Bull · 59 shot | Phần cần dùng chung |
|---|---|---|---|
| Lên lịch | [story.mjs](examples/kieu-cuoi/story.mjs) tự ghép câu thoại, góc máy và JSON | [edit.mjs](examples/redline/edit.mjs) tự viết 24 thiết lập máy và nhịp 144 BPM | Biên dịch beat, thoại, thời lượng khóa và camera thành lịch frame |
| Dàn cảnh | [studio.js](examples/kieu-cuoi/studio.js) dựng tiệm ảnh, người, mắt, tay, máy ảnh | [race.js](examples/redline/race.js) dựng xe, bánh, đối thủ, đường, lon, nhãn, tia lửa | Cây đối tượng, vật liệu, điểm gắn, chuyển động theo đường, camera theo vật thể |
| Tích hợp | [prepare.py](examples/kieu-cuoi/prepare.py) thay createStage, thêm chớp sáng và viền ảnh | [prep.py](examples/redline/prep.py) thay createStage, nhúng texture và vẽ end card | Giao diện mở rộng cảnh và lớp đồ họa có phiên bản |
| Tiếng | [mix.py](examples/kieu-cuoi/mix.py) dùng macOS Linh, xử lý cao độ, đếm giờ và màn trập | [sound.py](examples/redline/sound.py) tổng hợp nhịp, máy, gió và hiệu ứng theo góc | Track thoại, nhạc, tiếng nền, hiệu ứng, bộ trộn và đồng bộ |
| Đóng gói | [build.sh](examples/kieu-cuoi/build.sh) sao chép skill và ghép audio riêng | [build.sh](examples/redline/build.sh) tải ảnh, vá thời lượng FFmpeg và ghép audio riêng | Build trong thư mục dự án, xác minh cả MP4 có tiếng và tài sản |
| Duyệt | [review.py](examples/kieu-cuoi/review.py) dựng tab thoại, sơ đồ, storyboard | [review.py](examples/redline/review.py) dựng danh sách shot, nút tới pha vượt và end card | Một player có âm thanh, các bảng hiển thị theo dữ liệu |

Các profile nên mô tả mục tiêu và cách đánh giá. Ví dụ một brand film có thể vừa có đối thoại, vừa có xe chạy và cận sản phẩm. Người dùng không cần chọn thêm một profile lai cho mỗi tổ hợp.

## 2. Các lỗi có thể tái hiện

### Cache phụ thuộc sai dữ liệu

Đã gọi validate và withPlayer trên hai bản engine riêng, đối chiếu key(project, i) và SHA-256 của JPEG tại cùng frame cục bộ. Các mã dưới đây lấy 12 ký tự đầu. Mỗi lần dịch shot đều tăng 12 frame ở shot đầu, giảm 12 ở shot cuối và giảm stop của cue cuối tương ứng. Tổng phim giữ nguyên.

| Thử nghiệm | Khóa clip trước và sau | Ảnh trước → sau |
|---|---|---|
| Kiểu cuối S08 F22, đầu shot 504 → 516 | d2dbfb2be643 | c03e33a1e5f0 → 88191608b163 |
| Red Bull S51 F20, đầu shot 1120 → 1132 | ec340093822c | d360e87fd0bc → cfd5568b2e62 |
| Kiểu cuối S02 F25, đổi cue đầu từ An sang Hà | 36e98b1a1d17 | 7a472d2b7302 → 632965511e79 |

Đây là bằng chứng nguy cơ dùng nhầm clip khi tái sử dụng. Không có bằng chứng hai bản phim đã giao bị lỗi cache. Bản gốc coi cue là ghi chú, trong khi studio.js dùng cue đầu tiên để quyết định người mấp máy môi. Cả hai rig đọc thời gian toàn phim mà khóa clip chỉ xét shot hiện tại. Với module chưa biết đủ phụ thuộc, tắt tái sử dụng hoặc băm cả dự án trước khi tối ưu.

### Thời gian và ý nghĩa đang phân tán

- Kiểu cuối dùng các mốc tuyệt đối cho tay, đèn và màn trập. Vị trí tương đối của nhân vật còn phụ thuộc thứ tự actors. Thoại gắn với titles khiến tắt phụ đề có thể làm mất cả chuyển động miệng và giọng.
- Red Bull tách tên góc máy từ câu mô tả cut. Sửa câu chữ hay dịch nó có thể làm đổi hình và âm thanh. Con số 10 frame mỗi beat chỉ đúng tại 144 BPM và 24 fps.
- Bản nối đầu Red Bull có 1.440 frame nhưng FFprobe báo 59,998698 giây. [timing.py](examples/redline/timing.py) ghi duration theo frame cho từng clip và bản cuối đạt 60 giây, 24 fps. Cần đưa cách xử lý về bộ ghép chung và kiểm tra thêm các frame rate và overlap.
- Lệnh verify hiện kiểm tra sản phẩm của renderer. File có tiếng, trang review riêng và tài nguyên đầu vào của hai example nằm ngoài phạm vi hash của lần verify đó.

## 3. Kiến trúc đề xuất

| Lớp | Trách nhiệm | Khi nào phải sửa |
|---|---|---|
| SKILL.md | Chọn profile, lập kế hoạch, chọn công cụ, tự kiểm tra, báo giới hạn | Thay đổi quy trình chung |
| Profile | Câu hỏi sáng tạo, nguyên tắc dựng và rubric | Thêm hoặc sửa thể loại |
| Dự án | Kịch bản, diễn viên, đạo cụ, vị trí, camera, lịch, sound, quyết định riêng | Mỗi brief |
| Module dùng lại | Tạo cảnh, animation, camera, lớp đồ họa và audio theo giao diện chung | Thêm khả năng kỹ thuật tái sử dụng |
| Runtime | Kiểm schema, biên dịch lịch, render, cache, ghép, verify, xuất review | Thay đổi hạ tầng hoặc giao diện |

### Một lịch dựng và các mốc có tên

Giữ project v1 chạy được bằng adapter. Với v2, agent khai báo ID ổn định cho đối tượng, shot, câu thoại và sự kiện. Dữ liệu nguồn lưu ý định và ràng buộc. Bản biên dịch chứa frame cụ thể, snapshot đầu shot, tài sản đã phân giải và các phụ thuộc. Không sửa tay cả hai bản.

Ví dụ minh họa phần sự kiện, chưa phải cú pháp CLI hiện hành.

```json
{
  "events": [
    {"id":"timer.press","shot":"S08","localFrame":22},
    {"id":"photo.flash","shot":"S10","localFrame":36}
  ],
  "bindings": [
    {"at":"timer.press","target":"Ha.hand","action":"contact","anchor":"camera.button"},
    {"at":"timer.press","target":"camera.led","action":"blink"},
    {"at":"timer.press","target":"sfx","play":"timer-click"},
    {"at":"photo.flash","target":"overlay","action":"flash"},
    {"at":"photo.flash","target":"sfx","play":"shutter"}
  ]
}
```

- Câu thoại có speaker, text, take, start và stop riêng. Tạo phụ đề và cue biểu diễn từ câu thoại. Người nói ngoài hình hợp lệ. Ghi chú cho đạo diễn không điều khiển hình.
- Với Red Bull, mốc vượt xe là thời điểm hai xe ngang nhau trên cùng đường chạy. Camera theo xe, vị trí tương đối, âm thanh và nút xem lại đọc cùng mốc. Vạch đích gắn tọa độ đường. Nếu thời gian khóa xung đột với tốc độ đã chọn, báo xung đột để sửa.
- Tính mốc nhạc từ chỉ số beat tích lũy, làm tròn một lần tại mỗi biên. Đo take thật trước khi khóa thoại. Khi lời vượt khoảng trống, ưu tiên đổi điểm cắt hoặc chuyển sang phản ứng người nghe. Giữ nguyên giới hạn đã được duyệt.
- Chỉ cho phép tham chiếu ID hợp lệ, kiểm chu trình, mốc ngoài shot, overlap và cue xung đột. Dùng cùng quy ước khoảng [start, stop) ở mọi nơi.

### Giao diện mở rộng tối thiểu

Bắt đầu với module Three.js xuất createScene, sample và dispose. Mỗi module có ID, phiên bản API, schema tham số, loại dữ liệu cần đọc và một fixture. sample nhận trạng thái đã phân giải ở frame yêu cầu. Render thẳng đến frame N phải cho cùng kết quả với chạy từ đầu. Hiệu ứng có ngẫu nhiên dùng seed ổn định.

- Mặc định lắp cảnh từ primitive, texture, vật liệu, điểm gắn và đường chuyển động. Tránh viết DSL mô tả toàn bộ Three.js.
- Nếu còn thiếu, tạo module riêng trong thư mục dự án dựa trên template và kiểm thử tối thiểu. Dự án chỉ tham chiếu module đã đăng ký rõ ràng. Không thực thi mã từ prompt tải về hay tự chạy file đi kèm asset bên ngoài.
- Khi một dự án khác cần cùng thao tác, kiểm tra với hai bộ tham số trước khi đưa vào thư viện. Giữ tiệm ảnh, mẫu xe, màu thương hiệu, bố cục nhãn và nhạc chủ đề tại dự án.
- Tách hình, tiếng, lớp chữ và UI. Cache hình theo trạng thái đầu vào thực sự dùng, camera, module, texture và phiên bản renderer. Cache âm thanh theo take, lịch, mix. Thay mô tả chỉ làm mới review. Retime phải cập nhật các clip thực sự phụ thuộc lịch toàn cục.
- Mỗi build lưu manifest gồm phiên bản module, hash tài sản, nguồn, lệnh dựng, báo cáo QA và bản master. Kiểm tra PTS, thời lượng hình/tiếng, codec và khả năng mở lại gói ở thư mục khác.

## 4. Agent tự làm theo quy trình nào

1. Đọc brief, chọn một profile chính và xác định bằng chứng khán giả cần nhìn hoặc nghe. So hai hướng khi brief mở. Giữ các quyết định đã khóa.
2. Liệt kê khả năng cần có, kiểm tra module, asset và công cụ địa phương. Chỉ nạp tài liệu liên quan. Thiếu giọng Việt thì dùng take cung cấp sẵn hoặc phụ đề kèm nhịp tạm và công bố phần thiếu.
3. Sinh dự án từ template. Dùng preset nếu vừa đủ, ghép module nếu cần, chỉ viết mã dự án cho phần chưa được hỗ trợ.
4. Dựng thử đoạn rủi ro nhất trước. Kiểu cuối thử câu hỏi ngoài hình và tay bấm nút. Red Bull thử ba góc liên tiếp ở lúc vượt xe và kiểm tra hướng chuyển động. Ghi lỗi, frame, giả thuyết, thay đổi và kết quả đo lại.
5. Duyệt board, render nháp, phát ở tốc độ thật, kiểm tra điểm cắt và bản phối. Sửa cục bộ rồi kiểm lại hai phía điểm nối. Nếu vẫn còn lỗi thì báo rõ đoạn chưa đạt. Không dùng số frame phát thành công làm điểm nghệ thuật.
6. Xuất một trang duyệt dùng bản có tiếng, kèm clip, storyboard, prompt, source, manifest và lệnh tái dựng. Giao diện tự hiện bảng thoại, nhịp hoặc sản phẩm theo dữ liệu.

## 5. Lộ trình và điều kiện nghiệm thu

| Đợt | Thay đổi | Bằng chứng cần có |
|---|---|---|
| P0 · Độ tin cậy | Fixture hai dự án, sửa nối clip, khóa cache an toàn, kiểm master có tiếng | 3 phép thử phía trên hết sai lệch khi so build có cache với build sạch. 720 và 1.440 frame đúng. V1 và 5 profile cũ vẫn chạy |
| P1 · Lát cắt hoàn chỉnh | Lịch có ID, nạp module, CLI tạo dự án, audio cơ bản, review chung. Chuyển S07–S10 và đoạn vượt xe trước | Không sao chép engine, thay chuỗi trong source hay viết trang duyệt riêng. Dời một sự kiện cập nhật hình, tiếng và UI |
| P2 · Khả năng dùng lại | Pose và gaze, tiếp xúc, camera qua vai, path và camera bám, beat grid, overlay, packshot. Chuyển toàn bộ hai phim | Render lại cả hai từ source, seek ngẫu nhiên ổn định. Đổi giọng không tắt phụ đề. Đổi BPM không trôi nhịp. Đổi tên shot không đổi hành vi |
| P3 · Đánh giá agent | Chạy brief chưa thấy trên Codex và Claude Code với cùng bộ tài sản và giới hạn | Ghi tỉ lệ build thành công, số file chung bị sửa, lượng mã riêng, lần can thiệp người dùng, lỗi continuity, điểm đánh giá mù |

Đề xuất ba brief kiểm tra chuyển giao. Một cuộc đối thoại qua điện thoại với người ngoài hình. Một cuộc đua xe đạp có đổi nhịp giữa chừng. Một brand film có đối thoại và sản phẩm cùng khung. Giữ UGC và motion graphics trong bộ hồi quy. Đạt khi không phải sửa engine cho từng brief, mở lại được bản giao và người đánh giá hiểu đúng lựa chọn của nhân vật hoặc diễn biến vượt xe. Đo chất lượng bằng so sánh mù cùng brief, riêng từng tiêu chí rõ ý, nhịp, liên tục, âm thanh và dễ sửa. Đặt mục tiêu từ 4/5, chưa coi đó là kết quả đã đạt.
