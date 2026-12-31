// Heads-up display: captions, notes to read, held items, hints, partner status, pings.
const css=`
:root{--ink:#fff7ea;--pane:rgba(18,14,22,.78);--accent:#ffcf7a;--font:'Nunito',system-ui,sans-serif;--title:'Fraunces',Georgia,serif}
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#07060a;color:var(--ink);font:16px/1.5 var(--font);user-select:none}
canvas{display:block;position:fixed;inset:0}button,input{font:inherit;color:inherit}
button{cursor:pointer;border:0;border-radius:10px;padding:10px 16px;background:rgba(255,255,255,.12);color:var(--ink)}button:hover{background:rgba(255,255,255,.22)}button:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}button.main{background:var(--accent);color:#1b1206;font-weight:700}
#hud{position:fixed;inset:0;pointer-events:none;z-index:5}#hud>*{pointer-events:auto}
#stat{position:absolute;top:14px;left:16px;font-size:14px;background:var(--pane);padding:6px 12px;border-radius:99px;display:flex;gap:8px;align-items:center}#stat i{width:9px;height:9px;border-radius:9px;background:#e6a23c}#stat.ok i{background:#6fd08c}#stat.bad i{background:#ff6b5e}
#tools{position:absolute;top:12px;right:14px;display:flex;gap:8px}#tools button{background:var(--pane);font-size:14px;padding:8px 14px}
#held{position:absolute;bottom:18px;left:16px;display:flex;gap:8px;max-width:45vw;flex-wrap:wrap;pointer-events:none}#held span{background:var(--pane);border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:6px 12px;font-size:14px}
#cap{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);width:min(760px,86vw);display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none}#cap p{margin:0;background:var(--pane);padding:10px 18px;border-radius:12px;font-size:18px;text-align:center;animation:in .3s;transition:opacity .6s;white-space:pre-line}
#tip{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);font-size:15px;opacity:0;transition:opacity .15s;background:var(--pane);padding:5px 14px;border-radius:99px;pointer-events:none}
#dot{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:9px;background:#fff;opacity:.55;display:none;pointer-events:none}#dot.on{width:14px;height:14px;margin:-7px;opacity:1;background:transparent;border:2px solid var(--accent)}
#panel{position:absolute;inset:0;display:none;place-items:center;background:rgba(5,4,8,.55)}#panel.on{display:grid}#panel .box{background:#1b1622;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:26px 28px;max-width:min(680px,90vw);max-height:84vh;overflow:auto;box-shadow:0 20px 80px #000a}
#panel .paper{background:#f3e6c8;color:#3b2a1a;font-family:var(--title);font-size:20px;line-height:1.5}#panel h2{font-family:var(--title);font-weight:var(--tw,600);margin:0 0 10px;font-size:28px}#panel .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}#panel .paper button{background:#3b2a1a;color:#f3e6c8}
#ping{position:absolute;pointer-events:none;width:44px;height:44px;margin:-22px;border:3px solid var(--accent);border-radius:99px;opacity:0}
@keyframes in{from{opacity:0;transform:translateY(8px)}}@keyframes ping{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(2.2)}}@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important}}`;
export function injectCss(extra=''){const s=document.createElement('style');s.textContent=css+extra;document.head.append(s)}
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};export{el};
export function createHud({onHint,onMenu}){injectCss();const $={};const hud=el('div',{id:'hud'});
 for(const id of['stat','tools','held','cap','tip','dot','panel','ping'])hud.append($[id]=el('div',{id}));$.panel.setAttribute('role','dialog');document.body.append(hud);
 $.stat.append(el('i'),el('span',{textContent:'Connecting…'}));$.tools.append(el('button',{id:'hint',textContent:'Hint',onclick:()=>onHint?.()}),el('button',{id:'menu',textContent:'Menu',onclick:()=>onMenu?.()}));
 let closeCb=null;const api={$,
  status(s){const m={connecting:'Connecting…',waiting:'Waiting for your partner…',direct:'Together (direct link)',relay:'Together (relay)',lost:'Partner lost connection. Holding your place…',full:'This room already has two players.'};$.stat.className=s==='direct'||s==='relay'?'ok':s==='lost'||s==='full'?'bad':'';$.stat.lastChild.textContent=m[s]||s},
  say(t,sec){if(!t)return;const p=el('p',{textContent:t});$.cap.append(p);while($.cap.children.length>3)$.cap.firstChild.remove();setTimeout(()=>{p.style.opacity=0;setTimeout(()=>p.remove(),700)},(sec??Math.max(4.5,t.length*.065))*1000)},
  tip(t){$.tip.textContent=t||'';$.tip.style.opacity=t?1:0;$.dot.className=t?'on':''},walk(v){$.dot.style.display=v?'block':'none'},
  held(list){$.held.replaceChildren(...list.map(x=>el('span',{textContent:x})))},
  panel(content,{paper=false,onClose,close='Close'}={}){closeCb=onClose;document.exitPointerLock?.();const b=el('div',{className:'box'+(paper?' paper':'')});b.append(...[].concat(content));if(close){const c=el('button',{textContent:close,onclick:()=>api.close()});const row=b.querySelector('.row')||b.appendChild(el('div',{className:'row'}));row.append(c)}$.panel.replaceChildren(b);$.panel.className='on';b.querySelector('input,button')?.focus();return b},
  note(title,text){return api.panel([el('h2',{textContent:title}),el('div',{textContent:text,style:'white-space:pre-line'})],{paper:true})},
  close(){if($.panel.className!=='on')return;$.panel.className='';$.panel.replaceChildren();const f=closeCb;closeCb=null;f?.()},get open(){return $.panel.className==='on'},
  ping(x,y){Object.assign($.ping.style,{left:x+'px',top:y+'px',animation:'none'});$.ping.offsetWidth;$.ping.style.animation='ping 1.1s ease-out'}};
 addEventListener('keydown',e=>{if(e.key==='Escape')api.close()});$.panel.addEventListener('pointerdown',e=>{if(e.target===$.panel&&$.panel.querySelector('.row'))api.close()});return api}
