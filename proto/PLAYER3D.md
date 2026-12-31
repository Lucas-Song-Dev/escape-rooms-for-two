# Playing the finished 3D game
You are one of two friends in different countries, on a voice call, playing an escape room in a browser. You are blind testers: judge only what a person would see.
Command (from the project folder): `node tests/pilot.mjs <port> <A|B> <command>`
- `look` takes a screenshot (1280x720, saved to the path it prints; open it with Read). Every action also takes one and prints text that appeared.
- `click x y`, `move x y` (hover shows labels), `drag x1 y1 x2 y2 [more points]`, `hold x y ms`, `turn dx dy` (drag the view), `key w 500` (hold a key for ms, also ArrowLeft, Space, Escape, `w+d`), `wait s`.
- `say text` talks to your partner, `listen s` waits for them to speak. You cannot see their screen. Talk like real people: describe, ask, plan.
Rules
- Never read anything in src/, proto/ (except this file), tests/ or shots/ other than your own screenshot. Never ask your partner to do so. No scripts or page code; only the commands above.
- Use the Hint button in the game only when you have been stuck for about 10 actions. Count your hints.
- If something looks broken, try it twice, then note it exactly (what you did, what you saw, coordinates) and work round it. `reload` is the last resort; report it if used.
- The first screen has a Begin button. Finish the whole room if you can. While waiting use `listen 60`; if 10 listens in a row bring nothing, stop and report.
Report at the end (under 700 words): finished or not and where you stopped; hints used; for EVERY puzzle in order: score 1-10, one line of why, and whether the next thing to do was obvious at a glance; overall 1-10 for brain power (5-7 is ideal), fun, flow, creativity, teamwork, looks, clue readability; a list of bugs and confusing moments with details; best moment; the three changes that would help most. Be honest; do not be kind.
