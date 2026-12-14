import { cameras, resolveCamera } from './modules/coverage.mjs'
// The authoring document stays editable. The resolved v1 payload is an engine input.
import { schedule, hash, key, validate, catalog } from './contract.mjs'
import Ajv from 'ajv'
const ok = (cond, msg) => {
  if (!cond) throw Error(msg)
}
const id = { type: 'string', pattern: '^[a-zA-Z][a-zA-Z0-9_-]{0,63}$' }
const text = { type: 'string', pattern: '\\S' }
const integer = { type: 'integer' },
  positive = { type: 'integer', minimum: 1 }
const obj = (properties, required = Object.keys(properties)) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})
const list = (items) => ({ type: 'array', items })
const map = (additionalProperties) => ({ type: 'object', propertyNames: id, additionalProperties })
const file = { type: 'string', pattern: '^[A-Za-z0-9_-]+[.][a-z0-9]+$' }
const anchor = obj({ shot: id, frame: integer, after: id, beat: { type: 'number', minimum: 0 } }, [])
const audio = obj(
  {
    at: id,
    type: {
      enum: ['drone', 'riser', 'note', 'click', 'air', 'rush', 'kick', 'engine', 'file', 'room', 'beat'],
    },
    gain: { type: 'number', minimum: 0, maximum: 2 },
    end: id,
    offset: integer,
    hz: { type: 'number', exclusiveMinimum: 0 },
    seconds: { type: 'number', exclusiveMinimum: 0, maximum: 300 },
    file,
    pan: { type: 'number', minimum: -1, maximum: 1 },
  },
  ['at', 'type'],
)
const line = obj(
  {
    at: id,
    speaker: id,
    text,
    delivery: text,
    frames: positive,
    offscreen: { type: 'boolean' },
    take: file,
  },
  ['at', 'speaker', 'text', 'frames'],
)
const vec = { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 }
const framing = obj(
  {
    target: id,
    preset: { enum: Object.keys(cameras) },
    over: id,
    height: { type: 'number' },
    offset: vec,
    endOffset: vec,
    settle: { type: 'number' },
    fov: { type: 'number' },
  },
  ['target', 'preset'],
)
export const spec = obj(
  {
    version: { const: 2 },
    project: { type: 'object' },
    events: map(anchor),
    beats: map({ type: 'number', exclusiveMinimum: 0 }),
    framing: map(framing),
    bpm: { type: 'number', minimum: 1, maximum: 600 },
    views: map(id),
    scene: obj(
      {
        id,
        api: { const: 1 },
        module: file,
        requires: list(id),
        schema: { type: 'string', pattern: '^[A-Za-z0-9_-]+[.]schema[.]json$' },
        params: { type: 'object' },
        textures: map(file),
      },
      ['id', 'api', 'module', 'params'],
    ),
    soundDesign: obj(
      {
        voices: map(text),
        ambience: text,
        foley: text,
        effects: text,
        music: text,
        silence: text,
        mix: text,
        cues: list(
          obj({
            at: id,
            frames: positive,
            layer: { enum: ['ambience', 'foley', 'effects', 'music', 'silence', 'mix'] },
            direction: text,
          }),
        ),
      },
      [],
    ),
    subtitles: { type: 'boolean' },
    lines: list(line),
    voices: map(
      obj({ name: text, rate: positive, pitch: { type: 'number', minimum: 0.5, maximum: 2 } }, ['name']),
    ),
    audio: list(audio),
    overlays: list(
      obj(
        {
          at: id,
          frames: positive,
          type: { enum: ['flash', 'caption', 'vignette', 'title'] },
          text,
          ink: text,
        },
        ['type', 'at'],
      ),
    ),
    markers: map(text),
    tempo: map({ type: 'number', minimum: 1, maximum: 600 }),
  },
  ['version', 'project'],
)
const check = new Ajv({ allErrors: true }).compile(spec)
export function compile(doc, planning = false, subtitles = false) {
  const project = structuredClone(doc.version === 2 ? doc.project : doc)
  if (doc.version !== 2) {
    validate(project, catalog(), planning)
    return { project }
  }
  ok(check(doc), JSON.stringify(check.errors))
  const { shots, fps } = project
  ok(Array.isArray(shots) && shots.length && Number.isInteger(fps) && fps > 0, 'missing shots or fps')
  const shotIndex = new Map(shots.map((s, i) => [s.id, i]))
  for (const group of [doc.beats, doc.views, doc.tempo, doc.framing])
    for (const k of Object.keys(group || {})) ok(shotIndex.has(k), 'unknown shot ' + k)
  let bpm = doc.bpm,
    elapsed = 0,
    beats = 0
  const grid = []
  for (const s of shots) {
    if (doc.framing?.[s.id]) s.camera = resolveCamera(s, doc.framing[s.id])
    bpm = doc.tempo?.[s.id] ?? bpm
    if (doc.beats) {
      const count = doc.beats[s.id]
      ok(bpm && count && !s.overlap, 'beat sequence requires bpm, positive counts and cuts')
      grid.push({ frame: elapsed, beat: beats, bpm })
      const next = elapsed + (count * fps * 60) / bpm
      s.frames = Math.round(next) - Math.round(elapsed)
      elapsed = next
      beats += count
    }
  }
  if (doc.tempo && !doc.beats) throw Error('tempo changes require beats')
  if (!grid.length && bpm) grid.push({ frame: 0, beat: 0, bpm })
  const { starts, total } = schedule(project)
  const events = Object.create(null),
    active = new Set()
  function resolve(name) {
    if (Object.hasOwn(events, name)) return events[name]
    const a = doc.events?.[name]
    ok(a && Object.hasOwn(doc.events, name), 'unknown event ' + name)
    ok(!active.has(name), 'event cycle ' + name)
    active.add(name)
    ok(
      [a.shot, a.after, a.beat].filter((x) => x !== undefined).length === 1,
      'one anchor per event ' + name,
    )
    let f = a.frame ?? 0
    if (a.shot) {
      const i = shotIndex.get(a.shot)
      ok(i !== undefined && f >= 0 && f < shots[i].frames, 'event outside shot ' + name)
      f += starts[i]
    } else if (a.after) f += resolve(a.after)
    else {
      const g = grid.findLast((g) => g.beat <= a.beat)
      ok(g, 'beat requires BPM')
      f += Math.round(g.frame + ((a.beat - g.beat) * fps * 60) / g.bpm)
    }
    ok(f >= 0 && f < total, 'event outside timeline ' + name)
    active.delete(name)
    return (events[name] = f)
  }
  for (const k of Object.keys(doc.events || {})) resolve(k)
  for (const name of doc.scene?.requires || []) resolve(name)
  for (const k of Object.keys(doc.markers || {})) resolve(k)
  const span = (a) => {
    const start = resolve(a.at) + (a.offset || 0),
      stop = a.end ? resolve(a.end) : a.frames ? start + a.frames : total
    ok(start >= 0 && stop <= total && stop > start, 'range ' + a.at)
    return { ...a, start, stop }
  }
  const lines = (doc.lines || []).map(span).sort((a, b) => a.start - b.start)
  const design = doc.soundDesign
  const soundCues = (design?.cues || []).map(span).sort((a, b) => a.start - b.start)
  if (design)
    for (const l of lines) {
      ok(Object.hasOwn(design.voices || {}, l.speaker), 'missing voice direction ' + l.speaker)
      ok(l.delivery, 'missing delivery ' + l.at)
      ok(
        !soundCues.some((c) => c.layer === 'silence' && c.start < l.stop && l.start < c.stop),
        'dialogue overlaps silence ' + l.at,
      )
    }
  const overlays = (doc.overlays || []).map(span).map((o) => ({ ...o, frames: o.stop - o.start }))
  for (const o of overlays)
    if (['caption', 'title'].includes(o.type))
      ok(o.text && o.text.split('|').length <= 2, 'overlay text')
  const tracks = (doc.audio || []).map(span)
  for (const t of tracks) {
    const seconds =
      t.seconds ?? (['note', 'kick', 'air', 'click', 'rush'].includes(t.type) ? 0.42 : null)
    if (seconds !== null) t.stop = Math.min(t.stop, t.start + Math.ceil(seconds * fps))
    ok((t.type === 'file') === !!t.file, 'audio file mismatch')
    if (t.type === 'beat') ok(grid.length, 'beat track requires bpm')
  }
  const last = new Map()
  for (const l of lines) {
    ok(l.start >= (last.get(l.speaker) ?? 0), 'overlapping lines ' + l.speaker)
    last.set(l.speaker, l.stop)
    const i = starts.findLastIndex((f) => f <= l.start)
    ok(
      l.offscreen ||
        shots[i].actors.some(
          (a) =>
            a.ref === l.speaker && project.assets.some((m) => m.id === a.ref && m.kind === 'person'),
        ),
      'speaker absent ' + l.speaker,
    )
    if (!l.offscreen)
      for (const [j, shot] of shots.entries())
        if (starts[j] > l.start && starts[j] < l.stop)
          ok(
            shot.actors.some((a) => a.ref === l.speaker),
            'speaker absent after cut ' + l.speaker,
          )
    if (subtitles)
      for (const [j, s] of shots.entries()) {
        const a = Math.max(l.start - starts[j], 0),
          b = Math.min(l.stop - starts[j], s.frames)
        if (a < b)
          s.titles.push({
            copy: l.text,
            start: a,
            stop: b,
            at: [0.5, 0.91],
            size: 0.052,
            ink: '#fff4d9',
            fade: 0,
          })
      }
  }
  validate(project, catalog(), planning)
  return {
    project,
    source: doc,
    timeline: {
      starts,
      total,
      fps,
      events,
      lines,
      tracks,
      soundCues,
      overlays,
      grid,
      views: doc.views || {},
      markers: doc.markers || {},
    },
  }
}
export function visualKey(job, i) {
  const { project: p, timeline: t, source } = job
  if (!t) return key(p, i)
  const s = p.shots[i],
    start = t.starts[i]
  // Extensions see resolved state only. Account for global time, speakers and all event dependencies.
  const { cues, cut, beat, intent, entry, exit, action, sound, ...image } = s
  return hash([
    p.width,
    p.height,
    p.fps,
    start,
    image,
    p.assets.map(({ role, prompt, source, locks, ...a }) => a),
    t.views[s.id],
    t.events,
    t.lines
      .filter((l) => l.stop > start && l.start < start + s.frames)
      .map(({ start, stop, speaker, offscreen, envelope }) => [
        start,
        stop,
        speaker,
        offscreen,
        envelope,
      ]),
    t.overlays.filter((o) => o.stop > start && o.start < start + s.frames),
    source.scene,
  ])
}
