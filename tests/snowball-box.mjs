// Door 21 through the real mouse, both players. node tests/snowball-box.mjs [seed]
import{open2,game}from'./snowball-lib.mjs';import{DATA}from'../proto/snowball-final.mjs';import{rng}from'../proto/engine.mjs';
const seed=+(process.argv[2]||5),o=await open2('st3',{before:'box',place:'box',seed}),{PIC,FACE}=DATA,P=f=>`shots/snowball/box-${seed}-${f}.png`;let bad=0;const ok=(v,t)=>{console.log(v?'ok  ':'FAIL',t);if(!v)bad++};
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
const paste=async(r,f,p)=>{const q=r==='A'?await spot('A',f):await show(f);await still(r,`The ${PIC[p]}`);await o.drag(r,`The ${PIC[p]}`,q);await o.H.waitForTimeout(350);const at=(await o.S()).st.box?.at||{};ok(at[f]===p||(await o.H.evaluate(()=>__game.session.solved('box'))),`${r} drags the ${PIC[p]} to ${FACE[r][f-2]}`)};
// a click on the frame stands it upright again, latch and loop in view
{const a=await spot('B',0),rim=await o.G.evaluate(()=>__game.room.places.box.obj.rim);await o.drag('B',rim,q=>({x:q.x+170,y:q.y+60}),{steps:5});const b=await spot('B',0),c=await o.G.evaluate(()=>{const p=__game.room.places.box.obj.rim;return p});await o.R.B.mouse.click(c.x,c.y);await o.H.waitForTimeout(2500);const d=await spot('B',0);ok(a.x&&d.x&&Math.hypot(a.x-d.x,a.y-d.y)<14&&!(b.x&&Math.hypot(a.x-b.x,a.y-b.y)<14),'a click stands the frame upright again')}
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
