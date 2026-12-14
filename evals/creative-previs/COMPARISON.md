# Nên giữ gì từ directing-ai-films?

**Đề xuất ngày 13/12/2026** · Giữ [creative-previs](../../plugins/mtr/skills/creative-previs/SKILL.md) làm nền. Đưa kiểm tra không gian và cách ra quyết định của đạo diễn vào trước khi bổ sung tính năng xuất prompt video.

Người dùng cần xem và sửa previs trước khi tự tạo ảnh và video. Bản hiện tại đáp ứng trực tiếp nhu cầu này với năm profile, một timeline theo frame, bản dựng toàn phim, từng clip và nguồn chỉnh sửa. Bản cũ giải quyết tốt một rủi ro khác. Kịch bản, vị trí máy, diễn xuất và bộ ảnh tham chiếu có thể kể bốn phiên bản khác nhau của cùng một cảnh.

## Phát hiện quan trọng nhất

Trong [The Last Sun](cases/narrative-film.json), tôi thay riêng camera.look và camera.endLook của S02 thành [100, 0, 50] trên bản sao. Tên nhân vật, hành động, entry và exit vẫn khớp. Cả hai bản đều qua validate. Lệnh board dựng được hai hình dưới đây ở frame cục bộ 14.

| S02 gốc | S02 sau khi đổi hướng máy |
|---|---|
| ![Người giữ bóng và người chờ nhận](evidence/narrative-s02-original.jpg) | ![Chỉ còn phông, thiếu cả hai người](evidence/narrative-s02-offscreen.jpg) |

Bản hiện tại có thể xác minh clip tồn tại, đúng số frame và không bị sửa sau khi xuất. Các kiểm tra này chưa trả lời được câu hỏi **người xem có thực sự thấy hành động cần thấy không**. Đây là khoảng trống ưu tiên số một.

## Phạm vi và bằng chứng

Đọc bản hiện tại ở commit `0db10b0` và bản dang dở ở stash `2ffe0130`, cây file chưa track `0cd8d3c9`. Trích riêng phần liên quan sang thư mục tạm, không áp stash lên nhánh. Không mang agent, thư viện hoặc mã cũ vào skill mới trong lần đánh giá này.

| Bằng chứng | directing-ai-films | creative-previs |
|---|---|---|
| Tác phẩm đã có | Hai phim nhiều cảnh. F1 có 22 shot trong 3 sequence. Ngõ Số 14 có 13 shot trong 4 sequence | [Năm bản dựng](HISTORY.md) dài 6–15 giây, tổng 21 shot, 45 giây |
| Media | ffprobe đọc được 35 clip clay và 7 clip review theo sequence. Tổng thời gian review lần lượt 42,00 và 34,79 giây, chưa tính end card | Bản ghép và clip riêng ở cả năm profile. Có giải mã toàn bộ, chạy thử playback, kiểm tra chỉnh riêng S02 và mở lại từ bản cài sạch |
| Kết quả hiện có | Bảng điểm gốc của cả hai ca ghi thiếu packet phía skill. Chưa có verdict so sánh mù trong snapshot | 15 biến thể kỹ thuật đạt. Hai agent chấm năm ví dụ trung bình 4,50/5 và biết các lỗi vòng trước |
| Giới hạn suy luận | Hai ca cũ có kịch bản, nhiều người, phòng và đạo cụ phức tạp hơn. Chưa có bản duyệt hoàn tất cho cả pipeline | Chưa chứng minh ở cảnh dài, chưa có chấm người dùng hay đối chứng chung với bản cũ |

### Tái tạo phần còn thiếu của benchmark cũ

Chạy lại `eval.mjs packet` và `eval.mjs score` cho `2026-12-09-first` trên bản sao của đúng hai film.json. Chạy thêm `film.mjs validate` và xem các frame trích từ review MP4. Không gọi nhà cung cấp video.

| Ca | Kiểm tra staging | Đọc kết quả |
|---|---|---|
| F1 | 0 lỗi, 23 cảnh báo. 19 cảnh báo thiếu ảnh ngoài | Review shot vòng hai còn lỗi hướng bóng đổ. Nhật ký ghi stager đã sửa và đánh dấu shots passed, previs vẫn running. Không nên coi lỗi đó là lỗi đang mở đã được xác nhận |
| Ngõ Số 14 | 8 lỗi, 32 cảnh báo. 17 cảnh báo thiếu ảnh ngoài | 8 lỗi là 8 cặp chủ thể–shot nằm ngoài khung theo bộ lấy mẫu, trải trên 5 shot. Ở SC04_SH001, bộ kiểm tra báo không thấy chai. Review shot vòng hai còn P1 về góc nhìn tại SC03_SH001. Nhật ký shots vẫn running |

Điểm đáng học là bản cũ có thể chỉ ra lỗi đúng vị trí ngay cả khi MP4 đã được tạo. Mặt khác, việc vẫn có MP4 sau khi kiểm tra thất bại cho thấy các quy tắc duyệt phụ thuộc vào người điều phối. Cần phân biệt bản nháp để tìm lỗi với bản đủ điều kiện bàn giao. Ảnh ngoài chưa được tạo là trạng thái bình thường trong quy trình của người dùng.

Cả 35 prompt tái tạo đều có mô tả vai trò tài sản theo bộ đếm cũ. Prompt dài nhất của hai ca lần lượt 993 và 964 từ. Cần thử khả năng đọc và làm theo, không thưởng cho độ dài. Bộ chấm cũ báo 13 và 11 điểm cắt thiếu lý do ở hai bản đối chứng. Parser yêu cầu dấu hai chấm. Có câu mô tả rõ hành động nối và nhịp âm thanh nhưng không dùng dấu đó nên bị tính thiếu. Chỉ dùng các chỉ số này để tìm đoạn cần đọc lại. Không có căn cứ gán điểm thắng cho hai skill từ phép đo này.

## So sánh phương pháp

| Mặt so sánh | Bản cũ | Bản hiện tại | Hướng chọn |
|---|---|---|---|
| Ra quyết định | Mục đích của shot gắn với điều khán giả vừa hiểu. Chọn chức năng, cỡ cảnh, góc, chuyển động, tiêu cự, ánh sáng và lý do cắt | beat, intent, action, cut và hướng dẫn theo profile. Các trường sáng tạo phần lớn là văn bản | Bổ sung câu hỏi về thay đổi nhận thức và hành động thể hiện điều đó. Đọc liên tiếp các mục đích để phát hiện shot thừa |
| Tri thức | 181 mục trong 12 nhóm. Có điều kiện chọn, tránh, hiệu ứng, cách dựng và rủi ro | Hướng dẫn và rubric từng profile, nạp module dùng chung theo nhu cầu | Giữ cách tra cứu. Biên tập lại từng mục có ví dụ và phản ví dụ. Gắn nhãn kỹ thuật đã dựng được, kỹ thuật chỉ dùng để mô tả và giả định cần thử |
| Dữ liệu và camera | Sequence có initial_state, blocking nhiều mốc, sự kiện, đối tượng cầm đạo cụ, camera keyframe theo giây, tiêu cự mm | Trục thời gian frame nguyên, camera có điểm đầu/cuối, FOV dọc, diễn viên có hướng đầu và tay gắn đạo cụ | Giữ frame nguyên. Thêm keyframe tùy chọn khi cần nhiều nhịp. Chuyển đổi tiêu cự với quy ước cảm biến tường minh. Tránh hai nguồn dữ liệu điều khiển cùng một máy |
| Kiểm tra liên tục | Mang trạng thái qua shot, chiếu điểm neo lên hình, kiểm tra trục, hướng đi, eyeline, thay đổi vị trí, nhịp lặp | So entry với exit, kiểm tra tham chiếu, handOf, camera suy biến, chữ, overlap và tổng frame. Có test riêng cho hai điểm nối SOIR | Dùng cùng phép tính với renderer để kiểm tra hình học. Phân biệt liền mạch, cắt đổi góc, nhảy thời gian và phá trục có chủ ý |
| Previs | Three.js dạng clay. Review có sơ đồ nhìn từ trên, trục và thông số. Bản reference sạch được đệm riêng để phục vụ tạo video | Three.js có màu, ánh sáng, tay, chữ và vật liệu, xem HTML offline, tua theo frame, video ghép và clip riêng | Giữ bản màu. Thêm lớp hướng dẫn bật/tắt cho người dựng. Clip đưa ra ngoài luôn sạch. Mọi phần đệm phải nằm ngoài timeline đã duyệt |
| Tài sản | Tách bảng duyệt thiết kế với ảnh dùng cho từng shot, trạng thái phục trang, plate và thứ tự tài sản. Tách cảm xúc nội tâm khỏi hành vi nhìn thấy | Một source hoặc prompt cho từng asset. Có locks, danh sách shot và trang sao chép | Kế thừa vai trò và biến thể cho cùng tài sản. Mặc định vẫn chỉ xuất prompt ảnh và previs. Adapter video ngoài để sau |
| Điều phối | 6 vai trò gắn với Claude, ghi parts theo ID, duyệt theo giai đoạn, phân loại P0/P1/P2, hash đối tượng đã khóa | Chạy tuần tự, có hướng dẫn giao việc và kiểm tra revision. CLI có hash artifact và tái dùng clip | Giữ một chủ dự án. Cho phép chạy quy trình kiểm tra ở cả hai host. Phân biệt hash file với phê duyệt sáng tạo. Khi cần phân công, chỉ nhận thay đổi đúng revision và phạm vi |
| Đánh giá | Có thiết kế so sánh mù với agent không dùng skill. Hai đầu ra có cùng khuôn dạng nhưng dùng regex thiên về cú pháp do trình biên dịch tạo ra | Có bài áp lực, kiểm thử media, sửa cục bộ, thêm profile, review độc lập trên ví dụ | Dùng chung brief, tiêu chí và định dạng trình chiếu. Kiểm tra tự động tách khỏi đánh giá sáng tạo |

### Thử cài lỗi vào đầu vào

Dùng ví dụ radio ba shot của bản cũ và The Last Sun của bản hiện tại. Cả hai ví dụ nguyên trạng đều qua kiểm tra lỗi. Mỗi hàng dưới đây là một thay đổi riêng ở shot thứ hai trên bản sao mới. Đây là phép thử độ phủ validator trên hai schema, không phải A/B sáng tạo.

| Thay đổi | Cũ | Hiện tại |
|---|---|---|
| Hướng mọi mốc camera về [100, 0, 50] | Báo CHAR_LAN ngoài khung | Qua, ảnh thực tế chỉ còn nền |
| Tăng tọa độ X đầu shot của người chính thêm 1 đơn vị, giữ nguyên trạng thái mô tả | Báo bước nhảy 1 m | Qua |
| Lý do cắt chỉ ghi “cut” | Chặn vì quá ngắn | Qua |
| Mục đích chỉ ghi “coverage” | Chặn do mô tả chung chung | Qua |
| Tăng nửa giây, giữ cấu hình dự án gốc | Qua trên radio, ví dụ đó không khóa tổng | Báo 204 thay vì 192 frame |

Bản cũ chỉ lấy mẫu tại một số thời điểm và một số điểm trên người. Một điểm ở trong hình chưa chứng minh mặt hoặc đạo cụ không bị che. Ngưỡng số từ tiếng Anh cũng có thể phạt nhầm câu ngắn tiếng Việt. Vì thế, dùng lỗi hình học xác định được để chặn và dùng các dấu hiệu ngôn ngữ để yêu cầu xem lại.

## Thứ tự bổ sung đề xuất

1. **Kiểm tra trước render.** Cho phép khai báo chủ thể bắt buộc, khoảng frame cần thấy và loại điểm nối. Dùng chính hàm lấy pose từ [stage.js](../../plugins/mtr/skills/creative-previs/scripts/stage.js) để chiếu mặt, tay, nhãn hoặc vật thể. Ghi shot, frame, kỳ vọng, quan sát và ảnh minh chứng. Kiểm tra độ che khuất bằng hình khi cần. Giữ đường chạy cũ cho JSON v1 và cảnh typography thuần túy. Ca bắt buộc gồm S02 sai hướng máy, dịch người 1 m, cảnh macro có chủ ý, shot trống có chủ ý, trao bóng và SOIR 167→168.
2. **Thư viện quyết định và checklist đạo diễn.** Bắt đầu với chức năng shot, blocking, camera, ánh sáng, diễn xuất và cắt. Đưa mục tương ứng vào module chỉ nạp khi cần của từng profile. Mỗi quyết định cần có dấu hiệu quan sát được. Ví dụ khi nhân vật đổi ý, quay được lúc tay người kia hạ xuống rồi mới giữ phản ứng. Chỉ thêm agent khi cảnh đủ lớn và môi trường cho phép.
3. **Bàn giao reference và khóa duyệt.** Xuất bảng shot → asset → biến thể → mục đích, phân biệt ảnh chờ người dùng tạo với asset phải có ngay. Lưu người duyệt, revision và hash trường đã khóa. Thay nhãn đã duyệt phải yêu cầu xem lại shot liên quan. Sửa câu chữ prompt không thay đổi hình học phải tái dùng được video.
4. **Đo lợi ích trước khi mở rộng.** Dùng lại hai brief cũ cùng script, một brief UGC, một motion và một brand film. So sánh commit gốc và phiên bản đã nâng cấp với cùng tài nguyên, cùng công cụ, ẩn tên và đổi thứ tự. Đo lỗi có vị trí, số vòng sửa, thời gian, token và mức hiểu đúng sau một lượt xem. Chấm phần riêng của từng profile bên cạnh phần chung. Chỉ công bố kết quả sau khi cả hai nhánh có đủ đầu ra và người duyệt độc lập.

**Chưa nên nhập nguyên bộ cũ.** Ràng buộc 6 vai trò cố định, thông số một nhà cung cấp, thời lượng đệm, giới hạn số từ và kiểm tra keyword tiếng Anh dễ làm phình phần chung. Tránh bắt motion graphics khai báo diễn viên hoặc bắt UGC ngắn đi qua mọi vai trò. Chưa xác minh các giới hạn dịch vụ video ở thời điểm hiện tại.

## Đường dẫn đối chiếu

- Hiện tại có [schema và kiểm tra](../../plugins/mtr/skills/creative-previs/scripts/contract.mjs), [xuất media](../../plugins/mtr/skills/creative-previs/scripts/render.mjs), [điều phối](../../plugins/mtr/skills/creative-previs/references/coordination.md) và [hướng dẫn chạy eval](RUN.md).
- Bản lưu nằm trong cây Git `0cd8d3c9`. Đọc dưới `plugins/mtr/skills/directing-ai-films/` gồm `library/INDEX.md`, `references/orchestration.md`, `references/reviews.md`, `references/reference-sheets.md`, `scripts/lib.mjs`, `scripts/validate.mjs`, `scripts/prompts.mjs` và `templates/previs.html`. Báo cáo gốc ở `evals/directing-ai-films/runs/2026-12-09-first/`. Để chấm lại trong bản sao, dùng lệnh packet rồi score trong `evals/directing-ai-films/eval.mjs`. Các file trong stash chỉ tồn tại cục bộ và phụ thuộc việc giữ stash.
