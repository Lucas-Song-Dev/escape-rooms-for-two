// Floor 13: shell. Player, partner, monster, portals, items, sound, and the switch from one stage to the next.
import game from'../../proto/floor13-final.mjs';import{T,K,FONT,PAL,mats,shades}from'./floor13/look.js';import{createPlayer}from'./floor13/player.js';import{createPortal}from'./floor13/portal.js';import{createHub}from'./floor13/hub.js';import{createItems}from'./floor13/items.js';import{createSnd}from'./floor13/snd.js';import*as fig from'./floor13/figure.js';import STAGES from'./floor13/stages.js';
export default{game,stage:{fov:68,bloom:[.26,.55,.97],exposure:1.4,env:.06,near:.04,far:70},create({stage,hud,session,role,soft,send}){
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
 const player=ctx.player=createPlayer(stage,hud);
 // --- E uses what the dot points at; if that is nothing usable, the nearest usable thing in front of you within an arm's length.
 const IA=stage.interact,reg0=stage.register,hover0=IA.hover,body=new T.Object3D,w3=new T.Vector3;let hov=null;IA.hover=h=>{hov=h;hover0(h)};
 const usable=h=>!!h&&!!(h.on||h.down)&&!h.still&&(h.enabled?.()??true);
 const ahead=h=>{const b=h._b;if(!b)return true;const p=player.pos,fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),q=T.MathUtils.clamp,nx=q(p.x+fx*.8,b.min.x,b.max.x)-p.x,nz=q(p.z+fz*.8,b.min.z,b.max.z)-p.z,l=Math.hypot(nx,nz)||1;if((nx*fx+nz*fz)/l<.72)return false;b.getCenter(w3).project(stage.camera);return w3.z<1&&Math.abs(w3.x)<.9&&Math.abs(w3.y)<1.1};
 stage.register=(obj,o)=>{const h=reg0(obj,o),far=o.far??2.8,near=o.reach??1.4,no=!!o.noE;Object.defineProperties(h,{reach:{get:()=>h===hov?far+.4:near},noE:{get:()=>no||h!==hov&&!ahead(h)}});return h};
 // where the tag would cover the puzzle it goes to the bottom edge, beside the tray
 const LOW={doubles:0,steer:-210,tilt:role==='B'?0:null,passengers:role==='B'?0:null};IA.enable({reach:1.4,firstPerson:true,tagPos:()=>LOW[showing]==null?null:[LOW[showing],innerHeight/2-52],walking:()=>{if(player.close||!player.enabled)return null;body.position.copy(player.pos);body.rotation.y=player.yaw+Math.PI;return body}});stage.tick(()=>{hud.$.dot.className=IA.current&&!player.close?'on':''});
 // --- pointers: at most three at once, the nearest ones first
 const pts=new Set;let top=[],making=null;const make=id=>{if(!mods[id]){making=id;try{mods[id]=STAGES[id](ctx)}finally{making=null}}return mods[id]};ctx.point=(obj,{on=()=>true,at=[0,0,0]}={})=>{const id=making||showing,q={obj,on:()=>(!id||showing===id)&&!switching&&on()},un=IA.mark(obj,{at,on:()=>top.includes(q)});pts.add(q);return()=>{un();pts.delete(q)}};
 stage.tick(()=>{const c=stage.camera.position;top=[...pts].filter(q=>{for(let p=q.obj;p;p=p.parent)if(!p.visible)return false;return q.on()}).map(q=>(q.d=q.obj.getWorldPosition(w3).distanceTo(c),q)).sort((a,b)=>a.d-b.d).slice(0,3)});
 const snd=ctx.snd=createSnd(ctx),items=ctx.items=createItems(ctx),hub=ctx.hub=createHub(ctx);const shake0=player.shake;player.shake=v=>shake0(ctx.soft()?v*.25:v);ctx.moveTo=(v)=>{const b=hub.start();player.set(b.x,0,b.z,b.yaw)};ctx.moveTo();
 const cur=S=>game.stages.find(p=>!S.solved.includes(p.id))?.id||null;
 function open(id,fresh){if(mod){mod.leave?.();if(mod.group)mod.group.visible=false}player.unfocus();showing=id;mod=make(id);const inHub=mod.place==='hub';hub.show(inHub||!!mod.useHub);if(mod.group){if(!mod.group.parent)scene.add(mod.group);mod.group.visible=true}
  player.canMove=true;player.enabled=true;player.canCrouch=false;player.radius=.27;player.speed=2.3;player.floor='carpet';player.onStep=player.onKey=null;player.roll(0);player.torch.want=1;scene.fog.density=.085;ctx.quiet=false;
  if(inHub){player.colliders=hub.colliders();player.bounds=hub.bounds()}else{player.colliders=[];player.bounds=null}
  hub.setMode('normal');hub.thing.visible=false;hub.portal.uniforms.dark.value=id==='strip'||id==='scratches'?.78:0;hub.showPartner=true;hub.partnerPose=null;hub.setLamps(0);hub.flick=1;items.stow(false);mod.enter?.(latest,fresh);mod.update?.(latest)}
 // Build this scene's shaders in the background, drawing nothing until they are ready (8 s at most), so a new place does not freeze the page.
 const wrt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4});async function warm(){const r=stage.r,o=r.getRenderTarget();let p;try{r.setRenderTarget(wrt);p=r.compileAsync(scene,stage.camera)}catch{p=null}r.setRenderTarget(o);if(!p)return;scene.visible=false;try{await Promise.race([p,new Promise(q=>setTimeout(q,8000))])}catch{}finally{scene.visible=true}}
 async function go(){if(switching)return;switching=true;const old=mod,from=showing;await stage.after(Math.max(.1,mod?.linger??3),()=>{});const id=cur(latest);if(id&&id!==from){const both=old?.place==='hub'&&make(id).place==='hub';await ctx.fade(1,both?.35:.7);const m=make(id);if(old?.group)old.group.visible=false;hub.show(m.place==='hub'||!!m.useHub);if(m.group){if(!m.group.parent)scene.add(m.group);m.group.visible=true}await warm();open(id,true);await ctx.fade(0,both?.5:.9)}switching=false;if(cur(latest)&&cur(latest)!==showing)go()}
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
