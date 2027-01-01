/* MCAT Quest: mini courses and weak-spot analysis (logic only; screens live in app.js).
   Course files call addCourses([...]). Each course:
   {id, s, c:[AAMC codes], t:title, re:/topic words/, mins, sum:[key ideas], L:[{h, p, g?, eq?}], ex:[{q, steps:[], a}], tr:[[trap, fix]], qc:[check Qs], pq:[practice Qs]}
   A question is [difficulty, stem, [correct, wrong, wrong, wrong], [why for each], takeaway]. */
window.COURSES = window.COURSES || [];
window.QB = window.QB || [];
window.addCourses = list => list.forEach(c => {
  c.c = [].concat(c.c); window.COURSES.push(c);
  if (c.pass) { window.PASSAGES = window.PASSAGES || {}; window.PASSAGES[c.pass.id] = c.pass; }
  const mk = (arr, role) => (arr || []).forEach((x, i) => { const q = {id:`cq:${c.id}:${role}${i}`, s:c.s, c:c.c[0], d:x[0], t:c.t, q:x[1], o:x[2], w:x[3], k:x[4], a:0, crs:c.id, role}; const p = x[5] || (c.pass && c.pass.id); if (p) q.p = p; window.QB.push(q); });
  mk(c.qc, "c"); mk(c.pq, "p");
});
window.CRS = (() => {
  const SUB = {"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9","⁺":"+","⁻":"-","−":"-","–":"-","’":"'"};
  const norm = t => String(t || "").replace(/[₀-₉⁺⁻−–’]/g, ch => SUB[ch]).toLowerCase();
  const byId = {}, cache = new Map();
  const index = () => { if (!byId.__n || byId.__n !== window.COURSES.length) { window.COURSES.forEach(c => byId[c.id] = c); byId.__n = window.COURSES.length; } };
  function courseOf(q){
    if (!q) return null; if (q.crs) return q.crs; if (q.id && cache.has(q.id)) return cache.get(q.id);
    index(); const parts = [[norm(q.t), 1.5], [norm(q.o && q.o[q.a || 0]), 2], [norm(q.q), 1], [norm(q.k), 1]];
    let best = null, bs = 0;
    for (const c of window.COURSES) { if (c.s !== q.s || (q.c && !c.c.includes(q.c))) continue;
      const rx = new RegExp(c.re.source, "g" + c.re.flags.replace("g", "")), wx = c.weak ? new RegExp(c.weak.source, "gi") : null; let sc = 0;
      for (const [t, w] of parts) { const m = t.match(rx); if (m) sc += w * m.length; if (wx) { const n = t.match(wx); if (n) sc += .35 * w * n.length; } }
      if (sc > bs) { bs = sc; best = c.id; } }
    const r = bs >= 1 ? best : null; if (q.id) cache.set(q.id, r); return r;
  }
  const get = id => { index(); return byId[id] || null; };
  // scoring: wrong 0, right with a hint or 50/50 0.5, slow right 0.75, right 1; last 12 tries per topic
  function analyze(S, QB){
    const qmap = {}; QB.forEach(q => qmap[q.id] = q); const log = (S.log || []).slice();
    const okMs = log.filter(e => e.ok && e.ms > 0 && e.ms < 600000).map(e => e.ms).sort((a, b) => a - b);
    const med = okMs.length >= 10 ? okMs[Math.floor(okMs.length / 2)] : 30000, slowAt = Math.max(45000, 2.2 * med);
    const logged = new Set(log.map(e => e.i));
    for (const id in S.seen || {}) { if (logged.has(id) || !qmap[id]) continue; const sn = S.seen[id], q = qmap[id];
      for (let j = 0; j < (sn.n - sn.c); j++) log.push({i:id, s:q.s, c:q.c, k:courseOf(q), ok:0, t:0, old:1});
      for (let j = 0; j < sn.c; j++) log.push({i:id, s:q.s, c:q.c, k:courseOf(q), ok:1, t:0, old:1}); }
    const groups = {};
    for (const e of log) { const q0 = qmap[e.i], key = q0 ? (courseOf(q0) || "u:" + q0.s + ":" + q0.c) : (e.k || (e.c ? "u:" + e.s + ":" + e.c : null)); if (!key) continue; (groups[key] = groups[key] || []).push(e); }
    const out = [];
    for (const key in groups) {
      const all = groups[key].sort((a, b) => b.t - a.t), rec = all.slice(0, 12); let sum = 0, wrong = 0, slow = 0, help = 0, cm = 0;
      for (const e of rec) { let cr = 1; if (!e.ok) { cr = 0; wrong++; if (e.cf === 2) cm++; } else if (e.h || e.cf === 0) { cr = .5; help++; } else if (e.ms > slowAt && e.ms < 600000) { cr = .75; slow++; } sum += cr; }
      const n = rec.length, score = n ? sum / n : 0, last = rec[0] ? rec[0].t : 0;
      const traps = []; const seenQ = new Set();
      for (const e of rec) { if (e.ok || e.p == null || e.p === 0 || seenQ.has(e.i)) continue; const q = qmap[e.i]; if (!q || !q.w || !q.w[e.p]) continue; seenQ.add(e.i); traps.push({q:q.q, pick:q.o[e.p], why:q.w[e.p], right:q.o[q.a || 0], id:q.id}); if (traps.length >= 3) break; }
      const status = n < 2 ? "few" : score >= .8 ? (n >= 4 ? "mastered" : "few") : score >= .6 ? "close" : "weak";
      const recent = last && Date.now() - last < 3 * 864e5 ? 1 : 0;
      const isUnit = key.startsWith("u:"), parts = isUnit ? key.split(":") : null, c = isUnit ? null : get(key);
      out.push({key, course:c, unit:isUnit ? parts[2] : c && c.c[0], s:isUnit ? parts[1] : c && c.s, n, score, wrong, slow, help, cm, traps, status, total:all.length, pr:(1 - score) * Math.min(n, 10) + recent + cm * .5});
    }
    return {items:out.sort((a, b) => b.pr - a.pr), slowAt};
  }
  function poolFor(id, QB, S, size = 10){ // practice: course questions first, then unseen/missed bank questions mapped to it
    const c = get(id); if (!c) return [];
    const own = QB.filter(q => q.crs === id && q.role === "p"), bank = QB.filter(q => !q.crs && q.s === c.s && courseOf(q) === id);
    const sc = q => { const sn = (S.seen || {})[q.id]; return !sn ? 1 : sn.n > sn.c ? 0 : 2 + sn.n; };
    const pick = bank.map(q => [sc(q) + Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const ownSorted = own.map(q => [sc(q) + Math.random() * .5, q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (c.s === "cars") { // keep each passage's questions together: own passage first, then whole bank passage sets
      const list = ownSorted.slice(), groups = {};
      pick.forEach(q => (groups[q.p || q.id] = groups[q.p || q.id] || []).push(q));
      for (const g of Object.values(groups)) { if (list.length >= size + 2) break; list.push(...g.slice(0, 5)); }
      return list;
    }
    const list = []; let i = 0, j = 0;
    while (list.length < size && (i < ownSorted.length || j < pick.length)) { if (i < ownSorted.length && (list.length % 2 === 0 || j >= pick.length)) list.push(ownSorted[i++]); else if (j < pick.length) list.push(pick[j++]); }
    return list;
  }
  return {courseOf, get, analyze, poolFor, norm};
})();
