[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Absaa00/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Absaa00/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# VOIDLIGHT HARVEST — 12 Waves, 5 Ember-Kin, 8 Relics, 3 Heralds

[![make.fun](https://make.fun/badge.svg)](https://make.fun)

An original arcade game built for the [make.fun](https://make.fun) bounty
[best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000):
**Make the best arcade game** — $100 pot, top 50 entries paid.

## The game

You pilot the last Lumen Skiff through the void, harvesting falling light while
the ember-kin close in. Survive all **12 waves**, break all **3 Ember Heralds**
(waves 4, 8 and 12), and chase the best score.

- **12 waves** of escalating assault — 8 to 48 hostiles a wave, 321 in total
  plus 3 Heralds
- **5 ember-kin**: Mote, Darter, Weaver, Splitter and Bomber — each moves, attacks
  and looks different; Splitters break in two, Bombers detonate into bullet rings
- **8 relics**: Rapid Fire, Triple Shot, Aegis Shield, Nova Bomb, Orb Magnet,
  Slow Field, Extra Life and Score x2
- **3 Heralds**: boss fights with radial bullet patterns and a health bar
- **Combo multiplier up to x5**, harvestable light orbs, screen shake, synth SFX
- Score at the top, lives (hearts) and credits top-right, wave number top-left,
  game over with the final score, kills and accuracy

## How to play

| Input | Action |
| --- | --- |
| WASD / arrow keys | Fly the skiff |
| Mouse | Aim |
| Hold click / Space | Fire |
| P | Pause |
| M | Mute |

Open `game/index.html` in a desktop browser (Chrome) and play — no build step,
no network request, no account. Or serve it locally: `node serve.ts`, then open
http://localhost:8080.

## Layout

- `main.ts` — hand-in program (Node 22): copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `game/` — the playable game as static files (`index.html`, `style.css`,
  `src/*.js`, one file per job: rng, audio, input, waves, enemies, player,
  powerups, particles, hud, game, main)
- `screenshots/` — 4 real renders of the game's own code: title, mid-fight,
  Herald boss, game over
- `shots.json` — the `?shot=` URLs each screenshot was taken from

## License

MIT — see [LICENSE](LICENSE).
