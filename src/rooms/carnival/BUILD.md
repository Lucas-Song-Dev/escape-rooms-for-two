# Building a Carnival scene
Goal: a finished, playable, good-looking scene quickly. The user wants rooms finished, not tested.
Read: the stage contract at the top of src/rooms/carnival.js; your stages in proto/carnival-final.mjs (the rules; reuse its text) and proto/carnival-r2-outline.md; one finished scene as the model for style and quality (src/rooms/carnival/warmup.js and opposite.js); kit.js, items.js, cast.js for ready-made parts; tests/carnival-warmup.mjs for how a scene is driven.
- Edit only your own `src/rooms/carnival/<id>.js` files (put extra modules in `src/rooms/carnival/<id>/`). Do not edit shared files, the rules file, or anyone else's scenes; report a needed change instead.
- Every rule command must be reachable by clicking or dragging clear objects in 3D. The thing to do next is obvious at a glance. What only one player may know must not appear on the other's screen. Use depth, light, scale or movement in the puzzle itself, not only as decoration. Handle the start, play, won and done phases, wrong answers, and a refresh in the middle.
- Theme: a faded, funny, slightly eerie night fairground. Big reaction when it is solved. No gore. Respect ctx.soft.
- Checking: write one short test per scene (`tests/carnival-<id>.mjs`) that solves it once with real mouse input for both players, take one screenshot of each player's view and look at them. Fix what is broken or unreadable, then stop. No extra seeds, frame-rate work or polishing rounds. Delete temporary dist folders you made.
- Report under 200 words: what works, what is unfinished or unchecked.
