import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import Ajv from 'ajv'
export const root = fileURLToPath(new URL('../', import.meta.url))
export const hash = (value) =>
  createHash('sha256')
    .update(Buffer.isBuffer(value) ? value : JSON.stringify(value))
    .digest('hex')
const object = (properties, required = Object.keys(properties)) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})
const list = (items, minItems = 0, maxItems = 1000) => ({ type: 'array', items, minItems, maxItems })
const num = (minimum = -1000, maximum = 1000) => ({ type: 'number', minimum, maximum })
const int = (minimum, maximum) => ({ ...num(minimum, maximum), type: 'integer' })
const text = { type: 'string', minLength: 1, pattern: '\\S' },
  id = { type: 'string', pattern: '^[a-zA-Z][a-zA-Z0-9_-]{0,63}$' }
const rgb = { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' }
const xyz = list(num(), 3, 3),
  point = list(num(0, 1), 2, 2)
const actor = object(
  {
    ref: id,
    from: xyz,
    to: xyz,
    turn: num(),
    endTurn: num(),
    handOf: id,
    arm: { enum: ['left', 'right'] },
    startGesture: num(-2, 2),
    gesture: num(-2, 2),
    startPitch: num(-1, 1),
    pitch: num(-1, 1),
    startGaze: num(-2, 2),
    gaze: num(-2, 2),
    scale: num(0.001, 100),
  },
  ['ref', 'from', 'to'],
)
const cue = object(
  {
    copy: text,
    start: int(0, 99999),
    stop: int(1, 99999),
    at: point,
    from: point,
    size: num(0.005, 0.3),
    ink: rgb,
    fade: int(0, 999),
    font: { enum: ['serif', 'sans-serif', 'monospace'] },
    tracking: num(0, 1),
  },
  ['copy', 'start', 'stop', 'at', 'size', 'ink', 'fade'],
)
const shot = object({
  id,
  beat: text,
  intent: text,
  action: text,
  cut: text,
  entry: text,
  exit: text,
  frames: int(2, 99999),
  overlap: int(0, 9999),
  camera: object({ from: xyz, to: xyz, look: xyz, endLook: xyz, fov: num(2, 130), settle: num(0.05, 1) }),
  light: object({ sky: rgb, horizon: rgb, key: rgb, strength: num(0, 6), sweep: list(num(-5, 5), 2, 2) }),
  actors: list(actor),
  titles: list(cue),
  sound: text,
})
// Optional annotations guide the performance review without changing proxy geometry.
shot.properties.cues = list(object({
  ref: id, start: int(0, 99998), stop: int(1, 99999), task: text, visible: text,
}))
const asset = object(
  {
    id,
    kind: { enum: ['bottle', 'slab', 'person', 'box', 'orb', 'column', 'ring', 'disc'] },
    color: rgb,
    locks: list(text),
    role: text,
    prompt: text,
    source: text,
    mark: text,
    descriptor: text,
  },
  ['id', 'kind', 'color', 'locks'],
)
export const schema = object({
  version: { const: 1 },
  id,
  title: text,
  profile: id,
  brief: text,
  audience: text,
  message: text,
  response: text,
  platform: text,
  claims: list(text),
  assumptions: list(text),
  missing: list(text),
  fps: int(1, 60),
  width: { ...int(64, 4096), multipleOf: 2 },
  height: { ...int(64, 4096), multipleOf: 2 },
  total: int(2, 99999),
  direction: object({
    status: { enum: ['approved', 'delegated', 'pending'] },
    owner: text,
    concept: text,
    alternatives: list(text),
    arc: text,
    look: text,
  }),
  details: { type: 'object' },
  assets: list(asset),
  shots: list(shot, 1),
})
schema.properties.locale = { enum: ['vi', 'en'] }
const ajv = new Ajv({ allErrors: true })
const check = ajv.compile(schema)
const requireThat = (ok, msg) => {
  if (!ok) throw Error(msg)
}
export function catalog(dir = root + 'profiles') {
  const map = Object.create(null)
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!f.isDirectory()) continue
    const file = dir + '/' + f.name + '/'
    try {
      const p = JSON.parse(fs.readFileSync(file + 'profile.json'))
      requireThat(
        /^[a-z][a-z0-9-]+$/.test(p.id) && p.id === f.name && p.api === 1 && p.version && p.trigger,
        'incompatible profile',
      )
      requireThat(
        p.requires.every((x) => ['geometry', 'pose', 'titles'].includes(x)) &&
          p.modules.every((x) => /^[a-z-]+$/.test(x) && fs.existsSync(root + 'references/' + x + '.md')),
        'missing module or capability',
      )
      const guide = fs.readFileSync(file + 'direction.md', 'utf8')
      map[p.id] = { ...p, guide, verify: ajv.compile(p.details) }
    } catch (e) {
      console.error('Isolated profile', f.name, e.message)
    }
  }
  return map
}
export function schedule(p) {
  let total = 0
  const starts = p.shots.map((s) => {
    const f = total
    total += s.frames - s.overlap
    return f
  })
  return { starts, total }
}
export function validate(p, profiles = catalog(), planning = false) {
  requireThat(check(p), ajv.errorsText(check.errors))
  const profile = profiles[p.profile]
  requireThat(profile, 'unknown or incompatible profile ' + p.profile)
  requireThat(profile.verify(p.details), ajv.errorsText(profile.verify.errors))
  if (!planning)
    requireThat(
      p.direction.status !== 'pending' && !p.missing.length,
      'direction pending or unresolved blockers',
    )
  for (const group of [p.shots, p.assets])
    requireThat(new Set(group.map((x) => x.id.toLowerCase())).size === group.length, 'duplicate ID')
  for (const a of p.assets) {
    requireThat(!!a.prompt !== !!a.source, 'supply one prompt or source for ' + a.id)
    if (a.prompt) for (const lock of a.locks) requireThat(a.prompt.includes(lock), 'missing lock ' + lock)
    requireThat(
      p.shots.some((s) => s.actors.some((o) => o.ref === a.id)),
      'unused ' + a.id,
    )
  }
  for (const [i, s] of p.shots.entries()) {
    const prev = p.shots[i - 1],
      next = p.shots[i + 1]
    requireThat(s.id.toLowerCase() !== 'animatic', 'reserved shot ID')
    for (const [k, a] of s.actors.entries())
      if (a.handOf) {
        requireThat(
          p.assets.some((m) => m.id === a.handOf && m.kind === 'person') &&
            s.actors.filter((x) => x.ref === a.handOf).length === 1 &&
            s.actors.slice(0, k).some((x) => x.ref === a.handOf && !x.handOf),
          'invalid hand anchor ' + s.id,
        )
      }
    for (const c of s.cues || []) {
      requireThat(s.actors.some((o) => o.ref === c.ref), 'cue target absent in ' + s.id)
      requireThat(c.start < c.stop && c.stop <= s.frames, 'cue timing in ' + s.id)
    }
    for (const c of s.titles)
      for (const [, y] of [c.at, c.from || c.at])
        requireThat(Math.min(y, 1 - y) >= 0.6 * c.size, 'vertical crop ' + s.id)
    // Minimize squared XZ distance between the two moving camera points.
    const d = [0, 2].map((j) => s.camera.from[j] - s.camera.look[j])
    const v = [0, 2].map((j, k) => s.camera.to[j] - s.camera.endLook[j] - d[k])
    const t = Math.max(0, Math.min(1, -(d[0] * v[0] + d[1] * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1)))
    requireThat(
      Math.hypot(d[0] + t * v[0], d[1] + t * v[1]) > 0.0001,
      'camera crosses vertical axis ' + s.id,
    )
    if (prev) requireThat(s.entry === prev.exit, 'boundary ' + prev.id + ' to ' + s.id)
    requireThat(
      (prev?.overlap || 0) + s.overlap < s.frames && (!s.overlap || s.overlap < next?.frames),
      'invalid overlap ' + s.id,
    )
    for (const o of s.actors)
      requireThat(
        p.assets.some((a) => a.id === o.ref),
        'missing asset ' + o.ref,
      )
    requireThat(s.titles.length || s.actors.length, 'empty shot ' + s.id)
    for (const t of s.titles)
      requireThat(
        t.stop <= s.frames && t.stop - t.start > 2 * t.fade,
        'title timing requires stop <= frames and stop - start > 2 * fade in ' + s.id,
      )
    for (const [a, b] of [
      ['from', 'look'],
      ['to', 'endLook'],
    ])
      requireThat(hash(s.camera[a]) !== hash(s.camera[b]), 'degenerate camera ' + s.id)
  }
  const time = schedule(p)
  requireThat(time.total === p.total, 'timeline computes ' + time.total + ' frames vs locked ' + p.total)
  return time
}
export function key(p, i) {
  const { cues, ...s } = p.shots[i],
    assets = p.assets
      .filter((a) => s.actors.some((o) => o.ref === a.id))
      .map(({ prompt, source, locks, role, ...look }) => look)
  return hash([
    p.width,
    p.height,
    p.fps,
    s,
    assets,
    fs.readFileSync(root + 'scripts/stage.js', 'utf8'),
    fs.readFileSync(root + 'package-lock.json', 'utf8'),
  ])
}
