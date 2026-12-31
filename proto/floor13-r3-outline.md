# floor13-r3 outline (for the 3D builder)
14 stages in a straight line: the eight big ones unchanged (ids, mechanics, `s` and `st` shapes), five quick steps (Q) and the portal. New setup values are appended to `s`, each under its stage's id, e.g. `s.strip`.

Eight charms (small glowing brass, always in the same tray at the edge of the screen, eight empty places shown from the first second): moon, moth, bell, eye, candle, rose, crown, hand. A stage that gives one says so when solved.

| # | id | gives | what is new |
|---|---|---|---|
| 1 | lamps | paper knife | when solved, the wallpaper bulges where the shapes stood and a PAPER KNIFE is stuck in it (room 1314) |
| 2 | **strip** (Q) | moon charm | needs paper knife |
| 3 | scratches | two wardrobe keys | unchanged |
| 4 | steer | dice cup, moth charm | dice cup slides out from under the locked wardrobe in 1314 |
| 5 | **dice** (Q) | bell charm | needs dice cup |
| 6 | loop | brass crank | at the end, iron shutters drop over both windows of 1313; the crank hangs on B's side |
| 7 | **shutter** (Q) | eye charm | needs brass crank |
| 8 | doubles | lift key | unchanged |
| 9 | tilt | candle charm | B's book now lands strapped shut |
| 10 | **book** (Q) | rose charm | letter lock |
| 11 | passengers | purse | the inner gate stays shut; the two passengers stand beyond it, backs turned |
| 12 | **fare** (Q) | crown charm | needs purse |
| 13 | chase | hand charm | ends with the jump through the mirror, as now |
| 14 | **portal** | way out | needs all eight charms |

## New scenery
- **strip** (rooms 1312/1314, shared wall). B: six wallpaper strips, each with its own flower (rose, ivy, lily, fern, thistle, poppy), order random, and the knife. A: plain wall with a thread of light at the Nth strip, counting from the window. B does `strip <flower>`. The scratches are underneath.
- **dice** (both doors chained). B: leather cup, does `roll`; red, white and black dice land on the desk showing their tops; cup lid says opposite faces add to seven. A: chain lock with three coloured wheels in random order, engraved "NOT WHAT THEY SHOW. WHAT THEY STAND ON." A does `set <3 digits>` (undersides, in wheel order).
- **shutter** (corridor, outside 1313). A: winding drum with a paper tape listing the five turns (left/right) that closed it, first to last. B: socket marked "TO OPEN, UNDO WHAT WAS DONE", does `crank <5 turns>`: last turn first, each the other way.
- **book** (lift). A, inside: the floor needle stops at four numbers over and over. B, on the roof: the register, strapped, four letter wheels, plate "FLOOR 1 IS A. FLOOR 2 IS B." B does `spell <word>`.
- **fare** (lift, both inside, gate shut, passengers' backs beyond it; quiet dread). B: tariff board (per living guest, per suitcase, night service once). A: purse with coins 1, 2, 2, 5, 10, 20, fare box; three suitcases on the floor. A does `pay <coins>` exactly. The bell rings; the passengers turn round; chase.
- **portal** (lobby). A street door in an arch with eight charm-shaped hollows, 1-4 on the left, 5-8 on the right. Behind you the mirror you came through, with your two doubles knocking; it cracks a little at each mistake (no timer). Over each hollow is a small painting with something missing. A sees paintings 1-4, whose charms B carries; B sees 5-8, whose charms A carries. Each does `place <charm> <number>`.
  Paintings: moon = lake with a path of light and an empty sky; moth = wool coat eaten to lace; bell = servants running, all looking up at an empty bracket; eye = face weeping on one side, blank on the other; candle = saucer of wax and a thread of smoke; rose = thorny stem and fallen petals; crown = king with a ring pressed into his hair; hand = empty sleeve, piano keys going down.

The portal comes after the chase: sorting eight things in the middle of a run would stop the run, and the knocking glass keeps the dread going.

## Small fixes in big stages
- (the builder already fixed the key wording and stale actions in final; r3 is based on that newer final, 90-second chase included)
- chase: text prototype only: until the first `tick` arrives, each action costs 6 seconds (`st.live` is set by the first tick), so the clock means something without a host.

## CHANGED in floor13-r5 (being playtested; r3's quick steps missed the per-puzzle minimum)
Same places and objects, new play. Ids, items and charms are the same. The eight big stages and the portal keep their mechanics. New `s` shapes: `strip {o,i}` (i is 1-4), `dice` (a seed; use exported `diceOf(s,n)`), `shut`+`torn`, `word` (with exported `TALK`, `floors`), `fare {guest,case,night,A:[4 coins],B:[4 coins]}`.
- **strip**: a hand-sized thing crawls under the wallpaper. A sees its shadow through the wall and does `press <1-6>` (palm blocks a strip); B hears it only, does `pull <flower>` (hold one strip open) and `stab <flower>`. It dodges into a free neighbour strip unless both sides are blocked. st: pos, hand, peel (0-5).
- **dice**: a glass shelf sits in the hole through the wall. Five dice; one player sees tops, the other undersides. The one not adding to seven is alive. `roll` (B), then `grab <colour>` twice: B first, then the shelf swings over and A grabs. st: rolled, k, n.
- **shutter**: the tape has one torn turn; scratches at B's socket give the left/right totals. A must `hold` before each try, B does `crank`. Shoes, knees, then ten hands help lift. st: hold.
- **book**: the needle spells with no floor 13 (12 is L, 14 is M). B does `spell`; the book opens a crack and shows a question in B's own handwriting; A asks it on the floor buttons with `press`; the needle answers. st: half.
- **fare**: each player has four coins. Both `drop <coin>`; a pair falls as one clink; two clinks, four coins, exact fare. st: in, A, B.

## floor13-r6 (UNPLAYED, only small additions to r5)
- strip: when A presses right beside the shadow, it bolts one strip away unless that strip is held open. So: pull first, then press, then stab.
- dice, second round: all five add to seven. B does `tap` from below; four dice jump to new numbers, the impostor keeps its number; A grabs it. st adds taps; use exported `tapped(s,n,taps)`.
- fare: same shapes, better numbers. chase: same shapes, the two safe lanes in a row always differ.
