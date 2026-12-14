import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export function kit({ mesh, lerp, mix, ease }) {
  const group = (parent, x = 0, y = 0, z = 0) => {
    let g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function shape(parent, geo, col, x, y, z) {
    const m = new T.Mesh(
      geo,
      typeof col === 'string' && col.startsWith('!')
        ? new T.MeshBasicMaterial({ color: col.slice(1) })
        : new T.MeshStandardMaterial({ color: col, roughness: 0.78 }),
    )
    parent.add(m)
    m.position.set(x, y, z)
    return m
  }
  const ball = (g, c, x, y, z, a, b, d) => {
    let m = shape(g, new T.SphereGeometry(1, 28, 20), c, x, y, z)
    m.scale.set(a, b, d)
    return m
  }
  const block = (g, c, x, y, z, w, h, d, r = 0) =>
    shape(g, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), c, x, y, z)
  const tube = (g, c, x, y, z, a, b, h) => shape(g, new T.CylinderGeometry(a, b, h, 36), c, x, y, z)
  const rod = (g, c, r) => {
    let m = tube(g, c, 0, 0, 0, r, r, 1)
    return (a, b) => {
      let start = new T.Vector3(...a),
        end = new T.Vector3(...b)
      m.position.lerpVectors(start, end, 0.5)
      m.scale.y = start.distanceTo(end)
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
    }
  }
  const wood = '#603831',
    black = '#221c26',
    brass = '#c58a43',
    cream = '#ffe3b2'
  function portrait(scene, a, k = 0, standing = false) {
    const g = group(scene),
      skin = k ? '#db926d' : '#ce845e',
      hair = k ? '#4b2622' : '#221b24',
      cloth = a.color
    const h = group(g, 0, 1.54, 0)
    tube(g, cloth, 0, 0.87, 0, 0.16, 0.254, 0.96)
    ball(g, cloth, 0, 1.253, 0, 0.233, 0.166, 0.141)
    tube(g, skin, 0, 1.436, 0, 0.078, 0.07, 0.18)
    tube(g, k ? cream : cloth, 0, 1.389, 0, 0.086, 0.118, 0.052)
    for (let j = 0; j < 5; j++) ball(g, brass, 0, 1.32 - j * 0.064, 0.144, 0.009, 0.009, 0.009)
    if (k)
      for (let d of [-1, 1])
        block(g, cream, d * 0.062, 1.363, 0.111, 0.093, 0.081, 0.018, 0.008).rotation.z = d * 0.58
    ball(h, hair, 0, 0.048, -0.047, 0.168, k ? 0.197 : 0.181, 0.144)
    if (k) block(h, hair, 0, 0.009, -0.069, 0.334, 0.292, 0.201, 0.085)
    else ball(h, hair, 0, -0.004, -0.19, 0.104, 0.102, 0.1)
    ball(h, skin, 0, 0.014, 0.015, 0.145, 0.172, 0.142)
    ball(h, skin, 0, -0.006, 0.15, 0.019, 0.025, 0.023)
    const eyes = [],
      brows = []
    for (const d of [-1, 1]) {
      ball(h, skin, d * 0.143, 0, 0.009, 0.024, 0.035, 0.022)
      if (!k) ball(h, brass, d * 0.153, -0.038, 0.018, 0.014, 0.022, 0.014)
      ball(h, hair, d * 0.132, 0.074, k ? -0.005 : -0.021, 0.043, k ? 0.156 : 0.106, 0.095)
      const eye = group(h, d * 0.059, 0.012, 0.146)
      eye.rotation.y = d * 0.41
      ball(eye, '#fff1cf', 0, 0, 0, 0.024, 0.014, 0.005)
      ball(eye, black, d * -0.002, 0, 0.004, 0.012, 0.014, 0.005)
      ball(eye, '!#ffffff', -0.004, 0.005, 0.01, 0.003, 0.003, 0.002)
      eyes.push(eye)
      brows.push(ball(h, hair, d * 0.061, 0.05, 0.143, 0.032, 0.005, 0.006))
    }
    for (let d of [-1, 1]) {
      const fringe = ball(h, hair, d * 0.072, 0.152, 0.08, 0.105, 0.06, 0.079)
      fringe.rotation.z = d * -0.46
    }
    const mouth = ball(h, '#742e2b', 0, -0.061, 0.143, 0.032, 0.004, 0.006)
    const smile = shape(h, new T.TorusGeometry(0.038, 0.004, 8, 24, 1.6), '#742e2b', 0, -0.029, 0.146)
    smile.rotation.z = -2.37
    const arm = rod(g, cloth, 0.061),
      fore = rod(g, cloth, 0.049)
    const finger = rod(g, skin, 0.014)
    const pad = ball(g, skin, 0, 0, 0, 0.015, 0.015, 0.015)
    const wrist = ball(g, skin, 0, 0, 0, 0.047, 0.052, 0.048)
    const other = rod(g, cloth, 0.062)
    other([0.17, 1.29, 0], [0.193, 0.8, 0.052])
    const elbow = ball(g, cloth, 0, 0, 0, 0.064, 0.064, 0.064)

    if (standing) {
      for (const side of [-1, 1]) {
        tube(g, black, 0.11 * side, 0.25, 0, 0.069, 0.055, 0.39)
        block(g, cream, 0.11 * side, 0.05, 0.035, 0.13, 0.1, 0.22, 0.035)
      }
    }

    return ({
      o,
      q,
      talk = 0,
      blink = 1,
      yaw = standing && o ? mix(o.startGaze ?? 0, o.gaze ?? 0, q) : 0,
      pitch = standing && o ? mix(o.startPitch ?? 0, o.pitch ?? 0, q) : 0,
      tilt = 0,
      smiling = false,
      brow = 0,
      worry = 0,
      contact = [0, 0, 0],
      reach = 0,
      bob = 0,
    }) => {
      g.visible = !!o
      if (!o) return
      g.position.set(...lerp(o.from, o.to, q))
      g.position.y += bob
      if (standing) g.scale.setScalar(o.scale ?? 1)
      g.rotation.y = mix(o.turn ?? 0, o.endTurn ?? o.turn ?? 0, q)
      h.rotation.set(pitch, yaw, tilt)
      smile.visible = smiling
      mouth.visible = !smiling
      mouth.scale.y = 0.004 + 0.014 * talk
      eyes.forEach((eye, j) => {
        eye.scale.y = blink
        brows[j].position.y = 0.05 + brow
        brows[j].rotation.z = (j ? 1 : -1) * (0.05 - 0.21 * worry)
      })
      if (standing && !reach) {
        const side = o.arm === 'right' ? 1 : -1
        const lift = mix(o.startGesture ?? 0, o.gesture ?? 0, q)
        const joint = (origin, length, angle) => [
          origin[0],
          origin[1] - length * Math.cos(angle),
          origin[2] + length * Math.sin(angle),
        ]
        const shoulder = [side * 0.19, 1.29, 0]
        const mid = joint(shoulder, 0.255, 0.1 + 0.61 * lift)
        const tip = joint(mid, 0.24, 0.24 + 1.48 * lift)
        arm(shoulder, mid)
        fore(mid, tip)
        elbow.position.set(...mid)
        wrist.position.set(...tip)
        const end = joint(tip, 0.078, 0.24 + 1.48 * lift)
        finger(tip, end)
        pad.position.set(...end)
        other([-side * 0.17, 1.29, 0], [-side * 0.193, 0.8, 0.052])
        return
      }
      if (standing) other([0.17, 1.29, 0], [0.193, 0.8, 0.052])
      const target = new T.Vector3(...contact)
      const end = g.worldToLocal(target.clone().add(new T.Vector3(-0.04, 0.086, -0.054)))
      const mid = [-0.19, 1.04 + 0.24 * reach, 0.07 + 0.18 * reach],
        tip = lerp([-0.19, 0.835, 0.14], end.toArray(), reach)
      arm([-0.163, 1.298, 0], mid)
      fore(mid, tip)
      elbow.position.set(...mid)
      wrist.position.set(...tip)
      const fingertip = lerp(
        tip,
        g.worldToLocal(target.add(new T.Vector3(0, 0.014, 0))).toArray(),
        reach,
      )
      pad.position.set(...fingertip)
      finger(tip, fingertip)
    }
  }
  const standing = (parent, asset, style) => portrait(parent, asset, style, true)
  return { group, shape, ball, block, tube, rod, portrait, standing, wood, black, brass, cream }
}
export function motors({ mesh }) {
  const V = T.Vector3,
    group = (g, x = 0, y = 0, z = 0) => {
      const a = new T.Group()
      g.add(a)
      a.position.set(x, y, z)
      return a
    }
  const material = (c) =>
    typeof c !== 'string'
      ? c
      : c.startsWith('!')
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshStandardMaterial({ color: c, roughness: 0.52 })
  const box = (g, c, x, y, z, w, h, l, r = 0) =>
    mesh(g, r ? new RoundedBoxGeometry(w, h, l, 2, r) : new T.BoxGeometry(w, h, l), material(c), x, y, z)
  const cyl = (g, c, x, y, z, r, h) => mesh(g, new T.CylinderGeometry(r, r, h, 64), material(c), x, y, z)
  const ball = (g, c, x, y, z, w, h, l) => {
    let o = mesh(g, new T.SphereGeometry(1, 24, 16), material(c), x, y, z)
    o.scale.set(w, h, l)
    return o
  }
  const tor = (g, c, x, y, z, r, t) => mesh(g, new T.TorusGeometry(r, t, 10, 64), material(c), x, y, z)
  const rod = (g, c, a, b, r) => {
    let A = new V(...a),
      B = new V(...b),
      m = cyl(g, c, 0, 0, 0, r, A.distanceTo(B))
    m.position.lerpVectors(A, B, 0.5)
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize())
    return m
  }
  const dark = '#111526',
    carbon = '#181925',
    red = '!#ff1b35',
    gold = '!#ffbe16',
    silver = '#c9d2df'
  const tex = (w, h, draw) => {
    let a = document.createElement('canvas')
    a.width = w
    a.height = h
    draw(a.getContext('2d'), w, h)
    let t = new T.CanvasTexture(a)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  const car = (world, badge, rival = false, body) => {
    let g = group(world),
      paint = body ?? (rival ? '#dbe3e1' : '#101c49'),
      accent = rival ? '!#06b5bb' : red,
      tip = rival ? '!#24cabe' : gold,
      wheels = []
    box(g, carbon, 0, 0.145, -0.32, 1.71, 0.095, 3.04, 0.04)
    box(g, paint, 0, 0.43, -0.33, 0.72, 0.55, 3.05, 0.21)
    ball(g, paint, 0, 0.64, -1.09, 0.34, 0.42, 0.998)
    ball(g, paint, 0, 0.84, -0.74, 0.218, 0.367, 0.41)
    box(g, carbon, 0, 1.09, -0.492, 0.255, 0.137, 0.11, 0.05)
    // Low tapered nose and broad multi-element wings.
    box(g, paint, 0, 0.385, 1.401, 0.41, 0.294, 2.25, 0.116).rotation.x = 0.12
    box(g, tip, 0, 0.285, 2.32, 0.408, 0.278, 0.56, 0.094).rotation.x = 0.12
    box(g, accent, 0, 0.55, 1.37, 0.078, 0.016, 1.67).rotation.x = 0.12
    for (let d of [-1, 1]) {
      ball(g, paint, d * 0.465, 0.377, -0.48, 0.323, 0.269, 1.006)
      box(g, carbon, d * 0.512, 0.446, 0.316, 0.369, 0.159, 0.204, 0.062)
      box(g, accent, d * 0.777, 0.352, -0.422, 0.028, 0.069, 1.259, 0.012)
      box(g, accent, d * 0.84, 0.222, -0.357, 0.027, 0.025, 2.3)
      let panel = mesh(g, new T.PlaneGeometry(0.95, 0.365), badge, d * 0.78, 0.451, -0.47)
      panel.rotation.y = (d * Math.PI) / 2
      if (rival) panel.visible = false
      box(g, paint, d * 0.899, 0.255, 2.24, 0.051, 0.255, 0.62, 0.02)
      box(g, accent, d * 0.899, 0.363, 2.24, 0.056, 0.03, 0.62)
      box(g, paint, d * 0.591, 0.869, -2.074, 0.048, 0.492, 0.59, 0.022)
      rod(g, carbon, [d * 0.206, 0.25, -1.8], [d * 0.184, 1, -2.1], 0.036)
      rod(g, paint, [d * 0.29, 0.66, 0.245], [d * 0.59, 0.766, 0.34], 0.02)
      box(g, tip, d * 0.58, 0.756, 0.338, 0.17, 0.084, 0.102, 0.038)
      for (let z of [-1.58, 1.63]) {
        const wheel = group(g, d * 0.84, 0.36, z)
        wheels.push(wheel)
        const w = z < 0 ? 0.41 : 0.328
        cyl(wheel, '#111119', 0, 0, 0, 0.357, w).rotation.z = Math.PI / 2
        for (let face of [-1, 1]) {
          const x = face * (w / 2 + 0.002)
          tor(wheel, tip, x, 0, 0, 0.291, 0.008).rotation.y = Math.PI / 2
          cyl(wheel, '#2a2d36', x, 0, 0, 0.234, 0.014).rotation.z = Math.PI / 2
          cyl(wheel, carbon, x * 1.05, 0, 0, 0.176, 0.023).rotation.z = Math.PI / 2
          cyl(wheel, accent, x * 1.12, 0, 0, 0.047, 0.02).rotation.z = Math.PI / 2
          for (let j = 0; j < 6; j++) {
            let a = (j * Math.PI) / 3
            box(
              wheel,
              silver,
              x * 1.095,
              0.116 * Math.cos(a),
              0.116 * Math.sin(a),
              0.008,
              0.111,
              0.016,
            ).rotation.x = a
            if (j % 3 === 0)
              box(
                wheel,
                tip,
                x * 1.03,
                0.317 * Math.cos(a),
                0.317 * Math.sin(a),
                0.01,
                0.029,
                0.102,
              ).rotation.x = a
          }
        }
        for (let t of [-1, 1])
          rod(g, carbon, [d * 0.19, 0.36 + t * 0.14, z + t * 0.49], [d * 0.84, 0.376, z], 0.03)
      }
    }
    for (let j = 0; j < 3; j++)
      box(
        g,
        j === 2 ? accent : carbon,
        0,
        0.125 + j * 0.056,
        2.43 - j * 0.136,
        1.818,
        0.039,
        0.229,
        0.014,
      ).rotation.x = 0.16
    box(g, paint, 0, 1.028, -2.102, 1.2, 0.154, 0.405, 0.04)
    box(g, accent, 0, 1.122, -2.244, 1.21, 0.036, 0.104)
    box(g, red, 0, 0.354, -2.074, 0.143, 0.092, 0.095)
    ball(g, carbon, 0, 0.691, -0.088, 0.339, 0.164, 0.56)
    ball(g, tip, 0, 0.936, -0.136, 0.207, 0.231, 0.212)
    ball(g, '#13162d', 0, 0.987, -0.083, 0.211, 0.108, 0.202)
    ball(g, '!#59d8fb', 0, 0.992, 0.017, 0.178, 0.021, 0.105)
    const halo = tor(g, carbon, 0, 1.19, -0.042, 0.339, 0.029)
    halo.rotation.x = Math.PI / 2
    halo.scale.y = 1.28
    rod(g, carbon, [0, 0.656, 0.55], [0, 1.19, 0.391], 0.027)
    ball(
      g,
      new T.MeshBasicMaterial({ color: '#060619', transparent: true, opacity: 0.74 }),
      0,
      0.009,
      0,
      1.083,
      0.012,
      2.52,
    )
    return { g, wheels }
  }
  function can(pack, texture) {
    const jpg = atob(texture),
      pixels = new Uint8Array(jpg.length)
    for (let i = 0; i < jpg.length; i++) pixels[i] = jpg.charCodeAt(i)
    const label = new T.DataTexture(pixels, 384, 960, T.RGBAFormat)
    label.colorSpace = T.SRGBColorSpace
    label.magFilter = T.LinearFilter
    label.minFilter = T.LinearFilter
    label.needsUpdate = true
    const body = new T.CylinderGeometry(0.5, 0.5, 2.36, 144, 1, true)
    const uv = body.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const a = uv.getX(i) * Math.PI * 2
      uv.setXY(i, 0.5 + 0.473 * Math.sin(a), 0.951 - 0.9 * uv.getY(i))
    }
    mesh(pack, body, new T.MeshBasicMaterial({ map: label }))
    for (let d of [-1, 1]) {
      cyl(pack, silver, 0, d * 1.191, 0, 0.474, 0.061)
      tor(pack, silver, 0, d * 1.224, 0, 0.446, 0.022).rotation.x = Math.PI / 2
    }
    cyl(pack, '#949da9', 0, 1.224, 0, 0.408, 0.009)
    const hole = ball(pack, '#212331', 0, 1.238, 0.15, 0.17, 0.008, 0.147)
    const lever = group(pack, 0, 1.246, 0.018)
    const ring = tor(lever, '#dedcea', 0, 0.029, -0.145, 0.103, 0.029)
    ring.rotation.x = Math.PI / 2
    ring.scale.y = 1.29
    box(lever, silver, 0, 0.023, 0.017, 0.169, 0.036, 0.151, 0.013)
    cyl(lever, '#63677a', 0, 0.052, 0, 0.03, 0.025)
    const backdrop = mesh(
      pack,
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        depthWrite: false,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',
        fragmentShader: `varying vec2 v;void main(){vec2 q=(v-.5)*vec2(1.8,1.);float d=length(q);vec3 c=mix(vec3(.16,.38,.94),vec3(.015,.024,.105),smoothstep(.16,.87,d));c+=vec3(.07,.1,.21)*exp(-abs(q.y+.365)*30.);gl_FragColor=vec4(c,1.);}`,
      }),
    )
    backdrop.frustumCulled = false
    backdrop.renderOrder = -2
    return { lever, hole }
  }

  // Tile a curved path from a longitudinal coordinate and a lateral offset.
  function ribbon(road, pos) {
    const strip = (left, right, y, c, step = 2, alt = false) => {
      if (!(step > 0) || step < 0.1) throw Error('invalid strip step')
      let pts = [],
        idx = []
      for (let j = -90; j < 90; j += step) {
        if (alt && Math.floor((j + 90) / step) % 2) continue
        const a = pts.length / 3
        for (let n of [j, j + step]) for (let m of [left, right]) pts.push(m, y, n)
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
      }
      let geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
      geo.setIndex(idx)
      const m = mesh(
        road,
        geo,
        new T.MeshBasicMaterial({ color: c?.isTexture ? '#ffffff' : c, side: T.DoubleSide }),
      )
      m.userData.strip = pts
      if (c?.isTexture) {
        m.material.map = c
        m.material.color.set('#ffffff')
        geo.setAttribute(
          'uv',
          new T.Float32BufferAttribute(
            Array.from({ length: pts.length / 3 }, (_, i) => [
              pts[3 * i] / 4,
              pts[3 * i + 2] / 4,
            ]).flat(),
            2,
          ),
        )
      }
    }
    function sample(z) {
      for (let m of road.children)
        if (m.userData.strip) {
          let xyz = m.geometry.attributes.position,
            P = m.userData.strip
          for (let j = 0; j < P.length; j += 3) {
            let q = pos(P[j + 2] + Math.floor(z / 12) * 12, P[j], P[j + 1])
            xyz.setXYZ(j / 3, q.x, q.y, q.z)
          }
          xyz.needsUpdate = true
          m.frustumCulled = false
        }
    }
    return { strip, sample }
  }
  return { ribbon, V, group, box, cyl, ball, tor, rod, dark, carbon, red, gold, silver, tex, car, can }
}
export function follow(obj, position, yaw, distance, radius = 0.357) {
  obj.g.position.copy(position)
  obj.g.rotation.y = yaw
  for (const wheel of obj.wheels) wheel.rotation.x = distance / radius
}
export function aim(camera, c, t, zoom = 1) {
  camera.fov = c.fov / zoom
  camera.updateProjectionMatrix()
  camera.position.lerpVectors(new T.Vector3(...c.from), new T.Vector3(...c.to), t)
  camera.lookAt(new T.Vector3(...c.look).lerp(new T.Vector3(...c.endLook), t))
}
