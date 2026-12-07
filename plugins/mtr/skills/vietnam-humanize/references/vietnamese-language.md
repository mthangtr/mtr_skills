# Vietnamese language tells

Load in step 3, for copy and documents alike. Sentence-level patterns that make Vietnamese read AI-written or translated from English. Fix structure first, words second: swapping a banned phrase for a synonym keeps the same move and fixes nothing. A single weak sign (one dash, one "quan trọng") is not worth a change; several together are.

Distilled from [0x01001/vietnamese-humanizer](https://github.com/0x01001/vietnamese-humanizer) (MIT), [longhang2004/vietnamese-humanizer](https://github.com/longhang2004/vietnamese-humanizer) (MIT) and [blader/humanizer](https://github.com/blader/humanizer) (MIT). Research (VCL2024, ViAIGS 2026) confirms pronouns, local elements, sentence types, rhetorical questions, paragraph format, connectives and punctuation differ between AI and human Vietnamese, without giving directions; treat the rules below as editing practice, not detector science.

## Staging instead of saying

- **False contrast**: "không chỉ X mà còn Y", "không phải X, mà là Y", "X chứ không phải Y", and the two-sentence form ("Mình không cần X. Mình cần Y."). Say Y. At most once per piece, and only when readers really believe X.
- **Forced triads**: "nhanh chóng, hiệu quả và bền vững", "nhanh hơn, tốt hơn, rẻ hơn". List as many items as exist.
- **One-line closers and aphorisms**: "Và đó chính là điều tạo nên khác biệt.", "Điều đó nói lên tất cả." Read the last sentence of every paragraph; end paragraphs on a fact.
- **Run-ups and voice labels**: "Hãy cùng tìm hiểu", "Dưới đây là", "Ít ai biết rằng", "Nói thẳng ra thì", "Nói gọn:", "hiểu đơn giản là". Delete the label, keep the sentence.
- **Self-answered rhetorical questions**: "Và kết quả là gì? ...". Keep a question only when it names a real reader situation the next line answers.
- **Explaining after stating**: "Tức là...", "Nghĩa là...", "Nói cách khác...". State it once.
- **Colon run-ups**: "Điều quan trọng nhất:", "Thêm một điểm:". Colons are for lists and quotes.

## Inflation and stock words

Avoid unless they carry a fact: *trong bối cảnh hiện nay, thời đại số, kỷ nguyên số, thế giới không ngừng thay đổi, đóng vai trò quan trọng/then chốt, không thể phủ nhận, minh chứng cho, bức tranh toàn cảnh, hành trình, khám phá, nâng tầm, tối ưu hóa (nghĩa bóng), chìa khóa, đòn bẩy, bệ phóng, kiến tạo, đồng hành, lan tỏa, hệ sinh thái, giá trị cốt lõi, mở ra cánh cửa, mở khóa tiềm năng, trải nghiệm liền mạch, vô vàn, đa dạng và phong phú, vô cùng, cực kỳ (dense), góp phần thúc đẩy, mang lại giá trị, đa chiều, khám phá sâu*.

- Significance tails: "..., góp phần thúc đẩy sự phát triển". Cut the tail.
- Vague authority: "các chuyên gia cho rằng", "nhiều nghiên cứu chỉ ra". Name the source or cut.
- Stacked hedges: "có thể phần nào". One hedge, only when genuinely unsure.
- Abstract Sino-Vietnamese where a plain word exists: "nhiều bài học quý báu và giá trị tinh thần to lớn" → "dạy mình nhiều thứ".
- Empty verbs: "tiến hành kiểm tra" → "kiểm tra", "nhằm mục đích" → "để", "cung cấp sự hỗ trợ" → "giúp", "đóng vai trò là" → "là", "sở hữu" → "có".

## Translationese: write from the idea, not the English sentence

Back-translation test: if a sentence translates word for word into fluent English, it is English written in Vietnamese words. Cover it, say the idea as you would to a Vietnamese colleague, write that.

- **Agent first**: "được phát triển bởi Google" → "Google phát triển". Name the thing instead of "Điều này", "Nó" at sentence start. "Điều này cho phép bạn..." → "Có X thì...".
- **Verbs over nominalisation**: "Việc áp dụng X giúp việc quản lý trở nên dễ dàng" → "Dùng X thì quản lý dễ hơn". Thin out "việc", "sự", "một cách", "trở nên", "có khả năng".
- **Drop what English forces**: subjects and possessives already clear ("bạn", "của bạn", "chúng tôi"); "một", "các", "những" unless counting; "đã/đang/sẽ" when time is clear; "được/bị" in agentless passives ("Lãi lỗ được tự động tính toán bởi hệ thống" → "App tự cộng lãi lỗ").
- **Connectors**: "Với X, ..." → "X thì..."; "Để cài, bạn cần..." → "Muốn cài thì..."; "và" gluing clauses → comma, "rồi", "còn", "mà".
- **Semicolon + however**: English "X; however, Y" becomes "X. Tuy nhiên, Y" or "X, nhưng Y". Vietnamese prose joins with a comma or ends with a full stop; formal and academic text has no semicolons outside lists.
- **Topic-comment frame**: put the topic first and comment with "thì", "là", "mà": "Email thì nói việc trước." It marks a topic shift or a contrast; plain subject-verb order stays the default. Fronting the product or a fact ("Ghi sổ thì Sổ Thu Chi làm được ba việc", "lãi lỗ app tự cộng theo ngày") reads twisted: write "App tự cộng lãi lỗ theo ngày".
- **Calqued marketing phrases**: "tận dụng sức mạnh của AI" → "dùng AI"; "làm nên sự khác biệt" → say where it differs; "tin tốt là" → "may là"; "Vui lòng tìm thấy tệp đính kèm" → "Em gửi kèm file".
- **Do not overcorrect**: replacing every "các" with "mấy" or every "và" with "với" is a new pattern. Formal and legal copy keeps its usual passives ("được cấp phép"). Never add "nhé", "nha", "ạ" the relationship does not support. Writing up to an older or senior reader (em to anh/chị, shop to khách lớn tuổi), "ạ" at the greeting and the request is ordinary politeness.

## Rhythm and sentences

- Sentence length follows the idea: simple idea short, cause or condition longer. Equal-length sentences and equal 2-3 sentence paragraphs are machine rhythm.
- Do not chop one idea into fragments with full stops ("Nhanh. Gọn. Hiệu quả."); join with commas and "nên", "thì", "mà", "còn", "rồi", "vì". Keep short sentences for real emphasis.
- Do not glue more than two or three clauses; unrelated clauses get a full stop.
- Sentence openers vary; "Bên cạnh đó", "Ngoài ra", "Hơn nữa", "Đồng thời" at the start of consecutive sentences is a tell.

## Cohesion: one thread, not stacked blocks

Cutting stock connectives ("Bên cạnh đó", "Hơn nữa", "Đồng thời") leaves a gap; fill it with the links Vietnamese speakers use, or the copy reads as blocks dropped next to each other. Each paragraph's first sentence picks up something from the end of the one before:

- **Phép nối** (logical link): "nên", "vì vậy", "thế là", "mà", "còn", "rồi", "hồi đó... giờ thì", "thì", "chứ".
- **Phép lặp** (repeat the key word): the last paragraph ends on "ghi sổ", the next opens with "Ghi sổ thì...".
- **Phép thế** (substitute): "app này", "cái đó", "chuyện này", "món này", where "này/đó/ấy" points to the noun right before it.
- **The real reason as bridge**: between a greeting and the product, the writer's reason as the brief states it.
- **The same job as bridge**: when the brief gives the writer's facts but not their motive, link the writer's old way to the product by the job both do, with "giờ", "thì", "phần đó": fact about the writer, then the product doing that same job in the brief's words. The motive stays unsaid, no guess about the reader's habits is added, and the thread holds.

Stacked (greeting, then a scene with no link):
> Chào cả nhà, mình là founder của Sổ Thu Chi, app ghi thu chi cho chủ shop online nhỏ.
>
> Đang đóng hàng mà phải dừng tay ghi đơn thì cũng ngại.

One thread (the brief says only "bán quần áo online 3 năm, tự ghi sổ tay", so the bridge is the job the notebook and the app share, not a motive):
> Chào cả nhà, mình là founder của Sổ Thu Chi. Trước khi làm app, mình bán quần áo online 3 năm, hồi đó tự ghi sổ tay. Giờ Sổ Thu Chi làm thay phần ghi sổ đó: đọc đơn là app ghi, cuối ngày app tự cộng lãi lỗ.

**Shuffle test**: if two paragraphs can swap places and the piece still reads the same, they are not linked yet. Lists, specs and price lines may stand alone; prose paragraphs link.

## Pronouns and register

- One pronoun pair start to end, chosen by role and age (mình/anh chị em in groups, em/anh chị in sales, chúng tôi/quý khách in formal). Never default to "bạn" for readers over ~40 or in B2B with owners; never mix "bạn", "chúng ta", "quý vị".
- Keep regional words, slang and spoken particles already in the original; do not standardise them, do not sprinkle new ones.
- Local terms over generic ones: "Tết Nguyên đán", "chợ đầu mối", "ship COD", the words the reader's trade actually uses.
- Industry English that people say anyway ("deadline", "livestream", "inbox") stays; no English glosses in brackets after ordinary words.

## Punctuation and format

- No em dash or en dash between clauses; use full stop, comma, colon or brackets. Dashes in numbers, ranges and code stay.
- Copy: straight quotes unless the original uses curly ones. Documents follow their register (document reference).
- Bold for one or two places at most; never bold labels on every bullet.
- No headings in short copy; sentence case, no emoji in headings.

## Meaning guards

While editing keep "vẫn", "chưa", "chỉ", "đã", "mới", "khoảng", "tối đa", "có thể", and the strength of "nên", "cần", "phải"; "có thể giảm" never becomes "giảm"; "sau khi" never becomes "nhờ"; two simultaneous events never become cause and effect.
