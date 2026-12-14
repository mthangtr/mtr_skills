export function createScene({ T, renderer, aim, width, height, fps }) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 2, 0.01, 80)
  scene.background = new T.Color('#0b1214')
  let seed = 591,
    r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function group(p) {
    const g = new T.Group()
    p.add(g)
    return g
  }
  let box = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 16, 12)
  function obj(p, x, y, z, w, h, d, c, geo = box) {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial(
        typeof c === 'string' ? { color: c } : { map: c, transparent: true, depthWrite: false },
      ),
    )
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    p.add(m)
    return m
  }
  function tex(colors, noise) {
    let c = document.createElement('canvas')
    c.width = c.height = 512
    let ctx = c.getContext('2d'),
      g = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < noise; i++) {
      ctx.fillStyle = r() < 0.5 ? '#00000020' : '#ffffff10'
      ctx.fillRect(r() * 512, r() * 512, 1, r() * 5)
    }
    let t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    return t
  }
  let plane = new T.PlaneGeometry(),
    wall = tex(['#59918a', '#264445', '#102229', '#090f14'], 22000),
    red = tex(['#fff0aa', '#ff6731', '#c0230c', '#420606'], 19000),
    glow = tex(['#b7fff263', '#61ffe000'], 0),
    door = tex(['#47191a', '#2c1112', '#110e13'], 19000)
  let world = group(scene)
  for (let side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      let z = 2 + i * 3.2
      obj(world, side * 1.6, 1.55, z, 3.21, 3.11, 1, wall, plane).rotation.y = (-side * Math.PI) / 2
      obj(world, side * 1.54, 1.5, z - 1.5, 0.16, 3.1, 0.21, '#080d10')
      obj(world, side * 1.48, 2.1, z, 0.11, 0.57, 0.12, '#ceffeb')
      obj(world, side * 1.45, 2.1, z + 0.07, 1.15, 1.7, 1, glow, plane)
      obj(world, side * 1.48, 1.5, z - 1.22, 0.12, 3, 0.13, '#10191b')
      obj(world, side * 1.56, 0.14, z, 0.12, 0.28, 3.2, '#0b1015')
    }
    obj(world, side * 1.22, 1.5, 0, 1.04, 3.2, 0.12, '#10191b')
    obj(world, side * 0.726, 1.22, 0.08, 0.065, 2.44, 0.16, '#050809')
  }
  obj(world, 0, 2.74, 0, 1.48, 0.72, 0.12, '#10191b')
  obj(world, 0, 3.08, 10, 3.3, 0.1, 30, '#0a1216')
  for (let i = 0; i < 10; i++) obj(world, 0, 2.96, i * 3.2 + 0.4, 3.25, 0.18, 0.15, '#05070a')
  let shutter = group(world)
  for (let side of [-1, 1]) {
    obj(shutter, 0.375 * side, 1.22, 0, 0.73, 2.44, 1, door, plane)
    for (let j = 0; j < 10; j++)
      obj(shutter, (0.026 + j * 0.075) * side, 1.2, 0.007, 0.004, 2.4, 0.01, '#0b0809')
  }
  let light = obj(world, 0, 1.4, -3.5, 8, 10, 1, red, plane)
  obj(world, 0, 0.03, 0.012, 1.39, 0.06, 0.01, '#ff5326')
  function woman() {
    const g = group(world),
      h = group(g)
    h.position.y = 1.41
    const b = '#070709'
    obj(h, 0, 0.118, 0, 0.275, 0.38, 0.3, b, ball)
    obj(h, 0, -0.072, 0.042, 0.32, 0.62, 0.28, b, ball)
    for (let i = 0; i < 34; i++)
      obj(
        h,
        r() * 0.22 - 0.11,
        -0.205,
        r() * 0.09 + 0.084,
        0.016,
        0.42 + r() * 0.23,
        0.02,
        b,
        ball,
      ).rotation.z = r() * 0.18 - 0.09
    obj(g, 0, 1.185, 0, 0.43, 0.56, 0.26, b, ball)
    obj(g, 0, 0.72, 0, 1, 1, 1, b, new T.CylinderGeometry(0.15, 0.295, 0.84, 20))
    let legs = []
    for (let s of [-1, 1]) {
      obj(g, s * 0.203, 1.07, 0, 0.102, 0.69, 0.124, b, ball).rotation.z = s * 0.11
      obj(g, s * 0.235, 0.76, 0, 0.068, 0.188, 0.063, b, ball)
      legs.push(obj(g, s * 0.104, 0.2, 0, 0.093, 0.5, 0.115, b))
    }
    return { g, h, legs }
  }
  let lan = woman(),
    other = woman(),
    crowd = []
  for (let i = 0; i < 12; i++) {
    let w = woman()
    w.g.position.set((i % 2 ? 1 : -1) * (0.78 + r() * 0.31), 0, 1.65 + Math.floor(i / 2) * 1.9)
    w.h.rotation.z = r() - 0.5
    crowd.push(w)
  }
  // Reflected set below smoked glass
  let mirror = world.clone()
  mirror.scale.y = -1
  scene.add(mirror)
  let floor = obj(scene, 0, -0.002, 10, 8, 0.003, 40, '#061016')
  floor.material.transparent = true
  floor.material.opacity = 0.73
  floor.material.depthWrite = false
  for (let i = 0; i < 32; i++) obj(scene, 0, 0.002, i * 0.66, 3.2, 0.002, 0.012, '#070b0f')
  let grain = tex(['#00000000', '#00000000', '#000000a0'], 135000)
  scene.add(camera)
  let filter = obj(camera, 0, 0, -0.05, 0.081, 0.046, 1, grain, plane)
  filter.material.opacity = 0.28
  filter.renderOrder = 20
  filter.material.depthTest = false
  function reflect(a, b) {
    b.position.copy(a.position)
    b.rotation.copy(a.rotation)
    b.visible = a.visible
    for (let i = 0; i < a.children.length; i++) reflect(a.children[i], b.children[i])
  }
  return {
    sample({ shot, local, frame, zoom }) {
      let t = local / (shot.frames - 1),
        q = t * t * (3 - 2 * t),
        [a, d, c] = shot.actors,
        id = shot.id
      aim(camera, shot.camera, id === 'rush' ? t * t : q, zoom)
      lan.g.position.set(-0.46, 0, a.from[2] + (a.to[2] - a.from[2]) * q)
      let stride = Math.sin(q * Math.PI * 8)
      if (id === 'step') {
        lan.g.position.x += stride * 0.043
        lan.g.position.y = Math.abs(stride) * 0.05
      }
      lan.legs.forEach((l, i) => (l.rotation.x = id === 'step' ? stride * (i ? 1 : -1) * 0.55 : 0))
      lan.h.rotation.z = id === 'listen' ? -q * 0.29 : id === 'warning' ? -0.29 : 0
      shutter.position.x = -1.49 * (d.from[0] + (d.to[0] - d.from[0]) * q)
      other.g.visible = !!c
      other.g.position.set(0.2, 0, -2)
      other.h.rotation.z =
        id === 'double' ? -0.72 * q : ['many', 'swarm', 'rush'].includes(id) ? -0.72 : 0
      crowd.forEach((w, i) => (w.g.visible = id === 'many' ? i < 4 : id === 'swarm'))
      light.material.color.setScalar(0.91 + 0.08 * Math.sin(frame * 0.18))
      world.visible = scene.children[2].visible = id !== 'title'
      reflect(world, mirror)
      filter.position.x = Math.sin(frame * 7) * 0.001
      if (id === 'title') camera.position.set(0, 100, 7)
      renderer.render(scene, camera)
    },
    dispose() {
      scene.clear()
    },
  }
}
