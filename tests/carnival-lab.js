// Test page for The Midnight Carnival without the lobby or the network: messages go through window.__tx / window.__rx.
import{createSession}from'../src/engine/session.js';import{createStage}from'../src/engine/core.js';import{createHud}from'../src/engine/ui.js';import{audio}from'../src/engine/audio.js';import{META,useFont}from'../src/rooms/meta.js';import R from'../src/rooms/carnival.js';
const M=META.find(m=>m.id==='carnival');const role=window.__role,host=role==='A';const hud=createHud({onHint:()=>session.act('hint'),onMenu(){}});hud.status('direct');const stage=createStage(document.body,R.stage);let room=null;document.documentElement.style.setProperty('--accent',M.color);
const net={send:m=>window.__tx(JSON.stringify(m)),volatile:m=>window.__tx(JSON.stringify(m))};
const session=createSession({game:R.game,role,host,net,saveKey:'lab-'+role,onChange(S){hud.held(S.inv);room?.update(S)},onEvent(t,l){if(!room?.event?.(t,l))hud.say(t)},onVolatile:m=>room?.pose?.(m)});
window.__rx=s=>session.receive(JSON.parse(s));document.addEventListener('pointerdown',()=>audio(),{once:true});
useFont(M).then(()=>{const go=()=>{if(!session.S)return setTimeout(go,30);room=R.create({stage,hud,session,role,soft:false,send:m=>net.volatile({t:'p',...m})});room.update(session.S);window.__game={stage,session,room,hud,role,net};if(host)session.start()};go()});
