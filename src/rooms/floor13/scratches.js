// Stage 3. Three figures cut into the plaster, half their strokes on each side of the wall. Cuts hide from a light held straight at them.
// Where a cut goes right through, the partner's torch shines in. 1312 has the safe.
import{T,K}from'./look.js';import{wallside,arm}from'./wallside-wall.js';
export default function create(ctx){const{hub,stage,role,sgn,snd,player,items,session}=ctx,g=new T.Group;let W,S,done=false,regs=[],busy=false;
 const near=()=>player.close;const turn=(w,d)=>{w.v=(w.v+d+10)%10;w.a+=d;snd.latch(.05);const from=w.spin.rotation.x,to=-(w.a+.5)*Math.PI/5;stage.tween(.16,k=>w.spin.rotation.x=from+(to-from)*k)};
 
 const thump=p=>ctx.soft()?snd.sfx.thud():snd.slam(p),jolt=v=>!ctx.soft()&&player.shake(v);
 // a small lamp of its own keeps the safe (1312) and the cut plaster findable
 const key=new T.PointLight('#ffb978',role==='A'?1.5:.8,2.4,1.6);key.position.copy(hub.at(1.75,role==='A'?1.05:1.5,.75));g.add(key);
 const lean=()=>{snd.sfx.click();player.focus(hub.at(W.sx,.72,1.02),hub.at(W.sx,.53,.1))};
 function hook(){const s=W.safe;regs=[stage.register(s,{label:'Wall safe',far:2.8,enabled:()=>!done&&!near(),on:lean})];
  W.wheels.forEach((w,i)=>{let acc=0,moved=0;regs.push(stage.register(w,{label:()=>near()?'Turn the wheel':'Wall safe',far:2.8,cursor:'ns-resize',enabled:()=>!done&&!busy,down(){acc=moved=0},drag(dx,dy){acc+=dy;moved+=Math.abs(dy);while(Math.abs(acc)>26){turn(w,acc>0?-1:1);acc-=Math.sign(acc)*26}},on(){if(!near())return lean();if(moved<7)turn(w,1)}}))});
  regs.slice(1).forEach(h=>h.pull=h.drag);
  regs.push(stage.register(W.handle,{label:()=>near()?'Try the handle':'Wall safe',far:2.8,enabled:()=>!done&&!busy,on(){if(!near())return lean();busy=true;snd.latch();stage.after(6,()=>{if(busy&&!done){busy=false;W.handle.rotation.z=0}});stage.tween(.25,k=>W.handle.rotation.z=-k*.4).then(()=>ctx.act('dial '+W.wheels.map(w=>w.v).join('')))}}))}
 return{place:'hub',group:g,linger:7.5,
  enter(s){S=s;done=s.solved.includes('scratches');W=wallside(ctx);W.sync(s);hub.setLamps(1);if(role==='A'){W.wheels.forEach((w,i)=>{w.v=0;w.a=0;w.spin.rotation.x=-Math.PI/10});hook()}},
  leave(){regs.forEach(stage.unregister);regs=[];W.sync(ctx.S());g.clear()},update(s){S=s},
  event(t){if(role==='A'&&/safe stays shut/.test(t)){const n=/^None/.test(t)?0:+t[0];for(let i=0;i<n;i++)snd.tone(1250,{t:.15+i*.28,d:.08,g:.14,type:'triangle'});snd.noise({t:.1+n*.28,d:.12,f:300,g:.2});stage.tween(.4,k=>W.handle.rotation.z=-.4*(1-k),{delay:.1+n*.28}).then(()=>busy=false);ctx.say(n?`${n===1?'One wheel gives':'Two wheels give'} a soft click. The safe stays shut.`:'No click from any wheel. The safe stays shut.',4);return true}return true},
  solved(){done=true;const coat=ctx.mats(ctx.oth).coat,skin=ctx.mats(ctx.oth).skin.clone();skin.color.multiplyScalar(.45);const a=arm(coat,skin),gx=W.lx(W.sx),P=W.safe;P.visible=true;P.add(a);a.scale.setScalar(1.5);a.traverse(o=>o.raycast=()=>{});a.position.set(0,0,-.75);const light=on=>{W.holeG.visible=true;W.lamp.position.y=.6;stage.tween(.7,k=>{W.lamp.intensity=k*1.1;W.holeG.scale.setScalar(Math.max(.01,k))})},end=()=>{stage.tween(1.2,k=>{W.lamp.intensity=1.1*(1-k)}).then(()=>{W.lamp.position.y=1.5;a.removeFromParent()})};
   if(role==='A'){W.holeG.scale.setScalar(.01);const keys=items.build('two wardrobe keys');keys.scale.setScalar(.24);keys.position.set(0,-.07,.23);P.add(keys);const one=items.build('two wardrobe keys');
    [0,1,2].forEach(i=>snd.tone(1250,{t:i*.14,d:.08,g:.14,type:'triangle'}));stage.tween(.9,k=>W.door.rotation.y=-2*k,{delay:.5});snd.creak(.1,.1);if(!player.close)lean();
    stage.after(1.7,()=>{thump(.1);light()});stage.after(3.4,()=>{snd.whisper(0,.04);stage.tween(1,k=>a.position.z=-.75+k*.87).then(()=>{W.handOut=true;return stage.after(1.1,()=>{W.handOut=false;snd.sfx.pick();stage.tween(1.1,k=>{a.position.z=.12-k*.9;keys.position.z=.23-k*.5;keys.scale.setScalar(.24*(1-k*.9))}).then(()=>{keys.removeFromParent();end();player.unfocus()})})})})}
   else{const key=items.build('two wardrobe keys');key.scale.setScalar(.22);key.position.set(0,-.13,.1);a.add(key);stage.after(1.7,()=>{thump(0);jolt(.4);W.board.visible=true;const b=W.board;stage.tween(.6,k=>{b.rotation.x=k*k*1.5;b.position.y=W.sy-k*k*(W.sy-.05);b.position.z=.05+k*.7});W.holeG.scale.setScalar(.01);light()});stage.after(3.4,()=>{stage.tween(1.2,k=>a.position.z=-.75+k*1.05).then(()=>stage.after(1.1,()=>{snd.sfx.pick();key.visible=false;stage.tween(1,k=>a.position.z=.3-k*1.1).then(end)}))})}},
  tick(dt,t){W?.tick(dt,t);for(const h of regs)if(h.pull)h.drag=near()&&!document.pointerLockElement?h.pull:undefined}}}
