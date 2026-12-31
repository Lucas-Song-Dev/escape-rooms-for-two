// node tests/load.mjs <room> [A|B] : how long the room takes to appear, and which functions take the time (one browser, no network)
import{chromium}from'playwright-core';import{build}from'esbuild';import fs from'node:fs';import path from'node:path';const[room,role='A']=process.argv.slice(2);
const dir=path.resolve(process.env.DIST||'dist');const b=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const mk=async h=>{const p=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file:///'+dir.replace(/\\/g,'/')+'/play.html#'+h+'&norelay=1');return p};
const code=[...Array(10)].map(()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');const H=await mk(`room=${room}&code=${code}&h=1`),G=await mk(`code=${code}`);
await G.waitForSelector('#go:not([disabled])',{timeout:40000});if(role==='A'){await G.evaluate(()=>document.querySelector('#go').click());await H.waitForSelector('#go:not([disabled])',{timeout:40000})}const X=role==='A'?H:G,Y=role==='A'?G:H;
await X.evaluate(()=>{window.__long=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']})});
const c=await X.context().newCDPSession(X);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:2000});await c.send('Profiler.start');
const t=Date.now();if(role==='B'){await G.evaluate(()=>document.querySelector('#go').click());await H.waitForSelector('#go:not([disabled])',{timeout:40000})}await H.evaluate(()=>setTimeout(()=>document.querySelector('#go').click(),0));
await X.waitForSelector('#begin:not([disabled])',{timeout:100000});console.log('ready to begin after',Date.now()-t,'ms, programs',await X.evaluate(()=>__game.stage.r.info.programs.length));await X.waitForTimeout(1500);
const{profile:p}=await c.send('Profiler.stop');const self={},N={};p.nodes.forEach(n=>N[n.id]=n);p.samples.forEach((s,i)=>{const n=N[s],k=n.callFrame.functionName+':'+n.callFrame.columnNumber;self[k]=(self[k]||0)+p.timeDeltas[i]/1000});
console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>Math.round(v)+'ms '+k).join('\n'));console.log('long tasks',JSON.stringify(await X.evaluate(()=>__long)));await b.close();process.exit()
