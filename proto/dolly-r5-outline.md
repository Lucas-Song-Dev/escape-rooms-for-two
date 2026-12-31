# dolly-r5 outline (for the 3D builder; replaces the r4 outline)
Changed since r4: sugar, dice, keys are new; spell and plate have small changes. Everything else is as in r4.

13 stages in a straight line. The big ones keep their ids, mechanics, `s` and `st` shapes. Steps marked NEW are rewritten. Always visible from the first second: the great china PLATE in the wall where a door should be, with eight empty places. The piece goes in a tray, and the empty places fill the count.

| # | id | kind | needs | gives (plate pieces in CAPS) |
|---|---|---|---|---|
| 1 | cups | big | - | glass spoons, SWAN |
| 2 | glass | NEW quick | glass spoons | tea cosy |
| 3 | turntable | big | tea cosy | sugar tongs, MOON |
| 4 | sugar | NEW quick, maths | sugar tongs | little crank, FISH |
| 5 | crank | NEW quick, use item | little crank | - (piano and songbook rise) |
| 6 | lullaby | big | - | BELL (lights go out, Hostess turns round) |
| 7 | dice | NEW quick, dice | - | candle stub |
| 8 | hostess | big | candle stub | iced biscuits, BEE |
| 9 | spell | NEW quick, letter lock | iced biscuits | strong tea |
| 10 | words | big | strong tea | key ring, BOAT |
| 11 | keys | NEW quick, locks | key ring | blue ribbon, STAR |
| 12 | face | big | blue ribbon | LEAF |
| 13 | plate | NEW finale | all 8 pieces | the way out |

## New steps
- **glass.** A small lit cupboard in the middle, shut. Each player has an embroidered sampler in red, yellow and blue thread. A glass spoon held to your lamp throws its colour on your PARTNER's sampler, and thread of that colour vanishes. The right colour turns a prim sentence into an instruction: A "Children never knock two or three or five times" becomes "children knock three times"; B "Ladies do not sing or clap or sneeze when somebody knocks" becomes "clap when somebody knocks". A knocks while B does the deed. Something inside knocks back, once more than you did. The door opens: only a tea cosy, still warm.
- **sugar.** A heap of 16-22 sweets, half on each side of the cake stand; each player sees and reaches only their own side. A game against the sisters: the players together take 1-4 (each chooses how many from their side, both at once), then small china hands dart in and take 1-4. Whoever takes the last sweet wins. Winning trick: always leave a multiple of five. The sisters play perfectly. On losing, they laugh until something rattles, and show how many teeth they have. `s.heap=[A,B]`, `st.h`, `st.m`.
- **crank.** B turns the crank 1-3 notches a beat and sees a dial with a gold mark. A lifts the cloth and finds a small china HAND on the other end, turning it back by as much as B turned the beat before. A can hold the hand still, but never two beats running. When the dial reaches the mark, the hand squeezes A's fingers, lets go, and pushes the piano up.
- **dice.** Pitch dark. One huge glowing die on a 3x3 tray that is the lid of a box with a face on it: one eye is a single black pip, the other an empty hollow. A rolls the die towards the cupboard end or the piano end, B towards Rose or Blanche; each sees two different sides. It must tumble into the hollow with ONE on top. Then both eyes blink, look at something behind you, and the mouth opens. `s.dice={d:{x,y,t,r,p},hole:{x,y}}`, `st.d`.
- **spell.** Kettle with four hollows. Each player has two iced letter biscuits. Biting a side changes the letter (E: bottom F, top L; O: right C, top U; Q: bottom O; R: bottom P; L: bottom I). Each has one line of a riddle about what the Hostess has lost. They lay the word. She lifts each biscuit to where a mouth should be, and the crumbs fall straight down.
- **keys.** Two big glass-fronted locks, one on each sister, each with a different 3x3 maze. The two keys hang on one chain: any slide moves both the same way, unless a wall stops one. Both must reach their keyholes at the same moment. The sisters' fists open: they held keys too, all along. `s.maze={walls:[[..],[..]],out:[A,B],at:[A,B]}` (squares 0-8, walls as "4-5"), `st.at`.
- **plate.** Each player holds four pieces, picture towards themselves; the partner sees the backs, one word on each. The first piece has a gold edge, seen by its holder. In the right order, clockwise from the gold mark, the eight words are Dolly's confession. Then the plate swings open on a garden at dawn, and she asks whether you are going home.

## Small changes in big stages
- cups and lullaby: either player may `sip` or `play`; the clues stay split.
- turntable: the handle swings to the partner after each turn (`st.who`, new: the player who turned last).
- hostess: she starts 4 steps away, not 5. Same `st`.
- words: the view says the lie hops after every line; ringing refills the tea.
- moonlight, not a falling cake stand, reveals the Hostess. The cake stand stays up all game.
- Finished actions are no longer listed, and used items leave the tray at once.
