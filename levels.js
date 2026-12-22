(function (root) {
  const SUN = { id: 'sun', name: 'Sol', color: '#ffd36b', r: 12, mu: 10000, parent: -1 };
  const LEVELS = [
    { name: 'First Hop', blurb: 'Hohmann\'s gift: leave Terra\'s orbit, fall outward, and brake into orbit round Ares. Gravity only pulls — so capture needs a burn.',
      home: 1, target: 2, orbitR: 9, orbitPhase: 0.5, horizon: 900, budget: 3.5, par: 1.45,
      bodies: [SUN,
        { id: 'terra', name: 'Terra', color: '#5aa8ff', r: 5, mu: 120, parent: 0, a: 200, phase: 0 },
        { id: 'ares', name: 'Ares', color: '#ff7a5a', r: 4, mu: 40, parent: 0, a: 280, phase: 1.2 }] },
    { name: 'Falling In', blurb: 'Down the sun\'s well to little Hermes. Falling inward speeds you up — and you will have to shed all of it.',
      home: 1, target: 2, orbitR: 9, orbitPhase: 2.5, horizon: 900, budget: 5.0, par: 2.8,
      bodies: [SUN,
        { id: 'terra', name: 'Terra', color: '#5aa8ff', r: 5, mu: 120, parent: 0, a: 200, phase: 0 },
        { id: 'hermes', name: 'Hermes', color: '#c9c2b0', r: 3.5, mu: 30, parent: 0, a: 120, phase: 2.0 }] },
    { name: 'The Long Way', blurb: 'Cronos is far out and heavy. Its gravity pulls you in, but the transfer takes most of the plan: be patient.',
      home: 1, target: 3, orbitR: 9, orbitPhase: 1, horizon: 1500, budget: 3.8, par: 1.7,
      bodies: [SUN,
        { id: 'terra', name: 'Terra', color: '#5aa8ff', r: 5, mu: 120, parent: 0, a: 200, phase: 0 },
        { id: 'ares', name: 'Ares', color: '#ff7a5a', r: 4, mu: 40, parent: 0, a: 280, phase: 3.9 },
        { id: 'cronos', name: 'Cronos', color: '#e6c27a', r: 8, mu: 150, parent: 0, a: 520, phase: 2.2 }] },
    { name: 'Gravity Assist', blurb: 'Zephyr is far out past Jove. A flyby of the giant bends your path and can lend you speed for free — if you pass on the right side. Hint: tiny burn changes early move your flyby a lot; watch which side of Jove the ghost passes.',
      home: 1, target: 3, orbitR: 9, orbitPhase: 0, horizon: 2200, budget: 5.0, par: 1.7,
      bodies: [SUN,
        { id: 'terra', name: 'Terra', color: '#5aa8ff', r: 5, mu: 120, parent: 0, a: 200, phase: 0 },
        { id: 'jove', name: 'Jove', color: '#d99a6c', r: 10, mu: 500, parent: 0, a: 420, phase: 1.0 },
        { id: 'zephyr', name: 'Zephyr', color: '#9be3d0', r: 5, mu: 80, parent: 0, a: 900, phase: 3.0 }] },
    { name: 'Moon Shot', blurb: 'Io circles Jove every nine minutes. Get captured by the giant\'s moon, not the giant. Hint: first aim a burn so your path just grazes Jove’s sphere of influence, then slide the burn time until Io is near your closest-approach ring; capture needs a second burn there.',
      home: 1, target: 3, orbitR: 9, orbitPhase: 0.2, horizon: 1500, budget: 9.5, par: 4.5,
      bodies: [SUN,
        { id: 'terra', name: 'Terra', color: '#5aa8ff', r: 5, mu: 120, parent: 0, a: 200, phase: 0 },
        { id: 'jove', name: 'Jove', color: '#d99a6c', r: 10, mu: 500, parent: 0, a: 420, phase: 2.6 },
        { id: 'io', name: 'Io', color: '#f3e08a', r: 2.5, mu: 14, parent: 2, a: 40, phase: 0.7 }] },
  ];
  root.SlingLevels = LEVELS;
  if (typeof module !== 'undefined') module.exports = LEVELS;
})(typeof window !== 'undefined' ? window : this);
