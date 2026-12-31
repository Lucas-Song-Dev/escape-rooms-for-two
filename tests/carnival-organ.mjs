// The Organ through real mouse input: one wrong heave, a reload in the middle, then the whole lullaby. node tests/carnival-organ.mjs [seed]
import{open2}from'./carnival-lib.mjs';import*as D from'../proto/carnival-final.mjs';
const o=await open2('organ',{before:'organ',place:'organ',seed:+(process.argv[2]||5)}),g=(await o.S()).s.organ,p=async()=>(await o.S()).st.organ?.p||[0,0],w=ms=>o.H.waitForTimeout(ms);
await o.shot('A','shots/carnival/organ-play-A.png');await o.shot('B','shots/carnival/organ-play-B.png');
const heave=async([d,h],drag)=>{const was=await p();if(drag){const c=await o.at('A','Turn the crank'),X=c.x,Y=c.y+38,m=o.H.mouse;await m.move(c.x,c.y);await w(80);await m.down();for(let i=1;i<=12;i++){const a=i*.1*d;await m.move(X+Math.sin(a)*60,Y-Math.cos(a)*60)}await m.up();await w(150);await o.drag('B','Push the bellows down',a=>({x:a.x,y:a.y+(h==='hard'?190:80)}))}else{await o.click('A',d>0?'Crank clockwise':'Crank anticlockwise');await o.click('B',h==='hard'?'Pump hard':'Pump gently')}await w(1700);const now=await p();if(now+''!==D.orgGo(g)(was,[d,h])+'')throw new Error('heave '+[d,h]+' gave '+now)};
const wrong=[[1,'gently'],[-1,'gently'],[1,'hard'],[-1,'hard']].find(m=>D.orgGo(g)([0,0],m)[1]===0);await heave(wrong,true);console.log('ok dragged heave');
await o.G.reload();await o.G.waitForFunction('window.__game?.room.ready',null,{timeout:60000});await w(600);
let n=0;for(;;){const L=D.orgPath(g,await p());if(!L.length)break;await heave(L[0],false);if(++n>9)throw new Error('too long')}
console.log('ok sung',n);await w(2500);await o.shot('A','shots/carnival/organ-won-A.png');await o.shot('B','shots/carnival/organ-won-B.png');
await o.click('B','Pick up the singing swan');await o.solved('organ');console.log('ok solved');await o.end();
