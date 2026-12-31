// Rejects a game with unreachable stages, reused/unused items or areas, one-sided stages, guessable locks, or a broken solution.
import fs from 'node:fs';import{newState,act,open,look}from'./engine.mjs';
const dir=new URL('.',import.meta.url);const only=process.argv.slice(2);let bad=0;
const skip=['engine.mjs','play.mjs','check.mjs'];
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.mjs')&&!skip.includes(f)&&(!only.length||only.includes(f.replace('.mjs',''))))){
  const g=(await import(new URL(f,dir))).default,E=[];const need={},give={},area={};
  for(const p of g.stages){for(const n of p.needs||[])need[n]=(need[n]||0)+1;for(const n of p.gives||[])give[n]=(give[n]||0)+1;
    for(const r of['A','B']){for(const t of Object.keys(p.things?.[r]||{})){const k=r+':'+t;if(area[k])E.push(`area "${k}" used in ${area[k]} and ${p.id}`);area[k]=p.id}
      if(!p.quick&&!p.things?.[r]&&!p.verbs?.[r])E.push(`${p.id}: role ${r} has nothing to do`)}
    if(!p.quick&&!(p.combos>=20))E.push(`${p.id}: combos must be >=20 (guess resistance)`);if(p.hints?.length!==3)E.push(`${p.id}: needs 3 hints`)}
  for(const n in need)if(need[n]!==1||give[n]!==1)E.push(`item "${n}" given ${give[n]||0}x, needed ${need[n]}x`);
  for(const n in give)if(!need[n])E.push(`item "${n}" never used`);
  if(g.v2){const col=g.collect||[],by={};for(const p of g.stages)for(const n of p.gives||[])by[n]=p.id;
    if(g.stages.length<12||g.stages.length>14)E.push(`v2: ${g.stages.length} stages, want 12-14`);if(g.stages.filter(p=>p.quick).length<5)E.push('v2: want at least 5 quick steps');
    if(col.length!==8)E.push(`v2: collect needs 8 items, has ${col.length}`);const ends=new Set(g.stages.filter(p=>(p.needs||[]).some(n=>col.includes(n))).map(p=>p.id));if(ends.size!==1)E.push('v2: all collected items must be used in one finale stage');
    if(new Set(col.map(n=>by[n])).size!==col.length)E.push('v2: each collected item must come from a different stage');
    for(const p of g.stages)for(const n of p.needs||[])if(!col.includes(n)&&!(p.after||[]).includes(by[n]))E.push(`v2: "${n}" from ${by[n]} is not used in the very next stage (${p.id})`);
    if(!g.stages.some(p=>p.quick&&(p.needs||[]).length))E.push('v2: no quick step uses an item')}
  for(let seed=1;seed<=60&&E.length<8;seed++){const S=newState(g,seed);let guard=0;
    try{while(!S.done&&guard++<40){const o=open(g,S);if(!o.length){E.push(`seed ${seed}: nothing open`);break}const p=o[0];
      for(const n of p.needs||[])if(!S.inv.includes(n))E.push(`${p.id} opens before "${n}" is available`);
      look(g,S,'A');look(g,S,'B');for(const r of['A','B'])for(const t of Object.keys(p.things?.[r]||{})){const x=act(g,S,r,'inspect '+t);if(typeof x!=='string'||/undefined|NaN|\[object/.test(x))E.push(`${p.id}: bad text for ${t}: ${x}`)}
      for(const[r,c]of p.solution(S.s,S.st[p.id]||{}))act(g,S,r,c);
      if(!S.solved.includes(p.id)){E.push(`seed ${seed}: solution fails at ${p.id}`);break}}
    }catch(e){E.push(`seed ${seed}: ${e.stack.split('\n').slice(0,2)}`)}}
  console.log(`${E.length?'FAIL':'ok  '} ${f} (${g.stages.length} stages)`);E.slice(0,8).forEach(e=>console.log('   '+e));bad+=E.length}
process.exit(bad?1:0);
