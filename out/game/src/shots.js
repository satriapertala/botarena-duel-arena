// Screenshot modes: ?shot=arena | replay | leaderboard | compare prepare a rich,
// real state of the named screen so headless captures show the app mid-duel.
// Everything shown is produced by the real engine — no placeholder data.
const params = new URLSearchParams(location.search);

export function shotName() {
  return params.get('shot');
}

export function applyShot(app) {
  const shot = shotName();
  if (!shot) return null;
  const seed = Number(params.get('seed')) || 7;
  switch (shot) {
    case 'arena': {
      app.tab = 'arena';
      app.arena.seed = seed;
      app.arena.nameA = params.get('a') || 'Sprint';
      app.arena.nameB = params.get('b') || 'Taktik';
      // Half-way through playing 1: orders revealed up to order 14.
      app.arena.log = null; // arena renders and starts immediately; keep default reveal
      app.arena.startShot = { revealed: 14 };
      return 'arena';
    }
    case 'replay':
      app.tab = 'replay';
      app.replay.seed = seed;
      app.replay.cursor = Number(params.get('order')) || 9;
      return 'replay';
    case 'leaderboard':
      app.tab = 'leaderboard';
      return 'leaderboard';
    case 'compare':
      app.tab = 'compare';
      app.compare.aggressionX = 0.1;
      app.compare.aggressionY = 0.6;
      return 'compare';
    case 'dev':
      app.tab = 'dev';
      return 'dev';
    default:
      return null;
  }
}
