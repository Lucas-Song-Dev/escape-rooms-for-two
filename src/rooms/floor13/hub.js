// Rooms 1312 and 1314, mirror images of each other across the wall z = 0. 1312 is at z > 0, 1314 at z < 0; x is shared:
// window at -x, door at +x. The big mirror is a window into the partner's room, seen only as silhouettes in cold fog.
import{T,K,PAL,mats,shades,wall,hallDoor,bake,plane,wallpaper,mute}from'./look.js';import{createPortal}from'./portal.js';import{guest,monster}from'./figure.js';
export const ROOM={w:6.2,d:5.6,h:2.9,mirror:{x0:-1.5,x1:.9,y0:1.02,y1:2.38},scratch:{x:1.75,y:1.62},safe:{x:1.75,y:.62},door:{x:3.1,z:2.3},window:{x:-3.1,z:3.6},switches:{x:3.05,y:1.3,z:1.25}};
export const LAMPS=[{id:'bed',x:2.62,z:5.12,y:1.02,base:.56},{id:'desk',x:-2.55,z:.42,y:1.22,base:.78},{id:'door',x:2.66,z:.45,y:1.62,base:0},{id:'window',x:-2.6,z:5.05,y:1.62,base:0}];
export const FOLLOW=[{x:1.55,z:4.7,ry:-2.6},{x:-1.75,z:1.15,ry:2.2},{x:2.2,z:1.35,ry:-.9},{x:-1.8,z:4.45,ry:.7}]; // where the thing stands beside each lamp
function lamp(M,L){const g=new T.Group,sh=M.shade.clone?M.shade.clone():M.shade,h=L.y-L.base;g.position.set(L.x,L.base,L.z);if(L.base===0)g.add(K.cyl(.15,.17,.03,M.brass,[0,.015,0]),K.cyl(.014,.014,h,M.brass,[0,h/2,0],{seg:10}));else g.add(K.lathe([[0,0],[.075,0],[.08,.02],[.03,.06],[.05,.13],[.02,.22],[.014,h]],M.brass));const s=K.mesh(new T.CylinderGeometry(.1,.19,.24,26,1,true),sh,[0,h,0]);s.castShadow=false;g.add(s);for(const c of g.children)c.userData.keep=c===s;g.shade=sh;g.light=null;return g}
export function buildRoom(M,{lights=false}={}){const g=new T.Group,W=ROOM.w,D=ROOM.d,H=ROOM.h,shell=new T.Group,furn=new T.Group;g.add(shell,furn);const m=ROOM.mirror;
 const a=wall(W,H,M,{hole:[m.x0,m.x1,m.y0,m.y1]}),b=wall(W,H,M),c=wall(D,H,M,{hole:[-1.35,-.25,1,2.35]}),d=wall(D,H,M,{hole:[-1,0,0,2.12]});b.position.z=D;b.rotation.y=Math.PI;c.position.set(-W/2,0,D/2);c.rotation.y=Math.PI/2;d.position.set(W/2,0,D/2);d.rotation.y=-Math.PI/2;shell.add(a,b,c,d,plane(W,D,M.carpet,[0,0,D/2],[-Math.PI/2,0,0],{shadow:true}),plane(W,D,M.plaster,[0,H,D/2],[Math.PI/2,0,0]));
 const door=hallDoor(M,'');door.position.set(W/2-.0,0,2.3);door.rotation.y=-Math.PI/2;shell.add(door);
 // window: blinds with a dead street behind
 const win=K.group(K.box(1.2,.07,.1,M.trim,[0,.98,0]),K.box(1.2,.07,.1,M.trim,[0,2.37,0]),K.box(.07,1.4,.1,M.trim,[-.57,1.68,0]),K.box(.07,1.4,.1,M.trim,[.57,1.68,0]),...Array.from({length:13},(_,i)=>K.box(1.06,.012,.07,M.linen,[0,1.06+i*.102,-.02],{r:[.75+(i===4?.35:0),0,i===8?.05:0],round:.004})));win.position.set(-W/2-.04,0,3.6);win.rotation.y=Math.PI/2;shell.add(win);const cu=s=>{const n=9,k=[];for(let i=0;i<n;i++)k.push(K.cyl(.045,.055,2.2,M.cloth,[s*(.62+i*.045),1.22,.06+(i%2)*.035],{seg:8}));return K.group(...k)};const cs=K.group(cu(1),cu(-1),K.cyl(.02,.02,2.3,M.brass,[0,2.45,.1],{r:[0,0,Math.PI/2],seg:10}));cs.position.set(-W/2,0,3.6);cs.rotation.y=Math.PI/2;shell.add(cs);
 // mirror frame
 const mw=m.x1-m.x0,mh=m.y1-m.y0,mx=(m.x0+m.x1)/2,my=(m.y0+m.y1)/2;shell.add(K.box(mw+.2,.12,.09,M.brass,[mx,m.y1+.05,.03]),K.box(mw+.2,.12,.09,M.brass,[mx,m.y0-.05,.03]),K.box(.12,mh+.2,.09,M.brass,[m.x0-.05,my,.03]),K.box(.12,mh+.2,.09,M.brass,[m.x1+.05,my,.03]),K.lathe([[0,0],[.14,0],[.1,.05],[.05,.12],[0,.14]],M.brass,[mx,m.y1+.1,.03]));
 // bed (door side of the back wall), nightstand, desk, chair, wardrobe-less corner: a luggage rack
 furn.add(K.box(1.5,.28,2.05,M.wood,[1.5,.26,4.5]),K.box(1.46,.24,2,M.linen,[1.5,.5,4.5],{round:.08}),K.box(1.52,.1,1.25,M.cloth,[1.5,.63,4.1],{round:.05}),K.box(1.6,1.15,.09,M.wood,[1.5,.6,5.53]),K.box(.55,.15,.36,M.linen,[1.12,.7,5.2],{round:.07}),K.box(.55,.15,.36,M.linen,[1.85,.7,5.22],{round:.07,r:[0,.12,0]}),K.box(.44,.54,.42,M.wood,[2.62,.27,5.12]),K.box(.36,.02,.02,M.brass,[2.62,.36,4.9]));
 furn.add(K.box(1.35,.05,.62,M.wood,[-2.3,.76,.42]),...[[-2.92,.16],[-1.68,.16],[-2.92,.68],[-1.68,.68]].map(([x,z])=>K.box(.06,.74,.06,M.wood,[x,.37,z])),K.box(1.2,.14,.03,M.trim,[-2.3,.66,.7]),K.box(.46,.05,.44,M.cloth,[-2.15,.46,1.12]),K.box(.46,.55,.05,M.wood,[-2.15,.78,1.34],{r:[.12,0,0]}),...[[-2.34,.94],[-1.96,.94],[-2.34,1.3],[-1.96,1.3]].map(([x,z])=>K.box(.04,.45,.04,M.wood,[x,.22,z])));
 // the house telephone
 const ph=K.group(K.box(.2,.07,.17,M.black,[0,.035,0],{round:.03}),K.cyl(.055,.06,.03,M.brass,[0,.08,.02],{seg:18}),K.box(.25,.035,.045,M.black,[0,.12,-.04],{round:.016}));ph.position.set(-1.98,.785,.4);ph.rotation.y=.3;furn.add(ph);
 const ls=LAMPS.map(L=>{const l=lamp(M,L);furn.add(l);if(lights){const q=new T.PointLight('#ffb066',0,7.5,1.7);q.position.y=L.y-L.base+.02;q.castShadow=true;q.shadow.mapSize.set(512,512);q.shadow.bias=-.004;q.shadow.normalBias=.03;q.shadow.autoUpdate=false;q.shadow.needsUpdate=true;l.add(q);l.light=q;l.halo=K.halo('#ffb066',.95,[0,L.y-L.base,0],0);l.add(l.halo);l.halo.raycast=()=>{}}if(L.id==='desk')l.userData.keep=true;return l});
 bake(shell);bake(furn);return Object.assign(g,{shell,furn,lamps:ls,door})}
export function createHub(ctx){const{stage,role,sgn}=ctx,M=mats(role),group=new T.Group;stage.scene.add(group);const mine=buildRoom(M,{lights:true});mine.scale.z=sgn;group.add(mine);mute(mine,{keep:mine.lamps});group.add(new T.HemisphereLight('#5c6a86','#2a1c14',.55));
 const moon=new T.Mesh(new T.PlaneGeometry(1.2,1.5),new T.MeshBasicMaterial({color:'#2d4257'}));moon.position.set(-ROOM.w/2-.35,1.7,3.6*sgn);moon.rotation.y=Math.PI/2;group.add(moon);const blk=new T.Mesh(new T.BoxGeometry(1.4,2.4,1.4),new T.MeshBasicMaterial({color:'#010101',side:T.BackSide}));blk.position.set(ROOM.w/2+.72,1.15,2.3*sgn);group.add(blk);
 // partner's side
 const S=shades('#030406'),ps=new T.Scene,fog='#6d8798';ps.background=new T.Color(fog);ps.fog=new T.Fog(fog,3.2,17);const theirs=buildRoom(S);theirs.scale.z=-sgn;ps.add(theirs);
 // paler shell so that furniture and figures stand out against it
 const wm=new T.MeshBasicMaterial({color:'#4c6270',side:T.DoubleSide}),fm=new T.MeshBasicMaterial({color:'#33434e',side:T.DoubleSide});theirs.shell.children.forEach(o=>o.isMesh&&(o.material=wm));const fl=plane(ROOM.w,ROOM.d,fm,[0,.004,ROOM.d/2],[-Math.PI/2,0,0]);theirs.add(fl);
 const glowWin=new T.Mesh(new T.PlaneGeometry(1.1,1.35),new T.MeshBasicMaterial({color:'#a9c4d4',fog:false}));glowWin.position.set(-ROOM.w/2+.02,1.68,-3.6*sgn);glowWin.rotation.y=Math.PI/2;ps.add(glowWin);
 const partner=guest(shades('#040507'),{face:false}),thing=monster(shades('#010102'));thing.visible=false;ps.add(partner,thing);
 const portal=createPortal(stage,{scene:ps,frost:1,tint:'#cfe2ee',scale:.55});const m=ROOM.mirror,glass=new T.Mesh(new T.PlaneGeometry(m.x1-m.x0,m.y1-m.y0),portal.material);glass.position.set((m.x0+m.x1)/2,(m.y0+m.y1)/2,0);if(sgn<0)glass.rotation.y=Math.PI;group.add(glass);portal.surface=glass;ctx.portals.push(portal);
 const H={ROOM,LAMPS,FOLLOW,group,M,mine,theirs,portal,glass,portalScene:ps,silhouette:S,partner,thing,showPartner:true,partnerPose:null,mode:'normal',mask:15,flick:1,
  // room coordinates (z is the distance from the mirror wall) -> world, own side or the partner's
  at:(x,y,z,theirs=false)=>new T.Vector3(x,y,z*(theirs?-sgn:sgn)),
  // add(o,x,y,z,ry): put something in your room; ry=0 faces the mirror wall's viewer (text stays readable for both roles)
  add(o,x,y,z,ry=0,to=group){o.position.set(x,y,z*sgn);o.rotation.y=sgn>0?ry:Math.PI-ry;to.add(o);return o},
  start:()=>({x:-.3,z:2.7*sgn,yaw:sgn>0?0:Math.PI}),
  bounds(){return sgn>0?{x0:-3.02,x1:3.02,z0:.05,z1:5.5}:{x0:-3.02,x1:3.02,z0:-5.5,z1:-.05}},
  colliders(){const b=(x0,x1,z0,z1)=>({x0,x1,z0:sgn>0?z0:-z1,z1:sgn>0?z1:-z0,on:()=>H.mode==='normal'});return[b(.72,2.3,3.4,5.6),b(2.3,3.1,4.85,5.6),b(-3.1,-1.6,0,.75),b(-2.4,-1.9,.88,1.36),b(2.48,3.1,.27,.63),b(-2.8,-2.42,4.87,5.25)]},
  setLamps(mask,snap){H.mask=mask;if(snap)mine.lamps.forEach((l,i)=>l.v=mask>>i&1)},
  // 'ceiling' hangs all the furniture upside down from the ceiling and clears the floor
  setMode(v){H.mode=v;for(const r of[mine,theirs]){r.furn.scale.y=v==='ceiling'?-1:1;r.furn.position.y=v==='ceiling'?ROOM.h:0;}mine.lamps.forEach(l=>l.light.shadow.needsUpdate=true)},
  refreshShadows(){mine.lamps.forEach(l=>l.light.shadow.needsUpdate=true)},
  show(v){group.visible=v;portal.active=v},
  tick(dt,t){if(!group.visible)return;mine.lamps.forEach((l,i)=>{const w=H.mask>>i&1;l.v??=w;l.v+=(w-l.v)*(1-Math.exp(-dt*14));const q=l.v*H.flick*(.94+.06*Math.sin(t*7+i*4)*Math.sin(t*3.1+i));l.light.intensity=q*5.5;l.shade.emissiveIntensity=q*.6;l.halo.material.opacity=q*.1});
   if(H.showPartner){const L=ctx.live;partner.visible=L.seen;partner.position.set(L.x,0,L.z);partner.rotation.y=L.yaw+Math.PI;partner.look(0,L.pitch);partner.pose(H.partnerPose||(L.crouch?'crouch':L.torch?'hold':'idle'));partner.update(dt,t,{speed:L.speed})}else partner.visible=false;if(thing.visible)thing.update(dt,t)}};
 return H}
