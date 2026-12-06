# Pip & the Last Lantern

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jonyzsiu/makefun-point-click-lantern/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jonyzsiu/makefun-point-click-lantern/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure that plays offline in a
desktop browser. Pip, the lighthouse keeper's apprentice, has one stormy
night to relight the great lamp before dawn — or no ship finds the harbour.

## The game

Two hand-painted canvas scenes, a seven-step puzzle chain driven by the
story (never by combining everything with everything), and an owl who
remembers what you did:

1. Take matches from the mantel
2. Pour oil into the hand lantern
3. Strike a match and light the lantern
4. Unlock the stair door with the brass key
5. Oil the rusted crank in the lamp room
6. Turn the crank to open the shutters
7. Carry the lit lantern to the great lens — dawn breaks

- **Point and click:** Pip walks to where you click, then acts. Hovering a
  hotspot shows its verb; selecting an inventory item changes the verb to
  what that item does there.
- **NPC with memory:** Ollie the owl gives different lines as the flags
  change — hints early, praise once the lantern burns, new lines upstairs.
- **Feel:** immediate walking, a cursor that answers back, an objectives
  checklist that ticks off, and synthesised sound (wind, footsteps, pour,
  strike, unlock, win arpeggio) made live in Web Audio — no audio files.
- **Keys:** number keys pick inventory, `Esc` hints, `M` mutes.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request, no library: `game/index.html` and its
ES modules under `game/src/` are the whole game.

## Screenshots

`shots.json` lists the four staged shots (`?shot=start|mid|loft|win`),
taken from the game's own code in a headless browser at 1280×800.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
kit's vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for the [make.fun](https://make.fun) bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
