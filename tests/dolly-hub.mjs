// Pictures of the bare room at a few points: node tests/dolly-hub.mjs [stage ids]
import{open}from'./dolly-lib.mjs';const ids=process.argv.slice(2);const G=await open();if(!ids.length)await G.shot('hub-cups');for(const id of ids){await G.to(id);await G.wait(2500);await G.shot('hub-'+id)}console.log(await G.fps());await G.end();
