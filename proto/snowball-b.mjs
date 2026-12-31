import{norm}from'./engine.mjs';
const other=r=>r==='A'?'B':'A';
const list=x=>x.length<2?x.join(''):x.slice(0,-1).join(', ')+' and '+x[x.length-1];
const NUM={zero:0,one:1,two:2,three:3,four:4,five:5,six:6};
const num=t=>Object.hasOwn(NUM,t)?NUM[t]:/^\d+$/.test(t)?+t:null;
const VALVE=['red','green','gold'];
const hole=(s,v)=>(((s.base+v.reduce((t,x,i)=>t+x*s.steps[i],0))%12)+12)%12||12;
const settings=()=>{const o=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)o.push([a,b,c]);return o};
// Trinkets: [name, description, noisy, woolly, red, round]
const TR=[['pompom','a round red woolly pompom with a bell in its middle',1,1,1,1],['party sock','a long red woolly sock with a jingling toe',1,1,1,0],['knitted sprout','a round green knitted sprout that jingles',1,1,0,1],['caterpillar','a long green knitted caterpillar with bells for feet',1,1,0,0],
 ['sleigh bell','a round red tin bell, very ding-y',1,0,1,1],['rattle','a long red wooden rattle',1,0,1,0],['pea tin','a round green tin of dried peas that goes shakka-shakka',1,0,0,1],['whistle','a long green tin whistle that toots in any draught',1,0,0,0],
 ['wool ball','a round ball of red wool, perfectly quiet',0,1,1,1],['scarf','a long red woolly scarf, perfectly quiet',0,1,1,0],['green bobble','a round green woolly bobble, perfectly quiet',0,1,0,1],['legwarmer','one long green woolly legwarmer, perfectly quiet',0,1,0,0],
 ['marble','a round red glass marble, perfectly quiet',0,0,1,1],['candle','a long red wax candle, perfectly quiet',0,0,1,0],['big button','a round green wooden button, perfectly quiet',0,0,0,1],['pencil','a long green pencil, perfectly quiet',0,0,0,0]];
const PROP=[['quiet things','noisy things'],['hard things','woolly things'],['green things','red things'],['long things','round things']];
const RULES=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)for(const v of[0,1])for(const w of[0,1])RULES.push([i,v,j,w]);
const likes=(R,t)=>(TR[t][2+R[0]]===R[1])+(TR[t][2+R[2]]===R[3]);
const good=(R,ts)=>ts.filter(t=>likes(R,t)===1);
const COL='abcdef';const sq=p=>COL[p[0]].toUpperCase()+(p[1]+1);const dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const TUN=['pantry','bathtub','nursery'];
const PAR=['drum','kite','sled','teapot','robot','puzzle','globe'];
const triples=()=>{const o=[];for(let a=0;a<7;a++)for(let b=a+1;b<7;b++)for(let c=b+1;c<7;c++)o.push([a,b,c]);return o};
const FOOD=['carrot','apple','pie','moss cake'];
const say=(w,n)=>w+('-'+w.slice(-2)).repeat(n-1);
const DEER=['Dasher','Comet','Vixen'];
const CREW=['Otto','Plum','Quill','Rufus','Sable','Tansy'];
const peek=(o,h)=>{let m=0;const v=[];for(const i of o)if(h[i]>m){m=h[i];v.push(i)}return v};
const perms=x=>x.length<2?[x]:x.flatMap((y,i)=>perms([...x.slice(0,i),...x.slice(i+1)]).map(z=>[y,...z]));
const ALL=perms([0,1,2,3,4,5]);
const crewOK=(s,o)=>peek(o,s.h)+''===s.wantA+''&&peek([...o].reverse(),s.h)+''===s.wantB+'';
const heads=v=>v.map(i=>CREW[i]).join(', then ');
const crewView=(s,o,r)=>heads(peek(r==='A'?o:[...o].reverse(),s.h));
const HT=['','rooftop','treetop','steeple','cloud'];
export default{
 id:'snowball-b',title:"Snowball's Room: Burrow and Workshop",
 roles:{A:{name:'SNOWBALL, a very small fuzzy bunny',intro:'You are SNOWBALL, a very small, very fuzzy white bunny. It is Christmas Eve. Something went WHUMP on top of your burrow, and now the front door will not open and it is dark as a boot in here. The only way out is a parcel chute in the wall, and there is a voice in it.'},
  B:{name:'THE APPRENTICE ELF, three days into the job',intro:'You are the newest elf in Santa\'s workshop: three days in, hat too big. Everyone else has gone home, and you were told "touch nothing". Then the parcel chute coughed and a small voice said, "Hello? I am a bunny and I am stuck."'}},
 outro:'The last present lands on the last doorstep as the sun comes up. Santa is waiting at the finish with cocoa and a very red face. One parcel is left in the sack, and its tag reads: "For Snowball, and for whoever came to help." Inside is a single scarf, exactly long enough for two.',
 setup(r){
  const base=r.int(0,11),steps=r.shuffle([1,3,5]);const t0={base,steps};let drops=[];
  {const all=r.shuffle(settings().filter(v=>v.filter(x=>x).length>=2));const h0=hole(t0,[0,0,0]);for(const v of all){const h=hole(t0,v);if(h!==h0&&!drops.includes(h))drops.push(h);if(drops.length===2)break}}
  let toll;for(let n=0;n<4000;n++){const R=r.pick(RULES),p=r.shuffle(TR.map((_,i)=>i)),test=p.slice(0,8),pay=p.slice(8,13),g=good(R,pay);if(g.length<2||g.length>3)continue;
   const fits=RULES.filter(Q=>test.every(t=>likes(Q,t)===likes(R,t)));if(fits.every(Q=>good(Q,pay)+''===g+'')){toll={R,test,pay};break}}
  toll??={R:[0,1,1,1],test:[0,4,8,12,3,7,11,15],pay:[1,5,9,13,2]};
  const cells=[];for(let x=0;x<6;x++)for(let y=0;y<6;y++)cells.push([x,y]);
  let echo;for(let n=0;n<4000;n++){const p=r.sample(cells,4),ends=p.slice(0,3),at=p[3];if(ends.some(e=>dist(e,at)<2))continue;
   const c=cells.filter(q=>ends.every(e=>dist(e,q)===dist(e,at)));if(c.length<2||c.length>3)continue;
   const t=c.filter(q=>q+''!==at+''),extra=r.sample(cells.filter(q=>!c.some(z=>z+''===q+'')&&!ends.some(z=>z+''===q+'')),5);echo={ends,at,trees:r.shuffle([...t,...extra])};break}
  echo??={ends:[[0,0],[5,0],[0,5]],at:[3,2],trees:[[1,1],[4,4],[5,5]]};
  let wt,goal;for(let n=0;n<4000;n++){wt=r.sample([2,3,4,5,6,7,8,9,10,11,12,13,14],7);goal=r.pick(triples());const T=goal.reduce((t,i)=>t+wt[i],0);if(triples().filter(q=>q.reduce((t,i)=>t+wt[i],0)===T).length===1)break;goal=null}
  if(!goal){wt=[2,3,4,5,6,7,14];goal=[4,5,6]}
  const w=r.sample(['tolo','fena','sumi','rubi','mepa','zino','kavu'],4),want=r.pick(['mib','hup','vosh']),not=r.pick(['gub','nok','zazz']);
  const f=r.shuffle([0,1,2,3]),q=r.shuffle([0,1,2,3]);const n=[r.int(2,4),r.int(2,3),r.int(2,4)];
  const deer={w,want,not,book:f,ask:[{food:q[0],n:n[0]},{food:q[1],n:n[1],no:q[2]},{food:q[2],n:n[2],no:q[3],noN:r.pick([1,2,3].filter(x=>x!==n[2]))}]};
  let crew;for(let k=0;k<300;k++){const h=r.shuffle([1,2,3,4,5,6]),o=r.pick(ALL);const a=peek(o,h),b=peek([...o].reverse(),h);if(a.length<2||b.length<2||a.length+b.length<6)continue;
   const s={h,wantA:a,wantB:b};if(ALL.filter(x=>crewOK(s,x)).length>30)continue;const start=r.shuffle([0,1,2,3,4,5]);if(peek(start,h)+''===a+''||peek([...start].reverse(),h)+''===b+'')continue;crew={...s,goal:o,start};break}
  crew??={h:[1,2,3,4,5,6],wantA:[1,3,5],wantB:[0,2,4,5],goal:[1,3,5,4,2,0],start:[5,4,3,2,1,0]};
  const gates=[[3,2]];while(gates.length<6){const p=gates[gates.length-1];gates.push([r.pick([1,2,3,4,5].filter(x=>x!==p[0])),r.pick([1,2,3,4].filter(x=>x!==p[1]))])}
  return{base,steps,drops,toll,echo,wt,goal,deer,crew,gates}},
 stages:[
 {id:'chute',combos:64,gives:['lit lantern'],
  note3d:'Twelve pipe mouths ring the round burrow. Snowball has to spin about in the dark to see which one glows and spits; the elf\'s valves visibly swing a pipe they cannot follow.',
  view:{A:c=>`It is dark. Twelve chute holes ring the round wall of your burrow, numbered like a clock. ${c.st.k?`The lantern is safe. Now you need the match, and only the hole at ${c.s.drops[1]} o'clock has a dry shelf under it.`:`Anything fragile would smash, except under the hole at ${c.s.drops[0]} o'clock, where you keep your moss.`}`,
   B:c=>`The parcel chute has three valves, red, green and gold, and a very old pipe that wanders off under the snow. ${c.st.k?'One match is':'One lantern, wrapped in mittens, is'} ready to go. You cannot see where the pipe comes out.`},
  things:{A:{'clock wall':'Holes 1 to 12, in a circle, like a clock that eats parcels. Next to 12 comes 1 again. Anything that misses its landing rolls back down the return pipe, unharmed but embarrassed.'},B:{'brass plate':'"PIPE SWIVEL. Each valve has notches 0, 1, 2, 3. Every notch swings the pipe onward by the same amount, but each valve has its own amount. Round and round it goes."'}},
  verbs:{B:{send:{usage:'send <red> <green> <gold>   (a notch from 0 to 3 for each valve), e.g. send 0 0 0',do(a,c){const v=a.split(' ').map(num).filter(x=>x!==null);if(v.length!==3||v.some(x=>x>3))return'Set three valves, each from 0 to 3: red, green, gold.';
   const h=hole(c.s,v),k=c.st.k||0,what=k?'match':'lantern';
   if(h!==c.s.drops[k]){c.tell('A',`FOOMP! The ${what} pops out of the ${h} o'clock hole, misses everything soft, and rolls away down the return pipe.`);return c.wrong(`Whoosh. Clatter. A moment later the ${what} rolls back to you, undamaged. Only Snowball saw where it came out.`)}
   if(!k){c.st.k=1;c.tell('A',`FOOMP! The lantern flies out at ${h} o'clock and lands in the moss. Now for something to light it: the dry shelf is at ${c.s.drops[1]} o'clock.`);return'Whoosh. Soft flump. A tiny cheer comes up the pipe! Now send the match. It needs to land somewhere different.'}
   return c.solve('Whoosh. Tick. Fffft! A warm glow shines up the pipe. The lantern is lit.','The match lands on the shelf. Fffft! You have a LIT LANTERN and, it turns out, a great deal of clutter.')}}}},
  hints:['Only Snowball sees where things land. Try 0 0 0 first, then change one valve at a time.','Each notch of a valve moves the exit on by a fixed number of hours. Find the three amounts, then add them up, wrapping past 12.',c=>'send '+settings().find(v=>hole(c.s,v)===c.s.drops[c.st.k||0]).join(' ')],
  solution:s=>s.drops.map(d=>['B','send '+settings().find(v=>hole(s,v)===d).join(' ')])},
 {id:'toll',after:['chute'],needs:['lit lantern'],gives:['snow shovel'],combos:31,
  note3d:'Trinkets are picked up, turned and shaken in the lantern light to find hidden bells and textures; the toll machine\'s huge brass face reacts on the elf\'s side.',
  view:{A:'By lantern light you can see your shelf of trinkets, and your five best treasures. In the wall is a brass slot marked TOLL.',B:'Behind the chute, a big brass face wakes up: the Toll Machine. It is holding a snow shovel and will not let go until it has been paid.'},
  things:{A:{'trinket shelf':c=>'Eight bits and bobs you can happily lose (and have spares of): '+c.s.toll.test.map(t=>`${TR[t][0]} (${TR[t][1]})`).join('; ')+'.','treasure cushion':c=>'Your five best things: '+c.s.toll.pay.map(t=>`${TR[t][0]} (${TR[t][1]})`).join('; ')+'. A label on the slot says: "Payment: every treasure I would enjoy, and none that I would not."'},
   B:{'brass face':'It licks its lips. The maker\'s plate says: "This machine loves exactly TWO kinds of thing. Feed it something of one kind: a grin. Something that is both kinds at once: too rich, tummy ache. Neither: a yawn. Pay it only in grins."'}},
  verbs:{A:{feed:{usage:'feed <trinket from the shelf>   (a free taste, as many as you like)',do(a,c){const T=c.s.toll,f=x=>x.find(t=>norm(TR[t][0])===a.replace(/^the /,''));const t=f(T.test);if(t===undefined)return f(T.pay)!==undefined?'Not a treasure! Those are for the real payment.':'That is not on the shelf.';
    const k=likes(T.R,t);c.tell('B',`The machine chews a ${TR[t][0]}. ${['It YAWNS.','It GRINS from ear to ear.','It clutches its tummy and GROANS. Too rich!'][k]}`);return`GLOMP. The ${TR[t][0]} is gone. You hear chewing, but the face is on the elf's side.`}},
   pay:{usage:'pay <treasures, separated by spaces>   (all at once)',do(a,c){const T=c.s.toll,ch=T.pay.filter(t=>(' '+a+' ').includes(' '+norm(TR[t][0])+' '));if(!ch.length)return'Name one or more of the five treasures on the cushion.';
    const g=good(T.R,T.pay);if(ch+''===g+'')return c.solve('GLOMP. GLOMP. A deep, happy burp shakes the burrow. The machine lets go of something with a clang.','The brass face beams, burps, and drops the SNOW SHOVEL at your feet.');
    const ok=ch.filter(t=>g.includes(t)).length;c.tell('B',`The machine tastes the payment and hands it back. ${ok} of those ${ch.length} made it grin.${ok===ch.length?' It is still hungry for more.':''}`);return c.wrong('The treasures come sliding back, slightly damp. The elf saw what the face did.')}}}},
  hints:['Feed it things that differ in only one way, and compare the faces.','It loves two kinds out of: noisy or quiet, woolly or hard, red or green, round or long. A groan means the thing has both; a yawn means it has neither.',c=>{const T=c.s.toll;return`It loves ${PROP[T.R[0]][T.R[1]]} and ${PROP[T.R[2]][T.R[3]]}. pay ${good(T.R,T.pay).map(t=>TR[t][0]).join(' ')}`}],
  solution:s=>[['A','feed '+TR[s.toll.test[0]][0]],['A','pay '+good(s.toll.R,s.toll.pay).map(t=>TR[t][0]).join(' ')]]},
 {id:'echo',after:['toll'],needs:['snow shovel'],gives:['coil of rope'],combos:36,
  note3d:'A thump sends a visible ripple through a cut-away of the snow on Snowball\'s side; the elf stands on the wide white field above, with only sound and trees to go on.',
  view:{A:'Whatever went WHUMP is still up there, somewhere in the snowfield over your burrow. Three of your tunnels run out beneath it, and a good thump at a tunnel end makes the buried thing hum.',B:'You step out with the shovel. The snowfield is six squares by six and perfectly smooth. You have an ear trumpet, and too much field to dig all of it.'},
  things:{A:{'tunnel map':c=>'The field above is a grid, columns A to F and rows 1 to 6. '+TUN.map((t,i)=>`The ${t} tunnel ends under ${sq(c.s.echo.ends[i])}`).join('. ')+'. Grandma\'s note: "Sound in snow goes along rows and columns, never cutting corners."'},
   B:{'ear trumpet':'It counts echoes in boings. Engraved: "One boing for each square the sound travels to the buried thing, and always one extra boing, because I like the sound of my own voice."','snowfield':c=>'Columns A to F, rows 1 to 6. Big fir trees grow on '+list(c.s.echo.trees.map(sq))+', so nothing could be buried on those squares.'}},
  verbs:{A:{thump:{usage:'thump pantry | thump bathtub | thump nursery',do(a,c){const i=TUN.findIndex(t=>a.includes(t));if(i<0)return'Which tunnel: pantry, bathtub or nursery?';const n=dist(c.s.echo.ends[i],c.s.echo.at)+1;c.tell('B',`A thump under the snow, and the ear trumpet goes: ${Array(n).fill('boing').join(' ')}. (${n})`);return`Thump thump! The ${TUN[i]} tunnel shivers. Something out there hums back, but only the elf's trumpet can count it.`}}},
   B:{dig:{usage:'dig <square>, e.g. dig A1',do(a,c){const m=a.replace(/ /g,'').match(/^([a-f])([1-6])$/);if(!m)return'Pick a square: a letter A to F and a number 1 to 6.';const p=[COL.indexOf(m[1]),+m[2]-1],E=c.s.echo;
    if(p+''===E.at+'')return c.solve('CLONK. Red paint. Gold runners. You have dug up SANTA\'S SLEIGH, sack and all, parked exactly on top of a bunny\'s front door. A note is pinned to the seat: "Skidded. Bumped head. Gone to find help. If you can drive, PLEASE DO. S.C." There is a COIL OF ROPE under the seat.','CLONK! Snow falls on your nose. The elf has gone very quiet. The thing on your front door is SANTA\'S SLEIGH, and Santa is not in it.');
    if(E.trees.some(t=>t+''===p+''))return'There is a fir tree there. It would like you to stop.';
    const n=E.ends.filter(e=>dist(e,p)===dist(e,E.at)).length;return c.wrong(`Snow, snow and a frozen sprout. You put it all back. This square would fit ${n} of the 3 tunnels' echoes.`)}}}},
  hints:['Each tunnel gives you a distance, not a direction. You need all three.','Take one off the boings. Count that many squares from the tunnel end, along rows and columns only. One treeless square fits all three.',c=>'dig '+sq(c.s.echo.at)],
  solution:s=>[...TUN.map(t=>['A','thump '+t]),['B','dig '+sq(s.echo.at)]]},
 {id:'lift',after:['echo'],needs:['coil of rope'],gives:['bag of snacks'],combos:35,
  note3d:'A real pulley over a deep shaft: Snowball rides the bucket and watches the lip of the hole rise and sink past; the elf sees only a rope vanishing into the dark.',
  view:{A:'The sleigh is too heavy to shift, so you are leaving by the chimney. You sit in a bucket on a rope. On the shaft wall beside you are painted paw marks, with a gold line labelled LEVEL. You are holding the brake.',B:'You loop the rope over the sleigh rail. Snowball\'s bucket is on one end, down the chimney. On the other is a net for a counterweight, and the sack has seven parcels in it.'},
  things:{A:{'painted paw marks':c=>c.st.load?mark(c):'With nothing in the net, your bucket sits firmly on the floor.'},B:{'seven parcels':'A '+PAR.join(', a ')+'. None of them says what it weighs. The net has three hooks, and a tag: "HANG ONE PARCEL ON EVERY HOOK OR I TWIST."'}},
  verbs:{B:{load:{usage:'load <three parcels>, e.g. load drum kite sled',do(a,c){const ch=PAR.map((p,i)=>i).filter(i=>a.split(' ').includes(PAR[i]));if(ch.length!==3)return'The net twists itself in a knot. It wants exactly three different parcels.';c.st.load=ch;c.tell('A','The rope creaks. '+mark(c));return`You hang up the ${list(ch.map(i=>PAR[i]))}. The rope slides, then stops. You cannot see the bucket from up here.`}}},
   A:{release:{usage:'release   (let go of the brake; only safe when you are exactly level)',do(a,c){if(!c.st.load)return'There is nothing in the net. You would go nowhere, with style.';const d=weigh(c);if(!d)return c.solve('You let go. Up, up, up you float, light as a snowflake, and pop out of the chimney into the arms of a very surprised elf. You are smaller than its hat. In the seat you find a BAG OF SNACKS.','A pair of ears rises out of the chimney, then all the rest of Snowball. You are finally in the same place! Snowball has already found the BAG OF SNACKS.');
    c.tell('B',d>0?'WHOOSH, bonk. The net dropped too fast. "Too heavy!" says the chimney.':'Bump. The net shot up. "Too light!" says the chimney.');return c.wrong(d>0?'You shoot up, bonk your ears on a beam and bob back down.':'You sink to the floor with a bump.')}}}},
  hints:['Snowball sees how far off the balance is. The elf decides what changes.','Swap one parcel at a time. How far the bucket moves is the difference between those two parcels, so you can work out the right three.',c=>'load '+c.s.goal.map(i=>PAR[i]).join(' ')+', then release'],
  solution:s=>[['B','load '+s.goal.map(i=>PAR[i]).join(' ')],['A','release']]},
 {id:'deer',after:['lift'],needs:['bag of snacks'],gives:['reindeer team'],combos:4096,
  note3d:'Three big reindeer loom over tiny Snowball on the hill; count, pose and ear flicks animate each request, and offered food is held up to their noses.',
  view:{A:c=>`Three reindeer are sulking on the hill, a hop away from the sleigh. Bunny ears can hear them mutter, though it is all Reindeer to you. Still hungry: ${DEER.filter((_,i)=>!(c.st.fed||[]).includes(i)).join(', ')}.`,B:'The harness is empty, and the reindeer only talk to animals. But the glovebox has a phrasebook in it.'},
  things:{A:Object.fromEntries(DEER.map((d,i)=>[d,c=>{const D=c.s.deer,q=D.ask[i];return`${d} ${['stamps','sighs','smirks'][i]} and says: "${i===0?`${say(D.w[q.food],q.n)} ${D.want}`:i===1?`${D.w[q.no]} ${D.not}, ${say(D.w[q.food],q.n)} ${D.want}`:`${say(D.w[q.no],q.noN)} ${D.want}, ${say(D.w[q.food],q.n)} ${D.not}`}."`}])),
   B:{'phrasebook':c=>{const{w,want,not,book:f}=c.s.deer;return`"REINDEER FOR BEGINNERS. ${w[f[0]]} ${want}: One ${FOOD[f[0]]}, please. / ${say(w[f[1]],3)} ${want}: Three ${FOOD[f[1]]}s, please. / ${w[f[2]]} ${not}, ${w[f[3]]} ${want}: No ${FOOD[f[2]]}! One ${FOOD[f[3]]}, please. WARNING: Vixen is contrary. When she says yes she means no, and when she says no she means yes."`}}},
  verbs:{A:{offer:{usage:'offer <reindeer> <how many> <carrot | apple | pie | moss cake>, e.g. offer Dasher 1 pie',do(a,c){const i=DEER.findIndex(d=>a.includes(norm(d))),n=a.split(' ').map(num).find(x=>x!==null),f=FOOD.findIndex(x=>a.includes(x.split(' ')[0]));if(i<0||n===undefined||f<0)return'Say who, how many, and which food.';c.st.fed??=[];if(c.st.fed.includes(i))return`${DEER[i]} is already full, and smug about it.`;const q=c.s.deer.ask[i];
    if(f!==q.food)return c.wrong(`${DEER[i]} looks at the ${FOOD[f]}, then at you, then at the sky. Wrong snack entirely.`);if(n!==q.n)return c.wrong(`${DEER[i]} likes the look of that, but taps a hoof. Right snack, wrong number.`);
    c.st.fed.push(i);if(c.st.fed.length===3)return c.solve(`${DEER[i]} munches, bows and trots into the harness with the others. You have a REINDEER TEAM.`,'Three reindeer clip themselves into the harness, licking their lips. You have a REINDEER TEAM.');c.tell('B',`${DEER[i]} munches happily and trots over to the harness.`);return`${DEER[i]} munches happily and trots over to the harness.`}}}},
  hints:['Spell out exactly what each reindeer says. Compare its words with the phrasebook, bit by bit.','The end of a food word repeats once for each extra one. The last word is yes or no. Everything Vixen says is backwards.',c=>c.s.deer.ask.map((q,i)=>`offer ${DEER[i]} ${q.n} ${FOOD[q.food]}`).join('; ')],
  solution:s=>s.deer.ask.map((q,i)=>['A',`offer ${DEER[i]} ${q.n} ${FOOD[q.food]}`])},
 {id:'crew',after:['lift'],gives:['launch permit'],combos:24,
  note3d:'Pure sightlines: a line of nutcrackers of different heights, seen end-on by each player from opposite ends, so tall ones truly block the ones behind.',
  view:{A:c=>`Six nutcrackers with lamps stand in a single line down the runway: ${CREW.join(', ')}, in some order. You stand at the north end, looking straight along the line. ${sees(c,'A')}`,B:c=>`Six nutcrackers with lamps stand in a single line down the runway: ${CREW.join(', ')}, in some order. You stand at the south end, looking straight along the line. ${sees(c,'B')}`},
  things:{A:{'north signpost':c=>`"CLEAR FOR TAKE-OFF when, from THIS end, nearest first, you can see exactly: ${heads(c.s.crew.wantA)}. The south end has its own sign."`},B:{'south signpost':c=>`"CLEAR FOR TAKE-OFF when, from THIS end, nearest first, you can see exactly: ${heads(c.s.crew.wantB)}. The north end has its own sign."`}},
  verbs:Object.fromEntries(['A','B'].map(r=>[r,{swap:{usage:'swap <name> <name>   (those two nutcrackers change places; either of you can call it)',do(a,c){const x=CREW.map((n,i)=>i).filter(i=>a.split(' ').includes(norm(CREW[i])));if(x.length!==2)return'Name two different nutcrackers.';const o=c.st.o??=[...c.s.crew.start],i=o.indexOf(x[0]),j=o.indexOf(x[1]);[o[i],o[j]]=[o[j],o[i]];
    if(crewOK(c.s.crew,o))return c.solve('Click, click, stamp! Both signs light up green. A nutcracker salutes and hands over a LAUNCH PERMIT.');
    c.tell(other(r),`${CREW[x[0]]} and ${CREW[x[1]]} march past each other and swap places. ${sees(c,other(r))}`);return`${CREW[x[0]]} and ${CREW[x[1]]} swap places. ${sees(c,r)}`}}}])),
  hints:['You are looking down the same line from opposite ends. Why can you not see all six?','A tall one hides every shorter one behind it. The tallest is last on both signs, so it goes between the two groups. Anyone on neither sign must hide behind somebody taller.',c=>'One order that works, north to south: '+c.s.crew.goal.map(i=>CREW[i]).join(', ')],
  solution:(s,st)=>{const o=[...(st.o||s.crew.start)],m=[];s.crew.goal.forEach((g,i)=>{if(o[i]!==g){m.push([i%2?'A':'B',`swap ${CREW[o[i]]} ${CREW[g]}`]);const j=o.indexOf(g);[o[i],o[j]]=[o[j],o[i]]}});return m}},
 {id:'flight',after:['deer','crew'],needs:['reindeer team','launch permit'],combos:160000,
  note3d:'A real flight through glowing rings: Snowball leans over the side for heights, the elf reads lanes from the high seat, and the heavy sleigh visibly swings a beat late.',
  view:{A:c=>{fl(c);return`The sleigh is airborne! You have the side reins, which steer left and right (lanes 1 to 5). But you are so low in the seat that all you can judge is HEIGHT. ${ahead(c,'A')}`},B:c=>{fl(c);return`The sleigh is airborne! You have the lift reins, which set the height (1 rooftop, 2 treetop, 3 steeple, 4 cloud). But your hat has slipped, and all you can judge is LANES. ${ahead(c,'B')}`}},
  things:{A:{'side reins':'Stitched into the leather: "She is a big old sleigh. Be patient with her."'},B:{'lift reins':'Stitched into the leather: "Think ahead, dear. S.C."'}},
  verbs:{A:{steer:{usage:'steer <lane 1-5>   (nothing happens until you have both pulled)',do(a,c){const n=num(a.replace('lane ',''));return n>=1&&n<=5?pull(c,'A',n):'Pick a lane from 1 to 5.'}}},B:{climb:{usage:'climb <height 1-4>   (nothing happens until you have both pulled)',do(a,c){const w=HT.indexOf(a),n=w>0?w:num(a.replace('height ',''));return n>=1&&n<=4?pull(c,'B',n):'Pick a height from 1 (rooftop) to 4 (cloud).'}}}},
  hints:['Each of you sees what the other one needs. After a pull, notice WHERE the sleigh was when it reached the star ring.','The sleigh answers one ring late. While you fly through one ring, pull for the ring AFTER it.',c=>'Lane and height to pull at each ring, from the first: '+c.s.gates.slice(1,5).map(g=>`lane ${g[0]}, height ${g[1]}`).join('; ')+'; at the last ring, pull anything.'],
  solution:s=>s.gates.slice(1).flatMap(g=>[['A','steer '+g[0]],['B','climb '+g[1]]])}
 ]};
function weigh(c){return c.st.load.reduce((t,i)=>t+c.s.wt[i],0)-c.s.goal.reduce((t,i)=>t+c.s.wt[i],0)}
function mark(c){const d=weigh(c);return d?`Your bucket hangs ${Math.abs(d)} paw mark${Math.abs(d)>1?'s':''} ${d>0?'ABOVE':'BELOW'} the gold line.`:'Your bucket hangs EXACTLY on the gold line!'}
function sees(c,r){c.st.o??=[...c.s.crew.start];return`Nearest first, you can see: ${crewView(c.s.crew,c.st.o,r)}.`}
function fl(c){c.st.t??=0;c.st.pos??=[...c.s.gates[0]]}
function ahead(c,r){const k=r==='A'?1:0,f=g=>k?`height ${g[1]} (${HT[g[1]]})`:`lane ${g[0]}`,t=c.st.t;return`Star ring ${t+1} of 5 is right in front, at ${f(c.s.gates[t])}. ${t<4?`Beyond it, ring ${t+2} is at ${f(c.s.gates[t+1])}.`:'Beyond it is only sunrise.'}`}
function pull(c,r,n){fl(c);const st=c.st,o=other(r);st[r]=n;if(!st[o]){c.tell(o,'Your partner has pulled their reins and is holding tight. Your turn to pull.');return'You pull and hold. The sleigh waits for the other reins.'}
 const g=c.s.gates[st.t],p=st.pos,cmd=[st.A,st.B],at=`lane ${p[0]}, height ${p[1]}`;st.A=st.B=0;
 if(p+''===g+''){st.t++;st.pos=cmd;if(st.t===5)return c.solve('TING! Straight through the last ring. The whole sky lights up, and every present floats down to its own chimney.');
  const m=`TING! You fly through ring ${st.t} at ${at}. Only then does the sleigh swing round to lane ${cmd[0]}, height ${cmd[1]}. `;c.tell(o,m+ahead(c,o));return m+ahead(c,r)}
 const m=`FLUMP. The sleigh reached ring ${st.t+1} still at ${at}, and missed. Only afterwards did it drift over to lane ${cmd[0]}, height ${cmd[1]}. You bounce off a soft cloud and circle back to the first ring, cruising at lane ${c.s.gates[0][0]}, height ${c.s.gates[0][1]}. The rings have not moved. `;
 st.t=0;st.pos=[...c.s.gates[0]];c.tell(o,m+ahead(c,o));return c.wrong(m+ahead(c,r))}
