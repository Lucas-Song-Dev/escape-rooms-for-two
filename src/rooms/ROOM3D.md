# Building a room in 3D
Your winning text game is the rulebook: `proto/<room>-final.mjs` runs unchanged as the live game logic. You write `src/rooms/<room>.js` (split into `src/rooms/<room>/*.js` if large). Do not edit other shared files; if the engine lacks something, add it in your own file and mention it in your report.

```js
import game from '../../proto/<room>-final.mjs';
export default { game, stage:{fov,bloom:[strength,radius,threshold],exposure,env,near,far}, create({stage,hud,session,role,soft,send}) { ...; return {update(S){}, event(text,line){return false}, pose(m){}, begin(){}, soft(v){}, endDelay:6000} } }
```
- `update(S)` runs on every state change AND once at creation, including after a refresh. Make the scene match S whatever the previous picture was: S.solved, S.st[stageId], S.s (setup values), S.inv. Animate only changes seen while playing.
- Change the game only with `session.act('verb args')`, exactly the prototype's commands. Never write to S. `session.isOpen(id)`, `.solved(id)`, `.st(id)`.
- `event(text,line)`: story and reply text. Return true if you showed it yourself, otherwise it becomes a caption.
- `send({...})` / `pose(m)`: unreliable live data to the partner (position, tilt, aim), at most 12 a second, small.
- `stage`: `.scene .camera .tick(f(dt,t)) .tween .move(obj,{y:1},sec) .after(sec,f) .grade` (uniforms grain, vig, tint, sat, glitch, fade, ca), `.register(obj,{label,on,enabled,far,drag(dx,dy),down,up,drop})`, `.unregister`. `clickCamera(stage,{p,t},{yaw,pitch})` has `.focus(p,t)` and `.home()`; `walkCamera(stage,{pos,yaw,colliders,...})` is WASD + mouse look. Read src/engine/*.js before starting: kit.js has textures, porcelain, glass, fur, the bunny, particles, light beams, cards with text, string lights. src/landing/main.js shows the house style. `hud.note(title,text)`, `hud.say`, `hud.panel`, `hud.tip`.

What makes it good
- Typeface: every room has its own pair, already loaded before `create` runs. Use `FONT` from `../rooms/meta.js` (`FONT.title`, `FONT.body`, `FONT.weight`) for every sign, label, note and card you paint; `text()` uses the title face by default. Add a handwriting face only by drawing it, not by loading another font.
- NO text-game feel. Information is SEEN and HEARD in the scene, not read from a panel: if the prototype says "a red bell with a chip", model it. Answers are given by physically doing things (dragging, turning, placing, walking, aiming), never by typing a command. Text only where a real object has writing. Never print the prototype's `view`, `usage` or command strings.
- At least three puzzles must depend on 3D: viewpoint, light and shadow, scale, reflection, turning an object over, live motion.
- Finished look: lit, textured, characterful scenes with foreground, middle and background; movement everywhere (dust, flames, sway); every interaction has motion plus sound (`sfx`, `tone`, `noise`, `loop`, `musicBox`). Solved puzzles pay off with a visible event in BOTH players' rooms. Used objects go inert.
- Clues are readable at 1280x720: check contrast and size in screenshots. Hover labels name things without solving them. Players always have something to look at or do.
- `soft` true: no loud stings, no strobing. Flicker at most 3 flashes a second in any mode.
- 60 fps target on a laptop: at most 2-3 shadow-casting lights, merge or instance repeated meshes, under ~250 draw calls.

Checks (each must finish in about a minute; use `timeout`)
- Add your room to a private copy of the index: `src/rooms/index.js` is owned by the main session. Build your own bundle with `node build.mjs --room <room>`, which writes `dist-<room>/`.
- `DIST=dist-<room> GAME=<room>-final node tests/e2e.mjs <room>` must finish with no errors: it includes both players refreshing mid-game.
- Write `tests/<room>.mjs` that solves every stage through REAL mouse and keyboard input for both players (use `__game.stage.list()` for screen positions), and saves a screenshot of every stage for both roles to `shots/<room>/`. LOOK at every screenshot and fix what is ugly, dark, unreadable, clipped or empty. Several rounds of this are expected.

Working in parallel (room builder = lead)
- First write the room's shell yourself: `src/rooms/<room>.js` with the hub scene, characters, shared palette and materials, partner avatar, controls, and a small contract for stage modules, e.g. `src/rooms/<room>/<stage>.js` exporting `create(ctx) -> {group, update(S), pose(m), enter(), leave()}`.
- Then start one subagent per stage (or per pair of small stages), all in the same message. Each touches only its own stage file and its own test/screenshots, and builds with `node build.mjs --room <room> --out=dist-<room>-<stage>`. Run at most 4 at a time: they all use this PC's graphics card.
- Then you integrate, play it through, fix transitions and consistency, and delete the extra dist folders you created.
- You may make small rule changes in `proto/<room>-final.mjs` to fix the weak spots listed in `proto/scores/<room>.md` or to suit 3D, as long as `node proto/check.mjs <room>-final` passes, the answer still needs both players, and you list each change in your report. Leave the winning round's own file as it was played.
- Report under 250 words: what each stage looks like and how it is played, rule changes, frame rate measured, test results including failures, and known weak spots. Say plainly what is unfinished.
- Real-time pressure: if a stage needs a clock (a chase, a closing door), add a verb such as `tick` to that stage in the final prototype file and have only the host call `session.act('tick')` on a timer (at most 4 a second). Movement between ticks is animated locally. The check's scripted solution must still finish. Its reply text must be empty, and a tick must pause while the partner is disconnected.
- The scratchpad folder is shared by all agents: put temporary files in a subfolder named after your room.

Items and collection (user's rules, see proto/EXPAND.md)
- Items are real 3D objects: they sparkle where they lie, fly to the player when taken, and show in a tray of small 3D models at the bottom of the screen. Using one means picking it from the tray (or dragging it) onto its target, which glows when the right item is held. The eight collected items have their own row of eight silhouettes that fill in, visible from the start.
- The object that matters now is noticeable within seconds: light, motion or a soft outline. Everything clickable matters now; scenery is not clickable and does not look as if it were.
- Dice, locks and scales are physical: dice roll and can be turned over, dials and padlocks turn and click, pans tip.
