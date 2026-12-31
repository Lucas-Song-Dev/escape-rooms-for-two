// Drives Dear Dolly with two real browsers. const G=await open({stage}); helpers use real mouse input.
import{chromium}from'playwright-core';import path from'node:path';import fs from'node:fs';import{pathToFileURL}from'node:url';
const mod=await import(pathToFileURL(path.resolve('proto/dolly-final.mjs')));export const game=mod.default,DATA=mod.DATA;
export async function open({dist=process.env.DIST||'dist-dolly',stage=null,shots='shots/dolly',soft=false,fast=true}={}){if(globalThis.__dollyG){const G=globalThis.__dollyG;if(stage)await G.showing(stage,60000);return{...G,end:async()=>{}}}fs.mkdirSync(shots,{recursive:true});const base='file:///'+path.resolve(dist).replace(/\\/g,'/')+'/play.html#';const code=[...Array(10)].map(()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
 const b=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});const er=[];const die=async e=>{console.log('FAILED',String(e.stack||e).slice(0,700),[...new Set(er)].slice(0,6));try{await Promise.all([A,B].map((p,i)=>p.screenshot({path:`${shots}/fail-${i?'B':'A'}.png`,timeout:4000})))}catch{}await b.close();process.exit(1)};let A,B;for(const ev of['uncaughtException','unhandledRejection'])process.on(ev,die);
 const mk=async(h,n)=>{const c=await b.newContext({viewport:{width:1280,height:720}});if(soft)await c.addInitScript(()=>localStorage.setItem('soft','1'));const p=await c.newPage();p.setDefaultTimeout(60000);p.n=n;p.on('pageerror',e=>er.push(n+' '+e.stack.slice(0,500)));p.on('console',m=>['error','warning'].includes(m.type())&&er.push(n+' '+m.text().slice(0,300)));await p.goto(base+h+(fast?'&fast=1':''),{waitUntil:'domcontentloaded'});return p};
 A=await mk(`room=dolly&code=${code}&h=1`,'A');B=await mk(`code=${code}`,'B');for(const p of[B,A])await p.click('#go:not([disabled])');for(const p of[A,B])await p.click('#begin');for(const p of[A,B])await p.waitForFunction('window.__game&&!document.querySelector("#laying")',null,{timeout:45000});await A.waitForTimeout(1700);
 const P={A,B},wait=ms=>A.waitForTimeout(ms),S=()=>A.evaluate(()=>__game.session.S);
 const solved=(id,ms=15000)=>Promise.all([A,B].map(p=>p.waitForFunction(id=>__game.session.solved(id),id,{timeout:ms})));
 const showing=(id,ms=20000)=>Promise.all([A,B].map(p=>p.waitForFunction(id=>__game.room.showing===id&&!__game.room.busy,id,{timeout:ms})));
 const act=(r,c)=>P[r].evaluate(c=>__game.session.act(c),c);
 // play the scripted solution (not real input) of one stage, or up to a stage
 const skip=async id=>{const s=await S(),p=game.stages.find(p=>p.id===id);for(const[r,c]of p.solution(s.s,s.st[id]||{})){await act(r,c);await wait(60)}await solved(id)};
 const to=async id=>{for(const p of game.stages){if(p.id===id)break;if(!(await S()).solved.includes(p.id))await skip(p.id)}await showing(id,40000);await wait(900)};
 const list=p=>p.evaluate(()=>__game.stage.list());
 const find=async(p,l)=>{const it=(await list(p)).find(o=>l instanceof RegExp?l.test(o.label):o.label===l);if(!it)throw new Error(p.n+' no object '+l+': '+JSON.stringify((await list(p)).map(o=>o.label+(o.visible?'':'(off)'))));return it};
 const hover=async(p,l)=>{const o=await find(p,l);await p.mouse.move(o.x,o.y);await p.waitForTimeout(80);return o};
 const click=async(p,l)=>{await hover(p,l);await p.mouse.down();await p.waitForTimeout(40);await p.mouse.up();await p.waitForTimeout(120)};
 const at=async(p,x,y)=>{await p.mouse.move(x,y);await p.waitForTimeout(60);await p.mouse.down();await p.waitForTimeout(40);await p.mouse.up();await p.waitForTimeout(100)};
 // press on a labelled thing (or [x,y]) and drag by dx,dy pixels; keep:true leaves the button down
 const drag=async(p,l,dx,dy,{steps=12,keep=false}={})=>{const o=Array.isArray(l)?{x:l[0],y:l[1]}:await find(p,l);await p.mouse.move(o.x,o.y);await p.waitForTimeout(70);await p.mouse.down();for(let i=1;i<=steps;i++){await p.mouse.move(o.x+dx*i/steps,o.y+dy*i/steps);await p.waitForTimeout(16)}if(!keep)await p.mouse.up();await p.waitForTimeout(100);return o};
 // take a tray item by its name and click a target with it
 const useItem=async(p,item,l)=>{const q=await p.locator(`#tray button[title="${item}"]`).boundingBox();await p.mouse.click(q.x+q.width/2,q.y+q.height/2);await click(p,l)};
 const shot=async n=>{await Promise.all([A,B].map(p=>p.screenshot({path:`${shots}/${n}-${p.n}.png`})))};
 const fps=()=>Promise.all([A,B].map(p=>p.evaluate(()=>({fps:Math.round(__game.stage.fps),q:__game.stage.quality,calls:__game.room.ctx.calls,tris:__game.room.ctx.tris}))));
 const end=async()=>{console.log('errors',er.length?[...new Set(er)].slice(0,8):'none');await b.close();process.exit(er.length?1:0)};
 const G={A,B,P,b,er,S,wait,solved,showing,skip,to,act,list,find,hover,click,at,drag,useItem,shot,fps,end};if(stage)await to(stage);return G}
