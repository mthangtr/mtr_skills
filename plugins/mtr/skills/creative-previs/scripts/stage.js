import { kit, motors, follow, aim } from './modules/rigs.js'
import { composite } from './modules/composite.js'
// Pure local-frame seeks. Scene coordinates use Three.js Y-up, front toward +Z.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const mix = (a, b, t) => a + (b - a) * t
const ease = (x) => {
  const t = Math.max(0, Math.min(x, 1))
  return t * t * (3 - 2 * t)
}
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const mesh = (parent, g, m, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(g, m)
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
const mat = (color, metalness = 0, roughness = 0.42) =>
  new T.MeshStandardMaterial({ color, roughness, metalness })
const box = (x, y, z, r) => new RoundedBoxGeometry(x, y, z, 5, r)
const cylinder = (r, h) => new T.CylinderGeometry(r, r, h, 96)
function shader(uniforms, body) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: `
 varying vec3 P,N,V;
 void main(){
  P=position;
  N=normalize(normalMatrix*normal);
  vec4 mv=modelViewMatrix*vec4(position,1.);
  V=-mv.xyz;
  gl_Position=projectionMatrix*mv;
 }`,
    fragmentShader: `
 varying vec3 P,N,V;
 uniform float sweep,energy;
 uniform vec3 tint;
 float gauss(float a,float w){return exp(-a*a/(w*w));}
 float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
 void main(){
 vec3 n=normalize(N), v=normalize(V);
 float f=1.-max(dot(n,v),0.);
 vec3 r=reflect(-v,n);
 vec3 c;
 ${body}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
function bottle(parent, a, lights) {
  const u = { ...lights, tint: { value: new T.Color(a.color) } }
  const glass = shader(
    u,
    `
 float x=P.x,y=P.y;
 float edge=1.-smoothstep(.53,.74,abs(x));
 float stripe=gauss(x-sweep,.14);
 float wave=sin(y*2.+x*7.)*.018;
 float line=gauss(y+.80+wave,.025);
 float curve=gauss(y+.735-x*x*.14,.1);
 vec3 gold=vec3(1.,.52,.13);
 vec3 white=vec3(1.,.87,.68);
 float centre=gauss(x-.18,.55);
 float bottom=gauss(y+.50,.53);
 c=mix(vec3(.021,.006,.011),tint*(.32+1.27*bottom),edge*centre);
 c+=gold*(line+curve*centre)*.83;
 c+=vec3(.3,.07,.026)*gauss(y-.55,.25);
 c*=1.-.82*gauss(abs(x)-.587,.024);
 c+=white*(.4*gauss(abs(x)-.625,.008)+.5*gauss(y-.856,.014));
 c+=gold*(.62*gauss(abs(r.x)-.86,.087)+.45*gauss(r.y-.76,.15));
 c+=white*(.52*gauss(r.x+.64,.12)+.5*gauss(r.y-.92,.057));
 c+=white*(gauss(x-.649,.011)+.78*gauss(x+.665,.016));
 c+=gold*.18*gauss(y-.50-.01*pow(abs(x)/.7,9.),.005);
 c+=white*stripe*(.21+.28*abs(n.x));
 c+=white*gauss(x-sweep+.058,.008)*.16;
 c=mix(c,vec3(.13,.064,.033),smoothstep(.65,.99,f));
 c+=gold*.5*pow(f,6.);
 c*=energy;
 c+=.002*hash(gl_FragCoord.xy);
 `,
  )
  mesh(parent, box(1.48, 1.94, 0.78, 0.14), glass, 0, 1.0)
  const gold = shader(
    u,
    `c=(vec3(.34,.155,.05)+vec3(1.,.73,.34)*(gauss(r.x+.49,.36)+.8*gauss(r.x-.8,.13)+.6*gauss(P.x-sweep,.1)))*energy;`,
  )
  mesh(parent, cylinder(0.295, 0.23), gold, 0, 2.04)
  const cap = shader(
    u,
    `
 float ridge=pow(.5+.5*cos(atan(P.x,P.z)*116.),3.);
 float soft=gauss(r.x+.66,.44)+.4*gauss(r.x-.94,.22);
 c=(vec3(.005,.003,.006)+vec3(.29,.24,.21)*soft*(.085+.59*ridge)
 +vec3(.33,.17,.07)*gauss(abs(P.y)-.265,.004)+.065*gauss(P.x-sweep,.15))*energy;
 `,
  )
  mesh(parent, cylinder(0.45, 0.54), cap, 0, 2.4)
  mesh(parent, cylinder(0.455, 0.018), gold, 0, 2.14)
  const paper = document.createElement('canvas')
  paper.width = 1280
  paper.height = 1024
  const g = paper.getContext('2d')
  g.fillStyle = '#fffaf3'
  g.fillRect(0, 0, 1280, 1024)
  g.fillStyle = '#1e1013'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.strokeStyle = '#c0a57f'
  g.lineWidth = 3
  g.strokeRect(26, 26, 1228, 972)
  const line = (txt, y, size, tracking, font = 'serif') => {
    g.letterSpacing = tracking + 'px'
    g.font = size + 'px ' + font
    g.fillText(txt, 640 + tracking / 2, y, 1120)
  }
  line('✧', 165, 115, 0)
  if (a.mark) line(a.mark, 484, 285, 27)
  if (a.descriptor) line(a.descriptor, 710, 46, 14, 'sans-serif')
  g.fillRect(570, 868, 140, 3)
  const tex = new T.CanvasTexture(paper)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  const label = mesh(
    parent,
    new T.PlaneGeometry(0.92, 0.736),
    new T.MeshBasicMaterial({ map: tex }),
    0,
    1.064,
    0.393,
  )
  label.material.onBeforeCompile = (shader) => {
    shader.uniforms.sweep = u.sweep
    shader.fragmentShader =
      'uniform float sweep;' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.rgb*=.014+.975*smoothstep(-.42,.54,sweep-(vMapUv.x-.5)*.80);',
      )
  }
  return (t, x, energy) => label.material.color.setScalar(energy)
}
function rock(parent, a, lights) {
  const u = { ...lights, tint: { value: new T.Color(a.color) } }
  const m = shader(
    u,
    `
 vec2 q=vec2(P.x+P.z*.53,P.y+P.z*.53);
 float grain=hash(floor(q*190.));
 float dust=hash(floor(q*670.));
 float grit=hash(floor(q*77.));
 float top=smoothstep(.2,.95,n.y);
 float shadow=smoothstep(.49,1.14,length(vec2(P.x*.74,(P.z-.19)*1.55)));
 vec3 amber=vec3(.66,.39,.24);
 c=(tint+amber*(top*.091+.008))*(.17+grain*grain*1.5+dust*.38+grit*.38)*energy;
 c*=mix(1.,.08+.92*shadow,top);
 c+=vec3(.067,.026,.012)*shadow*top*gauss(P.x-1.,.6);
 c*=smoothstep(-.28,.54,P.y);
 `,
  )
  const geo = box(4.6, 1.65, 1.76, 0.06)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    pos.setY(
      i,
      pos.getY(i) + 0.023 * Math.sin(11 * x + z) * Math.cos(9 * z - x) + 0.009 * Math.sin(34 * x),
    )
  }
  geo.computeVertexNormals()
  const o = mesh(parent, geo, m, 0, -0.808, -0.13)
  o.rotation.y = 0.12
}
function person(group, a) {
  const skin = mat('#cf9270'),
    cloth = mat(a.color),
    dark = mat('#231b27')
  const sphere = (parent, x, y, z, sx, sy, sz, m) =>
    mesh(parent, new T.SphereGeometry(1, 24, 20), m, x, y, z).scale.set(sx, sy, sz)
  const head = new T.Group()
  head.position.y = 1.59
  group.add(head)
  sphere(head, 0, 0, 0, 0.112, 0.142, 0.12, skin)
  sphere(head, 0, 0.064, -0.025, 0.115, 0.098, 0.11, dark)
  sphere(head, 0, -0.012, 0.112, 0.018, 0.021, 0.022, skin)
  mesh(group, cylinder(0.052, 0.12), skin, 0, 1.437)
  mesh(group, box(0.41, 0.53, 0.235, 0.096), cloth, 0, 1.185)
  const mouth = sphere(head, 0, -0.046, 0.116, 0.019, 0.003, 0.006, dark)
  const arms = []
  for (const side of [-1, 1]) {
    sphere(head, 0.045 * side, 0.018, 0.109, 0.011, 0.009, 0.009, dark)
    mesh(group, cylinder(0.083, 0.9), dark, side * 0.105, 0.49)
    mesh(group, box(0.165, 0.095, 0.28, 0.043), dark, side * 0.105, 0.055, 0.046)
    const arm = new T.Group()
    arm.position.set(side * 0.225, 1.36, 0)
    group.add(arm)
    mesh(arm, cylinder(0.06, 0.305), cloth, 0, -0.133)
    const forearm = new T.Group()
    arm.add(forearm)
    forearm.position.y = -0.285
    mesh(forearm, cylinder(0.047, 0.25), skin, 0, -0.125)
    sphere(forearm, 0, -0.293, 0, 0.052, 0.084, 0.036, skin)
    arms.push({ arm, forearm })
  }
  const foot = new T.Mesh(
    new T.CircleGeometry(0.34, 40),
    new T.MeshBasicMaterial({ color: 0x090811, transparent: true, opacity: 0.46 }),
  )
  foot.rotation.x = -Math.PI / 2
  group.add(foot)
  return (t, x, e, o) => {
    if (mouth) mouth.y = 0.003 + 0.011 * (o.speech || 0)
    head.rotation.set(
      mix(o.startPitch || 0, o.pitch || 0, t),
      mix(o.startGaze || 0, o.gaze || 0, t),
      0,
      'YXZ',
    )
    const active = o.arm === 'right' ? 1 : 0
    arms.forEach(({ arm, forearm }, i) => {
      const lift = i === active ? mix(o.startGesture || 0, o.gesture || 0, t) : 0
      arm.rotation.x = -0.1 - 0.61 * lift
      forearm.rotation.x = -0.14 - 0.87 * lift
    })
    group.hand = arms[active].forearm
  }
}
function createStage(p, renderer) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, p.width / p.height, 0.01, 500)
  const lights = { sweep: { value: 0 }, energy: { value: 1 } }
  const sun = new T.DirectionalLight()
  scene.add(new T.HemisphereLight(0xffecdc, 0x48303b, 1.25), sun)
  const shapes = {
    disc: () => new T.CircleGeometry(0.5, 96),
    box: () => box(1, 1, 1, 0.05),
    orb: () => new T.SphereGeometry(0.5, 48, 32),
    ring: () => new T.TorusGeometry(0.42, 0.065, 18, 64),
    column: () => cylinder(0.36, 1),
  }
  const groups = new Map()
  const assets = new Map(p.assets.map((a) => [a.id, a]))
  const bg = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { ...lights, topColor: { value: new T.Color() }, low: { value: new T.Color() } },
    vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 st;
 uniform vec3 topColor,low;
 uniform float energy,sweep;
 void main(){
 vec2 xy=st-vec2(.84+.044*sweep,.39);
 float h=exp(-dot(xy*vec2(1.54,3.82),xy*vec2(1.54,3.82)));
 float band=smoothstep(.0,.55,st.y+.48*st.x)*.24;
 vec3 c=mix(topColor,low,h*.81)*energy;
 c+=vec3(.064,.009,.027)*band;
 float ray=st.y-.51*st.x;
 c*=.54+.46*smoothstep(.015,.19,ray);
 c+=vec3(.128,.040,.021)*exp(-pow(abs(ray-.11)*7.5,2.));
 float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(d-.5)*.014;
 }`,
  })
  const plane = mesh(scene, new T.PlaneGeometry(2, 2), bg)
  plane.renderOrder = -100
  plane.frustumCulled = false
  return (s, frame, zoom) => {
    const cam = s.camera,
      t = ease(frame / ((s.frames - 1) * cam.settle))
    const l = s.light,
      x = mix(...l.sweep, t)
    lights.sweep.value = x
    lights.energy.value = l.strength
    bg.uniforms.topColor.value.set(l.sky)
    bg.uniforms.low.value.set(l.horizon)
    sun.position.set(-3 + x, 4, 5)
    sun.color.set(l.key)
    sun.intensity = l.strength * 2
    camera.fov = cam.fov / zoom
    camera.updateProjectionMatrix()
    camera.position.set(...lerp(cam.from, cam.to, t))
    camera.lookAt(...lerp(cam.look, cam.endLook, t))
    for (const g of groups.values()) g.visible = false
    const hands = new Map()
    s.actors.forEach((o, i) => {
      const id = o.ref + '-' + i,
        a = assets.get(o.ref)
      if (!groups.has(id)) {
        const g = new T.Group()
        scene.add(g)
        groups.set(id, g)
        if (shapes[a.kind])
          mesh(
            g,
            shapes[a.kind](),
            a.kind === 'disc'
              ? new T.MeshBasicMaterial({ color: a.color, side: T.DoubleSide })
              : mat(a.color),
          )
        else g.tick = { person, bottle, slab: rock }[a.kind](g, a, lights)
      }
      const g = groups.get(id)
      g.visible = true
      g.position.set(...lerp(o.from, o.to, t))
      g.rotation.y = mix(o.turn || 0, o.endTurn ?? o.turn ?? 0, t)
      g.scale.setScalar(o.scale || 1)
      g.tick?.(t, x, l.strength, o)
      if (o.handOf) g.position.add(hands.get(o.handOf))
      if (g.hand) hands.set(o.ref, g.hand.localToWorld(new T.Vector3(0, -0.293, 0)))
    })
    renderer.render(scene, camera)
  }
}
export function makePlayer(p, canvas, timeline, factory, config) {
  canvas.width = p.width
  canvas.height = p.height
  const ctx = canvas.getContext('2d'),
    renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(p.width, p.height)
  const helpers = { mesh, mix, ease, lerp }
  const { width, height, fps } = p
  const asset = (id) => {
    const a = p.assets.find((a) => a.id === id)
    if (!a) throw Error('unknown asset ' + id)
    const { role, prompt, source, locks, ...visual } = a
    return visual
  }
  const custom = factory?.({
    T,
    renderer,
    width,
    height,
    fps,
    asset,
    events: timeline.events,
    params: config.params,
    textures: config.textures,
    kit: kit(helpers),
    motors: motors(helpers),
    follow,
    aim,
    ...helpers,
  })
  if (factory && (typeof custom?.sample !== 'function' || typeof custom.dispose !== 'function'))
    throw Error('scene must implement sample and dispose')
  const draw = custom ? null : createStage(p, renderer)
  const layer = document.createElement('canvas')
  layer.width = p.width
  layer.height = p.height
  const g = layer.getContext('2d')
  function shot(i, n, alpha = 1, zoom = 1) {
    const s = p.shots[i]
    const f = (timeline?.starts[i] ?? 0) + n
    const speech = (id) => {
      const line = timeline?.lines.find(
        (l) => !l.offscreen && l.speaker === id && l.start <= f && l.stop > f,
      )
      if (!line) return 0
      const phase = f - line.start
      return line.envelope?.[phase] ?? Math.abs(Math.sin(phase * 0.57))
    }
    if (custom) {
      const { cues, cut, beat, intent, entry, exit, action, sound, ...image } = s
      custom.sample({ shot: image, frame: f, local: n, view: timeline.views[s.id], zoom, speech })
    } else
      draw(
        timeline ? { ...s, actors: s.actors.map((a) => ({ ...a, speech: speech(a.ref) })) } : s,
        n,
        zoom,
      )
    g.drawImage(renderer.domElement, 0, 0)
    if (timeline) composite(g, width, height, f, timeline.overlays)
    for (const c of s.titles) {
      if (n < c.start || n >= c.stop) continue
      const v = c.fade ? ease((n - c.start) / c.fade) : 1
      const [x, y] = lerp(c.from || c.at, c.at, v)
      const size = c.size * p.height,
        tracking = (c.tracking || 0) * size
      g.save()
      g.globalAlpha = v
      g.fillStyle = c.ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = size + 'px ' + (c.font || 'sans-serif')
      g.letterSpacing = tracking + 'px'
      if (g.measureText(c.copy).width > p.width * 2 * Math.min(x, 1 - x) + 1)
        throw Error('title outside frame ' + c.copy)
      g.fillText(c.copy, x * p.width + tracking / 2, y * p.height)
      g.restore()
    }
    ctx.globalAlpha = alpha
    ctx.drawImage(layer, 0, 0)
    ctx.globalAlpha = 1
  }
  function seek(n, zoom = 1) {
    let start = 0,
      last
    p.shots.forEach((s, i) => {
      if (n >= start && n < start + s.frames) {
        shot(i, n - start, last ? (n - start + 1) / (last.overlap + 1) : 1, zoom)
        last = s
      }
      start += s.frames - s.overlap
    })
    return last.id
  }
  return {
    shot,
    seek,
    dispose() {
      custom?.dispose()
      renderer.dispose()
    },
  }
}
