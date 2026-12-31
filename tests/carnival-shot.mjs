// Quick look: node tests/carnival-shot.mjs <label> <outprefix> [before stage] [place] [js to run in both windows] [partial: play this many solution lines of the stage first, -1 = all but the last]
// e.g. node tests/carnival-shot.mjs gallery shots/carnival/gallery gallery gallery      Prints draw calls, frame rate, errors; one screenshot per player.
import{open2}from'./carnival-lib.mjs';const[label,out,before='',place='',js='',partial='0']=process.argv.slice(2);const o=await open2(label,{before,place,partial:+partial});await o.H.waitForTimeout(2500);
if(js){for(const p of[o.H,o.G])await p.evaluate(js);await o.H.waitForTimeout(1500)}
for(const r of['A','B']){console.log(r,JSON.stringify(await o.info(r)));await o.shot(r,`${out}-${r}.png`)}await o.end();
