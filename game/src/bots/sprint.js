// Sprint: bids just above cost to take as much volume as possible. Thin margins,
// many wins. Passes only when no valid bid exists or capacity has run out.
import { isValidBid } from './interface.js';

export const Sprint = {
  name: 'Sprint',
  description: 'Bids cost + 1 to win volume on thin margins.',
  bid(state) {
    const { order, capacity } = state;
    const bid = order.cost + 1;
    return isValidBid(bid, order, capacity) ? bid : null;
  },
};
