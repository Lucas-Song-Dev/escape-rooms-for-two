// Inlines everything into two self-contained pages: dist/index.html and dist/play.html
import{build}from'esbuild';import fs from'node:fs';
const ri=process.argv.indexOf('--room'),room=ri>0?process.argv[ri+1]:null,out=process.argv.find(a=>a.startsWith('--out='))?.slice(6)||(room?'dist-'+room:'dist');fs.mkdirSync(out,{recursive:true});
// --room builds a private bundle holding only that room, so several builders can work at once
const only={name:'only',setup(b){if(room)b.onLoad({filter:/src[\\/]rooms[\\/]index\.js$/},()=>({contents:`import r from './${room}.js';export const ROOMS={${room}:r};`,resolveDir:'src/rooms'.replace(/^/,process.cwd()+'/')}))}};
await Promise.all([['index','src/landing/main.js'],['play','src/play.js']].filter(x=>fs.existsSync(x[1])).map(async([n,entry])=>{
 const r=await build({entryPoints:[entry],bundle:true,minify:!process.argv.includes('--dev'),format:'iife',target:'es2022',write:false,legalComments:'none',define:{global:'globalThis','process.env.NODE_ENV':'"production"'},logLevel:'error',plugins:[only]});
 const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');const html=fs.readFileSync(`src/${n}.html`,'utf8').replace('<!--JS-->',()=>`<script>${js}</script>`);fs.writeFileSync(`${out}/${n}.html`,html);console.log(n,(html.length/1024|0)+' KB')}));
