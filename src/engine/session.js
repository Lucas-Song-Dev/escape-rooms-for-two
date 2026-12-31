// Runs a prototype puzzle file as the live game. The host owns the state; the guest sends commands and mirrors snapshots.
import{newState,act,open}from'../../proto/engine.mjs';
export function createSession({game,role,host,net,saveKey,onChange,onEvent,onVolatile,onPeer}){
 let S=null,shown=0,rev=0;const load=()=>{try{return JSON.parse(localStorage.getItem(saveKey))}catch{return null}};const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify({S,rev,shown}))}catch{}};
 const old=load();if(old?.S){S=old.S;rev=old.rev||0;shown=old.shown||0}else if(host)S=newState(game,(Math.random()*2**32)>>>0);
 const push=()=>net?.send({t:'S',S,rev});
 function flush(){if(!S)return;const ev=S.events.slice(shown).filter(e=>e.to===role||e.to==='both');shown=S.events.length;save();onChange?.(S);ev.forEach(e=>onEvent?.(e.text))}
 function run(r,line){const text=act(game,S,r,line);rev++;return text}
 const api={get S(){return S},get ready(){return!!S},role,host,isOpen:id=>!!S&&open(game,S).some(p=>p.id===id),solved:id=>!!S&&S.solved.includes(id),
  st:id=>S?.st[id]||{},
  // act(line) resolves with the reply text for this player
  act(line){if(!S)return;if(host){const t=run(role,line);push();flush();onEvent?.(t,line)}else net.send({t:'act',line})},
  receive(m){if(m.t==='_peer'){if(host)push();else net.send({t:'want',rev});onPeer?.()}
   else if(m.t==='want'&&host){push()}
   else if(m.t==='act'&&host){const other=role==='A'?'B':'A';const t=run(other,m.line);push();net.send({t:'reply',text:t,line:m.line});flush()}
   else if(m.t==='S'&&!host){if(m.rev<rev&&S&&S.seed===m.S.seed&&!m.force)return;if(S&&S.seed!==m.S.seed)shown=0;S=m.S;rev=m.rev;flush()}
   else if(m.t==='reply')onEvent?.(m.text,m.line);else onVolatile?.(m)},
  restart(){if(!host)return net.send({t:'act',line:'look'});S=newState(game,(Math.random()*2**32)>>>0);rev++;shown=0;push();flush()},
  start(){if(host)push();flush()}};
 return api}
