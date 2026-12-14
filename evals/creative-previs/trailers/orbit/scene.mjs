export function createScene({ T, renderer, width, height, aim, lerp }) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(35, 2, 0.01, 200)
  const u = { time: { value: 0 }, i: { value: 1 }, t: { value: 0 } }
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: u,
      vertexShader:
        'varying vec2 v; void main(){v=(uv-.5)*vec2(2.,1.);gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `
varying vec2 v;
uniform float time,i,t;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(b),h(b+vec2(1,0)),f.x),mix(h(b+vec2(0,1)),h(b+1.),f.x),f.y);}
void main(){
vec2 p=v+vec2(.09*t+i*.1,0.);
vec2 s=p*125.; if(i==7.||i==8.)s.x=(v.x+t*3.)*13.;
float star=step(.94,h(floor(s)))*exp(-45.*dot(fract(s)-.5,fract(s)-.5));
float haze=n(p*4.)*.55+n(p*12.)*.27+n(p*45.)*.13+n(p*153.)*.05;
vec3 col=vec3(.009,.017,.042)+vec3(.06,.21,.33)*haze*haze+star*vec3(.68,.89,1.);
if(i<3.){
vec2 b=v+vec2(.74+t*.09,1.68);float d=length(b)-1.55;
vec3 ice=vec3(.25,.76,1.);
col+=ice*(exp(-abs(d)*21.)*.72+exp(-abs(d)*240.));
if(d<0.)col=ice*(.035+haze*haze*exp(7.*d)*1.25+exp(95.*d));
}else{
float rad=i==11.?.29:(i==4.||i==6.||i==8.?.55:.27);
vec2 b=(v-vec2(i==11.?0.:i==10.?.04:.41,.045))/(rad*(1.+.18*t));
b=mat2(.98,-.2,.2,.98)*b;
if(i==5.||i==8.){
 float z=i==5.?.252-.025*t:.37+.74*t*t;
 b=(v-vec2((1.-t)*.06,.04))/z;
 float a=i==5.?-.18+.04*t:-.14+t*.69;
 b=mat2(cos(a),sin(a),-sin(a),cos(a))*b;
}
float d=length(b);float a=atan(b.y,b.x);
float fumes=.4+.6*n(vec2(a*7.-time,d*23.));
vec3 fire=vec3(1.,.29,.068);
col+=fire*(.18*exp(-abs(d-1.)*1.8)+fumes*exp(-abs(d-1.)*8.));
col+=vec3(1.,.88,.53)*exp(-abs(d-1.)*90.);
if(d<.99)col*=exp((d-.99)*46.);
float band=abs(b.y-.075*sin(2.*b.x));
col+=fire*exp(-band*13.-abs(b.x)*.44)*(.4+haze)+vec3(1.,.79,.56)*exp(-band*115.-abs(b.x)*.56);
if(i==11.)col*=.37;
}
col*=1.07-.39*dot(v,v);
if(i==5.||i==8.){
 vec3 fire=vec3(1.,.29,.068); vec2 c=vec2(abs(v.x),v.y);
 float hull=max(c.x+abs(c.y)*.46-.877,abs(c.y)-.454);
 if(hull>-.015) col=vec3(.07,.13,.18)*(.27+.69*cos(67.*hull))+.22*fire*exp(-abs(hull+.015)*77.);
 float strut=abs(c.x-.58+c.y*.38);
 if(strut<.042)col=vec3(.012,.024,.04)+.24*fire*exp(-abs(strut-.039)*380.);
 if(c.y<-.32+.16*c.x*c.x){
 col=vec3(.009,.018,.035)+vec3(.05,.12,.16)*exp(-abs(c.y+.32-.16*c.x*c.x)*75.);
 if(c.x>.46&&c.x<.84&&abs(c.y+.394-.16*c.x*c.x)<.015&&fract(c.x*36.)<.73)col=h(vec2(floor(c.x*36.),floor(time*3.)))>.74?fire:vec3(.1,.65,.85);
 }
 if(c.x<.085&&abs(c.y-.04)<.085&&min(c.x,abs(c.y-.04))<.0017&&length(c-vec2(0,.04))>.05)col+=vec3(.3,.8,.95);
 if(abs(c.x-.4)<.02&&abs(c.y)<.15&&fract(c.y*40.)<.1)col+=vec3(.25,.8,.95);
}
if(i==9.)col+=pow(t,9.)*1.6;
if(i==11.)col*=1.-smoothstep(.74,1.,t);
gl_FragColor=vec4(col+.031*(h(v*900.+time)-.5),1.);
}`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -20
  scene.add(sky)
  const bird = new T.Group()
  scene.add(bird)
  let seed = 42
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const white = new T.MeshStandardMaterial({ color: 0xf8ebd8 }),
    dark = new T.MeshStandardMaterial({ color: 0x364458 }),
    red = new T.MeshStandardMaterial({ color: 0xce4b12 }),
    blue = new T.MeshBasicMaterial({ color: 0x52faff }),
    lamp = new T.MeshBasicMaterial({ color: 0xff4422 })
  function part(geo, mat, x, y = 0, z = 0) {
    let m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    bird.add(m)
    return m
  }
  const block = (mat, x, y, z, a, b, c) => part(new T.BoxGeometry(a, b, c), mat, x, y, z)
  const drum = (mat, x, r, l, r2 = r) =>
    (part(new T.CylinderGeometry(r, r2, l, 24), mat, x).rotation.z = -Math.PI / 2)
  drum(dark, 0, 0.22, 3.3)
  drum(white, 1.15, 0.34, 0.84, 0.45)
  drum(dark, 1.63, 0.19, 0.22, 0.34)
  drum(blue, 1.56, 0.347, 0.031)
  for (let x of [-0.87, 0.17]) {
    for (let [r, b, m] of [
      [0.79, 0.059, white],
      [0.72, 0.026, dark],
      [0.835, 0.012, blue],
    ])
      part(new T.TorusGeometry(r, b, 7, 64), m, x).rotation.y = Math.PI / 2
    for (let j = 0; j < 8; j++) {
      let a = j * 0.7854
      block(
        j % 2 ? red : white,
        x,
        0.49 * Math.cos(a),
        0.49 * Math.sin(a),
        0.12,
        0.56,
        0.06,
      ).rotation.x = a
    }
  }
  for (let j = 0; j < 52; j++) {
    let a = rng() * 6.28
    block(
      [white, dark, red, dark][j % 4],
      rng() * 2.2 - 1.4,
      0.23 * Math.cos(a),
      0.23 * Math.sin(a),
      0.1 + rng() * 0.35,
      0.085,
      0.093,
    ).rotation.x = a
  }
  for (let j = 0; j < 9; j++) block(blue, 0.84 + j * 0.072, 0.03, 0.43 - j * 0.009, 0.036, 0.055, 0.038)
  drum(white, -1.41, 0.32, 0.44)
  drum(red, -1.65, 0.31, 0.1)
  drum(dark, -1.79, 0.23, 0.21, 0.37)
  drum(blue, -1.91, 0.32, 0.046)
  block(lamp, 0.17, 0.846, 0, 0.09, 0.06, 0.09)
  const jet = part(
    new T.CylinderGeometry(0.285, 0, 1, 24),
    new T.MeshBasicMaterial({ color: 0x42dfff, transparent: true, opacity: 0.57 }),
    -2.4,
  )
  jet.rotation.z = -Math.PI / 2
  const fleet = []
  for (let j = -2; j <= 2; j++)
    for (let k = -1; k <= 1; k++)
      if (j || k) {
        const clone = bird.clone()
        scene.add(clone)
        clone.position.set(j * 4.6 - 0.8 + k * 0.65, k * 2.54, -rng() * 3)
        fleet.push(clone)
      }
  const key = new T.DirectionalLight(0xbfeaff, 3.5)
  key.position.set(-3, 6, 1)
  const rim = new T.DirectionalLight(0xff8141, 6)
  rim.position.set(5, -1, -3)
  scene.add(key, rim, new T.HemisphereLight(0xabcfff, 0x536a9a, 0.62))
  return {
    sample({ shot, local, frame, zoom }) {
      const i = Number(shot.id.slice(1)),
        t = local / (shot.frames - 1),
        q = t * t * (3 - 2 * t)
      u.i.value = i
      u.t.value = q
      u.time.value = frame / 24
      aim(cam, shot.camera, q, zoom)
      bird.visible = i < 11 && i !== 5 && i !== 8
      for (let c of fleet) {
        c.visible = i === 10
        c.rotation.set(t * 0.48, -0.63, 0.12)
      }
      if (i < 11) {
        let o = shot.actors[1]
        bird.position.set(...lerp(o.from, o.to, q))
        bird.rotation.set(
          frame * 0.005,
          -0.63 + 0.16 * Math.sin(frame * 0.014),
          i === 6 ? 0.12 - 0.39 * q : i === 7 ? -0.24 : 0.12,
        )
        bird.scale.setScalar(i === 9 ? 1 - q : 1)
        lamp.color.setHex(local < 33 && local % 9 < 5 ? 0xffebad : 0x992611)
        let length = i === 6 ? 0.1 + q * 2 : i === 7 || i === 8 ? 2 : 0.1
        jet.scale.y = length
        jet.position.x = -1.93 - length / 2
      }
      renderer.render(scene, cam)
    },
    dispose() {
      scene.clear()
    },
  }
}
