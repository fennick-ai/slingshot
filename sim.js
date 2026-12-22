// Slingshot core: patched-free n-body-ish ship in a rails solar system. UMD so node can test it.
(function (root) {
  const SUN_MU = 10000;

  function makeSystem(def) {
    // def.bodies: [{id,name,color,r,mu,parent,a,phase,dir}]
    const bodies = def.bodies.map((b, i) => Object.assign({ i, dir: 1, phase: 0, a: 0, parent: -1 }, b));
    for (const b of bodies) {
      if (b.parent >= 0) {
        const pm = bodies[b.parent].mu;
        b.w = b.dir * Math.sqrt(pm / (b.a * b.a * b.a));
        b.soi = b.a * Math.pow(b.mu / pm, 0.4);
      } else { b.w = 0; b.soi = 1e9; }
    }
    return bodies;
  }
  function bodyPos(B, i, t, out) {
    const b = B[i];
    if (b.parent < 0) { out[0] = 0; out[1] = 0; return; }
    bodyPos(B, b.parent, t, out);
    const th = b.phase + b.w * t;
    out[0] += b.a * Math.cos(th); out[1] += b.a * Math.sin(th);
  }
  function bodyVel(B, i, t, out) {
    const b = B[i];
    if (b.parent < 0) { out[0] = 0; out[1] = 0; return; }
    bodyVel(B, b.parent, t, out);
    const th = b.phase + b.w * t;
    out[0] += -b.a * b.w * Math.sin(th); out[1] += b.a * b.w * Math.cos(th);
  }

  function bodyAcc(B, i, t, out) {
    const b = B[i];
    if (b.parent < 0) { out[0] = 0; out[1] = 0; return; }
    bodyAcc(B, b.parent, t, out);
    const th = b.phase + b.w * t, w2 = b.w * b.w;
    out[0] += -b.a * w2 * Math.cos(th); out[1] += -b.a * w2 * Math.sin(th);
  }
  // Initial ship state: circular orbit around level.home
  function shipStart(L, B) {
    const p = [0, 0], v = [0, 0];
    bodyPos(B, L.home, 0, p); bodyVel(B, L.home, 0, v);
    const h = B[L.home], r = L.orbitR, a = L.orbitPhase || 0;
    const vc = Math.sqrt(h.mu / r) * (L.orbitDir || 1);
    return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), v[0] - vc * Math.sin(a), v[1] + vc * Math.cos(a)];
  }

  // dominant body = largest gravitational acceleration at ship
  function dominant(B, px, py, t) {
    let best = 0, ba = -1; const p = [0, 0];
    for (const b of B) {
      bodyPos(B, b.i, t, p);
      const dx = p[0] - px, dy = p[1] - py, d2 = dx * dx + dy * dy + 1e-9;
      const a = b.mu / d2;
      if (a > ba) { ba = a; best = b.i; }
    }
    return best;
  }

  // nodes: [{t, pro, rad}]  (rad = to the left of prograde)
  function predict(L, B, nodes, opts) {
    opts = opts || {};
    const H = opts.horizon || L.horizon;
    const ns = nodes.slice().sort((a, b) => a.t - b.t);
    let s = shipStart(L, B);
    let x = s[0], y = s[1], vx = s[2], vy = s[3], t = 0;
    const pts = [t, x, y, vx, vy];
    const ninfo = ns.map(() => null);
    let ni = 0;
    const res = { pts, nodes: ns, ninfo, status: 'flying', closest: { d: 1e9, t: 0 }, tEnd: H, dv: 0 };
    const P = B.map(() => [0, 0]);
    const V = [0, 0];
    const n = B.length;
    const tgt = L.target;
    const G = B.map(() => [0, 0]);
    const Ar = [0, 0];
    function acc(px, py, tt, out) {
      let dom = 0, best = -1;
      for (let i = 0; i < n; i++) {
        bodyPos(B, i, tt, P[i]);
        const dx = P[i][0] - px, dy = P[i][1] - py;
        const d = Math.sqrt(dx * dx + dy * dy);
        const dd = Math.max(d, B[i].r * 0.5);
        const f = B[i].mu / (dd * dd * dd);
        G[i][0] = dx * f; G[i][1] = dy * f;
        const m = B[i].mu / (dd * dd);
        if (m > best) { best = m; dom = i; }
      }
      let ax = 0, ay = 0;
      if (dom === 0) {
        for (let i = 0; i < n; i++) { ax += G[i][0]; ay += G[i][1]; }
      } else {
        // dominant body rides its rail; others act only through the tidal difference
        bodyAcc(B, dom, tt, Ar);
        ax = G[dom][0] + Ar[0]; ay = G[dom][1] + Ar[1];
        const qx = P[dom][0], qy = P[dom][1];
        for (let i = 0; i < n; i++) {
          if (i === dom) continue;
          const dx = P[i][0] - qx, dy = P[i][1] - qy;
          const d2 = dx * dx + dy * dy + 1e-9, d = Math.sqrt(d2);
          const f = B[i].mu / (d2 * d);
          ax += G[i][0] - dx * f; ay += G[i][1] - dy * f;
        }
      }
      out[0] = ax; out[1] = ay;
    }
    const a0 = [0, 0], a1 = [0, 0];
    acc(x, y, t, a0);
    let guard = 0;
    while (t < H && guard++ < 400000) {
      // apply nodes due
      while (ni < ns.length && ns[ni].t <= t + 1e-9) {
        const dom = dominant(B, x, y, t);
        bodyVel(B, dom, t, V);
        let rx = vx - V[0], ry = vy - V[1];
        let rl = Math.hypot(rx, ry); if (rl < 1e-9) { rx = 1; ry = 0; rl = 1; }
        const px = rx / rl, py = ry / rl, lx = -py, ly = px;
        ninfo[ni] = { x, y, t, px, py, lx, ly, dom, vx, vy };
        vx += px * ns[ni].pro + lx * ns[ni].rad;
        vy += py * ns[ni].pro + ly * ns[ni].rad;
        res.dv += Math.hypot(ns[ni].pro, ns[ni].rad);
        ni++;
        acc(x, y, t, a0);
      }
      // adaptive step
      let dt = 0.5;
      for (let i = 0; i < n; i++) {
        const dx = P[i][0] - x, dy = P[i][1] - y;
        const d = Math.max(Math.sqrt(dx * dx + dy * dy), B[i].r);
        const di = 0.012 * Math.sqrt(d * d * d / B[i].mu);
        if (di < dt) dt = di;
      }
      // quantise to 0.5/2^k so step size changes rarely (keeps Verlet well-behaved)
      { let q = 0.5; while (q > dt && q > 0.002) q *= 0.5; dt = (typeof FIXDT!=="undefined")?FIXDT:q; }
      if (ni < ns.length && t + dt > ns[ni].t) dt = Math.max(ns[ni].t - t, 1e-6);
      if (t + dt > H) dt = H - t;
      // velocity verlet
      const nx = x + vx * dt + 0.5 * a0[0] * dt * dt;
      const ny = y + vy * dt + 0.5 * a0[1] * dt * dt;
      acc(nx, ny, t + dt, a1);
      vx += 0.5 * (a0[0] + a1[0]) * dt; vy += 0.5 * (a0[1] + a1[1]) * dt;
      x = nx; y = ny; t += dt; a0[0] = a1[0]; a0[1] = a1[1];
      pts.push(t, x, y, vx, vy);
      // events (P holds positions at t via acc call)
      for (let i = 0; i < n; i++) {
        const dx = x - P[i][0], dy = y - P[i][1], d = Math.sqrt(dx * dx + dy * dy);
        if (i === tgt && d < res.closest.d) { res.closest = { d, t }; }
        if (d < B[i].r) { res.status = 'crash'; res.body = i; res.tEnd = t; return res; }
        if (i !== 0 && i === tgt && d < B[i].soi) {
          bodyVel(B, i, t, V);
          const rvx = vx - V[0], rvy = vy - V[1], mu = B[i].mu;
          const E = 0.5 * (rvx * rvx + rvy * rvy) - mu / d;
          if (E < 0) {
            const h = dx * rvy - dy * rvx;
            const e = Math.sqrt(Math.max(0, 1 + 2 * E * h * h / (mu * mu)));
            const rp = (h * h / mu) / (1 + e);
            const ra = -mu / (2 * E) * (1 + e);
            if (rp > B[i].r * 1.15 && ra < B[i].soi * 0.5) { res.status = 'captured'; res.body = i; res.tEnd = t; res.orbit = { rp, e, a: -mu / (2 * E) }; return res; }
          }
        }
      }
    }
    return res;
  }

  function stars(L, dv) {
    if (dv <= L.par * 1.5) return 3;
    if (dv <= L.par * 2.2) return 2;
    return 1;
  }

  const api = { SUN_MU, makeSystem, bodyPos, bodyVel, shipStart, dominant, predict, stars };
  if (typeof module !== 'undefined') module.exports = api; else root.Sling = api;
})(typeof window !== 'undefined' ? window : this);
