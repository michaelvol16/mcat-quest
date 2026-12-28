/* MCAT Quest: figures for answer explanations.
   Shown only after answering, so these may reveal the answer.
   1) A solved copy of the question's own diagram (the "?" filled in, parts named).
   2) Otherwise a concept figure from window.CONCEPTS (ex-bio.js, ex-chem.js, ex-psy.js),
      matched on the stem, the correct answer and the takeaway, never the wrong options. */
window.CONCEPTS = window.CONCEPTS || [];
window.SOLFIG = (() => {
  const NAMED = {eye:1, heart:1, bone:1, nephron:1, skin:1};
  const SOLMAP = { // explicit solved versions where one "?" fill is not enough
    "According to Maslow": {k:"maslow", levels:["self-actualization", "esteem", "love/belonging", "safety", "physiological"]},
    "In Maslow's hierarchy": {k:"maslow", levels:["self-actualization", "esteem", "love/belonging", "safety", "physiological"]},
    "The blind spot exists because": {k:"eye", names:true, blind:true},
    "To recover a phenol (pKa ~10)": {k:"funnel", top:"ether layer", bottom:"aq. NaOH layer"}
  };
  function strings(o, out = []){ if (typeof o === "string") out.push(o); else if (Array.isArray(o)) o.forEach(x => strings(x, out)); else if (o && typeof o === "object") for (const k in o) if (k !== "k") strings(o[k], out); return out; }
  function fill(o, ans){ if (typeof o === "string") return o.includes("?") ? (o.trim() === "?" ? ans : o.replace(/\?+/, ans)) : o; if (Array.isArray(o)) return o.map(x => fill(x, ans)); if (o && typeof o === "object" && typeof o !== "function") { const r = {}; for (const k in o) r[k] = typeof o[k] === "function" ? o[k] : fill(o[k], ans); return r; } return o; }
  const SUB = {"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9","⁺":"+","⁻":"-","−":"-","–":"-","’":"'"};
  const norm = t => String(t || "").replace(/[₀-₉⁺⁻−–’]/g, c => SUB[c]).toLowerCase();
  // generic words: alone they are not enough to pick a figure
  const WEAK = /^(lipids?|cleavage|insertion|deletion|digest\w*|stomach|villi|translation|transcription|ribosom\w*|codons?|phagocyt\w*|vaccin\w*|immunity|liver|hepat\w*|cancer|glycogen\w*|starv\w*|aspartate|glutamate|lysine|glycine|ph|catalys\w*|nucleotides?|hypothalam\w*|stem cells?|muscle contraction|skeletal muscle|cardiac muscle|smooth muscle|refractory|vitamin d|eukaryot\w*|prokaryot\w*|endoplasmic|kinase|phosphatase|rna polymerase|flagell\w*|cilia|arteri\w*|alveol\w*|glycolysis|sympathetic|platelets?|neutrophils?|lymphocytes?|red blood cells?|capsid|enveloped|menstrual|stem cell|antibod\w*|insulin|disorder|attitude|identity|motivation|reliab\w*|recall|recognition|consistency|power|framing|insight|survey|culture|values|norms?|socialization|interference|decay|emotion|stress\w*|cones?|rods?|frequency|alcohol|equilibrium|organelle|acetylat\w*|histone|chromatin|segregation|inequality|poverty|meditation|consciousness|pain|smell|taste|eating|hunger|neurotransmitter|dopamine|serotonin|gaba|glutamate|acetylcholine|thalamus|prefrontal|frontal lobe|temporal lobe|parietal|medulla|brainstem|cerebellum|limbic|amygdala|hippocamp\w*)$/;
  function concept(q, ans){
    const parts = [[norm(ans), 2], [norm(q.q), 1], [norm(q.k), 1]]; let best = null, bs = 0;
    for (const c of window.CONCEPTS) { if (c.s && !(Array.isArray(c.s) ? c.s : [c.s]).includes(q.s)) continue;
      const rx = new RegExp(c.re.source, "g" + c.re.flags.replace("g", "")); let sc = 0;
      for (const [t, w] of parts) { const m = t.match(rx); if (m) m.forEach(h => sc += w * (WEAK.test(h.trim()) ? .4 : 1)); }
      if (sc > bs + 1e-9) { bs = sc; best = c; } }
    concept.last = {c:best, sc:bs};
    return bs >= 1 ? best : null;
  }
  window.__exConcept = (q, ans) => { concept(q, ans); return concept.last; };
  // hand-checked fixes: [start of question, start of the concept caption to use, or null for no concept figure]
  const OVR = [
    ["A eukaryotic enhancer can increase", null], ["IP₃ produced by phospholipase C", null], ["Cytosolic NADH yields fewer ATP", "Electrons flow to O2"], ["Which amino acids are purely ketogenic", null],
    ["Proteins imported into mitochondria", null], ["Which antibody class is the main one", "B cells make antibodies"], ["Which tissue relies almost entirely on glucose", null], ["Which hormone stimulates red blood cell", null],
    ["An allergic reaction involves", "B cells make antibodies"], ["Smooth muscle contraction is triggered", "Cardiac muscle is striated"], ["The yolk sac in human embryos", null], ["The three stages of labor", null],
    ["The alimentary canal refers", "Carbs start in the mouth"], ["Which is NOT a function of the liver", "The liver handles"], ["A drug blocks the Na⁺-K⁺-2Cl⁻", "Filtration at the glomerulus"],
    ["Constricting the efferent arteriole", "Filtration at the glomerulus"], ["Penicillin selectively harms", "Gram-positive"], ["The attachment point of a muscle", null],
    ["An ambulance siren approaches", "Moving closer means"], ["Adding a catalyst to a reaction at equilibrium", "A system at equilibrium shifts"], ["In the carbonate ion", "Formal charge ="],
    ["To separate an amine from a neutral", "Charged forms go into"], ["HBr adds to propene", null], ["Which is the strongest acid?", null], ["AgCl dissolves in aqueous ammonia", null],
    ["An –OH group on a benzene ring", null], ["Which alcohol does not oxidize", "PCC stops at the aldehyde"], ["The Heisenberg uncertainty", null], ["Which atom is paramagnetic", "n sets shell"],
    ["The shape of an s orbital", "n sets shell"], ["How much heat raises 100 g of water", "Temperature stays flat"], ["A wire is stretched to twice", "R = ρL/A"], ["According to Faraday's law", null],
    ["A current of 2 A runs for 965 s", "AN OX, RED CAT"], ["Total cross-sectional area is largest", "Flow rate Q = Av"], ["Oscillation amplitude gradually", null], ["Gamma emission changes a nucleus", "Alpha drops mass"],
    ["Which amino acid contains sulfur", "Know which side chains"], ["In cation-exchange chromatography", "Pick the method by"], ["Sublimation can purify", null], ["A compound melts over a broad range", "Impurities lower and broaden"],
    ["NaBH₄ reduces a ketone but leaves an ester", "PCC stops at the aldehyde"], ["2Na + Cl₂ → 2NaCl", null], ["One hertz is equal", null], ["Which functional group is least reactive", null],
    ["According to kinetic molecular theory", "Real gases deviate"],
    ["A white shirt looks white", null], ["A trait with high heritability", null], ["An immigrant adopts the host", null], ["Comparing yourself to someone doing worse", null],
    ["Durkheim's organic solidarity", "Functionalism: parts"], ["The study of population size", "Death rates fall first"], ["The Davis-Moore thesis", "Functionalism: parts"],
    ["Which is a social determinant of health", "Institutional discrimination"], ["Bem's gender schema", null], ["Which is an agent of socialization", null], ["A society's material culture", null],
    ["Higher rates of chronic disease", "Institutional discrimination"], ["The brain's ability to form new connections", null], ["After staring at a waterfall", null],
    ["Phineas Gage", "Amygdala for fear"], ["Under stress, people (often women)", "Selye's GAS"], ["Friends spending time with you", null], ["Lending money to a friend", null],
    ["Emotional exhaustion and detachment", "Selye's GAS"], ["A group of people who share a common identity", "Role strain is"], ["A child describing herself", "Self-concept is who"],
    ["Parents who demand strict obedience", null], ["Preferring another culture's products", null], ["Understanding that others have beliefs", null], ["An organization people join for pay", null],
    ["A government in which power passes", "Weber's three types"], ["Activity theory says older adults", null], ["Globalization refers", "Push factors drive"],
    ["Weber said social stratification", "Intergenerational mobility"], ["A semilog graph", null], ["Crowd members imitating", "Social movements are"], ["An infant turning its head", null],
    ["Dementia with visual hallucinations", null], ["Early warning signs before the full onset", "Positive symptoms add"], ["Watson's 'Little Albert'", "Pair a neutral stimulus"], ["Learning the norms of a new job", null], ["Ethnicity differs from race", null], ["Work is zero when", "Power is energy per time"], ["Which ion is largest", null], ["An ideal pulley system lets you lift", "Power is energy per time"], ["For an exothermic reaction, raising the temperature", "A system at equilibrium shifts"], ["Which quantity is a scalar", null], ["A mass on a spring with mass 4 times", null]
  ];
  return function(q){
    if (!q || q.s === "cars" || !window.DIAG) return null;
    const ans = String(q.o[q.a != null ? q.a : 0] || "");
    if (q.ge) return {g:q.ge, h:"Solved", cap:q.gec || ""};
    if (q.g) {
      for (const k in SOLMAP) if (q.q.startsWith(k)) return {g:SOLMAP[k], h:"Solved"};
      if (NAMED[q.g.k]) { const cc = concept(q, ans); if (cc && concept.last.sc >= 2 && cc.g.k !== q.g.k) return {g:cc.g, h:"Concept", cap:cc.cap}; return {g:Object.assign({}, q.g, {names:true}), h:"Labeled"}; }
      const qs = strings(q.g).filter(s => s.includes("?"));
      if (qs.length === 1 && ans.length <= 24) return {g:fill(q.g, ans), h:"Solved"};
    }
    let c, o = OVR.find(([p]) => q.q.startsWith(p));
    if (o) c = o[1] ? window.CONCEPTS.find(x => x.cap.startsWith(o[1])) : null; else c = concept(q, ans);
    if (c) return {g:c.g, h:"Concept", cap:c.cap || ""};
    if (q.g && ans.length <= 22 && /\d/.test(ans)) { const base = q.g.k === "projectile" && /how far|horizontal distance|range/i.test(q.q) ? Object.assign({}, q.g, {xlab:"x = " + ans}) : q.g; return {g:{k:"tag", base, ans:ans}, h:"Solved"}; }
    return null;
  };
})();
