// The finale with real mice: node tests/dolly-plate.mjs [soft] [slow] [ask]   (ask: start with the plate already whole)
import{from,close}from'./dolly-from.mjs';const T0=Date.now(),has=x=>process.argv.includes(x);const G=await from('plate',{seed:7,soft:has('soft'),fast:!has('slow'),before:has('ask')?S=>{(S.st.plate??={}).n=8}:undefined});const{A,B,P,S,wait}=G,pl=(await S()).s.plate;let bad='';
const st=async()=>(await S()).st.plate||{};const until=async(f,ms,what)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await wait(100)}bad||=what;console.log('TIMEOUT',what,JSON.stringify(await st()));return false};
await wait(3500);await G.shot('plate-0');
const place=async(p,name)=>{for(let i=0;i<4;i++){const n0=(await st()).n||0;const o=(await G.list(p)).find(o=>o.label===name+' piece');if(!o){await wait(500);continue}await p.mouse.move(o.x,o.y);await wait(250);await p.mouse.down();for(let j=1;j<=8;j++){await p.mouse.move(o.x+(640-o.x)*j/8,o.y+(330-o.y)*j/8);await wait(25)}await p.mouse.up();for(let j=0;j<12;j++){if(((await st()).n||0)>n0)return true;await wait(100)}}return false};
if(!has('ask')&&!((await st()).n)){const bi=pl.piece.findIndex((x,i)=>i&&pl.who[i]===pl.who[1]&&i!==1);const wp=pl.who[bi]?B:A;
 const o=(await G.list(wp)).find(o=>o.label===pl.piece[bi]+' piece');await wp.mouse.move(o.x,o.y);await wait(900);await G.shot('plate-1-lift');await wp.mouse.down();for(let j=1;j<=8;j++){await wp.mouse.move(o.x+(640-o.x)*j/8,o.y+(330-o.y)*j/8);await wait(25)}await wp.mouse.up();await wait(900);console.log('wrong piece stays out:',!((await st()).n));await wp.mouse.move(640,20);await wait(900);
 for(let i=0;i<8;i++){if(!await place(pl.who[i]?B:A,pl.piece[i])){bad||='place '+pl.piece[i];console.log('cannot place',pl.piece[i])}if(i===3){await wait(900);await G.shot('plate-2-half');await G.refresh();await wait(1500);await G.shot('plate-3-refresh');console.log('after refresh n',(await st()).n)}}
 for(let i=0;i<5;i++){await wait(400);await G.shot('plate-4-open'+i)}}
const ready=p=>p.waitForFunction(()=>__game.stage.list().some(o=>o.label==='your coat'&&o.visible),null,{timeout:40000});await Promise.all([ready(A),ready(B)]);await wait(2500);await G.shot('plate-5-ask');
await G.click(A,'stay for tea');await until(async()=>(await st()).a?.A==='no',3000,'no');await G.click(B,'your coat');await until(async()=>!Object.keys((await st()).a||{x:1}).length,3000,'asked again');await wait(1800);await G.shot('plate-6-kind');await wait(1500);
await G.click(A,'your coat');await wait(900);await G.shot('plate-7-one');await G.click(B,'your coat');await until(async()=>(await S()).done,4000,'done');
for(let i=0;i<9;i++){await wait(has('slow')?1500:300);await G.shot('plate-8-home'+i)}
await wait(5000);await G.shot('plate-9-end');await close(G,bad,T0);
