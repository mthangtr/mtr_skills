# Document patterns: registers, shapes, invariants

Load in step 3 for reports, proposals, guidelines, SOPs, technical docs and research text. Register and invariant rules distilled from [kkhanh-kas/humanizer-VietAcademic](https://github.com/kkhanh-kas/humanizer-VietAcademic) (MIT). The language reference still applies; where this file names a register rule, it wins for documents.

## Registers

Pick one from the document type and hold it start to end.

| Register | For | Pronouns | Spoken particles | Typography |
|---|---|---|---|---|
| **Academic** (học thuật) | Thesis, journal paper, research proposal, literature review | *chúng tôi, tác giả, nhóm nghiên cứu*, or omit the subject; never *bạn*, never *nó* for a thing | None | Curved quotes `“ ”`, decimal comma `94,7%`, thousands with a full stop `187.700`; no semicolons in prose: a full stop or a comma with *nhưng, còn, trong khi* |
| **Technical** (kỹ thuật) | README, API doc, RFC, setup guide, release notes | Neutral; *bạn* only inside direct steps | None | Code, commands, paths, identifiers and config untouched; decimal and quote style follow the doc set |
| **Workplace** (công việc) | Status report, proposal, internal guideline, SOP, work email | Hierarchical (*anh/chị/em*, *Ban Giám đốc*, *quý đối tác*), never flattened to *bạn* | None | Follow the team's existing documents; dates `18/6/2026` |

When editing, keep the document's existing typography consistent; when translating into Vietnamese, use the register's. Dates are day/month/year (`18/6/2026`), never month-first and never English month names.

## Shapes

The reader looks for one thing first. Put it first. In Humanize mode and in translation, a shape only reorders and rephrases what the source says: purpose, scope, order, consequences, deadlines and promises the source does not state stay out, and go to the questions if the reader needs them.

- **Report** (tuần, tháng, dự án, sự cố): the conclusion and its numbers in the first two sentences, with the gap worked out from the source's figures ("Quý 3 đạt 4,2 tỷ đồng, bằng 84% kế hoạch 5 tỷ, hụt 800 triệu"; "khách mới giảm từ 310 xuống 268"), then the reasons the data supports, then the decision or help needed from the reader, with a date, said once. One table beats a paragraph of numbers; a cell with no data is "–", never a status the source does not give ("không đặt", "chưa có"). An unknown cause is written as unknown, with the check already under way if the source names one. The writer promises nothing the source does not ("em sẽ báo ngay").
- **Proposal**: the request (what, how much, by when) first, then the problem with its evidence, the option chosen and the ones rejected with the reason, risks, the decision asked of the reader.
- **Guideline / SOP**: the title, then who it is for and when it applies, in the words of the source or the brief (when both are silent, the steps start right after the title), then numbered steps, each opening with a short bold name the eye can find ("**Kiểm tra nhiệt độ.**"), one action per step, imperative verb first ("Tắt nguồn máy trước khi thay hộp mực"), then exceptions and who to contact. Each step carries exactly the rule the source gives it, with the source's own "phải", "cần" or "không được".
- **Policy announcement** (email to staff about a rule), in Humanize mode too: one sentence on what changes and from when, then the rules as a short bulleted list, one rule per bullet with its number, deadline or exception, then who to ask.
- **Technical doc**: what it does and for whom, prerequisites, the steps or the reference, then errors and fixes. A step the user types is a code block, copied exactly.
- **Research text**: claim, evidence, citation, in that order inside the paragraph. Results already obtained are reported in past or plain present ("Mô hình đạt 94,7%"), not with *sẽ*. Limitations are stated where they apply, not saved for a closing paragraph of praise. A literature review paragraph ends on what the cited findings show together, no wider than they are: an unsupported closing ("là xu hướng tất yếu") becomes the synthesis of the paragraph's own figures ("Như vậy, phần lớn doanh nghiệp đã thử phần mềm kế toán đám mây, nhưng số dùng lâu dài còn ít"). Mandatory thesis headings (CHƯƠNG, KẾT LUẬN, TÀI LIỆU THAM KHẢO, HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN) stay; only the filler inside them goes.

## Invariants

These never change in a rewrite or translation:

- Obligation and permission words: "cần" stays "cần", "phải" stays "phải", "nên" stays "nên"; "cần có phê duyệt" never becomes "chỉ được nhận khi có phê duyệt".
- Author names in citations exactly as the source spells them: "Tran et al. (2023)" becomes "Tran và cộng sự (2023)", never "Trần".
- Every fact of a translated source. Its frames and feeling words go, its facts stay: "We are proud to unveil the GiaoNhanh SDK, which empowers you to effortlessly add shipping to your store." becomes "GiaoNhanh SDK giúp thêm tính năng giao hàng vào cửa hàng."; "It is worth noting that the findings could indicate..." becomes "Kết quả này có thể cho thấy...". Headings keep their meaning ("Bắt đầu", not "Bắt đầu nhanh").

- Citation tags and their position: `[1]`, `[3-5]`, `(Lê và cộng sự, 2022)`, `(Smith et al., 2023)`.
- Numbers, units, ranges, p-values, sample sizes, equations and LaTeX.
- Code blocks, inline code, commands, file paths, endpoints, field and variable names, version numbers.
- Quoted text and the names of laws, standards and documents (`Thông tư 89/2026/TT-BGDĐT`).
- The strength of every cited claim, both ways: a source's "có thể", "bước đầu", "trong phạm vi mẫu" stay, and a source's firm finding gains no "có thể". A finding never gets stronger or weaker in a rewrite or translation.

## Document slop and its fix

| Slop | Fix |
|---|---|
| "có ý nghĩa lý luận và thực tiễn to lớn", "đặt nền móng vững chắc", "góp phần quan trọng vào sự phát triển" | State the contribution as a fact: what was built, measured or found. |
| "Trong bối cảnh cuộc Cách mạng công nghiệp 4.0..." as an opener | Open on the topic the opener introduced, stated plainly ("Phần mềm kế toán đám mây đang được các doanh nghiệp nhỏ thử nghiệm" only with a citation; otherwise just name the topic: "Bài này xét việc doanh nghiệp nhỏ dùng phần mềm kế toán đám mây"). The opener's era and trend talk goes; its topic stays. |
| "tiến hành thực hiện việc phân tích", "thực hiện việc đánh giá" | "phân tích", "đánh giá". |
| "được ... bởi" | Agent first ("Nhóm nghiên cứu thu thập dữ liệu"), or "do ..." when the agent must be named. |
| Chained *của* ("kết quả của việc đánh giá của nhóm") | Rebuild the phrase: "kết quả nhóm đánh giá". |
| *các/những* before mass nouns ("các dữ liệu", "những thông tin") | "dữ liệu", "thông tin". |
| A run of clipped one-clause sentences | Join clauses that depend on each other with *nên, do đó, nhờ đó, trong khi, khi, mà*. |
| One sentence stacking three or four claims | Split where a new claim starts. |
| A bold mini-heading on every bullet, title case in headings | Plain sentences; sentence case. |
| "Tóm lại," closing paragraph restating the document | End on the decision, the next step or the limitation. |
| Status-report fog ("đang được triển khai tích cực", "cơ bản hoàn thành") | The percentage, the date, what is left. |
| A field-mismatched term ("y văn" outside medicine, "trạng thái nghệ thuật" for state of the art) | The word that field uses: "tài liệu", "các nghiên cứu trước", "mức tiên tiến hiện nay". |

Text translated from Chinese adds its own tells: modifiers left before the noun, helper verbs (*tiến hành*, *thực hiện*) from 进行/实现, and false friends (*thủ đoạn* for 手段 means "phương pháp", *phương tiện* for 方便 means "thuận tiện").

## Do not flag

These are normal formal Vietnamese, not AI tells:

- Long sentences of 25 to 45 syllables joined by *nhờ đó, qua đó, trong khi, đồng thời*, as long as they carry one line of reasoning.
- Sino-Vietnamese terms for concepts ("khả năng xác minh", "tính khả thi"). Plain words still win for verbs and connectives (*nhưng*, not *song*).
- *thì* in a condition or topic frame ("Nếu mẫu quá nhỏ thì kết quả không ổn định").
- Subject ellipsis across sentences ("Qua đó, giảm sự phụ thuộc vào bên trung gian.").
- *được* on its own ("Cấu hình được lưu tự động"); only the *được ... bởi* pair is a calque.
- Established English terms (*blockchain, API, deadline, self-attention*) and a gloss at first use: "cơ chế tự chú ý (self-attention)".
- Figure, table and citation callouts in brackets: `(Hình 2.1)`, `(Bảng 3.4)`, `(n = 30)`.
