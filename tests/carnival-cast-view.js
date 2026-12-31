import*as T from'three';import*as K from'../src/engine/kit.js';import{createStage}from'../src/engine/core.js';
import*as cast from'../src/rooms/carnival/cast.js';import{crowd}from'../src/rooms/carnival/crowd.js';import{beast,BEAST_COLOR}from'../src/rooms/carnival/beasts.js';
import{POSE_NAMES}from'../src/rooms/carnival/cast/rig.js';
document.body.style.margin=0;const el=document.body;const st=createStage(el,{fov:35,bloom:[.35,.5,.95],exposure:1,env:.4,far:80});const{scene,camera}=st;st.pause(true);scene.background=new T.Color('#0e1530');scene.fog=new T.Fog('#0e1530',9,38);
scene.add(new T.HemisphereLight('#5a6fb0','#5a3420',.7));const key=K.spot('#ffd9a0',30,[3,5,6],[0,.8,0],{angle:.7,d:30});scene.add(key);const rim=K.spot('#6fa0ff',42,[-4,5,-5],[0,1,0],{angle:.8,d:30,shadow:false});scene.add(rim);const warm=K.pointLight('#ff9a3c',4,14,[-3,2.4,3]);scene.add(warm);
const floor=K.mesh(new T.CircleGeometry(30,60),K.surf('wood','#6a4630',{repeat:[14,14]}),[0,0,0],{r:[-Math.PI/2,0,0]});scene.add(floor);
let cur=new T.Group;scene.add(cur);const cam=(p,t,f=35)=>{camera.fov=f;camera.updateProjectionMatrix();camera.position.set(...p);camera.lookAt(...t)};
let time=1;const list=[];const run=(s,dt=1/60)=>{for(let i=0;i<s/dt;i++){time+=dt;for(const o of list)o.update(dt,time)}st.render()};
const reset=()=>{scene.remove(cur);cur=new T.Group;scene.add(cur);list.length=0;floor.visible=true;scene.background.set('#0e1530');cur.name='cur'};const add=(o,x=0,y=0,z=0,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;cur.add(o);list.push(o);return o};
const count=o=>{let d=0,t=0;o.traverse(m=>{if(m.isMesh||m.isSprite){let v=true;for(let p=m;p;p=p.parent)if(!p.visible)v=false;if(!v)return;d++;const g=m.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)}});return{draws:d,tris:t|0}};
window.V={cast,T,K,st,run,cam,add,reset,count,scene,list,POSE_NAMES,crowd,beast,BEAST_COLOR,time:()=>time,floor,key,rim,warm,
 trio(w){reset();add(cast.performer(w),-.95,0,0,0);add(cast.performer(w),0,0,0,Math.PI/2);add(cast.performer(w),.95,0,0,Math.PI);cam([0,1.35,w==='A'?5.6:4.6],[0,w==='A'?1.2:.85,0],30);run(1)},
 close(w,m='happy',yaw=.0){reset();const p=add(cast.performer(w),0,0,0,yaw);p.mood(m);const y=w==='A'?1.45:1.2;cam([.12,y+.05,1.35],[0,y+.02,0],32);run(1.2);return p},
 poses(w,names,times=.9){reset();names.forEach((n,i)=>{const c=i%6,r=i/6|0;const p=add(cast.performer(w),(c-2.5)*1.35,0,-r*3.2,.0);p.rotation.y=.35;n==='walk'?p.walk(1):p.pose(n,{hold:true})});cam([0,3.3,8.4],[0,.95,-1.6],36);run(times)}};
