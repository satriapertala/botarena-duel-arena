// Leaderboard: a full round-robin of the built-in bots. Every pair meets twice
// per seed (once per seat order) on the same fixed seeds, which keeps the table
// fully reproducible: the same seeds always give the same standings.
import { BOT_NAMES, makeBot } from './bots/registry.js';
import { playDuel } from './engine.js';
import { CONFIG } from './config.js';

export function playRoundRobin(seeds = CONFIG.COMPARE_SEEDS) {
  const table = {};
  for (const name of BOT_NAMES) {
    table[name] = { name, wins: 0, draws: 0, losses: 0, points: 0, scoredFor: 0, scoredAgainst: 0, duels: 0 };
  }
  const results = [];
  for (let i = 0; i < BOT_NAMES.length; i++) {
    for (let j = i + 1; j < BOT_NAMES.length; j++) {
      for (const seed of seeds) {
        for (const flipped of [false, true]) {
          const nameA = BOT_NAMES[flipped ? j : i];
          const nameB = BOT_NAMES[flipped ? i : j];
          const log = playDuel(seed, makeBot(nameA, seed), makeBot(nameB, seed));
          const res = log.result;
          const winA = res === 'A wins' ? 1 : 0;
          const winB = res === 'B wins' ? 1 : 0;
          const draw = res === 'draw' ? 1 : 0;
          const rowA = table[nameA];
          const rowB = table[nameB];
          rowA.duels++; rowB.duels++;
          rowA.scoredFor += log.totals.A; rowA.scoredAgainst += log.totals.B;
          rowB.scoredFor += log.totals.B; rowB.scoredAgainst += log.totals.A;
          rowA.wins += winA; rowA.draws += draw; rowA.losses += winB;
          rowB.wins += winB; rowB.draws += draw; rowB.losses += winA;
          rowA.points += winA * CONFIG.LEAGUE_WIN_POINTS + draw * CONFIG.LEAGUE_DRAW_POINTS;
          rowB.points += winB * CONFIG.LEAGUE_WIN_POINTS + draw * CONFIG.LEAGUE_DRAW_POINTS;
          results.push({ seed, a: nameA, b: nameB, totals: log.totals, result: res });
        }
      }
    }
  }
  const rows = BOT_NAMES.map((n) => ({
    ...table[n],
    average: +(table[n].scoredFor / Math.max(1, table[n].duels)).toFixed(1),
  })).sort((a, b) => b.points - a.points || b.wins - a.wins || b.average - a.average);
  return { rows, results, seeds };
}
