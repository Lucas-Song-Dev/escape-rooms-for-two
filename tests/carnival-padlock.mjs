// The Ticklish Padlock through real mouse input. node tests/carnival-padlock.mjs [seed]
import{open2}from'./carnival-lib.mjs';
const o=await open2('padlock',{before:'padlock',place:'padlock',seed:+(process.argv[2]||5)}),L=(await o.S()).s.lock,w=ms=>o.H.waitForTimeout(ms),P=n=>`shots/carnival/padlock-${n}.png`,st=async()=>(await o.S()).st.padlock||{};
await o.shot('A',P('play-A'));await o.shot('B',P('play-B'));
const bad=L.ring.find(k=>k.n!==L.good).n,pin=(L.slip+1)%4+1;
await o.drag('A',`Take the ${bad} key`,()=>({x:845,y:425}));await w(700);if((await st()).pick?.A!==bad)throw new Error('key not in');console.log('ok key dragged in');await o.shot('A',P('hang-A'));
await o.G.reload();await o.G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await o.H.reload();await o.H.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(600);if((await st()).pick?.A!==bad)throw new Error('lost on reload');
await o.drag('B',`Hold up pin ${pin}`,a=>({x:a.x,y:a.y-70}));await w(330);await Promise.all([o.H.screenshot({path:P('wrong-A')}),o.G.screenshot({path:P('wrong-B')})]);await w(1800);if((await st()).won)throw new Error('won with the wrong pair');console.log('ok wrong pair');
await o.drag('B',`Hold up pin ${L.slip+1}`,a=>({x:a.x,y:a.y-70}));await w(500);await o.shot('B',P('lift-B'));await o.click('A',`Take the ${L.good} key`);await w(400);if(!(await st()).won)throw new Error('not won');console.log('ok opened');await w(2600);await o.shot('A',P('won-A'));await o.shot('B',P('won-B'));
await o.click('B','Unhook the two lanterns');await o.solved('padlock');console.log('ok solved');await o.end();
