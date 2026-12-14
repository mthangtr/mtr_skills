import assert from 'node:assert/strict'
import fs from 'node:fs'
import { compile, visualKey } from '../../plugins/mtr/skills/creative-previs/scripts/timeline.mjs'
const read = (name) =>
  JSON.parse(fs.readFileSync(new URL('examples/' + name + '/film.json', import.meta.url)))
for (const [name, i] of [
  ['kieu-cuoi', 7],
  ['redline', 50],
]) {
  const a = read(name),
    b = structuredClone(a),
    orig = compile(a)
  if (b.beats) {
    b.beats.S01 += 1.2
    b.beats.S59 -= 1.2
  } else {
    b.project.shots[0].frames += 12
    b.project.shots.at(-1).frames -= 12
    b.project.shots.at(-1).cues[0].stop -= 12
  }
  const c = compile(b)
  assert.equal(c.timeline.starts[i] - orig.timeline.starts[i], 12)
  assert.notEqual(visualKey(orig, i), visualKey(c, i))
  assert.equal(c.project.total, orig.project.total)
  if (name === 'kieu-cuoi') {
    const swap = structuredClone(a)
    swap.lines[1].speaker = 'Ha'
    assert.notEqual(visualKey(orig, 1), visualKey(compile(swap), 1))
    const no = compile({ ...a, subtitles: false })
    assert.equal(no.project.shots[1].titles.length, 0)
    assert.deepEqual(no.timeline.lines, orig.timeline.lines)
    assert.equal(c.timeline.events.press - orig.timeline.events.press, 12)
  } else {
    assert.equal(orig.timeline.events.finish, 1140)
    assert.equal(c.timeline.events.finish, 1152)
  }
  console.log(name, 'OK', orig.project.total)
}
import { reviewPage } from '../../plugins/mtr/skills/creative-previs/scripts/review.mjs'
for (const name of ['kieu-cuoi', 'redline']) {
  const job = compile(read(name))
  const page = reviewPage(job.project, job.timeline.starts, job.timeline)
  assert.match(page, /src="master.mp4"/)
  assert.match(page, /Storyboard/)
}
import { loadProject } from '../../plugins/mtr/skills/creative-previs/scripts/project.mjs'
import { fileURLToPath } from 'node:url'
const at = (name) => fileURLToPath(new URL('examples/' + name + '/film.json', import.meta.url))
for (const name of ['kieu-cuoi', 'redline']) {
  assert.throws(() => loadProject(at(name)), /trust-scene/)
  const doc = read(name)
  assert.throws(
    () => compile({ ...doc, events: { ...doc.events, a: { after: 'b' }, b: { after: 'a' } } }),
    /cycle/,
  )
  assert.throws(() => compile({ ...doc, events: { ...doc.events, bad: { shot: 'X' } } }), /outside shot/)
  assert.throws(() => compile({ ...doc, markers: { absent: 'missing' } }), /unknown event/)
  assert.throws(() => compile({ ...doc, scene: { ...doc.scene, module: '../bad.mjs' } }), /pattern/)
  const cosmetic = structuredClone(doc)
  cosmetic.project.shots[0].cut = 'A different note'
  assert.equal(visualKey(compile(doc), 0), visualKey(compile(cosmetic), 0))
  const s = structuredClone(doc)
  s.project.shots[0].camera.from[0] += 0.1
  assert.notEqual(visualKey(compile(doc), 0), visualKey(compile(s), 0))
  assert.equal(visualKey(compile(doc), 1), visualKey(compile(s), 1))
}
const film = read('kieu-cuoi')
const delayed = structuredClone(film)
delayed.events.press.frame += 2
const t = compile(delayed).timeline
assert.equal(t.events.release, 533)
assert.equal(t.tracks.find((a) => a.type === 'click').start, 528)
assert.throws(() => compile({ ...film, lines: [film.lines[0], film.lines[0]] }), /overlapping/)
assert.throws(
  () => compile({ ...film, lines: [{ ...film.lines[0], speaker: 'caller' }] }),
  /speaker absent/,
)
const race = read('redline')
race.bpm = 137
assert.throws(() => compile(race), /locked/)
race.project.total = Math.round((144 * 24 * 60) / 137)
assert.equal(compile(race).timeline.total, race.project.total)
console.log('OK timing, event DAG, actor identity, beat drift, metadata, scene trust and UI')
