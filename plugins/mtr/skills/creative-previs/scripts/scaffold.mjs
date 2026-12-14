// Generate an intentionally pending project. Never reuse a prior film's locks.
import fs from 'node:fs'
import { dirname } from 'node:path'
import { catalog } from './contract.mjs'
export function scaffold(profile, dir) {
  const spec = catalog()[profile]
  if (!spec || !dir) throw Error('init PROFILE NEW_DIR')
  const person = spec.requires.includes('pose')
  const assets = [
    {
      id: 'lead',
      kind: person ? 'person' : 'box',
      role: 'Blocking',
      color: '#d46c38',
      locks: [],
      source: 'Geometry proxy',
    },
  ]
  const at = [0, person ? 0 : 0.8, 0],
    eye = [0, person ? 1.22 : 0.8, 0]
  const shot = {
    id: 'A',
    frames: 48,
    beat: 'Opening',
    intent: 'TBD',
    action: 'Hold',
    entry: 'At rest',
    exit: 'At rest',
    cut: 'End on hold',
    overlap: 0,
    camera: { from: [0, 1.5, 4], to: [0, 1.5, 4], look: eye, endLook: eye, fov: 35, settle: 1 },
    light: { sky: '#243046', horizon: '#af6745', key: '#fff0db', strength: 1.25, sweep: [0, 0] },
    actors: [{ ref: 'lead', from: at, to: at }],
    titles: [],
    sound: 'Silence',
  }
  const project = {
    version: 1,
    id: 'draft',
    locale: 'en',
    profile,
    title: 'Draft',
    brief: 'TBD',
    audience: 'TBD',
    message: 'TBD',
    response: 'TBD',
    platform: 'Landscape',
    assumptions: [],
    claims: [],
    missing: ['Complete direction and replace placeholders'],
    width: 960,
    height: 540,
    fps: 24,
    total: 48,
    direction: {
      status: 'pending',
      owner: 'TBD',
      concept: 'TBD',
      alternatives: [],
      arc: 'TBD',
      look: 'TBD',
    },
    details: Object.fromEntries(spec.details.required.map((k) => [k, 'TBD'])),
    assets,
    shots: [shot],
  }
  fs.mkdirSync(dirname(dir), { recursive: true })
  fs.mkdirSync(dir)
  fs.writeFileSync(
    dir + '/film.json',
    JSON.stringify(
      {
        version: 2,
        project,
        events: { start: { shot: 'A' } },
        markers: { start: 'Opening' },
        lines: [],
        soundDesign: { voices: {}, cues: [] },
        overlays: [],
      },
      null,
      2,
    ) + '\n',
  )
}
