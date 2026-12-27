// BotArena configuration: the sealed-bid duel constants from the competition brief.
// One duel = 30 delivery orders, both bots start with 24 capacity units, and a
// capacity unit costs 3 points. A bid is valid only above that cost, at or below
// the order's price ceiling, and only when capacity for the order is left.
export const CONFIG = {
  ORDERS_PER_DUEL: 30,
  CAPACITY_PER_PLAYING: 24,
  COST_PER_UNIT: 3,
  MIN_ORDER_SIZE: 1,
  MAX_ORDER_SIZE: 5,
  MIN_CEILING: 8,
  MAX_CEILING: 28,
  // Seat priority on equal bids is fixed and shown: seat A (left) wins ties.
  // The order sequence is played twice with seats swapped, so each bot holds
  // seat A for exactly one playing and ties are fair over the duel.
  SEAT_PRIORITY: 'A',
  LEAGUE_WIN_POINTS: 3,
  LEAGUE_DRAW_POINTS: 1,
  // Version comparison runs each bot version against every other built-in bot.
  COMPARE_SEEDS: [11, 23, 42, 77, 101],
};

export const COST = (units) => CONFIG.COST_PER_UNIT * units;
