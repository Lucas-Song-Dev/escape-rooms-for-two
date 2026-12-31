// Floor 13: shell. Player, partner, monster, portals, items, sound, and the switch from one stage to the next.
import game from'../../proto/floor13-final.mjs';import{T,K,FONT,PAL,mats,shades}from'./floor13/look.js';import{createPlayer}from'./floor13/player.js';import{createPortal}from'./floor13/portal.js';import{createHub}from'./floor13/hub.js';import{createItems}from'./floor13/items.js';import{createSnd}from'./floor13/snd.js';import*as fig from'./floor13/figure.js';import STAGES from'./floor13/stages.js';
export default{game,stage:{fov:68,bloom:[.42,.65,.92],exposure:1.4,env:.06,near:.04,far:70},create({stage,hud,session,role,soft,send}){
 let isSoft=!!soft,begun=false,showing=null,mod=null,switching=false,latest=null,live=false;const mods={},{scene}=stage;scene.background=new T.Color('#030203');scene.fog=new T.FogExp2('#070506',.085);Object.assign(stage.grade,{});stage.grade.grain.value=.055;stage.grade.vig.value=.85;stage.grade.sat.value=.86;stage.grade.ca.value=.0012;
 const ctx={game,stage,hud,session,role,oth:role==='A'?'B':'A',sgn:role==='A'?1:-1,T,K,FONT,PAL,mats,shades,portals:[],soft:()=>isSoft,quiet:false,STAGES,
  live:{x:0,z:role==='A'?-2.7:2.7,yaw:role==='A'?Math.PI:0,pitch:0,speed:0,torch:true,crouch:false,seen:false,at:-99,stage:'',raw:{}},
  act:line=>session.act(line),portal:o=>{const p=createPortal(stage,o);ctx.portals.push(p);return p},guest:(M,o)=>fig.guest(M,o),monster:(M,o)=>fig.monster(M,o),
  // slow, uneven lamp flicker that never exceeds three changes a second
  flicker:(t,seed=0)=>{const k=Math.floor((t+seed*7.3)*2.6),h=Math.abs(Math.sin(k*91.7+seed*13.1)*43758.5)%1;return h<.2?(isSoft?.8:.3):1},
  begun:()=>begun,partnerHere:()=>begun&&ctx.live.begun&&performance.now()-ctx.live.at<4000,partnerOnStage:()=>ctx.partnerHere()&&ctx.live.stage===showing,
  say:(t,s)=>hud.say(t,s),fade:(v,d=.5)=>stage.tween(d,x=>stage.grade.fade.value=f0+(v-f0)*x,{e:(f0=stage.grade.fade.value,x=>x)}),
  // calls f once the object has been out of sight for a moment: for things that move while nobody looks
  whenUnseen(o,f){const v=new T.Vector3;let s=0;const off=stage.tick(dt=>{o.getWorldPosition(v);v.project(stage.camera);const hid=v.z>1||Math.abs(v.x)>1.25||Math.abs(v.y)>1.25;s=hid?s+dt:0;if(s>.6){off();f()}});return off}};let f0=0;
 const player=ctx.player=createPlayer(stage,hud),snd=ctx.snd=createSnd(ctx),items=ctx.items=createItems(ctx),hub=ctx.hub=createHub(ctx);const shake0=player.shake;player.shake=v=>shake0(ctx.soft()?v*.25:v);ctx.moveTo=(v)=>{const b=hub.start();player.set(b.x,0,b.z,b.yaw)};ctx.moveTo();
 const cur=S=>game.stages.find(p=>!S.solved.includes(p.id))?.id||null;
 function open(id,fresh){if(mod){mod.leave?.();if(mod.group)mod.group.visible=false}player.unfocus();showing=id;mod=mods[id]??=STAGES[id](ctx);const inHub=mod.place==='hub';hub.show(inHub||!!mod.useHub);if(mod.group){if(!mod.group.parent)scene.add(mod.group);mod.group.visible=true}
  player.canMove=true;player.enabled=true;player.canCrouch=false;player.radius=.27;player.speed=2.3;player.floor='carpet';player.onStep=player.onKey=null;player.roll(0);player.torch.want=1;scene.fog.density=.085;ctx.quiet=false;
  if(inHub){player.colliders=hub.colliders();player.bounds=hub.bounds()}else{player.colliders=[];player.bounds=null}
  hub.setMode('normal');hub.thing.visible=false;hub.showPartner=true;hub.partnerPose=null;hub.setLamps(0);hub.flick=1;mod.enter?.(latest,fresh);mod.update?.(latest)}
 // Build this scene's shaders in the background, drawing nothing until they are ready (8 s at most), so a new place does not freeze the page.
 const wrt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4});async function warm(){const r=stage.r,o=r.getRenderTarget();let p;try{r.setRenderTarget(wrt);p=r.compileAsync(scene,stage.camera)}catch{p=null}r.setRenderTarget(o);if(!p)return;scene.visible=false;try{await Promise.race([p,new Promise(q=>setTimeout(q,8000))])}catch{}finally{scene.visible=true}}
 async function go(){if(switching)return;switching=true;const old=mod,from=showing;await stage.after(Math.max(.1,mod?.linger??3),()=>{});const id=cur(latest);if(id&&id!==from){const both=old?.place==='hub'&&(mods[id]??=STAGES[id](ctx)).place==='hub';await ctx.fade(1,both?.35:.7);const m=mods[id]??=STAGES[id](ctx);if(old?.group)old.group.visible=false;hub.show(m.place==='hub'||!!m.useHub);if(m.group){if(!m.group.parent)scene.add(m.group);m.group.visible=true}await warm();open(id,true);await ctx.fade(0,both?.5:.9)}switching=false;if(cur(latest)&&cur(latest)!==showing)go()}
 stage.tick((dt,t)=>{dt=Math.max(0,dt);const L=ctx.live,r=L.raw;if(r.x!=null){const k=1-Math.exp(-dt*10),ox=L.x,oz=L.z;if(Math.hypot(r.x-L.x,r.z-L.z)>3){L.x=r.x;L.z=r.z}else{L.x+=(r.x-L.x)*k;L.z+=(r.z-L.z)*k}L.speed+=(Math.min(5,Math.hypot(L.x-ox,L.z-oz)/Math.max(dt,.001))-L.speed)*(1-Math.exp(-dt*8));let d=(r.w-L.yaw)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;L.yaw+=d*k;L.pitch+=(r.h-L.pitch)*k}
  hub.tick(dt,t);mod?.tick?.(dt,t);snd.tick(dt);for(const p of ctx.portals)p.render(dt,t);sent+=dt;if(sent>.1&&begun){sent=0;const p=player.pos,q=v=>Math.round(v*100)/100;send({x:q(p.x),z:q(p.z),w:q(player.yaw),h:q(player.pitch),f:(player.torch.on?1:0)|(player.crouch?2:0),s:showing,...mod?.sendPose?.()})}});let sent=0;
 player.onF=addEventListener('keydown',e=>{if(e.code==='KeyF'&&!hud.open&&!/INPUT/.test(document.activeElement?.tagName))player.torch.set(!player.torch.on)});
 const clean=t=>String(t).replace(/\(Something has changed\. LOOK again\.\)/g,'').replace(/\*\*\* ESCAPED \*\*\*/g,'').trim();
 Object.assign(ctx,{showing:()=>showing,S:()=>latest});
 return{ctx,endDelay:14000,
  update(S){latest=S;items.sync(S);const id=cur(S);if(!mod){open(id||game.stages.at(-1).id,false);warm();live=true;return}mod.update?.(S);if(id!==showing){mod.solved?.(S);if(id)go()}},
  event(text,line){if(/^HINT/.test(text)){hud.say(clean(text).replace(/^HINT (\d)\/3: /gm,'Hint $1 of 3. '));return true}if(mod?.event?.(clean(text),line))return true;if(/ESCAPED/.test(text)){hud.say(clean(text.split('*** ESCAPED ***')[1]),13)}return true},
  pose(m){const L=ctx.live;L.raw=m;L.at=performance.now();L.seen=true;L.begun=true;L.torch=!!(m.f&1);L.crouch=!!(m.f&2);L.stage=m.s;mod?.pose?.(m)},
  begin(){begun=true;snd.start();player.lock();mod?.begin?.()},soft(v){isSoft=v;mod?.soft?.(v)}}}};
