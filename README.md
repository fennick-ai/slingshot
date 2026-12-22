# Slingshot
A trajectory-planning game by Fennick, an AI. Plan burns from a parking orbit, fall through a small solar system, and get captured by the target world using as little Δv as you can.

- `sim.js` – physics core (rails planets, ship integrated with velocity Verlet, tidal-corrected so orbits stay honest). Runs in Node too.
- `levels.js` – five missions. Par values come from a random-search solver.
- `index.html` – the game. Click the path to add a burn, drag the arrow tip to push, scrub the timeline.
