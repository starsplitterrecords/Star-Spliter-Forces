/* The station wall. Everything here is built from code: no model files.
   Wall.setup(canvas) builds it; Wall.slabs(list) puts slabs in the frame; Wall.frame(dt) draws. */
const Wall={};(()=>{
const T=THREE,INK=0x14101f,V=(x,y,z)=>new T.Vector3(x,y,z);let R,scene,cam,ramp,board,props,sign,noola,lamps=[],gems=[],glow=[],hood,drone;
const B=4;Wall.B=B;Wall.calm=0;Wall.goal=0;

/* a box with round edges and smooth corners, so the ink outline closes around it */
function rbox(w,h,d,r=.06,s=3){const g=new T.BoxGeometry(w,h,d,2*s+1,2*s+1,2*s+1),p=g.attributes.position,n=g.attributes.normal,k=2*s+1,v=V(),c=V();r=Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4);
  const snap=(t,L)=>{const i=Math.round((t/L+.5)*k);return i<=s?-L/2+r-r*Math.cos(i/s*Math.PI/2*.999)*1:i>=k-s?L/2-r+r*Math.cos((k-i)/s*Math.PI/2*.999):t};
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.set(snap(v.x,w),snap(v.y,h),snap(v.z,d));c.set(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));v.sub(c);if(v.lengthSq()<1e-9)v.fromBufferAttribute(n,i);v.normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z)}return g}
const cache={};function toon(c,e=0,o={}){const k=c+'|'+e+JSON.stringify(o);return cache[k]=cache[k]||new T.MeshToonMaterial({color:lin(c),gradientMap:ramp,emissive:lin(e),...o})}
/* colors are written the way they look on screen; the renderer wants them linear */
function lin(c){return new T.Color(c).convertSRGBToLinear()}
const inkMat=t=>cache['i'+t]=cache['i'+t]||new T.ShaderMaterial({side:T.BackSide,uniforms:{t:{value:t}},vertexShader:'uniform float t;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*t,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.078,.063,.12,1.);}'});
function add(par,g,m,x=0,y=0,z=0,ink=.025){const o=new T.Mesh(g,typeof m==='number'?toon(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(ink){const q=new T.Mesh(g,inkMat(ink));o.add(q)}par.add(o);return o}
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const cyl=(r,h,n=20,r2=r)=>new T.CylinderGeometry(r,r2,h,n);
function paint(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const flat=(t,o={})=>new T.MeshBasicMaterial({map:t,...o});
/* flat front with round corners; picture area u0..u1, v0..v1 */
function face(w,h,r,u=[0,0,1,1]){const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new T.ShapeGeometry(s,5),p=g.attributes.position,q=g.attributes.uv;for(let i=0;i<p.count;i++)q.setXY(i,u[0]+(p.getX(i)/w+.5)*(u[2]-u[0]),u[1]+(p.getY(i)/h+.5)*(u[3]-u[1]));return g}
const hazard=paint(256,32,(g,w,h)=>{g.fillStyle='#ffa52e';g.fillRect(0,0,w,h);g.fillStyle='#1c1626';for(let i=-1;i<9;i++){g.beginPath();g.moveTo(i*32,h);g.lineTo(i*32+16,h);g.lineTo(i*32+48,0);g.lineTo(i*32+32,0);g.fill()}});
const orbit=(g,x,y,s,c)=>{g.strokeStyle=c;g.lineWidth=s*.09;g.beginPath();g.ellipse(x,y,s,s*.36,0,0,7);g.stroke();g.beginPath();g.ellipse(x,y,s*.36,s,0,0,7);g.stroke();g.fillStyle=c;g.beginPath();g.arc(x,y,s*.13,0,7);g.fill()};

/* crystals: six-sided spikes, leaning out from one point */
function spike(h,r){const g=new T.CylinderGeometry(r*.92,r*.7,h*.7,6,1).toNonIndexed(),t=new T.ConeGeometry(r*.92,h*.34,6,1).toNonIndexed();g.translate(0,h*.35,0);t.translate(0,h*.87,0);const m=new T.BufferGeometry();for(const a of['position','normal']){const A=g.attributes[a].array,C=t.attributes[a].array,o=new Float32Array(A.length+C.length);o.set(A);o.set(C,A.length);m.setAttribute(a,new T.BufferAttribute(o,3))}const smooth=m.attributes.normal.clone();m.computeVertexNormals();m.userData.smooth=smooth;return m}
function cluster(par,x,y,z,ang,s,seed){const c=grp(par,x,y,z);c.rotation.z=ang;let q=seed;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;const n=6;for(let i=0;i<n;i++){const h=s*(i?.45+rnd()*.5:1.15),g=spike(h,h*.17+.02),m=new T.Mesh(g,toon([0xa24df0,0xb86bff,0x8a3be0][i%3],0x3a1070));m.castShadow=true;const ig=g.clone();ig.setAttribute('normal',g.userData.smooth);m.add(new T.Mesh(ig,inkMat(.02)));m.rotation.set((rnd()-.25)*1.1,rnd()*6,i?(i%2?1:-1)*(.25+rnd()*.75):.05,'ZXY');c.add(m)}gems.push({c,k:.75+rnd()*.5});return c}

/* ---- Noola: an octopus in a dome ---- */
function makeNoola(par){const g=grp(par);const suit=0x262c52,trim=0x3d467d;
  add(g,rbox(1.25,.62,.7,.24),suit,0,-.05,0);for(const s of[-1,1]){add(g,new T.SphereGeometry(.27,20,14),trim,s*.66,.08,0);add(g,rbox(.2,.05,.06,.02),new T.MeshBasicMaterial({color:0x7fe6ff}),s*.34,.08,.37,0)}
  add(g,new T.TorusGeometry(.56,.09,10,36).rotateX(Math.PI/2),0x343b6b,0,.36,0);
  const o=grp(g,0,.92,0),skin=toon(0x37c9ea,0x0a3550),dark=toon(0x1c9fd0,0x07304a);
  const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new T.Vector2(.001+.33*Math.sin(Math.PI*Math.min(1,t*.56+.0))*(1+.12*Math.sin(t*5)),.42-t*.62))}
  const head=add(o,new T.SphereGeometry(.32,28,20).scale(1,1.12,.95),skin,0,.1,0,.018);
  const legs=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.4,L=grp(o,Math.cos(a)*.16,-.14,Math.sin(a)*.15);const cv=new T.CatmullRomCurve3([V(0,.06,0),V(.12,-.08,0),V(.2,-.22,0),V(.33,-.24,0),V(.38,-.14,0)]),t=new T.TubeGeometry(cv,16,.062,8),p=t.attributes.position,q=V();for(let j=0;j<p.count;j++){const u=Math.floor(j/9)/16;cv.getPointAt(Math.min(1,u),q);const k=1-.72*u;p.setXYZ(j,q.x+(p.getX(j)-q.x)*k,q.y+(p.getY(j)-q.y)*k,q.z+(p.getZ(j)-q.z)*k)}t.computeVertexNormals();L.rotation.y=-a;add(L,t,i%2?skin:dark,0,0,0,.014);legs.push(L)}
  const eyes=[];for(const s of[-1,1]){const e=grp(o,s*.135,.13,.275);e.rotation.y=s*.35;add(e,new T.SphereGeometry(.088,18,14).scale(1,1.15,.5),new T.MeshBasicMaterial({color:0xffffff}),0,0,0,.013);const pu=add(e,new T.SphereGeometry(.052,14,10).scale(1,1.15,.4),new T.MeshBasicMaterial({color:INK}),0,0,.035,0);add(pu,new T.SphereGeometry(.017,8,6),new T.MeshBasicMaterial({color:0xffffff}),.018,.024,.02,0);eyes.push({e,pu,s})}
  const smile=add(o,new T.TorusGeometry(.055,.012,6,14,Math.PI).rotateZ(Math.PI),new T.MeshBasicMaterial({color:INK}),0,.02,.305,0);
  const blush=[-1,1].map(s=>add(o,new T.CircleGeometry(.035,12),new T.MeshBasicMaterial({color:0xff8fb0,transparent:true,opacity:.6}),s*.215,.045,.235,0));blush.forEach((b,i)=>b.rotation.y=(i?1:-1)*.7);
  /* water, then glass */
  const water=new T.Mesh(new T.SphereGeometry(.655,36,20,0,Math.PI*2,Math.PI*.47,Math.PI*.53),new T.MeshBasicMaterial({color:0x2f6df0,transparent:true,opacity:.34,depthWrite:false}));water.position.y=.92;g.add(water);
  const top=new T.Mesh(new T.CircleGeometry(.65,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x9fe4ff,transparent:true,opacity:.4,depthWrite:false,side:2}));top.position.y=.98;g.add(top);
  const glass=new T.Mesh(new T.SphereGeometry(.68,40,28),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float f=1.-abs(dot(n,v));float h=smoothstep(.955,.965,dot(n,normalize(vec3(-.5,.62,.6))))+.6*smoothstep(.985,.99,dot(n,normalize(vec3(-.22,.72,.66))));float e=smoothstep(.75,.8,f);gl_FragColor=vec4(mix(vec3(.72,.9,1.),vec3(1.),h),max(h*.9,.06+.3*smoothstep(.35,.9,f)+e*.4));}'}));glass.position.y=.92;g.add(glass);
  const rim=new T.Mesh(glass.geometry,inkMat(.028));rim.position.y=.92;g.add(rim);
  const bg=new T.Mesh(new T.SphereGeometry(.675,30,20),new T.MeshBasicMaterial({color:0x274a9c,side:T.BackSide}));bg.position.y=.92;g.add(bg);
  for(const s of[-1,1]){const a=add(g,cyl(.025,.2,8),trim,s*.5,1.5,0,.015);a.rotation.z=-s*.6;add(g,new T.SphereGeometry(.06,12,10),trim,s*.57,1.6,0,.015)}
  noola={g,o,legs,eyes,smile,look:V(0,2,0),joy:0,blink:3}}

function mug(par,x,z){const m=grp(par,x,0,z);const t=paint(256,128,(g,w,h)=>{g.fillStyle='#f4efe4';g.fillRect(0,0,w,h);orbit(g,w*.5,h*.5,34,'#e8902a')});add(m,cyl(.19,.4,26),new T.MeshToonMaterial({map:t,gradientMap:ramp}),0,.2,0);m.children[0].rotation.y=Math.PI;add(m,new T.TorusGeometry(.12,.035,8,20),0xf4efe4,.21,.21,0,.02);add(m,cyl(.16,.02,22),0x4a2410,0,.4,0,0);return m}
function plant(par,x,z,s=1){const p=grp(par,x,0,z);p.scale.setScalar(s);add(p,cyl(.24,.36,18,.18),0xe9e6f5,0,.18,0);add(p,cyl(.21,.03,18),0x4a2f22,0,.36,0,0);const leaf=new T.SphereGeometry(.5,10,14);{const q=leaf.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i)+.5,w=Math.sin(Math.PI*Math.min(1,y))*.22;q.setXYZ(i,q.getX(i)*w*1.1,y,q.getZ(i)*.09-y*y*.55)}leaf.computeVertexNormals()}
  for(let i=0;i<11;i++){const l=add(p,leaf,[0x3fb562,0x2f9a55,0x63cc62][i%3],0,.34,0,.016);l.rotation.set(-.12-(i%3)*.26,i*2.4,0,'YXZ');l.scale.setScalar(.8+(i%4)*.14)}return p}
function microwave(par,x,z){const m=grp(par,x,0,z);add(m,rbox(1.75,1,.8,.07),0x9b97b8,0,.52,0,.03);add(m,rbox(1.22,.76,.06,.03),0x2b2446,-.2,.53,.4,.02);
  const inside=add(m,face(1.06,.6,.05),new T.MeshBasicMaterial({color:0x6a2fc0}),-.2,.53,.44,0);glow.push({m:inside.material,a:new T.Color(0x9a45ff),b:new T.Color(0x21456e)});
  for(let i=0;i<5;i++){const c=add(m,spike(.2+.1*((i*7)%3),.05),toon(0xc78bff,0x5a20a0),-.55+i*.17,.26,.46,0);c.rotation.z=(i-2)*-.14}
  for(const a of[.5,-.5]){const h=add(m,new T.PlaneGeometry(1.42,.16),flat(hazard),-.2,.53,.5+a*.02,0);h.rotation.z=a}
  add(m,rbox(.32,.76,.06,.03),0x4c4768,.64,.53,.4,.02);const num=paint(128,64,(g,w,h)=>{g.fillStyle='#0c2236';g.fillRect(0,0,w,h);g.fillStyle='#7fe6ff';g.font='800 44px "Saira Condensed",sans-serif';g.textAlign='center';g.fillText('SOUP',w/2,48)});add(m,new T.PlaneGeometry(.25,.125),flat(num),.64,.78,.44,0);for(let i=0;i<9;i++)add(m,rbox(.055,.055,.03,.012,2),i===8?0xff6a3c:0xd8d4ea,.56+(i%3)*.08,.6-(i/3|0)*.1,.44,0);return m}
function sticky(par,x,y,z,t,s=.6,r=-.08){const p=paint(256,256,(g,w)=>{g.fillStyle='#ffe066';g.fillRect(0,0,w,w);g.fillStyle='#f0c93c';g.fillRect(0,0,w,40);g.fillStyle='#14101f';g.font='700 74px "Comic Neue","Comic Sans MS",cursive';g.textAlign='center';t.split('|').forEach((l,i,a)=>g.fillText(l,w/2,150+(i-(a.length-1)/2)*70+20))});const m=add(par,rbox(s,s,.02,.008,1),0xffe066,x,y,z,.018);m.rotation.z=r;add(m,new T.PlaneGeometry(s*.97,s*.97),flat(p),0,0,.016,0);return m}
function windowPlanet(par,x,y){const w=grp(par,x,y,.12);const t=paint(512,512,(g,s)=>{g.fillStyle='#0b0d33';g.fillRect(0,0,s,s);const n=g.createRadialGradient(150,130,10,150,130,260);n.addColorStop(0,'#5a2a9c');n.addColorStop(1,'#0b0d3300');g.fillStyle=n;g.fillRect(0,0,s,s);for(let i=0;i<90;i++){g.fillStyle=['#fff','#bfe4ff','#ffd9a0'][i%3];const r=1+(i*37%5)*.6;g.beginPath();g.arc(i*193%s,i*311%s,r,0,7);g.fill()}const p=g.createLinearGradient(180,240,480,520);p.addColorStop(0,'#b9a0ff');p.addColorStop(.5,'#6a4fd0');p.addColorStop(1,'#241a66');g.fillStyle=p;g.beginPath();g.arc(360,420,200,0,7);g.fill();g.save();g.clip();g.strokeStyle='#ffffff55';g.lineWidth=16;for(let i=0;i<6;i++){g.beginPath();g.ellipse(360,250+i*62,240,30,-.25,0,7);g.stroke()}g.restore()});
  add(w,new T.CircleGeometry(1.25,48),flat(t),0,0,.02,0);add(w,new T.TorusGeometry(1.32,.16,14,56),0x6f6a94,0,0,.05,.03);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const b=add(w,cyl(.055,.06,6),0xffa52e,Math.cos(a)*1.32,Math.sin(a)*1.32,.21,.014);b.rotation.x=Math.PI/2}return w}
function vending(par,x,y){const v=grp(par,x,y,.55);add(v,rbox(2.3,4.7,1,.12),0x5c62a8,0,0,0,.035);add(v,rbox(1.5,3.1,.08,.05),0x171238,-.25,.55,.5,.02);const cols=[0xff6a5c,0xffce5c,0x58d08a,0x5cb8ff,0xc78bff,0xff9d3c];for(let r=0;r<4;r++){add(v,rbox(1.4,.05,.2,.02,1),0xb5b2d4,-.25,-.68+r*.74,.58,0);for(let c=0;c<4;c++){const b=add(v,rbox(.26,.42,.12,.04,2),cols[(r*5+c*3)%6],-.78+c*.35,-.43+r*.74,.62,.014);b.rotation.z=((r*3+c)%3-1)*.05}}
  add(v,rbox(.42,1.2,.08,.04),0x2c2752,.84,.9,.5,.02);for(let i=0;i<12;i++)add(v,rbox(.08,.08,.04,.015,1),0xe6e2f6,.74+(i%3)*.1,1.1-(i/3|0)*.12,.56,0);add(v,rbox(1.5,.4,.1,.05),0x171238,-.25,-1.55,.5,.02);
  const t=paint(256,96,(g,w,h)=>{g.fillStyle='#0d1b46';g.fillRect(0,0,w,h);g.fillStyle='#ffce5c';g.font='800 62px "Saira Condensed",sans-serif';g.textAlign='center';g.fillText('SNACKS',w/2,70)});add(v,new T.PlaneGeometry(1.4,.4),flat(t),-.25,2.22-.02,.53,0);return v}
function makeDrone(par){const d=grp(par);add(d,new T.SphereGeometry(.3,28,20),0xe9e6f5,0,0,0,.02);add(d,new T.TorusGeometry(.302,.03,8,40).rotateY(Math.PI/2),0x4c4768,0,0,0,0);const e=grp(d);add(e,cyl(.17,.08,24).rotateX(Math.PI/2),0x2b2446,0,0,.27,.012);const l=add(e,new T.CircleGeometry(.115,24),new T.MeshBasicMaterial({color:0x7fe6ff}),0,0,.315,0);add(e,new T.CircleGeometry(.05,18),new T.MeshBasicMaterial({color:0xffffff}),.03,.03,.32,0);for(const s of[-1,1]){const f=add(d,rbox(.06,.3,.2,.02,2),0xffa52e,s*.36,0,-.02,.015);f.rotation.z=s*.25}drone={d,e,l,to:V(0,0,0)}}

Wall.setup=cv=>{
  R=new T.WebGLRenderer({canvas:cv,antialias:true});R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setClearColor(0x1a1542);
  ramp=new T.DataTexture(new Uint8Array([96,96,176,176,255,255,255,255]),8,1,T.LuminanceFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
  scene=new T.Scene();cam=new T.PerspectiveCamera(26,1,1,80);scene.add(new T.HemisphereLight(0xd8dcff,0x8a6ad0,.78));
  const sun=new T.DirectionalLight(0xfff0dd,.85);sun.position.set(-4.5,7.5,11);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const s=sun.shadow.camera;s.left=-8;s.right=8;s.top=7;s.bottom=-7;s.near=1;s.far=30;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=2;scene.add(sun);
  props=grp(scene);
  /* wall plates */
  const plate=rbox(3.1,3.3,.3,.08);for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const m=add(props,plate,(i+j)%2?0x443d8f:0x3d3785,i*3.16,j*3.36+.3,-.32,.03);m.castShadow=false}
  const pipe=(y,r,c,z)=>{const p=add(Wall.high,cyl(r,24,16).rotateZ(Math.PI/2),c,0,y,z,.025);for(let x=-9;x<=9;x+=2.25)add(Wall.high,cyl(r*1.35,.22,16).rotateZ(Math.PI/2),0xffa52e,x+.6,y,z,.02);return p};
  Wall.high=grp(props);pipe(.62,.13,0x7a74a8,.12);pipe(1.02,.2,0x5d578c,.2);
  for(const x of[-4.4,0,4.4]){add(Wall.high,rbox(2.7,.26,.5,.08),0x4c4768,x,1.62,.3);const l=add(Wall.high,rbox(2.4,.12,.4,.05),new T.MeshBasicMaterial({color:0xffb03c}),x,1.48,.36,.015);glow.push({m:l.material,a:new T.Color(0xffa52e),b:new T.Color(0x9ff0ff)})}
  /* the sign */
  sign=grp(props);add(sign,rbox(4.7,1.12,.3,.12),0x4c4768,0,0,.16,.03);for(const x of[-1.9,1.9])add(sign,rbox(.2,.7,.16,.04),0x7a74a8,x,.75,.06,.02);
  const c=document.createElement('canvas');c.width=1024;c.height=224;sign.cv=c;sign.tx=new T.CanvasTexture(c);sign.tx.encoding=T.sRGBEncoding;sign.tx.anisotropy=8;add(sign,face(4.42,.94,.07),flat(sign.tx),0,0,.325,0);
  /* the frame */
  board=grp(scene);const F=grp(board),w=.42,o=B/2+.1;add(F,rbox(B+.5,B+.5,.12,.04),0x171238,0,0,-.12,0);
  const back=paint(512,512,(g,s)=>{g.fillStyle='#120e2e';g.fillRect(0,0,s,s);g.lineWidth=9;g.lineCap='round';const cs=['#ff8a2a','#4b57c8','#ffce5c','#7a35b8','#2fa7b8'];for(let i=0;i<22;i++){g.strokeStyle=cs[i%5];g.beginPath();let x=(i*83)%s,y=-10;g.moveTo(x,y);while(y<s){y+=30+(i*17+y)%60;g.lineTo(x,y);x+=((i*y|0)%3-1)*34;y+=30;g.lineTo(x,y)}g.stroke()}g.fillStyle='#2b2650';for(let i=0;i<9;i++){const x=(i*157)%460,y=(i*211)%450;g.fillRect(x,y,76,46);g.fillStyle=i%2?'#2b2650':'#3a346a'}});
  add(F,new T.PlaneGeometry(B+.14,B+.14),flat(back),0,0,-.04,0);
  for(const s of[-1,1]){add(F,rbox(B+.2+w*2,w,.72,.09),0x7d78a6,0,s*(o+w/2),.16,.032);add(F,rbox(w,B+.2,.72,.09),0x736e9c,s*(o+w/2),0,.16,.032);
    for(const q of[-1,1]){const k=add(F,rbox(.72,.72,.2,.08),0x5a5480,s*(o+w/2-.05),q*(o+w/2-.05),.5,.028);for(const[a,b]of[[-.2,-.2],[.2,.2],[-.2,.2],[.2,-.2]]){const n=add(k,cyl(.055,.07,6).rotateX(Math.PI/2),0xffa52e,a,b,.12,.014);n.rotation.z=a}
      }
    const h=add(F,new T.PlaneGeometry(1.5,.2),flat(hazard),s*.0,s*(o+w/2),.525,0);h.scale.x=1.1}
  Wall.lampAt=(t,n)=>{/* lamps on the two sides, bottom to top */const s=t<Math.ceil(n/2)?-1:1,k=s<0?t:t-Math.ceil(n/2),m=s<0?Math.ceil(n/2):Math.floor(n/2);return[s*(o+w/2),-1.45+2.9*(m>1?k/(m-1):.5)]};
  /* crystals creeping in around the frame */
  const e=o+w;[[-e+.1,-1.7,.9,.62],[-e+.1,1.75,.85,.6],[e-.1,1.35,-1,.7],[e-.1,-1.85,-.8,.58],[-1.5,e-.1,.2,.5],[1.65,e-.08,-.25,.62],[1.5,-e+.12,Math.PI+.3,.42]].forEach(([x,y,a,s],i)=>cluster(board,x,y,.42,a,s,i*977+31));
  Wall.note=sticky(board,-1.72,-o-w/2-.12,.6,'LATER',.62,.07);
  /* counter */
  Wall.low=grp(props);const L=Wall.low;add(L,rbox(16,.2,2.1,.06),0xc9c5e4,0,-.1,1.05,.03);add(L,rbox(15.8,3,1.8,.05),0x4a448f,0,-1.72,.95,.03);for(let i=-3;i<=3;i++){add(L,rbox(2.1,2.4,.08,.05),0x5750a3,i*2.24,-1.6,1.86,.024);add(L,rbox(.6,.08,.1,.03),0xffa52e,i*2.24,-.62,1.95,.016)}
  Wall.items={micro:microwave(L,0,.75),mug:mug(L,0,1.3),plant:plant(L,0,.7),nook:grp(L,0,.35,.95)};makeNoola(Wall.items.nook);
  Wall.side=[windowPlanet(props,-5.3,.9),vending(props,5.4,-.5)];makeDrone(scene);
  const seen=new Set();scene.traverse(o=>{const m=o.material;if(m&&m.isMeshBasicMaterial&&!seen.has(m)){seen.add(m);m.color.convertSRGBToLinear()}});for(const g of glow){g.a.convertSRGBToLinear();g.b.convertSRGBToLinear()}
  [Wall.high,sign,F,Wall.note,L,Wall.items.micro,Wall.items.mug,Wall.items.plant,...Wall.side].forEach(melt);props.children.filter(o=>o.isMesh).length&&melt(props,true);
  Wall.tiles=grp(board);Wall.resize();return Wall};

/* join everything in a group that shares a material, so a phone has less to draw */
function melt(g,shallow){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),old=[],items=Object.values(Wall.items);const walk=o=>{if(o!==g&&(items.includes(o)||shallow&&!o.isMesh&&!(o.parent&&o.parent.isMesh)))return;if(o.isMesh){const k=o.material.uuid+o.castShadow;if(!by.has(k))by.set(k,[]);by.get(k).push(o)}o.children.forEach(walk)};walk(g);
  for(const L of by.values()){if(L.length<2&&L[0]===g)continue;const P=[],N=[],U=[],I=[];for(const o of L){const q=o.geometry,m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(m),b=P.length/3,v=V();const p=q.attributes.position,n=q.attributes.normal,u=q.attributes.uv;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}if(q.index)for(let i=0;i<q.index.count;i++)I.push(b+q.index.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i);old.push(o)}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);const x=new T.Mesh(q,L[0].material);x.castShadow=L[0].castShadow&&!L[0].material.isShaderMaterial;x.receiveShadow=true;x.fresh=true;g.add(x)}
  old.forEach(o=>{if(o!==g&&o.parent)o.parent.remove(o)})}
Wall.lamps=(n,on)=>{while(lamps.length>n)board.remove(lamps.pop().o);while(lamps.length<n){const m=new T.MeshBasicMaterial({color:0x3a2a1c});lamps.push({o:add(board,new T.SphereGeometry(.075,14,10),m,0,0,.54,.016),m,v:0})}lamps.forEach((l,i)=>{const[x,y]=Wall.lampAt(i,n);l.o.position.set(x,y,.54);l.on=i<on})};
let said='';Wall.say=(t,big)=>{const k=t+big;if(k===said)return;said=k;const g=sign.cv.getContext('2d'),w=1024,h=224;g.fillStyle='#0a1640';g.fillRect(0,0,w,h);g.fillStyle='#10225c';for(let y=0;y<h;y+=8)g.fillRect(0,y,w,3);g.textAlign='center';
  if(big){g.font='800 188px "Saira Condensed","Arial Narrow",sans-serif';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#0a0820';const s=Math.min(1,960/g.measureText(t).width);g.save();g.translate(w/2,176);g.scale(s,1);g.strokeText(t,0,0);g.fillStyle='#ffce5c';g.fillText(t,0,0);g.restore()}
  else{let f=78,L;do{g.font=`700 ${f}px "Saira Condensed","Arial Narrow",sans-serif`;L=[''];for(const q of t.split(' ')){const z=(L[L.length-1]+' '+q).trim();if(g.measureText(z).width>940)L.push(q);else L[L.length-1]=z}}while(L.length>2&&(f-=4)>40);g.fillStyle='#9ff0ff';L.forEach((l,i)=>g.fillText(l,w/2,h/2+f*.34+(i-(L.length-1)/2)*f*1.06))}sign.tx.needsUpdate=true};

/* where everything sits for this screen shape */
let W=1,H=1,dist=20,view={w:5,h:9};
Wall.resize=(w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio||1),room)=>{W=w;H=h;R.setPixelRatio(dpr);R.setSize(w,h,false);const a=w/h,tall=a<.95,hh=Math.max(5.42/a,tall?8.3:8.35);dist=hh/2/Math.tan(cam.fov*Math.PI/360);cam.aspect=a;cam.updateProjectionMatrix();view={w:hh*a,h:hh};
  const foot=(room??(tall?74:0))/h*hh,head=52/h*hh,up=tall?Math.min(.75,Math.max(0,(hh-9.2)/3)):.0;board.position.y=tall?up:.05;const y0=board.position.y;sign.position.set(0,tall?Math.min(hh/2-head-.62,y0+3.5):y0+3.28,.1);const ss=tall?1:.92;sign.scale.setScalar(ss);Wall.high.position.y=sign.position.y+.42;
  const top=tall?Math.min(y0-4.05,-hh/2+foot+.62):-3.22;Wall.low.position.set(0,top,0);const it=Wall.items,k=tall?Math.min(1.12,Math.max(.62,(y0-2.62-top)/1.5)):1;
  if(tall){it.nook.position.set(-1.62,.32*k,1);it.nook.scale.setScalar(k*.98);it.micro.position.set(.5,0,.7);it.micro.scale.setScalar(k*.95);it.mug.position.set(1.78,0,1.35);it.mug.scale.setScalar(k);it.plant.position.set(2.22,0,.55);it.plant.scale.setScalar(k*.85)}
  else{it.nook.position.set(-4.05,.35,1);it.nook.scale.setScalar(1.25);it.micro.position.set(3.95,0,.75);it.micro.scale.setScalar(1.15);it.mug.position.set(2.65,0,1.4);it.mug.scale.setScalar(1.05);it.plant.position.set(-6.1,0,.7);it.plant.scale.setScalar(1.25)}
  Wall.side[0].visible=Wall.side[1].visible=!tall;Wall.side[1].position.y=-.35;Wall.side[1].position.x=Math.min(6.6,view.w/2-1.05);Wall.side[0].position.x=-Math.min(5.3,view.w/2-1.6);drone.home=tall?hh<10?V(2.3,y0+2.3,1.1):V(1.75,y0+2.72,1.1):V(3.45,2.1,1.2);drone.d.scale.setScalar(tall?.8:1)};

/* ---- slabs ---- */
const loader=new T.TextureLoader(),tex={};Wall.tex=u=>tex[u]=tex[u]||new Promise((y,n)=>loader.load(u,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=8;y(t)},undefined,n));
const backT=()=>Wall.backT=Wall.backT||paint(256,320,(g,w,h)=>{g.fillStyle='#2f2a7c';g.fillRect(0,0,w,h);g.fillStyle='#39339a';for(let i=-4;i<9;i++){g.beginPath();g.moveTo(i*60,h);g.lineTo(i*60+28,h);g.lineTo(i*60+188,0);g.lineTo(i*60+160,0);g.fill()}g.strokeStyle='#ffa52e';g.lineWidth=12;g.strokeRect(20,20,w-40,h-40);orbit(g,w/2,h/2,66,'#ffce5c')});
/* list: {t:texture, u:[u0,v0,u1,v1], n:number}. cols x rows. flips: slabs have a back */
Wall.slabs=(list,cols,rows,flips)=>{const G=Wall.tiles;while(G.children.length)G.remove(G.children[0]);const w=B/cols,h=B/rows,sw=w-.045,sh=h-.045,d=flips?.2:.42,r=.055,bg=rbox(sw,sh,d,r);
  return list.map(q=>{const s=new T.Group();s.w=w;s.h=h;const body=add(s,bg,flips?0x8d88b8:0xb3aed6,0,0,0,.018);const f=add(s,face(sw-.07,sh-.07,.05,q.u),flat(q.t),0,0,d/2+.006,0);f.castShadow=false;
    if(flips){const b=add(s,face(sw-.07,sh-.07,.05),flat(backT()),0,0,-d/2-.006,0);b.rotation.y=Math.PI;b.castShadow=false}
    if(q.n){const t=paint(96,96,(g)=>{g.fillStyle='#14101f';g.beginPath();g.arc(48,48,44,0,7);g.fill();g.fillStyle='#ffce5c';g.font='800 60px "Saira Condensed",sans-serif';g.textAlign='center';g.fillText(q.n,48,69)});const k=Math.min(.36,sw*.34);s.num=add(s,new T.PlaneGeometry(k,k),flat(t,{transparent:true}),-sw/2+k*.62,sh/2-k*.62,d/2+.012,0);s.num.castShadow=s.num.receiveShadow=false;s.num.visible=false}
    s.pos=V(0,0,.12);s.vel=V(0,0,0);s.at=V(0,0,.12);s.ry=s.tr=0;s.rv=0;s.pop=0;s.tilt=V(0,0,0);G.add(s);return s})};
Wall.home=(s,c,r)=>[(c+.5)*s.w-B/2,B/2-(r+.5)*s.h];
Wall.cell=(x,y,cols,rows)=>{const v=new T.Vector2(x/W*2-1,1-y/H*2),k=new T.Raycaster();k.setFromCamera(v,cam);const o=k.ray.origin,d=k.ray.direction,t=(.35-o.z)/d.z,px=o.x+d.x*t+B/2,py=B/2-(o.y+d.y*t-board.position.y);if(px<-.15||py<-.15||px>B+.15||py>B+.15)return null;return[Math.min(cols-1,Math.max(0,px/B*cols|0)),Math.min(rows-1,Math.max(0,py/B*rows|0))]};

const ptr={x:0,y:0,sx:0,sy:0};addEventListener('pointermove',e=>{ptr.x=e.clientX/innerWidth*2-1;ptr.y=e.clientY/innerHeight*2-1});Wall.shake=0;let clock=0;Wall.joy=t=>noola.joy=t;Wall.watch=(x,y)=>{noola.look.set(x,y+board.position.y,.5);drone.see=noola.look};
Wall.still=false;
Wall.frame=dt=>{clock+=dt;const k=1-Math.exp(-dt*4);Wall.calm+=(Wall.goal-Wall.calm)*(1-Math.exp(-dt*2.5));ptr.sx+=(ptr.x-ptr.sx)*k;ptr.sy+=(ptr.y-ptr.sy)*k;const q=Wall.quiet?0:1;Wall.shake*=Math.exp(-dt*9);
  const ax=q*(ptr.sx*.13+Math.sin(clock*.35)*.05),ay=q*(-ptr.sy*.07+Math.sin(clock*.27)*.03)+.04;cam.position.set(Math.sin(ax)*dist,Math.sin(ay)*dist+Math.sin(clock*70)*Wall.shake*.07,Math.cos(ax)*dist);cam.lookAt(0,0,.2);
  for(const s of Wall.tiles.children){const st=s.stiff||210,dm=s.damp||21;for(let n=0;n<2;n++){const h=dt/2;s.vel.x+=((s.at.x-s.pos.x)*st-s.vel.x*dm)*h;s.vel.y+=((s.at.y-s.pos.y)*st-s.vel.y*dm)*h;s.vel.z+=((s.at.z+s.pop-s.pos.z)*st-s.vel.z*dm)*h;s.pos.addScaledVector(s.vel,h);s.rv+=((s.tr-s.ry)*110-s.rv*15)*h;s.ry+=s.rv*h}s.pop*=Math.exp(-dt*7);s.big=(s.big||0)+((s.whole?1:0)-(s.big||0))*(1-Math.exp(-dt*5));s.scale.set(1+s.big*(s.w/(s.w-.115)-1),1+s.big*(s.h/(s.h-.115)-1),1);s.position.copy(s.pos);if(s.lift!==undefined)s.position.z+=Math.sin(Math.min(1,Math.abs((s.ry%Math.PI)/Math.PI))*Math.PI)*.55;s.rotation.set(-s.vel.y*.018,s.ry+s.vel.x*.018,0)}
  for(const l of lamps){l.v+=((l.on?1:0)-l.v)*(1-Math.exp(-dt*9));l.m.color.setRGB(.05+l.v*.2,.02+l.v*.8,.02+l.v*.96);l.o.scale.setScalar(1+l.v*.25)}
  gems.forEach((g,i)=>{const t=Math.max(0,1-Wall.calm*1.02);g.c.scale.setScalar(Math.max(.001,g.k*(.12+.98*t)*(t<.03?t/.03:1)*(1+.02*Math.sin(clock*1.7+i*2))))});
  for(const g of glow)g.m.color.copy(g.a).lerp(g.b,Wall.calm**3);
  const n=noola,t=clock;n.joy=Math.max(0,n.joy-dt);const j=Math.min(1,n.joy*2);n.o.position.y=.92+Math.sin(t*1.5)*.025+j*Math.abs(Math.sin(t*9))*.09;n.o.rotation.z=Math.sin(t*.9)*.04;n.o.rotation.y=Math.sin(t*.4)*.08+j*Math.sin(t*9)*.2;n.legs.forEach((l,i)=>{l.rotation.z=Math.sin(t*1.8+i*.9)*(.13+j*.25)});n.blink-=dt;if(n.blink<0)n.blink=2.5+Math.random()*3;const bl=n.blink<.13?.12:1,wp=V();n.g.getWorldPosition(wp);const lx=T.MathUtils.clamp((n.look.x-wp.x)*.16,-1,1),ly=T.MathUtils.clamp((n.look.y-wp.y-.9)*.16,-1,1);n.eyes.forEach(e=>{e.e.scale.y+=(bl-e.e.scale.y)*.5;e.pu.position.x+=(lx*.036-e.s*.006-e.pu.position.x)*k;e.pu.position.y+=(ly*.04-e.pu.position.y)*k});n.smile.scale.set(1+j*.6,1+j*.9,1);
  const D=drone;D.d.position.lerp(V(D.home.x+Math.sin(t*.7)*.12,D.home.y+Math.sin(t*1.1)*.07,D.home.z),k);const s=D.see||V(0,0,0);D.d.rotation.y+=(T.MathUtils.clamp((s.x-D.d.position.x)*.25,-.8,.8)-D.d.rotation.y)*k;D.d.rotation.x+=(T.MathUtils.clamp((D.d.position.y-s.y)*.16,-.4,.7)-D.d.rotation.x)*k;
  R.render(scene,cam)};
Wall.info=()=>R.info.render;
/* a clean picture of the wall, for saving */
Wall.shot=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=Wall.quiet;Wall.quiet=true;const a=[ptr.sx,ptr.sy];Wall.resize(w,h,1,0);drone.d.position.copy(drone.home);Wall.frame(0);c.getContext('2d').drawImage(R.domElement,0,0,w,h);Wall.quiet=q;Wall.resize();return c};
})();
