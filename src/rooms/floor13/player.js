// First-person body: WASD + mouse look (pointer lock, or dragging when lock is refused), torch with a visible beam, close-ups.
import*as T from'three';import*as K from'../../engine/kit.js';import{sfx,noise,tone}from'../../engine/audio.js';
export function createPlayer(stage,hud){const el=stage.r.domElement,cam=stage.camera,keys={},p=new T.Vector3,vel=new T.Vector3;let yaw=0,pit=0,bob=0,close=null,drag=false,shake=0,roll=0;{const f=el.setPointerCapture.bind(el);el.setPointerCapture=i=>{try{f(i)}catch{}}} // throws while the pointer is locked
 stage.useCenter(true);hud.walk(true);cam.rotation.order='YXZ';
 const cp=new T.Vector3,cq=new T.Quaternion;
 const P={pos:p,keys,vel,enabled:true,canMove:true,speed:2.3,run:1.55,radius:.27,height:1.62,eye:1.62,floor:'carpet',colliders:[],bounds:null,moving:0,crouch:false,canCrouch:false,onStep:null,onKey:null,lean:new T.Vector3,
  get yaw(){return yaw},get pitch(){return pit},look(y,q=0){yaw=y;pit=q},set(x,y,z,yw,pt=0){p.set(x,y,z);vel.set(0,0,0);if(yw!=null){yaw=yw;pit=pt}cp.copy(p);cp.y+=P.eye},shake(v){shake=Math.max(shake,v)},roll(v){roll=v},
  get close(){return!!close},
  // Close-up: camera flies to pos p looking at t, mouse cursor is free. Esc, right click or walking keys leave it.
  focus(pp,tt,{onExit,label='Step back'}={}){close={p:pp.clone(),q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(pp,tt,new T.Vector3(0,1,0))),onExit};stage.useCenter(false);hud.walk(false);if(document.pointerLockElement)document.exitPointerLock();back.style.display='block';document.body.classList.add('f13close');back.textContent=label},
  unfocus(){if(!close)return;const f=close.onExit;close=null;document.body.classList.remove('f13close');stage.useCenter(true);hud.walk(true);back.style.display='none';f?.();P.lock()},
  lock(){if(!close&&P.enabled&&!hud.open&&document.pointerLockElement!==el)try{el.requestPointerLock()?.catch?.(()=>{})}catch{}}};
 const back=document.createElement('button');back.id='f13back';back.style.cssText='position:absolute;left:50%;bottom:112px;transform:translateX(-50%);display:none;background:var(--pane)';back.onclick=()=>P.unfocus();hud.$.stat.parentElement.append(back);
 const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)&&document.activeElement.type!=='range';
 addEventListener('keydown',e=>{if(typing()||hud.open)return;if(!e.repeat)P.onKey?.(e.code,e);keys[e.code]=true;if(close&&!e.repeat&&/^(KeyW|KeyA|KeyS|KeyD|Escape)$/.test(e.code))P.unfocus()});
 addEventListener('keyup',e=>keys[e.code]=false);const clear=()=>{for(const k in keys)keys[k]=false};addEventListener('blur',clear);
 el.addEventListener('contextmenu',e=>{e.preventDefault();P.unfocus()});
 el.addEventListener('pointerdown',()=>{drag=!!stage.hit()?.h.drag;look=!drag;if(!drag)P.lock()});addEventListener('pointerup',()=>drag=look=false);
 // Locked: the mouse turns you. Not locked: dragging does, even past the edge of the window. Where the browser refuses the lock, plain movement does,
 // and resting the mouse at the left or right edge keeps turning, so the view can never run out of room.
 let look=false,ever=false,refused=false,skip=true,mx=-1,my=-1;const note=document.createElement('div');note.style.cssText='position:absolute;left:50%;top:64px;transform:translateX(-50%);background:var(--pane);padding:6px 16px;border-radius:99px;font-size:16px;pointer-events:none;display:none';note.textContent='Click to look around';back.after(note);
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===el){ever=true;refused=false}skip=true});document.addEventListener('pointerlockerror',()=>{if(!ever)refused=true});document.documentElement.addEventListener('mouseleave',()=>{mx=-1;skip=true});
 stage.tick(dt=>{const loose=P.enabled&&!close&&!hud.open&&document.pointerLockElement!==el;note.style.display=loose&&!refused&&!look?'block':'none';if(!loose||!refused||mx<0||drag||look||my<56||my>innerHeight-110)return;const e=innerWidth*.07,k=mx<e?1-mx/e:mx>innerWidth-e?-(1-(innerWidth-mx)/e):0;yaw+=k*1.7*dt});
 addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(skip){skip=false;if(document.pointerLockElement!==el&&!look)return}if(!P.enabled||close||drag||hud.open)return;const locked=document.pointerLockElement===el;if(locked||look||refused&&e.target===el){const dx=Math.max(-160,Math.min(160,e.movementX)),dy=Math.max(-160,Math.min(160,e.movementY));yaw-=dx*.0021;pit=T.MathUtils.clamp(pit-dy*.0021,-1.35,1.35)}});
 // How deep (x,z) is inside something solid. You may always move to a spot that is no deeper than where you are, so nothing can trap you.
 const deep=(x,z)=>{const r=P.radius,b=P.bounds;let d=b?Math.max(0,b.x0+r-x,x-b.x1+r,b.z0+r-z,z-b.z1+r):0;for(const c of P.colliders)if(c.on?.()??true)d=Math.max(d,Math.min(x-c.x0+r,c.x1+r-x,z-c.z0+r,c.z1+r-z));return d};
 const free=(x,z)=>{const d=deep(x,z);return d<=0||d<=deep(p.x,p.z)};
 // --- torch
 const tg=new T.Group;stage.scene.add(tg);const L=new T.SpotLight('#ffe6bd',40,18,.46,.55,1.35);L.castShadow=true;L.shadow.mapSize.set(1024,1024);L.shadow.camera.near=.12;L.shadow.bias=-.0012;L.shadow.normalBias=.02;L.target.position.set(0,0,-1);tg.add(L,L.target);
 const beam=K.beam({len:7,r:3.1,color:'#ffdca6',opacity:.05});beam.material.fragmentShader=beam.material.fragmentShader.replace('pow(1.-y,1.4)','pow(clamp(1.-y,0.,1.),1.4)');beam.rotation.x=Math.PI/2;beam.raycast=()=>{};tg.add(beam);
 // weak fill so that what is close is never pure black
 const fill=new T.PointLight('#b9a38c',1.1,6,1.5);fill.position.set(0,.15,0);stage.camera.add(fill);P.fill=fill;
 const N=260,pos=new Float32Array(N*3);for(let i=0;i<N*3;i++)pos[i]=Math.random();const dg=new T.BufferGeometry;dg.setAttribute('position',new T.BufferAttribute(pos,3));
 const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},c:{value:new T.Vector3},o:{value:new T.Vector3},d:{value:new T.Vector3(0,0,-1)},on:{value:1},px:{value:1}},vertexShader:'uniform float t,on,px;uniform vec3 c,o,d;varying float a;void main(){vec3 s=vec3(7.,4.,7.);vec3 q=position*s+vec3(sin(t*.21+position.y*30.)*.3,-t*.03,cos(t*.17+position.x*30.)*.3);q=mod(q-c,s)-s*.5+c;vec3 v=q-o;float l=length(v);float k=smoothstep(.86,.97,dot(v/l,d));a=k*on*smoothstep(6.,1.,l)*smoothstep(.25,.7,l);vec4 m=viewMatrix*vec4(q,1.);gl_PointSize=px*min(5.,6./max(.4,-m.z));gl_Position=projectionMatrix*m;}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.86,.62,a*.5*smoothstep(.5,.0,r));}'});
 const dust=new T.Points(dg,dm);dust.frustumCulled=false;dust.raycast=()=>{};stage.scene.add(dust);
 const torch={light:L,group:tg,on:true,power:1,want:1,set(v){if(torch.on!==v)noise({d:.03,f:2400,g:.08});torch.on=v}};P.torch=torch;
 const tq=new T.Quaternion,off=new T.Vector3,dir=new T.Vector3;
 stage.tick((dt,t)=>{const k=!P.enabled||!P.canMove||close||hud.open?0:1;const f=((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0))*k,s=((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0))*k;P.crouch=P.canCrouch&&!!(keys.KeyC||keys.ControlLeft);const run=(keys.ShiftLeft||keys.ShiftRight)&&f>0?P.run:1;const v=new T.Vector3;if(f||s)v.set(s,0,-f).normalize().applyAxisAngle(new T.Vector3(0,1,0),yaw).multiplyScalar(P.speed*run*(P.crouch?.45:1));vel.lerp(v,1-Math.exp(-dt*(f||s?9:12)));
  const nx=p.x+vel.x*dt,nz=p.z+vel.z*dt;if(free(nx,p.z))p.x=nx;else vel.x=0;if(free(p.x,nz))p.z=nz;else vel.z=0;const sp=P.moving=Math.hypot(vel.x,vel.z),ob=bob;bob+=sp*dt*2.15;if(Math.floor(ob/Math.PI)!==Math.floor(bob/Math.PI)&&sp>.4){if(P.onStep)P.onStep();else sfx.step(P.floor)}
  P.eye+=((P.crouch?.85:P.height)-P.eye)*(1-Math.exp(-dt*9));const a=Math.min(1,sp/2);
  if(close){const e=1-Math.exp(-dt*7);cp.lerp(close.p,e);cam.position.copy(cp);const q=close.q.clone();if(Math.abs(stage.pointer.x)<=1)q.multiply(new T.Quaternion().setFromEuler(new T.Euler(stage.pointer.y*.025,-stage.pointer.x*.035,0)));cam.quaternion.slerp(q,e)}
  else{cp.set(p.x,p.y+P.eye+Math.sin(bob*2)*.021*a,p.z);if(cam.position.distanceTo(cp)<1.2)cam.position.lerp(cp,1-Math.exp(-dt*26));else cam.position.copy(cp);cam.rotation.set(pit,yaw,Math.sin(bob)*.0045*a+roll,'YXZ')}
  if(shake>0){shake=Math.max(0,shake-dt*1.6);const q=shake*shake*.05;cam.position.x+=Math.sin(t*47)*q;cam.position.y+=Math.sin(t*61)*q;cam.rotation.z+=Math.sin(t*39)*q*.6}
  tq.slerp(cam.quaternion,1-Math.exp(-dt*11));off.set(.17,-.19,.02).applyQuaternion(cam.quaternion);tg.position.copy(cam.position).add(off);tg.quaternion.copy(tq);torch.power+=((torch.on?torch.want:0)-torch.power)*(1-Math.exp(-dt*22));L.intensity=40*torch.power;beam.material.uniforms.o.value=.05*torch.power;beam.visible=torch.power>.02&&!close;
  dir.set(0,0,-1).applyQuaternion(tq);dm.uniforms.t.value=t;dm.uniforms.c.value.copy(cam.position);dm.uniforms.o.value.copy(tg.position);dm.uniforms.d.value.copy(dir);dm.uniforms.on.value=torch.power;dm.uniforms.px.value=innerHeight/720*stage.quality});
 return P}
