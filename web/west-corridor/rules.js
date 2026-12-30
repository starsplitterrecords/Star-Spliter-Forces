/* The corridor and what the clues mean. Used by the game and by tools/make-days.js.
   Places are numbered along the top wall from the back to the door, then along the bottom wall. */
const col=(p,c)=>p%c,row=(p,c)=>p/c|0;
const near=(a,b,c)=>a!==b&&(col(a,c)===col(b,c)||row(a,c)===row(b,c)&&Math.abs(a-b)===1);
/* a, b: places. z: {cols, fix:{fixture:place}}. empty: list of empty places, for 'room' */
function holds(r,a,b,z,empty){const c=z.cols;switch(r){
  case'at':return a===b;case'off':return a!==b;
  case'door':return col(a,c)===c-1;case'far':return col(a,c)===0;case'nodoor':return col(a,c)!==c-1;
  case'next':return near(a,b,c);case'apart':return!near(a,b,c);case'across':return col(a,c)===col(b,c)&&a!==b;
  case'same':return row(a,c)===row(b,c);case'opp':return row(a,c)!==row(b,c);case'nearer':return col(a,c)>col(b,c);
  case'room':return empty.some(e=>near(a,e,c))}}
const plain=(r,A,B)=>{return{at:`${A} is at ${B}.`,off:`${A} is not at ${B}.`,door:`${A} is in one of the two places by the door.`,far:`${A} is in one of the two places at the back.`,nodoor:`${A} is not in the two places by the door.`,
  next:`${A} is next to ${B}.`,apart:`${A} is not next to ${B}.`,across:`${A} is straight across from ${B}.`,same:`${A} is on the same side as ${B}.`,opp:`${A} is on the opposite side from ${B}.`,nearer:`${A} is closer to the door than ${B}.`,room:`${A} is next to an empty place.`}[r].replace(/^the/,'The')};
if(typeof module!=='undefined')module.exports={holds,near,plain,col,row};
