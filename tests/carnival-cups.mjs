// The Cups through real mouse input. node tests/carnival-cups.mjs [seed]
import{open2}from'./carnival-lib.mjs';const seed=+(process.argv[2]||5),P=n=>`shots/carnival/cups-${n}.png`,o=await open2('cups',{before:'cups',place:'cups',seed}),{H,G}=o,w=ms=>H.waitForTimeout(ms);
const ok=(c,t)=>{if(!c)throw new Error('FAILED: '+t);console.log('ok',t)},path=(await o.S()).s.cups.path.split(' ');console.log('path',path.join(' '));const spot=async(r,l)=>(await o.list(r)).find(x=>x.label===l);
await o.click('A','Watch the glove again',{ms:9000});await w(900);await o.shot('A',P('glove-A'));await w(2600);
// Lefty tries a journey that is too short, wipes it
await o.click('A','It was here: place 1');await o.click('A','It was here: place 2');await o.click('A','Ring the bell: that was its whole journey');await w(500);ok(/this journey has 1 move/.test(await H.evaluate(()=>document.body.innerText))&&!(await o.S()).st.cups?.won,'a wrong journey is refused');await o.shot('A',P('wrong-A'));await o.click('A','Wipe away the last step');await o.click('A','Wipe away the last step');
await G.reload();await G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(3500);
for(const p of path)await o.click('B','It was here: place '+p);await w(300);await o.shot('B',P('play-B'));await o.click('B','Ring the bell: that was its whole journey');await w(500);ok((await o.S()).st.cups.won,'Righty traces the journey');
await o.at('A','Pocket the false moustache',{ms:12000});await w(500);await o.shot('A',P('won-A'));await o.shot('B',P('won-B'));console.log(JSON.stringify([await o.info('A'),await o.info('B')]));await o.click('A','Pocket the false moustache');await o.solved('cups');ok(true,'solved');await o.end();
