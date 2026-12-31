// Door 24 with the real mouse: a trial push, the answer, and the ending. node tests/snowball-finale.mjs [seed] [slow]
import{open2}from'./snowball-lib.mjs';const seed=+(process.argv[2]||5),slow=process.argv[3];const o=await open2('fin'+seed,{before:'finale',place:'finale',seed,fast:!slow,limit:115000});const f=n=>`shots/snowball/finale-${seed}${n}`;const both=async n=>{for(const r of['A','B'])await o.shot(r,f(n)+`-${r}.png`)};
await both('intro');await o.H.waitForTimeout(slow?6500:2500);await both('start');console.log(JSON.stringify([await o.info('A'),await o.info('B')]));
const push=async(r,v)=>{await o.drag(r,'The star',a=>({x:a.x+52*v[0],y:a.y-52*v[1]}))};const S=(await o.S()).s.star,a=Math.round(S.side/S.k),b=S.side-a*S.k;
await push('A',[1,1]);await both('lean');await push('B',[0,0]);await o.H.waitForTimeout(1900);await both('trial');await o.H.waitForTimeout(3500);
await push('A',[a,S.up[0]]);await push('B',[b,S.up[1]]);await o.solved('finale');await o.H.waitForTimeout(slow?4500:2200);await both('win1');if(slow){await o.H.waitForTimeout(2200);await both('win2');await o.H.waitForTimeout(6500)}await both('win3');await o.end();
