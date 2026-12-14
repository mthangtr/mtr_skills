import fs from 'node:fs'
import { resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import Ajv from 'ajv'
import { hash } from './contract.mjs'
import { compile } from './timeline.mjs'
export function loadProject(
  file,
  { trust = false, planning = false, audio = false, subtitles = false } = {},
) {
  const doc = JSON.parse(fs.readFileSync(file))
  const job = compile(doc, planning, subtitles)
  if (!job.timeline) return job
  const folder = fs.realpathSync(dirname(file)),
    files = new Map()
  function local(name) {
    const path = fs.realpathSync(resolve(folder, name))
    if (dirname(path) !== folder || !fs.statSync(path).isFile())
      throw Error('not a project file ' + name)
    files.set(name, path)
    return path
  }
  const scene = doc.scene
  if (scene) {
    if (!trust && !planning)
      throw Error('Read local module first. Pass --trust-scene only for reviewed project code.')
    if (!scene.module.endsWith('.mjs')) throw Error('expected a scene .mjs')
    if (scene.schema) {
      if (!scene.schema.endsWith('.schema.json')) throw Error('expected *.schema.json')
      const ajv = new Ajv({ allErrors: true })
      const validate = ajv.compile(JSON.parse(fs.readFileSync(local(scene.schema))))
      if (!validate(scene.params)) throw Error('scene params ' + ajv.errorsText(validate.errors))
    }
    job.module = local(scene.module)
    job.config = { params: scene.params, textures: {} }
    for (const [k, v] of Object.entries(scene.textures || {})) {
      const file = local(v)
      if (!/\.(webp|jpg|png)$/.test(v)) throw Error('texture format')
      if (!planning)
        job.config.textures[k] = execFileSync(
          'ffmpeg',
          [
            '-v',
            'error',
            '-protocol_whitelist',
            'file',
            '-i',
            file,
            '-frames:v',
            '1',
            '-vf',
            'scale=384:960',
            '-pix_fmt',
            'rgba',
            '-f',
            'rawvideo',
            '-',
          ],
          { maxBuffer: 3e6 },
        ).toString('base64')
    }
  }
  if (audio)
    for (const item of [...job.timeline.lines, ...job.timeline.tracks])
      if (item.take || item.file) local(item.take || item.file)
  job.files = files
  job.dependencies = Object.fromEntries(
    [...files].map(([name, path]) => [name, hash(fs.readFileSync(path))]),
  )
  return job
}
