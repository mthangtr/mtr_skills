// Y-up. Presets use world-space offsets, so cuts keep the chosen bank.
export const cameras = {
  portrait: { offset: [0, 0.04, 1.35], height: 1.56, fov: 24 },
  medium: { offset: [0, 0, 2.6], height: 1.22, fov: 31 },
  wide: { offset: [0, 0.54, 4.5], height: 0.95, fov: 35 },
  hero: { offset: [0, 0.1, 3], height: 0, fov: 34 },
  macro: { offset: [0.12, 0.12, 1], height: 0, fov: 26 },
  chase: { offset: [0, 1.8, -6], height: 0.6, fov: 45 },
  side: { offset: [5, 0.45, 0], height: 0.44, fov: 32 },
  aerial: { offset: [0, 8, -1], height: 0.2, fov: 48 },
  follow: { offset: [0, 1, 4], height: 0.7, fov: 40 },
  shoulder: { offset: [0, 0.1, 0.45], height: 1.54, fov: 25 },
}
export function resolveCamera(s, rule) {
  const base = cameras[rule.preset]
  const actor = (id) => {
    const a = s.actors.filter((o) => o.ref === id)
    if (a.length !== 1 || a[0].handOf) throw Error('ambiguous or relative camera target ' + id)
    return a[0]
  }
  const subject = actor(rule.target),
    origin = rule.over ? actor(rule.over) : subject
  if (rule.preset === 'shoulder' && origin === subject) throw Error('shoulder requires a second actor')
  const at = (a, k) => a[k].map((x, i) => x + (i === 1 ? (rule.height ?? base.height) : 0))
  const offset = rule.offset || base.offset
  return {
    from: at(origin, 'from').map((x, i) => x + offset[i]),
    to: at(origin, 'to').map((x, i) => x + (rule.endOffset || offset)[i]),
    look: at(subject, 'from'),
    endLook: at(subject, 'to'),
    settle: rule.settle ?? 1,
    fov: rule.fov ?? base.fov,
  }
}
