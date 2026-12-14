export function createScene({ T, renderer, kit, aim, asset, width, height, ease, events, fps }) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(35, width / height, 0.01, 150)
  scene.background = new T.Color('#0b1835')
  scene.fog = new T.FogExp2('#1b3251', 0.053)
  const key = new T.DirectionalLight('#ffce90', 2.6),
    rim = new T.DirectionalLight('#84cdff', 3)
  rim.position.set(2, 4, -4)
  scene.add(key, rim, new T.HemisphereLight('#ccdfff', '#ff8877', 1.25))
  const actors = [kit.standing(scene, asset('chi')), kit.standing(scene, asset('em'), 1)]
  function mesh(g, m, x, y, z, parent = scene) {
    let o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  const flat = (color) => new T.MeshBasicMaterial({ color })
  const box = (x, y, z, w, h, d, c) =>
    mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c }), x, y, z)
  for (let i = -40; i <= 40; i++) box(i * 0.34, -0.09, 0, 0.33, 0.18, 2.8, i % 2 ? '#753929' : '#603126')
  for (let i = -10; i <= 10; i++) {
    box(i * 1.5, -0.15, -1.22, 0.12, 1.85, 0.12, '#76231d')
    box(i * 1.5, -0.9, 0, 0.24, 1.3, 2.3, '#49241c')
    mesh(
      new T.ConeGeometry(4, 5 + 3 * Math.sin(i * 3.4), 8),
      flat('#142039'),
      i * 3,
      -0.9,
      -12 - Math.sin(i) * 3,
    )
  }
  box(0, 0.59, -1.22, 31, 0.12, 0.12, '#a43120')
  box(0, -1.1, 0, 100, 0.05, 90, '#092547')
  mesh(new T.SphereGeometry(2.8, 48, 24), flat('#ffe4ae'), 5, 7, -19)
  const glow = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < 4096; i++)
    glow.set(
      [255, 119, 34, Math.floor(150 * Math.exp(-(((i % 64) - 32) ** 2 + ((i >> 6) - 32) ** 2) / 200))],
      i * 4,
    )
  const map = new T.DataTexture(glow, 64, 64)
  map.needsUpdate = true
  const sm = new T.SpriteMaterial({
    map,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  function lamp(x, y, z, r, red) {
    const g = kit.group(scene, x, y, z)
    g.scale.setScalar(r)
    const body = mesh(
      new T.SphereGeometry(0.22, 16, 12),
      new T.MeshBasicMaterial({ color: red ? '#ff3726' : '#ffb128' }),
      0,
      0,
      0,
      g,
    )
    body.scale.y = 1.14
    for (let j of [-1, 1])
      mesh(new T.CylinderGeometry(0.103, 0.103, 0.06, 12), flat('#612121'), 0, j * 0.234, 0, g)
    for (let j = -2; j <= 2; j++)
      mesh(
        new T.TorusGeometry(0.221 * Math.sqrt(1 - (j * 0.32) ** 2), 0.006, 4, 24),
        flat(red ? '#ff942e' : '#fff7b2'),
        0,
        j * 0.08,
        0,
        g,
      ).rotation.x = Math.PI / 2
    const sp = new T.Sprite(sm)
    sp.scale.setScalar(1.55)
    g.add(sp)
    return g
  }
  const gold = lamp(0, 0.28, 0, 1, false),
    red = lamp(0, 0.28, 0, 1, true)
  let lamps = []
  for (let i = 0; i < 70; i++)
    lamps.push(lamp(15 * Math.sin(i * 24.71), 0, -3 - ((i * 7) % 11), 0.6 + (i % 5) * 0.23, i % 4 === 0))
  const dots = []
  for (let i = 0; i < 1300; i++)
    dots.push(15 * Math.sin(i * 77.3), (i % 283) * 0.05, -0.6 - 12 * Math.abs(Math.sin(i * 3.14)))
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  const dust = new T.Points(geo, new T.PointsMaterial({ color: '#ffc76b', size: 0.023 }))
  scene.add(dust)
  const light = new T.PointLight('#ff6d15', 2, 4)
  scene.add(light)
  return {
    sample({ shot, local, frame, zoom, speech }) {
      let q = ease(local / (shot.frames - 1)),
        t = frame / fps
      aim(cam, shot.camera, q, zoom)
      key.position.set(-2 + q, 3, 3)
      actors.forEach((a, i) =>
        a({
          o: shot.actors[i],
          q,
          talk: speech(shot.actors[i].ref),
          worry: t > 42 ? 1 : 0,
          blink: Math.min(1, Math.abs(((t + i) % 4) - 2) * 10),
        }),
      )
      let rise = Math.max(0, (frame - events.invite) / fps)
      gold.position.y = 0.29 + 0.15 * rise + 0.018 * rise ** 2
      red.visible = rise > 2.1
      red.scale.setScalar(Math.min(1, Math.max(0.001, (rise - 2.1) * 2)))
      light.position.set(0, 0.53, 0.3)
      lamps.forEach((g, i) => {
        g.position.y = ((i * 3.91 + t * (0.12 + 0.04 * (i % 5))) % 17) - 1
        g.position.x = 15 * Math.sin(i * 24.71) + Math.sin(t * 0.45 + i) * 0.5
      })
      dust.position.y = Math.sin(t * 0.53)
      dust.position.x = Math.sin(t * 0.4)
      renderer.render(scene, cam)
    },
    dispose() {
      scene.clear()
    },
  }
}
