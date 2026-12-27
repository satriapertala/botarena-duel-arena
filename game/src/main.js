// App entry: top navigation across the five screens and the shared app state.
import { renderArena } from './ui/arena.js';
import { renderReplay } from './ui/replay.js';
import { renderLeaderboard } from './ui/standings.js';
import { renderCompare } from './ui/compare.js';
import { renderDevpage } from './ui/devpage.js';
import { applyShot, shotName } from './shots.js';
import { el, clear } from './ui/dom.js';

const app = {
  tab: 'arena',
  arena: {},
  replay: {},
  compare: {},
};

const shot = applyShot(app);
if (shot) app.tab = shot;

const tabs = [
  ['arena', 'Arena · live duel'],
  ['replay', 'Replay'],
  ['leaderboard', 'Leaderboard'],
  ['compare', 'Version comparison'],
  ['dev', 'Developer'],
];

const nav = el('nav', { class: 'tabs' });
const root = el('main', { id: 'root' });

function show(tab) {
  app.tab = tab;
  clear(root);
  if (tab === 'arena') renderArena(root, app);
  else if (tab === 'replay') renderReplay(root, app);
  else if (tab === 'leaderboard') renderLeaderboard(root, app);
  else if (tab === 'compare') renderCompare(root, app);
  else if (tab === 'dev') renderDevpage(root, app);
  for (const child of nav.children) {
    child.classList.toggle('active', child.dataset.tab === tab);
  }
}

for (const [tab, label] of tabs) {
  nav.append(el('button', { class: 'tab', text: label, 'data-tab': tab, onclick: () => show(tab) }));
}

document.getElementById('app').append(
  el('header', { class: 'top' },
    el('h1', { text: 'BotArena' }),
    el('span', { class: 'tagline', text: 'Deterministic bots duel over sealed-bid delivery orders — watch, replay, compare.' })),
  nav,
  root,
);

show(app.tab);
// Deep link: index.html#dev opens the Developer page (bot interface + log I/O).
if (location.hash === '#dev') show('dev');
