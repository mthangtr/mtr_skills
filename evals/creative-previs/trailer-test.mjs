import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { measure, inspect } from '../../plugins/mtr/skills/creative-previs/scripts/inspect.mjs'
import { scaffold } from '../../plugins/mtr/skills/creative-previs/scripts/scaffold.mjs'
import { compile } from '../../plugins/mtr/skills/creative-previs/scripts/timeline.mjs'
import { mix } from '../../plugins/mtr/skills/creative-previs/scripts/audio.mjs'
const project = JSON.parse(fs.readFileSync(new URL('cases/narrative-film.json', import.meta.url)))
const dir = fs.mkdtempSync(join(os.tmpdir(), 'trailer-test-'))
try {
  const path = join(dir, 'nested', 'project')
  scaffold('narrative-film', path)
  assert.throws(() => scaffold('narrative-film', path), /EEXIST/)
  const sample = {
    fps: 2,
    total: 6,
    shots: [
      { id: 'A', frames: 4, overlap: 1 },
      { id: 'B', frames: 3, overlap: 0 },
    ],
  }
  const bytes = Buffer.concat([0, 0, 0, 80, 120, 160].map((x) => Buffer.alloc(64 * 36, x)))
  const [a, b] = measure(bytes, sample)
  assert.equal(a.nearBlackSec, 1.5)
  assert.equal(a.lowMotionSec, 1)
  assert.equal(b.meanFrameDelta, 40)
  assert.equal(b.start, 3)
  assert.throws(() => measure(bytes.subarray(1), sample), /frame count/)
  fs.writeFileSync(join(dir, 'project.json'), JSON.stringify(project))
  for (const type of ['drone', 'riser']) {
    const job = compile({
      version: 2,
      project,
      events: { start: { shot: project.shots[0].id }, stop: { after: 'start', frame: 48 } },
      audio: [{ type, at: 'start', end: 'stop', hz: 94 }],
    })
    mix(job, dir)
    const wav = join(dir, 'mix.wav')
    const samples = execFileSync('ffmpeg', ['-v', 'error', '-i', wav, '-ac', '1', '-f', 's16le', '-'])
    const second = (n) => samples.subarray(n * 96000, (n + 1) * 96000)
    assert(second(1).some((x) => x))
    assert(!samples.subarray(192000).some((x) => x))
    if (type === 'riser') {
      const energy = (buf) =>
        new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2).reduce((x, y) => x + y * y, 0)
      assert(energy(second(1)) > 4 * energy(second(0)))
    }
    fs.unlinkSync(wav)
  }
  const id = project.shots[0].id
  const sound = compile({
    version: 2,
    project,
    events: { start: { shot: id, frame: 6 } },
    views: { [id]: 'fly' },
    audio: [
      { type: 'engine', at: 'start', seconds: 0.5, hz: 75 },
      { type: 'note', gain: 0, at: 'start', seconds: 0.123 },
    ],
  })
  assert.deepEqual(
    sound.timeline.tracks.map((t) => t.stop),
    [18, 9],
  )
  mix(sound, dir)
  const pcm = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-i',
    join(dir, 'mix.wav'),
    '-ac',
    '1',
    '-f',
    's16le',
    '-',
  ])
  assert(!pcm.subarray(0, 24000).some((x) => x))
  assert(pcm.subarray(24000, 72000).some((x) => x))
  assert(!pcm.subarray(72000).some((x) => x))
  for (const audio of [false, true]) {
    execFileSync('ffmpeg', [
      '-y',
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=black:s=128x72:r=' + project.fps,
      ...(audio ? ['-f', 'lavfi', '-i', 'sine=frequency=330'] : []),
      '-t',
      String(project.total / project.fps),
      join(dir, 'master.mp4'),
    ])
    const jpg = join(dir, 'sheet-' + audio + '.jpg')
    const report = inspect(dir, jpg)
    assert.equal(fs.readFileSync(jpg).readUInt16BE(), 0xffd8)
    if (!audio) assert.throws(() => inspect(dir, jpg), /EEXIST/)
    assert(report.shots.every((s) => s.nearBlackSec === s.seconds))
    if (audio) assert(Number.isFinite(Number(report.audio.integratedLUFS)))
    else assert.equal(report.audio, null)
  }
  console.log(
    'OK nested init, no overwrite, overlapped cuts, motion, black, sustained audio, silent and voiced inspection',
  )
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}

import { kit } from '../../plugins/mtr/skills/creative-previs/scripts/modules/rigs.js'
const mixValue = (a, b, t) => a + (b - a) * t
const rigs = kit({ mix: mixValue, lerp: (a, b, t) => a.map((x, i) => mixValue(x, b[i], t)) })
const parent = rigs.group({ add() {} })
const pose = rigs.standing(parent, { color: '#ddaa44' })
const body = parent.children[0]
const o = {
  from: [0, 0, 0],
  to: [1, 0, 0],
  scale: 0.7,
  arm: 'right',
  gesture: 1.4,
  pitch: 0.3,
  gaze: -0.2,
}
const snapshot = () => body.children.map((m) => [...m.position, ...m.quaternion, ...m.scale])
pose({ o, q: 1 })
const end = snapshot()
assert.equal(body.scale.x, 0.7)
assert.equal(body.children[0].rotation.x, 0.3)
assert.equal(body.children[0].rotation.y, -0.2)
pose({ o: { ...o, gesture: 0 }, q: 1 })
assert.notDeepEqual(snapshot(), end)
pose({ o, q: 0, reach: 0.8, contact: [0, 1, 0.3] })
pose({ o, q: 1 })
assert.deepEqual(snapshot(), end)
pose({})
assert(!body.visible)
console.log('OK standing proxy motion, head pose, scale and seek reset')
