// Marge: bids for margin. Takes 70% of the room between cost and ceiling,
// so it wins fewer orders but earns much more on each one it takes.
import { isValidBid } from './interface.js';

export const Marge = {
  name: 'Marge',
  description: 'Bids cost + 70% of the ceiling room; margin over volume.',
  bid(state) {
    const { order, capacity } = state;
    if (capacity < order.size) return null;
    const room = order.ceiling - order.cost;
    if (room <= 0) return null;
    const bid = order.cost + Math.max(1, Math.round(room * 0.7));
    return isValidBid(bid, order, capacity) ? bid : null;
  },
};
