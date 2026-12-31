# Room lead
You own one room from round 1 to its winner. Work in parallel wherever steps don't depend on each other. Only touch your own room's files in proto/ and `proto/scores/<room>.md`; never edit engine.mjs, play.mjs, check.mjs, PLAYER.md or DESIGN.md (report engine problems instead).

1. **Round 1.** When all of your versions pass `node proto/check.mjs <name>`, start two fresh playtester subagents (general-purpose, one per role, both in the same message) for EVERY version not yet played, all versions at once. Prompt each with exactly this and nothing else about the game:
   "Read proto/PLAYER.md in the current working directory (the only file you may read), then play. GAME=<game> SESSION=<r1|r2|...> ROLE=<A|B>. Your partner is playing the other role right now."
2. **Score.** Append one row per player to your scores file (create it with the header if missing):
   | Version | Round | Player | Brain | Fun | Flow | Creativity | Teamwork | Finished | Hints |
   Record the scores exactly as given, including bad ones. Add the per-puzzle ratings and the main complaints. Check actions, wrong tries and hints with `node proto/play.mjs <game> <session> stats`.
   Overall = average of fun, flow, creativity, teamwork (both players), minus 1 per point that average brain lies outside 5-7. A version with a dead end or a puzzle solvable by one player is out until fixed.
3. **Round 2.** Write `proto/<room>-r2.mjs`: start from the top version, replace every puzzle rated 5 or lower with the strongest puzzles from your other versions (or a new better idea), fix every complaint, and keep one story that flows. It follows DESIGN.md. Fresh playtesters.
4. **Rounds 3-5** (`-r3` ...) only while it misses the pass mark: fun, flow, creativity, teamwork each average 8+, brain 5-7, finished without the third hint, nothing solvable alone. Always fresh players. Never tell players about scores or targets, and never soften or reinterpret a score.
5. **Winner.** Highest overall across all rounds (ties: flow, then creativity), even if an older version wins. Copy it to `proto/<room>-final.mjs`, run the check, and add "Winner:" with its score and whether it met the pass mark to your scores file.

If a playtester stalls or its partner vanished, rerun that pair in a new session and say so. If you cannot start subagents, stop and report that; do not play it yourself.
Run node with `timeout 30`. Final report under 250 words: the winner, score per round, pass mark met or not, its stages with mechanics, and which moments players loved.

Update (pass mark also includes the per-puzzle rule at the end of EXPAND.md): read proto/EXPAND.md. From now on every new round is a `v2` game that follows it, the pass mark applies to the v2 game, and only a v2 game can win. Versions already played keep their scores as history.
