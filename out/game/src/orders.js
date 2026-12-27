// Order generation: a duel's 30 delivery orders derive purely from the seed.
// Order size is 1..5 capacity units, price ceiling 8..28 points (both inclusive).
import { CONFIG } from './config.js';
import { mulberry32 } from './rng.js';

export function makeOrders(seed) {
  const rand = mulberry32(seed >>> 0);
  const orders = [];
  for (let i = 0; i < CONFIG.ORDERS_PER_DUEL; i++) {
    const size = CONFIG.MIN_ORDER_SIZE + Math.floor(rand() * (CONFIG.MAX_ORDER_SIZE - CONFIG.MIN_ORDER_SIZE + 1));
    const ceiling = CONFIG.MIN_CEILING + Math.floor(rand() * (CONFIG.MAX_CEILING - CONFIG.MIN_CEILING + 1));
    orders.push({ index: i, size, ceiling, cost: CONFIG.COST_PER_UNIT * size });
  }
  return orders;
}
