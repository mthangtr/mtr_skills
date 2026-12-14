// Reproduce the three original stale-cache cases at full size without modifying the sources.
import { loadProject } from '../../plugins/mtr/skills/creative-previs/scripts/project.mjs'
import { compile, visualKey } from '../../plugins/mtr/skills/creative-previs/scripts/timeline.mjs'
import { withPlayer } from '../../plugins/mtr/skills/creative-previs/scripts/render.mjs'
import { hash } from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const tmp = mkdtempSync(tmpdir() + '/previs-probe-')
try {
  for (const [name, i, n] of [
    ['kieu-cuoi', 7, 22],
    ['redline', 50, 20],
    ['kieu-cuoi', 1, 25],
  ]) {
    const job = loadProject(fileURLToPath(new URL('examples/' + name + '/film.json', import.meta.url)), {
      trust: true,
    })
    const src = structuredClone(job.source)
    if (i === 1) src.lines[i].speaker = 'Ha'
    else if (src.beats) {
      src.beats.S01 += 1.2
      src.beats.S59 -= 1.2
    } else {
      src.project.shots[0].frames += 12
      src.project.shots.at(-1).frames -= 12
      src.project.shots.at(-1).cues[0].stop -= 12
    }
    const pairs = []
    for (const a of [job, { ...job, ...compile(src) }]) {
      await withPlayer(
        a.project,
        tmp + '/preview.html',
        async (frame) => {
          const key = visualKey(a, i),
            image = hash(await frame(i, n))
          await frame(0, 0)
          assert.equal(hash(await frame(i, n)), image)
          pairs.push({ key: key.slice(0, 12), image: image.slice(0, 12) })
        },
        a,
      )
    }
    assert.notEqual(pairs[0].key, pairs[1].key)
    if (src.beats) {
      // Race start and finish shift together. Check the anchor independently as well.
      assert.equal(pairs[0].image, pairs[1].image)
      src.events.finish.frame += 6
      const shifted = { ...job, ...compile(src) }
      await withPlayer(
        shifted.project,
        tmp + '/preview.html',
        async (frame) => {
          const key = visualKey(shifted, i).slice(0, 12),
            image = hash(await frame(i, n)).slice(0, 12)
          assert.notEqual(image, pairs[1].image)
          assert.notEqual(key, pairs[1].key)
          pairs.push({ key, image })
        },
        shifted,
      )
    } else assert.notEqual(pairs[0].image, pairs[1].image)
    console.log(name, job.project.shots[i].id, pairs)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
