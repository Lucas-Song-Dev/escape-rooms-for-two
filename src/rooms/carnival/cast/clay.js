// Modelling clay for the carnival cast: smooth-union sculpting (surface nets), a collector that fuses every part of a
// character into ONE indexed geometry (colour, finish, pattern and bone travel as vertex attributes) and the one material that reads them.
import*as T from'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// ---- finishes: [roughness, metalness, sequins 0..1, paint chips 0..1 (negative = aged metal)]
export const FIN={paint:[.34,0,0,.5],face:[.42,0,0,.16],wood:[.5,0,0,0],gilt:[.27,1,0,-.35],silver:[.2,1,0,-.2],cloth:[.86,0,0,0],silk:[.45,0,0,0],sequin:[.34,.35,1,0],gloss:[.07,0,0,0],matte:[1,0,0,0],brass:[.31,1,0,-1],enamel:[.12,0,0,.08],leather:[.3,0,0,.12],plume:[.95,0,0,0]};
// ---- geometry helpers
export const lathe=(pts,n=28)=>new T.LatheGeometry(pts.map(a=>new T.Vector2(Math.max(a[0],1e-4),a[1])),n);
export const curve=(pts,closed)=>new T.CatmullRomCurve3(pts.map(p=>V(...p)),!!closed);
// Tube with a radius that varies along it: rad = number or f(0..1)
export function tube(pts,rad,{n=20,seg=8,flat=1,closed=false}={}){const c=Array.isArray(pts)?curve(pts,closed):pts,g=new T.TubeGeometry(c,n,1,seg,closed),p=g.attributes.position,q=V(),f=typeof rad==='function'?rad:()=>rad,nm=g.attributes.normal;for(let i=0;i<=n;i++){c.getPointAt(i/n,q);const r=Math.max(f(i/n),1e-4);for(let j=0;j<=seg;j++){const k=i*(seg+1)+j;p.setXYZ(k,q.x+nm.getX(k)*r,q.y+nm.getY(k)*r,q.z+nm.getZ(k)*r*flat)}}g.computeVertexNormals();if(!closed)return g;return g}
export const ball=(r,a=18,b=12)=>new T.SphereGeometry(r,a,b);
export const cap=(r,l,a=5,b=12)=>new T.CapsuleGeometry(r,l,a,b);
export const cone=(r0,r1,h,n=20)=>new T.CylinderGeometry(r0,r1,h,n);
export const ring=(R,r,a=8,b=28,arc)=>new T.TorusGeometry(R,r,a,b,arc);
export function sheet(f,nu,nv){const g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(u.getX(i),u.getY(i)));g.computeVertexNormals();return g}
// Flat outline [[x,y]..] with thickness and soft edges
export function plate(pts,d=.02,bv=.006,seg=2){const s=Array.isArray(pts)?new T.Shape(pts.map(p=>new T.Vector2(...p))):pts;const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:seg,curveSegments:14});g.translate(0,0,-d/2);return g}
// Eyeball looking along +z as [geometry,colour] pairs
export function eye(r,{iris='#7a4a22',pupil='#140d12',white='#fffaf0',ir=.62,pr=.36,sg=22}={}){const s=(a,b)=>{const g=new T.SphereGeometry(r,sg,Math.max(sg<16?1:2,Math.ceil((b-a)*(sg<16?3.6:6))),0,Math.PI*2,a,b-a);g.rotateX(Math.PI/2);return g};const gl=(x,y,q)=>{const g=sg<16?ball(q,6,4):ball(q,8,6),l=Math.hypot(x,y,1);g.scale(1,1,.4);g.translate(x/l*r,y/l*r,r/l);return g};return[[s(0,pr),pupil],[s(pr,ir),iris],[s(ir,ir+.09),'#2a1a1c'],[s(ir+.09,2),white],[gl(.24,.3,r*.17),'#ffffff'],[gl(-.22,-.2,r*.08),'#ffffff']]}
// ---- smooth sculpting. prims: {e:[rx,ry,rz],p,q:[rx,ry,rz]} ellipsoid | {a,b,r:[r1,r2],f:[sx,sy,sz]?} tapered limb; each with c colour, k blend, n bone name, fin, sub (carve), paint (colour only)
export function field(prims,K0=.04){const P=prims.map(o=>{const q={...o,k:o.k??K0,col:new T.Color(o.c||'#ffffff')};if(o.e){q.ir=o.q?new T.Quaternion().setFromEuler(new T.Euler(...o.q)).invert():null;q.p=o.p||[0,0,0]}else{q.ba=[o.b[0]-o.a[0],o.b[1]-o.a[1],o.b[2]-o.a[2]];q.bb=q.ba[0]**2+q.ba[1]**2+q.ba[2]**2||1e-9;q.r=Array.isArray(o.r)?o.r:[o.r,o.r]}return q});const v=V();
 const one=(q,x,y,z)=>{if(q.e){x-=q.p[0];y-=q.p[1];z-=q.p[2];if(q.ir){v.set(x,y,z).applyQuaternion(q.ir);x=v.x;y=v.y;z=v.z}const[a,b,c]=q.e,k0=Math.hypot(x/a,y/b,z/c),k1=Math.hypot(x/a/a,y/b/b,z/c/c);return k1<1e-9?-Math.min(a,b,c):k0*(k0-1)/k1}
  const X=x-q.a[0],Y=y-q.a[1],Z=z-q.a[2],h=Math.min(1,Math.max(0,(X*q.ba[0]+Y*q.ba[1]+Z*q.ba[2])/q.bb));return Math.hypot(X-q.ba[0]*h,Y-q.ba[1]*h,Z-q.ba[2]*h)-(q.r[0]+(q.r[1]-q.r[0])*h)};
 const solid=P.filter(q=>!q.sub&&!q.paint),cut=P.filter(q=>q.sub),paint=P.filter(q=>q.paint);
 const d=(x,y,z)=>{let r=1e3;for(const q of solid){const e=one(q,x,y,z);if(r>e+q.k){r=e;continue}if(e>=r+q.k)continue;const h=.5+.5*(r-e)/q.k;r=r+(e-r)*h-q.k*h*(1-h)}for(const q of cut){const e=-one(q,x,y,z);const h=Math.max(0,Math.min(1,.5-.5*(r-e)/q.k));r=r+(e-r)*h+q.k*h*(1-h)}return r};
 const front=(x,y,z1=1,z0=-1)=>{let z=z1;for(let i=0;i<60&&z>z0;i++){const e=d(x,y,z);if(e<.0004)return z;z-=Math.max(e*.85,.0004)}return NaN};
 return{P,one,d,front,solid,paint}}
export function sculpt(prims,{cell=.02,k=.04,ao=.05,aoc='#5a2a1c',aos=.55,cb=.01,bb=.02,fin='paint',bone,patina=0}={}){const F=field(prims,k),lo=[9,9,9],hi=[-9,-9,-9];for(const q of F.solid){const add=(p,r)=>{for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r);hi[i]=Math.max(hi[i],p[i]+r)}};if(q.e)add(q.p,q.ir?Math.max(...q.e):Math.max(...q.e));else{add(q.a,q.r[0]);add(q.b,q.r[1])}}
 const m=cell*2.2;const N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i]+m*2)/cell)+1),[nx,ny,nz]=N,O=lo.map(v=>v-m),A=new Float32Array(nx*ny*nz).fill(9),I=(i,j,l)=>i+nx*(j+ny*l),B=4;
 for(let c=0;c<nz;c+=B)for(let b=0;b<ny;b+=B)for(let a=0;a<nx;a+=B){const h=B*cell/2,dc=F.d(O[0]+a*cell+h,O[1]+b*cell+h,O[2]+c*cell+h);if(Math.abs(dc)>h*3.4){if(dc<0)for(let l=c;l<Math.min(nz,c+B);l++)for(let j=b;j<Math.min(ny,b+B);j++)A.fill(-9,I(a,j,l),I(Math.min(nx,a+B),j,l));continue}for(let l=c;l<Math.min(nz,c+B);l++)for(let j=b;j<Math.min(ny,b+B);j++)for(let i=a;i<Math.min(nx,a+B);i++)A[I(i,j,l)]=F.d(O[0]+i*cell,O[1]+j*cell,O[2]+l*cell)}
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],w=new Float32Array(8);
 for(let l=0;l<nz-1;l++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let s=0;for(let q=0;q<8;q++){w[q]=A[I(i+(q&1),j+(q>>1&1),l+(q>>2))];if(w[q]<0)s++}if(!s||s===8)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of E){if(w[a]<0===w[b]<0)continue;const t=w[a]/(w[a]-w[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++}id[I(i,j,l)]=pos.length/3;pos.push(O[0]+(i+x/n)*cell,O[1]+(j+y/n)*cell,O[2]+(l+z/n)*cell)}
 const idx=[],quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let l=1;l<nz-1;l++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=A[I(i,j,l)]<0;if(a!==A[I(i+1,j,l)]<0)quad(id[I(i,j-1,l-1)],id[I(i,j,l-1)],id[I(i,j,l)],id[I(i,j-1,l)],a);if(a!==A[I(i,j+1,l)]<0)quad(id[I(i-1,j,l-1)],id[I(i-1,j,l)],id[I(i,j,l)],id[I(i,j,l-1)],a);if(a!==A[I(i,j,l+1)]<0)quad(id[I(i-1,j-1,l)],id[I(i,j-1,l)],id[I(i,j,l)],id[I(i-1,j,l)],a)}
 const n=pos.length/3,P=new Float32Array(pos),Nn=new Float32Array(n*3),C=new Float32Array(n*3),fins=new Float32Array(n*4),bi=new Array(n),col=new T.Color,dark=new T.Color(aoc),h=cell*.25;
 for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2],gx,gy,gz;for(let it=0;it<2;it++){gx=F.d(x+h,y,z)-F.d(x-h,y,z);gy=F.d(x,y+h,z)-F.d(x,y-h,z);gz=F.d(x,y,z+h)-F.d(x,y,z-h);const L=Math.hypot(gx,gy,gz)||1;gx/=L;gy/=L;gz/=L;const e=Math.max(-cell,Math.min(cell,F.d(x,y,z)));x-=gx*e;y-=gy*e;z-=gz*e}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;Nn[i*3]=gx;Nn[i*3+1]=gy;Nn[i*3+2]=gz;
  let mn=9,best;const ds=F.solid.map(q=>{const e=F.one(q,x,y,z);if(e<mn){mn=e;best=q}return e});col.setRGB(0,0,0);let W=0;const bw={};F.solid.forEach((q,j)=>{const wt=Math.exp(-(ds[j]-mn)/cb);col.r+=q.col.r*wt;col.g+=q.col.g*wt;col.b+=q.col.b*wt;W+=wt;const b=q.n??bone;bw[b]=Math.max(bw[b]||0,Math.exp(-(ds[j]-mn)/(q.bb??bb)))});col.multiplyScalar(1/W);
  for(const q of F.paint){const e=F.one(q,x,y,z);const t=T.MathUtils.clamp(.5-e/(q.soft??.02),0,1);col.lerp(q.col,t*(q.o??1))}
  if(ao){const o=T.MathUtils.clamp(1-F.d(x+gx*ao,y+gy*ao,z+gz*ao)/ao,0,1);col.lerp(dark,Math.min(.95,o*aos*1.3))}
  if(patina){const cv=T.MathUtils.clamp((F.d(x-gx*.04,y-gy*.04,z-gz*.04)+.04)/.03,0,1);col.lerp(new T.Color('#ffe9b0'),cv*patina)}
  C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b;fins.set(FIN[best.fin||fin],i*4);bi[i]=Object.entries(bw).sort((a,b)=>b[1]-a[1]).slice(0,4)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setIndex(idx);g.fins=fins;g.bw=bi;g.field=F;return g}
// ---- collector
// add(geo,{n:bone,c,c2,pat:[type,fu,fv],fin,sq:[u,v],tint,p,r,s,grad:[colour,axis,from,to],w:f(x,y,z)->[[bone,weight]..]}). pat types: 1 stripes round, 2 diamonds, 3 dots, 4 rings along
export class Clay{constructor(){this.parts=[];this.base=V()}
 add(geo,o={}){const g=geo.clone();g.fins=geo.fins;g.bw=geo.bw;g.F=geo.field;const M=new T.Matrix4().compose(V(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]),o.ord||'XYZ')),Array.isArray(o.s)?V(...o.s):V(1,1,1).multiplyScalar(o.s??1));if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}g.applyMatrix4(M);if(M.determinant()<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const x=a[i+1];a[i+1]=a[i+2];a[i+2]=x}}if(o.off)g.translate(...o.off);this.parts.push([g,o]);return this}
 // mirror: f(side) called for left (+1, x positive) and right (-1)
 both(f){f(1);f(-1);return this}
 build(bones={},scale=1){let nv=0,ni=0;for(const[g]of this.parts){nv+=g.attributes.position.count;ni+=g.index.count}const A={position:3,normal:3,uv:2,color:3,col2:3,fin:4,pat:4,sq:2,skinWeight:4},B={};for(const k in A)B[k]=new Float32Array(nv*A[k]);const S=new Uint16Array(nv*4),X=new Uint32Array(ni);let v=0,q=0;const c=new T.Color,d=new T.Color,e=new T.Color;
  for(const[g,o]of this.parts){const n=g.attributes.position.count;B.position.set(g.attributes.position.array,v*3);B.normal.set(g.attributes.normal.array,v*3);if(g.attributes.uv)B.uv.set(g.attributes.uv.array,v*2);c.set(o.c||'#ffffff');d.set(o.c2||o.c||'#ffffff');const f=FIN[o.fin||'paint'],pp=o.pat||[0,0,0],sq=o.sq||[24,12];
   for(let i=0;i<n;i++){const j=v+i;if(g.attributes.color&&g.bw)B.color.set([g.attributes.color.getX(i),g.attributes.color.getY(i),g.attributes.color.getZ(i)],j*3);else{e.copy(c);if(o.grad){const t=T.MathUtils.smoothstep(g.attributes.position.array[i*3+o.grad[1]],o.grad[2],o.grad[3]);e.lerp(d.set(o.grad[0]),t);d.set(o.c2||o.c||'#ffffff')}B.color.set([e.r,e.g,e.b],j*3)}B.col2.set([d.r,d.g,d.b],j*3);if(g.fins)for(let l=0;l<4;l++)B.fin[j*4+l]=g.fins[i*4+l];else B.fin.set(f,j*4);B.pat.set([...pp,o.tint??0],j*4);B.sq.set(sq,j*2);
    const w=o.w?o.w(g.attributes.position.getX(i),g.attributes.position.getY(i),g.attributes.position.getZ(i)):g.bw&&!o.n?g.bw[i]:[[o.n,1]];let W=0;for(const x of w)W+=x[1];w.forEach((x,l)=>{const b=bones[x[0]]??0;S[j*4+l]=b;B.skinWeight[j*4+l]=x[1]/W})}
   for(let i=0;i<g.index.count;i++)X[q+i]=g.index.array[i]+v;v+=n;q+=g.index.count}
  const G=new T.BufferGeometry;for(const k in A)G.setAttribute(k,new T.BufferAttribute(B[k],A[k]));G.setAttribute('skinIndex',new T.BufferAttribute(S,4));G.setIndex(new T.BufferAttribute(X,1));if(scale!==1)G.scale(scale,scale,scale);G.computeBoundingSphere();G.computeBoundingBox();this.parts=[];return G}}
// ---- the material
const TIME={value:0};export const tickClay=t=>{TIME.value=t};
export function clayMat({scale=1,instanced=false,rim='#ffb87a',rimK=.3,glint=1,side}={}){const u={ct:TIME,ck:{value:1/scale},cRim:{value:new T.Color(rim).multiplyScalar(rimK)},cLit:{value:0},cGl:{value:glint}};const m=new T.MeshPhysicalMaterial({color:'#ffffff',vertexColors:true,roughness:1,metalness:1,clearcoat:.55,clearcoatRoughness:.22,envMapIntensity:1.5,...(side?{side}:{})});m.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader=q.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 col2;attribute vec4 fin,pat;attribute vec2 sq;varying vec3 vC2,vRp;varying vec4 vFin,vPat;varying vec2 vSq,vU;uniform float ck;${instanced?'attribute vec3 tintc;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
vC2=col2;vFin=fin;vPat=pat;vSq=sq;vU=uv;vRp=position*ck;${instanced?'vColor.rgb=mix(vColor.rgb,vColor.rgb*tintc,pat.w);vC2=mix(vC2,vC2*tintc,pat.w);':''}`);
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vC2,vRp;varying vec4 vFin,vPat;varying vec2 vSq,vU;uniform float ct,cLit,cGl;uniform vec3 cRim;
float cH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 cH3(vec2 p){vec3 q=vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9)));return fract(sin(q)*43758.5453);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
vec3 cGlint=vec3(0.);float cChip=0.,cSeq=0.;vec3 cSn=vec3(0.);
if(vPat.x>.5){vec2 pu=vU*vPat.yz;float s;if(vPat.x<1.5)s=abs(fract(pu.x+pu.y)-.5)*2.-.4;else if(vPat.x<2.5){vec2 a=abs(fract(pu)-.5);s=(a.x+a.y-.5)*1.4;}else if(vPat.x<3.5){pu.x+=.5*floor(mod(pu.y,2.));s=(length(fract(pu)-.5)-.24)*2.;}else s=abs(fract(pu.y)-.5)*2.-.5;float aa=max(fwidth(s),.001);if(aa<1.2)diffuseColor.rgb=mix(vC2,diffuseColor.rgb,smoothstep(-aa,aa,s));else diffuseColor.rgb=mix(diffuseColor.rgb,vC2,.5);}
if(vFin.z>.01){vec2 p=vU*vSq;p.x+=.5*mod(floor(p.y),2.);vec2 id=floor(p),f=fract(p)-.5;float w=max(fwidth(p.x),fwidth(p.y));cSeq=vFin.z*(1.-smoothstep(.35,1.,w));vec3 h=cH3(id);cSn=(h-.5)*cSeq*.8;float dd=length(f*vec2(1.,.92)+vec2(0.,.05));diffuseColor.rgb*=mix(1.,(.72+h.x*.5)*mix(1.15,.3,smoothstep(.35,.52,dd)),cSeq);float g=sin(dot(normalize(vViewPosition),h-.5)*70.+h.y*50.+ct*(.8+h.z));cGlint=(diffuseColor.rgb*.6+.4)*pow(max(g,0.),26.)*step(.45,h.z)*vFin.z*2.6*cGl*(1.-smoothstep(.8,2.2,w));}
if(vFin.w>.01){float gr=cN(vRp*vec3(46.,5.,46.));diffuseColor.rgb*=.93+.12*gr;float n=cN(vRp*13.)*.62+cN(vRp*41.)*.38;float aa=fwidth(n)+.004;float th=.86-vFin.w*.16;cChip=smoothstep(th-aa,th+aa,n);float ed=smoothstep(th-.035-aa,th-.01,n)*(1.-cChip);diffuseColor.rgb*=1.-ed*.3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.41,.22)*(.8+.4*gr),cChip*.9);}
if(vFin.w<-.01){float n=cN(vRp*9.)*.6+cN(vRp*27.)*.4;diffuseColor.rgb*=mix(1.,.62+.62*n,-vFin.w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.2,.12),smoothstep(.7,.86,n)*-vFin.w*.5);}`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(vFin.x,.8,cChip);if(vFin.w<0.)roughnessFactor=clamp(vFin.x+(cN(vRp*18.)-.4)*.3*-vFin.w,.12,1.);`)
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFin.y;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+cSn);')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float nv=clamp(abs(dot(nonPerturbedNormal,normalize(vViewPosition))),0.,1.);totalEmissiveRadiance+=cGlint+diffuseColor.rgb*cRim*(pow(1.-nv,2.6)*1.3+.12);if(cLit>0.)totalEmissiveRadiance+=cLit*mix(vec3(1.,.36,.06),diffuseColor.rgb,.5)*(.1+.62*pow(nv,2.4));}`)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=(1.-metalnessFactor)*(1.-cChip)*smoothstep(.7,.3,vFin.x);')};
 m.customProgramCacheKey=()=>'carnival-clay'+instanced;return m}
