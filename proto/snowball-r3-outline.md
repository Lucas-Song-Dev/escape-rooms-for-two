# snowball-r3 outline (14 stages: the 9 big ones in snowball-final, unchanged ids/verbs/`s`/`st`, plus 5 quick)

Thread: eight charms fell off the wreath on door 24. The wreath with its eight EMPTY SOCKETS is visible in the hub from the first second and fills up as charms are found.

| # | id | kind | place | needs | gives (charms in CAPS) |
|---|---|---|---|---|---|
| 1 | tin | quick, colour lock | hub, hearth rug + mantelpiece | - | little lamp, CANDY CANE |
| 2 | shadow | big | door 3 | little lamp | magnifying glass, TINY CLOCK |
| 3 | tracks | big | door 7 | magnifying glass | PINE CONE |
| 4 | dice | quick, dice + number lock | door 9 | - | seed tin |
| 5 | orchard | big | door 11 | seed tin | empty jar, GOLDEN PEAR |
| 6 | shop | quick, use item + maths | door 12 | empty jar | jar of moonlight, GLASS MOON |
| 7 | globe | big | door 14 | jar of moonlight | ICICLE |
| 8 | nibbles | quick, torn halves + number lock | mouse nest behind door 14 | - | tin whistle, sheet of gold card |
| 9 | crew | big, open with box | door 18 | tin whistle | tiny scarf, TOY DRUM |
| 10 | box | big, open with crew | door 21 | sheet of gold card | paper lantern, PAPER HEART |
| 11 | flight | big | door 23 | tiny scarf, paper lantern | golden key |
| 12 | wreath | quick, the collection | door 24, outside | golden key + all 8 charms | - |
| 13 | finale | big (star, through the opened portal) | door 24, inside | - | starlight |
| 14 | giants | big | door 24, deeper | starlight | - |

Item handovers differ from snowball-final in: shadow, tracks, orchard, globe, crew, box, finale. Nothing else about the big stages changes except small wording.

## Quick steps
**tin** - A sees: a biscuit tin with four colour dials, lid engraved with the rule (shortest first, or tallest first). B sees: four candles on the mantelpiece, red, green, blue, gold, all different heights, in mixed order. A dials the four colours in order. Tin pops open; either player takes the contents. `s.tin={h:[height 1-4 of red,green,blue,gold],up:bool}`, `st.open`, `st.try=[4 colour indexes]`.

**dice** - Three giant dice (red, green, white) frozen to a glass table, over a little gate with a three-wheel padlock. B stands above: sees only the TOP faces. A is by the gate: sees the padlock, its three coloured wheels (own order), the words "what the table feels" and a sign saying opposite faces add up to 7. A cannot see any die face. A sets the undersides in wheel order. Gate opens; either takes the seed tin. `s.dice={top:[red,green,white],wheel:[order of colour indexes]}`, `st.open`, `st.try`.

**shop** - Moon shop, a penguin keeper, a silver tap. B puts the empty jar under the tap (`use jar`), then the jar's painted lines show how many ladles it holds; B has a bowl of buttons to pay with. A sees the price board: price per ladle, price of a cork, and "every third ladle free". B pays the total. `s.shop={ladles 4-6,price 2-4,cork 1-3}`, `st.jar`, `st.last`.

**nibbles** - Nibbin's treasure matchbox, four-digit lock. He nervously nibbled the paper with the number clean in half. Digits are made of matchsticks (seven-segment). A holds the TOP half (top stick, two upper sides); B holds the BOTTOM half (middle, lower sides, bottom stick) and the lock. B dials. Matchbox opens; either takes the contents. `s.nib=[4 digits]`, `st.open`, `st.try`.

**wreath** - Each player holds four charms. The song on the door is split: each player has every other line ("after the pine cone comes the glass moon"). Starting at the top socket, the charms go in clockwise, one from each player in turn. Eighth charm: the ring lights and door 24 opens as the portal. `s.ring=[8 charm indexes in socket order]` (A holds even places 0,2,4,6; B holds odd), `st.k` = number placed.

Charm order for indexes: candy cane, tiny clock, pine cone, golden pear, glass moon, icicle, toy drum, paper heart.
