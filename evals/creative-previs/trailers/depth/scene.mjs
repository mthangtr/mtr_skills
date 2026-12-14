export function createScene({ T, renderer, aim, width, height, ease, lerp, events: E, fps, asset }) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(40, width / height, 0.015, 300)
  let seed = 56
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function group(parent) {
    const g = new T.Group()
    parent.add(g)
    return g
  }
  const sub = group(scene),
    reef = group(scene),
    giant = group(scene),
    dark = '#031321',
    gold = asset('sub').color
  const mat = (color) => new T.MeshBasicMaterial({ color })
  function mesh(parent, geo, m, x = 0, y = 0, z = 0) {
    let g = new T.Mesh(geo, m)
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  const ball = (p, r, m, x, y, z) => mesh(p, new T.SphereGeometry(r, 40, 24), m, x, y, z)
  const ring = (p, r, h, m, z) => mesh(p, new T.TorusGeometry(r, h, 6, 96), m, 0, 0, z)
  let sea = mesh(
    scene,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `varying vec2 v;uniform float tick; void main(){
 float d=v.x-.32*v.y+.014*sin(16.*v.y+tick*.5);
 float rays=.7+.11*sin(d*58.+tick*.36)+.08*sin(d*142.-tick*.24)+.08*cos(d*34.);
 float edge=1.-smoothstep(.25,.89,length(v-vec2(.45,.7)));
 vec3 c=vec3(.005,.018,.057)+vec3(.012,.36,.47)*rays*pow(v.y+.13,1.75)*edge;
 gl_FragColor=vec4(c,1.);}`,
      uniforms: { tick: { value: 0 } },
    }),
  )
  sea.frustumCulled = false
  sea.renderOrder = -10
  let snow = []
  for (let i = 0; i < 5800; i++) snow.push(24 * (rnd() - 0.5), 20 * (rnd() - 0.5), 20 * rnd() - 12)
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(snow, 3))
  let dust = new T.Points(
    geo,
    new T.PointsMaterial({
      color: '#88faff',
      size: 0.025,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  )
  scene.add(dust)
  let light = new T.DirectionalLight('#fff0c9', 2.3)
  light.position.set(-4, 6, 3)
  scene.add(light, new T.HemisphereLight('#adf9ff', '#1b3348', 1.2))
  let metal = new T.MeshStandardMaterial({ color: gold, roughness: 0.33 }),
    black = mat(dark),
    white = mat('#fff8ce')
  ball(sub, 0.44, metal)
  ball(sub, 0.32, black, 0, 0, 0.19)
  ring(sub, 0.278, 0.024, white, 0.35)
  ring(sub, 0.13, 0.013, mat(gold), 0.487)
  ball(sub, 0.046, white, 0.05, 0.05, 0.51)
  for (let i of [-1, 1]) {
    mesh(sub, new T.BoxGeometry(0.17, 0.37, 0.29), black, 0.42 * i)
    mesh(sub, new T.BoxGeometry(0.13, 0.29, 0.3), metal, 0.46 * i)
    mesh(sub, new T.BoxGeometry(0.095, 0.038, 0.31), white, 0.46 * i, 0.06)
  }
  const cable = group(scene)
  mesh(cable, new T.CylinderGeometry(0.023, 0.023, 22, 12), mat(gold), 0, 11)
  mesh(cable, new T.CylinderGeometry(0.083, 0.083, 0.14, 12), metal)
  const sonar = ring(sub, 1, 0.006, mat('#ffdc75'), 0.04)
  function bloom(parent, n) {
    let strands = []
    for (let i = 0; i < n; i++) {
      let a = (6.283 * i) / n,
        h = 1.3 + rnd() * 0.87,
        w = rnd() * 0.56,
        tilt = rnd() * 0.34
      let pt = (t) => {
        let b = a + w * t + 0.22 * Math.sin(t * 5 + tilt),
          r = 0.37 + h * t
        return [Math.cos(b) * r, Math.sin(b) * r, tilt + 0.22 * Math.sin(t * 7 + a * 5)]
      }
      for (let j = 0; j < 45; j++) strands.push(...pt(j / 45), ...pt((j + 1) / 45))
    }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(strands, 3))
    let lines = new T.LineSegments(
      g,
      new T.LineBasicMaterial({
        color: '#66ffdc',
        transparent: true,
        opacity: 0.58,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    parent.add(lines)
    ball(parent, 0.45, black)
    let tint = mat('#77ffee')
    for (let [r, h, z] of [
      [0.4, 0.018, 0.27],
      [0.32, 0.006, 0.35],
      [0.23, 0.024, 0.4],
      [0.13, 0.008, 0.44],
    ])
      ring(parent, r, h, tint, z)
    let specks = []
    for (let i = 0; i < n * 9; i++) {
      let a = rnd() * 6.28,
        r = 0.5 + rnd() ** 2 * 1.7
      specks.push(Math.cos(a) * r, Math.sin(a) * r, rnd() * 0.7)
    }
    let b = new T.BufferGeometry()
    b.setAttribute('position', new T.Float32BufferAttribute(specks, 3))
    let pts = new T.Points(b, new T.PointsMaterial({ color: '#ecffcb', size: 0.018 }))
    parent.add(pts)
    return (t, size, c) => {
      lines.material.color.set(c)
      tint.color.set(c)
      lines.rotation.z = t * 0.32
      pts.rotation.z = -t * 0.13
      lines.scale.setScalar(1 + 0.135 * Math.sin(t * 4))
      parent.scale.setScalar(size * (1 + 0.06 * Math.sin(t * 4)))
    }
  }
  const small = bloom(reef, 184),
    big = bloom(giant, 360)
  giant.position.set(2, -3, -13)
  return {
    sample({ shot, local, frame, zoom }) {
      let q = ease(local / (shot.frames - 1)),
        t = frame / fps
      aim(cam, shot.camera, q, zoom)
      sea.material.uniforms.tick.value = t
      dust.position.set(0.3 * Math.sin(t), 0.15 * t, 0)
      dust.rotation.z = t * 0.04
      for (let [i, g] of [sub, reef].entries()) {
        let o = shot.actors[i]
        g.position.set(...lerp(o.from, o.to, q))
      }
      sub.rotation.z = 0.13 * Math.sin(3 * t)
      sub.rotation.y = 0.23 + 0.2 * Math.sin(t * 1.5)
      cable.position.copy(sub.position)
      cable.position.y += 0.46 + Math.max(0, frame - E.turn) * 0.17
      let phase = frame - (frame >= E.again ? E.again : E.ping)
      sonar.visible = phase >= 0 && phase < 32
      sonar.scale.setScalar(0.46 + phase * 0.123)
      let cold = asset('reef').color
      small(
        t,
        frame < E.echo ? 0.52 : frame < E.red ? 1 : frame < E.break ? 1.47 : frame < E.sting ? 0.5 : 1,
        frame < E.echo ? '#1e8493' : frame < E.red ? cold : frame < E.sting ? '#ff4738' : gold,
      )
      big(t, 12, cold)
      giant.visible = frame >= E.break && frame < E.title
      sub.visible = frame < E.title
      reef.visible = frame < E.title || frame >= E.sting
      sea.visible = frame < E.title || frame >= E.sting
      scene.background = new T.Color('#010812')
      renderer.render(scene, cam)
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      scene.clear()
    },
  }
}
