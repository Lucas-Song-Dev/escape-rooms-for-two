// Door 3. Ginger stands in a paper village lit by one lamp; Snowball carries that lamp round the outside of the door.
// shadow/sun.js holds the one rule both windows share, shadow/village.js is Ginger's side, shadow/door.js Snowball's, shadow/sleepers.js the three who cannot sleep.
import{T,K,jingle}from'./kit.js';import{sfx,tone,noise,musicBox}from'../../engine/audio.js';import{village}from'./shadow/village.js';import{door}from'./shadow/door.js';import{spotOf}from'./shadow/sun.js';
const NIL={i:0,p:[0,-60,0],t:[0,-70,0],d:9};// unused light: looks at nothing, so it draws nothing
const ENV={A:{bg:'#16265c',fog:['#22397c',.008],exposure:1,hemi:['#9fbcff','#5a4a7a',.75],key:{c:'#b8ccff',i:120,p:[-7,10,13],t:[0,-.5,0],angle:.75,pen:.9},rim:NIL,pts:[{c:'#ffb45a',i:0,d:9,p:[0,0,1.5]},{c:'#ffc070',i:9,d:9,p:[0,.3,1.7]},{c:'#8fb0ff',i:14,d:14,p:[7,2,6]}]},
 B:{bg:'#24367c',fog:['#3a52a0',.012],exposure:1,hemi:['#8fb0ff','#4a4a86',.62],key:{c:'#ffdba8',i:150,p:[0,27,0],t:[0,0,0],angle:.6,pen:.25,d:90},rim:NIL}};
export default{id:'shadow',env:role=>ENV[role],create(ctx){const A=ctx.role==='A',V=A?door(ctx):village(ctx);let snoreT=2,first=true,seen=-9;
 const api={group:V.group,pal:false,me:true,
  update(S,live){V.update(S,live)},
  enter(){const me=ctx.me;if(A){me.position.set(-1.6,-3.4,2.75);me.rotation.y=.35;ctx.cam.orbit([0,-.2,12.2],[0,-.2,0],{fov:45,yaw:.1,pitch:.06,par:.7}).snap();if(first&&ctx.st().h==null)ctx.say('Drag your lamp to any hook around the door, or click a hook.',6)}
   else{const s=ctx.s,k=Math.min(s.shade.length-1,ctx.st().k||0),d=s.shade[k][0]+3;const a=d*Math.PI/4;me.position.set(Math.sin(a)*3.9,0,-Math.cos(a)*3.9);
    // look across the square, past the tower, at whoever needs shade
    const t=spotOf(...s.shade[k]),yaw=Math.atan2(me.position.x-t[0],me.position.z-t[1]);me.rotation.y=yaw+Math.PI;ctx.walk.start(me,{speed:3,bounds:[-12,12,-12,12],colliders:[{x:0,z:0,r:.95},...V.cols]});// turn a little further when the clock tower would stand right in front of him
    const clear=(y,t)=>{for(const o of[0,.28,-.28,.5,-.5,.75]){const x=me.position.x+Math.sin(y+o)*5.6,z=me.position.z+Math.cos(y+o)*5.6,dx=t[0]-x,dz=t[1]-z,k=-(x*dx+z*dz)/(dx*dx+dz*dz);if(k<0||k>1||Math.hypot(x+dx*k,z+dz*k)>1.1)return y+o}return y};
    const cam=yaw0=>ctx.cam.follow(me,{dist:5.6,height:3.6,look:1.2,yaw0,pitch:.5,fov:54,clamp:p=>{const r=Math.hypot(p.x,p.z);if(r>12.4){p.x*=12.4/r;p.z*=12.4/r}p.y=Math.max(p.y,3)}});cam(clear(yaw,t)).snap();V.face=t=>{if(V.still)return;const y=clear(Math.atan2(me.position.x-t[0],me.position.z-t[1]),t);let d=y-ctx.cam.heading;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.35)cam(y)};// swing round to whatever the sleepwalker is up to now
    
    const q=ctx.partner;if(q.here&&q.data?.a!=null){V.fed=true;V.feed(q.data)}else V.fed=false;V.snap();if(first)ctx.say('W A S D to walk, drag to look around.',5);V.intro()}first=false},
  leave(){V.hush?.();ctx.walk.stop();V.free=V.still=false},
  pose(d){if(!A&&d.a!=null){V.fed=true;seen=ctx.stage.time;V.feed(d)}},
  tick(dt,t){if(A){const q=V.read;ctx.share({a:+q.a.toFixed(2),l:+q.l.toFixed(2),m:+q.m.toFixed(2)});const k=ctx.session.solved('shadow')?5:ctx.st().k||0;if(k&&(snoreT-=dt)<0){snoreT=3.6;V.snore(k>4?.1:.07)}}
   else{const st=ctx.st();if(V.fed&&!ctx.partner.here&&t-seen>1.2){V.fed=false;if(st.h!=null)V.feed({a:st.h,l:st.l,m:1})}
    const me=ctx.me,w=V.target().parent?V.target().getWorldPosition(new T.Vector3):null;if(w&&!V.still){const y=Math.atan2(w.x-me.position.x,w.z-me.position.z)-me.rotation.y;me.look(Math.atan2(Math.sin(y),Math.cos(y))*.7,0)}}V.tick(dt,t)},
  onLand(){},
  solved(live){const S=ctx.sec;if(A){V.finish();musicBox([72,76,79,84,79,76,72],{tempo:.34,g:.07});setTimeout(()=>{if(ctx.place()!=='shadow')return;const g=ctx.ginger;V.free=true;V.group.add(g);g.scale.setScalar(1);g.position.set(0,-.95,.5);g.hop(1.6);g.mood('proud');
     const mg=ctx.items.model('magnifying glass'),ck=ctx.items.model('tiny clock');mg.position.set(-.42,1.15,.25);ck.position.set(.42,1.12,.25);mg.scale.setScalar(.8);ck.scale.setScalar(.6);g.add(mg,ck);const x0=ctx.me.position.x,y0=ctx.me.position.y;
     ctx.stage.tween(S(1.3),(e,x)=>{g.position.set(1.5*e,-.95+(-2.45)*x*x+Math.sin(x*Math.PI)*1.2,.5+2.2*e);g.rotation.y=-.35*e}).then(()=>{g.wave();ctx.me.hop(1.6);ctx.me.wave();ctx.me.mood('proud');sfx.pick()});ctx.me.rotation.y=.8;ctx.stage.tween(S(1),e=>{ctx.me.position.x=x0+(-.6-x0)*e;ctx.me.position.y=y0+(Math.abs(Math.sin(e*9))*.2)*(1-e)});setTimeout(()=>{if(g.parent===V.group)g.remove(mg,ck);else g.remove(mg,ck)},S(6)*1000)},S(1.3)*1000);return 7}
   V.sleepAll();musicBox([72,76,79,84,79,76,72,67,72],{tempo:.36,g:.08});for(let i=0;i<4;i++)setTimeout(()=>sfx.bell(392,.12),i*S(.9)*1000);const me=ctx.me;ctx.walk.stop();me.position.set(1.5,0,1.7);
   const yaw=Math.atan2(me.position.x,me.position.z);me.rotation.y=yaw;me.look(0,0);V.still=true;ctx.cam.orbit([me.position.x+Math.sin(yaw)*5,2.35,me.position.z+Math.cos(yaw)*5],[.5,1.75,.55],{yaw:.15,pitch:.08,fov:54,ease:5}).snap();const mg=ctx.items.model('magnifying glass'),ck=ctx.items.model('tiny clock');const lx=Math.cos(yaw)*.95,lz=-Math.sin(yaw)*.95;mg.position.set(me.position.x-lx,.2,me.position.z-lz);ck.position.set(me.position.x+lx,.2,me.position.z+lz);const hg=[mg,ck].map(o=>{o.scale.setScalar(.01);o.add(K.halo('#ffdf8a',1.8,[0,0,-.1],.5));V.group.add(o);return o});ctx.stage.tween(S(1.4),(e)=>{hg.forEach((o,i)=>{o.scale.setScalar(.05+.9*e);o.position.y=.3+1.15*e;o.rotation.y=yaw+e*12.566})},{delay:S(1)}).then(()=>{me.hop(1.7);me.mood('wow');me.wave();sfx.pick()});setTimeout(()=>hg.forEach(o=>o.removeFromParent()),S(6.6)*1000);return 7}};
 return api}};
