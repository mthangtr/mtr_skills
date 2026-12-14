// Local scene API v1. Only import capabilities through this argument.
export function createScene({ T, renderer, kit, aim, asset, width, height, ease, lerp, params }) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, width / height, 0.01, 400)
  const key = new T.DirectionalLight('#fff0d4', 2)
  key.position.set(-2, 4, 4)
  scene.add(key, new T.HemisphereLight('#c9dcff', '#777275', 1.5))
  scene.background = new T.Color(params.background || '#202b3c')
  scene.background = new T.Color('#76d9f4')
  scene.fog = new T.FogExp2('#ffeecb', 0.029)
  const group = (p, x = 0, y = 0, z = 0) => {
    let a = new T.Group()
    p.add(a)
    a.position.set(x, y, z)
    return a
  }
  const box = new T.BoxGeometry(),
    orb = new T.SphereGeometry(0.5, 16, 12),
    ring = new T.TorusGeometry(0.113, 0.026, 8, 24)
  function add(g, x, y, z, w, h, d, color, geo = box) {
    const a = new T.Mesh(geo, new T.MeshStandardMaterial({ color }))
    g.add(a)
    a.position.set(x, y, z)
    a.scale.set(w, h, d)
    return a
  }
  let seed = 87
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  add(scene, 0, -0.9, 0, 240, 0.1, 240, '#18b8bc')
  for (let i = 0; i < 120; i++)
    add(scene, 60 * rnd() - 30, -0.83, -rnd() * 26, rnd() * 3, 0.01, 0.16, '#8af4ed')
  for (let i = -7; i <= 7; i++)
    add(scene, i * 0.32, -0.09, 1, 0.305, 0.17, 5, i % 3 ? '#c68451' : '#efa257')
  for (let x of [-2, 2]) for (let z of [-1, 2]) add(scene, x, -0.52, z, 0.22, 1.3, 0.22, '#6e3419')
  const houses = []
  for (let i = 0; i < 37; i++) {
    let g = group(scene, 40 * rnd() - 20, -0.7, -5 - rnd() * 20)
    let h = rnd() * 3 + 2
    add(g, 0, h / 2, 0, 2, h, 2, ['#ffc54e', '#f9f5dd', '#7bc6a2'][i % 3])
    add(g, 0, h + 0.6, 0, 1.94, 1.6, 1.94, '#ef4823', new T.ConeGeometry(1, 1, 4)).rotation.y = 0.785
    for (let x of [-0.52, 0.52]) add(g, x, h - 0.77, 1.01, 0.6, 0.92, 0.05, '#13576c')
    houses.push([g, rnd()])
  }
  for (let i = 0; i < 60; i++)
    add(
      scene,
      60 * rnd() - 30,
      rnd() * 42,
      -12 - rnd() * 20,
      5 + rnd() * 9,
      0.8 + 2 * rnd(),
      5,
      '#fffff7',
      orb,
    )
  const rain = new T.InstancedMesh(box, new T.MeshBasicMaterial({ color: '#ffffed' }), 500)
  scene.add(rain)
  const drops = Array.from({ length: 500 }, () => [
    rnd() * 22 - 11,
    rnd() * 12,
    -rnd() * 12 + 0.6,
    rnd() * 0.24,
  ])
  const people = ['me', 'be'].map((id, i) => {
    let g = group(scene),
      c = asset(id).color,
      s = i ? -1 : 1,
      skin = '#ffac76',
      hair = '#171a29'
    g.scale.setScalar(i ? 0.7 : 1)
    for (let a of [-1, 1]) {
      add(g, 0.13 * a, 0.37, 0, 0.18, 0.68, 0.19, hair, orb)
      add(g, 0.13 * a, 0.079, 0.04, 0.21, 0.16, 0.34, '#bd4328', orb)
    }
    add(g, 0, 0.89, 0, 0.48, 0.81, 0.47, c, new T.CylinderGeometry(0.54, 0.88, 1, 20))
    const head = group(g, 0, 1.53)
    head.rotation.y = s * 0.95
    add(head, 0, 0, 0, 0.56, 0.58, 0.54, skin, orb)
    add(head, 0, 0.085, -0.09, 0.63, 0.61, 0.58, hair, orb)
    for (let a of [-1, 1]) {
      add(head, a * 0.122, 0.008, 0.244, 0.043, 0.072, 0.041, hair, orb)
      add(head, a * 0.155, -0.05, 0.207, 0.086, 0.04, 0.042, '#ef7053', orb)
      if (i) add(head, a * 0.306, 0.023, -0.12, 0.25, 0.27, 0.25, hair, orb)
    }
    if (!i) add(head, 0, 0.34, -0.16, 0.28, 0.26, 0.29, hair, orb)
    add(head, 0, -0.084, 0.258, 0.07, 0.03, 0.03, hair, orb)
    const arms = [-1, 1].map((a) => {
      let arm = group(g, s * 0.18, 1.21, a * 0.19)
      add(arm, 0, -0.264, 0, 0.17, 0.57, 0.17, c, orb)
      add(arm, 0, -0.58, 0, 0.16, 0.17, 0.17, skin, orb)
      return arm
    })
    const weight = group(scene)
    weight.scale.copy(g.scale)
    add(weight, 0, -0.289, 0, 0.43, 0.43, 0.43, '#19253a', orb)
    add(weight, 0, 0, 0, 1, 1, 1, '#ffae25', ring)
    add(weight, 0, -0.29, 0, 0.433, 0.06, 0.433, '#ee9221', orb)
    return { g, head, arms, weight, s }
  })
  return {
    sample({ shot, local, frame, zoom }) {
      const q = Math.min(1, local / (shot.frames - 1)),
        t = ease(q)
      aim(camera, shot.camera, t, zoom)
      people.forEach(({ g, head, arms, weight, s }, i) => {
        const o = shot.actors[i],
          w = shot.actors[i + 2],
          m = o.startGesture * (1 - t) + o.gesture * t
        const v = lerp(o.from, o.to, q),
          b = lerp(w.from, w.to, Math.min(1, q * q * 3))
        g.position.set(...v)
        weight.position.set(...b)
        weight.position.z = 0.19 * g.scale.x
        head.rotation.x = i ? -0.25 + 0.44 * Math.sin(frame * 0.018) : -0.15 - 0.87 * m
        arms[0].rotation.z = s * (0.5 + 1.77 * m)
        arms[1].rotation.z = s * (0.85 + 1.32 * m * Math.min(1, Math.max(0, (v[1] - 0.08) * 2)))
      })
      houses.forEach(([g, k]) => (g.position.y = -0.7 + Math.max(0, frame - 600) * 0.103 * k))
      drops.forEach(([x, y, z, d], i) =>
        rain.setMatrixAt(
          i,
          new T.Matrix4()
            .makeScale(0.025, d, 0.025)
            .setPosition(
              x,
              ((y + frame * 0.144) % 12) -
                3 +
                shot.actors[0].from[1] * (1 - q) +
                shot.actors[0].to[1] * q,
              z,
            ),
        ),
      )
      rain.instanceMatrix.needsUpdate = true
      rain.frustumCulled = false
      renderer.render(scene, camera)
    },
    dispose() {
      scene.clear()
    },
  }
}
