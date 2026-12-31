import mqtt from 'mqtt';
const L=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://public.mqtthq.com:8084/mqtt'];
await Promise.all(L.map(u=>new Promise(r=>{const t0=Date.now(),c=mqtt.connect(u,{connectTimeout:8000,reconnectPeriod:0}),T='probe/'+Math.random().toString(36).slice(2);const rt=[];let s;const end=m=>{console.log(u,m);c.end(true);r()};setTimeout(()=>end('timeout '+rt.length),14000).unref();
c.on('error',e=>end('ERR '+e.message));c.on('connect',()=>{const con=Date.now()-t0;c.subscribe(T,()=>{const go=()=>{s=Date.now();c.publish(T,'x')};c.on('message',()=>{rt.push(Date.now()-s);rt.length<20?setTimeout(go,60):end(`connect ${con}ms, echo ms median ${rt.sort((a,b)=>a-b)[10]} max ${rt[19]}`)});go()})})})));
process.exit(0)
