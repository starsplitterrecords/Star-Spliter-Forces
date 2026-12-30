/* Behind the Glass: everything the park knows. Data, writing and the money rules. No drawing in here. */

/* What can go in a spot. An empty spot counts as "open". */
const FEATURES={
 open:{name:'Open water',cost:0,note:'Nothing at all. Some animals want exactly that.'},
 coral:{name:'Coral garden',cost:40,note:'Branches, plates and fans to duck into.'},
 anemone:{name:'Anemone',cost:45,note:'Stings nearly everybody.'},
 station:{name:'Cleaning rock',cost:70,note:'Where fish go to be looked after by other fish.'},
 sand:{name:'Deep sand',cost:35,note:'Soft enough to dig in.'},
 cave:{name:'Rock den',cost:80,note:'One door, very dark.'},
 grass:{name:'Seagrass',cost:60,note:'Lunch, if you are a turtle.'},
 kelp:{name:'Kelp stand',cost:90,note:'Grows all the way to the light.'},
 boulder:{name:'Boulder',cost:70,note:'Somewhere to be in charge of.'},
 lamp:{name:'Plankton light',cost:260,note:'Shines down after lunch. The plankton come to it, and then so does everyone else.'},
 current:{name:'Slow current',cost:90,note:'A gentle push, so nobody touches the walls.'},
 violet:{name:'Violet light',cost:130,note:'Dim, from below.'}
};

/* spots and room at each size, and what it costs to grow */
const GALLERIES={
 reef:{name:'Coral Reef',tab:'Reef',cost:0,moments:0,spots:[4,6,8],room:[14,24,40],grow:[260,900],use:['coral','anemone','sand','station','grass','cave'],start:['coral']},
 jelly:{name:'Jelly Gallery',tab:'Jellies',cost:450,moments:3,spots:[2,4],room:[8,16],grow:[500],use:['current','violet'],start:[]},
 kelp:{name:'Kelp Forest',tab:'Kelp',cost:1000,moments:6,spots:[3,5],room:[14,26],grow:[1300],use:['kelp','sand','boulder'],start:['kelp']},
 ocean:{name:'Open Ocean',tab:'Ocean',cost:2200,moments:10,spots:[4,6],room:[18,40],grow:[3000],use:['sand','lamp'],start:[]}
};

/* needs: features the gallery must have. shy: how calm the park has to be, 0 to 100. */
const ANIMALS={
 chromis:{g:'reef',name:'Blue-green chromis',short:'chromis',n:16,cost:40,room:3,wonder:4,shy:0,needs:{coral:1},
  doing:'The chromis are bunching up.',
  note:'Something spooks one of them and the whole school is inside the coral before you can blink. Then you wait. The same bold one always comes out first and has a look around for everybody.',
  say:["They all turned at once! How did they all know?","That one's late. That one's always late. That one's me."]},
 clown:{g:'reef',name:'Clownfish pair',short:'clownfish',n:2,cost:70,room:2,wonder:6,shy:20,needs:{anemone:1},
  doing:'The clownfish are going to bed.',
  note:'That anemone stings nearly anything that touches it. These two brushed up against it a little at a time until it stopped minding them. Now watch them get in. They wriggle, like you do with cold sheets.',
  say:["He's tucking himself in. Dad. Dad, he's tucking himself in.","My sister used to sleep like that, right in the middle, with her feet out."]},
 tang:{g:'reef',name:'Yellow tangs',short:'tangs',n:6,cost:110,room:4,wonder:7,shy:0,needs:{coral:1,station:1},
  doing:'The tangs are heading for the rock.',
  note:'They graze. All day, nose down, like very small cows. They keep that rock so tidy that the coral has somewhere to grow, and nobody has ever asked them to.',
  say:["Somebody spilled the yellow ones.","I could watch them eat for hours. I can't watch my husband do it."]},
 butterfly:{g:'reef',name:'Butterflyfish pair',short:'butterflyfish',n:2,cost:130,room:2,wonder:8,shy:30,needs:{coral:2},
  doing:'One of the butterflyfish has stopped to wait.',
  note:"It's the same two, every day. If one goes behind the coral, the other stops where it is and waits. It doesn't go looking. It just seems to know the other one's coming back.",
  say:["They look like they're late for something nice.","See, that's them. That's the two from last time. They're still together."]},
 wrasse:{g:'reef',name:'Cleaner wrasse',short:'cleaner wrasse',n:3,cost:150,room:2,wonder:7,shy:20,needs:{station:1},friend:'tang',
  doing:'The cleaner wrasse has a customer.',
  note:"The wrasse does a little dance so the big fish know it's open. Then they queue. The one at the front holds perfectly still, and the wrasse goes over it for anything itchy. Nobody pushes in.",
  say:["It's a car wash. It's a car wash for fish.","He's got it in his mouth and he's not eating it. I want that kind of trust."]},
 eels:{g:'reef',name:'Garden eels',short:'garden eels',n:18,cost:220,room:3,wonder:10,shy:55,needs:{sand:2},
  doing:'The sand is starting to move.',
  note:"Don't tap the glass, just stand there. First you think it's grass. Then the grass looks at you. They each keep their tail in the burrow and lean out into the water to catch whatever drifts by, and they're all facing the same way.",
  say:["That's not grass. Mom, that's NOT grass.","They all went down when he sneezed. Now we wait, buddy. We wait and we hold our noses."]},
 octopus:{g:'reef',name:'Day octopus',short:'octopus',n:1,cost:360,room:4,wonder:13,shy:60,needs:{cave:1},
  doing:'Something is coming out of the den.',
  note:"Look at the rock. No, that part of the rock. There. She can match the color and the bumps, and she does it faster than you can point. When she's crossing open sand, she doesn't bother with either. She just goes, and goes dark all over.",
  say:["I looked right at it. I looked right at it and I said, 'There's nothing in this one.'","It's looking at me. No, it's thinking about me."]},
 turtle:{g:'reef',name:'Green sea turtle',short:'turtle',n:1,cost:750,room:10,wonder:22,shy:35,needs:{grass:1,station:1},
  doing:'The turtle is going up for air.',
  note:"She'll have one breath at the top, and she'll take her time over it. Then she tips forward and glides the whole way down without moving a flipper, and she comes right along the glass. She isn't doing it for you. It's just the way home.",
  say:["She's so big. Why is she so slow? Is she allowed to be that slow?","He's worn that turtle cap in the bath. He wanted her to see it."]},
 moon:{g:'jelly',name:'Moon jellies',short:'moon jellies',n:14,cost:260,room:5,wonder:12,shy:0,needs:{current:1},
  doing:'The moon jellies are rising together.',
  note:"No brain, no heart, no bones. They open and close, and that's the whole plan, and it has worked since before there were trees. People come in here talking and stop about there, by the bench.",
  say:["I'm going to sit down for a minute. You go ahead. I'm just going to sit here.","It's like when you close your eyes really tight."]},
 nettle:{g:'jelly',name:'Sea nettles',short:'sea nettles',n:7,cost:480,room:6,wonder:17,shy:0,needs:{current:2,violet:1},
  doing:'The sea nettles are letting their arms down.',
  note:"Those long frilly arms are longer than the rest of it by a ridiculous amount, and they never seem to tangle. I've had a pair of headphones in my bag since lunch and I couldn't tell you which end is which.",
  say:["Somebody made that up. Somebody drew that and then it was real.","My grandmother had a lamp like this. We weren't allowed near it either."]},
 sardine:{g:'kelp',name:'Sardines',short:'sardines',n:80,cost:420,room:6,wonder:15,shy:0,needs:{kelp:1},
  doing:'The sardines are pulling in tight.',
  note:"Nobody's in charge. Each one only watches the few beside it. One leans, its neighbors lean, and it goes through the whole school like a rumor. When they feel crowded they roll up into a ball, and every one of them wants to be in the middle.",
  say:["It's one big fish made of little fish.","It went silver! Do it again. Okay. It'll do it again when it wants to."]},
 garibaldi:{g:'kelp',name:'Garibaldi',short:'garibaldi',n:1,cost:300,room:2,wonder:10,shy:20,needs:{boulder:1},
  doing:'The garibaldi is doing his housework.',
  note:"He's picked that boulder and he's growing a little garden on it, for eggs. Anything that lands there gets carried off. I've seen him move a sea star. He took it by one arm, dropped it on the other side and came back to check.",
  say:["He's so orange. He looks like he's about to tell you off.","That's exactly how my dad mows the lawn."]},
 leopard:{g:'kelp',name:'Leopard sharks',short:'leopard sharks',n:3,cost:620,room:7,wonder:17,shy:30,needs:{kelp:1,sand:1},
  doing:'The leopard sharks are settling down.',
  note:"They'll cruise for a while, and then one picks a bit of sand and lies down on it, and the others come and lie next to it. There's a whole floor. They like that bit, the bit with the others on it.",
  say:["I thought I'd be scared of him, and he's having a nap.","They've all got different spots. That one's got a face on his back."]},
 batray:{g:'kelp',name:'Bat rays',short:'bat rays',n:2,cost:700,room:7,wonder:17,shy:30,needs:{sand:2},
  doing:'A bat ray has found something in the sand.',
  note:"She sits down on the sand and flaps until there's a hole under her, and then she eats whatever was hiding in it. Clams, mostly. Everyone small hangs around at the edges for the crumbs.",
  say:["It's a pancake, and it's digging.","She's making such a mess. I love her."]},
 trevally:{g:'ocean',name:'Bigeye trevally',short:'trevally',n:70,cost:900,room:8,wonder:18,shy:0,needs:{open:1},
  doing:'The trevally are starting to turn.',
  note:"They start to follow each other around, and then the front of the line meets the back of it, and that's it. It's a wheel, and it stands there turning from the floor to the light. Give it a while. Nobody in it seems to be in a hurry.",
  say:["It's a tornado, but it's nice.","I had a whole thing I was worried about when I came in here."]},
 eagle:{g:'ocean',name:'Spotted eagle rays',short:'eagle rays',n:3,cost:1200,room:8,wonder:22,shy:30,needs:{sand:1,open:1},
  doing:'The eagle rays are lining up.',
  note:"They fly. I know we're supposed to say swim. They come past one behind the other with their wings going at the same speed, and every one of them has different spots, so after a week you'll know who's who.",
  say:["They're flying. Nobody told me they'd be flying.","I put my arms out. I don't know why. Everybody was doing it."]},
 sandbar:{g:'ocean',name:'Sandbar sharks',short:'sandbar sharks',n:2,cost:1500,room:9,wonder:25,shy:35,needs:{open:2},
  doing:'A sandbar shark is coming in close.',
  note:"You see the fin first, it's tall for the size of her. Then she's just there, the whole length of her, going by at walking speed. She isn't looking for anything. She turns at the corner and it's as if someone switched the room back on.",
  say:["I'm not scared, I'm just standing behind you.","She went past, and I forgot I was holding a pretzel."]},
 manta:{g:'ocean',name:'Reef manta ray',short:'manta',n:1,cost:3000,room:14,wonder:45,shy:45,needs:{lamp:1,open:3},
  doing:'The manta has seen the light.',
  note:"The light comes on, the plankton come to the light, and she comes to the plankton. Then she goes over backward, mouth open, round and round in the same place, like she's forgotten there's anybody here. Stay for as many as she does. I always think it's the last one.",
  say:["Oh.","I'm going to remember where I was standing."]}
};

/* things two animals do together */
const PAIRS={
 spa:{a:'turtle',b:'wrasse',name:'The turtle at the cleaning rock',doing:'The turtle has stopped at the cleaning rock.',
  note:"She parks herself over the rock and stretches her neck out, and the wrasse get to work on her shell. She could sleep like that. I think sometimes she does."},
 curtain:{a:'leopard',b:'sardine',name:'The sardines let someone through',doing:'A leopard shark is swimming into the sardines.',
  note:"The shark isn't hungry, and the sardines don't wait to find out. They open like a curtain, all the way down, and close again behind the tail. Not one of them touches it."},
 escort:{a:'manta',b:'trevally',name:'The manta has company',doing:'The trevally are following the manta.',
  note:"They tuck in underneath her, where it's shady. She doesn't speed up and she doesn't shake them off. They go the whole length of the gallery like that, one big shadow with a lot of little ones."},
 breakfast:{a:'tang',b:'chromis',name:'Everybody at once',doing:'Feeding time on the reef.',feed:1,
  note:"Every fish on the reef knows what that shadow on the surface means. It's the only time of day the shy ones forget to be shy."}
};

const UPGRADES={
 bench:{name:'Benches by the glass',cost:180,note:'People stay longer when they can sit down. More of them bring a friend next time.'},
 pretzel:{name:'The pretzel cart',cost:420,note:'Every guest spends a little more. It smells wonderful.'},
 hush:{name:'Softer floors',cost:560,note:'Footsteps disappear. The park gets calm again faster.'},
 lens:{name:'Clearer glass',cost:800,note:'Fingerprints wipe off easily, and there are fewer of them.'}
};

/* One a day at most. a and b: [button, money as a share of a good day, calm, what happens] */
const ASKS=[
 {who:'Beatrice',need:'chromis',t:"The people from the sunscreen company are coming this afternoon. They're lovely, and they'd like their logo on the glass. Only a small one, only in the corner, and I did say I'd ask you before I said yes.",
  a:['Put it on the glass',.7,-22,"It's up. It's tasteful. The fish keep to the other corner, where there isn't one."],
  b:['Put it on the bench',.3,0,"They sat on it for an hour. One of them has asked if you can rent the whole bench."]},
 {who:'Kyler',need:'clown',t:"So the clownfish clip is everywhere, and people keep asking when they get into bed. I'd love to tell them a time. Even a rough time. I don't have to be right, I just have to be able to type it.",
  a:['Give Kyler a time',.6,-16,"Everyone came for it. The clownfish had already gone in. Everyone waited for them to do it again, quite loudly."],
  b:["Tell them it's when it's dark",.25,6,"People came at dusk and whispered. Kyler typed 'whenever they feel like it,' and it's the most popular thing Kyler's ever typed."]},
 {who:'Pip',need:'tang',t:"There's a class at the door, and their bus is early. One of them's been drawing yellow fish the whole way here, she's got a stack of them. I can let them in before we open, but it won't be quiet. It really won't be quiet.",
  a:['Let them in',.35,-10,"It wasn't quiet. The girl with the drawings held each one up to the glass, so the fish could see."],
  b:['Walk them round the garden first',.15,5,"They found a snail. They've named it. They came in on tiptoe so as not to wake the fish."]},
 {who:'Julian',need:'eels',t:"Picture it: me, on the floor, cheek on the tile, nose to nose with a garden eel. I just need one light. A little one. All right, it's a medium one, but it's warm, and I'd be very still.",
  a:['Let Julian have the light',.6,-26,"The eels went down when the light came on. Julian filmed the sand for ages, and was marvelous about it."],
  b:['The floor, but no light',.3,4,"It's dark, and it's grainy, and one of them comes up right by Julian's nose. You can hear Julian forget to talk."]},
 {who:'Sal',need:'station',t:"There's a rattle in the pump under the reef. You can't hear it up here. I can hear it, and I'd say the octopus can hear it, or would if we had one. I could do it now, but I'd have to shut the front bench.",
  a:['Fix it now',-.3,20,"Took the morning. It's gone. I sat there afterward for a bit, to make sure."],
  b:['Leave it until closing',0,-12,"Everything on the left side swam on the right side all day. I'll do it tonight."]},
 {who:'Beatrice',need:'turtle',t:"I have a man on the phone who wants to propose in front of the turtle. He'd like her to swim past on 'marry me.' I've told him she's a turtle. He said he'd pay for the whole afternoon, and he sounded so nervous.",
  a:['Close the gallery for him',.9,-14,"She came past on 'I've been meaning to ask you.' They both cried, then so did I. The people outside were less moved."],
  b:['Tell him to just come and stand there',.35,8,"He stood there half the afternoon. She came by when he'd given up and was pointing out the coral. He asked anyway, all in the wrong order. She said yes."]},
 {who:'Nia',need:'moon',t:"There's a gentleman in the Jelly Gallery who's been there since we opened. He's not in the way. He told me it's the first place he's been able to sit since his wife died. We've got a party booked in there at four.",
  a:['Move the party',-.35,12,"I put them by the pretzels, and they had a lovely time. He stayed until we dimmed the lights. He said thank you to the jellies."],
  b:['Ask if he minds company',.3,-6,"He said not at all. By five he was telling the whole party which one was his favorite, and why."]},
 {who:'Kyler',need:'sardine',t:"Okay, so I counted the sardines, and I got a different number every time. I need one for the sign. Fleur says to put 'many.' I said that isn't a number, and she said, 'Exactly.'",
  a:['Light them up and count again',.4,-18,"They balled up so tight you couldn't count anything. The sign says 'one.' People love the sign."],
  b:["Put 'many'",.3,4,"A little boy has been standing there all day trying to prove it. His dad brought him a sandwich."]},
 {who:'Maya',need:'leopard',t:"The sharks lie down by the left window because it's warm there. The left window is also where everyone leans. I can put a rail up. It'll look like a rail.",
  a:['Put up the rail',-.2,18,"People lean on the rail. The sharks have started lying closer. I didn't expect that, so I'm telling you."],
  b:['Put the bench there instead',.2,4,"Nobody leans if they're sitting. Somebody left a sweater on it. I think it's for the sharks."]},
 {who:'Julian',need:'trevally',t:"I've written a piece to go over the trevally. There are strings in it. It builds, they turn, it builds, and I come in very softly on the word 'eternal.' I'd need the speakers. All the speakers.",
  a:['Give Julian the speakers',.7,-28,"It was beautiful. The fish left on the first violin. Julian did the whole thing to an empty window, with feeling."],
  b:['Tell Julian to try it with no sound',.35,8,"Julian stood there with the script and never opened it. Somebody asked who the quiet one was."]},
 {who:'Beatrice',need:'sandbar',t:"The board is coming tonight, and they want to know what we're worth. I have a slide for it. I've had the slide for a week, and I keep opening it and closing it. Would you walk them through the ocean gallery instead of me?",
  a:['Show them the slide',.8,-6,"They nodded at it. Then the lights dipped, and the shark went by behind the screen. Nobody can remember what the slide said."],
  b:['Walk them through in the dark',.5,6,"No one said anything for the longest time. Then the chairman asked if he could bring his granddaughter."]},
 {who:'Pip',need:'manta',t:"There's a girl here who says she drove past the turnoff twice because she was scared it wouldn't be as good as when she was little. She's in the lobby. She's got her ticket and everything. I don't think I should be the one to push her.",
  a:['Go and get her',.3,6,"You told her about the manta all the way down the hall. She stopped walking before you did. It was already in the window."],
  b:['Leave the door open',.3,8,"She came in on her own, just before closing. She didn't say if it was as good. She asked what time we open."]}
];

/* end of the day, one line each */
const CLOSING=[
 ['Sal',"Found a mitten, a map and half a pretzel. The pretzel was on the map. Somebody had a plan."],
 ['Pip',"A little boy went around twice, and the second time he did the tour. He did all the voices."],
 ['Maya',"They're quieter when the lights go down slowly. So are the guests. I've started doing it slower."],
 ['Nia',"A woman asked if we do season tickets. Then she asked if we do them for just the one bench."],
 ['Sal',"Somebody's grandfather fell asleep in front of the reef. I turned the music down."],
 ['Kyler',"I watched the whole thing through my phone, and then the battery died, and then I watched it."],
 ['Beatrice',"I came down for five minutes. I've missed two calls, and I don't seem to mind."],
 ['Maya',"There's a nose print on the glass, very low down. I left that one."],
 ['Julian',"I said nothing for an entire minute today. I'd like that written down somewhere."],
 ['Pip',"She wanted to know if the fish can see us. I said yes. She fixed her hair."],
 ['Nia',"They got all the way to the parking lot and came back in to say good night to it."],
 ['Sal',"I had my lunch by the glass. Something had its lunch on the other side. We didn't talk."]
];

const GENERAL=["Can we do that one again?","Stand still a second. No, really still.","I'm not crying. It's the blue.","We could just stay here. We don't have to see the rest.","It smells like the seaside and pretzels.","Shh. Look. No, up."];
const EMPTY=["Is there meant to be something in this one?","I like the rocks."];
const HIDING=["Where are they? Oh. Right at the back.","I think they're shy today."];

/* ---------- rules ---------- */
const DAY=100; // seconds
const count=(gal,f)=>f==='open'?gal.spots.filter(x=>x==='open').length:gal.spots.filter(x=>x===f).length;
const roomUsed=(S,g)=>Object.keys(S.an).filter(a=>ANIMALS[a].g===g).reduce((n,a)=>n+ANIMALS[a].room,0);
/* everything an animal wants, and whether it has it */
function needs(S,id){const A=ANIMALS[id],gal=S.gal[A.g],out=Object.entries(A.needs).map(([f,n])=>({t:(n>1?n+' × ':'')+FEATURES[f].name,ok:!!gal&&count(gal,f)>=n,f,n}));
 if(A.friend)out.push({t:'Company: '+ANIMALS[A.friend].short,ok:!!S.an[A.friend],friend:A.friend});
 if(A.shy)out.push({t:A.shy>50?'A very calm park':'A calm park',ok:S.calm>=A.shy,calm:A.shy});return out}
const settled=(S,id)=>!!S.an[id]&&needs(S,id).every(n=>n.ok);
const wonder=(S,g)=>Object.keys(S.an).filter(a=>!g||ANIMALS[a].g===g).reduce((n,a)=>n+ANIMALS[a].wonder*(settled(S,a)?1:.3),0);
const smudgy=S=>{const l=Object.values(S.gal).map(g=>Math.min(1,(g.smudge||[]).reduce((n,s)=>n+s.a,0)/14));return l.length?Math.max(...l):0};
/* guests a second, and what each one spends */
const crowd=S=>(.12+Math.pow(wonder(S),.93)*.021)*(1-.3*smudgy(S))*(S.up.bench?1.15:1)*(S.fed>0?1.25:1)*(thursday(S)?1.4:1);
/* once the turtle feels at home, every seventh day is a Sea Turtle Thursday */
const thursday=S=>S.thu!=null&&S.day>=S.thu&&(S.day-S.thu)%7===0&&settled(S,'turtle');
const ticket=S=>8+(S.up.pretzel?2:0);
const booked=S=>Object.keys(S.book).length;
const fresh=()=>({v:1,money:140,day:1,t:0,calm:80,fed:0,appetite:1,guests:0,today:0,earned:0,an:{chromis:1},gal:{reef:{size:0,spots:['open','coral','open','open'],smudge:[]}},up:{},book:{},asked:[],closing:0,at:'reef',done:0});
if(typeof module!=='undefined')module.exports={FEATURES,GALLERIES,ANIMALS,PAIRS,UPGRADES,ASKS,CLOSING,DAY,count,roomUsed,needs,settled,wonder,crowd,ticket,booked,fresh};
