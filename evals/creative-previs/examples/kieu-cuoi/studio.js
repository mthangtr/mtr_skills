// Scene-specific Three.js rig. Insert before makePlayer inside a disposable skill copy.
function createStage(p, renderer) {
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,2,.015,30)
  const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
  function shape(parent,geo,col,x,y,z){
    const m=new T.Mesh(geo,typeof col==='string'&&col.startsWith('!')?new T.MeshBasicMaterial({color:col.slice(1)}):new T.MeshStandardMaterial({color:col,roughness:.78}))
    parent.add(m);m.position.set(x,y,z);return m
  }
  const ball=(g,c,x,y,z,a,b,d)=>{let m=shape(g,new T.SphereGeometry(1,28,20),c,x,y,z);m.scale.set(a,b,d);return m}
  const block=(g,c,x,y,z,w,h,d,r=0)=>shape(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)
  const tube=(g,c,x,y,z,a,b,h)=>shape(g,new T.CylinderGeometry(a,b,h,36),c,x,y,z)
  const rod=(g,c,r)=>{let m=tube(g,c,0,0,0,r,r,1);return(a,b)=>{
    let start=new T.Vector3(...a),end=new T.Vector3(...b)
    m.position.lerpVectors(start,end,.5);m.scale.y=start.distanceTo(end)
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
  }}
  const wood='#603831',black='#221c26',brass='#c58a43',cream='#ffe3b2'
  const sun=new T.DirectionalLight('#ffdfb5',2.3),rim=new T.DirectionalLight('#ffb15e',3)
  sun.position.set(-3,4,3);rim.position.set(-2,2,-4)
  scene.add(sun,rim,new T.HemisphereLight('#ffeacf','#bea1ab',1.6))
  scene.background=new T.Color('#284349')
  scene.fog=new T.FogExp2('#735454',.093)
  // A timber portrait studio. Repeated photographs echo the last composition.
  const room=group(scene)
  block(room,'#21444b',0,1,-2.5,8,5,.1)
  block(room,'#533631',0,0,0,9,.03,9)
  for(const side of [-1,1]){
    let wall=group(room,3*side,0,0);wall.rotation.y=-side*Math.PI/2
    block(wall,'#224448',0,1,0,9,5,.1)
    for(let k=-3;k<=3;k++){
      block(wall,wood,k,1.5,.07,.06,3,.12)
      if(side<0){
        block(wall,'!#ffdc96',k+.5,1.65,.09,.91,1.84,.04)
        for(let j=0;j<11;j++)block(wall,'#703d26',k+.5,.86+j*.16,.13,.94,.08,.05).rotation.x=.42
      }else{
        block(wall,'#19333b',k+.5,1.6,.09,.92,1.7,.04)
        block(wall,brass,k+.5,1.6,.12,.025,1.55,.035)
      }
    }
  }
  for(let k=-5;k<=5;k++){
    block(room,wood,k*.6,1,-2.39,.035,4,.08)
    for(let j=0;j<2;j++){
      let g=group(room,k*.6,1.28+j*.66,-2.28)
      g.rotation.z=.02*Math.sin(k*5+j)
      block(g,wood,0,0,0,.43,.53,.045)
      block(g,'#c7a67a',0,0,.03,.392,.49,.02)
      block(g,'#72554b',0,0,.046,.31,.388,.008)
      for(let side of [-1,1]){
        ball(g,'#d09b69',side*.065,.052,.054,.055,.066,.01)
        ball(g,'#36252a',side*.065,.079,.055,.058,.05,.01)
        ball(g,side>0?'#ad7048':'#30434a',side*.065,-.105,.056,.085,.09,.01)
      }
    }
  }
  block(room,wood,0,.87,-2.25,6,.08,.52)
  for(let k of [-1.62,1.62]){
    tube(room,black,k,2.66,-1.33,.008,.008,1.47)
    tube(room,brass,k,1.98,-1.33,.05,.22,.16)
    ball(room,'!#ffdc92',k,1.88,-1.33,.1,.075,.1)
    let lamp=new T.PointLight('#ffb048',1,2.2);lamp.position.set(k,1.8,-1.33);room.add(lamp)
  }
  const cam=group(scene);cam.rotation.y=-.405;cam.rotation.x=.21
  for(let j=0;j<3;j++)rod(cam,wood,.023)([0,-.08,0],[.4*Math.cos(j*2.094),-1.29,.4*Math.sin(j*2.094)])
  block(cam,black,0,0,0,.292,.176,.11,.014)
  block(cam,'#b6b0a4',0,.076,0,.298,.042,.118,.009)
  block(cam,black,0,.105,0,.088,.044,.106,.006)
  for(let [z,r,c] of [[-.103,.082,black],[-.159,.072,brass],[-.17,.063,'#191426'],[-.181,.046,'#254151']])tube(cam,c,0,0,z,r,r,z===-.103?.108:.014).rotation.x=Math.PI/2
  tube(cam,brass,-.094,.106,0,.021,.021,.02)
  block(cam,'#463331',0,-.017,.058,.211,.109,.012,.006)
  block(cam,brass,0,-.017,.066,.055,.041,.004)
  block(cam,black,0,-.017,.069,.048,.034,.004)
  block(cam,'#395465',0,.105,.054,.06,.032,.007)
  const led=ball(cam,'!#ff3622',.109,.03,.059,.009,.009,.009)
  function sister(k){
    const g=group(scene), a=p.assets[k],skin=k?'#db926d':'#ce845e',hair=k?'#4b2622':'#221b24',cloth=a.color
    const h=group(g,0,1.54,0)
    tube(g,cloth,0,.87,0,.16,.254,.96)
    ball(g,cloth,0,1.253,0,.233,.166,.141)
    tube(g,skin,0,1.436,0,.078,.07,.18)
    tube(g,k?cream:cloth,0,1.389,0,.086,.118,.052)
    for(let j=0;j<5;j++) ball(g,brass,0,1.32-j*.064,.144,.009,.009,.009)
    if(k)for(let d of [-1,1])block(g,cream,d*.062,1.363,.111,.093,.081,.018,.008).rotation.z=d*.58
    ball(h,hair,0,.048,-.047,.168,k?.197:.181,.144)
    if(k)block(h,hair,0,.009,-.069,.334,.292,.201,.085)
    else ball(h,hair,0,-.004,-.19,.104,.102,.1)
    ball(h,skin,0,.014,.015,.145,.172,.142)
    ball(h,skin,0,-.006,.15,.019,.025,.023)
    const eyes=[],brows=[]
    for(const d of [-1,1]){
      ball(h,skin,d*.143,0,.009,.024,.035,.022)
      if(!k) ball(h,brass,d*.153,-.038,.018,.014,.022,.014)
      ball(h,hair,d*.132,.074,k?-.005:-.021,.043,k?.156:.106,.095)
      const eye=group(h,d*.059,.012,.146);eye.rotation.y=d*.41
      ball(eye,'#fff1cf',0,0,0,.024,.014,.005)
      ball(eye,black,d*-.002,0,.004,.012,.014,.005)
      ball(eye,'!#ffffff',-.004,.005,.01,.003,.003,.002)
      eyes.push(eye)
      brows.push(ball(h,hair,d*.061,.05,.143,.032,.005,.006))
    }
    for(let d of [-1,1]){
      const fringe=ball(h,hair,d*.072,.152,.08,.105,.06,.079)
      fringe.rotation.z=d*-.46
    }
    const mouth=ball(h,'#742e2b',0,-.061,.143,.032,.004,.006)
    const smile=shape(h,new T.TorusGeometry(.038,.004,8,24,1.6),'#742e2b',0,-.029,.146)
    smile.rotation.z=-2.37
    const arm=rod(g,cloth,.061),fore=rod(g,cloth,.049)
    const wrist=ball(g,skin,0,0,0,.047,.052,.048)
    const other=rod(g,cloth,.062);other([.17,1.29,0],[.193,.8,.052])
    const elbow=ball(g,cloth,0,0,0,.064,.064,.064)
    return (s,i,n,f,t)=>{
      const o=s.actors[k],d=k?-1:1
      const q=i===8?ease((n-(k?8:0))/78):t
      g.position.set(...lerp(o.from,o.to,q))
      g.rotation.y=mix(o.turn,o.endTurn,q)
      g.position.y+=.005*Math.sin(f*.086+k)+ (i===8?.018*Math.sin(q*4*Math.PI):0)
      const touch=ease((f-501)/24)-ease((f-531)/22)
      const down=k?.16*(ease((f-350)/12)-ease((f-372)/20)):
        .42*(1-ease(f/42))+.49*(ease((f-463)/39)-ease((f-536)/33))
      const talk=s.titles[0]&&s.cues[0].ref===a.id&&n>=s.titles[0].start&&n<s.titles[0].stop-6
      h.rotation.y=d*.29*(1-ease((f-550)/79))-(k?.63:.18)*ease((f-617)/50)-down*.87*d
      h.rotation.x=.21*ease((f-620)/45)+down+.025*Math.sin(f*.1)+ (talk?.032*Math.sin(n*.3):0)
      h.rotation.z=-d*.10*ease((f-643)/33)+(k?.104*(ease((f-90)/24)-ease((f-142)/20)):0)
      smile.visible=f>=(k?641:668)
      mouth.visible=!smile.visible
      mouth.scale.y=.004+(talk?.012*Math.abs(Math.sin(n*.57)):0)
      mouth.scale.x=.03+.01*ease((f-615)/46)
      eyes.forEach((eye,j)=>{
        eye.scale.y=1-.97*Math.pow(Math.max(0,Math.cos((Math.min(f,635)-(k?117:326))*Math.PI/53)),95)
        brows[j].position.y=.05+.012*(talk?Math.sin(n*.13):0)+.007*(1-k)*Math.sin(f*.04)
        brows[j].rotation.z=(j?1:-1)*(.05-.21*(ease((f-415)/44)-ease((f-567)/56)))
      })
      const reach=k?0:touch
      const end=g.worldToLocal(new T.Vector3(-.45,1.45,.837))
      const mid=[-.19,1.04+.24*reach,.07+.18*reach],tip=lerp([-.19,.835,.14],end.toArray(),reach)
      arm([-.163,1.298,0],mid);fore(mid,tip);elbow.position.set(...mid);wrist.position.set(...tip)
    }
  }
  const actors=[sister(0),sister(1)]
  return (s,n,zoom)=>{
    const i=p.shots.indexOf(s),t=ease(n/((s.frames-1)*s.camera.settle)),c=s.camera
    const f=p.shots.slice(0,i).reduce((a,b)=>a+b.frames,0)+n
    cam.visible=i!==9;cam.position.set(...s.actors[2].from)
    led.visible=f>=526&&(f-526)%12<7
    camera.fov=c.fov/zoom;camera.updateProjectionMatrix()
    camera.position.set(...lerp(c.from,c.to,t));camera.lookAt(...lerp(c.look,c.endLook,t))
    actors.forEach(fn=>fn(s,i,n,Math.min(681,f),t))
    renderer.render(scene,camera)
  }
}
