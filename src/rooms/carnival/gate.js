// THE STAGE DOOR: a gate with a huge obedient mouth. Lefty reads the letters in it and shouts a word; Righty turns the punched ticket and feeds it in.
// Letters and crumbs are built only in Lefty's window, holes and bite only in Righty's.
import{T,K,C,m,once,bake,ghost,fuse,bulbs,along,swag,festoon,sign,stripes,letters,curtain,wetGround,sky,mist,FONT}from'./kit.js';import{sfx,mech,crowd as snd,fanfare,tone,noise}from'./snd.js';
const PI=Math.PI,{sin,cos,abs}=Math,{lerp,clamp,smoothstep:ss}=T.MathUtils,V=(x,y,z)=>new T.Vector3(x,y,z);
const MY=2.35,PT=.5,CELL=.26,TS=CELL*4+.32,ACT=1.35;// mouth centre height, tile pitch, ticket cell and size, length of an obeyed word
const env=()=>({bg:'#0a0b22',fog:['#1a1536',.016],exposure:1,hemi:['#a9a4ff','#4a2a30',.4],key:{c:'#ffd6a0',i:52,p:[3.5,8,9],t:[0,1.8,0],angle:.5,pen:.8,d:40},rim:{c:'#8a7bff',i:60,p:[-7,6,3],t:[0,1.5,.5],angle:.6,pen:.8,d:30},pts:[{c:'#ffb35a',i:3.5,d:7,p:[0,MY,1.7]},{c:'#ffc58a',i:4.5,d:8,p:[-3.4,3.6,3]},{c:'#ffc58a',i:4.5,d:8,p:[3.4,3.6,3]},{c:'#ff9a4a',i:0,d:9,p:[0,3,-2.2]}]});
// ---- pictures
const letterTex=(ch,on)=>once('gate-l'+ch+on,()=>K.canvas(160,160,(g,w,h)=>{g.fillStyle=on?'#ffc65a':'#2b0d24';g.fillRect(0,0,w,h);g.strokeStyle=on?'#fff0c0':'#8a4a34';g.lineWidth=7;g.strokeRect(6,6,w-12,h-12);g.font=`${FONT.weight} 122px ${FONT.title}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=on?'#3a0f12':'#ffe0a0';g.fillText(ch,w/2,h*.54)}));
const blurTex=()=>once('gate-blur',()=>K.canvas(160,160,(g,w,h)=>{g.fillStyle='#2b0d24';g.fillRect(0,0,w,h);const q=g.createRadialGradient(w/2,h/2,4,w/2,h/2,78);q.addColorStop(0,'#c98a4c');q.addColorStop(.55,'#7a4032');q.addColorStop(1,'#2b0d24');g.fillStyle=q;g.fillRect(0,0,w,h)}));
const lampTex=(label,v)=>once('gate-v'+label+v,()=>K.canvas(256,300,(g,w,h)=>{g.fillStyle=v===1?'#1f7a3a':v===0?'#a3201c':'#241628';g.fillRect(0,0,w,h);g.strokeStyle='#d9a24a';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);g.save();g.translate(0,h*.66);letters(g,w,h*.3,label,{color:'#ffe2a0',edge:'#0000',shade:'#0008',size:62,maxW:.84});g.restore();g.lineWidth=26;g.lineCap=g.lineJoin='round';g.strokeStyle=v==null?'#4a3450':'#fff0c8';g.beginPath();if(v===1){g.moveTo(74,104);g.lineTo(114,146);g.lineTo(186,58)}else if(v===0){g.moveTo(80,54);g.lineTo(176,150);g.moveTo(176,54);g.lineTo(80,150)}else{g.moveTo(104,102);g.lineTo(152,102)}g.stroke()}));
// the ticket outline, seen from the front, with the bite taken out of corner 0..3 (clockwise from top left)
function outline(bite,holes){const h=TS/2,B=.27,P=[],cs=[[-1,1],[1,1],[1,-1],[-1,-1]];cs.forEach(([x,y],i)=>{if(i!==bite){P.push([x*h,y*h]);return}// walk clockwise round the corner
  const a=i%2?[x*(h-B),y*h]:[x*h,y*(h-B)],b=i%2?[x*h,y*(h-B)]:[x*(h-B),y*h];for(let k=0;k<=24;k++){const f=k/24,d=.02+.055*abs(sin(f*3*PI))+.03*sin(f*PI);P.push([lerp(a[0],b[0],f)-x*d,lerp(a[1],b[1],f)-y*d])}});
 const s=new T.Shape(P.map(p=>new T.Vector2(...p)));for(const[r,c]of holes||[]){const q=new T.Path;q.absarc((c-1.5)*CELL,(1.5-r)*CELL,.098,0,PI*2,true);s.holes.push(q)}return s}
function makeTicket(G){const g=new T.Group,t=K.canvas(512,512,(q,w)=>{const u=w/TS;q.fillStyle='#ead6a6';q.fillRect(0,0,w,w);const r=K.rand(6);for(let i=0;i<160;i++){q.globalAlpha=.06;q.fillStyle=r()>.5?'#7a4a20':'#fff';q.beginPath();q.arc(r()*w,r()*w,r()*34,0,7);q.fill()}q.globalAlpha=1;q.strokeStyle='#b3261e';q.lineWidth=7;q.strokeRect(.075*u,.075*u,w-.15*u,w-.15*u);q.strokeStyle='#c98a5a';q.lineWidth=3;for(let i=0;i<5;i++){const p=(.16+i*CELL)*u;q.beginPath();q.moveTo(p,.16*u);q.lineTo(p,w-.16*u);q.moveTo(.16*u,p);q.lineTo(w-.16*u,p);q.stroke()}q.strokeStyle='#7a2018';q.lineWidth=8;for(const[y,x]of G.holes){q.beginPath();q.arc((.16+(x+.5)*CELL)*u,(.16+(y+.5)*CELL)*u,.108*u,0,7);q.stroke()}});
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/TS,1/TS);t.offset.set(.5,.5);const card=new T.Mesh(new T.ExtrudeGeometry(outline(G.bite,G.holes),{depth:.02,bevelEnabled:false,curveSegments:22}),K.mat({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.2,roughness:.9,color:'#9a9a9a',envMapIntensity:.3})),back=new T.Mesh(new T.ShapeGeometry(outline(G.bite)),new T.MeshBasicMaterial({color:'#0a0610',side:T.DoubleSide,fog:false}));back.position.z=-.012;card.castShadow=true;g.add(card,back);return g}
// ---- what the gate does when it is told to: f(F, e = 0..1..0, p = 0..1) and its noise
const W=(n,s)=>({n,s}),tn=(f,o)=>tone(f,o),OB={
 HONK:W((F,e,p)=>{const q=abs(sin(p*PI*2));F.jaw=.4*q;F.sy=1-.1*q;F.sx=1+.1*q},()=>[0,.65].forEach(t=>{tn(210,{t,d:.4,g:.14,type:'sawtooth',to:180});tn(318,{t,d:.4,g:.07,type:'square',to:270})})),
 OINK:W((F,e,p)=>{F.nose=1+.7*abs(sin(p*PI*3));F.lid=.5*e},()=>[0,.4,.8].forEach(t=>{tn(190,{t,d:.16,g:.13,type:'sawtooth',to:420});noise({t,d:.14,f:700,g:.12,q:3})})),
 MOON:W((F,e)=>{F.sx=F.sy=1+.16*e;F.glow=e},()=>tn(220,{d:1.2,g:.1,to:440,type:'triangle',a:.3})),
 BOOM:W((F,e,p)=>{F.shake=1-p;F.jaw=.4*e;F.lamp=p},()=>{tn(70,{d:.9,g:.35,to:34,type:'triangle'});noise({d:.7,f:300,g:.3});tn(1900,{t:.85,d:.1,g:.06})}),
 TOOT:W((F,e)=>{F.x=-.12*e;F.rz=.08*e;F.steam=e},()=>[0,.5].forEach(t=>tn(740,{t,d:.36,g:.09,type:'square',vib:9}))),
 WINK:W((F,e)=>{F.lidL=1.2*e;F.rz=-.12*e},()=>{tn(1300,{t:.35,d:.2,g:.09,to:1900,type:'triangle'})}),
 YELP:W((F,e,p)=>{F.y=.2*e;F.look=sin(p*PI*4);F.jaw=.3*e},()=>tn(500,{d:.35,g:.14,to:1200,type:'triangle'})),
 GASP:W((F,e)=>{F.jaw=.5*e;F.wide=e;F.sy=1+.08*e},()=>snd.gasp(.2)),
 CLAP:W((F,e,p)=>{F.jaw=.4*abs(sin(p*PI*3))},()=>[.2,.6,1].forEach(t=>noise({t,d:.09,f:1100,g:.28,q:1}))),
 JUMP:W((F,e,p)=>{F.y=.4*abs(sin(p*PI*2));F.rz=.05*sin(p*PI*4)},()=>{mech.boing();tn(90,{t:.65,d:.2,g:.2,to:50});tn(90,{t:1.25,d:.2,g:.2,to:50})}),
 DUCK:W((F,e)=>{F.sy=1-.42*e;F.y=-.5*e;F.sx=1+.1*e},()=>{tn(500,{d:.4,g:.12,to:130,type:'triangle'});noise({t:.4,d:.6,f:900,to:2200,g:.06})}),
 SPIN:W((F,e,p)=>{F.rz=-ss(p,0,1)*PI*4;F.wide=e},()=>noise({d:1.2,f:400,to:1900,g:.13,a:.2})),
 HOWL:W((F,e)=>{F.rz=.3*e;F.jaw=.45*e;F.lid=.6*e},()=>{tn(300,{d:.9,g:.11,to:560,a:.2,vib:5,type:'triangle'});tn(290,{t:1.1,d:.9,g:.03,to:520,vib:5,type:'triangle'})}),
 ROAR:W((F,e)=>{F.sx=F.sy=1-.3*e;F.jaw=.3*e;F.shake=.25*e},()=>tn(420,{d:.7,g:.08,to:300,type:'sawtooth',vib:20})),
 BURP:W((F,e,p)=>{F.jaw=.45*e;F.steam=e;F.shake=.3*e},()=>tn(120,{d:.9,g:.22,to:60,type:'sawtooth',vib:22})),
 SING:W((F,e,p)=>{F.rz=.12*sin(p*PI*4);F.jaw=.35*e;F.lid=.7*e},()=>[330,415,494].forEach(f=>tn(f,{d:1.2,g:.06,vib:6,type:'triangle',a:.1}))),
 KICK:W((F,e,p)=>{F.x=p<.35?-.35*ss(p,0,.3):.1*sin(p*40)*(1-p);F.shake=p>.35?.5*(1-p):0;F.lid=p>.4?.7*e:0},()=>{mech.clunk();tn(700,{t:.5,d:.4,g:.09,to:380,type:'triangle'})})},
 HUH=W((F,e)=>{F.rz=.16*e;F.lidL=.6*e},()=>tn(260,{d:.5,g:.1,to:420,type:'triangle'}));
const F0=()=>({x:0,y:0,rz:0,sx:1,sy:1,jaw:0,lid:0,lidL:0,nose:1,glow:0,shake:0,look:0,wide:0,steam:0,lamp:0});

function create(ctx){const{stage:st,role,D,me,pal,lefty,righty,lights}=ctx,A=role==='A',G=ctx.s.gate,group=new T.Group,set=new T.Group;group.add(set);
 // ---------------------------------------------------------------- night, ground, the front of the big tent
 const night=sky({wheel:[-34,15,-58]});group.add(night,wetGround({w:44}));const fog=mist({n:10,r:12,y:.4,opacity:.07});group.add(fog);
 const cream='#a8946f',plum='#7a1f4a',wall=stripes(plum,cream,3,[1,1]);
 for(const s of[-1,1]){set.add(K.box(1.9,6.2,.3,wall,[s*3.45,3.1,-.3]),K.box(2,.7,.42,m('paint','#4a2350',[2,1]),[s*3.45,.35,-.26]),K.box(2,.1,.5,m('gilt'),[s*3.45,.74,-.24]),K.box(.42,5.1,.6,m('paint','#c79a4a',[1,4]),[s*2.3,2.55,-.05]),K.box(.6,.3,.8,m('gilt'),[s*2.3,.15,-.05]),K.box(.62,.22,.8,m('gilt'),[s*2.3,5.1,-.05]),K.ball(.2,m('gilt'),[s*2.3,5.42,.1]));
  const c=curtain({w:.9,h:5.4,folds:5,color:'#6a1220'});c.position.set(s*4.55,2.7,-.75);set.add(c)}
 set.add(K.box(4.4,1.5,.3,wall,[0,5.75,-.3]),K.box(4.2,.2,.5,m('gilt'),[0,4.98,-.1]));{const v=[],w=[];for(let i=0;i<18;i++)(i%2?v:w).push([new T.CircleGeometry(.26,12,PI,PI),[(i-8.5)*.52,6.12,.02]]);set.add(K.mesh(fuse(v),m('fabric','#8d1c1c',[1,1],{side:T.DoubleSide})),K.mesh(fuse(w),m('fabric',cream,[1,1],{side:T.DoubleSide})),K.box(9.4,.12,.2,m('gilt'),[0,6.16,0]))}
 const title=sign('STAGE DOOR',{w:3.7,h:.8,shape:'arch',glow:.3});title.position.set(0,5.72,.1);group.add(title);
 const posts=bulbs([-1,1].flatMap(s=>along([[s*2.3,.4,.3],[s*2.3,4.95,.3]],.26)),{size:.05,speed:2.4});group.add(posts);
 const fest=festoon([swag([-7,5.7,1.8],[-1.9,5.9,.5],.55),swag([7,5.7,1.8],[1.9,5.9,.5],.55)],{bright:.8});group.add(fest);
 // house rules, painted on a board on the left: what has to happen
 {const t=K.canvas(560,440,(g,w,h)=>{g.fillStyle='#e2cd9b';g.fillRect(0,0,w,h);g.strokeStyle='#96201a';g.lineWidth=9;g.strokeRect(16,16,w-32,h-32);const L=(s,y,z,c='#2a140c')=>{g.save();g.translate(0,y);letters(g,w,z*1.3,s,{color:c,edge:'#0000',shade:'#0000',size:z,maxW:.84});g.restore()};L('THE GATE WANTS',34,46,'#96201a');L('THE RIGHT WORD',98,64);L('AND THE TICKET',186,58);L('THE RIGHT WAY UP',262,58);L('BOTH AT ONCE!',348,50,'#96201a')});const p=K.mesh(new T.PlaneGeometry(1.68,1.32),K.mat({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.12,roughness:.9,color:'#cfcfcf'}),[-3.47,3.55,-.05]);p.rotation.z=.02;group.add(ghost(p));set.add(K.box(1.79,1.43,.06,m('gilt'),[-3.47,3.55,-.1],{r:[0,0,.02]}))}
 // clutter at the sides
 set.add(K.box(1,.8,.8,m('wood','#8a5a36'),[5.6,.4,-.6],{r:[0,.3,0]}),K.box(.7,.55,.6,m('wood','#6d4326'),[5.5,1.08,-.6],{r:[0,-.2,0]}),K.cyl(.42,.46,.95,m('paint','#1f6f78',[2,1]),[-4.6,.48,1]),K.cyl(.47,.47,.06,m('gilt'),[-4.6,.9,1]),K.cyl(.48,.48,.06,m('gilt'),[-4.6,.12,1]),K.box(4.5,.2,1.1,m('wood','#7a4a30',[3,1]),[0,.1,.45]),K.box(4.52,.05,.06,m('gilt'),[0,.18,1.01]));
 // the dark passage behind the gate
 {const b=m('plain','#2a0f1c');set.add(K.box(4.4,.05,6,m('wood','#5a3420',[2,3]),[0,.02,-3.2]),K.box(.1,5,6,b,[-2.2,2.5,-3.2]),K.box(.1,5,6,b,[2.2,2.5,-3.2]),K.box(4.4,.1,6,b,[0,5,-3.2]));const c=curtain({w:4.4,h:5,folds:12,color:'#9a1822'});c.position.set(0,2.5,-5.8);set.add(c)}
 const inside=sign('TO THE STAGE',{w:2.5,h:.6,level:0,glow:.4});inside.position.set(0,3.5,-5.4);group.add(inside);
 bake(set);ghost(set);
 // ---------------------------------------------------------------- the gate: a door hung on the left, with a face on it
 const door=new T.Group;door.position.set(-2.05,0,0);group.add(door);const pan=new T.Group;door.add(pan);pan.add(K.box(4.08,4.7,.16,m('paint','#5a1838',[2,2]),[2.05,2.53,-.12]));for(const y of[.27,4.8])pan.add(K.box(4,.1,.08,m('gilt'),[2.05,y,-.01]));for(const x of[.07,4.03])pan.add(K.box(.1,4.6,.08,m('gilt'),[x,2.53,-.01]));bake(pan);ghost(pan);
 const face=new T.Group;face.position.set(2.05,MY,0);door.add(face);const skin=m('gloss','#c2202c');
 const throat=K.mesh(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({color:'#12040c'}),[0,0,-.02],{shadow:false});face.add(ghost(throat));const thr=K.halo('#ff7a3a',2.6,[0,0,.02],.25);face.add(ghost(thr));
 const lip=u=>{const s=1.2,r=.36,p=[];for(let i=0;i<=6;i++){const a=PI*.5*i/6;p.push([-(s-r)-cos(a)*r,u*((s-r)+sin(a)*r),0])}for(const x of[-.45,0,.45])p.push([x,u*(s+(u>0&&!x?-.05:x?.03:.02)),.02]);for(let i=6;i>=0;i--){const a=PI*.5*i/6;p.push([(s-r)+cos(a)*r,u*((s-r)+sin(a)*r),0])}p.unshift([-s,0,0]);p.push([s,0,0]);const g=new T.Group;g.add(K.tube(p,u>0?.19:.22,skin,{n:90}),K.ball(.2,skin,[-s,0,0],{seg:18}),K.ball(.2,skin,[s,0,0],{seg:18}));face.add(ghost(g));return g},up=lip(1),low=lip(-1);
 const tongue=K.ball(.5,m('gloss','#e0667a'),[0,-.85,.12],{s:[1.1,.45,.6]});tongue.visible=false;face.add(ghost(tongue));
 const nose=K.ball(.23,m('gloss','#e23a2c'),[0,1.6,.22]);face.add(ghost(nose));
 const eyes=[-1,1].map(s=>{const g=new T.Group;g.position.set(s*.68,1.92,.12);const ball=K.ball(.37,m('gloss','#ddcfae'),[0,0,0]),pu=new T.Group;pu.add(K.ball(.17,m('gloss','#1a1118'),[0,0,.27],{s:[1,1.1,.75],seg:20}),K.ball(.045,m('glow','#fff0d0',[1,1],{i:1}),[-.06,.08,.39],{seg:8}));const lid=K.mesh(new T.SphereGeometry(.4,28,14,0,PI*2,0,PI/2),m('gloss','#7a1530'),[0,0,0]);g.add(ball,pu,lid);face.add(ghost(g));return{g,pu,lid}});
 const rims=bulbs(along([[-1.5,-1.5,.02],[1.5,-1.5,.02],[1.5,1.5,.02],[-1.5,1.5,.02]],.25,true).filter(p=>!(p[1]>1.4&&abs(p[0])<1.1)),{size:.035,speed:3,halo:.8});face.add(rims);
 // two verdict lamps: was the word right, was the ticket the right way up
 const verd=['WORD','TICKET'].map((l,i)=>{const o=K.mesh(new T.PlaneGeometry(.52,.61),new T.MeshBasicMaterial({map:lampTex(l,null),color:'#cccccc'}),[2.05+(i?1:-1)*1.42,MY+1.95,.03],{shadow:false});door.add(ghost(o));return{l,o,v:null,set(v){this.v=v;o.material.map=lampTex(l,v)}}});
 const steam=K.halo('#b8d08a',1.2,[1.3,-1.1,.5],0);face.add(ghost(steam));const lamp=K.ball(.07,K.glow('#ffc169',2),[1.6,5.3,.5],{seg:10});lamp.visible=false;group.add(ghost(lamp));
 // ---------------------------------------------------------------- sixteen tiles in the mouth
 let k=0,sel=[],calm=1;const deal=n=>G.deals[n%6],play=()=>ctx.phase()==='play'&&!show&&calm>.35,mine=()=>ctx.st().pick?.[role];
 const tiles=[...Array(16)].map((_,i)=>{const r=i>>2,c=i%4,g=new T.Group;g.position.set((c-1.5)*PT,(1.5-r)*PT,.05);const f=K.mesh(new T.PlaneGeometry(.47,.47),new T.MeshBasicMaterial({map:A?letterTex('O',0):blurTex(),color:'#e6e6e6',fog:false}),[0,0,.03],{shadow:false});g.add(f,K.box(.49,.49,.05,m('brass','#8a5a2a'),[0,0,0]));face.add(g);const q={g,f,flip:9,z:0};
  if(A)ctx.reg(g,{label:`Letter in row ${r+1}, column ${c+1}`,enabled:play,on:()=>tap(i)});else ghost(g);return q});
 const paint=()=>{if(!A)return;const d=deal(k).grid.join('');tiles.forEach((q,i)=>q.f.material.map=letterTex(d[i],sel.includes(i)?1:0));const w=word();cells.forEach((q,i)=>{q.material.map=w[i]?letterTex(w[i],1):once('gate-empty',()=>K.canvas(160,160,(g,w,h)=>{g.fillStyle='#1c0a1a';g.fillRect(0,0,w,h);g.strokeStyle='#8a5a2a';g.lineWidth=7;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#6a4a50';g.fillRect(46,122,w-92,9)}))})};
 const word=()=>sel.length?sel.map(i=>deal(k).grid.join('')[i]).join(''):mine()||'';
 const tap=i=>{const at=sel.indexOf(i);if(at>=0)sel.splice(at,1);else if(sel.length>3){nudge=1;tone(180,{d:.15,g:.1,to:120});return}else sel.push(i);sfx.click();tone(420+sel.length*90,{d:.09,g:.07,type:'triangle'});paint()};let nudge=0;
 // Lefty: the word so far, on the door under the mouth, and a megaphone. Righty: a painted invitation.
 const strip=new T.Group;strip.position.set(2.05,.6,.03);door.add(ghost(strip));const cells=[];let mega=null,crumbs=null;
 if(A){for(let i=0;i<4;i++){const q=K.mesh(new T.PlaneGeometry(.46,.46),new T.MeshBasicMaterial({color:'#e0e0e0',fog:false}),[(i-1.5)*.52,0,.02],{shadow:false});strip.add(q);cells.push(q)}strip.add(K.box(2.2,.58,.06,m('gilt'),[0,0,-.03]));
  mega=new T.Group;mega.position.set(-2.08,1.12,1.5);const horn=new T.Group;horn.rotation.set(.22,-.8,0);horn.add(K.lathe([[.06,0],[.075,.1],[.1,.4],[.2,.68],[.36,.84],[.38,.86],[.34,.84],[.17,.66],[.07,.4]],m('gloss','#d8372b',[1,1],{side:T.DoubleSide}),[0,0,0],{r:[-PI/2,0,0]}),K.mesh(new T.TorusGeometry(.37,.03,10,34),m('gilt'),[0,0,-.86]),K.mesh(new T.TorusGeometry(.075,.025,8,20),m('gilt'),[0,0,0]));horn.position.z=.35;horn.position.x=-.25;const pole=K.group(K.cyl(.03,.03,1.25,m('brass'),[0,-.68,0]),K.cyl(.22,.26,.05,m('brass'),[0,-1.27,0]));mega.add(horn,ghost(pole));mega.horn=horn;group.add(mega);horn.scale.setScalar(.92);
  const go=()=>play()&&sel.length===4;ctx.reg(horn,{label:'Shout this word',enabled:go,on:()=>{const w=word();if(w.length!==4)return;sel=[...sel];mech.click();ctx.act('shout '+w.toLowerCase())}});ctx.aura(mega,{on:()=>go()&&word()!==mine(),size:2.2});
  // soggy crumbs in one corner of the lips, in the corner that bit the ticket
  crumbs=new T.Group;const R=K.rand(23),q=[],q2=[];for(let i=0;i<30;i++){const a=PI/4+(R()-.5)*1.5,d=.1+R()*.3,s=.05+R()*.075;(i%3?q:q2).push([new T.BoxGeometry(s*1.5,s,.02),[.8+cos(a)*(.12+d),.8+sin(a)*(.12+d),.16+R()*.09],1,[R()-.5,R()-.5,R()*6]])}crumbs.add(K.mesh(fuse(q),m('plain','#c4ae80',[1,1],{roughness:1,emissive:'#efdcae',emissiveIntensity:.12})),K.mesh(fuse(q2),m('plain','#b3463a')));face.add(ghost(crumbs))}
 else{const t=K.canvas(700,150,(g,w,h)=>{g.fillStyle='#4a0e12';g.fillRect(0,0,w,h);letters(g,w,h,'FEED TICKETS HERE',{size:74,maxW:.88})});strip.add(K.mesh(new T.PlaneGeometry(2.2,.47),K.mat({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.25}),[0,0,.02],{shadow:false}),K.box(2.3,.57,.06,m('gilt'),[0,0,-.03]))}
 const setCrumbs=()=>{if(crumbs){crumbs.rotation.z=[PI/2,0,-PI/2,PI][deal(k).crumbs]}};
 // ---------------------------------------------------------------- the ticket on its stick
 const HOME=A?V(2.55,2.05,1.25):V(3.0,2.1,3.9),HS=A?.62:1.28,LIPS=V(0,MY,A?.55:.62),tick=new T.Group;group.add(tick);const spin=new T.Group;tick.add(spin);let turn=0,spun=0,drag=null;
 const rod=K.cyl(.028,.028,2.6,m('wood','#a0683c'),[0,0,0],{seg:10});group.add(ghost(rod));let zone=null;
 if(A)spin.add(ghost(K.box(TS,TS,.03,m('plain','#0c0712'),[0,0,0])),ghost(K.mesh(new T.TorusGeometry(TS*.71,.018,6,4),m('gilt'),[0,0,0],{r:[0,0,PI/4]})));
 else{const tk=makeTicket(G);spin.add(tk);const arr=new T.Group,am=new T.MeshBasicMaterial({color:'#e8b455',fog:false});arr.add(new T.Mesh(new T.TorusGeometry(TS*.83,.022,8,30,.75),am));const hd=new T.Mesh(new T.ConeGeometry(.075,.17,14),am);hd.position.set(TS*.83,0,0);hd.rotation.z=PI;arr.add(hd);arr.rotation.z=.36;tick.add(ghost(arr));tick.arrows=[arr];
  const w=V(0,0,0);ctx.reg(tk,{label:'Turn the ticket (or drag it to the mouth)',enabled:play,
   on:()=>{turn++;mech.click();noise({d:.12,f:1500,g:.08});if(mine()!=null)ctx.act('feed '+turn%4)},
   drag:(dx,dy)=>{drag??={x:0,y:0};const u=2*Math.tan(st.camera.fov*PI/360)*st.camera.position.distanceTo(tick.position)/innerHeight;drag.x+=dx*u;drag.y-=dy*u},
   drop:()=>{const was=drag;drag=null;if(!was||!play())return;w.set(0,MY,0).project(st.camera);if(Math.hypot((w.x-st.pointer.x)*innerWidth/2,(w.y-st.pointer.y)*innerHeight/2)<190&&Math.hypot(was.x,was.y)>.3)feed()}});
  zone=new T.Mesh(new T.PlaneGeometry(2.5,2.5),new T.MeshBasicMaterial({visible:false}));zone.position.set(0,0,.3);face.add(zone);ctx.reg(zone,{label:'Feed the ticket to the mouth',enabled:()=>play()&&mine()==null,on:()=>feed()});ctx.aura(tick,{on:()=>play()&&mine()==null&&idle<6,size:3,at:[0,0,-.2]})}
 const feed=()=>{noise({d:.2,f:1100,g:.09});ctx.act('feed '+turn%4)};
 // ---------------------------------------------------------------- the fuse it stole
 const fuseG=new T.Group,fm=ctx.items.model('fuse');fm.scale.setScalar(1.05);fm.traverse(o=>{if(o.isSprite)o.material.opacity*=.35;else if(o.material?.emissiveIntensity>2)o.material.emissiveIntensity=1.4});fuseG.add(fm);group.add(fuseG);const FP=V(.2,.5,.85);let taking=false;const free=()=>ctx.phase()==='won'&&won>(ctx.fast?5.4:5.9);
 if(A){const h=new T.Mesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({visible:false}));fuseG.add(h);ctx.items.pickup('fuse',fuseG,{label:'Pick up the fuse',size:1.9,enabled:free,on:()=>{if(taking)return;taking=true;ctx.act('take')}})}else{ghost(fuseG);ctx.aura(fuseG,{on:free,size:1.7})}
 // ---------------------------------------------------------------- state
 let low2=false,show=null,info=null,won=-1,cue=0,gone=false,idle=0,first=true,chat=0;const tp=V(0,0,0),tq=V(0,0,0),F=F0();
 const place=()=>{lefty.position.set(-2.75,0,1.25);lefty.rotation.y=2.25;righty.position.set(A?3.05:2.35,0,1.4);righty.rotation.y=-2.35};
 const view=()=>A?ctx.cam.orbit([-.05,2.45,6.5],[-.05,2.3,0],{yaw:.14,pitch:.08,par:.5,fov:45}):ctx.cam.orbit([.95,2.85,8.9],[.95,2.72,0],{yaw:.14,pitch:.08,par:.4,fov:45});
 const wide=()=>ctx.cam.orbit([0,2.2,7],[0,1.6,0],{yaw:.14,pitch:.08,par:.5,fov:45,ease:2});const begin=(w,okW,okT,win)=>{show={c:0,cue:0,w,okW,okT,win,known:!!w};const s=show;
  s.L=[[.05,()=>{lefty.pose('shout',{hold:1.6});lefty.talk(true);righty.pose('reach',{hold:1.8});if(s.w)ctx.bubble(lefty,s.w+'!',1.9);for(let i=0;i<3;i++)tone(330+i*60,{t:i*.09,d:.2,g:.1,type:'sawtooth'})}],[.75,()=>{lefty.talk(false);noise({d:.2,f:1300,g:.12})}],[1.1,()=>ctx.soft&&/BOOM|KICK|BURP/.test(s.w)?tone(220,{d:.4,g:.06,to:150,type:'triangle'}):(OB[s.w]||HUH).s()],
   ...(win?[]:[[2.6,()=>{verd[0].set(s.okW?1:0);verd[1].set(s.okT?1:0);tone(s.okW?880:150,{d:.3,g:.12,type:s.okW?'triangle':'sawtooth'});tone(s.okT?880:150,{t:.3,d:.3,g:.12,type:s.okT?'triangle':'sawtooth'});mech.pop();lefty.mood('sad');righty.mood('wow');ctx.say((s.okT?'The ticket was the right way up. ':'The ticket was the wrong way up. ')+(s.okW?'The word was right!':D.OBEY[s.w]&&s.inT?'That word is in the ticket, but it was the wrong one.':'That word is not in the ticket at all.'),4.2)}],[4.3,()=>{k=ctx.st().k||0;sel=[];tiles.forEach((q,i)=>q.flip=-i*.045);mech.ratchet(12,.06);setCrumbs();ctx.tannoy('New letters!',1.6);turn=turn%4;spun=turn}]])]};
 const WON=[[2.5,()=>{verd.forEach(v=>v.set(1));tone(880,{d:.2,g:.1,type:'triangle'});tone(1175,{t:.16,d:.35,g:.1,type:'triangle'})}],[2.75,()=>{for(let i=0;i<3;i++)noise({t:i*.22,d:.1,f:800,to:400,g:.2,q:2})}],[3.45,()=>{tone(300,{d:.4,g:.3,to:80,type:'triangle'});ctx.soft||ctx.cam.shake(.05)}],[3.8,()=>{mech.creak(1.1,.08);if(ctx.soft)sfx.bell(880,.05);else{mech.clunk();fanfare()}lefty.mood('happy');righty.mood('happy');lefty.pose('cheer',{hold:2});righty.pose('cheer',{hold:2})}],[4.9,()=>{tone(420,{d:.16,g:.2,to:950,type:'triangle'});mech.pop()}],[5.5,()=>{sfx.bell(1500,.08);sfx.bell(2100,.05)}],[5.9,()=>ctx.tannoy('So THAT is why the stage is dark!',4)]];
 const openAt=w=>ss(w,3.8,5);
 return{group,pal:false,
  update(S,live){const x=ctx.st(),n=x.k||0;
   if(!live){show=null;k=n;sel=[];won=x.won?99:-1;cue=x.won?99:0;gone=ctx.phase()==='done';taking=false;verd.forEach(v=>v.set(x.won?1:null));turn=(!A&&mine()!=null)?mine():turn%4;spun=turn;tiles.forEach(q=>q.flip=9);setCrumbs();paint();place()}
   else if(x.won&&won<0){won=0;cue=0;const d=deal(n);k=n;begin(d.words[d.t],true,true,true)}
   else if(n!==k&&!x.won&&!(show&&!show.win)){const d=deal(k),i=info&&st.time-info.at<2?info:{};begin(i.w,i.okW,i.okT,false);show.inT=i.w&&d.words.includes(i.w)}
   paint()},
  event(text){const q=/Lefty shouts "(\w+)!"/.exec(text||'');if(!q||/GULP/.test(text))return;info={at:st.time,w:q[1],okW:/word was RIGHT/.test(text),okT:/right way up, but/.test(text)};if(show&&!show.win&&!show.known)Object.assign(show,{w:info.w,okW:info.okW,okT:info.okT,known:true,inT:!/not in the ticket/.test(text)})},
  enter(){place();view();ctx.cam.snap();idle=0;if(won>0){wide();low2=true;ctx.cam.snap()}else chat=ctx.fast?0:1.2},
  leave(){show=null;for(const c of[lefty,righty]){c.talk(false);c.pose(null)}pal.removeFromParent()},
  solved(live){gone=true;if(live){lefty.pose('cheer',{hold:1.2});righty.pose('cheer',{hold:1.2});ctx.cam.fly([0,2,1.4],[0,2.1,-5],2.6)}return 2.6},
  tick(dt,t){const rt=ctx.fast?3:1,ph=ctx.phase();night.update(dt);fog.update(t);calm=show?0:calm+dt;idle+=dt;if(chat>0&&(chat-=dt)<=0&&ph==='play')ctx.tannoy('My gate takes a BITE out of every ticket, always with the same corner of its mouth, and NEVER wipes. Disgusting! I trained it myself.',9);
   const here=ctx.partner.here||show||won>=0;if(here&&!pal.parent)group.add(pal);else if(!here&&pal.parent===group)pal.removeFromParent();if(!gone)place();
   me.look(clamp(st.pointer.x*(A?-.5:-.5),-.6,.6),clamp(st.pointer.y,-.5,.5)*.4);
   Object.assign(F,F0());let fly=0,back=0;
   if(show){const s=show;s.c+=dt*rt;while(s.cue<s.L.length&&s.L[s.cue][0]<=s.c)s.L[s.cue++][1]();const p=clamp((s.c-1.1)/ACT,0,1);if(p>0&&p<1)(OB[s.w]||HUH).n(F,sin(p*PI),p);fly=ss(s.c,.55,1.05);if(!s.win){back=ss(s.c,2.6,3.2);if(s.c>2.55&&s.c<3)F.jaw=.45;if(s.c>5.6){show=null;verd.forEach(v=>v.set(null));lefty.mood('happy');righty.mood('happy');paint()}}else if(s.c>8)show=null}
   if(won>=0){won=Math.min(1e4,won+dt*rt);while(cue<WON.length&&WON[cue][0]<=won)WON[cue++][1]();if(won>2.7&&won<3.4)F.jaw=.32*abs(sin((won-2.7)*14));if(won>3.4&&won<3.8)F.sx=1+.16*sin((won-3.4)/.4*PI);if(won>3.4)F.wide=.8;if(won>4.75&&won<5.1)F.y=.18*sin((won-4.75)/.35*PI);}
   // ---- the face
   const br=.012*sin(t*1.7);face.position.set(2.05+F.x+F.shake*.05*sin(t*61),MY+F.y+F.shake*.04*sin(t*53),0);face.rotation.z=F.rz+.008*sin(t*.9);face.scale.set(F.sx+br,F.sy-br,1);up.position.y=F.jaw*.3;low.position.y=-F.jaw*.55;low.position.z=F.jaw*.12;nose.scale.setScalar(F.nose);thr.material.opacity=.2+.06*sin(t*2)+F.glow*.5;tongue.visible=won>2.5&&won<3.4;tongue.position.y=-.75+.1*sin(t*20);
   const blink=(t%4.3)<.13?1.5:0;eyes.forEach((e,i)=>{const px=clamp(st.pointer.x,-1,1)*.4+F.look*.7,py=clamp(st.pointer.y,-1,1)*.3-.12;e.pu.rotation.set(-py,px,0);e.g.scale.setScalar(1+.16*F.wide);e.lid.rotation.x=lerp(-.28-.3*F.wide,1.35,clamp(Math.max(blink,F.lid,i?0:F.lidL),0,1))});steam.material.opacity=F.steam*.7;steam.scale.setScalar(1.2+F.steam*1.4);lamp.visible=F.lamp>0&&F.lamp<1;lamp.position.y=5.3-5.1*F.lamp*F.lamp;
   // ---- tiles
   nudge*=Math.exp(-dt*7);strip.position.x=2.05+.06*nudge*sin(t*45);const eaten=won>=0?ss(won,2.5,2.9):0;tiles.forEach((q,i)=>{if(q.flip<1){const a=q.flip;q.flip+=dt*rt*1.7;if(a<.5&&q.flip>=.5)paint();q.g.rotation.x=clamp(q.flip,0,1)*PI*2}else q.g.rotation.x=0;const on=sel.includes(i);q.z+=((on?1:0)-q.z)*(1-Math.exp(-dt*14));q.g.position.z=.05+q.z*.07;q.g.scale.setScalar(Math.max(.001,(1+q.z*.05)*(1-eaten)));q.g.visible=eaten<.99;q.f.material.color.setScalar((A?.84:.7)+.05*sin(t*1.6+i)+F.glow*.5)});
   if(mega){const r=play()&&sel.length===4&&word()!==mine();mega.horn.position.y=r?.05*abs(sin(t*4)):0;mega.visible=won<3.6}if(crumbs)crumbs.visible=won<3;
   // ---- the ticket
   const held=!A&&mine()!=null&&!show&&won<0;if(show&&!show.win&&show.c>2.6||!show)tp.copy(held?tq.set(0,MY,1.15):HOME);if(show){tp.lerpVectors(HOME,LIPS,fly);tp.y+=sin(fly*PI)*.35;if(back>0){tp.lerpVectors(LIPS,HOME,back);tp.y+=sin(back*PI)*.9}}
   const inM=show?fly*(1-back):held?1:0,z=lerp(HS,held?1.42:1.5,inM);if(show)tick.position.copy(tp);else{if(drag){tp.x+=drag.x;tp.y+=drag.y}tick.position.lerp(tp,1-Math.exp(-dt*(drag?30:9)))}tick.position.y+=show?0:.0008*sin(t*2);const eat=won>=0?1-ss(won,2.45,2.8):1;tick.scale.setScalar(Math.max(.001,lerp(tick.scale.x,z,show?1:1-Math.exp(-dt*9))*eat));tick.visible=eat>.02&&(!A||here);spun+=(turn-spun)*(1-Math.exp(-dt*13));if(!A)spin.rotation.z=-spun*PI/2+(back>0&&back<1?back*PI*4:0);else{spin.rotation.z=back>0&&back<1?back*PI*4:.03*sin(t*1.1);spin.rotation.y=.18}
   if(tick.arrows){const o=play()&&!drag;tick.arrows.forEach(a=>a.visible=o);tick.arrows[0].rotation.z=.36-.09*abs(sin(t*1.8));}
   rod.visible=tick.visible;rod.position.set(tick.position.x,tick.position.y-1.3*1-.3*tick.scale.x,tick.position.z-.04);if(A&&!show)righty.posing!=='reach'&&here&&won<0&&righty.pose('reach',{hold:true});
   // ---- open sesame
   const o=won>=0?openAt(won):0;if(won>4.5&&!low2&&!gone){low2=true;wide()}door.rotation.y=o*1.75+(o>=1&&won<90?.05*sin(won*5)*Math.exp(-(won-5)*1.5):0);lights.pts[3].intensity=o*9;lights.pts[0].intensity=3.5*(1-o*.6)+F.glow*8;inside.light(o);posts.set(o>.5?'wave':'chase',2.4,o>.5?9:3);fuseG.visible=won>4.85&&!gone;if(fuseG.visible){const f=ss(won,4.85,5.5);fuseG.position.lerpVectors(tq.set(-1.4,2.3,-1.3),FP,f);fuseG.position.y+=sin(f*PI)*1.1+(f>=1?.04*sin(t*2):0);fuseG.rotation.z=(1-f)*9;fm.rotation.y=.25*sin(t)}
  }}}
export default{id:'gate',env,create};
