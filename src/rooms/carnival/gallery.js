// THE SHOOTING GALLERY. Righty aims a cork gun at two tin targets on one looping belt; Lefty, behind a curtain, has the levers and the coloured lamps that drive it.
// Everything on screen is a function of the view model v. update() compares states and queues short jobs (a click, a flight) that move v; a jump simply sets it.
import{T}from'./kit.js';import{sfx,tone,noise,loop,mech,crowd,fanfare,calliope}from'./snd.js';import*as R from'./gallery/right.js';import*as L from'./gallery/left.js';import{mod,clamp,ez,seg,bump}from'./gallery/common.js';
export default{id:'gallery',env:r=>r==='A'?L.env:R.env,create(ctx){const A=ctx.role==='A',side=(A?L:R).build(ctx),E=A?L.env:R.env,{s,D}=ctx,FLY=D.FLY,NAME=['DUCK','WALRUS'];
 const v={on:false,lit:0,t:0,rt:0,disp:[...s.gal.pos],hit:[false,false],fall:[0,0],wob:[0,0],trail:[{},{}],aim:null,shotAim:null,flight:null,reel:0,last:null,miss:null,verdict:null,flash:0,fk:-1,run:0,puff:-1,star:-1,busy:false,fin:-1,out:-1,meet:0,pop:0,door:0};
 let cur=null,jobs=[],job=null,bed=null,litTo=0,finSaid=0;
 const read=()=>{const q=ctx.st(),done=ctx.phase()==='done';return{on:!!q.on||done,t:q.t||0,pos:[...(q.pos||s.gal.pos)],hit:[...(q.hit||[false,false])],aim:q.aim?[...q.aim]:null,won:!!q.won||done}};
 const lights=k=>{const l=ctx.lights,d=.04+.96*k;l.key.intensity=E.key.i*d;l.rim.intensity=E.rim.i*(.5+.5*k);l.hemi.intensity=E.hemi[2]*(.3+.7*k);l.pts.forEach((p,i)=>{if(!(A&&i===2))p.intensity=E.pts[i].i*(i===0?.4+.6*k:d*k)})};
 const snap=n=>{jobs=[];job=null;Object.assign(v,{on:n.on,lit:n.on?1:0,t:n.t,rt:n.t,disp:[...n.pos],hit:[...n.hit],fall:n.hit.map(h=>h?1:0),wob:[0,0],trail:[{},{}],aim:n.aim,shotAim:null,flight:null,reel:0,miss:null,verdict:null,flash:0,run:0,puff:-1,star:-1,busy:false,fin:n.won?99:-1,meet:n.won?1:0,pop:n.won?1:0,door:n.won?1:0});litTo=v.lit};
 // one click: the lamp flashes and dies, clunk, the belt moves its pegs, the row shuffles along
 const step=(k,base,last,fl)=>{const c=D.lampAt(s,k),mv=s.gal.move[c],n=Math.abs(mv);let said=0,pg=0;return{dur:fl?.85:1.0,f(x){if(!said){said=1;v.fk=k;if(A)tone({red:330,blue:220,gold:440,green:262}[c],{d:.35,g:.05,type:'triangle'})}v.flash=bump(x/.32);if(said===1&&x>.24){said=2;v.t=k+1;mech.clunk();noise({d:.5,f:150,g:.14,q:.7});if(A){noise({t:.18,d:.3,f:2600,g:.05,q:3});tone(1900,{t:.3,d:.06,g:.03})}else if(!n)mech.creak(.3,.04)}
   v.rt=k+ez((x-.3)/.6);v.run=bump(seg(x,.2,1));const y=seg(x,.26,.92)*n,w=Math.floor(y),off=(w+ez((y-w)/.8))*Math.sign(mv);if(Math.min(n,Math.floor(y+.5))>pg){pg++;if(!A)mech.click();for(const i of[0,1])if(!v.hit[i])v.trail[i][mod(base[i]+Math.sign(mv)*(pg-1)-1,12)+1]=1}
   v.disp=base.map(p=>p+(n?Math.min(n,Math.abs(off))*Math.sign(mv):0));if(!n&&!A)v.wob=v.hit.map(h=>h?0:bump(seg(x,.25,.6))*.35);if(fl){v.flight={rail:fl.rail,peg:fl.peg,u:(fl.j+x)/fl.n};if(x>.99&&fl.j===fl.n-1)v.flight.u=1}},
  end(){v.t=k+1;v.rt=k+1;v.disp=base.map(p=>D.peg(p+mv));v.flash=0;v.run=0;v.wob=[0,0]}}};
 const queue=j=>{jobs.push(j);v.busy=true};
 const click=(k,base)=>queue(Object.assign(step(k,base),{start(){v.miss=null;v.verdict=null;side.react('click');side.pal('click')}}));
 const shot=(o,n)=>{const[i,p]=o.aim,N=FLY[i];queue({dur:.42,start(){v.shotAim=o.aim;v.last=o.aim;v.miss=null;v.verdict=null;v.puff=0;mech.pop();tone(90,{d:.3,g:.25,to:50});side.react('pop');side.pal('fire');side.pal('pop')},f(x){v.flight={rail:i,peg:p,u:0}}});
  let base=o.pos;for(let j=0;j<N;j++){const k=o.t+j;queue(step(k,base,0,{rail:i,peg:p,j,n:N}));base=base.map(q=>D.peg(q+s.gal.move[D.lampAt(s,k)]))}
  const hit=n.hit[i]&&!o.hit[i],at=n.pos[i],d=mod(at-p+6,12)-6;queue({dur:hit?1.9:1.7,start(){v.flight=null;v.reel=1;if(hit){v.hit[i]=true;v.star=0;mech.clang();sfx.thud();crowd.cheer(1.6,.07);side.react('hit');side.pal('hit')}else{tone(1500,{d:.12,g:.12});tone(1150,{t:.08,d:.2,g:.07});tone(170,{t:.35,d:.5,g:.09,type:'sawtooth',to:110,vib:9});v.miss={rail:i,peg:p,at};side.react('miss');side.pal('miss');if(!A&&!ctx.soft)for(let q=0;q<3;q++)tone(i?190:420,{t:.45+q*.17,d:.13,g:.07,type:'sawtooth',to:i?120:300})}v.verdict={rail:i,peg:p,good:hit,name:NAME[i],t0:ctx.stage.time,ttl:hit?4:6.5,text:hit?'CLANG!':`MISSED BY ${Math.abs(d)}`}},f(x){v.reel=Math.max(0,1-x*2.4);if(hit)v.fall[i]=x;else v.wob[i]=(1-x)*.7},end(){v.shotAim=null;v.reel=0;v.wob=[0,0];v.fall=v.hit.map(h=>h?1:0)}})};
 const wake=()=>{v.on=true;litTo=1;side.react('load');side.pal('load');mech.pop();mech.switchOn();mech.ratchet(8,.09);setTimeout(()=>ctx.place()==='gallery'&&fanfare(),ctx.sec(.7)*1000);ctx.cam.shake(.05)};
 const settle=()=>{if(job)job.end?.();job=null;jobs.forEach(j=>j.end?.());jobs=[];snap(cur)};
 // sounds of the pay-off, once each
 const cue=[[.5,()=>mech.creak()],[1.0,()=>mech.creak(.9,.07)],[1.9,()=>sfx.pick()],[2.7,()=>{tone(300,{d:.2,g:.15,to:180});mech.clang()}],[3.45,()=>mech.clang()],[4.2,()=>{sfx.thud();mech.clang()}],[4.4,()=>{sfx.bell(1320,.16);mech.ratchet(4,.05)}],[4.7,()=>mech.boing()],[5.9,()=>{sfx.bell(1760,.08);fanfare()}]];
 const cue2=[[.02,()=>noise({d:.1,f:1800,g:.2})],[.36,()=>tone(700,{d:1,g:.07,to:1500,vib:14})],[1.55,()=>{sfx.bell(1568,.14);noise({d:.05,f:2500,g:.2})}],[1.8,()=>mech.creak(1.1,.08)],[3.0,()=>{sfx.thud();noise({d:1.2,f:300,g:.3});ctx.cam.shake(.16);crowd.gasp(.08)}]];
 const run=(L0,a,b)=>{for(const[t,f]of L0)if(a<t&&b>=t)f()};let said='';
 return{group:side.g,pal:false,peg:side.peg,v,
  update(S,live){const n=read(),o=cur;cur=n;if(!live||!o){snap(n);v.out=ctx.phase()==='done'?99:-1;lights(v.lit);return}
   if(n.on&&!o.on)wake();const dt=n.t-o.t;if(dt>0){if(o.aim&&!n.aim&&dt===FLY[o.aim[0]])shot(o,n);else if(dt===1)click(o.t,o.pos);else settle()}else if(dt<0)settle();
   if(String(n.aim)!==String(o.aim)){v.aim=n.aim;if(n.aim){v.miss=null;if(!job&&!jobs.length)v.verdict=null;if(A){sfx.ping();mech.click()}else mech.ratchet(3,.05)}}
   if(n.won&&!o.won)queue({dur:.05,f(){},end(){v.fin=0;v.verdict=null;side.react('won')}});if(jobs.length>14)settle()},
  enter(){side.enter();bed=loop({f:95,q:.6,g:.05,type:'lowpass',lfo:1.7,depth:30});bed.level(litTo*.7)},leave(){side.leave();bed?.stop();bed=null},pose(d){side.pose?.(d)},
  tick(dt,t){const F=ctx.fast?2.2:1;v.lit+=clamp(litTo-v.lit,-dt,dt*.7*F);lights(ez(v.lit));
   if(!job&&jobs.length){job=jobs.shift();job.t=0;job.start?.()}if(job){job.t+=dt*F*(1+Math.min(3,Math.max(0,jobs.length-5))*.5);const x=Math.min(1,job.t/job.dur);job.f?.(x);if(x>=1){job.end?.();job=null}}v.busy=!!(job||jobs.length);
   for(const q of v.trail)for(const k in q)if((q[k]-=dt*.35)<=0)delete q[k];if(v.puff>=0&&(v.puff+=dt)>1)v.puff=-1;if(v.star>=0&&(v.star+=dt)>1.3)v.star=-1;if(v.verdict&&t-v.verdict.t0>v.verdict.ttl){v.verdict=null;v.miss=null}
   if(v.fin>=0&&v.fin<99){const a=v.fin;v.fin=Math.min(98,v.fin+dt*F);if(a<8)run(cue,a,v.fin);v.pop=ez(seg(v.fin,.4,1.0));v.door=ez(seg(v.fin,1.0,1.8));v.meet=ez(seg(v.fin,2.6,4.0))}if(v.out>=0&&v.out<99){const a=v.out;v.out+=dt*(ctx.fast?1.6:1);if(a<5)run(cue2,a,v.out)}
   side.tick(v,dt,t)},
  solved(live){if(live){if(job||jobs.length||v.fin<6)settle();v.out=0;side.react('take');side.pal('take')}return ctx.fast?2.6:4.4},
  event(){}}}};
