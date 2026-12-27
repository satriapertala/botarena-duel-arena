// Taktik: adapts to remaining capacity and orders left. When its capacity is
// scarce against the demand still ahead it races to the floor price; when it
// has slack it asks for margin. Never bids above cost + room - 1 when alone,
// so it undercuts Marge but out-earns Sprint on easy orders.
import { isValidBid } from './interface.js';

export const Taktik = {
  name: 'Taktik',
  description: 'Weighs capacity left against orders left; tight = undercut, slack = margin.',
  bid(state) {
    const { order, capacity, ordersLeft } = state;
    if (capacity < order.size) return null;
    const room = order.ceiling - order.cost;
    if (room <= 0) return null;
    // Expected capacity demand of the remaining orders (this one included).
    const expectedDemand = ordersLeft * 3;
    // Below 1.0 the bot is running out of capacity and fights for volume.
    const slack = capacity / Math.max(1, expectedDemand);
    let share;
    if (slack < 0.8) share = 0.0;
    else if (slack < 1.2) share = 0.35;
    else share = 0.55;
    const bid = order.cost + 1 + Math.floor(room * share);
    return isValidBid(bid, order, capacity) ? bid : null;
  },
};
