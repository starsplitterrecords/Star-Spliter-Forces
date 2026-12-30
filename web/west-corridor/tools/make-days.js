/* Builds days.js. Run: node tools/make-days.js
   Every puzzle has exactly one answer, needs every clue it shows, and can be solved by
   reasoning: small and full corridors never need a guess, and crowded ones need at most
   "suppose they stood here... no". */
const fs=require('fs'),path=require('path'),{CREW,FIX,CLUES,SCENES}=require('../lines.js'),{holds,near}=require('../rules.js');
let seed=20261228;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const IDS=Object.keys(CREW),FX=Object.keys(FIX);
const bits=m=>{const o=[];for(let i=0;m;i++,m>>=1)if(m&1)o.push(i);return o},one=m=>!(m&m-1);
function setup(z,clues){const vars=[...z.who];for(let i=0;i<z.cols*2-z.who.length;i++)vars.push('e'+i);
  return{vars,cs:clues.map(k=>{const[,r,a,b]=CLUES[k];return{r,a:vars.indexOf(a),b:FIX[b]?-1:b?vars.indexOf(b):-2,f:FIX[b]?z.fix[b]:-1}})}}
/* narrow every person's possible places until nothing changes; false if someone has none */
function narrow(z,S,d){const n=z.cols*2,E=[];S.vars.forEach((v,i)=>{if(v[0]==='e'&&v!=='e')if(/^e\d/.test(v))E.push(i)});let ch=true;
  while(ch){ch=false;const set=(i,m)=>{if(m!==d[i]){d[i]=m;ch=true}return m};
    for(const c of S.cs){let m=0,mb=0;
      if(c.b<0){for(const p of bits(d[c.a]))if(c.r==='room'?E.some(e=>bits(d[e]).some(q=>near(p,q,z.cols))):holds(c.r,p,c.f,z))m|=1<<p;if(!set(c.a,m))return false}
      else{const B=bits(d[c.b]);for(const p of bits(d[c.a]))for(const q of B)if(p!==q&&holds(c.r,p,q,z)){m|=1<<p;mb|=1<<q}if(!set(c.a,m)||!set(c.b,mb))return false}}
    for(let i=0;i<n;i++)if(one(d[i]))for(let j=0;j<n;j++)if(j!==i&&!set(j,d[j]&~d[i]))return false;
    for(let p=0;p<n;p++){const w=[];for(let i=0;i<n;i++)if(d[i]>>p&1)w.push(i);if(!w.length)return false;if(w.length===1)set(w[0],1<<p);
      else if(w.every(i=>E.includes(i))&&w.length===1)set(w[0],1<<p)}
    if(E.length===2){const lo=bits(d[E[0]])[0],hi=bits(d[E[1]]).pop();if(!set(E[1],d[E[1]]&~((2<<lo)-1))||!set(E[0],d[E[0]]&((1<<hi)-1)))return false}}
  return true}
const full=z=>Array(z.cols*2).fill((1<<z.cols*2)-1);
function count(z,S,d=full(z),cap=2){d=[...d];if(!narrow(z,S,d))return 0;let i=-1,b=99;d.forEach((m,k)=>{const c=bits(m).length;if(c>1&&c<b){b=c;i=k}});if(i<0)return 1;let t=0;for(const p of bits(d[i])){const e=[...d];e[i]=1<<p;t+=count(z,S,e,cap-t);if(t>=cap)break}return t}
/* 0: narrowing alone does it. n: that many rounds of "suppose... no". 99: needs more */
function effort(z,S){const d=full(z);narrow(z,S,d);let r=0;while(d.some(m=>!one(m))){let hit=false;for(let i=0;i<d.length;i++)for(const p of bits(d[i])){if(one(d[i]))break;const e=[...d];e[i]=1<<p;if(!narrow(z,S,e)){d[i]&=~(1<<p);hit=true}}if(!hit)return 99;narrow(z,S,d);if(++r>6)return 99}return r}
const KIND={small:{cols:3,n:6,fx:3,max:7,easy:3,eff:0},full:{cols:4,n:8,fx:4,max:10,easy:2,eff:1},gap:{cols:4,n:7,fx:4,max:9,easy:2,eff:1},wide:{cols:5,n:8,fx:5,max:12,easy:2,eff:2},crowd:{cols:5,n:10,fx:5,max:14,easy:2,eff:2}};
function make(kind,recent){const K=KIND[kind];for(let tries=0;;tries++){
  const who=mix(IDS).slice(0,K.n),spots=mix([...Array(K.cols*2).keys()]),z={cols:K.cols,who,fix:{}},pos={};who.forEach((w,i)=>pos[w]=spots[i]);const empty=spots.slice(who.length);
  /* fixtures: never two in the same column, unless there are more of them than columns */
  const fs_=mix(FX).slice(0,K.fx),used={};for(const p of mix([...Array(K.cols*2).keys()])){if(!fs_.length)break;if(used[p%K.cols]>0&&K.fx<=K.cols)continue;used[p%K.cols]=1;z.fix[fs_.pop()]=p}
  let pool=CLUES.map((c,i)=>i).filter(i=>{const[s,r,a,b]=CLUES[i];if(!who.includes(a)||!who.includes(s)&&s!=='gl'&&s!=='kr')return false;if(FIX[b]){if(z.fix[b]==null)return false;return holds(r,pos[a],z.fix[b],z)}if(b&&!who.includes(b))return false;return holds(r,pos[a],b?pos[b]:0,z,empty)});
  pool=mix(pool);pool.sort((a,b)=>(recent.get(a)||0)-(recent.get(b)||0));
  const ats={},per={},pair={};pool=pool.filter(i=>{const[s,r,a,b]=CLUES[i],p=[a,b].sort().join();if(pair[p])return false;if(['at','across'].includes(r)){if((ats.n||0)>=K.easy)return false;ats.n=(ats.n||0)+1}if((per[s]||0)>=3)return false;per[s]=(per[s]||0)+1;pair[p]=1;return true});
  if(count(z,setup(z,pool))!==1)continue;
  /* drop clues that aren't needed, most recently heard first */
  let keep=[...pool];for(const i of [...pool].reverse()){const k=keep.filter(x=>x!==i);if(count(z,setup(z,k))===1&&effort(z,setup(z,k))<=K.eff)keep=k}
  if(keep.length>K.max||effort(z,setup(z,keep))>K.eff)continue;
  if(new Set(keep.map(i=>CLUES[i][0])).size<Math.min(4,K.n-2))continue;
  return{kind,z,pos,keep:mix(keep)}}}
const enc=(q,s)=>[q.z.cols,q.z.who.map(w=>w+q.pos[w]).join(' '),Object.entries(q.z.fix).map(([f,p])=>f+p).join(' '),q.keep,s];
const WEEK=['small','small','full','full','gap','wide','crowd'],N=+process.argv[2]||728,recent=new Map(),days=[],used=[];
for(let d=0;d<N;d++){const q=make(WEEK[d%7],recent);q.keep.forEach(i=>recent.set(i,d+1));
  const ok=SCENES.map((s,i)=>i).filter(i=>SCENES[i].every(([w])=>q.z.who.includes(w)||w==='gl'||w==='kr'));ok.sort((a,b)=>(used[a]??-1)-(used[b]??-1));const s=ok[0];used[s]=d;days.push(enc(q,s))}
const extra={};for(const k of['small','full','crowd']){extra[k]=[];for(let i=0;i<60;i++)extra[k].push(enc(make(k,new Map()),-1))}
const row_=a=>a.map(x=>JSON.stringify(x)).join(',\n');
fs.writeFileSync(path.join(__dirname,'../days.js'),`/* Made by tools/make-days.js. Each line: corridor length, who stands where, what's on the walls, clues, closing scene. */\nconst DAYS=[\n${row_(days)}\n];\nconst EXTRA={small:[\n${row_(extra.small)}],full:[\n${row_(extra.full)}],crowd:[\n${row_(extra.crowd)}]};\nif(typeof module!=='undefined')module.exports={DAYS,EXTRA};\n`);
