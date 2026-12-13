#!/usr/bin/env node
import { catalog, validate, schema, hash } from './contract.mjs'
import { render, withPlayer, read, probe } from './render.mjs'
import fs from 'node:fs'
const [cmd, file, out, prior] = process.argv.slice(2)
if (['check', 'render', 'verify', 'board'].includes(cmd) && !file) throw Error('Supply the input path')
if (['board', 'render'].includes(cmd) && !out) throw Error('Supply a fresh output directory')
if (cmd === 'list') for (const p of Object.values(catalog())) console.log(p.id, p.trigger, p.modules)
else if (cmd === 'schema') console.log(JSON.stringify(schema, null, 2))
else if (cmd === 'check') console.log(validate(read(file), catalog(), true))
else if (cmd === 'render') await render(read(file), out, prior)
else if (cmd === 'board') {
  const p = read(file)
  validate(p)
  fs.mkdirSync(out)
  await withPlayer(p, out + '/preview.html', async (frame) => {
    for (const [i, s] of p.shots.entries())
      for (const n of [0, Math.floor(s.frames / 2), s.frames - 1])
        fs.writeFileSync(out + '/' + s.id + '-' + n + '.jpg', await frame(i, n))
  })
} else if (cmd === 'verify') {
  const manifest = read(file + '/manifest.json'),
    p = read(file + '/project.json')
  for (const [path, h] of Object.entries(manifest.files)) {
    if (!/^[a-zA-Z0-9_.-]+$/.test(path) || hash(fs.readFileSync(file + '/' + path)) !== h)
      throw Error('mismatch ' + path)
  }
  validate(p)
  for (const s of p.shots) probe(file + '/' + s.id + '.mp4', p, s.frames)
  console.log(probe(file + '/animatic.mp4', p, p.total))
} else {
  console.log(
    'node scripts/previs.mjs list | schema | check PROJECT | board PROJECT NEW_DIR | render PROJECT NEW_DIR [PRIOR_DIR] | verify DIR',
  )
  process.exitCode = cmd === '--help' ? 0 : 1
}
