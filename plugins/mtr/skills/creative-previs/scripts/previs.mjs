#!/usr/bin/env node
import { catalog, validate, schema, hash, root } from './contract.mjs'
import { render, withPlayer, read, probe } from './render.mjs'
import { loadProject } from './project.mjs'
import { spec, compile } from './timeline.mjs'
import { checkMaster, mix } from './audio.mjs'
import fs from 'node:fs'
const args = process.argv.slice(2),
  trust = args.includes('--trust-scene')
const audio = args.includes('--with-audio'),
  subtitles = args.includes('--with-subtitles')
const [cmd, file, out, prior] = args.filter(
  (x) => !['--trust-scene', '--with-audio', '--with-subtitles'].includes(x),
)
if (audio && !['board', 'render'].includes(cmd)) throw Error('--with-audio is for board or render')
if (subtitles && !['board', 'render', 'compile', 'check'].includes(cmd))
  throw Error('unexpected --with-subtitles')
if (cmd === 'list') for (const p of Object.values(catalog())) console.log(p.id, p.trigger, p.modules)
else if (cmd === 'schema') console.log(JSON.stringify(file === 'v2' ? spec : schema, null, 2))
else if (cmd === 'init') {
  const { scaffold } = await import('./scaffold.mjs')
  scaffold(file, out)
} else if (cmd === 'module') {
  if (!file || fs.existsSync(file + '/scene.mjs'))
    throw Error('module PROJECT_DIR (fresh scene.mjs only)')
  fs.copyFileSync(root + 'templates/scene.mjs', file + '/scene.mjs', fs.constants.COPYFILE_EXCL)
} else if (cmd === 'prompts') {
  const { exportPrompts } = await import('./prompt-export.mjs')
  const job = compile(read(file), true)
  if (!job.timeline || !out) throw Error('prompts FILM.json NEW_DIR')
  fs.mkdirSync(out)
  exportPrompts(job, out)
} else if (cmd === 'mix') {
  // Read local assets without executing a scene or launching a browser.
  const job = loadProject(file, { planning: true, audio: true })
  validate(job.project)
  if (!job.timeline || !(job.timeline.tracks.length || job.timeline.lines.length))
    throw Error('Supply a v2 film with audio tracks or dialogue')
  if (!out) throw Error('Supply a fresh directory')
  fs.mkdirSync(out)
  mix(job, out)
  fs.writeFileSync(out + '/timeline.json', JSON.stringify(job.timeline, null, 2))
} else if (cmd === 'inspect') {
  const { inspect } = await import('./inspect.mjs')
  console.log(JSON.stringify(inspect(file, out), null, 2))
} else if (cmd === 'verify') {
  const m = read(file + '/manifest.json'),
    p = read(file + '/project.json')
  for (const [path, h] of Object.entries(m.files)) {
    if (!/^[a-zA-Z0-9_.-]+$/.test(path) || hash(fs.readFileSync(file + '/' + path)) !== h)
      throw Error('mismatch ' + path)
  }
  validate(p)
  if (hash(p) !== m.project) throw Error('project mismatch')
  for (const s of p.shots) probe(file + '/' + s.id + '.mp4', p, s.frames)
  if (m.master) {
    if (
      !['master.mp4', 'film.json', 'timeline.json', 'index.html'].every((f) => Object.hasOwn(m.files, f))
    )
      throw Error('incomplete manifest')
    for (const [f, h] of Object.entries(m.dependencies))
      if (m.files[f] !== h) throw Error('dependency mismatch ' + f)
    const source = read(file + '/film.json')
    const job = compile(source, false, m.options?.subtitles ?? source.subtitles !== false)
    if (m.options) {
      if (m.options.audio !== m.master.audio) throw Error('audio policy mismatch')
      for (const name of ['screenplay.md', 'sound-direction.json', 'generic.md', 'seedance-2.5.md'])
        if (!m.files[name]) throw Error('missing handoff ' + name)
    }
    if (hash(job.project) !== m.project || !m.files['master.mp4']) throw Error('source mismatch')
    console.log(checkMaster(file + '/master.mp4', p, m.master.audio))
  }
  console.log(probe(file + '/animatic.mp4', p, p.total))
} else if (['check', 'board', 'render', 'compile'].includes(cmd)) {
  const job = loadProject(file, {
    trust,
    audio,
    subtitles,
    planning: cmd === 'check' || cmd === 'compile',
  })
  if (audio && (!job.timeline || !(job.timeline.lines.length || job.timeline.tracks.length)))
    throw Error('--with-audio needs a v2 project with dialogue or audio tracks')
  const p = job.project
  if (cmd === 'check') console.log(validate(p, catalog(), true))
  else if (cmd === 'compile')
    console.log(JSON.stringify({ project: p, timeline: job.timeline }, null, 2))
  else if (!out) throw Error('Supply a fresh directory')
  else if (cmd === 'render') await render(p, out, prior, catalog(), job, { audio, subtitles })
  else {
    fs.mkdirSync(out)
    if (audio) mix(job, out)
    await withPlayer(
      p,
      out + '/preview.html',
      async (frame) => {
        for (const [i, s] of p.shots.entries()) {
          const mid = Math.floor(s.frames / 2)
          for (const n of [0, mid, s.frames - 1])
            fs.writeFileSync(out + '/' + s.id + '-' + n + '.jpg', await frame(i, n))
          if (job.module) {
            await frame((i + 1) % p.shots.length, 0)
            const first = fs.readFileSync(out + '/' + s.id + '-' + mid + '.jpg')
            if (!first.equals(await frame(i, mid)))
              throw Error(
                'Non-deterministic seek ' +
                  s.id +
                  ' at local frame ' +
                  mid +
                  '. Reset transforms, visibility and random state in sample().',
              )
          }
        }
      },
      job,
    )
  }
} else {
  console.log(
    'previs.mjs list | schema [v2] | init PROFILE NEW_DIR | module PROJECT_DIR | check PROJECT | compile PROJECT | prompts FILM.json NEW_DIR | mix PROJECT NEW_DIR | board PROJECT NEW_DIR [--with-audio] [--with-subtitles] | render PROJECT NEW_DIR [PRIOR_DIR] [--with-audio] [--with-subtitles] | verify DIR | inspect DIR [NEW_SHEET.jpg]',
  )
  process.exitCode = cmd === '--help' ? 0 : 1
}
