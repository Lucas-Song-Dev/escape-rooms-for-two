// CUPS with a real mouse on both sides: node tests/dolly-cups.mjs [1|2]. 1: lantern dragged by B, wrong cup drunk by A, a cup put back. 2: both players refresh, then the right cup.
import{open}from'./dolly-lib.mjs';const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)process.exitCode=1,bad++};let bad=0;const part=process.argv[2]||'1',T0=Date.now();const slow=setTimeout(()=>{throw new Error('too slow')},96000);const G=await open();console.log('open',Date.now()-T0);const{A,B}=G;
const X=(p,f,a)=>p.evaluate(`(${f})(${JSON.stringify(a??null)})`),cups=p=>X(p,()=>__game.room.ctx.dbg.cups.all),phase=p=>X(p,()=>__game.room.ctx.dbg.cups.phase);const S=(await G.S()).s;
await G.wait(400);await G.shot('cups-1-faces');
ok((await X(A,()=>__game.room.ctx.ribbons.showing?.lines.length))===S.says[0].length,'Rose says her sentences');ok((await X(B,()=>__game.room.ctx.ribbons.showing?.lines.length))===S.says[1].length,'Blanche says hers');
await A.waitForFunction(()=>__game.room.ctx.dbg.cups.phase==='work',null,{timeout:9000});await B.waitForFunction(()=>__game.room.ctx.dbg.cups.phase==='work',null,{timeout:9000});await G.wait(1200);
const all=await cups(A),idx=c=>all.findIndex(x=>x.join()===c.join()),col=i=>i%8;ok(JSON.stringify(all)===JSON.stringify(await cups(B)),'both rooms hold the same 24 cups');
// B slides the lantern until it stands behind a column (A's left is B's right)
const light=async j=>{for(let k=0;k<3;k++){const want=-(j-3.5)*.134,lx=await X(B,()=>__game.room.ctx.dbg.cups.lx);if(Math.abs(want-lx)<.02)break;await G.drag(B,'A lantern on a rail',(want-lx)*760,0,{steps:14});await G.wait(300)}await G.wait(500);const a=await X(A,()=>__game.room.ctx.dbg.cups.lx);ok(Math.abs(a-(j-3.5)*.134)<.05,`lantern glow stands behind column ${j} on A's side (${a.toFixed(2)})`)};
const at=(p,i)=>X(p,i=>__game.room.ctx.dbg.cups.screen(i),i);
const drink=async(i,n)=>{let[x,y]=await at(A,i);await G.at(A,x,y);await G.wait(1100);ok(await phase(A)==='hold','the cup comes up to the face');if(n)await G.shot(n);const o=await G.find(A,/^Tip it/);await G.drag(A,[o.x,o.y+20],60,0);await G.wait(200);await G.drag(A,[o.x,o.y+10],0,230,{steps:16})};
if(part==='1'){const trap=idx(S.trap);await light(col(trap));await G.shot('cups-2-lantern');await drink(trap,'cups-3-hand');await G.wait(650);await G.shot('cups-4-wrong');await G.wait(1500);
ok((await G.S()).log.some(l=>l.kind==='wrong'),'a wrong cup is noticed');ok(!(await G.S()).solved.length,'and does not solve it');ok(await phase(A)==='work','A wakes again');
// put a cup back
{const[x,y]=await at(A,3);await G.at(A,x,y);await G.wait(700);ok(await phase(A)==='hold','another cup lifted');await G.at(A,40,600);await G.wait(1200);ok(await phase(A)==='work','and put back')}}else{
// both refresh
await Promise.all([B,A].map(async p=>{await p.reload();await p.click('#go:not([disabled])');await p.waitForFunction('window.__game&&!document.querySelector("#laying")',null,{timeout:45000});await p.click('#begin');await p.waitForTimeout(700)}));console.log('refreshed',Date.now()-T0);
for(const p of[A,B])await p.waitForFunction(()=>__game.room.ctx.dbg.cups.phase==='work',null,{timeout:9000});await G.wait(1500);await G.shot('cups-5-refreshed');
await G.click(A,/place card/);await G.wait(900);await G.shot('cups-6-card');await G.at(A,1000,560);await G.wait(1200);
const good=idx(S.cup);await light(col(good));await drink(good);await G.solved('cups');await G.wait(350);await G.shot('cups-7-won');await G.showing('glass');ok((await G.S()).inv.includes('swan piece'),'swan piece earned')}
console.log(await G.fps());console.log('time',Date.now()-T0,bad?bad+' FAILED':'part passed');clearTimeout(slow);await G.end();
