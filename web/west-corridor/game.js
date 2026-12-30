const $=i=>document.getElementById(i),KEY='west-corridor-v1',FIRST=new Date(2026,11,28),MD=864e5;
const SITE='https://star-splitter-visions.vercel.app/series/stardust-station';
let S={done:{},prog:{},ex:{},mute:false,seen:false};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>{const n=new Date();return Math.max(0,Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-FIRST)/MD))};
const dateOf=d=>new Date(2026,11,28+d),long=d=>dateOf(d).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),short=d=>dateOf(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const nm=w=>CREW[w][0],tag=w=>nm(w).replace('the ',''),art=(w,m=0)=>`art/${CREW[w][1]}${m}.webp`;
const NAMES={small:'Short corridor',full:'Full corridor',crowd:'Crowded corridor'};

/* ---- sound ---- */
let ac;function tone(f,t=.1,v=.07,type='triangle',at=0,to){if(S.mute)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}catch(e){}}
const snd={pick:()=>tone(420,.06,.05),put:()=>{tone(180,.09,.12);tone(520,.05,.04,'triangle',.02)},bad:()=>{tone(1900,.35,.04,'sine');tone(2510,.4,.03,'sine',.05)},good:()=>tone(660,.14,.05,'sine'),shut:()=>{tone(90,.35,.25,'sawtooth',0,38);tone(140,.2,.1,'square',.2,50)},open:()=>{tone(60,.5,.16,'sawtooth',0,120);[392,494,587,784].forEach((f,i)=>tone(f,.7,.06,'triangle',.25+i*.09))}};

/* ---- things on the walls ---- */
const ink='stroke="#14101f" stroke-width="3" stroke-linejoin="round"';
const PIC={glass:`<rect x="8" y="-6" width="84" height="44" rx="10" fill="#0c1038" ${ink}/><circle cx="66" cy="34" r="22" fill="#7a5bd8" ${ink}/><path d="M46 26q20-9 40 0" stroke="#c8b2ff" stroke-width="3" fill="none"/><path d="M22 8h1M34 20h1M46 7h1M28 28h1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
panel:`<rect x="14" y="2" width="72" height="42" fill="#4a4560" ${ink}/><path d="M34 10v12l10 8" stroke="#ffce5c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M62 10v12l10 8" stroke="#ffce5c" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="34" cy="10" r="3"/><circle cx="62" cy="10" r="3"/>`,
vent:`<rect x="16" y="2" width="68" height="40" rx="3" fill="#8d8aa8" ${ink}/><path d="M24 10h52M24 17h52M24 24h52" stroke="#231b2e" stroke-width="4"/>`,
cryst:`<path d="M18 40l6-24 9 24zM30 40l10-36 12 36zM50 40l12-28 9 28zM68 40l9-19 6 19z" fill="#b56bff" ${ink}/><path d="M40 8l3 28M62 16l2 20" stroke="#f0d8ff" stroke-width="3"/>`,
slot:`<rect x="18" y="0" width="64" height="16" fill="#5d5878" ${ink}/><path d="M30 10h40v32l-7-5-6 5-7-5-7 5-6-5-7 5z" fill="#efe4ff" ${ink}/><path d="M37 18h26M37 24h18" stroke="#8a78b8" stroke-width="3"/>`,
screen:`<rect x="12" y="1" width="76" height="36" rx="4" fill="#0f5fae" ${ink}/><circle cx="38" cy="18" r="9" fill="#f0718f"/><circle cx="35" cy="16" r="3" fill="#ffe45c"/><circle cx="42" cy="16" r="3" fill="#ffe45c"/><path d="M56 26l4-14 10 0 4 14z" fill="#1fa39c"/><circle cx="61" cy="15" r="4" fill="#ffe45c"/><circle cx="69" cy="15" r="4" fill="#ffe45c"/>`};
const label=f=>{const s=FIX[f].replace('the ','');return s[0].toUpperCase()+s.slice(1)};
const GEM=`<svg viewBox="0 0 120 120"><path d="M0 0h62l-8 30-22-14zM0 0l26 58-14 22L0 66zM0 0l58 46-12 22-24-18zM0 0l30 88-16 14L0 90z" fill="#a24df0" stroke="#14101f" stroke-width="3" stroke-linejoin="round"/><path d="M6 6l40 40M8 14l12 60M14 6l36 16" stroke="#ecd2ff" stroke-width="3"/></svg>`;

/* ---- one puzzle ---- */
const LESSON=[2,'zi1 mi2 as3 ja0','panel1 cryst2',CLUES.map((c,i)=>i).filter(i=>{const c=CLUES[i].slice(0,4).join();return['zi,at,zi,panel','mi,at,mi,cryst','as,door,as,0','ja,apart,ja,mi'].includes(c)}),13];
for(const w in CREW)for(const m of[0,1])new Image().src=art(w,m);
let P=null,sel=null,last={};
function load(key){const[kind,i]=key.split(':');const d=kind==='day'?DAYS[+i%DAYS.length]:kind==='lesson'?LESSON:EXTRA[kind][+i%EXTRA[kind].length];
  const at=s=>Object.fromEntries(s.split(' ').map(x=>[x.match(/^[a-z]+/)[0],+x.match(/\d+$/)[0]]));
  const ans=at(d[1]);P={key,kind,i:+i||0,z:{cols:d[0],fix:at(d[2]),who:Object.keys(ans)},ans,clues:d[3],scene:d[4],pos:{},moves:0,asks:0,lock:{},won:false,gone:false};
  const o=S.prog[key];if(o)Object.assign(P,o);
  P.who=[...P.z.who].sort((a,b)=>Object.keys(CREW).indexOf(a)-Object.keys(CREW).indexOf(b))}
const keep=()=>{S.prog[P.key]={pos:P.pos,moves:P.moves,asks:P.asks,lock:P.lock,won:P.won};save()};
const at=p=>P.who.find(w=>P.pos[w]===p);
function state(k){const[,r,a,b]=CLUES[k],n=P.z.cols*2,pa=P.pos[a];if(pa==null)return'';
  if(r==='room'){const e=[...Array(n).keys()].filter(p=>!at(p)),all=P.who.every(w=>P.pos[w]!=null),ok=holds(r,pa,0,P.z,e);return!ok?'no':all?'ok':''}
  const pb=FIX[b]?P.z.fix[b]:b?P.pos[b]:0;return pb==null?'':holds(r,pa,pb,P.z)?'ok':'no'}
const troubled=()=>{const t=new Set();for(const k of P.clues)if(state(k)==='no'){t.add(CLUES[k][2]);if(CREW[CLUES[k][3]])t.add(CLUES[k][3])}return t};
const title=()=>P.kind==='day'?P.i===today()?'Today':short(P.i):P.kind==='lesson'?'First shift':NAMES[P.kind];

function place(w,p){if(P.won||P.lock[w])return;const from=P.pos[w],there=at(p);if(from===p||there&&P.lock[there]){sel=null;return draw()}
  if(from!=null||there)P.moves++;
  if(there){if(from!=null)P.pos[there]=from;else delete P.pos[there]}
  P.pos[w]=p;sel=null;snd.put();after()}
function lift(w){if(P.pos[w]==null||P.lock[w]||P.won)return;delete P.pos[w];P.moves++;sel=null;after()}
function after(){const b=troubled().size;draw();if(b>(last.b||0))snd.bad();else if(b<(last.b||0))snd.good();last.b=b;
  if(P.who.every(w=>P.pos[w]!=null)&&P.clues.every(k=>state(k)==='ok'))win();else keep()}

function who(w,el,bad){el.classList.add('who');el.dataset.w=w;el.classList.toggle('bad',bad.has(w));el.classList.toggle('sel',sel===w);el.classList.toggle('lock',!!P.lock[w]);el.setAttribute('aria-pressed',sel===w);
  el.innerHTML=`<img alt="" src="${art(w,bad.has(w)?1:0)}"><b>${tag(w)}</b>`}
function build(){const c=P.z.cols,B=$('board');B.style.setProperty('--c',c);$('stage').className='c'+c;B.classList.remove('open');B.innerHTML='';
  const wall=(p,b)=>{const f=Object.keys(P.z.fix).find(f=>P.z.fix[f]===p),e=document.createElement('div');e.className='wall'+(b?' b':'')+(f?'':' bare');if(f)e.innerHTML=`<svg viewBox="6 -2 88 48">${PIC[f]}</svg><span>${label(f)}</span>`;B.append(e)};
  const spot=p=>{const e=document.createElement('button');e.dataset.p=p;B.append(e)};
  for(let p=0;p<c;p++)wall(p);const d=document.createElement('div');d.id='door';d.innerHTML='<span>DOOR</span>';B.append(d);
  for(let p=0;p<2*c;p++)spot(p);for(let p=c;p<2*c;p++)wall(p,1);
  [[0,0,''],[1,0,'rotate(90deg)'],[0,1,'rotate(-90deg)'],[1,1,'rotate(180deg)']].forEach(([x,y,r])=>{const g=document.createElement('div');g.className='gem';g.dataset.r=r;g.style[x?'right':'left']=g.style[y?'bottom':'top']='-4px';g.style.transformOrigin=`${x*100}% ${y*100}%`;g.innerHTML=GEM;B.append(g)});
  $('clues').innerHTML='<p id="tip" hidden></p>';for(const k of P.clues){const[s,r,a,b,t]=CLUES[k],e=document.createElement('div');e.className='clue';e.dataset.k=k;
    e.innerHTML=`<img alt="${tag(s)} says:" src="${art(s)}"><div><p>${t}</p><strong>${plain(r,nm(a),FIX[b]||(b?nm(b):''))}</strong></div>`;$('clues').append(e)}
  $('clues').scrollTop=0;last={b:troubled().size};$('name').textContent=title()}
function draw(){const bad=P.won?new Set():troubled(),c=P.z.cols;
  document.querySelectorAll('#board [data-p]').forEach(e=>{const p=+e.dataset.p,w=at(p);e.className='spot';delete e.dataset.w;e.removeAttribute('aria-pressed');const f=Object.keys(P.z.fix).find(f=>P.z.fix[f]===p);
    e.setAttribute('aria-label',`${w?tag(w):'Empty place'}, ${p<c?'top':'bottom'} side, ${p%c+1} from the back${f?', at '+FIX[f]:''}${w&&bad.has(w)?', unhappy':''}`);
    if(w){who(w,e,bad);e.classList.add('on')}else e.innerHTML=''});
  const T=$('tray');T.innerHTML='';for(const w of P.who)if(P.pos[w]==null){const e=document.createElement('button');who(w,e,bad);e.setAttribute('aria-label',tag(w));T.append(e)}
  document.querySelectorAll('.clue').forEach(e=>{const k=+e.dataset.k,s=P.won?'ok':state(k),q=CLUES[k],m=!sel||q[2]===sel||q[3]===sel;e.className='clue '+s+(m?'':' dim');e.style.order=sel?(m?0:1):0});
  const n=P.won?0:P.clues.filter(k=>state(k)==='no').length;document.querySelectorAll('.gem').forEach((g,i)=>{const s=n?Math.min(1.25,.62+n*.2-(i%3)*.14):0;g.style.transform=`scale(${Math.max(0,s)}) ${g.dataset.r}`});
  $('moves').textContent=P.moves?`Moved ${P.moves===1?'once':P.moves===2?'twice':P.moves+' times'}`:'';$('noola').disabled=P.won;tip()}
function tip(){const t=$('tip');if(P.kind!=='lesson'||P.won){t.hidden=true;return}t.hidden=false;const n=Object.keys(P.pos).length;
  t.textContent=sel?`Now tap where ${tag(sel)} should stand. The clues about ${tag(sel)} have come to the top.`:troubled().size?'Somebody can\'t stand it there, so the crystals are growing. Tap them, then tap a better place.':n?'That\'s it. Keep going until everyone has a place they can live with.':'Zib wants the latch panel. Tap Zib, then tap the empty place at the latch panel. You can drag people, too.'}

/* ---- touch, mouse and keys ---- */
let drag=null;
$('stage').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-w]');if(!b||P.won||P.lock[b.dataset.w]||drag)return;drag={w:b.dataset.w,x:e.clientX,y:e.clientY,id:e.pointerId};try{b.releasePointerCapture(e.pointerId)}catch(_){}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.g){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;drag.g=document.createElement('div');drag.g.className='ghost';drag.g.innerHTML=`<img alt="" src="${art(drag.w)}">`;document.body.append(drag.g);sel=drag.w;draw();snd.pick()}
  drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';const p=over(e);document.querySelectorAll('.spot').forEach(s=>s.classList.toggle('hot',s===p))});
const over=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#board [data-p]');
let hush=0;addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.g)return;d.g.remove();hush=performance.now();const p=over(e);sel=null;if(p)place(d.w,+p.dataset.p);else if(P.pos[d.w]!=null&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#tray'))lift(d.w);else draw()});
addEventListener('pointercancel',()=>{if(drag){drag.g?.remove();drag=null;sel=null;draw()}});
$('stage').addEventListener('click',e=>{if(performance.now()-hush<350||P.won)return;const b=e.target.closest('button');if(!b){if(sel&&P.pos[sel]!=null&&e.target.id==='tray')return lift(sel);return}
  const p=b.dataset.p,w=b.dataset.w;const f=()=>{const n=p!=null?`#board [data-p="${p}"]`:`#tray [data-w="${w}"]`;document.querySelector(n)?.focus({preventScroll:true})};
  if(sel&&p!=null&&w!==sel)place(sel,+p);else if(w&&!P.lock[w]){sel=sel===w?null:w;snd.pick();if(sel)$('clues').scrollTop=0;draw()}f()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('veil').hidden&&!P?.won)shut();else if(sel){sel=null;draw()}}if((e.key==='Backspace'||e.key==='Delete')&&sel&&P&&!$('game').hidden)lift(sel)});

/* ---- Noola ---- */
$('noola').onclick=()=>{if(P.won)return;const n=w=>P.clues.filter(k=>CLUES[k][2]===w||CLUES[k][3]===w).length,off=P.who.filter(w=>P.pos[w]!=null&&P.pos[w]!==P.ans[w]),free=P.who.filter(w=>P.pos[w]==null);
  const w=(off.length?off:free).sort((a,b)=>n(b)-n(a))[0];if(!w)return;
  card(`<div class="face"><img alt="" src="${art('no')}"><p class="say">${off.length?'Someone is standing in the wrong place. I can say who, and where they belong.':'I can tell you where one of them belongs, if you like.'}</p></div><button class="main" id="yes">Go on, Noola</button><button data-x>Not yet</button>`);
  $('yes').onclick=()=>{shut();const p=P.ans[w],t=at(p);if(t)delete P.pos[t];P.pos[w]=p;P.lock[w]=1;P.asks++;sel=null;snd.put();const L=TRUTH[w];card(`<div class="face"><img alt="" src="${art('no')}"><p class="say">${L[(P.i+P.asks)%L.length]}</p></div><button class="main" data-x>Thank you</button>`);draw();$('card').querySelector('[data-x]').onclick=()=>{shut();after()}}};

/* ---- the door opens ---- */
const result=()=>[P.moves?`People were asked to move ${P.moves===1?'once':P.moves===2?'twice':P.moves+' times'}.`:'Nobody had to move twice.',P.asks?`Noola spoke up ${P.asks===1?'once':P.asks===2?'twice':P.asks+' times'}.`:"Noola didn't have to say a word."];
function streak(){let d=today(),n=0;if(!S.done[d]?.on)d--;while(S.done[d]?.on){n++;d--}return n}
let strip=null;
function win(){P.won=true;const live=P.kind==='day'&&P.i===today();if(P.kind==='day'&&!S.done[P.i])S.done[P.i]={m:P.moves,n:P.asks,on:live};if(EXTRA[P.kind])S.ex[P.kind]=Math.max(S.ex[P.kind]||0,P.i+1);if(P.kind==='lesson')S.seen=true;keep();draw();$('board').classList.add('open');snd.open();setTimeout(()=>{if(P.won&&!$('game').hidden)ending()},matchMedia('(prefers-reduced-motion:reduce)').matches?100:1100)}
async function ending(){const k=P.key,sc=P.scene>=0?SCENES[P.scene]:null,said=OPENED[P.i%OPENED.length],r=result(),n=streak();if(sc){try{strip=await comic(sc,said,r)}catch(e){strip=null}}else strip=null;if(P.key!==k)return;
  const next=P.kind==='lesson'?['Play today\'s corridor','today']:EXTRA[P.kind]?['Another one','again']:P.i!==today()&&!S.done[today()]?['Play today\'s corridor','today']:['More corridors','extra'];
  card(`${strip?`<img class="strip" src="${strip.toDataURL('image/jpeg',.9)}" alt="${(said+' '+sc.map(([w,t])=>tag(w)+': '+t).join(' ')).replace(/"/g,'&quot;')}">`:`<h2>The door's open</h2><p class="say">${said}</p>`}<p>${r.join(' ')}${P.kind==='day'&&n>1?` You've opened the door ${n} days in a row.`:''}</p>
   ${sc?`<div class="row"><button id="copy">Copy text</button><button id="pic" hidden>Save picture</button></div>`:''}<button class="main" data-go="${next[1]}">${next[0]}</button>${P.kind==='lesson'?'':'<button data-go="about">About the comic</button>'}<button data-go="title">Front page</button>`);
  if(sc){$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText(`West Corridor, ${P.kind==='day'?long(P.i):title()}\nThe door opened. ${r.join(' ')}\nFrom Stardust Station, a comic by Star Splitter Visions`);b.textContent='Copied'}catch(e){b.textContent="Couldn't copy"}};
   if(dl){const b=$('pic');b.hidden=false;b.onclick=()=>strip&&strip.toBlob(async x=>{try{await dl.save({filename:'west-corridor.png',data:x});b.textContent='Saved'}catch(e){}},'image/png')}}}
let dl=null;(async()=>{try{dl=await window.claude?.use?.('downloads')||null}catch(e){}})();
/* a comic page of the closing scene, drawn at the size the art really is */
function wrap(g,t,w){const o=[''];for(const q of t.split(' ')){const s=(o[o.length-1]+' '+q).trim();if(g.measureText(s).width>w)o.push(q);else o[o.length-1]=s}return o}
const pic=s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=s});
async function comic(sc,said,r){await Promise.all(['700 40px "Comic Neue"','800 90px "Saira Condensed"','600 34px "Saira Condensed"'].map(f=>document.fonts.load(f).catch(()=>0)));
  const ims=await Promise.all([pic('art/open.webp'),...sc.map(([w],i)=>pic(art(w,(LOW[P.scene]||[]).includes(i)?1:0)))]),W=1080,m=24,h=228,top=300,H=top+m*2+sc.length*(h+16)+118,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle='#fbf8f1';g.fillRect(0,0,W,H);g.lineWidth=7;g.strokeStyle='#14101f';g.lineJoin='round';
  const box=(x,y,w,hh)=>{g.strokeStyle='#14101f';g.lineWidth=7;g.strokeRect(x,y,w,hh)},cover=(i,x,y,w,hh,f=.5)=>{const s=Math.max(w/i.width,hh/i.height),sw=w/s,sh=hh/s;g.drawImage(i,(i.width-sw)/2,(i.height-sh)*f,sw,sh,x,y,w,hh)};
  g.fillStyle='#1d1750';g.fillRect(m,m,W-2*m,top);g.fillStyle='#2a2170';for(let i=0;i<8;i++)g.fillRect(m+i*80,m,40,top);const dw=top*ims[0].width/ims[0].height;g.drawImage(ims[0],W-m-dw,m,dw,top);g.lineWidth=5;g.beginPath();g.moveTo(W-m-dw,m);g.lineTo(W-m-dw,m+top);g.stroke();box(m,m,W-2*m,top);
  g.font='800 96px "Saira Condensed","Arial Narrow",sans-serif';g.textBaseline='alphabetic';g.lineWidth=16;for(const[t,y]of[['WEST',88],['CORRIDOR',168]])g.strokeText(t,m+24,m+y);g.fillStyle='#fff';for(const[t,y]of[['WEST',88],['CORRIDOR',168]])g.fillText(t,m+24,m+y);
  g.font='600 34px "Saira Condensed","Arial Narrow",sans-serif';const sl=wrap(g,said,W-2*m-dw-90),sw=Math.max(...sl.map(l=>g.measureText(l).width))+44,sh=sl.length*38+18;g.fillStyle='#ffce5c';g.fillRect(m+26,m+top-sh-14,sw,sh);g.lineWidth=5;g.strokeRect(m+26,m+top-sh-14,sw,sh);g.fillStyle='#14101f';sl.forEach((l,i)=>g.fillText(l,m+48,m+top-sh-14+40+i*38));
  const ppl=[...new Set(sc.map(s=>s[0]))],tint=['#4a3fb8','#c86a1c','#7a35b8'];
  sc.forEach(([w,t],i)=>{const y=m+top+18+i*(h+16),L=ppl.indexOf(w)%2===0,pw=206;const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,tint[ppl.indexOf(w)%3]);gr.addColorStop(1,'#1d1750');g.fillStyle=gr;g.fillRect(m,y,W-2*m,h);
    const px=L?m:W-m-pw;cover(ims[i+1],px,y,pw,h,.25);g.lineWidth=5;g.beginPath();g.moveTo(L?px+pw:px,y);g.lineTo(L?px+pw:px,y+h);g.stroke();box(m,y,W-2*m,h);
    const bx=L?m+pw+44:m+26,bw=W-2*m-pw-70;let fs=44,ls;do{g.font=`700 ${fs}px "Comic Neue","Comic Sans MS",cursive`;ls=wrap(g,t,bw-76)}while(ls.length*fs*1.16>h-66&&(fs-=2)>30);
    const lh=fs*1.16,bh=ls.length*lh+44,tw=Math.max(...ls.map(l=>g.measureText(l).width))+72,x=L?bx:bx+bw-tw,by=y+(h-bh)/2,ty=by+bh/2;
    g.fillStyle='#fff';g.lineWidth=5;g.beginPath();g.roundRect(x,by,tw,bh,Math.min(44,bh/2));g.fill();g.stroke();
    const ex=L?x:x+tw,tx=L?px+pw+8:px-8,s=L?1:-1;g.beginPath();g.moveTo(ex+s*9,ty-13);g.lineTo(ex+s*2.5,ty-13);g.lineTo(tx,ty+6);g.lineTo(ex+s*2.5,ty+13);g.lineTo(ex+s*9,ty+13);g.fill();g.beginPath();g.moveTo(ex+s*2,ty-13);g.lineTo(tx,ty+6);g.lineTo(ex+s*2,ty+13);g.stroke();
    g.fillStyle='#14101f';g.textAlign='center';ls.forEach((l,j)=>g.fillText(l,x+tw/2,by+22+lh*(j+.76)));g.textAlign='left'});
  g.fillStyle='#14101f';g.font='800 40px "Saira Condensed","Arial Narrow",sans-serif';g.fillText(P.kind==='day'?long(P.i):'First shift',m,H-76);g.font='600 34px "Saira Condensed","Arial Narrow",sans-serif';g.fillText(r.join(' '),m,H-30);g.textAlign='right';g.fillText('Stardust Station',W-m,H-76);return c}

/* ---- cards and pages ---- */
function card(h,wide){$('card').className=wide?'wide':'';$('card').innerHTML=h;$('veil').hidden=false;$('card').scrollTop=0;$('card').focus({preventScroll:true})}
const shut=()=>{$('veil').hidden=true};
$('veil').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x!=null&&!b.onclick)shut();const g=b.dataset.go;if(!g)return;
  if(g==='today')open('day:'+today());else if(g==='again')open(P.kind+':'+(P.i+1)%EXTRA[P.kind].length);else if(g==='extra')extra();else if(g==='about')about();else if(g==='title')front();else if(g==='back'){if(P?.won&&!$('game').hidden)ending();else shut()}else open(g)});
function open(key){shut();sel=null;load(key);$('title').hidden=true;$('game').hidden=false;build();draw();if(P.won){$('board').classList.add('open');ending()}else snd.shut()}
function front(){shut();P=null;$('game').hidden=true;$('title').hidden=false;const t=today(),d=S.done[t],n=streak();$('pitch').textContent=d?(n>1?`Today's door is open, and that's ${n} days in a row. There'll be a new one tomorrow. There's always a new one tomorrow.`:"Today's door is open. There'll be a new one tomorrow. There's always a new one tomorrow."):SEALED[t%SEALED.length]+' The door opens when everyone is standing where they can stand it.';
  $('play').textContent=!S.seen?'Start your first shift':d?"See today's scene":S.prog['day:'+t]?"Back to today's corridor":"Play today's corridor";$('mute').textContent=S.mute?'Sound off':'Sound on'}
$('play').onclick=()=>open(S.seen?'day:'+today():'lesson:0');$('back').onclick=front;
$('mute').onclick=()=>{S.mute=!S.mute;save();front();snd.good()};
const about=()=>card(`<img class="cover" src="art/cover.jpg" alt="Cover of Stardust Station issue 1"><h2>Stardust Station</h2><p>A workplace comedy comic by Star Splitter Visions. In Issue 1, Mandatory Proximity, a routine inspection traps the crew in the West Corridor, and the only way out is an uncomfortable conversation.</p><p>All the people here are its cast, in their own panels:</p><div class="cast">${Object.keys(CREW).map(w=>`<span class="who"><img alt="" src="${art(w)}"><b>${tag(w)}</b></span>`).join('')}</div><a class="main" href="${SITE}" target="_blank" rel="noopener">Read Stardust Station</a><button data-go="back">Back</button>`);
$('comic').onclick=about;
$('how').onclick=()=>card(`<h2>How it works</h2><p>The safety door has shut on the crew again. Everyone says something about where they'll stand, and the line in blue says exactly what it means.</p><p>Tap a person, then tap a place, or drag them. Put everyone somewhere that suits all of them and the door opens. There's only ever one way, and you never have to guess.</p><p>Next to means side by side, or straight across the corridor.</p><p>If somebody can't stand it, crystals grow. Try to finish without asking anyone to move. If you're stuck, ask Noola. She'll tell you the truth.</p><p>Corridors get longer through the week. Sunday is a crowd.</p><button data-go="lesson:0">Play the first shift</button><button class="main" data-x>Got it</button>`);
function extra(){card(`<h2>More corridors</h2><p>Play as many as you like. These don't have a scene at the end, only a door.</p>${Object.keys(NAMES).map(k=>`<button data-go="${k}:${(S.ex[k]||0)%EXTRA[k].length}">${NAMES[k]}</button>`).join('')}<button data-go="back">Back</button>`)}$('extra').onclick=extra;
$('days').onclick=()=>{const t=today(),a=[];for(let d=t;d>=0&&a.length<120;d--)a.push(`<button data-go="day:${d}" class="${S.done[d]?'done':''}">${d===t?'Today':short(d)}<small>${S.done[d]?'Open':'Shut'}</small></button>`);card(`<h2>Other days</h2><div class="list">${a.join('')}</div><button data-x>Back</button>`,true)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('title').hidden)front()});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({key:P?.key}));const boot=d=>d?.key?open(d.key):front();hot?.ready?hot.ready(boot):boot(hot?.data);
window.WC={get P(){return P},S,open,place,today};
