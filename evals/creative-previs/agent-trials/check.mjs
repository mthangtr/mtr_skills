import fs from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { scaffold } from '../../../plugins/mtr/skills/creative-previs/scripts/scaffold.mjs'
import { compile } from '../../../plugins/mtr/skills/creative-previs/scripts/timeline.mjs'
import { root } from '../../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
const out = process.argv[2]
fs.mkdirSync(out)
for (const client of ['codex', 'claude']) {
  for (const phase of ['before', 'after']) {
    const patches = JSON.parse(fs.readFileSync(new URL(client + '-' + phase + '.json', import.meta.url)))
    assert.equal(patches.length, 3)
    for (const [i, patch] of patches.entries()) {
      const d = join(out, client + '-' + phase + '-' + i)
      scaffold(i === 2 ? 'brand-film' : 'narrative-film', d)
      const file = d + '/film.json',
        src = JSON.parse(fs.readFileSync(file))
      const p = src.project
      p.missing = []
      p.direction.status = 'delegated'
      p.assets[0].kind = 'person'
      p.assets.push({ id: 'prop', kind: 'box', source: 'Proxy', locks: [], color: '#33aabb' })
      const s = p.shots[0]
      s.frames = 72
      s.actors[0].from = [-0.4, 0, 0]
      s.actors[0].to = [-0.4, 0, 0]
      s.actors.push({ ref: 'prop', from: [0.5, 1, 0], to: [0.5, 1, 0], scale: 0.48 })
      p.shots.push({ ...s, id: 'B' })
      p.total = 144
      p.width = 480
      p.height = 270
      Object.assign(src, patch)
      if (phase === 'before' && i === 1) {
        assert.throws(() => compile(src), /additionalProperties/)
        console.log(client, 'baseline tempo rejected')
        continue
      }
      const { timeline: t, project: q } = compile(src)
      assert.deepEqual(t.starts, [0, 72])
      if (i === 0) {
        assert.deepEqual(
          t.lines.map((l) => l.start),
          [12, 60],
        )
        assert(t.lines[1].offscreen)
        assert(q.shots.every((s) => !s.titles.length))
      } else if (i === 1) {
        assert.deepEqual(
          t.grid.map((g) => g.bpm),
          [120, 180],
        )
        assert.equal(t.tracks[0].type, 'beat')
        assert.equal(src.framing.A.preset, 'side')
      } else {
        assert.equal(t.lines[0].start, 4)
        assert.equal(t.overlays[0].start, 80)
        assert.equal(t.tracks[0].start, 80)
        assert.equal(src.framing.B.preset, 'hero')
      }
      assert.equal(t.events[Object.keys(t.markers)[0]], [60, 72, 80][i])
      if (phase === 'after') {
        fs.writeFileSync(file, JSON.stringify(src))
        for (const args of [
          ['render', file, d + '/cut'],
          ['verify', d + '/cut'],
        ])
          execFileSync(process.execPath, [root + 'scripts/previs.mjs', ...args])
        console.log(client, 'rendered and verified', i)
      }
    }
  }
}
