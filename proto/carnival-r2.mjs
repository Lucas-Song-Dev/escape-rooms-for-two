import{rng}from'./engine.mjs';
// ---------- shared helpers ----------
const oth=r=>r==='A'?'B':'A',WHO={A:'Lefty',B:'Righty'},TWO=['A','B'];
const words=a=>a.split(' ').filter(Boolean),mod=(a,n)=>((a%n)+n)%n,val=(v,c)=>typeof v==='function'?v(c):v;
const cap=t=>t[0].toUpperCase()+t.slice(1),plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const both=v=>({A:{...v},B:{...v}}),per=f=>({A:f('A'),B:f('B')});
// Bounded generation: try the game's own dice, then dice known to succeed.
function gen(r,f){for(let i=0;i<20000;i++){const x=f(r);if(x)return x}const q=rng(7);for(let i=0;i<40000;i++){const x=f(q);if(x)return x}throw Error('generator failed')}
const BEASTS=['hare','goat','walrus','bear','swan','camel','lion','stag'];
const spend=(c,item)=>{c.all.inv=c.all.inv.filter(i=>i!==item)};
const places=c=>{const won=BEASTS.filter(b=>c.all.inv.includes('brass '+b));return`Beasts for the Midnight Carousel: ${BEASTS.map((_,i)=>won[i]?`[${won[i]}]`:'[ ]').join(' ')}  (${won.length} of 8)`};
const waits=(c,r)=>`${WHO[oth(r)]} has chosen and is WAITING FOR YOU.`;
// Every stage runs: optional start action (use the item you carry) -> puzzle -> optional pick-up.
// Only what can be done right now is listed: view() switches the other actions and inspectables off.
// Whoever is already waiting with an old choice re-chooses first.
const redo=(ch,pair)=>[...pair].sort((x,y)=>(ch?.[y[0]]?1:0)-(ch?.[x[0]]?1:0));
// Both players choose; either may change; it resolves when both have chosen. The partner learns that somebody waits, never what was chosen.
const commit=(c,v,mine)=>{const r=c.role,o=oth(r),P=c.st.pick??={};(c.st.mine??={})[r]=mine;P[r]=v;if(P[o]==null){c.tell(o,`${WHO[r]} has chosen and is WAITING FOR YOU.`);return{wait:`${mine} Waiting for ${WHO[o]}. (You may still change it.)`}}const all={...P};c.st.pick={};return all};
const pend=(c,r)=>{const P=c.st.pick||{};return P[r]!=null?`\n${c.st.mine[r]} Waiting for ${WHO[oth(r)]}.`:P[oth(r)]!=null?'\n'+waits(c,r):''};
const queued=st=>({A:st.pick?.A!=null,B:st.pick?.B!=null}),num1=(a,lo,hi)=>{const m=a.match(/-?\d+/),n=m?+m[0]:NaN;return n>=lo&&n<=hi?n:null};
const bare=()=>({A:Object.create(null),B:Object.create(null)});
function stage(d){
  const{start:S,win:W}=d,begun=c=>!S||!!c.st.on,live=c=>begun(c)&&!c.st.won,cue=r=>r===W.by?`(You are nearest. Pick up ${W.what}: ${W.verb.toUpperCase()}.)`:`(${WHO[W.by]} is nearest and can ${W.verb.toUpperCase()} ${W.what}.)`;
  const o={id:d.id,quick:d.quick,after:d.after,needs:d.needs,gives:d.gives,combos:d.combos,note3d:d.note3d,view:{},things:bare(),verbs:bare()};
  const sync=c=>{for(const r of TWO){const x={...c,role:r};for(const k of Object.getOwnPropertyNames(o.things[r]))Object.defineProperty(o.things[r],k,{enumerable:live(x)&&!d.hush?.(x)});
    for(const k of Object.getOwnPropertyNames(o.verbs[r]))Object.defineProperty(o.verbs[r],k,{enumerable:!!val(o.verbs[r][k].usage,x)})}};
  const early=c=>c.role===S.by?`One thing first: ${S.verb} ${S.item}.`:`One thing first: ${WHO[S.by]} has to ${S.verb.toUpperCase()} ${S.item.toUpperCase()}.`;
  for(const r of TWO){const T=o.things[r],V=o.verbs[r];
    for(const[k,t]of Object.entries(d.things?.[r]||{}))T[k]=c=>!begun(c)?early(c):c.st.won?'That has done its job. '+cue(r):val(t,c);
    const add=(k,usage,go)=>{V[k]={usage,do(a,c){const t=go(a,c);sync(c);return t}}};
    for(const[k,v]of Object.entries(d.verbs?.[r]||{}))add(k,c=>live(c)?val(v.usage,c):null,(a,c)=>{if(!begun(c))return early(c);if(c.st.won)return'That part is done. '+cue(r);
      c.win=(t,other)=>{c.st.won=1;c.tell(oth(r),(other||t)+' '+cue(oth(r)));return t+' '+cue(r)};return v.do(a,c)});
    if(S)for(const k of new Set([S.verb,'use']))if(!V[k])add(k,c=>k===S.verb&&r===S.by&&!begun(c)?`${S.verb} ${S.item}`:null,(a,c)=>{
      if(begun(c))return c.st.won?'That part is done. '+cue(r):`The ${S.item} ${S.item.endsWith('s')?'are':'is'} already in place. LOOK for what you can do now.`;if(r!==S.by)return early(c);
      if(a&&!words(a).some(w=>S.item.includes(w)))return`You are carrying the ${S.item}. Try: ${S.verb} ${S.item}`;c.st.on=1;spend(c,S.key||S.item);c.tell(oth(r),S.other+' (LOOK.)');return S.text+' (LOOK.)'});
    if(d.tip?.[r])add('use',()=>null,(a,c)=>c.st.won?'That part is done. '+cue(r):d.tip[r]);
    if(W)for(const k of W.verb==='take'?['take','get','grab','pick']:[W.verb])add(k,c=>k===W.verb&&r===W.by&&c.st.won?`${k}   (picks up ${W.what})`:null,(a,c)=>!c.st.won?(d.id==='lion'&&c.all.st.cups?.won&&!c.all.solved.includes('cups')?`The moustache? ${WHO.A} can POCKET it. The lion is not giving anything up yet.`:'There is nothing to pick up yet.'):r!==W.by?cue(r):c.solve(W.text,W.other+' (Something has changed. LOOK again.)'));
    o.view[r]=c=>{sync(c);return(d.id==='carousel'||d.id==='lion'&&!c.all.solved.includes('cups')?'':places(c)+'\n')+(!begun(c)?S.view[r]:c.st.won?W.view+' '+cue(r):d.view[r](c))}}
  o.hints=d.hints.map(h=>c=>!begun(c)?`${WHO[S.by]}: ${S.verb} ${S.item}.`:c.st.won?`${WHO[W.by]}: ${W.verb}.`:val(h,c));
  o.solution=(s,st)=>[...(S&&!st.on?[[S.by,`${S.verb} ${S.item}`]]:[]),...(st.won?[]:d.solution(s,st)),...(W?[[W.by,W.verb]]:[])];
  return o}

// ---------- 1 gate: a turning ticket, four real words, one right way up ----------
const WORDS=['HONK','OINK','MOON','BOOM','TOOT','WINK','YELP','GASP','CLAP','JUMP','DUCK','SPIN','HOWL','ROAR','BURP','SING','KICK'];
const CORNER=['top left','top right','bottom right','bottom left'];
const turnT=(cells,t)=>{let x=cells;for(let i=0;i<t;i++)x=x.map(([r,c])=>[c,3-r]);return[...x].sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
function mkGate(r){const seen=new Set(),holes=[];for(const[y,x]of r.shuffle([...Array(16).keys()].map(i=>[i>>2,i%4]))){if(seen.has(y+','+x))continue;holes.push([y,x]);for(let t=0;t<4;t++){const[a,b]=turnT([[y,x]],t)[0];seen.add(a+','+b)}}
  holes.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const bite=r.int(0,3);let last=0;
  const deals=[...Array(6)].map(()=>{const w4=r.sample(WORDS,4),grid=[...Array(4)].map(()=>Array(4).fill('.'));w4.forEach((w,t)=>turnT(holes,t).forEach(([y,x],i)=>grid[y][x]=w[i]));const t=r.pick([0,1,2,3].filter(x=>x!==last));last=t;return{words:w4,t,grid:grid.map(g=>g.join('')),crumbs:(bite+t)%4}});
  return{holes,bite,deals}}
const deal=c=>c.s.gate.deals[(c.st.k||0)%6];
function ticket(g){const e=i=>g.bite===i?' ':'+',row=y=>[0,1,2,3].map(x=>g.holes.some(h=>h[0]===y&&h[1]===x)?'O':'#').join(' ');
  return`    ${e(0)}---------${e(1)}\n`+[0,1,2,3].map(y=>`    | ${row(y)} |`).join('\n')+`\n    ${e(3)}---------${e(2)}`}

// The gate obeys every word it is fed.
const OBEY={HONK:'It honks like a goose with a cold.',OINK:'It oinks, and looks ashamed of itself.',MOON:'It puffs out its cheeks until it is round and white and glowing.',BOOM:'It goes BOOM, and one of its own lamps falls off.',TOOT:'It toots, from an end you did not know it had.',WINK:'It has no eyes. It winks anyway, and it is horrible.',YELP:'It yelps, and looks round to see who trod on it.',GASP:'It gasps, as if you had said something about its mother.',CLAP:'Its lips clap: flap, flap, flap.',JUMP:'It jumps. Its hinges do not.',DUCK:'It ducks, and so do you both. Nothing flies over.',SPIN:'It spins round twice and has to hold on to the wall.',HOWL:'It howls. Far away, another gate howls back.',ROAR:'It roars. It is a very small roar.',BURP:'It burps up a smell of tickets from 1911.',SING:'It sings one long, wet note.',KICK:'It kicks its own post, and regrets it.'};
const serve=(a,c)=>{const r=c.role,d=deal(c);let p;
  if(r==='A'){const w=a.replace(/[^a-z]/g,'').toUpperCase();if(w.length!==4)return'The gate wants exactly four letters.';p=commit(c,w,`You take a breath to shout ${w}.`)}
  else{const t=num1(a,0,3);if(t==null)return'Feed it after how many quarter-turns clockwise? 0, 1, 2 or 3.';p=commit(c,t,`You hold the ticket up to the lips, turned ${QT[t]}.`)}
  if(p.wait)return p.wait;
  const i=d.words.indexOf(p.A),okW=i===d.t,okT=p.B===d.t,lead=`Lefty shouts "${p.A}!" and Righty feeds in the ticket. `+(i>=0?`The gate obeys! ${OBEY[p.A]} `:'The gate has no idea what that means. ');
  if(okW&&okT)return c.win(lead+'And while it is at it, GULP, down goes the ticket. The gate swings open, hiccups, and coughs up the last thing it stole: a glass FUSE. "So THAT is why the stage is dark," says the tannoy.');
  c.st.k=(c.st.k||0)+1;const m=lead+(okT?'The ticket was the right way up, but its lips stay shut: ':'And it spits the ticket back: that was the WRONG WAY UP. ')+(okW?'The word was RIGHT.':i>=0?'The word IS in the ticket, but it was the WRONG one.':'The word was WRONG: it is not in the ticket at all, whichever way you turn it.')+' "New letters!" sings the Ringmaster. The letters reshuffle, and the gate dribbles somewhere new.';
  c.tell(oth(r),m);return c.wrong(m)};
const QT=['not at all','a quarter-turn clockwise','half-way round (two quarter-turns)','three quarter-turns clockwise'];

// ---------- 2 warm-up ----------
const PROP=[['cannon','LOUD','FIRE','a toy cannon'],['candle','QUIET','FIRE','a single candle'],['tuba','LOUD','WATER','a tuba full of water'],['goldfish','QUIET','WATER','a goldfish in a bowl'],['chicken','LOUD','FEATHERS','an indignant chicken'],['pillow','QUIET','FEATHERS','a burst pillow']].map(([key,n,e,d])=>({key,tags:[n,e],d}));
const MANNER=[['zipwire','FAST','HIGH','whizzing down a zipwire'],['stilts','SLOW','HIGH','teetering on stilts'],['skates','FAST','LOW','on roller skates'],['crawl','SLOW','LOW','crawling through the sawdust'],['cartwheel','FAST','UPSIDE-DOWN','in a cartwheel'],['handstand','SLOW','UPSIDE-DOWN','doing a handstand']].map(([key,n,e,d])=>({key,tags:[n,e],d}));
const NOISE=['a storm of boos, and flying vegetables','a thin patter of claps, and one thrown shoe','roaring, stamping applause'];
const loves=(t,p,m)=>(PROP[p].tags.includes(t[0])?1:0)+(MANNER[m].tags.includes(t[1])?1:0);
const heard=(s,r,p,m)=>{const n=loves(s.taste[r],p,m);return NOISE[s.critics===r?2-n:n]};
const STAND={A:'Balcony',B:'Pit'};
const programme=(s,r)=>s.critics===r?`THE ${STAND[r].toUpperCase()}: Seats reserved for the Society of Critics. "In ninety years our members have never once failed to applaud a dull act. It is only manners. Fresh vegetables are expensive, and are saved for artistes who truly move us."`:`THE ${STAND[r].toUpperCase()}: Seats reserved for the Honest Bakers' Outing. "We clap what we like, and we bring vegetables for what we don't. Simple folk, simple system."`;
const thrill=(s,p,m)=>loves(s.taste.A,p,m)+loves(s.taste.B,p,m)===4;
function warmAns(s){for(let p=0;p<6;p++)for(let m=0;m<6;m++)if(thrill(s,p,m))return[p,m]}
const warm=list=>(a,c)=>{const w=words(a),i=list.findIndex(x=>w.includes(x.key));if(i<0)return'Choose one of: '+list.map(x=>x.key).join(', ')+'.';const r=c.role,o=oth(r);c.st[r]=i;
  if(c.st[o]==null){c.tell(o,`${WHO[r]} is ready in the wings and WAITING FOR YOU. Choose your ${o==='A'?'prop':'manner'}.`);return`Ready: ${list[i].key}. Waiting for ${WHO[o]}. (You may still change it.)`}
  const p=c.st.A,m=c.st.B;c.st.A=c.st.B=null;const act=`On you go: ${PROP[p].d}, ${MANNER[m].d}! `,hear=q=>`The ${STAND[q]} answers with ${heard(c.s,q,p,m)}.`;
  if(thrill(c.s,p,m)){const end=' BOTH stands are beside themselves! Somebody in the back row fires the house cannon for joy, and an iron CANNONBALL rolls up to Righty\'s feet. The contract crackles, and a small BRASS HARE drops out of the air beside it. "One down," mutters the tannoy. "Hmph. They were being KIND."';return c.win(act+hear(r)+end,act+hear(o)+end)}
  (c.st.log??=[]).push([p,m]);c.tell(o,act+hear(o)+' "Again!" sighs the tannoy.');return c.wrong(act+hear(r)+' "Again!" sighs the tannoy.')};

// ---------- 3 see-saw: goat pull + Lefty's pull = Righty's pull. A miss makes the goat stroll, so guessing never closes in ----------
const sawFits=(s,p)=>{const o=[];for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(s.g*p+s.L*a===s.R*b)o.push([a,b]);return o};
function mkSaw(r){const s={g:r.int(2,5),L:r.int(3,8),R:r.int(5,12)};if(s.R<=s.L)return null;const ok=[1,2,3,4,5,6].filter(p=>{const n=sawFits(s,p).length;return n===1||n===2});if(ok.length<3)return null;
  const goat=r.shuffle(ok);for(let i=0;i<goat.length;i++){const next=sawFits(s,goat[(i+1)%goat.length])+'';if(sawFits(s,goat[i]).some(x=>next.includes(x+'')))return null}return{...s,goat}}
const goatAt=(s,st)=>s.saw.goat[(st.k||0)%s.saw.goat.length];
const step=(a,c)=>{const n=num1(a,1,6);if(n==null)return'Your arm of the see-saw has paces 1 to 6. Step to which one?';const p=commit(c,n,`You stand on the bank, ready to step out to pace ${n}.`);if(p.wait)return p.wait;
  const s=c.s.saw,g=goatAt(c.s,c.st),l=s.g*g+s.L*p.A,q=s.R*p.B,lead=`Both together! Lefty lands on pace ${p.A} of the left arm, Righty and the cannonball on pace ${p.B} of the right. `;
  if(l===q)return c.win(lead+'The see-saw wobbles... and hangs LEVEL. Nobody breathes. Then the goat, which has been at the fizz all evening, HICCUPS. POP! The CORK shoots out of its bottle, bounces off Righty\'s nose and lands at Lefty\'s feet. Righty drops the cannonball in the moat. The plank locks tight, and you all walk across, the BRASS GOAT leading the way as if it had planned this.');
  c.st.k=(c.st.k||0)+1;const side=l>q?'LEFT':'RIGHT',m=lead+`The ${side} side sinks: too much pull on the ${side.toLowerCase()}. You both slide down the plank and back to the bank. "Wheee!" says the Ringmaster. The goat, bored, strolls to another pace.`;
  const at=x=>x==='B'?` It is now on pace ${goatAt(c.s,c.st)}.`:'';c.tell(oth(c.role),m+at(oth(c.role)));return c.wrong(m+at(c.role))};

// ---------- 4 gallery: lead a target whose speed is a lamp code neither player is given ----------
const RAIL=['front','back'],BIRD=['tin duck','tin walrus'],FLY=[2,4];
function mkGallery(r){const cols=['red','blue','gold','green'],mv=r.shuffle([1,3,-2,0]),prog=[];for(let i=0;i<6;i++)prog.push(...r.shuffle(cols));return{move:Object.fromEntries(cols.map((c,i)=>[c,mv[i]])),prog,pos:[r.int(1,12),r.int(1,12)]}}
const gal=c=>{c.st.t??=0;c.st.pos??=[...c.s.gal.pos];c.st.hit??=[false,false];return c.st};
const lampAt=(s,t)=>s.gal.prog[t%s.gal.prog.length],peg=n=>mod(n-1,12)+1;
function tick(c){const st=gal(c),m=c.s.gal.move[lampAt(c.s,st.t)];st.pos=st.pos.map(p=>peg(p+m));st.t++;return m}
const slid=m=>m===0?'nothing moves':`both targets slide ${plural(Math.abs(m),'peg')} to the ${m>0?'RIGHT':'LEFT'}`;
const birds=c=>gal(c).pos.map((p,i)=>`${RAIL[i]} rail: ${c.st.hit[i]?'(knocked flat)':`${BIRD[i]} at peg ${p}`}`).join('; ')+'.';
const lead=(s,t,pos,i)=>{let p=pos[i];for(let k=0;k<FLY[i];k++)p=peg(p+s.gal.move[lampAt(s,t+k)]);return p};
const galState=c=>{const st=gal(c),d=BIRD.filter((_,i)=>st.hit[i]);return`Lamps burned so far: ${st.t}. Down: ${d.length?d.join(', '):'none yet'}. Gun: ${st.aim?`aimed at peg ${st.aim[1]} on the ${RAIL[st.aim[0]]} rail`:'not aimed'}.`};

// ---------- 5 cloakroom: traits are bits (1 huge, 2 hot, 4 loud); state {t:[[side,bits],[side,bits]],d:[side a frame can be entered from]} ----------
const FR=['gilt','iron','bamboo'];
const OBJ=[['frozen pea','tiny, icy cold and perfectly silent'],['ice statue','enormous, freezing cold and silently disapproving'],['birthday candle','tiny, hot to the touch and making no sound'],['bread oven','enormous, hot and not making a sound'],['frosty whistle','tiny, cold as a tap in January, and shrieking all by itself'],['ice cream van','enormous, frosted all over, and jingling at full volume'],['firecracker','tiny, red hot and going off with a bang every few seconds'],['steam kettle','enormous, scalding hot and whistling its head off']];
const wantsT=b=>`${b&1?'too big to get his arms around':'small enough to tuck behind his ear'}, ${b&2?'toasty enough to warm his paws':'cold enough to soothe his paws'}, and ${b&4?'noisy enough to keep him awake':'quiet enough to sleep beside'}`;
function bfs(start,moves,step,done){const q=[[start,[]]],seen=new Set([JSON.stringify(start)]);while(q.length){const[p,path]=q.shift();if(done(p))return path;for(const m of moves(p)){const n=step(p,m),k=JSON.stringify(n);if(!seen.has(k)){seen.add(k);q.push([n,[...path,m]])}}}return null}
const xMoves=p=>p.t.flatMap((t,i)=>p.d.flatMap((d,f)=>d===t[0]?[[i,f]]:[]));
const xStep=(masks,p,[i,f])=>({t:p.t.map((t,j)=>j===i?[oth(t[0]),t[1]^masks[f]]:t),d:p.d.map((d,j)=>j===f?oth(d):d)});
const glad=(s,p,r)=>p.t.some(t=>t[0]===r&&t[1]===s.want[r]),xDone=(s,p)=>glad(s,p,'A')&&glad(s,p,'B');
const xPath=s=>bfs(s.start,xMoves,(p,m)=>xStep(s.masks,p,m),p=>xDone(s,p));
function xCmds(s){let p=s.start;return xPath(s).map(m=>{const[side,b]=p.t[m[0]];p=xStep(s.masks,p,m);return[side,`push ${OBJ[b][0]} into ${FR[m[1]]}`]})}
function genX(r){const masks=r.sample([1,2,4,3,5,6],3),two=masks.filter(m=>[3,5,6].includes(m)).length;if(two<1||two>2||(masks[0]^masks[1])===masks[2])return null;
  const[a,b]=r.sample([0,1,2,3,4,5,6,7],2),[c,d]=r.sample([0,1,2,3,4,5,6,7],2);
  const s={masks,start:{t:[['A',a],['B',b]],d:r.shuffle(r.pick([['A','A','B'],['A','B','B']]))},want:{A:c,B:d}};
  const p=xPath(s);if(!p||p.length<4||p.length>5)return null;const by=xCmds(s).filter(x=>x[0]==='A').length;return by>=2&&p.length-by>=2?s:null}
const cloak=c=>c.st.p??=structuredClone(c.s.x.start);

// ---------- 6 organ: the teeth give the turns, the number of wheels gives the direction ----------
function mkOrgan(r){const k=r.int(2,6),crank=r.int(8,12),mid=()=>r.pick([7,9,14,15,16,18,20,25]),front=[...Array(r.int(1,3))].map(mid),back=[...Array(r.int(1,2))].map(mid),arrow=r.pick([1,-1]);
  // without the extra wheel there are front+back+1 meetings, and each one flips the direction
  const plain=(front.length+back.length+1)%2?-1:1;return{k,crank,front,back,little:r.pick([5,6]),drum:crank*k,arrow,lever:plain===arrow?'out':'in'}}
const CW=d=>d>0?'clockwise':'anticlockwise';
const drumTurn=(g,n,lever)=>{let dir=1;for(const _ of[...g.front,...g.back,...(lever==='in'?[g.little]:[]),g.drum])dir=-dir;return{right:dir===g.arrow,turns:n*g.crank/g.drum}};
const play=(a,c)=>{const g=c.s.organ,r=c.role;let p;
  if(r==='A'){if(/anti|counter|ccw|acw/.test(a))return'The ratchet goes CLACK. This crank only turns clockwise.';const n=num1(a,2,6);if(n==null)return'How many full turns? The ratchet lets you do 2, 3, 4, 5 or 6.';p=commit(c,n,`You grip the crank, ready for ${n} full turns.`)}
  else{const w=words(a),l=w.includes('in')?'in':w.includes('out')?'out':null;if(!l||w.includes('in')&&w.includes('out'))return'Set the lever to in, or to out.';p=commit(c,l,`You hold the lever, ready to set it to ${l.toUpperCase()}.`)}
  if(p.wait)return p.wait;const d=drumTurn(g,p.A,p.B),did=`Righty sets the little wheel ${p.B.toUpperCase()}, Lefty cranks ${p.A} full turns. `;
  if(d.right&&d.turns===1)return c.win(did+'And the grand organ, as big as a house, plays a tiny, wobbly LULLABY. "Hush, my little Ringmaster, put your hat to bed..." The tannoy goes very quiet. It sniffs. "That is DUST," it says. "I am not CRYING. It is dust with a lot of FEELINGS." The organ swings open like a door, and a BRASS SWAN glides out of the pipes on Righty\'s side.');
  const music=(d.turns===1?'the whole tune plays, once':d.turns<1?'the tune is CUT SHORT before the end':'the tune finishes and RUNS ON into a second verse')+(d.right?', the right way round.':', and all of it BACKWARDS.');
  const T={A:did+'Behind the organ something plays, but from the front it is only a rumble. Righty heard it properly. Everything springs back.',B:did+`Out of the pipes beside you ${music} Lefty could not hear that. Everything springs back.`};
  c.tell(oth(r),T[oth(r)]);return c.wrong(T[r])};

// ---------- 7 dice: build a tower that hides exactly T spots ----------
const hidden=d=>7*d.n-d.top;
function mkDice(r){const d=[];while(d.length<8){let n=r.int(3,6),top=r.int(1,6);const p=d[d.length-1];if(p&&p.n===n)n=n===6?3:n+1;if(p&&p.top===top)top=top%6+1;d.push({n,top})}return d}
const bet=(s,st)=>s.dice[(st.k||0)%8];
const build=(a,c)=>{const r=c.role;let p;if(r==='A'){const n=num1(a,1,6);if(n==null)return'A die has 1 to 6 spots on a face. Which number shall show on the very top?';p=commit(c,n,`You hold the last die, ready to set it down with ${plural(n,'spot')} on top.`)}
  else{const n=num1(a,3,6);if(n==null)return'The stall has room for 3, 4, 5 or 6 dice in the tower.';p=commit(c,n,`You have ${n} dice ready to stack, counting the one Lefty will put on top.`)}
  if(p.wait)return p.wait;const T=hidden(bet(c.s,c.st)),got=hidden({n:p.B,top:p.A}),lead=`Up it goes: ${p.B} dice, with ${plural(p.A,'spot')} showing on the very top. The tower lifts itself apart, die by die, and the tannoy counts the UNSEEN spots out loud. "...${got}." `;
  if(got===T)return c.win(lead+'A terrible silence. "That is right. Take the BRASS CAMEL. And take my HAIRBR... no! Wait! I did not say hairbrush!" He did say hairbrush. "What does a bald man want with... FORGET I SAID BALD!" On the counter lie a BRASS CAMEL and a silver HAIRBRUSH, never used.');
  c.st.k=(c.st.k||0)+1;const nt=hidden(bet(c.s,c.st)),m=lead+`"And I said ${T}! HA! New bet!"`,x=q=>q==='B'?` The speaking tube hisses at you: "This time, ${nt}!"`:' The speaking tube hisses a new number at Righty.';c.tell(oth(r),m+x(oth(r)));return c.wrong(m+x(r))};

// ---------- 8 cups ----------
function weave(A,B){const out=[];const go=(i,j,acc)=>{if(i===A.length&&j===B.length){out.push(acc);return}if(i<A.length)go(i+1,j,[...acc,A[i]]);if(j<B.length)go(i,j+1,[...acc,B[j]])};go(0,0,[]);return out}
const hop=(p,w)=>w.x===p?w.y:w.y===p?w.x:p;
function journeys(A,B){const out=new Set();for(const seq of weave(A,B))for(let s=1;s<6;s++){let p=s,ok=true;const path=[p];for(const w of seq){const q=hop(p,w);if((q!==p)!==w.gasp){ok=false;break}if(q!==p)path.push(q);p=q}if(ok)out.add(path.join(' '))}return[...out]}
function genCups(r){const all=[];for(let x=1;x<5;x++)for(let y=x+1;y<6;y++)all.push({x,y,gasp:false});const D=r.sample(all,8),A=D.slice(0,4),B=D.slice(4);
  const start=r.int(1,5);let p=start,i=0,j=0;while(i<4||j<4){const w=i<4&&(j===4||r.next()<.5)?A[i++]:B[j++];const q=hop(p,w);w.gasp=q!==p;p=q}
  const g=l=>l.filter(w=>w.gasp).length;if(g(A)<2||g(B)<2||g(A)+g(B)>5||g(A)+g(B)<4)return null;
  const J=journeys(A,B);if(J.length!==1)return null;
  if(journeys(A.filter(w=>w.gasp),B.filter(w=>w.gasp)).length<2)return null; // the silent swaps must matter
  return{A,B,path:J[0]}}
const swaps=l=>l.map((w,i)=>`${['First','Second','Third','Last'][i]}, ${w.x} and ${w.y}: ${w.gasp?'the crowd GASPS':'silence'}`).join('. ')+'.';
function judge(c,p){const s=c.s.cups,g=[...s.A,...s.B].filter(w=>w.gasp);
  if(p.length-1!==g.length)return`The crowd mutters. In all they gasped ${g.length} times, and your journey has ${plural(p.length-1,'move')}.`;
  for(let i=1;i<p.length;i++)if(!g.some(w=>w.x===p[i-1]&&w.y===p[i]||w.x===p[i]&&w.y===p[i-1]))return`At "${p[i-1]} to ${p[i]}" the crowd shakes its hats. Nobody gasped at a swap like that.`;
  return'The crowd hesitates. Those are all real gasps, but it cannot have happened in that order: each glove did its own swaps in its own order, and at every SILENT swap the hidden thing was somewhere else.'}
const trace={usage:'trace <every cup it was ever under, in order, starting with the first>, e.g. trace 1 2 3 4   (either of you may do this)',do(a,c){const p=(a.match(/\d/g)||[]).map(Number);if(p.length<2||p.some(x=>x<1||x>5))return'Give the cup numbers (1 to 5) in order, with spaces between them.';
  if(p.join(' ')===c.s.cups.path)return c.win('Your finger follows the whole journey and stops. Under the cup lies a waxed, curly, magnificent FALSE MOUSTACHE. The tannoy squeals. "Thath MINE! Give it back at onthe!"',`${WHO[c.role]} traces the whole journey and stops. Under the last cup lies a waxed, curly, magnificent FALSE MOUSTACHE. The tannoy squeals. "Thath MINE! Give it back at onthe!"`);
  const m=judge(c,p);c.tell(oth(c.role),`${WHO[c.role]} traced ${p.join(' ')}. Wrong. ${m}`);return c.wrong(m)}};

// ---------- 9 lion ----------
const FACE=['FURIOUS','GRUMPY','BORED','CURIOUS','PLEASED','BLISSFUL'],TAIL=['limp','swishing','straight up'],talk=v=>v==='flatter'||v==='yawn';
// tail index t is a place in the hidden cycle L.cyc; the face runs 0 to 5
function lion(L,[f,t],v){if(talk(v))return[f,(t+(v===L.fwd?1:2))%3];
  if(t!==L.like[v])return[Math.max(0,f-1),t];const n=f+(v===L.big?2:1);return[n>5?1:n,(t+1)%3]}
const lionPath=L=>bfs([L.f,L.t],()=>['flatter','yawn','brush','tickle'],(p,v)=>lion(L,p,v),p=>p[0]===5);
function genLion(r){const k=r.sample([0,1,2],2),L={cyc:r.shuffle([0,1,2]),fwd:r.pick(['flatter','yawn']),big:r.pick(['brush','tickle']),like:{brush:k[0],tickle:k[1]},f:r.int(0,1),t:r.int(0,2)};const p=lionPath(L);
  if(!p||p.length<5||p.length>7||p.filter(talk).length<2)return null;return{...L,path:p}}
const mood=c=>c.st.m??[c.s.lion.f,c.s.lion.t],tailNow=c=>TAIL[c.s.lion.cyc[mood(c)[1]]];
const lionDo=v=>(a,c)=>{const L=c.s.lion,o=mood(c),n=lion(L,o,v);c.st.m=n;const face=FACE[n[0]],tail=TAIL[L.cyc[n[1]]].toUpperCase();
  if(talk(v)){c.tell('B',`Lefty ${v==='flatter'?'pays the lion a compliment':'yawns hugely at the lion'}. At your end the tail is now ${tail}.`);return`${v==='flatter'?'"What a mane!" you say. "Is it real?"':'You yawn. He tries very hard not to yawn back.'} His face stays exactly ${face}, but there is a rustle in the straw behind him.`}
  const did=v==='brush'?'brushes':'tickles',end='The whole lion goes soft as a sofa and PURRS until the lamps rattle. He rolls over. He has been lying on a BRASS LION, his own portrait, and he nudges it towards Lefty with one enormous paw.';
  if(n[0]===5)return c.win(end,`Righty ${did} the lion, and his face melts into BLISS. ${end}`);
  c.tell('A',`Righty ${did} the lion. `+(n[0]>o[0]?`The right treat! His face lifts to ${face}.`:o[1]===L.like[v]?`For one second he is far TOO happy. He notices you noticing, is mortified, and crashes down to ${face}.`:o[0]===0?'The WRONG treat. His face stays FURIOUS, but only because there is nothing worse for it to sink to.':`The WRONG treat. His face drops to ${face}.`));
  return`You ${v} him. `+(n[1]!==o[1]?`The tail changes at once: now it is ${tail}.`:`The tail does not move. Still ${tail}.`)+' You cannot see his face from here.'};
const sorry={usage:'apologise   (either of you: the lion goes back to the mood he started in)',do(a,c){const L=c.s.lion;c.st.m=[L.f,L.t];const f=r=>r==='A'?`His face goes back to ${FACE[L.f]}.`:`The tail goes back to ${TAIL[L.cyc[L.t]].toUpperCase()}.`;c.tell(oth(c.role),`${WHO[c.role]} apologises to the lion. ${f(oth(c.role))}`);return'You say sorry with your hat in your hands. '+f(c.role)}};

// ---------- 10 opposite night ----------
const OPP={jump:'duck',duck:'jump',spin:'freeze',freeze:'spin',sing:'hush',hush:'sing'},ACTS=Object.keys(OPP);
function genNight(r){const swap=r.next()<.5,one=x=>x?{hat:1,whip:0}:{hat:0,whip:1},g=[{hat:0,whip:0},one(swap),one(!swap),{...one(r.next()<.5),bell:1},r.next()<.5?{hat:2,whip:1}:{hat:1,whip:2},{...one(r.next()<.5),bell:1}];
  let sw=false,prev='';const N=g.map(x=>{if(x.bell)sw=!sw;const act=r.pick(ACTS.filter(a=>a!==prev));prev=act;const to=r.pick(TWO),rev=1+(sw?x.whip:x.hat),pass=sw?x.hat:x.whip;
    return{to,act,hat:x.hat,whip:x.whip,bell:!!x.bell,who:pass%2?oth(to):to,want:rev%2?OPP[act]:act}});
  return N.filter(x=>x.who==='A').length===3&&N.filter(x=>x.to==='A').length===3?N:null}
const times=n=>['not at all','once','twice'][n],cmd=c=>c.s.night[c.st.n??0],dizzy=c=>c.st.n===6;
const shout=c=>`Command ${(c.st.n??0)+1} of 6. "${WHO[cmd(c).to].toUpperCase()}! ${cmd(c).act.toUpperCase()}!"`;
const seenBy=(c,r)=>{const x=cmd(c),n=c.st.n??0,b=c.s.night.map((y,i)=>y.bell&&i<=n?i+1:0).filter(Boolean);return r==='A'?`As he shouted it, he tipped his HAT ${times(x.hat)}.`:`As he shouted it, he cracked his WHIP ${times(x.whip)}. His boot has rung the floor BELL ${b.length?'on command '+b.join(' and again on command '):'on no command so far'}.`};
const dizzyT=r=>r==='A'?'He is dizzy, and you have his MOUSTACHE. He has obeyed that moustache all his life. WEAR it and give the order.':'He is dizzy, and Lefty has his MOUSTACHE. He has obeyed that moustache all his life. Lefty can WEAR it and give the order.';
const perform={usage:c=>dizzy(c)?null:'do <jump | duck | spin | freeze | sing | hush | nothing>   (both choose; then you perform together)',do(a,c){if(dizzy(c))return'He has run out of commands. '+dizzyT(c.role);const x=words(a)[0];if(x!=='nothing'&&!OPP[x])return'Choose jump, duck, spin, freeze, sing, hush or nothing.';
  c.st.ch??={};c.st.ch[c.role]=x;const o=oth(c.role);if(!c.st.ch[o]){c.tell(o,`${WHO[c.role]} has chosen and is WAITING FOR YOU. Choose what YOU will do (it may be nothing).`);return`You get ready: ${x.toUpperCase()}. Waiting for ${WHO[o]} to choose. (You may still change your mind.)`}
  const e=cmd(c),ch=c.st.ch;c.st.ch={};const did=`Lefty: ${ch.A.toUpperCase()}. Righty: ${ch.B.toUpperCase()}. `;
  if(ch[e.who]===e.want&&ch[oth(e.who)]==='nothing'){c.st.n=(c.st.n??0)+1;
    if(dizzy(c)){const t=did+'Perfect! He has turned everything inside out six times, and now he cannot remember which way he meant any of it. He sways. ';c.tell(o,t+dizzyT(o));return t+dizzyT(c.role)}
    const t=did+['"Thtop underthtanding me!" The crowd stamps its empty boots.','A single hat is thrown in the air, by nobody.','"Beginnerth\' luck!"','The hats are swaying in time now.','The Ringmaster is biting his whip.'][c.st.n-1]+' ';
    c.tell(o,t+shout(c)+' '+seenBy(c,o));return t+shout(c)+' '+seenBy(c,c.role)}
  const on=TWO.filter(r=>ch[r]!=='nothing');
  const m=did+(on.length===0?'You both stand there. Somebody\'s empty hat coughs. He always wants exactly one of you to act.':on.length===2?'You both act at once and the crowd groans. He always wants exactly ONE of you, and the other doing NOTHING.':on[0]!==e.who&&ch[on[0]]===e.want?'The crowd cheers the act, then points every hat at the OTHER performer. Right act, wrong artiste.':on[0]===e.who?'The crowd applauds the choice of artiste, but winces at the act. Right performer, wrong act.':'The crowd winces twice. Wrong performer, wrong act.')+' The same command stands.';
  c.tell(o,m);return c.wrong(m)}};

// ---------- 11 padlock: teeth from the handle; Righty's pins start at the key's TIP; tooth + pin = 5, once the slipped pin is lifted ----------
const METAL=['iron','copper','silver','bone','glass','wooden'];
const fitsN=(teeth,pins,lift)=>teeth.filter((t,i)=>t+pins[3-i]-(3-i===lift?1:0)===5).length;
function mkLock(r){const slip=r.int(0,3),set=[0,0,0,0].map((_,i)=>r.int(1,i===slip?3:4)),pins=set.map((q,i)=>q+(i===slip?1:0)),co=x=>x.map(v=>5-v),rev=x=>[...x].reverse();if(new Set(set).size<3)return null;
  const good=co(rev(set)),low=(k,not)=>{const j=r.pick([0,1,2,3].filter(j=>j!==not&&k[j]>1));if(j==null)return k;const x=[...k];x[j]--;return x};
  // the wrong keys: not reversed; same numbers as the pins; blind to the slipped pin; one tooth too short; right teeth shuffled
  const keys=[good,co(set),pins,low(co(rev(pins)),3-slip),low(good,3-slip),r.shuffle(good)];
  if(new Set(keys.map(String)).size!==6||keys.some(k=>k.some(t=>t<1||t>4)||fitsN(k,pins)===4))return null;
  const open=[];keys.forEach((k,x)=>{for(let i=0;i<4;i++)if(fitsN(k,pins,i)===4)open.push([x,i])});if(open.length!==1||open[0]+''!==[0,slip]+'')return null;
  const names=r.shuffle(METAL);return{pins,slip,ring:METAL.map(n=>({n,teeth:keys[names.indexOf(n)]})),good:names[0]}}
const pick=(a,c)=>{const L=c.s.lock,r=c.role;let p;
  if(r==='A'){const k=L.ring.find(k=>words(a).includes(k.n));if(!k)return'Which key? '+METAL.join(', ')+'.';p=commit(c,k.n,`You have the ${k.n} key at the keyhole, ready to turn.`)}
  else{const n=num1(a,1,4);if(n==null)return'Which pin? 1 to 4, counting from the one nearest to you.';p=commit(c,n,`You have a finger under pin ${n}, ready to lift it.`)}
  if(p.wait)return p.wait;const okK=p.A===L.good,okP=p.B-1===L.slip,n=fitsN(L.ring.find(k=>k.n===p.A).teeth,L.pins,p.B-1),lead=`Righty holds up pin ${p.B} while Lefty turns the ${p.A} key. `;
  if(okK&&okP)return c.win(lead+'CLACK. All four teeth fit. "Ooooh," sighs the padlock, "that wath the THPOT," and it goes so limp with relief that it slides off its chain. The gate swings open. On hooks behind it, on Righty\'s side, hang TWO LANTERNS.');
  const m=lead+(okP?'No giggle: that IS the ticklish pin. ':'"Hee hee hee! Not THERE!" It GIGGLES: that is not the pin that slipped. ')+(okK?'No yelp: that IS the right key. ':'"YEEOWCH!" It YELPS: that is the wrong key. ')+`${['None','One','Two','Three','All'][n]} of the four teeth fitted. It spits the key out, and the pin drops back.`;
  c.tell(oth(r),m);return c.wrong(m)};

// ---------- 12 handshake: shadow = size x 12 / paces ----------
const STA=['boot','anchor','fish','moon','flag','star'],STB=['hat','spoon','crab','kite','bell','leaf'],PACES=[1,2,3,4,6,12];
const shad=(e,i,j)=>({ha:e.h[0]*12/e.dA[i],hb:e.h[1]*12/e.dB[j],ra:e.a[0]*12/e.dA[i],rb:e.a[1]*12/e.dB[j]});
function mkEnd(r){const h=[r.int(1,3),r.int(1,3)],a=[r.int(1,3),r.int(1,3)];if(h[0]===h[1]||a[0]===a[1])return null;const e={h,a,dA:r.shuffle(PACES),dB:r.shuffle(PACES)},level=[];
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){const q=shad(e,i,j);if(q.ha===q.hb)level.push([i,j,q.ra+q.rb])}if(level.length<3)return null;
  const[x,y,gap]=r.pick(level);return level.filter(p=>p[2]===gap).length===1&&gap>=7&&gap<=36?{...e,x,y,gap}:null}
const canvasT=(c,i,j)=>{const e=c.s.end,q=shad(e,i,j),t=q.ra+q.rb;return`Lefty's shadow: hand ${q.ha} squares up, arm reaching ${q.ra} across. Righty's shadow: hand ${q.hb} up, arm reaching ${q.rb} across. The arms cover ${t} squares and the gap is ${e.gap} (${t===e.gap?'exactly right':t<e.gap?`${e.gap-t} short`:`${t-e.gap} too many, they overlap`}), and the hands are ${q.ha===q.hb?'level':'not level'}.`};
const JEER=['"Ha! You have thaken handth with a tent."','"Wath that a handthake or a flag in dithtreth?"','"My thadow ith ENORMOUTH and ith not laughing. Yeth it ith."','"Do thtop. The canvath ith tickling."'];

// ---------- 13 carousel: one walks round the outside, one turns at the hub ----------
const RCOL=['amber','teal','scarlet','ivory','purple','emerald','indigo','pink'];
const HOP={hare:'The hare sniffs the pole, thumps twice and hops off.',goat:'The goat eats the nameplate, does not like it, and climbs down.',walrus:'The walrus slides off with a noise like a wet trombone.',bear:'The bear hugs the pole, finds it cold, and comes back.',swan:'The swan looks at the pole as if it had been sick, and glides off.',camel:'The camel sits down backwards, sighs, and gets off.',lion:'The lion yawns, turns round three times, and steps off.',stag:'The stag gets his antlers stuck, blames you, and jumps down.'};
// up[i], beast[i], plate[i] by pole i (Righty's number i+1). Lefty passes sa, sa-1, sa-2...
function mkRing(r){const u=[...Array(8)].map(()=>r.int(0,1)),n=u.reduce((a,b)=>a+b),rot=(a,k)=>a.map((_,i)=>a[(i+k)%8]).join(''),v=[...u].reverse();if(n<3||n>5)return null;
  for(let k=0;k<8;k++)if(rot(v,k)===u.join('')||k&&rot(u,k)===u.join(''))return null; // never fits forwards; fits backwards in one way only
  return{col:r.shuffle(RCOL),beast:r.shuffle(BEASTS),plate:r.shuffle([...'AAAABBBB']),up:u,sa:r.int(0,7)}}
const upNow=c=>c.st.up??=[],full=c=>upNow(c).length===8,poleN=(g,r,i)=>r==='A'?`the ${g.col[i]} pole`:`pole ${i+1}`;
const poleT=(c,r,i)=>{const g=c.s.ring;return`${r==='A'?g.col[i]:'pole '+(i+1)}: ${g.up[i]?'HIGH':'low'}, ${upNow(c).includes(i)?`the ${g.beast[i]} is up and shining`:g.plate[i]===r?`nameplate "${g.beast[i].toUpperCase()}"`:'nameplate on the far side'}`};
const cargo=(c,r)=>c.s.ring.beast.filter((_,i)=>c.s.ring.plate[i]!==r&&!upNow(c).includes(i)).sort();
const mount=r=>({usage:c=>full(c)||!cargo(c,r).length?null:`mount <beast> on <${r==='A'?'lamp colour':'pole number'}>`,do(a,c){const g=c.s.ring,o=oth(r),w=words(a),b=BEASTS.find(x=>w.includes(x));
  if(full(c))return'All eight are up. It is time to RIDE.';if(!cargo(c,r).length)return`Your four are all up. Help ${WHO[o]} with the rest.`;if(!b)return'Mount which beast? You carry: '+cargo(c,r).join(', ')+'.';
  const home=g.beast.indexOf(b);if(upNow(c).includes(home))return`The ${b} is already up, and shining.`;if(g.plate[home]===r)return`${WHO[o]} is carrying the ${b}. You carry: ${cargo(c,r).join(', ')}.`;
  const num=['one','two','three','four','five','six','seven','eight'],i=r==='A'?g.col.findIndex(x=>w.includes(x)):(()=>{const m=a.match(/\d+/);return m?+m[0]-1:num.findIndex(x=>w.includes(x))})();
  if(!(i>=0&&i<8))return r==='A'?'On which pole? Name its lamp colour, e.g. mount '+b+' on '+RCOL[0]+'.':'On which pole? Give its number, 1 to 8, e.g. mount '+b+' on 1.';if(upNow(c).includes(i))return`The ${g.beast[i]} is already shining on ${poleN(g,r,i)}.`;
  if(i!==home){const up=upNow(c),pal=up.length?g.beast[up[up.length-1]]:null;if(pal){c.st.up=up.slice(0,-1);c.all.inv.push('brass '+pal)}
    const t=`Wrong pole, and it BUCKS. ${HOP[b]}${pal?` The ${pal} hops off its own pole too, to keep it company. Back to ${upNow(c).length} of 8.`:''}`;c.tell(o,`${WHO[r]} tries the ${b} on one of the poles. ${t}`+(pal&&cargo(c,o).includes(pal)?` The ${pal} is back in your arms.`:''));return c.wrong(t+(pal&&cargo(c,r).includes(pal)?` The ${pal} is back in your arms.`:''))}
  c.st.up=[...upNow(c),i];spend(c,'brass '+b);const t=q=>`The ${b} snaps onto ${poleN(g,q,i)} and lights up from the inside. ${full(c)?'That is all EIGHT! The carousel groans, turns, and spins faster and faster, until the middle of it is a round, bright hole with cold air blowing out of it. "That ith the way OUT," says the Ringmaster in a very small voice. Both of you: RIDE.':`${upNow(c).length} of 8.`}`;c.tell(o,t(o));return t(r)}});
const ride={usage:c=>full(c)&&!c.st[c.role]?'ride   (you leave when you are both aboard)':null,do(a,c){if(!full(c))return`It will not move while poles are empty. ${upNow(c).length} of 8 beasts are up.`;const r=c.role,o=oth(r);if(c.st[r]){return`You are aboard. Waiting for ${WHO[o]}.`}c.st[r]=1;
  if(!c.st[o]){c.tell(o,`${WHO[r]} has jumped aboard and is WAITING FOR YOU. RIDE!`);return`You jump aboard and hang on. Waiting for ${WHO[o]}.`}return c.solve('You are both aboard. Eight brass beasts put their heads down and gallop.')}};

// ---------- fairness checks, run on every new game: each puzzle solved the long way round, from what the players see ----------
const fair={
  gate:g=>g.deals.every(d=>new Set(d.words).size===4&&d.words.every((w,t)=>turnT(g.holes,t).map(([y,x])=>d.grid[y][x]).join('')===w)&&[0,1,2,3].filter(t=>(g.bite+t)%4===d.crumbs).join()===String(d.t)),
  taste:taste=>PROP.flatMap((_,p)=>MANNER.filter((_,m)=>thrill({taste},p,m))).length===1,
  gal:g=>new Set(Object.values(g.move)).size===4&&g.prog.every(l=>l in g.move),
  organ:g=>{const fit=[];for(const l of['in','out'])for(let n=2;n<=6;n++){const d=drumTurn(g,n,l);if(d.right&&d.turns===1)fit.push([n,l])}return fit.length===1&&fit[0]+''===[g.k,g.lever]+''},
  dice:D=>D.every(({n,top})=>{let sum=7-top,fit=0;for(let i=1;i<n;i++){const up=i%6+1;sum+=up+(7-up)}for(let a=3;a<=6;a++)for(let b=1;b<=6;b++)if(hidden({n:a,top:b})===sum)fit++;return fit===1&&sum===hidden({n,top})})};
const sure=(k,r,f)=>gen(r,q=>{const x=f(q);return fair[k](x)?x:null});
const INTRO=(me,you,side)=>`Midnight. The dead fairground switched itself on, you both went in for a look, and the tent laced itself shut behind you. It is much bigger inside. A tannoy crackles. "AT LAST! My headliners! LEFTY AND RIGHTY! I am the RINGMASTER, I am forty feet tall, and nobody leaves until I say so!"
Far away at the back, behind a chained gate, stands the MIDNIGHT CAROUSEL. It goes only one way: OUT. But its eight poles are EMPTY, because the Ringmaster has unscrewed its eight little BRASS BEASTS. By a very old contract he must pay you one whenever an act succeeds. He intends to be difficult about it. Win all eight.
You are ${me}, on the ${side}. Your partner is ${you}.`;

export default{
 id:'carnival-r2',title:'The Midnight Carnival: The Last Show',v2:true,collect:BEASTS.map(b=>'brass '+b),
 roles:{A:{name:'THE GREAT LEFTY',intro:INTRO('LEFTY','RIGHTY','left')},B:{name:'THE GREAT RIGHTY',intro:INTRO('RIGHTY','LEFTY','right')}},
 outro:'Round once, round twice, and then no tent at all: only wet grass, cold air and ordinary stars. The eight brass beasts settle on the lawn, looking pleased. Behind you the lights of the carnival go out, row by row. In the top hat you are somehow holding, a man the size of a teapot clears his throat. "It wath... adequate." A long pause. "Thame time tomorrow?" And from somewhere in the dark, thrown with real love, comes one last cabbage.',
 setup(r){const mkTaste=r=>{const n=r.int(0,1),sp=r.int(0,1),p=r.pick(PROP).tags,m=r.pick(MANNER).tags;return{A:[p[n],m[sp]],B:[p[1-n],m[1-sp]]}};
  return{gate:sure('gate',r,mkGate),critics:r.pick(TWO),taste:sure('taste',r,mkTaste),saw:gen(r,mkSaw),gal:sure('gal',r,mkGallery),x:gen(r,genX),organ:sure('organ',r,mkOrgan),dice:sure('dice',r,mkDice),cups:gen(r,genCups),lion:gen(r,genLion),night:gen(r,genNight),lock:gen(r,mkLock),end:gen(r,mkEnd),ring:gen(r,mkRing)}},
 stages:[
 stage({id:'gate',quick:true,gives:['fuse'],note3d:'The ticket is a real card you spin and hold up against the glowing gate, whose rubbery face acts out every word it is told.',
  view:per(r=>c=>`THE STAGE DOOR: a turnstile with a huge, obedient MOUTH${r==='A'?', covered in glowing LETTERS':', and in your hand a punched TICKET, exactly as big as that mouth'}. It opens its lips only for the right four-letter WORD, and swallows a ticket only the RIGHT WAY UP. ${r==='A'?'You are close enough to see it and shout. Righty, behind you, has the ticket and a long arm.':'Lefty, in front of you, is close enough to see the letters and shout. You reach over and feed in the ticket.'} Word and ticket must arrive together.
The tannoy: "My gate does whatever it is told. And it takes a bite out of every ticket, always with the same corner of its mouth, and NEVER wipes. Disgusting. I trained it myself."${pend(c,r)}`),
  things:{A:{'glowing letters':c=>`Sixteen letters in a square, four rows of four, as you face the gate:\n${deal(c).grid.map(g=>'    '+[...g].join(' ')).join('\n')}`,'mouth of the gate':c=>`Its lips run all round the square of letters. They are clean, except at the ${CORNER[deal(c).crumbs].toUpperCase()} corner: soggy paper crumbs.`},
   B:{'punched ticket':c=>`A square card, held however it came out of your pocket. O is a punched hole, # is solid card:\n${ticket(c.s.gate)}\nThe ${CORNER[c.s.gate.bite]} corner is missing: toothmarks, from last time. The back is solid black, so this side must face you, but nothing says which edge is the top.`}},
  verbs:{A:{shout:{usage:'shout <four-letter word>   (happens when Righty has the ticket ready too)',do:serve}},B:{feed:{usage:'feed <0-3>   (quarter-turns CLOCKWISE from how you hold the ticket now; happens when Lefty is ready to shout)',do:serve}}},
  win:{by:'A',verb:'take',what:'the FUSE',view:'THE STAGE DOOR stands open. A glass FUSE lies on the step, a little damp.',text:'You wipe the FUSE on the Ringmaster\'s poster. In you both go, into the dark. Something square is bolted to the wall beside you: a fuse box.',other:'Lefty picks up the FUSE and wipes it on the Ringmaster\'s poster. In you both go, into the dark.'},
  hints:['The ticket has holes and the gate has letters. Lay one over the other in your minds and read the letters that show through, row by row, like a book.','Four ways to turn the ticket, four real words. The gate always bites with the same corner, and the crumbs show which. Turn the ticket (do not flip it) until its bitten corner sits on the crumbs. That is how to feed it, and the word you then read is the one to shout.',c=>{const d=deal(c);return`Righty: feed ${d.t}. Lefty: shout ${d.words[d.t].toLowerCase()}`}],
  solution:(s,st)=>{const d=s.gate.deals[(st.k||0)%6];return redo(queued(st),[['A','shout '+d.words[d.t].toLowerCase()],['B','feed '+d.t]])}}),

 stage({id:'warmup',after:['gate'],needs:['fuse'],gives:['cannonball','brass hare'],combos:36,note3d:'Stands of floating hats and coats wrap round the stage; each stand reacts on one side only, with sound and flying vegetables, and the act is performed live.',
  start:{by:'A',verb:'use',item:'fuse',view:{A:'THE STAGE, pitch dark. Beside you a FUSE BOX hangs open with one empty slot, and you are holding a fuse.',B:'THE STAGE, pitch dark. Lefty is standing next to an open FUSE BOX, with the fuse.'},text:'CLUNK. A thousand bulbs. You are on a stage in somebody else\'s sequins, and every seat holds an empty hat and coat, leaning forward.',other:'CLUNK. Lefty puts the fuse in. A thousand bulbs. You are on a stage in somebody else\'s sequins, and every seat holds an empty hat and coat, leaning forward.'},
  view:per(r=>c=>{const l=c.st.log||[];return`THE WARM-UP. "Thrill BOTH stands with ONE act!" ${r==='A'?'You choose the PROP, Righty chooses the MANNER.':'You choose the MANNER, Lefty chooses the PROP.'} Only you can hear the ${STAND[r]}; only ${WHO[oth(r)]} can hear the ${STAND[oth(r)]}.
Each stand secretly loves exactly two tags: one tag found on props and one found on manners. An act with both of its loves thrills it; one love only half pleases it.${l.length?'\nWhat your stand did so far: '+l.slice(-8).map(([p,m])=>`${PROP[p].key} + ${MANNER[m].key}: ${heard(c.s,r,p,m)}`).join('; ')+'.':''}${c.st[r]!=null?`\nYou are ready with: ${(r==='A'?PROP:MANNER)[c.st[r]].key}. Waiting for ${WHO[oth(r)]}.`:c.st[oth(r)]!=null?'\n'+waits(c,r):''}`}),
  things:{A:{'prop trunk':()=>'Six props, each with two tags: '+PROP.map(p=>`${p.key} (${p.tags.join(', ')})`).join('; ')+'.','programme, page 2':c=>programme(c.s,'B')},B:{'costume rail':()=>'Six manners, each with two tags: '+MANNER.map(p=>`${p.key} (${p.tags.join(', ')})`).join('; ')+'.','programme, page 1':c=>programme(c.s,'A')}},
  verbs:{A:{prop:{usage:'prop <name>, e.g. prop tuba   (the act begins when you have both chosen)',do:warm(PROP)}},B:{manner:{usage:'manner <name>, e.g. manner stilts   (the act begins when you have both chosen)',do:warm(MANNER)}}},
  win:{by:'B',verb:'take',what:'the CANNONBALL and the BRASS HARE',view:'THE STAGE is ankle-deep in vegetables. At the front lie an iron CANNONBALL and a little BRASS HARE.',text:'The hare goes in your pocket: your first beast. The CANNONBALL goes under your arm, with a grunt. "The next act is ACROSS THE MOAT," says the tannoy. "What a pity about the bridge."',other:'Righty pockets the BRASS HARE, your first beast, and heaves up the CANNONBALL. "The next act is ACROSS THE MOAT," says the tannoy. "What a pity about the bridge."'},
  hints:['Change one thing at a time and tell each other exactly what your own stand did. Then read each other your programme pages.','One of the stands is full of critics. They clap politely when bored, and throw vegetables when thrilled. For them, boos are the goal.',c=>{const[p,m]=warmAns(c.s);return`Lefty: prop ${PROP[p].key}. Righty: manner ${MANNER[m].key}.`}],
  solution:(s,st)=>{const[p,m]=warmAns(s);return redo({B:st.B!=null},[['A','prop '+PROP[p].key],['B','manner '+MANNER[m].key]])}}),

 stage({id:'seesaw',quick:true,after:['warmup'],needs:['cannonball'],gives:['cork','brass goat'],note3d:'You are the weights: a see-saw as long as a bus tips and groans over a black moat under both players, with a slightly drunk goat on it.',
  tip:{B:'You are hugging the cannonball, and it comes with you. Just STEP out onto the plank.'},
  view:per(r=>c=>{const s=c.s.saw;return`A giant SEE-SAW is the only way over the moat. It locks into a bridge if you BOTH get on and it hangs exactly LEVEL. A BRASS GOAT with a bottle of fizz already sits on the LEFT arm. Lefty steps onto the left arm too; Righty steps onto the right arm, hugging the cannonball. Paces run 1 to 6 from the middle on each arm${r==='A'?', and there is room to stand beside the goat':''}.
A plate: "EACH LOAD PULLS ITS SIDE DOWN BY ITS WEIGHT x ITS PACES. LOADS ON ONE SIDE ADD UP."
A weighing machine bellows at you: "${r==='A'?`YOUR FRIEND RIGHTY, WITH CANNONBALL: ${s.R} CABBAGES! MY SPRINGS! MY POOR SPRINGS!`:`YOUR FRIEND LEFTY: ${s.L} CABBAGES! AND THAT IS BREATHING IN!`}" It will not discuss your own weight.
${r==='A'?`The goat has a label: "${s.g} CABBAGES". It sits with its back to you, so you cannot see its pace number.`:`From your side you can read the goat's pace number: ${goatAt(c.s,c.st)}. You cannot see what it weighs.`}${pend(c,r)}`}),
  verbs:both({step:{usage:'step <1-6>   (the pace you stand on, on your own arm; you step on together)',do:step}}),
  win:{by:'A',verb:'take',what:'the CORK and the BRASS GOAT',view:'THE SEE-SAW hangs level behind you, locked. At Lefty\'s feet lie a fat CORK and the BRASS GOAT, fast asleep.',text:'You tuck the BRASS GOAT under one arm, where it snores, and toss Righty the CORK. Ahead are bright lights: a shooting gallery. Its gun has no ammunition. "What a shame!" says the tannoy.',other:'Lefty tucks the snoring BRASS GOAT under one arm and tosses you the CORK. Ahead are bright lights: a shooting gallery. Its gun has no ammunition. "What a shame!" says the tannoy.'},
  hints:['Everything you need about yourself is known to your partner. Swap: who weighs what, and where does the goat sit?','Pull = weight x paces. The goat\'s pull plus Lefty\'s pull must equal Righty\'s pull. Work out the goat first, then try Lefty on pace 1, 2, 3... until the total is a multiple of Righty\'s weight.',c=>{const s=c.s.saw,g=goatAt(c.s,c.st),[a,b]=sawFits(s,g)[0];return`Goat ${s.g} x ${g}, plus Lefty ${s.L} x ${a}, is ${s.R*b}, which is Righty ${s.R} x ${b}. Lefty: step ${a}. Righty: step ${b}`}],
  solution:(s,st)=>{const[a,b]=sawFits(s.saw,goatAt(s,st))[0];return redo(queued(st),[['A','step '+a],['B','step '+b]])}}),

 stage({id:'gallery',after:['seesaw'],needs:['cork'],gives:['cloakroom token','brass walrus'],combos:144,note3d:'Tin silhouettes glide on two rails at real depth, so the cork visibly takes longer to reach the back; coloured lamps burn out one by one overhead.',
  start:{by:'B',verb:'load',item:'cork',view:{A:'THE SHOOTING GALLERY. You are behind the counter with the trigger. Righty is at the rail with an EMPTY cork gun, and has the cork.',B:'THE SHOOTING GALLERY. In front of you an EMPTY cork GUN is bolted to the rail, and you have exactly one cork.'},text:'Pop! It fits as if it were made for it. The cork is on a string, so it will come back after every shot. The machinery wakes up.',other:'Righty loads the cork gun. The machinery wakes up, and a row of coloured lamps lights above you.'},
  view:{A:c=>`THE SHOOTING GALLERY. Knock down a tin DUCK (front rail) and a tin WALRUS (back rail). A curtain hides them from you; Righty sees them, and aims. You have the TRIGGER and see the LAMPS.
Nothing moves until the machine CLICKS. Each click burns out ONE lamp, always the leftmost. The next eight, left to right: ${[...Array(8)].map((_,k)=>lampAt(c.s,gal(c).t+k)).join(', ')}. The sign that explained the colours has been unscrewed.
${galState(c)}`,
   B:c=>`THE SHOOTING GALLERY. Knock down a tin DUCK and a tin WALRUS. You AIM; Lefty has the trigger, behind a curtain, and sees some lamps that you cannot.
Pegs 1 to 12 run left to right on both rails, and the rails loop: right of 12 is 1 again. One belt drives both targets, so they always move together, and only when the machine CLICKS.
Now: ${birds(c)}\n${galState(c)}`},
  things:{B:{'gun barrel':()=>'Engraved: "CORK FLIGHT. Front rail: 2 clicks. Back rail: 4 clicks. The targets keep moving while the cork flies. You hit whatever is at your peg AFTER the last click."'}},
  verbs:{A:{click:{usage:'click   (one click of the machine, without firing)',do(a,c){const l=lampAt(c.s,gal(c).t),m=tick(c);c.tell('B',`CLICK. ${cap(slid(m))}. Now ${birds(c)} Lamps burned so far: ${c.st.t}.`);return`CLICK. The ${l} lamp burns out. You hear the rails do something, or nothing. Next up: ${lampAt(c.s,c.st.t)}. Lamps burned so far: ${c.st.t}.`}},
    fire:{usage:'fire   (once Righty has aimed)',do(a,c){const st=gal(c);if(!st.aim)return'The gun is pointing at the floor. Righty has to aim it first.';const[i,p]=st.aim,used=[];for(let k=0;k<FLY[i];k++){used.push(lampAt(c.s,st.t));tick(c)}st.aim=null;const q=st.pos[i],name=BIRD[i].slice(4),burn=`POP. The cork flies at peg ${p} on the ${RAIL[i]} rail for ${FLY[i]} clicks (lamps: ${used.join(', ')}). `;
     if(q===p){st.hit[i]=true;if(st.hit.every(Boolean))return c.win(burn+`CLANG! The ${name} falls flat, and that is BOTH. Out of the hollow tin walrus rolls a BRASS one. The cork bounces into the till, which spits out a CLOAKROOM TOKEN. "Perfectly honest gun," says the tannoy bitterly.`);
      const t=burn+`CLANG! The ${name} falls flat. Only the ${BIRD[1-i].slice(4)} is left.`;c.tell('B',t+` Now ${birds(c)}`);return t}
     const d=mod(q-p+6,12)-6,t=burn+`Tink. A miss: by then the ${name} was at peg ${q}, ${Math.abs(d)} to the ${d>0?'right':'left'}.`;c.tell('B',t+` Now ${birds(c)}`);return c.wrong(t)}}},
   B:{aim:{usage:'aim <front|back> <peg 1-12>',do(a,c){const st=gal(c),i=/front|duck/.test(a)?0:/back|walrus/.test(a)?1:-1,m=a.match(/\d+/),p=m?+m[0]:0;if(i<0||p<1||p>12)return'Name a rail (front or back) and a peg from 1 to 12.';if(st.hit[i])return'That one is already flat.';st.aim=[i,p];c.tell('A',`Righty aims at peg ${p} on the ${RAIL[i]} rail and is WAITING FOR YOU. You can fire.`);return`Aimed at peg ${p} on the ${RAIL[i]} rail. Lefty can fire. (You can still change it.)`}}}},
  win:{by:'B',verb:'take',what:'the BRASS WALRUS and the CLOAKROOM TOKEN',view:'THE SHOOTING GALLERY is still. On the rail lie a BRASS WALRUS and a CLOAKROOM TOKEN.',text:'You collect the BRASS WALRUS and the TOKEN, and flick the token to Lefty. The back wall of the gallery, which was only painted cloth, falls down. Behind it: the cloakroom.',other:'Righty collects the BRASS WALRUS and flicks the CLOAKROOM TOKEN to you. The back wall of the gallery, which was only painted cloth, falls down. Behind it: the cloakroom.'},
  hints:['Click a few times. One of you names the lamp that went out, the other says what the targets did.','Each colour always moves the belt the same way. Once you know the four colours, add up the next 2 lamps (duck) or 4 lamps (walrus) to see where the target will be when the cork arrives.',c=>{const st=gal(c),i=st.hit.indexOf(false);return`${Object.entries(c.s.gal.move).map(([k,m])=>`${k}: ${m===0?'stays':(m>0?'right ':'left ')+Math.abs(m)}`).join(', ')}. Right now, Righty: aim ${RAIL[i]} ${lead(c.s,st.t,st.pos,i)}. Lefty: fire.`}],
  solution:(s,st)=>{const o=[];let t=st.t||0,pos=[...(st.pos||s.gal.pos)];for(let i=0;i<2;i++){if(st.hit?.[i])continue;o.push(['B',`aim ${RAIL[i]} ${lead(s,t,pos,i)}`],['A','fire']);for(let k=0;k<FLY[i];k++){const m=s.gal.move[lampAt(s,t++)];pos=pos.map(p=>peg(p+m))}}return o}}),

 stage({id:'cloakroom',after:['gallery'],needs:['cloakroom token'],gives:['organ crank','brass bear'],combos:64,note3d:'Objects visibly turn inside out as they cross the wall; the frames swing round on their hinges to face the other player after every use.',
  start:{by:'A',verb:'insert',item:'token',key:'cloakroom token',view:{A:'THE CLOAKROOM. A brass SLOT in the counter in front of you says ONE TOKEN. You have the token. Behind the counter it is dark, and something large is snoring in stereo.',B:'THE CLOAKROOM. A brass SLOT in the counter says ONE TOKEN. Lefty has the token. Behind the counter it is dark, and something large is snoring in stereo.'},text:'Clink. The lamps come up, and a wall slides out of the floor between you and Righty.',other:'Clink. Lefty pays. The lamps come up, and a wall slides out of the floor between you and Lefty.'},
  view:per(r=>c=>{const p=cloak(c),t=p.t.filter(t=>t[0]===r).map(t=>'the '+OBJ[t[1]][0]),d=FR.filter((f,i)=>p.d[i]===r);
   return`THE CLOAKROOM. Two stuffed BEARS in uniform bar the way, one on your side of the wall and one on ${WHO[oth(r)]}'s. Each will step aside for one particular kind of gift ON HIS OWN SIDE, but only when both bears have theirs at the same moment.
Three empty FRAMES hang in the wall between you. What goes in one side comes out the other as some sort of OPPOSITE, and then that frame swings round to face the other way.
   On your side: ${t.length?t.join(' and '):'nothing'}.
   Frames facing you (the ones you can push into): ${d.length?d.join(', '):'none'}.${glad(c.s.x,p,r)?' Your bear is gazing at his gift with love, but he waits for his colleague.':''}`}),
  things:{A:{'shelf':c=>shelfT(c,'A'),'note pinned to the bear':c=>`It is about the OTHER bear, on Righty's side: "He only accepts something ${wantsT(c.s.x.want.B)}."`},
   B:{'shelf':c=>shelfT(c,'B'),'note pinned to the bear':c=>`It is about the OTHER bear, on Lefty's side: "He only accepts something ${wantsT(c.s.x.want.A)}."`}},
  verbs:per(r=>({
   push:{usage:'push <thing> into <frame>',do(a,c){const p=cloak(c),w=words(a),f=FR.findIndex(x=>w.includes(x)),mine=p.t.map((t,i)=>[t,i]).filter(x=>x[0][0]===r),o=oth(r);
     if(!mine.length)return'There is nothing on your side to push. The bear offers you his elbow, then thinks better of it.';
     if(f<0)return'Into which frame? There is a gilt one, an iron one and a bamboo one.';
     const sc=mine.map(([t,i])=>[OBJ[t[1]][0].split(' ').filter(x=>w.includes(x)).length,i]).sort((x,y)=>y[0]-x[0]);if(!sc[0][0]&&(sc.length>1||w.some(x=>!['into','in','the','it','frame',FR[f]].includes(x))))return'You do not have that on your side. You have: '+mine.map(([t])=>OBJ[t[1]][0]).join(' and ')+'.';
     if(p.d[f]!==r)return`The ${FR[f]} frame has its back to you. Just now it can only be entered from ${WHO[o]}'s side.`;
     const i=sc[0][1],was=OBJ[p.t[i][1]][0],n=xStep(c.s.x.masks,p,[i,f]),now=OBJ[n.t[i][1]];c.st.p=n;
     const t=q=>q===r?`You push the ${was} into the ${FR[f]} frame. On ${WHO[o]}'s side it arrives as the ${now[0].toUpperCase()}: ${now[1]}.`:`${WHO[r]} pushes the ${was} into the ${FR[f]} frame. On your side it arrives as the ${now[0].toUpperCase()}: ${now[1]}.`;
     if(xDone(c.s.x,n)){const end=' Both bears sniff, sigh, and step aside in perfect unison. The wall sinks into the floor. Where they stood lie a BRASS BEAR and a long iron ORGAN CRANK. "Traitors," says the tannoy. "I stuffed you MYSELF."';return c.win(t(r)+end,t(o)+end)}
     const turned=q=>q===r?' The frame swings round and shows you its back.':' The frame swings round to face you.',happy=q=>glad(c.s.x,n,q)?' Your bear clasps his paws. This is exactly what he wanted. Now for his colleague.':'';
     c.tell(o,t(o)+turned(o)+happy(o));return t(r)+turned(r)+happy(r)}},
   ring:{usage:'ring   (the counter bell: everything goes back to how it began)',do(a,c){c.st.p=structuredClone(c.s.x.start);c.tell(oth(r),`DING. ${WHO[r]} rings the bell, and everything in the cloakroom is back where it began.`);return'DING. Everything in the cloakroom is back where it began.'}}})),
  win:{by:'B',verb:'take',what:'the BRASS BEAR and the ORGAN CRANK',view:'THE CLOAKROOM. The bears have stepped aside. Where they stood lie a BRASS BEAR and a long iron ORGAN CRANK, and behind them a dark archway leads on.',text:'You take the BRASS BEAR and pass the ORGAN CRANK to Lefty. Through the archway stands a fairground organ as big as a house, blocking the whole passage. You squeeze round behind it.',other:'Righty takes the BRASS BEAR and passes the ORGAN CRANK to you. Through the archway stands a fairground organ as big as a house, blocking the whole passage. Righty squeezes round behind it.'},
  hints:['Say exactly what went in and exactly what came out, every time. Size, heat and noise are what count.','Each frame always turns the same one or two of size, heat and noise into their opposites. Learn all three frames, then plan. Every push also changes sides, and each frame must be used from alternate sides.',c=>'ring, then '+xCmds(c.s.x).map(([w,t])=>`${WHO[w]}: ${t}`).join('; ')+'.'],
  solution:s=>[['A','ring'],...xCmds(s.x)]}),

 stage({id:'organ',quick:true,after:['cloakroom'],needs:['organ crank'],gives:['brass swan'],note3d:'A real gear train runs through the organ; one player winds it from the front while the other slides a wheel in or out behind, and the music really plays the way the drum turns.',
  tip:{A:'The crank slots into its socket. Now say how many full turns, for example: crank 2'},
  view:{A:c=>{const g=c.s.organ;return`A dead FAIRGROUND ORGAN blocks the passage. Your CRANK fits the socket at the front. The organ plays its tune, and opens, when its tune DRUM makes exactly ONE full turn in the direction of its painted arrow. Righty, behind it, can see the drum and has a lever. You wind and Righty sets the lever, together.
Your crank has a ratchet: it only turns CLOCKWISE. A chain of toothed wheels runs from it to the drum, each touching the next:
   CRANK WHEEL (${g.crank} teeth) - ${g.front.map(n=>`wheel (${n} teeth)`).join(' - ')} - (slot in the wall)
Your last wheel touches, through the slot, the first wheel on Righty's side. They are two different wheels.
Stamped here: "WHEELS THAT TOUCH TURN OPPOSITE WAYS. NO TOOTH EVER SLIPS."${pend(c,'A')}`},
   B:c=>{const g=c.s.organ;return`A dead FAIRGROUND ORGAN blocks the passage. You are BEHIND it, with the tune DRUM and a LEVER. The organ plays its tune, and opens, when the drum makes exactly ONE full turn in the direction of its painted arrow. Lefty, at the front, winds the crank while you set the lever, together.
The chain of toothed wheels comes from Lefty's side, each touching the next:
   (slot in the wall) - ${g.back.map(n=>`wheel (${n} teeth)`).join(' - ')} - [gap] - DRUM WHEEL (${g.drum} teeth)
Your first wheel touches, through the slot, the last wheel on Lefty's side. They are two different wheels.
Lever IN: one extra little wheel (${g.little} teeth) fills the gap. Lever OUT: the gap closes up and its neighbours touch each other.
The painted arrow: "${CW(g.arrow).toUpperCase()}, as seen from the FRONT, by the person with the crank."${pend(c,'B')}`}},
  verbs:{A:{crank:{usage:'crank <2-6>   (full turns, clockwise; happens when Righty is ready at the lever too)',do:play}},B:{lever:{usage:'lever <in | out>   (happens when Lefty is ready at the crank too)',do:play}}},
  win:{by:'B',verb:'take',what:'the BRASS SWAN',view:'THE ORGAN has swung open like a door. A BRASS SWAN sits among the pipes on Righty\'s side.',text:'The BRASS SWAN goes in your pocket and hisses. Beyond the organ the passage ends at a stall with a very crooked sign: DICE. The Ringmaster blows his nose. "NOTHING happened. Who wants to GAMBLE?"',other:'Righty pockets the BRASS SWAN, which hisses. Beyond the organ the passage ends at a stall with a very crooked sign: DICE. The Ringmaster blows his nose. "NOTHING happened. Who wants to GAMBLE?"'},
  hints:['Two separate questions. The lever: which way will the drum turn when Lefty winds clockwise? The crank: how many teeth have to go by for the drum to go round once?','Every touch flips the direction, so count the touches in the whole chain, through the slot too; the little wheel adds one more. For the number of turns the wheels in between do not matter at all: only the crank wheel and the drum wheel do.',c=>`Lefty: crank ${c.s.organ.k}. Righty: lever ${c.s.organ.lever}`],
  solution:(s,st)=>redo(queued(st),[['A','crank '+s.organ.k],['B','lever '+s.organ.lever]])}),

 stage({id:'dice',quick:true,after:['organ'],gives:['hairbrush','brass camel'],note3d:'You build a teetering tower of giant dice together, one stacking from below, one setting the last die from a ladder; then it is lifted apart, die by die, to show the hidden faces.',
  view:{A:c=>`THE DICE STALL. A heap of giant DICE. The Ringmaster bets you a BRASS CAMEL that you cannot build a tower that HIDES exactly the right number of spots. He is whispering that number down a speaking tube, and only Righty can hear it.
Righty stacks the dice from the counter. You are up a ladder and set down the LAST die, on the very top: you choose which number of spots shows on top of the tower.
A sign up here, where Righty cannot see it: "ALL MY DICE ARE HONEST. On each one, opposite faces add up to 7."${pend(c,'A')}`,
   B:c=>`THE DICE STALL. A heap of giant DICE, and a speaking tube, through which the Ringmaster hisses in your ear: "Build me a tower whose UNSEEN spots add up to exactly ${hidden(bet(c.s,c.st))}! Unseen, mark you: every face lying flat against another die, and the one flat on the counter. I bet my BRASS CAMEL! I bet my... never mind!"
You stack the dice at the counter, one on top of another, and choose HOW MANY there are. Lefty, up a ladder, sets down the last of them and chooses which face shows on the very top.${pend(c,'B')}`},
  verbs:{A:{crown:{usage:'crown <1-6>   (the spots that show on the very top; happens when Righty is ready to stack)',do:build}},B:{stack:{usage:'stack <3-6>   (how many dice in the whole tower; happens when Lefty is ready with the last one)',do:build}}},
  win:{by:'A',verb:'take',what:'the BRASS CAMEL and the HAIRBRUSH',view:'THE DICE STALL. On the counter, next to the ruins of the tower, lie a BRASS CAMEL and a silver HAIRBRUSH.',text:'You pocket the BRASS CAMEL and toss the HAIRBRUSH to Righty. "INTERVAL!" shrieks the tannoy. "I need to lie down!" Two sideshows light up, side by side: a table of cups, and a very large lion who badly needs brushing.',other:'Lefty pockets the BRASS CAMEL and tosses you the HAIRBRUSH. "INTERVAL!" shrieks the tannoy. "I need to lie down!" Two sideshows light up, side by side: a table of cups, and a very large lion who badly needs brushing.'},
  hints:['Take ONE die in the tower, not the top one. Two of its faces are hidden, the upper and the lower. What do those two add up to, whatever the die?','Every die hides 7, except that the top one is showing its upper face. So the tower hides 7 for each die, less the spots on top. Find how many dice go just past his number, then take off the rest with the top.',c=>{const d=bet(c.s,c.st);return`7 x ${d.n} is ${7*d.n}, less ${d.top} is ${hidden(d)}. Righty: stack ${d.n}. Lefty: crown ${d.top}`}],
  solution:(s,st)=>{const d=bet(s,st);return redo(queued(st),[['A','crown '+d.top],['B','stack '+d.n]])}}),

 stage({id:'cups',after:['dice'],gives:['false moustache'],combos:625,note3d:'One camera above a glass-dark table, one crouched below it looking up through five holes; replay both sets of swaps in full 3D, gasps rippling through the crowd.',
  view:per(r=>()=>`SIDESHOW: THE CUPS. (Do this and the lion in any order.) Five cups, numbered 1 to 5. The Ringmaster hid something under one of them. Then one GLOVE made swaps ABOVE the table, which only Lefty saw, and another made swaps BELOW it, which only Righty saw. Nobody knows how the two gloves' swaps were interleaved.
A swap exchanges whatever is under two cups. The crowd saw everything: it GASPED whenever the hidden thing moved, and was silent whenever it did not. "Lucky guesses are worth nothing! Show me its WHOLE journey!"`),
  things:{A:{'glove above the table':c=>'It made four swaps, in this order. '+swaps(c.s.cups.A)+' Between them, any number of swaps may have happened below.'},B:{'glove below the table':c=>'It made four swaps, in this order. '+swaps(c.s.cups.B)+' Between them, any number of swaps may have happened above.'}},
  verbs:both({trace}),
  win:{by:'A',verb:'pocket',what:'the FALSE MOUSTACHE',view:'SIDESHOW: THE CUPS. The right cup is tipped over, and there lies the Ringmaster\'s FALSE MOUSTACHE.',text:'You pocket the FALSE MOUSTACHE. It tries to curl round your finger. "I look perfectly ORDINARY without it!" says the tannoy. "Do not look at me!"',other:'Lefty pockets the FALSE MOUSTACHE. "I look perfectly ORDINARY without it!" says the tannoy. "Do not look at me!"'},
  hints:['Forget the silent swaps at first. Every gasp moved the thing from where it was to somewhere new.','The gasping swaps must join end to end like dominoes, with each glove\'s swaps in its own order. If several chains fit, use the silent swaps: at that moment the thing must have been under neither of those two cups.',c=>'trace '+c.s.cups.path],
  solution:s=>[['B','trace '+s.cups.path]]}),

 stage({id:'lion',tip:{B:'Just BRUSH him with it.'},after:['dice'],needs:['hairbrush'],gives:['brass lion'],combos:729,note3d:'One huge moth-eaten lion fills the ring; one player is nose to nose with his face, the other is behind him with the tail, and neither can see round him.',
  view:{A:c=>`SIDESHOW: THE LION. Moth-eaten, enormous, very proud, and lying on something brass. Make him BLISSFUL and he will purr, and roll over. You are at the FACE end and cannot see his tail. His face is ${FACE[mood(c)[0]]}. You can only talk to him; Righty has the hairbrush.`,
   B:c=>`SIDESHOW: THE LION. Moth-eaten, enormous, very proud, and lying on something brass. Make him BLISSFUL and he will purr, and roll over. You are at the TAIL end, with the hairbrush, and cannot see his face. The tail is ${tailNow(c).toUpperCase()}.`},
  things:{A:{'tamer\'s notebook':'"WORDS TURN HIS TAIL. HANDS CHANGE HIS TEMPER. His moods, worst to best: FURIOUS, GRUMPY, BORED, CURIOUS, PLEASED, BLISSFUL. Climb gently: give him more joy than BLISSFUL can hold and he is mortified, and falls all the way to GRUMPY. He never acts at random."'},
   B:{'tail chart':'"WORDS TURN HIS TAIL. HANDS CHANGE HIS TEMPER. The tail has three positions: LIMP, SWISHING, STRAIGHT UP. It does not show how happy he is, but what he is in the mood FOR. The wrong treat for that tail costs him one step of temper. The right one lifts him one step, or two, and then the tail moves on, for he never wants the same thing twice running."'}},
  verbs:{A:{flatter:{usage:'flatter   (say something nice about his mane)',do:lionDo('flatter')},yawn:{usage:'yawn   (yawn at him, widely)',do:lionDo('yawn')},apologise:sorry},B:{brush:{usage:'brush   (brush his back half with the hairbrush)',do:lionDo('brush')},tickle:{usage:'tickle   (tickle him behind the knee)',do:lionDo('tickle')},apologise:sorry}},
  win:{by:'A',verb:'take',what:'the BRASS LION',view:'SIDESHOW: THE LION. He is asleep on his back, purring like a tractor, with Righty\'s hairbrush in his arms. The BRASS LION he was lying on is right in front of Lefty.',text:'You slide the BRASS LION out from under one enormous paw. He mumbles something fond. The hairbrush is his now.',other:'Lefty slides the BRASS LION out from under one enormous paw. The lion mumbles something fond. The hairbrush is his now.'},
  hints:['What you do at your end shows at the other end. After every action, ask your partner what changed.','Lefty\'s two actions only turn the tail, in opposite directions round the same circle of three. Brushing and tickling each please him in just ONE tail position. Find those two, then let Lefty set the tail before each treat, and finish exactly on BLISSFUL.',c=>{const L=c.s.lion;return`He likes brushing when the tail is ${TAIL[L.cyc[L.like.brush]]} and tickling when it is ${TAIL[L.cyc[L.like.tickle]]}. From any mood: apologise, then `+L.path.map(v=>`${v} (${talk(v)?'Lefty':'Righty'})`).join(', ')}],
  solution:s=>[['A','apologise'],...s.lion.path.map(v=>[talk(v)?'A':'B',v])]}),

 stage({id:'opposite',tip:{A:'The moustache is for wearing: wear moustache. But only once he is too dizzy to snatch it back.'},after:['cups','lion'],needs:['false moustache'],gives:['key ring'],combos:1000,note3d:'A half-lowered curtain cuts the giant Ringmaster in two: from the high platform you see only hat and shoulders, from the pit only whip hand and boots.',
  hush:dizzy,
  view:per(r=>c=>dizzy(c)?`THE COMMAND PERFORMANCE is over. The Ringmaster is swaying behind his curtain. ${dizzyT(r)}`:`THE COMMAND PERFORMANCE. The Ringmaster storms on in person, one hand over his bare top lip. "Interval OVER! You will do EXACTLY what I want! Thix commandth!" But what he shouts is not what he wants. Work out what he really wants. Each time, ONE of you performs one act and the other does NOTHING.
Opposites: JUMP and DUCK, SPIN and FREEZE, SING and HUSH.
${r==='A'?'From your high platform a half-lowered curtain hides everything below his shoulders.':'From the pit a half-lowered curtain hides everything above his belt.'} ${shout(c)} ${seenBy(c,r)}${c.st.ch?.[r]?`\nYou are ready to: ${c.st.ch[r].toUpperCase()}. Waiting for ${WHO[oth(r)]}.`:c.st.ch?.[oth(r)]?'\n'+waits(c,r):''}`),
  things:{A:{'rule card, left half':'"WHIP: each crack means the OTHER performer must do it, not the one he named. BELL: from the command on which it rings, HAT and WHIP trade meanings with each other. A second ring trades them back, starting with that very command." The rest is torn off.'},B:{'rule card, right half':'"HAT: each tip turns the act into its opposite. Gestures add up, one after another. MOUSTACHE: without it he is not himself, and every ACT he shouts comes out as the opposite of the act he wants, even before you count any gestures. (Names he gets right.)" The rest is torn off.'}},
  verbs:{A:{do:perform,wear:{usage:c=>dizzy(c)?'wear moustache':null,do(a,c){if(!dizzy(c))return'Not yet. While he is this wide awake he would only snatch it back. Get through his six commands first.';
     const t=' "RINGMASTER! GIVE US YOUR KEYS!" He salutes before he can stop himself. A KEY RING sails over the curtain and lands in the pit. "I hate that mouthtache," he says, and runs.';return c.win('You stick the moustache on and boom:'+t,'Lefty sticks the moustache on and booms:'+t)}}},B:{do:perform}},
  win:{by:'B',verb:'take',what:'the KEY RING',view:'THE STAGE is empty. The Ringmaster has fled. In the pit, where Righty stands, lies his KEY RING.',text:'You scoop up the KEY RING, toss it to Lefty, and you both run after him, to the chained gate at the back of the tent. He has squeezed UNDER it. You dive after him, and the chain snaps tight before Lefty can follow.',other:'Righty tosses you the KEY RING, and you both run after him, to the chained gate at the back of the tent. He has squeezed UNDER it. Righty dives after him, and the chain snaps tight before you can follow.'},
  hints:['You each see gestures whose meaning is on the other\'s half of the card. And who has his moustache?','His bare lip flips the act once, every time. Each hat tip flips it again; each whip crack passes it to the partner. Once the bell has rung, hats pass and whips flip, until it rings again.',c=>{if(dizzy(c))return'Lefty: wear moustache';const e=cmd(c);return`Command ${(c.st.n??0)+1}: ${WHO[e.who]} does ${e.want}, ${WHO[oth(e.who)]} does nothing. (Ask again for the next one.)`}],
  solution:(s,st)=>[...s.night.slice(st.n??0).flatMap((e,i)=>redo(i?null:st.ch,[[e.who,'do '+e.want],[oth(e.who),'do nothing']])),['A','wear moustache']]}),

 stage({id:'padlock',quick:true,after:['opposite'],needs:['key ring'],gives:['two lanterns'],note3d:'A padlock as big as a door, open at the back; one player slides the key in while the other reaches in and holds up a pin, and the whole thing squirms.',
  tip:{A:'Choose one key and turn it, for example: turn iron'},
  view:{A:c=>`A ticklish PADLOCK the size of a door chains the GATE shut. Righty, on the far side, can reach into its open back and hold up ONE pin while you turn ONE key.
Engraved above the keyhole, a tunnel 5 notches high: "PINS HANG FROM MY CEILING, TEETH STAND ON MY FLOOR. EACH TOOTH AND ITS PIN MUST FILL MY 5 NOTCHES EXACTLY. BUT ONE OF MY PINS HAS SLIPPED A NOTCH TOO LOW. IT TICKLES." So no key will fit until that pin is lifted.
Your RING OF SIX KEYS: how many notches high the four teeth stand, from the HANDLE to the TIP:
${c.s.lock.ring.map(k=>`   ${k.n.padEnd(6)}  handle | ${k.teeth.join(' ')} > tip`).join('\n')}${pend(c,'A')}`,
   B:c=>`A ticklish PADLOCK the size of a door chains the GATE shut. Lefty, on the other side, has the keyhole and the keys. You are on the far side, at the lock's open BACK, and can hold up ONE pin, by one notch, while Lefty turns a key.
You look along the inside of the keyhole, towards Lefty: whatever Lefty pushes in comes towards you, tip first.
Four iron PINS hang from its ceiling. How many notches each hangs down now, pin 1 being the one NEAREST TO YOU:
${c.s.lock.pins.map((p,i)=>`   pin ${i+1}: ${p}`).join('\n')}${pend(c,'B')}`},
  verbs:{A:{turn:{usage:'turn <key>, e.g. turn iron   (happens when Righty is ready with a pin)',do:pick}},B:{lift:{usage:'lift <pin 1-4>   (holds that pin up one notch; happens when Lefty is ready with a key)',do:pick}}},
  win:{by:'B',verb:'take',what:'the TWO LANTERNS',view:'THE GATE is open. Behind it, on hooks on Righty\'s side, hang TWO LANTERNS. Everything beyond them is dark.',text:'You lift down the TWO LANTERNS. Beyond the gate one great canvas hangs from roof to floor, and you slip round behind it.',other:'Righty lifts down the TWO LANTERNS. Beyond the gate one great canvas hangs from roof to floor. Righty slips round behind it with the lanterns. You stay in front.'},
  hints:['Picture the key going in. Which of its teeth ends up nearest to Righty? And if a pin hangs far down, how much room is left for the tooth under it?','The TIP goes in first, so pin 1 meets the LAST tooth on Lefty\'s list. Look for a key where three teeth make 5 with their pins and one makes 6: that one is the pin to lift.',c=>`From handle to tip the key reads ${c.s.lock.ring.find(k=>k.n===c.s.lock.good).teeth.join(' ')}. Lefty: turn ${c.s.lock.good}. Righty: lift ${c.s.lock.slip+1}`],
  solution:(s,st)=>redo(queued(st),[['A','turn '+s.lock.good],['B','lift '+(s.lock.slip+1)]])}),

 stage({id:'handshake',after:['padlock'],needs:['two lanterns'],gives:['brass stag'],combos:36,note3d:'Real lanterns throw the shadows of two real cut-outs on a vast canvas; moving one towards its light makes it a giant. The reveal of the tiny Ringmaster is a camera move.',
  start:{by:'B',verb:'hang',item:'lanterns',key:'two lanterns',view:{A:'THE LAST CANVAS hangs in front of you from roof to floor, dark and blank. Righty is behind it, with the lanterns.',B:'BEHIND THE LAST CANVAS. Two empty lantern HOOKS dangle in front of you, and you have two lanterns.'},text:'You hang them up. Light! In front of each lantern stands a little cardboard cut-out on a rail: Cardboard Lefty and Cardboard Righty, each with one arm held out.',other:'Light! Righty has hung the lanterns behind the canvas, and an ENORMOUS shadow in a top hat springs up on your side.'},
  view:{A:c=>`THE LAST CANVAS. An ENORMOUS shadow in a top hat, 12 squares tall, looms on it: "It only openth for two thadowth THAKING HANDTH! Mine are buthy!"
Behind it stand little cardboard cut-outs of you both, each holding out an arm. You slide Cardboard Lefty along its rail to one of six marks: ${STA.join(', ')}. Righty slides Cardboard Righty. When both are placed, the lanterns flash and you see the shadows. Only you can.
The hands clasp when they are LEVEL and the two arms together EXACTLY span the gap. (The two shoulders always stay ${c.s.end.gap} squares apart; everything else about a shadow can grow and shrink.)${c.st.last?`\nLast flash (Lefty on ${STA[c.st.last[0]]}, Righty on ${STB[c.st.last[1]]}): ${canvasT(c,...c.st.last)}`:''}${placed(c,'A')}`,
   B:c=>`BEHIND THE LAST CANVAS. Its way opens for two shadows SHAKING HANDS: hands LEVEL, and the two arms together EXACTLY spanning the gap. Only Lefty, in front, sees the shadows. When both cut-outs are placed on a mark, the lanterns flash.
You see both cut-outs edge-on, so you cannot tell how big they are, but you see how many PACES each mark is from its lantern. The canvas is 12 paces from every lantern.
   Cardboard Lefty: ${STA.map((x,i)=>`${x} ${c.s.end.dA[i]}`).join(', ')}.
   Cardboard Righty (yours): ${STB.map((x,i)=>`${x} ${c.s.end.dB[i]}`).join(', ')}.
In a corner burns a third, very small lantern. Exactly 1 pace in front of it stands somebody in a top hat, 1 canvas square tall. He has seen you looking.${c.st.last?`\nLast flash: Lefty on ${STA[c.st.last[0]]}, Righty on ${STB[c.st.last[1]]}.`:''}${placed(c,'B')}`},
  verbs:per(r=>({slide:{usage:`slide <${(r==='A'?STA:STB).join(' | ')}>   (when both cut-outs are placed, the lanterns flash)`,do(a,c){const L=r==='A'?STA:STB,o=oth(r),i=L.findIndex(x=>words(a).includes(x));if(i<0)return'Your marks are: '+L.join(', ')+'.';c.st[r]=i+1;if(!c.st[o]){c.tell(o,`${WHO[r]} has slid Cardboard ${WHO[r]} to the ${L[i]} and is WAITING FOR YOU. Place yours.`);return`Cardboard ${WHO[r]} stands on the ${L[i]}. Waiting for ${WHO[o]}. (You can still move it.)`}
     const e=c.s.end,x=c.st.A-1,y=c.st.B-1,q=shad(e,x,y);if(q.ha===q.hb&&q.ra+q.rb===e.gap)return c.win('FLASH. Two shadow hands meet in the middle of the canvas, and shake. The canvas splits from top to bottom, and the enormous shadow shrinks, and shrinks, down to its owner: a man the SIZE OF A TEAPOT, in a very good hat. "It wath the LIGHTING," he says stiffly. "And thtilts." He throws down a BRASS STAG at Lefty\'s feet. "The latht one. Take it."');
     c.st.last=[x,y];c.st.A=c.st.B=0;const j=JEER[(c.st.n=(c.st.n||0)+1)%JEER.length],back=` The canvas stays shut. ${j} Both cut-outs slide back.`,T={A:`FLASH (Lefty on ${STA[x]}, Righty on ${STB[y]}). ${canvasT(c,x,y)}${back}`,B:`FLASH. Lefty on ${STA[x]}, ${plural(e.dA[x],'pace')} from the lantern; Righty on ${STB[y]}, ${plural(e.dB[y],'pace')}. Only Lefty saw the shadows.${back}`};c.tell(o,T[o]);return c.wrong(T[r])}}})),
  win:{by:'A',verb:'take',what:'the BRASS STAG',view:'THE LAST CANVAS has split open. In front of it stands the Ringmaster, a man the size of a teapot, not meeting your eye. The BRASS STAG lies at Lefty\'s feet.',text:'You pick up the BRASS STAG. That is all eight. Righty climbs through the torn canvas, and there it stands, right in front of you both: the Midnight Carousel. Its eight poles are waiting. You share out the beasts, four each.',other:'Lefty picks up the BRASS STAG. That is all eight. You climb through the torn canvas, and there it stands, right in front of you both: the Midnight Carousel. Its eight poles are waiting. You share out the beasts, four each.'},
  hints:['Flash once from any two marks. Then one of you has shadow sizes and the other has distances. Also: how tall is the Ringmaster really, how far from his lantern, and how tall is his shadow?','Halve the paces from the lantern and the whole shadow doubles, arm included: shadow = real size x 12 / paces. From one flash you can work out both real hands and arms. Then list the pairs of marks that make the hands level, and pick the one whose arms fill the gap.',c=>{const e=c.s.end;return`Lefty: slide ${STA[e.x]}. Righty: slide ${STB[e.y]}.`}],
  solution:(s,st)=>redo(st,[['A','slide '+STA[s.end.x]],['B','slide '+STB[s.end.y]]])}),

 stage({id:'carousel',after:['handshake'],needs:BEASTS.map(b=>'brass '+b),combos:4096,note3d:'One player walks round the outside while the other turns on the spot at the hub, so the same ring streams past them in opposite directions; each beast lights up as it snaps home, and then the ring spins into a portal.',
  hush:full,
  view:per(r=>c=>full(c)?`THE MIDNIGHT CAROUSEL is spinning, all eight beasts blazing, and the middle of it is a round, bright hole full of cold night air. ${c.st[r]?`You are aboard. Waiting for ${WHO[oth(r)]}.`:c.st[oth(r)]?`${WHO[oth(r)]} is aboard and WAITING FOR YOU. RIDE!`:'Both of you: RIDE!'}`
   :`THE MIDNIGHT CAROUSEL. Eight POLES in a ring, ${upNow(c).length?`${upNow(c).length} of them filled`:'all empty'}. Put every brass beast back on its own pole, and it will take you OUT. ${r==='A'?'You are on the OUTSIDE, and know the poles by the colour of their lamps. Righty stands at the hub in the middle.':'You stand at the HUB in the middle, and know the poles by the numbers on them. Lefty is on the outside.'} Each pole has one nameplate; some you can read, and some only ${WHO[oth(r)]} can.
The Ringmaster sits on the ticket box, swinging his legs. "You will never line it up. And they get LONELY: put one on the wrong pole, and it takes a friend off with it."
   You carry: ${cargo(c,r).join(', ')||'nothing more'}.`),
  things:{A:{'ring of poles':c=>'You walk once round the outside, keeping the carousel on your LEFT hand. The poles you pass, in order:\n'+[...Array(8)].map((_,k)=>'   '+poleT(c,'A',mod(c.s.ring.sa-k,8))).join('\n')+'\nThen you are back at the first. HIGH or low is where the pole\'s saddle has stopped.'},
   B:{'ring of poles':c=>'You stand at the hub, facing out, and turn on the spot to your RIGHT. The poles that come past your nose, in order:\n'+[...Array(8)].map((_,k)=>'   '+poleT(c,'B',k)).join('\n')+'\nThen you are facing the first again. HIGH or low is where the pole\'s saddle has stopped.'}},
  verbs:per(r=>({mount:mount(r),ride})),
  hints:['Your partner can read the nameplates for your beasts, but calls the poles by other names. Find something about the poles you can BOTH see, and use it to line up your two lists.','Compare the HIGHs and lows. You began at different poles. Also: walk round the outside with the ring on your left, then stand inside and turn right. Those go round in OPPOSITE directions, so read one list backwards.',c=>{if(full(c))return'Both of you: ride.';const g=c.s.ring;return g.beast.map((b,i)=>[b,i]).filter(([,i])=>!upNow(c).includes(i)).map(([b,i])=>g.plate[i]==='B'?`Lefty: mount ${b} on ${g.col[i]}`:`Righty: mount ${b} on ${i+1}`).join('. ')+'.'}],
  solution:(s,st)=>[...s.ring.beast.map((b,i)=>[b,i]).filter(([,i])=>!st.up?.includes(i)).map(([b,i])=>s.ring.plate[i]==='B'?['A',`mount ${b} on ${s.ring.col[i]}`]:['B',`mount ${b} on ${i+1}`]),['A','ride'],['B','ride']]})
 ]};
function shelfT(c,r){const t=cloak(c).t.filter(t=>t[0]===r).map(t=>`The ${OBJ[t[1]][0]}: ${OBJ[t[1]][1]}.`);return t.length?t.join(' '):'Empty. Your bear looks at you as if this is your fault.'}
function placed(c,r){const L=r==='A'?STA:STB;return c.st[r]?`\nCardboard ${WHO[r]} stands on the ${L[c.st[r]-1]}. Waiting for ${WHO[oth(r)]}.`:c.st[oth(r)]?'\n'+waits(c,r):''}
