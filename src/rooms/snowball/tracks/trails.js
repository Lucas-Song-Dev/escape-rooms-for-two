// Pure geometry for door 7: five trails that meet exactly at the five required crossings and nowhere else.
// Everything follows from the setup values, so both windows and a refresh agree. Units: field is 2*FX by 2*FZ.
export const FX=10.6,FZ=6.6;
const T=-FZ,B=FZ,L=-FX,R=FX;
// Per kind of extra crossing: slot of every pair, then the waypoints of trail 0..4 (a pair name means "through that crossing").
const PLAN={
 '03':{at:{'01':[-6.6,-2.9],'12':[.2,-1.9],'23':[-1.1,3],'03':[-7,2.1],'34':[6.2,1.6]},run:[[[-5.4,T],'01','03',[-8,B]],[[L,-3.6],'01','12',[4.4,T]],[[-1.2,T],'12','23',[.6,B]],[[L,1.2],'03','23','34',[R,.4]],[[7.6,T],'34',[5.2,B]]]},
 '02':{at:{'01':[-4.2,-2.6],'02':[-.6,2.9],'12':[-7.6,2.1],'23':[5.8,2.6],'34':[6.6,-2.6]},run:[[[-8.2,T],'01','02',[1.6,B]],[[-.6,T],'01','12',[-8.9,B]],[[L,1.3],'12','02','23',[R,3.4]],[[4.6,B],'23','34',[8,T]],[[R,-1.6],'34',[3,T]]]},
 '13':{at:{'23':[-3.4,-3.3],'12':[.6,1.1],'13':[-6.4,-.2],'34':[-6.9,3.7],'01':[6.4,.3]},run:[[[4.8,T],'01',[7.6,B]],[[L,-1.2],'13','12','01',[R,1.4]],[[-7.8,T],'23','12',[3,B]],[[.6,T],'23','13','34',[-8.6,B]],[[L,3.2],'34',[-3.4,B]]]}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507)^Math.imul(h^h>>>13,3266489909);return(h>>>0)/4294967296}};
// Smooth line through points, sampled about every .08 units
function smooth(p){const q=[[2*p[0][0]-p[1][0],2*p[0][1]-p[1][1]],...p,[2*p.at(-1)[0]-p.at(-2)[0],2*p.at(-1)[1]-p.at(-2)[1]]],o=[];
 for(let i=1;i<q.length-2;i++){const[a,b,c,d]=[q[i-1],q[i],q[i+1],q[i+2]],k=(u,v)=>Math.sqrt(Math.hypot(u[0]-v[0],u[1]-v[1])),t1=k(a,b),t2=t1+k(b,c),t3=t2+k(c,d),n=Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])/.08);
  for(let j=0;j<n;j++){const t=t1+(t2-t1)*j/n,m=(u,v,x,y)=>[0,1].map(z=>u[z]*(y-t)/(y-x)+v[z]*(t-x)/(y-x));const A=m(a,b,0,t1),Bq=m(b,c,t1,t2),C=m(c,d,t2,t3);const D=[0,1].map(z=>A[z]*(t2-t)/t2+Bq[z]*t/t2),E=[0,1].map(z=>Bq[z]*(t3-t)/(t3-t1)+C[z]*(t-t1)/(t3-t1));o.push([0,1].map(z=>D[z]*(t2-t)/(t2-t1)+E[z]*(t-t1)/(t2-t1)))}}o.push(p.at(-1));return o}
// -> {spots:[[x,z] per crossing], trails:[polyline per animal, first point = where it came in]}
export function layout(s){const pos=s.order.map((_,a)=>s.order.indexOf(a)),name=x=>[pos[x.under],pos[x.over]].sort().join(''),names=s.cross.map(name),plan=PLAN[['03','02','13'].find(k=>names.includes(k))],r=hash(s.order.join()+names.join()+s.turn);r();
 const fx=r()<.5?-1:1,fz=r()<.5?-1:1,at={};for(const k in plan.at)at[k]=[fx*(plan.at[k][0]+(r()-.5)*.7),fz*(plan.at[k][1]+(r()-.5)*.6)];
 const trails=[];plan.run.forEach((w,i)=>{const line=smooth(w.map(p=>typeof p==='string'?at[p]:[p[0]*fx,p[1]*fz]));trails[s.order[i]]=r()<.5?line.reverse():line});return{spots:names.map(n=>at[n]),trails}}
