// Run node evals/creative-previs/check.mjs from the repository root.
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, writeFileSync, cpSync } from 'node:fs'
import { tmpdir } from 'node:os'
import {
  validate,
  catalog,
  key,
  schedule,
  root,
} from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
const read = (file) => JSON.parse(readFileSync(file))
const p = read(root + '/examples/soir.json')
const profiles = catalog()
assert.deepEqual(Object.keys(profiles).sort(), [
  'brand-film',
  'motion-graphics',
  'narrative-film',
  'product-commercial',
  'ugc',
])
assert.equal(validate(p).total, 360)
assert.deepEqual(schedule(p).starts, [0, 72, 168, 288])
function broken(edit, match) {
  const wrong = structuredClone(p)
  edit(wrong)
  assert.throws(() => validate(wrong), match)
}
broken((x) => (x.shots[1].overlap = 12), /348/)
broken((x) => (x.shots[0].id = '../X'), /pattern/)
broken((x) => (x.shots[1].id = 'S01'), /duplicate/)
broken((x) => (x.shots[0].actors[0].ref = 'missing'), /missing/)
broken((x) => (x.shots[1].entry = 'flip'), /boundary/)
broken((x) => (x.assets[0].prompt = ''), /shorter|prompt/)
broken((x) => (x.assets[0].prompt = 'gold'), /lock/)
broken((x) => (x.direction.status = 'pending'), /direction/)
broken((x) => (x.shots[0].frames = 1.5), /integer/)
broken((x) => (x.shots[0].camera.from = [0]), /items/)
broken((x) => (x.shots[0].camera.from = x.shots[0].camera.look), /camera/)
broken((x) => (x.shots[1].overlap = 999), /overlap/)
broken((x) => (x.profile = 'saas'), /profile/)
broken((x) => (x.shots[0].actors[0].unknown = true), /additional/)
broken((x) => (x.details = {}), /required/)
const change = structuredClone(p)
change.shots[1].camera.from[2] += 0.05
assert.deepEqual(
  p.shots.map((s, i) => key(p, i) === key(change, i)),
  [true, false, true, true],
)
const dir = mkdtempSync(tmpdir() + '/previs-')
cpSync(root + '/profiles/product-commercial', dir + '/fixture', { recursive: true })
const path = dir + '/fixture/profile.json',
  extra = read(path)
extra.id = 'fixture'
writeFileSync(path, JSON.stringify(extra))
assert.equal(validate({ ...p, profile: 'fixture' }, catalog(dir)).total, 360)
extra.api = 99
writeFileSync(path, JSON.stringify(extra))
assert.throws(() => validate({ ...p, profile: 'fixture' }, catalog(dir)), /profile/)
broken((x) => (x.shots[0].actors[0].handOf = 'missing'), /hand anchor/)
broken((x) => (x.shots[0].id = 'animatic'), /reserved/)
broken((x) => (x.shots[3].titles[0].at[1] = 0), /vertical crop/)
broken((x) => (x.shots[2].camera.to = x.shots[2].camera.from.map((n) => -n)), /camera/)
const flat = structuredClone(p)
flat.assets[0].kind = 'disc'
assert.equal(validate(flat).total, 360)
const bottleSource = readFileSync(root + '/scripts/stage.js', 'utf8')
assert.doesNotMatch(bottleSource, /50 ML|EAU DE PARFUM/, 'No unsolicited product copy')
const tilt = structuredClone(p)
tilt.shots[0].actors[0].pitch = 0.24
assert.equal(validate(tilt).total, 360)
console.log(
  'OK contract, boundaries, invalidation, profile extension, hand anchors, typography and label copy',
)
// The two seamless beats of the perfume example must preserve the full camera pose.
for (const i of [1, 2]) {
  const a = p.shots[i],
    b = p.shots[i + 1]
  assert.deepEqual(
    [a.camera.to, a.camera.endLook, a.camera.fov, a.light.sweep[1]],
    [b.camera.from, b.camera.look, b.camera.fov, b.light.sweep[0]],
  )
}
