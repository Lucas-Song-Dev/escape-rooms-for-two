// Door 7 through real mouse and keyboard. node tests/snowball-tracks.mjs [seed]
import{open2}from'./snowball-lib.mjs';const seed=+(process.argv[2]||5),D='shots/snowball/tracks-',ANI=['goose','deer','mouse','cat','postman'],PL=['stile','well','bridge','signpost','pond'];
const o=await open2('st1',{before:'tracks',place:'tracks',seed,fast:seed!==5}),s=(await o.S()).s,save=async(n,rs='AB')=>{if(seed===5)for(const r of rs)await o.shot(r,`${D}${n}-${r}.png`)};const pos=()=>o.H.evaluate(()=>__game.room.me.position.toArray());
await o.H.waitForTimeout(900);await save('1start');const p0=await pos();await o.key('A','KeyW',700);const p1=await pos();if(Math.hypot(p0[0]-p1[0],p0[2]-p1[2])<.4)throw new Error('Snowball did not hop');
// Ginger points, Snowball goes there and the lens opens
const f=await o.at('B','snowy field');await o.G.mouse.click(f.x,f.y+30);await o.H.waitForTimeout(400);
const list=(await o.list('A')).filter(x=>x.visible&&/footprints/.test(x.label));if(!list.length)throw new Error('no crossing on screen');const c=list.sort((a,b)=>a.d-b.d)[0].label;await o.click('A',c);await o.H.waitForFunction(()=>__game.stage.camera.children.some(x=>x.looking?.()>=0),null,{timeout:16000});await o.H.waitForTimeout(700);await save('2lens');
const peg=async(a,i)=>{for(let n=0;n<3;n++){await o.drag('B','paper '+ANI[a],'peg '+(i+1));await o.G.waitForTimeout(250);if(!(await o.list('B')).some(x=>x.label==='peg '+(i+1)))return}throw new Error('peg '+i)};
const bad=[...s.order];[bad[0],bad[1]]=[bad[1],bad[0]];for(let i=0;i<5;i++){await peg(bad[i],i);if(i===2)await save('3pegs')}await o.click('B','little brass bell');await o.H.waitForTimeout(350);let S=await o.S();if(S.st.tracks?.n!==1)throw new Error('wrong order not counted '+JSON.stringify(S.st.tracks));await save('4wrong');
// put the first two right: take one down, the pegs then fill again
await o.G.waitForTimeout(600);const off=await o.at('B','paper '+ANI[s.order[0]]);await o.drag('B',{x:off.x,y:off.y},{x:120,y:640});await o.G.waitForTimeout(300);const o2=await o.at('B','paper '+ANI[s.order[1]]);await o.drag('B',{x:o2.x,y:o2.y},{x:120,y:660});await o.G.waitForTimeout(400);await peg(s.order[0],0);await peg(s.order[1],1);
await o.click('B','little brass bell');await o.solved('tracks');if(seed===5){await o.H.waitForTimeout(1300);await save('5solved')}else await o.H.waitForTimeout(500);void PL;await o.end();
