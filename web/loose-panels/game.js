const $=i=>document.getElementById(i),KEY='loose-panels-v1',SITE='https://star-splitter-visions.vercel.app/series/stardust-station';
const PICS=[['cover','The crew'],['morning','Good morning'],['fax','Follow-up'],['zone','Suspicion Zone'],['scared','You are scared'],['clipboard','The clipboard'],['admission','Small admission'],['waited','So I waited'],['latch','Stress point'],['chairs','The blue form'],['fwap','Fwap'],['residue','Charm residue']];
const FOLK=['astra','mira','jax','zib','glorp','kreeb','noola','pixa','brick','inspector'];
const GRID={12:[4,3],16:[4,4],20:[5,4]};
let S={best:{},n:3,m:12,mute:false,game:null};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let G=null,busy=0,nums=false,peek=false,attract=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));
Wall.quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;

let ac;function tone(f,t=.1,v=.07,type='triangle',at=0,to){if(S.mute)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}catch(e){}}
let nb;function grit(t=.12,v=.1,f=900,at=0){if(S.mute)return;try{tone(1,.001,.0001);if(!nb){nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime+at;s.buffer=nb;q.type='bandpass';q.frequency.value=f;q.Q.value=1.2;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(q).connect(g).connect(ac.destination);s.start(n,0,t)}catch(e){}}
const snd={slide:()=>{grit(.11,.16,700);tone(150,.08,.16,'triangle',.07,90);tone(1250,.04,.03,'square',.075)},stuck:()=>tone(110,.09,.1,'triangle',0,80),flip:()=>{grit(.09,.08,1600);tone(330,.07,.05,'triangle',.05,420)},right:()=>tone(880,.16,.045,'sine',.08),pair:()=>[523,784,1047].forEach((f,i)=>tone(f,.25,.06,'triangle',i*.07)),thunk:()=>{tone(75,.3,.35,'triangle',0,36);grit(.16,.25,300)},win:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.6,.06,'triangle',.1+i*.1))};

/* ---- slide ---- */
const homeOf=(s,p)=>Wall.home(s,p%G.n,p/G.n|0);
function seat(s,p,now){const[x,y]=homeOf(s,p);s.at.set(x,y,.14);if(now){s.pos.copy(s.at);s.vel.set(0,0,0)}}
async function slide(id,n,from){const t=await Wall.tex(`art/${id}.webp`);const k=n*n;G={kind:'slide',id,n,cols:n,rows:n,moves:0,help:0,over:false};
  G.slabs=Wall.slabs([...Array(k).keys()].map(i=>{const c=i%n,r=i/n|0;return{t,u:[c/n,1-(r+1)/n,(c+1)/n,1-r/n],n:i+1}}),n,n);
  G.a=from?[...from.a]:scramble(n);if(from){G.moves=from.moves;G.help=from.help}
  G.a.forEach((v,p)=>{if(v<0)return;seat(G.slabs[v],p,true)});const last=G.slabs[k-1];last.visible=false;showNums();score()}
function scramble(n){const k=n*n,a=[...Array(k).keys()];a[k-1]=-1;let g=k-1,prev=-1;for(let i=0;i<k*30||a.filter((v,p)=>v===p).length>n/2;i++){const o=[];const c=g%n,r=g/n|0;if(c)o.push(g-1);if(c<n-1)o.push(g+1);if(r)o.push(g-n);if(r<n-1)o.push(g+n);const q=o.filter(x=>x!==prev),m=q[Math.random()*q.length|0];a[g]=a[m];a[m]=-1;prev=g;g=m}return a}
const right=()=>G.a.filter((v,p)=>v===p).length;
function score(){if(!G)return;const n=G.kind==='slide'?G.n*G.n-1:G.list.length/2,on=G.kind==='slide'?right():G.found;Wall.lamps(n,on);Wall.goal=G.demo?.15:G.over?1:on/n*.85;$('count').textContent=`${G.moves} ${G.kind==='slide'?'move':'turn'}${G.moves===1?'':'s'}`}
/* move everything between p and the gap, so a whole row can go at once */
function push(p,quiet){const n=G.n,g=G.a.indexOf(-1);if(p===g)return false;const c=p%n,r=p/n|0,gc=g%n,gr=g/n|0;if(c!==gc&&r!==gr)return false;const d=r===gr?Math.sign(c-gc):n*Math.sign(r-gr),was=right();
  for(let q=g;q!==p;q+=d){G.a[q]=G.a[q+d];const s=G.slabs[G.a[q]];seat(s,q);s.pop=.1}G.a[p]=-1;if(!G.demo){G.moves++;const[x,y]=homeOf(G.slabs[0],p);Wall.watch(x,y)}if(!quiet){snd.slide();Wall.shake=Math.max(Wall.shake,.25);if(right()>was)snd.right()}score();return true}
function tapSlide(p){if(G.a[p]<0)return;if(push(p)){keep();check()}else{const s=G.slabs[G.a[p]];s.vel.x+=(Math.random()<.5?-1:1)*1.1;s.pop=.12;snd.stuck()}}
const keep=()=>{if(G?.kind==='slide'&&!G.demo){S.game=G.over?null:{id:G.id,n:G.n,a:G.a,moves:G.moves,help:G.help};save()}};
function check(){if(G.over||right()<G.n*G.n-1)return;G.over=true;finishSlide()}
async function finishSlide(){const g=G;busy++;setPeek(false);keep();const k=`s|${G.id}|${G.n}`,b=S.best[k],rec=!G.help&&(!b||G.moves<b);if(rec)S.best[k]=G.moves;else if(!b)S.best[k]=0;save();await wait(320);if(G!==g){busy--;return}const s=G.slabs[G.n*G.n-1];s.visible=true;const[x,y]=homeOf(s,G.n*G.n-1);s.pos.set(x+.1,y+.35,3.4);s.vel.set(0,0,0);s.stiff=120;s.damp=17;s.at.set(x,y,.14);await wait(330);if(G!==g){busy--;return}snd.thunk();Wall.shake=1.4;s.stiff=s.damp=0;G.slabs.forEach((q,i)=>setTimeout(()=>q.pop=.5,60*((i%g.n)+(i/g.n|0))));setTimeout(()=>G===g&&G.slabs.forEach(q=>q.whole=true),700);if(nums)G.slabs.forEach(q=>q.num.visible=false);snd.win();Wall.joy(5);score();Wall.say(['Wall restored. The wall is relieved.','Panel secure. Please stop touching it.','Thank you for putting us back together.','Everything is where it says it is.'][Math.random()*4|0]);await wait(1500);busy--;if(G===g)done(rec&&b)}

/* ---- match ---- */
async function match(k){const[c,r]=GRID[k],who=[...FOLK].sort(()=>Math.random()-.5).slice(0,k/2),ts=await Promise.all(who.map(w=>Wall.tex(`art/${w}0.webp`)));G={kind:'match',n:k,cols:c,rows:r,moves:0,help:0,found:0,open:[],over:false};
  const list=[...who,...who].map((w,i)=>({w,t:ts[i%who.length]}));for(let i=k;i>1;){const j=Math.random()*i--|0;[list[i],list[j]]=[list[j],list[i]]}G.list=list;
  const a=(4/c)/(4/r)/(240/288);list.forEach(q=>{const w=Math.min(1,a),h=Math.min(1,1/a);q.u=[(1-w)/2,1-h-(1-h)*.2,(1+w)/2,1-(1-h)*.2]});
  G.slabs=Wall.slabs(list,c,r,true);G.slabs.forEach((s,i)=>{const[x,y]=Wall.home(s,i%c,i/c|0);s.at.set(x,y,.12);s.pos.set(x,y,.12+2.5+Math.random());s.vel.set(0,0,0);s.stiff=130;s.damp=18;s.ry=s.tr=Math.PI;s.lift=1});G.cur=0;score()}
const flip=(i,up)=>{const s=G.slabs[i];s.tr=up?0:Math.PI;snd.flip()};
function tapMatch(i){if(G.list[i].ok||G.open.includes(i)&&G.open.length<2)return;if(G.open.length===2){clearTimeout(G.t);G.open.forEach(j=>flip(j,false));G.open=[];if(G.list[i].ok)return}
  flip(i,true);G.open.push(i);const s=G.slabs[i];Wall.watch(s.at.x,s.at.y);if(G.open.length<2)return;G.moves++;const[a,b]=G.open,g=G;if(G.list[a].w===G.list[b].w){G.open=[];pair(a,b)}else G.t=setTimeout(()=>{if(G===g&&G.open.length===2){G.open.forEach(j=>flip(j,false));G.open=[]}},1100);score()}
function pair(a,b){for(const j of[a,b])G.list[j].ok=true;G.found++;const g=G;setTimeout(()=>{if(G!==g)return;for(const j of[a,b])G.slabs[j].pop=.45;snd.pair();Wall.joy(1.6);Wall.shake=.4},380);score();if(G.found*2===G.n){G.over=true;const k=`m|${G.n}`,o=S.best[k],rec=!G.help&&(!o||G.moves<o);if(rec)S.best[k]=G.moves;save();score();setTimeout(()=>{if(G!==g)return;snd.win();Wall.joy(5);Wall.say('Everyone accounted for. Twice.');G.slabs.forEach((q,i)=>setTimeout(()=>q.pop=.5,55*((i%G.cols)+(i/G.cols|0))))},900);setTimeout(()=>{if(G===g)done(rec&&o)},2400)}}

/* ---- Zib puts one right ---- */
/* with only a slab or two left, Zib just puts them in. Any wall that can be solved can be finished this way */
function lastOnes(){const k=G.n*G.n;G.slabs.forEach((s,v)=>{if(v<k-1&&G.a[v]!==v){seat(s,v);s.pop=2}});G.a=G.a.map((v,p)=>p<k-1?p:-1);G.help++;G.moves++;snd.thunk();Wall.shake=.6;Wall.say('Zib says: "There. Nobody touch it."');score();keep();check()}
$('zib').onclick=async()=>{if(!G||G.over||busy)return;if(G.kind==='match'){if(G.open.length===2){clearTimeout(G.t);G.open.forEach(j=>flip(j,false));G.open=[]}const i=G.open[0]??G.list.findIndex(q=>!q.ok),j=G.list.findIndex((q,x)=>x!==i&&!q.ok&&q.w===G.list[i].w);G.help++;if(!G.open.length)flip(i,true);flip(j,true);G.open=[];Wall.say('Zib says: "They were right there."');pair(i,j);return}
  const k=G.n*G.n,wrong=G.a.map((v,p)=>p).filter(p=>G.a[p]>=0&&G.a[p]!==p);const p=wrong.find(p=>p<k-1&&G.a.indexOf(p)>=0);if(p==null)return lastOnes();const q=G.a.indexOf(p),r=wrong.find(x=>x!==p&&x!==q);if(r==null)return lastOnes();
  busy++;const g=G,A=G.a[p],B_=G.a[q],C=G.a[r];G.a[p]=B_;G.a[r]=A;G.a[q]=C;G.help++;G.moves++;Wall.say(['Zib says: "That one goes there."','Zib says: "Lift, then swear, then push."','Zib says: "Who hung this?"'][G.help%3]);
  const m=[[B_,p],[A,r],[C,q]];m.forEach(([v,to],i)=>{const s=G.slabs[v];s.stiff=90;s.damp=16;s.at.z=1.1+i*.55});grit(.2,.12,500);await wait(330);if(G===g){m.forEach(([v,to],i)=>{const s=G.slabs[v],[x,y]=homeOf(s,to);s.at.x=x;s.at.y=y});await wait(430)}if(G===g){m.forEach(([v])=>{const s=G.slabs[v];s.at.z=.14;s.stiff=s.damp=0});snd.thunk();Wall.shake=.6;score();keep()}busy--;if(G===g)check()};

/* ---- touch, mouse, keys ---- */
const cv=$('cv');let down=null;const cellAt=e=>{const c=G&&Wall.cell(e.clientX,e.clientY,G.cols,G.rows);return c&&c[1]*G.cols+c[0]};
cv.addEventListener('pointerdown',e=>{if(!G||G.demo||G.over||busy||peek||down)return;const p=cellAt(e);if(p==null)return;down={p,x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!down||down.id!==e.pointerId||G?.kind!=='slide'||busy)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)<18)return;/* a swipe only counts toward the gap */const n=G.n,g=G.a.indexOf(-1),p=down.p,h=Math.abs(dx)>Math.abs(dy),row=(p/n|0)===(g/n|0),col=p%n===g%n;if(h?row&&Math.sign(dx)===Math.sign(g-p):col&&Math.sign(dy)===Math.sign(g-p))tapSlide(p);down.used=true;down.id=-1});
addEventListener('pointerup',e=>{const d=down;if(!d)return;down=null;if(d.used||d.id!==e.pointerId||!G||G.over||busy)return;if(cellAt(e)!==d.p)return;G.kind==='slide'?tapSlide(d.p):tapMatch(d.p)});addEventListener('pointercancel',()=>down=null);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('veil').hidden&&!$('veil').classList.contains('low')){shut();return}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!G||G.demo||G.over||busy||!$('veil').hidden)return;if(d){e.preventDefault();if(G.kind==='slide'){if(peek)return;const n=G.n,g=G.a.indexOf(-1),c=g%n-d[0],r=(g/n|0)-d[1];if(c>=0&&r>=0&&c<n&&r<n)tapSlide(r*n+c)}else{const c=(G.cur%G.cols+d[0]+G.cols)%G.cols,r=((G.cur/G.cols|0)+d[1]+G.rows)%G.rows;G.cur=r*G.cols+c;const s=G.slabs[G.cur];s.pop=.22;Wall.watch(s.at.x,s.at.y)}}else if((e.key==='Enter'||e.key===' ')&&G.kind==='match'&&document.activeElement===cv){e.preventDefault();tapMatch(G.cur)}});

const showNums=()=>{if(G?.kind==='slide')G.slabs.forEach(s=>s.num.visible=nums&&!G.over&&!peek);$('nums').setAttribute('aria-pressed',nums)};
$('nums').onclick=()=>{nums=!nums;showNums()};
/* the picture as it should be: every slab swings home for a look, then goes back */
function setPeek(on){if(peek===on||G?.kind!=='slide')return;peek=on;$('peek').setAttribute('aria-pressed',on);const l=G.slabs[G.n*G.n-1];if(!G.over){G.slabs.forEach((s,i)=>{if(on)seat(s,i);else{const p=G.a.indexOf(i);if(p>=0)seat(s,p)}s.pop=.35});l.visible=on;if(on)seat(l,G.n*G.n-1,true)}showNums()}
$('peek').onclick=()=>{if(!G||G.over||busy)return;setPeek(!peek);grit(.15,.1,900)};
$('mute').onclick=()=>{S.mute=!S.mute;save();mute();snd.right()};const mute=()=>$('mute').textContent=S.mute?'Sound off':'Sound on';

/* ---- cards ---- */
let after=null;function card(h,low,wide){$('veil').className=low?'low':'';$('card').className=wide?'wide':'';$('card').innerHTML=h;$('veil').hidden=false;$('card').scrollTop=0;$('card').focus({preventScroll:true})}
const shut=()=>{$('veil').hidden=true};
const HINT={slide:'Slide the loose slabs back where they belong.',match:'Find the pairs. Someone hung everybody twice.'};
async function play(kind,...a){shut();setPeek(false);clearTimeout(attract);$('title').hidden=true;$('hud').hidden=false;$('peek').hidden=$('nums').hidden=kind!=='slide';Wall.say(HINT[kind]);await(kind==='slide'?slide(...a):match(...a));keep();cv.focus({preventScroll:true})}
function pick(){const n=S.n,g=S.game;card(`<h2>Pick a picture</h2><div class="seg" role="group" aria-label="Size">${[3,4,5].map(k=>`<button data-n="${k}" aria-pressed="${k===n}">${k} by ${k}</button>`).join('')}</div>${g?`<button class="main" data-go="resume">Carry on with "${PICS.find(p=>p[0]===g.id)[1]}"</button>`:''}<div class="pics">${PICS.map(([id,t])=>{const b=S.best[`s|${id}|${n}`];return`<button data-pic="${id}" aria-label="${t}${b?', best '+b+' moves':''}"><img alt="" src="art/${id}.webp">${b!=null?`<span>${b||'Fixed'}</span>`:''}</button>`}).join('')}</div><button data-x>Back</button>`,false,true)}
function sizes(){card(`<h2>Match the crew</h2>${[12,16,20].map(k=>`<button class="main" data-m="${k}">${k} slabs${S.best['m|'+k]?` <small>best ${S.best['m|'+k]}</small>`:''}</button>`).join('')}<button data-x>Back</button>`)}
function about(){card(`<img class="cover" src="art/cover.jpg" alt="Cover of Stardust Station issue 1"><h2>Stardust Station</h2><p>A workplace comedy comic by Star Splitter Visions. A small crew keeps a neglected station running, and most of the trouble is each other.</p><p>Every picture in this game is from Issue 1, Mandatory Proximity.</p><a class="main" href="${SITE}" target="_blank" rel="noopener">Read Stardust Station</a><button data-x>Back</button>`)}
let dl=null;(async()=>{try{dl=await window.claude?.use?.('downloads')||null}catch(e){}})();
function done(beat){const s=G.kind==='slide',t=s?PICS.find(p=>p[0]===G.id)[1]:'',h=G.help?` Zib helped ${G.help===1?'once':G.help===2?'twice':G.help+' times'}.`:'';card(`<p style="font-size:21px;font-weight:800">${s?`"${t}" is back up in ${G.moves} moves.`:`Everyone found in ${G.moves} turns.`}${h}${beat?' Your best yet.':''}</p><div class="row"><button class="main" data-go="next">${s?'Next picture':'Again'}</button>${dl?'<button data-go="save">Save</button>':''}<button data-go="comic">See the comic</button></div>`,true)}
function snapshot(){const w=1080,h=1240,c=document.createElement('canvas');c.width=w;c.height=h+110;const g=c.getContext('2d');Wall.lastSay&&0;g.drawImage(Wall.shot(w,h),0,0);g.fillStyle='#ffce5c';g.fillRect(0,h,w,110);g.fillStyle='#14101f';g.fillRect(0,h,w,7);g.font='800 46px "Saira Condensed","Arial Narrow",sans-serif';g.fillText(G.kind==='slide'?`${G.n} by ${G.n}, ${G.moves} moves`:`${G.n} slabs, ${G.moves} turns`,34,h+74);g.textAlign='right';g.font='600 36px "Saira Condensed","Arial Narrow",sans-serif';g.fillText('Art from the comic Stardust Station',w-34,h+71);return c}
$('veil').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.x!=null)G?.over&&!G.demo?done():shut();if(d.n){S.n=+d.n;save();pick()}if(d.pic)play('slide',d.pic,S.n);if(d.m){S.m=+d.m;save();play('match',S.m)}
  if(d.go==='resume')play('slide',S.game.id,S.game.n,S.game);if(d.go==='next'){if(G.kind==='match')play('match',G.n);else{const i=PICS.findIndex(p=>p[0]===G.id);let j=i;for(let k=1;k<=12;k++)if(S.best[`s|${PICS[(i+k)%12][0]}|${G.n}`]==null){j=(i+k)%12;break}play('slide',PICS[j===i?(i+1)%12:j][0],G.n)}}
  if(d.go==='front')front();if(d.go==='comic')about();if(d.go==='save')snapshot().toBlob(async x=>{try{await dl.save({filename:'loose-panels.png',data:x});b.textContent='Saved'}catch(_){}} ,'image/png')});
$('slide').onclick=pick;$('match').onclick=sizes;$('comic').onclick=about;$('back').onclick=()=>front();
/* the front page plays with itself while it waits */
async function front(){shut();setPeek(false);clearTimeout(attract);$('hud').hidden=true;$('title').hidden=false;await slide('cover',3);G.demo=true;if(!G.a.includes(-1))return;Wall.say('LOOSE PANELS',true);score();const g=G;let prev=-1;const step=()=>{if(G!==g)return;if($('veil').hidden&&!document.hidden){const n=3,q=G.a.indexOf(-1),o=[q%n?q-1:-1,q%n<n-1?q+1:-1,q-n,q+n].filter(p=>p>=0&&p<9&&p!==prev);prev=q;push(o[Math.random()*o.length|0],true)}attract=setTimeout(step,1500)};attract=setTimeout(step,1200)}

(async()=>{mute();await Promise.race([Promise.all(['800 90px "Saira Condensed"','700 60px "Saira Condensed"','700 60px "Comic Neue"'].map(f=>document.fonts.load(f).catch(()=>0))),wait(2500)]);
  try{Wall.setup(cv)}catch(e){$('wait').textContent='This game needs 3D graphics, and they seem to be turned off in this browser.';throw e}
  addEventListener('resize',()=>Wall.resize());const hot=window.claude?.hot;hot?.snapshot?.(()=>(keep(),{on:!!G&&!G.demo&&G.kind==='slide'}));const go=async d=>{if(d?.on&&S.game)await play('slide',S.game.id,S.game.n,S.game);else await front();$('wait').hidden=true};
  await(hot?.ready?new Promise(r=>hot.ready(d=>go(d).then(r))):go(hot?.data));
  let t0=performance.now();const loop=t=>{const dt=Math.min(.05,(t-t0)/1000);t0=t;if(!document.hidden)Wall.frame(dt);requestAnimationFrame(loop)};requestAnimationFrame(loop);window.LP={get G(){return G},S,push,check,Wall}})();
