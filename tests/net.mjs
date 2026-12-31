// Two separate browser contexts: relay only, direct only, both; ordering, duplicates, third player, reload.
import{chromium}from'playwright-core';import{build}from'esbuild';import http from'node:http';
const js=(await build({entryPoints:['tests/net.entry.js'],bundle:true,write:false,format:'iife',define:{global:'globalThis'}})).outputFiles[0].text;
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end('<body><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')}).listen(0);const url='http://localhost:'+srv.address().port;
const b=await chromium.launch({channel:'chrome'});
const mk=async(code,host,id,opt)=>{const p=await(await b.newContext()).newPage();await p.goto(url);await p.evaluate(async([code,host,id,opt])=>{window.got=[];window.sts=[];window.net=await createNet({code,host,clientId:id,...opt,onMessage:m=>got.push(m),onStatus:s=>sts.push(s)})},[code,host,id,opt]);return p};
const until=async(p,f,ms=25000)=>{try{await p.waitForFunction(f,null,{timeout:ms});return true}catch{return false}};
await Promise.all([['relay',{direct:false}],['direct',{relay:false}],['both',{}]].map(async([n,opt])=>{const code=Math.random().toString(36).slice(2,12).toUpperCase().padEnd(10,'A');
 const h=await mk(code,true,'H',opt),g=await mk(code,false,'G',opt);const t0=Date.now();const want=n==='relay'?/relay/:/direct/;
 const ok=await until(g,n==='relay'?"net.status==='relay'":"net.status==='direct'")&&await until(h,n==='relay'?"net.status==='relay'":"net.status==='direct'");
 const link=Date.now()-t0;await h.evaluate(()=>{for(let i=0;i<50;i++)net.send({i})});await g.evaluate(()=>{for(let i=0;i<50;i++)net.send({i})});
 const chk="got.filter(m=>'i' in m).length>=50";const r=await until(g,chk)&&await until(h,chk);const ord=await g.evaluate(()=>got.filter(m=>'i'in m).map(m=>m.i).join()===[...Array(50).keys()].join());
 let extra='';if(n!=='direct'){const x=await mk(code,false,'X',opt);extra+=' third-player-refused='+await until(x,"net.status==='full'",12000);await x.close()}
 await g.close();const g2=await mk(code,false,'G',opt);await h.evaluate(()=>net.send({again:1}));extra+=' rejoin='+await until(g2,"got.some(m=>m.again)");
 console.log(n,{connected:ok,link,delivered:r,ordered:ord},extra)}));
await b.close();srv.close();
