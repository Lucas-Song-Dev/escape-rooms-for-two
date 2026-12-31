# dolly-r6 outline (for the 3D builder; replaces the r5 outline)
Changed since r5: sugar and keys are new; crank and spell have changes; small additions to hostess and words. Everything else is exactly as in r5.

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
- **sugar.** An open chocolate box, 2 rows of 3. Each player has three wrapped sweets with weights on the labels. One wrapper has no sweet in it and weighs nothing. A knows the wanted weight of each row, B of each column. All six labels minus all the rows gives the empty one. At the end its wrapper untwists: a small white tooth. `s.box={w:[6 labels],dud,g:[solution, 6 cells],row:[2],col:[3]}` (sweets 0-2 are A's, 3-5 B's), `st.g`=[6 cells, -1 empty].
- **crank.** B turns the crank 1-3 notches a beat and sees a dial with a gold mark. A lifts the cloth and finds a small china HAND on the other end, turning it back by as much as B turned the beat before. The hand holds up as many fingers as it will turn back next time, and only A sees them. A can hold it still, but never two beats running. `s.notch` is 7 or 8. When the dial reaches the mark, the hand squeezes A's fingers, lets go, and pushes the piano up.
- **dice.** Pitch dark. One huge glowing die on a 3x3 tray that is the lid of a box with a face on it: one eye is a single black pip, the other an empty hollow. A rolls the die towards the cupboard end or the piano end, B towards Rose or Blanche; each sees two different sides. It must tumble into the hollow with ONE on top. Then both eyes blink, look at something behind you, and the mouth opens. `s.dice={d:{x,y,t,r,p},hole:{x,y}}`, `st.d`.
- **spell.** Round the kettle: "WHAT HAVE I LOST?", with four hollows. Two iced letter biscuits each. Rose gives the exact number of bites, Blanche says "You both brought yours." It is rude to bite your own: `offer` a side of your biscuit round the cake stand, and the partner `bite`s it. E: bottom gone F, top gone L; O: right C, top U; Q: bottom O; R: bottom P; L: bottom or right I. Words: FACE, LIPS, CHIN. She lifts each biscuit to where a mouth should be, and the crumbs fall straight down. `s.lost`, `s.swap`; `st.now`, `st.at`, `st.off`.
- **keys.** Two glass-fronted locks, each with a different 4x4 maze, a key, a keyhole and a small china mouth. One chain moves both keys, unless a wall stops one. A can pull only left or down, B only right or up. If either key enters a mouth, it is bitten and spat out, and both go back to the start. Both must reach their keyholes together. The sisters' fists open: they held keys too, all along. `s.maze={walls,out,at,mouth}` (squares 0-15), `st.at`.
- **plate.** Each player holds four pieces, picture towards themselves; the partner sees the backs, one word on each. The first piece has a gold edge, seen by its holder. In the right order, clockwise from the gold mark, the eight words are Dolly's confession. Then the plate swings open on a garden at dawn, and she asks whether you are going home.

## Small changes in big stages
- cups and lullaby: either player may `sip` or `play`; the clues stay split.
- turntable: the handle swings to the partner after each turn (`st.who`, new: the player who turned last).
- hostess: she starts 4 steps away, not 5. Same `st`.
- words: the view says the lie hops after every line; ringing refills the tea.
- moonlight, not a falling cake stand, reveals the Hostess. The cake stand stays up all game.
- Finished actions are no longer listed, and used items leave the tray at once.
- hostess: each doll's whispers stay listed for her player (`st.log`, new, may be missing).
- words: either player may pour.
