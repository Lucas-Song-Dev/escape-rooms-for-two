/* One way to use things, in every room.
 Walking scenes: stand near a thing and a tag "E  label" appears over it. E uses it. Clicking a far thing walks there first.
 Still scenes:   point at a thing and the same tag appears over it. Click or E uses it.
 Markers:        a small crisp pointer floats over the things that matter right now (st.interact.mark). No glow needed.
 st.interact.enable({walking:()=>character|null, approach:(x,z,then)=>void, reach, firstPerson, pointers:3, tagY, tagPos:()=>[x,y]|null})   called once by a room's shell
 register options that matter here: label, verb ('Hang the lamp': replaces label in the tag), remote:true (can be used from afar while walking), reach:metres (default from enable), noE:true (never offered by E), tagAt:[x,y,z] (local offset of the tag)
*/
import*as T from'three';
const css=`#tag{position:fixed;left:0;top:0;z-index:4;pointer-events:none;display:flex;align-items:center;gap:9px;background:rgba(16,12,20,.9);color:#fff;border-radius:12px;padding:6px 14px 6px 7px;font:700 17px/1.2 var(--font);white-space:nowrap;opacity:0;transition:opacity .12s;will-change:transform}
#tag b{display:grid;place-items:center;min-width:30px;height:30px;padding:0 8px;border-radius:7px;background:#fff;color:#16101a;font:800 17px/1 system-ui,sans-serif;box-shadow:0 3px 0 #b9b2c4}
.mk{position:fixed;left:0;top:0;z-index:3;pointer-events:none;width:0;height:0;opacity:0;transition:opacity .2s;will-change:transform}.mk i{position:absolute;left:-10px;top:-22px;width:20px;height:20px;background:#ffd23f;border:3px solid #16101a;border-radius:4px 4px 12px 4px;transform:rotate(45deg);animation:mkb 1.1s ease-in-out infinite alternate}@keyframes mkb{to{top:-30px}}@media(prefers-reduced-motion:reduce){.mk i{animation:none}}`;
export function createInteract(st){let opt=null,cur=null,tag=null,key=null,txt=null,hov=null;const marks=new Set,v=new T.Vector3,w=new T.Vector3,b3=new T.Box3;
 const box=h=>{const n=st.time;if(!h._b||n-h._bt>.35||n<h._bt){h._b=(h._b||new T.Box3).setFromObject(h.obj);h._bt=n}return h._b};
 const open=h=>h.enabled?.()??true,name=h=>h.verb?(typeof h.verb==='function'?h.verb():h.verb):typeof h.label==='function'?h.label():h.label||'';
 const shown=o=>{for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===st.scene)return true}return false};
 const gap=(h,p)=>{const b=box(h);return Math.hypot(Math.max(b.min.x-p.x,0,p.x-b.max.x),Math.max(b.min.z-p.z,0,p.z-b.max.z))};
 const walker=()=>opt?.walking?.()||null;
 const fire=h=>{const c=box(h).getCenter(new T.Vector3),x={point:c,object:h.obj,distance:c.distanceTo(st.camera.position),uv:null};h.down?.(x);if(h.drag)h.drop?.();h.up?.();h.on?.(x)};
 const api={enable(o){opt={reach:1.25,...o};if(tag)return;const s=document.createElement('style');s.textContent=css;document.head.append(s);tag=document.createElement('div');tag.id='tag';key=document.createElement('b');key.textContent='E';txt=document.createElement('span');tag.append(key,txt);document.body.append(tag)},
  get on(){return!!opt},get current(){return cur},fire,gap,
  mark(obj,{on=()=>true,at=[0,0,0]}={}){const m={obj,on,at:new T.Vector3(...at),e:null};marks.add(m);return()=>{m.e?.remove();marks.delete(m)}},
  // core asks before a click is carried out; false = handled here (the character walks over first)
  gate(x){const me=walker();if(!me||!opt.approach||x.h.remote)return true;const p=me.getWorldPosition(w);const R=x.h.reach??opt.reach,d=gap(x.h,p);if(d<=R+.15)return true;const b=box(x.h),cx=T.MathUtils.clamp(p.x,b.min.x,b.max.x),cz=T.MathUtils.clamp(p.z,b.min.z,b.max.z),k=Math.min(1,(R*.6)/d);opt.approach(cx+(p.x-cx)*k,cz+(p.z-cz)*k,()=>{if(open(x.h)&&walker())x.h.on?.(x.x)});return false}};
 st.tick(()=>{if(!opt)return;const me=walker();cur=null;
  if(me){const p=me.getWorldPosition(v),fx=Math.sin(me.rotation.y),fz=Math.cos(me.rotation.y);let best=9e9;for(const h of st.hot){if(h.noE||!h.on&&!h.down||!shown(h.obj)||!open(h))continue;const b=box(h);if(b.max.x-b.min.x>7&&b.max.z-b.min.z>7)continue;const d=gap(h,p);if(d>(h.reach??opt.reach))continue;const dx=(b.min.x+b.max.x)/2-p.x,dz=(b.min.z+b.max.z)/2-p.z,l=Math.hypot(dx,dz)||1;const face=(dx*fx+dz*fz)/l;if(opt.firstPerson&&h!==hov&&(face<.35||hov&&(hov.on||hov.down)&&open(hov)))continue;const q=d+.55*(1-face)+(h===hov?-1:0);if(q<best){best=q;cur=h}}if(!cur&&hov&&hov.remote)cur=hov}
  else cur=hov&&(hov.on||hov.down)?hov:null;
  if(cur){const b=box(cur);b.getCenter(w);if(cur.tagAt)w.set(...cur.tagAt).applyMatrix4(cur.obj.matrixWorld);else w.y=b.max.y;w.project(st.camera);const n=name(cur);if(w.z<1&&n){if(txt.textContent!==n)txt.textContent=n;const can=!!(cur.on||!cur.drag);key.textContent=can?'E':'drag';const W=tag.offsetWidth/2;let y=(1-w.y)/2*innerHeight-44;if(st.centered)y=innerHeight/2+(opt.tagY??26);const fix=st.centered&&opt.tagPos?.();if(fix){w.x=fix[0]*2/innerWidth;y=innerHeight/2+fix[1]}tag.style.transform=`translate(${T.MathUtils.clamp((w.x+1)/2*innerWidth,W+10,innerWidth-W-10)-W}px,${T.MathUtils.clamp(y,58,innerHeight-(fix?50:170))}px)`;tag.style.opacity=1}else tag.style.opacity=0}else tag.style.opacity=0;
  let n=0;for(const m of marks){let s=n<(opt.pointers??3)&&m.on()&&shown(m.obj);if(s){w.copy(m.at).applyMatrix4(m.obj.matrixWorld).project(st.camera);s=w.z<1&&Math.abs(w.x)<1&&Math.abs(w.y)<1;if(s&&cur&&(cur.obj===m.obj||cur.obj.getObjectById?.(m.obj.id)||m.obj.getObjectById?.(cur.obj.id)))s=false}
   if(s){n++;if(!m.e){m.e=document.createElement('div');m.e.className='mk';m.e.append(document.createElement('i'));document.body.append(m.e)}m.e.style.transform=`translate(${(w.x+1)/2*innerWidth}px,${(1-w.y)/2*innerHeight}px)`}if(m.e)m.e.style.opacity=s?1:0}});
 api.hover=h=>hov=h;
 addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.repeat||!opt||!cur||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||document.querySelector('#panel.on')||document.getElementById('fade'))return;e.preventDefault();const h=cur;if(open(h))fire(h)});
 return api}
// --- quieter scenery: decorations lose colour and a little light, so that what matters stands out ---
// mute(root,{keep:[objects],sat,dim}) gives every mesh under root a quieter twin of its material, except usable things, characters and whatever is in keep.
const GLSL=`#include <color_fragment>
 {float ql=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(ql),diffuseColor.rgb,quiet.x)*quiet.y,quiet.z);}`;
for(const k of['standard','physical','basic','lambert','phong']){const L=T.ShaderLib[k];if(!L||L.uniforms.quiet)continue;L.uniforms.quiet={value:new T.Vector3(1,1,0)};L.fragmentShader=L.fragmentShader.replace('void main()','uniform vec3 quiet;\nvoid main()').replace('#include <color_fragment>',GLSL)}
const twins=new WeakMap;
export function mute(root,{keep=[],sat=.5,dim=.82}={}){const no=new Set(keep.filter(Boolean));const walk=o=>{if(no.has(o)||o.userData.hot||o.userData.live||o.userData.loud)return;if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.isSprite&&!o.material.isShaderMaterial&&!o.userData.quiet){const s=o.material,id=sat+'/'+dim;let t=twins.get(s);if(!t)twins.set(s,t={});if(!t[id]){const c=s.clone(),key=s.customProgramCacheKey,was=s.onBeforeCompile;c.onBeforeCompile=function(sh,r){was.call(s,sh,r);sh.uniforms.quiet={value:new T.Vector3(sat,dim,1)}};c.customProgramCacheKey=()=>key.call(s);if(c.emissiveIntensity)c.emissiveIntensity*=.6;t[id]=c}o.userData.quiet=s;o.material=t[id]}for(const c of o.children)walk(c)};walk(root)}
export function unmute(root){root.traverse(o=>{if(o.userData.quiet){o.material=o.userData.quiet;o.userData.quiet=null}})}
