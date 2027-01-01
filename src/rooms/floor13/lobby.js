// The hotel lobby behind the last mirror: seen glowing through the glass during the chase, then the place of the final door.
// Mirror wall at z = 0 (local), street door at z = -11. The chase puts it at the end of its corridor.
import{T,K,FONT,wall,bake,plane,mute}from'./look.js';
export const LB={w:9,d:11,h:3.6};
export function buildLobby(ctx,M){const g=new T.Group,st=new T.Group;g.add(st);const{w,d,h}=LB;
 const f=wall(w,h,M,{hole:[-.95,.95,0,2.5]}),b=wall(w,h,M,{hole:[-1.15,1.15,0,2.9]}),l=wall(d,h,M),r=wall(d,h,M);f.rotation.y=Math.PI;b.position.z=-d;l.rotation.y=Math.PI/2;l.position.set(-w/2,0,-d/2);r.rotation.y=-Math.PI/2;r.position.set(w/2,0,-d/2);
 const floor=K.mat({map:K.canvas(1024,1024,(c,W,H)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#cbbd9f':'#2a1f1c';c.fillRect(x*128,y*128,128,128);c.fillStyle='#00000022';c.fillRect(x*128,y*128,128,3)}},{repeat:[2.2,2.7]}),roughness:.32});
 st.add(f,b,l,r,plane(w,d,floor,[0,0,-d/2],[-Math.PI/2,0,0]),plane(w,d,M.plaster,[0,h,-d/2],[Math.PI/2,0,0]));
 // night desk with key rack and lamp, palms, settee, columns
 st.add(K.box(.8,1.1,3,M.wood,[3.55,.55,-4.4]),K.box(.95,.06,3.15,M.brass,[3.5,1.13,-4.4]),K.box(.08,1.3,2.6,M.trim,[4.4,1.95,-4.4]),...Array.from({length:18},(_,i)=>K.box(.03,.11,.035,M.brass,[4.33,1.6+(i/6|0)*.32,-5.3+(i%6)*.36],{round:.005})));
 for(const x of[-3.4,3.4])for(const z of[-1.1,-9.6]){st.add(K.cyl(.2,.24,.55,M.brass,[x,.27,z]),K.cyl(.03,.045,1,M.woodLight,[x,1,z]));for(let i=0;i<9;i++){const a=i*.7;st.add(K.tube([[x,1.4,z],[x+Math.cos(a)*.35,1.8+(i%3)*.12,z+Math.sin(a)*.35],[x+Math.cos(a)*.75,1.4+(i%3)*.2,z+Math.sin(a)*.75]],.022,K.mat({color:'#2d5a35',roughness:.8}),{n:10,s:1}))}}
 st.add(K.box(2.1,.42,.8,M.cloth,[-3.4,.3,-5.2],{r:[0,Math.PI/2,0],round:.1}),K.box(2.1,.75,.2,M.cloth,[-3.85,.75,-5.2],{r:[0,Math.PI/2,0],round:.08}),K.box(3,.02,8.4,M.carpet,[0,.012,-5.4],{round:.005}));
 bake(st);mute(st);const warm=K.pointLight('#ffc98a',12,11,[0,3,-4.6]),desk=K.pointLight('#ffb466',5,5,[3.3,1.9,-4.4]);g.add(warm,desk);const sh=M.shade.clone();sh.emissiveIntensity=.9;g.add(K.mesh(new T.CylinderGeometry(.1,.2,.2,24,1,true),sh,[3.4,1.5,-3.4],{shadow:false}),K.cyl(.015,.05,.3,M.brass,[3.4,1.3,-3.4]),K.mesh(new T.SphereGeometry(.24,20,14),K.glow('#ffdca6',.9),[0,3.2,-4.6],{shadow:false}));
 // frame of the mirror as seen from inside
 g.add(K.box(.14,2.6,.12,M.brass,[-1.02,1.3,-.03]),K.box(.14,2.6,.12,M.brass,[1.02,1.3,-.03]),K.box(2.2,.14,.12,M.brass,[0,2.56,-.03]));
 g.warm=warm;return g}
// Cracks that spread over a pane, n = 0..3
export function crackTex(){const c=document.createElement('canvas');c.width=512;c.height=700;const t=new T.CanvasTexture(c);t.set=n=>{const g=c.getContext('2d');g.clearRect(0,0,512,700);const r=K.rand(9);for(let k=0;k<n*3;k++){const cx=130+r()*250,cy=140+r()*400;for(let i=0;i<9;i++){let a=i*.7+r()*.4,x=cx,y=cy;g.strokeStyle='#eef6ff';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){a+=(r()-.5)*.6;x+=Math.cos(a)*(18+r()*26);y+=Math.sin(a)*(18+r()*26);g.lineTo(x,y)}g.stroke()}}t.needsUpdate=true};t.set(0);return t}
