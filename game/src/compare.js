// Version comparison: run two versions of the same bot — versions X and Y, two
// parameter settings of the parametric bot — against the same three opponents
// (Sprint, Marge, Taktik) on the same seeds, and report the difference and every
// order whose winner changed between the versions.
import { BOT_NAMES, makeBot, makeParamBot } from './bots/registry.js';
import { playDuel } from './engine.js';
import { CONFIG } from './config.js';

function opponentsFor() {
  return BOT_NAMES.slice(0, 3);
}

export function compareVersions(seedList, aggressionX, aggressionY) {
  const opponents = opponentsFor();
  const runs = { X: [], Y: [] };
  const changedOrders = [];
  for (const seed of seedList) {
    for (const oppName of opponents) {
      const opp = makeBot(oppName, seed);
      const logs = {};
      for (const ver of ['X', 'Y']) {
        const bot = makeParamBot(ver === 'X' ? aggressionX : aggressionY);
        logs[ver] = playDuel(seed, bot, opp);
      }
      const x = logs.X;
      const y = logs.Y;
      runs.X.push({ seed, opp: oppName, myTotal: x.totals.A, oppTotal: x.totals.B, result: x.result });
      runs.Y.push({ seed, opp: oppName, myTotal: y.totals.A, oppTotal: y.totals.B, result: y.result });
      // Orders where the outcome changed: same playing, same order, different winner.
      for (let p = 0; p < 2; p++) {
        for (let i = 0; i < CONFIG.ORDERS_PER_DUEL; i++) {
          const ex = x.playings[p].entries[i];
          const ey = y.playings[p].entries[i];
          if (ex.winner !== ey.winner) {
            changedOrders.push({
              seed, opp: oppName, playing: p + 1, orderIndex: i,
              size: ex.order.size, ceiling: ex.order.ceiling,
              x: ex.winner === null ? 'nobody' : ex.winner === 'A' ? `Param (${ex.winnerBid ?? ''})` : 'opponent',
              y: ey.winner === null ? 'nobody' : ey.winner === 'A' ? `Param (${ey.winnerBid ?? ''})` : 'opponent',
            });
          }
        }
      }
    }
  }
  const sum = (runs) => runs.reduce((acc, r) => {
    acc.my += r.myTotal; acc.points += r.result === 'A wins' ? 3 : r.result === 'draw' ? 1 : 0;
    acc.wins += r.result === 'A wins' ? 1 : 0;
    acc.draws += r.result === 'draw' ? 1 : 0;
    acc.losses += r.result === 'B wins' ? 1 : 0;
    return acc;
  }, { my: 0, points: 0, wins: 0, draws: 0, losses: 0 });
  return {
    seedList, opponents, runs, changedOrders,
    summary: { X: sum(runs.X), Y: sum(runs.Y) },
  };
}
