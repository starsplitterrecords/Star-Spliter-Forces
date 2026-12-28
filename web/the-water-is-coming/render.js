/* The Water Is Coming: how it looks. One shader for everything solid, one for water, one for sky. */
'use strict';
const T3=window.THREE;
const LOOK={moon:new T3.Vector3(-.42,.5,-.62).normalize()};
const U={uCam:{value:new T3.Vector3()},uMoon:{value:LOOK.moon},uTide:{value:0},uTime:{value:0},uLamp:{value:new T3.Vector3()},uLampDir:{value:new T3.Vector3(0,0,-1)},uLampOn:{value:1},uBasin:{value:0},uPuff:{value:1},
 uPt:{value:[]},uPc:{value:[]},uH:{value:null}};
const SKY=`
uniform vec3 uCam,uMoon;uniform float uTime;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17;}
vec3 haze(vec3 d){float m=max(dot(normalize(vec3(d.x,.12,d.z)),normalize(vec3(uMoon.x,.12,uMoon.z))),0.);
 vec3 c=mix(vec3(.085,.165,.18),vec3(.27,.40,.41),pow(m,2.5));
 return mix(c,vec3(.34,.27,.19),.62*smoothstep(.35,1.,d.z));}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(haze(d),vec3(.035,.075,.09),smoothstep(0.,.62,y));
 vec2 q=d.xz/(y+.16);float cl=fb(q*.9+uTime*.006);float m=max(dot(d,uMoon),0.);
 c+=vec3(.16,.21,.21)*smoothstep(.38,.8,cl)*(.35+1.6*pow(m,5.))*smoothstep(0.,.2,y);
 c+=vec3(.75,.85,.82)*pow(m,300.)*.7+vec3(.3,.38,.38)*pow(m,24.)*.55;return c;}
`;
const LIGHT=`
uniform vec3 uLamp,uLampDir;uniform float uLampOn;uniform vec4 uPt[6];uniform vec3 uPc[6];
vec3 lamps(vec3 p,vec3 n){vec3 L=uLamp-p;float d=length(L);L/=d;float c=dot(-L,uLampDir);
 float cone=smoothstep(.72,.97,c)*.95+smoothstep(.2,.8,c)*.16;
 vec3 r=vec3(.86,.95,.97)*cone*uLampOn*(.25+.75*max(dot(n,L),0.))*1.25/(1.+d*d*.007)*smoothstep(0.,5.,d+1.);
 for(int i=0;i<6;i++){vec3 K=uPt[i].xyz-p;float e=length(K);r+=uPc[i]*(.35+.65*max(dot(n,K/e),0.))*max(0.,1.-e/uPt[i].w)*max(0.,1.-e/uPt[i].w)*.95;}
 return r;}
`;
const FOG=`float fg(float d,float y){return 1.-exp(-pow(d*.0098,1.35))*1.;}`;
const solidMat=(tex)=>new T3.ShaderMaterial({uniforms:{...U,uTex:{value:tex||null}},defines:tex?{TEX:1}:{},transparent:!!tex,
 vertexShader:`attribute vec3 color;attribute vec2 kind;varying vec3 vP,vN,vC;varying vec2 vK,vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vC=color;vK=kind;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`precision highp float;varying vec3 vP,vN,vC;varying vec2 vK,vU;uniform float uTide,uBasin;uniform sampler2D uTex;${SKY}${LIGHT}${FOG}
 void main(){vec3 n=normalize(vN),V=vP-uCam;float dist=length(V);V/=dist;vec3 c=vC;float wetk=0.;
 #ifdef TEX
  vec4 t=texture2D(uTex,vU);if(t.a<.15)discard;c=t.rgb;
 #endif
 vec2 g=abs(n.y)>.6?vP.xz:vec2(vP.x+vP.z,vP.y);
 float near=1.-smoothstep(20.,70.,dist);
 float a=fb(g*.55),b=ns(g*5.)*near+.5*(1.-near);
 if(vK.x>.5&&vK.x<1.5){ // tide post
  c=vec3(.36,.31,.25)*(.8+.4*b);
  float y=vP.y;for(int i=0;i<5;i++){float k=-3.+1.5*float(i);if(abs(y-k)<.27)c=i==0?vec3(.21,.70,.69):i==1?vec3(.80,.86,.28):i==2?vec3(.95,.42,.20):i==3?vec3(.82,.28,.43):vec3(.89,.94,.95);}
  c*=.95;
 }else if(vK.x<.5){
  c*=.62+.5*a+.22*b;
  float dry=smoothstep(2.6,3.9,vP.y+a*.8);wetk=1.-dry;
  c=mix(c*vec3(.60,.66,.62),c,dry);
  // weed and shell below the high-water line
  float w=smoothstep(.52,.72,fb(g*1.3+3.))*(1.-smoothstep(1.2,3.,vP.y));c=mix(c,vec3(.17,.23,.13)*(.6+.8*b),w*.65);
  // rust runs on uprights
  if(abs(n.y)<.5)c=mix(c,c*vec3(.75,.55,.42),.5*smoothstep(.55,.8,ns(vec2(g.x*2.2,vP.y*.22))));
 }else if(vK.x<2.5){ // mud
  float rip=sin(vP.z*2.6+fb(vP.xz*.35)*9.)*.5+.5;c*=.75+.35*a+.14*rip*near+.2*b;wetk=1.;
 }
 float inside=vK.x<1.5&&vP.x>-50.2&&vP.x<40.2&&vP.z<-125.8&&vP.z>-194.2&&vP.y<9.4?.5:1.;
 if(vP.x>-50.2&&vP.x<40.2&&vP.z<-125.8&&vP.z>-194.2&&vP.y<5.)inside=.42;
 float md=max(dot(n,uMoon),0.)*vK.y*mix(.35,1.,step(.9,inside));
 vec3 amb=mix(vec3(.17,.22,.22),vec3(.40,.52,.53),n.y*.5+.5)*inside;
 vec3 lamp=lamps(vP,n);
 vec3 o=c*(amb+md*vec3(.74,.88,.88)+lamp);
 // standing wet: the flats carry the sky
 if(wetk>0.&&n.y>.55){vec3 rn=normalize(n+vec3(b-.5,0.,a-.5)*.16);vec3 R=reflect(V,rn);R.y=abs(R.y);float f=.04+.66*pow(1.-max(dot(-V,n),0.),4.);
  float pool=smoothstep(.44,.6,fb(vP.xz*.16));o+=sky(R)*f*wetk*(.35+.9*pool)*inside+pow(max(dot(R,uMoon),0.),60.)*.35*wetk*inside*vK.y;}
 // the shine of a retroreflective or painted thing
 if(vK.x>2.5)o=c*(.55+lamp*1.2+.25*amb);
 // foam line where the water touches
 float L=(vP.x>-62.&&vP.x<40.&&vP.z<-126.&&vP.z>-194.)?uBasin:uTide;float e=vP.y-L;if(e>0.&&e<.12&&vK.x<2.2)o+=vec3(.2,.26,.26)*(1.-e/.12);
 float F=fg(dist,vP.y);o=mix(o,haze(V),clamp(F,0.,1.));
 o=o/(1.+o*.18);gl_FragColor=vec4(pow(o,vec3(.92)),1.);}`});
const waterMat=basin=>new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,defines:basin?{BASIN:1}:{},
 vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`precision highp float;varying vec3 vP;uniform sampler2D uH;${SKY}${LIGHT}${FOG}
 void main(){
 #ifndef BASIN
  if(vP.x>-62.&&vP.x<40.&&vP.z<-126.&&vP.z>-194.)discard;
 #endif
 vec3 V=vP-uCam;float dist=length(V);V/=dist;
 vec2 uv=vec2((vP.x+140.)/2.+.5,(-vP.z+8.)/2.+.5)/vec2(141.,221.);float gh=texture2D(uH,uv).r*16.-8.;float dep=uv.x<0.||uv.x>1.||uv.y>1.?8.:max(vP.y-gh,0.);
 vec2 p=vP.xz;float t=uTime;float k=1./(1.+dist*.03);
 vec2 s=vec2(ns(p*.55+t*vec2(.35,.5))-ns(p*.5-t*vec2(.4,.2)+9.),ns(p*.6+t*vec2(-.3,.45)+4.)-ns(p*.52+t*vec2(.2,-.5)+17.))*.30+vec2(ns(p*2.3+t*1.1)-.5,ns(p*2.6-t*.9+5.)-.5)*.22*k;
 vec3 n=normalize(vec3(s.x,1.6,s.y));vec3 R=reflect(V,n);R.y=abs(R.y);
 float f=.05+.95*pow(1.-max(dot(-V,n),0.),4.5);
 vec3 body=mix(vec3(.10,.19,.18),vec3(.025,.07,.08),smoothstep(0.,3.,dep));
 vec3 o=body*(1.+lamps(vP,n)*1.3)+sky(R)*f;
 float m=max(dot(R,uMoon),0.);o+=vec3(.8,.9,.88)*(pow(m,180.)*1.5+pow(m,22.)*.16);
 float edge=(1.-smoothstep(0.,.34,dep+.12*(ns(p*1.7+t*.3)-.5)));o+=vec3(.38,.46,.45)*edge*(.45+.55*ns(p*3.+t*.6));
 float al=clamp(.38+dep*.55+f*.6+edge*.2,0.,.97)*smoothstep(-.02,.05,dep+.02);
 o=mix(o,haze(V),clamp(fg(dist,0.),0.,1.));gl_FragColor=vec4(pow(o/(1.+o*.18),vec3(.92)),max(al,0.));}`});
const skyMat=new T3.ShaderMaterial({uniforms:U,side:T3.BackSide,depthWrite:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
 fragmentShader:`precision highp float;varying vec3 vD;${SKY}void main(){vec3 o=sky(normalize(vD));gl_FragColor=vec4(pow(o/(1.+o*.18),vec3(.92)),1.);}`});

/* ---------- mesh building ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function Build(){const P=[],N=[],K=[],D=[];
 const tri=(a,b,c,col,k,sh=1)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c]){P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);K.push(...col);D.push(k,sh)}};
 const quad=(a,b,c,d,col,k,sh)=>{tri(a,b,c,col,k,sh);tri(a,c,d,col,k,sh)};
 return{tri,quad,
  // corners in world space: x range, z range, bottom/top height functions
  prism(x0,x1,z0,z1,bot,top,col,k=0,sh=1){const p=(x,z,f)=>[x,f(x,z),z],a=p(x0,z1,bot),b=p(x1,z1,bot),c=p(x1,z0,bot),d=p(x0,z0,bot),e=p(x0,z1,top),f=p(x1,z1,top),g=p(x1,z0,top),h=p(x0,z0,top);
   quad(e,f,g,h,col,k,sh);quad(d,c,b,a,col,k,sh);quad(a,b,f,e,col,k,sh);quad(c,d,h,g,col,k,sh);quad(b,c,g,f,col,k,sh);quad(d,a,e,h,col,k,sh)},
  tube(x,z,r,y0,y1,col,k=0,n=7){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,y)=>[x+Math.cos(t)*r,y,z-Math.sin(t)*r];quad(p(a,y0),p(b,y0),p(b,y1),p(a,y1),col,k);tri([x,y1,z],p(a,y1),p(b,y1),col,k)}},
  mesh(mat){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(K,3));g.setAttribute('kind',new T3.Float32BufferAttribute(D,2));const m=new T3.Mesh(g,mat);m.frustumCulled=false;return m}}}

let R3,scene,cam,matS,sea,pool,domeM,GLOW=[];
function buildWorld(cv){
 R3=new T3.WebGLRenderer({canvas:cv,antialias:devicePixelRatio<2,powerPreference:'high-performance'});
 scene=new T3.Scene();cam=new T3.PerspectiveCamera(60,1,.12,900);matS=solidMat();
 // terrain, with the moon's shadow baked into it
 const pos=new Float32Array(GN*GM*3),nor=new Float32Array(GN*GM*3),col=new Float32Array(GN*GM*3),kin=new Float32Array(GN*GM*2),idx=[];
 const mud=rgb('#6b5a44'),silt=rgb('#5c5b49'),pave=rgb('#8a8c80'),hd=new Uint8Array(GN*GM);
 for(let j=0;j<GM;j++)for(let i=0;i<GN;i++){const k=j*GN+i,x=GX0+i*GS,d=GD0+j*GS,h=HG[k];pos.set([x,h,-d],k*3);
  const n=new T3.Vector3(-(H(x+1,d)-H(x-1,d))/2,1,(H(x,d+1)-H(x,d-1))/2).normalize();nor.set([n.x,n.y,n.z],k*3);
  const p=d>262&&d<388?.75:d<14?.8:0,m=vn(x*.05,d*.05);col.set([0,1,2].map(q=>lerp(lerp(mud[q],silt[q],m),pave[q],p)),k*3);
  let s=1;for(let t=1.5;t<46;t+=1.5){const a=x+LOOK.moon.x*t,b=d-LOOK.moon.z*t,y=h+.3+LOOK.moon.y*t;if(near(a,b).some(o=>!o.move&&a>o.x0&&a<o.x1&&b>o.d0&&b<o.d1&&y<topAt(o,a,b)&&y>botAt(o,a,b))){s=.12;break}}
  kin.set([2,s],k*2);hd[k]=cl(Math.round((h+8)/16*255),0,255);
  if(i<GN-1&&j<GM-1)idx.push(k,k+1,k+GN,k+1,k+GN+1,k+GN)}
 const tg=new T3.BufferGeometry();tg.setAttribute('position',new T3.BufferAttribute(pos,3));tg.setAttribute('normal',new T3.BufferAttribute(nor,3));tg.setAttribute('color',new T3.BufferAttribute(col,3));tg.setAttribute('kind',new T3.BufferAttribute(kin,2));tg.setIndex(idx);const tm=new T3.Mesh(tg,matS);tm.frustumCulled=false;scene.add(tm);
 const ht=new T3.DataTexture(hd,GN,GM,T3.LuminanceFormat);ht.unpackAlignment=1;ht.magFilter=ht.minFilter=T3.LinearFilter;ht.needsUpdate=true;U.uH.value=ht;
 // solids
 const B=Build();
 for(const s of SOL){if(s.hide||s.move)continue;const c=rgb(s.c),k=.9+.2*hash(s.x0,s.d1);B.prism(s.x0,s.x1,-s.d1,-s.d0,(x,z)=>botAt(s,x,-z),(x,z)=>topAt(s,x,-z),c.map(v=>v*k));
  if(s.ramp&&s.x1-s.x0<4&&s.ramp[0]==='d'){const L=s.d1-s.d0,n=Math.round(L/1.1);for(let i=0;i<n;i++){const d=s.d0+(i+.5)*L/n,y=topAt(s,0,d);B.prism(s.x0+.12,s.x1-.12,-d-.09,-d+.09,()=>y-.05,()=>y+.05,c.map(v=>v*1.45))}}}
 for(const s of CYL)B.tube(s.x,-s.d,s.r,s.y0,s.y1,rgb(s.c),s.staff?1:0);
 // the road: worn asphalt and a yellow line you can follow
 for(let d=9;d<123;d+=2){const q=(o,e)=>[roadX(e)+o,H(roadX(e)+o,e)+.06,-e];const a=rgb('#5a6262');B.quad(q(-3.4,d),q(0,d),q(0,d+2),q(-3.4,d+2),a,0);B.quad(q(0,d),q(3.4,d),q(3.4,d+2),q(0,d+2),a,0);
  if(d%6<4&&hash(d,1)>.12){const r=(o,e)=>[roadX(e)+o,H(roadX(e)+o,e)+.1,-e];B.quad(r(-.22,d+.2),r(.22,d+.2),r(.22,d+1.8),r(-.22,d+1.8),rgb('#c9a03a'),2.2)}}
 // weed hanging off the high rails
 for(let i=0;i<420;i++){const d=36+rnd()*280,x=rnd()<.5?93.95:102.05;if(d>158&&d<180)continue;const l=.4+rnd()*2.2,w=.12+rnd()*.3,y=DECK-.1;B.quad([x,y-l,-d],[x,y-l,-d-w*.5],[x,y,-d-w],[x,y,-d+w],rgb('#3f5232'),0);B.quad([x,y,-d+w],[x,y,-d-w],[x,y-l,-d-w*.5],[x,y-l,-d],rgb('#3f5232'),0)}
 scene.add(B.mesh(matS));
 for(const s of SOL)if(s.move){const b=Build(),w=(s.x1-s.x0)/2,l=(s.d1-s.d0)/2,h=s.y1-s.y0,c=rgb(s.c);b.prism(-w,w,-l,l,()=>-.35,()=>0,c);for(const x of[-w+.7,w-.7])b.prism(x-.6,x+.6,-l,l,()=>-h,()=>-.35,rgb('#456479'));for(let i=0;i<6;i++)b.prism(-w,w,-l+i*l/3+.05,-l+i*l/3+.12,()=>0,()=>.04,c.map(v=>v*.5));s.mesh=b.mesh(matS);scene.add(s.mesh)}
 // signs
 for(const s of SIGN){const k=document.createElement('canvas');k.width=512;k.height=Math.round(512*s.h/s.w);const g=k.getContext('2d');if(s.bg){g.fillStyle=s.bg;g.fillRect(0,0,k.width,k.height)}g.fillStyle=s.fg;g.textAlign='center';g.textBaseline='middle';const lh=k.height/s.lines.length;let f=lh*.86;const face=s.bg?'"League Gothic",Impact,sans-serif':'"Barlow Semi Condensed",Arial,sans-serif';g.font=`700 ${f}px ${face}`;for(const l of s.lines)while(g.measureText(l).width>480&&f>8){f-=2;g.font=`700 ${f}px ${face}`}s.lines.forEach((l,i)=>g.fillText(l,256,lh*(i+.54)));
  for(let i=0;i<k.width*k.height/900;i++){g.globalCompositeOperation='destination-out';g.globalAlpha=.5*Math.random();g.fillRect(Math.random()*512,Math.random()*k.height,1+Math.random()*7,1+Math.random()*3)}
  const t=new T3.CanvasTexture(k),geo=new T3.PlaneGeometry(s.w,s.h),n=geo.attributes.position.count;geo.setAttribute('color',new T3.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));geo.setAttribute('kind',new T3.Float32BufferAttribute(new Float32Array(n*2).fill(1).map((v,i)=>i%2?1:3),2));const m=new T3.Mesh(geo,solidMat(t));m.position.set(s.x,s.y,-s.d);m.rotation.y=s.ry;scene.add(m)}
 // the city that works, behind the wall; and the one that never did, out past the fog
 const far=(w,h,z,y,ry,draw)=>{const k=document.createElement('canvas');k.width=2048;k.height=256;draw(k.getContext('2d'));const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(k),transparent:true,depthWrite:false}));m.position.set(0,y,z);m.rotation.y=ry;scene.add(m)};
 far(560,70,90,36,Math.PI,g=>{for(let l=0;l<3;l++)for(let i=0;i<95;i++){const x=Math.random()*2048,w=14+Math.random()*34,h=(30+Math.random()*(150-l*34))*(1-.45*Math.abs(x/1024-1));g.fillStyle=['#4a4d49','#3b4245','#2c383d'][l];g.beginPath();g.roundRect?.(x,256-h,w,h+20,8);g.fill();for(let a=x+4;a<x+w-5;a+=6)for(let b=262-h;b<250;b+=9)if(Math.random()<.42){g.fillStyle=Math.random()<.75?'#eabd79':'#e8e5dc';g.globalAlpha=.35+Math.random()*.6;g.fillRect(a,b,2,2.5);g.globalAlpha=1}}});
 far(760,86,-470,34,0,g=>{for(let l=0;l<2;l++)for(let i=0;i<34;i++){const x=Math.random()*2048,w=26+Math.random()*60,h=(50+Math.random()*150)*(.35+.65*Math.abs(Math.sin(x/330)));g.strokeStyle=g.fillStyle=l?'rgba(27,52,56,.55)':'rgba(40,70,73,.4)';g.lineWidth=3;if(Math.random()<.5)g.fillRect(x,256-h,w,h);else for(let y=256-h;y<256;y+=14){g.strokeRect(x,y,w,14);g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+14);g.stroke()}}});
 // water and sky
 const W=(x0,x1,d0,d1,b)=>{const g=new T3.PlaneGeometry(x1-x0,d1-d0,1,1);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,0,-(d0+d1)/2);const m=new T3.Mesh(g,waterMat(b));m.renderOrder=2;m.frustumCulled=false;scene.add(m);return m};
 sea=W(-600,600,-2,760);pool=W(-62,40,126,194,true);
 domeM=new T3.Mesh(new T3.SphereGeometry(1,24,16),skyMat);domeM.frustumCulled=false;domeM.renderOrder=-1;scene.add(domeM);
 // fixed lights: wall lamps on the city side, and the three camps people carried in
 const pts=[[-7,6.5,1.5,30,'#eabd79'],[7,6.5,1.5,30,'#eabd79'],...CAMPS.map(c=>[c.x,c.y+2,c.d,c.n==='The School'?.01:17,'#f2bd70']),[12,H(12,119)+1.6,119.6,9,'#e2f0f1']];
 U.uPt.value=pts.map(p=>new T3.Vector4(p[0],p[1],-p[2],p[3]));U.uPc.value=pts.map(p=>new T3.Vector3(...rgb(p[4])));
 pts.slice(0,2).forEach(p=>glow(p[0],p[1],-p[2],2.6,p[4]));
 for(const c of CAMPS.slice(0,2))for(let i=0;i<9;i++)glow(c.x-4+i,c.y+2.5-Math.sin(i/8*Math.PI)*.7,-c.d-(c.n==='Mall Roof'?0:-.6),.34,'#f2bd70').camp=1;
}
let glowTex;
function glow(x,y,z,s,c){if(!glowTex){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.16,'rgba(255,255,255,.7)');r.addColorStop(.4,'rgba(255,255,255,.14)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);glowTex=new T3.CanvasTexture(k)}
 const m=new T3.Sprite(new T3.SpriteMaterial({map:glowTex,color:c,transparent:true,depthWrite:false,blending:T3.AdditiveBlending}));m.scale.set(s,s,1);m.position.set(x,y,z);m.renderOrder=3;scene.add(m);GLOW.push(m);return m}

/* a person, built from a few shapes: jacket, hood, pack, headlamp */
function person(jacket,o={}){const g=new T3.Group(),J=rgb(jacket),D=rgb('#2b3132'),S=rgb('#c99a7c'),Y=o.yoke?rgb(o.yoke):J,HR=rgb(o.hair||'#3b2f28'),PK=rgb(o.pack||'#4a4f3e');
 const part=(fn,x=0,y=0,z=0)=>{const b=Build();fn(b);const m=b.mesh(matS),p=new T3.Group(),q=m.geometry.attributes,A=q.position.array,N=q.normal.array,sum=new Map(),key=i=>A[i].toFixed(3)+A[i+1].toFixed(3)+A[i+2].toFixed(3);
  for(let i=0;i<A.length;i+=3){const k=key(i),v=sum.get(k)||[0,0,0];v[0]+=N[i];v[1]+=N[i+1];v[2]+=N[i+2];sum.set(k,v)}for(let i=0;i<A.length;i+=3){const v=sum.get(key(i)),l=Math.hypot(...v)||1;N.set(v.map(e=>e/l),i)}
  p.position.set(x,y,z);p.add(m);g.add(p);return p};
 // loft: rings of [y, half width, half depth, forward shift, colour], bottom to top
 const loft=(b,R,n=10)=>{const P=(r,i)=>{const a=i/n*Math.PI*2;return[Math.cos(a)*r[1],r[0],Math.sin(a)*r[2]-(r[3]||0)]};for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++)b.quad(P(R[k],i+1),P(R[k],i),P(R[k+1],i),P(R[k+1],i+1),R[k+1][4],0);
  for(const[r,f]of[[R[0],1],[R[R.length-1],0]])for(let i=0;i<n;i++){const c=[0,r[0],-(r[3]||0)];f?b.tri(c,P(r,i),P(r,i+1),r[4],0):b.tri(c,P(r,i+1),P(r,i),r[4],0)}};
 const body=part(b=>{loft(b,[[-.1,.185,.15,0,J],[0,.19,.155,0,J],[.2,.165,.135,0,J],[.4,.19,.14,.01,J],[.41,.19,.14,.01,Y],[.53,.185,.125,.01,Y],[.6,.12,.1,.01,Y],[.69,.1,.105,.0,Y]],12);
  loft(b,[[.06,.13,.085,-.2,PK],[.1,.155,.11,-.21,PK],[.42,.145,.1,-.2,PK],[.5,.1,.06,-.18,PK]],8);loft(b,[[.5,.17,.055,-.19,rgb('#7a7257')],[.6,.17,.055,-.19,rgb('#7a7257')]],8)},0,.88,0);
 const head=part(b=>{loft(b,[[-.06,.05,.055,0,S],[.02,.062,.07,.01,S],[.07,.078,.092,.015,S],[.15,.086,.1,.01,S],[.22,.07,.085,0,S]],10);
  loft(b,[[-.04,.085,.055,-.05,HR],[.04,.105,.075,-.045,HR],[.12,.112,.096,-.03,HR],[.19,.1,.108,-.012,HR],[.225,.07,.078,-.01,HR],[.24,.03,.03,-.01,HR]],10);
  loft(b,[[.15,.108,.122,0,D],[.182,.108,.122,0,D]],12);b.prism(-.035,.035,-.15,-.11,()=>.14,()=>.195,[.95,1,1],3)},0,1.6,0);
 const leg=x=>part(b=>{loft(b,[[-.8,.052,.058,0,D],[-.42,.06,.068,.01,D],[-.1,.085,.095,0,D],[.04,.08,.1,0,D]],8);loft(b,[[-.89,.06,.12,.03,rgb('#54452f')],[-.83,.062,.115,.03,rgb('#54452f')],[-.72,.062,.068,0,rgb('#54452f')],[-.62,.064,.07,0,rgb('#54452f')]],8)},x,.89,0);
 const arm=x=>part(b=>loft(b,[[-.6,.03,.035,.03,D],[-.52,.04,.045,.025,D],[-.5,.05,.055,.02,J],[-.26,.055,.06,0,J],[-.05,.062,.07,0,J],[.03,.045,.05,0,Y]],8),x,1.42,0);
 const p={g,body,head,l:leg(-.085),r:leg(.085),al:arm(-.215),ar:arm(.215)};p.al.rotation.z=-.1;p.ar.rotation.z=.1;scene.add(g);p.lamp=glow(0,0,0,.55,'#e2f0f1');return p}
function pose(p,x,y,z,ry,ph,amt,o={}){p.g.position.set(x,y+Math.abs(Math.sin(ph))*.05*amt,z);p.g.rotation.y=ry;const s=Math.sin(ph)*.75*amt;p.l.rotation.x=s;p.r.rotation.x=-s;p.al.rotation.x=-s*.8;p.ar.rotation.x=s*.8;p.body.rotation.x=-.12*amt;if(o.sit){p.g.position.y=y-.48;p.l.rotation.x=p.r.rotation.x=1.45;p.al.rotation.x=p.ar.rotation.x=.9}if(o.swim){p.body.rotation.x=-.5;p.al.rotation.x=1.6+Math.sin(ph);p.ar.rotation.x=1.6-Math.sin(ph)}
 p.lamp.position.set(x-Math.sin(ry)*.24,y+1.77-(o.sit?.48:0),z-Math.cos(ry)*.2)}
function bit(f){const b=Build(),c=rgb(f.c),w=.17,n=f.n;if(/tin|Thermos|thermos|can/i.test(n)&&!/punch/.test(n))b.tube(0,0,.12,0,.32,c,3);else if(/hat/.test(n)){b.tube(0,0,.24,0,.04,c,3);b.tube(0,0,.17,.04,.18,c,3)}else if(/key|punch/i.test(n)){b.prism(-.05,.05,-.2,.1,()=>0,()=>.05,c,3);b.tube(0,.18,.1,0,.05,c,3)}else{b.prism(-w,w,-.13,.13,()=>.02,()=>.05,c,3);b.prism(-w+.05,w-.05,-.08,0,()=>.05,()=>.056,[.3,.4,.4],3)}
 const m=b.mesh(matS);m.position.set(f.x,f.py+.03,-f.d);m.rotation.y=f.x;m.scale.setScalar(1.5);scene.add(m);f.mesh=m;f.gl=glow(f.x,f.py+.35,-f.d,1,'#e2f0f1')}
