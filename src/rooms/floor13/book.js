// The floor needle spells a word. B sets it on the strapped register; the book asks, in B's own handwriting; A puts the question on the lift's buttons and the needle answers both of them.
import{getLift,ROOF,HALF,display}from'./lift-set.js';import{closedBook,letterLock,letterAngle}from'./lift-book.js';import{ink,inkWidth,inkCard}from'./lift-ink.js';import{TALK}from'../../../proto/floor13-final.mjs';
const STEP=.62,THINK=1.5,PAPER='#e6d8ae';
export default function create(ctx){const L=getLift(ctx),{T,K,FONT,stage,snd,role,player}=ctx,A=role==='A';
 let unpoint=null,bk=null,lock=null,paper=null,regs=[],word='',seq=0,clock=0,val=[0,0,0,0],done=false,near=false,half=false,said=0,entry=null,hits=null,breathCard=null,asked=[],point=0,pointWant=0,shake=0,flash=null,busy=false,heardAt=0;
 const aimQ=new T.Quaternion;
 const setV=(i,v)=>{val[i]=(v+26)%26;snd.tone(900+i*60,{d:.03,g:.05,type:'square'});snd.noise({d:.03,f:2200,g:.05})};
 const answer=()=>TALK[word][1];
 function tryIt(){const x=val.map(v=>String.fromCharCode(97+v)).join('');snd.scrape(0,.25);stage.tween(.3,k=>bk.strap.position.y=Math.sin(k*Math.PI)*.012);ctx.act('spell '+x)}
 const writePaper=()=>paper.write((c,w,h)=>{c.fillStyle=PAPER;c.fillRect(0,0,w,h);c.strokeStyle='#b89a6a';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(30,h*.29*i+6);c.lineTo(w-30,h*.29*i+6);c.stroke()}const line=(s,y,k,o)=>{k=Math.min(k,w*.9/inkWidth(s,1));ink(c,s,(w-inkWidth(s,k))/2,y,k,o)};line(`IT SAID ${word}.`,h*.07,78,{seed:3});line(`WE ASKED IT: ${TALK[word][0]}`,h*.36,78,{seed:5});if(said)line(answer().slice(0,said),h*.655,104,{seed:9,color:'#9c1410',w:.13})});
 const writeDoor=()=>breathCard.write((c,w,h)=>{const s=answer(),k=Math.min(h*.72,w*.92/inkWidth(s,1));ink(c,s.slice(0,said),(w-inkWidth(s,k))/2,(h-k)/2,k,{seed:9,color:'#e9f3f5',w:.14})});
 const show=()=>{entry.set(asked.length?asked.join(' '):'?')};
 // ---- B: the book slips one hole
 const LID=.2;
 function slip(snap){half=true;val=[...word].map(ch=>ch.charCodeAt(0)-65);said=0;writePaper();paper.visible=true;const d=snap?.001:.7;if(!snap){snd.latch();snd.creak(-.2,.09);stage.after(.5,()=>snd.noise({d:.5,f:2400,to:900,g:.1}))}
  stage.move(lock.position,{x:.03,y:.225},d);stage.move(bk.strap.position,{y:.03},d);stage.move(bk.lid.rotation,{z:LID},d);paper.position.set(0,.05,.2);stage.move(paper.position,{y:.05,z:.51},snap?.001:1.1,{delay:snap?0:.4});if(near)focusB()}
 function focusB(){near=true;const q=bk.localToWorld(half?new T.Vector3(0,.08,.36):new T.Vector3(0,.18,.17)),p=bk.localToWorld(half?new T.Vector3(0,.84,.72):new T.Vector3(0,.72,.5));player.focus(p,q,{onExit(){near=false}})}
 // ---- A: the panel is listening
 function listen(snap){half=true;L.btns.material.color.set('#fff');L.lvl.visible=false;entry.visible=true;asked=[];show();pointWant=1;L.needle.lit=0;L.needle.set(.5);L.hi(.8,1.45,-.12,.9);L.lampWant=.25;heardAt=stage.time;if(!snap){snd.creak(-.2,.12);stage.after(.6,()=>{snd.scrape(0,.5);for(let i=0;i<6;i++)snd.tone(700+i*90,{t:.5+i*.07,d:.04,g:.05,type:'square',pan:.4})})}}
 function dim(v){L.closeTorch=v?0:.03;player.fill.intensity=v?.12:1.1}
 function focusA(){near=true;L.hiWant=0;dim(1);player.focus(new T.Vector3(.43,1.24,-.12),new T.Vector3(1.3,1.22,-.12),{onExit(){near=false;dim(0);if(!done)L.hiWant=.9}})}
 function push(i){if(busy||done)return;const[x,y]=L.btnAt(i),n=L.btnName[i];flash.position.set(x,y,.045);stage.tween(.45,k=>flash.material.opacity=.6*(1-k));snd.latch(.3);if(n==='CLEAR'){asked=[];return show()}
  if(n==='ASK'){if(!asked.length)return;busy=true;const q=asked.join(' ');stage.after(.35,()=>{ctx.act('press '+q);if(!done)stage.after(1.3,()=>{asked=[];show();busy=false})});return}
  if(asked.length>6)return snd.sfx.click();asked.push(n);snd.tone(520+i*22,{d:.12,g:.05});show()}
 const M={group:L.g,get linger(){return THINK+(word?answer().length:8)*STEP+5},
  enter(S,fresh){word=S.s.word;done=near=busy=false;half=!!S.st.book?.half;said=0;seq=-1;clock=1.2;point=pointWant=shake=0;asked=[];L.leanWant=[0,0];L.level=true;L.doorV=L.doorWant=0;L.gateV=L.gateWant=0;L.fogWant=[0,0];L.persons.set('3');L.load.set('– –');L.lampWant=A?.42:.7;L.keyG.visible=true;L.pass.forEach(f=>f.visible=false);L.pile('wall');
   if(A){L.enterCab(0,.45,0,true);L.solidCases();player.look(0,.2);L.hi(0,1.9,-.6,.35);
    if(!entry){entry=display(.41,.13,(c,w,h,v)=>{c.textAlign='center';c.textBaseline='middle';c.font=`700 ${v.length>11?92:124}px ${FONT.body}`;c.fillText(v,w/2,h/2+6)},{px:640});entry.position.set(0,.36,.03);L.panel.add(entry);flash=K.halo('#ffd27a',.16,[0,0,.05],0);L.panel.add(flash);breathCard=inkCard(1.14,.3,1140,{transparent:true,emissive:.95});breathCard.position.set(0,1.5,-HALF+.05);breathCard.userData.ghost=true;L.cab.add(breathCard);
     hits=L.btnName.map((n,i)=>{const[x,y]=L.btnAt(i),m=K.mesh(new T.BoxGeometry(.096,.07,.03),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),[x,y,.04],{shadow:false});L.panel.add(m);return m})}
    entry.visible=false;L.lvl.visible=true;breathCard.visible=true;breathCard.write(()=>{});hits.forEach(h=>h.visible=true);L.btns.material.color.set('#4a4234');
    regs.push(stage.register(L.panel,{label:'Use the floor buttons',far:3,enabled:()=>half&&!near&&!done,on:focusA}));unpoint=ctx.point(L.panel,{at:[0,.1,.06],on:()=>half&&!near&&!done});hits.forEach((h,i)=>regs.push(stage.register(h,{label:()=>near?(i<26?'Floor ':'')+L.btnName[i]:'Use the floor buttons',far:3,enabled:()=>half&&!done,on:()=>near?push(i):focusA()})));if(half)listen(true)}
   else{L.enterRoof();player.colliders.push({x0:-1.3,x1:-.5,z0:.1,z1:.78});L.hi(-.7,ROOF+.95,.9,.9);L.wheels=()=>val;if(!bk){bk=closedBook();lock=letterLock();lock.rotation.x=-.95;bk.add(lock);
     const pl=K.card(.5,.125,(c,w,h)=>{c.fillStyle='#b8924a';c.fillRect(0,0,w,h);c.fillStyle='#22130a';c.textAlign='center';c.textBaseline='middle';c.font=`${FONT.weight} 62px ${FONT.title}`;c.fillText('FLOOR 1 IS A. FLOOR 2 IS B.',w/2,h*.31);c.fillText('THERE IS NO FLOOR 13.',w/2,h*.72)},{px:1024,emissive:.3});pl.rotation.x=-Math.PI/2;pl.position.set(.28,.019,.27);bk.lid.add(pl);
     paper=inkCard(.56,.27,1024,{emissive:.1});paper.rotation.x=-Math.PI/2+.1;bk.add(paper);bk.position.set(-.84,0,.42);bk.rotation.y=.2;bk.scale.setScalar(1.1);L.car.add(bk);ctx.point(bk,{at:[0,.36,0],on:()=>!A&&bk.visible&&!half&&!near&&!done})}
    bk.visible=true;paper.visible=false;lock.visible=bk.strap.visible=true;lock.position.set(0,.205,.045);bk.strap.position.set(0,0,0);bk.strap.scale.x=1;bk.lid.rotation.z=0;val=[0,0,0,0];player.set(.5,ROOF,1,1.34,-.8);
    const go=f=>()=>near?f?.():focusB(),reg=(o,l,f,x)=>regs.push(stage.register(o,{label:()=>near&&l&&!half?l:'Look at the strapped book',far:3,enabled:()=>!done&&(!near||!!l&&!half),on:go(f),...x}));
    reg(bk);lock.wheels.forEach((w,i)=>{let acc=0,moved=false;reg(w,'Turn this letter wheel',null,{cursor:'ns-resize',down(){acc=0;moved=false},up(){if(near&&!half&&!moved)setV(i,val[i]+1)}});const drag=(dx,dy)=>{acc+=dy;if(Math.abs(acc)>3)moved=true;while(Math.abs(acc)>17){setV(i,val[i]+(acc>0?-1:1));acc-=Math.sign(acc)*17}};Object.defineProperty(regs.at(-1),'drag',{get:()=>near&&!half?drag:undefined})}); // no drag while the pointer is still locked for walking
    reg(lock.clasp,'Open the clasp',()=>{stage.tween(.3,k=>lock.clasp.position.z=-Math.sin(k*Math.PI)*.02);tryIt()});reg(bk.strap,'Pull the strap',tryIt);if(half)slip(true)}},
  leave(){regs.forEach(stage.unregister);regs=[];unpoint?.();unpoint=null;near=false;dim(0);L.needle.lit=0;L.hiWant=0;L.nd.rotation.set(0,0,L.nd.rotation.z);L.btns.material.emissiveIntensity=.05;L.btns.material.color.set('#4a4234');if(bk)bk.visible=false;if(entry){entry.visible=false;L.lvl.visible=true;breathCard.visible=false;hits.forEach(h=>h.visible=false)}},
  update(S){if(!word||done||half||!S.st.book?.half)return;A?(clock=99,listen()):slip()},
  event(t){if(!A&&/letters? clicks?/.test(t)){const n=+t[0]||0;for(let i=0;i<n;i++)stage.after(.18+i*.22,()=>snd.latch());if(!n)stage.after(.2,()=>snd.sfx.wrong())}
   if(/needle shakes/.test(t)){if(A){shake=1;snd.sfx.wrong()}else{snd.scrape(0,.4);snd.creak(0,.06);stage.tween(.8,k=>paper.rotation.z=Math.sin(k*25)*.035*(1-k))}}return true},
  // it answers, a letter at a time: on the dial and in breath on the doors for A, in B's handwriting for B
  solved(){done=true;const s=answer();let end=THINK+s.length*STEP;L.needle.lit=0;
   if(A){player.unfocus();player.canMove=false;pointWant=0;L.hi(0,1.9,-.6,.4);L.lampWant=.35;const a=player.yaw,p=player.pitch,x=player.pos.x,z=player.pos.z,d=Math.atan2(Math.sin(-a),Math.cos(-a));stage.tween(1.2,k=>{player.look(a+d*k,p+(.16-p)*k);player.pos.x=x*(1-k);player.pos.z=z+(.5-z)*k})}
   else{if(!near)focusB();L.hiWant=1}
   [...s].forEach((ch,i)=>stage.after(THINK+i*STEP,()=>{said=i+1;if(ch!==' '){if(A){L.needle.set(ch.charCodeAt(0)-64);L.needle.lit=1;snd.latch();snd.tone(1318,{d:.5,g:.05})}else{snd.noise({d:.22,f:3000,to:1500,g:.07,q:2});snd.bell(0)}}else L.needle.lit=0;A?writeDoor():writePaper()}));
   stage.after(end+1,()=>{if(A){L.needle.lit=0;L.needle.set(.5);snd.steps(.3,2,.08);L.fogWant=[1,1];player.canMove=true;stage.after(.5,()=>snd.breath(-.6,.08))}else{player.unfocus();snd.latch();stage.move(lock.position,{y:.05,z:.62},.6);stage.tween(.6,k=>{bk.strap.scale.x=1+k*.2;bk.strap.visible=k<.9});stage.after(.7,()=>{snd.creak(-.3,.1);stage.move(bk.lid.rotation,{z:2.9},1.4)});stage.after(1.8,()=>snd.whisper(0,.07))}})},
  tick(dt,t){L.nd.rotation.set(0,0,L.nd.rotation.z);L.tick(dt,t);if(lock)lock.wheels.forEach((w,i)=>{const d=(((val[i]-w.v)%26)+39)%26-13;w.v+=d*(1-Math.exp(-dt*16));w.m.rotation.x=letterAngle(w.v)});
   if(A){L.btns.material.emissiveIntensity+=((half&&!done?(near?.5:.75+.2*Math.sin(t*3)):.05)-L.btns.material.emissiveIntensity)*(1-Math.exp(-dt*2.5));shake=Math.max(0,shake-dt*.8);point+=(pointWant-point)*(1-Math.exp(-dt*2.2));
    // the needle leaves its face, points at the living one, then at the buttons
    if(point>.01){const q=L.nd.getWorldPosition(new T.Vector3),aimAt=stage.time-heardAt>2.8?L.panel.localToWorld(new T.Vector3(0,-.1,0)):stage.camera.position.clone(),d=aimAt.sub(q).normalize(),to=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d);aimQ.slerp(to,1-Math.exp(-dt*3.5));L.nd.quaternion.slerp(aimQ,point);L.nd.rotateX(Math.sin(t*22)*.3*shake);L.nd.rotateZ(Math.sin(t*22)*.4*shake)}}
   if(done||half)return;clock-=dt;if(clock<0){seq=(seq+1)%5;if(seq===4){L.needle.lit=0;L.needle.set(.5);clock=2.6}else{L.needle.set(word.charCodeAt(seq)-64);L.needle.lit=0;clock=2.3;stage.after(.55,()=>{if(!done&&!half&&seq<4){L.needle.lit=1;if(A){snd.bell(0);snd.latch()}}});stage.after(2,()=>{if(!done&&!half)L.needle.lit=0})}}}};
 return M}
