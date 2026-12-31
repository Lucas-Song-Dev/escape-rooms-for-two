// The Warm-up through real mouse input. node tests/carnival-warmup.mjs [seed] [look]    look = normal speed, with pictures of every beat instead of the full check
import{open2}from'./carnival-lib.mjs';import*as D from'../proto/carnival-final.mjs';import fs from'node:fs';const seed=+(process.argv[2]||5),look=process.argv[3]==='look',P=n=>`shots/carnival/warmup-${n}.png`;
const LA={cannon:'the toy cannon',candle:'the candle',tuba:'the tuba',goldfish:'the goldfish',chicken:'the chicken',pillow:'the pillow'},LB={zipwire:'the zipwire',stilts:'the stilts',skates:'the skates',crawl:'the crawling pads',cartwheel:'the cartwheel',handstand:'the handstand gloves'};
const o=await open2('warmup',{before:'warmup',place:'warmup',seed,fast:!look}),{H,G}=o;const st=async()=>(await o.S()).st.warmup||{},w=ms=>H.waitForTimeout(ms);const two=async n=>{await o.shot('A',P(n+'-A'));await o.shot('B',P(n+'-B'))};
const shotBoth=async n=>{await Promise.all([H.screenshot({path:P(n+'-A')}),G.screenshot({path:P(n+'-B')})])};
const S=await o.S(),[p,m]=D.warmAns(S.s);console.log('seed',seed,'taste',JSON.stringify(S.s.taste),'critics',S.s.critics,'answer',D.PROP[p].key,D.MANNER[m].key);
const takeP=k=>o.click('A','Take '+LA[k],{ms:9000}),takeM=k=>o.click('B','Take '+LB[k],{ms:9000}),ok=(c,t)=>{if(!c)throw new Error('FAILED: '+t);console.log('ok',t)};
await two('start');await o.use('A','fuse','Put the fuse in the empty slot');
if(look){for(const t of[500,900,1200]){await w(t);await shotBoth('on'+t)}await w(2500);const acts=(process.argv[4]||'chicken+zipwire,tuba+stilts,goldfish+handstand').split(',').map(x=>x.split('+'));let i=0;for(const[a,b]of acts){if(D.PROP[p].key===a&&D.MANNER[m].key===b)continue;await takeP(a);await w(500);await takeM(b);i++;for(const[t,n]of[[2200,'a'],[1500,'b'],[3400,'c'],[1000,'d']]){await w(t);await shotBoth('act'+i+n)}await w(2600)}await shotBoth('memory');
 if(process.argv[5]!=='nowin'){await takeP(D.PROP[p].key);await takeM(D.MANNER[m].key);for(const[t,n]of[[8200,'a'],[1300,'b'],[2000,'c'],[2600,'d']]){await w(t);await shotBoth('win'+n)}await o.click('B','Heave up the cannonball',{ms:9000});await w(900);await shotBoth('heave');await o.click('B','Hold your pocket open for the hare');await w(700);await shotBoth('pocket')}await o.end()}
await w(1500);ok((await st()).on,'the fuse lights the stage');
await o.click('A','Read your page of the programme',{ms:9000});await o.click('B','Read your page of the programme',{ms:9000});await w(500);await two('programme');await o.click('A','Put the programme down');await o.click('B','Put the programme down');
const a=(p+1)%6,b=(m+2)%6,q=(p+3)%6;await takeP(D.PROP[q].key);await w(200);ok((await st()).A===q,'a prop is taken by clicking');
await o.drag('A','Take '+LA[D.PROP[a].key],x=>({x:640,y:x.y-190}));await w(200);ok((await st()).A===a,'and changed by dragging another one to the mark');await w(400);await two('waiting');
await takeM(D.MANNER[b].key);await w(700);ok((await st()).log?.length===1,'a wrong act is performed');await w(1000);await two('wrong');await w(1500);
await takeP(D.PROP[p].key);await w(200);await takeM(D.MANNER[b].key);await w(3000);
await G.reload();await G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await H.reload();await H.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(1200);ok((await st()).log?.length===2,'both reload in the middle');await two('reload');
console.log(JSON.stringify([await o.info('A'),await o.info('B')]));
await takeM(D.MANNER[m].key);await w(200);await takeP(D.PROP[p].key);await w(600);ok((await st()).won,'the right act wins');await w(4000);await two('won');
await o.click('B','Heave up the cannonball',{ms:9000});await w(300);await two('heave');await o.at('B','Hold your pocket open for the hare');await two('pickup');await o.click('B','Hold your pocket open for the hare');await o.solved('warmup');ok(true,'solved');await w(150);await two('take');await o.end();
