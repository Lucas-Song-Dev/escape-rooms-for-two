// node tests/pilot.mjs <port> <A|B> <command...> : one action in the live game started by live.mjs
const[port,r,...a]=process.argv.slice(2);console.log(await(await fetch('http://127.0.0.1:'+port,{method:'POST',body:JSON.stringify({r,a})})).text());
