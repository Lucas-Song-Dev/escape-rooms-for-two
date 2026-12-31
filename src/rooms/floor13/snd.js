// Dread, synthesised: drones, distant left/right sounds, breath, knocks, creaks.
import{tone,noise,loop,sfx,audio}from'../../engine/audio.js';
export function createSnd(ctx){const L={};let next=6,on=false,heartT=0,heart=0,breathV=0,breathT=0;
 const S={sfx,tone,noise,loop,
  start(){if(on)return;on=true;L.a=loop({kind:'osc',f:41,g:.09,lfo:.07,depth:1.4});L.b=loop({f:170,g:.05,q:.6,lfo:.05,depth:60});L.c=loop({kind:'osc',f:61.5,g:.03,wave:'triangle',lfo:.11,depth:.9});for(const k in L)L[k].level(1)},
  mood(v){for(const k in L)L[k].level(v)},
  creak(pan=0,g=.07){const f=170+Math.random()*120;for(let i=0;i<7;i++)tone(f+Math.sin(i)*30+i*9,{t:i*.075+Math.random()*.03,d:.09,type:'sawtooth',g:g*(.4+Math.random()*.6),pan})},
  knock(pan=0,n=3,g=.3){for(let i=0;i<n;i++){tone(95,{t:i*.38,d:.13,g,to:58,pan});noise({t:i*.38,d:.05,f:420,g:g*.35,pan})}},
  step(pan=0,g=.12){noise({d:.13,f:190,g,q:.8,pan});tone(62,{d:.12,g:g*.8,to:42,pan})},
  steps(pan=0,n=4,g=.1){for(let i=0;i<n;i++)setTimeout(()=>S.step(pan+(i-n/2)*.12,g),i*620)},
  breath(pan=0,g=.07,out=true){noise({d:1,f:out?520:900,to:out?300:1300,g,q:.9,pan,a:.35})},
  whisper(pan=0,g=.05){for(let i=0;i<7;i++)noise({t:i*.11+Math.random()*.04,d:.09,f:1800+Math.random()*2600,g:g*(.4+Math.random()),q:3,pan,a:.02})},
  latch(pan=0){tone(1400,{d:.03,g:.07,type:'square',pan});noise({t:.02,d:.06,f:1600,g:.16,pan});tone(170,{t:.03,d:.12,g:.14,to:90,pan})},
  slam(pan=0){const k=ctx.soft()?.3:1;noise({d:.35,f:260,g:.5*k,pan});tone(66,{d:.6,g:.6*k,to:34,pan})},bell(pan=0){tone(1318,{d:1.7,g:.09,pan});tone(3636,{d:.8,g:.03,pan})},
  groan(pan=0,g=.12){tone(74,{d:2.6,g,to:52,type:'sawtooth',pan,a:.6,vib:3});noise({d:2.2,f:180,g:g*.8,pan,a:.6})},
  scrape(pan=0,d=.8){noise({d,f:520,g:.13,q:2.4,pan,a:.08});tone(88,{d,g:.05,type:'sawtooth',pan,a:.08})},
  // A fright. Silent dread when `soft` is on.
  sting(){if(ctx.soft())return S.groan(0,.07);sfx.scare()},
  heart(v){heart=v},breathing(v){breathV=v},
  tick(dt){if(!on)return;next-=dt;if(next<0&&!ctx.quiet){next=9+Math.random()*13;const p=Math.random()<.5?-.95:.95,k=Math.random()*6|0;[()=>S.creak(p,.03),()=>S.knock(p,2,.07),()=>S.steps(p,4,.035),()=>S.groan(p,.03),()=>{tone(880,{d:1.5,g:.012,pan:p});tone(660,{t:.5,d:1.8,g:.012,pan:p})},()=>S.whisper(p,.016)][k]()}
   if(heart>0){heartT-=dt;if(heartT<0){heartT=1.15-.68*heart;tone(58,{d:.16,g:.12+.42*heart,to:40});tone(52,{t:.2-.05*heart,d:.18,g:.09+.32*heart,to:34})}}if(breathV>0){breathT-=dt;if(breathT<0){breathT=1.7-.8*breathV;S.breath(0,.02+.07*breathV,Math.random()<.5)}}}};
 return S}
