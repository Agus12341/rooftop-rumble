[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Agus12341/rooftop-rumble/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Agus12341/rooftop-rumble/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Rooftop Rumble: Broom vs Barrel

A two-player fighting game for make.fun's "Make the best two player fighting
game" bounty. Sari the Sweeper, tall with a long broom, fights Bimo the Barrel
Monk, short and round inside a barrel, on a rooftop at dusk. Best of 3 rounds,
60 seconds a round, health bars, a KO finish.

Sari's broom jab has the longest reach in the game, her overhead swing hits
hard and recovers slowly, her low sweep trips. Bimo's shoulder charge covers
ground, his barrel roll travels, and he blocks by ducking into his barrel.
Light up close against a blocking foe throws. Hits freeze the action for a
few frames, heavies shake the screen, blocks flash and clink.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

P1: A/D move, W jump, S block, F light, G heavy. P2: arrow keys, K light,
L heavy. T toggles a training dummy for player 2, M mutes. The game is plain
static files under `game/` - no build step, no network requests. `node main.ts`
(with `MAKEFUN_OUTPUT_DIR` set) assembles the entry output: the game, its
screenshots and `dossier.json`.

MIT licensed - see LICENSE.
