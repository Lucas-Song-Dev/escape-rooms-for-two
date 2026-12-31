# Designing a prototype
Read engine.mjs, check.mjs and snowball-a.mjs (the format reference). Write `proto/<room>-<a|b|c>.mjs`. Two PC players on a voice call; neither can see the other's screen. The best version becomes a real three.js game, so every puzzle must gain something from 3D (viewpoint, light/shadow, scale, reflection, turning objects over, live movement). Put one line per stage in `note3d: '...'` saying how.

Rules
- 6-8 stages, 20-30 minutes for two humans. Every item, area and thing is used exactly once. `node proto/check.mjs <name>` must pass.
- Both roles must hold something essential in EVERY stage; neither can solve alone, and across the game both ACT (don't make one player the reader and the other the doer throughout; alternate who acts, or both act).
- No two stages in a file, and no two versions of a room, may share a mechanic. Avoid "one reads a code, the other types it": require an inference on top (translate between two descriptions, notice a contradiction, combine constraints, discover a rule by experimenting, coordinate over time). Do not reuse snowball-a's mechanics.
- Target difficulty 5-7 of 10: one real "aha" each, no outside knowledge, no ambiguity. Wrong answers give useful feedback, not a bare "no". Something should respond to experimenting.
- Flow: each solution causes the next situation in the story. Use one escalating story, a mid-game twist and a finale that needs both at once. At least one place where two stages are open at the same time (`after`) or a live back-and-forth stage.
- Answers randomised from setup(r). Generators must terminate quickly: bound every retry loop.
- Clear `usage` strings, forgiving input parsing. `usage` must never leak the answer. Prose short, vivid, consistent in tone. No gore.
- Hints: 1 nudge, 2 method, 3 answer.
Also try random and wrong commands yourself through play.mjs before finishing (use session names starting `dev`, delete your sessions after). Always run node with `timeout 30`.
