import assert from 'node:assert/strict'
import fs from 'node:fs'
import { join } from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { compile } from '../../../plugins/mtr/skills/creative-previs/scripts/timeline.mjs'
import { root } from '../../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
const dir = fs.mkdtempSync(join(os.tmpdir(), 'sound-trials-'))
const read = (f) => JSON.parse(fs.readFileSync(f))
const run = (...args) =>
  execFileSync(process.execPath, [root + 'scripts/previs.mjs', ...args], {
    encoding: 'utf8',
    stdio: 'pipe',
  })
try {
  execFileSync(process.execPath, [fileURLToPath(new URL('build.mjs', import.meta.url)), dir])
  let shots = 0,
    lines = 0
  for (const { name } of read(new URL('../trailers/program.json', import.meta.url))) {
    const folder = join(dir, name),
      file = join(folder, 'film.json'),
      doc = read(file)
    run('prompts', file, folder + '/plan')
    const data = read(folder + '/plan/sound-direction.json')
    const script = fs.readFileSync(folder + '/plan/screenplay.md', 'utf8')
    const provider = fs.readFileSync(folder + '/plan/seedance-2.5.md', 'utf8')
    shots += data.shots.length
    lines += data.lines.length
    assert.match(provider, /generate_audio=false/)
    assert.match(provider, /generate_audio=true/)
    for (const l of data.lines) {
      assert.equal(script.split('“' + l.text + '”').length, 2)
      assert(provider.includes(l.delivery))
      assert(provider.includes(data.design.voices[l.speaker]))
    }
    if (name === 'memory') assert(data.shots.find((s) => s.id === 'pause').silent)
    if (name === 'orbit') {
      const bad = structuredClone(doc)
      delete bad.lines[0].delivery
      assert.throws(() => compile(bad), /delivery/)
      doc.soundDesign.cues.push({ at: doc.lines[0].at, frames: 4, layer: 'silence', direction: 'Mute' })
      assert.throws(() => compile(doc), /silence/)
    }
  }
  assert.equal(shots, 87)
  assert.equal(lines, 17)
  const p = read(new URL('../cases/narrative-film.json', import.meta.url))
  const d = {
    version: 2,
    project: p,
    subtitles: true,
    events: { start: { shot: p.shots[0].id } },
    lines: [
      {
        at: 'start',
        speaker: 'off',
        offscreen: true,
        text: 'Đợi tôi.',
        frames: 18,
        take: 'missing.wav',
      },
    ],
    audio: [{ type: 'file', file: 'missing.wav', at: 'start' }],
  }
  const file = join(dir, 'film.json'),
    write = () => fs.writeFileSync(file, JSON.stringify(d))
  write()
  const silent = dir + '/silent',
    voiced = dir + '/voiced',
    again = dir + '/again'
  run('render', file, silent)
  run('verify', silent)
  assert.equal(read(silent + '/manifest.json').master.audio, false)
  assert.deepEqual(read(silent + '/project.json').shots[0].titles, p.shots[0].titles)
  assert(!fs.existsSync(silent + '/mix.wav'))
  assert.throws(() => run('mix', file, dir + '/missing'), /missing.wav/)
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=340:duration=0.4',
    dir + '/missing.wav',
  ])
  run('render', file, voiced, silent, '--with-audio', '--with-subtitles')
  run('verify', voiced)
  assert(read(voiced + '/manifest.json').master.audio)
  assert.equal(read(voiced + '/project.json').shots[0].titles.length, p.shots[0].titles.length + 1)
  run('render', file, again, voiced)
  run('verify', again)
  assert(!fs.existsSync(again + '/mix.wav'))
  assert(!fs.existsSync(again + '/missing.wav'))
  assert.deepEqual(fs.readFileSync(silent + '/master.mp4'), fs.readFileSync(again + '/master.mp4'))
  console.log(
    'PASS',
    shots,
    'shots',
    lines,
    'lines, voice and silence validation, silent → voiced + subtitles → silent, no audio cache leak',
  )
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}
