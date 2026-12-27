// Zufall-fix: seeded pseudo-random bidding. Its dice come from the duel seed
// mixed with the bot's own name, so the same duel always rolls the same numbers
// even though the bids look arbitrary. It bids a random valid share of the room.
import { isValidBid } from './interface.js';
import { mulberry32, hashSeed } from '../rng.js';

export function makeZufallFix(seed) {
  const rand = mulberry32(hashSeed('Zufall-fix', seed));
  return {
    name: 'Zufall-fix',
    description: 'Seeded pseudo-random bid over the valid range; fully reproducible.',
    bid(state) {
      const { order, capacity } = state;
      if (capacity < order.size) return null;
      const room = order.ceiling - order.cost;
      if (room <= 0) return null;
      const bid = order.cost + 1 + Math.floor(rand() * room);
      return isValidBid(bid, order, capacity) ? bid : null;
    },
  };
}
