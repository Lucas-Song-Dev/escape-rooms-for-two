import{norm}from'./engine.mjs';
const other=r=>r==='A'?'B':'A';
const list=x=>x.length<2?x.join(''):x.slice(0,-1).join(', ')+' and '+x[x.length-1];
const NUM={zero:0,one:1,two:2,three:3,four:4,five:5};
const HOOK=['window','bookshelf','armchair','fireplace','piano','coat stand','clock','kitchen door'];
const LANE=['Baker Lane','Goose Lane','Candle Lane','Button Lane','Pudding Lane','Mitten Lane','Fiddle Lane','Owl Lane'];
const HIGH=['high','middle','low'],FAR=['the near end','halfway along','the far end'];
const SLEEP=['a night-shift baker','an elderly owl','a hedgehog in a nightcap'];
const ANI=['goose','deer','mouse','cat','postman'],PRINT=['a webbed triangle','a split hoof','tiny dots with a thin tail line dragged through them','a round pad with four toes','a long boot with a heel'];
const PLACE=['stile','well','bridge','signpost','pond'];
const SEA=['spring','summer','autumn','winter'];
const PLOT=['well plot','gate plot','barrow plot','hive plot','statue plot','bench plot','hedge plot','pond plot'];
const SEED=['beanstalk','plum tree','fir tree','sunflower'];
const COL='abcde';const sq=p=>COL[p[0]].toUpperCase()+(p[1]+1);
function trace(m,row){let x=0,y=row,dx=1,dy=0;const cells=[],hits=[];while(x>=0&&x<5&&y>=0&&y<5){cells.push([x,y]);const k=m.findIndex(q=>q.x===x&&q.y===y);if(k>=0){hits.push(k);[dx,dy]=m[k].o==='/'?[-dy,-dx]:[dy,dx]}x+=dx;y+=dy}
  return{cells,hits,exit:x<0?`left side, row ${y+1}`:x>4?`right side, row ${y+1}`:y<0?`top side, column ${COL[x].toUpperCase()}`:`bottom side, column ${COL[x].toUpperCase()}`}}
const withBits=(m,b)=>m.map((q,i)=>({...q,o:b>>i&1?'/':'\\'}));const bits=m=>m.reduce((t,q,i)=>t+(q.o==='/'?1<<i:0),0);
const lit=(M,m,row)=>{const t=trace(m,row);return t.exit===M.nest&&!t.cells.some(c=>M.owls.some(o=>o+''===c+''))};
const flips=n=>{let k=0;for(;n;n>>=1)k+=n&1;return k};
function best(M,cur){let b=null;const c=bits(cur);for(let i=0;i<64;i++)for(let r=0;r<5;r++)if(lit(M,withBits(cur,i),r)){const f=flips(i^c);if(!b||f<b.f)b={f,row:r,turn:cur.filter((_,k)=>(i^c)>>k&1)}}return b}
const WOOL=['red','white','green'];
const below=(s,a,b)=>a===b?s.same[a]:3-a-b;
const next=(s,row)=>row.slice(1).map((x,i)=>below(s,row[i],x));
const wool=row=>row.map(i=>WOOL[i]).join(' ');
const PIC=['star','bell','holly','candle','snowflake','robin'];
// faces: 0 front(middle) 1 up(top arm) 2 left 3 right 4 down(bottom arm) 5 back(far end)
const corner=(x,y,z)=>{const X=x>0?3:2,Y=y>0?1:4,Z=z>0?0:5;return x*y*z>0?[Y,X,Z]:[Y,Z,X]};
const spin=(a,k)=>[...a.slice(k),...a.slice(0,k)];
const boxAns=s=>[2,3,4,5].map(i=>PIC[s.pic[i]]);
export default{
 id:'snowball-c',title:"Snowball's Room: The Advent Calendar",
 roles:{A:{name:'SNOWBALL, a fuzzy bunny',intro:'You are SNOWBALL, a very small, very fuzzy white bunny. You and your best friend Ginger live in a cosy room with an advent calendar as big as a wall. Tonight its lights have gone out, door by door, and door 24 is stuck fast. No door 24, no Christmas. You are too fluffy for the narrow doors, but you are the only one who may go in the snowy ones.'},
  B:{name:'GINGER, a gingerbread person baked this morning',intro:'You are GINGER, a gingerbread person, baked this morning and already full of opinions. You and your best friend Snowball live in a cosy room with an advent calendar as big as a wall. Tonight its lights have gone out, and door 24 is stuck fast. You are flat enough to slip through the narrow doors, but one snowflake makes you soggy, so the snowy ones are Snowball\'s.'}},
 outro:'The star settles, every little door swings open, and music comes out of all twenty-four at once. Nibbin the mouse stands in the glow in a new scarf with a lantern of his own. "Is it always this bright?" he whispers. "Only when you come too," says Snowball. Far above, somebody enormous gently closes door 24 and says goodnight.',
 setup(r){
  const lanes=r.shuffle(LANE.map((_,i)=>i)),turn=r.int(1,7);const t1=[r.int(0,7),r.int(0,2)],t2=[(t1[0]+r.int(2,6))%8,r.pick([0,1,2].filter(x=>x!==t1[1]))];
  const who=r.sample(SLEEP,2);
  const order=[...r.shuffle([0,1,3,4]),2];const pr=[[0,1],[1,2],[2,3],[3,4],r.pick([[0,2],[1,3],[0,3]])];const cross=r.shuffle(pr).map(([a,b])=>({under:order[a],over:order[b],flip:r.int(0,1)}));
  const pl=r.shuffle([0,1,2,3,4,5,6,7]),plot=pl[0],bad=r.shuffle([[pl[1],pl[2]],[pl[3],pl[4]],[pl[5],pl[6]],[pl[7]]]);
  const W=r.int(3,5),o=r.shuffle([0,1,2,3]);const grow=[];const lower=()=>r.pick([1,2]);
  grow[o[0]]=[1,2,W];grow[o[1]]=[W,W,lower()];grow[o[2]]=[1,W,0];grow[o[3]]=[1,2,W+r.pick([-1,1])];
  let M;const cells=[];for(let x=0;x<5;x++)for(let y=0;y<5;y++)cells.push([x,y]);
  for(let n=0;n<600;n++){const p=r.shuffle(cells),m=p.slice(0,6).sort((a,b)=>a[1]-b[1]||a[0]-b[0]).map(q=>({x:q[0],y:q[1],o:r.pick(['/','\\'])})),row=r.int(0,4),t=trace(m,row);if(new Set(t.hits).size<3)continue;
   const owls=p.slice(6).filter(q=>!t.cells.some(c=>c+''===q+'')).slice(0,2),K={nest:t.exit,owls};let ok=0;for(let i=0;i<64;i++)for(let z=0;z<5;z++)if(lit(K,withBits(m,i),z))ok++;if(ok>16)continue;
   const s=r.shuffle(Array.from({length:64},(_,i)=>i)).find(i=>{const b=best(K,withBits(m,i));return b.f>=2});if(s===undefined)continue;M={...K,start:withBits(m,s)};break}
  M??={nest:'top side, column D',owls:[[4,0],[0,4]],start:[[1,1,'/'],[1,3,'/'],[3,3,'\\'],[2,0,'/'],[4,2,'/'],[2,4,'/']].map(([x,y,o])=>({x,y,o}))};
  let sc;for(let n=0;n<800;n++){const same=r.pick([[0,1,2],[1,2,0],[2,0,1]]),R=k=>Array.from({length:k},()=>r.int(0,2)),s={same},a=R(7),b=next(s,a),c=next(s,b),top=R(4);
   const seen=new Set();for(const w of[a,b])w.slice(1).forEach((x,i)=>seen.add([w[i],x].sort()+''));const x1=next(s,top),x2=next(s,x1),x3=next(s,x2);const eqs=[top,x1,x2].flatMap(w=>w.slice(1).map((x,i)=>x===w[i]));
   if(seen.size===6&&eqs.filter(Boolean).length>=2&&eqs.filter(x=>!x).length>=2){sc={same,swatch:[a,b,c],top,ans:[x1,x2,x3]};break}}
  if(!sc){const s={same:[1,2,0]},a=[0,0,1,1,2,2,0],top=[0,0,1,1],x1=next(s,top),x2=next(s,x1);sc={...s,swatch:[a,next(s,a),next(s,next(s,a))],top,ans:[x1,x2,next(s,x2)]}}
  const pic=r.shuffle([0,1,2,3,4,5]),x=r.pick([1,-1]);const views=[spin(corner(x,1,1),r.int(0,2)),spin(corner(...r.pick([[-x,-1,1],[-x,1,-1],[x,-1,-1]])),r.int(0,2))];
  const k=r.int(5,7),nz=()=>r.pick([-2,-1,1,2]),dir=r.pick([1,-1]);const star={k,side:dir*(r.int(2,3)*k)+nz(),up:[r.int(1,3),r.int(1,2)]};
  return{lanes,turn,shade:[t1,t2],who,order,cross,plot,bad,W,grow,M,sc,pic,views:r.shuffle(views),star}},
 stages:[
 {id:'shadow',combos:24,gives:['magnifying glass'],
  note3d:'A real moving light: Snowball carries a lamp round a paper village and the clock tower\'s shadow sweeps over Ginger in real time.',
  view:{A:'Door 3 is open a crack. Ginger has squeezed inside. You cannot see in past the glare, but you can hang your lamp on any of the eight hooks around the door, at three heights.',B:c=>`You are inside door 3: a paper village where every lamp is stuck on full. Eight lanes run out from a tall clock tower. O${where(c).slice(1)}, ${c.s.who[c.st.k||0]} is trying to sleep and shouts, "SOMEBODY SHADE ME!" Snowball's lamp is a sun out there.`},
  things:{A:{'eight hooks':()=>'Going clockwise round the door: by the '+HOOK.join(', by the ')+', and back to the window.'},B:{'paper village':c=>'Going clockwise round the clock tower: '+c.s.lanes.map(i=>LANE[i]).join(', ')+', and back to the start. The tower is the only thing tall enough to throw a shadow.'}},
  verbs:{A:{lamp:{usage:'lamp <hook> <high | middle | low>, e.g. lamp piano high',do(a,c){const h=HOOK.findIndex(x=>a.includes(x.split(' ')[0])),l=HIGH.findIndex(x=>a.split(' ').includes(x));if(h<0||l<0)return'Name a hook and a height: high, middle or low.';
    const d=(h+c.s.turn)%8,T=c.s.shade[c.st.k||0];if(d===T[0]&&l===T[1]){if(!c.st.k){c.st.k=1;c.tell('B',`Cool blue shade drops over ${c.s.who[0]}. Snoring begins at once. But now ${c.s.who[1]} is awake ${where(c)}, and also has opinions about the light.`);return'A tiny snore drifts out of the door. One asleep, one to go: Ginger can tell you who.'}
     return c.solve('Two tiny snores. The village lights dim to a sleepy gold, and Ginger climbs out dragging something round.','Shade falls on '+c.s.who[1]+'. The whole village sighs and nods off. Under the clock tower you find a MAGNIFYING GLASS and carry it out like a tray.')}
    c.tell('B',`The sun swings round. The tower's shadow now lies along ${LANE[c.s.lanes[d]]}, and its tip reaches ${FAR[l]}.`);return c.wrong('You hang up the lamp. The glare shifts. Only Ginger can see where the shadow fell.')}}}},
  hints:['Hang the lamp anywhere and ask Ginger where the shadow went. Then move it one hook.','One hook clockwise turns the shadow one lane clockwise. A lower lamp makes a longer shadow.',c=>{const T=c.s.shade[c.st.k||0];return`lamp ${HOOK[(T[0]-c.s.turn+8)%8]} ${HIGH[T[1]]}`}],
  solution:s=>s.shade.map(T=>['A',`lamp ${HOOK[(T[0]-s.turn+8)%8]} ${HIGH[T[1]]}`])},
 {id:'tracks',after:['shadow'],needs:['magnifying glass'],gives:['seed tin'],combos:120,
  note3d:'Real scale split: bunny-level close-ups of one print pressed into another, against a sweeping bird\'s-eye view of whole trails.',
  view:{A:'Door 7 is all snow, so in you hop with the magnifying glass. Footprints everywhere! Up close you can see only where trails cross, and at each crossing one print is stamped on top of another, squashing it beyond recognition.',B:'Snowball is a white dot in the white field behind door 7. From out here you can see whole trails, but no single print. Beside the door hangs a string with five pegs and five paper visitors. Someone took this door\'s light, and it was the LAST one through.'},
  things:{A:{'crossings':c=>c.s.cross.map((x,i)=>`At the ${PLACE[i]}, the print on top is ${PRINT[x.over]}`).join('. ')+'.'},B:{'field from above':c=>'Five visitors came through, one at a time: a '+list(ANI)+'. Their trails cross in five places. '+c.s.cross.map((x,i)=>{const p=x.flip?[x.under,x.over]:[x.over,x.under];return`At the ${PLACE[i]}: the ${ANI[p[0]]}'s and the ${ANI[p[1]]}'s`}).join('. ')+'.'}},
  verbs:{B:{peg:{usage:'peg <five visitors, first to last>, e.g. peg goose deer mouse cat postman',do(a,c){const o=a.split(' ').map(w=>ANI.indexOf(w)).filter(i=>i>=0);if(new Set(o).size!==5||o.length!==5)return'Peg up all five visitors, once each, from first to last.';
    if(o+''===c.s.order+'')return c.solve('The string twangs, and one trail lights up gold: the MOUSE, who came last and was carrying something bright.','The mouse\'s tiny trail lights up gold. You follow it to a hole in the hedge. The mouse dropped a SEED TIN on the way through.');
    const n=c.s.cross.filter(x=>o.indexOf(x.under)<o.indexOf(x.over)).length;return c.wrong(`The string droops. That order would explain ${n} of the 5 crossings.`)}}}},
  hints:['A print on top was made later than the one underneath.','At each crossing, Snowball knows who is on top and Ginger knows which two trails meet. Each crossing gives you one "before and after". Chain them together.',c=>'peg '+c.s.order.map(i=>ANI[i]).join(' ')],
  solution:s=>[['B','peg '+s.order.map(i=>ANI[i]).join(' ')]]},
 {id:'orchard',after:['tracks'],needs:['seed tin'],gives:['jar of moonlight'],combos:32,
  note3d:'The whole diorama morphs with the season crank: snow piles up, shade sweeps round and the planted tree visibly grows up the tower or meets a silly end.',
  view:{A:c=>`Door 11 is narrow, so Ginger goes in with the seed tin, and a cocktail umbrella in case of weather. You stay by a big brass crank that turns the seasons inside. The dial says ${SEA[sea(c)].toUpperCase()}.`,B:c=>`You are inside door 11, in a walled orchard around a tall smooth tower. It is ${SEA[sea(c)]}. ${c.st.plant?`Your ${SEED[c.st.plant.seed]} is growing on the ${PLOT[c.st.plant.plot]}, up to window ${c.s.grow[c.st.plant.seed][sea(c)-1]??0}.`:'Nothing of yours is growing here.'} The mouse's trail goes up the wall and in at a window.`},
  things:{A:{'seed almanac':c=>'"How high they climb, counted in tower windows. '+SEED.map((n,i)=>{const g=c.s.grow[i];return`${n[0].toUpperCase()+n.slice(1)}: ${g[0]} in summer, ${g[1]} in autumn, ${g[2]?g[2]+' in winter':'flat on the ground in winter'}`}).join('. ')+'. All seeds are planted in spring."'},
   B:{'orchard walls':c=>{const t=sea(c),b=c.s.bad[t].map(i=>PLOT[i]);return`Eight plots lie round the foot of the tower: ${PLOT.join(', ')}. ${[`Meltwater is standing on the ${list(b)}. A seed would wash away there.`,`The tower's shade falls all day on the ${list(b)}. Nothing would grow there.`,`A goat is loose for the autumn, and its rope reaches the ${list(b)}. It is eating a chair.`,`Snow slides off the tower roof and lands, FWUMP, on the ${list(b)}. High up, a cold light shines in window ${c.s.W}, the only one open.`][t]}`}}},
  verbs:{A:{crank:{usage:'crank   (turns the orchard on to the next season)',do(a,c){const t=c.st.t=(sea(c)+1)%4,p=c.st.plant;let m=`The seasons turn. It is now ${SEA[t]}.`;
    if(p&&t===0){c.st.plant=null;m+=' Last year\'s growth crumbles into good soil.'}
    else if(p&&c.s.bad[t].includes(p.plot)){c.st.plant=null;m+=['',` The ${SEED[p.seed]} sat in the shade all summer and gave up.`,` The goat ate the ${SEED[p.seed]}. It looked right at you.`,` FWUMP. Roof snow flattens the ${SEED[p.seed]}.`][t]}
    else if(p){const h=c.s.grow[p.seed][t-1];if(t===3&&h===c.s.W)return c.solve('Winter falls, and there is a triumphant crumbly cheer from inside.',`Winter falls. The ${SEED[p.seed]} stands firm, its tip just touching window ${h}. You climb up and find nobody home, only a warm mouse-shaped dent and a JAR OF MOONLIGHT left behind in a hurry.`);
      m+=h?` The ${SEED[p.seed]} reaches window ${h}.`+(t===3?` The open one is window ${c.s.W}. So close, yet so gingerbread.`:''):` The ${SEED[p.seed]} has keeled over in the frost.`}
    c.tell('B',m);return`Clunk. The dial now says ${SEA[t].toUpperCase()}.`}}},
   B:{plant:{usage:'plant <seed> <plot>   (seeds: '+SEED.join(', ')+'), e.g. plant sunflower well plot',do(a,c){const s=SEED.findIndex(x=>a.includes(x.split(' ')[0])),p=PLOT.findIndex(x=>a.split(' ').includes(x.split(' ')[0]));if(s<0||p<0)return'Name one seed and one plot.';if(sea(c)!==0)return`The ground is no good for planting in ${SEA[sea(c)]}. The tin says SPRING ONLY.`;
    if(c.s.bad[0].includes(p))return c.wrong('The meltwater washes the seed straight back to your feet.');c.st.plant={seed:s,plot:p};c.tell('A',`Ginger has planted a ${SEED[s]} on the ${PLOT[p]}.`);return`You pat down the ${SEED[s]} seed on the ${PLOT[p]}. If you change your mind while it is still spring, just plant again.`}}}},
  hints:['Go through one whole year first, and have Ginger describe the orchard in every season.','Each season ruins some plots; only one survives all four. The light is only seen in winter, and the seed has to reach that window IN WINTER.',c=>`In spring: plant ${SEED[c.s.grow.findIndex(g=>g[2]===c.s.W)]} ${PLOT[c.s.plot]}. Then crank three times.`],
  solution:(s,st)=>[...Array((4-(st.t??1))%4).fill(['A','crank']),['B',`plant ${SEED[s.grow.findIndex(g=>g[2]===s.W)]} ${PLOT[s.plot]}`],['A','crank'],['A','crank'],['A','crank']]},
 {id:'mirrors',after:['orchard'],needs:['jar of moonlight'],gives:['ball of wool','sheet of gold card'],combos:20,
  note3d:'A live light beam bouncing between ice mirrors that Snowball turns by hand, while Ginger tracks its glow through the frosted roof.',
  view:{A:'Door 14 is an ice cave, and it is dark. A very small voice in here is crying. You can feel six ice mirrors, set in a grid of columns A to E (left to right) and rows 1 to 5 (top to bottom). You can turn them.',B:'Behind door 14 is an ice cave with a frosted glass roof. You hold the jar of moonlight. There are five slots down the left side of the cave, one for each row, and moonlight poured into one shoots straight across to the right until something turns it.'},
  things:{A:{'ice mirrors':c=>'Seen on a plan with row 1 at the top: '+mir(c).map(m=>`${sq([m.x,m.y])} leans like ${m.o}`).join('; ')+'. ( / runs from bottom-left to top-right; \\ from top-left to bottom-right.) Everything past your paws is pitch black.'},
   B:{'frosted roof':c=>`Through the frost you can make out two sleeping snow owls, on ${list(c.s.M.owls.map(sq))}. They must not get light in their eyes. And at the edge of the cave, at the ${c.s.M.nest}, is a tiny nest where someone is shivering. That is where the light should come out. You cannot see the mirrors.`}},
  verbs:{A:{turn:{usage:'turn <square>, e.g. turn B2   (flips that mirror to lean the other way)',do(a,c){const m=mir(c).find(q=>norm(sq([q.x,q.y]))===a.replace(/ /g,''));if(!m)return'There is no mirror on that square.';m.o=m.o==='/'?'\\':'/';return`The mirror on ${sq([m.x,m.y])} squeaks round. It now leans like ${m.o}.`}}},
   B:{shine:{usage:'shine <row 1-5>   (pour moonlight in at the left of that row)',do(a,c){const r=(NUM[a]??parseInt(a.replace('row ','')))-1;if(!(r>=0&&r<5))return'Choose a row from 1 to 5.';const m=mir(c),t=trace(m,r),owl=t.cells.find(x=>c.s.M.owls.some(o=>o+''===x+''));
    if(lit(c.s.M,m,r))return c.solve('The moonbeam zigzags across the cave and lands softly on the nest. A tiny mouse looks up. "I took the lights," he sniffs. "It is dark between the doors, and nobody ever opens mine." His name is Nibbin. He gives back every light, but he is shivering, and now HE has nothing to see by.','Light! It bounces past your ears and lands on a tiny crying mouse. This is Nibbin, your thief. He only wanted a night-light. You hug him. You find a BALL OF WOOL and a SHEET OF GOLD CARD in his nest, and you know exactly what to do.');
    c.tell('A',`Moonlight streaks in along row ${r+1} and ${t.hits.length?'bounces off '+t.hits.map(k=>sq([m[k].x,m[k].y])).join(', then ')+', then vanishes into the dark':'misses every mirror'}.`);
    if(owl)return c.wrong(`The beam glows through ${t.cells.map(sq).join(', ')}. An owl on ${sq(owl)} opens one eye and says "Do you MIND." You cover the jar.`);return c.wrong(`The beam glows through ${t.cells.map(sq).join(', ')}, and leaves at the ${t.exit}. The nest is still dark.`)}}}},
  hints:['Draw the grid. One of you knows where the mirrors are, the other knows where the light must go and must not go.','Work backwards from the nest. A beam going right turns up at / and down at \\. Work out which mirrors must flip and which row to start from.',c=>{const b=best(c.s.M,mir(c));return`${b.turn.map(m=>'turn '+sq([m.x,m.y])).join(', ')||'No more turns needed'}. Then shine ${b.row+1}.`}],
  solution:(s,st)=>{const b=best(s.M,st.m||s.M.start);return[...b.turn.map(m=>['A','turn '+sq([m.x,m.y])]),['B','shine '+(b.row+1)]]}},
 {id:'scarf',after:['mirrors'],needs:['ball of wool'],gives:['tiny scarf'],combos:729,
  note3d:'Ginger walks among stitches as big as pillows; Snowball sees the same scarf as a pattern across a whole wall.',
  view:{A:'Door 18 is a wall of knitting, and Ginger has walked in between the stitches with the wool. Out here you can see the big finished part of the pattern.',B:'You are inside door 18, standing on a scarf with stitches as big as pillows. It would fit Nibbin perfectly, except that its pointed tip has unravelled. You can knit it back, if you know how the pattern goes.'},
  things:{A:{'finished knitting':c=>'Three rows, each one stitch shorter, so every stitch hangs between two stitches of the row above. '+c.s.sc.swatch.map((w,i)=>`Row ${i+1}: ${wool(w)}`).join('. ')+'. A label: "No stitch is chosen. Every stitch is decided by the two it hangs from."'},
   B:{'ragged edge':c=>`The last whole row reads: ${wool(c.s.sc.top)}. Below it should hang a row of 3, then a row of 2, then a single stitch at the tip. The rest of the scarf is much too big to see from here.`}},
  verbs:{B:{knit:{usage:'knit <six colours: the row of 3, then the row of 2, then the tip>, e.g. knit red red red red red red   (r, w, g also work)',do(a,c){const w=a.replace(/red/g,'r').replace(/white/g,'w').replace(/green/g,'g').replace(/[^a-z]/g,'');if(!/^[rwg]{6}$/.test(w))return'Six stitches, please, in red, white or green: three, then two, then one.';
    const g=[...w].map(x=>'rwg'.indexOf(x)),A=c.s.sc.ans.flat();if(g+''===A+'')return c.solve('The last stitch pulls tight and the whole pattern shivers with pleasure. You have a TINY SCARF.','The wall of knitting ripples, and Ginger marches out wearing a TINY SCARF like a cape.');
    const i=g.findIndex((x,j)=>x!==A[j]);return c.wrong(i<3?`The row of 3 unravels. ${g.slice(0,3).filter((x,j)=>x===A[j]).length} of its stitches were right.`:i<5?'The row of 3 holds! The row of 2 unravels.':'Two rows hold! Only the tip comes undone.')}}}},
  hints:['Ginger can see where to knit, but only Snowball can see examples. Look at two neighbours and the stitch hanging between them.','Two different colours always make the third colour. Two the same always make one particular colour; find all three cases in the finished part.',c=>'knit '+wool(c.s.sc.ans.flat())],
  solution:s=>[['B','knit '+wool(s.sc.ans.flat())]]},
 {id:'box',after:['mirrors'],needs:['sheet of gold card'],gives:['paper lantern'],combos:24,
  note3d:'The flat card folds up into a cube on screen as Snowball pastes; Ginger turns a solid lantern over in the hand to see it from two corners.',
  view:{A:'Door 21 is a frosty paper-craft shop. You spread out the gold card: six squares that fold into a cube lantern for Nibbin. Two pictures are printed already and four are loose.',B:'On the back of door 21 is an old photograph of the finished lantern, taken twice, from two different corners. One side of it never made it into the pictures.'},
  things:{A:{'gold card':c=>`A cross shape. The MIDDLE square shows a ${PIC[c.s.pic[0]]}. The TOP square, joined above it, shows a ${PIC[c.s.pic[1]]}. Still blank: LEFT and RIGHT of the middle, BOTTOM joined below the middle, and TAIL joined below the bottom. It folds away from you, so the pictures end up on the outside. Loose pictures: ${[2,3,4,5].map(i=>PIC[c.s.pic[i]]).sort().join(', ')}.`},
   B:{'two photographs':c=>c.s.views.map((v,i)=>`${i?'Second photograph, looking straight at another corner':'First photograph, looking straight at one corner'}: the three sides that meet there show, clockwise, ${v.map(f=>PIC[c.s.pic[f]]).join(', ')}`).join('. ')+'.'}},
  verbs:{A:{paste:{usage:'paste <left> <right> <bottom> <tail>   (four pictures, in that order)',do(a,c){const g=a.split(' ').filter(w=>PIC.includes(w)),A=boxAns(c.s);if(g.length!==4||new Set(g).size!==4||!g.every(x=>A.includes(x)))return'Use each of the four loose pictures once: left, right, bottom, tail.';
    if(g+''===A+'')return c.solve('Fold, fold, tuck. The corners meet perfectly, and a warm glow starts up inside. You have a PAPER LANTERN.','Snowball bounces out of door 21 with a PAPER LANTERN that matches the photographs exactly.');
    const n=g.filter((x,i)=>x===A[i]).length;c.tell('B',`Snowball holds up a folded lantern. ${n} of the 4 new pictures are where the photographs show them.`);return c.wrong(`It folds, but it is not the lantern in the photographs. ${n} of the 4 new pictures are in the right place. You peel them off.`)}}}},
  hints:['Fold it in your head, or fold a real scrap of paper. Which square ends up opposite the middle one?','The tail ends up opposite the middle, the bottom opposite the top, and left opposite right. The photo with both printed pictures comes first: clockwise, top then middle means the third side is LEFT; middle then top means it is RIGHT. The photos share one side, which places the next two, and the unseen picture goes in the last gap.',c=>'paste '+boxAns(c.s).join(' ')],
  solution:s=>[['A','paste '+boxAns(s).join(' ')]]},
 {id:'finale',after:['scarf','box'],needs:['tiny scarf','paper lantern'],combos:3969,
  note3d:'Nested rooms: inside door 24 is a live miniature of this same room. Ginger\'s giant eye fills Snowball\'s doorway, and one star moves at two scales at once.',
  view:{A:'Nibbin, in his scarf, holds up the lantern, and door 24 swings open. Inside is THIS VERY ROOM, but tiny, with a tiny calendar and a tiny tree. You hop in, turn round, and see Ginger\'s enormous eye at the door. The star is on the mantelpiece in here. It is also on the mantelpiece out there. It is the same star.',B:'Nibbin, in his scarf, holds up the lantern, and door 24 swings open. Inside is THIS VERY ROOM, but tiny, and Snowball is standing in it. The star is on the mantelpiece out here, and on the tiny one in there. It is the same star. When it moves in one room, it moves in both.'},
  things:{A:{'tiny tree':c=>`From in here you can judge height nicely. To reach the tip of the tree, the star must rise ${c.s.star.up[0]} of your paw-steps plus ${c.s.star.up[1]} little grain${c.s.star.up[1]>1?'s':''}. A grain is far too small for a paw to manage. From here you can't tell how far sideways it is.`},
   B:{'big tree':c=>`You are right underneath it, so you can't judge the height at all. But you can count floorboards: the tip of the tree is ${Math.abs(c.s.star.side)} boards to the ${c.s.star.side>0?'RIGHT':'LEFT'} of the star. One floorboard out here looks like a single grain in the tiny room.`}},
  verbs:{A:{push:{usage:'push <sideways> <up>   (whole paw-steps, -4 to 4; right and up are plus), e.g. push -1 0. The star waits until you have both pushed.',do:(a,c)=>push(a,c,'A',4)}},B:{push:{usage:'push <sideways> <up>   (whole floorboards, -3 to 3, as far as you can stretch; right and up are plus), e.g. push -1 0. The star waits until you have both pushed.',do:(a,c)=>push(a,c,'B',3)}}},
  hints:['It is one star in two rooms. A small push in the tiny room is a big push in the big one. How big? Try it.','Have Snowball push 1 sideways while Ginger pushes 0, and count the boards. Then use Snowball for the big distance and Ginger for the leftover, both sideways and up.',c=>{const[a,b]=split(c.s.star);return`Snowball: push ${a} ${c.s.star.up[0]}. Ginger: push ${b} ${c.s.star.up[1]}.`}],
  solution:s=>{const[a,b]=split(s.star);return[['A',`push ${a} ${s.star.up[0]}`],['B',`push ${b} ${s.star.up[1]}`]]}}
 ]};
function where(c){const T=c.s.shade[c.st.k||0];return`on ${LANE[c.s.lanes[T[0]]]}, ${T[1]===1?'halfway along':'at '+FAR[T[1]]}`}
function sea(c){return c.st.t??=1}
function mir(c){return c.st.m??=c.s.M.start.map(q=>({...q}))}
function split(s){const a=Math.round(s.side/s.k);return[a,s.side-a*s.k]}
function push(a,c,r,max){const v=(a.replace(/\b(left|down) /g,'-').replace(/\b(right|up) /g,'').match(/[+-]?\d+/g)||[]).map(Number);if(v.length!==2||v.some(x=>Math.abs(x)>max))return`Two whole numbers from -${max} to ${max}: sideways, then up.`;
 const st=c.st,o=other(r);st[r]=v;if(!st[o]){c.tell(o,'Your partner is leaning on the star and holding. It is waiting for your push.');return'You lean on the star and hold. It is waiting for the other push.'}
 const S=c.s.star,x=S.k*st.A[0]+st.B[0],y=S.k*st.A[1]+st.B[1],Y=S.k*S.up[0]+S.up[1];st.A=st.B=null;
 if(x===S.side&&y===Y)return c.solve('Together! The star sails up through both rooms at once and settles on both trees with one clear note.');
 const sd=x?`${Math.abs(x)} boards to the ${x>0?'right':'left'}`:'not sideways at all',ud=y===Y?'exactly level with the tip':y>Y?'too high':y===0?'no higher than the mantelpiece':y<0?'down below the mantelpiece':'too low';
 const m={B:`The star glides ${sd} and hangs there. The tip is ${Math.abs(S.side)} to the ${S.side>0?'right':'left'}. Then it drifts home to the mantelpiece.`,A:`The star glides and stops, ${ud}. Out in the big room, Ginger can see how far sideways it went. Then it drifts home to the mantelpiece.`};
 c.tell(o,m[o]);return c.wrong(m[r])}
