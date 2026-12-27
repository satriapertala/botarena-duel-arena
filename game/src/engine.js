// The duel engine. Pure and deterministic: playDuel(seed, botA, botB) returns the
// full duel log, and nothing in it touches Math.random or the clock.
//
// Rules implemented exactly as the brief states:
//  - 30 orders, each of size 1..5, price ceiling 8..28; both bots start each
//    playing with 24 capacity units.
//  - Bids are hidden; a bid is valid only above the bot's cost (3/unit), at or
//    below the ceiling, and with enough capacity left. Passing is allowed.
//  - The lowest valid bid wins; on equal bids seat A (fixed, shown) wins the tie.
//    An order with no valid bid at all goes to nobody.
//  - The winner spends the order's capacity and earns bid - cost.
//  - The same order sequence is played twice with seats swapped (both bots reset
//    to 24 units); the higher combined total wins the duel, equal totals draw.
import { CONFIG } from './config.js';
import { makeOrders } from './orders.js';
import { isValidBid } from './bots/interface.js';

function runPlaying(log, label, seatABot, seatBBot, orders) {
  const playing = { label, seats: { A: seatABot.name, B: seatBBot.name }, entries: [], scores: null, capacities: null };
  log.playings.push(playing);
  const bots = [seatABot, seatBBot];
  const caps = [CONFIG.CAPACITY_PER_PLAYING, CONFIG.CAPACITY_PER_PLAYING];
  const scores = [0, 0];
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    const states = [0, 1].map((seat) => ({
      order,
      capacity: caps[seat],
      ordersLeft: orders.length - i,
      seat: seat === 0 ? 'A' : 'B',
    }));
    const raw = [bots[0].bid(states[0]), bots[1].bid(states[1])];
    const safe = [0, 1].map((s) => (isValidBid(raw[s], order, caps[s]) ? raw[s] : null));
    let winner = null;
    if (safe[0] !== null && safe[1] === null) winner = 0;
    else if (safe[0] === null && safe[1] !== null) winner = 1;
    else if (safe[0] !== null && safe[1] !== null) {
      winner = safe[0] < safe[1] ? 0 : safe[1] < safe[0] ? 1 : (CONFIG.SEAT_PRIORITY === 'A' ? 0 : 1);
    }
    const entry = {
      order: { index: order.index, size: order.size, ceiling: order.ceiling, cost: order.cost },
      bids: { A: safe[0], B: safe[1] },
      winner: winner === null ? null : (winner === 0 ? 'A' : 'B'),
      capacityBefore: { A: caps[0], B: caps[1] },
      capacityAfter: { A: caps[0], B: caps[1] },
      profit: 0,
    };
    if (winner !== null) {
      caps[winner] -= order.size;
      const profit = safe[winner] - order.cost;
      scores[winner] += profit;
      entry.capacityAfter = { A: caps[0], B: caps[1] };
      entry.profit = profit;
      entry.winnerBid = safe[winner];
    }
    playing.entries.push(entry);
  }
  playing.scores = { A: scores[0], B: scores[1] };
  playing.capacities = { A: caps[0], B: caps[1] };
}

export function playDuel(seed, botA, botB) {
  const orders = makeOrders(seed);
  const log = {
    format: 'botarena-duel-log/1',
    seed,
    bots: { A: botA.name, B: botB.name },
    seatPriority: CONFIG.SEAT_PRIORITY,
    costPerUnit: CONFIG.COST_PER_UNIT,
    capacityPerPlaying: CONFIG.CAPACITY_PER_PLAYING,
    playings: [],
  };
  // Playing 1: bot A in seat A, bot B in seat B. Playing 2: the seats are swapped,
  // both bots reset to 24 units. Tie priority belongs to the seat, so each bot
  // holds seat A for exactly one playing.
  runPlaying(log, 'playing 1', botA, botB, orders);
  runPlaying(log, 'playing 2 (seats swapped)', botB, botA, orders);
  // Playing 2's seat A is bot B and its seat B is bot A, so map back to bots.
  const p1 = log.playings[0].scores;
  const p2 = log.playings[1].scores;
  log.totals = { A: p1.A + p2.B, B: p1.B + p2.A };
  log.result = log.totals.A > log.totals.B ? 'A wins'
    : log.totals.B > log.totals.A ? 'B wins' : 'draw';
  return log;
}

// Plain-language reason for one order entry, used by the replay screen.
export function explainEntry(entry) {
  const { bids, winner, order } = entry;
  if (winner === null) {
    if (bids.A === null && bids.B === null) {
      return `No valid bid: ceiling ${order.ceiling} leaves nothing above cost ${order.cost} (or capacity was out). The order goes to nobody.`;
    }
    return 'No valid bid on this order; it goes to nobody.';
  }
  const winBid = bids[winner];
  const other = winner === 'A' ? 'B' : 'A';
  if (bids[other] === null) {
    return `${winner} bid ${winBid} and ${other} passed (or had no valid bid). ${winner} takes the order for profit ${entry.profit}.`;
  }
  if (bids[other] === winBid) {
    return `Equal bids (${winBid}): seat ${winner} holds the fixed seat priority, so ${winner} takes the order for profit ${entry.profit}.`;
  }
  return `${winner} bid ${winBid}, undercutting ${other}'s ${bids[other]}. The lowest valid bid wins: profit ${entry.profit}.`;
}
