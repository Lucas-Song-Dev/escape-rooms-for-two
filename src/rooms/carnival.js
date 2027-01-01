// stages that lead straight on instead of back to the fairground
const NEXT={gate:'warmup',padlock:'handshake',handshake:'carousel'};
/* THE MIDNIGHT CARNIVAL, shell. The fairground (hub) is a ring of stalls round the dark carousel; each stall leads to a stage module.

STAGE CONTRACT: src/rooms/carnival/<id>.js   export default { id, env, create(ctx) }
 env (or env(role)): {bg:'#hex', fog:['#hex',density], exposure, hemi:[sky,ground,intensity], key:{c,i,p:[x,y,z],t:[x,y,z],angle,pen,d}, rim:{same}, pts:[{c,i,d,p}, up to 4]}
   The light rig is a fixed pool, positions are local to your group. NEVER add your own T.Light: use env, or move ctx.lights.key/.rim/.pts[n]/.hemi while you are active (key and rim are SpotLights with shadows, .target is a child, so its position is relative to the light). Emissive materials, bulbs() and K.halo are free.
 create(ctx) returns {
   group,              metres, y up; attached to the scene only while this player is inside
   update(S, live),    make the scene match S.st[id]; live=false on (re)entry or refresh: set things directly, animate only when live. State can jump: never gate logic on a tween ending
   enter(), leave(),   place ctx.me, set ctx.cam mode, start ctx.walk, loops of sound; stop them in leave()
   tick(dt,t),         only while active
   pose(d),            live data the partner sent with ctx.share(d)
   solved(live),       after the pick-up; return seconds (default 2.5) before the curtain closes
   event(text,line)    optional: return a short curated caption for a proto message, or nothing to stay silent
   me, pal             optional false: do not show own / partner's character automatically. palScale number
 }
 PHASES: ctx.phase() is 'start' (st.on missing: the carried item must be used first; ctx.startItem = {by,verb,item}), 'play', 'won' (st.won: puzzle solved, the prize lies there and ONE named player picks it up), 'done'.
   The big pay-off belongs to 'won', for both players. The pick-up afterwards is its own small event, not a filler click.
 ctx: {stage, T, K, role ('A' Lefty,'B' Righty), s (setup values), D (all exports of the rules file), st() (this stage's state), phase(), act(line), session, hud, soft, fast (tests: shorten waits with ctx.sec(n)),
   me, pal, lefty, righty   characters (cast.js). pal follows the partner's live position by itself while both are inside; set pal.pose() yourself from ctx.share data
   cam, walk, lights, share(obj) (throttled, call as often as you like, small numbers), partner {here, data}
   reg(obj,opts)      like stage.register but only live while this stage is active; unique, non-spoiling labels
   items              {holding, model(name), target(obj,{item,label,on,enabled,at,size}) place where a tray item is used: glows while that item is held; pickup(name,obj,{label,on,enabled,size}) sparkling thing to take, the item flies from it to the tray}
   aura(obj,{on:()=>bool,size,at,color}) soft pulsing glow for the thing that matters now
   say(text,sec) caption, tannoy(text,sec) the Ringmaster's caption with his babbling voice, bubble(obj3d,text,sec) speech bubble, note(title,text)  }
 A partner's choice that is still waiting (st.pick, st.ch, st.A/st.B) must never be shown: the shell shows "is ready and waiting for you" by itself.
*/
import*as T from'three';import game,*as D from'../../proto/carnival-final.mjs';import*as K from'../engine/kit.js';import{el}from'../engine/ui.js';import{sfx,tone,noise,loop,mech,calliope,tannoy as babble}from'./carnival/snd.js';
import{director,walker}from'./carnival/cam.js';import{ghost,aura,clock,vh}from'./carnival/kit.js';import{performer}from'./carnival/cast.js';import{buildHub}from'./carnival/hub.js';import{tray,model,flyToTray}from'./carnival/items.js';import{STAGES}from'./carnival/stages.js';
const css=`.bub{position:fixed;transform:translate(-50%,-100%);background:#f7e8c6;color:#33150e;border-radius:14px;padding:8px 16px;font:700 18px/1.3 var(--font);max-width:300px;text-align:center;pointer-events:none;z-index:4;box-shadow:0 0 0 2px #a8701f,0 6px 24px #0008;transition:opacity .3s}.bub:after{content:'';position:absolute;left:50%;bottom:-10px;margin-left:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#a8701f}
#cloth{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}#cloth i{position:absolute;top:-2%;bottom:-2%;width:54%;transition:transform var(--s,.5s) cubic-bezier(.6,0,.3,1);background:linear-gradient(90deg,#0006,#0000 12%,#0004 24%,#0000 37%,#0005 50%,#0000 62%,#0004 76%,#0000 88%,#0006),repeating-linear-gradient(90deg,#8d1c1c 0 6.25%,#e9d3a4 6.25% 12.5%)}#cloth i:first-child{left:0;transform:translateX(-104%);border-right:8px solid #d9a24a}#cloth i:last-child{right:0;transform:translateX(104%);border-left:8px solid #d9a24a}#cloth.on i{transform:none}
#held{display:none!important}#cap{left:16px!important;bottom:18px!important;transform:none!important;width:min(480px,38vw)!important;align-items:flex-start!important}#cap p{font-size:16px!important;padding:8px 14px!important;text-align:left!important}#tip{bottom:100px!important}#cap p.tan{font-family:var(--title);font-size:17px;line-height:1.45;color:#ffdf9e;background:rgba(74,14,18,.88);border:2px solid #c98f35;border-radius:8px}
#await{position:fixed;top:14px;left:50%;transform:translate(-50%,-80px);z-index:6;background:#4a0e12e6;border:2px solid #ffc169;border-radius:99px;padding:7px 20px;font:700 17px var(--font);color:#ffe7b8;transition:transform .35s;pointer-events:none}#await.on{transform:translate(-50%,0)}#await.me{background:#141a33e6;border-color:#8a94c8;color:#dfe4ff;font-weight:400}`;
const HAND={s:.6,p:[.42,.95,.4]};// who carries (and will use) each thing: it is in his tray and in his hands, and in nobody else's
const OWNER={fuse:'A',cannonball:'B',cork:'B','cloakroom token':'A','organ crank':'A',hairbrush:'B','false moustache':'A','key ring':'A','two lanterns':'B'};const COLLECT=game.collect||[],START={warmup:{by:'A',verb:'use',item:'fuse'},gallery:{by:'B',verb:'load',item:'cork'},cloakroom:{by:'A',verb:'insert',item:'cloakroom token'},handshake:{by:'B',verb:'hang',item:'two lanterns'}};
const OPENING='AT LAST! My headliners! LEFTY AND RIGHTY! I am the RINGMASTER, I am forty feet tall, and nobody leaves until I say so!';
// what the tannoy says when you come back to the fairground after an act
const AFTER={warmup:'One brass hare. ONE. The next act is ACROSS THE MOAT. What a pity about the bridge.',seesaw:'Try the shooting gallery. The gun has no ammunition. What a SHAME!',gallery:'A perfectly honest gun. Go and hang up your coats, and get lost in there.',cloakroom:'Traitors! I stuffed those bears MYSELF. Do NOT touch my organ.',organ:'NOTHING happened. I was not crying. Who wants to GAMBLE?',dice:'INTERVAL! I need to lie down! Go and annoy the cups. Or the lion.',cups:'I look perfectly ORDINARY without it! Do not look at me!',lion:'You have made him SOFT. He used to be a professional.',opposite:'My KEYTH! Thtop! Thief! Keep away from the CAROUTHEL!'};
export default{game,stage:{fov:52,bloom:[.18,.5,1],exposure:1.05,env:.18,near:.05,far:220},create({stage,hud,session,role,soft,send}){
 const WHO={A:'Lefty',B:'Righty'},other=role==='A'?'B':'A',told=new Set;
 const phase=id=>session.solved(id)?'done':session.st(id).won?'won':START[id]&&!session.st(id).on?'start':'play';
 // the Ringmaster speaks: caption in his own lettering, with a babbling voice (small = without the loudspeaker)
 const tannoy=(text,s,o)=>{if(!text)return;hud.say('\u201c'+text+'\u201d',s??Math.max(4,text.length*.07));hud.$.cap.lastChild.classList.add('tan');babble(text,o)};
 const st=stage,scene=st.scene,fast=/[?&#]fast=1/.test(location.href);const css1=document.createElement('style');css1.textContent=css;document.head.append(css1);const white=el('div',{id:'cloth'},el('i'),el('i'));document.body.append(white);const pill=el('div',{id:'await'});document.body.append(pill);st.grade.grain.value=.028;st.grade.vig.value=.7;st.grade.sat.value=1.06;
 const cam=director(st);cam.speed=fast?.15:1;const walk=walker(st,cam);walk.others=()=>pal.parent&&active?.obj.pal!==false&&!active?.obj.ghostPal?[{x:pal.position.x,z:pal.position.z,r:.3}]:[];st.interact.enable({walking:()=>walk.active&&walk.active.on&&!busy&&active?.obj.near!==false?walk.active.obj:null,approach:(x,z,f)=>walk.to(x,z,f),reach:1.35});const sec=n=>fast?Math.min(n*.15,.4):n;
 // who has chosen and who is still thinking
 const waiting=S=>{let mine=false,his=false;for(const id of Object.keys(STAGES)){if(!session.isOpen(id)||active?.id!==id)continue;const x=S.st[id]||{},p=x.pick||x.ch||(id==='warmup'||id==='handshake'?x:{});const v=k=>p[k]!=null&&p[k]!==0;if(v(role)&&!v(other))mine=true;if(v(other)&&!v(role))his=true}const was=pill.className;pill.className=his?'on':mine?'on me':'';if(his||mine)pill.textContent=his?`${WHO[other]} is ready and waiting for you`:`You are ready. Waiting for ${WHO[other]}`;if(his&&was!=='on')sfx.ping()};
 st.tick((dt,t)=>{clock.value=t;vh.value=st.r.domElement.height});
 // light pool
 const spot=()=>{const l=new T.SpotLight('#fff',1,60,.6,.6,1.4);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0006;l.shadow.normalBias=.035;l.shadow.camera.near=.5;l.add(l.target);return l};const rig=new T.Group;const lights={key:spot(),rim:spot(),pts:[0,1,2,3].map(()=>new T.PointLight('#fff',0,20,1.6)),hemi:new T.HemisphereLight('#fff','#888',.5)};lights.rim.shadow.mapSize.set(1024,1024);rig.add(lights.key,lights.rim,lights.hemi,...lights.pts);scene.add(rig);scene.fog=new T.FogExp2('#000',.01);scene.background=new T.Color('#000');
 const aimAt=(l,o)=>{l.color.set(o?.c||'#fff');l.intensity=o?.i??0;l.position.set(...(o?.p||[0,8,4]));l.target.position.set(...(o?.t||[0,0,0])).sub(l.position);l.angle=o?.angle??.7;l.penumbra=o?.pen??.7;l.distance=o?.d??60;l.shadow.camera.far=o?.d??60};
 const setEnv=e=>{scene.background.set(e.bg||'#0b1020');scene.fog.color.set(e.fog?.[0]||e.bg||'#0b1020');scene.fog.density=e.fog?.[1]??.012;st.r.toneMappingExposure=e.exposure??1.02;const h=e.hemi||['#bcd0ff','#5a3a2a',.6];lights.hemi.color.set(h[0]);lights.hemi.groundColor.set(h[1]);lights.hemi.intensity=h[2];aimAt(lights.key,e.key);aimAt(lights.rim,e.rim);lights.pts.forEach((l,i)=>{const o=e.pts?.[i];l.intensity=o?.i??0;l.color.set(o?.c||'#fff');l.distance=o?.d??20;l.position.set(...(o?.p||[0,3,0]))})};lights.aim=aimAt;
 // shadows take turns: the key light every other frame, the rim light every fourth
 let fr=0;lights.key.shadow.autoUpdate=lights.rim.shadow.autoUpdate=false;st.tick(()=>{fr++;lights.key.shadow.needsUpdate=fr%2===0;lights.rim.shadow.needsUpdate=fr%4===1});
 // characters
 const A=performer('A'),B=performer('B');const me=role==='A'?A:B,pal=role==='A'?B:A;for(const c of[A,B])ghost(c);
 const palS={place:'hub',p:new T.Vector3,r:0,on:false,data:null,seen:0};
 me.onStep=()=>{noise({d:.05,f:role==='A'?900:520,g:.05,q:1});tone(role==='A'?240:170,{d:.05,g:.035,type:'triangle'});active?.obj.onStep?.()};
 st.tick((dt,t)=>{for(const c of[A,B])if(c.parent)c.update(dt,t);if(pal.parent&&palS.on&&active?.obj.pal!==false){const d=pal.position.distanceTo(palS.p);if(d>6)pal.position.copy(palS.p);else pal.position.lerp(palS.p,1-Math.exp(-dt*9));let y=((palS.r-pal.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;pal.rotation.y+=y*(1-Math.exp(-dt*10));pal.walk(d>.12?Math.min(1,d*2.4):0)}});
 const tr=tray(st,{collect:COLLECT}),from=new T.Vector3;let fromSet=-9;const auras={add(x){st.interact.mark(x.o,{at:x.a.position.toArray(),on:()=>x.id===active?.id&&x.on()});list.add(x)},[Symbol.iterator]:()=>list[Symbol.iterator]()},list=new Set;
 // the thing you carry is in your hands, where both of you can see it
 let inHand=null;st.tick(()=>{const n=session.S?.inv.find(n=>!COLLECT.includes(n))||null;if(inHand?.n!==n){inHand?.g.removeFromParent();inHand=null;if(n){const g=model(n);g.scale.setScalar(HAND.s);g.position.set(...HAND.p);(OWNER[n]==='B'?B:A).add(g);inHand={n,g}}}if(inHand)inHand.g.visible=active?.obj.hand!==false&&!!walk.active});
 // places
 const places={};let active=null,want=null,busy=false,data=null,lastSend=0,sent='';
 const base=id=>({stage:st,T,K,role,s:session.S.s,D,loop,st:()=>session.st(id),act:l=>session.act(l),session,hud,get soft(){return softV},fast,sec,me,pal,lefty:A,righty:B,cam,walk,lights,share:d=>{if(active?.id===id)data=d},partner:palS,reg:(o,x)=>st.register(o,{...x,enabled:()=>active?.id===id&&!busy&&(x.enabled?.()??true)}),say:(t,s)=>hud.say(t,s),tannoy,phase:()=>phase(id),startItem:START[id],bubble,note:(a,b)=>hud.note(a,b),go,setEnv,place:()=>active?.id,room:()=>hub.P,aura:(o,{on=()=>true,size=1.6,at=[0,0,0],color}={})=>{const a=aura(size,color);a.position.set(...at);o.add(a);auras.add({a,o,id,on});return a},items:{get holding(){return tr.holding},model,
   target(o,{item,label,on,enabled,size=1.6,at=[0,0,0]}){const a=aura(size);a.position.set(...at);o.add(a);const h=st.register(o,{label,item,enabled:()=>active?.id===id&&!busy&&(enabled?.()??true),verb:()=>`Use the ${item}`,on:x=>{if(session.S.inv.includes(item)){tr.pick(null);on(x)}}});auras.add({a,o,id,on:()=>h.enabled()&&session.S.inv.includes(item)});return h},
   pickup(name,o,{label=name,on,enabled,size=1.5}={}){const a=aura(size,'#ffe08a');o.add(a);const h=st.register(o,{label,enabled:()=>active?.id===id&&!busy&&(enabled?.()??true),on:x=>{o.getWorldPosition(from);fromSet=st.time;on(x)}});auras.add({a,o,id,on:()=>h.enabled()});return h}}});
 st.tick((dt,t)=>{for(const x of auras)if(x.id===active?.id){x.a.on=x.on();x.a.update(t)}});
 let softV=soft;const mk=id=>{if(places[id])return places[id];const d=STAGES[id];const o=d.create(base(id));return places[id]={id,obj:o,env:typeof d.env==='function'?d.env(role):d.env,fresh:true}};
 const hub=buildHub(Object.assign(base('hub'),{after:()=>tannoy(OPENING)}),{open:id=>go(id)});places.hub={id:'hub',obj:hub,env:hub.env};
 const back=el('button',{id:'back',textContent:'Back to the fairground',style:'display:none',onclick(e){e.target.blur();go('hub')}});hud.$.tools.prepend(back);
 function put(id){const n=id==='hub'?places.hub:mk(id);if(active){active.obj.leave?.();active.obj.group.removeFromParent()}walk.stop();walk.goal=null;data=null;pal.walk(0);active=n;n.obj.group.add(rig);scene.add(n.obj.group);setEnv(n.env);if(n.obj.me!==false)n.obj.group.add(me);else me.removeFromParent();if(n.obj.pal!==false&&palS.on&&palS.place===id){n.obj.group.add(pal);pal.position.copy(palS.p);pal.rotation.y=palS.r}else pal.removeFromParent();pal.scale.setScalar(n.obj.palScale||1);me.scale.setScalar(1);me.mood('happy');me.pose(null);pal.pose(null);me.look(0,0);me.visible=pal.visible=true;
  n.obj.update(session.S,false);n.obj.enter?.();n.obj.enterDone?.();back.style.display=id==='hub'||n.obj.noBack?'none':'';try{sessionStorage.setItem('cn-place',id)}catch{}send({w:id,a:1})}
 const fade=(v,s)=>{white.style.setProperty('--s',sec(s)+'s');white.className=v?'on':'';mech.curtain()};
 // Go into a stall (or back out). Safe to call at any time; the last call wins.
 function go(id){if(want===id||(!want&&active?.id===id))return;if(id!=='hub'&&!STAGES[id])return;want=id;busy=true;const from=active?.id;const T1=sec(1.25);if(from==='hub')hub.flyInto(id,T1);else active?.obj.flyOut?.();if(from==='hub')mech.drumroll(sec(1));setTimeout(()=>fade(1,.55),from==='hub'?T1*620:0);
  setTimeout(async()=>{const id=want;if(!id)return;want=null;put(id);st.pause(true);await compile(scene,8);st.pause(false);if(id==='hub')prep();if(id==='hub'){hub.flyFrom(from,sec(1.5));const L=AFTER[from];if(L&&session.solved(from)&&!told.has(from)){told.add(from);setTimeout(()=>active?.id==='hub'&&tannoy(L),sec(1.4)*1000)}};fade(0,.75);busy=false;if(id!=='hub')calliope([60,64,67,72],{tempo:.09,g:.035})},(from==='hub'?T1*1000:0)+sec(.62)*1000)}
 // build shaders in the background: nothing freezes when a curtain opens. Resolves when ready, or after `max` seconds
 const crt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});const compile=(o,max=9)=>{const r=st.r,was=r.getRenderTarget();r.setRenderTarget(crt);let p;try{p=r.compileAsync(o,st.camera,scene)}catch{p=Promise.resolve()}r.setRenderTarget(was);return Promise.race([p,new Promise(q=>setTimeout(q,max*1000))]).catch(()=>{})};
 // the acts that are open next are built and compiled while nobody is waiting for them
 const prep=()=>{for(const id of Object.keys(STAGES))if(!places[id]&&(session.isOpen(id)||NEXT[active?.id]===id)){const n=mk(id);compile(n.obj.group)}};
 // speech bubbles
 const bubs=new Set;function bubble(o,text,s=3.5){for(const b of bubs)if(b.o===o)b.t=0;const e=el('div',{className:'bub',textContent:text});document.body.append(e);bubs.add({o,e,t:s})}const bv=new T.Vector3,bx=new T.Box3;st.tick(dt=>{for(const b of bubs){b.t-=dt;let on=b.t>.3;for(let p=b.o;on&&p!==scene;p=p?.parent)if(!p||!p.visible)on=false;b.e.style.opacity=on?1:0;if(b.t<=0){b.e.remove();bubs.delete(b);continue}if(!on)continue;b.o.getWorldPosition(bv);b.o.getWorldScale(bx.min);bv.y+=(b.o.bubbleY??1.35)*bx.min.y;bv.project(st.camera);if(bv.z>1){b.e.style.opacity=0;continue}b.e.style.left=T.MathUtils.clamp((bv.x+1)/2*innerWidth,150,innerWidth-150)+'px';b.e.style.top=T.MathUtils.clamp((1-bv.y)/2*innerHeight,90,innerHeight-120)+'px'}});
 // live data out: always says which place we are in
 st.tick((dt,t)=>{active?.obj.tick?.(dt,t);if(t-lastSend<.085)return;const p=me.position;const q={w:active?.id};if(me.parent){q.p=[+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)];q.r=+me.rotation.y.toFixed(2)}if(data)q.d=data;const s=JSON.stringify(q);if(s===sent&&t-lastSend<1)return;sent=s;lastSend=t;send(q)});
 let solvedN=null,ending=false,inv=null;
 const api={ready:false,endDelay:fast?1500:17000,places,go,cam,walk,me,pal,get place(){return active?.id},get busy(){return busy},
  update(S){if(inv)for(const n of S.inv)if(!inv.includes(n)){const p=st.time-fromSet<3?from.clone():me.parent?me.getWorldPosition(new T.Vector3).add(new T.Vector3(0,1.2,0)):new T.Vector3(0,0,-3).applyMatrix4(st.camera.matrixWorld);if(OWNER[n]===other){hud.say(`${WHO[other]} is carrying the ${n}.`,3);continue}flyToTray(st,tr,n,p,fast?.3:1.2);hud.say(n[0].toUpperCase()+n.slice(1),3)}inv=[...S.inv];tr.sync(S.inv.filter(n=>OWNER[n]!==other).concat(S.used.filter(n=>COLLECT.includes(n)&&!S.solved.includes('handshake')&&!S.inv.includes(n))));waiting(S);const first=solvedN===null;const prev=solvedN||[];const fresh=first?[]:S.solved.filter(i=>!prev.includes(i));solvedN=[...S.solved];
   if(S.seed!==api.seed&&api.seed!=null){location.reload();return}api.seed=S.seed;
   if(!active){let p='hub';try{p=sessionStorage.getItem('cn-place')||'hub'}catch{}put(p!=='hub'&&session.isOpen(p)?p:'hub');st.pause(true);compile(scene,20).then(()=>{st.pause(false);api.ready=true;prep()})}
   else{if(!fresh.includes(active.id))active.obj.update(S,true);if(active.id!=='hub')hub.update(S,false)}
   for(const id of fresh){const here=active?.id===id;if(here){active.obj.update(S,true);const d=active.obj.solved?.(true)??2.5;sfx.solve();if(id!=='carousel')setTimeout(()=>{if(active?.id===id&&!want)go(NEXT[id]||'hub')},sec(d)*1000)}
    else{if(active?.id==='hub')hub.solved(id);else sfx.solve();if(NEXT[id])setTimeout(()=>go(NEXT[id]),sec(3)*1000)}}
   if(active?.id==='hub'&&fresh.length)hub.update(S,true);
   if(S.done&&!ending){ending=true}},
  event(text,line){if(!text)return true;if(/^HINT/.test(text)){text.split('\n').forEach(x=>hud.say(x.replace(/^HINT \d\/3: /,'')));sfx.ping();return true}if(text.includes('*** ESCAPED ***'))return true;const c=active?.obj.event?.(text,line);if(typeof c==='string')hud.say(c);return true},
  pose(m){if(m.w===undefined)return;const moved=m.w!==palS.place||!palS.on;palS.on=true;palS.here=m.w===active?.id;if(m.p){palS.p.set(...m.p);palS.r=m.r}palS.seen=st.time;if(moved){palS.place=m.w;hub.partnerWent?.(m.w)}palS.data=m.d||null;
   if(active){const show=active.obj.pal!==false&&m.w===active.id&&!!m.p;if(show&&!pal.parent){active.obj.group.add(pal);pal.position.copy(palS.p)}if(!show&&active.obj.pal!==false&&pal.parent===active.obj.group)pal.removeFromParent();if(m.w===active.id&&m.d)active.obj.pose?.(m.d)}},
  begin(){hub.begin?.()},soft(v){softV=v}};
 return api}};
