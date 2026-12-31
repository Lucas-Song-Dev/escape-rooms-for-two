// The cast of the Midnight Carnival: performer('A'|'B'), ringmaster(), ringShadow({w,h}), moustacheModel().
// Every figure: update(dt,t) walk(0..1) look(yaw,pitch) mood(name) pose(name|null,{hold}) hop(power) wave() talk(bool) wear('moustache'|null)
// pose hold: true = until the next pose, seconds = that long, false = once. Without hold most poses stay; bow, shrug, tiphat, crack, stamp play once.
export{performer}from'./cast/troupe.js';
export{ringmaster}from'./cast/master.js';
export{ringShadow}from'./cast/shadow.js';
export{moustacheModel}from'./cast/parts.js';
export{POSE_NAMES}from'./cast/rig.js';
