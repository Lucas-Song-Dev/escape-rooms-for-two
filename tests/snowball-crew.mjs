// Door 18 through the real mouse, both players. node tests/snowball-crew.mjs [seed]
import{open2,game}from'./snowball-lib.mjs';import{peek,DATA}from'../proto/snowball-final.mjs';
const seed=+(process.argv[2]||5),o=await open2('st3',{before:'crew',place:'crew',seed}),N=DATA.CREW,P=f=>`shots/snowball/crew-${seed}-${f}.png`;let bad=0;const ok=(v,t)=>{console.log(v?'ok  ':'FAIL',t);if(!v)bad++};
await o.H.waitForTimeout(1200);
for(const r of['A','B']){const c=await o.R[r].evaluate(()=>__game.room.places.crew.obj.check());ok(!c.bad&&!c.failCount,`${r} sightlines: ${c.orders} orders by arithmetic (${c.bad} wrong), ${c.lineups} rendered line-ups (${c.failCount} wrong), least visible strip ${c.least}`);if(c.failCount)console.log(c.fails.join(' | '))}
await o.shot('A',P('start-A'));await o.shot('B',P('start-B'));
const ord=async()=>{const S=await o.S();return S.st.crew?.o??S.s.crew.start},cs=(await o.S()).s.crew,see=(x,r)=>peek(r==='A'?x:[...x].reverse(),cs.h),good=x=>see(x,'A')+''===cs.wantA+''&&see(x,'B')+''===cs.wantB+'',sw=(x,a,b)=>x.map(v=>v===a?b:v===b?a:v);
// the soldiers that can be clicked are exactly the visible ones
for(const r of['A','B']){const l=(await o.list(r)).filter(x=>N.includes(x.label)).map(x=>x.label).sort()+'';ok(l===see(await ord(),r).map(i=>N[i]).sort()+'',`${r} can click only what is seen: ${l}`)}
// using the whistle on its hook is a flourish only
await o.use('A','tin whistle','Whistle hook');await o.H.waitForTimeout(500);
// Snowball picks somebody in the line and lets go again
{const v=see(await ord(),'A');await o.click('A',N[v.at(-1)]);await o.H.waitForTimeout(150);await o.click('A',N[v.at(-1)]);ok(!(await o.S()).st.crew?.n,'A can pick a soldier in the line and change her mind')}
// an order that does not help: two visible soldiers, clicked in the line itself
{const x=await ord(),v=see(x,'B');let[a,b]=[v[0],v[1]];if(good(sw(x,a,b)))b=v[2]??a;await o.click('B',N[a]);await o.shot('A',P('partnerpick-A'));await o.click('B',N[b]);await o.H.waitForTimeout(180);await o.shot('A',P('march-A'));await o.H.waitForTimeout(1200);ok((await ord())+''===sw(x,a,b)+'','B swapped two by clicking them in the line');await o.shot('B',P('after-B'))}
// a refresh keeps the line-up
await o.G.reload();await o.G.waitForFunction('window.__game?.room?.place==="crew"',null,{timeout:20000});await o.G.waitForTimeout(1500);
// then the solution, taking turns, on the racks
let turn=0;for(let k=0;k<8;k++){const x=await ord();if(await o.H.evaluate(()=>__game.session.solved('crew')))break;const i=x.findIndex((v,i)=>v!==cs.goal[i]);if(i<0)break;const r='AB'[turn++%2];await o.click(r,`${N[x[i]]}'s peg`);await o.click(r,`${N[cs.goal[i]]}'s peg`);await o.H.waitForTimeout(450)}
await o.solved('crew');await o.H.evaluate(()=>0);await Promise.all([o.H.screenshot({path:P('win-A')}),o.G.screenshot({path:P('win-B')})]);ok((await o.S()).inv.includes('tiny scarf'),'tiny scarf in the tray');if(bad)o.er.add(bad+' checks failed');await o.end();
