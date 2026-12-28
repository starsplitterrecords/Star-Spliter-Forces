/* The Water Is Coming: the ground. Everything the player can stand on, and how high it is.
   d is distance out from the floodwall in metres (three.js z = -d). y is height; the tide moves between about -4 and +3.5. */
'use strict';
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};

/* paint on the tide posts: the same five heights everywhere */
const BANDS=[{y:-3,c:'#36b3af',n:'blue'},{y:-1.5,c:'#cbdb48',n:'yellow'},{y:0,c:'#f16b32',n:'orange'},{y:1.5,c:'#d2486f',n:'red'},{y:3,c:'#e2f0f1',n:'white'}];
const bandOf=h=>BANDS.findIndex(b=>h<=b.y+.3);

/* ---------- terrain ---------- */
const PROFILE=[[-10,1.9],[14,1.6],[40,.4],[58,-.5],[66,-3.4],[80,-3.4],[88,-.7],[110,.1],[122,.9],[198,.6],[208,-4.4],[252,-4.4],[264,1.5],[386,1.5],[402,-2.5],[440,-7]];
const prof=d=>{for(let i=1;i<PROFILE.length;i++)if(d<=PROFILE[i][0]){const a=PROFILE[i-1],b=PROFILE[i];return lerp(a[1],b[1],ss(a[0],b[0],d))}return -7};
const roadX=d=>14*Math.sin(d/35);
const MALL={x0:-50,x1:40,d0:126,d1:194,floor:-2.6,sill:-.5,drain:-2.9};
const inRect=(x,d,x0,x1,d0,d1,m=0)=>x>=x0-m&&x<=x1+m&&d>=d0-m&&d<=d1+m;
const flat=(h,to,x,d,x0,x1,d0,d1,soft)=>{const e=Math.max(x0-x,x-x1,d0-d,d-d1,0);return lerp(to,h,ss(0,soft,e))};
function rawH(x,d){
 let h=prof(d);
 const rough=(vn(x*.06,d*.06)-.5)*1.5+(vn(x*.2+9,d*.2)-.5)*.5,built=d>258&&d<390?.25:d>118&&d<200?.3:1;
 h+=rough*built*(d<16?.2:1);
 // tower ground is low
 h=flat(h,-1.2,x,d,64,140,138,192,14);h=flat(h,-1.8,x,d,86,110,156,188,8);
 // the sandbar across the far channel, blue-band nights only
 h=Math.max(h,lerp(-3.35,-9,ss(5,16,Math.abs(x+82+6*Math.sin(d/11))))*(d>204&&d<258?1:9));
 // gully that feeds the lower service ramp
 h=flat(h,-.75,x,d,-80,-66,170,210,7);
 // the painted road and the East Cut
 if(d<124){h=lerp(Math.max(h,d>60&&d<87?-1.7:h+.15),h,ss(4,11,Math.abs(x-roadX(d))));}
 const ex=lerp(74,58,ss(110,160,d));if(d<164)h=lerp(Math.max(h,d>58&&d<90?-.35:.95),h,ss(3,9,Math.abs(x-ex)));
 // the playground sits in a dip
 h=flat(h,-.5,x,d,-14,14,300,322,9);
 // carved lower floor, and the ramp down to it
 if(inRect(x,d,MALL.x0,MALL.x1,MALL.d0,MALL.d1,1))h=MALL.floor;
 if(inRect(x,d,-68,-50,170,178))h=lerp(MALL.floor,-.5,ss(0,1,(-50-x)/12));
 return h}
const GX0=-140,GD0=-8,GN=141,GM=221,GS=2,HG=new Float32Array(GN*GM);
for(let j=0;j<GM;j++)for(let i=0;i<GN;i++)HG[j*GN+i]=rawH(GX0+i*GS,GD0+j*GS);
function H(x,d){const u=cl((x-GX0)/GS,0,GN-1.001),v=cl((d-GD0)/GS,0,GM-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*GN+i;return lerp(lerp(HG[k],HG[k+1],a),lerp(HG[k+GN],HG[k+GN+1],a),b)}

/* ---------- solids ---------- */
const SOL=[],CYL=[],SIGN=[],HASH=new Map();
const C={wet:'#6d7670',con:'#8b938b',dark:'#4c5650',rust:'#874a2d',cop:'#a76c42',och:'#a28b4d',blue:'#456479',ivory:'#bcb9a4',brick:'#784c42',wood:'#8d7d64',coral:'#d28a75',butter:'#e2c879',powder:'#91b6c6',mint:'#94bba3',terra:'#b87556',cream:'#e5dac0',lav:'#a99eb6',turq:'#69a39d'};
/* box: x range, d range, bottom, top. ramp:[axis, y at low end, y at high end] */
function box(x0,x1,d0,d1,y0,y1,c=C.con,o={}){const s={x0,x1,d0,d1,y0,y1,c,...o};SOL.push(s);if(!o.ghost)for(let i=Math.floor((x0-1)/10);i<=Math.floor((x1+1)/10);i++)for(let j=Math.floor((d0-1)/10);j<=Math.floor((d1+1)/10);j++){const k=i*1000+j;(HASH.get(k)||HASH.set(k,[]).get(k)).push(s)}return s}
const ramp=(x0,x1,d0,d1,ax,a,b,c=C.con)=>box(x0,x1,d0,d1,Math.min(a,b)-.4,Math.max(a,b),c,{ramp:[ax,a,b]});
const topAt=(s,x,d)=>s.ramp?s.ramp[0]==='d'?lerp(s.ramp[1],s.ramp[2],cl((d-s.d0)/(s.d1-s.d0),0,1)):lerp(s.ramp[1],s.ramp[2],cl((x-s.x0)/(s.x1-s.x0),0,1)):s.y1;
const botAt=(s,x,d)=>s.ramp?topAt(s,x,d)-.4:s.y0;
const near=(x,d)=>HASH.get(Math.floor(x/10)*1000+Math.floor(d/10))||[];
const cyl=(x,d,r,y0,y1,c,o={})=>{CYL.push({x,d,r,y0,y1,c,...o});if(!o.ghost)box(x-r*.8,x+r*.8,d-r*.8,d+r*.8,y0,y1,c,{hide:1})};
/* ry: 0 faces the open sea, PI faces the wall */
const sign=(x,y,d,w,h,ry,lines,fg,bg)=>SIGN.push({x,y,d,w,h,ry:Math.PI-ry,lines,fg,bg});
const post=(x,d)=>{const h=H(x,d);cyl(x,d,.2,h-1,4.3,'#594d3c',{staff:1})};

/* floodwall */
box(-140,-5,-8,-2,-2,9,C.ivory);box(5,140,-8,-2,-2,9,C.ivory);box(-5,5,-8,-5,-2,9,'#59766a');
box(-140,140,-8.5,-1.5,9,9.7,C.con);for(let x=-130;x<=130;x+=20)if(Math.abs(x)>6)box(x-1,x+1,-2,-1,-2,9,C.con);
for(let i=0;i<4;i++)box(-6-i*.8,6+i*.8,-5,-1.2+i*.9,0,3.4-i*.42,C.con);
sign(-9,5,-1.9,6.5,2.2,0,['HARBOR PHASE','LOW TIDE ACCESS'],'#e8e5dc','#253b48');
/* pilings on the flats */
for(let i=0;i<150;i++){const x=rnd()*250-125,d=20+rnd()*96,h=H(x,d);if(Math.abs(x-roadX(d))<6||Math.abs(x-74)<5||Math.abs(x-98)<10||d>60&&d<87)continue;const n=1+rnd()*3|0;for(let k=0;k<n;k++)cyl(x+rnd()*3,d+rnd()*3,.16+rnd()*.12,h-1,h+.6+rnd()*2.6,C.wood)}
/* foundations nobody finished */
for(const[x,d,w,l]of[[-48,38,14,9],[-86,44,18,12],[40,30,12,10],[-60,100,20,9],[34,102,14,10],[112,60,16,14],[-110,96,18,14],[-104,150,20,26],[-108,300,16,20],[108,350,16,22]]){const h=H(x,d);box(x-w/2,x+w/2,d-l/2,d+l/2,h-1.5,h+.35,C.wet);for(const a of[-1,1])for(const b of[-1,1])box(x+a*(w/2-.5)-.3,x+a*(w/2-.5)+.3,d+b*(l/2-.5)-.3,d+b*(l/2-.5)+.3,h,h+1.2+rnd()*4,C.dark)}
/* tide posts where a decision gets made */
for(const[x,d]of[[7,12],[roadX(46)+5,46],[roadX(61)+4.6,61],[roadX(86)-4.6,86],[roadX(112)+5,112],[79,30],[79,62],[79,88],[66,128],[88,190],[-72,184],[-46.5,200],[-70,203],[-70,259],[-30,266],[86,296],[16,298],[-12,280]])post(x,d);

/* ---------- the mall ---------- */
{const{x0,x1,d0,d1}=MALL,G=1,U=5.4,R=9.8,sl=(a,b,c,d,y,col=C.con)=>box(a,b,c,d,y-.4,y,col);
 // lower walls and the raised walk around the outside: the Lip
 for(const[a,b,c,d]of[[x0-3.5,x1+3.5,d0-3.5,d0],[x0-3.5,x1+3.5,d1,d1+3.5],[x1,x1+3.5,d0,d1],[x0-3.5,x0,d0,169],[x0-3.5,x0,179,d1]])box(a,b,c,d,-4,G+.05,C.wet);
 box(-68,x0-3.5,168,170,-3,1.4,C.wet);box(-68,x0-3.5,178,180,-3,1.4,C.wet);box(x0-3.5,x0,169,170,-4,1.05,C.wet);box(x0-3.5,x0,178,179,-4,1.05,C.wet);
 sl(x0-3.5,x0,170,178,1.05);
 // main floor, ring around the atrium
 sl(x0,x1,d0,142,G);sl(x0,x1,180,d1,G);sl(x0,-25,142,180,G);sl(15,x1,142,180,G);
 ramp(-21,-17.5,142,156,'d',G,MALL.floor,C.dark);ramp(-16.5,-13,142,156,'d',G,MALL.floor,C.dark);
 ramp(20,23.5,146,162,'d',G,U,C.dark);
 // upper floor
 sl(x0,x1,d0,138,U);sl(x0,x1,180,d1,U);sl(x0,-25,138,180,U);sl(26,x1,138,180,U);sl(20,26,162,180,U);
 sl(-25,20,163,166,U,C.turq);for(const d of[163,165.9])box(-25,20,d,d+.1,U,U+1.05,'#9fc4bd',{glass:1});
 ramp(-47,-43.5,150,164,'d',U,R,C.dark);
 // roof, half of it gone
 sl(x0,-25,164,d1,R);sl(-25,8,180,d1,R);sl(x0,x1,d0,134,R);sl(30,x1,134,160,R);
 // skeleton
 for(let x=x0+.5;x<=x1;x+=11.1)for(const d of[d0+.6,d1-.6])box(x-.45,x+.45,d-.45,d+.45,-3,R+(hash(x,d)*4-1.4),C.wet);
 for(let d=d0+14;d<d1-5;d+=13.5)for(const x of[x0+.6,x1-.6])box(x-.45,x+.45,d-.45,d+.45,-3,R+hash(x,d)*3-1,C.wet);
 for(const x of[-25,-5,15])for(const d of[142,180])box(x-.5,x+.5,d-.5,d+.5,-3,x>10||d<150?U:R,C.wet);
 for(let i=0;i<8;i++){const a=x0+i*11.25;for(const[d,e]of[[d0,d0+.3],[d1-.3,d1]]){if(i!==3&&i!==4&&!(i===0&&d>150)&&hash(i,d)>.25)box(a+.6,a+10.6,d,e,G,G+2.6,[C.coral,C.butter,C.powder,C.mint][i%4]);if(hash(i,d+3)>.45)box(a+.6,a+10.6,d,e,U,U+2.4+hash(d,i)*1.6,C.con)}}
 for(let i=0;i<5;i++){const a=d0+i*13.6;for(const[x,e]of[[x0,x0+.3],[x1-.3,x1]]){if(!(x>0&&i===2)&&hash(i,x)>.3)box(x,e,a+.6,a+13,G,G+2.8,[C.powder,C.lav,C.cream][i%3]);if(hash(x,i+3)>.5)box(x,e,a+.6,a+13,U,U+2.2,C.con)}}
 // shops, counters, benches
 for(const[a,b,c,d,h,k]of[[-4,1,128,130,1.1,C.turq],[-48,-38,146,146.3,2.8,C.butter],[-48,-38,157,157.3,2.8,C.coral],[30,38,146,146.3,2.8,C.lav],[28,38,172,172.3,2.8,C.mint],[-14,-10,183,184,.5,C.wood],[0,4,183,184,.5,C.wood]])box(a,b,c,d,G,G+h,k);
 for(let i=0;i<6;i++){const x=-20+i*9;box(x,x+2,190,191.6,U,U+1.1,[C.coral,C.butter,C.mint][i%3]);box(x-.2,x+1.4,184,185.4,U,U+.75,C.cream)}
 for(let i=0;i<14;i++){const x=-46+rnd()*82,d=130+rnd()*60;if(Math.abs(x+17)<6&&d<160)continue;box(x,x+.8+rnd()*2,d,d+.6+rnd(),MALL.floor,MALL.floor+.4+rnd()*.7,[C.rust,C.dark,C.ivory][i%3])}
 for(const x of[-38,-8,8,28])for(const d of[134,160,186])if(!(x===-8&&d===160||x===8&&d===160))box(x-.5,x+.5,d-.5,d+.5,-3,G-.4,C.wet);
 sign(-2,7.6,d0-.1,17,2.6,Math.PI,['MOVE WITHOUT LIMITS'],'#fff6e4','#b06a56');
 sign(-5,3.7,179.6,15,2,Math.PI,['FUTURE OPENING EVENT'],'#253b48','#e2c879');
 sign(-19,2.4,141.7,4.5,1.2,Math.PI,['SOFT FLOOR','DO NOT TRUST'],'#f16b32',null);
 sign(-41,2.3,d1+.15,5,1.3,0,["DON'T USE",'SOUTH BRIDGE'],'#f16b32',null);
 sign(-60,.4,169.9,4.5,1.1,0,['UNDER AT HALF'],'#cbdb48',null)}

/* ---------- South Teeth, and Loop C ---------- */
const DECK=10.6,TW={x:98,d:170};
{const L=i=>-1.8+i*3.1;box(91.5,104.5,162.5,177.5,-3,-1.8,C.dark);
 for(const x of[91.7,104.3])for(const d of[162.7,177.3])box(x-.5,x+.5,d-.5,d+.5,-3,25+hash(x,d)*5,C.rust);
 for(let i=0;i<7;i++){const A=i%2===0,a=A?92.3:100.7;ramp(a,a+3,165,175,'d',A?L(i):L(i+1),A?L(i+1):L(i),C.cop);const n=A?[175,177.5]:[162.5,165];box(91.5,104.5,n[0],n[1],L(i+1)-.35,L(i+1),C.wet)}
 box(96.3,99.7,165,177.5,DECK-.35,DECK,C.wet);
 box(91.5,104.5,162.3,162.6,-3,3.6,C.rust);box(91.3,91.6,162.5,177.5,-3,3.6,C.rust);box(104.4,104.7,162.5,177.5,-3,3.6,C.rust);
 for(const y of[7,14,21])for(const d of[162.7,177.3])box(91.5,104.5,d-.2,d+.2,y,y+.4,C.rust,{ghost:1});
 for(let i=0;i<7;i++)box(92+i*1.9,93+i*1.9,177.2,177.6,22,24.5+hash(i,3)*4,C.rust,{ghost:1});
 // the deck, with rails that have mostly held
 box(94,102,34,162.5,DECK-.9,DECK,C.con);box(94,102,177.5,318,DECK-.9,DECK,C.con);
 for(let d=34;d<318;d+=8){if(d>156&&d<178)continue;for(const x of[94.1,101.7]){if(x>100&&d<44||x<95&&d>274&&d<292||hash(x,d)<.2)continue;box(x,x+.2,d,d+8,DECK+.95,DECK+1.1,C.och);box(x,x+.2,d,d+.2,DECK,DECK+1.1,C.och)}}
 for(let d=44;d<318;d+=22){if(Math.abs(d-170)<9)continue;const h=H(98,d);box(96.3,99.7,d-1.2,d+1.2,h-2,DECK-.9,C.wet);box(94,102,d-1.4,d+1.4,DECK-1.9,DECK-.9,C.wet)}
 // Battery Stairs: down to a landing, then a last flight chained up
 box(102,106,34,38,DECK-.4,DECK,C.wet);ramp(103,106,38,62,'d',DECK,4.6,C.cop);box(102.5,107,62,65,4.2,4.6,C.wet);for(const d of[36,50,64])box(104.2,104.8,d-.3,d+.3,H(104,d)-1,lerp(DECK,4.6,cl((d-38)/24,0,1))-.4,C.rust);
 // Loop C down to Sector 14
 ramp(90.5,94,288,316,'d',DECK,1.9,C.wet);box(90,94,284,288,DECK-.4,DECK,C.wet);
 sign(98,8.6,177.7,11,1.5,0,['SECTOR 14 / TRANSIT LOOP C'],'#e8e5dc','#456479');
 sign(98,DECK+1.9,290,6,1.2,Math.PI,['SECTOR 14'],'#e8e5dc','#456479');
 sign(74,2.4,57.8,5,1.2,Math.PI,["MATT'S CUT"],'#e3af35',null);for(const x of[72,76])cyl(x,58,.12,-1,3.2,C.wood)}

/* ---------- South Bridge: a gap, and a float chained inside it ---------- */
const BR=2.6;ramp(-45,-38,197.5,206,'d',1.05,BR,C.wet);box(-45,-38,206,226,BR-.7,BR,C.con);box(-45,-38,236,258,BR-.7,BR,C.con);ramp(-45,-38,258,266,'d',BR,1.5,C.wet);
for(const d of[208,224,238,256])box(-43,-40,d-.8,d+.8,-6,BR-.7,C.wet);for(const x of[-45,-38.2])for(const[a,b]of[[206,224],[238,258]])box(x,x+.2,a,b,BR+.9,BR+1.05,C.och);
const float1=box(-45,-38,226.3,235.7,-4.5,-3.4,C.och,{move:1}),float2=box(-4,4,90,96,-2,-1.2,C.wood,{move:1});

/* ---------- Sector 14 ---------- */
{const cols=[C.coral,C.butter,C.powder,C.mint,C.terra,C.cream,C.lav,C.turq];let k=0;
 for(const[d,face]of[[276,1],[292,-1],[346,1],[366,-1]])for(let i=0;i<13;i++){const x=-84+i*13;if(d<300&&(Math.abs(x+42)<11&&d<290||x>78&&d>280)||d>330&&x<0&&x>-74||x>86&&d<330)continue;k++;
  const f=face>0?d+4:d-4,done=hash(x,d),c=cols[k%8];if(done>.3){box(x-4.4,x+4.4,d-4,d+4,0,4.4+(done>.62?3.1:0),c);box(x-4.7,x+4.7,d-4.3,d+4.3,4.4+(done>.62?3.1:0),4.8+(done>.62?3.1:0),C.wet);for(const a of[-2.7,2.2])for(const y of done>.62?[3,6]:[3])box(x+a,x+a+1.3,face>0?f:f-.06,face>0?f+.06:f,y,y+1.2,'#1a2c30',{ghost:1});box(x-.6,x+.6,face>0?f:f-.06,face>0?f+.06:f,2.3,4.1,C.wood,{ghost:1})}
  else{box(x-4.4,x+4.4,d-4,d+4,0,2.3,C.wet);for(const a of[-4,4])box(x+a-.15,x+a+.15,d-3.9,d-3.6,2.3,5.4,C.wood)}
  for(let s=0;s<3;s++)box(x-1.1,x+1.1,face>0?f:f-(3-s)*.5,face>0?f+(3-s)*.5:f,.5,1.7+s*.2,C.cream)}
 // playground
 box(-9,-8.7,308,308.3,-1,2.6,C.coral);box(-2,-1.7,308,308.3,-1,2.6,C.coral);box(-9,-1.7,308,308.3,2.6,2.85,C.coral);for(const x of[-7,-4]){box(x-.35,x+.35,307.9,308.4,.15,.25,C.blue,{ghost:1});for(const a of[-.3,.3])box(x+a-.03,x+a+.03,308.1,308.2,.2,2.6,C.ivory,{ghost:1})}
 ramp(4,5.6,306,312,'d',2.4,-.3,C.butter);box(4,5.6,303.4,306,2,2.4,C.powder);ramp(4,5.6,299,303.4,'d',.1,2.4,C.powder);
 // the school
 const F=2.2,U=6.4;box(-70,-22,334,368,0,F,C.con);for(let s=0;s<3;s++)box(-50,-42,332-s*.6,334,0,2-s*.25,C.cream);
 for(const[a,b,c,e]of[[-70,-50,334,334.4],[-42,-22,334,334.4],[-70,-22,367.6,368],[-70,-69.6,334,368],[-22.4,-22,334,368],[-51,-50.7,340,368],[-41,-40.7,346,368]])box(a,b,c,e,F,U-.4,C.butter);
 box(-70,-50,334,368,U-.4,U,C.con);box(-41,-22,334,368,U-.4,U,C.con);box(-50,-41,360,368,U-.4,U,C.con);ramp(-49.5,-46.5,344,360,'d',F,U,C.wet);
 for(const[a,b,c,e]of[[-70,-50,334,334.3],[-41,-22,334,334.3],[-70,-69.7,334,368],[-22.3,-22,334,368],[-70,-22,367.7,368]])box(a,b,c,e,U,U+1.2,C.butter);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=-37+i*3.6,d=342+j*4.4;box(x,x+1,d,d+.6,F,F+.62,C.wood);box(x+.25,x+.75,d+.85,d+1.2,F,F+.4,[C.powder,C.coral,C.mint,C.butter][(i+j)%4])}
 box(-41,-38.8,338,341,F,F+.05,C.wood);sign(-46,5.3,333.8,13,1.5,Math.PI,['SECTOR 14 ELEMENTARY'],'#253b48','#e5dac0')}

/* ---------- names, things to find, people ---------- */
const PLACES=[['The Wall',-12,12,-6,9],['The Painted Road',-22,22,14,56],['The Trench',-140,60,60,86],["Matt's Cut",60,90,12,150],['The Lip',-54,44,119,126],['Lower Floor',-50,40,126,194,-4,.4],['The Dead Mall',-50,40,126,194,.4,5],['The Glass Rail',-25,20,163,166,5,9],['Food Court',-50,40,180,194,5,9],['Mall Roof',-50,40,126,194,9,20],['Service Ramp',-80,-53,168,206],['South Bridge',-46,-37,198,264,1.6,20],['The Sandbar',-104,-60,206,258],['South Teeth',90,106,161,179],['Loop C',93,103,40,318,9,14],['Battery Stairs',102,108,34,66,0,12],['The Playground',-14,14,298,324],['The School',-72,-20,330,370],['Sector 14',-100,110,262,392]];
const FINDS=[
 {n:'Fare card, Loop C',x:-47,d:39,y:H(-48,38)+.36,c:'#e8e5dc',p:'The Painted Road',t:"Still has the peel-off film on it. Somebody was so sure about this train that they put a picture of a family on the card, and the kid's waving at whoever's holding it."},
 {n:'Lunch tin',x:38,d:73,c:'#91b6c6',p:'The Trench',t:"There's a strip of tape on the lid that says NOT YOURS, DENNIS. I hope Dennis at least got to see how it turned out."},
 {n:'Visitor map',x:-1.5,d:129,y:2.15,c:'#e2c879',p:'The Dead Mall',t:"It says YOU ARE HERE and there's no dot. They printed a whole stack and nobody had decided where to stand it yet."},
 {n:'Trainee badge',x:30,d:188,c:'#e8e5dc',p:'Lower Floor',t:"HELLO, I'M NEW. I wore one like it at the garden center, and a man asked me to explain ferns. I said they like it wet. He wrote it down."},
 {n:'Escalator key',x:-34,d:152,c:'#e3af35',p:'Lower Floor',t:"The tag says TURN OFF BEFORE LEAVING, in ballpoint, and it's underlined. I took the stairs down anyway. They're the escalator. It's all stairs now."},
 {n:'Tray liner',x:26,d:190.8,y:6.5,c:'#d28a75',p:'Food Court',t:"It has a maze on it for kids. There's a way in and the way out runs straight into the fold. I've been at it since the roof."},
 {n:'Dented thermos',x:4,d:188,y:9.8,c:'#36b3af',p:'Mall Roof',t:"Not from before. Someone's name is scratched off and someone else's is scratched on, and it still smells like very bad coffee. I rinsed it and left the lid for them."},
 {n:'Hard hat',x:98,d:176.5,y:19.9,c:'#e3af35',p:'South Teeth',t:"They all signed the inside of the brim. One of them drew the view, and he had the houses in it with smoke coming out of the chimneys. You can see from up here that there were never any chimneys."},
 {n:'Ticket punch',x:96,d:250,y:10.6,c:'#b5c6c4',p:'Loop C',t:"It cuts a little star. I've done my jacket cuff, my map and a leaf. My mom would've had this off me by now."},
 {n:'Paint can',x:-39.5,d:243,y:2.6,c:'#f16b32',p:'South Bridge',t:"This is what they wrote DON'T USE with. They wrote it, walked out here past the gap, and put the can down. So they used it."},
 {n:'House key',x:46,d:281.2,y:1.75,c:'#e3af35',p:'Sector 14',t:"It was on the step with a bow on it. I tried it in the door and it fits, and behind the door there's the rest of the street."},
 {n:'Cubby labels',x:-28,d:364.5,y:2.2,c:'#e8e5dc',p:'The School',t:"A full sheet with a little animal on every one and a line to write on. I'd have wanted the heron. I would have been given the duck."}];
const PEOPLE=[
 {x:12,d:119,c:'#f16b32',t:"See the post? The bottom color you can still see is the one that covers you. When the water's on that color out at the edge, it's on it here too. I didn't work that out. Somebody yelled it at me."},
 {x:-36,d:187,y:9.8,c:'#346db8',t:"Kettle's on. South Bridge is garbage until the water's way up, and then that float in the gap comes up with it and it's just a bridge. Nobody paints that because nobody's usually out here to see it."},
 {x:95.5,d:158,y:10.6,c:'#cbdb48',t:"Go that way and you'll hit the stairs by the wall. The bottom flight's chained up, but it's chained on our side, so give it a kick. I keep meaning to. I always end up going down the way I came."}];
const CAMPS=[{n:'Mall Roof',x:-38,d:184,y:9.8},{n:'South Teeth',x:98,d:164,y:16.8},{n:'The School',x:-60,d:350,y:6.4}];
/* tonight's low, when it turns, and what Kevin makes of it */
const NIGHTS=[
 {low:-2.1,f:.42,ferry:0,k:"Low should get under the yellow paint tonight, so the road over the trench will probably come clear. Look at the posts. The bottom color you can see is the first one to go."},
 {low:-2.6,f:.4,ferry:1,k:"A little lower than last time. If you want to look at that tower, the way in is on the sea side and it's down in a hole, so go there first and do the mall after."},
 {low:-3.6,f:.42,ferry:2,k:"This one goes under the blue. I've got it on my wall, it's a beautiful curve. The lower floor of the mall drains when it gets that far out, and there could be a way across the far channel on the west side."},
 {low:-1.4,f:.4,ferry:0,k:"It barely goes out tonight. I'd stay up high if I were you. I'd stay home if I were you, but I know who I'm texting."},
 {low:-3.9,f:.28,ferry:1,k:"Really low, but the wind's wrong. It could turn early. Probably will. When the lights start walking back, please be one of them."},
 {low:-2.9,f:.42,ferry:2,k:"Ordinary low, down around the blue. My chart's got a coffee ring on it exactly where you'd be standing, so I'm choosing not to read into that."}];
