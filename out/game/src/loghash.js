// Duel-log hashing: a short deterministic hash of the canonical JSON of the log,
// shown beside the seed on the replay screen. FNV-1a 64-bit (two 32-bit halves),
// so the same log always gives the same hash on any machine.
export function canonicalLog(log) {
  return JSON.stringify(log);
}

export function hashLog(log) {
  const text = canonicalLog(log);
  let hi = 0x811c9dc5;
  let lo = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    hi = Math.imul(hi ^ c, 0x01000193) >>> 0;
    lo = Math.imul(lo ^ (c + i), 0x811c9dc5) >>> 0;
  }
  const hex = (n) => n.toString(16).padStart(8, '0');
  return `bl-${hex(hi)}${hex(lo)}`;
}
