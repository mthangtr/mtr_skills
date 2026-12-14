export function createScene({ T, renderer, kit, aim, ease, params, events: e, asset, width, height }) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, width / height, 0.015, 30)
  const { group, ball, block, tube, rod, portrait, wood, black, brass } = kit
  const sun = new T.DirectionalLight('#ffdfb5', 2.3),
    rim = new T.DirectionalLight('#ffb15e', 3)
  sun.position.set(-3, 4, 3)
  rim.position.set(-2, 2, -4)
  scene.add(sun, rim, new T.HemisphereLight('#ffeacf', '#bea1ab', 1.6))
  scene.background = new T.Color('#284349')
  scene.fog = new T.FogExp2('#735454', 0.093)
  // A timber portrait studio. Repeated photographs echo the last composition.
  const room = group(scene)
  block(room, params.wall, 0, 1, -2.5, 8, 5, 0.1)
  block(room, '#533631', 0, 0, 0, 9, 0.03, 9)
  for (const side of [-1, 1]) {
    let wall = group(room, 3 * side, 0, 0)
    wall.rotation.y = (-side * Math.PI) / 2
    block(wall, '#224448', 0, 1, 0, 9, 5, 0.1)
    for (let k = -3; k <= 3; k++) {
      block(wall, wood, k, 1.5, 0.07, 0.06, 3, 0.12)
      if (side < 0) {
        block(wall, '!#ffdc96', k + 0.5, 1.65, 0.09, 0.91, 1.84, 0.04)
        for (let j = 0; j < 11; j++)
          block(wall, '#703d26', k + 0.5, 0.86 + j * 0.16, 0.13, 0.94, 0.08, 0.05).rotation.x = 0.42
      } else {
        block(wall, '#19333b', k + 0.5, 1.6, 0.09, 0.92, 1.7, 0.04)
        block(wall, brass, k + 0.5, 1.6, 0.12, 0.025, 1.55, 0.035)
      }
    }
  }
  for (let k = -5; k <= 5; k++) {
    block(room, wood, k * 0.6, 1, -2.39, 0.035, 4, 0.08)
    for (let j = 0; j < 2; j++) {
      let g = group(room, k * 0.6, 1.28 + j * 0.66, -2.28)
      g.rotation.z = 0.02 * Math.sin(k * 5 + j)
      block(g, wood, 0, 0, 0, 0.43, 0.53, 0.045)
      block(g, '#c7a67a', 0, 0, 0.03, 0.392, 0.49, 0.02)
      block(g, '#72554b', 0, 0, 0.046, 0.31, 0.388, 0.008)
      for (let side of [-1, 1]) {
        ball(g, '#d09b69', side * 0.065, 0.052, 0.054, 0.055, 0.066, 0.01)
        ball(g, '#36252a', side * 0.065, 0.079, 0.055, 0.058, 0.05, 0.01)
        ball(g, side > 0 ? '#ad7048' : '#30434a', side * 0.065, -0.105, 0.056, 0.085, 0.09, 0.01)
      }
    }
  }
  block(room, wood, 0, 0.87, -2.25, 6, 0.08, 0.52)
  for (let k of [-1.62, 1.62]) {
    tube(room, black, k, 2.66, -1.33, 0.008, 0.008, 1.47)
    tube(room, brass, k, 1.98, -1.33, 0.05, 0.22, 0.16)
    ball(room, '!#ffdc92', k, 1.88, -1.33, 0.1, 0.075, 0.1)
    let lamp = new T.PointLight('#ffb048', 1, 2.2)
    lamp.position.set(k, 1.8, -1.33)
    room.add(lamp)
  }
  const cam = group(scene)
  cam.rotation.y = -0.405
  cam.rotation.x = 0.21
  for (let j = 0; j < 3; j++)
    rod(cam, wood, 0.023)([0, -0.08, 0], [0.4 * Math.cos(j * 2.094), -1.29, 0.4 * Math.sin(j * 2.094)])
  block(cam, black, 0, 0, 0, 0.292, 0.176, 0.11, 0.014)
  block(cam, '#b6b0a4', 0, 0.076, 0, 0.298, 0.042, 0.118, 0.009)
  block(cam, black, 0, 0.105, 0, 0.088, 0.044, 0.106, 0.006)
  for (let [z, r, c] of [
    [-0.103, 0.082, black],
    [-0.159, 0.072, brass],
    [-0.17, 0.063, '#191426'],
    [-0.181, 0.046, '#254151'],
  ])
    tube(cam, c, 0, 0, z, r, r, z === -0.103 ? 0.108 : 0.014).rotation.x = Math.PI / 2
  tube(cam, black, -0.094, 0.1, 0, 0.034, 0.034, 0.01)
  const timer = tube(cam, '#f1a42e', -0.094, 0.115, 0, 0.028, 0.028, 0.028)
  block(cam, '#463331', 0, -0.017, 0.058, 0.211, 0.109, 0.012, 0.006)
  block(cam, brass, 0, -0.017, 0.066, 0.055, 0.041, 0.004)
  block(cam, black, 0, -0.017, 0.069, 0.048, 0.034, 0.004)
  block(cam, '#395465', 0, 0.105, 0.054, 0.06, 0.032, 0.007)
  const led = ball(cam, '!#ff3622', 0.109, 0.03, 0.059, 0.009, 0.009, 0.009)

  // Warm bounce from the print counter. Keep the key side fixed across reverses.
  const bounce = new T.PointLight('#ffd9a9', 1.25, 3.6)
  bounce.position.set(0.45, 1.52, 1.12)
  scene.add(bounce)
  const cast = params.people.map((id, k) => portrait(scene, asset(id), k))
  const at = (f, event, offset, duration) => ease((f - e[event] - offset) / duration)
  return {
    sample({ shot: s, local: n, frame, zoom, view, speech }) {
      const f = Math.min(e.freeze, frame),
        t = ease(n / ((s.frames - 1) * s.camera.settle))
      cam.visible = view !== 'portrait'
      cam.position.set(...s.actors.find((a) => a.ref === params.prop).from)
      led.visible = f >= e.press && (f - e.press) % 12 < 7
      aim(camera, s.camera, t, zoom)
      timer.position.y = 0.118 - 0.011 * (at(f, 'press', -2, 2) - at(f, 'release', 0, 4))
      const button = timer.localToWorld(new T.Vector3(0, 0.014, 0)).toArray()
      cast.forEach((pose, k) => {
        const d = k ? -1 : 1,
          id = params.people[k],
          o = s.actors.find((a) => a.ref === id)
        const q = view === 'move' ? ease((n - (k ? 8 : 0)) / (s.frames - 18)) : t
        const down = k
          ? 0.16 * (at(f, 'line6', -4, 12) - at(f, 'line6', 18, 20))
          : 0.42 * (1 - ease(f / 42)) + 0.49 * (at(f, 'look', 0, 39) - at(f, 'press', 10, 33))
        const talk = speech(id)
        pose({
          o,
          q,
          talk,
          bob:
            0.005 * Math.sin(f * 0.086 + k) + (view === 'move' ? 0.018 * Math.sin(q * 4 * Math.PI) : 0),
          yaw:
            d * 0.29 * (1 - at(f, 'move', -2, 79)) -
            (k ? 0.63 : 0.18) * at(f, 'portrait', -31, 50) -
            down * 0.87 * d,
          pitch: 0.21 * at(f, 'portrait', -28, 45) + down + 0.025 * Math.sin(f * 0.1) + 0.033 * talk,
          tilt:
            -d * 0.1 * at(f, 'portrait', -5, 33) +
            (k ? 0.104 * (at(f, 'line2', -1, 24) - at(f, 'line2', 51, 20)) : 0),
          smiling: f >= e.portrait + (k ? -7 : 20),
          blink:
            1 -
            0.97 *
              Math.pow(
                Math.max(
                  0,
                  Math.cos(
                    ((Math.min(f, e.portrait - 13) - (k ? e.line2 + 26 : e.line5 + 16)) * Math.PI) / 53,
                  ),
                ),
                95,
              ),
          brow: 0.012 * talk + 0.007 * (1 - k) * Math.sin(f * 0.04),
          worry: at(f, 'line7', 7, 44) - at(f, 'move', 15, 56),
          contact: button,
          reach: k ? 0 : at(f, 'press', -25, 24) - at(f, 'release', 0, 19),
        })
      })
      renderer.render(scene, camera)
    },
    dispose() {
      scene.clear()
    },
  }
}
