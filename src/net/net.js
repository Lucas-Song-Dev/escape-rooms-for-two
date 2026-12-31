// Two-player link. Encrypted relays connect first (work through any firewall that allows HTTPS); a PeerJS direct link takes over when it opens.
// Reliable messages are numbered, acknowledged and resent, so switching between links never loses or repeats one.
import mqtt from 'mqtt';
import{Peer}from'peerjs';
const RELAYS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const te=new TextEncoder,td=new TextDecoder;
export function newCode(){const b=crypto.getRandomValues(new Uint8Array(10));const s=[...b].map(x=>ABC[x%ABC.length]).join('');return s.slice(0,5)+'-'+s.slice(5)}
export const cleanCode=c=>{const s=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return s.length===10?s.slice(0,5)+'-'+s.slice(5):null};
export async function createNet({code,host,clientId,onMessage,onStatus,direct=true,relay=true}){
 const base=await crypto.subtle.importKey('raw',te.encode(cleanCode(code)),'PBKDF2',false,['deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('two-rooms-v1'),iterations:150000},base,512));
 const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);
 const topic='trm1/'+[...bits.slice(32,48)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const me=clientId,sess=Math.random().toString(36).slice(2,10);
 let peer=null,peerSess=null,lastSeen=0,seq=0,expect=1,closed=false,conn=null,P=null,early=new Map,out=new Map,status='';
 const relays=relay?RELAYS.map(u=>{const c=mqtt.connect(u,{connectTimeout:8000,reconnectPeriod:3000,keepalive:30});c.on('connect',()=>{c.subscribe(topic+(host?'/h':'/g'));raw({k:'hi'})});c.on('message',(_,m)=>recv(m,'relay'));c.on('error',()=>{});return c}):[];
 async function raw(o,volatile){o.f=me;o.s=sess;const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(o))));const m=new Uint8Array(12+ct.length);m.set(iv);m.set(ct,12);
  if(conn?.open){try{conn.send(m);return}catch{}}
  for(const c of relays)if(c.connected){c.publish(topic+(host?'/g':'/h'),m);if(volatile)break}}
 async function recv(m,via){let o;try{const u=m instanceof ArrayBuffer?new Uint8Array(m):new Uint8Array(m.buffer??m,m.byteOffset??0,m.byteLength??m.length);o=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))))}catch{return}
  if(closed||o.f===me)return;
  if(o.k==='full'){if(o.to===me)set('full');return}
  if(peer&&o.f!==peer){if(host&&Date.now()-lastSeen<12000){raw({k:'full',to:o.f});return}if(!host)return}
  const fresh=peerSess!==o.s;peer=o.f;lastSeen=Date.now();
  if(fresh){peerSess=o.s;expect=1;early.clear();const pend=[...out.values()];out.clear();seq=0;raw({k:'hi'});for(const b of pend)api.send(b);onMessage({t:'_peer'})}
  update();
  if(o.k==='v')onMessage(o.b);
  else if(o.k==='ack'){if(o.to===sess)for(const n of out.keys())if(n<=o.n)out.delete(n)}
  else if(o.k==='r'&&(!o.to||o.to===sess)){if(o.n>=expect)early.set(o.n,o.b);while(early.has(expect)){const b=early.get(expect);early.delete(expect);expect++;onMessage(b)}raw({k:'ack',n:expect-1,to:o.s})}}
 function set(s){if(s!==status){status=s;onStatus(s)}}
 function update(){if(status==='full'||closed)return;if(!peer)set(relays.some(c=>c.connected)||P?.open?'waiting':'connecting');else if(Date.now()-lastSeen>9000)set('lost');else set(conn?.open?'direct':'relay')}
 function bind(c){c.on('open',()=>{conn=c;raw({k:'hi'});update()});c.on('data',m=>recv(m,'direct'));const end=()=>{if(conn===c){conn=null;update()}if(!host&&!closed)setTimeout(dial,6000)};c.on('close',end);c.on('error',end)}
 function dial(){if(closed||conn?.open||!P?.open)return;bind(P.connect(id,{reliable:true,serialization:'raw'}))}
 const id='trm1-'+topic.slice(5);
 if(direct){try{P=new Peer(host?id:undefined,{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}});P.on('open',()=>{update();if(!host)dial()});P.on('connection',c=>bind(c));
  P.on('error',e=>{if(e.type==='peer-unavailable')setTimeout(dial,5000)});P.on('disconnected',()=>!closed&&setTimeout(()=>{try{P.reconnect()}catch{}},4000))}catch{P=null}}
 const beat=setInterval(()=>{raw({k:'hi'},false);update()},2500);
 const resend=setInterval(()=>{const now=Date.now();for(const[n,x]of[...out].slice(0,20))if(now-x._at>1200){x._at=now;tx(n,x)}},400);
 const tx=(n,x)=>raw({k:'r',n,b:x.b??x,to:peerSess});
 const api={send(b){const body=b&&b._at?b.b:b;const n=++seq,x={b:body,_at:Date.now()};out.set(n,x);tx(n,x)},
  volatile(b){if(peer)raw({k:'v',b},true)},get status(){return status},get direct(){return!!conn?.open},
  close(){closed=true;clearInterval(beat);clearInterval(resend);relays.forEach(c=>c.end(true));P?.destroy()}};
 update();return api}
