/* MCAT Quest question generators (Chem/Phys).
   Each template builds a fresh, correctly computed question from a seed, with distractors
   based on common mistakes. ids look like "g:<template>:<seed>" so any question can be rebuilt.
   g = 10 m/s^2 throughout, as on the MCAT. */
window.GEN = (() => {
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const range = (a, b, s = 1) => { const o = []; for (let x = a; x <= b + 1e-9; x += s) o.push(+x.toFixed(6)); return o; };
  const SUP = {"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
  function fmt(v){
    if (!isFinite(v)) return "undefined";
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e5 || a < 1e-2)) { const e = Math.floor(Math.log10(a)); let m = +(v / 10 ** e).toPrecision(3); return m + " × 10" + String(e).split("").map(c => SUP[c]).join(""); }
    return String(+v.toPrecision(3));
  }
  /* correct value, wrong candidates [[value, why]], unit, correct explanation, takeaway */
  function num(q, val, wrongs, unit, why, k){
    const u = unit ? " " + unit : "", seen = new Set([fmt(val)]), o = [fmt(val) + u], w = [why];
    const extra = [[val * 2, "This is double the correct value. Recheck each factor in the formula."], [val / 2, "This is half the correct value. Recheck each factor in the formula."], [val * 10, "This is off by a factor of 10. Check your unit conversions."], [val / 10, "This is off by a factor of 10. Check your unit conversions."], [val * 4, "Off by a factor of 4. Check which quantities are squared."]];
    for (const [v, y] of wrongs.concat(extra)) { const f = fmt(v); if (o.length >= 4) break; if (seen.has(f) || !isFinite(v)) continue; seen.add(f); o.push(f + u); w.push(y); }
    return {q, o, w, k};
  }
  const txt = (q, o, w, k) => ({q, o, w, k});
  const T = [];
  const add = (id, c, t, d, n, f) => T.push({id, c, t, d, n, f});

  /* ---------- 4A: motion, forces, work, energy ---------- */
  add("fallt", "4A", "Free fall", 1, 120, r => { const n = pick(r, range(1, 10)), h = 5 * n * n, m = pick(r, range(1, 12));
    return num(`A ${m} kg ball is dropped from rest from a height of ${h} m. Ignoring air resistance, how long does it take to hit the ground? (g = 10 m/s²)`, n,
      [[Math.sqrt(h / 10), "Forgot the ½ in h = ½gt². That makes the time too short."], [2 * h / 10, "You solved for t² but didn't take the square root."], [h / 10, "This treats the ball as falling at a constant 10 m/s. It accelerates."]], "s",
      `h = ½gt², so t = √(2h/g) = √(2 × ${h} / 10) = ${n} s. Mass doesn't matter in free fall.`, "Free fall: t = √(2h/g), and the object's mass doesn't matter (no air resistance)."); });
  add("fallv", "4A", "Free fall", 1, 120, r => { const n = pick(r, range(1, 10)), h = 5 * n * n, m = pick(r, range(1, 12));
    return num(`A ${m} kg rock falls from rest through ${h} m. What is its speed just before it lands? (g = 10 m/s², no air resistance)`, 10 * n,
      [[2 * 10 * h, "This is v², not v. Take the square root."], [Math.sqrt(10 * h), "Forgot the 2 in v² = 2gh."], [5 * n, "Half the correct value. Use v² = 2gh, or v = gt."]], "m/s",
      `v² = 2gh = 2 × 10 × ${h}, so v = ${10 * n} m/s. Equivalently, t = ${n} s and v = gt.`, "v² = v₀² + 2aΔy. Energy view: mgh = ½mv², so mass cancels."); });
  add("range", "4A", "Projectiles", 2, 174, r => { const n = pick(r, range(1, 6)), h = 5 * n * n, v = pick(r, range(2, 30));
    return num(`A ball rolls off a ${h} m high ledge with a horizontal speed of ${v} m/s. How far from the base of the ledge does it land? (g = 10 m/s²)`, v * n,
      [[v * 2 * n, "You used double the fall time. Fall time comes from h = ½gt²."], [v * n * n, "Squared the time. Horizontal distance is just v × t."], [v * h / 10, "This divides height by g instead of finding the fall time."]], "m",
      `Fall time: t = √(2h/g) = ${n} s. Horizontal motion has no acceleration, so x = vt = ${v} × ${n} = ${v * n} m.`, "Horizontal and vertical motion are independent. Find t from the vertical motion, then x = vₓt."); });
  add("incline", "4A", "Inclined planes", 2, 38, r => { const m = pick(r, range(2, 20)), th = pick(r, [30, 60]), s = th === 30 ? .5 : Math.sqrt(3) / 2, c = th === 30 ? Math.sqrt(3) / 2 : .5;
    return num(`A ${m} kg box sits on a frictionless ramp inclined at ${th}°. What is the component of gravity pulling it down the ramp? (g = 10 m/s²)`, m * 10 * s,
      [[m * 10 * c, "This used cosine, which gives the component perpendicular to the ramp (it balances the normal force)."], [m * 10, "This is the full weight, not the component along the ramp."], [m * s, "Forgot g. Weight is mg."]], "N",
      `Parallel component = mg sin θ = ${m} × 10 × sin ${th}° ≈ ${fmt(m * 10 * s)} N.`, "On an incline: mg sin θ acts down the slope and mg cos θ presses into it."); });
  add("fric", "4A", "Newton's laws", 2, 300, r => { let m, F, mu; do { m = pick(r, range(2, 10)); F = pick(r, range(20, 100, 10)); mu = pick(r, [.1, .2, .3, .4]); } while (F <= mu * m * 10);
    return num(`A ${F} N horizontal force pushes a ${m} kg crate across a floor with coefficient of kinetic friction ${mu}. What is the crate's acceleration? (g = 10 m/s²)`, (F - mu * m * 10) / m,
      [[F / m, "This ignores friction."], [(F + mu * m * 10) / m, "Friction opposes the motion. It should be subtracted, not added."], [(F - mu * m) / m, "Friction is μmg, and you left out g."]], "m/s²",
      `Friction = μmg = ${mu} × ${m} × 10 = ${fmt(mu * m * 10)} N. Net force = ${F} − ${fmt(mu * m * 10)} = ${fmt(F - mu * m * 10)} N, so a = F_net/m = ${fmt((F - mu * m * 10) / m)} m/s².`, "a = F_net / m. Kinetic friction = μₖN, and on flat ground N = mg."); });
  add("ke", "4A", "Work and energy", 1, 400, r => { const m = pick(r, range(1, 20)), v = pick(r, range(1, 20));
    return num(`What is the kinetic energy of a ${m} kg object moving at ${v} m/s?`, .5 * m * v * v,
      [[m * v * v, "Forgot the ½."], [.5 * m * v, "Forgot to square the velocity."], [m * v, "This is momentum (kg·m/s), not energy."]], "J",
      `KE = ½mv² = ½ × ${m} × ${v}² = ${fmt(.5 * m * v * v)} J.`, "KE = ½mv². Doubling speed quadruples kinetic energy."); });
  add("power", "4A", "Power", 1, 1000, r => { const m = pick(r, range(5, 50, 5)), h = pick(r, range(1, 10)), t = pick(r, range(1, 10));
    return num(`A motor lifts a ${m} kg load ${h} m straight up at constant speed in ${t} s. What is its average power output? (g = 10 m/s²)`, m * 10 * h / t,
      [[m * 10 * h, "That's the work (energy). Power is work divided by time."], [m * h / t, "Forgot g. Lifting work is mgh."], [m * 10 * h * t, "Multiplied by time instead of dividing."]], "W",
      `W = mgh = ${m} × 10 × ${h} = ${m * 10 * h} J. P = W/t = ${m * 10 * h}/${t} = ${fmt(m * 10 * h / t)} W.`, "Power = work / time = Fv. Units: 1 W = 1 J/s."); });
  add("inel", "4A", "Momentum", 2, 1900, r => { const m1 = pick(r, range(1, 10)), m2 = pick(r, range(1, 10)), v = pick(r, range(2, 20));
    return num(`A ${m1} kg cart moving at ${v} m/s collides with a stationary ${m2} kg cart, and they stick together. What is their speed afterward?`, m1 * v / (m1 + m2),
      [[v / 2, "Halving the speed only works if the masses are equal."], [m1 * v / m2, "Divide by the total mass of both carts, not just the second cart."], [v, "Speed can't stay the same: momentum is now shared by more mass."]], "m/s",
      `Momentum is conserved: ${m1} × ${v} = (${m1} + ${m2})v, so v = ${fmt(m1 * v / (m1 + m2))} m/s. Kinetic energy is not conserved.`, "Perfectly inelastic: m₁v₁ = (m₁ + m₂)v_f. Momentum conserved, KE lost."); });
  add("spring", "4A", "Springs", 1, 50, r => { const k = pick(r, range(50, 500, 50)), x = pick(r, [.1, .2, .3, .4, .5]);
    return num(`A spring with k = ${k} N/m is compressed ${x} m. How much elastic potential energy does it store?`, .5 * k * x * x,
      [[k * x, "That's the spring force (Hooke's law), not the energy."], [k * x * x, "Forgot the ½."], [.5 * k * x, "Forgot to square the displacement."]], "J",
      `U = ½kx² = ½ × ${k} × ${x}² = ${fmt(.5 * k * x * x)} J.`, "Spring: F = kx, U = ½kx². Doubling compression quadruples stored energy."); });
  add("centri", "4A", "Circular motion", 2, 1000, r => { const m = pick(r, range(1, 10)), v = pick(r, range(2, 20, 2)), rr = pick(r, range(1, 10));
    return num(`A ${m} kg object moves in a circle of radius ${rr} m at ${v} m/s. What net (centripetal) force acts on it?`, m * v * v / rr,
      [[m * v / rr, "Forgot to square the speed."], [m * v * v, "Forgot to divide by the radius."], [m * v * v * rr, "Multiplied by the radius instead of dividing."]], "N",
      `F = mv²/r = ${m} × ${v}² / ${rr} = ${fmt(m * v * v / rr)} N, directed toward the center.`, "Centripetal: a = v²/r toward the center. It's a net force, not an extra force."); });
  add("torque", "4A", "Torque and equilibrium", 2, 500, r => { const m1 = pick(r, range(2, 20, 2)), d1 = pick(r, range(1, 5)), d2 = pick(r, range(1, 5).filter(x => x !== d1));
    return num(`A ${m1} kg child sits ${d1} m from the pivot of a seesaw. How heavy must a person sitting ${d2} m from the pivot on the other side be to balance it?`, m1 * d1 / d2,
      [[m1 * d2 / d1, "Distances are flipped. The farther person needs less mass."], [m1, "Equal masses balance only at equal distances."], [m1 * d1 * d2, "Balance torques: m₁d₁ = m₂d₂. Don't multiply all three."]], "kg",
      `Torques balance: m₁gd₁ = m₂gd₂, so m₂ = ${m1} × ${d1} / ${d2} = ${fmt(m1 * d1 / d2)} kg.`, "Rotational equilibrium: Στ = 0. τ = rF sin θ."); });

  /* ---------- 4B: fluids and gases ---------- */
  add("hydro", "4B", "Fluid pressure", 1, 100, r => { const h = pick(r, range(1, 50)), abs = r() < .5, g = 1e4 * h;
    return num(`What is the ${abs ? "absolute" : "gauge"} pressure ${h} m below the surface of fresh water? (ρ = 1000 kg/m³, g = 10 m/s², P_atm = 1 × 10⁵ Pa)`, abs ? g + 1e5 : g,
      [[abs ? g : g + 1e5, abs ? "That's gauge pressure. Absolute pressure also includes the atmosphere above the water." : "That's absolute pressure. Gauge pressure leaves out atmospheric pressure."], [1000 * h, "Forgot g in ρgh."], [g / 10, "Off by a factor of 10. ρgh = 1000 × 10 × h."]], "Pa",
      `ρgh = 1000 × 10 × ${h} = ${fmt(g)} Pa${abs ? ", plus 1 × 10⁵ Pa from the atmosphere" : ""}.`, "P = P₀ + ρgh. Gauge pressure is just ρgh. Each 10 m of water adds about 1 atm."); });
  add("contin", "4B", "Fluid flow", 2, 80, r => { const v = pick(r, range(1, 20)), k = pick(r, [2, 3, .5]);
    const narrows = k > 1;
    return num(`Blood flows at ${v} cm/s in a vessel. The vessel ${narrows ? "narrows to 1/" + k : "widens to " + (1 / k)} times its original diameter. What is the new flow speed? (Assume incompressible flow.)`, v * k * k,
      [[v * k, "Speed depends on area, which goes as diameter squared."], [v / (k * k), "This is inverted. A narrower vessel speeds flow up."], [v, "Flow rate (Av) is constant, so the speed must change when the area changes."]], "cm/s",
      `A₁v₁ = A₂v₂. The area changes by (diameter ratio)², so v₂ = ${v} × ${fmt(k * k)} = ${fmt(v * k * k)} cm/s.`, "Continuity: Av = constant. Halve the diameter → ¼ the area → 4× the speed."); });
  add("buoy", "4B", "Buoyancy", 2, 18, r => { const f = pick(r, range(.1, .9, .1)), oil = r() < .5, rho = oil ? 800 : 1000;
    return num(`A block floats in ${oil ? "oil (ρ = 800 kg/m³)" : "water (ρ = 1000 kg/m³)"} with ${Math.round(f * 100)}% of its volume submerged. What is the block's density?`, f * rho,
      [[(1 - f) * rho, "That uses the fraction above the surface."], [rho / f, "Inverted. A floating object is less dense than the fluid."], [rho, "Equal density means neutral buoyancy, with the block fully submerged."]], "kg/m³",
      `Floating: weight = buoyant force, so ρ_obj V = ρ_fluid V_sub. Fraction submerged = ρ_obj/ρ_fluid, so ρ_obj = ${fmt(f)} × ${rho} = ${fmt(f * rho)} kg/m³.`, "Archimedes: F_b = ρ_fluid g V_submerged. Fraction submerged = ρ_obj / ρ_fluid."); });
  add("pascal", "4B", "Pascal's principle", 3, 40, r => { const F = pick(r, range(10, 100, 10)), k = pick(r, [2, 3, 4, 5]);
    return num(`In a hydraulic lift, the output piston has ${k} times the diameter of the input piston. If ${F} N is applied to the input, what force does the output exert?`, F * k * k,
      [[F * k, "Force scales with area, which goes as diameter squared."], [F / (k * k), "Inverted. The larger piston feels the larger force."], [F, "Pressure is equal on both sides, not force."]], "N",
      `Pressure is equal: F₁/A₁ = F₂/A₂. The area ratio is ${k}² = ${k * k}, so F₂ = ${F} × ${k * k} = ${F * k * k} N.`, "Pascal: pressure is transmitted equally. The bigger area gets the bigger force, but the piston moves a smaller distance."); });
  add("gas", "4B", "Gas laws", 2, 240, r => { const V = pick(r, range(1, 10)); let a, b; do { a = pick(r, [.5, 2, 3, 1]); b = pick(r, [.5, 2, 3, 1.5, 1]); } while (a === 1 && b === 1);
    const pd = a === 1 ? "constant pressure" : (a > 1 ? `the pressure multiplied by ${a}` : "the pressure halved"), td = b === 1 ? "constant temperature" : (b > 1 ? `the absolute temperature multiplied by ${b}` : "the absolute temperature halved");
    return num(`An ideal gas occupies ${V} L. What is its new volume with ${pd} and ${td}?`, V * b / a,
      [[V * a * b, "Volume is inversely proportional to pressure. Divide by the pressure factor."], [V * a / b, "Both relationships are flipped. V ∝ T/P."], [V * b * b / a, "Temperature enters to the first power."]], "L",
      `PV = nRT, so V ∝ T/P. V₂ = ${V} × ${b} / ${a} = ${fmt(V * b / a)} L.`, "Combined gas law: P₁V₁/T₁ = P₂V₂/T₂. Always use kelvin."); });

  /* ---------- 4C: circuits and electrochemistry ---------- */
  add("series", "4C", "Circuits", 1, 864, r => { const V = pick(r, [3, 6, 9, 12, 18, 24]), a = pick(r, range(1, 12)), b = pick(r, range(1, 12));
    return num(`A ${V} V battery is connected to a ${a} Ω resistor and a ${b} Ω resistor in series. What current flows?`, V / (a + b),
      [[V / a, "Used only one resistor. Series resistances add."], [V / a + V / b, "That treats them as parallel branches."], [V * (a + b), "Ohm's law is I = V/R, not V × R."]], "A",
      `R_total = ${a} + ${b} = ${a + b} Ω. I = V/R = ${V}/${a + b} = ${fmt(V / (a + b))} A.`, "Series: R adds, and current is the same through each resistor."); });
  add("parallel", "4C", "Circuits", 2, 400, r => { const a = pick(r, range(1, 20)), b = pick(r, range(1, 20));
    return num(`What is the equivalent resistance of a ${a} Ω and a ${b} Ω resistor in parallel?`, a * b / (a + b),
      [[a + b, "That's the series total."], [(a + b) / 2, "Averaging isn't the rule. Use 1/R = 1/R₁ + 1/R₂."], [1 / (a + b), "Take the reciprocal of the sum of reciprocals, not of the sum."]], "Ω",
      `1/R = 1/${a} + 1/${b}, so R = (${a} × ${b}) / (${a} + ${b}) = ${fmt(a * b / (a + b))} Ω. That's smaller than either resistor.`, "Parallel: 1/R = Σ1/Rᵢ. The equivalent is always smaller than the smallest branch."); });
  add("powerR", "4C", "Electric power", 2, 600, r => { const R = pick(r, range(1, 20)), useI = r() < .5, x = useI ? pick(r, range(1, 10)) : pick(r, [3, 6, 9, 12, 18, 24]);
    const P = useI ? x * x * R : x * x / R;
    return num(useI ? `A current of ${x} A flows through a ${R} Ω resistor. How much power does it dissipate?` : `A ${R} Ω resistor is connected across ${x} V. How much power does it dissipate?`, P,
      useI ? [[x * R, "That's the voltage (V = IR), not the power."], [x * R * R, "Square the current, not the resistance."], [x / R, "Power increases with resistance at fixed current: P = I²R."]] : [[x / R, "That's the current (I = V/R)."], [x * x * R, "At fixed voltage, P = V²/R. Divide by R."], [x * R, "V × R isn't a power formula."]], "W",
      useI ? `P = I²R = ${x}² × ${R} = ${fmt(P)} W.` : `P = V²/R = ${x}² / ${R} = ${fmt(P)} W.`, "P = IV = I²R = V²/R. Pick the form that matches what's given."); });
  add("cap", "4C", "Capacitors", 2, 400, r => { const C = pick(r, range(1, 10)), V = pick(r, range(1, 20)), en = r() < .5;
    return en ? num(`A ${C} μF capacitor is charged to ${V} V. How much energy does it store?`, .5 * C * V * V, [[C * V, "That's the charge (Q = CV) in μC, not the energy."], [C * V * V, "Forgot the ½."], [.5 * C * V, "Square the voltage: U = ½CV²."]], "μJ",
      `U = ½CV² = ½ × ${C} μF × ${V}² = ${fmt(.5 * C * V * V)} μJ.`, "Capacitor: Q = CV, U = ½CV² = ½QV = Q²/2C.")
      : num(`A ${C} μF capacitor is connected to a ${V} V battery. How much charge does it store?`, C * V, [[C / V, "Q = CV. Multiply, don't divide."], [V / C, "Q = CV, not V/C."], [.5 * C * V * V, "That's energy, not charge."]], "μC",
      `Q = CV = ${C} μF × ${V} V = ${C * V} μC.`, "Capacitor: Q = CV. Capacitance depends only on geometry and dielectric: C = κε₀A/d."); });
  add("coul", "4C", "Coulomb's law", 2, 720, r => { const F = pick(r, range(2, 40, 2)), k = pick(r, [2, 3, 4, .5]), a = pick(r, [1, 2, 3]), b = pick(r, [1, 2, 3]);
    const desc = (a === 1 && b === 1 ? "" : `one charge is multiplied by ${a}${b > 1 ? " and the other by " + b : ""}, and `) + (k > 1 ? `the distance between them is multiplied by ${k}` : "the distance between them is halved");
    return num(`Two point charges exert a force of ${F} N on each other. If ${desc}, what is the new force?`, F * a * b / (k * k),
      [[F * a * b / k, "Coulomb's law is inverse-square in distance, not just inverse."], [F * a * b * k * k, "More distance means less force. Divide by the distance factor squared."], [F * (a + b) / (k * k), "The charges multiply in F = kq₁q₂/r². They don't add."]], "N",
      `F ∝ q₁q₂/r². New F = ${F} × ${a} × ${b} / ${fmt(k)}² = ${fmt(F * a * b / (k * k))} N.`, "F = kq₁q₂/r². Doubling the distance cuts the force to ¼."); });
  add("resist", "4C", "Resistance", 2, 320, r => { const R = pick(r, range(1, 20)), a = pick(r, [2, 3, .5]), b = pick(r, [2, 3, .5, 1]);
    return num(`A wire has resistance ${R} Ω. A second wire of the same material is ${a > 1 ? a + " times as long" : "half as long"}${b === 1 ? " with the same diameter" : " with " + (b > 1 ? b + " times" : "half") + " the diameter"}. What is its resistance?`, R * a / (b * b),
      [[R * a / b, "R depends on area, which goes as diameter squared."], [R * b * b / a, "Inverted. Longer wire → more resistance. Thicker wire → less."], [R * a * b * b, "A thicker wire has less resistance. Divide by the area factor."]], "Ω",
      `R = ρL/A. Length factor ${fmt(a)}, area factor ${fmt(b * b)}: R = ${R} × ${fmt(a)} / ${fmt(b * b)} = ${fmt(R * a / (b * b))} Ω.`, "R = ρL/A: longer wires resist more, thicker wires resist less."); });
  const POT = [["Ag⁺/Ag", .80], ["Cu²⁺/Cu", .34], ["2H⁺/H₂", 0], ["Pb²⁺/Pb", -.13], ["Ni²⁺/Ni", -.25], ["Fe²⁺/Fe", -.44], ["Zn²⁺/Zn", -.76], ["Al³⁺/Al", -1.66], ["Mg²⁺/Mg", -2.37]];
  add("ecell", "4C", "Electrochemistry", 2, 36, r => { let i, j; do { i = Math.floor(r() * POT.length); j = Math.floor(r() * POT.length); } while (i === j);
    const [ca, cb] = POT[i][1] > POT[j][1] ? [POT[i], POT[j]] : [POT[j], POT[i]];
    return num(`A galvanic cell is built from ${ca[0]} (E° = ${ca[1].toFixed(2)} V) and ${cb[0]} (E° = ${cb[1].toFixed(2)} V). What is E°cell?`, +(ca[1] - cb[1]).toFixed(2),
      [[+(ca[1] + cb[1]).toFixed(2), "E°cell = E°cathode − E°anode. Don't add them."], [+(cb[1] - ca[1]).toFixed(2), "Wrong cathode. In a galvanic cell the higher E° is reduced, and E°cell comes out positive."], [+(Math.abs(ca[1]) + Math.abs(cb[1]) + .1).toFixed(2), "Use the signed reduction potentials."]], "V",
      `The higher reduction potential (${ca[0]}) is the cathode. E°cell = ${ca[1].toFixed(2)} − (${cb[1].toFixed(2)}) = ${(ca[1] - cb[1]).toFixed(2)} V. It's positive, so the cell is spontaneous.`, "E°cell = E°cathode − E°anode. Don't multiply E° by stoichiometric coefficients. Galvanic: E° > 0, ΔG < 0."); });
  const OXN = [["S","H₂SO₄",6],["S","H₂S",-2],["S","SO₂",4],["N","HNO₃",5],["N","NH₃",-3],["N","NO₂",4],["N","N₂O",1],["C","CO₂",4],["C","CH₄",-4],["C","CO",2],["Cr","Cr₂O₇²⁻",6],["Mn","MnO₄⁻",7],["Mn","MnO₂",4],["Cl","ClO₄⁻",7],["Cl","HClO",1],["Cl","ClO₃⁻",5],["P","PO₄³⁻",5],["Fe","Fe₂O₃",3],["O","H₂O₂",-1],["H","NaH",-1],["C","CH₃OH",-2],["C","HCOOH",2],["S","S₂O₃²⁻",2],["N","NO₃⁻",5],["Cu","Cu₂O",1],["V","VO₂⁺",5],["I","IO₃⁻",5],["Pb","PbO₂",4]];
  add("oxn", "4C", "Oxidation states", 1, OXN.length, r => { const [el, cmp, v] = pick(r, OXN);
    const c = [v - 2, v + 2, -v, v - 1, v + 1].filter(x => x !== v);
    const o = [String(v > 0 ? "+" + v : v)], w = [`Assign O = −2 (except peroxides), H = +1 (except metal hydrides), then make the total equal the species' charge. ${el} in ${cmp} is ${v > 0 ? "+" + v : v}.`];
    for (const x of c) { const s = String(x > 0 ? "+" + x : x); if (o.length < 4 && !o.includes(s)) { o.push(s); w.push("Recount: the oxidation states must add up to the overall charge of the species."); } }
    return txt(`What is the oxidation state of ${el} in ${cmp}?`, o, w, "Oxidation states sum to the species' charge. O is usually −2, H is usually +1, group 1 metals +1, F always −1."); });

  /* ---------- 4D: light and sound ---------- */
  add("wave", "4D", "Waves", 1, 60, r => { const kind = pick(r, ["air", "water", "light"]);
    if (kind === "light") { const f = pick(r, range(1, 9)) * 1e14; return num(`What is the wavelength of light with frequency ${fmt(f)} Hz in a vacuum? (c = 3 × 10⁸ m/s)`, 3e8 / f, [[f / 3e8, "Inverted. λ = c/f."], [3e8 * f, "λ = c/f. Don't multiply."], [3e8 / f / 2, "No factor of 2. λ = c/f."]], "m", `λ = c/f = 3 × 10⁸ / ${fmt(f)} = ${fmt(3e8 / f)} m.`, "v = fλ for every wave. Light in vacuum: c = 3 × 10⁸ m/s."); }
    const v = kind === "air" ? 340 : 1500, f = pick(r, range(100, 1000, 50));
    return num(`A ${f} Hz sound wave travels through ${kind} (v = ${v} m/s). What is its wavelength?`, v / f, [[f / v, "Inverted. λ = v/f."], [v * f, "λ = v/f. Don't multiply."], [v / (2 * f), "No factor of 2. λ = v/f."]], "m", `λ = v/f = ${v}/${f} = ${fmt(v / f)} m.`, "v = fλ. When a wave changes medium, f stays fixed while v and λ change."); });
  add("lens", "4D", "Lenses", 3, 30, r => { const f = pick(r, range(5, 30, 5)), k = pick(r, [1.5, 2, 3, 4, .5]), d = f * k, di = 1 / (1 / f - 1 / d), real = di > 0;
    const lab = x => `${fmt(Math.abs(x))} cm, ${x > 0 ? "real and inverted" : "virtual and upright"}`;
    const o = [lab(di)], w = [`1/f = 1/dₒ + 1/dᵢ → 1/dᵢ = 1/${f} − 1/${d}, so dᵢ = ${fmt(di)} cm. ${real ? "Positive means a real image on the far side, inverted." : "Negative means virtual, upright, on the same side as the object (like a magnifying glass)."}`];
    for (const [x, y] of [[-di, "Right distance, wrong nature. The sign of dᵢ decides real (+) or virtual (−)."], [1 / (1 / f + 1 / d), "You added the reciprocals. Use 1/dᵢ = 1/f − 1/dₒ."], [d - f, "Subtracting distances isn't the lens equation."], [d, "The image isn't at the object distance unless dₒ = 2f."]]) { const s = lab(x); if (o.length < 4 && !o.includes(s)) { o.push(s); w.push(y); } }
    return txt(`An object is placed ${d} cm in front of a converging lens with focal length ${f} cm. Where is the image, and what kind is it?`, o, w, "Thin lens: 1/f = 1/dₒ + 1/dᵢ. Converging: object beyond f → real, inverted. Inside f → virtual, upright, magnified."); });
  add("db", "4D", "Sound intensity", 2, 36, r => { const L = pick(r, range(30, 80, 10)), n = pick(r, range(1, 6));
    return num(`A sound has an intensity level of ${L} dB. If its intensity increases by a factor of ${fmt(10 ** n)}, what is the new level?`, L + 10 * n,
      [[L + n, "Each factor of 10 in intensity adds 10 dB, not 1 dB."], [L * 10 ** n, "Decibels are logarithmic. You add them, not multiply."], [L + 20 * n, "20 log is for pressure amplitude. For intensity, use 10 log."]], "dB",
      `β = 10 log(I/I₀). Multiplying I by 10^${n} adds 10 × ${n} = ${10 * n} dB, giving ${L + 10 * n} dB.`, "β = 10 log(I/I₀): ×10 intensity = +10 dB, ×2 intensity ≈ +3 dB."); });
  add("crit", "4D", "Refraction", 3, 6, r => { const [n1, ang] = pick(r, [[2, 30], [1.41, 45], [1.15, 60]]); const nw = pick(r, ["air", "air"]);
    const o = [ang + "°"], w = [`sin θc = n₂/n₁ = 1/${n1} ≈ ${fmt(1 / n1)}, so θc = ${ang}°. Beyond this angle, light reflects totally inside the denser medium.`];
    for (const [x, y] of [[90 - ang, "That's the complement. Use sin θc = n₂/n₁ directly."], [ang === 30 ? 60 : 30, "Check the sine: sin θc = n₂/n₁."], [90, "90° is the refraction angle at the critical angle, not the incidence angle."]]) { const s = x + "°"; if (o.length < 4 && !o.includes(s)) { o.push(s); w.push(y); } }
    if (o.length < 4) { o.push("0°"); w.push("At 0° (straight on), light passes straight through."); }
    return txt(`Light travels from a material with n = ${n1} into ${nw} (n = 1.00). What is the critical angle for total internal reflection?`, o, w, "Critical angle: sin θc = n₂/n₁, only going from higher n to lower n. Fiber optics and endoscopes use TIR."); });

  /* ---------- 4E: atoms, nuclear, stoichiometry ---------- */
  add("halflife", "4E", "Radioactive decay", 1, 720, r => { const T = pick(r, range(1, 10)), k = pick(r, range(1, 6)), m = pick(r, [80, 160, 320, 640]), u = pick(r, ["hours", "days", "years"]);
    return num(`A radioactive isotope has a half-life of ${T} ${u}. Starting with ${m} mg, how much remains after ${T * k} ${u}?`, m / 2 ** k,
      [[m / (2 * k), "Decay is exponential, not linear. Each half-life halves what's left."], [m / 2 ** (k - 1), "Count the half-lives again: t/T = " + k + "."], [m - m / 2 ** k, "That's the amount that decayed, not what remains."]], "mg",
      `${T * k} ${u} = ${k} half-lives. Remaining = ${m} × (½)^${k} = ${fmt(m / 2 ** k)} mg.`, "N = N₀(½)^(t/T½). After 3 half-lives, 1/8 remains."); });
  add("photon", "4E", "Photon energy", 2, 80, r => { const E = pick(r, range(1, 10)), k = pick(r, [2, 3, 4, .5]);
    return num(`A photon of wavelength λ has energy ${E} eV. What is the energy of a photon with wavelength ${k > 1 ? "λ/" + k : "2λ"}?`, E * k,
      [[E / k, "Inverted. E = hc/λ, so a shorter wavelength means higher energy."], [E * k * k, "Energy is inversely proportional to λ, not to λ²."], [E, "Energy depends on wavelength: E = hc/λ."]], "eV",
      `E = hc/λ, so E ∝ 1/λ. The wavelength is multiplied by ${fmt(1 / k)}, so the energy is multiplied by ${fmt(k)}: ${fmt(E * k)} eV.`, "E = hf = hc/λ. Blue/UV photons carry more energy than red/IR."); });
  const RX = [["N₂ + 3H₂ → 2NH₃", {"N₂":1, "H₂":3, "NH₃":2}], ["2H₂ + O₂ → 2H₂O", {"H₂":2, "O₂":1, "H₂O":2}], ["CH₄ + 2O₂ → CO₂ + 2H₂O", {"CH₄":1, "O₂":2, "CO₂":1, "H₂O":2}], ["C₃H₈ + 5O₂ → 3CO₂ + 4H₂O", {"C₃H₈":1, "O₂":5, "CO₂":3, "H₂O":4}], ["C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O", {"C₆H₁₂O₆":1, "O₂":6, "CO₂":6, "H₂O":6}], ["2Al + 3Cl₂ → 2AlCl₃", {"Al":2, "Cl₂":3, "AlCl₃":2}], ["2KClO₃ → 2KCl + 3O₂", {"KClO₃":2, "KCl":2, "O₂":3}]];
  add("stoich", "4E", "Stoichiometry", 1, 400, r => { const [eq, co] = pick(r, RX), sp = Object.keys(co); let a, b; do { a = pick(r, sp); b = pick(r, sp); } while (a === b); const n = pick(r, range(1, 12));
    return num(`For ${eq}, how many moles of ${b} are produced or consumed along with ${n} mol of ${a}? (Assume ${a} reacts completely.)`, n * co[b] / co[a],
      [[n, "Moles aren't 1:1 here. Use the coefficients."], [n * co[a] / co[b], "Flipped mole ratio. Multiply by (coefficient of target)/(coefficient of given)."], [n * co[a] * co[b], "Use the ratio of coefficients, not their product."]], "mol",
      `Mole ratio ${b}:${a} = ${co[b]}:${co[a]}. ${n} × ${co[b]}/${co[a]} = ${fmt(n * co[b] / co[a])} mol.`, "Stoichiometry: convert to moles, apply the coefficient ratio, then convert back."); });

  /* ---------- 5A: water, solutions, acid-base ---------- */
  add("ph", "5A", "pH", 1, 30, r => { const base = r() < .5; let n, dil; do { n = pick(r, range(1, 5)); dil = pick(r, [1, 10, 100]); } while (10 ** -n / dil < 1e-5); const c = 10 ** -n / dil, p = -Math.log10(c), ph = base ? 14 - p : p;
    const name = base ? "NaOH" : "HCl", start = 10 ** -n;
    const q = dil === 1 ? `What is the pH of ${fmt(start)} M ${name} at 25 °C?` : `10 mL of ${fmt(start)} M ${name} is diluted to ${10 * dil} mL with water. What is the pH at 25 °C?`;
    return num(q, Math.round(ph * 100) / 100,
      [[base ? p : 14 - p, base ? "That's the pOH. pH = 14 − pOH." : "That's 14 − pH. A strong acid is below 7."], [base ? 14 - n : n, dil === 1 ? (base ? "Find pOH from [OH⁻] first." : "Check the exponent.") : "Dilution changes the concentration, so the pH changes too."], [base ? 7 + n : 7 - n, "pH isn't measured from 7. Use −log of the concentration."]], "",
      `${dil === 1 ? "" : `Diluting ${dil}× gives ${fmt(c)} M. `}${base ? `[OH⁻] = ${fmt(c)} M → pOH = ${fmt(p)}, pH = 14 − ${fmt(p)} = ${fmt(ph)}.` : `[H⁺] = ${fmt(c)} M → pH = ${fmt(ph)}.`}`, "Strong acids and bases dissociate fully: pH = −log[H⁺], pOH = −log[OH⁻], pH + pOH = 14 at 25 °C."); });
  add("hh", "5A", "Buffers", 2, 165, r => { const pKa = pick(r, range(2, 10, .25)), ratio = pick(r, [10, 1, .1, 100, .01]);
    const ph = pKa + Math.log10(ratio);
    return num(`A buffer has pKa ${pKa.toFixed(2)} and a [A⁻]/[HA] ratio of ${fmt(ratio)}. What is its pH?`, +ph.toFixed(2),
      [[+(pKa - Math.log10(ratio)).toFixed(2), "The ratio is flipped. pH = pKa + log([A⁻]/[HA])."], [+(pKa * ratio).toFixed(2), "Use log of the ratio, not the ratio itself."], [ratio === 1 ? +(pKa + 1).toFixed(2) : +pKa.toFixed(2), ratio === 1 ? "With equal amounts, pH = pKa exactly." : "pH = pKa only when [A⁻] = [HA]."]], "",
      `pH = pKa + log([A⁻]/[HA]) = ${pKa.toFixed(2)} + log(${fmt(ratio)}) = ${ph.toFixed(2)}.`, "Henderson-Hasselbalch: pH = pKa + log(base/acid). Every 10× in the ratio shifts pH by 1."); });
  add("dilute", "5A", "Dilutions", 1, 600, r => { const M = pick(r, range(.5, 6, .5)), V1 = pick(r, range(10, 100, 10)), V2 = V1 * pick(r, [2, 4, 5, 10, 20]);
    return num(`${V1} mL of ${M} M solution is diluted to a final volume of ${V2} mL. What is the new concentration?`, M * V1 / V2,
      [[M * V2 / V1, "Inverted. Dilution lowers concentration."], [M, "Adding solvent changes the concentration (moles stay the same)."], [M * V1 / (V1 + V2), "V₂ is the final total volume. Don't add V₁ again."]], "M",
      `M₁V₁ = M₂V₂ → M₂ = ${M} × ${V1}/${V2} = ${fmt(M * V1 / V2)} M.`, "Dilution: M₁V₁ = M₂V₂. Moles of solute don't change."); });
  add("molar", "5A", "Concentration", 1, 200, r => { const n = pick(r, range(.1, 2, .1)), V = pick(r, range(100, 1000, 100));
    return num(`${fmt(n)} mol of glucose is dissolved to make ${V} mL of solution. What is its molarity?`, n / (V / 1000),
      [[n / V, "Convert mL to L first."], [n * V / 1000, "Divide moles by liters. Don't multiply."], [V / 1000 / n, "Inverted. M = mol / L."]], "M",
      `M = mol/L = ${fmt(n)} / ${fmt(V / 1000)} L = ${fmt(n / (V / 1000))} M.`, "Molarity = moles solute / liters solution."); });
  add("titr", "5A", "Titration", 2, 500, r => { const Ca = pick(r, range(.1, 1, .1)), Va = pick(r, range(10, 50, 10)), Cb = pick(r, range(.1, 1, .1));
    return num(`What volume of ${fmt(Cb)} M NaOH is needed to reach the equivalence point with ${Va} mL of ${fmt(Ca)} M HCl?`, Ca * Va / Cb,
      [[Cb * Va / Ca, "Concentrations flipped. Use moles acid = moles base: CₐVₐ = C_bV_b."], [Va, "Equal volumes only if the concentrations match."], [Ca * Va * Cb, "Divide by the base concentration. Don't multiply."]], "mL",
      `Moles HCl = ${fmt(Ca)} × ${Va} mL = ${fmt(Ca * Va)} mmol. V_NaOH = ${fmt(Ca * Va)} / ${fmt(Cb)} = ${fmt(Ca * Va / Cb)} mL.`, "Equivalence point (1:1 acid-base): CₐVₐ = C_bV_b. For a strong acid with a strong base, the pH there is 7."); });

  /* ---------- 5E: thermodynamics and kinetics ---------- */
  add("rate", "5E", "Rate laws", 2, 81, r => { const m = pick(r, [0, 1, 2]), n = pick(r, [0, 1, 2]), fa = pick(r, [1, 2, 3]), fb = pick(r, [1, 2, 3]);
    return num(`Rate = k[A]${m === 1 ? "" : (m === 0 ? "⁰" : "²")}[B]${n === 1 ? "" : (n === 0 ? "⁰" : "²")}. If [A] is multiplied by ${fa} and [B] by ${fb}, by what factor does the rate change?`, fa ** m * fb ** n,
      [[fa ** n * fb ** m, "Orders were swapped between A and B."], [fa * fb, "Raise each factor to its own reaction order."], [fa * m + fb * n, "Exponents multiply the rate. They don't add as numbers."]], "×",
      `Factor = ${fa}^${m} × ${fb}^${n} = ${fa ** m * fb ** n}.`, "Rate factor = (concentration factor)^order for each reactant. Zero order means no effect."); });
  add("gibbs", "5E", "Gibbs free energy", 3, 2000, r => { let H, Sv; do { H = pick(r, range(-100, 100, 10)); Sv = pick(r, range(-200, 200, 20)); } while (H === 0 || Sv === 0); const T = pick(r, [250, 298, 300, 400, 500]);
    const G = H - T * Sv / 1000;
    return num(`For a reaction, ΔH = ${H} kJ/mol and ΔS = ${Sv} J/(mol·K). What is ΔG at ${T} K?`, +G.toFixed(1),
      [[H - T * Sv, "Units mismatch. Convert ΔS from J to kJ (÷1000) before combining."], [+(H + T * Sv / 1000).toFixed(1), "Sign error. ΔG = ΔH − TΔS."], [+(H - Sv / 1000).toFixed(2), "Multiply ΔS by the temperature."]], "kJ/mol",
      `ΔG = ΔH − TΔS = ${H} − ${T} × (${Sv}/1000) = ${G.toFixed(1)} kJ/mol. ${G < 0 ? "Negative, so spontaneous." : G > 0 ? "Positive, so non-spontaneous." : "Zero, so at equilibrium."}`, "ΔG = ΔH − TΔS. Watch J vs. kJ. ΔG < 0 means spontaneous."); });
  add("qk", "5E", "Equilibrium", 2, 49, r => { const e = [-3, -2, -1, 0, 1, 2, 3], K = 10 ** pick(r, e), Q = 10 ** pick(r, e);
    const right = Q < K ? 0 : Q > K ? 1 : 2;
    const opts = ["It shifts toward products (forward), because Q < K", "It shifts toward reactants (reverse), because Q > K", "It's already at equilibrium, because Q = K", "It can't be predicted without the temperature"];
    const why = ["When Q < K there are too few products, so the forward reaction speeds up until Q = K.", "When Q > K there are too many products, so the reverse reaction wins until Q = K.", "Q = K means forward and reverse rates are already equal.", "At a fixed temperature, comparing Q to K is enough to predict the direction."];
    const order = [right, ...[0, 1, 2, 3].filter(i => i !== right)];
    return txt(`At constant temperature, a reaction has K = ${fmt(K)}. A mixture currently has Q = ${fmt(Q)}. What happens?`, order.map(i => opts[i]), order.map(i => why[i]), "Q < K → forward. Q > K → reverse. Q = K → equilibrium. Only temperature changes K."); });
  add("calor", "5E", "Calorimetry", 1, 400, r => { const m = pick(r, range(50, 500, 50)), dT = pick(r, range(1, 20));
    const q = m * 4.18 * dT;
    return num(`How much heat is needed to warm ${m} g of water by ${dT} °C? (c = 4.18 J/(g·°C))`, q,
      [[m * 4.18, "Forgot to multiply by ΔT."], [m * dT, "Forgot the specific heat."], [q / 4.18 / 4.18, "Use q = mcΔT, multiplying by c once."]], "J",
      `q = mcΔT = ${m} × 4.18 × ${dT} = ${fmt(q)} J.`, "q = mcΔT. Water's high specific heat buffers body temperature."); });
  add("pv", "5E", "Work by a gas", 2, 50, r => { const P = pick(r, range(1, 5)), dV = pick(r, range(1, 10));
    return num(`A gas expands against a constant external pressure of ${P} × 10⁵ Pa, increasing its volume by ${dV} L. How much work does the gas do?`, P * 1e5 * dV * 1e-3,
      [[P * 1e5 * dV, "Convert liters to m³ (1 L = 10⁻³ m³)."], [P * dV, "Pressure is in units of 10⁵ Pa. Include that factor."], [P * 1e5 * dV * 1e-6, "1 L = 10⁻³ m³, not 10⁻⁶."]], "J",
      `W = PΔV = ${P} × 10⁵ Pa × ${dV} × 10⁻³ m³ = ${fmt(P * 1e5 * dV * 1e-3)} J.`, "Work by a gas at constant pressure: W = PΔV (area under a P-V curve). 1 L·atm ≈ 101 J."); });

  /* ---------- Batch 2: harder multi-step templates ---------- */
  add("incfric", "4A", "Inclined planes", 3, 57, r => { const m = pick(r, range(2, 20)), mu = pick(r, [.1, .2, .3]), s30 = .5, c30 = Math.sqrt(3) / 2, a = 10 * (s30 - mu * c30);
    return num(`A ${m} kg block slides down a 30° incline with coefficient of kinetic friction ${mu}. What is its acceleration? (g = 10 m/s², sin 30° = 0.5, cos 30° ≈ 0.87)`, a,
      [[10 * (s30 + mu * c30), "Friction opposes sliding. Subtract μg cos θ instead of adding it."], [10 * s30, "That ignores friction."], [10 * (c30 - mu * s30), "Sine and cosine are swapped. Gravity along the slope is g sin θ, and friction uses the normal force, mg cos θ."]], "m/s²",
      `a = g(sin θ − μ cos θ) = 10(0.5 − ${mu} × 0.87) ≈ ${fmt(a)} m/s². Mass cancels.`, "On a rough incline: a = g(sin θ − μ cos θ) sliding down. The block slides only if tan θ > μs."); });
  add("frictE", "4A", "Work and energy", 3, 400, r => { const m = pick(r, range(1, 5)), h = pick(r, range(5, 20, 5)), lossPct = pick(r, [10, 20, 25, 50]), Wf = m * 10 * h * lossPct / 100, v = Math.sqrt(2 * (10 * h - Wf / m));
    return num(`A ${m} kg sled starts from rest and slides down a hill with a vertical drop of ${h} m. Friction does ${fmt(Wf)} J of negative work. What is its speed at the bottom? (g = 10 m/s²)`, v,
      [[Math.sqrt(2 * 10 * h), "That ignores friction's energy loss."], [Math.sqrt(2 * (10 * h + Wf / m)), "Friction removes energy. Subtract it."], [2 * (10 * h - Wf / m), "That's v². Take the square root."]], "m/s",
      `mgh − W_f = ½mv² → ${m * 10 * h} − ${fmt(Wf)} = ½(${m})v² → v ≈ ${fmt(v)} m/s.`, "Work-energy theorem with friction: initial energy − energy lost = final kinetic energy."); });
  add("angproj", "4A", "Projectiles", 3, 60, r => { const v = pick(r, range(10, 40, 2)), th = pick(r, [30, 60]), kind = pick(r, ["range", "height", "time"]), sn = th === 30 ? .5 : Math.sqrt(3) / 2;
    if (kind === "range") return num(`A ball is launched from level ground at ${v} m/s at ${th}° above horizontal. What is its horizontal range? (g = 10 m/s², sin 60° ≈ 0.87)`, v * v * Math.sin(2 * th * Math.PI / 180) / 10,
      [[v * v / 10, "That's the range at 45°, the maximum."], [v * v * sn / 10, "Use sin 2θ, not sin θ."], [v * v * Math.sin(2 * th * Math.PI / 180) / 20, "Range = v² sin 2θ / g, with no extra factor of 2."]], "m",
      `R = v² sin 2θ / g = ${v}² × sin ${2 * th}° / 10 ≈ ${fmt(v * v * Math.sin(2 * th * Math.PI / 180) / 10)} m. 30° and 60° give the same range.`, "Range R = v² sin 2θ / g. Complementary angles give equal ranges, and 45° gives the maximum.");
    if (kind === "height") { const vy = v * sn; return num(`A ball is launched at ${v} m/s at ${th}° above horizontal. What maximum height does it reach? (g = 10 m/s², sin 30° = 0.5, sin 60° ≈ 0.87)`, vy * vy / 20,
      [[v * v / 20, "Use only the vertical component, v sin θ."], [vy / 10, "That's the time to reach the top, not the height."], [vy * vy / 10, "H = v_y² / 2g. You left out the 2."]], "m",
      `v_y = ${v} sin ${th}° ≈ ${fmt(vy)} m/s. H = v_y²/(2g) ≈ ${fmt(vy * vy / 20)} m.`, "Max height uses only the vertical velocity: H = (v sin θ)² / 2g."); }
    const vy = v * sn; return num(`A ball is launched from level ground at ${v} m/s at ${th}° above horizontal. How long is it in the air? (g = 10 m/s², sin 30° = 0.5, sin 60° ≈ 0.87)`, 2 * vy / 10,
      [[vy / 10, "That's only the time to the peak. Double it."], [2 * v / 10, "Use the vertical component, v sin θ."], [2 * v * (th === 30 ? Math.sqrt(3) / 2 : .5) / 10, "Use sine for the vertical component, not cosine."]], "s",
      `t = 2v sin θ / g = 2 × ${fmt(vy)} / 10 ≈ ${fmt(2 * vy / 10)} s.`, "Time of flight on level ground: t = 2v sin θ / g."); });
  add("bern", "4B", "Bernoulli's equation", 3, 40, r => { const v1 = pick(r, range(1, 4)), k = pick(r, [2, 3]), v2 = v1 * k * k, dP = .5 * 1000 * (v2 * v2 - v1 * v1);
    return num(`Water (ρ = 1000 kg/m³) flows at ${v1} m/s through a horizontal pipe that narrows to 1/${k} of its diameter. By how much does the pressure drop in the narrow section?`, dP,
      [[.5 * 1000 * (v1 * k) ** 2, "Speed scales with area (diameter squared), and you need the difference in v²."], [.5 * 1000 * v2 * v2, "Subtract the original ½ρv₁² term."], [1000 * (v2 * v2 - v1 * v1), "Bernoulli uses ½ρv²."]], "Pa",
      `Continuity: v₂ = ${v1} × ${k}² = ${v2} m/s. ΔP = ½ρ(v₂² − v₁²) = 500 × (${v2 * v2} − ${v1 * v1}) = ${fmt(dP)} Pa.`, "Combine continuity (Av = constant) with Bernoulli (P + ½ρv² = constant)."); });
  add("graham", "4B", "Effusion", 3, 20, r => { const G = [["H₂", 2], ["He", 4], ["CH₄", 16], ["O₂", 32], ["CO₂", 44]]; let a, b; do { a = pick(r, G); b = pick(r, G); } while (a === b || a[1] > b[1]);
    return num(`How many times faster does ${a[0]} (${a[1]} g/mol) effuse than ${b[0]} (${b[1]} g/mol) at the same temperature?`, Math.sqrt(b[1] / a[1]),
      [[b[1] / a[1], "Graham's law uses the square root of the mass ratio."], [Math.sqrt(a[1] / b[1]), "Inverted. The lighter gas is faster."], [a[1] / b[1], "Inverted, and missing the square root."]], "×",
      `Rate₁/Rate₂ = √(M₂/M₁) = √(${b[1]}/${a[1]}) ≈ ${fmt(Math.sqrt(b[1] / a[1]))}.`, "Graham's law: rate ∝ 1/√M. At the same T, average KE is equal, so lighter molecules move faster."); });
  add("combo", "4C", "Circuits", 3, 1000, r => { const V = pick(r, [6, 12, 18, 24, 36]), R1 = pick(r, range(1, 10)), R2 = pick(r, [2, 3, 4, 6, 12]), R3 = pick(r, [2, 3, 4, 6, 12]), Rp = R2 * R3 / (R2 + R3), Rt = R1 + Rp;
    return num(`A ${V} V battery drives a ${R1} Ω resistor in series with a parallel pair of ${R2} Ω and ${R3} Ω resistors. What total current leaves the battery?`, V / Rt,
      [[V / (R1 + R2 + R3), "That treats all three as series. The pair is in parallel."], [V / Rp, "That leaves out the series resistor."], [V / (R1 + (R2 + R3) / 2), "Parallel resistance isn't the average."]], "A",
      `R_parallel = ${R2}×${R3}/(${R2}+${R3}) = ${fmt(Rp)} Ω. R_total = ${R1} + ${fmt(Rp)} = ${fmt(Rt)} Ω. I = ${V}/${fmt(Rt)} ≈ ${fmt(V / Rt)} A.`, "Reduce parallel groups first, then add series resistances, then use I = V/R."); });
  add("capser", "4C", "Capacitors", 3, 400, r => { const a = pick(r, range(1, 10)), b = pick(r, range(1, 10)), V = pick(r, range(2, 20, 2)), C = a * b / (a + b);
    return num(`Capacitors of ${a} μF and ${b} μF are connected in series across ${V} V. How much charge is on each capacitor?`, C * V,
      [[(a + b) * V, "Series capacitors combine like parallel resistors, not by adding."], [a * V, "That uses only one capacitor."], [C * V * V / 2, "That's energy, not charge."]], "μC",
      `C_eq = (${a}×${b})/(${a}+${b}) = ${fmt(C)} μF. Q = C_eq V = ${fmt(C)} × ${V} = ${fmt(C * V)} μC, the same on each.`, "Series capacitors: 1/C = Σ1/Cᵢ, same charge on each. Parallel: C adds, same voltage."); });
  add("electrolysis", "4C", "Electrolysis", 3, 200, r => { const [name, M, n] = pick(r, [["copper (Cu²⁺)", 63.5, 2], ["silver (Ag⁺)", 108, 1], ["zinc (Zn²⁺)", 65.4, 2]]), I = pick(r, range(1, 10)), tmin = pick(r, range(10, 100, 10)), mass = I * tmin * 60 * M / (n * 96485);
    return num(`A current of ${I} A runs for ${tmin} minutes through a solution, plating ${name}. About how many grams of metal are deposited? (F ≈ 96,500 C/mol)`, mass,
      [[I * tmin * M / (n * 96485), "Convert minutes to seconds first."], [I * tmin * 60 * M / 96485, "Divide by the number of electrons per ion (n)."], [I * tmin * 60 * M * n / 96485, "Divide by n. Don't multiply."]], "g",
      `Q = It = ${I} × ${tmin * 60} s = ${I * tmin * 60} C. mol e⁻ = Q/F. Mass = (Q/F)(M/n) ≈ ${fmt(mass)} g.`, "Electrolysis: moles of metal = It/(nF). Watch the units: seconds and coulombs."); });
  add("mirror", "4D", "Mirrors", 3, 30, r => { const f = pick(r, range(5, 30, 5)), k = pick(r, [1.5, 3, 4, .5]), d = f * k, di = 1 / (1 / f - 1 / d), m = -di / d;
    return num(`An object sits ${d} cm in front of a concave mirror with focal length ${f} cm. What is the magnification?`, m,
      [[-m, "The sign is flipped. A negative magnification means an inverted real image."], [di / f, "Magnification is −dᵢ/dₒ."], [d / di, "That's inverted. m = −dᵢ/dₒ."]], "",
      `1/dᵢ = 1/${f} − 1/${d} → dᵢ ≈ ${fmt(di)} cm. m = −dᵢ/dₒ ≈ ${fmt(m)} (${m < 0 ? "inverted, real" : "upright, virtual"}, ${Math.abs(m) > 1 ? "enlarged" : "reduced"}).`, "m = −dᵢ/dₒ = hᵢ/hₒ. Negative = inverted (real). Positive = upright (virtual)."); });
  add("doppler", "4D", "Doppler effect", 3, 40, r => { const f = pick(r, range(300, 1000, 100)), vs = pick(r, range(10, 40, 10)), toward = r() < .5, fp = f * 340 / (toward ? 340 - vs : 340 + vs);
    return num(`An ambulance siren emits ${f} Hz and moves ${toward ? "toward" : "away from"} a stationary listener at ${vs} m/s. What frequency does the listener hear? (v_sound = 340 m/s)`, fp,
      [[f * 340 / (toward ? 340 + vs : 340 - vs), toward ? "An approaching source raises the frequency. Use (v − v_s) in the denominator." : "A receding source lowers the frequency. Use (v + v_s) in the denominator."], [f, "Relative motion changes the observed frequency."], [f * (340 + (toward ? vs : -vs)) / 340, "That's the formula for a moving observer, not a moving source."]], "Hz",
      `f' = f × v/(v ${toward ? "−" : "+"} v_s) = ${f} × 340/${toward ? 340 - vs : 340 + vs} ≈ ${fmt(fp)} Hz.`, "Doppler: f' = f (v ± v_obs)/(v ∓ v_src). Top signs apply when moving toward each other."); });
  add("power_lens", "4D", "Lens power", 2, 20, r => { const fcm = pick(r, [10, 20, 25, 40, 50, -20, -25, -50, 100, -100]);
    return num(`A lens has a focal length of ${fcm} cm. What is its power?`, 100 / fcm,
      [[fcm / 100, "Power = 1/f in meters, not f itself."], [1 / fcm, "Convert cm to m first."], [-100 / fcm, "The sign is flipped. Converging lenses (+f) have positive power."]], "D",
      `P = 1/f(m) = 1/${fmt(fcm / 100)} = ${fmt(100 / fcm)} diopters.`, "Power (diopters) = 1/f in meters. Converging is +, diverging is −. Lenses in contact add their powers."); });
  add("decay", "4E", "Nuclear decay", 3, 40, r => { const Z = pick(r, range(84, 94)), A = pick(r, range(210, 240, 2)), na = pick(r, [1, 2, 3]), nb = pick(r, [0, 1, 2]);
    const z2 = Z - 2 * na + nb, a2 = A - 4 * na, lab = (z, a) => `Z = ${z}, A = ${a}`;
    const o = [lab(z2, a2)], w = [`Each α: Z −2, A −4. Each β⁻: Z +1, A same. ${na} α and ${nb} β⁻: Z = ${Z} − ${2 * na} + ${nb} = ${z2}, A = ${A} − ${4 * na} = ${a2}.`];
    for (const [x, y] of [[lab(Z - 2 * na - nb, a2), "β⁻ decay raises Z by 1. It doesn't lower it."], [lab(z2, A - 2 * na), "Each α removes 4 mass units (2p + 2n), not 2."], [lab(Z - na + nb, A - 4 * na), "Each α removes 2 protons, not 1."], [lab(z2 + 1, a2), "Recount the β⁻ decays."], [lab(z2 - 1, a2), "Recount the β⁻ decays: each one adds a proton."], [lab(z2, a2 + 4), "Recount the α decays: each removes 4 mass units."], [lab(z2 + 2, a2 + 4), "One α decay too few."]]) if (o.length < 4 && !o.includes(x)) { o.push(x); w.push(y); }
    return txt(`A nucleus with Z = ${Z} and A = ${A} undergoes ${na} alpha decay${na > 1 ? "s" : ""} and ${nb} beta-minus decay${nb === 1 ? "" : "s"}. What is the product?`, o, w, "α: ⁴He out (Z−2, A−4). β⁻: n → p + e⁻ (Z+1). β⁺: p → n (Z−1). γ: no change."); });
  add("weakacid", "5A", "Weak acids", 3, 9, r => { const pKa = pick(r, [4, 5, 6]), C = pick(r, [1, .1, .01]), ph = (pKa - Math.log10(C)) / 2;
    return num(`What is the pH of a ${fmt(C)} M solution of a weak acid with Ka = 1 × 10⁻${SUP[String(pKa)]}? (Assume x is small.)`, +ph.toFixed(2),
      [[+(-Math.log10(C)).toFixed(2), "That treats it as a strong acid. Weak acids barely dissociate."], [pKa, "pH = pKa only in a buffer with equal acid and base."], [+(pKa - Math.log10(C)).toFixed(2), "Take the square root: [H⁺] = √(Ka·C), so divide by 2."]], "",
      `[H⁺] = √(Ka·C) = √(10⁻${SUP[String(pKa)]} × ${fmt(C)}), so pH = ½(pKa − log C) = ${ph.toFixed(2)}.`, "Weak acid: [H⁺] ≈ √(Ka·C). Valid when dissociation is under about 5%."); });
  add("ksp", "5A", "Solubility", 3, 8, r => { const [form, Ksp, s, f] = pick(r, [["AgCl (AB)", "1.0 × 10⁻¹⁰", 1e-5, "s = √Ksp"], ["BaSO₄ (AB)", "1.0 × 10⁻¹⁰", 1e-5, "s = √Ksp"], ["CaF₂ (AB₂)", "4.0 × 10⁻¹¹", 2.15e-4, "s = (Ksp/4)^(1/3)"], ["PbI₂ (AB₂)", "4.0 × 10⁻⁹", 1e-3, "s = (Ksp/4)^(1/3)"], ["Mg(OH)₂ (AB₂)", "4.0 × 10⁻¹²", 1e-4, "s = (Ksp/4)^(1/3)"]]);
    const ab2 = form.includes("AB₂");
    return num(`${form} has Ksp = ${Ksp}. What is its molar solubility in pure water?`, s,
      ab2 ? [[Math.sqrt(4 * s ** 3), "For AB₂, Ksp = s(2s)² = 4s³, not s²."], [Math.cbrt(4 * s ** 3), "Divide Ksp by 4 before taking the cube root."], [s * 2, "That's [B⁻], not the molar solubility."]] : [[s * s, "That's Ksp itself. Take the square root."], [s / 2, "For AB, Ksp = s², so s = √Ksp."], [Math.cbrt(s * s), "AB salts use a square root, not a cube root."]], "M",
      `${ab2 ? "Ksp = s(2s)² = 4s³" : "Ksp = s²"} → ${f} ≈ ${fmt(s)} M.`, "Write the dissolution, set up s with the coefficients, then solve. Common ions lower s."); });
  add("gk", "5E", "Free energy and K", 3, 9, r => { const n = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5, 6]), G = -5.7 * n;
    return num(`At 298 K, a reaction has K = 1 × 10${n < 0 ? "⁻" : ""}${String(Math.abs(n)).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")}. What is ΔG° approximately? (2.303RT ≈ 5.7 kJ/mol)`, +G.toFixed(1),
      [[+(-G).toFixed(1), "Sign error. K > 1 means ΔG° < 0."], [+(-5.7 * n * 2.303).toFixed(1), "5.7 kJ/mol already includes the 2.303 factor."], [n, "Multiply log K by −5.7 kJ/mol."]], "kJ/mol",
      `ΔG° = −2.303RT log K ≈ −5.7 × ${n} = ${G.toFixed(1)} kJ/mol.`, "ΔG° = −RT ln K. Each factor of 10 in K ≈ 5.7 kJ/mol at 25 °C."); });
  add("tcross", "5E", "Spontaneity", 3, 200, r => { const H = pick(r, range(10, 100, 10)), Sv = pick(r, range(50, 300, 25)), T = 1000 * H / Sv;
    return num(`A reaction has ΔH = +${H} kJ/mol and ΔS = +${Sv} J/(mol·K). Above what temperature is it spontaneous?`, T,
      [[H / Sv, "Convert kJ to J (×1000) before dividing."], [Sv / H, "Inverted. T = ΔH/ΔS."], [T - 273, "That converts to °C, but the question asks for kelvin."]], "K",
      `ΔG = 0 when T = ΔH/ΔS = ${H * 1000} J / ${Sv} J/K ≈ ${fmt(T)} K. Above this, the −TΔS term wins.`, "Crossover temperature: T = ΔH/ΔS (matching units). Applies when ΔH and ΔS have the same sign."); });
  add("halfk", "5E", "First-order kinetics", 2, 30, r => { const k = pick(r, [.001, .002, .005, .01, .02, .05, .1, .2, .5, .693]), u = pick(r, ["s⁻¹", "min⁻¹", "h⁻¹"]);
    return num(`A first-order reaction has rate constant k = ${k} ${u}. What is its half-life?`, .693 / k,
      [[1 / k, "Use ln 2 / k, not 1/k."], [k / .693, "Inverted."], [.693 * k, "Divide by k. Don't multiply."]], u.replace("⁻¹", ""),
      `t½ = ln 2 / k = 0.693 / ${k} ≈ ${fmt(.693 / k)} ${u.replace("⁻¹", "")}.`, "First-order t½ = 0.693/k, independent of concentration."); });
  const BY = Object.fromEntries(T.map(t => [t.id, t]));
  function make(id, seed){
    const t = BY[id]; if (!t) return null;
    const out = t.f(rng(seed | 0));
    while (out.o.length < 4) { out.o.push("None of these"); out.w.push("One of the other answers is correct."); }
    let g; try { const f = window.GDIAG && window.GDIAG[id]; g = f ? f(out.q) : undefined; } catch (e) { g = undefined; }
    return {id:`g:${id}:${seed}`, s:"chem", gen:true, d:t.d, c:t.c, t:t.t, q:out.q, o:out.o, a:0, w:out.w, k:out.k, g};
  }
  function fromId(gid){ const [, id, seed] = gid.split(":"); return make(id, +seed); }
  function sample(n, opt = {}){
    const ts = T.filter(t => (!opt.d || t.d === opt.d) && (!opt.c || t.c === opt.c));
    if (!ts.length) return [];
    const out = []; for (let i = 0; i < n; i++) { const t = ts[Math.floor(Math.random() * ts.length)]; out.push(make(t.id, 1 + Math.floor(Math.random() * 2e9))); }
    return out;
  }
  const variants = T.reduce((a, t) => a + t.n, 0);
  return {T, make, fromId, sample, variants, count:(opt = {}) => T.filter(t => (!opt.d || t.d === opt.d) && (!opt.c || t.c === opt.c)).reduce((a, t) => a + t.n, 0)};
})();
