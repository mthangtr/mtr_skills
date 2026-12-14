# Nghiên cứu quy trình tiền kỳ phim bằng AI

Ngày 14/12/2026. Đã đọc nội dung hiển thị của chín bài và đối chiếu hai bản phụ đề tiếng Anh. Phụ đề video thứ hai do YouTube nhận dạng tự động. Chưa thẩm định hình ảnh và âm thanh của hai video gốc. Đây là các ca thực hành của tác giả. Chi phí, tốc độ và hiệu quả quảng cáo trong bài chưa được kiểm chứng độc lập.

## Kết luận cho người duyệt

Điểm đáng áp dụng nhất là phân biệt **thứ cần giữ nguyên** với **thứ cần thay đổi ở từng nhịp**. Trong ví dụ UGC, khối cam có màu và kích thước cố định. Ở G02, khối xoay từ một sang hai mặt. Người dẫn nhấn nhẹ khi hướng dẫn rồi nhìn lại máy. Hai chỉ dẫn có thể diễn ra đồng thời. Người duyệt bấm vào từng dòng để so với chuyển động hình khối. Biểu cảm và chất giọng vẫn cần người diễn thử.

| Nguồn | Điều rút ra cho creative-previs | Cách kiểm tra |
|---|---|---|
| [Fashion ad](https://higgsfield.ai/@adilinthewildtempo/blogs/how-to-make-iman-gadzhi-s-fashion-ad) | Tách tài sản dùng lại, cảnh và chuyển cảnh. Chỉ thử hiệu ứng qua tròng kính khi có điểm nối hợp lý. | So mép, hướng, tốc độ với một bản cắt thẳng. |
| [Quảng cáo kem đánh răng](https://higgsfield.ai/@adilinthewildtempo/blogs/make-a-realistic-ai-commercial-without-wasting-credits) | Storyboard giúp xác định cần chuẩn bị tài sản nào. Động cơ, trở ngại và cách nhân vật đạt mục tiêu định hình diễn xuất. | Chọn shot dễ hỏng nhất, ghi lỗi ở frame cụ thể và thử lại một biến. |
| [Đối thoại hoạt hình](https://higgsfield.ai/@higgsfield.studio/blogs/ai-animation-that-doesn-t-feel-like-ai-a-dialogue-scene-breakdown-with-full-prompts) | Xây nhân vật và bối cảnh lặp lại trước, tách giọng, phản ứng và hành động. | Tắt tiếng để xem người nghe đổi hành vi ở đâu. |
| [Tạo hình sinh vật](https://higgsfield.ai/@adilinthewildtempo/blogs/how-to-create-creatures-that-look-real-now-in-4k) | Tách dáng, mặt và vật liệu theo nhiệm vụ của từng ảnh. Dùng được cho thiết kế sản phẩm. | Đổi chất liệu rồi so đường bao và tỉ lệ. |
| [Faceless shorts](https://higgsfield.ai/@adilinthewildtempo/blogs/how-to-make-viral-faceless-shorts-using-claude-code) | Tách câu hỏi mở đầu, lời giải thích và kế hoạch hình ảnh. | Chỉ ra hình nào chứng minh từng ý. Đánh dấu dữ kiện còn thiếu nguồn. |
| [Motion graphics](https://higgsfield.ai/@adilinthewildtempo/blogs/the-only-guide-to-motion-graphics-with-fable-5-2-higgsfield) | Chốt khung thiết kế và thứ tự đọc trước khi thêm chuyển động. | Xem trên kích thước đích và đo thời gian đọc khi chữ đã dừng. |
| [Bộ nhận diện và quảng cáo](https://higgsfield.ai/@adilinthewildtempo/blogs/build-a-brand-marketing-package-with-ai-from-logo-to-product-ads) | Phân vai logo, sản phẩm, trang phục và người dẫn. | So nhãn và tỉ lệ ở cảnh cận lẫn cảnh cầm trên tay. Không mở rộng sang xây website. |
| [Short drama](https://higgsfield.ai/@adilinthewildtempo/blogs/how-to-make-an-insane-ai-short-drama-in-30-minutes) | Cho đạo cụ thương hiệu tham gia vào lựa chọn của nhân vật. | Thử bỏ đạo cụ. Nếu diễn biến không đổi, xem lại vai trò của nó. Short Drama Studio là công cụ tích hợp. |
| [Bộ skill của Joey](https://higgsfield.ai/@joeysnoisygroup/blogs/all-my-claude-skills-for-better-prompting) | Tách quy ước thế giới, nhân vật, bối cảnh, giọng và chỉ đạo shot. | Mỗi tài sản có ID và phạm vi áp dụng. Chỉ đưa tài sản trong shot vào phiếu. |
| [Bhavya Shah](https://www.youtube.com/watch?v=Sl2n1j7w6xI) | Dùng bố trí 3D để phát hiện đổi bên máy và mất đạo cụ. Dùng công việc tay, điểm nhìn và khoảng ngừng để chia lời. | So toàn cảnh với hai góc đối thoại. Đọc thử câu trước khi khóa thời lượng. |
| [Rourke Heath, phần dựng từ 30:15](https://www.youtube.com/watch?v=h8yY7FgsuEg&t=1815) | Ghép các nhịp có thời gian với phong cách máy xuyên suốt. | Đọc riêng từng phiếu để tìm shot thiếu quy ước chung. [Playbook](https://openresidency.com/rourke-heath-playbook) yêu cầu email. Chưa lấy gói này. |

## Những quyết định khi tích hợp

- Một số skill đặt phong cách ở đầu prompt, số khác phân bổ vào mô tả. Giữ ý đồ chung trong direction.look. Chỉ định dấu hiệu nhìn thấy ở từng nhịp. Để cú pháp model cho bước sản xuất.
- Chỉ mượn phương pháp. Không cài skill ngoài, chạy script tải về, yêu cầu MCP hay thêm dịch vụ trả phí. Không đưa thư viện bên thứ ba vào plugin.
- Dùng chung một cơ chế cue cho diễn xuất và chứng minh công dụng. Bổ sung profile mới vẫn theo manifest. Dự án cũ có thể thiếu cả role lẫn cues.
- 20 skill gồm 8 bản Joey trùng dữ liệu đã có, 2 từ fashion, 2 từ quảng cáo kem đánh răng, 2 từ tạo hình, 2 từ faceless và 4 từ bộ nhận diện. Hai đường tải Code Video Pipeline V2 có cùng nội dung. Tệp mẫu luxury-eyewear-asset-prompts.md được lưu riêng ngoài số đếm. Danh mục sources.tsv nằm trong thư mục tải về.

## Giới hạn kiểm thử

Đã kiểm tra schema, thời lượng, mốc chuyển cảnh chồng hình, tái sử dụng clip, liên kết ảnh và thao tác tìm frame. Các kiểm tra này không đo sức thuyết phục của diễn xuất hay mức tiết kiệm credit. Việc mô phỏng vẫn cần xem chuyển động ở tốc độ thật. Đặc biệt, một cue đúng thời gian không đảm bảo chủ thể nằm trong khung hay tay đã chạm đạo cụ.
