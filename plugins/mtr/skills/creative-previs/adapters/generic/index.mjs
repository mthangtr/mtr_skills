// Local generation windows differ from master time, especially at dissolves.
export function prompts(plan, provider = {}) {
  const { fps, locale, look, design, shots } = plan
  const vi = locale === 'vi',
    tr = (a, b) => (vi ? b : a)
  const time = (f) => (f / fps).toFixed(3)
  return (
    [
      '# ' + plan.title,
      provider.note,
      ...shots.map((s) => {
        const local = (x) =>
          time(Math.max(0, x.start - s.start)) + '–' + time(Math.min(s.stop, x.stop) - s.start) + ' s'
        const continuous = s.lines.some((l) => l.start < s.start || l.stop > s.stop)
        const image = [
          look,
          s.intent.includes(s.action) ? s.intent : [s.action, s.intent].join(' — '),
          s.camera,
          s.light,
          ...s.locks,
          tr('No added subtitles or lettering.', 'Không tự thêm phụ đề hoặc chữ.'),
        ].join('\n')
        const lines = s.lines.map((l) =>
          [
            local(l),
            l.speaker,
            l.offscreen ? tr('off screen', 'ngoài hình') : tr('on camera', 'trong hình'),
            design.voices?.[l.speaker],
            l.delivery,
            '“' + l.text + '”',
          ]
            .filter(Boolean)
            .join(' · '),
        )
        const cues = s.cues.map((c) => local(c) + ' · ' + c.layer + ' — ' + c.direction)
        const silence = s.silent
        const environment = silence
          ? [tr('Complete silence.', 'Im lặng hoàn toàn.')]
          : [
              design.ambience,
              design.foley,
              design.effects,
              s.sound,
              ...cues,
              design.silence,
              design.mix,
            ].filter(Boolean)
        const performance = s.lines
          .filter((l) => !l.offscreen)
          .map((l) => local(l) + ' · ' + l.speaker + ' · ' + (l.delivery || tr('Speaking', 'Đang nói')))
        const blocked = provider.limit && s.stop - s.start > provider.limit * fps
        const paired = (title, enabled, body) =>
          ['### ' + title, provider.setting?.(enabled), image, ...body].filter(Boolean).join('\n\n')
        return [
          '## ' + s.id + ' · ' + time(s.stop - s.start) + ' s',
          blocked ? tr('Split this shot before generation.', 'Chia cảnh trước khi tạo video.') : null,
          paired(
            tr('Picture only • separate sound', 'Chỉ hình • làm âm thanh riêng'),
            false,
            performance,
          ),
          continuous
            ? tr(
                'Dialogue crosses a cut. Record once across the edit.',
                'Thoại qua điểm cắt. Thu một lần xuyên suốt hai cảnh.',
              )
            : null,
          !continuous && !silence
            ? paired(tr('Native audio', 'Âm thanh đồng bộ'), true, [
                ...environment,
                ...(lines.length ? lines : [tr('No speech.', 'Không thoại.')]),
                design.music,
              ])
            : null,
          !silence
            ? paired(tr('Hybrid • effects only', 'Kết hợp • chỉ âm hiện trường'), true, [
                ...performance,
                design.ambience,
                design.foley,
                design.effects,
                design.silence,
                ...s.cues
                  .filter((c) => !['music', 'mix'].includes(c.layer))
                  .map((c) => local(c) + ' · ' + c.direction),
                tr('No voices or score.', 'Không giọng nói, không nhạc.'),
              ])
            : null,
          '### ' +
            tr(
              'Audio post • use master timing in screenplay',
              'Hậu kỳ âm thanh • dùng mốc toàn phim trong kịch bản',
            ),
          ...environment,
          ...(continuous ? [] : lines),
          silence ? null : design.music,
        ]
          .filter(Boolean)
          .join('\n\n')
      }),
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  )
}
