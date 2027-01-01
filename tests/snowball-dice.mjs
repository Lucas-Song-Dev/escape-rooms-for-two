// Door 9 through the real mouse and keyboard, both players. node tests/snowball-dice.mjs [seed]
import{open2,game}from'./snowball-lib.mjs';import{roll}from'../proto/snowball-final.mjs';
const seed=+(process.argv[2]||5),o=await open2('dice',{before:'dice',place:'dice',seed,limit:900000}),P=f=>`shots/snowball/dice-${seed}-${f}.png`;let bad=0;const ok=(v,t)=>{console.log(v?'ok  ':'FAIL',t);if(!v)bad++};
await o.H.waitForTimeout(1500);const st=async()=>{const S=await o.S();return S.st.dice||{}},D=async()=>{const S=await o.S();return S.st.dice?.d??S.s.dice.start},dbg=r=>o.R[r].evaluate(()=>({...__game.room.places.dice.obj.dbg,sides:__game.room.places.dice.obj.sides()}));
const KEY={towards:['KeyW','ArrowUp'],away:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight']},ARROW={towards:'Towards your partner',away:'Away from your partner',left:'To your left',right:'To your right'};
const eq=(a,b)=>a.t===b.t&&a.f===b.f&&a.l===b.l;let checks=0,wrong=[];
async function settle(){for(const r of'AB')await o.R[r].waitForFunction(()=>__game.room.places.dice.obj.dbg.idle,null,{timeout:40000})}
async function check(){const d=await D();for(const r of'AB'){const q=r==='A'?'B':'A',g=await dbg(r);checks++;if(!eq(g.own,d[r])||!eq(g.his,d[q])||g.pips+''!==d[q].f+''||g.ownPips||g.leak||g.sides.some(n=>n!==d[q].f&&n!==d[q].t))wrong.push(r+JSON.stringify([d,g]))}}
let nk=0;async function go(r,w,mouse){const b=await D(),want=roll(b[r],w);if(mouse)await o.click(r,ARROW[w]);else await o.key(r,KEY[w][nk++%2],30);await o.H.waitForFunction(([r,w])=>{const d=__game.session.S.st.dice?.d?.[r];return d&&d.t===w.t&&d.f===w.f&&d.l===w.l},[r,want],{timeout:30000});await o.H.waitForTimeout(60);await settle();await o.H.waitForTimeout(90)}
await check();await o.shot('A',P('start-A'));await o.shot('B',P('start-B'));
for(const r of'AB')for(const w of Object.keys(ARROW)){await go(r,w,true);await check()}ok(!wrong.length,'all four chalk arrows, both players: orientation as in the rules');
// half way through a tumble: what is turned to the camera, and are any pips on it that the rules do not show
for(const[r,w]of[['A','left'],['A','towards'],['B','right'],['B','away']]){const q=r==='A'?'B':'A',b=(await D())[r],a=roll(b,w);for(const k of[.3,.45,.6]){if(k===.3){for(const x of'AB')await o.R[x].evaluate(k=>__game.room.places.dice.obj.hold=k,k);await o.key(r,KEY[w][0],30)}else for(const x of'AB')await o.R[x].evaluate(k=>__game.room.places.dice.obj.hold=k,k);await o.H.waitForTimeout(700);const g=await dbg(q);ok(g.pips.every(n=>n===b.f||n===a.f)&&(k!==.45||g.k<1),`mid-roll ${w} ${k}: pips only on ${g.pips}, turned to the camera ${g.sides}`);if(k===.45){await o.shot(q,P('mid-'+w+'-'+q));if(w==='left'||w==='away')await o.shot(r,P('mid-'+w+'-own-'+r))}}for(const x of'AB')await o.R[x].evaluate(()=>__game.room.places.dice.obj.hold=null);await settle();await check()}
// many random rolls against roll()
let z=seed*7919;const rnd=n=>(z=z*16807%2147483647)%n;for(let i=0;i<24;i++){await go('AB'[rnd(2)],Object.keys(KEY)[rnd(4)]);await check()}ok(!wrong.length,`${checks} checks after random rolls: both windows show the right sides, only the facing side has pips, own die none ${wrong.slice(0,2).join(' ')}`);
// make sure the first ring is wrong
{const w=(await o.S()).s.dice.want[0];for(let i=0;i<6;i++){const d=await D();if(d.A.t+d.B.t!==w)break;await go('A',i%2?'left':'towards')}}
await o.drag('B','Bell cord',a=>({x:a.x,y:a.y+110}));await o.H.waitForTimeout(350);for(const r of'AB')await o.R[r].waitForFunction(()=>__game.room.places.dice.obj.dbg.feels>0,null,{timeout:8000});ok(!(await st()).k,'a wrong ring: the eyes react in both windows');await o.shot('A',P('wrong-A'));await o.shot('B',P('wrong-B'));
const sol=async()=>{const S=await o.S();return game.stages.find(s=>s.id==='dice').solution(S.s,S.st.dice||{})};
async function ride(r2){for(const[r,l]of await sol()){if(l==='ring'){await o.click(r2,'Bell cord');break}await go(r,l.split(' ')[1])}}
await ride('A');await o.H.waitForFunction(()=>__game.session.S.st.dice.k===1,null,{timeout:6000});ok(true,'first total rung');await o.shot('B',P('second-B'));
await o.G.reload();await o.G.waitForFunction('window.__game?.room?.place==="dice"',null,{timeout:30000});await o.G.waitForTimeout(900);await settle();await check();ok(!wrong.length,'a refresh keeps both dice');
await ride('B');await o.H.waitForFunction(()=>__game.session.S.st.dice.open,null,{timeout:6000});ok(true,'second total rung');await o.H.waitForTimeout(1700);await o.shot('A',P('open-A'));await o.shot('B',P('open-B'));
await o.click(seed>9?'A':'B','The seed tin');await o.solved('dice');ok((await o.S()).inv.includes('seed tin'),'seed tin in the tray');if(bad)o.er.add(bad+' checks failed');await o.end();
