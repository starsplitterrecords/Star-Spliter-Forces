/* The Water Is Coming: the expedition. Tide, walking, finding, drawing the map, getting home. */
'use strict';
{
const $=i=>document.getElementById(i),KEY='lowtide-v1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TIDE={start:-.6,high:3.4,T:450},WALK=5.2,SWIM=2.3,COLD=15,EYE=1.5;
const NC=70,ND=108,CELL=4; // the hand-drawn map is kept in 4 m squares
/* ---------- what is remembered ---------- */
const fresh=()=>({night:0,found:[],carry:[],places:[],stairs:false,start:null,seen:'',wet:'',mute:false,trips:0});
let S=fresh(),seen=new Uint8Array(NC*ND),wet=new Uint8Array(NC*ND);
const pack=a=>{let s='';for(let i=0;i<a.length;i+=4)s+=((a[i]?8:0)|(a[i+1]?4:0)|(a[i+2]?2:0)|(a[i+3]?1:0)).toString(16);return s},unpack=(s,a)=>{a.fill(0);for(let i=0;i<(s||'').length;i++){const v=parseInt(s[i],16)||0;for(let k=0;k<4;k++)a[i*4+k]=v>>(3-k)&1}};
const save=()=>{S.seen=pack(seen);S.wet=pack(wet);try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}return S};
const load=d=>{try{const o=d&&d.places?d:JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.places)S={...S,...o}}catch{}unpack(S.seen,seen);unpack(S.wet,wet)};
const night=()=>NIGHTS[S.night%NIGHTS.length];

/* ---------- state of one low tide ---------- */
let mode='wait',P={x:0,d:5,y:2,vy:0,ry:0,ph:0,amt:0,swim:false,cold:0,dep:0},yaw=0,pitch=.16,t=0,tide=TIDE.start,basin=MALL.sill,up=false,fer=0,R=null,hero,people=[],walkers=[];
const tideAt=(s,n=night())=>{const a=TIDE.T*n.f;if(s<a)return lerp(TIDE.start,n.low,(1-Math.cos(Math.PI*s/a))/2);const u=cl((s-a)/(TIDE.T-a),0,1);return lerp(n.low,TIDE.high,(1-Math.cos(Math.PI*u))/2)};
const inPool=(x,d)=>x>-62&&x<40&&d>126&&d<194;
const waterAt=(x,d)=>inPool(x,d)?basin:tide;
function setFloats(){float1.y1=cl(tide+.5,-3.4,BR+.25);float1.y0=float1.y1-1;
 // the loose dock lifts off the far bank of the trench and drifts for the wall
 const x=[-26,24,-58][night().ferry],a=ss(0,1,fer),d=lerp(90,52,a),g=Math.max(H(x,d),H(x+3,d+2),H(x-3,d-2))+.7;float2.x0=x-4;float2.x1=x+4;float2.d0=d-3;float2.d1=d+3;float2.y1=Math.max(g,tide+.45);float2.y0=float2.y1-1.1;
 for(const s of[float1,float2])s.mesh&&s.mesh.position.set((s.x0+s.x1)/2,s.y1,-(s.d0+s.d1)/2)}
const solids=(x,d)=>{const a=near(x,d),o=[];for(const s of a)if(!s.move)o.push(s);o.push(float1,float2);return o};
function groundAt(x,d,y,r=.3){let g=H(x,d),on=null;for(const s of solids(x,d))if(x>s.x0-r*.5&&x<s.x1+r*.5&&d>s.d0-r*.5&&d<s.d1+r*.5){const h=topAt(s,x,d);if(h<=y+.62&&h>g){g=h;on=s}}return{g,on}}
function blocked(x,d,y,r=.32){if(x<-134||x>134||d<-1.2||d>408)return true;if(H(x,d)>y+.75)return true;for(const s of solids(x,d))if(x>s.x0-r&&x<s.x1+r&&d>s.d0-r&&d<s.d1+r){const cx=cl(x,s.x0,s.x1),cd=cl(d,s.d0,s.d1);if(topAt(s,cx,cd)>y+.62&&botAt(s,cx,cd)<y+1.65)return true}return false}
/* nobody steps off a six metre drop by accident */
function tooFar(x,d,y){const g=groundAt(x,d,y).g;return y-g>4.6&&waterAt(x,d)<g+1.4}

const inp={x:0,y:0,keys:new Set()};
function walk(dt){
 let mx=inp.x,my=inp.y;const k=inp.keys;if(k.size){mx+=(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0);my+=(k.has('KeyW')||k.has('ArrowUp')?1:0)-(k.has('KeyS')||k.has('ArrowDown')?1:0)}
 const m=Math.min(1,Math.hypot(mx,my));const w=waterAt(P.x,P.d);
 P.dep=w-P.y;P.swim=P.dep>1.22&&groundAt(P.x,P.d,P.y).g<w-1.2;
 const mud=P.y-H(P.x,P.d)<.2&&Math.abs(P.x-roadX(P.d))>3.6&&P.d<200?.84:1;
 let sp=(P.swim?SWIM:P.dep>.8?2.5:P.dep>.3?3.7:WALK*mud)*m;
 if(m>.05){const a=yaw+Math.atan2(mx,my),nx=P.x+Math.sin(a)*sp*dt,nd=P.d+Math.cos(a)*sp*dt;let da=a-P.ry;da=Math.atan2(Math.sin(da),Math.cos(da));P.ry+=da*Math.min(1,dt*10);
  const x0=P.x,d0=P.d;if(!blocked(nx,P.d,P.y)&&!tooFar(nx,P.d,P.y))P.x=nx;if(!blocked(P.x,nd,P.y)&&!tooFar(P.x,nd,P.y))P.d=nd;
  const mv=Math.hypot(P.x-x0,P.d-d0);R.walked+=mv;P.ph+=mv*2.1;
  if(!drag.on)yaw+=cl(mx,-1,1)*dt*1.15*(my>-.3?1:0);step(mv)}
 P.amt+=((m>.05?Math.min(1,sp/WALK+.2):0)-P.amt)*Math.min(1,dt*9);
 // the current shoves a swimmer: in on the flood, out on the ebb
 if(P.swim&&!inPool(P.x,P.d)){const c=(up?-1:1)*.45*dt;if(!blocked(P.x,P.d+c,P.y))P.d+=c}
 const{g,on}=groundAt(P.x,P.d,P.y);P.on=on;
 const fl=waterAt(P.x,P.d)-1.25;
 if(P.swim||fl>g){const to=Math.max(g,fl);if(P.y>to+.3){P.vy-=14*dt;P.y=Math.max(to,P.y+P.vy*dt)}else{P.vy=0;P.y+=(to-P.y)*Math.min(1,dt*6)}}
 else if(P.y>g+.04){P.vy-=16*dt;P.y=Math.max(g,P.y+P.vy*dt);if(P.y===g)P.vy=0}else{P.vy=0;P.y+=(g-P.y)*Math.min(1,dt*14);if(g-P.y<.01)P.y=g}
 P.cold=cl(P.cold+(P.swim?dt/COLD:P.dep>.3?-dt*.02:-dt*.12),0,1);
 if(P.cold>=1)swept()}

/* ---------- moving the sea ---------- */
function sea_(dt){t+=dt;const was=tide;tide=tideAt(t);const n=night();
 if(!up&&t>TIDE.T*n.f){up=true;say("The water's stopped going out.",5);horn();for(const w of walkers)w.home=true}
 if(tide>MALL.sill){if(basin<tide-.01){basin=Math.min(tide,basin+dt*.16);if(!R.pour&&up&&basin<tide-.3&&P.d>110&&P.d<205&&P.x<60){R.pour=1;say('Water is coming down the service ramp.',5);wash(1)}}else basin=Math.max(MALL.sill,Math.min(basin,Math.max(tide,basin-dt*.2)))}
 else if(tide<MALL.drain&&basin>-3){basin-=dt*.09;if(!R.drain&&P.d>110&&P.d<205){R.drain=1;say('Somewhere under the mall, water is going down a drain.',5)}}
 const on=P.on,a0=float1.y1,b0=float2.y1,bd=float2.d0;
 if(up&&tide+.45>float2.y1-.02&&fer<1&&tide>-.9)fer=Math.min(1,fer+dt/38);
 setFloats();if(on===float1)P.y+=float1.y1-a0;if(on===float2){P.y+=float2.y1-b0;P.d+=float2.d0-bd}}

/* ---------- drawing the map as you go ---------- */
const ci=(x,d)=>{const i=Math.floor((x+140)/CELL),j=Math.floor((d+8)/CELL);return i<0||j<0||i>=NC||j>=ND?-1:j*NC+i};
let scan=0;
function survey(){const r=P.y>7?11:7,i0=Math.floor((P.x+140)/CELL),j0=Math.floor((P.d+8)/CELL);
 for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=NC||j>=ND||(i-i0)**2+(j-j0)**2>r*r)continue;const k=j*NC+i;if(!seen[k]){seen[k]=1;R.drew++}const x=i*CELL-138,d=j*CELL-6;if(waterAt(x,d)>H(x,d)+.05)wet[k]=1}
 let here=null,best=1e9;for(const p of PLACES){const lo=p[5]??-9,hi=p[6]??99;if(P.x>=p[1]&&P.x<=p[2]&&P.d>=p[3]&&P.d<=p[4]&&P.y>=lo-.3&&P.y<hi){const a=(p[2]-p[1])*(p[4]-p[3]);if(a<best){best=a;here=p[0]}}}
 if(here&&!R.been.includes(here))R.been.push(here);if(here&&here!==R.here){R.here=here;$('place').textContent=here;$('place').style.opacity=1;R.hereT=4;if(!S.places.includes(here)){S.places.push(here);R.named.push(here)}}
 R.path.push([P.x,P.d]);if(P.d>R.far)R.far=P.d;save()}

/* ---------- what you can do here ---------- */
let act=null;
const dist=(x,y,d)=>Math.hypot(P.x-x,(P.y-y)*1.4,P.d-d);
function options(){
 for(let i=0;i<FINDS.length;i++){const f=FINDS[i];if(!f.mesh.visible)continue;if(dist(f.x,f.py,f.d)<2.4&&!P.swim)return['Pick up',()=>take(i)]}
 for(const p of people)if(dist(p.x,p.py,p.d)<3.2)return['Talk',()=>say(p.t,11)];
 if(P.x>101&&P.d>58&&P.d<68){if(!S.stairs&&P.y>4)return['Kick the stairs down',()=>{S.stairs=true;stairs();save();say('That was so loud. It works, though. Now it goes all the way down to the flats by the wall.',7,1);clank()}];if(S.stairs)return P.y>4?['Climb down',()=>climb(104.5,66.5)]:['Climb up',()=>climb(104.5,63.4,4.6)];if(P.y<4)return['Look up',()=>say("The bottom flight's pulled up and chained. The chain's on the top side.",6)]}
 for(const c of CAMPS)if(dist(c.x,c.y,c.d)<8&&Math.abs(P.y-c.y)<1.5&&up)return['Stay the night here',()=>finish('stay',c)];
 if(P.d<9&&Math.abs(P.x)<11&&P.y<5&&(t>25||R.far>40))return['Go home',()=>finish('home')];
 if(up&&t>TIDE.T-12&&!P.swim&&P.dep<.3)return['Wait for morning',()=>finish('wait')];
 return null}
function take(i){const f=FINDS[i];f.mesh.visible=f.gl.visible=false;S.carry.push(i);R.got.push(i);save();say(f.t,13,1);chime()}
function climb(x,d,y){P.x=x;P.d=d;P.y=y??Math.max(H(x,d),waterAt(x,d)-1.25);P.vy=0;R.snap=1}
let lad;function stairs(){if(lad)lad.visible=S.stairs}

/* ---------- beginnings and endings ---------- */
function reset(){t=0;up=false;fer=0;tide=tideAt(0);basin=MALL.sill;inp.x=inp.y=0;inp.keys.clear();
 const c=CAMPS.find(c=>c.n===S.start);P={...P,x:c?c.x:0,d:c?c.d:6,y:c?c.y:2.1,vy:0,ry:c&&c.d>180?Math.PI:0,cold:0,swim:false,amt:0,on:null};yaw=P.ry;pitch=.16;
 R={been:[],path:[],got:[],named:[],drew:0,far:P.d,walked:0,here:null,hereT:0,warn:0};FINDS.forEach((f,i)=>{f.mesh.visible=f.gl.visible=!S.found.includes(i)&&!S.carry.includes(i)});
 walkers.forEach((w,i)=>{w.d=22+i*13;w.home=false;w.wait=i*2});setFloats();stairs()}
function begin(){audio();reset();mode='go';$('title').hidden=$('end').hidden=true;$('hud').hidden=false;survey();if(S.trips===0)say('Follow the yellow line out. The water is still leaving.',7)}
function swept(){finish('swept')}
function finish(how,c){if(mode!=='go')return;survey();mode='end';S.trips++;R.how=how;R.lost=[];R.night=S.night+1;
 if(how==='swept'){R.lost=S.carry.splice(0);S.start=null}
 else if(how==='stay')S.start=c.n;
 else{S.found.push(...S.carry.filter(i=>!S.found.includes(i)));R.kept=S.carry.splice(0);S.start=null}
 S.night++;save();$('hud').hidden=true;$('end').hidden=false;$('end').scrollTop=0;
 const left=FINDS.length-S.found.length;
 $('eline').textContent=how==='stay'?`You sleep at ${place(c.n)} and start from there at the next low. ${S.carry.length?'What you picked up is still in your bag.':''}`:how==='swept'?`Somebody on the wall threw you a rope. ${R.lost.length?'Your bag went out with the water, so those things are back where you found them.':''} You still have the map.`:how==='wait'?'You sat it out somewhere dry and walked back in the morning.':left?`You got back. ${left} thing${left>1?'s':''} still out there.`:'You got back, and you have all of it.';
 cardCv=card();$('card').src=cardCv.toDataURL('image/jpeg',.9);$('card').alt='Expedition map. '+$('eline').textContent;$('again').textContent=how==='stay'?'Wake up':'Next low tide';$('again').focus({preventScroll:true})}
const place=n=>n.startsWith('The ')?'the '+n.slice(4):n==='Mall Roof'?'the mall roof':n;
function title(){mode='title';reset();$('end').hidden=true;$('hud').hidden=true;$('title').hidden=false;$('kev').textContent=night().k;$('sub').textContent=S.trips?`Night ${S.night+1}. ${S.found.length} of ${FINDS.length} things brought back.`:'A Low Tide expedition';$('go').textContent=S.start?'Set out from '+place(S.start):'Go over the wall';muteUI()}

/* ---------- words on screen ---------- */
let sayT=0;function say(m,s=5,note){const e=$('say');e.innerHTML='';const p=document.createElement('span');p.textContent=m;if(note)p.className='note';e.append(p);sayT=s}
const set=(e,k,v)=>{if(e['_'+k]!==v){e['_'+k]=v;if(k==='t')e.textContent=v;else e.style[k]=v}};
function hud(dt){const f=y=>cl((y+4.2)/8.2,0,1)*100;set($('lvl'),'height',f(waterAtSea()).toFixed(1)+'%');$('dir').classList.toggle('up',up);
 if(sayT>0&&(sayT-=dt)<=0)$('say').innerHTML='';if(R.hereT>0&&(R.hereT-=dt)<=0)$('place').style.opacity=0;
 const o=options(),l=o?o[0]:'';if(l!==(act?.[0]||'')){$('act').hidden=!o;$('act').textContent=l+(noKeys||!o?'':' (E)')}act=o;
 $('coldbar').hidden=P.cold<.02;set($('coldbar').querySelector('b'),'width',(1-P.cold)*100+'%');set($('cold'),'opacity',(P.cold*P.cold).toFixed(2));
 if(up&&!R.warn&&P.d>70&&tide>-1.9&&P.y<6){R.warn=1;say(S.night?"It's over the yellow paint.":"It's coming back over the yellow paint. The road goes first, then Matt's Cut.",5)}}
const waterAtSea=()=>tide;

/* ---------- the map itself ---------- */
const INK='#253b48';
function drawMap(g,W,Hh,o={}){const sc=Math.min(W/280,Hh/424),ox=(W-280*sc)/2,X=x=>ox+(x+140)*sc,Y=d=>Hh-(d+14)*sc;
 g.save();g.fillStyle='#e5dac0';g.fillRect(0,0,W,Hh);
 g.strokeStyle='#cdbf9f';g.lineWidth=2;for(const f of[.25,.5,.75]){g.beginPath();g.moveTo(W*f,0);g.lineTo(W*f,Hh);g.stroke()}g.beginPath();g.moveTo(0,Hh/2);g.lineTo(W,Hh/2);g.stroke();
 const L=document.createElement('canvas');L.width=W;L.height=Hh;const q=L.getContext('2d');
 const col=['#8fc4be','#d3d68a','#eab08a','#e0a3ae','#f1ecdf'];
 for(let j=0;j<ND;j++)for(let i=0;i<NC;i++){const k=j*NC+i;if(!seen[k])continue;const x=i*CELL-138,d=j*CELL-6,b=bandOf(H(x,d));q.fillStyle=wet[k]&&b>=0?col[b]:'#d9ccac';q.fillRect(X(x-2.2),Y(d+2.2),CELL*sc*1.12,CELL*sc*1.12);if(wet[k]&&b>=0&&(i+j)%2===0){q.strokeStyle='#253b4830';q.lineWidth=1.5;q.beginPath();for(let z=0;z<=b&&z<4;z++){q.moveTo(X(x-1.6),Y(d-1.4+z));q.lineTo(X(x+1.4),Y(d-1.1+z))}q.stroke()}}
 q.lineJoin='round';q.strokeStyle=INK;q.lineWidth=2;const R0=(x0,x1,d0,d1,f)=>{if(f){q.fillStyle=f;q.fillRect(X(x0),Y(d1),(x1-x0)*sc,(d1-d0)*sc)}q.strokeRect(X(x0),Y(d1),(x1-x0)*sc,(d1-d0)*sc)};
 q.setLineDash([9,7]);q.beginPath();for(let d=8;d<124;d+=3)q.lineTo(X(roadX(d)),Y(d));q.stroke();q.beginPath();for(let d=8;d<164;d+=4)q.lineTo(X(lerp(74,58,ss(110,160,d))),Y(d));q.stroke();q.setLineDash([]);
 R0(-140,140,-8,-2,INK);R0(-50,40,126,194,'#f1e8d2');R0(-25,15,142,180);R0(-25,20,163,166,'#cfe0d8');R0(94,102,34,318,'#f1e8d2');R0(91.5,104.5,162.5,177.5,'#d9a680');R0(103,106,38,65);R0(90.5,94,286,316);R0(-45,-38,198,226,'#f1e8d2');R0(-45,-38,236,264,'#f1e8d2');R0(-70,-22,334,368,'#f1e8d2');
 q.lineWidth=1.5;for(const s of SOL)if(s.d0>268&&s.x1-s.x0>8.6&&s.x1-s.x0<9&&s.y0===0)R0(s.x0,s.x1,s.d0,s.d1);for(const s of CYL)if(!s.staff){q.fillStyle=INK;q.fillRect(X(s.x)-1,Y(s.d)-1,2.4,2.4)}
 // only what has been walked past survives
 const M=document.createElement('canvas');M.width=NC;M.height=ND;const mg=M.getContext('2d'),im=mg.createImageData(NC,ND);for(let j=0;j<ND;j++)for(let i=0;i<NC;i++)im.data[((ND-1-j)*NC+i)*4+3]=seen[j*NC+i]?255:0;mg.putImageData(im,0,0);q.globalCompositeOperation='destination-in';q.imageSmoothingEnabled=true;q.drawImage(M,X(-140),Y(-8+ND*CELL),NC*CELL*sc,ND*CELL*sc);
 g.drawImage(L,0,0);
 if(o.path&&o.path.length>1){g.strokeStyle='#c84936';g.lineWidth=5;g.lineJoin=g.lineCap='round';g.beginPath();o.path.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.stroke()}
 const fs=Math.round(W/(o.big?26:29));g.font=`600 ${fs}px Caveat,cursive`;g.textBaseline='middle';
 const LAB={'The Wall':[26,3],'The Painted Road':[-64,30],'The Trench':[-104,73],"Matt's Cut":[78,112],'The Lip':[-34,120],'The Dead Mall':[-22,151],'Lower Floor':[-21,173],'The Glass Rail':[43,164],'Food Court':[43,188],'Mall Roof':[-49,187],'Service Ramp':[-112,176],'South Bridge':[-34,216],'The Sandbar':[-126,232],'South Teeth':[60,176],'Loop C':[106,228],'Battery Stairs':[88,26],'The Playground':[-18,312],'The School':[-60,351],'Sector 14':[-100,382]};
 for(const n of S.places){const l=LAB[n];if(!l)continue;const w=g.measureText(n).width,x=Math.min(X(l[0]),W-w-10);g.lineWidth=6;g.strokeStyle='#e5dac0d9';g.lineJoin='round';g.strokeText(n,x,Y(l[1]));g.fillStyle=INK;g.fillText(n,x,Y(l[1]))}
 FINDS.forEach((f,i)=>{if(!S.found.includes(i)&&!S.carry.includes(i))return;const x=X(f.x),y=Y(f.d);g.fillStyle='#e3af35';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.arc(x,y,7,0,7);g.fill();g.stroke()});
 if(o.me){g.save();g.translate(X(P.x),Y(P.d));g.rotate(P.ry);g.fillStyle='#c84936';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,-20);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.closePath();g.fill();g.stroke();g.restore()}
 g.restore()}
function card(){const k=document.createElement('canvas');k.width=1080;k.height=1700;const g=k.getContext('2d');drawMap(g,1080,1700,{path:R.path,big:1});
 const h=330;g.fillStyle='#101d20';g.fillRect(0,0,1080,h);g.fillStyle='#e8e5dc';g.textBaseline='alphabetic';g.font='400 128px "League Gothic",Impact,sans-serif';g.fillText({home:'Back over the wall',stay:'Still out there',wait:'Home by morning',swept:'The water won'}[R.how],52,140);
 g.fillStyle='#d3dcd6';g.font='500 42px "Barlow Semi Condensed",Arial,sans-serif';const far=[...PLACES].filter(p=>R.been.includes(p[0])).sort((a,b)=>b[3]-a[3])[0],bits=[];
 g.fillText(`Night ${R.night}. Got as far as ${far?place(far[0]):'the wall'}.`,52,212);
 if(R.got.length&&R.how!=='swept')bits.push(R.got.map(i=>FINDS[i].n).join(', '));else if(R.lost.length)bits.push('Lost: '+R.lost.map(i=>FINDS[i].n).join(', '));else if(R.named.length)bits.push('New on the map: '+R.named.slice(-3).join(', '));
 g.fillStyle='#e3af35';let b=bits[0]||'Nothing new, but the walk was good';while(g.measureText(b).width>980&&b.length>8)b=b.slice(0,-2);if(bits[0]&&b!==bits[0])b=b.replace(/[, ]*\w*$/,'')+' and more';g.fillText(b,52,274);
 g.fillStyle='#253b48';g.font='400 40px "League Gothic",Impact,sans-serif';g.fillStyle='#78958e';g.font='400 38px "League Gothic",Impact,sans-serif';g.textAlign='right';g.fillText('The Water Is Coming',1036,72);g.fillText('A Low Tide game',1036,114);return k}
let cardCv,back='title';
function panel(w){back=mode;if(mode==='go')mode='pause';$('panel').hidden=false;$('panel').scrollTop=0;const m=w==='map';$('ph').textContent=m?'Your map':'What you brought back';$('map').hidden=!m;$('mk').textContent=m?(S.places.length?'Color shows which paint covers that ground. It only fills in where you have seen the water standing. Yellow dots are things you found.':'Blank so far. It fills in where you walk.'):'';$('list').innerHTML='';
 if(m)drawMap($('map').getContext('2d'),900,1240,{me:back==='go',path:back==='go'?R.path:null});else FINDS.forEach((f,i)=>{const a=S.found.includes(i),c=S.carry.includes(i),e=document.createElement('div');e.className='find'+(a||c?'':' no');const b=document.createElement('b'),s=document.createElement('span');b.textContent=a||c?f.n:'Not found yet';s.textContent=a?f.p:c?f.p+'. In your bag, not home yet':S.places.includes(f.p)?'Somewhere around '+place(f.p):'Somewhere you have not been';e.append(b,s);if(a||c){const p=document.createElement('p');p.textContent=f.t;e.append(p)}$('list').append(e)});$('px').focus({preventScroll:true})}
function shut(){$('panel').hidden=true;if(mode==='pause')mode='go'}

/* ---------- sound: wind, water, boots ---------- */
let ac,seaG,windG,washF,stepAcc=0;
function audio(){if(ac)return ac.resume?.();try{ac=new(window.AudioContext||webkitAudioContext)();const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.04*(Math.random()*2-1))/1.015;d[i]=l*5}ac.nb=b;
 const loop=(f,ty,g)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain();s.buffer=b;s.loop=true;q.type=ty;q.frequency.value=f;v.gain.value=g;s.connect(q).connect(v).connect(ac.destination);s.start(0,Math.random()*3);return[v,q]};
 [windG]=loop(260,'lowpass',0);[seaG,washF]=loop(900,'bandpass',0)}catch{ac=null}}
function mix(){if(!ac)return;const on=S.mute||mode!=='go'?0:1,T=ac.currentTime;let near_=99;for(let a=0;a<8;a++)for(const r of[3,9,20]){const x=P.x+Math.cos(a*.785)*r,d=P.d+Math.sin(a*.785)*r;if(waterAt(x,d)>H(x,d)+.1)near_=Math.min(near_,r)}
 const w=near_<4?1:near_<10?.65:near_<21?.35:.12;seaG.gain.setTargetAtTime(on*(.10+.55*w)*(up?1.25:.8)*(1+.35*Math.sin(clock*.7)),T,.5);washF.frequency.setTargetAtTime(500+500*w+160*Math.sin(clock*.5),T,.5);windG.gain.setTargetAtTime(on*(.22+cl(P.y/20,0,.6)+.08*Math.sin(clock*.23)),T,.6)}
function burst(f,L,g,ty='lowpass'){if(!ac||S.mute)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain(),T=ac.currentTime;s.buffer=ac.nb;q.type=ty;q.frequency.value=f;v.gain.setValueAtTime(g,T);v.gain.exponentialRampToValueAtTime(.001,T+L);s.connect(q).connect(v).connect(ac.destination);s.start(T,Math.random()*3);s.stop(T+L)}
function tone(f,L,g,ty='sine',dly=0){if(!ac||S.mute)return;const o=ac.createOscillator(),v=ac.createGain(),T=ac.currentTime+dly;o.type=ty;o.frequency.value=f;v.gain.setValueAtTime(.0001,T);v.gain.linearRampToValueAtTime(g,T+.03);v.gain.exponentialRampToValueAtTime(.0005,T+L);o.connect(v).connect(ac.destination);o.start(T);o.stop(T+L)}
function step(m){stepAcc+=m;if(stepAcc<1.5||P.swim&&stepAcc<2.6)return;stepAcc=0;const hard=P.y-H(P.x,P.d)>.2;if(P.dep>.1)burst(1500,.34,.5,'bandpass');else burst(hard?520:1100,hard?.09:.17,hard?.9:.4)}
const chime=()=>{tone(523,.7,.09);tone(784,.9,.06,'sine',.09)},clank=()=>{for(const f of[190,287,433,611])tone(f,1.5,.09,'triangle');burst(2400,.5,.7)},horn=()=>{tone(98,3.4,.11);tone(147,3.4,.05,'sine',.15)},wash=()=>burst(800,2.6,.9);

/* ---------- each frame ---------- */
const drag={on:false,id:null,x:0,y:0},cp=new THREE.Vector3(),look=new THREE.Vector3();let last=0,clock=0,slow=0,px=1,frames=0;
function camera(dt){
 if(mode==='title'||mode==='wait'){const a=clock*.05,s=calm?0:Math.sin(a);const w=innerWidth/innerHeight>1;cam.position.set(w?-15+s*3:-7+s*2,3.6,-15);look.set(w?14:9,5.2,-80);cam.lookAt(look);cp.copy(cam.position);return}
 const h=P.y+(P.swim?1.7:EYE+.15),R1=5.8,sx=Math.sin(yaw),sd=Math.cos(yaw),cpit=Math.cos(pitch),ox=.0;let r=R1;
 for(let q=.5;q<=R1;q+=.3){const x=P.x-sx*cpit*q,d=P.d-sd*cpit*q,y=h+.35+Math.sin(pitch)*q;let hit=y<H(x,d)+.25;if(!hit)for(const s of near(x,d))if(!s.hide&&!s.glass&&x>s.x0-.2&&x<s.x1+.2&&d>s.d0-.2&&d<s.d1+.2&&y<topAt(s,x,d)+.2&&y>botAt(s,x,d)-.2){hit=true;break}if(hit){r=Math.max(.7,q-.45);break}}
 const to=new THREE.Vector3(P.x-sx*cpit*r,Math.max(h+.35+Math.sin(pitch)*r,waterAt(P.x,P.d)+.4),-(P.d-sd*cpit*r));
 if(R.snap||!R.cam){cp.copy(to);R.snap=0;R.cam=1}else{const e=1-Math.exp(-dt*(r<R1-.5?18:9));cp.lerp(to,e)}
 cam.position.copy(cp);look.set(P.x+sx*3,h+.05-Math.sin(pitch)*2.2,-(P.d+sd*3));cam.lookAt(look)}
function folk(dt){for(const w of walkers){if(mode==='go'){if(w.wait>0)w.wait-=dt;else if(w.home){w.d=Math.max(3,w.d-dt*(3.6+w.k*.3))}else if(w.d<w.to){w.d+=dt*2.1}}const m=w.d>3&&w.d<w.to&&(w.home||w.wait<=0),x=roadX(w.d)+w.o;const y=Math.max(H(x,w.d),tide-1.2);w.p.g.visible=w.p.lamp.visible=w.d>4;if(m)w.ph+=dt*6;pose(w.p,x,y,-w.d,w.home?Math.PI:0,w.ph,m?.8:0)}
 people.forEach((p,i)=>{const a=Math.atan2(P.x-p.x,P.d-p.d);const near_=Math.hypot(P.x-p.x,P.d-p.d)<9;p.ry+=((near_?a:p.r0)-p.ry)*Math.min(1,dt*3);pose(p.p,p.x,p.py,-p.d,-p.ry,clock+i,.03,{sit:i===1})})}
function tick(now){const dt=Math.min((now-last)/1000||0,.05);last=now;clock+=dt;if(!R3)return;
 frames++;slow=slow*.95+(dt>.034?1:0)*.05;if(slow>.7&&px>.62&&frames>60){px*=.8;slow=0;size()}
 if(mode==='go'){sea_(dt);walk(dt);if(mode==='go'){if((scan+=dt)>.5){scan=0;survey()}hud(dt)}mix()}else mix();
 if(mode!=='pause'){pose(hero,P.x,P.y,-P.d,-P.ry,P.ph,P.amt,{swim:P.swim});const ttl=mode==='title'||mode==='wait';if(ttl)pose(hero,1.5,H(1.5,24),-24,-.15,0,0);folk(dt);camera(dt);
 const hx=hero.g.position;U.uLamp.value.set(hx.x-Math.sin(hero.g.rotation.y)*.35,hx.y+1.72,hx.z-Math.cos(hero.g.rotation.y)*.35);const fw=ttl?0.15:lerp(P.ry,yaw,0);U.uLampDir.value.set(Math.sin(fw),-.2,-Math.cos(fw)).normalize();
 U.uCam.value.copy(cam.position);U.uTide.value=tide;U.uBasin.value=basin;U.uTime.value=calm?0:clock;sea.position.y=tide;pool.position.y=basin;domeM.scale.setScalar(500);
 for(const m of GLOW)if(m.camp)m.material.opacity=cl(m.position.distanceTo(cam.position)/7-.15,0,.9);
 for(const f of FINDS)if(f.gl.visible){const q=Math.hypot(f.x-P.x,f.d-P.d,(f.py-P.y)*2);f.gl.material.opacity=q<34?(.35+.35*Math.sin(clock*3+f.x))*(1-q/34):0;f.gl.scale.setScalar(1.1)}
 hero.g.visible=hero.lamp.visible=cam.position.distanceTo(U.uLamp.value)>1.5;if($('end').hidden)R3.render(scene,cam)}
 requestAnimationFrame(tick)}

/* ---------- hands ---------- */
let noKeys=matchMedia('(pointer:coarse)').matches;const cv=$('cv'),st=$('stick'),kn=st.firstElementChild;let sid=null,s0=[0,0];
const knob=(x,y)=>{kn.style.transform=`translate(${x*42}px,${-y*42}px)`};
cv.addEventListener('pointerdown',e=>{if(mode!=='go')return;e.preventDefault();if(e.pointerType!=='mouse'&&!noKeys){noKeys=true;keysUI()}try{cv.setPointerCapture(e.pointerId)}catch{}
 if(e.pointerType!=='mouse'&&sid===null&&e.clientX<innerWidth*.5&&e.clientY>innerHeight*.35){sid=e.pointerId;s0=[e.clientX,e.clientY];st.style.left=e.clientX-64+'px';st.style.top=e.clientY-64+'px';st.style.bottom='auto'}else{drag.on=true;drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===sid){let x=(e.clientX-s0[0])/52,y=-(e.clientY-s0[1])/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}inp.x=l<.15?0:x;inp.y=l<.15?0:y;knob(x,y)}else if(drag.on&&e.pointerId===drag.id){yaw+=(e.clientX-drag.x)*.0055;pitch=cl(pitch+(e.clientY-drag.y)*.004,-.45,1.05);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===sid){sid=null;inp.x=inp.y=0;knob(0,0);st.style.left=st.style.top=st.style.bottom=''}if(e.pointerId===drag.id){drag.on=false;drag.id=null}});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(!$('panel').hidden){if(e.code==='Escape'||e.code==='KeyM')shut();return}if(mode!=='go')return;if(/Arrow|Space/.test(e.code))e.preventDefault();if(noKeys){noKeys=false;keysUI()}if(e.repeat)return;if(e.code==='KeyE'||e.code==='Space'){act?.[1]()}else if(e.code==='KeyM')panel('map');else inp.keys.add(e.code)});
addEventListener('keyup',e=>inp.keys.delete(e.code));addEventListener('blur',()=>{inp.keys.clear();inp.x=inp.y=0;sid=null;drag.on=false;knob(0,0)});
document.addEventListener('contextmenu',e=>{if(e.target.id!=='card')e.preventDefault()});
function keysUI(){document.body.classList.toggle('nokey',!noKeys);$('keys').textContent=noKeys?'Left thumb walks. Right thumb looks around.':'WASD or arrows to walk, drag to look, E to use things, M for the map.'}
const muteUI=()=>{$('mute').textContent=S.mute?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',!!S.mute)};
$('act').onclick=()=>act?.[1]();$('mapb').onclick=()=>panel('map');$('tmap').onclick=()=>panel('map');$('tfinds').onclick=()=>panel('finds');$('px').onclick=shut;$('go').onclick=e=>{e.currentTarget.blur();begin()};$('again').onclick=title;
$('mute').onclick=()=>{S.mute=!S.mute;save();muteUI()};
$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText(`The Water Is Coming, night ${R.night}\n${$('eline').textContent.trim()}\n${S.found.length} of ${FINDS.length} things brought back, ${S.places.length} places on the map`);b.textContent='Copied'}catch{b.textContent='Copy blocked'}setTimeout(()=>b.textContent='Copy text',1500)};
(async()=>{try{const d=await window.claude?.use?.('downloads');if(!d)return;$('save').hidden=false;$('save').onclick=()=>cardCv.toBlob(async b=>{try{await d.save({filename:`low-tide-night-${R.night}.png`,data:b})}catch{}},'image/png')}catch{}})();
function size(){const w=innerWidth,h=innerHeight;R3.setPixelRatio(Math.min(devicePixelRatio||1,1.6)*px);R3.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h>1?56:68;cam.updateProjectionMatrix()}

/* ---------- start ---------- */
function boot(d){
 if(!window.THREE)return $('wait').textContent='The 3D library did not load. Check the connection and open this again.';
 load(d);try{buildWorld(cv)}catch(e){console.error(e);R3=null;return $('wait').textContent='This needs WebGL, and this browser has it turned off.'}
 $('staff').insertAdjacentHTML('afterbegin',BANDS.map(b=>`<s style="background:${b.c};bottom:calc(${(b.y+4.2)/8.2*100}% - 4px)"></s>`).join(''));
 hero=person('#3d5f74',{yoke:'#bcb9a4',hair:'#6f3b24',pack:'#5b5a3c'});
 PEOPLE.forEach((p,i)=>{p.py=p.y??H(p.x,p.d);p.r0=p.ry=[0,2.4,1][i];p.p=person(p.c,{hair:['#22201e','#c0a070','#4a3324'][i]});people.push(p)});
 ['#a93e59','#815da6','#e3af35','#36b3af','#c84936'].forEach((c,i)=>walkers.push({p:person(c),o:[1.4,-1.6,1.9,-1.2,.4][i],k:i,to:[116,112,96,118,104][i],d:20,ph:i,home:false,wait:0}));
 for(const f of FINDS){f.py=f.y??H(f.x,f.d);bit(f)}
 {const b=Build(),y=H(104.5,66);for(const x of[103.2,105.8])b.prism(x-.06,x+.06,-66.2,-65.1,z=>y-.2,(x,z)=>4.7,rgb('#a76c42'),0);for(let i=0;i<8;i++)b.prism(103.2,105.8,-65.8,-65.5,()=>y+i*.5,()=>y+i*.5+.07,rgb('#c08a5c'),0);lad=b.mesh(matS);scene.add(lad)}
 keysUI();size();addEventListener('resize',size);title();$('wait').hidden=true;requestAnimationFrame(tick)}
window.LT={get P(){return P},get S(){return S},get R(){return R},get mode(){return mode},get tide(){return tide},get basin(){return basin},get act(){return act},set yaw(v){yaw=v},set pitch(v){pitch=v},set t(v){t=v},get t(){return t},inp,begin,finish,panel,shut,title,blocked,groundAt,waterAt,tideAt,
 warp(x,d,y){P.x=x;P.d=d;P.y=y;P.vy=0;R.snap=1},sim(s,h=1/60){for(let i=0;i<s/h&&mode==='go';i++){sea_(h);walk(h);if((scan+=h)>.5){scan=0;survey()}hud(h)}}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>save());
const go=d=>{const f=()=>boot(d||{});document.fonts?.load?Promise.race([Promise.all(['400 40px "League Gothic"','600 24px Caveat','700 20px "Barlow Semi Condensed"'].map(x=>document.fonts.load(x))),new Promise(r=>setTimeout(r,2500))]).then(f,f):f()};
hot?.ready?hot.ready(go):go(hot?.data);
}
