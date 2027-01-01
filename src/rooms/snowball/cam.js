// The room's single camera director and the single WASD controller. Stages never create other cameras.
import*as T from'three';
export function director(st){const cur={p:new T.Vector3(0,3,12),t:new T.Vector3(0,3,0),fov:st.camera.fov},want={p:cur.p.clone(),t:cur.t.clone(),fov:cur.fov};let mode=null,yaw=0,pitch=0,ty=0,tp=0,k=4,hold=0,shake=0,seq=0;const sph=new T.Spherical,v=new T.Vector3;const V=a=>a.isVector3?a.clone():new T.Vector3(...a);
 st.onMove=(e,down)=>{if(!mode||!down||down.hit?.h.drag)return;const f=mode.kind==='follow'?1.6:1;ty=T.MathUtils.clamp(ty-e.movementX*.0026*f,-mode.yaw,mode.yaw);tp=T.MathUtils.clamp(tp+e.movementY*.002*f,-mode.pitch,mode.pitch)};
 const api={
  // Look from p to t. Drag on nothing looks around within yaw/pitch; the pointer adds a little parallax (par).
  orbit(p,t,{yaw=.35,pitch=.18,par=1,fov=50,ease=4}={}){mode={kind:'orbit',p:V(p),t:V(t),yaw,pitch,par,fov};ty=tp=0;k=ease;return api},
  // Third person behind obj. yaw0 is the starting direction the camera looks along (0 = towards -z). free: full turn by dragging.
  follow(obj,{dist=4,height=1.8,look=.8,yaw0=0,yaw=9e9,pitch=.45,fov=52,ease=6,clamp}={}){mode={kind:'follow',obj,dist,height,look,yaw0,yaw,pitch,fov,clamp,par:.4};ty=tp=0;k=ease;return api},
  snap(){want.set=0;aim(1);cur.p.copy(want.p);cur.t.copy(want.t);cur.fov=want.fov;yaw=ty;pitch=tp;return api},
  // Scripted move; the current mode takes over again afterwards. Never await this for game logic.
  fly(p,t,sec=1.2,{fov,then,e}={}){const id=++seq,a={p:cur.p.clone(),t:cur.t.clone(),f:cur.fov},b={p:V(p),t:V(t),f:fov??cur.fov};hold=sec+.05;return st.tween(sec*api.speed,x=>{if(id!==seq)return;hold=.1;cur.p.lerpVectors(a.p,b.p,x);cur.t.lerpVectors(a.t,b.t,x);cur.fov=a.f+(b.f-a.f)*x},e?{e}:undefined).then(()=>{if(id===seq){hold=0;then?.()}})},
  hold(sec){hold=sec},stop(){seq++;hold=0},shake(a=.1){shake=Math.max(shake,a)},speed:1,get heading(){return mode?.kind==='follow'?mode.yaw0+yaw:0},get pos(){return cur.p},get aim(){return cur.t},get mode(){return mode}};
 const aim=()=>{const px=Math.abs(st.pointer.x)<=1?st.pointer.x:0,py=Math.abs(st.pointer.y)<=1?st.pointer.y:0;if(!mode)return;want.fov=mode.fov;
  if(mode.kind==='orbit'){v.copy(mode.t).sub(mode.p);sph.setFromVector3(v);sph.theta+=yaw-px*.05*mode.par;sph.phi=T.MathUtils.clamp(sph.phi+pitch-py*.03*mode.par,.08,3.05);want.p.copy(mode.p);want.t.copy(mode.p).add(v.setFromSpherical(sph))}
  else{const h=mode.yaw0+yaw,o=mode.obj.position;want.p.set(o.x+Math.sin(h)*mode.dist*Math.cos(pitch),o.y+mode.height+Math.sin(pitch)*mode.dist,o.z+Math.cos(h)*mode.dist*Math.cos(pitch));mode.clamp?.(want.p);want.t.set(o.x-Math.sin(h)*.6,o.y+mode.look,o.z-Math.cos(h)*.6)}};
 st.tick((dt,t)=>{if(mode?.kind==='orbit'&&!st.pressed?.()){const q=Math.exp(-dt*2.2);ty*=q;tp*=q}yaw+=(ty-yaw)*(1-Math.exp(-dt*9));pitch+=(tp-pitch)*(1-Math.exp(-dt*9));aim();if(hold>0)hold-=dt;else if(mode){const q=1-Math.exp(-dt*k);cur.p.lerp(want.p,q);cur.t.lerp(want.t,q);cur.fov+=(want.fov-cur.fov)*q}
  shake*=Math.exp(-dt*5);const c=st.camera;c.position.copy(cur.p);if(shake>.002)c.position.add(v.set(Math.sin(t*47),Math.sin(t*53+1),0).multiplyScalar(shake));c.lookAt(cur.t);if(Math.abs(c.fov-cur.fov)>.01){c.fov=cur.fov;c.updateProjectionMatrix()}});return api}
export function walker(st,cam){const keys={};const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);addEventListener('keydown',e=>{if(!typing())keys[e.code]=true});addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
 let o=null;const vel=new T.Vector3,w=new T.Vector3;// how far inside a collider a point is; someone already inside may always walk out
 const inside=(x,z,c)=>c.r!=null?Math.hypot(x-c.x,z-c.z)<c.r+o.radius:x>c.x0-o.radius&&x<c.x1+o.radius&&z>c.z0-o.radius&&z<c.z1+o.radius,depth=(x,z,c)=>Math.hypot(x-(c.r!=null?c.x:(c.x0+c.x1)/2),z-(c.r!=null?c.z:(c.z0+c.z1)/2));
 const api={keys,others:()=>[],
  // box collider of an object as it stands now (its footprint on the floor); pad shrinks (-) or grows (+) it
  solid(obj,pad=0,on){const b=new T.Box3().setFromObject(obj);return{x0:b.min.x-pad,x1:b.max.x+pad,z0:b.min.z-pad,z1:b.max.z+pad,on}},
  // obj: character. bounds [x0,x1,z0,z1]. colliders: {x,z,r} or {x0,x1,z0,z1}, optional on(). ground(x,z)->y. onMove(). steep: highest step it may hop up.
  start(obj,{speed=2.4,bounds=[-9,9,-9,9],colliders=[],ground=()=>0,steep=.9,radius=.25}={}){o={obj,speed,bounds,colliders,ground,steep,radius,on:true};vel.set(0,0,0);return o},stop(){if(o)o.obj.walk(0);o=null},get active(){return o},goal:null,
  // Walk by itself to [x,z]; any key press takes over. Used for clicking on the ground.
  to(x,z,then){api.goal={x,z,then,t:0}}};
 st.tick(dt=>{if(!o)return;if(!o.on){o.obj.walk(0);return}const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);const p=o.obj.position;if(f||s){api.goal=null;w.set(s,0,-f).normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,cam.heading)}else if(api.goal){const g=api.goal;w.set(g.x-p.x,0,g.z-p.z);g.t+=dt;if(w.length()<.12||g.t>6){api.goal=null;g.then?.();/* arriving may have left the scene */if(!o||!o.on)return;w.set(0,0,0)}else w.normalize()}else w.set(0,0,0);
  vel.lerp(w.multiplyScalar(o.speed),1-Math.exp(-dt*9));const sp=vel.length();const free=(x,z)=>{if(x<o.bounds[0]||x>o.bounds[1]||z<o.bounds[2]||z>o.bounds[3])return false;if(o.ground(x,z)-p.y>o.steep)return false;for(const c of o.colliders.concat(api.others())){if(c.on&&!c.on())continue;if(inside(p.x,p.z,c)&&depth(x,z,c)>=depth(p.x,p.z,c))continue;if(c.r!=null?Math.hypot(x-c.x,z-c.z)<c.r+o.radius:x>c.x0-o.radius&&x<c.x1+o.radius&&z>c.z0-o.radius&&z<c.z1+o.radius)return false}return true};
  const nx=p.x+vel.x*dt,nz=p.z+vel.z*dt;if(free(nx,p.z))p.x=nx;if(free(p.x,nz))p.z=nz;const gy=o.ground(p.x,p.z);p.y+=(gy-p.y)*(1-Math.exp(-dt*14));if(sp>.15){const y=Math.atan2(vel.x,vel.z);let d=((y-o.obj.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;o.obj.rotation.y+=d*(1-Math.exp(-dt*11))}o.obj.walk(sp>.25?Math.min(1,sp/o.speed):0)});return api}
