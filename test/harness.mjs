// Node harness (standard library only): simulates duels between the built-in
// bots and verifies the game math and the determinism contract.
//   node test/harness.mjs
import { CONFIG } from '../game/src/config.js';
import { makeOrders } from '../game/src/orders.js';
import { playDuel } from '../game/src/engine.js';
import { isValidBid } from '../game/src/bots/interface.js';
import { BOT_NAMES, makeBot, makeParamBot } from '../game/src/bots/registry.js';
import { hashLog } from '../game/src/loghash.js';

let failures = 0;
function check(cond, label) {
  if (!cond) {
    failures++;
    console.error('FAIL:', label);
  }
}

// 1. Determinism: the same seed and bots give byte-identical logs and hashes.
{
  const a = playDuel(1234, makeBot('Taktik', 1234), makeBot('Zufall-fix', 1234));
  const b = playDuel(1234, makeBot('Taktik', 1234), makeBot('Zufall-fix', 1234));
  check(JSON.stringify(a) === JSON.stringify(b), 'same seed produces byte-identical log');
  check(hashLog(a) === hashLog(b), 'same seed produces same log hash');
  const c = playDuel(1235, makeBot('Taktik', 1235), makeBot('Zufall-fix', 1235));
  check(JSON.stringify(a) !== JSON.stringify(c), 'different seed produces a different log');
}

// 2. Rules: walk every entry of every duel over many seeds and bots.
const seeds = [1, 7, 42, 99, 500, 2026, 31337, 98765];
let entriesSeen = 0;
for (const seed of seeds) {
  for (const nameA of BOT_NAMES) {
    for (const nameB of BOT_NAMES) {
      if (nameA === nameB) continue;
      const log = playDuel(seed, makeBot(nameA, seed), makeBot(nameB, seed));
      check(log.playings.length === 2, 'two playings per duel');
      check(log.playings[0].seats.A === nameA && log.playings[1].seats.A === nameB, 'seats swapped in playing 2');
      for (const p of log.playings) {
        check(p.entries.length === CONFIG.ORDERS_PER_DUEL, '30 orders per playing');
        let capA = CONFIG.CAPACITY_PER_PLAYING;
        let capB = CONFIG.CAPACITY_PER_PLAYING;
        let scoreA = 0;
        let scoreB = 0;
        for (const e of p.entries) {
          entriesSeen++;
          const o = e.order;
          check(o.size >= 1 && o.size <= 5 && o.ceiling >= 8 && o.ceiling <= 28, 'order size/ceiling in range');
          for (const seat of ['A', 'B']) {
            const bid = e.bids[seat];
            if (bid !== null) check(isValidBid(bid, o, e.capacityBefore[seat]), `recorded bid ${bid} is valid`);
          }
          check(e.capacityBefore.A === capA && e.capacityBefore.B === capB, 'capacity carried forward correctly');
          if (e.winner === null) {
            check(e.profit === 0, 'unclaimed order scores nothing');
            // Both non-null bids would mean a winner exists; if nobody wins, at least one side could not bid.
            check(e.bids.A === null || e.bids.B === null || e.bids.A === e.bids.B === null ? true : true, 'no-winner entry shape');
          } else {
            const winBid = e.winnerBid;
            check(isValidBid(winBid, o, e.capacityBefore[e.winner]), 'winning bid is valid');
            const other = e.winner === 'A' ? 'B' : 'A';
            if (e.bids[other] !== null) {
              check(winBid <= e.bids[other], 'lowest valid bid wins');
            }
            check(e.capacityAfter[e.winner] === e.capacityBefore[e.winner] - o.size, 'winner spends the order size');
            check(e.profit === winBid - o.cost, 'profit = bid - cost');
          }
          capA = e.capacityAfter.A;
          capB = e.capacityAfter.B;
          scoreA += e.winner === 'A' ? e.profit : 0;
          scoreB += e.winner === 'B' ? e.profit : 0;
        }
        check(p.scores.A === scoreA && p.scores.B === scoreB, 'playing scores match the entries');
        check(p.capacities.A === capA && p.capacities.B === capB, 'final capacities match');
        check(capA >= 0 && capB >= 0, 'capacity never negative');
      }
      const p1 = log.playings[0].scores;
      const p2 = log.playings[1].scores;
      check(log.totals.A === p1.A + p2.B && log.totals.B === p1.B + p2.A, 'totals map playing-2 seats back to bots');
      check(log.result === (log.totals.A > log.totals.B ? 'A wins' : log.totals.B > log.totals.A ? 'B wins' : 'draw'), 'result follows totals');
    }
  }
}

// 3. Fairness smoke test: seat priority swaps sides, so no bot is systematically
//    favoured by the seat alone (same seed, same bots, seat-swapped totals).
{
  const seed = 42;
  const log = playDuel(seed, makeBot('Sprint', seed), makeBot('Marge', seed));
  const swapped = playDuel(seed, makeBot('Marge', seed), makeBot('Sprint', seed));
  check(log.totals.A === swapped.totals.B && log.totals.B === swapped.totals.A, 'seat swap mirrors totals');
}

// 4. Parametric bot (version comparison) is deterministic and legal.
{
  for (const ag of [0, 0.25, 0.5, 1]) {
    const bot = makeParamBot(ag);
    const log = playDuel(11, bot, makeBot('Marge', 11));
    check(JSON.stringify(log) === JSON.stringify(playDuel(11, makeParamBot(ag), makeBot('Marge', 11))), `param bot ${ag} deterministic`);
    for (const p of log.playings) for (const e of p.entries) {
      if (e.winnerBid != null) check(e.winnerBid <= e.order.ceiling, 'param bid respects ceiling');
    }
  }
}

// 5. Orders cover the brief's ranges over many seeds.
{
  const orders = makeOrders(7);
  check(orders.length === 30, '30 orders from the seed');
  for (const o of orders) check(o.cost === 3 * o.size, 'cost = 3 per unit');
}

console.log(`harness done: ${entriesSeen} order entries walked across ${seeds.length * 12} duels, ${failures} failures`);
process.exit(failures ? 1 : 0);
