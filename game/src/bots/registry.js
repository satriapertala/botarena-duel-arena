// The bot registry: every built-in bot the arena ships. makeBot(name, seed)
// resolves a bot by name; seeded bots (Zufall-fix) get their dice from the duel.
import { Sprint } from './sprint.js';
import { Marge } from './marge.js';
import { Taktik } from './taktik.js';
import { makeZufallFix } from './zufallfix.js';

export const BOT_NAMES = ['Sprint', 'Marge', 'Taktik', 'Zufall-fix'];

export function makeBot(name, seed) {
  switch (name) {
    case 'Sprint': return Sprint;
    case 'Marge': return Marge;
    case 'Taktik': return Taktik;
    case 'Zufall-fix': return makeZufallFix(seed);
    default: throw new Error(`unknown bot: ${name}`);
  }
}

// A parametric bot used by the Version comparison screen: `aggression` (0..1)
// sets how much of the cost..ceiling room it asks for. Two parameter values of
// this same bot are "version X" and "version Y".
export function makeParamBot(aggression) {
  return {
    name: 'Param',
    description: `Parametric bot, aggression ${aggression.toFixed(2)}`,
    aggression,
    bid(state) {
      const { order, capacity } = state;
      if (capacity < order.size) return null;
      const room = order.ceiling - order.cost;
      if (room <= 0) return null;
      const bid = order.cost + 1 + Math.round(room * aggression);
      if (bid > order.ceiling) return null;
      return bid;
    },
  };
}
