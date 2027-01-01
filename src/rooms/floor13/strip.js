// Stage 2 (quick). A paper hand crawls under the wallpaper. 1312 sees its shadow and can press a palm on a strip; 1314 hears it, can hold one
// strip open, and has the knife. It is caught when it has nowhere left to go.
import{T,K}from'./look.js';import{wallside,X0,SW,Y0,PH}from'./wallside-wall.js';import{crawlFrames,paperHand,palm,printTex}from'./wallside-hand.js';
const OPEN=.6,SPLIT=1.88,no=()=>{};
export default function create(ctx){const{hub,stage,role,oth,sgn,snd,player,items}=ctx,A=role==='A',g=new T.Group,H=new T.Group;if(sgn<0)H.rotation.y=Math.PI;g.add(H);
 let W,S,st={},done=false,busy=false,regs=[],pos=0,sx=0,y=1.55,rush=0,laugh=0,next=.4,pressAt=-9,hover=-1,lastN=null,stabN=0,seenN=0,shot=null,used=false;const spot=new T.Object3D;spot.position.set(1.75*sgn,2.2,.1);H.add(spot);ctx.point(spot,{on:()=>!done&&!used});
 const cx=i=>(X0+SW*(i+.5))*sgn,ghost=o=>{o.traverse(c=>{c.raycast=no;c.userData.ghost=true});return o},plane=(w,h,m)=>ghost(new T.Mesh(new T.PlaneGeometry(w,h),m)),basic=o=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,...o});
 const read=s=>{const t=s.st.strip||{};return{pos:t.pos??s.s.strip.i,hand:t.hand??null,peel:t.peel??null}},stuck=()=>![pos-1,pos+1].some(q=>q>=0&&q<6&&q!==st.hand&&q!==st.peel);
 // --- what both players have
 const mm=ctx.mats(role),skin=mm.skin.clone();skin.color.multiplyScalar(A?.42:.6);const mine=palm({...mm,skin});mine.visible=false;H.add(mine);const blade=ghost(items.build('paper knife'));blade.scale.setScalar(.5);blade.visible=false;H.add(blade);
 const outline=plane(SW+.01,PH,basic({color:'#ffb648',opacity:0,blending:T.AdditiveBlending}));H.add(outline);const key=new T.PointLight('#ffcf98',A?.5:1.1,3,1.4);key.position.copy(hub.at(1.75,1.8,1.15));g.add(key);
 // --- 1312: light through the paper, the shadow, the strip that is held open
 let frames,shadow,back,held,heldM;if(A){const soft=K.canvas(64,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#000');q.addColorStop(.25,'#fff');q.addColorStop(.75,'#fff');q.addColorStop(1,'#000');c.fillStyle=q;c.fillRect(0,0,w,h)});back=plane(SW*6,PH,basic({map:soft,color:'#ff9a48',opacity:.2,blending:T.AdditiveBlending}));back.position.set(1.75,Y0+PH/2,.05);frames=crawlFrames();shadow=plane(.27,.3375,basic({map:frames[0],opacity:.95}));shadow.renderOrder=3;
  const edge=K.canvas(128,512,(c,w,h)=>{c.fillStyle='rgba(6,2,1,.9)';c.fillRect(0,0,w,h);c.filter='blur(5px)';c.strokeStyle='#ffd48a';c.lineWidth=15;c.strokeRect(5,5,w-10,h-10)});heldM=basic({map:edge,opacity:0});held=plane(SW,PH*OPEN,heldM);held.position.set(0,Y0+PH*(1-OPEN/2),.058);held.renderOrder=2;H.add(back,held,shadow)}
 // --- 1314: the partner's palm pushes the paper out, your own hand holds a strip
 const print=A?null:plane(.25,.3125,basic({map:printTex(),opacity:0}));if(print){print.renderOrder=3;H.add(print)}
 // sound of the thing, from where it really is
 const pan=i=>{const p=stage.camera.position,a=Math.atan2(-(X0+SW*(i+.5)-p.x),p.z)-player.yaw;return Math.max(-1,Math.min(1,-Math.sin(a)*1.9))},rustle=(v=1)=>{for(let k=0;k<5;k++)snd.noise({t:k*.07+Math.random()*.02,d:.055,f:2300+Math.random()*1600,g:(A?.035:.13)*v,q:2.2,pan:pan(pos)})},giggle=i=>{for(let k=0;k<6;k++)snd.noise({t:.15+k*.09,d:.06,f:3400-k*160,g:ctx.soft()?.05:.12,q:4,pan:pan(i)})};
 const thump=()=>{if(ctx.soft())snd.sfx.click();else{snd.sfx.thud();player.shake(.25)}};
 // your palm lands on strip i; snatched back if something pushes against it
 const press=(i,snatch)=>{pressAt=stage.time;mine.visible=true;mine.position.set(cx(i),1.42,.32);snd.noise({d:.1,f:260,g:.3});stage.tween(.1,k=>mine.position.z=.32-.262*k).then(()=>{if(snatch){thump();snd.breath(0,.12);stage.tween(.3,k=>mine.position.z=.058+k*.5,{delay:.35}).then(()=>{if(st.hand!=null)press(st.hand);else mine.visible=false})}})};
 const hold=i=>{const s=W.strips[i];s.held=true;snd.scrape(pan(i),.5);stage.tween(.4,k=>{if(st.peel===i)s.peel=OPEN*k});mine.visible=true;mine.position.set(cx(i)+SW*.3,Y0+PH*(1-OPEN)-.03,.13)},drop=i=>{const s=W.strips[i],p=s.peel;stage.tween(.25,k=>{if(st.peel!==i)s.peel=p*(1-k)}).then(()=>{if(st.peel!==i){s.peel=0;s.held=false}})};
 // knife into strip i. The tip looks out at +y; at 1314 it goes in, at 1312 it comes through.
 const stab=(i,yy=1.6,keep=false)=>{blade.visible=true;const z0=A?-.42:.75,z1=A?-.07:.13;blade.rotation.set(A?Math.PI/2:-Math.PI/2+.45,0,A?0:.35);blade.position.set(cx(i),yy,z0);return stage.tween(.09,k=>blade.position.z=z0+(z1-z0)*k,{e:x=>x}).then(()=>{if(ctx.soft())snd.sfx.click();else{snd.sfx.thud();player.shake(A?.2:.35)}snd.tone(1700,{d:.5,g:.04,vib:12,pan:pan(i)});if(keep)return;return stage.tween(.3,k=>blade.position.z=z1+(z0-z1)*k,{delay:.6}).then(()=>{if(!done)blade.visible=false})})};
 const apply=(o,n,fresh)=>{st=n;if(n.pos!==pos){pos=n.pos;rush=1;for(const d of[0,.16])stage.after(d+.01,()=>rustle(1.4))}
  if(A){if(n.hand!==o.hand&&n.hand!=null)press(n.hand);if(n.peel!==o.peel&&n.peel!=null){held.position.x=cx(n.peel);heldM.opacity=0;stage.tween(.3,k=>heldM.opacity=k*.95);snd.scrape(pan(n.peel),.35)}}
  else{if(n.peel!==o.peel){if(o.peel!=null)drop(o.peel);if(n.peel!=null)hold(n.peel)}if(n.hand!==o.hand&&n.hand!=null){print.position.set(cx(n.hand),1.47,.062);snd.noise({d:.14,f:200,g:.4,pan:pan(n.hand)});stage.tween(.18,k=>{print.material.opacity=k*.95;print.scale.setScalar(1.25-.25*k)})}}};
 const hook=()=>{if(!A){W.strips.forEach((s,i)=>{const zone=(y0,y1,label,on)=>{const q=K.mesh(new T.PlaneGeometry(SW-.004,y1-y0),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),[cx(i),(y0+y1)/2,.1],{shadow:false});H.add(q);regs.push(Object.assign(stage.register(q,{label,far:3.4,enabled:()=>!done&&!busy,on(){lastN=i;used=true;on()}}),{i,y0,y1}))};
   zone(SPLIT,Y0+PH,()=>st.peel===i?`You are holding the ${s.flower} strip open`:`Pull the ${s.flower} strip open`,()=>{if(st.peel!==i)ctx.act('pull '+s.flower)});
   zone(Y0,SPLIT,`Stab the ${s.flower} strip`,()=>{stabN++;shot=i;busy=true;stage.after(1.6,()=>busy=false);ctx.act('stab '+s.flower)})});return}
  regs=W.strips.map((s,i)=>stage.register(s,A?{label:`Press your palm on strip ${i+1}`,far:3.4,enabled:()=>!done,on(){if(i===st.hand)return press(i);used=true;lastN=i;ctx.act('press '+(i+1))}}
  :null));
  // 1314: one hand pulls at the top of a strip, the other holds the knife and stabs lower down. No choosing between them first.
  };
 return{place:'hub',group:g,linger:6.2,
  // the strip that was stabbed, so that 1312 sees the blade come through the right one
  sendPose:()=>A?{}:{sb:stabN,si:shot??0},pose(m){if(!A||m.sb==null)return;if(m.sb>seenN&&!done){seenN=m.sb;stab(m.si,1.75)}else if(m.sb<seenN)seenN=m.sb;ctx.sawStab=seenN},
  enter(s){S=s;done=s.solved.includes('strip');W=wallside(ctx);W.sync(s);hub.setLamps(1);const n=read(s);pos=n.pos;sx=cx(pos);if(done)return;W.plaster.visible=true;if(W.G.note)W.G.note.visible=false;stage.tween(.8,k=>W.strips.forEach(q=>q.bulge=1-.8*k));hook();if(!A)ctx.say('Pull a strip at the top. Stab it lower down.',5);apply({hand:null,peel:null},n,true)},
  leave(){regs.forEach(stage.unregister);regs=[];W.strips.forEach(q=>q.held=false);W.sync(ctx.S());g.clear()},
  update(s){S=s;if(done||!W||s.solved.includes('strip'))return;const n=read(s);if(n.pos!==st.pos||n.hand!==st.hand||n.peel!==st.peel)apply(st,n)},
  event(t){if(A){if(/press your palm on the shadow/.test(t)&&lastN!=null)press(lastN,true);else if(/wrong strip/.test(t)){laugh=1;giggle(pos)}else if(/squirts sideways/.test(t))rush=1}
   else if(/pulls back, harder/.test(t)&&lastN!=null){const q=W.strips[lastN],i=lastN;q.held=true;stage.tween(.7,k=>q.peel=.3*Math.sin(Math.min(1,k*1.15)*Math.PI)).then(()=>{if(st.peel!==i){q.peel=0;q.held=false}snd.noise({d:.12,f:1200,g:.4,pan:pan(i)});thump()});ctx.say('It pulls back, harder.',2.5)}
   else if(/plain wall/.test(t)){stab(lastN);giggle(pos)}else if(/It was there/.test(t)){stab(lastN);ctx.say('It was there. It slipped out sideways.',3)}return true},
  solved(s){done=true;const i=pos,fall=()=>{W.strip(i);snd.scrape(0,1.4)};outline.material.opacity=0;
   if(A){stab(i,y,true);shadow.material.map=frames[1];stage.after(.9,()=>{stage.tween(1,k=>{back.material.opacity=.26*(1-k);shadow.material.opacity=.95*(1-k);heldM.opacity*=1-k});mine.visible=false;fall()});stage.after(4,()=>stage.tween(.4,k=>blade.position.z=-.07-k*.4).then(()=>blade.visible=false));
    stage.after(3.4,()=>{W.safe.visible=true;W.board.scale.z=1;W.board.position.z=.25;snd.creak(.2,.1);stage.tween(.7,k=>{W.board.rotation.x=k*k*1.5;W.board.position.y=W.sy-k*k*(W.sy-.05);W.board.position.z=.25+k*.4}).then(()=>{ctx.soft()?snd.sfx.thud():snd.slam(.2);stage.after(1.6,()=>{W.board.visible=false})})})}
   else{const h=paperHand();h.position.set(cx(i),1.6,.03);H.add(h);stab(i,1.55,true);ctx.pinned=true;stage.after(.9,()=>{mine.visible=false;print.material.opacity=0;fall()});stage.after(2.4,()=>snd.whisper(0,.05));
    // the last twitch, then it is only paper: it slips off the knife
    stage.tween(2.6,k=>h.rotation.z=Math.sin(k*70)*.13*(1-k),{delay:.1});stage.after(5,()=>{const y0=h.position.y;ctx.pinned=false;stage.tween(1,k=>{h.position.y=y0-(y0-.05)*k*k;h.position.z=.03+k*.35;h.rotation.z=Math.sin(k*8)*.7;h.rotation.x=-k*1.4}).then(()=>h.visible=false);stage.tween(.4,k=>blade.position.z=.13+k*.7,{delay:.5}).then(()=>blade.visible=false)})}},
  tick(dt,t){W?.tick(dt,t);if(!W)return;rush*=Math.exp(-dt*3);laugh*=Math.exp(-dt*1.6);const trap=stuck();const hit=!done&&!busy?regs.find(r=>r===stage.hit()?.h):null,x=hit?hit.i??regs.indexOf(hit):-1,y0=hit?.y0??Y0,y1=hit?.y1??Y0+PH;outline.material.opacity+=((x>=0?.12:0)-outline.material.opacity)*(1-Math.exp(-dt*14));if(x>=0){outline.position.set(cx(x),(y0+y1)/2,.085);outline.scale.y=(y1-y0)/PH};
   if(done)return;next-=dt*(trap?2.4:1);if(next<0){next=1.05+Math.random()*.5;rustle(trap?1.3:1)}
   if(A){sx+=(cx(pos)-sx)*(1-Math.exp(-dt*(rush>.05?16:6)));y=1.55+(trap?.02:.2)*Math.sin(t*.55)+(trap?Math.sin(t*31)*.008:0);shadow.position.set(sx+(trap?Math.sin(t*37)*.008:Math.sin(t*2.3)*.016),y,.064);shadow.material.map=frames[Math.floor(Math.max(0,t)*(rush>.1||trap?14:4.5))%4];shadow.rotation.z=(trap?0:.35*Math.cos(t*.55)*.6)+Math.sin(t*24)*.25*laugh+(cx(pos)-sx)*-3;back.material.opacity=.18+.03*Math.sin(t*1.3)}
   else if(print.material.opacity>.1)print.position.z=.062+.004*Math.sin(t*2)}}}
