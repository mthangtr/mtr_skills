// Shot-local annotations stay separate from the overlapping master timeline.
import { schedule } from './contract.mjs'

export function shotCards(p, starts = schedule(p).starts) {
  const label = (vi, en) => p.locale === 'vi' ? vi : en
  const assets = new Map(p.assets.map(a => [a.id, a]))
  const range = (start, stop) => '[' + start + ', ' + stop + ')'
  return p.shots.map((s, i) => {
    const refs = new Set(s.actors.map(o => o.ref))
    const frames = [0, Math.floor(s.frames / 2), s.frames - 1]
    return [
      '## [' + s.id + '](' + s.id + '.mp4) · ' + s.beat,
      range(starts[i], starts[i] + s.frames) + ' @ ' + p.fps + ' fps · ' + s.frames + ' frames',
      label('Khung dựng thử', 'Proxy frames') + ' · ' +
        [...new Set(frames)].map(n => '[F' + n + '](' + s.id + '-' + n + '.jpg)').join(' · '),
      '**' + s.intent + '**',
      p.direction.look,
      ...Array.from(refs, id => {
        const a = assets.get(id)
        return '- [' + id + '](prompts.md) · ' +
          [a.role, a.source, ...a.locks].filter(Boolean).join(' · ')
      }),
      s.entry + ' → ' + s.action + ' → ' + s.exit,
      label('Chỉ dẫn trong shot, chưa mô phỏng đầy đủ', 'Local direction, partially simulated'),
      ...(s.cues || []).slice().sort((a,b) => a.start - b.start).map(c =>
        '- ' + range(c.start, c.stop) + ' **' + c.ref + '** · ' + c.task + ' → ' + c.visible),
      label('Âm thanh dự kiến', 'Planned audio') + ' · ' + s.sound,
      ...s.titles.map(t => range(t.start, t.stop) + ' “' + t.copy + '”'),
      label('Điểm cắt', 'Edit') + ' · ' + s.cut + ' · ' + label('Chồng hình', 'Overlap') + ' ' + s.overlap + 'f',
    ].join('\n\n')
  }).join('\n\n---\n\n') + '\n'
}
