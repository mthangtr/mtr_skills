#!/usr/bin/env node
import { catalog, validate, schema, hash, root } from './contract.mjs'
import { render, withPlayer, read, probe } from './render.mjs'
import { loadProject } from './project.mjs'
import { spec, compile } from './timeline.mjs'
import { checkMaster } from './audio.mjs'
import fs from 'node:fs'
const args = process.argv.slice(2),
  trust = args.includes('--trust-scene')
const [cmd, file, out, prior] = args.filter((x) => x !== '--trust-scene')
if (cmd === 'list') for (const p of Object.values(catalog())) console.log(p.id, p.trigger, p.modules)
else if (cmd === 'schema') console.log(JSON.stringify(file === 'v2' ? spec : schema, null, 2))
else if (cmd === 'init') {
  const { scaffold } = await import('./scaffold.mjs')
  scaffold(file, out)
} else if (cmd === 'module') {
  if (!file || fs.existsSync(file + '/scene.mjs'))
    throw Error('module PROJECT_DIR (fresh scene.mjs only)')
  fs.copyFileSync(root + 'templates/scene.mjs', file + '/scene.mjs', fs.constants.COPYFILE_EXCL)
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
    const job = compile(read(file + '/film.json'))
    if (hash(job.project) !== m.project || !m.files['master.mp4']) throw Error('source mismatch')
    console.log(checkMaster(file + '/master.mp4', p, m.master.audio))
  }
  console.log(probe(file + '/animatic.mp4', p, p.total))
} else if (['check', 'board', 'render', 'compile'].includes(cmd)) {
  const job = loadProject(file, { trust, planning: cmd === 'check' || cmd === 'compile' })
  const p = job.project
  if (cmd === 'check') console.log(validate(p, catalog(), true))
  else if (cmd === 'compile') console.log(JSON.stringify({ project: p, timeline: job.timeline }, null, 2))
  else if (!out) throw Error('Supply a fresh directory')
  else if (cmd === 'render') await render(p, out, prior, catalog(), job)
  else {
    fs.mkdirSync(out)
    await withPlayer(
      p,
      out + '/preview.html',
      async (frame) => {
        for (const [i, s] of p.shots.entries())
          for (const n of [0, Math.floor(s.frames / 2), s.frames - 1])
            fs.writeFileSync(out + '/' + s.id + '-' + n + '.jpg', await frame(i, n))
      },
      job,
    )
  }
} else {
  console.log(
    'previs.mjs list | schema [v2] | init PROFILE NEW_DIR | module PROJECT_DIR | check PROJECT | compile PROJECT | board PROJECT NEW_DIR | render PROJECT NEW_DIR [PRIOR_DIR] | verify DIR',
  )
  process.exitCode = cmd === '--help' ? 0 : 1
}
