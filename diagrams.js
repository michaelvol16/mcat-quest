/* MCAT Quest diagram engine. Draws small SVG figures offline from a spec like {k:"incline", ang:30}.
   Questions carry a diagram in q.g (hand-written ones get it from dg-map.js; generators build their own).
   Rule for every figure: show the setup, never the answer. */
window.DIAG = (() => {
  const W = 320, H = 200;
  const r1 = v => Math.round(v * 10) / 10;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const L = (x1, y1, x2, y2, c = "s", extra = "") => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${c}" ${extra}/>`;
  const T = (x, y, s, c = "tx", a = "middle", extra = "") => `<text x="${r1(x)}" y="${r1(y)}" class="${c}" text-anchor="${a}" ${extra}>${esc(s)}</text>`;
  const P = (d, c = "s") => `<path d="${d}" class="${c}"/>`;
  const C = (x, y, r, c = "s") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" class="${c}"/>`;
  const R = (x, y, w, h, c = "box", rx = 3) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" class="${c}"/>`;
  // arrow with a filled head; color class: a (gold), b (teal), c (red), d (light)
  function A(x1, y1, x2, y2, col = "a", label = "", lx = 0, ly = 0){
    const ang = Math.atan2(y2 - y1, x2 - x1), h = 8, s = .45;
    const p1 = [x2 - h * Math.cos(ang - s), y2 - h * Math.sin(ang - s)], p2 = [x2 - h * Math.cos(ang + s), y2 - h * Math.sin(ang + s)];
    const ex = x2 - 6 * Math.cos(ang), ey = y2 - 6 * Math.sin(ang);
    let o = L(x1, y1, ex, ey, "ar " + col) + `<polygon points="${r1(x2)},${r1(y2)} ${r1(p1[0])},${r1(p1[1])} ${r1(p2[0])},${r1(p2[1])}" class="ah ${col}"/>`;
    if (label) { const c = Math.cos(ang), sn = Math.sin(ang), anc = c > .35 ? "start" : c < -.35 ? "end" : "middle";
      o += T(x2 + lx + 6 * c, y2 + ly + (anc === "middle" ? (sn > 0 ? 16 : -7) : 4), label, "tx " + col, anc); }
    return o;
  }
  // Class names get a "z-" prefix so they can never clash with the game's own styles.
  const svg = (body, w = W, h = H) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram">${body.replace(/class="([^"]*)"/g, (m, c) => 'class="' + c.split(/\s+/).filter(Boolean).map(x => "z-" + x).join(" ") + '"')}</svg>`;
  const ground = (x1, x2, y) => L(x1, y, x2, y, "s") + Array.from({length: Math.floor((x2 - x1) / 12)}, (_, i) => L(x1 + 6 + i * 12, y, x1 + i * 12, y + 7, "mu")).join("");
  const zig = (x1, y, x2, label, vertical = false) => { // resistor
    const n = 6, len = vertical ? (x2 - x1) : (x2 - x1), seg = len / (n * 2); let d = "";
    for (let i = 0; i <= n * 2; i++) { const t = x1 + i * seg, off = i === 0 || i === n * 2 ? 0 : (i % 2 ? -6 : 6); d += (i ? "L" : "M") + (vertical ? `${r1(y + off)} ${r1(t)}` : `${r1(t)} ${r1(y + off)}`); }
    return P(d, "s w2") + (label ? (vertical ? T(y + 14, (x1 + x2) / 2 + 4, label, "tx", "start") : T((x1 + x2) / 2, y - 11, label)) : "");
  };
  const K = {};

  /* ---------- 4A ---------- */
  K.incline = g => { // block on a ramp; g.ang, g.m, g.h, g.fric, g.forces
    const ang = (g.ang || 30) * Math.PI / 180, x0 = 40, y0 = 170, len = 240, x1 = x0 + len, y1 = y0 - Math.tan(ang) * len * (g.ang > 45 ? .55 : 1);
    const run = x1 - x0, rise = y0 - y1, th = Math.atan2(rise, run);
    let o = P(`M${x0} ${y0} L${x1} ${y0} L${x1} ${r1(y1)} Z`, "s fillr") + ground(20, 300, y0);
    o += P(`M${x0 + 30} ${y0} A30 30 0 0 0 ${r1(x0 + 30 * Math.cos(th))} ${r1(y0 - 30 * Math.sin(th))}`, "mu") + T(x0 + 44, y0 - 6, g.al || ((g.ang || 30) + "°"), "tx sm");
    const bx = x0 + run * .55, by = y0 - rise * .55, bw = 34, bh = 22;
    o += `<g transform="translate(${r1(bx)} ${r1(by)}) rotate(${r1(-th * 180 / Math.PI)})">${R(-bw / 2, -bh, bw, bh, "box")}${g.m ? T(0, -7, g.m, "tx sm") : ""}</g>`;
    if (g.h) o += L(x1 + 10, y0, x1 + 10, y1, "mu", 'stroke-dasharray="4 3"') + T(x1 + 14, (y0 + y1) / 2 + 4, g.h, "tx sm", "start");
    if (g.fric) o += T(x0 + run * .3, y0 - rise * .3 + 18, g.fric, "tx sm mu2", "middle");
    const cx = bx - Math.sin(th) * 11, cy = by - Math.cos(th) * 11;
    (g.forces || []).forEach(f => { const map = {W:[0, 1, "mg", "c"], N:[-Math.sin(th), -Math.cos(th), "N", "b"], f:[-Math.cos(th), Math.sin(th), "f", "a"], up:[Math.cos(th), -Math.sin(th), "F", "a"]}; const m = map[f]; if (m) o += A(cx, cy, cx + m[0] * 46, cy + m[1] * 46, m[3], m[2]); });
    return svg(o);
  };
  K.fbd = g => { // free-body diagram; g.forces: [[deg, length(0-1), label, col]]
    let o = (g.obj === "ball" ? C(160, 100, 18, "box") : R(140, 82, 40, 36, "box")) + (g.name ? T(160, 104, g.name, "tx sm") : "");
    (g.forces || []).forEach(([deg, len, lab, col]) => { const a = deg * Math.PI / 180, L0 = 24, L1 = 24 + 60 * (len || 1); o += A(160 + Math.cos(a) * L0, 100 - Math.sin(a) * L0, 160 + Math.cos(a) * L1, 100 - Math.sin(a) * L1, col || "a", lab); });
    if (g.v) o += A(210, 40, 270, 40, "d", "v") ;
    if (g.ground) o += ground(60, 260, 118);
    return svg(o);
  };
  K.atwood = g => {
    let o = L(90, 16, 230, 16, "s w3") + L(160, 16, 160, 30, "s") + C(160, 56, 26, "s fillr") + C(160, 56, 3, "s");
    o += L(134, 56, 134, 112, "s") + L(186, 56, 186, 140, "s");
    o += R(110, 112, 48, 34, "box") + T(134, 134, g.m1 || "m₁", "tx sm") + R(162, 140, 48, 34, "box") + T(186, 162, g.m2 || "m₂", "tx sm");
    return svg(o);
  };
  K.lever = g => { // beam; g.pivot (0-1) or g.supports; g.loads [[pos, label]]; g.marks [[pos,label]] dims [[a,b,label]]
    const x0 = 30, x1 = 290, y = 100, X = p => x0 + (x1 - x0) * p;
    let o = R(x0, y - 4, x1 - x0, 8, "beam", 2);
    if (g.pivot != null) o += P(`M${r1(X(g.pivot))} ${y + 4} l-14 26 h28 Z`, "s fillr") + ground(X(g.pivot) - 40, X(g.pivot) + 40, y + 30);
    (g.supports || []).forEach(p => o += P(`M${r1(X(p))} ${y + 4} l-12 22 h24 Z`, "s fillr"));
    (g.loads || []).forEach(([p, lab, up]) => o += up ? A(X(p), y + 50, X(p), y + 8, "b", "", 0, 0) + T(X(p), y + 64, lab, "tx sm b") : A(X(p), y - 52, X(p), y - 8, "c") + T(X(p), y - 58, lab, "tx sm"));
    (g.dims || []).forEach(([a, b, lab], i) => { const yy = y + 52 + i * 20; o += L(X(a), yy, X(b), yy, "mu") + L(X(a), yy - 4, X(a), yy + 4, "mu") + L(X(b), yy - 4, X(b), yy + 4, "mu") + T((X(a) + X(b)) / 2, yy - 4, lab, "tx sm mu2"); });
    return svg(o);
  };
  K.projectile = g => { // g.kind ledge|ground|up, g.h, g.v, g.ang
    let o = "";
    if (g.kind === "ledge") {
      o += R(20, 60, 70, 120, "fillr s", 0) + ground(20, 300, 180) + C(84, 52, 7, "ball");
      o += A(92, 52, 140, 52, "a", g.v || "v");
      o += P("M 84 52 Q 190 52 250 178", "mu dash");
      o += T(55, 124, g.h || "h", "tx sm");
      o += T(250, 196, g.x || "x = ?", "tx sm mu2");
    } else if (g.kind === "drop") {
      o += ground(20, 300, 180) + C(160, 28, 8, "ball") + A(160, 40, 160, 170, "d") + L(210, 28, 210, 180, "mu") + L(204, 28, 216, 28, "mu") + T(218, 108, g.h || "h", "tx sm", "start") + T(150, 32, g.v || "", "tx xs", "end");
    } else if (g.kind === "up") {
      o += ground(60, 260, 180) + C(160, 168, 7, "ball") + A(160, 158, 160, 100, "a", g.v || "v₀") + P("M 172 168 L 172 40", "mu dash") + T(180, 40, "peak", "tx sm mu2", "start");
    } else {
      const a = (g.ang || 45) * Math.PI / 180;
      o += ground(20, 300, 180) + C(40, 173, 7, "ball") + A(46, 170, 46 + 60 * Math.cos(a), 170 - 60 * Math.sin(a), "a", g.v || "v₀");
      o += P(`M 40 173 Q 160 ${r1(173 - 230 * Math.tan(a) / 2)} 280 173`, "mu dash") + P(`M 70 173 A 30 30 0 0 0 ${r1(40 + 30 * Math.cos(a))} ${r1(173 - 30 * Math.sin(a))}`, "mu") + T(80, 166, g.angLabel || ((g.ang || 45) + "°"), "tx sm", "start");
    }
    return svg(o);
  };
  K.spring = g => { // horizontal mass-spring
    let d = "M 30 120"; for (let i = 0; i < 10; i++) d += ` L ${40 + i * 14} ${i % 2 ? 106 : 134}`; d += " L 180 120 L 196 120";
    let o = L(30, 80, 30, 160, "s w3") + P(d, "s w2") + R(196, 100, 50, 40, "box") + T(221, 125, g.m || "m", "tx sm") + ground(30, 300, 140);
    if (g.x) o += L(196, 170, 236, 170, "mu") + L(196, 164, 196, 176, "mu") + L(236, 164, 236, 176, "mu") + T(216, 190, g.x, "tx sm mu2");
    if (g.kk) o += T(110, 96, g.kk, "tx sm");
    return svg(o);
  };
  K.pendulum = g => {
    const a = (g.ang || 25) * Math.PI / 180, x = 160 + 130 * Math.sin(a), y = 20 + 130 * Math.cos(a);
    return svg(L(100, 20, 220, 20, "s w3") + L(160, 20, 160, 160, "mu dash") + L(160, 20, x, y, "s") + C(x, y, 12, "ball") + T((160 + x) / 2 + 12, (20 + y) / 2, g.L || "L", "tx sm", "start") + P(`M 160 60 A 40 40 0 0 0 ${r1(160 + 40 * Math.sin(a))} ${r1(20 + 40 * Math.cos(a))}`, "mu"));
  };
  K.carts = g => { // two carts approaching
    let o = ground(10, 310, 160);
    const cart = (x, lab) => R(x, 120, 70, 34, "box") + C(x + 16, 158, 7, "s fillr") + C(x + 54, 158, 7, "s fillr") + T(x + 35, 142, lab, "tx sm");
    o += cart(40, g.m1 || "m₁") + cart(210, g.m2 || "m₂");
    if (g.v1) o += A(80, 104, 140, 104, "a", g.v1);
    if (g.v2) o += A(250, 104, 190, 104, "b", g.v2);
    return svg(o);
  };
  K.circle = g => { // uniform circular motion; shows only what the question gives
    let o = C(160, 100, 70, "mu dash") + C(160, 100, 3, "s") + C(230, 100, 9, "ball");
    if (g.v) o += A(230, 100, 230, 40, "a", "v");
    if (g.r) o += L(160, 100, 221, 100, "mu") + T(195, 116, "r", "tx sm");
    return svg(o);
  };
  K.elevator = g => {
    let o = R(110, 20, 100, 160, "s fillr", 4) + L(160, 0, 160, 20, "s") + R(140, 140, 40, 26, "box") + T(160, 158, "scale", "tx xs") + C(160, 92, 10, "box") + L(160, 102, 160, 132, "s w2") + L(148, 112, 172, 112, "s w2");
    o += A(250, g.a === "down" ? 60 : 140, 250, g.a === "down" ? 140 : 60, "a", "a");
    return svg(o);
  };
  K.collisionBall = g => svg(L(250, 20, 250, 180, "s w3") + C(150, 100, 14, "ball") + A(170, 100, 230, 100, "a", g.v1 || "v") + T(150, 140, g.m || "m", "tx sm") + T(250, 196, "wall", "tx xs mu2"));

  /* ---------- 4B ---------- */
  K.pipe = g => { // horizontal pipe narrowing; g.labels [left,right], g.ask
    let o = g.widen ? P("M 10 80 L 120 80 C 150 80 150 50 180 50 L 310 50", "s w2") + P("M 10 120 L 120 120 C 150 120 150 150 180 150 L 310 150", "s w2") : P("M 10 50 L 120 50 C 150 50 150 80 180 80 L 310 80", "s w2") + P("M 10 150 L 120 150 C 150 150 150 120 180 120 L 310 120", "s w2");
    o += A(30, 100, 80, 100, "b", g.v1 || "v₁") + A(220, 100, 270, 100, "b", g.v2 || "");
    o += g.widen ? T(24, 140, g.a1 || "A₁", "tx sm", "start") + T(300, 168, g.a2 || "A₂", "tx sm", "end") : T(24, 168, g.a1 || "A₁", "tx sm", "start") + T(300, 140, g.a2 || "A₂", "tx sm", "end");
    if (g.gauges) o += L(65, 50, 65, 20, "s") + L(245, 80, 245, 20, "s") + T(65, 14, "P₁", "tx xs") + T(245, 14, "P₂", "tx xs");
    return svg(o);
  };
  K.vessel = g => { // blood vessel with plaque
    return svg(P("M 10 60 L 310 60", "s w2") + P("M 10 140 L 310 140", "s w2") + P("M 120 60 Q 160 98 200 60 Z", "fillc s") + P("M 120 140 Q 160 102 200 140 Z", "fillc s") + A(30, 100, 80, 100, "b", "flow") + T(160, 40, g.label || "plaque", "tx sm"));
  };
  K.float = g => { // block floating, fraction submerged g.frac (0-1) or g.sub true
    const f = g.frac == null ? .6 : g.frac, top = 70, h = 70, bottomY = top + h, waterY = bottomY - h * f;
    return svg(R(20, 110, 280, 80, "water", 0) + L(20, 110, 300, 110, "b") + `<g transform="translate(0 ${r1(110 - waterY)})">${R(120, top, 80, h, "box")}${g.label ? T(160, top + h / 2 + 4, g.label, "tx sm") : ""}</g>` + T(290, 104, g.fluid || "water", "tx xs b", "end"));
  };
  K.submerged = g => svg(R(20, 40, 280, 150, "water", 0) + L(20, 40, 300, 40, "b") + R(130, g.deep ? 140 : 80, 60, 34, "box") + (g.arrow ? A(160, g.deep ? 138 : 78, 160, (g.deep ? 138 : 78) - 34, "b", "F_b") : "") + (g.depth ? L(60, 40, 60, 160, "mu") + T(66, 104, g.depth, "tx sm", "start") : ""));
  K.hydraulic = g => svg(P("M 30 60 L 30 170 L 290 170 L 290 60 M 70 60 L 70 130 L 170 130 L 170 60", "s w2") + R(20, 50, 60, 12, "box", 2) + R(160, 50, 140, 12, "box", 2) + A(50, 10, 50, 46, "a", "", 0, 0) + T(50, 8, g.f1 || "F₁", "tx sm") + T(230, 44, g.f2 || "F₂ = ?", "tx sm") + R(32, 62, 36, 106, "water", 0) + R(172, 62, 116, 106, "water", 0) + R(70, 132, 100, 36, "water", 0) + T(50, 190, g.a1 || "A₁", "tx xs") + T(230, 190, g.a2 || "A₂", "tx xs"));
  K.depth = g => svg(R(30, 40, 260, 150, "water", 0) + L(30, 40, 290, 40, "b") + T(160, 30, g.top || "P_atm", "tx sm") + C(200, 40 + 150 * (g.frac || .7), 5, "ball") + L(240, 40, 240, 40 + 150 * (g.frac || .7), "mu") + T(246, 44 + 75 * (g.frac || .7), g.h || "h", "tx sm", "start") + T(200, 30 + 150 * (g.frac || .7), g.ask || "P = ?", "tx xs", "middle"));
  K.ivbag = g => svg(R(130, 14, 50, 60, "water", 8) + L(155, 74, 155, 120, "s") + P("M 155 120 Q 160 170 250 170", "s") + R(230, 160, 70, 22, "fillr s", 8) + T(265, 196, "arm", "tx xs mu2") + L(110, 40, 110, 170, "mu") + T(104, 110, g.h || "h", "tx sm", "end"));
  K.piston = g => svg(R(100, 30, 120, 150, "s fillr", 0) + R(100, g.down ? 90 : 60, 120, 14, "box", 0) + L(160, g.down ? 90 : 60, 160, 10, "s w3") + Array.from({length: 14}, (_, i) => C(115 + (i * 37) % 95, 120 + (i * 23) % 50, 3, "dot")).join("") + (g.heat ? T(160, 196, "heat →", "tx xs c") : "") + (g.label ? T(260, 110, g.label, "tx sm", "start") : ""));
  K.meniscus = g => svg(R(90, 30, 50, 150, "s", 0) + R(180, 30, 50, 150, "s", 0) + R(91, 100, 48, 79, "water", 0) + R(181, 100, 48, 79, "merc", 0) + P("M 91 92 Q 115 112 139 92", "b w2") + P("M 181 108 Q 205 88 229 108", "d w2") + T(115, 196, g.l1 || "A", "tx sm") + T(205, 196, g.l2 || "B", "tx sm"));
  K.tubes = g => svg(Array.from({length: 3}, (_, i) => R(60 + i * 80, 30, 18 - i * 5, 140, "s", 0) + R(61 + i * 80, 30 + 40 + i * 25, 16 - i * 5, 100 - i * 25, "water", 0)).join("") + R(30, 150, 260, 30, "water", 0));
  K.alveolus = g => svg(C(110, 100, 60, "s fillr") + T(110, 104, "alveolus", "tx sm") + P("M 175 20 Q 190 100 175 180", "s w2") + P("M 205 20 Q 220 100 205 180", "s w2") + T(190, 196, "capillary", "tx xs mu2") + T(110, 30, g.p1 || "", "tx xs") + T(250, 100, g.p2 || "", "tx xs", "start"));

  /* ---------- 4C ---------- */
  function battery(x, y, lab, vertical = true){ return vertical ? L(x - 12, y - 4, x + 12, y - 4, "s w2") + L(x - 6, y + 4, x + 6, y + 4, "s w3") + T(x - 18, y + 4, lab || "V", "tx sm", "end") : ""; }
  K.circuit = g => { // g.type series|parallel|single|mixed|cap-par|cap-ser|meter ; g.parts labels
    const p = g.parts || ["R₁", "R₂"]; let o = "";
    const leftX = 40, rightX = 280, top = 40, bot = 170;
    o += L(leftX, top, leftX, 96, "s") + L(leftX, 112, leftX, bot, "s") + battery(leftX, 104, g.src);
    if (g.type === "parallel" || g.type === "cap-par") {
      const xs = p.map((_, i) => p.length === 1 ? 200 : 120 + i * (140 / (p.length - 1))), last = xs[xs.length - 1];
      o += L(leftX, top, last, top, "s") + L(leftX, bot, last, bot, "s");
      p.forEach((lab, i) => { const xx = xs[i];
        o += g.type === "cap-par" ? L(xx, top, xx, 98, "s") + L(xx - 14, 98, xx + 14, 98, "s w3") + L(xx - 14, 110, xx + 14, 110, "s w3") + L(xx, 110, xx, bot, "s") + T(xx + 18, 108, lab, "tx sm", "start") : L(xx, top, xx, 70, "s") + zig(70, xx, 140, lab, true) + L(xx, 140, xx, bot, "s"); });
    } else if (g.type === "cap-ser") {
      o += L(leftX, top, 140, top, "s") + L(140, top - 14, 140, top + 14, "s w3") + L(152, top - 14, 152, top + 14, "s w3") + L(152, top, 220, top, "s") + L(220, top - 14, 220, top + 14, "s w3") + L(232, top - 14, 232, top + 14, "s w3") + L(232, top, rightX, top, "s") + L(rightX, top, rightX, bot, "s") + L(leftX, bot, rightX, bot, "s") + T(146, top - 20, p[0], "tx sm") + T(226, top - 20, p[1] || "C", "tx sm");
    } else if (g.type === "mixed") {
      o += L(leftX, top, 80, top, "s") + zig(80, top, 150, p[0]) + L(150, top, 190, top, "s") + L(190, top, 190, bot, "s") + L(rightX, top, rightX, bot, "s") + L(190, top, rightX, top, "s") + L(leftX, bot, rightX, bot, "s");
      o = o.replace(L(190, top, 190, bot, "s"), L(190, top, 190, 80, "s") + zig(80, 190, 140, p[1], true) + L(190, 140, 190, bot, "s")).replace(L(rightX, top, rightX, bot, "s"), L(rightX, top, rightX, 80, "s") + zig(80, rightX, 140, p[2] || "R₃", true) + L(rightX, 140, rightX, bot, "s"));
    } else { // series / single / meter
      const n = p.length, seg = (rightX - 70) / n;
      o += L(leftX, top, 70, top, "s");
      p.forEach((lab, i) => { const a = 70 + i * seg, b = a + seg; o += zig(a + 10, top, b - 10, lab) + L(a, top, a + 10, top, "s") + L(b - 10, top, b, top, "s"); });
      o += L(rightX, top, rightX, bot, "s") + L(leftX, bot, rightX, bot, "s");
      if (g.meter === "A") o = o.replace(L(leftX, bot, rightX, bot, "s"), L(leftX, bot, 150, bot, "s") + C(165, bot, 15, "s fillr") + T(165, bot + 5, "A", "tx sm") + L(180, bot, rightX, bot, "s"));
      if (g.meter === "V") o += L(110, top, 110, 90, "mu") + L(170, top, 170, 90, "mu") + L(110, 90, 125, 90, "mu") + L(155, 90, 170, 90, "mu") + C(140, 90, 15, "s fillr") + T(140, 95, "V", "tx sm");
    }
    if (g.i) o += A(leftX - 12, 84, leftX - 12, 52, "a") + T(leftX - 16, 72, "I", "tx sm a", "end");
    return svg(o);
  };
  K.field = g => { // g.kind point+|point-|dipole|plates
    let o = "";
    if (g.kind === "plates") {
      o += R(40, 30, 10, 140, "plateP", 1) + R(270, 30, 10, 140, "plateN", 1) + T(45, 22, "+", "tx c") + T(275, 22, "−", "tx b");
      if (g.lines !== false) for (let i = 0; i < 5; i++) o += A(56, 45 + i * 28, 262, 45 + i * 28, "d");
      if (g.charge) o += C(160, 100, 9, g.charge === "+" ? "pq" : "nq") + T(160, 104, g.charge, "tx sm");
    } else if (g.kind === "dipole") {
      o += C(100, 100, 14, "pq") + T(100, 105, "+", "tx") + C(220, 100, 14, "nq") + T(220, 105, "−", "tx");
      [-60, -30, 30, 60].forEach(k => o += P(`M 114 100 Q 160 ${100 + k * 1.6} 206 100`, "mu"));
      o += L(114, 100, 206, 100, "mu");
      if (g.bisector) o += L(160, 20, 160, 180, "a dash") + T(166, 26, g.bisector, "tx sm a", "start");
    } else {
      const pos = g.kind !== "point-";
      o += C(160, 100, 16, pos ? "pq" : "nq") + T(160, 106, pos ? "+" : "−", "tx");
      if (g.lines !== false) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x1 = 160 + Math.cos(a) * 24, y1 = 100 + Math.sin(a) * 24, x2 = 160 + Math.cos(a) * 80, y2 = 100 + Math.sin(a) * 80; o += pos ? A(x1, y1, x2, y2, "d") : A(x2, y2, x1, y1, "d"); }
      if (g.r) o += C(260, 100, 5, "ball") + L(176, 120, 260, 120, "mu") + T(218, 136, g.r, "tx sm");
    }
    return svg(o);
  };
  K.bfield = g => { // uniform B into/out of page with a moving charge
    let o = "";
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = 40 + i * 48, y = 30 + j * 46; o += g.dir === "out" ? C(x, y, 5, "s") + C(x, y, 1.5, "dot") : L(x - 5, y - 5, x + 5, y + 5, "mu") + L(x + 5, y - 5, x - 5, y + 5, "mu"); }
    if (g.charge) { o += C(90, 100, 10, "pq") + T(90, 104, g.charge, "tx sm"); o += g.parallel ? "" : A(102, 100, 170, 100, "a", "v"); }
    o += T(300, 196, g.dir === "out" ? "B out of page" : "B into page", "tx xs mu2", "end");
    return svg(o);
  };
  K.bparallel = g => svg(Array.from({length: 4}, (_, i) => A(30, 40 + i * 40, 290, 40 + i * 40, "d")).join("") + C(110, 120, 10, "pq") + T(110, 124, "+", "tx sm") + A(122, 120, 190, 120, "a", "v") + T(300, 30, "B", "tx sm", "end"));
  K.wireB = g => svg(L(40, 100, 280, 100, "s w3") + A(60, 86, 130, 86, "a", "I") + Array.from({length: 4}, (_, i) => A(40 + i * 70, 30, 40 + i * 70, 64, "d")).join("") + T(300, 40, "B", "tx sm", "end"));
  K.capacitor = g => svg(R(110, 40, 10, 120, "plateP", 1) + R(200, 40, 10, 120, "plateN", 1) + (g.dielectric ? R(124, 46, 72, 108, "diel", 2) + T(160, 104, "κ", "tx") : "") + L(115, 40, 115, 20, "s") + L(115, 20, 80, 20, "s") + L(205, 40, 205, 20, "s") + L(205, 20, 240, 20, "s") + (g.battery ? L(80, 20, 80, 180, "s") + L(240, 20, 240, 180, "s") + L(80, 180, 150, 180, "s") + L(170, 180, 240, 180, "s") + L(150, 168, 150, 192, "s w2") + L(170, 174, 170, 186, "s w3") : "") + T(160, 30, g.d || "", "tx xs"));
  K.sphere = g => svg(C(160, 100, 60, "s fillr") + Array.from({length: 10}, (_, i) => { const a = i * Math.PI / 5; return T(160 + 66 * Math.cos(a), 104 + 66 * Math.sin(a), "+", "tx sm c"); }).join("") + C(160, 100, 3, "dot") + T(160, 92, g.inside || "inside", "tx xs mu2"));
  K.galvanic = g => { // two beakers, wire, salt bridge
    let o = R(30, 90, 100, 90, "s", 4) + R(190, 90, 100, 90, "s", 4) + R(31, 112, 98, 67, "water", 0) + R(191, 112, 98, 67, "water", 0);
    o += R(70, 60, 14, 100, "box", 1) + R(236, 60, 14, 100, "box", 1) + L(77, 60, 77, 30, "s") + L(243, 60, 243, 30, "s") + L(77, 30, 243, 30, "s") + (g.source ? C(160, 30, 13, "s fillr") + T(160, 35, g.source === "power" ? "⎓" : "V", "tx sm") : C(160, 30, 13, "s fillr") + T(160, 35, "V", "tx sm"));
    o += P("M 110 112 L 110 75 L 210 75 L 210 112", "bridge") + T(160, 70, "salt bridge", "tx xs mu2");
    o += T(77, 196, g.left || "", "tx sm") + T(243, 196, g.right || "", "tx sm");
    return svg(o);
  };

  /* ---------- 4D ---------- */
  K.wave = g => { // transverse wave; labels for wavelength/amplitude/crest/trough
    let d = "M 20 100"; for (let x = 20; x <= 300; x += 4) d += ` L ${x} ${r1(100 - 50 * Math.sin((x - 20) / 280 * 2 * Math.PI * (g.cycles || 2)))}`;
    let o = L(20, 100, 300, 100, "mu dash") + P(d, "b w2");
    const lam = 280 / (g.cycles || 2);
    if (g.lambda) o += L(20 + lam * .25, 34, 20 + lam * 1.25, 34, "a") + L(20 + lam * .25, 28, 20 + lam * .25, 40, "a") + L(20 + lam * 1.25, 28, 20 + lam * 1.25, 40, "a") + T(20 + lam * .75, 26, "λ", "tx a");
    if (g.amp) o += L(20 + lam * .25, 100, 20 + lam * .25, 50, "c") + T(20 + lam * .25 - 6, 80, "A", "tx c", "end");
    if (g.points) g.points.forEach(([frac, lab]) => { const x = 20 + 280 * frac, y = 100 - 50 * Math.sin(frac * 2 * Math.PI * (g.cycles || 2)); o += C(x, y, 5, "ball") + T(x, y + (y > 100 ? 20 : -10), lab, "tx sm"); });
    return svg(o);
  };
  K.string = g => { // string fixed at both ends with modes (no labels)
    let o = C(30, 100, 4, "dot") + C(290, 100, 4, "dot") + L(30, 100, 290, 100, "mu dash");
    (g.modes || [1]).forEach((n, i) => { let d = "M 30 100", e = "M 30 100"; for (let x = 30; x <= 290; x += 4) { const y = 40 * Math.sin((x - 30) / 260 * n * Math.PI); d += ` L ${x} ${r1(100 - y)}`; e += ` L ${x} ${r1(100 + y)}`; } o += P(d, ["b", "a", "c"][i % 3] + " w2") + P(e, ["b", "a", "c"][i % 3] + " dash"); });
    if (g.L) o += L(30, 170, 290, 170, "mu") + T(160, 188, g.L, "tx sm");
    return svg(o);
  };
  K.pipeAir = g => svg(P(`M 30 70 L 290 70 M 30 130 L 290 130 ${g.closed ? "M 290 70 L 290 130" : ""}`, "s w3") + L(30, 170, 290, 170, "mu") + T(160, 188, g.L || "L", "tx sm") + T(30, 60, "open", "tx xs mu2") + T(290, 60, g.closed ? "closed" : "open", "tx xs mu2"));
  K.lens = g => { // optical setup: object position relative to F; no image drawn
    const ax = 160, y = 110, f = g.obj ? Math.min(70, 140 / Math.max(g.obj, 1)) : 70; const k = g.kind || "conv";
    let o = L(10, y, 310, y, "mu");
    if (k === "conv") o += P(`M ${ax} 30 Q ${ax + 18} ${y} ${ax} 190 Q ${ax - 18} ${y} ${ax} 30`, "lens");
    else if (k === "div") o += P(`M ${ax - 10} 30 L ${ax + 10} 30 Q ${ax} ${y} ${ax + 10} 190 L ${ax - 10} 190 Q ${ax} ${y} ${ax - 10} 30`, "lens");
    else if (k === "concave") o += P(`M ${ax} 30 Q ${ax + 40} ${y} ${ax} 190`, "s w3");
    else if (k === "convex") o += P(`M ${ax} 30 Q ${ax - 40} ${y} ${ax} 190`, "s w3");
    if (k === "conv" || k === "div") o += C(ax - f, y, 3, "dot") + C(ax + f, y, 3, "dot") + T(ax - f, y + 16, "F", "tx xs") + T(ax + f, y + 16, "F", "tx xs");
    else o += C(ax - f, y, 3, "dot") + T(ax - f, y + 16, "F", "tx xs") + C(ax - 2 * f, y, 3, "dot") + T(ax - 2 * f, y + 16, "C", "tx xs");
    if (g.obj != null) { const ox = ax - f * g.obj; o += A(ox, y, ox, y - 50, "a") + T(ox, y + 30, "object", "tx xs a"); }
    if (g.eye) o += T(290, 60, "eye", "tx xs mu2");
    return svg(o);
  };
  K.refract = g => { // interface with normal; incident ray only (unless g.refracted)
    let o = (g.n2 === "air" ? R(0, 0, 320, 100, "glass", 0) : R(0, 100, 320, 100, "water", 0)) + L(0, 100, 320, 100, "b") + L(160, 20, 160, 180, "mu dash");
    const a = (g.ang || 40) * Math.PI / 180; o += A(160 - 80 * Math.sin(a), 100 - 80 * Math.cos(a), 159, 99, "a");
    o += T(10, 90, g.n1 || "air", "tx xs", "start") + T(10, 190, g.n2 || "water", "tx xs", "start") + P(`M 160 70 A 30 30 0 0 0 ${r1(160 - 30 * Math.sin(a))} ${r1(100 - 30 * Math.cos(a))}`, "mu") + T(150, 64, "θ", "tx xs");
    if (g.refracted) { const b = (g.ang2 || 25) * Math.PI / 180; o += A(160, 100, 160 + 80 * Math.sin(b), 100 + 80 * Math.cos(b), "a"); }
    return svg(o);
  };
  K.prism = g => svg(P("M 160 30 L 240 170 L 80 170 Z", "glass s") + A(20, 120, 118, 104, "d", "white") + ["#ff6b6b", "#f4c542", "#5fd38b", "#5fa8ff", "#b07cff"].map((c, i) => `<line x1="200" y1="${100 + i * 2}" x2="300" y2="${120 + i * 14}" stroke="${c}" stroke-width="2"/>`).join("") + L(118, 104, 200, 104, "d"));
  K.slits = g => { let o = L(80, 20, 80, 85, "s w3") + L(80, 95, 80, 105, "s w3") + L(80, 115, 80, 180, "s w3") + L(280, 20, 280, 180, "s w2") + T(290, 104, "screen", "tx xs mu2", "start");
    for (let i = 0; i < 4; i++) o += P(`M ${20 + i * 14} 30 L ${20 + i * 14} 170`, "b");
    if (g.paths) o += L(80, 90, 280, 60, "a") + L(80, 110, 280, 60, "c") + C(280, 60, 4, "ball") + T(276, 52, "P", "tx sm", "end");
    else o += [0, 1, 2, 3, 4, 5, 6].map(i => R(276, 40 + i * 20, 8, 8, i % 2 ? "dark" : "bright", 1)).join("");
    o += T(70, 104, "d", "tx sm", "end"); return svg(o); };
  K.polarizers = g => svg(C(100, 100, 50, "s fillr") + L(100, 55, 100, 145, "a w3") + C(230, 100, 50, "s fillr") + (g.ang === 90 ? L(185, 100, 275, 100, "a w3") : L(230 - 45 * Math.sin((g.ang || 45) * Math.PI / 180), 100 - 45 * Math.cos((g.ang || 45) * Math.PI / 180), 230 + 45 * Math.sin((g.ang || 45) * Math.PI / 180), 100 + 45 * Math.cos((g.ang || 45) * Math.PI / 180), "a w3")) + T(100, 172, "polarizer 1", "tx xs") + T(230, 172, "polarizer 2", "tx xs") + A(10, 100, 46, 100, "d", "") + T(28, 88, "light", "tx xs"));
  K.speakers = g => svg(R(30, 40, 26, 34, "box") + R(30, 126, 26, 34, "box") + L(58, 57, 260, 100, "a") + L(58, 143, 260, 100, "c") + C(260, 100, 5, "ball") + T(268, 104, "listener", "tx xs", "start") + T(150, 70, g.l1 || "d₁", "tx sm a") + T(150, 140, g.l2 || "d₂", "tx sm c"));
  K.doppler = g => svg(C(110, 100, 10, "ball") + [20, 34, 48, 62].map((r, i) => C(110 - i * 7, 100, r, "mu")).join("") + A(124, 100, 160, 100, "a", "v") + T(40, 190, "behind", "tx xs mu2") + T(260, 190, "ahead", "tx xs mu2") + R(270, 80, 20, 40, "box"));
  K.thinfilm = g => svg(R(0, 70, 320, 40, "glass", 0) + T(310, 94, "film", "tx xs", "end") + A(60, 10, 110, 70, "a") + L(110, 70, 160, 10, "a") + L(110, 70, 140, 110, "a dash") + L(140, 110, 170, 70, "a dash") + L(170, 70, 220, 10, "c"));
  K.spectrum = g => { const stops = ["#7d3cff","#3c6dff","#2fbf71","#f4c542","#ff8a3c","#ff3c3c"]; return svg(`<defs><linearGradient id="vis"><stop offset="0" stop-color="${stops[0]}"/>${stops.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join("")}</linearGradient></defs>` + R(20, 60, 280, 50, "s", 3).replace('class="s"', 'fill="url(#vis)" class="s"') + T(20, 130, g.left || "shorter λ", "tx xs", "start") + T(300, 130, g.right || "longer λ", "tx xs", "end") + T(160, 50, g.title || "visible light", "tx sm")); };
  K.levels = g => { // energy levels; g.n (levels), g.trans [[from,to]]
    const n = g.n || 4; let o = "";
    const LY = [0, 180, 112, 74, 50, 32, 20]; for (let i = 1; i <= n; i++) { const y = LY[i]; o += L(80, y, 260, y, "s") + T(70, y + 4, "n = " + i, "tx xs", "end"); }
    (g.trans || []).forEach(([a, b], k) => { const ya = LY[a], yb = LY[b]; o += A(120 + k * 40, ya, 120 + k * 40, yb, ["a", "b", "c", "d"][k % 4], g.tl ? g.tl[k] : ""); });
    return svg(o);
  };
  K.decay = g => { // nucleus emitting
    const map = {alpha:["α", "c"], beta:["β⁻", "b"], positron:["β⁺", "a"], gamma:["γ", "a"]};
    let o = C(110, 100, 34, "nuc") + Array.from({length: 12}, (_, i) => C(110 + 18 * Math.cos(i), 100 + 18 * Math.sin(i * 1.7), 6, i % 2 ? "pq" : "neu")).join("");
    const m = map[g.kind] || ["?", "a"]; o += g.kind === "gamma" ? P("M 150 100 q 10 -14 20 0 t 20 0 t 20 0 t 20 0 t 20 0", m[1] + " w2") + T(260, 92, m[0], "tx " + m[1]) : A(150, 100, 250, 100, m[1], m[0]);
    return svg(o);
  };

  /* ---------- generic graph (used across subjects) ---------- */
  K.graph = g => { // g.x:[min,max], g.y:[min,max], g.xl, g.yl, g.curves:[{f|pts, c, dash, label}], g.vl:[[x,label]], g.hl:[[y,label]], g.pts:[[x,y,label]], g.noTicks
    const X0 = 46, X1 = 306, Y0 = 170, Y1 = 16, [xa, xb] = g.x || [0, 10], [ya, yb] = g.y || [0, 10];
    const sx = v => X0 + (v - xa) / (xb - xa) * (X1 - X0), sy = v => Y0 - (v - ya) / (yb - ya) * (Y0 - Y1);
    let o = L(X0, Y0, X1 + 4, Y0, "s") + L(X0, Y0, X0, Y1 - 4, "s") + T((X0 + X1) / 2, 196, g.xl || "", "tx xs") + `<text x="14" y="${(Y0 + Y1) / 2}" class="tx xs" text-anchor="middle" transform="rotate(-90 14 ${(Y0 + Y1) / 2})">${esc(g.yl || "")}</text>`;
    if (g.xt) g.xt.forEach(([v, lab]) => o += L(sx(v), Y0, sx(v), Y0 + 4, "s") + T(sx(v), Y0 + 14, lab, "tx xs"));
    if (g.yt) g.yt.forEach(([v, lab]) => o += L(X0 - 4, sy(v), X0, sy(v), "s") + T(X0 - 6, sy(v) + 4, lab, "tx xs", "end"));
    (g.hl || []).forEach(([v, lab]) => o += L(X0, sy(v), X1, sy(v), "mu dash") + (lab ? T(X1, sy(v) - 4, lab, "tx xs mu2", "end") : ""));
    (g.vl || []).forEach(([v, lab]) => o += L(sx(v), Y0, sx(v), Y1, "mu dash") + (lab ? T(sx(v) + 3, Y1 + 10, lab, "tx xs mu2", "start") : ""));
    (g.curves || []).forEach((c, i) => {
      let pts = c.pts; if (c.f) { pts = []; const n = 120; for (let k = 0; k <= n; k++) { const xv = xa + (xb - xa) * k / n, yv = c.f(xv); if (isFinite(yv)) pts.push([xv, Math.max(ya, Math.min(yb, yv))]); } }
      if (c.bars) { const bw = (X1 - X0) / pts.length * .7; pts.forEach(([xv, yv]) => o += R(sx(xv) - bw / 2, sy(yv), bw, Y0 - sy(yv), (c.c || "b") + "fill", 1)); return; }
      const d = pts.map((p, k) => (k ? "L" : "M") + r1(sx(p[0])) + " " + r1(sy(p[1]))).join(" ");
      o += P(d, (c.c || ["b", "a", "c", "d"][i % 4]) + " w2" + (c.dash ? " dash" : ""));
      if (c.label) { const lp = pts[Math.floor(pts.length * (c.lx || .85))] || pts[pts.length - 1]; o += T(sx(lp[0]) + (c.dx || 0), sy(lp[1]) - 6 + (c.dy || 0), c.label, "tx xs " + (c.c || ["b", "a", "c", "d"][i % 4])); }
    });
    (g.pts || []).forEach(([xv, yv, lab]) => o += C(sx(xv), sy(yv), 3.5, "ball") + (lab ? T(sx(xv) + 6, sy(yv) - 6, lab, "tx xs", "start") : ""));
    (g.scatter || []).forEach(([xv, yv]) => o += C(sx(xv), sy(yv), 2.6, "dotb"));
    (g.notes || []).forEach(([xv, yv, lab, cls]) => o += T(sx(xv), sy(yv), lab, "tx xs " + (cls || "")));
    return svg(o);
  };

  function render(g){ try { const f = K[g && g.k]; return f ? f(g) : ""; } catch (e) { return ""; } }
  return {render, kinds: K};
})();
