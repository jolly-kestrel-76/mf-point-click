# mf-point-click

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jolly-kestrel-76/mf-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jolly-kestrel-76/mf-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Keeper's Light** — a point-and-click mystery at Greyhook Point. The lighthouse lamp is dark, the storm is coming in, and the old keeper Mara can no longer climb the stairs. As her apprentice Wren, you walk the cottage, talk to Mara (she remembers what you have done), find the brass key, unlock the drawer, read the note, and tune the old radio to 87.3 so the supply ship Halcyon can hear you. Light the brass lantern with a match and the room warms; call the ship and dawn brings the light back.

## How to play

- **Click the floor** — Wren walks there
- **Click a glowing spot** — look, talk, take, or use: the Door, the Drawer, Mara, the Window, the Radio, the Brass Lantern
- **Click an inventory item** to select it, then click something to use it on — the Brass Key opens the drawer, Matches light the lantern
- **Click the dialogue box** (or Space / Enter) to advance a conversation; Esc deselects an item
- The cursor changes over anything usable, and a label tells you what a click will do

The puzzle chain is short and complete: talk to Mara → unlock the drawer with the key → read the note (87.3) → tune the radio → the ending plays. Mara's lines change as you progress, and she comments when you light the lantern.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step and no network: the game is plain static files under `game/`, and `game/index.html` also opens directly. Screenshots are staged with `?shot=cover|play|radio|end&seed=1`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=89k0z65b&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
