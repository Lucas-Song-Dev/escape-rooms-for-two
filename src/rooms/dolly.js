/* Dear Dolly, shell: one long tea room, one table, two dolls, one Hostess. Stages are played in order; each is a module.

STAGE CONTRACT: src/rooms/dolly/<id>.js   export default ctx => ({ ... })   (created on first entry; may be re-entered after a refresh)
 group?            things built for this stage; add them to ctx.mine (your setting) or ctx.table yourself, visible only while active. If returned, the shell shows/hides it.
 enter(S,live)     place camera, props, hostess; live=false after a refresh (no intro animation)
 update(S,live)    make the scene match session state; live=true for changes seen while playing
 tick(dt,t)        only while active
 pose(d)           live data the partner sent with ctx.share(d) (partner is in the same stage)
 solved(S)         start the pay-off (visible in BOTH rooms) and return its length in seconds
 giveFrom(name)    optional Vector3 (world) an earned item flies out of; giveAt: seconds after the solve (default 1.4)
 leave()           hide/stop everything you started
 event(text,line)  optional: return a short curated caption, else silence. Proto text is never shown.
 onEmpty()         click on nothing
FRAMES: ctx.mine = Group at the player's place setting on the table top. Local +z points at the player, -z at the cake stand (centre is z=-.8), x to the right, y=0 is the cloth.
 The table edge is at z=+.35 straight ahead; eyes are at (0,.58,1.15). ctx.hs = +1 if the hall and your doll are on your right (role A), -1 if on your left (B): multiply x by it.
 ctx.theirs = same for the partner's place. ctx.table = Group at the table centre, y = table top. World: hall runs along +x to the plate at x=10.8.
ctx: {T,K,C,m,stage,scene,hud,session,role,me(0|1),hs,s(setup values),D(game data),S(),st(),act(line),isSoft(),sec(n),snd,cam,room,doll(mine),sister(the other),dolls,hostess,partner,
 say(lines,opt)    your doll speaks: satin ribbons with stitched words; lines=[string|{t,icon(g,x,y,s),color}], opt {x,y (camera units, visible half height .53),key,scale}. hush() pulls them in. Click on the doll repeats her.
 share(d)          live data to the partner, throttled; small. partnerIn() is true if the partner is connected and in this stage
 reg(obj,opt)      stage.register that only works while this stage is active; use non-spoiling labels
 target(obj,{item,label,on,size,at})  a place for a tray item: glows while it is held; on() runs when it is used there
 pickup(name,obj,{on,label})          sparkling thing to take
 aura(obj,{on,size,at,color,point})   soft pulse and pointer for the thing that matters now (point:false = no pointer)
 drop(obj)         dispose helper: hides obj } */
import*as T from'three';import game,{DATA}from'../../proto/dolly-final.mjs';import*as K from'../engine/kit.js';
import{C,m,live,aura as mkAura,flameTick,steamTick}from'./dolly/look.js';import{buildRoom,TOP}from'./dolly/room.js';import{makeDoll}from'./dolly/dolls.js';import{makeHostess}from'./dolly/hostess.js';import{makeRibbons}from'./dolly/ribbon.js';import{makeSnd,sfx,tone,noise}from'./dolly/snd.js';import{makeCam}from'./dolly/cam.js';import{makePartner}from'./dolly/partner.js';import{makeTray,flyIn}from'./dolly/items.js';import{STAGES}from'./dolly/stages.js';
const COLLECT=game.collect||[],ORDER=game.stages.map(p=>p.id);
export default{game,stage:{fov:56,bloom:[.13,.5,1],exposure:1.05,env:.2,near:.03,far:40},create({stage,hud,session,role,soft,send}){
 const st=stage;st.interact.enable({walking:()=>null});const scene=st.scene,me=role==='A'?0:1,hs=me?-1:1,fast=/[?&#]fast=1/.test(location.href);scene.background=new T.Color('#1a0f18');scene.fog=new T.FogExp2('#2a1a26',.028);st.grade.ca.value=.0006;
 const frame=u=>{const g=new T.Group;g.position.set(u[0]*.8,TOP,u[1]*.8);g.rotation.y=Math.atan2(u[0],u[1]);scene.add(g);g.updateMatrixWorld(true);return g};const U=[[-.58,.815],[-.58,-.815]];
 const mine=frame(U[me]),theirs=frame(U[1-me]),table=new T.Group;table.position.y=TOP;scene.add(table);
 let isSoft=!!soft,showing=null,mod=null,busy=false,latest=null,begun=false,known=null,data=null,sentAt=0,flying=new Set;const mods={},auras=new Set,peer={at:-99,stage:null};
 const cam=makeCam(st,mine);const ctx={T,K,C,m,stage:st,scene,hud,session,role,me,hs,mine,theirs,table,TOP,cam,D:DATA||{},game,fast,s:session.S.s,S:()=>session.S,st:()=>session.st(showing),act:l=>session.act(l),isSoft:()=>isSoft,sec:n=>fast?Math.min(n*.2,.5):n,isHost:session.host,active:id=>showing===id&&!busy};
 const room=ctx.room=buildRoom(ctx);scene.add(room.g);const snd=ctx.snd=makeSnd(ctx);
 // the dolls. On each player's screen only their own sister has a readable face
 const dolls=ctx.dolls=[0,1].map(k=>{const own=k===me;const d=makeDoll(k,{eyes:own?ctx.s.eyes[k]:'dark'});const f=own?mine:theirs,s=own?hs:-hs;d.position.copy(f.localToWorld(new T.Vector3(s*1.13,.0,.46)));const e=f.localToWorld(new T.Vector3(0,.5,1.15));d.rotation.y=Math.atan2(e.x-d.position.x,e.z-d.position.z)+s*-.0;scene.add(live(d));
  const c=new T.Group,w=m('wood',k?'#8f9fbd':'#d98fa6');c.position.copy(d.position);c.rotation.y=d.rotation.y;c.add(K.box(.42,.04,.4,w,[0,-.06,0]),K.box(.38,.05,.03,w,[0,.42,-.2]),K.box(.38,.05,.03,w,[0,.2,-.2]),...[-1,1].flatMap(a=>[K.cyl(.017,.021,.72,w,[a*.18,-.42,.17],{seg:10,r:[.05,0,a*.05]}),K.cyl(.017,.021,1.25,w,[a*.18,-.16,-.19],{seg:10}),K.ball(.026,m('gold'),[a*.18,.48,-.19],{seg:12})]));c.updateMatrixWorld(true);scene.add(live(c));return d});
 const doll=ctx.doll=dolls[me];ctx.sister=dolls[1-me];ctx.sister.traverse(o=>{if(!o.children.length)o.castShadow=false});ctx.sideOf=d=>d===doll?hs:-hs*.6;const hostess=ctx.hostess=makeHostess();scene.add(live(hostess));const partner=ctx.partner=makePartner(ctx);
 const tray=ctx.tray=makeTray(st,COLLECT),rib=makeRibbons(ctx);ctx.ribbons=rib;
 let last=null;ctx.say=(l,o)=>{last=[l,o];rib.say(doll,l,o)};ctx.hush=()=>rib.hush();ctx.forget=()=>{last=null;rib.hush()};st.register(doll,{label:()=>me?'Blanche':'Rose',verb:()=>rib.showing?'Hush her':'Hear her again',enabled:()=>!busy&&!!last&&!mod?.noDoll,on(){if(rib.showing&&last)rib.hush();else if(last)rib.say(doll,...last)}});
 // every glow also carries the shared pointer, never more than three at once. point:false = glow only
 const mk=(o,on,{size=.35,at=[0,0,0],color,point=true}={})=>{const a=mkAura(size,color);a.position.set(...at);o.add(a);const x={a,on,id:showing,point,p:false};auras.add(x);if(point)st.interact.mark(o,{at,on:()=>x.p&&!st.pressed()});return a};
 ctx.reg=(o,x)=>{const id=x.stage||showing;return st.register(o,{...x,enabled:()=>showing===id&&!busy&&(x.enabled?.()??true)})};
 ctx.aura=(o,{on=()=>true,...r}={})=>{const id=showing;return mk(o,()=>showing===id&&!busy&&on(),r)};
 ctx.target=(o,{item,label,verb=`Use the ${item}`,on,enabled,size=.4,at})=>{const id=showing;const h=ctx.reg(o,{label,verb:()=>tray.has(item)?verb:typeof label==='function'?label():label,item,enabled,on(x){if(tray.has(item)){tray.pick(null);on(x)}else sfx.click()}});mk(o,()=>h.enabled()&&tray.has(item),{size,at,color:'#ffd98a'});return h};
 ctx.pickup=(name,o,{label=name,on,enabled,size=.3}={})=>{const h=ctx.reg(o,{label,enabled,on});mk(o,()=>h.enabled(),{size,color:'#ffe6a0'});return h};
 ctx.share=d=>{data=d};ctx.partnerHere=()=>begun&&performance.now()-peer.at<3500;ctx.partnerIn=()=>ctx.partnerHere()&&peer.stage===showing;ctx.partnerPose=()=>peer.d;ctx.begun=()=>begun;
 ctx.home=(o={})=>cam.look([0,.6,1.15],[Math.sin(.38)*hs,.3,1.15-Math.cos(.38)],{yaw:.85,pitch:.32,...o});
 // Where the Hostess is when no stage is directing her
 ctx.seatHostess=(S=session.S,snap=true)=>{const d=x=>S.solved.includes(x);hostess.gaze=null;hostess.visible=true;hostess.smooth=false;if(d('face')){hostess.put(1.95,0,-Math.PI/2);hostess.pose('sit',snap)}else if(d('hostess')){const after=ORDER[ORDER.indexOf('hostess')+1],sat=after==='words'||d(after);hostess.put(sat?1.86:2.35,sat?0:.1,-Math.PI/2);hostess.pose(sat?'sit':'stand',snap)}else if(d('lullaby')){hostess.put(9.6,0,-Math.PI/2);hostess.pose('stand',snap)}else{hostess.put(9.6,0,Math.PI/2);hostess.pose('fold',snap)}};
 ctx.mood=(S=session.S)=>{const d=x=>S.solved.includes(x);const n=S.solved.length/(ORDER.length-1);const sour=d('face')?.3:Math.min(1,n*1.12);room.setSour(sour,known===null);snd.sour(sour);for(const o of dolls){o.creepy=d('face')?0:sour;o.crack(d('face')?.2:sour)}room.light(d('lullaby')&&!d('hostess')?'dark':'tea');if(d('words'))room.set({curtains:1,candles:1,window:0,music:1})};
 const cur=S=>game.stages.find(p=>!S.solved.includes(p.id))?.id||null;
 function open(id,live){if(mod){mod.leave?.();if(mod.group)mod.group.visible=false}ctx.forget();data=null;tray.pick(null);hud.tip('');showing=id;busy=false;ctx.mood();ctx.seatHostess();doll.rest();doll.tremble=0;doll.lids=0;doll.idleTilt=true;doll.turn(0,0,0);partner.show(true);ctx.home();mod=mods[id]??=(STAGES[id]?.(ctx)||{});if(mod.group)mod.group.visible=true;mod.enter?.(session.S,live);mod.update?.(session.S,false);if(!live)cam.snap()}
 async function go(){const from=showing,secs=mod?.solved?.(session.S)??2.6;busy=true;sfx.solve();ctx.home({ease:1.6,...(mod?.keepCam?{}:{})});if(mod?.keepCam)mod.keepCam();await st.after(ctx.sec(Math.max(secs,1.5)),()=>{});const id=cur(session.S);busy=false;if(id)open(id,true);else{showing=null;busy=true;mod?.ended?.()}}
 ctx.finish=()=>{};
 const v=new T.Vector3,eye=new T.Vector3,api={seed:session.S.seed};let prevInv=[];st.r.info.autoReset=false;ctx.calls=0;let fr=0;st.tick(()=>{st.r.shadowMap.autoUpdate=false;/* slow shadows: every third picture is enough at a tea table */if(fr++%3===0)st.r.shadowMap.needsUpdate=true;ctx.calls=st.r.info.render.calls;ctx.tris=st.r.info.render.triangles;st.r.info.reset()});
 st.tick((dt,t)=>{flameTick(t);steamTick(t);room.update(dt,t);for(const o of room.toys)o.cam=st.camera.position;doll.look(st.camera.position);if(!mod?.sisterLook)dolls[1-me].look(partner.g.getWorldPosition(v).add(eye.set(0,.4,0)));for(const d of dolls)d.update(dt,t,st.camera);hostess.update(dt,t);partner.update(dt,t);rib.update(dt,t);snd.tick(dt);if(mod)mod.tick?.(dt,t);let pt=0;for(const x of auras){x.a.on=x.on();x.a.update(t);x.p=x.point&&x.a.on&&pt++<3}
  if(begun&&t-sentAt>.09){sentAt=t;st.camera.getWorldDirection(v);const q=n=>Math.round(n*100)/100;send({y:q(Math.atan2(v.x,v.z)),h:q(Math.asin(v.y)),a:q(T.MathUtils.clamp(st.pointer.x,-1,1)),b:q(T.MathUtils.clamp(st.pointer.y,-1,1)),s:showing,...(data?{d:data}:{})})}});
 // compile every shader side by side before the first picture; one by one takes far longer
 ctx.warm=(o=scene)=>{const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});st.r.setRenderTarget(rt);const p=st.r.compileAsync(o,st.camera,scene).catch(()=>{});st.r.setRenderTarget(null);return Promise.race([p,new Promise(r=>setTimeout(r,20000))]).then(()=>rt.dispose())};st.pause(true);const wait=document.createElement('div');wait.textContent='Laying the table…';wait.id='laying';wait.style.cssText='position:fixed;left:0;right:0;bottom:6vh;text-align:center;z-index:30;font:20px var(--title);color:#f7c6d3;pointer-events:none';document.body.append(wait);setTimeout(()=>ctx.warm().then(()=>{wait.remove();st.pause(false)}),0);
 st.onEmpty=()=>{if(!busy)mod?.onEmpty?.()};
 return{ctx,endDelay:fast?6000:27000,get showing(){return showing},get busy(){return busy},open,
  update(S){latest=S;if(known&&S.seed!==api.seed){location.reload();return}api.seed=S.seed;const id=cur(S);const inv=S.inv;
   if(!known){tray.sync(inv);if(id)open(id,false);else{open(ORDER.at(-1),false)}known=[...S.solved];ctx.mood();prevInv=[...inv];return}
   const fresh=S.solved.filter(x=>!known.includes(x));known=[...S.solved];const got=inv.filter(x=>!prevInv.includes(x));prevInv=[...inv];mod?.update?.(S,true);
   const show=()=>tray.sync(session.S.inv.filter(x=>!flying.has(x)));got.forEach((n,i)=>{flying.add(n);const at=ctx.sec((mod?.giveAt??1.3)+i*1.6);st.after(at,()=>{const from=mod?.giveFrom?.(n)||mine.localToWorld(new T.Vector3(0,.15,-.2));flyIn(st,tray,n,from,fast?.25:1.25).then(()=>{flying.delete(n);show()})})});show();
   if(fresh.includes(showing)&&!busy)go();else if(id!==showing&&!busy&&id)go()},
  event(text,line){if(!text)return true;if(/^HINT/.test(text)){text.split('\n').forEach(x=>hud.say(x.replace(/^HINT \d\/3: /,''),11));sfx.ping();return true}const c=mod?.event?.(text,line);if(typeof c==='string')hud.say(c);return true},
  pose(p){peer.at=performance.now();peer.stage=p.s;peer.d=p.d;if(p.y!=null)partner.pose(p);if(p.d&&p.s===showing)mod?.pose?.(p.d)},
  begin(){begun=true;snd.start();snd.sour(Math.min(1,session.S.solved.length/12));if(!session.S.solved.length&&!fast){snd.lullaby(.003,.05,.46);cam.run([{p:new T.Vector3(8.6,1.75,.9),t:new T.Vector3(10.8,1.72,0),sec:.01},{p:new T.Vector3(6.2,1.9,1.2),t:new T.Vector3(10.8,1.7,0),sec:3.4},{p:new T.Vector3(.4,1.7,role==='A'?.9:-.9),t:new T.Vector3(3,1.2,0),sec:3},{p:[0,.6,1.15],t:[Math.sin(.38)*hs,.3,1.15-Math.cos(.38)],sec:1.8}])}mod?.begin?.()},
  soft(x){isSoft=x;mod?.soft?.(x)}};}};
