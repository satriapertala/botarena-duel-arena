// Version comparison screen: two parameter versions (X and Y) of the same bot
// race the same three opponents on the same seeds; the screen shows the totals,
// the difference, and lists every order whose winner changed.
import { compareVersions } from '../compare.js';
import { CONFIG } from '../config.js';
import { el, clear } from './dom.js';

export function renderCompare(root, app) {
  const state = app.compare;
  const controls = el('div', { class: 'controls' });
  const board = el('div', { class: 'board' });
  root.append(controls, board);

  const inX = el('input', { type: 'number', step: '0.05', min: '0', max: '1', value: String(state.aggressionX ?? 0.1) });
  const inY = el('input', { type: 'number', step: '0.05', min: '0', max: '1', value: String(state.aggressionY ?? 0.6) });
  controls.append(
    el('label', {}, 'Version X aggression ', inX),
    el('label', {}, 'Version Y aggression ', inY),
    el('button', { text: 'Run comparison', onclick: run }),
  );

  function run() {
    state.aggressionX = Math.max(0, Math.min(1, Number(inX.value) || 0));
    state.aggressionY = Math.max(0, Math.min(1, Number(inY.value) || 0));
    draw();
  }

  function draw() {
    clear(board);
    const seeds = CONFIG.COMPARE_SEEDS;
    const res = compareVersions(seeds, state.aggressionX, state.aggressionY);
    const x = res.summary.X;
    const y = res.summary.Y;
    board.append(
      el('p', { class: 'hint', text: `Bot versions X (aggression ${state.aggressionX}) and Y (aggression ${state.aggressionY}) each play every opponent (${res.opponents.join(', ')}) on seeds ${seeds.join(', ')}, both seat orders. Identical tasks, identical seeds — only the version differs.` }),
      el('table', { class: 'lbtable' },
        el('thead', {}, el('tr', {}, el('th', { text: 'Version' }), el('th', { text: 'W' }), el('th', { text: 'D' }), el('th', { text: 'L' }), el('th', { text: 'League pts' }), el('th', { text: 'Total score' }))),
        el('tbody', {},
          el('tr', {}, el('td', { text: 'X' }), el('td', { text: x.wins }), el('td', { text: x.draws }), el('td', { text: x.losses }), el('td', { text: x.points }), el('td', { text: x.my })),
          el('tr', {}, el('td', { text: 'Y' }), el('td', { text: y.wins }), el('td', { text: y.draws }), el('td', { text: y.losses }), el('td', { text: y.points }), el('td', { text: y.my })))),
      el('p', { class: 'final', text: `Difference: X ${x.my} vs Y ${y.my} — ${x.my > y.my ? `X scores ${x.my - y.my} more` : y.my > x.my ? `Y scores ${y.my - x.my} more` : 'dead even'} (${x.points} vs ${y.points} league points).` }),
      el('h3', { text: `Orders where the result changed (${res.changedOrders.length})` }),
    );
    const list = el('table', { class: 'lbtable' },
      el('thead', {}, el('tr', {},
        el('th', { text: 'Seed' }), el('th', { text: 'Opponent' }), el('th', { text: 'Playing' }), el('th', { text: 'Order' }),
        el('th', { text: 'Size' }), el('th', { text: 'Ceiling' }), el('th', { text: 'Winner under X' }), el('th', { text: 'Winner under Y' }))),
      el('tbody', {}, ...res.changedOrders.slice(0, 40).map((c) => el('tr', {},
        el('td', { text: c.seed }), el('td', { text: c.opp }), el('td', { text: c.playing }), el('td', { text: c.orderIndex + 1 }),
        el('td', { text: c.size }), el('td', { text: c.ceiling }), el('td', { text: c.x }), el('td', { text: c.y })))),
    );
    board.append(list);
    if (res.changedOrders.length > 40) board.append(el('p', { class: 'hint', text: `… and ${res.changedOrders.length - 40} more changed orders.` }));
    if (res.changedOrders.length === 0) board.append(el('p', { class: 'hint', text: 'No order changed hands between the versions on these seeds.' }));
  }

  run();
}
