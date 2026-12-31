// The Dice Stall through real mouse input. node tests/carnival-dice.mjs [seed]
import{open2}from'./carnival-lib.mjs';import*as D from'../proto/carnival-final.mjs';
const o=await open2('dice',{before:'dice',place:'dice',seed:+(process.argv[2]||5)}),s=(await o.S()).s.dice,p=async()=>(await o.S()).st.dice?.p||s.start,w=ms=>o.H.waitForTimeout(ms),P=n=>`shots/carnival/dice-${n}.png`;
await o.shot('A',P('play-A'));await o.shot('B',P('play-B'));let i=0;
const mv=async([r,k])=>{const was=await p();if(i++%2)await o.click(r,k==='push'?'Push the die away from you':'Pull the die towards you');else await o.drag(r,'Drag the die: up to push, down to pull',a=>({x:a.x,y:a.y+(k==='push'?-80:80)}));await w(900);const n=await p();if(n.x!==D.dieMove(was,[r,k]).x||n.y!==D.dieMove(was,[r,k]).y)throw new Error('no move '+r+k)};
// the shortest way to a wrong visit to the trapdoor
let wrong=null;for(let q=[[await p(),[]]];q.length&&!wrong;){const[x,L]=q.shift();if(L.length>4)break;for(const m of D.dieMoves(x)){const y=D.dieMove(x,m);if(D.dieDone(s,y))continue;if(y.x===s.trap[0]&&y.y===s.trap[1]){wrong=[...L,m];break}q.push([y,[...L,m]])}}
if(wrong){for(const m of wrong)await mv(m);await o.shot('A',P('wrong-A'));await o.shot('B',P('wrong-B'));console.log('ok wrong side')}
await o.G.reload();await o.G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(500);
for(const m of D.diePath(s,await p()))await mv(m);console.log('ok solved the roll');await w(2500);await o.shot('A',P('won-A'));await o.shot('B',P('won-B'));
await o.click('A','Take the camel and its hairbrush');await o.solved('dice');console.log('ok solved');await o.end();
