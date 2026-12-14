# Sound direction and handoff

Keep the visual cut, story timing and audio production independent. The default deliverable is a silent master, a readable script and a production plan. No recorded voice or model access is required. No automatic API calls.

1. Write the [screenplay](screenplay.md) in the requested language. Keep the exact words in lines. Establish [speaker identities](voice-direction.md), [sound layers](sound-design.md) and [music continuity](music-direction.md). Use soundDesign at the top level of film.json. Choose only layers that serve the brief.
2. Run `node scripts/previs.mjs prompts FILE NEW_DIR` for planning or `render FILE NEW_DIR` for the movie and handoff. Check screenplay.md (master time), sound-direction.json (frames), generic.md and seedance-2.5.md (seconds relative to each clip). Render and board ignore the legacy subtitles field. Keep taglines, title cards and designed text in titles. Never duplicate lines as overlays.
3. Choose one mode per shot. For hybrid work, keep recurring dialogue, VO and the continuous score in post. Generate ambience, contact and synchronized effects with the picture. For native use the full prompt when one short exchange benefits from synchronization. For separate use only the picture block for video and the script and sound notes for post. Keep one take across cuts. Split any long shot to match provider limits before submission. Review words, speaker consistency, visible contact and silence after generation.
4. Neither audio mode in the prompts changes the previs. Only a direct request for a scratch recording permits mix or --with-audio. Only an explicit subtitle request permits --with-subtitles. No paid generation in this skill.

## Example fragment

```json
{
  "events":{"ask":{"shot":"A","frame":4},"gap":{"after":"ask","frame":38}},
  "lines":[{"at":"ask","frames":34,"speaker":"mai","offscreen":true,"text":"Anh nghe thấy chứ?","delivery":"Nói khẽ, ngừng ngắn sau chữ nghe."}],
  "soundDesign":{
    "voices":{"mai":"Giọng nữ miền Trung, gần mic, ít hơi, cuối câu hạ nhẹ."},
    "ambience":"Tiếng quạt xa trong phòng kín.",
    "foley":"Ngón tay lướt lên mép giấy.",
    "effects":"Rơ-le bật khô, ngắn.",
    "music":"Một nốt cello tắt trước câu hỏi.",
    "silence":"Giữ im sau câu hỏi.",
    "mix":"Đặt lời ở giữa, hạ nền khi Mai nói.",
    "cues":[{"at":"gap","frames":6,"layer":"silence","direction":"Cắt mọi lớp âm."}]
  }
}
```

The example assumes at least 48 frames. Existing projects without soundDesign use their existing shot notes. For new work, include direction for each speaker and each line. Add a provider in adapters and register its formatter in prompt-export.mjs. Keep provider flags outside film.json. See [Seedance guide](https://docs.byteplus.com/en/docs/modelark/seedance-2-5-prompt-guide) and [audio flag](https://docs.byteplus.com/en/docs/modelark/list-video-generation-tasks-api).
