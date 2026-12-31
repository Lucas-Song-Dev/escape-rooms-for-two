// The Command Performance through real mouse input. node tests/carnival-opposite.mjs [seed] [look]    look = normal speed, pictures of every beat (look2 = the ending only)
import{open2}from'./carnival-lib.mjs';const seed=+(process.argv[2]||5),mode=process.argv[3]||'',look=mode.startsWith('look'),P=n=>`shots/carnival/opposite-${n}.png`;
const o=await open2('opposite',{before:'opposite',place:'opposite',seed,fast:!look&&mode!=='bite',partial:mode==='look2'?12:mode==='lookg'?+(process.argv[4]||8):mode==='bite'?2*+process.argv[4]:0}),{H,G}=o,w=ms=>H.waitForTimeout(ms),S=await o.S(),N=S.s.night,st=async()=>(await o.S()).st.opposite||{};
console.log('seed',seed,N.map(e=>`${e.to}:${e.act} hat${e.hat} whip${e.whip}${e.bell?' bell':''} -> ${e.who} ${e.want}`).join(' | '));
const ok=(c,t)=>{if(!c)throw new Error('FAILED: '+t);console.log('ok',t)},both=async n=>{await Promise.all([H.screenshot({path:P(n+'-A')}),G.screenshot({path:P(n+'-B')})])},two=async n=>{await o.shot('A',P(n+'-A'));await o.shot('B',P(n+'-B'))};
const pick=(r,k)=>o.click(r,k==='nothing'?'Stand still and do nothing':`Get ready to ${k.toUpperCase()}`,{ms:12000}),other=r=>r==='A'?'B':'A',want=(i,r)=>N[i].who===r?N[i].want:'nothing';
const hidden=async n=>{for(const r of['A','B']){const h=(await o.list(r)).filter(x=>!x.visible).map(x=>x.label);if(h.length)console.log('off screen',n,r,h.join(' | '))}};
const perform=async i=>{await pick('A',want(i,'A'));await pick('B',want(i,'B'))};
const finish=async slow=>{await o.use('A','false moustache','Try the moustache on in the mirror');await w(300);ok((await st()).won,'the moustache wins');if(slow){for(const[t,n]of[[1300,'a'],[1000,'b'],[600,'c'],[500,'d'],[700,'e'],[500,'f']]){await w(t);await both('win'+n)}}else{await w(1500);await two('won');await o.at('B','Catch the key ring',{ms:9000});await hidden('won');await both('pickup')}
 if(slow){/* catch it by walking */const x=(await o.at('B','Catch the key ring',{ms:9000}));await G.keyboard.down('ArrowLeft');await w(500);await both('catch');await w(1500);await G.keyboard.up('ArrowLeft');await w(300);ok((await o.S()).solved.includes('opposite'),'caught by walking under it');await both('take');await o.end()}
 for(let i=0;i<8;i++){try{await o.click('B','Catch the key ring',{ms:5000})}catch(e){if(!(await o.S()).solved.includes('opposite'))throw e}await w(250);if((await o.S()).solved.includes('opposite'))break}await o.solved('opposite');ok(true,'solved');await w(150);await both('take')};
if(mode==='bite'){for(let i=+process.argv[4];i<5;i++){await perform(i);for(let j=0;j<4;j++){await w(j?300:2600);await both('s'+i+j)}await w(1500)}const e=N[5]||N[0];await o.end()}
if(mode==='look2'){await w(1500);await both('dizzy');await finish(true);await o.end()}
if(mode==='lookg'){for(let i=0;i<14;i++){await w(300);await both('g'+i)}await o.end()}
if(look){await w(1500);await both('shout');
 const e=N[0],wrong={jump:'spin',duck:'spin',spin:'jump',freeze:'jump',sing:'jump',hush:'jump'}[e.want];
 // right act, wrong performer / both / nobody / right one
 for(const[n,a]of[['swap',{[e.who]:'nothing',[other(e.who)]:e.want}],['both',{A:'jump',B:'spin'}],['worst',{[e.who]:'nothing',[other(e.who)]:wrong}],['none',{A:'nothing',B:'nothing'}],['bad',{[e.who]:wrong,[other(e.who)]:'nothing'}],['good',{[e.who]:e.want,[other(e.who)]:'nothing'}]]){await pick('A',a.A);await w(300);if(n==='swap')await both('picked');await pick('B',a.B);await w(1500);await both(n+'1');await w(1900);await both(n+'2')}
 for(const i of[1,2]){await perform(i);await w(2000);await both('act'+i)}await o.end()}
await hidden('start');await two('start');await perform(0);await hidden('show');await w(500);ok((await st()).n===1,'the first command succeeds');await two('right');
const e1=N[1];await pick(e1.who,'nothing');await pick(other(e1.who),e1.want);await w(500);ok((await st()).n===1,'the wrong performer does not count');await two('wrong');
await pick('A','jump');await w(200);await pick('A',want(1,'A'));ok(true,'a choice can be changed');await pick('B',want(1,'B'));await w(300);ok((await st()).n===2,'the second command succeeds');
await pick('A',want(2,'A'));await w(200);for(const p of[G,H]){await p.reload();await p.waitForFunction('window.__game?.room.ready',null,{timeout:60000})}await w(1200);ok((await st()).n===2&&(await st()).ch?.A===want(2,'A'),'both reload in the middle');await two('reload');console.log(JSON.stringify([await o.info('A'),await o.info('B')]));
await pick('B',want(2,'B'));for(const i of[3,4,5])await perform(i);await w(1700);ok((await st()).n===6,'six commands done');await two('six');await w(1500);await hidden('six');await finish(false);await o.end();
