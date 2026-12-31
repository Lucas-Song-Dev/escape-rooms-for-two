import{rng}from'./engine.mjs';
// ---------- shared helpers ----------
const oth=r=>r==='A'?'B':'A',WHO={A:'Lefty',B:'Righty'};
const words=a=>a.split(' ').filter(Boolean);
// Bounded generation: try the game's own dice, then dice known to succeed.
function gen(r,f){for(let i=0;i<20000;i++){const x=f(r);if(x)return x}const q=rng(7);for(let i=0;i<40000;i++){const x=f(q);if(x)return x}throw Error('generator failed')}
const find=(list,a)=>{const w=words(a);return list.findIndex(x=>w.includes(x.key))};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
// ---------- 1 warm-up ----------
const PROP=[['cannon','LOUD','FIRE','a toy cannon'],['candle','QUIET','FIRE','a single candle'],['tuba','LOUD','WATER','a tuba full of water'],['goldfish','QUIET','WATER','a goldfish in a bowl'],['chicken','LOUD','FEATHERS','an indignant chicken'],['pillow','QUIET','FEATHERS','a burst pillow']].map(([key,n,e,d])=>({key,tags:[n,e],d}));
const MANNER=[['zipwire','FAST','HIGH','whizzing down a zipwire'],['stilts','SLOW','HIGH','teetering on stilts'],['skates','FAST','LOW','on roller skates'],['crawl','SLOW','LOW','crawling through the sawdust'],['cartwheel','FAST','UPSIDE-DOWN','in a cartwheel'],['handstand','SLOW','UPSIDE-DOWN','doing a handstand']].map(([key,n,e,d])=>({key,tags:[n,e],d}));
const NOISE=['a storm of boos, and flying vegetables','a thin patter of claps, and one thrown shoe','roaring, stamping applause'];
const loves=(t,p,m)=>(PROP[p].tags.includes(t[0])?1:0)+(MANNER[m].tags.includes(t[1])?1:0);
const heard=(s,r,p,m)=>{const n=loves(s.taste[r],p,m);return NOISE[s.critics===r?2-n:n]};
const STAND={A:'Balcony',B:'Pit'};
const programme=(s,r)=>s.critics===r?`THE ${STAND[r].toUpperCase()}: Seats reserved for the Society of Critics. "In ninety years our members have never once failed to applaud a dull act. It is only manners. Fresh vegetables are expensive, and are saved for artistes who truly move us."`:`THE ${STAND[r].toUpperCase()}: Seats reserved for the Honest Bakers' Outing. "We clap what we like, and we bring vegetables for what we don't. Simple folk, simple system."`;
// ---------- 2 cue ropes ----------
const CARD=['Swan','Goat','Bee','Owl','Fox','Eel'];
const CTEXT={sum:x=>`The two safe ropes add up to ${x}.`,hi:()=>"Lefty's safe rope has a higher number than Righty's.",lo:()=>"Lefty's safe rope has a lower number than Righty's.",near:()=>'The two safe ropes are next-door numbers (they differ by exactly 1).',oddA:()=>"Lefty's safe rope is an odd number.",evenA:()=>"Lefty's safe rope is an even number.",oddB:()=>"Righty's safe rope is an odd number.",evenB:()=>"Righty's safe rope is an even number.",inA:(x,y)=>`Lefty's safe rope is ${x} or ${y}.`,inB:(x,y)=>`Righty's safe rope is ${x} or ${y}.`,fake:x=>`The ${CARD[x]} card is forged.`};
const ctrue=([k,x,y],a,b,T)=>({sum:a+b===x,hi:a>b,lo:a<b,near:Math.abs(a-b)===1,oddA:a%2===1,evenA:a%2===0,oddB:b%2===1,evenB:b%2===0,inA:a===x||a===y,inB:b===x||b===y,fake:!T[x]})[k];
function cueSolve(cards,hand){const out=[];for(let i=0;i<3;i++)for(let j=3;j<6;j++){const T=[0,1,2,3,4,5].map(k=>k!==i&&k!==j);for(let a=1;a<6;a++)for(let b=1;b<6;b++)if(cards.every((c,k)=>(hand===0&&k>2)||(hand===1&&k<3)||ctrue(c,a,b,T)===T[k]))out.push([a,b,i,j])}return out}
function genCue(r){const a=r.int(1,5),b=r.int(1,5),i=r.int(0,2),j=r.int(3,5),T=[0,1,2,3,4,5].map(k=>k!==i&&k!==j);
  const two=()=>r.sample([1,2,3,4,5],2).sort(),num=()=>r.pick([['sum',r.int(4,8)],['hi'],['lo'],['near'],['oddA'],['evenA'],['oddB'],['evenB'],['inA',...two()],['inB',...two()]]);
  const ta=r.int(0,2),tb=r.int(3,5),cards=[];
  for(let k=0;k<6;k++){let c;for(let n=0;n<40;n++){c=k===ta?['fake',r.int(3,5)]:k===tb?['fake',r.int(0,2)]:num();if(ctrue(c,a,b,T)===T[k])break}cards.push(c)}
  if(cards[ta][1]===tb||cards[tb][1]===ta)return null;
  if(cards.some((c,k)=>ctrue(c,a,b,T)!==T[k]))return null;
  const fam=k=>k.replace(/^(odd|even)/,'par').replace(/^(hi|lo)$/,'cmp');const ks=cards.filter(c=>c[0]!=='fake').map(c=>fam(c[0]));if(new Set(ks).size<4)return null;
  if(i===ta&&j===tb)return null;
  if(cueSolve(cards).length!==1)return null;
  const alone=h=>new Set(cueSolve(cards,h).map(x=>x[0]+'-'+x[1])).size;if(alone(0)<5||alone(1)<5)return null;
  return{a,b,cards}}
// ---------- 3 juggling ----------
const BALLS={A:['cabbage','lantern','teapot','boot'],B:['skull','melon','trumpet','cushion']};
const landing=(t,h)=>(t+h-1)%6+1;
const TURN={A:[1,3,5],B:[2,4,6]};
// first thing to go wrong, or null
function juggle(j,ord){for(const r of['A','B']){const l=j.low[r],k=TURN[r].indexOf(l.beat);if(j.h[r][ord[r][k]]>l.max)return{rig:r,ball:BALLS[r][ord[r][k]],beat:l.beat}}
  const at={};for(let t=1;t<=6;t++){const r=t%2?'A':'B',b=ord[r][TURN[r].indexOf(t)],L=landing(t,j.h[r][b]);if(at[L])return{clash:L,one:at[L],two:BALLS[r][b]};at[L]=BALLS[r][b]}return null}
const ORD=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)if(a!==b&&b!==c&&a!==c)ORD.push([a,b,c]);
function genJug(r){const H=()=>r.sample([1,2,3,4,5,6,7,8],4),h={A:H(),B:H()};const j={h,low:{A:{beat:r.pick(TURN.A),max:r.int(3,5)},B:{beat:r.pick(TURN.B),max:r.int(3,5)}}};
  const free=k=>({h,low:{A:k==='A'?{beat:1,max:99}:j.low.A,B:k==='B'?{beat:2,max:99}:j.low.B}});let sol=[],nA=0,nB=0;
  const fA=free('A'),fB=free('B');for(const A of ORD)for(const B of ORD){const o={A,B};if(!juggle(j,o)){sol.push(o);if(sol.length>2)return null}if(!juggle(fA,o))nA++;if(!juggle(fB,o))nB++}
  if(!sol.length||nA<=sol.length||nB<=sol.length)return null;return{...j,sol:sol[0]}}
// ---------- 4 cups ----------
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
  const has=(l,x,y)=>l.findIndex(w=>w.gasp&&(w.x===x&&w.y===y||w.x===y&&w.y===x));
  for(let i=1;i<p.length;i++)if(has(g,p[i-1],p[i])<0)return`At "${p[i-1]} to ${p[i]}" the crowd shakes its hats. Nobody gasped at a swap like that.`;
  return'The crowd hesitates. Those are all real gasps, but it cannot have happened in that order: each hand did its own swaps in its own order, and at every SILENT swap the hidden thing was somewhere else.'}
const trace={usage:'trace <every cup it was ever under, in order, starting with the first>, e.g. trace 1 2 3 4   (either of you may do this)',do(a,c){const p=words(a).filter(w=>w!=='to'&&w!=='then').map(Number);if(p.length<2||p.some(x=>!(x>=1&&x<=5)))return'Give the cup numbers (1 to 5) in order, with spaces between them.';
  if(p.join(' ')===c.s.cups.path)return c.solve('Your finger follows the whole journey and stops. Under the cup: a waxed, curly, magnificent FALSE MOUSTACHE. The tannoy squeals. "Thath MINE! Give it back at onthe!"','Your partner traces the journey perfectly. Under the last cup is the Ringmaster\'s own FALSE MOUSTACHE. He sounds most upset.');
  const m=judge(c,p);c.tell(oth(c.role),`${WHO[c.role]} traced ${p.join(' ')}. Wrong. ${m}`);return c.wrong(m)}};
// ---------- 5 lion ----------
const FACE=['FURIOUS','GRUMPY','BORED','CURIOUS','PLEASED','BLISSFUL'],TAIL=['limp','swishing','straight up'];
// tail index t is a place in the hidden cycle s.cyc; the face runs 0 to 5
function lion(L,[f,t],v){if(v==='flatter'||v==='yawn')return[f,(t+(v===L.fwd?1:2))%3];
  if(t!==L.like[v])return[Math.max(0,f-1),t];const n=f+(v===L.big?2:1);return[n>5?1:n,(t+1)%3]}
function lionPath(L){const q=[[[L.f,L.t],[]]],seen=new Set([L.f+','+L.t]);while(q.length){const[x,m]=q.shift();if(x[0]===5)return m;for(const v of['flatter','yawn','brush','tickle']){const n=lion(L,x,v);if(!seen.has(n+'')){seen.add(n+'');q.push([n,[...m,v]])}}}return null}
function genLion(r){const k=r.sample([0,1,2],2),L={cyc:r.shuffle([0,1,2]),fwd:r.pick(['flatter','yawn']),big:r.pick(['brush','tickle']),like:{brush:k[0],tickle:k[1]},f:r.int(0,1),t:r.int(0,2)};const p=lionPath(L);
  if(!p||p.length<5||p.length>7||p.filter(v=>v==='flatter'||v==='yawn').length<2)return null;return{...L,path:p}}
const mood=c=>c.st.m??[c.s.lion.f,c.s.lion.t];
const tailNow=c=>TAIL[c.s.lion.cyc[mood(c)[1]]];
function lionDo(v){return(a,c)=>{const L=c.s.lion,o=mood(c),n=lion(L,o,v);c.st.m=n;const face=FACE[n[0]],tail=TAIL[L.cyc[n[1]]];
  if(v==='flatter'||v==='yawn'){c.tell('B',`Lefty ${v==='flatter'?'pays the lion a compliment':'yawns hugely at the lion'}. At your end the tail is now ${tail.toUpperCase()}.`);return`${v==='flatter'?'"What a mane!" you say. "Is it real?"':'You yawn. He tries very hard not to yawn back.'} His face stays exactly ${face}, but there is a rustle in the straw behind him.`}
  const did=v==='brush'?'brushes':'tickles';
  if(n[0]===5){c.tell('A',`Righty ${did} the lion and his face melts into BLISS.`);return c.solve('The whole lion goes soft as a sofa and PURRS until the lamps rattle. He gently accepts the RIPE TOMATO (he has been a vegetarian since 1911) and lets you have the BALANCING POLE he was chewing.','PURRRR. He eats your RIPE TOMATO in tiny bites, a vegetarian since 1911, and gives up the BALANCING POLE he was lying on. It is rather chewed.')}
  c.tell('A',`Righty ${did} the lion. `+(n[0]>o[0]?`His face lifts to ${face}!`:o[0]+(v===L.big?2:1)>5&&o[1]===L.like[v]?`For one second he is far TOO happy. He notices you noticing, is mortified, and crashes down to ${face}.`:o[0]===0?'He takes it badly. He would look more FURIOUS if he could.':`He takes it badly. His face drops to ${face}.`));
  return`You ${v} him. `+(n[1]!==o[1]?`The tail changes at once: now it is ${tail.toUpperCase()}.`:`The tail does not move. Still ${tail.toUpperCase()}.`)+' You cannot see his face from here.'}}
const sorry={usage:'apologise   (either of you: the lion goes back to the mood he started in)',do(a,c){const L=c.s.lion;c.st.m=[L.f,L.t];c.tell(oth(c.role),`${WHO[c.role]} apologises to the lion. `+(c.role==='B'?`His face goes back to ${FACE[L.f]}.`:`The tail goes back to ${TAIL[L.cyc[L.t]].toUpperCase()}.`));return'You say sorry with your hat in your hands. '+(c.role==='A'?`His face goes back to ${FACE[L.f]}.`:`The tail goes back to ${TAIL[L.cyc[L.t]].toUpperCase()}.`)}};
// ---------- 6 opposite night ----------
const OPP={jump:'duck',duck:'jump',spin:'freeze',freeze:'spin',sing:'hush',hush:'sing'},ACTS=Object.keys(OPP);
const TABLE='Opposites: JUMP and DUCK, SPIN and FREEZE, SING and HUSH.';
function genNight(r){const flip=r.next()<.5,one=x=>x?{hat:1,whip:0}:{hat:0,whip:1},g=[{hat:0,whip:0},one(flip),one(!flip),{...one(r.next()<.5),bell:1},r.next()<.5?{hat:2,whip:1}:{hat:1,whip:2},{...one(r.next()<.5),bell:1}];
  let sw=false,last='';return g.map(x=>{if(x.bell)sw=!sw;const act=r.pick(ACTS.filter(a=>a!==last));last=act;const to=r.pick(['A','B']);const rev=1+(sw?x.whip:x.hat),pass=sw?x.hat:x.whip;
    return{to,act,hat:x.hat,whip:x.whip,bell:!!x.bell,who:pass%2?oth(to):to,want:rev%2?OPP[act]:act}})}
const times=n=>['not at all','once','twice'][n];
const cmd=c=>c.s.night[c.st.n??0];
const shout=c=>`Command ${(c.st.n??0)+1} of 6. "${WHO[cmd(c).to].toUpperCase()}! ${cmd(c).act.toUpperCase()}!"`;
const seen=(c,r)=>{const x=cmd(c),n=c.st.n??0,b=c.s.night.map((y,i)=>y.bell&&i<=n?i+1:0).filter(Boolean);return r==='A'?`As he shouted it, he tipped his HAT ${times(x.hat)}.`:`As he shouted it, he cracked his WHIP ${times(x.whip)}. His boot has rung the floor BELL ${b.length?'on command '+b.join(' and again on command '):'on no command so far'}.`};
const perform={usage:'do <jump | duck | spin | freeze | sing | hush | nothing>   (both choose; then you perform together)',do(a,c){const x=words(a)[0];if(x!=='nothing'&&!OPP[x])return'Choose jump, duck, spin, freeze, sing, hush or nothing.';
  c.st.ch??={};c.st.ch[c.role]=x;const o=oth(c.role);if(!c.st.ch[o]){c.tell(o,'Your partner is poised to act. Choose what YOU will do.');return`You get ready: ${x.toUpperCase()}. Waiting for ${WHO[o]} to choose. (You may still change your mind.)`}
  const e=cmd(c),ch=c.st.ch;c.st.ch={};const did=`Lefty: ${ch.A.toUpperCase()}. Righty: ${ch.B.toUpperCase()}. `;
  if(ch[e.who]===e.want&&ch[oth(e.who)]==='nothing'){
    if((c.st.n??0)===5)return c.solve(did+'Perfect! Lefty sticks the MOUSTACHE on, turns to the Ringmaster, and booms: "RINGMASTER! OPEN THE WAY OUT!" He has obeyed that moustache all his life. A hatch bursts open in the roof, on the far side of a very high rope.');
    c.st.n=(c.st.n??0)+1;const t=did+['"Thtop underthtanding me!" The crowd stamps its empty boots.','A single hat is thrown in the air, by nobody.','"Beginnerth\' luck!"','The hats are swaying in time now.','The Ringmaster is biting his whip.'][c.st.n-1]+' ';
    c.tell(o,t+shout(c)+' '+seen(c,o));return t+shout(c)+' '+seen(c,c.role)}
  const on=['A','B'].filter(r=>ch[r]!=='nothing');
  const m=did+(on.length===0?'You both stand there. Somebody\'s empty hat coughs. He always wants exactly one of you to act.':on.length===2?'You both act at once and the crowd groans. He always wants exactly ONE of you, and the other doing NOTHING.':on[0]!==e.who&&ch[on[0]]===e.want?'The crowd cheers the act, then points every hat at the OTHER performer. Right act, wrong artiste.':on[0]===e.who?'The crowd applauds the choice of artiste, but winces at the act. Right performer, wrong act.':'The crowd winces twice. Wrong performer, wrong act.')+' The same command stands.';
  c.tell(o,m);return c.wrong(m)}};
// ---------- 7 tightrope ----------
// Everything is stored from Lefty's side: + is Lefty's right, which is Righty's left.
const side=(v,r)=>v===0?'upright':((r==='A'?v:-v)>0?'right ':'left ')+Math.abs(v);
function ropeSolve(R,max=9){const out=[];const go=(k,a,b,acc)=>{if(out.length>=max)return;if(k===5){out.push(acc);return}for(let x=Math.max(-3,a-2);x<=Math.min(3,a+2);x++){const y=-R.g[k]-x;if(!x||!y||Math.abs(y)>3||Math.abs(y-b)>2||bad(R,'A',k,x)||bad(R,'B',k,y))continue;go(k+1,x,y,[...acc,[x,y]])}};go(0,0,0,[]);return out}
const bad=(R,r,k,v)=>R.fray[r].k===k&&Math.sign(v)===R.fray[r].d;
function genRope(r){let x=0,y=0;const g=[0,0,0,0,0].map(()=>{x=Math.max(-3,Math.min(3,x+r.int(-2,2)));y=Math.max(-3,Math.min(3,y+r.int(-2,2)));if(!x)x=r.pick([-1,1]);if(!y)y=r.pick([-1,1]);return-(x+y)||0});if(g.some((x,i)=>i&&x===g[i-1]))return null;if(!g.some(x=>Math.abs(x)>=5))return null;if(g.filter(x=>x===0).length>1||!g.some(x=>Math.abs(x)<=1))return null;
  const R={g,fray:{A:{k:r.int(0,4),d:r.pick([-1,1])},B:{k:r.int(0,4),d:r.pick([-1,1])}}};if(R.fray.A.k===R.fray.B.k)return null;
  const s=ropeSolve(R);if(s.length<1||s.length>4)return null;
  for(const q of['A','B']){const free={g,fray:{...R.fray,[q]:{k:9,d:1}}};if(ropeSolve(free,9).length<=s.length)return null}
  return{...R,sol:s[0]}}
const gusts=(R,r)=>R.g.map((v,i)=>(i%2===0)===(r==='A')?`step ${i+1}: ${v===0?'dead calm':`blows toward YOUR ${side(v,r).replace(' ',', force ')}`}`:0).filter(Boolean).join('; ');
const frayed=(R,r)=>{const f=R.fray[oth(r)];return`On step ${f.k+1} the rope under ${WHO[oth(r)]} is frayed on the side that is YOUR ${side(f.d,r).split(' ')[0]}. ${WHO[oth(r)]} must not lean to that side there, not even by 1.`};
const rope=c=>{c.st.k??=0;c.st.at??={A:0,B:0};c.st.ch??={};return c.st};
const tumble=c=>{c.st.k=0;c.st.at={A:0,B:0};c.st.ch={}};
const lean={usage:'lean left <1-3> | lean right <1-3>   (your own left and right; both choose, then you step together)',do(a,c){const st=rope(c),R=c.s.rope,r=c.role,o=oth(r),w=words(a);
  if(/^(cent|mid|up|0|none|straight)/.test(w[0]||''))return'The lion bent this pole. It will not balance upright: you have to lean at least 1.';
  const n=w.map(Number).find(x=>x>=1&&x<=3);if(n==null||!Number.isInteger(n)||w.includes('left')===w.includes('right'))return'Say, for example, lean left 2 or lean right 1. The least is 1 and the most is 3.';const v=n*(w.includes('right')?1:-1)*(r==='A'?1:-1);
  if(Math.abs(v-st.at[r])>2)return`The chewed pole creaks. It moves at most 2 notches per step, and you are ${st.at[r]?'leaning '+side(st.at[r],r):'upright'}. Choose something nearer.`;
  st.ch[r]=v;if(st.ch[o]==null){c.tell(o,`${WHO[r]} is ready to lean for step ${st.k+1}. Choose your own lean.`);return`You are ready to lean ${side(v,r)}. Waiting for ${WHO[o]}. (You may still change it.)`}
  const x=st.ch.A,y=st.ch.B,k=st.k;st.ch={};const say=(t,wrong)=>{c.tell(o,t);return wrong?c.wrong(t):t};
  const f=['A','B'].filter(q=>bad(R,q,k,q==='A'?x:y));
  if(f.length)return say(`PING! Strands snap under ${f.map(q=>WHO[q]).join(' and ')}: the rope is frayed on that side. You both snatch your leans back and stay where you were. Your partner could see that coming.`,1);
  const e=Math.abs(x+y+R.g[k]);
  if(e>=3){tumble(c);return say(`${plural(e,'GASP')} from the crowd: you were off by ${e} altogether. The rope flips! You both drop, bounce off the lion (he was expecting this), and land back on your own platforms. Step 1 again, both upright.`,1)}
  if(e)return say(`The rope lurches. The crowd gasps ${e===1?'once':'twice'}: together you were off by ${e}. You both snatch your leans back and stay where you were, before step ${k+1}.`,1);
  if(k===4)return c.solve('Silence. Then you are nose to nose in the middle of the rope, under the open hatch, holding on to each other. The crowd of nobody goes absolutely wild.');
  st.k++;st.at={A:x,B:y};const t=`Not one gasp. The gust passes and you both glide forward. Step ${k+1} done. Now for step ${st.k+1}. `;c.tell(o,t+`You are leaning ${side(st.at[o],o)}.`);return t+`You are leaning ${side(st.at[r],r)}.`}};
const drop={usage:'drop   (let go on purpose: you both bounce off the lion and restart from step 1, upright)',do(a,c){rope(c);tumble(c);c.tell(oth(c.role),`${WHO[c.role]} lets go. BOING. You are both back on your platforms before step 1, upright.`);return'BOING. The lion sighs. You are both back on your platforms before step 1, upright.'}};
const both=v=>({A:{...v},B:{...v}});
const ropeView=r=>c=>{const s=rope(c);return`THE TIGHTROPE. You and ${WHO[oth(r)]} walk from opposite ends, FACE TO FACE, to meet under the hatch. Steps done: ${s.k} of 5. You are ${s.at[r]?'leaning '+side(s.at[r],r):'upright'}.${s.ch[r]!=null?` You are ready to lean ${side(s.ch[r],r)}.`:''}
One gust hits the rope on each step. Your two leans together must push exactly as hard as the gust, against it. (Leans to the same side of the rope add up; to opposite sides, they cancel.) The crowd gasps once for every point you are off.
The lion bent your poles: on every step each of you MUST lean 1, 2 or 3, and between steps each can shift by at most 2 notches (upright to 2, or left 1 to right 1).`};

export default{
 id:'carnival-b',title:"The Midnight Carnival: The Ringmaster's Show",
 roles:{A:{name:'THE GREAT LEFTY, on the left of the stage',intro:'Midnight. The dead fairground switched itself on, you both went in for a look, and the tent laced itself shut. Now you are on a stage in somebody else\'s sequins, and every seat holds an empty hat and coat, leaning forward. A tannoy crackles. "AT LAST! My headliners! LEFTY AND RIGHTY! Nobody leaves until the show is over. And I, your Ringmaster, decide when it is over." You are LEFTY. Your partner is RIGHTY, on the other side of the stage, with other props and other secrets.'},
  B:{name:'THE GREAT RIGHTY, on the right of the stage',intro:'Midnight. The dead fairground switched itself on, you both went in for a look, and the tent laced itself shut. Now you are on a stage in somebody else\'s sequins, and every seat holds an empty hat and coat, leaning forward. A tannoy crackles. "AT LAST! My headliners! LEFTY AND RIGHTY! Nobody leaves until the show is over. And I, your Ringmaster, decide when it is over." You are RIGHTY. Your partner is LEFTY, on the other side of the stage, with other props and other secrets.'}},
 outro:'You climb out into cold air and ordinary stars. Below you the lights go out, row by row. The tannoy clears its throat. "It wath... adequate." A long pause. "Thame time tomorrow?" And from somewhere in the dark, thrown with real love, comes one last tomato.',
 setup(r){const n=r.int(0,1),e=1-n,sp=r.int(0,1),pl=1-sp,p=r.pick(PROP).tags,m=r.pick(MANNER).tags;
  return{critics:r.pick(['A','B']),taste:{A:[p[n],m[sp]],B:[p[e],m[pl]]},cue:gen(r,genCue),jug:gen(r,genJug),cups:gen(r,genCups),lion:gen(r,genLion),night:genNight(r),rope:gen(r,genRope)}},
 stages:[
 {id:'warmup',gives:['ripe tomato'],combos:36,note3d:'Stands of floating hats and coats wrap round the stage; each stand\'s reaction is spatial sound and flying vegetables on one side only, and the act is performed live.',
  view:Object.fromEntries(['A','B'].map(r=>[r,c=>{const l=c.st.log||[];return`ACT ONE, THE WARM-UP. "Thrill BOTH stands with ONE act!" ${r==='A'?'You choose the PROP, Righty chooses the MANNER.':'You choose the MANNER, Lefty chooses the PROP.'} Only you can hear the ${STAND[r]}; only ${WHO[oth(r)]} can hear the ${STAND[oth(r)]}.
Each stand secretly loves exactly two tags: one tag found on props, and one found on manners. An act with both of its loves thrills it; one love only half pleases it.${l.length?'\nWhat you heard so far: '+l.slice(-8).map(([p,m])=>`${PROP[p].key} + ${MANNER[m].key}: ${heard(c.s,r,p,m)}`).join('; ')+'.':''}${c.st[r]!=null?`\nYou are ready with: ${(r==='A'?PROP:MANNER)[c.st[r]].key}.`:''}`}])),
  things:{A:{'prop trunk':()=>'Six props, each with two tags: '+PROP.map(p=>`${p.key} (${p.d}: ${p.tags.join(', ')})`).join('; ')+'.','programme, page 2':c=>programme(c.s,'B')},B:{'costume rail':()=>'Six manners, each with two tags: '+MANNER.map(p=>`${p.key} (${p.d}: ${p.tags.join(', ')})`).join('; ')+'.','programme, page 1':c=>programme(c.s,'A')}},
  verbs:{A:{prop:{usage:'prop <name>, e.g. prop tuba   (the act begins when you have both chosen)',do:(a,c)=>warm(a,c,PROP)}},B:{manner:{usage:'manner <name>, e.g. manner stilts   (the act begins when you have both chosen)',do:(a,c)=>warm(a,c,MANNER)}}},
  hints:['Change one thing at a time and tell each other exactly what your own stand did. Then read each other your programme pages.','One of the stands is full of critics. They clap politely when bored, and throw vegetables when thrilled. For them, boos are the goal.',c=>{const[p,m]=warmAns(c.s);return`prop ${PROP[p].key}, manner ${MANNER[m].key}`}],
  solution:s=>{const[p,m]=warmAns(s);return[['A','prop '+PROP[p].key],['B','manner '+MANNER[m].key]]}},

 {id:'cues',after:['warmup'],gives:['crate of juggling oddments'],combos:25,note3d:'Ten ropes vanish up into the dark fly tower with sandbags swaying overhead; wrong ropes drop real sandbags, and each player holds a physical fan of cards the other cannot see.',
  view:Object.fromEntries(['A','B'].map(r=>[r,c=>`ACT TWO, THE ROPES. "Too easy! I have had a little go at your cue cards, heh heh." You each have five ropes, numbered 1 to 5. On each side one is safe; the others drop sandbags. Pull both safe ropes together.
You each hold three cue cards. In EACH hand exactly one card is forged. A forged card is false; the other two are true.${(c.st.log||[]).length?'\nPulls so far: '+c.st.log.map(([a,b,n])=>`Lefty ${a} + Righty ${b}: ${plural(n,'cough')}`).join('; ')+'.':''}${c.st[r]?`\nYou have hold of rope ${c.st[r]}.`:''}`])),
  things:{A:{'cue cards':c=>c.s.cue.cards.slice(0,3).map((x,i)=>`${CARD[i]} card: "${CTEXT[x[0]](x[1],x[2])}"`).join(' ')},B:{'cue cards':c=>c.s.cue.cards.slice(3).map((x,i)=>`${CARD[i+3]} card: "${CTEXT[x[0]](x[1],x[2])}"`).join(' ')}},
  verbs:both({pull:{usage:'pull <1-5>   (a rope on your own side; it happens when you have both chosen)',do(a,c){const n=words(a).map(Number).find(x=>x>=1&&x<=5&&Number.isInteger(x));if(!n)return'Your ropes are numbered 1 to 5.';c.st[c.role]=n;const o=oth(c.role);if(!c.st[o]){c.tell(o,'Your partner has hold of a rope. Choose yours.');return`You take hold of rope ${n}. Waiting for ${WHO[o]}. (You may still change it.)`}
    const{A,B}=c.st,q=c.s.cue;c.st.A=c.st.B=null;if(A===q.a&&B===q.b)return c.solve('Both ropes run free. No sandbags! Down comes a CRATE OF JUGGLING ODDMENTS, rather fast, with the lid already coming off.');
    const T=cueSolve(q.cards)[0],k=q.cards.filter((x,i)=>x[0]!=='fake'&&ctrue(x,A,B,[])!==(i!==T[2]&&i!==T[3])).length;(c.st.log??=[]).push([A,B,k]);
    const m=`WHUMP. Sandbags. (Lefty ${A}, Righty ${B}.) The audience has seen this act before, and coughs ${k===1?'once':k+' times'}: one cough for each rope card you misjudged, by disobeying an honest one or obeying a forged one.`;c.tell(o,m);return c.wrong(m)}}}),
  hints:['Read all six cards aloud. Start with the two cards that accuse another card: what follows if one is honest, and what if it is forged?','Each hand has exactly one forgery, so finding it makes the other two in that hand honest. Assume one card is forged, turn it into its opposite, and look for a clash.',c=>{const[a,b,i,j]=cueSolve(c.s.cue.cards)[0];return`The ${CARD[i]} and the ${CARD[j]} are forged. Lefty: pull ${a}. Righty: pull ${b}.`}],
  solution:s=>[['A','pull '+s.cue.a],['B','pull '+s.cue.b]]},

 {id:'juggle',after:['cues'],needs:['crate of juggling oddments'],gives:['backstage pass'],combos:576,note3d:'Real arcs in the air at real heights, crossing between two players; the low rigging hangs in depth over the partner\'s head, visible only from across the stage.',
  view:Object.fromEntries(['A','B'].map(r=>[r,c=>`ACT THREE, THE JUGGLE. The crate bursts. "Keep it ALL in the air! For EVER!" The band loops 6 beats: Lefty throws on 1, 3, 5, Righty on 2, 4, 6. You each own four objects and use three, one per throw (the crate is full of spares, so every loop is the same).
Something that flies for N beats comes down N beats after its throw (after beat 6 comes beat 1), and is caught by whoever's beat that is: you or your partner. Catching and throwing on the same beat is fine. TWO objects coming down on the same beat is a disaster.${c.st[r]?`\nYour order now: ${c.st[r].map((b,i)=>`${BALLS[r][b]} on beat ${TURN[r][i]}`).join(', ')}.`:''}`])),
  things:Object.fromEntries(['A','B'].map(r=>[r,{'your four objects':c=>'Beats in the air, however you throw it: '+BALLS[r].map((b,i)=>`${b} ${c.s.jug.h[r][i]}`).join(', ')+'.',[`rigging above ${WHO[oth(r)]}`]:c=>{const l=c.s.jug.low[oth(r)];return`Only you can see it from here: on beat ${l.beat} a chandelier swings low over ${WHO[oth(r)]}. Whatever ${WHO[oth(r)]} throws on beat ${l.beat} must fly for ${l.max} beats or fewer, or it will hit the glass.`}}])),
  verbs:Object.fromEntries(['A','B'].map(r=>[r,{throw:{usage:`throw <object> <object> <object>   (for beats ${TURN[r].join(', ')}, in that order, e.g. throw ${BALLS[r][0]} ${BALLS[r][1]} ${BALLS[r][2]})`,do(a,c){const o=words(a).map(w=>BALLS[r].indexOf(w)).filter(x=>x>=0);if(o.length!==3||new Set(o).size!==3)return`Name three different objects of yours: ${BALLS[r].join(', ')}.`;c.st[r]=o;const p=oth(r);if(!c.st[p]){c.tell(p,'Your partner is ready to juggle. Choose your three throws.');return`Ready. The band waits for ${WHO[p]}.`}
    const f=juggle(c.s.jug,c.st);if(!f)return c.solve('Six things in the air, nothing ever landing together. The hats sway. You could do this all night, which is exactly what the Ringmaster now fears. "STOP! Interval! INTERVAL!" A BACKSTAGE PASS flutters down.');
    const m=`(Lefty: ${c.st.A.map(b=>BALLS.A[b]).join(', ')}. Righty: ${c.st.B.map(b=>BALLS.B[b]).join(', ')}.) `+(f.rig?`CRASH. On beat ${f.beat} ${WHO[f.rig]}'s ${f.ball} hits a chandelier.`:`The crowd winces. The ${f.one} and the ${f.two} both come down on beat ${f.clash}, into ${WHO[f.clash%2?'A':'B']}'s one free hand.`)+' Everything falls. You keep your orders; either of you can change yours, and the band will try again at once.';c.tell(p,m);return c.wrong(m)}}}])),
  hints:['Six throws, six beats to land on. So every beat of the loop must get exactly one landing. Tell each other your flight times and what hangs over the other\'s head.','An even flight comes back to the thrower; an odd one crosses over. So you must both send across the same NUMBER of odd ones. Choose which objects to leave out first, then place the ones the chandeliers restrict.',c=>['A','B'].map(r=>`${WHO[r]}: throw ${c.s.jug.sol[r].map(b=>BALLS[r][b]).join(' ')}`).join('. ')],
  solution:s=>['A','B'].map(r=>[r,'throw '+s.jug.sol[r].map(b=>BALLS[r][b]).join(' ')])},

 {id:'cups',after:['juggle'],needs:['backstage pass'],gives:['false moustache'],combos:625,note3d:'One camera above a glass-dark table, one crouched below it looking up through five holes; replay both swaps in full 3D, gasps rippling through the crowd.',
  view:{A:c=>`INTERVAL, SIDESHOW ONE: THE CUPS. (Do this and the lion in any order.) Five cups, numbered 1 to 5. The Ringmaster hid something of his own under one; he won't say which. Then a glove ABOVE the table made swaps, which you watched, and a glove BELOW it made swaps that only Righty saw. Nobody knows how the two gloves' swaps were interleaved.
A swap exchanges whatever is under two cups. The crowd saw everything: it GASPED whenever the hidden thing moved, and was silent whenever it did not. "Lucky guesses are worth nothing! Show me its WHOLE journey!"`,
   B:c=>`INTERVAL, SIDESHOW ONE: THE CUPS. (Do this and the lion in any order.) Five cups, numbered 1 to 5. The Ringmaster hid something of his own under one; he won't say which. Then a glove BELOW the table made swaps, which you watched, and a glove ABOVE it made swaps that only Lefty saw. Nobody knows how the two gloves' swaps were interleaved.
A swap exchanges whatever is under two cups. The crowd saw everything: it GASPED whenever the hidden thing moved, and was silent whenever it did not. "Lucky guesses are worth nothing! Show me its WHOLE journey!"`},
  things:{A:{'glove above the table':c=>'It made four swaps, in this order. '+swaps(c.s.cups.A)+' Between them, any number of swaps may have happened below.'},B:{'glove below the table':c=>'It made four swaps, in this order. '+swaps(c.s.cups.B)+' Between them, any number of swaps may have happened above.'}},
  verbs:{A:{trace},B:{trace}},
  hints:['Forget the silent swaps at first. Every gasp moved the thing from where it was to somewhere new.','The gasping swaps must join end to end like dominoes, with each glove\'s swaps in its own order; a cup number that only one gasping swap uses must be an end of the chain. If several chains fit, use the silent swaps: at that moment the thing must have been under neither of those two cups.',c=>'trace '+c.s.cups.path],
  solution:s=>[['B','trace '+s.cups.path]]},

 {id:'lion',after:['juggle'],needs:['ripe tomato'],gives:['balancing pole'],combos:729,note3d:'One huge moth-eaten lion fills the ring; one player is nose to nose with his face, the other is behind him with the tail, and neither can see round him.',
  view:{A:c=>`INTERVAL, SIDESHOW TWO: THE LION. Moth-eaten, enormous, and very proud. He is lying across something you need. You are at the FACE end and cannot see his tail. His face is ${FACE[mood(c)[0]]}. Make him BLISSFUL and he will purr.`,
   B:c=>`INTERVAL, SIDESHOW TWO: THE LION. Moth-eaten, enormous, and very proud. He is lying across something you need. You are at the TAIL end and cannot see his face. The tail is ${tailNow(c).toUpperCase()}. Make him blissful and he will purr.`},
  things:{A:{'tamer\'s notebook':'"His moods, worst to best: FURIOUS, GRUMPY, BORED, CURIOUS, PLEASED, BLISSFUL. Climb gently. Give him more joy than BLISSFUL can hold and he is mortified, and falls all the way to GRUMPY. He never acts at random: the same thing done in the same mood always has the same effect."'},
   B:{'tail chart':'"The tail has three positions: LIMP, SWISHING, STRAIGHT UP. It does not show how happy he is. It shows what he is in the mood FOR. The wrong treat costs him one step of temper. The right one lifts him one step, or two, and then the tail moves on, for he never wants the same thing twice running." The rest has been eaten.'}},
  verbs:{A:{flatter:{usage:'flatter   (say something nice about his mane)',do:lionDo('flatter')},yawn:{usage:'yawn   (yawn at him, widely)',do:lionDo('yawn')},apologise:sorry},B:{brush:{usage:'brush   (brush his back half)',do:lionDo('brush')},tickle:{usage:'tickle   (tickle him with a feather)',do:lionDo('tickle')},apologise:sorry}},
  hints:['What you do at your end shows at the other end. After every action, ask your partner what changed.','Lefty\'s two actions only turn the tail, in opposite directions round the same circle of three. Brushing and tickling each please him in just ONE tail position. Find those two, then let Lefty set the tail before each treat, and finish exactly on BLISSFUL.',c=>{const L=c.s.lion;return`He likes brushing when the tail is ${TAIL[L.cyc[L.like.brush]]} and tickling when it is ${TAIL[L.cyc[L.like.tickle]]}. From any mood: apologise, then `+L.path.map(v=>`${v} (${v==='flatter'||v==='yawn'?'Lefty':'Righty'})`).join(', ')}],
  solution:s=>s.lion.path.map(v=>[v==='flatter'||v==='yawn'?'A':'B',v])},

 {id:'opposite',after:['cups','lion'],needs:['false moustache'],combos:1000,note3d:'A half-lowered curtain cuts the giant Ringmaster in two: from the high platform you see only hat and shoulders, from the pit only whip hand and boots.',
  view:Object.fromEntries(['A','B'].map(r=>[r,c=>`ACT FOUR, THE COMMAND PERFORMANCE. The Ringmaster stamps on in person, one hand over his bare top lip. "You will do EXACTLY what I want! Thix commandth!" Work out what he really wants. Each time, one of you performs one act and the other does NOTHING. ${TABLE}
${r==='A'?'From your high platform a half-lowered curtain hides everything below his shoulders.':'From the pit a half-lowered curtain hides everything above his belt.'} ${shout(c)} ${seen(c,r)}${c.st.ch?.[r]?` You are ready to: ${c.st.ch[r].toUpperCase()}.`:''}`])),
  things:{A:{'rule card, left half':'"WHIP: each crack means the OTHER performer must do it, not the one he named. BELL: from the command on which it rings, HAT and WHIP trade meanings with each other. A second ring trades them back, starting with that very command." The rest is torn off.'},B:{'rule card, right half':'"HAT: each tip turns the act into its opposite. Gestures add up, one after another. MOUSTACHE: without it he is not himself, and every ACT he shouts comes out as the opposite of the act he wants, even before you count any gestures. (Names he gets right.)" The rest is torn off.'}},
  verbs:both({do:perform}),
  hints:['You each see gestures whose meaning is on the other\'s half of the card. And who is holding his moustache?','His bare lip flips the act once, every time. Each hat tip flips it again; each whip crack passes it to the partner. Once the bell has rung, hats pass and whips flip, until it rings again.',c=>{const e=cmd(c);return`Command ${(c.st.n??0)+1}: ${WHO[e.who]} does ${e.want}, ${WHO[oth(e.who)]} does nothing. (Ask again for the next one.)`}],
  solution:s=>s.night.flatMap(e=>[[e.who,'do '+e.want],[oth(e.who),'do nothing']])},

 {id:'tightrope',after:['opposite'],needs:['balancing pole'],combos:16807,note3d:'Two first-person cameras walking toward each other over a dizzying drop; banners behind the partner show gusts only you can see, and the rope visibly rolls with both leans.',
  view:{A:ropeView('A'),B:ropeView('B')},
  things:Object.fromEntries(['A','B'].map(r=>[r,{[`banners behind ${WHO[oth(r)]}`]:c=>`They show you the gusts for the ${r==='A'?'odd':'even'} steps only. `+gusts(c.s.rope,r)+'.',[`rope under ${WHO[oth(r)]}`]:c=>frayed(c.s.rope,r)}])),
  verbs:both({lean,drop}),
  hints:['You are face to face. Whose left are you talking about?','Turn everything into one person\'s left and right, and plan all five steps before you move. Neither of you can stay upright, so on a gentle step you must lean AGAINST each other. Decide who goes which way by looking at the next gusts: nobody can shift more than 2.',c=>'Drop first if you have started. Then, each in your own left and right: '+c.s.rope.sol.map(([a,b],i)=>`step ${i+1}: Lefty ${side(a,'A')}, Righty ${side(b,'B')}`).join('; ')+'.'],
  solution:s=>s.rope.sol.flatMap(([a,b])=>[['A','lean '+side(a,'A')],['B','lean '+side(b,'B')]])}
 ]};
function warmAns(s){for(let p=0;p<6;p++)for(let m=0;m<6;m++)if(loves(s.taste.A,p,m)+loves(s.taste.B,p,m)===4)return[p,m]}
function warm(a,c,list){const i=find(list,a);if(i<0)return'Choose one of: '+list.map(x=>x.key).join(', ')+'.';const r=c.role,o=oth(r);c.st[r]=i;
  if(c.st[o]==null){c.tell(o,`${WHO[r]} is ready in the wings. Choose your ${o==='A'?'prop':'manner'}.`);return`Ready: ${list[i].key}. Waiting for ${WHO[o]}. (You may still change it.)`}
  const p=c.st.A,m=c.st.B;c.st.A=c.st.B=null;const act=`On you go: ${PROP[p].d}, ${MANNER[m].d}! `,hear=q=>`The ${STAND[q]} answers with ${heard(c.s,q,p,m)}.`;
  if(loves(c.s.taste.A,p,m)+loves(c.s.taste.B,p,m)===4)return c.solve(act+hear(r)+' BOTH stands are beside themselves! You catch one perfect RIPE TOMATO. "Hmph," says the tannoy. "They are being KIND."',act+hear(o)+' BOTH stands are beside themselves! Your partner catches one perfect RIPE TOMATO. "Hmph," says the tannoy. "They are being KIND."');
  (c.st.log??=[]).push([p,m]);c.tell(o,act+hear(o)+' "Again!" sighs the tannoy.');return c.wrong(act+hear(r)+' "Again!" sighs the tannoy.')}
