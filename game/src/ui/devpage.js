// Developer page: the bot interface contract, plus JSON export and import of a
// full duel log. The export is the exact log object the engine produced; the
// import validates the shape and lets the replay step through an imported duel.
import { playDuel } from '../engine.js';
import { hashLog, canonicalLog } from '../loghash.js';
import { makeBot, BOT_NAMES } from '../bots/registry.js';
import { el, clear } from './dom.js';

function validateLog(parsed) {
  if (!parsed || typeof parsed !== 'object') throw new Error('not an object');
  if (parsed.format !== 'botarena-duel-log/1') throw new Error('format must be "botarena-duel-log/1"');
  if (!Number.isInteger(parsed.seed)) throw new Error('seed must be an integer');
  if (!Array.isArray(parsed.playings) || parsed.playings.length !== 2) throw new Error('playings must hold the two seat-swapped playings');
  for (const p of parsed.playings) {
    if (!Array.isArray(p.entries) || p.entries.length !== 30) throw new Error('each playing holds exactly 30 order entries');
    for (const e of p.entries) {
      if (!e.order || !('bids' in e) || !('winner' in e)) throw new Error('an entry is missing order, bids or winner');
    }
  }
}

export function renderDevpage(root, app) {
  const board = el('div', { class: 'board' });
  root.append(board);

  // Ensure a duel exists to export.
  if (!app.devDuel) {
    app.devDuel = playDuel(7, makeBot('Sprint', 7), makeBot('Taktik', 7));
  }

  board.append(
    el('h2', { text: 'Bot interface' }),
    el('pre', { class: 'code' }, `// A bot is an object: { name, description, bid(state) }
// bid() receives the visible state and returns one whole-number bid, or null to pass.
state = {
  order: { index, size, ceiling, cost }, // the order on the table
  capacity,                              // the bot's OWN remaining capacity
  ordersLeft,                            // orders still to come, this one included
  seat: 'A' | 'B',
}
// A bid is valid only if: bid > order.cost (3 points per unit),
// bid <= order.ceiling, and capacity >= order.size.
// The opponent's bid is hidden; the opponent's capacity is not visible.
// Bots must be deterministic: same state in, same bid out.`),
    el('p', { class: 'hint', text: `Built-in reference bots: ${BOT_NAMES.join(', ')}. Drop your own bot object into the registry (game/src/bots/registry.js) and it plays every screen.` }),
  );

  const area = el('textarea', { class: 'logbox', spellcheck: 'false' });
  const msg = el('p', { class: 'hint' });
  const json = canonicalLog(app.devDuel);
  area.value = json;

  board.append(
    el('h2', { text: 'Duel log export / import (JSON)' }),
    el('p', { class: 'hint', text: `This is the full log of seed ${app.devDuel.seed}, ${app.devDuel.bots.A} vs ${app.devDuel.bots.B}. Its hash is ${hashLog(app.devDuel)}. Copy it, save it, or paste a log below and press Import to validate and open it in Replay.` }),
    area,
    el('div', { class: 'controls' },
      el('button', { text: 'Download log JSON', onclick: () => {
        const blob = new Blob([area.value], { type: 'application/json' });
        const a = el('a', { href: URL.createObjectURL(blob), download: `botarena-duel-${app.devDuel.seed}.json` });
        a.click();
      } }),
      el('button', { text: 'Import', onclick: () => {
        try {
          const parsed = JSON.parse(area.value);
          validateLog(parsed);
          app.importedLog = parsed;
          msg.textContent = 'Import OK: log shape validated. Its hash is ' + hashLog(parsed) + ' — the Replay tab steps through it when the seed and bots match it.';
        } catch (err) {
          msg.textContent = 'Import refused: ' + err.message;
        }
      } })),
    msg,
  );
}
