// Quick look: node tests/snowball-shot.mjs <label> <outprefix> [before stage] [place] [js to run in both windows]
// e.g. node tests/snowball-shot.mjs globe shots/snowball/globe globe globe      Prints draw calls, frame rate, errors; one screenshot per player.
import{open2}from'./snowball-lib.mjs';const[label,out,before='',place='',js='']=process.argv.slice(2);const o=await open2(label,{before,place});await o.H.waitForTimeout(2500);
if(js){for(const p of[o.H,o.G])await p.evaluate(js);await o.H.waitForTimeout(1500)}
for(const r of['A','B']){console.log(r,JSON.stringify(await o.info(r)));await o.shot(r,`${out}-${r}.png`)}await o.end();
