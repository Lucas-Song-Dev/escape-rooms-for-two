// Door 21 through the real mouse, both players. node tests/snowball-box.mjs [seed]
import{open2,game}from'./snowball-lib.mjs';import{DATA}from'../proto/snowball-final.mjs';import{rng}from'../proto/engine.mjs';
const seed=+(process.argv[2]||5),o=await open2('mine-box',{before:'box',place:'box',seed,limit:400000}),{PIC,FACE}=DATA,P=f=>`shots/snowball/box-${seed}-${f}.png`;let bad=0;const ok=(v,t)=>{console.log(v?'ok  ':'FAIL',t);if(!v)bad++};
await o.H.waitForTimeout(1200);const s=(await o.S()).s;
// geometry: the flat card folded in 3D against the rules' faces, and the photographs of 200 other games
const views=[];for(let i=1;i<=200;i++)views.push(game.setup(rng(i)).views);
for(const r of['A','B']){const c=await o.R[r].evaluate(v=>__game.room.places.box.obj.check(v),views);ok(!c.bad.length,`${r} fold ${c.table.join(' ')}; ${c.views} photographs clockwise and unmirrored ${c.bad.slice(0,4).join(' | ')}`)}
ok(FACE.A+''==='left,right,bottom,tail'&&FACE.B+''==='left,right,under,back','side names 2,3,4,5 as in the rules');
await o.shot('A',P('start-A'));await o.shot('B',P('start-B'));
const spot=(r,f)=>o.R[r].evaluate(f=>__game.room.places.box.obj.spot(f),f);
// Ginger turns the frame with real drags until the side faces her
async function show(f){for(let i=0;i<14;i++){const q=await spot('B',f);if(q.x)return q;const n=q.n,rim=await o.G.evaluate(()=>__game.room.places.box.obj.rim);const dx=n[2]<-.5&&Math.abs(n[0])<.4&&Math.abs(n[1])<.6?130:-n[0]*110,dy=Math.abs(n[1])>.4?n[1]*110:0;await o.drag('B',rim,a=>({x:a.x+dx,y:a.y+dy}),{steps:5})}throw new Error('cannot turn to '+f)}
// a picture that was let go glides home first; wait until it lies still
const still=async(r,l)=>{let a=await o.at(r,l);for(let i=0;i<40;i++){await o.H.waitForTimeout(200);const b=await o.at(r,l);if(Math.hypot(a.x-b.x,a.y-b.y)<2)return;a=b}};
let clicks=0;const paste=async(r,f,p)=>{const q=r==='A'?await spot('A',f):await show(f);await still(r,`The ${PIC[p]}`);if(clicks++%2){await o.click(r,`The ${PIC[p]}`);await o.R[r].mouse.click(q.x,q.y)}else await o.drag(r,`The ${PIC[p]}`,q);await o.H.waitForTimeout(350);const at=(await o.S()).st.box?.at||{};ok(at[f]===p||(await o.H.evaluate(()=>__game.session.solved('box'))),`${r} drags the ${PIC[p]} to ${FACE[r][f-2]}`)};
// a click on a side brings that side round to the front
{const a=await spot('B',3),b=a.x?a:await spot('B',2),f=a.x?3:2;await o.R.B.bringToFront();await o.R.B.mouse.click(b.x,b.y);await o.H.waitForTimeout(2500);const c=await spot('B',f);ok(c.x&&Math.hypot(c.x-b.x,c.y-b.y)>20,'a click brings a side to the front')}
const pa=s.hand.A.map(f=>s.pic[f]),pb=s.hand.B.map(f=>s.pic[f]);
// a printed square refuses
await o.drag('A',`The ${PIC[pa[0]]}`,await spot('A',0));ok(!(await o.S()).st.box?.n,'the printed middle square refuses a picture');
// first try: Snowball has her two the wrong way round
await paste('A',s.hand.A[1],pa[0]);await paste('A',s.hand.A[0],pa[1]);await o.shot('A',P('half-A'));
await paste('B',s.hand.B[0],pb[0]);await o.shot('B',P('half-B'));await paste('B',s.hand.B[1],pb[1]);
await o.H.waitForTimeout(2600);const st=(await o.S()).st.box;ok(st.good===2,'popped open with 2 lights');await o.shot('A',P('wrong-A'));await o.shot('B',P('wrong-B'));
await o.H.reload();await o.H.waitForFunction('window.__game?.room?.place==="box"',null,{timeout:60000});await o.H.waitForTimeout(1500);await o.shot('A',P('refresh-A'));
// put it right: the first one comes off, the other goes where it belongs
await paste('A',s.hand.A[0],pa[0]);await paste('A',s.hand.A[1],pa[1]);
await o.solved('box');await Promise.all([o.H.screenshot({path:P('win-A')}),o.G.screenshot({path:P('win-B')})]);ok((await o.S()).inv.includes('paper lantern'),'paper lantern in the tray');if(bad)o.er.add(bad+' checks failed');await o.end();
