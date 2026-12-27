// Arena: the live duel screen. Choose bot A, bot B and a seed, then play the
// duel order by order with both bids, the winner, capacity left and running
// score visible. Play / pause / step forward / step back all work off the same
// duel log, so playback and stepping can never disagree.
import { BOT_NAMES, makeBot } from '../bots/registry.js';
import { playDuel } from '../engine.js';
import { hashLog } from '../loghash.js';
import { el, clear } from './dom.js';

export function renderArena(root, app) {
  const state = app.arena; // { seed, nameA, nameB, log, cursor, timer }
  const controls = el('div', { class: 'controls' });
  const board = el('div', { class: 'board' });
  root.append(controls, board);

  const seedInput = el('input', { type: 'number', min: '0', value: String(state.seed ?? 7) });
  const botA = el('select', {}, ...BOT_NAMES.map((n) => el('option', { value: n, ...(n === (state.nameA ?? 'Sprint') ? { selected: '' } : {}) }, n)));
  const botB = el('select', {}, ...BOT_NAMES.map((n) => el('option', { value: n, ...(n === (state.nameB ?? 'Taktik') ? { selected: '' } : {}) }, n)));

  const btnStart = el('button', { text: 'New duel', onclick: () => start(Number(seedInput.value) || 0, botA.value, botB.value) });
  const btnPlay = el('button', { text: '▶ Play', onclick: play, disabled: state.log ? '' : 'disabled' });
  const btnPause = el('button', { text: '⏸ Pause', onclick: pause });
  const btnBack = el('button', { text: '◀ Step back', onclick: () => step(-1), disabled: state.log ? '' : 'disabled' });
  const btnFwd = el('button', { text: 'Step fwd ▶', onclick: () => step(1), disabled: state.log ? '' : 'disabled' });

  controls.append(
    el('label', {}, 'Seed ', seedInput),
    el('label', {}, 'Bot A (left, tie priority) ', botA),
    el('label', {}, 'Bot B ', botB),
    btnStart, btnPlay, btnPause, btnBack, btnFwd,
  );

  function start(seed, a, b) {
    pause();
    state.seed = seed;
    state.nameA = a;
    state.nameB = b;
    state.log = playDuel(seed, makeBot(a, seed), makeBot(b, seed));
    state.cursor = 0;
    state.revealed = state.startShot ? state.startShot.revealed : 0;
    state.startShot = null;
    btnBack.disabled = false;
    btnFwd.disabled = false;
    draw();
  }

  function play() {
    if (!state.log) return;
    pause();
    state.timer = setInterval(() => {
      if (state.revealed >= state.log.playings[0].entries.length * 2) return pause();
      state.revealed++;
      draw();
    }, 380);
  }

  function pause() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  }

  function step(dir) {
    if (!state.log) return;
    pause();
    const total = state.log.playings[0].entries.length * 2;
    state.revealed = Math.max(0, Math.min(total, state.revealed + dir));
    draw();
  }

  function seatLabel(p, seat) {
    return p.seats[seat];
  }

  function draw() {
    clear(board);
    if (!state.log) {
      board.append(el('p', { class: 'hint', text: 'Pick two bots and a seed, then press New duel. Seat A (left) wins equal bids; the orders are played twice with seats swapped.' }));
      return;
    }
    const log = state.log;
    const flat = [];
    for (const p of log.playings) {
      for (const e of p.entries) flat.push({ p, e });
    }
    const revealed = Math.min(state.revealed ?? 0, flat.length);
    const cur = flat[Math.max(0, Math.min(revealed - 1, flat.length - 1))];

    // Headline: seed, hash, result so far.
    const totals = { A: 0, B: 0 };
    for (let i = 0; i < revealed; i++) {
      const f = flat[i];
      const who = f.e.winner;
      if (who) totals[who] += f.e.profit;
    }
    const head = el('div', { class: 'duel-head' },
      el('span', { class: 'mono big', text: `seed ${log.seed}` }),
      el('span', { class: 'mono big', text: `log hash ${hashLog(log)}` }),
      el('span', { class: 'mono', text: `${log.bots.A} vs ${log.bots.B}` }),
      el('span', { class: 'mono', text: `seat priority: A (left) wins equal bids · played twice, seats swapped` }),
    );
    board.append(head);

    // Score + capacity panel.
    const capA = cur ? cur.e.capacityAfter.A : 24;
    const capB = cur ? cur.e.capacityAfter.B : 24;
    board.append(el('div', { class: 'scorecard' },
      el('div', { class: 'scorecol' },
        el('h3', { text: log.bots.A }),
        el('div', { class: 'score', text: `${totals.A} pts` }),
        el('div', { class: 'capbar' }, el('div', { class: 'capfill', style: `width:${(capA / 24) * 100}%` })),
        el('div', { class: 'mono small', text: `capacity ${capA}/24` })),
      el('div', { class: 'scorecol' },
        el('h3', { text: log.bots.B }),
        el('div', { class: 'score', text: `${totals.B} pts` }),
        el('div', { class: 'capbar' }, el('div', { class: 'capfill b', style: `width:${(capB / 24) * 100}%` })),
        el('div', { class: 'mono small', text: `capacity ${capB}/24` })),
    ));

    if (cur) {
      const e = cur.e;
      board.append(el('div', { class: 'ordercard' },
        el('h2', { text: `${cur.p.label} — order ${e.order.index + 1} of 30` }),
        el('div', { class: 'mono', text: `size ${e.order.size} units · cost ${e.order.cost} · ceiling ${e.order.ceiling}` }),
        el('div', { class: 'bids' },
          el('span', { class: 'mono', text: `${seatLabel(cur.p, 'A')} bids: ${e.bids.A === null ? 'pass' : e.bids.A}` }),
          el('span', { class: 'mono', text: `${seatLabel(cur.p, 'B')} bids: ${e.bids.B === null ? 'pass' : e.bids.B}` })),
        el('div', { class: 'verdict ' + (e.winner ? '' : 'none'), text: e.winner ? `Winner: ${seatLabel(cur.p, e.winner)} (bid ${e.winnerBid}, profit ${e.profit})` : 'Goes to nobody: no valid bid.' }),
      ));
    }

    // Order strip: one cell per order across both playings.
    const strip = el('div', { class: 'strip' });
    flat.forEach((f, i) => {
      const cls = i < revealed ? (f.e.winner ? `won ${f.e.winner}` : 'none') : 'future';
      strip.append(el('div', { class: `cell ${cls}`, title: `order ${f.e.order.index + 1}, ${f.p.label}`, text: i < revealed ? (f.e.winner ?? '—') : '·' }));
    });
    board.append(el('h3', { text: 'Order strip (playing 1, then playing 2 with seats swapped)' }), strip);

    if (revealed === flat.length) {
      board.append(el('p', { class: 'final', text: `Final: ${log.bots.A} ${log.totals.A} — ${log.totals.B} ${log.bots.B} · ${log.result}` }));
    }
  }

  function verdictText(f) {
    const e = f.e;
    if (!e.winner) return 'No valid bid was made above cost, under the ceiling, with enough capacity. The order goes to nobody.';
    const other = e.winner === 'A' ? 'B' : 'A';
    if (e.bids[other] === null) return `${seatLabel(f.p, e.winner)} bid ${e.winnerBid} and the other bot passed — lowest valid bid wins.`;
    if (e.bids[other] === e.winnerBid) return `Equal bids (${e.winnerBid}): seat ${e.winner} holds the fixed seat priority and takes the order.`;
    return `${seatLabel(f.p, e.winner)} bid ${e.winnerBid}, under ${seatLabel(f.p, other)}'s ${e.bids[other]} — the lowest valid bid wins.`;
  }

  start(Number(seedInput.value) || 0, botA.value, botB.value);
}
