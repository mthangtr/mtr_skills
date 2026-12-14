import fs from 'node:fs'
import { prompts } from '../adapters/generic/index.mjs'
import { seedance } from '../adapters/seedance-2.5/index.mjs'

export function handoff({ project: p, source, timeline: t }) {
  const { fps, title, locale } = p
  const vi = locale === 'vi',
    tr = (a, b) => (vi ? b : a)
  const { cues, ...design } = source.soundDesign || {}
  const lines = t.lines.map(({ samples, envelope, take, ...line }) => line)
  const shots = p.shots.map((s, i) => {
    const start = t.starts[i],
      stop = start + s.frames
    const intersects = (x) => x.start < stop && x.stop > start
    const { from, to, look, endLook, fov } = s.camera
    const localLines = lines.filter(intersects)

    const delta = to.map((n, j) => n - from[j])
    const size = Math.hypot(...from.map((v, j) => v - look[j])) * Math.tan((fov * Math.PI) / 360) * 2
    const distance = (a, b) => Math.hypot(...a.map((n, j) => n - b[j]))
    const change = distance(to, endLook) - distance(from, look)
    const view =
      size < 1
        ? tr('Tight detail', 'Cận chi tiết')
        : size < 3
          ? tr('Close framing', 'Khung gần')
          : tr('Wide framing', 'Khung rộng')
    const move =
      Math.hypot(...delta) < 0.01
        ? distance(look, endLook) < 0.01
          ? tr('Fixed camera', 'Máy cố định')
          : tr('Pan or tilt to follow the action', 'Xoay máy theo hành động')
        : change < -0.05
          ? tr('Push closer', 'Tiến gần')
          : change > 0.05
            ? tr('Pull away', 'Lùi ra')
            : tr('Track with the subject', 'Bám theo chủ thể')
    return {
      id: s.id,
      start,
      stop,
      action: s.action,
      intent: s.intent,
      camera: view + '. ' + move + '.',
      light:
        tr('Key light', 'Ánh sáng chính') +
        ' ' +
        s.light.key +
        ', ' +
        tr('sky', 'trời') +
        ' ' +
        s.light.sky +
        '.',
      locks: p.assets
        .filter((a) => s.actors.some((o) => o.ref === a.id))
        .map((a) => [a.id, a.role, ...a.locks].join(' · ')),
      silent: t.soundCues.some((c) => c.layer === 'silence' && c.start <= start && c.stop >= stop),
      sound: localLines.some((l) => s.sound.includes(l.text)) ? '' : s.sound,
      lines: localLines,
      cues: t.soundCues.filter(intersects),
    }
  })
  return { title, locale, fps, look: p.direction.look, design, lines, shots }
}
export function exportPrompts(job, dir) {
  const plan = handoff(job),
    { title, fps, locale, design, shots, lines } = plan
  const tr = (a, b) => (locale === 'vi' ? b : a)
  const range = (x) => (x.start / fps).toFixed(3) + '–' + (x.stop / fps).toFixed(3) + ' s'
  const layers = {
    ambience: 'Không gian',
    foley: 'Âm động tác',
    effects: 'Hiệu ứng',
    music: 'Nhạc',
    mix: 'Phối âm',
    silence: 'Khoảng lặng',
  }
  const script = [
    '# ' + title,
    job.project.direction.concept,
    tr(
      'Master seconds. Dialogue windows are maximum lengths.',
      'Mốc giây toàn phim. Khung thoại là thời lượng tối đa.',
    ),
    ...Object.entries(design.voices || {}).map(([id, v]) => id + ' — ' + v),
    ...Object.entries(layers)
      .filter(([k]) => design[k])
      .map(([k, v]) => tr(k, v) + ' — ' + design[k]),
    ...shots.flatMap((s, i) => [
      '## ' + s.id + ' · ' + range(s),
      s.action,
      s.sound,
      ...lines
        .filter((l) => l.start >= s.start && l.start < (shots[i + 1]?.start ?? s.stop))
        .map((l) =>
          [
            range(l),
            l.speaker,
            l.offscreen ? tr('off screen', 'ngoài hình') : tr('on screen', 'trong hình'),
            '“' + l.text + '”',
            l.delivery,
          ]
            .filter(Boolean)
            .join(' · '),
        ),
      ...s.cues.map((c) => range(c) + ' · ' + tr(c.layer, layers[c.layer]) + ' — ' + c.direction),
    ]),
  ]
  for (const [name, body] of Object.entries({
    'screenplay.md': script.filter(Boolean).join('\n\n'),
    'sound-direction.json': JSON.stringify(plan, null, 2),
    'generic.md': prompts(plan),
    'seedance-2.5.md': seedance(plan),
  }))
    fs.writeFileSync(dir + '/' + name, body + '\n', { flag: 'wx' })
}
