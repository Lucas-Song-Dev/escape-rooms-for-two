// A second scene drawn into a texture. With no camera of its own the surface acts as a window: what is behind it lines up with the viewer.
import*as T from'three';
export function createPortal(stage,{scene=new T.Scene,camera=null,w,h,scale=.5,fps=30,tint='#ffffff',frost=0}={}){
 const rt=new T.WebGLRenderTarget(w||8,h||8,{type:T.HalfFloatType,samples:2});const res=new T.Vector2;
 const material=new T.ShaderMaterial({uniforms:{m:{value:rt.texture},r:{value:new T.Vector2(1,1)},own:{value:0},tint:{value:new T.Color(tint)},gain:{value:1},frost:{value:frost},t:{value:0},dark:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D m;uniform vec2 r;uniform float own,gain,frost,t,dark;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 p=mix(gl_FragCoord.xy/r,u,own);float e=min(min(u.x,1.-u.x),min(u.y,1.-u.y));float sp=n(u*7.)*.6+n(u*31.)*.4;float fr=frost*smoothstep(.34,.0,e+sp*.12);p+=(vec2(n(u*60.),n(u*60.+9.))-.5)*.012*fr;vec3 c=texture2D(m,p).rgb*tint*gain;c=mix(c,vec3(.10,.13,.15)*(.4+sp),fr*.75);c*=1.-smoothstep(.62,.95,sp)*.35;c*=smoothstep(0.,.03,e);gl_FragColor=vec4(c*(1.-dark),1.);}`});
 let acc=9;const P={scene,camera,rt,material,uniforms:material.uniforms,active:true,surface:null,frame:null,
  render(dt,t){if(!P.active)return;material.uniforms.t.value=t;stage.r.getDrawingBufferSize(res);material.uniforms.r.value.copy(res);material.uniforms.own.value=P.camera?1:0;if(fps){acc+=dt;if(acc<1/fps)return;acc=0}
   if(!w){const W=Math.max(8,Math.round(res.x*scale)),H=Math.max(8,Math.round(res.y*scale));if(rt.width!==W||rt.height!==H)rt.setSize(W,H)}
   P.frame?.(dt,t);const o=stage.r.getRenderTarget();stage.r.setRenderTarget(rt);stage.r.clear();const c=P.camera||stage.camera;if(!P.camera)c.updateMatrixWorld();stage.r.render(P.scene,c);stage.r.setRenderTarget(o)}};
 return P}
