/* Bjorn vs. New York: the day. Order, speed, coffees, reactions, sound, the case file. */
'use strict';
{
const $=i=>document.getElementById(i),KEY='bjorn-v1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let S={best:0,runs:0,mute:false,seen:{}};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}return S};
const cv=$('cv'),c=cv.getContext('2d');let W=0,H=0,D=1,sc=1,ox=0,oy=0,TW=400;
/* phase: idle, room (between errands), play, after (result showing in the scene), react */
let ph='idle',pt=0,R=null,cur=null,g=null,fuse=0,span=5,res=null,held=false,lastBeat=0,fxT=0;
const TOP=54; // strip above the stage for the red tape
const ART={waiting:'waiting.jpg',profile:'profile.jpg',thumbup:'thumbup.jpg',thumb:'thumb.jpg',stand:'stand.jpg',arms:'arms.jpg',advice:'advice.jpg',c_back:'c_back.webp',c_gunnar:'c_gunnar.webp',c_carrie:'c_carrie.webp',c_pen:'c_pen.webp'};
/* reaction panels: which part of the picture, as fractions */
const FACE={win:[['thumbup',0,.06,.5,1],['arms',0,0,1,.62],['stand',.31,.05,1,.8]],lose:[['profile',0,0,.57,1],['waiting',.27,.17,.72,.62],['thumb',.12,.02,.62,1]]};
const CARRIE=["I mean, it goes in a drawer.","Okay. That was honestly fine.","I can't explain that one either.","Most people cry at that one."];

/* ---------- the run ---------- */
const level=()=>R.solo?0:Math.min(3,Math.floor(R.n/7)),speed=()=>R.solo?1:Math.min(2,1+.1*Math.floor(R.n/3));
function start(solo){audio();R={n:0,won:0,cups:3,bag:[],solo,last:null,log:[]};$('title').hidden=$('end').hidden=$('practice').hidden=true;$('quit').hidden=false;document.activeElement?.blur?.();next()}
function next(){if(R.solo)cur=R.solo;else{if(!R.bag.length){R.bag=shuf(GAMES);if(R.bag[0]===R.last)R.bag.push(R.bag.shift());if(!S.runs&&!R.n){const e=['form','iron','swipe'];R.bag.sort((a,b)=>(e.includes(b.id)?1:0)-(e.includes(a.id)?1:0))}}cur=R.bag.shift()}R.last=cur;R.fast=!R.solo&&R.n>0&&R.n%3===0&&speed()>1&&speed()<2.01&&R.n<=30;go('room');if(R.fast)sfx('up')}
function go(p){ph=p;pt=0;if(p==='play'){g=cur.init(level());span=(cur.id==='wait'?4.2:cur.id==='stairs'?5:5.4)/speed();fuse=span;res=null;held=false;S.seen[cur.id]=1}}
done=ok=>{if(ph!=='play'||res!==null)return;res=ok;go2()};
function go2(){ph='after';pt=0;R.n++;if(res)R.won++;else if(!R.solo)R.cups--;sfx(res?'win':'lose');R.face=pick(FACE[res?'win':'lose']);R.line=res?cur.win:fuse<=0&&cur.late||cur.lose;R.car=res&&!R.solo&&R.n%5===0;if(R.car){R.line=pick(CARRIE);R.face=['advice',0,.245,1,1]}if(!res){R.fail=cur;R.said=R.line}}
function finish(){ph='idle';$('quit').hidden=true;if(R.solo){R=null;return practice()}S.runs++;R.rec=R.won>S.best;if(R.rec)S.best=R.won;save();cardCv=card();$('card').src=cardCv.toDataURL('image/jpeg',.9);const n=R.won;
 $('eline').textContent=n<4?'Carrie: "Okay. So that was one morning."':n<9?'Carrie: "You got through most of a Tuesday. I have clients who were born here who can\'t."':n<16?'Carrie: "I don\'t know what to write down. There isn\'t a box for this going well."':'Carrie: "I\'m sending you to renew my license."';
 $('card').alt=`Case file. ${n} errands done.`;$('end').hidden=false;$('end').scrollTop=0;$('again').focus({preventScroll:true})}
function home(){ph='idle';R=null;$('quit').hidden=$('end').hidden=$('practice').hidden=true;$('title').hidden=false;$('best').textContent=S.best?`Best day: ${S.best} errand${S.best>1?'s':''}`:'';$('mute').textContent=S.mute?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',S.mute)}
function practice(){$('title').hidden=true;$('practice').hidden=false;$('plist').innerHTML='';for(const q of GAMES){const b=document.createElement('button'),s=document.createElement('small');b.textContent=q.name;s.textContent=q.how;b.append(s);b.onclick=()=>start(q);$('plist').append(b)}}

/* ---------- frame ---------- */
const cover=(n,a,x,y,w,h)=>{const i=IMG[n];if(!i)return;let[sx,sy,ex,ey]=[a[0]*i.width,a[1]*i.height,a[2]*i.width,a[3]*i.height],sw=ex-sx,sh=ey-sy,k=Math.max(w/sw,h/sh);const vw=w/k,vh=h/k;sx+=(sw-vw)/2;sy+=(sh-vh)*.18;c.drawImage(i,sx,sy,vw,vh,x,y,w,h)};
function cup(x,y,s,full){c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=full?1:.35;poly(c,[[-13,-16],[13,-16],[10,18],[-10,18]],full?'#f6f2e6':'#777');if(full)poly(c,[[-12,-5],[12,-5],[11,8],[-11,8]],'#a87646',2);box(c,-15,-22,30,7,3,full?'#fff':'#777');c.restore();if(!full){line(c,x-12*s,y-14*s,x+12*s,y+14*s,4,RED);line(c,x+12*s,y-14*s,x-12*s,y+14*s,4,RED)}}
function tape(k){const y=-27,w=TW*k;box(c,0,y-13,TW,26,3,'#0008',0);if(w>3){c.save();c.beginPath();c.moveTo(0,y-11);for(let x=0;x<=w;x+=8)c.lineTo(Math.min(x,w),y-11+Math.sin(x*.05+clock*5)*(calm?0:2));for(let x=w;x>=0;x-=8)c.lineTo(x,y+11+Math.sin(x*.05+clock*5)*(calm?0:2));c.closePath();c.fillStyle=k<.3&&clock%.2>.1?'#ff6b57':RED;c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.clip();for(let x=30;x<w;x+=112)text(c,'RED TAPE',x+20,y+1,13,F.mono,'#fff9');c.restore();c.save();c.translate(w,y);const o=.35+Math.abs(Math.sin(clock*9))*.4;for(const s of[-1,1]){c.save();c.rotate(s*o);line(c,0,0,26,0,6,'#cfd6d9');line(c,0,0,26,0,2,'#fff');disc(c,-14,-s*3,8,null,5,'#1c5f9c');c.restore()}c.restore()}}
function frame(){c.setTransform(D,0,0,D,0,0);c.fillStyle='#0e2a3f';c.fillRect(0,0,W,H);if(ph==='idle')return;
 c.save();c.translate(ox,oy);c.scale(sc,sc);let sx=0,sy=0;if(ph==='after'&&res===false&&!calm){const q=Math.max(0,.35-pt)*26;sx=Math.sin(clock*70)*q;sy=Math.cos(clock*61)*q}c.translate(sx,sy);
 c.fillStyle=PAPER;c.fillRect(-7,-7,414,654);c.save();c.beginPath();c.rect(0,0,400,640);c.clip();
 if(ph==='room'){room(c,'G-'+String(R.n+1).padStart(2,'0'));if(!R.solo){box(c,96,548,208,74,8,PAPER,4);for(let i=0;i<3;i++)cup(142+i*58,586,1.15,i<R.cups)}if(R.fast)wordart(c,'FASTER',200,360,104,-.08+(calm?0:Math.sin(clock*18)*.03));else if(R.n===0&&!R.solo){box(c,48,470,304,56,4,PAPER,3);text(c,'Three coffees. Then you go home.',200,499,25,F.hand)}}
 else if(ph==='play'||ph==='after'){cur.draw(c,g);if(ph==='play'&&pt<1.0){const k=calm?1:Math.min(1,pt*7),q=pt>.8?(1-pt)/.2:1;c.globalAlpha=q;c.save();c.translate(200,300);c.scale(1.6-.6*k,1.6-.6*k);box(c,-210,-62,420,124,0,BAND,5);text(c,cur.cmd,0,-13,64,F.big,INK,'center',370);text(c,cur.how,0,41,18,F.mono,INK,'center',380);c.restore();c.globalAlpha=1}
  if(ph==='after'&&pt>.12){const k=calm?1:Math.min(1,(pt-.12)*8);c.save();c.translate(200,200);c.rotate(-.16);c.scale(2-k,2-k);c.globalAlpha=k;const t=res?'APPROVED':'DENIED',col=res?'#1d7a3a':RED;box(c,-150,-46,300,92,8,PAPER,9,col);text(c,t,0,2,66,F.big,col);c.restore()}}
 else if(ph==='react'){const[n,...a]=R.face;cover(n,a,0,0,400,640);const w=348;c.font=`400 27px ${F.hand}`;const y=R.car?18:470;if(R.car)balloon(c,R.line,26,y,w,{z:27,tail:[318,150]});else{balloon(c,R.line,26,y,w,{z:27})}}
 c.restore();c.lineWidth=4;c.strokeStyle=INK;c.strokeRect(0,0,400,640);
 if(ph==='play'||ph==='after')tape(cl(fuse/span,0,1));else if(!R.solo)text(c,`Errands done: ${R.won}`,200,-27,20,F.mono,PAPER);else text(c,cur.name,200,-27,20,F.mono,PAPER);c.restore()}
let last=0;function tick(t){const dt=Math.min((t-last)/1000||0,.05);last=t;step(dt);frame();requestAnimationFrame(tick)}
function step(dt){clock+=dt;if(ph==='idle')return;pt+=dt;const q=1/Math.sqrt(R.solo?1:speed());
 if(ph==='room'){if(pt>(R.n===0?1.7:R.fast?1.25:.85)*q)go('play')}
 else if(ph==='play'){cur.tick?.(g,dt*(cur.id==='train'?Math.min(1.45,speed()):1));if(ph!=='play')return;if(pt>.55)fuse-=dt;beat();if(fuse<=0)done(!!cur.timeout)}
 else if(ph==='after'){cur.tick?.(g,dt);if(pt>.85*q)go('react')}
 else if(ph==='react'){if(pt>Math.max(1.35,2.1*q))leave()}}
function leave(){if(R.solo){finish();return}if(R.cups<=0)finish();else next()}

/* ---------- hands ---------- */
const at=e=>[(e.clientX-ox)/sc,(e.clientY-oy)/sc];let pid=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(pid!==null)return;try{cv.setPointerCapture(e.pointerId)}catch{}pid=e.pointerId;if(ph==='react'&&pt>.35)return leave();if(ph!=='play')return;held=true;const[x,y]=at(e);cur.down?.(g,x,y)});
cv.addEventListener('pointermove',e=>{if(ph!=='play'||pid!==null&&e.pointerId!==pid)return;for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){if(ph!=='play')break;const[x,y]=at(v);cur.move?.(g,x,y,held)}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId!==pid)return;pid=null;held=false;if(ph==='play')cur.up?.(g)});
addEventListener('blur',()=>{pid=null;if(held&&ph==='play')cur.up?.(g);held=false});
document.addEventListener('contextmenu',e=>{if(e.target.id!=='card')e.preventDefault()});addEventListener('keydown',e=>{if(e.code==='Escape'&&ph!=='idle')return quit();if(e.repeat||ph==='idle'||e.target.closest?.('button,a'))return;if(ph==='react'&&pt>.35)return leave();const a=ph==='play'&&cur.key?.(g,e.key);if(a){e.preventDefault();held=true;cur.down(g,...a)}});addEventListener('keyup',()=>{if(held&&pid===null&&ph==='play'){held=false;cur.up?.(g)}});
const quit=()=>{const s=R?.solo;home();if(s)practice()};
$('quit').onclick=quit;$('go').onclick=$('again').onclick=()=>start();$('prac').onclick=practice;$('pback').onclick=$('home').onclick=home;$('mute').onclick=()=>{S.mute=!S.mute;save();home()};
function size(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;sc=Math.min((W-22)/400,(H-TOP-18)/640,1.5);const h=640*sc;ox=(W-400*sc)/2;oy=Math.max(TOP*Math.min(sc,1)+8,(H-h)/2+16*sc);if(oy+h>H-8)oy=H-8-h;TW=W-400*sc<190&&oy-46*sc<58?Math.max(240,(W-86-ox)/sc):400}
addEventListener('resize',size);

/* ---------- sound: a frame drum that hurries, and the city answering ---------- */
let ac,nb;function audio(){if(ac)return ac.resume?.();try{ac=new(window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{ac=null}}
const tone=(f,L,v,ty='triangle',at=0,to)=>{if(!ac||S.mute)return;const o=ac.createOscillator(),a=ac.createGain(),T=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,T);if(to)o.frequency.exponentialRampToValueAtTime(to,T+L);a.gain.setValueAtTime(.0001,T);a.gain.linearRampToValueAtTime(v,T+.008);a.gain.exponentialRampToValueAtTime(.0006,T+L);o.connect(a).connect(ac.destination);o.start(T);o.stop(T+L+.02)},
 hiss=(f,L,v,ty='bandpass')=>{if(!ac||S.mute)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),a=ac.createGain(),T=ac.currentTime;s.buffer=nb;q.type=ty;q.frequency.value=f;a.gain.setValueAtTime(v,T);a.gain.exponentialRampToValueAtTime(.0006,T+L);s.connect(q).connect(a).connect(ac.destination);s.start(T,Math.random()*.5);s.stop(T+L)};
const SFX={ding:()=>{tone(880,.4,.13);tone(1318,.5,.1,'triangle',.07)},no:()=>{tone(150,.22,.13,'square',0,95)},tick:()=>hiss(2400,.05,.4),coin:()=>{tone(2100,.16,.08);tone(3150,.2,.05,'sine',.03)},clang:()=>{for(const f of[233,371,589,913])tone(f*rnd(.94,1.06),.32,.06);hiss(1700,.1,.35)},buzz:()=>tone(118,.2,.09,'sawtooth'),scratch:()=>hiss(3600,.05,.16),stamp:()=>{hiss(240,.14,1.2,'lowpass');tone(80,.16,.3,'sine')},clunk:()=>{hiss(500,.09,.8,'lowpass');tone(140,.1,.2)},squirt:()=>hiss(900,.06,.18),rush:()=>hiss(420,.5,.45),
 win:()=>[392,494,587].forEach((f,i)=>tone(f,.3,.08,'triangle',.08+i*.07)),lose:()=>{tone(98,.7,.16,'sawtooth',.05,73);tone(147,.7,.08,'sawtooth',.05,110)},up:()=>[196,262,330,392].forEach((f,i)=>tone(f,.18,.1,'square',i*.09))};
sfx=k=>SFX[k]?.();
function beat(){const p=cl(fuse/span,0,1),iv=(p<.3?.17:.34)/Math.sqrt(speed());if(clock-lastBeat<iv)return;lastBeat=clock;if(!ac||S.mute||cur.id==='wait')return;tone(p<.3?120:92,.13,.26,'sine',0,55);hiss(900,.03,.16)}

/* ---------- the case file ---------- */
let cardCv;function card(){const k=document.createElement('canvas');k.width=1000;k.height=1250;const c=k.getContext('2d'),nv='#0e2a3f',bl='#1c5f9c',f=(t,x,y,w,h)=>{c.fillStyle='#cfe6f3';c.fillRect(x,y,w,38);text(c,t,x+12,y+20,21,F.mono,bl,'left',w-20);c.strokeStyle=bl;c.lineWidth=3;c.strokeRect(x,y,w,h)};c.fillStyle=PAPER;c.fillRect(0,0,1000,1250);c.lineWidth=5;c.strokeStyle=nv;c.strokeRect(22,22,956,1206);
 c.fillStyle=nv;c.fillRect(22,22,190,124);text(c,'CITY OF',117,66,30,F.ui,'#fff');text(c,'NEW YORK',117,104,30,F.ui,'#fff');text(c,'DEPARTMENT OF TEMPORAL INTEGRATION',236,66,33,F.ui,nv,'left',520);text(c,'DAILY RECORD OF ERRANDS',236,110,25,F.mono,bl,'left',500);text(c,'FORM',850,60,20,F.mono,nv,'left');text(c,'9-C',850,100,38,F.mono,nv,'left');line(c,22,146,978,146,5,nv);line(c,825,22,825,146,3,nv);
 f('SUBJECT',52,176,420,112);text(c,'BJORN',72,254,50,F.big,nv,'left');f('ERRANDS COMPLETED',52,312,420,300);text(c,String(R.won),262,484,230,F.big,nv,'center',380);
 const i=IMG[R.rec?'arms':'stand'],a=R.rec?[.02,0,.98,.5]:[.31,.05,1,.8],W=446,Hh=436,sx=a[0]*i.width,sy=a[1]*i.height,sw=(a[2]-a[0])*i.width,sh=(a[3]-a[1])*i.height,q=Math.max(W/sw,Hh/sh);c.drawImage(i,sx+(sw-W/q)/2,sy,W/q,Hh/q,502,176,W,Hh);c.lineWidth=4;c.strokeStyle=nv;c.strokeRect(502,176,W,Hh);
 f('CITY PREVAILED AT',52,640,896,112);text(c,R.fail?R.fail.name.toUpperCase():'NOTHING',72,718,46,F.big,nv,'left',850);f('STATEMENT OF SUBJECT',52,780,896,220);const L=[];c.font=`400 46px ${F.hand}`;let l='';for(const s of('"'+(R.said||'')+'"').split(' ')){if(l&&c.measureText(l+' '+s).width>840){L.push(l);l=s}else l=l?l+' '+s:s}L.push(l);L.forEach((s,i)=>text(c,s,76,862+i*54,46,F.hand,nv,'left',850));
 f('FILED IN',52,1028,420,112);text(c,'A drawer',72,1106,44,F.hand,nv,'left');c.save();c.translate(716,1084);c.rotate(-.09);box(c,-206,-52,412,104,8,null,8,RED);text(c,R.rec?'NEW RECORD':'CASE CONTINUES',0,3,56,F.mono,RED,'center',380);c.restore();text(c,'BJORN VS. NEW YORK, A VIKINGS 2026! GAME',500,1192,24,F.mono,nv);return k}
$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText(`Bjorn vs. New York\nErrands completed: ${R.won}\nCity prevailed at: ${R.fail?.name}\n"${R.said}"\nFiled in: a drawer`);b.textContent='Copied'}catch{b.textContent='Copy blocked'}setTimeout(()=>b.textContent='Copy text',1500)};
(async()=>{try{const d=await window.claude?.use?.('downloads');if(!d)return;$('save').hidden=false;$('save').onclick=()=>cardCv.toBlob(async b=>{try{await d.save({filename:'bjorn-form-9c.png',data:b})}catch{}},'image/png')}catch{}})();

/* ---------- start ---------- */
const boot=async d=>{try{const o=d&&d.seen?d:JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.seen)S={...S,...o}}catch{}
 let n=0;const all=Object.entries(ART),bar=()=>$('load').textContent=`Please have a seat. ${n} of ${all.length}`;bar();
 await Promise.all([...all.map(([k,f])=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;n++;bar();r()};i.onerror=r;i.src='art/'+f})),Promise.race([Promise.all([`400 40px Anton`,`400 24px "Patrick Hand"`,`700 20px "Overpass Mono"`].map(f=>document.fonts?.load(f).catch(()=>{}))),new Promise(r=>setTimeout(r,3000))])]);
 size();home();$('load').hidden=true;requestAnimationFrame(tick)};
window.BJ={GAMES,start,get ph(){return ph},get g(){return g},get R(){return R},get cur(){return cur},get S(){return S},get res(){return res},get box(){return{ox,oy,sc}},set n(v){R.n=v},force(id){cur=GAMES.find(q=>q.id===id);go('play')},step};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);hot?.ready?hot.ready(boot):boot(hot?.data);
}
