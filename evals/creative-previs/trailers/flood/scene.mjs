export function createScene({ T, renderer, width, height, aim, lerp, asset, kit }) {
  let scene = new T.Scene(),
    cam = new T.PerspectiveCamera(40, width / height, 0.05, 700),
    key = new T.DirectionalLight(0xffe2ae, 2.6)
  key.position.set(-4, 6, 3)
  scene.add(key, new T.HemisphereLight(0xfff6ea, 0x489097, 1.8))
  scene.fog = new T.FogExp2(0xf2d3b1, 0.007)
  let seed = 33,
    r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let cube = new T.BoxGeometry(),
    ball = new T.IcosahedronGeometry(1, 1)
  function m(parent, c, x, y, z, w, h, d, b = false, lit = false) {
    let o = new T.Mesh(
      b ? ball : cube,
      lit
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, flatShading: true }),
    )
    parent.add(o)
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  let sky = new T.Mesh(
    new T.SphereGeometry(500, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 v;void main(){vec3 n=normalize(v);gl_FragColor=vec4(mix(vec3(1.,.67,.38),vec3(.035,.19,.27),smoothstep(-.1,.52,n.y))+vec3(1.,.83,.48)*(1.-smoothstep(.051,.054,length(n-normalize(vec3(.34,.16,-1.))))),1.);\n#include <colorspace_fragment>\n}',
    }),
  )
  scene.add(sky)
  m(scene, 0x167080, 0, -1, 0, 600, 2, 600)
  let dark = 0x132835,
    iv = 0xfff2c6,
    red = 0xff3915
  for (let i = 0; i < 95; i++) {
    let x = i ? r() * 340 - 215 : 0,
      z = i ? -12 - r() * 140 : 0,
      h = i ? 5 + r() * Math.min(57, -z * 0.6) : 20,
      w = i ? 5 + r() * 9 : 7
    let b = m(scene, i ? 0x214451 : dark, x, h / 2, z, w, h, w)
    m(scene, dark, x, h + 0.5, z - 2, w * 0.7, 1, 2)
    m(scene, iv, x, h - 0.25, z, w + 0.3, 0.35, w + 0.3)
    for (let j = 1; j < h / 3; j++)
      m(scene, r() < 0.3 ? 0xffb855 : 0x4f808a, x, h - j * 3, z + w / 2, w * 0.84, 0.45, 0.1)
  }
  for (let i = 0; i < 180; i++)
    m(scene, 0x8cb2ae, r() * 300 - 150, 0.1, r() * 140 - 40, r() * 12, 0.08, 0.3)
  let bird = kit.group(scene),
    sea = kit.group(scene),
    kid = kit.group(scene),
    pose = kit.portrait(kid, asset('kid'))
  let child = kid.children[0]
  for (let d of [-1, 1]) {
    m(child, dark, 0.112 * d, 0.24, 0, 0.135, 0.4, 0.14)
    m(child, iv, 0.112 * d, 0.073, 0.04, 0.096, 0.079, 0.162, true)
  }
  m(bird, red, 0, 0, 0, 2.6, 1.3, 1.25, true)
  m(bird, dark, 1, 0.3, 0, 1.75, 0.97, 1.22, true)
  m(bird, red, -3, 0.4, 0, 5, 0.53, 0.56).rotation.z = -0.13
  m(bird, red, -5.2, 1, 0, 0.58, 1.9, 0.19).rotation.z = 0.24
  for (let z of [-1, 1]) {
    m(bird, dark, 0, -1.55, z, 4, 0.13, 0.16)
    for (let x of [-1, 1]) m(bird, dark, x, -1.15, z, 0.12, 0.86, 0.13)
    m(bird, iv, -0.83, 0, z * 1.14, 0.58, 0.2, 0.08)
    m(bird, iv, -0.83, 0, z * 1.14, 0.2, 0.56, 0.09)
  }
  m(bird, dark, 0, 1.4, 0, 0.17, 0.9, 0.17)
  let rotor = m(bird, dark, 0, 1.85, 0, 12, 0.07, 0.24)
  m(bird, iv, 2, -0.46, 0.47, 0.26, 0.16, 0.21, true, true)
  let surf = new T.PlaneGeometry(420, 1, 110, 42)
  surf.rotateY(Math.PI / 2)
  let wave = new T.Mesh(
    surf,
    new T.MeshStandardMaterial({ color: 0x0a5564, side: T.DoubleSide, flatShading: true }),
  )
  sea.add(wave)
  surf.boundingSphere = new T.Sphere(new T.Vector3(), 300)
  let drops = Array.from({ length: 430 }, (_, i) => [
    m(sea, i % 3 ? 0xd4eee0 : 0x66babb, 0, 0, 0, 1, 1, 1, true),
    r() * 280 - 130,
    r(),
    r(),
  ])
  return {
    sample({ shot, local, frame, zoom, speech }) {
      let t = local / (shot.frames - 1),
        [a, b, c] = shot.actors
      aim(cam, shot.camera, t, zoom)
      sky.position.copy(cam.position)
      bird.position.set(...lerp(a.from, a.to, t))
      bird.rotation.y = -(a.turn + (a.endTurn - a.turn) * t)
      bird.rotation.z = (a.from[1] - a.to[1]) * 0.03 * Math.sin(Math.PI * t)
      rotor.rotation.y = frame * 0.66
      let reach = c.startGesture + (c.gesture - c.startGesture) * Math.min(t * 2, 1),
        wavelet = Math.sin(frame * 0.24)
      pose({
        o: { ...c, turn: 1.22 },
        q: t,
        talk: speech('kid'),
        pitch: -0.27 - 0.025 * wavelet,
        worry: 1,
        reach,
        contact: [0.4 + 0.065 * wavelet, 21.49 + 0.06 * wavelet, 0.4],
        blink: Math.min(1, Math.abs((frame % 71) - 37) / 2),
      })
      sea.position.set(...lerp(b.from, b.to, t))
      let H = (z) => 63 + 5 * Math.sin(z * 0.09 + frame * 0.04) + 2 * Math.cos(z * 0.41 + frame * 0.1)
      let p = surf.attributes.position
      for (let i = 0; i < p.count; i++) {
        let z = p.getZ(i),
          u = 1 - Math.floor(i / 111) / 42
        p.setXY(
          i,
          -13 * Math.sin(u * Math.PI) +
            3 * Math.cos(z * 0.15 + u * 7) +
            Math.sin(z + frame * 0.23 + u * 18),
          -3 + u * H(z),
        )
      }
      p.needsUpdate = true
      surf.computeVertexNormals()
      for (let [o, z, v, k] of drops) {
        let u = (v + frame * 0.024) % 1
        o.position.set(-7 + u * 21, H(z) - 4 + u * 13 - u * u * 29 + k * 6, z)
        o.scale.setScalar((1 - u) * 6 * k + 0.45)
      }
      scene.visible = !['title', 'out'].includes(shot.id)
      scene.background = new T.Color(0x06181f)
      renderer.render(scene, cam)
    },
    dispose() {
      scene.clear()
    },
  }
}
