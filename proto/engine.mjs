// Text escape-room engine. A game is a plain object; see snowball-a.mjs for the format.
export function rng(seed){let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const r={next:f,int:(a,b)=>a+Math.floor(f()*(b-a+1)),pick:x=>x[Math.floor(f()*x.length)],shuffle:x=>{x=[...x];for(let i=x.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x},sample:(x,n)=>r.shuffle(x).slice(0,n)};return r}
const other=r=>r==='A'?'B':'A';
const val=(v,c)=>typeof v==='function'?v(c):v;
export const norm=t=>String(t).toLowerCase().replace(/[^a-z0-9 +-]/g,' ').replace(/\s+/g,' ').trim();
export function newState(g,seed){return{seed,s:g.setup(rng(seed)),st:{},solved:[],inv:[],used:[],events:[],cursor:{A:0,B:0},log:[],hints:{},done:false}}
export const open=(g,S)=>g.stages.filter(p=>!S.solved.includes(p.id)&&(p.after||[]).every(a=>S.solved.includes(a)));
function ctx(g,S,p,role){S.st[p.id]??={};return{s:S.s,st:S.st[p.id],role,all:S,
  tell:(to,text)=>S.events.push({to,text}),
  wrong(text){S.log.push({role,stage:p.id,kind:'wrong'});return text},
  solve(text,otherText){if(S.solved.includes(p.id))return text;
    S.solved.push(p.id);for(const n of p.needs||[]){S.inv=S.inv.filter(i=>i!==n);S.used.push(n)}S.inv.push(...(p.gives||[]));
    S.log.push({role,stage:p.id,kind:'solved'});
    S.events.push({to:other(role),text:otherText||text});
    if(S.solved.length===g.stages.length){S.done=true;S.events.push({to:other(role),text:'*** ESCAPED *** '+val(g.outro,{s:S.s})});return text+'\n*** ESCAPED *** '+val(g.outro,{s:S.s})}
    return text+'\n(Something has changed. LOOK again.)'}}}
export function look(g,S,role){if(S.done)return'You have escaped. The game is over.';
  let o=[`== ${g.roles[role].name} ==`];
  for(const p of open(g,S)){const c=ctx(g,S,p,role);const v=val(p.view?.[role],c);if(v)o.push(v);
    const th=Object.keys(p.things?.[role]||{});if(th.length)o.push('  You can inspect: '+th.join(' | '));
    for(const x of Object.values(p.verbs?.[role]||{}))o.push('  Action: '+val(x.usage,c))}
  if(S.inv.length)o.push('Carried between you: '+S.inv.join(', '));return o.join('\n')}
export function act(g,S,role,line){const raw=line.trim(),n=norm(raw),[verb,...rest]=n.split(' ');const arg=rest.join(' ');
  const L=k=>S.log.push({role,stage:open(g,S).map(p=>p.id).join('+'),kind:k,line:raw});
  if(verb==='say'){L('say');S.events.push({to:other(role),text:`PARTNER SAYS: ${raw.slice(4)}`});return'(said)'}
  if(verb==='look'){L('look');return look(g,S,role)}
  if(S.done)return'You have escaped. The game is over.';
  if(verb==='hint'){L('hint');return open(g,S).map(p=>{const k=S.hints[p.id]=Math.min(3,(S.hints[p.id]||0)+1);return`HINT ${k}/3: ${val(p.hints[k-1],ctx(g,S,p,role))}`}).join('\n')}
  if(verb==='inspect'){L('inspect');for(const p of open(g,S)){const t=p.things?.[role]||{};const k=Object.keys(t).find(k=>norm(k)===arg)||Object.keys(t).find(k=>arg&&norm(k).includes(arg));if(k)return val(t[k],ctx(g,S,p,role))}if(arg&&S.inv.some(i=>norm(i).includes(arg)))return'You are carrying it. LOOK shows where it can be used.';return'Nothing like that here (any more).'}
  for(const p of open(g,S)){const v=p.verbs?.[role]?.[verb];if(v){L('act');return v.do(arg,ctx(g,S,p,role))}}
  L('unknown');return'That does nothing. Try LOOK for what you can do.'}
export function unread(S,role){const out=S.events.slice(S.cursor[role]).filter(e=>e.to===role||e.to==='both').map(e=>'>> '+e.text);S.cursor[role]=S.events.length;return out}
export function stats(g,S){const by={};for(const p of g.stages){const l=S.log.filter(x=>(x.stage||'').split('+').includes(p.id));by[p.id]={actions:l.filter(x=>x.kind!=='solved').length,A:l.filter(x=>x.role==='A').length,B:l.filter(x=>x.role==='B').length,wrong:l.filter(x=>x.kind==='wrong').length,hints:S.hints[p.id]||0,solved:S.solved.includes(p.id)}}return{done:S.done,by}}
