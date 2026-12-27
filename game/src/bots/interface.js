// Bot interface contract (see the Developer page in the app):
//   A bot is an object { name, description, bid(state) } where bid receives the
//   visible state and returns a whole-number bid, or null to pass:
//     state = {
//       order:    { index, size, ceiling, cost },   // the order on the table
//       capacity: number,                          // the bot's OWN remaining capacity
//       ordersLeft: number,                        // orders still to come, this one included
//       seat: 'A' | 'B',
//     }
//   The opponent's bid is hidden; the opponent's capacity is not visible.
//   A bid is valid only if bid > order.cost, bid <= order.ceiling and capacity >= order.size.
import { CONFIG, COST } from '../config.js';

export function isValidBid(bid, order, capacity) {
  return Number.isInteger(bid)
    && bid > order.cost
    && bid <= order.ceiling
    && capacity >= order.size;
}

// Shared helper: the highest bid that is still valid (the ceiling), or null when
// no bid above cost fits under the ceiling.
export function maxUsableBid(order, capacity) {
  if (capacity < order.size) return null;
  return order.ceiling > order.cost ? order.ceiling : null;
}
