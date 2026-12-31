// Keeps two real browser windows open so two people (or agents) can play by screenshot, mouse and keyboard.
// node tests/live.mjs <room> <session> <port>      then: node tests/pilot.mjs <port> <A|B> <command>
import{chromium}from'playwright-core';import http from'node:http';import fs from'node:fs';import path from'node:path';const[room,name,port]=process.argv.slice(2);const dir=path.resolve(process.env.DIST||'dist').replace(/\\/g,'/');
const snap='dist-live-'+name;fs.mkdirSync(snap,{recursive:true});fs.copyFileSync(dir+'/play.html',snap+'/play.html');const base='file:///'+path.resolve(snap).replace(/\\/g,'/')+'/play.html#';
const code=[...Array(10)].map(()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');const errs=[],log=[],T0=Date.now();const note=(...x)=>{log.push([((Date.now()-T0)/1000)|0,...x]);fs.writeFileSync(`shots/live/${name}.log.json`,JSON.stringify({log,errs},null,0))};
process.on('unhandledRejection',e=>errs.push('reject '+String(e).slice(0,200)));
const b=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--mute-audio','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
const mk=async(h,n)=>{const p=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();p.on('pageerror',e=>errs.push(n+' '+e.stack.slice(0,500)));p.on('console',m=>m.type()==='error'&&errs.push(n+' '+m.text().slice(0,300)));await p.goto(base+h+'&norelay=1');
 await p.evaluate(()=>{window.__heard=[];const seen=new Map;new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1&&n.nodeType!==3)continue;const t=(n.innerText||n.textContent||'').trim();if(t&&t.length<400&&!/^(Together|Connecting|Waiting)/.test(t)&&performance.now()-(seen.get(t)??-1e9)>4000){seen.set(t,performance.now());__heard.push(t)}}}).observe(document.body,{childList:true,subtree:true})});return p};
const H=await mk(`room=${room}&code=${code}&h=1`),G=await mk(`code=${code}`),P={A:H,B:G};
await G.click('#go:not([disabled])',{timeout:60000});await H.click('#go:not([disabled])',{timeout:60000,noWaitAfter:true});for(const p of[H,G])await p.waitForSelector('#begin:not([disabled])',{timeout:120000});
const talk={A:[],B:[]};let last=Date.now(),prev='';
setInterval(async()=>{try{const s=await H.evaluate(()=>JSON.stringify([__game.session.S.solved,!!__game.session.S.done]));if(s!==prev){prev=s;note('progress',JSON.parse(s))}}catch{}if(Date.now()-last>40*60000){await b.close();fs.rmSync(snap,{recursive:true,force:true});process.exit()}},2000);
const run=async(r,a)=>{const p=P[r],m=p.mouse,c=a[0],n=a.slice(1).map(Number);let extra='';
 if(c==='click'){await m.move(n[0],n[1],{steps:3});await p.waitForTimeout(90);await m.down();await p.waitForTimeout(50);await m.up();await p.waitForTimeout(900)}
 else if(c==='move'){await m.move(n[0],n[1],{steps:4});await p.waitForTimeout(250)}
 else if(c==='drag'){await m.move(n[0],n[1]);await p.waitForTimeout(90);await m.down();for(let i=2;i<n.length;i+=2){await m.move(n[i],n[i+1],{steps:14});await p.waitForTimeout(60)}await m.up();await p.waitForTimeout(700)}
 else if(c==='hold'){await m.move(n[0],n[1]);await m.down();await p.waitForTimeout(Math.min(8000,n[2]||1000));await m.up();await p.waitForTimeout(300)}
 else if(c==='turn'){await m.move(640,360);await m.down();await m.move(640+n[0],360+(n[1]||0),{steps:12});await m.up();await p.waitForTimeout(200)}
 else if(c==='key'){const ks=a[1].split('+'),ms=Math.min(6000,+a[2]||80);for(const k of ks)await p.keyboard.down(k);await p.waitForTimeout(ms);for(const k of ks)await p.keyboard.up(k);await p.waitForTimeout(350)}
 else if(c==='wait')await p.waitForTimeout(Math.min(25,n[0]||2)*1000);
 else if(c==='say'){const t=a.slice(1).join(' ');talk[r==='A'?'B':'A'].push(t);return'said'}
 else if(c==='listen'){const e=Date.now()+Math.min(100,n[0]||60)*1000;while(!talk[r].length&&Date.now()<e)await new Promise(f=>setTimeout(f,300))}
 else if(c==='reload'){await p.reload();await p.click('#go:not([disabled])',{timeout:60000,noWaitAfter:true});await p.waitForSelector('#begin:not([disabled])',{timeout:90000});await p.click('#begin')}
 else if(c==='stats')return JSON.stringify({log:log.filter(x=>x[0]!==undefined&&x[1]==='progress'),errs,fps:await p.evaluate(()=>[__game.stage.fps|0,__game.stage.quality])});
 else if(c!=='look')return'commands: look | click x y | move x y | drag x1 y1 x2 y2 [x3 y3...] | hold x y ms | turn dx dy | key w 500 | key ArrowUp | wait s | say text | listen s | reload';
 const f=`shots/live/${name}-${r}.png`;await p.screenshot({path:f,timeout:20000});const texts=await p.evaluate(()=>__heard.splice(0));return[`screenshot: ${path.resolve(f)}`,texts.length?'text that appeared since last time:\n  '+[...new Set(texts)].join('\n  '):'',talk[r].length?'PARTNER SAID:\n  '+talk[r].splice(0).join('\n  '):''].filter(Boolean).join('\n')};
const q={A:Promise.resolve(),B:Promise.resolve()};http.createServer((req,res)=>{let d='';req.on('data',x=>d+=x).on('end',()=>{const{r,a}=JSON.parse(d);last=Date.now();q[r]=q[r].then(async()=>{let o;try{o=await run(r,a)}catch(e){o='problem: '+String(e).slice(0,300)}note(r,a.join(' '));res.end(o)})})}).listen(+port,'127.0.0.1',()=>console.log('READY',name,port));
