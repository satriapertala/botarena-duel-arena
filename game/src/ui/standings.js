// Leaderboard screen: the reproducible round-robin of the built-in bots.
import { playRoundRobin } from '../leaderboard.js';
import { el, clear } from './dom.js';

export function renderLeaderboard(root, app) {
  const board = el('div', { class: 'board' });
  root.append(board);
  const { rows, seeds } = playRoundRobin();
  const note = el('p', { class: 'hint', text: `Round-robin of the built-in bots: every pair meets twice per seed (both seat orders) on fixed seeds ${seeds.join(', ')} — the same seeds always give this same table. 3 points a win, 1 a draw.` });
  const table = el('table', { class: 'lbtable' },
    el('thead', {}, el('tr', {},
      el('th', { text: 'Bot' }), el('th', { text: 'W' }), el('th', { text: 'D' }), el('th', { text: 'L' }),
      el('th', { text: 'League pts' }), el('th', { text: 'Avg score/duel' }))),
    el('tbody', {}, ...rows.map((r, i) => el('tr', {},
      el('td', { text: `${i + 1}. ${r.name}` }), el('td', { text: r.wins }), el('td', { text: r.draws }),
      el('td', { text: r.losses }), el('td', { text: r.points }), el('td', { text: r.average })))),
  );
  board.append(note, table);
}
