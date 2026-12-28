/* Quarterly Darkness: everything that lands on the desk.
   case_(id, who, what they say, form title, [label, value, ...], fine print, approve, deny, escalate)
   approve/deny: [reply, darkness, morale, good deeds, follow-up id]
   escalate: [the Dark Lord's reply, darkness, morale, good deeds]; it always raises the goal by 10.
   The fine print is the clue. Follow-ups (MAIL) only arrive because of an earlier decision. */
'use strict';
const CASES=[],MAIL={};
const make=(id,who,say,doc,facts,fine,a,d,e)=>{const o=x=>({line:x[0],d:x[1],m:x[2],g:x[3],mail:x[4]});return{id,who,say,doc,facts,fine,a:o(a),d:o(d),e:o([e[0],e[1]??16,e[2]??-6,e[3]??0])}};
const case_=(...x)=>CASES.push(make(...x)),mail=(id,...x)=>{MAIL[id]=make(id,...x)};

case_('raid','hork',"Brookhaven's ready to raid again. New roofs, fresh paint, the lot.",'Raid order: Brookhaven',['Population','340','Last raided','Thursday'],'Village is insured for twice its value. Policy written by us.',
["They've claimed on the policy. We've bought them a much nicer village.",3,4,22],["So we keep taking their premiums and never turn up. That's worse. I like it.",16,-2,0,'refund'],["Cancel the policy. Then raid."]);
case_('winter','murray',"One eternal winter, fully tested. The snow is excellent.",'Weather request: Lower Fenwick',['Effect','Eternal winter','Cost','4,000 gold'],'Lower Fenwick is in its third year of drought.',
["They've full reservoirs now. And skiing.",2,0,24],["Three years without rain, and we refused them snow. That's very bleak. Well done.",15,-4,0],["Send the winter. Withhold the snow."]);
case_('dennis','grov',"Dennis in payroll died on Tuesday. I can have him back by lunch.",'Resurrection request: Dennis',['Department','Payroll','Leave remaining','19 days'],'Dennis is the only person who knows how payroll works.',
["He's at his desk. He asked about his leave. I said he'd been on it.",12,5,0,'dennis2'],["Then nobody gets paid this month. Some of the staff have started sharing.",3,-18,12],["Raise him. Deduct the three days."]);
case_('swans','sweeps',"Moat crocodiles have retired. I can get you swans.",'Facilities: moat security',['Crocodiles','900 gold','Swans','12 gold'],'These swans have injured eleven staff, two knights and a crocodile.',
["Nobody's crossed the moat since. Nobody's crossed the hallway either.",16,-7,0,'swans2'],["Empty moat, then. Village kids are swimming in it. There's a diving board.",1,2,20],["Swans. Armored."]);
case_('ransom','burz',"The king's offering full ransom for Prince Aldous. Plus a tip.",'Ransom settlement: Prince Aldous',['Ransom','50,000 gold','Days held','212'],'The king has asked twice whether we could keep him.',
["We sent him home. The whole kingdom's furious. The king wept.",16,6,0],["We kept him. He's started a book club in cell nine. The king sent flowers.",2,-4,20],["Return him. Invoice them monthly."]);
case_('beds','orc',"Prisoners in block four say the beds are too hard.",'Comfort complaint: block four',['Complaints','61','Beds','Stone'],'Stone beds were installed on a healer\'s advice. For backs.',
["Soft beds went in Monday. Sixty-one bad backs by Friday. They're begging for the stone.",15,0,0],["Best posture in the region, that block. They've thanked us in writing.",2,0,20],["Remove the beds. Keep the survey."]);
case_('fall','kevin',"I'd like to do a team-building day! Trust falls, off the north tower.",'Event request: Trust Day',['Attendance','Mandatory','Height','90 feet'],'The catching team is on annual leave.',
["It was very moving. We found out who trusted us. We'll be hiring.",11,-20,0],["Oh. No, that's fine. I'd only made the name badges.",3,14,3],["Proceed. Kevin first.",14,8]);
case_('count','eric',"Prisoner list's got a few gaps. Could you sign it as it is?",'Dungeon headcount',['Listed','88','Counted','71'],'Seventeen names crossed out, in the same pen as the signature.',
["Cheers. Seventeen old misunderstandings, all cleared up.",0,6,24,'cards'],["Right. I'll go and tell them. One of them had packed.",14,-8,0],["Count the guards instead."]);
case_('turnips','burz',"Oxley can't pay its tribute. They're offering turnips.",'Tribute dispute: Oxley',['Owed','800 gold','Offered','9,000 turnips'],'Oxley has nothing else to eat until spring.',
["Nine thousand turnips. I've told the canteen. The canteen is in tears.",16,-12,0],["So they kept the turnips. They held a festival. They've named a soup after you.",0,0,20,'soup'],["Take the turnips. Sell them back."]);
case_('truth','murray',"This curse makes a whole city speak only the truth.",'Curse approval: Vellmar',['Target','A rival capital','Duration','Permanent'],'Vellmar is run by forty-one politicians.',
["Thirty-nine resigned by noon. The other two turned out to be quite good.",3,0,22],["Then they'll go on being governed as they are. I'd call that a curse.",15,-2,0],["Restrict it to weddings."]);
case_('wages','grov',"The skeletons have asked to be paid.",'Wage request: undead staff',['Headcount','600','Current wage','None'],'They have no pockets, no stomachs and no dependants. They only asked.',
["I gave them one coin each. They've been looking at it for hours. It's rather upsetting.",4,16,12,'hat'],["I told them no. They nodded. You could hear it down the whole corridor.",13,-10,0],["Pay them. Then introduce rent."]);
case_('siege','hork',"Week nine of the siege. They've stopped throwing things back.",'Siege extension: Castle Merrow',['Our food','2 days','Their food','Unknown'],'Smell of fresh bread reported from inside every morning.',
["Turns out there's a back door. They've been bringing the lads breakfast.",2,12,18,'wedding'],["Packed up and left. They'd planned a whole surrender. There was a cake. It's ruined their week.",14,4,0],["Continue. Brick up the back door."]);
case_('visits','orc',"Families would like to visit the dungeon at weekends.",'Policy change: visiting hours',['Requests','140','Current hours','None'],'Most of the requests are from in-laws.',
["Forty prisoners have asked for solitary, sir. Solitary's full.",16,0,0],["Told the in-laws no. Block two cheered. One of them hugged me.",1,-3,18],["Extend visiting hours to Monday."]);
case_('throne','burz',"Kevin's expensed an office chair. It's a throne.",'Expense claim: seating',['Amount','2,200 gold','Lumbar support','Yes'],'Approving this sets a precedent. Everyone\'s back hurts.',
["Now everyone's ordered one. There's nothing left for arrows. Their archers sent a card.",0,20,14],["He's sitting on the floor. He says it's fine. He's said it nine times.",13,-7,0],["There is one throne."]);
case_('bake','eric',"Some of us want to hold a bake sale for the orphans.",'Charity event: bake sale',['Orphans','112','Source of orphans','Us'],'Baking will be done by Hork\'s unit. No recipe has been submitted.',
["We raised four gold and put nine orphans off cake for life.",12,14,0],["No bake sale. So everyone just gave them money instead. Quite a lot of it.",0,-3,22,'plaque'],["Hold the sale. Charge the orphans."]);
case_('spikes','sweeps',"Spike pit three's gone blunt. Want it sharpened?",'Maintenance: spike pit three',['Last sharpened','Never','Bounced out','14'],'Adventurers have started queueing. They bring their kids.',
["All sharp. Queue's gone. There was a lot of crying about refunds.",15,2,0],["Left it blunt. There's a season pass now.",2,2,18],["Sharpen it. Keep the queue."]);
case_('love','murray',"Nine barrels of love potion. I thought we'd tip it in the elves' river.",'Field trial: love potion',['Target','Elven army','Quantity','Nine barrels'],'Our own drinking water comes from the same river. Downstream.',
["The two armies met in the middle. There's a gift list.",0,16,26,'hall'],["I've put it back in the cellar, with the rest. It gets quiet down there, you know.",12,-3,0],["Reverse it. Nine barrels of mild resentment."]);
case_('resign','grov',"An employee wishes to resign. He's alive. I have no form for that.",'Resignation: Colin, archery',['Notice given','Two weeks','Reason','Archery'],'Contract term: eternity, renewable.',
["He left by the front gate, waving. Forty people have asked me where the front gate is.",1,12,14],["I showed him his contract. He read as far as 'eternity' and went quiet.",14,-12,0],["Accept it. Rehire him posthumously."]);
case_('motto','kevin',"I've redone the company motto! 'Evil, but approachable.'",'Rebrand proposal',['Banners to reprint','1,200','Consultant fee','6,000 gold'],'The consultant is an elf.',
["People do keep approaching. One asked for directions. One wanted a jar opened.",1,3,18],["No, the old one's good. It's short. It just says 'Kneel.'",13,-5,0],["The motto is 'Kneel.' It has always been 'Kneel.'"]);
case_('horses','hork',"Lads stole the elves' horses. All two hundred. Can we keep them?",'Livestock acquisition',['Feed','300 gold a day','Stable space','40'],'The elves had left the gate open, and a note with feeding times.',
["The horses eat better than us. The elves come by Sundays to see how they're doing.",1,-10,14],["Took them back at four in the morning. All two hundred. Through the bedrooms.",15,10,0],["Keep the horses. Return the orcs.",16,-10]);
case_('permit','eric',"There's a young knight here to slay Kevin. He's filled in the form correctly.",'Dragon-slaying permit',['Applicant age','19','Weapon','Borrowed'],'Kevin says he\'d be "happy to chat."',
["They talked for three hours. The lad's got a mentor now. Kevin's thrilled.",1,8,18],["I told him he needs a second form. He's gone to look for it. There isn't one.",14,0,0],["Approve the knight. Then hire him."]);
case_('troll','burz',"The bridge troll wants to stop taking cash.",'Toll reform: north bridge',['Annual tolls','12,000 gold','New system','Vouchers'],'The troll eats anyone who can\'t pay.',
["Nobody can work the vouchers. There's a nine-mile queue. He's put on weight.",17,-2,0],["He's kept his cash box. He gives correct change. People have started bringing him scarves.",3,0,16],["No cash. No vouchers. No bridge."]);
case_('mirror','murray',"This mirror answers every question honestly. I'd like to sell them to the public.",'Product launch: honest mirror',['Price','30 gold','Most asked','"Am I the fairest?"'],'Mirror does not soften its answers.',
["We sold four hundred. The valley's very quiet today.",16,0,0],["Then I'll keep it. We've been talking. It says I should write to my sister.",1,4,15],["Install one in every cell."]);
case_('tunnel','orc',"Found an escape tunnel, sir. Lovely work. Shall we fill it in?",'Works order: fill tunnel',['Length','400 feet','Comes up in','The staff canteen'],'The tunnel is all that drains the east wing.',
["Filled it. East wing flooded. We've had to put everyone in the rooms with windows.",1,-4,18],["Left it. They came up in the canteen on fish day, sir. They've gone back.",15,3,0],["Leave it. Install a turnstile."]);
case_('haunt','grov',"The manor on Pell Hill is due a haunting. I have a very good widow.",'Haunting assignment: Pell Hill',['Household','A couple, one baby','Shift','Nightly'],'The widow raised seven children, and misses it.',
["She has the baby sleeping through. The couple have asked if she does weekends.",0,3,24],["I told her no. She's gone back in the cupboard. She had brought a rattle.",13,-7,0],["Send the poet."]);
case_('windows','burz',"I'm proposing a tax on windows. Every cottage, every window.",'Revenue proposal: window tax',['Revenue','20,000 gold','Exemptions','None'],'The cheapest way to avoid the tax is bricks.',
["They've bricked them all up. The whole county's dark. That's our actual mission statement.",20,3,0,'bottled'],["Fine. Let them have light. See how that looks on the report.",0,0,14],["Tax the bricks as well.",20]);
case_('candles','sweeps',"Down to six torches in the cells. I can do candles. Scented.",'Lighting: cell blocks',['Cost','30 gold','Scent','Lavender'],'Lavender is known to reduce screaming.',
["Screaming's down by a third. People are napping. It's lovely down there.",0,12,18],["Dark it is. Grov's walked into Kevin twice.",14,-6,0],["Candles. Scented like wet dog."]);
case_('layoff','kevin',"I have to let Murray go. Could you tell him? I'm not good at it.",'Staff reduction: Murray',['Reason','Costs','Length of service','Unclear'],'Murray\'s last dismissal also removed the building.',
["He took it well. There's a hole where the west wing was. But he took it well.",5,-16,4],["You're right. I'll keep him. I'll just stop paying him and see if he notices.",15,1,0],["Promote him. To the front line."]);
case_('treaty','hork',"Got a peace treaty in the post. It needs a signature.",'Treaty: four kingdoms',['Duration','Forever','Signatures so far','4'],'Clause nine: whoever signs last hosts the annual dinner. All four kings hate each other.',
["Four kings to dinner. They got as far as the soup. They're all at war now, just not with us.",18,2,0],["Sent it back. They've bonded over how rude it was. They're holidaying together.",0,0,22],["Sign it. In pencil."]);
case_('posy','eric',"There's a lost kid at the gate. I could walk her home.",'Lost property: one child',['Name','Posy','Age','6'],'Home is forty feet away. She can see it. She has asked about vacancies.',
["Walked her home. Her dad gave me a pie. I saved you a slice.",0,8,18,'reference'],["She said that's all right. She's in Kevin's chair now. She's restructured two departments.",15,3,0,'posy2'],["Does she have experience?"]);
case_('offer','burz',"Buy one curse, get one free. Ends at midnight.",'Promotion: curses',['Stock','3,000 curses','Condition','Expired'],'Two curses on the same person cancel out.',
["They've all been cursed twice. They've never felt better.",3,0,22],["Full price, one each. Miserable customers, excellent margins.",15,2,0],["Sell them in threes."]);
case_('monday','murray',"With this, Monday can last four days.",'Time spell: extended Monday',['Applies to','Everyone','Weekends','Unaffected'],'"Everyone" includes staff.',
["It's still Monday. It's been Monday since Thursday. The whole world wants to see a manager.",18,-22,0],["Just the one Monday, then. People clapped. I'd never seen them clap.",3,15,5],["Give the enemy Mondays. We'll keep Fridays.",14,8]);
case_('trip','orc',"There's a school trip here to see the dungeon, sir. Thirty children.",'Group booking: school trip',['Ticket price','2 gold','Gift shop','Proposed'],'Children will write an essay on what they\'d like to be.',
["Twenty-eight of them want to work here, sir. The other two want to manage it.",17,3,0],["They went to see the elves instead. They planted a wood.",0,0,20],["Admission is free. Charge them to leave."]);
case_('survey','grov',"The wellbeing survey has closed. Shall I share the results with staff?",'Staff wellbeing survey',['Responses','412','Most common word','"Help"'],'Respondents were promised anonymity. I have put the names in bold.',
["Everyone has now read what everyone thinks of everyone. The canteen is silent.",14,-16,0],["I've sealed it. They think we're hiding something awful. They haven't talked this much in years.",9,10,2],["Publish the names. Keep the results.",15]);
case_('pumpkins','hork',"We're out of boulders. The farm next door's offering pumpkins.",'Ammunition: catapults',['Quantity','2,000','Range','Excellent'],'The town we\'re attacking is starving.',
["They've had soup all week. They keep asking when we're attacking again.",0,6,24],["So we've just been standing there, pointing empty catapults at them. Nobody's slept in days.",15,2,0],["Boulders. Paint them as pumpkins."]);
case_('cake','kevin',"It's the Dark Lord's birthday. I got him a cake. Should I take it up?",'Catering: birthday cake',['Candles','1,100','Icing reads','"To a great boss"'],'Last year\'s cake is still in the tower. So is last year\'s baker.',
["He looked at it for a long time. Then he cut it into equal slices and gave nobody one.",14,-3,0],["I left it in the canteen. Oh, they're singing. They're singing to me. It's not even my birthday.",1,16,8],["There was to be a cake?",12,0]);

mail('soup','vil',"Good morning! We've brought you the soup. It's got your face on it.",'Gift: soup, one barrel',['From','The people of Oxley','Copied to','The Dark Lord'],'Accepting makes you patron of the festival.',
["Wonderful! There's a statue too. It's by the road, so nobody can miss it.",0,4,18],["Not hungry? But the children made the bowls. No, no. We'll tell them you're busy.",10,-4,4],["I have tried the soup. Burn the festival. Keep the recipe."]);
mail('reference','vil',"My Posy says you're the nice one. Could you put that in writing?",'Character reference',['Subject','You','To be read at','The spring fair'],'References are kept on file. Here.',
["Oh, that's lovely. I'll have it framed. I'll have several framed.",0,3,18],["She did say you'd say that. She says you're shy.",7,0,7],["I will write the reference."]);
mail('refund','burz',"Brookhaven's asking why nothing terrible has happened. They'd like a refund.",'Refund claim: Brookhaven',['Premiums paid','1,900 gold','Disasters supplied','0'],'Policy covers "impending doom." It doesn\'t say when.',
["They've spent it on a school. It has our logo on it.",0,0,16],["I said it's still coming. They went pale and paid for another year.",15,2,0],["Refund them. In disasters."]);
mail('dennis2','grov',"Dennis would like to discuss being dead. He feels it was handled badly.",'Grievance: Dennis',['Complaint','Tone of resurrection','Seeking','An apology'],'Dennis runs payroll. Payday is tomorrow.',
["He accepted it. He's paid everyone, to the penny. There was a small cheer.",8,12,3],["He says he understands. Everyone has been paid in turnips.",10,-14,0],["Kill him politely."]);
mail('swans2','sweeps',"Swans have taken the east tower. They've put up a flag.",'Territorial claim: swans',['Demands','Bread','Casualties','Rising'],'The east tower was rented to the elves\' ambassador.',
["We recognize the swans now. The ambassador's left. He left through a window.",15,-2,0],["Told them no. They're in the walls now. You can hear them thinking.",7,-12,0],["Give the swans the west tower. See what happens."]);
mail('plaque','rain',"I've come to thank you for the orphanage. I brought a plaque.",'Formal thanks',['From','Lady Raindew','Plaque','Marble, large'],'Plaque is visible from the Dark Lord\'s tower.',
["We'll put it over your door. Don't get up. Everyone will want to shake your hand.",0,4,18],["Of course. Then I'll hang it in the village, where more people will see it.",3,0,12],["Accept the plaque. Turn it to face the wall."]);
mail('wedding','hork',"Castle Merrow's invited the lads to a wedding. They've asked me to do a reading.",'Leave request: 200 orcs',['Occasion','Wedding','Gift','A battering ram'],'Hork has already written the reading.',
["I didn't cry. Everyone else cried. They're calling it off, the siege. All of it.",0,16,14],["I'll send our apologies. I'll just read it to the wall.",12,-10,0],["Attend. Bring the ram."]);
mail('cards','orc',"Seventeen thank-you cards for the knight, sir. They were sent care of you.",'Incoming post: 17 cards',['For','Sir Eric','Return address','Included'],'One of them is a drawing. You\'re in it.',
["He's pinned them up, sir. He says the one with you in it is the best likeness.",0,8,12],["Burned them, sir. The drawing took a while to catch.",13,-6,0],["Return address included, you say."]);
mail('hat','grov',"The skeletons have clubbed together. They've bought you a hat.",'Gift declaration: hat',['From','600 skeletons','Value','600 coins'],'It is not a good hat.',
["You wore it. They applauded. It was mostly clicking.",2,14,8],["I said it didn't fit. They took it back and looked at it again, for some time.",12,-10,0],["Wear the hat. Never mention it.",12,4]);
mail('hall','eric',"There's two hundred weddings Saturday, our lot and the elves. Can they use the great hall?",'Room booking: great hall',['Couples','200','Seating plan','Contested'],'Elven weddings last nine days.',
["Your table's next to the band. They've all named you as a witness.",0,14,16],["They've gone to the elves' hall. Our lot went with them. It's very quiet here.",9,-12,4],["Nine days? Allow it. Close the bar."]);
mail('bottled','burz',"Villagers are bottling the darkness and selling it. We're not getting a cut.",'Trademark complaint',['Product','"Local Dark"','Reviews','Excellent'],'The company owns the word "darkness."',
["We sued. We own it all now. It's twice the price and slightly less dark.",15,2,0],["So anyone can have it for free. It's never been so popular.",12,0,6],["Buy them. Then bottle them."]);
mail('posy2','kevin',"Posy's cancelled all my meetings. I've had lunch. Outside. Is she allowed to do that?",'Org chart amendment',['New title','Posy, Director','Reports to','Nobody'],'Raids are up a third since she arrived.',
["She's given me a sticker. It says 'trying.'",16,8,0],["She's gone home. She left a handover document. It's better than mine.",4,-8,4],["She has my old chair. See that she can reach the desk."]);
if(typeof module!=='undefined')module.exports={CASES,MAIL};
