# snowball-r5 (WINNER, 13 stages). Changes from r4-outline
Order: tin, shadow, tracks, dice, orchard, shop, globe, nibbles, crew + box (together), flight, wreath, finale. `giants` is removed: the game ends when the star lands.
- **dice** is new. Two wardrobe-sized dice, one ridden by each player, face to face. You sit on the TOP side of yours and see none of it; your partner sees only the side facing them. Roll your own die towards or away from your partner, or to your own left or right. The two hidden TOP sides must add up to a total (then a second one) painted on the ceiling; either rings the bell. Seed tin shoots out. `s.dice={start:{A:{t,f,l},B:{t,f,l}},want:[2 totals]}` (t top, f facing the partner, l rider's left; opposites make 7). `st.d` (same shape as start), `st.k,last,n,open`. Verbs: both `roll towards|away|left|right`, both `ring`, either `take tin`. `roll(d,way)` is exported.
- **finale** no longer gives `starlight`.
- **crew**: the starting line is now at least two swaps from solved. Same `s.crew` shape.
- **wreath**: show each player which charm the partner is holding up.
- tin, shop, nibbles: as in the r4 outline.
