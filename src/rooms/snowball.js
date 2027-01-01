const NEXT={globe:'nibbles',wreath:'finale'};// stages that lead straight on instead of back to the hub
/* Snowball's Room, shell. The cosy room (hub) holds the advent calendar; each door leads to a stage module.

STAGE CONTRACT: src/rooms/snowball/<id>.js   export default { id, env, create(ctx) }
 env (or env(role)): {bg:'#hex', fog:['#hex',density], exposure, hemi:[sky,ground,intensity], key:{c,i,p:[x,y,z],t:[x,y,z],angle,pen,d}, rim:{same}, pts:[{c,i,d,p}, up to 4]}
   The light rig is a fixed pool, positions are local to your group. NEVER add your own T.Light: use env, or move ctx.lights.key/.rim/.pts[n]/.hemi while you are active (key and rim are SpotLights with shadows, .target is a child you can move). Emissive materials and K.halo are free.
 create(ctx) returns {
   group,              built at normal scale (Snowball is about 1.3 tall incl. ears, Ginger 1.05); attached to the scene only while this player is inside
   update(S, live),    make the scene match S.st[id]; live=false on (re)entry or refresh, so set things directly, animate only when live. State can jump: never gate logic on a tween ending
   enter(), leave(),   place ctx.me, set ctx.cam mode, start ctx.walk, loops of sound; stop them in leave()
   tick(dt,t),         only called while active
   pose(d),            live data the partner sent with ctx.share(d); may arrive when the partner is in here with you
   solved(live),       the pay-off; return its length in seconds (default 5) before everybody is taken back to the hub
   event(text,line)    optional: return a short curated caption for a proto message, or nothing to stay silent
   me, pal             optional false: do not show own / partner's character automatically (you place it yourself), palScale number
 }
 ctx: {stage, T, K, role ('A' Snowball,'B' Ginger), s (setup values), D (word lists from the proto), st() (this stage's state), act(line), session, hud, soft, fast (tests: shorten waits with ctx.sec(n)),
   me, pal            characters (see kit.js actor API: hop, mood, look, wave, walk, onLand). pal follows the partner's live position by itself while both are inside
   snowball, ginger, nib   the same characters by name; nib is Nibbin (add it to your group in enter(), it is free otherwise)
   cam, walk, lights, share(obj) (throttled for you, call it as often as you like, small numbers), partner {here, data},
   reg(obj,opts)      like stage.register but only live while this stage is active; unique, non-spoiling labels
   items              {holding, model(name), star(R), target(obj,{item,label,on,at,size}) a place where a tray item is used: glows while that item is held, on() runs when it is used there; pickup(name,obj,{label,on,size}) a sparkling thing to take}
   aura(obj,{on:()=>bool,size,at,color}) soft pulsing glow for the thing that matters now
   room()             the hub room's parts, for stages set in the big room (group.add(ctx.room().room) in enter())
   say(text,sec), bubble(obj3d,text,sec) speech bubble, note(title,text)  }
*/
import*as T from'three';import game,{DATA}from'../../proto/snowball-final.mjs';import*as K from'../engine/kit.js';import{sfx,tone,noise,loop,musicBox}from'../engine/audio.js';import{el}from'../engine/ui.js';
import{director,walker}from'./snowball/cam.js';import{snowball,ginger,nibbin,ghost,jingle,crumb,aura}from'./snowball/kit.js';import{buildHub}from'./snowball/hub.js';import{tray,model,flyToTray,star}from'./snowball/items.js';import{STAGES}from'./snowball/stages.js';
const css=`.bub{position:fixed;transform:translate(-50%,-100%);background:#fffaf0;color:#3a2420;border-radius:18px;padding:8px 16px;font:600 17px/1.3 var(--font);max-width:300px;text-align:center;pointer-events:none;z-index:4;box-shadow:0 6px 24px #0006;transition:opacity .3s}.bub:after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#fffaf0}
#white{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;background:radial-gradient(circle,#fff,#dfeeff)}#held{display:none!important}#cap{left:16px!important;bottom:18px!important;transform:none!important;width:min(480px,38vw)!important;align-items:flex-start!important}#cap p{font-size:16px!important;padding:8px 14px!important;text-align:left!important}#tip{bottom:100px!important}`;
const HAND={s:.55,p:[.3,.5,.34]};const COLLECT=game.collect||[];
// calendar door of each stage; stages without a door have a spot in the hub (hub.js SPOT)
const DOOR={shadow:3,tracks:7,dice:9,shop:12,nibbles:14,wreath:24,orchard:11,globe:14,crew:18,box:21,flight:23,finale:24};
export default{game,stage:{fov:50,bloom:[.13,.5,1],exposure:1.02,env:.16,near:.05,far:160},create({stage,hud,session,role,soft,send}){
 const st=stage,scene=st.scene,fast=/[?&#]fast=1/.test(location.href);const css1=document.createElement('style');css1.textContent=css;document.head.append(css1);const white=el('div',{id:'white'});document.body.append(white);st.grade.grain.value=.018;st.grade.vig.value=.55;st.grade.sat.value=1.08;
 const cam=director(st);cam.speed=fast?.15:1;const walk=walker(st,cam);walk.others=()=>pal.parent&&active?.obj.pal!==false&&!active?.obj.ghostPal?[{x:pal.position.x,z:pal.position.z,r:.3}]:[];st.interact.enable({walking:()=>walk.active&&walk.active.on&&!busy&&active?.obj.near!==false?walk.active.obj:null,approach:(x,z,f)=>walk.to(x,z,f),reach:1.35});const sec=n=>fast?Math.min(n*.15,.4):n;
 // light pool
 const spot=()=>{const l=new T.SpotLight('#fff',1,60,.6,.6,1.4);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0006;l.shadow.normalBias=.035;l.shadow.camera.near=.5;l.add(l.target);return l};const rig=new T.Group;const lights={key:spot(),rim:spot(),pts:[0,1,2,3].map(()=>new T.PointLight('#fff',0,20,1.6)),hemi:new T.HemisphereLight('#fff','#888',.5)};lights.rim.shadow.mapSize.set(1024,1024);rig.add(lights.key,lights.rim,lights.hemi,...lights.pts);scene.add(rig);scene.fog=new T.FogExp2('#000',.01);scene.background=new T.Color('#000');
 const aimAt=(l,o)=>{l.color.set(o?.c||'#fff');l.intensity=o?.i??0;l.position.set(...(o?.p||[0,8,4]));l.target.position.set(...(o?.t||[0,0,0])).sub(l.position);l.angle=o?.angle??.7;l.penumbra=o?.pen??.7;l.distance=o?.d??60;l.shadow.camera.far=o?.d??60};
 const setEnv=e=>{scene.background.set(e.bg||'#0b1020');scene.fog.color.set(e.fog?.[0]||e.bg||'#0b1020');scene.fog.density=e.fog?.[1]??.012;st.r.toneMappingExposure=e.exposure??1.02;const h=e.hemi||['#bcd0ff','#5a3a2a',.6];lights.hemi.color.set(h[0]);lights.hemi.groundColor.set(h[1]);lights.hemi.intensity=h[2];aimAt(lights.key,e.key);aimAt(lights.rim,e.rim);lights.pts.forEach((l,i)=>{const o=e.pts?.[i];l.intensity=o?.i??0;l.color.set(o?.c||'#fff');l.distance=o?.d??20;l.position.set(...(o?.p||[0,3,0]))})};lights.aim=aimAt;
 // shadows take turns: the key light every other frame, the rim light every fourth
 let fr=0;lights.key.shadow.autoUpdate=lights.rim.shadow.autoUpdate=false;st.tick(()=>{fr++;lights.key.shadow.needsUpdate=fr%2===0;lights.rim.shadow.needsUpdate=fr%4===1});
 // characters
 const A=snowball(),B=ginger(),nib=nibbin();const me=role==='A'?A:B,pal=role==='A'?B:A;for(const c of[A,B,nib])ghost(c);
 const palS={place:'hub',p:new T.Vector3,r:0,on:false,data:null,seen:0};
 me.onLand=()=>{(role==='A'?()=>noise({d:.09,f:900,g:.035,q:.7}):crumb)();active?.obj.onLand?.()};
 st.tick((dt,t)=>{for(const c of[A,B,nib])if(c.parent)c.update(dt,t);if(pal.parent&&palS.on&&active?.obj.pal!==false){const d=pal.position.distanceTo(palS.p);if(d>6)pal.position.copy(palS.p);else pal.position.lerp(palS.p,1-Math.exp(-dt*9));let y=((palS.r-pal.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;pal.rotation.y+=y*(1-Math.exp(-dt*10));pal.walk(d>.12?Math.min(1,d*2.4):0)}});
 const tr=tray(st,{collect:COLLECT}),from=new T.Vector3;let fromSet=-9;const auras={add(x){st.interact.mark(x.o,{at:x.a.position.toArray(),on:()=>{if(x.id!==active?.id||!x.on())return false;let n=0;for(const y of list){if(y===x)return true;if(y.id===x.id&&y.on()&&++n>2)return false}return true}});list.add(x)},[Symbol.iterator]:()=>list[Symbol.iterator]()},list=new Set;
 // the thing you carry is in your hands, where both of you can see it
 /* an item shows in the tray and in the hand only for the player who has a place to use it; the rest is carried unseen */const USER={'little lamp':'A','magnifying glass':'A','moon jar':'B','tiny scarf':'AB','paper lantern':'AB'},mineNow=n=>!!USER[n]?.includes(role);let inHand=null;st.tick(()=>{const n=session.S?.inv.find(mineNow)||null;if(inHand?.n!==n){inHand?.g.removeFromParent();inHand=null;if(n){const g=model(n);g.scale.setScalar(HAND.s);g.position.set(...HAND.p);me.add(g);inHand={n,g}}}if(inHand)inHand.g.visible=active?.obj.hand!==false&&!!walk.active});
 // places
 const places={};let active=null,want=null,busy=false,data=null,lastSend=0,sent='';
 const base=id=>({stage:st,T,K,role,s:session.S.s,D:DATA,st:()=>session.st(id),act:l=>session.act(l),session,hud,get soft(){return softV},fast,sec,me,pal,snowball:A,ginger:B,nib,cam,walk,lights,share:d=>{if(active?.id===id)data=d},partner:palS,reg:(o,x)=>st.register(o,{...x,enabled:()=>active?.id===id&&!busy&&(x.enabled?.()??true)}),say:(t,s)=>hud.say(t,s),bubble,note:(a,b)=>hud.note(a,b),go,setEnv,place:()=>active?.id,room:()=>hub.P,aura:(o,{on=()=>true,size=1.6,at=[0,0,0],color}={})=>{const a=aura(size,color);a.position.set(...at);o.add(a);auras.add({a,o,id,on});return a},items:{get holding(){return tr.holding},model,star,
   target(o,{item,label,on,enabled,size=1.6,at=[0,0,0]}){const a=aura(size);a.position.set(...at);o.add(a);const h=st.register(o,{label,item,enabled:()=>active?.id===id&&!busy&&(enabled?.()??true),verb:()=>`Use the ${item}`,on:x=>{if(session.S.inv.includes(item)){tr.pick(null);on(x)}}});auras.add({a,o,id,on:()=>h.enabled()&&session.S.inv.includes(item)});return h},
   pickup(name,o,{label=name,on,enabled,size=1.5}={}){const a=aura(size,'#ffe08a');o.add(a);const h=st.register(o,{label,verb:`Take the ${name}`,enabled:()=>active?.id===id&&!busy&&(enabled?.()??true),on:x=>{o.getWorldPosition(from);fromSet=st.time;on(x)}});auras.add({a,o,id,on:()=>h.enabled()});return h}}});
 st.tick((dt,t)=>{for(const x of auras)if(x.id===active?.id){x.a.on=x.on();x.a.update(t)}});
 let softV=soft;const mk=id=>{if(places[id])return places[id];const d=STAGES[id];const o=d.create(base(id));return places[id]={id,obj:o,env:typeof d.env==='function'?d.env(role):d.env,fresh:true}};
 const hub=buildHub(base('hub'),{open:id=>go(id),DOOR,collect:COLLECT});places.hub={id:'hub',obj:hub,env:hub.env};
 const back=el('button',{id:'back',textContent:'Back to the big room',style:'display:none',onclick(e){e.target.blur();go('hub')}});hud.$.tools.prepend(back);
 function put(id){const n=id==='hub'?places.hub:mk(id);if(active){active.obj.leave?.();active.obj.group.removeFromParent()}walk.stop();walk.goal=null;data=null;pal.walk(0);active=n;n.obj.group.add(rig);scene.add(n.obj.group);setEnv(n.env);if(n.obj.me!==false)n.obj.group.add(me);else me.removeFromParent();if(n.obj.pal!==false&&palS.on&&palS.place===id){n.obj.group.add(pal);pal.position.copy(palS.p);pal.rotation.y=palS.r}else pal.removeFromParent();pal.scale.setScalar(n.obj.palScale||1);me.scale.setScalar(1);me.mood('happy');me.look(0,0);
  n.obj.update(session.S,false);n.obj.enter?.();n.obj.enterDone?.();back.style.display=id==='hub'||n.obj.noBack?'none':'';try{sessionStorage.setItem('sb-place',id)}catch{}send({w:id,a:1})}
 const fade=(v,s)=>{white.style.transition=`opacity ${sec(s)}s`;white.style.opacity=v};
 // Go through a calendar door (or back out). Safe to call at any time; the last call wins.
 function go(id){if(want===id||(!want&&active?.id===id))return;if(id!=='hub'&&!STAGES[id])return;want=id;busy=true;const from=active?.id;const T1=sec(1.25);if(from==='hub')hub.flyInto(id,T1);else active?.obj.flyOut?.();noise({d:1.1,f:500,g:.08,to:2400,q:.6});jingle([72,76,79,84],.08,.05);setTimeout(()=>fade(1,.45),from==='hub'?T1*620:0);
  setTimeout(async()=>{if(!want)return;for(let k;want&&k!==want;){k=want;await st.warm(k==='hub'?hub.group:mk(k).obj.group,20)}const id=want;if(!id)return;want=null;put(id);if(id==='hub')hub.flyFrom(from,sec(1.5));fade(0,.8);busy=false},(from==='hub'?T1*1000:0)+sec(.5)*1000)}
 // speech bubbles
 const bubs=new Set;function bubble(o,text,s=3.5){for(const b of bubs)if(b.o===o)b.t=0;const e=el('div',{className:'bub',textContent:text});document.body.append(e);bubs.add({o,e,t:s})}const bv=new T.Vector3,bx=new T.Box3;st.tick(dt=>{for(const b of bubs){b.t-=dt;let on=b.t>.3;for(let p=b.o;on&&p!==scene;p=p?.parent)if(!p||!p.visible)on=false;b.e.style.opacity=on?1:0;if(b.t<=0){b.e.remove();bubs.delete(b);continue}if(!on)continue;b.o.getWorldPosition(bv);b.o.getWorldScale(bx.min);bv.y+=(b.o.bubbleY??1.35)*bx.min.y;bv.project(st.camera);if(bv.z>1){b.e.style.opacity=0;continue}b.e.style.left=T.MathUtils.clamp((bv.x+1)/2*innerWidth,150,innerWidth-150)+'px';b.e.style.top=T.MathUtils.clamp((1-bv.y)/2*innerHeight,90,innerHeight-120)+'px'}});
 nib.bubbleY=.65;
 // live data out: always says which place we are in
 st.tick((dt,t)=>{active?.obj.tick?.(dt,t);if(t-lastSend<.085)return;const p=me.position;const q={w:active?.id};if(me.parent){q.p=[+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)];q.r=+me.rotation.y.toFixed(2)}if(data)q.d=data;const s=JSON.stringify(q);if(s===sent&&t-lastSend<1)return;sent=s;lastSend=t;send(q)});
 let solvedN=null,ending=false,inv=null;
 const api={endDelay:fast?1500:16000,places,go,cam,walk,me,pal,get place(){return active?.id},get busy(){return busy},
  update(S){if(inv)for(const n of S.inv)if(!inv.includes(n)){const p=st.time-fromSet<3?from.clone():me.parent?me.getWorldPosition(new T.Vector3).add(new T.Vector3(0,1.2,0)):new T.Vector3(0,0,-3).applyMatrix4(st.camera.matrixWorld);st.after(sec(1.6),()=>{if(session.S.inv.includes(n)){flyToTray(st,tr,n,p,fast?.3:1.2);hud.say(n[0].toUpperCase()+n.slice(1),3)}})}const show=()=>{const S=session.S;tr.sync(S.inv.filter(n=>COLLECT.includes(n)||mineNow(n)).concat(S.used.filter(n=>COLLECT.includes(n))))};if(inv&&S.inv.some(n=>!inv.includes(n)))st.after(sec(2.5),show);else show();inv=[...S.inv];const first=solvedN===null;const prev=solvedN||[];const fresh=first?[]:S.solved.filter(i=>!prev.includes(i));solvedN=[...S.solved];
   if(S.seed!==api.seed&&api.seed!=null){location.reload();return}api.seed=S.seed;
   if(!active){let p='hub';try{p=sessionStorage.getItem('sb-place')||'hub'}catch{}put(p!=='hub'&&session.isOpen(p)?p:'hub')}
   else{if(!fresh.includes(active.id))active.obj.update(S,true);if(active.id!=='hub')hub.update(S,false)}
   for(const id of fresh){const here=active?.id===id;if(here){active.obj.update(S,true);const d=active.obj.solved?.(true)??5;sfx.solve();if(id!=='finale')setTimeout(()=>{if(active?.id===id&&!want)go(NEXT[id]||'hub')},sec(d)*1000)}
    else{if(active?.id==='hub')hub.solved(id);else sfx.solve();if(NEXT[id]&&id!=='globe')setTimeout(()=>go(NEXT[id]),sec(3)*1000)}}
   if(active?.id==='hub'&&fresh.length)hub.update(S,true);
   if(S.done&&!ending){ending=true}},
  event(text,line){if(!text)return true;if(/^HINT/.test(text)){text.split('\n').forEach(x=>hud.say(x.replace(/^HINT \d\/3: /,'')));sfx.ping();return true}if(text.includes('*** ESCAPED ***'))return true;const c=active?.obj.event?.(text,line);if(typeof c==='string')hud.say(c);return true},
  pose(m){if(m.w===undefined)return;const moved=m.w!==palS.place||!palS.on;palS.on=true;palS.here=m.w===active?.id;if(m.p){palS.p.set(...m.p);palS.r=m.r}palS.seen=st.time;if(moved){palS.place=m.w;hub.partnerWent?.(m.w)}palS.data=m.d||null;
   if(active){const show=active.obj.pal!==false&&m.w===active.id&&!!m.p;if(show&&!pal.parent){active.obj.group.add(pal);pal.position.copy(palS.p)}if(!show&&active.obj.pal!==false&&pal.parent===active.obj.group)pal.removeFromParent();if(m.w===active.id&&m.d)active.obj.pose?.(m.d)}},
  begin(){musicBox([76,76,76,null,76,76,76,null,76,79,72,74,76],{tempo:.24,g:.06});hub.begin?.()},soft(v){softV=v}};
 return api}};
