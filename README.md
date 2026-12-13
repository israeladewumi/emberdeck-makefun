# EMBERDECK: every card you play arms the next enemy - 36 cards, 18 foes, 3 bosses x 3 phases, 3 acts, 45 rooms, 12 relics, 6 potions, 12 events, 60 medals, 3 ascensions

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/israeladewumi/emberdeck-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/israeladewumi/emberdeck-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entered in [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) on make.fun.

A storybook roguelike deckbuilder with one rule printed on every card:
**every card you play is dealt into the next enemy's hand.** Win a fight
with a huge combo and the next foe opens holding your best cards as
Strength and Block. Win with restraint and it opens empty-handed.
Restraint is a weapon.

- **48 cards** in 3 rarities, each showing exactly how it arms the next foe
- **24 enemy kinds** in 8 families, plus **3 act bosses** with 3 phases each
- **3 acts, 45 branching rooms** — fights, elites, events, rests, shops, treasure
- **12 relics, 6 potions, 12 events, 120 medals, 3 ascensions**
- Enemy intents always readable before the hit; the armed-next-enemy tray
  fills on screen as you play; score arithmetic printed on the HUD

## Play

Serve the `game/` folder with any static file server and open `index.html`
in a desktop browser. No network requests, no build step, no libraries.

- Click a lit room to travel; click cards (or keys `1`-`9`) to play them
- Click an enemy to target it; `E` / Enter ends the turn
- `C` opens the codex (all 48 cards, 24 foes, 3 bosses, 12 relics)
- `M` mutes the synth sound

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` via
`buildDossier` from `vendor/makefun-game.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built for the make.fun "Make the best roguelike deckbuilder game" bounty.
