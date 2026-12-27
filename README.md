# botarena-duel-arena

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/satriapertala/botarena-duel-arena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/satriapertala/botarena-duel-arena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

BotArena

A replayable duel arena for deterministic bot strategies: two bots compete over
sealed-bid delivery orders, a developer watches the duel live, replays any duel
from its seed order by order, reads a round-robin leaderboard and compares two
versions of a bot on identical tasks.

## The duel rules (implemented exactly)

- 30 delivery orders per duel; each order needs 1–5 capacity units and has a
  price ceiling of 8–28 points.
- Each bot starts every playing with 24 capacity units.
- Bids are hidden. A bid is valid only above the bot's cost (3 points per
  capacity unit), at or below the ceiling, and with enough capacity left.
- The lowest valid bid wins; equal bids go to seat A (fixed, shown priority).
  An order with no valid bid goes to nobody.
- The winner spends the order's capacity and earns bid − cost.
- Every order sequence is played twice with the seats swapped; the higher
  combined total wins, equal totals draw.

## The app

Static files under `game/`, no build step, no network requests, no external
assets. Screens:

1. **Arena / live duel** — pick two bots and a seed; play, pause, step forward
   and back, with both bids, winner, capacity bars and running score.
2. **Replay** — reopen any duel from its seed and step order by order, with the
   seed, the duel-log hash and a plain-language reason for each order.
3. **Leaderboard** — round-robin of the built-in bots (each pair, both seat
   orders) with wins, draws, losses, league points and average score.
4. **Version comparison** — two parameter versions of the same bot against the
   same three opponents on the same seeds, with every changed order listed.
5. **Developer** — the bot interface contract and JSON export/import of a full
   duel log.

Built-in deterministic bots: **Sprint** (cost+1, wins volume), **Marge** (margin
bid), **Taktik** (adapts to remaining capacity vs orders left), **Zufall-fix**
(seeded pseudo-random, fully reproducible).

## Layout

- `game/` — the app; `game/index.html` opens it (serve statically, e.g.
  `node serve.ts`).
- `main.ts` — the Node 22 entry program the make.fun grader runs.
- `test/harness.mjs` — `node test/harness.mjs` simulates duels between the bots
  and verifies determinism, validity, capacity accounting and scoring.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged.

Determinism: every random draw comes from a seeded mulberry32 PRNG; the same
seed and bots always give the same log and the same `bl-…` log hash.
