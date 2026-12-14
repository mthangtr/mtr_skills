export function createScene({
  T,
  renderer,
  motors,
  mesh,
  follow,
  lerp,
  ease,
  width,
  height,
  fps,
  events: e,
  params,
  textures,
  asset,
}) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(36, width / height, 0.025, 600)
  const { V, group, box, cyl, ball, tor, rod, dark, carbon, red, gold, silver, tex, car, can } = motors
  const sun = new T.DirectionalLight('#ffd5a4', 2.45),
    edge = new T.DirectionalLight('#9cbcff', 2.2)
  sun.position.set(-6, 4, 2)
  edge.position.set(5, 3, -4)
  scene.add(sun, edge, new T.HemisphereLight('#ffeaf9', '#7d7597', 1.53))
  const world = group(scene),
    pack = group(scene),
    road = group(world)
  const logo = tex(1024, 512, (c, w, h) => {
    c.fillStyle = '#101a40'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffc52b'
    c.beginPath()
    c.arc(510, 261, 196, 0, 7)
    c.fill()
    c.font = 'bold 224px Helvetica'
    c.textAlign = 'center'
    c.lineWidth = 13
    c.strokeStyle = 'white'
    c.strokeText(params.brand, 512, 337)
    c.fillStyle = '#ed113d'
    c.fillText(params.brand, 512, 337)
  })
  const badge = new T.MeshBasicMaterial({ map: logo })

  const blue = car(world, badge, false, asset(params.primary).color),
    white = car(world, badge, true, asset(params.other).color)
  const sky = mesh(
    world,
    new T.SphereGeometry(365, 40, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;void main(){vec3 n=normalize(v);float h=max(n.y,0.);vec3 c=mix(vec3(1.,.44,.235),vec3(.12,.13,.38),smoothstep(.0,.32,h));float d=distance(n,normalize(vec3(-.31,.14,1.)));c+=vec3(1.,.7,.32)*(.12/(.06+d*4.)+smoothstep(.053,.049,d));gl_FragColor=vec4(c,1.);}`,
    }),
  )
  const path = (s) => 9 * Math.sin(s * 0.026) + 4 * Math.sin(s * 0.046),
    angle = (s) => Math.atan(0.234 * Math.cos(s * 0.026) + 0.184 * Math.cos(s * 0.046))
  const pos = (s, x, y) => new V(path(s) + Math.cos(angle(s)) * x, y, s - Math.sin(angle(s)) * x)
  // World-anchored texture keeps the sense of speed consistent across reverse angles.
  const asphalt = tex(512, 512, (ctx, w, h) => {
    const img = ctx.createImageData(w, h)
    let seed = 731
    for (let i = 0; i < w * h; i++) {
      seed = (1664525 * seed + 1013904223) >>> 0
      const value = (seed / 4294967296) * 26 - 13
      img.data.set([53 + value, 54 + value, 69 + value, 255], i * 4)
    }
    ctx.putImageData(img, 0, 0)
  })
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping
  const windows = tex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#282743'
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 10; x++) {
        ctx.fillStyle = Math.sin(y * 197 + x * 13) > 0.69 ? '#ffbb73' : '#42405d'
        ctx.fillRect(25 * x + 5, 16 * y + 2, 14, 6)
      }
  })
  const stands = tex(768, 192, (ctx, w, h) => {
    ctx.fillStyle = '#2b233c'
    ctx.fillRect(0, 0, w, h)
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 48; k++) {
        const x = 16 * k + 3 * Math.cos(j + k * 17),
          y = j * 25 + 2
        ctx.fillStyle = ['#b86449', '#483d5e', '#eee8df', '#37375f', '#efbb44', '#423450', '#86516e'][
          (j * 37 + k * k + 3 * k) % 7
        ]
        ctx.fillRect(x, y + 7, 11, 10)
        ctx.fillStyle = '#ab786b'
        ctx.fillRect(x + 2, y, 6, 7)
      }
  })
  const { strip, sample: sampleRoad } = motors.ribbon(road, pos)
  strip(-110, 110, -0.05, '#534353')
  strip(-7, 7, 0, asphalt)
  for (let d of [-1, 1]) {
    strip(6.8 * d, 6.96 * d, 0.012, '#fff2d2')
    strip(7 * d, 8.2 * d, 0.005, '#ef3141')
    strip(7 * d, 8.2 * d, 0.015, '#ffebd7', 2, true)
    strip(8.2 * d, 10 * d, 0, '#23365e')
    strip(3.2 * d, 3.28 * d, 0.01, '#77778a', 3, true)
    strip(1.06 * d, 1.29 * d, 0.004, '#30313f')
  }
  const segments = []
  for (let j = -10; j <= 10; j++) {
    let a = group(road)
    segments.push(a)
    for (let d of [-1, 1]) {
      box(a, d < 0 ? '#13244b' : '#232136', d * 10, 0.68, 0, 0.42, 1.4, 10.35)
      box(a, j % 2 ? red : gold, d * 9.75, 1.23, 0, 0.1, 0.085, 10.3)
      box(a, '#424563', d * 10, 2.27, 0, 0.087, 2.7, 0.085)
      box(a, '#303144', d * 10, 3.42, 0, 0.088, 0.074, 10.32)
      if (j % 2 === 0) {
        box(a, '#222138', d * 13, 4, 0, 0.19, 8, 0.2)
        box(a, '!#fff2cd', d * 12.25, 8, 0, 2, 0.23, 0.4)
      }
      if (d === 1) {
        box(a, '#232238', 15, 1.8, 0, 6, 4.4, 10.23)
        for (let y of [2, 3.1, 4.2]) box(a, '#63647b', 12, y, 0, 0.19, 0.38, 10)
        box(a, '#171a37', 14, 5.7, 0, 7, 0.19, 10.3).rotation.z = 0.13
      } else {
        box(a, '#252647', -18, 1, 0, 11, 2, 10.4)
        for (let k = 0; k < 3; k++)
          box(a, k === 1 ? '#665879' : '#493d60', -14 - k * 1.4, 2.3 + k * 0.64, 0, 1.8, 0.62, 10.3)
        box(a, '#24203b', -16, 5, 0, 6, 0.14, 10.21).rotation.z = -0.12
        let crowd = mesh(
          a,
          new T.PlaneGeometry(10.2, 2.1),
          new T.MeshBasicMaterial({ map: stands }),
          -12.56,
          3,
          0,
        )
        crowd.rotation.y = Math.PI / 2
        let ad = mesh(a, new T.PlaneGeometry(2.2, 1), badge, -9.76, 0.6, 0)
        ad.rotation.y = Math.PI / 2
      }
    }
  }
  const skyline = group(world)
  for (let j = 0; j < 80; j++) {
    let a = j * 2.4,
      h = 5 + Math.sin(j * 34) ** 4 * 31
    box(
      skyline,
      new T.MeshBasicMaterial({ map: windows }),
      Math.sin(a) * 128,
      h / 2 - 2,
      Math.cos(a) * 128,
      9,
      h,
      8,
    )
  }
  const gate = group(world)
  for (let d of [-1, 1]) box(gate, carbon, d * 8, 2.68, 0, 0.4, 5.7, 0.55)
  box(gate, carbon, 0, 5.3, 0, 16.4, 1.64, 0.56)
  const bulbs = []
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 2; k++) {
      let m = ball(gate, red, j * 0.99, 4.973 + k * 0.648, -0.34, 0.302, 0.302, 0.094)
      bulbs.push(m)
    }
  const finish = group(world)
  for (let j = -14; j < 14; j++)
    for (let k = 0; k < 3; k++)
      box(finish, (j + k) % 2 ? '!#fff3de' : dark, j * 0.5, 0.012, k * 0.5, 0.5, 0.01, 0.5)
  const { lever, hole } = can(pack, textures.label)
  const sparks = []
  for (let j = 0; j < 42; j++)
    sparks.push(box(world, j % 3 ? '!#ffc451' : '!#fff7ba', 0, 0, 0, 0.012, 0.012, 0.24))

  const distance = (f) => {
    let t = Math.max(0, (f - e.go) / fps)
    return params.speed * (t - 2.3 * (1 - Math.exp(-t / 2.3)))
  }
  const finishS = distance(e.finish)
  return {
    sample({ shot: s, local: n, frame: f, zoom, view: v }) {
      const t = n / (s.frames - 1)
      const isPack = s.actors.some((a) => a.ref === params.product)
      world.visible = !isPack
      pack.visible = isPack
      const c = s.camera,
        progress = isPack ? ease(Math.min(1, t * (v === 'hero' ? 2.1 : 1))) : t
      const eye = new V(...lerp(c.from, c.to, progress)),
        look = new V(...lerp(c.look, c.endLook, progress))
      cam.fov = c.fov / zoom
      cam.updateProjectionMatrix()
      if (isPack) {
        scene.fog = null
        cam.up.set(0, 1, 0)
        cam.position.copy(eye)
        cam.lookAt(look)
        pack.rotation.y = v === 'hero' ? 0.62 * (1 - progress) : v === 'drop' ? -0.12 + 0.22 * t : 0
        lever.rotation.x =
          v === 'pop'
            ? 1.19 * ease((f - e.open + 4) / 8) - 0.96 * ease((f - e.open - 6) / 10)
            : f >= e.go
              ? 0.23
              : 0
        hole.visible = f >= e.open
        cam.rotateZ(v === 'drop' ? -0.18 : v === 'lid' ? 0.5 : 0)
      } else {
        scene.fog = new T.FogExp2('#cf8594', 0.009)
        const z = distance(f),
          a = angle(z),
          origin = pos(z, 0, 0)
        world.position.set(-origin.x, 0, -z)
        sky.position.copy(origin)
        skyline.position.z = z
        sampleRoad(z)
        segments.forEach((m, j) => {
          let r = (Math.floor(z / 10) + j - 10) * 10
          m.position.copy(pos(r, 0, 0))
          m.rotation.y = angle(r)
        })
        gate.visible = z < 50
        gate.position.copy(pos(11, 0, 0))
        gate.rotation.y = angle(11)
        bulbs.forEach((m, j) =>
          m.material.color.set(
            f < e.go && Math.floor(j / 2) < (f - e.lights + 3) / 4 ? '#ff172b' : '#50202a',
          ),
        )
        finish.visible = Math.abs(z - finishS) < 75
        finish.position.copy(pos(finishS, 0, 0))
        finish.rotation.y = angle(finishS)
        const lead = 4.6 - 9.2 * ease(0.5 + ((f - e.pass) / (e.finish - e.chase)) * 1.42)
        for (const [k, obj] of [blue, white].entries()) {
          const r = z + k * lead
          follow(obj, pos(r, k * 3, 0), angle(r), r)
        }
        white.g.visible = f >= e.chase && f < e.clear
        for (const [j, streak] of sparks.entries()) {
          const u = ((f + j * 7.39) % 14) / 14
          streak.visible =
            (v === 'rear' || v === 'chase' || v === 'launch') &&
            f > e.go + 9 &&
            u < (v === 'chase' ? 0.7 : 0.27)
          if (streak.visible) {
            streak.position.copy(
              pos(
                z - 1.79 - 5 * u,
                (j % 2 ? 1 : -1) * (0.32 + u * (j % 7) * 0.37),
                0.055 + u * (1 - u) * (j % 9) * 0.28,
              ),
            )
            streak.rotation.y = a + (j % 2 ? -0.18 : 0.18)
            streak.rotation.x = (1 - 2 * u) * 0.13
          }
        }
        const axis = new V(0, 1, 0)
        if (v === 'top' || v === 'pair') cam.up.set(Math.sin(a), 0, Math.cos(a))
        else cam.up.set(0, 1, 0)
        cam.position.copy(eye.applyAxisAngle(axis, a))
        cam.lookAt(look.applyAxisAngle(axis, a))
        if (['fly', 'arc', 'sweep', 'kerb', 'aerial'].includes(v)) cam.rotateZ(0.09 * (t * 2 - 1))
      }
      renderer.render(scene, cam)
    },
    dispose() {
      scene.clear()
    },
  }
}
