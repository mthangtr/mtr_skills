function createStage(p,renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,2,.025,600)
 const V=T.Vector3, group=(g,x=0,y=0,z=0)=>{const a=new T.Group();g.add(a);a.position.set(x,y,z);return a}
 const material=c=>typeof c!=='string'?c:c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.52})
 const box=(g,c,x,y,z,w,h,l,r=0)=>mesh(g,r?new RoundedBoxGeometry(w,h,l,2,r):new T.BoxGeometry(w,h,l),material(c),x,y,z)
 const cyl=(g,c,x,y,z,r,h)=>mesh(g,new T.CylinderGeometry(r,r,h,64),material(c),x,y,z)
 const ball=(g,c,x,y,z,w,h,l)=>{let o=mesh(g,new T.SphereGeometry(1,24,16),material(c),x,y,z);o.scale.set(w,h,l);return o}
 const tor=(g,c,x,y,z,r,t)=>mesh(g,new T.TorusGeometry(r,t,10,64),material(c),x,y,z)
 const rod=(g,c,a,b,r)=>{let A=new V(...a),B=new V(...b),m=cyl(g,c,0,0,0,r,A.distanceTo(B));m.position.lerpVectors(A,B,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());return m}
 const dark='#111526',carbon='#181925',red='!#ff1b35',gold='!#ffbe16',silver='#c9d2df'
 const sun=new T.DirectionalLight('#ffd5a4',2.45),edge=new T.DirectionalLight('#9cbcff',2.2)
 sun.position.set(-6,4,2);edge.position.set(5,3,-4)
 scene.add(sun,edge,new T.HemisphereLight('#ffeaf9','#7d7597',1.53))
 const world=group(scene),pack=group(scene),road=group(world)
 const tex=(w,h,draw)=>{let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const logo=tex(1024,512,(c,w,h)=>{c.fillStyle='#101a40';c.fillRect(0,0,w,h);c.fillStyle='#ffc52b';c.beginPath();c.arc(510,261,196,0,7);c.fill();c.font='bold 224px Helvetica';c.textAlign='center';c.lineWidth=13;c.strokeStyle='white';c.strokeText('Red Bull',512,337);c.fillStyle='#ed113d';c.fillText('Red Bull',512,337)})
 const badge=new T.MeshBasicMaterial({map:logo})
 const car=(rival)=>{
  let g=group(world),paint=rival?'#dbe3e1':'#101c49',accent=rival?'!#06b5bb':red,tip=rival?'!#24cabe':gold,wheels=[]
  box(g,carbon,0,.145,-.32,1.71,.095,3.04,.04)
  box(g,paint,0,.43,-.33,.72,.55,3.05,.21)
  ball(g,paint,0,.64,-1.09,.34,.42,.998)
  ball(g,paint,0,.84,-.74,.218,.367,.41)
  box(g,carbon,0,1.09,-.492,.255,.137,.11,.05)
  // Low tapered nose and broad multi-element wings.
  box(g,paint,0,.385,1.401,.41,.294,2.25,.116).rotation.x=.12
  box(g,tip,0,.285,2.32,.408,.278,.56,.094).rotation.x=.12
  box(g,accent,0,.55,1.37,.078,.016,1.67).rotation.x=.12
  for(let d of [-1,1]){
   ball(g,paint,d*.465,.377,-.48,.323,.269,1.006)
   box(g,carbon,d*.512,.446,.316,.369,.159,.204,.062)
   box(g,accent,d*.777,.352,-.422,.028,.069,1.259,.012)
   box(g,accent,d*.84,.222,-.357,.027,.025,2.3)
   let panel=mesh(g,new T.PlaneGeometry(.95,.365),badge,d*.78,.451,-.47);panel.rotation.y=d*Math.PI/2
   if(rival)panel.visible=false
   box(g,paint,d*.899,.255,2.24,.051,.255,.62,.02)
   box(g,accent,d*.899,.363,2.24,.056,.03,.62)
   box(g,paint,d*.591,.869,-2.074,.048,.492,.59,.022)
   rod(g,carbon,[d*.206,.25,-1.8],[d*.184,1,-2.1],.036)
   rod(g,paint,[d*.29,.66,.245],[d*.59,.766,.34],.02)
   box(g,tip,d*.58,.756,.338,.17,.084,.102,.038)
   for(let z of [-1.58,1.63]){
    const wheel=group(g,d*.84,.36,z);wheels.push(wheel)
    const w=z<0?.41:.328
    cyl(wheel,'#111119',0,0,0,.357,w).rotation.z=Math.PI/2
    for(let face of [-1,1]){
     const x=face*(w/2+.002)
     tor(wheel,tip,x,0,0,.291,.008).rotation.y=Math.PI/2
     cyl(wheel,'#2a2d36',x,0,0,.234,.014).rotation.z=Math.PI/2
     cyl(wheel,carbon,x*1.05,0,0,.176,.023).rotation.z=Math.PI/2
     cyl(wheel,accent,x*1.12,0,0,.047,.02).rotation.z=Math.PI/2
     for(let j=0;j<6;j++){
      let a=j*Math.PI/3
      box(wheel,silver,x*1.095,.116*Math.cos(a),.116*Math.sin(a),.008,.111,.016).rotation.x=a
      if(j%3===0)box(wheel,tip,x*1.03,.317*Math.cos(a),.317*Math.sin(a),.01,.029,.102).rotation.x=a
     }
    }
    for(let t of [-1,1])rod(g,carbon,[d*.19,.36+t*.14,z+t*.49],[d*.84,.376,z],.03)
   }
  }
  for(let j=0;j<3;j++)box(g,j===2?accent:carbon,0,.125+j*.056,2.43-j*.136,1.818,.039,.229,.014).rotation.x=.16
  box(g,paint,0,1.028,-2.102,1.2,.154,.405,.04)
  box(g,accent,0,1.122,-2.244,1.21,.036,.104)
  box(g,red,0,.354,-2.074,.143,.092,.095)
  ball(g,carbon,0,.691,-.088,.339,.164,.56)
  ball(g,tip,0,.936,-.136,.207,.231,.212)
  ball(g,'#13162d',0,.987,-.083,.211,.108,.202)
  ball(g,'!#59d8fb',0,.992,.017,.178,.021,.105)
  const halo=tor(g,carbon,0,1.19,-.042,.339,.029);halo.rotation.x=Math.PI/2;halo.scale.y=1.28
  rod(g,carbon,[0,.656,.55],[0,1.19,.391],.027)
  ball(g,new T.MeshBasicMaterial({color:'#060619',transparent:true,opacity:.74}),0,.009,0,1.083,.012,2.52)
  return {g,wheels}
 }
 const blue=car(false),white=car(true)
 const sky=mesh(world,new T.SphereGeometry(365,40,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 n=normalize(v);float h=max(n.y,0.);vec3 c=mix(vec3(1.,.44,.235),vec3(.12,.13,.38),smoothstep(.0,.32,h));float d=distance(n,normalize(vec3(-.31,.14,1.)));c+=vec3(1.,.7,.32)*(.12/(.06+d*4.)+smoothstep(.053,.049,d));gl_FragColor=vec4(c,1.);}`}))
 const path=s=>9*Math.sin(s*.026)+4*Math.sin(s*.046),angle=s=>Math.atan(.234*Math.cos(s*.026)+.184*Math.cos(s*.046))
 const pos=(s,x,y)=>new V(path(s)+Math.cos(angle(s))*x,y,s-Math.sin(angle(s))*x)
 const strip=(left,right,y,c,step=2,alt=false)=>{
   let pts=[],idx=[]
   for(let j=-90;j<90;j+=step){
    if(alt&&Math.floor((j+90)/step)%2)continue
    const a=pts.length/3
    for(let n of [j,j+step])for(let m of [left,right])pts.push(m,y,n)
    idx.push(a,a+2,a+1,a+1,a+2,a+3)
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx)
   const m=mesh(road,geo,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.userData.strip=pts
 }
 strip(-110,110,-.05,'#534353');strip(-7,7,0,'#383949')
 for(let d of [-1,1]){
  strip(6.8*d,6.96*d,.012,'#fff2d2')
  strip(7*d,8.2*d,.005,'#ef3141');strip(7*d,8.2*d,.015,'#ffebd7',2,true)
  strip(8.2*d,10*d,0,'#23365e')
  strip(3.2*d,3.28*d,.01,'#77778a',3,true)
  strip(1.06*d,1.29*d,.004,'#30313f')
 }
 const segments=[]
 for(let j=-10;j<=10;j++){
  let a=group(road);segments.push(a)
  for(let d of [-1,1]){
   box(a,d<0?'#13244b':'#232136',d*10,.68,0,.42,1.4,10.35)
   box(a,j%2?red:gold,d*9.75,1.23,0,.1,.085,10.3)
   box(a,'#424563',d*10,2.27,0,.087,2.7,.085)
   box(a,'#303144',d*10,3.42,0,.088,.074,10.32)
   if(j%2===0){
    box(a,'#222138',d*13,4,0,.19,8,.2)
    box(a,'!#fff2cd',d*12.25,8,0,2,.23,.4)
   }
   if(d===1){
    box(a,'#232238',15,1.8,0,6,4.4,10.23)
    for(let y of [2,3.1,4.2])box(a,'#63647b',12,y,0,.19,.38,10)
    box(a,'#171a37',14,5.7,0,7,.19,10.3).rotation.z=.13
   }else{
    box(a,'#252647',-18,1,0,11,2,10.4)
    for(let k=0;k<3;k++)box(a,k===1?'#665879':'#493d60',-14-k*1.4,2.3+k*.64,0,1.8,.62,10.3)
    box(a,'#24203b',-16,5,0,6,.14,10.21).rotation.z=-.12
    let ad=mesh(a,new T.PlaneGeometry(2.2,1),badge,-9.76,.6,0);ad.rotation.y=Math.PI/2
   }
  }
 }
 const skyline=group(world);for(let j=0;j<80;j++){
  let a=j*2.4,h=5+Math.sin(j*34)**4*31
  box(skyline,'#5b506b',Math.sin(a)*128,h/2-2,Math.cos(a)*128,9,h,8)
 }
 const gate=group(world)
 for(let d of [-1,1])box(gate,carbon,d*8,2.68,0,.4,5.7,.55)
 box(gate,carbon,0,5.3,0,16.4,1.64,.56)
 const bulbs=[]
 for(let j=-2;j<=2;j++)for(let k=0;k<2;k++){
  let m=ball(gate,red,j*.99,4.973+k*.648,-.34,.302,.302,.094);bulbs.push(m)
 }
 const finish=group(world)
 for(let j=-14;j<14;j++)for(let k=0;k<3;k++)box(finish,(j+k)%2?'!#fff3de':dark,j*.5,.012,k*.5,.5,.01,.5)
 const jpg=atob('LABELDATA'),pixels=new Uint8Array(jpg.length)
 for(let i=0;i<jpg.length;i++)pixels[i]=jpg.charCodeAt(i)
 const label=new T.DataTexture(pixels,384,960,T.RGBAFormat)
 label.colorSpace=T.SRGBColorSpace;label.magFilter=T.LinearFilter;label.minFilter=T.LinearFilter;label.needsUpdate=true
 const body=new T.CylinderGeometry(.5,.5,2.36,144,1,true)
 const uv=body.attributes.uv
 for(let i=0;i<uv.count;i++){
  const a=uv.getX(i)*Math.PI*2
  uv.setXY(i,.5+.473*Math.sin(a),.951-.90*uv.getY(i))
 }
 mesh(pack,body,new T.MeshBasicMaterial({map:label}))
 for(let d of [-1,1]){
  cyl(pack,silver,0,d*1.191,0,.474,.061)
  tor(pack,silver,0,d*1.224,0,.446,.022).rotation.x=Math.PI/2
 }
 cyl(pack,'#949da9',0,1.224,0,.408,.009)
 const hole=ball(pack,'#212331',0,1.238,.15,.17,.008,.147)
 const lever=group(pack,0,1.246,.018)
 const ring=tor(lever,'#dedcea',0,.029,-.145,.103,.029)
 ring.rotation.x=Math.PI/2;ring.scale.y=1.29
 box(lever,silver,0,.023,.017,.169,.036,.151,.013)
 cyl(lever,'#63677a',0,.052,0,.03,.025)
 const backdrop=mesh(pack,new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',fragmentShader:`varying vec2 v;void main(){vec2 q=(v-.5)*vec2(1.8,1.);float d=length(q);vec3 c=mix(vec3(.16,.38,.94),vec3(.015,.024,.105),smoothstep(.16,.87,d));c+=vec3(.07,.1,.21)*exp(-abs(q.y+.365)*30.);gl_FragColor=vec4(c,1.);}`}))
 backdrop.frustumCulled=false;backdrop.renderOrder=-2
 const sparks=[]
 for(let j=0;j<42;j++)sparks.push(box(world,j%3?'!#ffc451':'!#fff7ba',0,0,0,.012,.012,.24))
 const starts=[];let sum=0;for(let s of p.shots){starts.push(sum);sum+=s.frames}
 const distance=f=>{let t=Math.max(0,(f-160)/24);return 51*(t-2.3*(1-Math.exp(-t/2.3)))}
 const finishS=distance(1140)
 return (s,n,zoom)=>{
  const f=starts[p.shots.indexOf(s)]+n,t=n/(s.frames-1),v=s.cut.split(' · ').at(-1)
  const isPack=s.actors[0].ref==='rb';world.visible=!isPack;pack.visible=isPack
  const c=s.camera,progress=isPack?ease(Math.min(1,t*(v==='hero'?2.1:1))):t
  const eye=new V(...lerp(c.from,c.to,progress)),look=new V(...lerp(c.look,c.endLook,progress))
  cam.fov=c.fov/zoom;cam.updateProjectionMatrix()
  if(isPack){
   scene.fog=null;cam.up.set(0,1,0);cam.position.copy(eye);cam.lookAt(look)
   pack.rotation.y=v==='hero'?.62*(1-progress):v==='drop'?-.12+.22*t:0
   lever.rotation.x=v==='pop'?1.19*ease(t*2.6)-.96*ease((t-.5)*2):f>=160?.23:0
   hole.visible=f>=144
   cam.rotateZ(v==='drop'?-.18:v==='lid'?.5:0)
  }else{
   scene.fog=new T.FogExp2('#cf8594',.009)
   const z=distance(f),a=angle(z),origin=pos(z,0,0)
   world.position.set(-origin.x,0,-z);sky.position.copy(origin)
   skyline.position.z=z
   for(let m of road.children)if(m.userData.strip){
    let xyz=m.geometry.attributes.position,P=m.userData.strip
    for(let j=0;j<P.length;j+=3){
     let q=pos(P[j+2]+Math.floor(z/12)*12,P[j],P[j+1]);xyz.setXYZ(j/3,q.x,q.y,q.z)
    }
    xyz.needsUpdate=true;m.frustumCulled=false
   }
   segments.forEach((m,j)=>{let r=(Math.floor(z/10)+j-10)*10;m.position.copy(pos(r,0,0));m.rotation.y=angle(r)})
   gate.visible=z<50;gate.position.copy(pos(11,0,0));gate.rotation.y=angle(11)
   bulbs.forEach((m,j)=>m.material.color.set(f<160&&Math.floor(j/2)<(f-97)/4?'#ff172b':'#50202a'))
   finish.visible=Math.abs(z-finishS)<75;finish.position.copy(pos(finishS,0,0));finish.rotation.y=angle(finishS)
   const lead=4.65-9.2*ease((f-852)/230)
   for(const [k,obj] of [blue,white].entries()){
    const r=z+k*lead
    obj.g.position.copy(pos(r,k*3,0));obj.g.rotation.y=angle(r)
    obj.wheels.forEach(w=>w.rotation.x=r/.357)
   }
   white.g.visible=f>=800&&f<1160
   for(const [j,streak] of sparks.entries()){
    const u=((f+j*7.39)%14)/14
    streak.visible=(v==='rear'||v==='chase'||v==='launch')&&f>169&&u<(v==='chase'?.7:.27)
    if(streak.visible){
     streak.position.copy(pos(z-1.79-5*u,(j%2?1:-1)*(.32+u*(j%7)*.37),.055+u*(1-u)*(j%9)*.28))
     streak.rotation.y=a+(j%2?-.18:.18);streak.rotation.x=(1-2*u)*.13
    }
   }
   const axis=new V(0,1,0)
   if(v==='top'||v==='pair')cam.up.set(Math.sin(a),0,Math.cos(a));else cam.up.set(0,1,0);cam.position.copy(eye.applyAxisAngle(axis,a));cam.lookAt(look.applyAxisAngle(axis,a))
   if(['fly','arc','sweep','kerb','aerial'].includes(v))cam.rotateZ(.09*(t*2-1))
  }
  renderer.render(scene,cam)
 }
}
