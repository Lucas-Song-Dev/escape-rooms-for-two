// The Stage Door through real mouse input: one wrong answer, a refresh, the right answer, the pick-up. node tests/carnival-gate.mjs
import{open2}from'./carnival-lib.mjs';import*as D from'../proto/carnival-final.mjs';
const P=n=>`shots/carnival/gate-${n}.png`,o=await open2('gate',{before:'gate',place:'gate'}),{H,G}=o,w=ms=>H.waitForTimeout(ms),g=(await o.S()).s.gate,st=async()=>(await o.S()).st.gate||{},ok=(c,t)=>{if(!c)throw new Error('FAILED: '+t);console.log('ok',t)};
const two=async n=>{for(const r of'AB')await o.shot(r,P(n+'-'+r))};let turn=0;
const spell=async(d,t)=>{for(const[y,x]of D.turnT(g.holes,t))await o.click('A',`Letter in row ${y+1}, column ${x+1}`)},rot=async t=>{while(turn%4!==t){await o.click('B',/^Turn the ticket/);turn++;await w(150)}};
const d=g.deals[0];console.log('answer',d.words[d.t],'turn',d.t,'bite',g.bite,'crumbs',d.crumbs);
await H.screenshot({path:P('first-A')});await rot((d.t+1)%4);await spell(d,(d.t+1)%4);await o.click('B','Feed the ticket to the mouth');await w(200);ok((await st()).pick?.B===(d.t+1)%4,'ticket is held up');
await G.reload();await G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(900);await o.click('A','Shout this word');await w(900);await H.screenshot({path:P('wrong-A')});await G.screenshot({path:P('wrong-B')});ok((await st()).k===1,'wrong word and wrong turn are refused');await w(2600);
const e=g.deals[1],mouth=await o.at('B','Feed the ticket to the mouth');await rot(e.t);await w(400);await spell(e,e.t);await two('play');await o.click('A','Shout this word');await w(200);ok(!(await st()).won,'Lefty waits');await o.drag('B',/^Turn the ticket/,mouth);await w(300);ok((await st()).won,'dragging the ticket in wins');await w(2600);await two('won');
await o.click('A','Pick up the fuse',{ms:9000});await o.solved('gate');ok(true,'solved');await o.end();
