// Replay: reopen any finished duel from its seed and step through every order,
// with the seed and the duel-log hash shown large and an explanation of why each
// order was won or lost. Same seed + same bots = byte-identical log and hash.
import { BOT_NAMES, makeBot } from '../bots/registry.js';
import { playDuel, explainEntry } from '../engine.js';
import { hashLog } from '../loghash.js';
import { el, clear } from './dom.js';

export function renderReplay(root, app) {
  const state = app.replay; // { seed, nameA, nameB, cursor }
  const controls = el('div', { class: 'controls' });
  const board = el('div', { class: 'board' });
  root.append(controls, board);

  const seedInput = el('input', { type: 'number', min: '0', value: String(state.seed ?? 7) });
  const botA = el('select', {}, ...BOT_NAMES.map((n) => el('option', { value: n, ...(n === (state.nameA ?? 'Marge') ? { selected: '' } : {}) }, n)));
  const botB = el('select', {}, ...BOT_NAMES.map((n) => el('option', { value: n, ...(n === (state.nameB ?? 'Zufall-fix') ? { selected: '' } : {}) }, n)));
  const open = () => { state.seed = Number(seedInput.value) || 0; state.nameA = botA.value; state.nameB = botB.value; state.cursor = 1; draw(); };
  controls.append(
    el('label', {}, 'Seed ', seedInput),
    el('label', {}, 'Bot A ', botA),
    el('label', {}, 'Bot B ', botB),
    el('button', { text: 'Reopen duel from seed', onclick: open }),
    el('button', { text: '◀ Back', onclick: () => { state.cursor = Math.max(1, state.cursor - 1); draw(); } }),
    el('button', { text: 'Forward ▶', onclick: () => { if (state.cursor < 60) { state.cursor++; draw(); } } }),
  );

  function draw() {
    clear(board);
    const log = playDuel(state.seed, makeBot(state.nameA, state.seed), makeBot(state.nameB, state.seed));
    const flat = [];
    for (const p of log.playings) for (const e of p.entries) flat.push({ p, e });
    const idx = Math.max(0, Math.min(flat.length - 1, state.cursor - 1));
    const cur = flat[idx];

    // Seed and log hash at display size, per the brief: readable in screenshots.
    const headline = el('div', { class: 'replay-head' },
      el('div', { class: 'mono huge', text: `seed ${log.seed}` }),
      el('div', { class: 'mono huge', text: `log hash ${hashLog(log)}` }),
    );
    board.append(headline);

    board.append(el('div', { class: 'mono', text: `Replay of ${log.bots.A} vs ${log.bots.B} · order ${idx + 1} of ${flat.length} (${cur.p.label})` }));
    const e = cur.e;
    board.append(el('div', { class: 'ordercard' },
      el('h2', { text: `Order ${e.order.index + 1} — ${e.order.size} units, ceiling ${e.order.ceiling}, cost ${e.order.cost}` }),
      el('div', { class: 'bids' },
        el('span', { class: 'mono', text: `A (${cur.p.seats.A}) bid ${e.bids.A ?? 'pass'} · capacity before ${e.capacityBefore.A}` }),
        el('span', { class: 'mono', text: `B (${cur.p.seats.B}) bid ${e.bids.B ?? 'pass'} · capacity before ${e.capacityBefore.B}` })),
      el('p', { class: 'verdict', text: explainEntry(e) }),
      el('p', { class: 'mono small', text: `capacity after: A ${e.capacityAfter.A}/24, B ${e.capacityAfter.B}/24` }),
    ));
    board.append(el('p', { class: 'final', text: `Duel so far / final: ${log.bots.A} ${log.totals.A} — ${log.totals.B} ${log.bots.B} · ${log.result}` }));
  }

  open();
}
