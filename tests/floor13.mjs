// Floor 13, every stage by real mouse and keyboard, for both players: node tests/floor13.mjs  (screenshots in shots/floor13/<part>/)
// Runs the part tests one after another on dist-floor13; each opens two browsers and skips to its first stage.
import{spawnSync}from'node:child_process';
const parts=[['wall'],['bodies','steer+'],['bodies','dice+'],['bodies','doubles+'],['hall','loop'],['hall','shutter'],['lift','tilt','book','passengers','fare'],['chase','win','wrong'],['chase','lose','retry'],['portal']],only=process.argv[2];let bad=0;
for(const[n,...a]of parts){if(only&&n!==only)continue;const r=spawnSync(process.execPath,[`tests/floor13-${n}.mjs`,...a],{encoding:'utf8',timeout:1200000,env:{...process.env,DIST:process.env.DIST||'dist-floor13',LIMIT:'1100'}}),o=(r.stdout||'')+(r.stderr||''),f=r.status!==0||/FAIL|TIME LIMIT/.test(o);if(f)bad++;console.log(f?'FAILED':'ok    ',n,...a);console.log(o.trim().split('\n').slice(f?-14:-1).map(l=>'   '+l.slice(0,400)).join('\n'))}
console.log(bad?bad+' part(s) failed':'all parts passed');process.exit(bad?1:0)
