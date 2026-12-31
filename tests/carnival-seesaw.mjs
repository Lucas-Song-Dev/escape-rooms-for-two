// The see-saw through real mouse input: a step, a bounce, a refresh, the way to level, the pick-up. node tests/carnival-seesaw.mjs
import{open2}from'./carnival-lib.mjs';import*as D from'../proto/carnival-final.mjs';
const P=n=>`shots/carnival/seesaw-${n}.png`,o=await open2('seesaw',{before:'seesaw',place:'seesaw'}),{H,G}=o,w=ms=>H.waitForTimeout(ms),z=(await o.S()).s.saw,st=async()=>(await o.S()).st.seesaw||{},ok=(c,t)=>{if(!c)throw new Error('FAILED: '+t);console.log('ok',t)};
const two=async n=>{for(const r of'AB')await o.shot(r,P(n+'-'+r))},L=d=>d>0?'Step out, away from the middle':'Step in, towards the middle';console.log(JSON.stringify(z));
const path=D.sawPath(z,z.at);await o.click(path[0][0],L(path[0][1]));await w(300);ok(String((await st()).p)===String(D.sawGo(z.at,path[0])),'a step moves player and goat');await w(1500);
await o.click('B','Bounce everybody back to the start');await w(400);ok(String((await st()).p)===String(z.at),'bounce goes back');await w(1500);let p=[...z.at];
for(const[i,q]of path.entries()){await o.click(q[0],L(q[1]));p=D.sawGo(p,q);await w(250);ok(String((await st()).p)===String(p),`step ${i+1} of ${path.length}`);if(i===1){await w(1500);await two('play');await G.reload();await G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(900)}}
ok((await st()).won,'level');await w(900);await Promise.all([H.screenshot({path:P('win-A')}),G.screenshot({path:P('win-B')})]);await w(1500);await two('won');
await o.click('A','Tuck the sleeping goat under your arm',{ms:9000});await o.solved('seesaw');ok(true,'solved');await o.end();
