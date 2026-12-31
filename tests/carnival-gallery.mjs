// The shooting gallery, played with a real mouse. node tests/carnival-gallery.mjs [seed]
import{open2}from'./carnival-lib.mjs';import*as D from'../proto/carnival-final.mjs';if(process.argv[2]==='pay'){// the pay-off at its real speed, photographed step by step
 const o=await open2('gallery',{before:'gallery',place:'gallery',seed:5,partial:-2,fast:false});const pic=async n=>{for(const r of'AB')await o.R[r].screenshot({path:`shots/carnival/gallery-pay${n}-${r}.png`})};await o.click('B','Read the plate on the gun');await o.H.waitForTimeout(1500);await o.shot('B','shots/carnival/gallery-plate-B.png');await o.act('A','fire');for(const n of[1,2,3]){await o.H.waitForTimeout(n===1?3300:2300);await pic(n)}
 await o.click('B','Grab the walrus and flick the token to Lefty',{ms:15000});await o.H.waitForTimeout(150);await pic(4);await o.H.waitForTimeout(250);await pic(5);await o.end()}
const seed=+(process.argv[2]||5),o=await open2('gallery',{before:'gallery',place:'gallery',seed}),{H,G}=o;const P=n=>`shots/carnival/gallery-${n}.png`,pics=seed===5;const shot=(r,n)=>pics?o.shot(r,P(n)):0,wait=ms=>H.waitForTimeout(ms);
const st=async()=>(await o.S()).st.gallery||{},ok=(c,t)=>{if(!c)throw new Error('FAILED: '+t);console.log('ok',t)};
const idle=async()=>{for(const p of[H,G])await p.waitForFunction(()=>!__game.room.places.gallery.obj.v.busy,null,{timeout:20000})};
await shot('A','start-A');await shot('B','start-B');await o.use('B','cork','Load the cork gun');await wait(1600);ok((await st()).on,'cork loaded');await shot('A','mid-A');await shot('B','mid-B');
const s=(await o.S()).s;const click=async()=>{const t=(await st()).t||0;await o.click('A','Pull the lever: one click of the machine');await wait(100);ok(((await st()).t||0)===t+1,'click '+(t+1));await idle()};await click();await click();
const lead=async i=>{const q=await st();let p=(q.pos||s.gal.pos)[i];for(let k=0;k<D.FLY[i];k++)p=D.peg(p+s.gal.move[D.lampAt(s,(q.t||0)+k)]);return p};
const aim=async(i,p)=>{const to=await G.evaluate(([i,p])=>__game.room.places.gallery.obj.peg(i,p),[i,p]);await o.drag('B','Drag to aim the gun',to);await wait(250);const a=(await st()).aim;ok(String(a)===String([i,p]),`aimed at rail ${i} peg ${p} (${a})`)};
// a miss first
const w=await lead(0);await aim(0,D.peg(w+2));await shot('B','aim-B');await shot('A','aim-A');await o.click('A','Pull the trigger');await wait(650);await shot('B','flight-B');await idle();await shot('B','miss-B');await shot('A','miss-A');ok(!(await st()).hit[0],'missed on purpose');
await G.reload();await G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await wait(900);ok(await G.evaluate(()=>__game.room.place)==='gallery','reload comes back here');
await aim(0,await lead(0));await o.click('A','Pull the trigger');await idle();await wait(200);ok((await st()).hit[0],'duck down');await shot('B','duck-B');await shot('A','duck-A');
await aim(1,await lead(1));await o.click('A','Pull the trigger');await wait(1100);await shot('B','fly4-B');await idle();ok((await st()).won,'walrus down');await wait(1200);await shot('B','open-B');await wait(1500);await shot('A','won-A');await shot('B','won-B');
await o.click('B','Grab the walrus and flick the token to Lefty',{ms:9000});await wait(500);await shot('A','flick-A');await shot('B','flick-B');await o.solved('gallery');await wait(700);await shot('B','fall-B');await o.end();
