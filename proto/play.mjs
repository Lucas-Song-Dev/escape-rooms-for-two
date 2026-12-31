// node proto/play.mjs <game> <session> <A|B> <command...>
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';
import{newState,act,look,unread,stats}from'./engine.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));const[game,session,role,...cmd]=process.argv.slice(2);const line=cmd.join(' ')||'look';
if(!/^[\w-]+$/.test(game||'')||!/^[\w-]+$/.test(session||''))throw Error('usage: play.mjs <game> <session> <A|B|stats> <command>');
const g=(await import(`./${game}.mjs`)).default;const f=path.join(dir,'sessions',`${game}.${session}.json`),lk=f+'.lock';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function tx(fn){for(let i=0;;i++){try{fs.mkdirSync(lk);break}catch{try{if(Date.now()-fs.statSync(lk).mtimeMs>8000)fs.rmdirSync(lk)}catch{}if(i>600)throw Error('locked');await sleep(25)}}
  try{let h=0;for(const ch of game+session)h=(h*31+ch.charCodeAt(0))>>>0;const S=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):newState(g,h);const o=fn(S);fs.writeFileSync(f+'.tmp',JSON.stringify(S));fs.renameSync(f+'.tmp',f);return o}finally{try{fs.rmdirSync(lk)}catch{}}}
const show=(e,t)=>console.log([...e,t].filter(Boolean).join('\n'));
if(role==='stats')console.log(JSON.stringify(await tx(S=>stats(g,S)),null,1));
else if(role!=='A'&&role!=='B')throw Error('role must be A or B');
else if(line==='wait'){let e=[];for(let i=0;i<180&&!e.length;i++){e=await tx(S=>unread(S,role));if(!e.length)await sleep(500)}show(e,e.length?'':'(nothing happened for 90 seconds)')}
else if(line==='start')show([],g.roles[role].intro+'\n\n'+await tx(S=>look(g,S,role)));
else{const r=await tx(S=>{const e=unread(S,role);const t=act(g,S,role,line);return[e,t]});show(...r)}
