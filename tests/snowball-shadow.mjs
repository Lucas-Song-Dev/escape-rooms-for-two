// Door 3 through real mouse and keyboard. node tests/snowball-shadow.mjs [seed]
import{open2}from'./snowball-lib.mjs';const seed=+(process.argv[2]||5),D='shots/snowball/shadow-',HOOK=['window','bookshelf','armchair','fireplace','piano','coat stand','clock','kitchen door'],HIGH=['high','middle','low'];
const o=await open2('st1',{before:'shadow',place:'shadow',seed,fast:seed!==5}),s=(await o.S()).s,name=([d,l])=>`${HOOK[(d-s.turn+8)%8]}, ${HIGH[l]} hook`,k=async()=>(await o.S()).st.shadow?.k||0,save=async(n,rs='AB')=>{if(seed===5)for(const r of rs)await o.shot(r,`${D}${n}-${r}.png`)};
await o.H.waitForTimeout(900);await save('1start');await o.use('A','little lamp','little hook in the doorway');await o.H.waitForTimeout(500);
// Ginger walks
const at=()=>o.G.evaluate(()=>__game.room.me.position.toArray());const p0=await at();await o.key('B','KeyW',900);const p1=await at();if(Math.hypot(p0[0]-p1[0],p0[2]-p1[2])<.4)throw new Error('Ginger did not walk '+p0+' '+p1);
// a wrong hook, held half-way first so the shade is seen sweeping live in the other window
const hx=await o.at('A',name([(s.shade[0][0]+1)%8,1])),lp=await o.at('A','your lamp'),m=o.H.mouse;await m.move(lp.x,lp.y);await o.H.waitForTimeout(90);await m.down();await m.move((lp.x+hx.x*3)/4,(lp.y+hx.y*3)/4,{steps:12});await o.H.waitForTimeout(600);
const far=await o.G.evaluate(()=>__game.room.partner?.data||__game.stage.scene.children.length);if(!far)throw new Error('no live data');await save('2carry');await m.move(hx.x,hx.y,{steps:6});await o.H.waitForTimeout(120);await m.up();await o.H.waitForTimeout(500);
let S=await o.S();if(S.st.shadow?.n!==1||await k()!==0)throw new Error('wrong hook: '+JSON.stringify(S.st.shadow));await save('3wrong');
const N=s.shade.length;for(let i=0;i<N;i++){await o.drag('A','your lamp',name(s.shade[i]));if(i<N-1){for(let n=0;n<25&&await k()!==i+1;n++)await o.H.waitForTimeout(120);if(await k()!==i+1)throw new Error('step '+i+' '+JSON.stringify((await o.S()).st.shadow));if(i===0){await o.H.waitForTimeout(700);await save("4first","A");await o.H.waitForTimeout(seed===5?2600:0);await save("4first","B")}if(i>0){await o.H.waitForTimeout(seed===5?2500:300);await save("5walker"+i,"B")}}}
await o.solved('shadow');await o.H.waitForTimeout(seed===5?300:350);await save('6solved','B');await o.end();
