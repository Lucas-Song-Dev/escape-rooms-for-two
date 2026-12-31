import{rng}from'./engine.mjs';
const flip=r=>r==='A'?'B':'A';
const num=a=>parseInt(a.match(/-?\d+/)?.[0]);
const cap=t=>t[0].toUpperCase()+t.slice(1);
// Bounded generator: fn returns null on a bad try. The fallback replays a stream known to succeed.
const gen=(r,fn)=>{for(let i=0;i<400;i++){const x=fn(r);if(x)return x}const f=rng(1);for(let i=0;i<20000;i++){const x=fn(f);if(x)return x}throw Error('generator')};
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
function bfs(start,moves,step,done){const q=[[start,[]]],seen=new Set([JSON.stringify(start)]);while(q.length){const[p,path]=q.shift();if(done(p))return path;for(const m of moves(p)){const n=step(p,m),k=JSON.stringify(n);if(!seen.has(k)){seen.add(k);q.push([n,[...path,m]])}}}return null}

// ---- c1 warps: a figure is [height,width]
const WNAME={A:['wavy','cracked','brass'],B:['oval','smoky']},WALL=[...WNAME.A,...WNAME.B];
const warp=([h,w],[k,n])=>k==='h*'?[h*2,w]:k==='w*'?[h,w*2]:k==='h+'?[h+n,w]:k==='w+'?[h,w+n]:[w,h];
const warpAll=(s,order)=>order.reduce((f,n)=>warp(f,s.warps[WALL.indexOf(n)]),s.fig);
const QUIP1=['"I am NOT that shape. The camera adds a chin."','"You have made me into a shelf. I have never been so insulted, and I have read my reviews."','"My mother would not know me. Mind you, she says that already."','"Again! From the top! Wherever that is now!"'];
function genWarp(r){const a=r.int(1,3),b=r.int(1,3),fig=[r.int(2,6),r.int(2,6)];if(fig[0]===fig[1]||fig[0]===a||fig[1]===b)return null;
  const s={fig,warps:r.shuffle([['h*',2],['w*',2],['h+',a],['w+',b],['swap',0]])},all=perms(WALL),order=r.pick(all),i=order.findIndex(n=>s.warps[WALL.indexOf(n)][0]==='swap');
  if(i<1||i>3)return null;s.door=warpAll(s,order);s.order=order;
  const n=all.filter(o=>warpAll(s,o)+''===s.door+'').length;return n<=4&&s.door[0]!==s.door[1]?s:null}

// ---- c2 exchange: traits are bits (1 huge, 2 hot, 4 loud); state {t:[[side,bits],[side,bits]],d:[side a frame can be entered from]}
const FR=['gilt','iron','bamboo'];
const OBJ=[['frozen pea','tiny, icy cold and perfectly silent'],['ice swan','enormous, freezing cold and silently disapproving'],['birthday candle','tiny, hot to the touch and making no sound'],['bread oven','enormous, hot and not making a sound'],['frosty whistle','tiny, cold as a tap in January, and shrieking all by itself'],['ice cream van','enormous, frosted all over, and jingling at full volume'],['firecracker','tiny, red hot and going off with a bang every few seconds'],['steam organ','enormous, scalding hot and playing itself, loudly']];
const wants=b=>`${b&1?'too big to get his arms around':'small enough to tuck behind his ear'}, ${b&2?'toasty enough to warm his paws':'cold enough to soothe his paws'}, and ${b&4?'noisy enough to keep him awake':'quiet enough to sleep beside'}`;
const xMoves=p=>p.t.flatMap((t,i)=>p.d.flatMap((d,f)=>d===t[0]?[[i,f]]:[]));
const xStep=(masks,p,[i,f])=>({t:p.t.map((t,j)=>j===i?[flip(t[0]),t[1]^masks[f]]:t),d:p.d.map((d,j)=>j===f?flip(d):d)});
const xDone=(s,p)=>['A','B'].every(r=>p.t.some(t=>t[0]===r&&t[1]===s.want[r]));
const glad=(s,p,r)=>p.t.some(t=>t[0]===r&&t[1]===s.want[r]);
const xPath=s=>bfs(s.start,xMoves,(p,m)=>xStep(s.masks,p,m),p=>xDone(s,p));
function xCmds(s){let p=s.start;return xPath(s).map(m=>{const[side,b]=p.t[m[0]];p=xStep(s.masks,p,m);return[side,`push ${OBJ[b][0]} into ${FR[m[1]]}`]})}
function genX(r){const masks=r.sample([1,2,4,3,5,6],3),two=masks.filter(m=>[3,5,6].includes(m)).length;if(two<1||two>2||(masks[0]^masks[1])===masks[2])return null;
  const[a,b]=r.sample([0,1,2,3,4,5,6,7],2),[c,d]=r.sample([0,1,2,3,4,5,6,7],2);
  const s={masks,start:{t:[['A',a],['B',b]],d:r.shuffle(r.pick([['A','A','B'],['A','B','B']]))},want:{A:c,B:d}};
  const p=xPath(s);if(!p||p.length<4||p.length>5)return null;const by=xCmds(s).filter(x=>x[0]==='A').length;return by>=2&&p.length-by>=2?s:null}

// ---- c3 waltz: 5 wide, 4 deep, each in their OWN coordinates, glass at row 0
const DW=5,DD=4,DIR={left:[-1,0],right:[1,0],toward:[0,-1],away:[0,1]};
const free=(f,x,y)=>x>=0&&x<DW&&y>=0&&y<DD&&!f.wall.includes(y*DW+x);
const hop1=(f,i,[dx,dy])=>{const x=i%DW+dx,y=Math.floor(i/DW)+dy;return free(f,x,y)?y*DW+x:i};
const mir=m=>m==='left'?'right':m==='right'?'left':m;
const wStep=(s,p,m)=>[hop1(s.A,p[0],DIR[m]),hop1(s.B,p[1],DIR[mir(m)])];
const WSTART=[17,17];
const wPath=s=>bfs(WSTART,()=>Object.keys(DIR),(p,m)=>wStep(s,p,m),p=>p[0]===s.A.mark&&p[1]===s.B.mark);
const wCmds=s=>wPath(s).map(m=>m==='left'||m==='right'?['A','slide '+m]:['B','stride '+m]);
const drawFloor=(f,me)=>'   ~~~ glass ~~~\n'+[0,1,2,3].map(y=>'   '+[0,1,2,3,4].map(x=>{const i=y*DW+x;return i===me?(i===f.mark?'@':'Y'):i===f.mark?'X':f.wall.includes(i)?'#':'.'}).join('  ')).join('\n');
function genW(r){const mk=()=>{const c=r.sample([...Array(20).keys()].filter(i=>i!==17),5);return{mark:c[0],wall:c.slice(1)}},s={A:mk(),B:mk()};
  const m=s.A.mark,mirrored=Math.floor(m/DW)*DW+(4-m%DW);if(mirrored===s.B.mark||m===17)return null;
  const p=wPath(s);if(!p||p.length<7||p.length>10)return null;const sl=p.filter(x=>x==='left'||x==='right').length;return sl>=3&&p.length-sl>=3?s:null}

// ---- c4 kaleidoscope: r,y,b are bits, 0 is clear
const GLASS={0:'clear',1:'red',2:'yellow',4:'blue'},MIX={0:'white',1:'red',2:'yellow',3:'orange',4:'blue',5:'purple',6:'green'};
const at=(ring,off,w)=>ring[(w-off+8)%8];
const mixAt=(s,o,w)=>at(s.ring.A,o.A,w)|at(s.ring.B,o.B,w);
const WIN={A:[0,2,4,6],B:[1,3,5,7]};
const ringText=(s,o,role)=>[0,1,2,3,4,5,6,7].map(w=>`${w+1} ${GLASS[at(s.ring[role],o[role],w)]}`).join(', ');
function genK(r){const mk=()=>r.shuffle([0,1,2,4,...r.sample([0,0,1,1,2,2,4,4],4)]),s={ring:{A:mk(),B:mk()}},g={A:r.int(1,7),B:r.int(1,7)};
  s.want=[0,1,2,3,4,5,6,7].map(w=>mixAt(s,g,w));s.goal=g;
  const off=[];for(let A=0;A<8;A++)for(let B=0;B<8;B++)off.push({A,B});const fits=ws=>off.filter(o=>ws.every(w=>mixAt(s,o,w)===s.want[w])).length;
  const two=ws=>ws.filter(w=>[3,5,6].includes(s.want[w])).length;
  return fits([0,1,2,3,4,5,6,7])===1&&two(WIN.A)>=1&&two(WIN.B)>=1&&fits(WIN.A)>1&&fits(WIN.B)>1&&s.want.includes(0)?s:null}
const kst=c=>{c.st.A??=0;c.st.B??=0;return c.st};

// ---- c5 corridor: green deepens at every 5th image, pink at every 6th; twelve images always show two deepenings
const LAST=44;
const shade=(t,n)=>{let k=t.base;for(let i=1;i<=n;i++)if(i%t.every===t.phase)k+=t.step;return k};
const same=(t,n)=>[...Array(LAST+8).keys()].filter(i=>i>0&&shade(t,i)===shade(t,n));
function genC(r){const s={green:{base:r.int(1,5),step:r.int(2,5),every:5,phase:r.int(2,5)%5},pink:{base:r.int(1,5),step:r.int(2,5),every:6,phase:r.int(2,6)%6}};
  const good=[];for(let n=13;n<=LAST;n++){const both=same(s.green,n).filter(i=>same(s.pink,n).includes(i));if(Math.min(...same(s.green,n),...same(s.pink,n))>12&&both.length>=2&&both.filter(i=>i%2===n%2).length===1)good.push(n)}
  if(good.length<5)return null;for(let k=0;k<60;k++){s.at=r.sample(good,5);if(s.at.every((n,i)=>Math.abs(n-s.at[(i+1)%5])>=6))return s}return null}
const hides=c=>c.s.cor.at[(c.st.n||0)%5];
const nearest=t=>[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>`${n}: shade ${shade(t,n)}`).join(', ')+'. Image 1 faces you, 2 has its back to you, 3 faces you, and so on';
const knock={usage:'knock <image number>   (1 is the nearest; either of you may knock, but agree first, because a wrong knock makes him move)',do(a,c){const n=num(a);if(!(n>=1))return'Knock on which image? Give its number, counting 1 as the nearest.';
  if(n>99)return'You lean in and squint. That is less a corridor and more a rumour. Try a smaller number.';
  const h=hides(c);if(n===h)return c.solve(`KNOCK KNOCK. "Nobody in!" says image ${n}, and then, "...drat." The Ringmaster bursts out of the cape holding a pair of SILVER SCISSORS. SNIP! He cuts something in the air between you and your partner, drops the scissors and runs.`,`Your partner knocks on image ${n}. The cape yelps. The Ringmaster tumbles out with SILVER SCISSORS, goes SNIP at the empty air between the two of you, drops them and runs. What did he just cut?`);
  const t=c.role==='A'?c.s.cor.green:c.s.cor.pink,col=c.role==='A'?'green':'pink',hit=shade(t,n)===shade(t,h);
  c.st.n=((c.st.n||0)+1)%5;c.tell(flip(c.role),`Your partner knocked on image ${n}. Wrong one. The cape gathers its skirts and scuttles to a different depth. Look at it again.`);
  return c.wrong(`Image ${n} is only you, looking offended. (Its ${col} ${hit?'did match the cape, so something else was off':'did not match the cape'}.) A giggle: the cape scuttles off to a different depth. Look at it again.`)}};

// ---- c6 curtain: columns W X Y Z, rows 1-4. Packet = {c:[stack,...],r:[stack,...]}; the first name in a stack is the part that never moved
const COL=['w','x','y','z'],ROW=['1','2','3','4'];
const flat=()=>({c:COL.map(x=>[x]),r:ROW.map(x=>[x]),holes:[],snips:0,log:[]});
function foldP(p,from,to){for(const k of['c','r']){const S=p[k],n=S.length;if(n<2)continue;const a=S[0][0],b=S[n-1][0],h=n/2;
  if(from===a&&to===b){p[k]=S.slice(h).map((x,i)=>[...x,...S[h-1-i]]);return true}
  if(from===b&&to===a){p[k]=S.slice(0,h).map((x,i)=>[...x,...S[n-1-i]]);return true}}return false}
function snipP(p,c,r){const C=p.c.find(x=>x[0]===c),R=p.r.find(x=>x[0]===r);if(!C||!R)return 0;for(const x of C)for(const y of R)if(!p.holes.includes(x+y))p.holes.push(x+y);p.snips++;return C.length*R.length}
const foldsOf=p=>['c','r'].flatMap(k=>{const n=p[k].length;return n<2?[]:[[p[k][0][0],p[k][n-1][0]],[p[k][n-1][0],p[k][0][0]]]});
function genF(r){const p=flat(),cmds=[];for(let i=0;i<3;i++){if(i){const f=r.pick(foldsOf(p));foldP(p,...f);cmds.push(['A',`fold ${f[0]} onto ${f[1]}`])}const c=r.pick(p.c)[0],w=r.pick(p.r)[0];snipP(p,c,w);cmds.push(['B',`snip ${c}${w}`])}
  const top=p.holes.filter(h=>h[1]<'3').length;return p.holes.length===7&&top>=2&&top<=5?{want:[...p.holes].sort(),cmds}:null}
const drawCloth=(holes,rows)=>'      W X Y Z\n'+rows.map(r=>`   ${r}  `+COL.map(c=>holes.includes(c+r)?'O':'.').join(' ')).join('\n');
const cloth=c=>{c.st.p??=flat();return c.st.p};
const stk=S=>S.map(x=>x.length>1?`${x[0]} (over ${x.slice(1).join(',')})`:x[0]).join(' | ').toUpperCase().replaceAll('OVER','with').replaceAll(',',', ');
const clothText=p=>`   Columns now: ${stk(p.c)}\n   Rows now: ${stk(p.r)}\n   Layers: ${p.c[0].length*p.r[0].length}. Snips so far: ${p.log.length?p.log.join(', '):'none'}. Snips left: ${3-p.snips}.`;

// ---- c7 ring of eight mirrors. He hops AFTER both have moved: as far as the players are apart (plus a constant), turning round after every hop
const ring8=n=>((n-1)%8+8)%8+1;
const gap=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,8-d)};
const lands=(s,he,dir,a,b)=>ring8(he+dir*(gap(a,b)+s.plus));
const held=(he,a,b)=>a!==b&&gap(a,he)===1&&gap(b,he)===1;
const trap=(s,he,dir)=>{const x=ring8(he+dir*(2+s.plus));return[ring8(x-1),ring8(x+1)]};
const last=c=>{c.st.he??=c.s.last.he;c.st.dir??=c.s.last.dir;c.st.log??=[];return c.st};
const QUIP7=['"Too slow! Too slow! Also, too obvious!"','"I could do this all night. I HAVE done this all night. Since 1911."','"You there, on the left! No, the other left!"','"Do not crowd me. Actually do. I love a crowd."','"Is this a chase? I would have worn the other trousers."'];
const sees=(c,role)=>c.s.last.own[role].includes(last(c).he);
const catchView=(c,role)=>{const st=last(c);return`Eight tall mirrors stand in a ring, numbered 1 to 8, with 8 next to 1. The Ringmaster is loose inside the glass. You both take a place, and once you both have, he hops. He shows up for you only in mirrors ${c.s.last.own[role].join(', ')}; your partner sees him in the others. `+(sees(c,role)?`Right now he is in mirror ${st.he}, waving.`:'Right now none of your four mirrors has him.')+(st[role]?` You are waiting at mirror ${st[role]} for your partner to choose.`:'')};

export default{
 id:'carnival-c',title:'The Midnight Carnival: Hall of Mirrors',
 roles:{A:{name:'THE REAL ONE',intro:'Midnight. A dead fairground switches itself on, and only one attraction has its door open: the HALL OF MIRRORS. You step in. The door goes away. In the tall glass ahead stands your reflection, except that it is out of breath, and it is talking to you.\nA tannoy crackles. "Good EVENING! I am the Ringmaster. One of you is real and one is a reflection. The real one may leave. I shall let you argue."\nYou are the real one. Obviously. Your partner is your reflection. Be kind about it.'},
  B:{name:'THE REAL ONE (no, really)',intro:'Midnight. A dead fairground switches itself on, and only one attraction has its door open: the HALL OF MIRRORS. You step in. The door goes away. In the tall glass ahead stands your reflection, except that it is wearing the wrong expression, and it is talking to you.\nA tannoy crackles. "Good EVENING! I am the Ringmaster. One of you is real and one is a reflection. The real one may leave. I shall let you argue."\nYou are the real one. Obviously. Your partner is your reflection, and may take the news badly.'}},
 outro:'He is wedged between two facing mirrors, and for the first time in his life he sees himself: one Ringmaster, then another behind him, then thousands, all the way down. "Oh," he whispers. "A full house." They all bow. They all wait for the others to stop bowing first.\nTwo doors open, onto two fairgrounds on opposite sides of the world. You were both real all along. The only one here without a reflection was him, and now he has plenty, and they are already arguing about who is in charge.',
 setup(r){return{warp:gen(r,genWarp),x:gen(r,genX),floor:gen(r,genW),kal:gen(r,genK),cor:gen(r,genC),cloth:gen(r,genF),
  last:(()=>{const m=r.shuffle([1,2,3,4,5,6,7,8]),up=(a,b)=>a-b;return{he:r.int(1,8),dir:r.pick([1,-1]),plus:r.int(0,1),own:{A:m.slice(0,4).sort(up),B:m.slice(4).sort(up)}}})()}},
 stages:[
 {id:'funhouse',combos:120,gives:['two cloakroom tokens'],
  note3d:'A wheeled cutout really stretches as it passes through each bent mirror; one player views it from the side, the other from above.',
  view:Object.fromEntries(['A','B'].map(role=>[role,c=>{const o=c.st.o??=[],f=warpAll(c.s.warp,o),mine=WNAME[role].filter(n=>!o.includes(n));
   return`A life-size cardboard cutout of the Ringmaster stands on wheels between you. The way out is a hole in the wall, and only a cutout of EXACTLY the right height and width will fill it and swing it open. First he must be rolled through all five funhouse mirrors, once each, in an order you choose. Each mirror always does its own one thing to him, and the change is real.\n   You see him from ${role==='A'?'the side: he is '+f[0]+' hands TALL. You cannot tell how wide he is':'straight above: he is '+f[1]+' hands WIDE. You cannot tell how tall he is'}.\n   Rolled so far: ${o.length?o.join(', '):'none'}. Your mirrors still to use: ${mine.length?mine.join(', '):'none'}.`}])),
  things:{A:{'hole in the wall':c=>`From here you see it edge-on through a crack. All you can measure is its WIDTH: ${c.s.warp.door[1]} hands. A sign reads "I AM A PERFECT FIT FOR ANYWHERE."`},
   B:{'hole in the wall':c=>`From here a pillar hides its sides. All you can measure is its HEIGHT: ${c.s.warp.door[0]} hands. A sign reads "WHAT A MIRROR DOES DEPENDS ON THE MIRROR. WHAT IT DOES TO ME DEPENDS ON WHAT I WAS."`}},
  verbs:Object.fromEntries(['A','B'].map(role=>[role,{
   roll:{usage:`roll <one of your mirrors>   (${WNAME[role].join(', ')})`,do(a,c){const o=c.st.o??=[],n=WNAME[role].find(x=>a.split(' ').includes(x));if(!n)return WALL.some(x=>a.split(' ').includes(x))?'That mirror is on your partner\'s side. They must roll him through it.':`Roll him through which mirror? Yours are ${WNAME[role].join(', ')}.`;
     if(o.includes(n))return`He has already been through the ${n} mirror. Once each, or REWIND to start again.`;
     o.push(n);const was=warpAll(c.s.warp,o.slice(0,-1)),f=warpAll(c.s.warp,o),now=i=>f[i]===was[i]?'still':'now',say=x=>x==='A'?`From your side he is ${now(0)} ${f[0]} hands tall`:`From above he is ${now(1)} ${f[1]} hands wide`;
     if(o.length<5){c.tell(flip(role),`Your partner rolls the cutout through the ${n} mirror. ${say(flip(role))}.`);return`In he goes through the ${n} mirror, and out he comes. ${say(role)}.`}
     if(f+''===c.s.warp.door+'')return c.solve('The fifth mirror spits him out and he slots into the hole with a deeply satisfying THUNK. "Finally," says the tannoy, "somewhere I FIT." The wall swings round, and TWO CLOAKROOM TOKENS drop from his cardboard pocket.');
     const q=QUIP1[(c.st.k=(c.st.k||0)+1)%QUIP1.length];o.length=0;const d=x=>x==='A'?`He came out ${f[0]} hands tall`:`He came out ${f[1]} hands wide`;
     c.tell(flip(role),`Your partner rolls him through the last mirror. ${d(flip(role))}, hits the wall with a slap and does not fit. ${q} The cutout wheels back to the start, its old shape again.`);
     return c.wrong(`${d(role)}, hits the wall with a slap and does not fit. ${q} The cutout wheels back to the start, its old shape again.`)}},
   rewind:{usage:'rewind   (cutout back to the start, original shape, all mirrors free)',do(a,c){c.st.o=[];const f=c.s.warp.fig;c.tell(flip(role),`Your partner wheels the cutout back to the start. He is ${flip(role)==='A'?f[0]+' hands tall':f[1]+' hands wide'} again.`);return`Back to the start. He is ${role==='A'?f[0]+' hands tall':f[1]+' hands wide'} again.`}}}])),
  hints:['Try each mirror by itself first (REWIND in between), and have BOTH of you say what changed. One of them does something odd to both numbers.','One mirror swaps height with width, so a doubling before it lands on the other measurement after it. Pool what the five mirrors do, then work backwards from the hole.',c=>'rewind, then roll: '+c.s.warp.order.join(', ')],
  solution:s=>[['A','rewind'],...s.warp.order.map(n=>[WNAME.A.includes(n)?'A':'B','roll '+n])]},

 {id:'cloakroom',after:['funhouse'],needs:['two cloakroom tokens'],gives:['pair of dancing shoes'],combos:64,
  note3d:'Objects visibly turn inside out as they cross the glass; frames pivot round on their hinges to face the other player after every use.',
  view:Object.fromEntries(['A','B'].map(role=>[role,c=>{const p=c.st.p??=structuredClone(c.s.x.start),t=p.t.filter(t=>t[0]===role).map(t=>'the '+OBJ[t[1]][0]),d=FR.filter((f,i)=>p.d[i]===role);
   return`The cloakroom, where the tokens go in a slot. A stuffed bear in uniform guards a rope on each side of the glass. Each bear wants one particular kind of gift ON HIS OWN SIDE, both at the same moment, before he will step aside. Three empty frames stand in the glass. Whatever goes in one side comes out the other as some sort of OPPOSITE, and then that frame swings round to face the other way.\n   On your side: ${t.length?t.join(' and '):'nothing'}.\n   Frames facing you (the ones you can push into): ${d.length?d.join(', '):'none'}.${glad(c.s.x,p,role)?' Your bear is gazing at his gift with love, but he will not move until his colleague is happy too.':''}`}])),
  things:{A:{'left shelf':c=>shelf(c,'A'),'note pinned to the bear':c=>`It is about the OTHER bear, the one on your partner's side: "He only accepts something ${wants(c.s.x.want.B)}."`},
   B:{'right shelf':c=>shelf(c,'B'),'note stapled to the bear':c=>`It is about the OTHER bear, the one on your partner's side: "He only accepts something ${wants(c.s.x.want.A)}."`}},
  verbs:Object.fromEntries(['A','B'].map(role=>[role,{
   push:{usage:'push <thing> into <frame>',do(a,c){const p=c.st.p??=structuredClone(c.s.x.start),w=a.split(' '),f=FR.findIndex(x=>w.includes(x)),mine=p.t.map((t,i)=>[t,i]).filter(x=>x[0][0]===role);
     if(!mine.length)return'There is nothing on your side to push. The bear offers you his elbow, then thinks better of it.';
     if(f<0)return'Into which frame? There is a gilt one, an iron one and a bamboo one.';
     const sc=mine.map(([t,i])=>[OBJ[t[1]][0].split(' ').filter(x=>w.includes(x)).length,i]).sort((x,y)=>y[0]-x[0]);if(!sc[0][0]&&(sc.length>1||w.filter(x=>!['into','in','the','frame',FR[f]].includes(x)).length))return'You do not have that on your side. You have: '+mine.map(([t])=>OBJ[t[1]][0]).join(' and ')+'.';
     if(p.d[f]!==role)return`The ${FR[f]} frame has its back to you. It can only be entered from your partner's side just now.`;
     const i=sc[0][1],was=OBJ[p.t[i][1]][0],n=xStep(c.s.x.masks,p,[i,f]),now=OBJ[n.t[i][1]];c.st.p=n;
     if(xDone(c.s.x,n))return c.solve(`The ${was} goes in. Both bears sniff, sigh, and step aside in perfect unison. Under each bear is one shoe. Together: a PAIR OF DANCING SHOES. "Traitors," says the tannoy. "I stuffed you MYSELF."`,`Out of the ${FR[f]} frame comes the ${now[0]}. Both bears sniff, sigh, and step aside in perfect unison. Under each bear is one shoe. Together: a PAIR OF DANCING SHOES. "Traitors," says the tannoy. "I stuffed you MYSELF."`);
     c.tell(flip(role),`The ${FR[f]} frame bulges, and out comes the ${now[0]}: ${now[1]}. The frame swings round to face you.${glad(c.s.x,n,flip(role))?' Your bear clasps his paws. This is exactly what he wanted. Now for his colleague.':''}`);
     return`The ${was} squeezes into the ${FR[f]} frame and is gone. The frame swings round and shows you its back. Your partner has whatever it became.`}},
   ring:{usage:'ring   (the counter bell: everything goes back to how it began)',do(a,c){c.st.p=structuredClone(c.s.x.start);c.tell(flip(role),'DING. Everything in the cloakroom is back where it began.');return'DING. Everything in the cloakroom is back where it began.'}}}])),
  hints:['Say exactly what went in and exactly what came out, every time. Size, heat and noise are what count.','Each frame always turns the same one or two of size, heat and noise into their opposites. Learn all three frames, then plan. Every push also changes sides, and each frame must be used from alternate sides.',c=>'ring, then '+xCmds(c.s.x).map(([w,t])=>`${w==='A'?'left side':'right side'}: ${t}`).join('; ')+'. (Left side is the player with the "left shelf".)'],
  solution:s=>[['A','ring'],...xCmds(s.x)]},

 {id:'waltz',after:['cloakroom'],needs:['pair of dancing shoes'],gives:['lamp wick','opera glasses'],combos:400,
  note3d:'Your partner dances as your live reflection behind the glass, on a floor with different furniture; bumping a table visibly breaks the symmetry.',
  view:Object.fromEntries(['A','B'].map((role,i)=>[role,c=>{const p=c.st.p??=[...WSTART];return`Behind the ropes, a ballroom. Each of you wears one shoe, and the shoes are in love: when one steps, the other copies it, as a reflection does. Whoever has something solid in the way stays put, and the other one still moves. You must BOTH be standing on your chalk crosses at the same moment. ${role==='A'?'Your shoe only knows how to go sideways.':'Your shoe only knows how to go toward the glass and away from it.'}\n   YOUR floor, seen from above, with you facing the glass. Your partner's floor is different.\n${drawFloor(c.s.floor[role],p[i])}\n   Y you, X your cross, @ you on your cross, # stacked chairs, . clear floor. The edges are walls.`}])),
  verbs:{A:{slide:{usage:'slide left | slide right   (your own left and right, facing the glass)',do:(a,c)=>{const m=['left','right'].find(x=>a.split(' ').includes(x));return m?dance(m,c):'Slide left or slide right?'}},encore:{usage:'encore   (both dancers back to where the music began)',do:(a,c)=>encore(c)}},
   B:{stride:{usage:'stride toward | stride away',do:(a,c)=>{const m=['toward','away'].find(x=>a.includes(x));return m?dance(m,c):'Stride toward the glass or away from it?'}},encore:{usage:'encore   (both dancers back to where the music began)',do:(a,c)=>encore(c)}}},
  hints:['Work out where your partner\'s cross would be if it were on your floor (left and right swapped). It is not the same spot as yours, and copying each other can never fix that by itself.','Furniture and walls fix it: when only one of you is blocked, you drift out of step by one square. Describe your floors, decide what drift you need, and bump on purpose.',c=>'encore, then in order: '+wCmds(c.s.floor).map(x=>x[1]).join(', ')],
  solution:s=>[['A','encore'],...wCmds(s.floor)]},

 {id:'kaleidoscope',after:['waltz'],needs:['lamp wick'],gives:['velvet curtain'],combos:64,
  note3d:'Two rings of real coloured glass overlap in a beam of light and throw mixed colours across the ceiling and both players.',
  view:Object.fromEntries(['A','B'].map(role=>[role,c=>{kst(c);return`THE KALEIDOSCOPE. Your wick fits its lamp. In front of the lamp sit two rings of eight glass panes, one behind the other: one is yours, one is your partner's. They cover the same eight windows, numbered 1 to 8 (the same numbers for both of you). Turn both rings until all eight windows shine the right colours.\n   Glass on glass: red + yellow = orange, yellow + blue = green, red + blue = purple. Two of the same stay that colour. Clear changes nothing, and clear on clear shines white.\n   Your ring now: ${ringText(c.s.kal,c.st,role)}.`}])),
  things:{A:{'front ring':c=>'Your panes, by the window each one covers now: '+ringText(c.s.kal,kst(c),'A')+'.','faded painting':c=>paint(c,'A')},B:{'rear ring':c=>'Your panes, by the window each one covers now: '+ringText(c.s.kal,kst(c),'B')+'.','peeling painting':c=>paint(c,'B')}},
  verbs:Object.fromEntries(['A','B'].map(role=>[role,{
   turn:{usage:'turn <1 to 7>   (moves every pane of YOUR ring up that many windows; after 8 comes 1)',do(a,c){const n=num(a);if(!(n>=1&&n<=7))return'Turn it by how many windows, 1 to 7?';const o=kst(c);o[role]=(o[role]+n)%8;c.tell(flip(role),'The other glass ring grinds round. Your partner has turned it.');return`Your ring grinds round by ${n}. Now: ${ringText(c.s.kal,o,role)}.`}},
   light:{usage:'light   (flares the lamp, so each of you sees four of the windows)',do(a,c){const o=kst(c),s=c.s.kal,ok=[0,1,2,3,4,5,6,7].every(w=>mixAt(s,o,w)===s.want[w]);
     if(ok)return c.solve('The colours lock together and bloom across the ceiling: a portrait of the Ringmaster, posing before a VELVET CURTAIN. He looks so pleased that the curtain slides off its rail, out of the picture and onto your heads.');
     const show=x=>`The windows on your side shine: ${WIN[x].map(w=>`${w+1} ${MIX[mixAt(s,o,w)]}`).join(', ')}`;c.tell(flip(role),`Your partner flares the lamp. ${show(flip(role))}. It sputters out.`);return c.wrong(`${show(role)}. Not the picture yet. The lamp sputters out.`)}}}])),
  hints:['Each of you has half the painting and one of the rings. Trade the halves, then list your eight panes for each other.','A white window needs clear on both rings. An orange, green or purple window needs one named colour from each of you. Start from those.',c=>{const o=kst(c),n=x=>(c.s.kal.goal[x]-o[x]+8)%8;return`The front ring turns ${n('A')} more, the rear ring turns ${n('B')} more (0 means leave it). Then light.`}],
  solution:(s,st)=>[...['A','B'].flatMap(x=>{const n=(s.kal.goal[x]-(st[x]||0)+8)%8;return n?[[x,'turn '+n]]:[]}),['A','light']]},

 {id:'corridor',after:['waltz'],needs:['opera glasses'],gives:['silver scissors'],combos:32,
  note3d:'A true infinite-mirror corridor: images shrink, alternate front and back, and sink into deeper green and pink with depth.',
  view:{A:'THE ENDLESS CORRIDOR. Two mirrors face each other, and a single row of images runs away into the dark. You and your partner look down the same row; image 1 is the nearest. Far beyond counting, one image wears a big striped cape, and the cape is giggling. The Ringmaster is hiding under it. Work out which image number it is and knock. Your half of the opera glasses measures only GREEN.',
   B:'THE ENDLESS CORRIDOR. Two mirrors face each other, and a single row of images runs away into the dark. You and your partner look down the same row; image 1 is the nearest. Far beyond counting, one image wears a big striped cape, and the cape is giggling. The Ringmaster is hiding under it. Work out which image number it is and knock. Your half of the opera glasses measures only PINK.'},
  things:{A:{'nearest dozen images':c=>'The green, image by image: '+nearest(c.s.cor.green)+'. After that they crowd too closely to count, but the pattern plainly goes on for ever.','giggling cape':c=>`Green shade ${shade(c.s.cor.green,hides(c))}. It is somewhere past image 12. The hem is hidden from here, so you cannot tell whether it faces you.`},
   B:{'dozen nearest images':c=>'The pink, image by image: '+nearest(c.s.cor.pink)+'. After that they crowd too closely to count, but the pattern plainly goes on for ever.','striped cape':c=>`Pink shade ${shade(c.s.cor.pink,hides(c))}. It is somewhere past image 12. Under the hem you can see boots, and the ${hides(c)%2?'TOES point at you: it is facing you':'HEELS point at you: it has its back to you'}.`}},
  verbs:{A:{knock},B:{knock}},
  hints:['Look at when your colour deepens in the first twelve images. It is perfectly regular, and it is not the same rhythm for the two of you.','Green deepens every fifth image and pink every sixth. Carry the pattern on until you reach the shade of the cape: each of you gets a short run of image numbers. Compare runs, then use front or back.',c=>'knock '+hides(c)],
  solution:(s,st)=>[['A','knock '+s.cor.at[(st.n||0)%5]]]},

 {id:'curtain',after:['kaleidoscope','corridor'],needs:['velvet curtain','silver scissors'],gives:['jar of moonlight'],combos:4096,
  note3d:'The velvet folds in real cloth layers, the scissors pass through all of them, and moonlight pours through when it swings open.',
  view:Object.fromEntries(['A','B'].map(role=>[role,c=>`${c.st['seen'+role]?'':'You lift your hand. Your reflection does not. THAT is what he snipped: neither of you copies the other any more. "Oh dear," says the tannoy, "now you will have to COOPERATE. On PURPOSE."\n   '}Hang the velvet in the moonlit window with exactly the right holes and it will show you where he went. It is 4 by 4 squares, labelled alike on both faces: columns W X Y Z, rows 1 to 4. ${role==='A'?'You have the cloth and can fold it.':'You have the scissors and can snip it.'} The scissors manage THREE snips: each takes one square of the packet, through every layer. Fold and snip in any order. After the third snip the cloth springs open.\n${clothText(cloth(c))}`])),
  things:{A:{'chalk on the window':c=>'The top half of the pattern (O is a hole). The bottom half is on your partner\'s side.\n'+drawCloth(c.s.cloth.want,['1','2'])},B:{'chalk on the sill':c=>'The bottom half of the pattern (O is a hole). The top half is on your partner\'s side.\n'+drawCloth(c.s.cloth.want,['3','4'])}},
  verbs:{A:{fold:{usage:'fold <edge> onto <opposite edge>   e.g. on flat cloth, fold w onto z puts W on Z and X on Y. Rows fold the same way.',do(a,c){const p=cloth(c),t=a.split(' ').filter(x=>/^[wxyz1-4]$/.test(x));if(t.length!==2)return'Name two edges: the one you lift, and the opposite one it lands on.';
     if(!foldP(p,t[0],t[1]))return'It only folds in half, with one outside edge landing on the opposite outside edge of the packet as it is NOW. '+foldsOf(p).filter((_,i)=>i%2===0).map(x=>x.join(' and ').toUpperCase()).join('; ')+' are the opposite edges at the moment.';
     c.st.seenA=1;p.log.push(`(fold ${t[0]} onto ${t[1]})`.toUpperCase());c.tell('B',`Your partner folds edge ${t[0].toUpperCase()} onto edge ${t[1].toUpperCase()}.\n${clothText(p)}`);return'The velvet folds in half with a sigh.\n'+clothText(p)}},
    shake:{usage:'shake   (a flat, uncut cloth again; the velvet heals)',do:(a,c)=>shake(c)}},
   B:{snip:{usage:'snip <column><row> of the packet, like w1',do(a,c){const p=cloth(c),m=a.replace(/ /g,'').match(/([wxyz])([1-4])|([1-4])([wxyz])/);if(!m)return'Snip which square? Give a column letter and a row number.';const x=m[1]||m[4],y=m[2]||m[3],n=snipP(p,x,y);
     if(!n)return`There is no square ${(x+y).toUpperCase()} on the packet as it is folded now; that part of the cloth is tucked behind another.\n${clothText(p)}`;
     c.st.seenB=1;p.log.push((x+y).toUpperCase()+` through ${n}`);if(p.snips<3){c.tell('A',`SNIP. Your partner cuts square ${(x+y).toUpperCase()}, through ${n} layer${n>1?'s':''}.`);return`SNIP. Through ${n} layer${n>1?'s':''} at ${(x+y).toUpperCase()}. ${3-p.snips} left.`}
     const want=c.s.cloth.want;if([...p.holes].sort()+''===want+'')return c.solve('The cloth springs open, and seven beams of moonlight stab through it and strike seven mirrors standing in a ring. They light up. An eighth lights up by itself, because it cannot bear to be left out. "I was HIDING!" wails the tannoy. You scoop up a JAR OF MOONLIGHT to see by.');
     const extra=p.holes.filter(h=>!want.includes(h)).length,miss=want.filter(h=>!p.holes.includes(h)).length,pic=drawCloth(p.holes,ROW);c.st.p=flat();
     const msg=`The cloth springs open:\n${pic}\n   ${extra} hole${extra===1?'':'s'} too many, ${miss} missing. "Modern art!" sniffs the tannoy. The velvet heals and lies flat again.`;c.tell('A','SNIP, the third. '+msg);return c.wrong(msg)}},
    shake:{usage:'shake   (a flat, uncut cloth again; the velvet heals)',do:(a,c)=>shake(c)}}},
  hints:['Draw the whole pattern together and count the holes. Three snips have to make all of them, so think about how many layers each snip went through.','Seven is 1 + 2 + 4: snip, fold, snip, fold, snip. Work backwards: find four holes that would land on each other after two folds, then a pair that needs only the first fold. The leftover hole is cut before any fold.',c=>'shake, then '+c.s.cloth.cmds.map(x=>x[1]).join(', ')],
  solution:s=>[['A','shake'],...s.cloth.cmds]},

 {id:'ringmaster',after:['curtain'],needs:['jar of moonlight'],combos:64,
  note3d:'He sprints from mirror to mirror around you in the round, visible only in your own four; both lunge at once and he leaps into the gap.',
  view:{A:c=>catchView(c,'A'),B:c=>catchView(c,'B')},
  things:{A:{'moonlit floor':'By moonlight you can read what the last visitors scratched here: "One of you alone will never hold him. He is caught when he LANDS in a mirror and you two are at the mirrors on either side of it, one each."','your tally':c=>tally(c,'A')},
   B:{'moonlit ceiling':'By moonlight you can read what the last visitors scratched here: "He thinks he goes where he likes. He does not. WE decide how far he goes, by where we stand. Which WAY he goes is his own silly habit. He has not broken it in a hundred years."','your notes':c=>tally(c,'B')}},
  verbs:Object.fromEntries(['A','B'].map(role=>[role,{stand:{usage:'stand <1 to 8>   (any mirror; he hops once you have both chosen)',do(a,c){const n=num(a);if(!(n>=1&&n<=8))return'Stand at which mirror, 1 to 8?';const st=last(c),o=flip(role);st[role]=n;
    if(!st[o]){c.tell(o,`Your partner has taken their place at mirror ${n}. He is waiting for you to choose yours.`);return`You take your place at mirror ${n}. He watches your partner.`}
    const{A,B}=st,from=st.he,to=lands(c.s.last,from,st.dir,A,B),way=st.dir>0?'up':'down';st.he=to;st.A=0;st.B=0;st.dir=-st.dir;
    if(held(to,A,B))return c.solve(`He leaps, and lands in mirror ${to}, right between the two of you. He turns to one side: you. He turns to the other: you again. "Ah," says the Ringmaster.`);
    st.log.push([A,B,from,to,way]);if(st.log.length>6)st.log.shift();const still=to===from,q=QUIP7[(st.k=(st.k||0)+1)%QUIP7.length];
    const rep=x=>{const own=c.s.last.own[x];return`You both stand (${A} and ${B}). ${still?`He strikes a pose to run ${way} the numbers, and does not budge an inch.`:`Footsteps race ${way} the numbers.`} ${own.includes(to)?`He lands in mirror ${to}${to===(x==='A'?A:B)?', nose to nose with you, and tips his hat':''}.`:'He lands somewhere you cannot see.'} ${q}`};
    c.tell(o,rep(o));return c.wrong(rep(role))}}}])),
  hints:['Going to where he IS never works. Keep notes together: where you both stood, where he was, where he landed.','He turns round after every hop: up, then down, then up. How far he goes depends only on how far apart you two are (the short way round the ring). To hold him you must be two apart, so find out how far he goes when you are two apart. Then stand on either side of where he will LAND.',c=>{const[a,b]=trap(c.s.last,last(c).he,c.st.dir);return`One of you stand ${a}, the other stand ${b}.`}],
  solution:(s,st)=>{const[a,b]=trap(s.last,st.he??s.last.he,st.dir??s.last.dir),m=[['A','stand '+a],['B','stand '+b]];return st.B?m.reverse():m}}
 ]};
function shelf(c,role){const p=c.st.p??=structuredClone(c.s.x.start),t=p.t.filter(t=>t[0]===role).map(t=>`The ${OBJ[t[1]][0]}: ${OBJ[t[1]][1]}.`);return t.length?t.join(' '):'Empty. Your bear looks at you as if this is your fault.'}
function paint(c,role){return'Half of the picture has worn away. What is left shows these windows: '+WIN[role].map(w=>`${w+1} ${MIX[c.s.kal.want[w]]}`).join(', ')+'.'}
function encore(c){c.st.p=[...WSTART];c.tell(flip(c.role),'The band starts over. You are both whisked back to where you began.');return'The band starts over. You are both whisked back to where you began.'}
function dance(m,c){const s=c.s.floor,p=c.st.p??=[...WSTART],n=wStep(s,p,m),i=c.role==='A'?0:1,o=flip(c.role);c.st.p=n;
  if(n[0]===s.A.mark&&n[1]===s.B.mark)return c.solve('Both heels hit both crosses on the same beat. TA-DAAA! The invisible band goes wild. The chandelier bows, and drops a LAMP WICK to one of you and OPERA GLASSES to the other. "Adequate," says the tannoy, who has clearly been crying.');
  const word=(k,mv)=>n[k]===p[k]?`something solid is in your way, so you stay put`:mv==='toward'?'you glide one step toward the glass':mv==='away'?'you glide one step away from the glass':`you glide one step to your ${mv.toUpperCase()}`;
  c.tell(o,`The shoes pull: ${word(1-i,mir(m))}.\n${drawFloor(s[o],n[1-i])}`);return`${cap(word(i,m))}.\n${drawFloor(s[c.role],n[i])}`}
function shake(c){c.st.p=flat();c.tell(flip(c.role),'The velvet is shaken out: flat, whole and smug.');return'You shake it out. Flat, whole and smug.'}
function tally(c,role){const own=c.s.last.own[role],l=last(c).log,see=n=>own.includes(n)?`mirror ${n}`:'out of your sight';return l.length?'Latest rounds, oldest first: '+l.map(([A,B,f,t,w])=>`you stood at ${A} and ${B}; he ran ${w}, from ${see(f)} to ${see(t)}`).join('. ')+'.':'Blank so far. You have a pencil, and he has not hopped yet.'}
