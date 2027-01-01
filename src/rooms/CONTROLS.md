# Second pass: make it easy to use and impossible to solve by reading your own screen
The user played the game and said: clicking a box to interact is not intuitive, show "E to interact"; you walk through things; the view drifts away from the puzzle when the mouse goes to a corner; using items is clunky (must it be dragged? does it show on the character?); the lamp could only be dragged sideways; too many decorations compete with what matters, so decorations should be muted and important things highlighted clearly; glare is a big problem; and puzzles give themselves away: the answer is already shown left to right, or the first option is right, when it should come from your partner.

## What is already built (use it, do not rebuild it)
- `src/engine/interact.js` (read its top comment). Walking scenes: the nearest usable thing gets a tag "E  label", E uses it, clicking a far thing walks there first. Still scenes: the thing under the mouse gets the same tag; click or E. Options on a registered thing: `verb`, `reach`, `remote`, `noE`, `tagAt`. `st.interact.mark(obj,{on,at})` puts a crisp yellow pointer over what matters now. In Snowball and Carnival every `ctx.aura` and pick-up already gets a pointer; Dolly and Floor 13 need their shells connected the same way (see `auras.add`, `st.interact.enable`, `inHand` in src/rooms/snowball.js).
- `mute(root,{keep:[...],sat,dim})` from interact.js gives scenery a quieter material. Usable things and characters are skipped; pass clue objects in `keep`. It costs no extra shader compiling.
- Items: using a target needs no selecting first. If you carry the item, the target's tag says "Use the ..." and E or a click does it. Dragging from the tray also works anywhere on screen. In walking scenes the item is shown in the character's hands (`HAND` in the shell).
- Cameras (cam.js in Snowball and Carnival) swing back to the puzzle when you let go. `ctx.walk.solid(obj,pad,on)` makes a collider from an object.
- Bloom and halos are already cut by about half.

## For every stage of yours, check and fix
1. **Say what to do.** Everything usable has a short plain label or verb ("Turn the crank", "Hang the lamp here"). The next thing to do has a pointer, and at most three pointers show at once. Remove steps that exist only to unlock handling (example: first hanging the lamp in the doorway before it may go on a hook).
2. **Handling.** Anything that can be dragged follows the mouse in every direction it looks like it should, snaps generously, and can also be done with clicks or E. Nothing depends on pixel-precise aim. Drop targets are at least 60 px wide at 1280x720.
3. **Solid things.** In walking scenes every object that looks solid has a collider, the player cannot get stuck, and every usable thing can be reached.
4. **Camera.** With the mouse in any corner, or after dragging and letting go, the whole puzzle is still on screen. Nothing needed sits under the HUD (top bar, bottom 130 px).
5. **Quiet scenery.** Call `mute` on the scenery once it is built (and for things added later). Important things keep full colour and contrast. Delete decorations that look usable or look like a clue and are not.
6. **Glare.** No white-out areas, no glow covering a clue or a face, no large additive halos. Lower light intensity, emissive and halo opacity until text and edges are crisp. Short flashes in a pay-off are fine.
7. **Puzzles must need the partner.** In `proto/<room>-final.mjs` and the scene:
   - List what each player can see. If one player could reach the answer alone, or guess it from how things are laid out, change it.
   - The answer may never equal the order in which things are displayed, the order of a dial's options, or the starting position. Make `setup` reroll those cases, and the same for answers that are all first choices, sorted, or reversed.
   - Do not line up the things to be ordered on the screen of the player who enters the order. Scatter them (example: the tin's lid shows its four pictures in a row, left to right, in the same order as the dial; scatter them over the lid, shuffle the dial's order, and keep the candle order on Ginger's side only).
   - Keep every puzzle fair: no red herrings, one step at a time, the hints still right. Keep text, hints and `solution` in step with changes.
8. Keep the good parts. Do not add new mechanics or decorations unless a fix needs them.

## Checking (keep it short)
`node proto/check.mjs <room>-final` must pass. Solve each changed stage once with real mouse and keyboard for both players using its existing test (update tests that relied on old behaviour), at 1280x720, and look at one screenshot per player per stage. Check setup over 300 seeds with a small script for rule 7. No other test rounds. Delete temporary dist folders you make.
Edit only your own stages. Another agent may be editing other stages in the same room: make small exact edits in shared files, never rewrite them, and re-read before editing. Do not touch src/engine, src/play.js or docs/; report what you would need there.
Report under 350 words: per stage, what changed; anything not done or not checked.
