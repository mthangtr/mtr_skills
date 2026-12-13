// Integration fixtures exercise the actual render path. No model or human scores.
import { strict as assert } from 'node:assert'
import * as fs from 'node:fs'
import { join, resolve } from 'node:path'
import {
  root,
  catalog,
  validate,
  hash,
} from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
import { render, read, write } from '../../plugins/mtr/skills/creative-previs/scripts/render.mjs'
const out = resolve(
  process.argv[2] || 'evals/creative-previs/runs',
  new Date().toISOString().replace(/:/g, '-'),
)
fs.mkdirSync(out, { recursive: true })
console.log(out)
const base = read(root + 'examples/soir.json')
const definitions = {
  'narrative-film': [
    ['The gift', 'A passes the last light to B', 'orb'],
    ['The return', 'B gives back the key', 'box'],
    ['The promise', 'A offers a ring to B', 'ring'],
  ],
  'brand-film': [
    ['Gather', 'Two arcs meet as one', 'ring'],
    ['Ember', 'A warm light finds a partner', 'orb'],
    ['Fold', 'Two pieces make shelter', 'box'],
  ],
  'product-commercial': [
    ['Soir', 'Keep the original bottle shape', 'bottle'],
    ['Lune', 'Keep a white label during a dissolve', 'bottle'],
    ['Aube', 'Maintain the dark cap through a cool reveal', 'bottle'],
  ],
  ugc: [
    ['Bóng nhỏ', 'Đưa bóng lên', 'orb'],
    ['Một khối', 'Nhìn cạnh này', 'box'],
    ['Vòng tròn', 'Xoay cổ tay', 'ring'],
  ],
  'motion-graphics': [
    ['Điểm sáng', 'Lên cao', 'disc'],
    ['Chậm lại', 'Dừng một chút', 'box'],
    ['Đường về nhà', 'Trở về', 'ring'],
  ],
}
function make(profile, index) {
  const [name, idea, kind] = definitions[profile][index]
  const p = structuredClone(base)
  Object.assign(p, {
    profile,
    width: 270,
    height: 480,
    fps: 12,
    id: 'case' + index,
    title: name,
    brief: idea,
    message: idea,
    response: 'Recall ' + name,
    audience: 'Reviewers',
    assumptions: ['Silent proxies'],
  })
  if (profile === 'product-commercial') {
    p.assets[0].mark = name.toUpperCase()
    p.assets[0].prompt = p.assets[0].prompt.replace('SOIR', name)
    p.shots[3].titles[0].copy = name.toUpperCase()
    if (index === 2) for (const s of p.shots) s.light.horizon = '#99aacc'
    p.shots.forEach((s) => (s.frames /= 2))
    p.shots[3].titles.forEach((t) => {
      t.stop = 36
      t.fade = 6
    })
    if (index === 1) p.shots[1].overlap = 6
    p.total = index === 1 ? 174 : 180
    return p
  }
  const ugc = profile === 'ugc',
    story = profile === 'narrative-film',
    brand = profile === 'brand-film'
  const person = ugc || story
  p.direction = {
    ...base.direction,
    concept: idea,
    alternatives: [],
    arc: 'expect → resolve',
    look: 'Copper and indigo',
  }
  p.details = story
    ? {
        want: 'Pass the keepsake',
        obstacle: 'Deciding to let go',
        turn: idea,
        consequence: 'Object changes hands',
      }
    : ugc
      ? { hook: name, demonstration: idea, close: 'Thử nhé', safeArea: 'middle 80%' }
      : brand
        ? { value: 'Together', motif: kind, payoff: name }
        : { hierarchy: name, rhythm: 'Rise and hold', readingWindow: 'Hold for 18 frames' }
  const shape = (id, kind, color) => ({ id, kind, color, source: 'procedural', locks: [color] })
  p.assets = [shape('hero', kind, '#ffcd63')]
  if (person) p.assets.push(shape('A', 'person', '#304584'))
  if (story) p.assets.push(shape('B', 'person', '#782736'))
  const obj = (ref, from, to = from, scale = 1) => ({ ref, from, to, scale })
  const title = (copy, y) => ({
    copy,
    at: [0.5, y],
    from: [0.5, y + 0.045],
    size: 0.051,
    ink: '#ffeed8',
    fade: 5,
    start: 0,
    stop: 24,
  })
  const v = index === 1 ? -1 : 1
  p.shots = [0, 1].map((i) => {
    const entry = i ? 'arrived' : 'begin',
      exit = i ? 'end' : 'arrived'
    const actors = [],
      titles = []
    if (story) {
      for (const side of [-1, 1]) {
        const giving = side === -v
        const resting = giving ? 0.23 : 0.04
        actors.push({
          ...obj(side === -1 ? 'A' : 'B', [0.488 * side, 0, 0]),
          turn: (-side * Math.PI) / 2,
          arm: side === -1 ? 'left' : 'right',
          startGesture: i ? 0.88 : resting,
          gesture: i ? (giving ? 0.04 : 0.28) : 0.88,
        })
      }
      actors.push({
        ...obj('hero', [(i ? -1 : 1) * v * 0.025, 0.105, 0], undefined, 0.16),
        handOf: i === (v === 1 ? 0 : 1) ? 'A' : 'B',
      })
    } else if (ugc) {
      actors.push({
        ...obj('A', [0, 0, 0]),
        startGesture: i ? 1.15 : 0.25,
        gesture: i ? 0.9 : 1.15,
        startGaze: i ? -0.12 : 0,
        gaze: i ? 0 : -0.12,
      })
      actors.push({ ...obj('hero', [0, 0.114, 0], undefined, 0.18), handOf: 'A', endTurn: i ? 0.98 : 0 })
      titles.push(title(i ? idea : name, 0.18))
    } else if (brand) {
      for (const side of [-1, 1])
        actors.push(obj('hero', [(i ? 0.256 : 0.48) * side, 1.1, 0], [0.256 * side, 1.1, 0], 0.55))
      if (i) titles.push(title(name, 0.72))
    } else {
      actors.push(obj('hero', [0, i ? 1.35 : 0.25, 0], [0, 1.35, 0], 0.63))
      if (i) titles.push(title(name, 0.65))
    }
    const cam = ugc ? [0, 1.48, 2.28] : [0, 1.13, 4.45],
      look = ugc ? [0, 1.3, 0] : [0, 1.04, 0]
    return {
      id: 'S0' + (i + 1),
      entry,
      exit,
      actors,
      titles,
      intent: idea,
      beat: entry,
      action: idea,
      cut: 'cut at arrival',
      frames: 24,
      overlap: 0,
      sound: ugc ? '0–23 ' + (i ? idea : name) : 'silence',
      camera: { from: cam, to: cam, look, endLook: look, fov: 41, settle: 0.85 },
      light: { sky: '#101225', horizon: '#493044', key: '#ffebcd', sweep: [0, 0], strength: 1 },
    }
  })
  p.total = 48
  return p
}
const results = []
for (const id of Object.keys(definitions)) {
  for (const i of [0, 1, 2]) {
    const p = make(id, i),
      dir = join(out, id + '-' + i)
    validate(p)
    const report = await render(p, dir)
    assert.equal(report.animatic.frames, p.total)
    assert.equal(report.starts.length, p.shots.length)
    const bad = structuredClone(p)
    delete bad.details[Object.keys(p.details)[0]]
    assert.throws(() => validate(bad), /required/)
    results.push({ profile: id, brief: p.brief, frames: p.total, hash: report.animatic.sha256 })
  }
}
const source = join(out, 'product-commercial-0')
const revision = read(source + '/project.json')
revision.shots[1].camera.from[2] -= 0.35
const update = await render(revision, join(out, 'revision'), source)
assert.deepEqual(
  Object.values(update.clips).map((c) => c.reused),
  [true, false, true, true],
)
assert.equal(
  hash(fs.readFileSync(source + '/S02-47.jpg')),
  hash(fs.readFileSync(join(out, 'revision/S02-47.jpg'))),
)
const scratch = join(out, 'test-profiles')
fs.mkdirSync(scratch)
fs.cpSync(root + 'profiles/motion-graphics', scratch + '/extra', { recursive: true })
const path = scratch + '/extra/profile.json'
write(path, { ...read(path), id: 'extra' })
const additional = make('motion-graphics', 0)
additional.profile = 'extra'
await render(additional, join(out, 'extra'), null, catalog(scratch))
write(out + '/results.json', results)
console.log('PASS', results.length, 'fixtures plus surgical edit and added profile')
