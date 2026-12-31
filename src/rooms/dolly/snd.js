// Sound of the tea room: the two voices, the room tone that sours, and small table noises.
import{tone,noise,loop,sfx,musicBox}from'../../engine/audio.js';
export{tone,noise,loop,sfx,musicBox};const hz=n=>440*2**((n-69)/12);
export const LULL=[72,76,79,77,74,71,72];
export function makeSnd(ctx){let room,dr,dr2,wind,on=false,sour=0,next=9,muted=1;
 const api={start(){if(on)return;on=true;room=loop({f:170,g:.05,type:'lowpass',lfo:.07,depth:50});dr=loop({kind:'osc',f:55,g:.035,wave:'sine'});dr2=loop({kind:'osc',f:58.6,g:.03,wave:'triangle'});wind=loop({f:500,q:3,g:.05,type:'bandpass',lfo:.21,depth:260});dr2.level(0);wind.level(0)},
  sour(x){sour=x;dr?.level(.3+x);dr2?.level(x*x)},wind(v){wind?.level(v)},quiet(v){muted=v;room?.level(v)},
  // Rose is a small music box with a breath behind it; Blanche is wet glass, slightly flat
  voice(k,n=6,{pan}={}){let t=.05;const p=pan??ctx.hs*.45;const base=k?[64,67,71,63,66]:[79,84,81,76,83];noise({t:0,d:.5,f:k?1700:2600,g:.03,q:.7,pan:p,a:.15,to:k?900:3200});for(let i=0;i<n;i++){const m=base[(i*7+n*3)%5]+(i%4===3?(sour>.5?1:2):0),g=.045;if(k){tone(hz(m)*(1-.012*sour),{t,d:.55,g,a:.09,vib:5.5,pan:p});tone(hz(m)*2.76,{t:t+.02,d:.3,g:g*.16,a:.05,pan:p})}else{tone(hz(m),{t,d:.5,g,pan:p});tone(hz(m)*3.01,{t,d:.16,g:g*.3,pan:p})}noise({t,d:.09,f:3800,g:.012,q:1.5,pan:p});t+=.11+((i*5)%3)*.05}},
  giggle(k){for(let i=0;i<6;i++)tone(hz((k?74:88)-i%3*2),{t:i*.09,d:.09,g:.05,type:'triangle',pan:ctx.hs*.4})},
  gasp(k){noise({d:.35,f:1500,to:3600,g:.09,q:1.2,a:.1,pan:ctx.hs*.4});tone(hz(k?78:90),{d:.3,g:.03,a:.1,vib:14})},
  clink(){tone(2300+Math.random()*500,{d:.16,g:.05});tone(3900,{d:.07,g:.02});noise({d:.03,f:5000,g:.02})},put(){tone(180,{d:.07,g:.07,type:'triangle'});noise({d:.05,f:1400,g:.03})},pour(s=1.4){noise({d:s,f:900,to:1700,g:.06,q:2,a:.1});for(let i=0;i<s*9;i++)tone(500+Math.random()*500,{t:i*.1,d:.06,g:.012,to:900})},
  creak(){tone(90,{d:.5,g:.09,type:'sawtooth',to:64,vib:9});noise({d:.4,f:420,g:.06,q:6,to:260})},skirts(p=0){noise({d:.8,f:1500,to:700,g:.09,q:.6,a:.25,pan:p})},crack(){noise({d:.08,f:4200,g:.14,q:1});tone(2900,{d:.35,g:.05,to:2100})},mend(){[88,91,95,100].forEach((n,i)=>tone(hz(n),{t:i*.07,d:.8,g:.05}))},
  lullaby(d=0,g=.05,tempo=.42){musicBox(LULL,{tempo,g,detune:d})},shriek(soft){if(soft){tone(740,{d:.5,g:.07,to:600,vib:9});return}for(const f of[1450,1530,2210])tone(f,{d:.7,g:.11,type:'square',to:f*1.12,vib:18});noise({d:.7,f:3200,g:.16,q:2})},
  caught(soft){if(soft){tone(140,{d:1.6,g:.12,to:60});noise({d:1.4,f:500,g:.08,a:.3});return}sfx.scare()},heart:()=>sfx.heart(),
  tick(dt){if(!on||!muted)return;next-=dt;if(next<0){next=16+Math.random()*16;const k=Math.random();if(k<.4)api.lullaby(.004+sour*.04,.022,.5+sour*.3);else if(k<.7&&sour>.2)api.creak();else noise({d:1.2,f:700,g:.02,a:.5,to:400})}}};return api}
