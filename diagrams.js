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
      o += T(250, 196, g.xlab || g.x || "x = ?", g.xlab ? "tx sm a" : "tx sm mu2");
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
    o += A(30, 100, 80, 100, "b", g.v1 || "v₁") + A(214, 100, 262, 100, "b", g.v2 || "", String(g.v2 || "").length > 6 ? -50 : 0, String(g.v2 || "").length > 6 ? -12 : 0);
    o += g.widen ? T(24, 140, g.a1 || "A₁", "tx sm", "start") + T(300, 168, g.a2 || "A₂", "tx sm", "end") : T(24, 168, g.a1 || "A₁", "tx sm", "start") + T(300, 140, g.a2 || "A₂", "tx sm", "end");
    if (g.gauges === "show") o += R(59, 18, 12, 32, "water", 0) + R(239, 58, 12, 22, "water", 0) + L(59, 6, 59, 50, "s") + L(71, 6, 71, 50, "s") + L(239, 6, 239, 80, "s") + L(251, 6, 251, 80, "s") + T(90, 26, "P₁ high", "tx xs", "start") + T(230, 66, "P₂ low", "tx xs", "end");
    else if (g.gauges) o += L(65, 50, 65, 20, "s") + L(245, 80, 245, 20, "s") + T(65, 14, "P₁", "tx xs") + T(245, 14, "P₂", "tx xs");
    return svg(o);
  };
  K.vessel = g => { // blood vessel with plaque
    return svg(P("M 10 60 L 310 60", "s w2") + P("M 10 140 L 310 140", "s w2") + P("M 120 60 Q 160 98 200 60 Z", "fillc s") + P("M 120 140 Q 160 102 200 140 Z", "fillc s") + A(30, 100, 80, 100, "b", "flow") + T(160, 40, g.label || "plaque", "tx sm"));
  };
  K.float = g => { // block floating, fraction submerged g.frac (0-1) or g.sub true
    const f = g.frac == null ? .6 : g.frac, top = 70, h = 70, bottomY = top + h, waterY = bottomY - h * f;
    return svg(R(20, 110, 280, 80, "water", 0) + L(20, 110, 300, 110, "b") + `<g transform="translate(0 ${r1(110 - waterY)})">${R(120, top, 80, h, "box")}${g.label ? T(160, top + h / 2 + 4, g.label, String(g.label).length > 9 ? "tx xs" : "tx sm") : ""}</g>` + T(290, 104, g.fluid || "water", "tx xs b", "end"));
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


  /* ---------- 5A-5E: chemistry and lab ---------- */
  K.rxn = g => { // reaction coordinate: g.r (reactant level 0-10), g.p, g.peaks [[x(0-1), height]], g.cat (dashed lower path), labels
    const X0 = 46, X1 = 306, Y0 = 170, Y1 = 16, sy = v => Y0 - v / 10 * (Y0 - Y1);
    const r = g.r ?? 4, pr = g.p ?? 2, peaks = g.peaks || [[.5, 8]];
    const f = (x, scale = 1) => { const base = r + (pr - r) / (1 + Math.exp(-(x - .5) * 14)); let y = base; peaks.forEach(([px, h]) => { const b0 = r + (pr - r) / (1 + Math.exp(-(px - .5) * 14)); y += (h - b0) * scale * Math.exp(-((x - px) ** 2) / (2 * (peaks.length > 1 ? .055 : .09) ** 2)); }); return y; };
    const path = (scale) => Array.from({length: 121}, (_, i) => { const x = i / 120; return (i ? "L" : "M") + r1(X0 + x * (X1 - X0)) + " " + r1(sy(f(x, scale))); }).join(" ");
    let o = L(X0, Y0, X1 + 4, Y0, "s") + L(X0, Y0, X0, Y1 - 4, "s") + T((X0 + X1) / 2, 194, "reaction progress", "tx xs") + `<text x="14" y="${(Y0 + Y1) / 2}" class="tx xs" text-anchor="middle" transform="rotate(-90 14 ${(Y0 + Y1) / 2})">energy</text>`;
    o += P(path(1), "b w2"); if (g.cat) o += P(path(.55), "a w2 dash") + T(X0 + (X1 - X0) * .5, sy(f(.5, .55)) + 16, "catalyzed", "tx xs a");
    o += T(X0 + 8, sy(r) - 6, g.rl || "reactants", "tx xs", "start") + T(X1 - 4, sy(pr) - 6, g.pl || "products", "tx xs", "end");
    (g.marks || []).forEach(([x, lab]) => o += C(X0 + x * (X1 - X0), sy(f(x, 1)), 4, "ball") + T(X0 + x * (X1 - X0), sy(f(x, 1)) - 9, lab, "tx xs a"));
    return svg(o);
  };
  K.phase = g => { // generic phase diagram; g.water -> negative solid-liquid slope
    const tp = [130, 120], cp = [270, 50];
    let o = L(40, 176, 306, 176, "s") + L(40, 176, 40, 10, "s") + T(176, 196, "temperature", "tx xs") + `<text x="14" y="95" class="tx xs" text-anchor="middle" transform="rotate(-90 14 95)">pressure</text>`;
    o += P(`M 50 172 Q 100 160 ${tp[0]} ${tp[1]}`, "b w2") + P(`M ${tp[0]} ${tp[1]} Q 210 104 ${cp[0]} ${cp[1]}`, "b w2") + P(g.water ? `M ${tp[0]} ${tp[1]} L 112 14` : `M ${tp[0]} ${tp[1]} L 150 14`, "b w2");
    o += C(tp[0], tp[1], 4, "ball") + C(cp[0], cp[1], 4, "ball") + T(tp[0] + 8, tp[1] + 16, g.tl || "T", "tx xs a", "start") + T(cp[0] + 8, cp[1] - 4, g.cl || "C", "tx xs a", "start");
    o += T(70, 70, "solid", "tx sm") + T(210, 60, "liquid", "tx sm") + T(240, 160, "gas", "tx sm");
    return svg(o);
  };
  K.tlc = g => { // plate with baseline, solvent front, spots [[lane x 0-1, height 0-1, label]]
    let o = R(90, 14, 140, 176, "fillr s", 4) + L(98, 168, 222, 168, "mu dash") + T(232, 172, "baseline", "tx xs mu2", "start");
    if (g.front != null) o += L(98, 168 - 150 * g.front, 222, 168 - 150 * g.front, "b dash") + T(232, 172 - 150 * g.front, "solvent front", "tx xs b", "start");
    (g.spots || []).forEach(([x, h, lab]) => { const X = 98 + 124 * x, Y = 168 - 150 * h; o += `<ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="9" ry="6" class="spot"/>` + (lab ? T(X, Y + 18, lab, "tx xs") : ""); });
    if (g.dims) g.dims.forEach(([h, lab], i) => { const x = 70 - i * 22; o += L(x, 168, x, 168 - 150 * h, "a") + L(x - 4, 168 - 150 * h, x + 4, 168 - 150 * h, "a") + T(x - 4, 168 - 75 * h, lab, "tx xs a", "end"); });
    return svg(o);
  };
  K.column = g => { // chromatography column with bands
    let o = P("M 140 10 L 140 150 L 155 170 L 155 192 M 180 10 L 180 150 L 165 170 L 165 192", "s w2") + R(141, 40, 38, 110, "silica", 0);
    (g.bands || [[.3, "b"], [.65, "a"]]).forEach(([y, c]) => o += R(141, 40 + 110 * y, 38, 9, c + "fill", 0));
    o += T(196, 100, g.label || "stationary phase", "tx xs", "start") + A(110, 14, 110, 60, "b") + T(104, 36, g.mobile || "eluent", "tx xs b", "end");
    return svg(o);
  };
  K.distill = g => svg(C(70, 140, 34, "s fillr") + R(46, 140, 48, 30, "water", 0) + L(70, 106, 70, 70, "s w2") + L(70, 70, 120, 70, "s w2") + (g.fractional ? R(62, 70, 16, 36, "silica", 0) + T(54, 90, "column", "tx xs", "end") : "") + P("M 120 64 L 250 120 M 120 78 L 250 134", "s w2") + P("M 150 70 L 236 108", "b w3") + T(200, 76, "condenser", "tx xs b") + P("M 250 120 L 262 150 M 250 134 L 256 150", "s") + P("M 240 150 L 280 150 L 276 186 L 244 186 Z", "s fillr") + T(260, 198, "distillate", "tx xs") + T(70, 192, "heat", "tx xs c") + L(92, 64, 92, 76, "s"));
  K.funnel = g => svg(P("M 130 20 L 190 20 L 200 60 Q 210 130 168 160 L 168 184 L 152 184 L 152 160 Q 110 130 120 60 Z", "s w2") + P("M 122 70 L 198 70 Q 204 100 190 108 L 130 108 Q 116 100 122 70 Z", "glass") + P("M 130 108 L 190 108 Q 188 140 168 156 L 152 156 Q 132 140 130 108 Z", "water") + T(226, 90, g.top || "organic layer", "tx xs", "start") + T(226, 132, g.bottom || "aqueous layer", "tx xs b", "start") + L(140, 172, 180, 172, "s w3"));
  K.gel = g => { // electrophoresis gel; lanes of bands; electrodes labeled
    let o = R(70, 20, 180, 160, "fillr s", 4) + T(260, 30, g.top ?? "−", "tx sm b", "start") + T(260, 184, g.bot ?? "+", "tx sm c", "start");
    (g.lanes || [[.3, .6, .8], [.45]]).forEach((lane, i) => { const x = 90 + i * 50; o += R(x, 26, 30, 6, "dark", 1); lane.forEach(y => o += R(x, 30 + 140 * y, 30, 5, "bright", 1)); });
    if (g.ladder) o += T(105, 196, "ladder", "tx xs mu2");
    return svg(o);
  };
  K.tube = g => { // centrifuge tube with pellet / layers
    let o = P("M 130 14 L 130 160 Q 160 196 190 160 L 190 14", "s w2") + R(131, 40, 58, 120, "water", 0);
    if (g.pellet) o += P("M 140 170 Q 160 186 180 170 Z", "pellet") + T(200, 178, g.pellet, "tx xs", "start");
    if (g.label) o += T(200, 80, g.label, "tx xs b", "start");
    o += T(60, 100, g.speed || "spin", "tx xs mu2") + P("M 60 70 A 30 30 0 1 1 59 70", "mu");
    return svg(o);
  };
  K.mol = g => { // structure: atoms [[x,y,label,lonePairs]], bonds [[i,j,order,'w'|'h' stereo]], scale 0-100 grid
    const sx = v => 40 + v * 2.4, sy = v => 16 + v * 1.68; let o = "";
    const at = g.atoms || [];
    (g.bonds || []).forEach(([i, j, ord = 1, st]) => {
      const [x1, y1, l1] = at[i], [x2, y2, l2] = at[j], X1 = sx(x1), Y1 = sy(y1), X2 = sx(x2), Y2 = sy(y2), dx = X2 - X1, dy = Y2 - Y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const s1 = l1 ? 9 : 0, s2 = l2 ? 9 : 0, a = [X1 + ux * s1, Y1 + uy * s1], b = [X2 - ux * s2, Y2 - uy * s2];
      if (st === "w") o += `<polygon points="${r1(a[0])},${r1(a[1])} ${r1(b[0] + nx * 4)},${r1(b[1] + ny * 4)} ${r1(b[0] - nx * 4)},${r1(b[1] - ny * 4)}" class="wedge"/>`;
      else if (st === "h") for (let k = 1; k <= 6; k++) { const t = k / 6, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, w = 4 * t; o += L(cx + nx * w, cy + ny * w, cx - nx * w, cy - ny * w, "s"); }
      else if (ord === 1) o += L(a[0], a[1], b[0], b[1], "s w2");
      else if (ord === 2) o += L(a[0] + nx * 3, a[1] + ny * 3, b[0] + nx * 3, b[1] + ny * 3, "s w2") + L(a[0] - nx * 3, a[1] - ny * 3, b[0] - nx * 3, b[1] - ny * 3, "s w2");
      else o += L(a[0], a[1], b[0], b[1], "s w2") + L(a[0] + nx * 5, a[1] + ny * 5, b[0] + nx * 5, b[1] + ny * 5, "s w2") + L(a[0] - nx * 5, a[1] - ny * 5, b[0] - nx * 5, b[1] - ny * 5, "s w2");
    });
    at.forEach(([x, y, lab, lp]) => { if (lab) o += T(sx(x), sy(y) + 5, lab, "tx " + (/^(O|N|F|Cl|Br|S|I)/.test(lab) ? "atomx" : "")); (lp || []).forEach(deg => { const a = deg * Math.PI / 180, cx = sx(x) + 15 * Math.cos(a), cy = sy(y) - 15 * Math.sin(a), px = -Math.sin(a) * 3, py = -Math.cos(a) * 3; o += C(cx + px, cy + py, 1.7, "dot") + C(cx - px, cy - py, 1.7, "dot"); }); });
    (g.ring || []).forEach(([x, y, r]) => o += C(sx(x), sy(y), r, "mu"));
    if (g.caption) o += T(160, 194, g.caption, "tx xs mu2");
    return svg(o);
  };
  K.newman = g => { // Newman projections; g.views: ["staggered","eclipsed"] with front/back groups
    const one = (cx, kind, title) => { let o = C(cx, 92, 34, "s");
      const back = kind === "eclipsed" ? [90, 210, 330] : [30, 150, 270], front = [90, 210, 330];
      back.forEach((d, i) => { const a = d * Math.PI / 180 + (kind === "eclipsed" ? .12 : 0); o += L(cx + 34 * Math.cos(a), 92 - 34 * Math.sin(a), cx + 56 * Math.cos(a), 92 - 56 * Math.sin(a), "mu w2"); });
      front.forEach(d => { const a = d * Math.PI / 180; o += L(cx, 92, cx + 56 * Math.cos(a), 92 - 56 * Math.sin(a), "s w2"); });
      return o + C(cx, 92, 2.5, "dot") + T(cx, 176, title, "tx xs"); };
    const v = g.views || ["staggered", "eclipsed"];
    return svg(v.length === 1 ? one(160, v[0], v[0]) : one(90, v[0], v[0]) + one(230, v[1], v[1]));
  };
  K.chair = g => { // cyclohexane chair; optional axial/equatorial bonds on the right-hand carbon
    let o = P("M 60 120 L 110 80 L 180 100 L 250 70 L 200 110 L 130 90 Z", "s w2");
    if (g.ae) o += L(250, 70, 250, 22, "a w2") + T(258, 30, "axial", "tx xs a", "start") + L(250, 70, 300, 88, "b w2") + T(300, 104, "equatorial", "tx xs b", "end");
    if (g.boat) o = P("M 110 130 L 210 130 L 240 110 L 140 110 Z", "s w2") + L(110, 130, 70, 80, "s w2") + L(140, 110, 70, 80, "s w2") + L(210, 130, 250, 80, "s w2") + L(240, 110, 250, 80, "s w2") + L(70, 80, 120, 46, "a w2") + L(250, 80, 200, 46, "a w2") + T(160, 36, "flagpole H's", "tx xs a");
    if (g.group) o += T(160, 190, g.group, "tx xs mu2");
    return svg(o);
  };
  K.ir = g => { // simple IR spectrum: dips [[wavenumber, depth 0-1, width]]
    const X0 = 40, X1 = 306, sx = w => X0 + (4000 - w) / 3500 * (X1 - X0);
    let d = ""; for (let w = 4000; w >= 500; w -= 10) { let t = 1; (g.dips || []).forEach(([c, dep, wid]) => t -= dep * Math.exp(-((w - c) ** 2) / (2 * (wid || 25) ** 2))); d += (d ? "L" : "M") + r1(sx(w)) + " " + r1(30 + (1 - Math.max(.02, t)) * 130); }
    let o = L(X0, 168, X1, 168, "s") + L(X0, 22, X0, 168, "s") + P(d, "b w2") + T(173, 196, "wavenumber (cm⁻¹)", "tx xs") + [4000, 3000, 2000, 1500, 1000, 500].map(w => L(sx(w), 168, sx(w), 172, "s") + T(sx(w), 184, String(w), "tx xs")).join("") + `<text x="14" y="95" class="tx xs" text-anchor="middle" transform="rotate(-90 14 95)">% transmittance</text>`;
    return svg(o);
  };
  K.nmr = g => { // 1H NMR: peaks [[ppm, n (multiplicity), height]]
    const X0 = 30, X1 = 300, sx = p => X1 - p / 12 * (X1 - X0);
    let o = L(X0, 168, X1, 168, "s") + [12, 10, 8, 6, 4, 2, 0].map(p => L(sx(p), 168, sx(p), 172, "s") + T(sx(p), 184, String(p), "tx xs")).join("") + T(165, 198, "δ (ppm)", "tx xs");
    (g.peaks || []).forEach(([p, n, h]) => { const pas = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]][n - 1] || [1], mx = Math.max(...pas); pas.forEach((v, i) => { const x = sx(p) + (i - (pas.length - 1) / 2) * 5; o += L(x, 168, x, 168 - 120 * (h || 1) * v / mx, "b w2"); }); });
    return svg(o);
  };

  /* ---------- Bio ---------- */
  K.punnett = g => { // g.top, g.left: gamete labels; cells left blank so the work stays yours
    const t = g.top || ["A", "a"], l = g.left || ["A", "a"], n = t.length, size = Math.min(150 / n, 44), x0 = 160 - size * n / 2 + 14, y0 = 100 - size * n / 2 + 8;
    let o = "";
    t.forEach((v, i) => o += T(x0 + size * (i + .5), y0 - 8, v, "tx sm a"));
    l.forEach((v, i) => o += T(x0 - 10, y0 + size * (i + .5) + 4, v, "tx sm b", "end"));
    for (let i = 0; i < n; i++) for (let j = 0; j < l.length; j++) o += R(x0 + size * i, y0 + size * j, size, size, "cell", 0);
    if (g.p1) o += T(x0 + size * n / 2, y0 - 26, g.p1, "tx xs a");
    if (g.p2) o += `<text x="${r1(x0 - 34)}" y="${r1(y0 + size * l.length / 2)}" class="tx xs b" text-anchor="middle" transform="rotate(-90 ${r1(x0 - 34)} ${r1(y0 + size * l.length / 2)})">${esc(g.p2)}</text>`;
    return svg(o);
  };
  K.fork = g => { // replication fork: parent duplex on the left opening to the right
    let o = L(20, 92, 140, 92, "s w2") + L(20, 108, 140, 108, "b w2") + P("M 140 92 Q 200 80 300 40", "s w2") + P("M 140 108 Q 200 120 300 160", "b w2");
    if (g.strands) { o += A(290, 56, 180, 92, "a") + T(250, 100, "leading", "tx xs a"); [[200, 136, 240, 150], [250, 152, 292, 166]].forEach(([a, b, c, d]) => o += A(c, d + 6, a, b + 6, "c")); o += T(240, 190, "lagging", "tx xs c"); }
    if (g.ahead) o += T(70, 76, g.ahead, "tx sm a") + P("M 40 82 q 10 -12 20 0 t 20 0", "a");
    return svg(o);
  };
  K.operon = g => {
    const parts = g.parts || [["P", "promoter"], ["O", "operator"], ["lacZ", ""], ["lacY", ""], ["lacA", ""]];
    let o = L(10, 110, 310, 110, "s w2"), x = 20;
    parts.forEach(([lab, sub], i) => { const w = i < 2 ? 40 : 70; o += R(x, 94, w, 32, i < 2 ? "cellb" : "box", 3) + T(x + w / 2, 115, lab, "tx sm") + (sub ? T(x + w / 2, 142, sub, "tx xs mu2") : ""); x += w + 6; });
    if (g.cap) o += T(10, 84, "CAP site", "tx xs b", "start");
    return svg(o);
  };
  K.cycle = g => { // cell cycle wheel
    const segs = [["G₁", .42], ["S", .27], ["G₂", .19], ["M", .12]]; let a0 = -Math.PI / 2, o = "";
    segs.forEach(([lab, f], i) => { const a1 = a0 + f * 2 * Math.PI, x0 = 160 + 70 * Math.cos(a0), y0 = 100 + 70 * Math.sin(a0), x1 = 160 + 70 * Math.cos(a1), y1 = 100 + 70 * Math.sin(a1), large = f > .5 ? 1 : 0;
      o += `<path d="M160 100 L${r1(x0)} ${r1(y0)} A70 70 0 ${large} 1 ${r1(x1)} ${r1(y1)} Z" class="seg${i}"/>`; const am = (a0 + a1) / 2; o += T(160 + 46 * Math.cos(am), 104 + 46 * Math.sin(am), lab, "tx");
      a0 = a1; });
    if (g.check) o += A(262, 40, 214, 66, "a") + T(310, 30, g.check, "tx xs a", "end");
    return svg(o + C(160, 100, 18, "fillr s") + T(160, 104, "", "tx xs"));
  };
  K.heart = g => { // schematic four chambers; valves marked by number when g.valves
    let o = R(70, 30, 80, 60, "cellb", 10) + R(170, 30, 80, 60, "cellr", 10) + R(70, 100, 80, 80, "cellb", 10) + R(170, 100, 80, 80, "cellr", 10);
    o += T(110, 64, "RA", "tx") + T(210, 64, "LA", "tx") + T(110, 144, "RV", "tx") + T(210, 144, "LV", "tx") + T(160, 196, "(viewed as you face the patient's body: right side on the left)", "tx xs mu2");
    if (g.names) { o += T(110, 97, "tricuspid", "tx xs a") + T(210, 97, "mitral", "tx xs a") + T(110, 22, "pulmonary", "tx xs a") + T(210, 22, "aortic", "tx xs a"); if (g.flow) o += T(160, 10, "body → RA → RV → lungs → LA → LV → body", "tx xs b"); }
    else if (g.valves) [[110, 95, "1"], [210, 95, "2"], [100, 22, "3"], [222, 22, "4"]].forEach(([x, y, n]) => o += C(x, y, 8, "ball") + T(x, y + 4, n, "tx xs dk"));
    return svg(o);
  };
  K.nephron = g => { // schematic nephron; segments numbered unless named
    const nm = g.names; let o = C(56, 50, 22, "s fillr") + C(56, 50, 12, "cellr") + T(56, 86, nm ? "glomerulus" : "", "tx xs");
    o += P("M 78 50 C 110 40 110 80 130 60 C 150 40 150 80 150 90 L 150 170 Q 165 190 180 170 L 180 90 C 180 70 210 50 230 70 C 250 90 240 50 260 40 L 260 180", "b w3");
    const lab = (x, y, t, n) => o += nm ? T(x, y, t, "tx xs", "start") : C(x, y - 4, 8, "ball") + T(x, y, n, "tx xs dk");
    lab(96, 24, "proximal tubule", "1"); lab(nm ? 60 : 122, 130, "loop of Henle", "2"); lab(196, 30, "distal tubule", "3"); lab(nm ? 196 : 268, nm ? 196 : 120, "collecting duct", "4"); if (!nm) lab(30, 22, "", "0");
    return svg(o);
  };
  K.skin = g => { // epidermis layers (numbered) over dermis
    const L5 = ["stratum corneum", "stratum lucidum", "stratum granulosum", "stratum spinosum", "stratum basale"];
    let o = ""; L5.forEach((nm, i) => { o += R(40, 14 + i * 18, 240, 18, "skin" + i, 0) + (g.names ? T(160, 27 + i * 18, nm, "tx xs dk") : T(290, 27 + i * 18, String(i + 1), "tx xs", "start")); });
    o += R(40, 104, 240, 70, "dermis", 0) + T(160, 146, "dermis", "tx xs") + P("M 60 160 q 20 -20 40 0 t 40 0 t 40 0 t 40 0 t 40 0", "c w2") + T(26, 60, "epidermis", "tx xs", "middle", 'transform="rotate(-90 26 60)"');
    return svg(o);
  };
  K.bone = g => { // long bone with numbered regions
    let o = P("M 60 70 Q 30 70 30 100 Q 30 130 60 130 L 260 130 Q 290 130 290 100 Q 290 70 260 70 Z", "s fillr") + R(80, 88, 160, 24, "marrow", 6) + L(84, 70, 84, 130, "a dash") + L(236, 70, 236, 130, "a dash");
    if (g.names) o += T(48, 60, "epiphysis", "tx xs a") + T(160, 60, "diaphysis", "tx xs a") + T(84, 150, "epiphyseal plate", "tx xs a") + T(160, 104, "marrow cavity", "tx xs");
    else [[48, 60, "1"], [160, 60, "2"], [84, 150, "3"]].forEach(([x, y, n]) => o += C(x, y, 8, "ball") + T(x, y + 4, n, "tx xs dk"));
    return svg(o);
  };
  K.membrane = g => { // bilayer with optional channel; sides labeled
    let o = ""; for (let i = 0; i < 14; i++) { const x = 20 + i * 21; if (g.channel && i >= 6 && i <= 7) continue; o += C(x, 78, 6, "head") + L(x - 2, 84, x - 2, 98, "mu") + L(x + 2, 84, x + 2, 98, "mu") + C(x, 124, 6, "head") + L(x - 2, 104, x - 2, 118, "mu") + L(x + 2, 104, x + 2, 118, "mu"); }
    if (g.channel) o += R(140, 70, 34, 62, "cellb", 8) + R(150, 70, 14, 62, "fillr", 3);
    o += T(160, 40, g.out || "outside", "tx xs") + T(160, 166, g.in || "inside", "tx xs");
    return svg(o);
  };

  /* ---------- Psych/Soc ---------- */
  K.gestalt = g => {
    let o = "";
    if (g.type === "proximity") [[60, 70], [140, 70], [220, 70]].forEach(([x0, y0]) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) o += C(x0 + i * 16, y0 + j * 22, 6, "dotb"); });
    else if (g.type === "closure") o += P("M 160 30 A 70 70 0 0 1 226 76 M 226 124 A 70 70 0 0 1 160 170 M 120 158 A 70 70 0 0 1 92 70 M 106 48 A 70 70 0 0 1 140 33", "s w3");
    else if (g.type === "triangle") [[160, 40], [90, 160], [230, 160]].forEach(([x, y], i) => { const a = [270, 30, 150][i] * Math.PI / 180; o += `<path d="M${x} ${y} L${r1(x + 22 * Math.cos(a - .52))} ${r1(y - 22 * Math.sin(a - .52))} A22 22 0 1 1 ${r1(x + 22 * Math.cos(a + .52))} ${r1(y - 22 * Math.sin(a + .52))} Z" class="pac"/>`; });
    return svg(o);
  };
  K.eye = g => { // cross-section with numbered parts
    let o = C(170, 100, 70, "s fillr") + P("M 104 76 Q 86 100 104 124", "s w2") + `<ellipse cx="118" cy="100" rx="10" ry="24" class="lensx"/>` + L(108, 66, 108, 82, "b w3") + L(108, 118, 108, 134, "b w3") + P("M 216 48 A 70 70 0 0 1 216 152", "c w3") + R(236, 92, 60, 16, "nerve", 4);
    if (g.names) { [[78, 104, "cornea", "end"], [124, 190, "lens", "middle"], [96, 46, "iris", "middle"], [196, 22, "retina", "middle"], [246, 130, "optic nerve", "start"], [170, 104, "vitreous", "middle"]].forEach(([x, y, t, an]) => o += T(x, y, t, "tx xs a", an)); o += L(119, 126, 123, 178, "mu");
      if (g.blind) o += A(282, 60, 240, 94, "c") + T(316, 52, "blind spot: no rods/cones", "tx xs c", "end"); }
    else [[92, 60, "1"], [118, 140, "2"], [108, 50, "3"], [222, 36, "4"], [282, 84, "5"], [150, 84, "6"]].forEach(([x, y, n]) => o += C(x, y, 8, "ball") + T(x, y + 4, n, "tx xs dk"));
    return svg(o);
  };
  K.glasses = g => svg(P("M 90 40 L 90 170 L 130 170 L 130 40", "s w2") + R(91, 90, 38, 79, "water", 0) + P("M 190 110 L 190 170 L 270 170 L 270 110", "s w2") + R(191, 140, 78, 29, "water", 0) + T(110, 190, "tall, thin", "tx xs") + T(230, 190, "short, wide", "tx xs") + T(160, 24, g.label || "same amount poured into each", "tx xs mu2"));
  K.maslow = g => { const lv = g.levels || ["self-actualization", "?", "?", "?", "physiological"]; let o = "";
    lv.forEach((t, i) => { const y = 20 + i * 32, w1 = 40 + i * 50, w2 = 40 + (i + 1) * 50; o += `<path d="M${160 - w1 / 2} ${y} L${160 + w1 / 2} ${y} L${160 + w2 / 2} ${y + 30} L${160 - w2 / 2} ${y + 30} Z" class="lvl${i}"/>` + T(160, y + 20, t, "tx xs"); });
    return svg(o); };
  K.asch = g => svg(L(70, 40, 70, 160, "a w3") + T(70, 180, "standard", "tx xs") + L(170, 60, 170, 160, "s w3") + L(220, 40, 220, 160, "s w3") + L(270, 90, 270, 160, "s w3") + T(170, 180, "A", "tx sm") + T(220, 180, "B", "tx sm") + T(270, 180, "C", "tx sm"));
  K.poppyr = g => { const ages = 8, w = g.wide === "top" ? i => 30 + i * 12 : i => 110 - i * 12; let o = L(160, 14, 160, 180, "mu");
    for (let i = 0; i < ages; i++) { const y = 166 - i * 19, ww = Math.max(10, w(i)); o += R(160 - ww, y, ww, 16, "cellb", 1) + R(160, y, ww, 16, "cellr", 1); }
    return svg(o + T(90, 196, "male", "tx xs") + T(230, 196, "female", "tx xs") + `<text x="22" y="100" class="tx xs" text-anchor="middle" transform="rotate(-90 22 100)">age →</text>`); };
  K.dissim = g => { let o = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 40 + i * 62, y = 20 + j * 56; o += R(x, y, 56, 50, "fillr s", 4); for (let k = 0; k < 6; k++) { const left = i < 2; o += C(x + 10 + (k % 3) * 18, y + 14 + Math.floor(k / 3) * 22, 5, (left ? k < 5 : k < 1) ? "dotb" : "ball"); } } return svg(o + T(160, 196, "each square is a neighborhood", "tx xs mu2")); };
  /* ---------- generic graph (used across subjects) ---------- */
  K.graph = g => { // g.x:[min,max], g.y:[min,max], g.xl, g.yl, g.curves:[{f|pts, c, dash, label}], g.vl:[[x,label]], g.hl:[[y,label]], g.pts:[[x,y,label]], g.noTicks
    const X0 = 46, X1 = 306, Y0 = 170, Y1 = 16, [xa, xb] = g.x || [0, 10], [ya, yb] = g.y || [0, 10];
    const sx = v => X0 + (v - xa) / (xb - xa) * (X1 - X0), sy = v => Y0 - (v - ya) / (yb - ya) * (Y0 - Y1);
    const ax = g.axis0 ? sx(0) : X0, ay = g.axis0 ? sy(0) : Y0;
    let o = L(X0, ay, X1 + 4, ay, "s") + L(ax, Y0, ax, Y1 - 4, "s") + T((X0 + X1) / 2, 196, g.xl || "", "tx xs") + `<text x="14" y="${(Y0 + Y1) / 2}" class="tx xs" text-anchor="middle" transform="rotate(-90 14 ${(Y0 + Y1) / 2})">${esc(g.yl || "")}</text>`;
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


  /* ---------- concept figures for explanations (flowcharts, tables, cycles, trees, scales) ---------- */
  const wrap = (s, max) => { const out = []; let line = ""; String(s).split(/\s+/).forEach(w => { if (line && (line + " " + w).length > max) { out.push(line); line = w; } else line = line ? line + " " + w : w; }); if (line) out.push(line); return out; };
  const MT = (x, y, lines, c = "tx xs", lh = 12) => lines.map((l, i) => T(x, y + i * lh, l, c)).join("");
  const nodeOf = n => typeof n === "string" ? {t:n} : n;
  const boxCls = c => ({b:"cellb", r:"cellr", a:"boxa", g:"boxg", n:"box"})[c || "n"] || "box";
  // a box with wrapped text; returns {o, h}
  function NB(x, y, w, n, minH = 26){ n = nodeOf(n); const narrow = w < 64, cw = narrow ? 5.2 : 6.0, lh = narrow ? 11 : 12;
    const lines = wrap(n.t, Math.max(5, Math.floor((w - 6) / cw))), sub = n.sub ? wrap(n.sub, Math.max(5, Math.floor((w - 6) / (cw - .3)))) : [];
    const h = Math.max(minH, 10 + lines.length * lh + sub.length * 11); let o = R(x, y, w, h, boxCls(n.c) + (n.hi ? " hi" : ""), 6);
    const dark = n.c === "a", mc = "tx " + (narrow ? "xxs" : "xs") + (dark ? " dk" : ""), sc = "tx xs sub" + (dark ? " dk" : "");
    const ty = y + (h - (lines.length * lh + sub.length * 11)) / 2 + 9; o += MT(x + w / 2, ty, lines, mc, lh) + MT(x + w / 2, ty + lines.length * lh, sub, sc, 11); return {o, h}; }
  K.flow = g => { // g.nodes, g.per (boxes per row), g.loop (arrow back to start), g.title, g.foot
    const ns = g.nodes.map(nodeOf), per = g.per || Math.min(ns.length, 4), rows = Math.ceil(ns.length / per), gap = per >= 5 ? 12 : 18, bw = (300 - (per - 1) * gap) / per;
    let y = g.title ? 30 : 12, o = g.title ? T(160, 18, g.title, "tx sm a") : "";
    const pos = [];
    for (let r = 0; r < rows; r++) { const row = ns.slice(r * per, r * per + per); const hs = row.map(n => NB(0, 0, bw, n).h), rh = Math.max(...hs);
      row.forEach((n, i) => { const x = 10 + i * (bw + gap), b = NB(x, y + (rh - rh) / 2, bw, n, rh); o += b.o; pos.push({x, y, w:bw, h:rh}); });
      y += rh + 26; }
    for (let i = 0; i < pos.length - 1; i++) { const a = pos[i], b = pos[i + 1];
      if (Math.abs(a.y - b.y) < 1) o += A(a.x + a.w + 1, a.y + a.h / 2, b.x - 1, b.y + b.h / 2, "a");
      else { const my = a.y + a.h + 13; o += L(a.x + a.w / 2, a.y + a.h, a.x + a.w / 2, my, "ar a") + L(a.x + a.w / 2, my, b.x + b.w / 2, my, "ar a") + A(b.x + b.w / 2, my, b.x + b.w / 2, b.y - 1, "a"); } }
    if (g.loop && pos.length > 1) { const a = pos[pos.length - 1], b = pos[0], yy = a.y + a.h + 12; o += L(a.x + a.w / 2, a.y + a.h, a.x + a.w / 2, yy, "ar b dash") + L(a.x + a.w / 2, yy, 4, yy, "ar b dash") + L(4, yy, 4, b.y + b.h / 2, "ar b dash") + A(4, b.y + b.h / 2, b.x - 1, b.y + b.h / 2, "b"); if (g.loop !== true) { o += T(10, yy + 14, g.loop, "tx xs b", "start"); y += 16; } y += 6; }
    if (g.foot) { o += MT(160, y + 2, wrap(g.foot, 56), "tx xs mu2"); y += 12 * wrap(g.foot, 56).length; }
    return svg(o, W, Math.max(80, y));
  };
  K.grid = g => { // g.cols:[...headers], g.rows:[[cells]], g.hi:[[r,c]], g.title, g.w (first col weight)
    const nc = g.cols.length, fw = g.w || 1, unit = 300 / (fw + nc - 1), cw = c => c === 0 ? unit * fw : unit, cx = c => 10 + (c === 0 ? 0 : unit * fw + (c - 1) * unit);
    let y = g.title ? 28 : 8, o = g.title ? T(160, 17, g.title, "tx sm a") : "";
    const hl = g.cols.map((h, c) => wrap(h, Math.floor((cw(c) - 6) / 5.6))), hh = 8 + 12 * Math.max(...hl.map(l => l.length));
    g.cols.forEach((h, c) => { o += R(cx(c), y, cw(c), hh, "boxa", 0) + MT(cx(c) + cw(c) / 2, y + 13, hl[c], "tx xs dk"); }); y += hh;
    g.rows.forEach((row, r) => { const ls = row.map((t, c) => wrap(t, Math.floor((cw(c) - 6) / 5.6))), rh = 8 + 12 * Math.max(...ls.map(l => l.length));
      row.forEach((t, c) => { const hi = (g.hi || []).some(([a, b]) => a === r && b === c); o += R(cx(c), y, cw(c), rh, hi ? "cellhi" : c === 0 ? "box" : "fillr s", 0) + MT(cx(c) + cw(c) / 2, y + 13, ls[c], c === 0 ? "tx xs" : "tx xs"); });
      y += rh; });
    if (g.foot) { o += MT(160, y + 14, wrap(g.foot, 56), "tx xs mu2"); y += 6 + 12 * wrap(g.foot, 56).length; }
    return svg(o, W, y + 8);
  };
  K.ring = g => { // cycle of nodes: g.nodes, g.center, g.rev (counterclockwise)
    const ns = g.nodes.map(nodeOf), n = ns.length, cx = 160, cy = 104, rx = n > 6 ? 112 : 100, ry = n > 6 ? 76 : 70, bw = n > 6 ? 78 : 92;
    const pts = ns.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
    let o = "";
    for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + (i + .5) * 2 * Math.PI / n, a1 = a0 - .22, a2 = a0 + .22; o += A(cx + rx * .86 * Math.cos(a1), cy + ry * .86 * Math.sin(a1), cx + rx * .86 * Math.cos(a2), cy + ry * .86 * Math.sin(a2), "a"); }
    ns.forEach((nd, i) => { const b = NB(0, 0, bw, nd, 22); o += NB(pts[i][0] - bw / 2, pts[i][1] - b.h / 2, bw, nd, 22).o; });
    if (g.center) o += MT(cx, cy - 2, wrap(g.center, 16), "tx xs b");
    return svg(o, W, 210);
  };
  K.tree = g => { // g.root, g.kids:[{t, c, kids:[strings]}]
    const ks = g.kids.map(nodeOf), n = ks.length, gap = 8, bw = (300 - (n - 1) * gap) / n; let o = "";
    const r = NB(90, 8, 140, g.root, 26); o += r.o; const y1 = 8 + r.h, y2 = y1 + 26;
    const hs = ks.map(k => NB(0, 0, bw, k).h), kh = Math.max(...hs); let maxY = y2 + kh;
    ks.forEach((k, i) => { const x = 10 + i * (bw + gap); o += L(160, y1, 160, y1 + 12, "mu") + L(160, y1 + 12, x + bw / 2, y1 + 12, "mu") + A(x + bw / 2, y1 + 12, x + bw / 2, y2 - 1, "a"); o += NB(x, y2, bw, k, kh).o;
      let yy = y2 + kh + 14; (k.kids || []).forEach(t => { const ls = wrap("• " + t, Math.floor(bw / 5.4)); o += MT(x + bw / 2, yy, ls, "tx xs d"); yy += 12 * ls.length + 2; }); maxY = Math.max(maxY, yy); });
    return svg(o, W, maxY + 4);
  };
  K.scale = g => { // number line: g.x:[a,b], g.bands:[[a,b,label,cls]], g.marks:[[v,label,cls]], g.ticks:[[v,label]], g.l, g.r (end labels), g.title
    const [a, b] = g.x || [0, 1], X0 = 24, X1 = 296, sx = v => X0 + (v - a) / (b - a) * (X1 - X0), Y = 104; let o = g.title ? T(160, 20, g.title, "tx sm a") : "";
    const nb = (g.bands || []).length, tight = (g.bands || []).some(([u, v]) => Math.abs(sx(v) - sx(u)) < 62);
    (g.bands || []).forEach(([u, v, lab, c], i) => { const x0 = Math.min(sx(u), sx(v)), bw = Math.abs(sx(v) - sx(u)); o += R(x0, Y - 18, bw, 18, (c || ["seg0", "seg1", "seg2", "seg3"][i % 4]), 0);
      const ls = wrap(lab, Math.max(5, Math.floor((tight ? Math.max(bw * 1.8, 70) : bw) / 5.4))), lift = tight && i % 2 ? 26 : 0; if (lift) o += L(x0 + bw / 2, Y - 20, x0 + bw / 2, Y - 30, "mu");
      o += MT(x0 + bw / 2, Y - 24 - lift - 12 * (ls.length - 1), ls, "tx xs"); });
    o += L(X0, Y, X1, Y, "s w2");
    (g.ticks || []).forEach(([v, lab]) => o += L(sx(v), Y - 4, sx(v), Y + 4, "s") + T(sx(v), Y + 16, lab, "tx xs"));
    (g.marks || []).forEach(([v, lab, c], i) => { const yy = Y + 40 + (i % 2) * 22; o += A(sx(v), yy - 12, sx(v), Y + 3, c || "b") + T(sx(v), yy, lab, "tx xs " + (c || "b")); });
    if (g.l) o += T(X0, Y + 70 + 10, g.l, "tx xs mu2", "start"); if (g.r) o += T(X1, Y + 70 + 10, g.r, "tx xs mu2", "end");
    return svg(o, W, g.l || g.r ? 186 : 170);
  };
  K.tag = g => { // add an answer tag over another figure: g.base (spec), g.ans (text)
    const inner = K[g.base.k] ? K[g.base.k](g.base) : ""; const m = inner.match(/viewBox="0 0 (\d+) (\d+)"/), w = m ? +m[1] : W, h = m ? +m[2] : H;
    const t = String(g.ans), tw = Math.min(w - 12, 22 + t.length * 6.4);
    return inner.replace(/<\/svg>$/, `<rect x="${r1(w - tw - 6)}" y="6" width="${r1(tw)}" height="22" rx="11" class="z-anstag"/><text x="${r1(w - tw / 2 - 6)}" y="21" class="z-tx z-xs z-dk" text-anchor="middle">${esc(t)}</text></svg>`);
  };

  function render(g){ try { const f = K[g && g.k]; return f ? f(g) : ""; } catch (e) { return ""; } }
  return {render, kinds: K};
})();
