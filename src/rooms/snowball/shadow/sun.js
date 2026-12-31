// The one rule both windows share: where the lamp is on Snowball's wall -> where the "sun" stands over Ginger's village.
export const HEAD=5,REACH=[3.2,5.8,8.4],D0=14;// height of the clock head; distance of the three sleeping spots from the tower
export const CY=.35,RX=5.2,RY=2.75,GAP=.58;// ring of hook boards on the wall, spacing of high / middle / low
export const hookAt=(h,l)=>[RX*Math.sin(h*Math.PI/4),CY+RY*Math.cos(h*Math.PI/4)+(1-l)*GAP];
export const HOOKS=[...Array(24)].map((_,i)=>({h:i/3|0,l:i%3,p:hookAt(i/3|0,i%3)}));
// lamp position on the wall -> a: hook number as a smooth angle, l: smooth height 0 high..2 low, m: 0 in the doorway (straight overhead) .. 1 at the ring
export function read(x,y){let vx=0,vy=0,L=0,W=0,W0=1/(x*x+(y-CY)**2+.001)**2;for(const q of HOOKS){const w=1/((x-q.p[0])**2+(y-q.p[1])**2+.001)**2,t=q.h*Math.PI/4;vx+=Math.sin(t)*w;vy+=Math.cos(t)*w;L+=q.l*w;W+=w}
 const m=Math.min(1,Math.hypot(vx,vy)/(W+W0*3)/.9);return{a:((Math.atan2(vx,vy)*4/Math.PI)%8+8)%8,l:L/W,m}}
export const laneDir=d=>[Math.sin(d*Math.PI/4),-Math.cos(d*Math.PI/4)];// clockwise seen from above
export const spotOf=(d,l)=>{const[x,z]=laneDir(d);return[x*REACH[l],z*REACH[l]]};
export function sunAt({a,l,m},turn){const P=REACH[0]+(REACH[1]-REACH[0])*l,[x,z]=laneDir(a+turn);return[-x*D0*m,HEAD+D0*HEAD/P,-z*D0*m+.02]}
export const shadeAt=([x,y,z])=>{const k=-HEAD/(y-HEAD);return[x*k,z*k]};// centre of the tower's shade on the ground for a sun position
