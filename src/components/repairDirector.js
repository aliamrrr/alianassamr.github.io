// Draw without replacement for each object. Keep the bags across route
// changes, but never store a visitor ID or send interaction data anywhere.
export const techniques = ['tandem', 'lever', 'cradle', 'relay', 'spring', 'press'];

export function createDirector(random = Math.random) {
  const decks = new Map();
  let last;
  const between = (lo, hi) => lo + random() * (hi - lo);
  return function choose(kind) {
    const deck = decks.get(kind) || { remaining: [], last: null };
    if (!deck.remaining.length) deck.remaining = [...techniques];
    let choices = deck.remaining.filter((name) => name !== deck.last && name !== last);
    if (!choices.length) choices = deck.remaining;
    const method = choices[Math.floor(random() * choices.length)];
    deck.remaining.splice(deck.remaining.indexOf(method), 1);
    last = deck.last = method;
    decks.set(kind, deck);

    const leader = random() < 0.5 ? 0 : 1;
    const approach = between(1370, 1570);
    const flights = [0, 1].map((side) => ({
      delay: side === leader ? 0 : between(55, 215),
      arc: side === leader ? between(0.38, 0.72) : between(0.86, 1.3),
    }));
    // Allow time for a perched take-off crouch and both beaks to arrive.
    for (const flight of flights) flight.duration = approach - flight.delay - between(265, 460);

    return {
      method,
      leader,
      flights,
      approach,
      swap: random() < 0.5,
      workTime: between(1410, 1870),
      strength: between(0.78, 1.12),
      direction: random() < 0.5 ? -1 : 1,
      phase: between(0, Math.PI * 2),
    };
  };
}

export const directRepair = createDirector();
