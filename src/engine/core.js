// Shared three.js stage: renderer, post effects, picking, controls, tweens and automatic quality.
import*as T from'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';
import{RenderPass}from'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';
import{ShaderPass}from'three/addons/postprocessing/ShaderPass.js';
import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';
import{createInteract}from'./interact.js';
const Grade={uniforms:{tDiffuse:{value:null},t:{value:0},grain:{value:.05},vig:{value:.9},tint:{value:new T.Color(1,1,1)},sat:{value:1},glitch:{value:0},fade:{value:0},ca:{value:.0008}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,grain,vig,sat,glitch,fade,ca;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 p=u;if(glitch>0.){float b=floor(p.y*24.);p.x+=(h(vec2(b,floor(t*18.)))-.5)*.12*glitch*step(.6,h(vec2(b,floor(t*9.))));}vec2 d=(p-.5);float k=ca+glitch*.01;vec3 c=vec3(texture2D(tDiffuse,p+d*k*4.).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p-d*k*4.).b);
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat)*tint;c+=(h(u*vec2(1920.,1080.)+fract(t)*91.)-.5)*grain;c*=1.-smoothstep(.35,.95,length(d)*1.15)*vig;gl_FragColor=vec4(c*(1.-fade),1.);}`};
export const ease={io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out:x=>1-Math.pow(1-x,3),back:x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),lin:x=>x};
export function createStage(el,{fov=55,bloom=[.5,.6,.85],exposure=1,env=.35,near=.05,far=120}={}){
 const r=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=exposure;el.appendChild(r.domElement);
 const scene=new T.Scene,camera=new T.PerspectiveCamera(fov,1,near,far);scene.add(camera);
 const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment,.04).texture;scene.environmentIntensity=env;
 const rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4});const comp=new EffectComposer(r,rt);comp.addPass(new RenderPass(scene,camera));const bp=new UnrealBloomPass(new T.Vector2(8,8),...bloom);comp.addPass(bp);comp.addPass(new OutputPass);const grade=new ShaderPass(Grade);comp.addPass(grade);
 let q=Math.min(devicePixelRatio||1,1.5),slow=0,fast=0,paused=false;const auto=!/[?&#]q=fixed/.test(location.href);
 const size=()=>{const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();r.setPixelRatio(q);r.setSize(w,h);comp.setPixelRatio(q);comp.setSize(w,h)};addEventListener('resize',size);size();
 const ticks=new Set,tweens=new Set;let last=performance.now(),time=0,fps=60;
 const st={T,r,scene,camera,grade:grade.uniforms,bloom:bp,get time(){return time},get fps(){return fps},get quality(){return q},
  tick(f){ticks.add(f);return()=>ticks.delete(f)},
  tween(d,f,{e=ease.io,delay=0}={}){return new Promise(res=>{const w={t:-delay,d,f,e,res};tweens.add(w)})},
  move(o,to,d=.6,opt){const a={};for(const k in to)a[k]=o[k];return st.tween(d,x=>{for(const k in to)o[k]=a[k]+(to[k]-a[k])*x},opt)},
  after:(d,f)=>st.tween(d,()=>{}).then(f),render(){comp.render()},pause(v){paused=v},get paused(){return paused},
  // Compile every material under obj in the background, so its first frame does not freeze the page. Resolves when ready (or after max seconds). Call before showing it.
  warm(obj=scene,max=60){const o=r.getRenderTarget();r.setRenderTarget(rt);let p;try{p=r.compileAsync(obj,camera,obj===scene?null:scene)}catch(e){console.warn(e);p=Promise.resolve()}finally{r.setRenderTarget(o)}return Promise.race([p,new Promise(f=>setTimeout(f,max*1000))])}};
 function frame(now){requestAnimationFrame(frame);let dt=(now-last)/1000;last=now;if(paused)return;fps+=(1/Math.max(dt,.001)-fps)*.05;
  if(auto&&document.visibilityState==='visible'&&dt<.5){if(dt>1/42)slow++,fast=0;else{fast++;slow=Math.max(0,slow-.5)}if(slow>60&&q>.6){q=Math.max(.6,q-.2);slow=0;size();if(q<.9){r.shadowMap.autoUpdate=true;bp.strength*=.95}}}
  dt=Math.max(0,Math.min(dt,.05));time+=dt;for(const w of[...tweens]){w.t+=dt;if(w.t<0)continue;const x=Math.min(1,w.t/w.d);w.f(w.e(x),x);if(x>=1){tweens.delete(w);w.res()}}for(const f of ticks)f(dt,time);grade.uniforms.t.value=time;comp.render(dt)}
 requestAnimationFrame(frame);
 // --- picking: register(obj,{label,cursor,on,enabled,far}) ---
 const hot=[],ray=new T.Raycaster,m=new T.Vector2(9,9);let over=null,center=false;st.pointer=m;st.hot=hot;
 st.register=(obj,o)=>{const h={obj,...o};hot.push(h);obj.traverse(c=>c.userData.hot=h);return h};
 st.unregister=h=>{const i=hot.indexOf(h);if(i>=0)hot.splice(i,1);h.obj.traverse(c=>{if(c.userData.hot===h)c.userData.hot=null});if(over===h)over=null};
 st.hit=(ev)=>{ray.setFromCamera(center?new T.Vector2(0,0):m,camera);const hs=ray.intersectObjects(scene.children,true);for(const x of hs){let o=x.object,vis=true;for(let p=o;p;p=p.parent)if(!p.visible)vis=false;if(!vis||o.userData.ghost||o.isPoints||o.isLine||o.isSprite&&!o.userData.hot)continue;const h=o.userData.hot;if(h&&(h.enabled?.()??true)&&x.distance<(h.far??99))return{h,x};if(!o.material||o.material.opacity>.5||!o.material.transparent)return null}return null};
 st.useCenter=v=>center=v;Object.defineProperty(st,'centered',{get:()=>center});st.onHover=null;st.interact=createInteract(st);
 st.tick(()=>{const x=st.hit();const h=x?.h||null;if(h!==over){over=h;st.interact.hover(h);r.domElement.style.cursor=h&&!center?(h.cursor||'pointer'):'';st.onHover?.(h?(typeof h.label==='function'?h.label():h.label):'',h)}});
 const setM=e=>{m.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)};let down=null,drag=null;
 r.domElement.addEventListener('pointermove',e=>{setM(e);if(!e.buttons&&!center){if(drag){drag.h.drop?.();drag=null}down=null}if(drag){drag.h.drag?.(e.movementX,e.movementY,e);return}st.onMove?.(e,down)});
 r.domElement.addEventListener('pointerdown',e=>{if(!center)setM(e);const x=st.hit();down={x:e.clientX,y:e.clientY,t:performance.now(),hit:x};if(x?.h.drag){drag={h:x.h};r.domElement.setPointerCapture?.(e.pointerId)}x?.h.down?.(x.x)});
 addEventListener('blur',()=>{if(drag){drag.h.drop?.();drag=null}down=null});st.pressed=()=>!!down;
 addEventListener('pointerup',e=>{const d=down;down=null;if(drag){drag.h.drop?.();drag=null}d?.hit?.h.up?.();if(!d)return;if(center||Math.hypot(e.clientX-d.x,e.clientY-d.y)<7){if(e.target!==r.domElement&&!center)return;if(d.hit){if(st.interact.gate(d.hit))d.hit.h.on?.(d.hit.x)}else st.onEmpty?.()}});
 // Screen position of every usable object, for keyboard help and automated play
 st.list=()=>hot.filter(h=>h.enabled?.()??true).map(h=>{const b=new T.Box3().setFromObject(h.obj),c=b.getCenter(new T.Vector3),d=c.distanceTo(camera.position),p=c.clone().project(camera);return{label:typeof h.label==='function'?h.label():h.label,x:Math.round((p.x+1)/2*innerWidth),y:Math.round((1-p.y)/2*innerHeight),visible:p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1,d:+d.toFixed(2),drag:!!h.drag}});
 return st}
// Click-room camera: gentle parallax, drag to look around, focus(view) to fly close to something.
export function clickCamera(st,home,{yaw=.5,pitch=.25}={}){const T=st.T,cur={p:home.p.clone(),t:home.t.clone()};let base={p:home.p.clone(),t:home.t.clone()},dy=0,dp=0,ty=0,tp=0,focused=false;const lim=()=>focused?.12:1;
 st.onMove=(e,down)=>{if(down&&!down.hit?.h.drag){ty=T.MathUtils.clamp(ty+e.movementX*.0022,-yaw*lim(),yaw*lim());tp=T.MathUtils.clamp(tp+e.movementY*.0018,-pitch*lim(),pitch*lim())}};
 st.tick(dt=>{const k=1-Math.exp(-dt*4);cur.p.lerp(base.p,k);cur.t.lerp(base.t,k);dy+=(ty-dy)*k*2;dp+=(tp-dp)*k*2;const v=cur.t.clone().sub(cur.p);const s=new T.Spherical().setFromVector3(v);s.theta+=dy-(Math.abs(st.pointer.x)<=1?st.pointer.x*.05:0);s.phi=T.MathUtils.clamp(s.phi+dp*-1-(Math.abs(st.pointer.y)<=1?st.pointer.y*.03:0),.1,3.04);st.camera.position.copy(cur.p);st.camera.lookAt(cur.p.clone().add(new T.Vector3().setFromSpherical(s)))});
 return{get focused(){return focused},focus(p,t){base={p:p.clone(),t:t.clone()};ty=tp=0;focused=true},home(){base={p:home.p.clone(),t:home.t.clone()};ty=tp=0;focused=false},setHome(h){home=h;this.home()},snap(){cur.p.copy(base.p);cur.t.copy(base.t)}}}
// First-person walking: WASD + mouse (pointer lock, or drag when lock is refused). colliders: [{x0,x1,z0,z1,on?}]
export function walkCamera(st,{pos,yaw=0,height=1.65,speed=2.6,radius=.28,colliders=[],step='wood',onStep}){const T=st.T,keys={},p=pos.clone();let y=yaw,pi=0,bob=0,vel=new T.Vector3,enabled=true,run=1;const el=st.r.domElement;st.useCenter(true);
 const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
 addEventListener('keydown',e=>{if(!typing())keys[e.code]=true});addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
 el.addEventListener('click',()=>{if(enabled&&document.pointerLockElement!==el)try{el.requestPointerLock()?.catch?.(()=>{})}catch{}});
 addEventListener('mousemove',e=>{if(!enabled)return;const locked=document.pointerLockElement===el;if(locked||(e.buttons&1&&e.target===el)){y-=e.movementX*.0022;pi=T.MathUtils.clamp(pi-e.movementY*.0022,-1.35,1.35)}});
 const free=(x,z)=>!colliders.some(c=>(c.on?.()??true)&&x>c.x0-radius&&x<c.x1+radius&&z>c.z0-radius&&z<c.z1+radius);
 const api={pos:p,keys,colliders,get yaw(){return y},get pitch(){return pi},set(v,yw){p.copy(v);if(yw!=null){y=yw;pi=0}},look(yw,pt=0){y=yw;pi=pt},set enabled(v){enabled=v;if(!v)document.exitPointerLock?.()},get enabled(){return enabled},set run(v){run=v},moving:0,height};
 st.tick(dt=>{const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);const v=new T.Vector3;if(enabled&&(f||s)){v.set(s,0,-f).normalize().applyAxisAngle(new T.Vector3(0,1,0),y).multiplyScalar(speed*run)}vel.lerp(v,1-Math.exp(-dt*11));
  const nx=p.x+vel.x*dt,nz=p.z+vel.z*dt;if(free(nx,p.z))p.x=nx;if(free(p.x,nz))p.z=nz;const sp=vel.length();api.moving=sp;const ob=bob;bob+=sp*dt*2.3;if(Math.floor(ob/Math.PI)!==Math.floor(bob/Math.PI)&&sp>.4)onStep?.();
  st.camera.position.set(p.x,(p.y||0)+api.height+Math.sin(bob*2)*.022*Math.min(1,sp/2),p.z);st.camera.rotation.set(pi,y,Math.sin(bob)*.004*Math.min(1,sp/2),'YXZ')});
 return api}
