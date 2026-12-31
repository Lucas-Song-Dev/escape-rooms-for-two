# Escape rooms for two

A browser escape-room game for two people in different places. No login, nothing to install, and no server of its own.

**Play:** https://lucas-song-dev.github.io/escape-rooms-for-two/

1. Call each other first. The game is about describing what you see.
2. One of you picks a room and sends the invite link.
3. The other opens it. Two PCs with a mouse and keyboard work best.

| Room | Mood |
|---|---|
| Snowball's Room | Cute: a fuzzy bunny, a gingerbread friend and an advent calendar |
| Dear Dolly | Creepy-cute: a tea party with a doll who has been waiting |
| The Midnight Carnival | Eerie and playful: a fairground that will not let you leave |
| Floor 13 | Scary: a hotel floor that should not exist, with jump scares and a chase |

## How it works
The two browsers connect directly over WebRTC, introduced by the public PeerJS service. If that is blocked, they use encrypted messages over public MQTT relays. The player who creates the room runs the rules; progress is saved in both browsers. All art is made in code with three.js, and all sound is synthesised.

## Building
`npm install`, then `node build.mjs --out=docs` writes the two pages GitHub Pages serves from `docs/`. `node proto/check.mjs` checks that every item is used exactly once.
