/* Quarterly Darkness: shifts, follow-ups, reviews. The writing is in cases.js. */
'use strict';
{
const $=i=>document.getElementById(i),KEY='quarterly-v1',BASE=60,TOP=85,PER=6,MAXQ=8,FIRST=Date.UTC(2026,11,28)/864e5;
let S={v:1,goal:BASE,streak:0,last:0,lastEnd:'',shifts:0,seen:[],pending:[],mute:false,cur:null};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5-FIRST+1};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r)=>{a=[...a];for(let i=a.length;i>1;){const j=r()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* six desks per batch of 36; batches take turns, and each comes back in a new order */
const BATCH=36,deskFor=n=>{const k=n-1,days=BATCH/PER,c=Math.floor(k/days),i=((k%days)+days)%days,m=Math.floor(CASES.length/BATCH),b=((c%m)+m)%m;return shuffle(CASES.slice(b*BATCH,b*BATCH+BATCH).map(q=>q.id),rng(c*7919+31)).slice(i*PER,i*PER+PER)};
const find=id=>CASES.find(q=>q.id===id)||MAIL[id];
/* two poses each (asking, reacting) and the side of the room they were drawn on */
const CAST={hork:['Hork','hork1r','hork2r'],eric:['Sir Eric','eric1l','eric2r'],kevin:['Kevin','kevin1l','kevin2l'],grov:['Grov','grov1r','grov2r'],burz:['Burz','burz1l','burz2l'],murray:['Murray','murray1l','murray2r'],sweeps:['Sweeps','sweeps1r','sweeps2l'],orc:['Dungeon attendant','orc1l','orc2l'],vil:['Villager','vil1r','vil2l'],rain:['Lady Raindew','rain2r','rain2r'],lord:['The Dark Lord','lord1r','lord1r']};
const ENDS={
 fired:['Fired for kindness','rain','We have an opening. The hours are awful. People say thank you.'],
 walkout:['Staff walked out','hork',"Nothing personal. We've formed a union. Grov did the paperwork."],
 evil:['Genuinely evil','lord','Good.'],
 exceeds:['Exceeds expectations','kevin1',"Which means we set your goal too low. I've fixed that."],
 meets:['Meets expectations','kevin1','Nobody has met them before. I had to look up what happens next.'],
 missed:['Not evil enough','kevin',"You're a lovely person. That's what I've had to write down."]};
let g=null,busy=false,cardCv=null;

/* ---------- a shift ---------- */
function clockIn(ot){audio();$('title').hidden=$('end').hidden=true;$('game').hidden=false;const n=today();
 if(!ot&&S.cur&&S.cur.day===n)g=S.cur;else{const ids=deskFor(n),soon=new Set([0,1,2,3,4,5].flatMap(k=>deskFor(n+k)));g={day:ot?0:n,q:ot?shuffle(CASES.map(q=>q.id).filter(i=>!soon.has(i)),Math.random).slice(0,PER):[...S.pending.slice(0,2),...ids],i:0,d:0,m:40,g:0,goal:ot?BASE:S.goal,log:'',end:''};if(!ot){S.pending=S.pending.slice(2);S.cur=g;store()}}
 if(g.end)return review();meters();show()}
function face(k,pose,line){const f=CAST[k][pose],im=$('who'),side=f.slice(-1);im.src=`art/${f.slice(0,-1)}.webp`;im.alt=CAST[k][0];im.className=side;const b=$('balloon');b.className=side==='l'?'r':'l';b.firstElementChild.textContent=line;for(const e of[im,b]){e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}}
function show(){const q=find(g.q[g.i]);busy=false;$('desk').textContent=g.day?`Desk ${g.day}`:'Overtime';$('count').textContent=`${MAIL[q.id]?'Follow-up':'Request'} ${g.i+1} of ${g.q.length}`;
 face(q.who,1,q.say);$('doc').querySelector('h2').textContent=q.doc;const dl=$('doc').querySelector('dl');dl.innerHTML='';for(let i=0;i<q.facts.length;i+=2){const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=q.facts[i];v.textContent=q.facts[i+1];d.append(t,v);dl.append(d)}
 $('fine').textContent='Fine print: '+q.fine;$('mark').hidden=true;$('stamps').hidden=false;$('next').hidden=true;const e=$('doc');e.classList.remove('in');void e.offsetWidth;e.classList.add('in');sfx('paper')}
function decide(x){if(busy||!g||$('game').hidden||$('stamps').hidden)return;busy=true;const q=find(g.q[g.i]),o=q[x];
 const m=$('mark');m.textContent={a:'Approved',d:'Denied',e:'Escalated'}[x];m.style.color={a:'#2f7a2b',d:'#b3202f',e:'#17101f'}[x];m.hidden=false;sfx(x==='e'?'doom':'stamp');
 g.log+=x;g.d=Math.max(0,g.d+o.d);g.m=Math.max(0,Math.min(100,g.m+o.m));g.g=Math.min(100,g.g+o.g);if(x==='e')g.goal+=10;
 if(o.mail){if(g.q.length<MAXQ&&g.i<g.q.length-1)g.q.splice(Math.min(g.i+3,g.q.length),0,o.mail);else if(g.day&&!S.pending.includes(o.mail))S.pending.push(o.mail)}
 g.i++;if(g.m<=0)g.end='walkout';else if(g.g>=100)g.end='fired';else if(g.i>=g.q.length)g.end=g.d>=g.goal+20?(g.g<=10?'evil':'exceeds'):g.d>=g.goal?'meets':'missed';store();
 const run=g;setTimeout(()=>{if(run!==g||$('game').hidden)return;$('stamps').hidden=true;$('next').hidden=false;$('next').textContent=g.end?'See your review':'Next';face(x==='e'?'lord':q.who,2,o.line);meters([o.d,o.m,o.g,x==='e']);sfx(o.g>=12?'good':o.d>=12?'evil':'paper');$('next').focus({preventScroll:true})},620)}
function meters(ch){const names={mD:'Darkness',mM:'Morale',mG:'Good done'},set=(id,v,max,txt,ch,warn)=>{const e=$(id),l=e.querySelector('span');l.textContent=ch?(ch>0?'+':'\u2212')+Math.abs(ch):names[id];l.className=ch?'ch':'';e.querySelector('.bar i').style.width=Math.min(100,v/max*100)+'%';e.querySelector('b').textContent=txt;e.classList.toggle('warn',!!warn)},mx=Math.max(g.goal*1.35,g.d);
 set('mD',g.d,mx,`${g.d}/${g.goal}`,ch?.[0]);$('mD').querySelector('u').style.left=g.goal/mx*100+'%';set('mM',g.m,100,g.m,ch?.[1],g.m<=15);set('mG',g.g,100,g.g,ch?.[2],g.g>=75)}
function next(){if(!g)return;if(g.end)review();else{meters();show()}}

/* ---------- the review ---------- */
function review(){const e=ENDS[g.end],met=['meets','exceeds','evil'].includes(g.end);
 if(g.day&&S.last!==g.day){S.streak=met?(S.last===g.day-1?S.streak+1:1):0;S.goal=met?Math.min(TOP,S.goal+5):BASE;S.last=g.day;S.lastEnd=e[0];S.lastCard={...g};S.cur=null}
 S.shifts++;if(!S.seen.includes(g.end))S.seen.push(g.end);store();results()}
function results(){const e=ENDS[g.end];$('game').hidden=true;$('title').hidden=true;$('end').hidden=false;$('end').scrollTop=0;sfx(['meets','exceeds','evil'].includes(g.end)?'evil':'doom');
 const im=new Image();const draw=()=>{cardCv=card(im.naturalWidth?im:null);$('card').src=cardCv.toDataURL('image/jpeg',.9)};im.onload=im.onerror=draw;im.src=`art/${{rain:'rain2',hork:'hork2',lord:'lord1',kevin1:'kevin1',kevin:g.end==='missed'?'kevin2':'kevin3'}[e[1]]}.webp`;
 $('card').alt=`Performance review: ${e[0]}. Darkness ${g.d} of ${g.goal}, morale ${g.m}, good done ${g.g}.`;const left=Object.keys(ENDS).length-S.seen.length;
 $('tomorrow').textContent=(g.day?`Tomorrow's goal is ${S.goal}.`:'Overtime is unpaid.')+(left?` ${left} review${left>1?'s':''} you haven't had yet.`:" You've had every review there is.")}
function card(im){const k=document.createElement('canvas');k.width=1000;k.height=1250;const c=k.getContext('2d'),I='#17101f',se='Aleo,Rockwell,serif',sa='"Merriweather Sans",Verdana,sans-serif';
 const T=(t,x,y,z,f=sa,col=I,al='left',max=900)=>{c.textAlign=al;c.textBaseline='middle';do{c.font=`${f===se?800:700} ${z}px ${f}`;z--}while(c.measureText(t).width>max&&z>10);c.fillStyle=col;c.fillText(t,x,y)},B=(x,y,w,h,r,f,l=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(l){c.lineWidth=l;c.strokeStyle=I;c.stroke()}};
 c.fillStyle='#f6f5fb';c.fillRect(0,0,1000,1250);c.save();c.translate(104,82);c.scale(1.45,1.45);const eye=(d,f)=>{const p=new Path2D(d);c.fillStyle=f;c.fill(p);c.lineWidth=3;c.lineJoin='round';c.strokeStyle=I;c.stroke(p)};eye('M0-38 7-20 26-33 24-16 48-21 38-7 59 0 38 9 48 23 24 18 26 35 7 23 0 40-7 23-26 35-24 18-48 23-38 9-59 0-38-7-48-21-24-16-26-33-7-20Z','#6e1638');eye('M-35-9Q0 4 35-9 24 17 0 19-24 17-35-9Z','#ffc72e');eye('M0-2Q6 7 0 18-6 7 0-2Z',I);c.restore();
 c.fillStyle='#6e1638';c.fillRect(206,36,6,92);T('Performance Review',234,66,56,se);T(`The Forces of Darkness, LLC.  ${g.day?'Desk '+g.day:'Overtime'}`,236,116,27);
 c.save();B(30,160,940,560,18,'#5a3d9a',8);c.clip();c.strokeStyle='#3a2670';c.lineWidth=5;for(let r=0;r<8;r++){const y=160+r*76;c.beginPath();c.moveTo(30,y);c.lineTo(970,y);for(let x=(r%2?70:140);x<970;x+=150){c.moveTo(x,y);c.lineTo(x,y+76)}c.stroke()}
 if(im){const left=/kevin[12]/.test(im.src),h=Math.min(500,im.height*560/im.width),w=im.width*h/im.height;c.drawImage(im,left?30:970-w,720-h,w,h);c.restore();B(30,160,940,560,18,'#0000',8);
 const L=[];let l='';c.font=`700 35px ${sa}`;const bw=440;for(const s of ENDS[g.end][2].split(' ')){if(l&&c.measureText(l+' '+s).width>bw-60){L.push(l);l=s}else l=l?l+' '+s:s}L.push(l);const bh=L.length*44+44,bx=left?510:52,by=184,tx=left?bx+90:bx+bw-120,dir=left?-1:1;c.beginPath();c.moveTo(tx,by+bh-8);c.quadraticCurveTo(tx+dir*10,by+bh+40,tx+dir*70,by+bh+62);c.quadraticCurveTo(tx+50+dir*20,by+bh+20,tx+54,by+bh-8);c.fillStyle='#fff';c.fill();c.lineWidth=6;c.strokeStyle=I;c.stroke();B(bx,by,bw,bh,46,'#fff');c.fillStyle='#fff';c.fillRect(tx+4,by+bh-12,46,14);L.forEach((s,i)=>T(s,bx+bw/2,by+44+i*44,35,sa,I,'center',bw-40))}else c.restore();
 B(30,680,940,110,10,'#ffc72e',8);T(ENDS[g.end][0],500,738,70,se,I,'center',890);
 [['Darkness',g.d,g.goal*1.35,`${g.d} of ${g.goal}`,I],['Morale',g.m,100,g.m,'#ffc72e'],['Good done',g.g,100,g.g,'#62b657']].forEach(([n,v,m,t,f],i)=>{const y=846+i*74;T(n,40,y,33);B(270,y-22,500,44,10,'#d9d4e8',5);if(v>0)B(270,y-22,Math.max(20,500*Math.min(1,v/m)),44,10,f,5);if(!i){c.fillStyle='#b3202f';c.fillRect(270+500/1.35-4,y-28,8,56)}T(String(t),960,y,35,sa,I,'right',175)});
 const n=g.log.length,w=Math.min(108,920/n);[...g.log].forEach((x,i)=>{B(40+i*w,1060,w-12,86,10,{a:'#3f8a3a',d:'#b3202f',e:I}[x],5);T({a:'A',d:'D',e:'E'}[x],40+i*w+(w-12)/2,1106,52,se,x==='e'?'#ffc72e':'#fff','center')});T('Approved, Denied, Escalated',40,1184,27);T('Quarterly Darkness',960,1184,31,se,'#6e1638','right');return k}
const shareText=()=>`Quarterly Darkness, ${g.day?'desk '+g.day:'overtime'}\n${ENDS[g.end][0]}\nDarkness ${g.d} of ${g.goal}. Morale ${g.m}. Good done ${g.g}.\n${[...g.log.toUpperCase()].join(' ')}`;

/* ---------- the front door ---------- */
function home(){g=null;const n=today(),done=S.last===n;$('game').hidden=$('end').hidden=true;$('title').hidden=false;$('go').textContent=done?"See today's review":S.cur&&S.cur.day===n&&S.cur.i?'Back to your desk':'Clock in';
 $('status').textContent=done?`Today: ${S.lastEnd}. A new desk opens tomorrow.`:S.pending.length?`Desk ${n}. Something from last time is waiting for you.`:S.streak&&S.last===n-1?`Desk ${n}. Goal met ${S.streak} day${S.streak>1?'s':''} running.`:`Desk ${n}. Today's goal is ${S.goal} darkness.`;
 $('mute').textContent=S.mute?'Sound off':'Sound on'}
$('go').onclick=()=>{if(S.last===today()&&S.lastCard){audio();g=S.lastCard;results()}else if(!S.shifts&&!S.cur){$('help').showModal();$('help').onclose=()=>{$('help').onclose=null;clockIn()}}else clockIn()};
$('ot').onclick=$('over').onclick=()=>clockIn(true);$('how').onclick=()=>$('help').showModal();$('ok').onclick=()=>$('help').close();$('quit').onclick=$('home').onclick=home;$('next').onclick=next;$('mute').onclick=()=>{S.mute=!S.mute;store();home()};
for(const b of document.querySelectorAll('[data-x]'))b.onclick=()=>decide(b.dataset.x);
addEventListener('keydown',e=>{if(e.repeat||$('game').hidden||e.metaKey||e.ctrlKey||$('help').open)return;const k={a:'a',d:'d',e:'e',ArrowLeft:'d',ArrowUp:'e',ArrowRight:'a'}[e.key];if(k)decide(k)});
$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText(shareText());b.textContent='Copied'}catch{b.textContent='Copy blocked'}setTimeout(()=>b.textContent='Copy text',1500)};
(async()=>{try{const d=await window.claude?.use?.('downloads');if(!d)return;$('save').hidden=false;$('save').onclick=()=>cardCv?.toBlob(async b=>{try{await d.save({filename:'performance-review.png',data:b})}catch{}},'image/png')}catch{}})();

/* ---------- the room ---------- */
function room(){let s='<radialGradient id="glow"><stop stop-color="#ffc04a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc04a" stop-opacity="0"/></radialGradient>';const I='#17101f';for(let r=0;r<13;r++){const y=r*48;for(let x=r%2?-60:-10,i=0;x<800;i++){const w=78+(r*37+i*53)%52;s+=`<rect x="${x}" y="${y}" width="${w}" height="48" rx="7" fill="${['#5f42a3','#583b98','#543792','#6547aa'][(r*3+i*5)%4]}" stroke="#35215f" stroke-width="3"/>`;x+=w}}
 const torch=(x,y)=>`<circle cx="${x}" cy="${y-28}" r="120" fill="url(#glow)"/><path d="M${x} ${y-66}q24 26 13 50h-28q-13-20 5-32 0 10 6 11 7-12 4-29Z" fill="#ff8a1f" stroke="${I}" stroke-width="4" stroke-linejoin="round"/><path d="M${x} ${y-40}q11 12 5 24h-13q-6-10 8-24Z" fill="#ffe04a"/><path d="M${x-19} ${y-18}h38l-9 40h-20Z" fill="#7a4a33" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>`,
 flag=(x,y)=>`<path d="M${x-36} ${y}h72v128l-36-24-36 24Z" fill="#6e1638" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M${x-36} ${y+8}h72" stroke="#ffc72e" stroke-width="5"/><use href="#eye" x="${x-29}" y="${y+30}" width="58" height="42"/>`;
 s+=`<path d="M270 470V210Q270 70 400 70T530 210V470Z" fill="#3a2472" stroke="${I}" stroke-width="6"/><path d="M290 460V214Q290 92 400 92T510 214V460Z" fill="#8b5fd0" stroke="${I}" stroke-width="5"/><path d="M290 220q50-22 110-6t110-10v30q-60 14-110 4t-110 12Z" fill="#c08ae6"/><path d="M290 460V330h26v-16h16v16h22V270l16-34 16 34v40h20V240l18-40 18 40v90h26v-18h16v18h26V460Z" fill="#2c1b57" stroke="${I}" stroke-width="4" stroke-linejoin="round"/><path d="M364 282h12v16h-12Zm52-24h12v18h-12Zm0 46h12v16h-12Z" fill="#ffc72e"/><path d="M400 92V460M290 250H510" stroke="${I}" stroke-width="6"/>`+flag(190,-6)+flag(610,-6)+torch(95,250)+torch(705,250);
 $('wall').innerHTML=`<svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`}

/* ---------- sound ---------- */
let ac,nb;function audio(){if(ac)return ac.resume?.();try{ac=new(window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{ac=null}}
const tone=(f,L,v,ty='triangle',at=0,to)=>{if(!ac||S.mute)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+L);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.0005,t+L);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+L+.02)},
 hiss=(f,L,v,ty='lowpass')=>{if(!ac||S.mute)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime;s.buffer=nb;q.type=ty;q.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0005,t+L);s.connect(q).connect(a).connect(ac.destination);s.start(t);s.stop(t+L)},
 SFX={paper:()=>hiss(2600,.12,.14,'bandpass'),stamp:()=>{hiss(260,.16,1.3);tone(85,.2,.32,'sine',0,50)},doom:()=>{hiss(200,.3,1.1);for(const f of[55,82,110,131])tone(f,1.1,.07,'sawtooth')},evil:()=>[196,233,294].forEach((f,i)=>tone(f,.4,.08,'triangle',i*.07)),good:()=>{[523,659,784].forEach((f,i)=>tone(f,.25,.06,'triangle',i*.06));tone(110,.5,.1,'sawtooth',.28,70)}};
const sfx=k=>SFX[k]?.();

const boot=d=>{try{const o=d&&d.v?d:JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.v)S={...S,...o}}catch{}room();for(const a of Object.values(CAST))for(const f of a.slice(1)){new Image().src=`art/${f.slice(0,-1)}.webp`}home()};
window.QD={get S(){return S},get g(){return g},CASES,MAIL,ENDS,deskFor,today,show,results,set(v){g=v;$('title').hidden=true;$('game').hidden=false;meters();show()}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);hot?.ready?hot.ready(boot):boot(hot?.data);
}
