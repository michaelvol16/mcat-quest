/* MCAT Quest: offline MCAT practice RPG. All progress is stored on this device (localStorage). */
(() => {
const app = document.getElementById("app");
const LET = "ABCD";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOne = a => a[Math.random() * a.length | 0];

/* ---------------- Content ---------------- */
const SEC = {
  chem:{name:"Chem/Phys",world:"Reactor Peaks",c:"#ff8a3d",grad:"linear-gradient(160deg,#ffc27a,#ff7a3d)",blurb:"General chem, orgo and physics",
    stages:["General Chemistry","Organic Chemistry","Mechanics & Fluids","Circuits, Waves & Light","Boss: The Reactor Core"],
    foes:["Proton Imp","Carbocation Crab","Momentum Mule","Volt Viper","The Reactor Core"]},
  cars:{name:"CARS",world:"Library Ruins",c:"#4fb3ff",grad:"linear-gradient(160deg,#9ad6ff,#4f9dff)",blurb:"Read the passage, then battle its questions",
    stages:["Hall of Echoes","Reading Room","Archive Vault","Scriptorium","Map Room","Boss: The Grand Library"],
    foes:["Varnish Wisp","Queue Specter","Boredom Blob","Improv Imp","Gift Goblin","The Cartographer"]},
  bio:{name:"Bio/Biochem",world:"Cell Jungle",c:"#3ddc84",grad:"linear-gradient(160deg,#9cf0b8,#2fbf71)",blurb:"Biochem, genetics, cells and organ systems",
    stages:["Enzymes & Metabolism","Molecular Bio & Genetics","Cells & Microbes","Organ Systems","Boss: The Mito Titan"],
    foes:["Enzyme Ent","Codon Cobra","Microbe Mob","Organ Ogre","The Mito Titan"]},
  psy:{name:"Psych/Soc",world:"Mind Maze",c:"#b48cff",grad:"linear-gradient(160deg,#d9c4ff,#9b6bff)",blurb:"Behavior, cognition, society and methods",
    stages:["Brain & Senses","Learning & Memory","Self, Emotion & Disorders","Social Behavior","Boss: The Society Sphinx"],
    foes:["Neuron Gremlin","Memory Moth","Mood Golem","Crowd Hydra","The Society Sphinx"]}
};
const ORDER = ["chem","cars","bio","psy"];
const QB = window.QB || [], PASS = window.PASSAGES || {};
const cnt = {};
QB.forEach(q => { if (!q.id) { cnt[q.s] = (cnt[q.s] || 0) + 1; q.id = q.s + cnt[q.s]; } if (q.a == null) q.a = 0; });
/* Difficulty and AAMC tags for the original campaign questions (later banks carry their own) */
const ORIG_C = {bio:"1A 1D 1D 1D 1A 1D 1B 1C 1B 1B 1C 1B 2A 2A 2B 2C 2B 2A 3B 3A 3B 3B 3B 3B 1A 1D 1C 1D 1A 3A", chem:"5E 4E 4B 5A 5B 4C 5D 5D 4D 5D 5D 5C 4A 4A 4B 4B 4A 4B 4C 4C 4D 4D 4D 4C 5A 5E 5E 5E 5A 4C", psy:"6A 6B 6A 7A 6A 6A 7C 7C 7C 6B 6B 6B 6C 8A 7A 6C 7A 8A 8B 8C 7B 7B 7A 7B 10A 9A 9B RM 10A 8C"};
const CARS_SKILL = t => /Main idea|Detail|Vocabulary|Tone/.test(t) ? "FC" : /Application|Strengthen/.test(t) ? "RB" : "RW";
QB.forEach(q => {
  if (q.d == null) q.d = q.s === "cars" ? ({FC:1, RW:2, RB:3}[CARS_SKILL(q.t)] + (q.st === 6 ? 1 : 0) > 3 ? 3 : {FC:1, RW:2, RB:3}[CARS_SKILL(q.t)] + (q.st === 6 ? 1 : 0)) : (q.st <= 2 ? 1 : q.st <= 4 ? 2 : 3);
  if (q.c == null) q.c = q.s === "cars" ? CARS_SKILL(q.t) : (ORIG_C[q.s] || "").split(" ")[+q.id.replace(/\D/g, "") - 1];
});
const BYID = Object.fromEntries(QB.map(q => [q.id, q]));
const GEN = window.GEN || {sample:() => [], fromId:() => null, variants:0, count:() => 0};
const getQ = id => BYID[id] || (String(id).startsWith("g:") ? GEN.fromId(id) : null);
const CAT = {"1A":"Proteins & amino acids","1B":"Gene to protein","1C":"Heredity & genetic diversity","1D":"Bioenergetics & metabolism","2A":"Cells & tissues","2B":"Prokaryotes & viruses","2C":"Cell division & development","3A":"Nervous & endocrine systems","3B":"Organ systems",
  "4A":"Motion, forces, work & energy","4B":"Fluids & gases","4C":"Electrochemistry & circuits","4D":"Light & sound","4E":"Atoms, nuclear & electrons","5A":"Water, solutions & acids","5B":"Molecules & intermolecular forces","5C":"Separations & purification","5D":"Biological molecules & reactivity","5E":"Thermodynamics & kinetics",
  "6A":"Sensing the environment","6B":"Making sense of the environment","6C":"Responding to the world","7A":"Individual influences on behavior","7B":"Social processes & behavior","7C":"Attitude & behavior change","8A":"Self-identity","8B":"Social thinking","8C":"Social interactions","9A":"Social structure","9B":"Demographics & change","10A":"Social inequality","RM":"Research methods & data",
  "FC":"Foundations of Comprehension","RW":"Reasoning Within the Text","RB":"Reasoning Beyond the Text"};
const SEC_CATS = {bio:["1A","1B","1C","1D","2A","2B","2C","3A","3B"], chem:["4A","4B","4C","4D","4E","5A","5B","5C","5D","5E"], psy:["6A","6B","6C","7A","7B","7C","8A","8B","8C","9A","9B","10A","RM"], cars:["FC","RW","RB"]};
const DIFF = {1:"Easy", 2:"Medium", 3:"Hard"};
const tagsHTML = q => `<span class="dpill d${q.d}">${DIFF[q.d] || "Mixed"}</span><span class="cpill" title="${esc(CAT[q.c] || "")}">${esc(q.c || "")} · ${esc(CAT[q.c] || q.t)}</span>`;
const metaHTML = (q, right = "") => `<div class="qmeta"><span class="tags">${tagsHTML(q)}</span><span>${right}</span></div><div class="topic">${SEC[q.s].name} · ${esc(q.t)}${q.gen ? " · generated" : ""}</div>`;
const dOK = q => S.diff === "mix" || q.d === +S.diff;
function sciencePool(sec, nGen = 60){
  const secs = sec === "all" ? ["chem","bio","psy"] : [sec];
  const bank = fresh(QB.filter(q => secs.includes(q.s) && dOK(q)), 9999);
  const gen = secs.includes("chem") ? GEN.sample(nGen, S.diff === "mix" ? {} : {d:+S.diff}) : [];
  const out = []; let gi = 0;
  bank.forEach((q, i) => { out.push(q); if (gen.length && i % 3 === 2 && gi < gen.length) out.push(gen[gi++]); });
  while (gi < gen.length && out.length < 40) out.push(gen[gi++]);
  return out;
}
const diffChips = () => `<div class="chips">${[["mix","Mixed"],["1","Easy"],["2","Medium"],["3","Hard"]].map(([k, l]) => `<button class="chip diffc d${k}" data-diff="${k}" aria-pressed="${String(S.diff) === k}">${l}</button>`).join("")}</div>`;
const nStages = s => SEC[s].stages.length;

/* ---------------- Save data ---------------- */
const KEY = "mcatquest.v1";
const DEF = {name:"Michael",xp:0,coins:0,color:"teal",hat:"band",skin:0,owned:{colors:["teal"],hats:["none","band"]},stages:{},stats:{},seen:{},missed:[],best:{rapid:0,parkour:0},badges:[],sound:true,music:true,streak:{last:"",days:0},maxCombo:0,reviewCleared:0,items:{fifty:1,hint:1,shield:1,potion:1}};
let S = load();
S.best = Object.assign({rapid:0, parkour:0, rush:0, dx:0, hunt:{}, match:{}}, S.best); S.daily = S.daily || {};
S.perks = S.perks || {dj:false}; S.diff = S.diff || "mix"; S.cstats = S.cstats || {}; S.codex = S.codex || Object.keys(S.seen).filter(id => S.seen[id].c > 0);
function load(){ try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) return Object.assign(JSON.parse(JSON.stringify(DEF)), d); } catch(e){} return JSON.parse(JSON.stringify(DEF)); }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }

/* ---------------- Levels, badges, shop ---------------- */
const lvlOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
const xpFor = l => 40 * (l - 1) ** 2;
const TITLES = [[1,"Pre-Med Rookie"],[3,"Lab Apprentice"],[5,"Ward Runner"],[7,"Resident of Reason"],[9,"Attending Ace"],[12,"MCAT Legend"]];
const titleOf = l => TITLES.filter(t => l >= t[0]).pop()[1];
const BADGES = [
  {id:"first",n:"First Blood",d:"Get your first answer right",c:"#ff6b4a"},
  {id:"combo5",n:"On Fire",d:"Hit a 5-answer combo",c:"#ff8a3d"},
  {id:"combo10",n:"Unstoppable",d:"Hit a 10-answer combo",c:"#ff5a5f"},
  {id:"perfect",n:"Flawless",d:"3 stars on any stage",c:"#ffc845"},
  {id:"w_chem",n:"Reactor Tamer",d:"Clear Reactor Peaks",c:"#ff8a3d"},
  {id:"w_cars",n:"Lorekeeper",d:"Clear Library Ruins",c:"#4fb3ff"},
  {id:"w_bio",n:"Jungle Medic",d:"Clear Cell Jungle",c:"#3ddc84"},
  {id:"w_psy",n:"Mind Reader",d:"Clear Mind Maze",c:"#b48cff"},
  {id:"rapid",n:"Speed Demon",d:"Score 1500+ in Rapid Fire",c:"#ffc845"},
  {id:"parkour",n:"Free Runner",d:"Land 5 of 5 in a Parkour run",c:"#4fb3ff"},
  {id:"review",n:"Weak Spot Slayer",d:"Fix 10 missed questions",c:"#3ddc84"},
  {id:"streak3",n:"Habit Forming",d:"Play 3 days in a row",c:"#ff6b4a"},
  {id:"lvl5",n:"Ward Runner",d:"Reach level 5",c:"#b48cff"},
  {id:"all",n:"MCAT Legend",d:"Clear all four worlds",c:"#ffc845"},
  {id:"daily",n:"Daily Devotee",d:"Finish 5 Daily Challenges",c:"#4fb3ff"},
  {id:"rush",n:"Boss Slayer",d:"Clear Boss Rush",c:"#ff5a5f"},
  {id:"detective",n:"Master Diagnostician",d:"Score 1000+ in Diagnose the Patient",c:"#3ddc84"},
  {id:"hunter",n:"Treasure Hunter",d:"Find all 9 gems in a passage",c:"#ffc845"},
  {id:"matcher",n:"Quick Matcher",d:"Finish Match Blitz with 25+ seconds left",c:"#b48cff"},
  {id:"collector",n:"Card Collector",d:"Unlock 60 Codex cards",c:"#4fb3ff"},
  {id:"codexall",n:"Walking Textbook",d:"Unlock every Codex card",c:"#ffc845"}
];
const COLORS = {teal:["#1fa39a",0],coral:["#ff6b4a",50],gold:["#f2b632",80],violet:["#8a63e8",100],sky:["#3f9fe8",120],night:["#2b3445",150]};
const HATS = {none:["No hat",0],band:["Headband",0],cap:["Surgical cap",60],beret:["Beret",90],steth:["Stethoscope",120],crown:["Crown",250]};
const SKINS = ["#f3cfa8","#d9a273","#a86b45","#6e4128"];

/* ---------------- Sound ---------------- */
let AC;
/* iPhone: "ambient" audio mixes with other apps, follows the silent switch, and does not show a Now Playing / Dynamic Island card */
function audioInit(){
  try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch(e){}
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== "running") AC.resume(); } catch(e){}
}
function sfx(t){
  if (!S.sound) return;
  try {
    audioInit();
    const seq = {ok:[[660,.07],[990,.11]],bad:[[220,.12],[150,.18]],win:[[523,.1],[659,.1],[784,.1],[1046,.25]],tap:[[520,.03]],lvl:[[392,.08],[523,.08],[659,.08],[784,.08],[1046,.3]],jump:[[480,.05]],coin:[[988,.05],[1319,.09]],crit:[[660,.05],[880,.05],[1320,.12]],ko:[[300,.08],[200,.08],[120,.2]],rage:[[110,.2],[104,.2],[98,.4]],heal:[[523,.07],[659,.07],[784,.07],[1046,.12]],shield:[[392,.06],[784,.12]],block:[[880,.05],[440,.1]],charge:[[262,.06],[330,.06],[392,.06],[523,.06],[659,.06],[784,.15]],strike:[[1046,.05],[784,.05],[1318,.2]],lose:[[392,.15],[330,.15],[262,.3]]}[t] || [];
    let tt = AC.currentTime;
    seq.forEach(([f,d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = t === "bad" || t === "lose" || t === "rage" ? "sawtooth" : t === "ko" ? "triangle" : "square"; o.frequency.value = f; g.gain.setValueAtTime(.05, tt); g.gain.exponentialRampToValueAtTime(.001, tt + d); o.connect(g); g.connect(AC.destination); o.start(tt); o.stop(tt + d + .02); tt += d * .9; });
  } catch(e){}
}

/* ---------------- Toasts ---------------- */
const toastQ = [];
function toast(msg){ toastQ.push(msg); if (toastQ.length === 1) nextToast(); }
function nextToast(){ if (!toastQ.length) return; const el = document.createElement("div"); el.className = "toast"; el.textContent = toastQ[0]; document.body.appendChild(el); setTimeout(() => { el.remove(); toastQ.shift(); nextToast(); }, 2200); }

/* ---------------- Progress helpers ---------------- */
const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
function touchStreak(){
  const t = today(); if (S.streak.last === t) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const ys = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
  S.streak.days = S.streak.last === ys ? S.streak.days + 1 : 1; S.streak.last = t;
  if (S.streak.days >= 3) award("streak3");
}
function award(id){ if (S.badges.includes(id)) return; S.badges.push(id); const b = BADGES.find(x => x.id === id); toast("Badge unlocked: " + b.n); sfx("win"); confetti(60); save(); }
function addXP(n){
  const before = lvlOf(S.xp); S.xp += n; const after = lvlOf(S.xp);
  if (after > before) { toast("Level up! Level " + after + ": " + titleOf(after)); sfx("lvl"); confetti(160); }
  if (after >= 5) award("lvl5");
}
let QSHOW = {id:null, t:0, help:false};
function record(q, ok, mode, pick){
  touchStreak();
  if (!S.log) S.log = [];
  const ms = QSHOW.id === q.id && QSHOW.t ? Date.now() - QSHOW.t : 0, k = window.CRS ? CRS.courseOf(q) : null;
  S.log.push({i:q.id, s:q.s, c:q.c || null, k, ok:ok ? 1 : 0, ms, h:QSHOW.id === q.id && QSHOW.help ? 1 : 0, p:pick == null ? null : pick, t:Date.now(), cf:QSHOW.id === q.id && QSHOW.conf != null ? QSHOW.conf : null});
  if (S.log.length > 3000) S.log.splice(0, S.log.length - 3000);
  const st = S.stats[q.s] || (S.stats[q.s] = {n:0,c:0}); st.n++; if (ok) st.c++;
  const sn = S.seen[q.id] || (S.seen[q.id] = {n:0,c:0}); sn.n++; if (ok) sn.c++;
  if (q.c) { const cs = S.cstats[q.c] || (S.cstats[q.c] = {n:0,c:0}); cs.n++; if (ok) cs.c++; }
  const i = S.missed.indexOf(q.id);
  if (!ok && i < 0) S.missed.push(q.id);
  if (ok && i >= 0) { S.missed.splice(i, 1); if (mode === "review") { S.reviewCleared++; if (S.reviewCleared >= 10) award("review"); } }
  if (ok) award("first");
  if (ok && q.id && !q.gen && !q.sp && !S.codex.includes(q.id)) { S.codex.push(q.id); codexChip(q); if (S.codex.length >= 60) award("collector"); if (S.codex.length >= QB.length) award("codexall"); }
  save();
}
const stageKey = (s, st) => s + "-" + st;
const unlocked = (s, st) => st === 1 || !!(S.stages[stageKey(s, st - 1)] || {}).done;
const worldDone = s => SEC[s].stages.every((_, i) => (S.stages[stageKey(s, i + 1)] || {}).done);
const worldStars = s => SEC[s].stages.reduce((a, _, i) => a + ((S.stages[stageKey(s, i + 1)] || {}).stars || 0), 0);
const acc = s => { const t = s ? (S.stats[s] || {n:0,c:0}) : Object.values(S.stats).reduce((a, b) => ({n:a.n + b.n, c:a.c + b.c}), {n:0,c:0}); return t.n ? Math.round(100 * t.c / t.n) : null; };

/* ---------------- Art (inline SVG, realistic cartoon style) ---------------- */
let _gid = 0;
function mixHex(h, t, a){ const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(h), B = p(t); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * a).toString(16).padStart(2, "0")).join(""); }
function heroSVG(opt = {}){
  const col = COLORS[opt.color || S.color][0], skin = SKINS[opt.skin ?? S.skin], hat = opt.hat || S.hat, id = "h" + (++_gid);
  const cl = mixHex(col, "#ffffff", .28), cd = mixHex(col, "#000000", .38), sl = mixHex(skin, "#ffffff", .25), sd = mixHex(skin, "#5a2a10", .32);
  const dark = skin === SKINS[2] || skin === SKINS[3], hair = dark ? "#1a1210" : "#3b2416", hl = mixHex(hair, "#ffffff", .25);
  const hats = {
    none:"",
    band:`<path d="M28 20.5 Q40 15.5 52 20.5 L52.3 24 Q40 19 27.8 24Z" fill="#e8543a"/><path d="M28 21 Q40 16.5 52 21" stroke="#ff9a85" stroke-width=".8" fill="none"/><path d="M52 22 Q58 21 61 26 Q57 25 52.5 24.5Z M52 22.5 Q57 25 58 31 Q55 28 52.3 24Z" fill="#c63d26"/>`,
    cap:`<path d="M27 23 Q25.5 8.5 40 8 Q54.5 8.5 53 23 Q47 18.5 40 18.5 Q33 18.5 27 23Z" fill="url(#cl${id})"/><path d="M27 23 Q33 18.5 40 18.5 Q47 18.5 53 23 L53.2 21 Q47 16.6 40 16.6 Q33 16.6 26.8 21Z" fill="${cd}"/><path d="M31 12.5 Q37 9.5 45 10.5" stroke="#ffffff50" stroke-width="1.2" fill="none" stroke-linecap="round"/><g fill="#ffffff30"><circle cx="34" cy="14" r=".9"/><circle cx="40" cy="12.2" r=".9"/><circle cx="46" cy="14" r=".9"/><circle cx="37" cy="16" r=".7"/><circle cx="43" cy="16" r=".7"/></g><path d="M52.8 20 Q57 21 58.5 25.5 M52.8 20.5 Q56 23.5 56 28" stroke="${cd}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    beret:`<path d="M25 17 Q24 7 38 6.5 Q54 6 56 14 Q55 18 49 17.5 Q38 15 28 19 Q25 19.5 25 17Z" fill="url(#br${id})"/><path d="M27 18.5 Q38 14.5 50 17" stroke="#7a1a12" stroke-width="1.4" fill="none"/><path d="M40 6.6 L41 3.6" stroke="#8e2218" stroke-width="1.6" stroke-linecap="round"/><path d="M30 10 Q36 7.5 44 8" stroke="#ffffff40" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    steth:`<path d="M31.5 43 Q29 55 33 61 Q37 66 40 66 Q43 66 47 61 Q51 55 48.5 43" fill="none" stroke="#2b3238" stroke-width="2"/><path d="M31.5 43 Q29 55 33 61" fill="none" stroke="#5d6a72" stroke-width=".7"/><circle cx="40" cy="67" r="3.6" fill="url(#st${id})" stroke="#5d6a72" stroke-width="1"/><circle cx="40" cy="67" r="1.5" fill="#e9eef1"/><circle cx="31.5" cy="43.5" r="1.3" fill="#c9d2d6"/><circle cx="48.5" cy="43.5" r="1.3" fill="#c9d2d6"/>`,
    crown:`<path d="M28 15 L29.5 4 L35 10 L40 2 L45 10 L50.5 4 L52 15 Q40 12.5 28 15Z" fill="url(#gold${id})" stroke="#8a6410" stroke-width=".8"/><path d="M29 13.6 Q40 11.4 51 13.6" stroke="#fff5" stroke-width=".9" fill="none"/><circle cx="40" cy="9.5" r="1.6" fill="#e23b4a"/><circle cx="33" cy="12" r="1" fill="#4fb3ff"/><circle cx="47" cy="12" r="1" fill="#3ddc84"/>`
  };
  return `<svg viewBox="0 0 80 100" aria-hidden="true"><defs>
  <linearGradient id="cl${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cl}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${cd}"/></linearGradient>
  <radialGradient id="sk${id}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${sl}"/><stop offset=".6" stop-color="${skin}"/><stop offset="1" stop-color="${sd}"/></radialGradient>
  <linearGradient id="jn${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a5578"/><stop offset="1" stop-color="#1e2d44"/></linearGradient>
  <linearGradient id="gold${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#d49a1c"/></linearGradient>
  <linearGradient id="br${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0503e"/><stop offset="1" stop-color="#8e2218"/></linearGradient>
  <radialGradient id="st${id}" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9aa5ab"/></radialGradient></defs>
  <ellipse cx="40" cy="96" rx="20" ry="3.4" fill="#0005"/>
  <path d="M29.5 72 L38.5 72 L38 90 L30.5 90Z" fill="url(#jn${id})"/><path d="M41.5 72 L50.5 72 L49.5 90 L42 90Z" fill="url(#jn${id})"/>
  <path d="M34 76 L34.5 88 M46 76 L45.7 88" stroke="#ffffff22" stroke-width="1"/>
  <path d="M29 89 L38.5 89 Q40 92 39.5 94.5 L26.5 94.5 Q25.5 91 29 89Z" fill="#f4f6f7"/><path d="M26.4 93.2 L39.6 93.2 L39.5 95 L26.5 95Z" fill="#9aa5ab"/>
  <path d="M41.5 89 L51 89 Q54.5 91 53.5 94.5 L40.5 94.5 Q40 92 41.5 89Z" fill="#f4f6f7"/><path d="M40.4 93.2 L53.6 93.2 L53.5 95 L40.5 95Z" fill="#9aa5ab"/>
  <path d="M23 49 Q23 43.5 30 42.5 L50 42.5 Q57 43.5 57 49 L56.5 73 Q40 76.5 23.5 73Z" fill="url(#cl${id})"/>
  <path d="M31 42.5 Q40 50 49 42.5 Q45 47.5 40 47.5 Q35 47.5 31 42.5Z" fill="${cd}"/>
  <path d="M37.5 47 L36.8 55 M42.5 47 L43.2 55" stroke="#f4f6f7" stroke-width="1" stroke-linecap="round"/>
  <path d="M30 62 L50 62 L48.5 69 L31.5 69Z" fill="#00000022"/><path d="M24 70 Q40 73.5 56 70" stroke="#00000030" stroke-width="2" fill="none"/>
  <path d="M23.5 45.5 Q17 47 16 54 L14.8 66 L21 66.5 L22.5 55Z" fill="url(#cl${id})"/><path d="M56.5 45.5 Q63 47 64 54 L65.2 66 L59 66.5 L57.5 55Z" fill="url(#cl${id})"/>
  <path d="M14.6 65.5 L21.2 66 L21 68 L14.5 67.5Z M65.4 65.5 L58.8 66 L59 68 L65.5 67.5Z" fill="${cd}"/>
  <ellipse cx="17.8" cy="70.5" rx="3.6" ry="4.2" fill="url(#sk${id})"/><ellipse cx="62.2" cy="70.5" rx="3.6" ry="4.2" fill="url(#sk${id})"/>
  <path d="M36 36 L44 36 L44.5 44 Q40 46 35.5 44Z" fill="${sd}"/>
  <ellipse cx="27.6" cy="27.5" rx="2.4" ry="3.4" fill="${skin}"/><ellipse cx="52.4" cy="27.5" rx="2.4" ry="3.4" fill="${skin}"/>
  <path d="M28 22 Q28 12 40 12 Q52 12 52 22 L51.5 30 Q50.5 38 44 40.5 Q40 42 36 40.5 Q29.5 38 28.5 30Z" fill="url(#sk${id})"/>
  <path d="M27.5 24 Q26 13 33 10.5 Q40 7 47.5 10 Q54 13 52.5 24 Q51 18 47 16.5 Q44 19 37 18.5 Q32 18 29.5 20 Q28 22 27.5 24Z" fill="${hair}"/>
  <path d="M33 12.5 Q38 10.5 44 11.5 M31 15.5 Q35 13.5 39 14" stroke="${hl}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M32.2 24.4 Q34.6 23 37.2 24.2 M42.8 24.2 Q45.4 23 47.8 24.4" stroke="${hair}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M32.4 28 Q34.7 26.4 37 28 Q34.7 29.4 32.4 28Z M43 28 Q45.3 26.4 47.6 28 Q45.3 29.4 43 28Z" fill="#fff"/>
  <circle cx="34.8" cy="27.9" r="1.25" fill="#5a3a22"/><circle cx="45.3" cy="27.9" r="1.25" fill="#5a3a22"/><circle cx="34.8" cy="27.9" r=".6" fill="#111"/><circle cx="45.3" cy="27.9" r=".6" fill="#111"/><circle cx="35.2" cy="27.5" r=".35" fill="#fff"/><circle cx="45.7" cy="27.5" r=".35" fill="#fff"/>
  <path d="M32.3 27.6 Q34.7 25.9 37.1 27.6 M42.9 27.6 Q45.3 25.9 47.7 27.6" stroke="#2b1a10" stroke-width=".7" fill="none"/>
  <path d="M40 29 L39 33.2 Q40 34 41.3 33.4" stroke="${sd}" stroke-width=".9" fill="none" stroke-linecap="round"/>
  <ellipse cx="33" cy="32.5" rx="2.2" ry="1.2" fill="#ff7a7a" opacity=".18"/><ellipse cx="47" cy="32.5" rx="2.2" ry="1.2" fill="#ff7a7a" opacity=".18"/>
  <path d="M36.6 35.8 Q40 37.8 43.4 35.8" stroke="#7a3b2a" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M37.8 37.3 Q40 38.3 42.2 37.3" stroke="${sd}" stroke-width=".7" fill="none"/>
  ${hats[hat] || ""}</svg>`;
}
function enemySVG(s, idx = 0, boss = false){
  const id = "e" + (++_gid), tint = [0, -.14, .14, -.24, .2, -.07][idx % 6], tc = c => tint < 0 ? mixHex(c, "#000000", -tint) : mixHex(c, "#ffffff", tint);
  const iris = ["#2f8f5b", "#c2410c", "#2563eb", "#7c3aed", "#b91c1c", "#0e7490"][idx % 6];
  const eyeDefs = `<radialGradient id="scl${id}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d2d6"/></radialGradient><radialGradient id="iri${id}" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#ffffff00"/><stop offset="1" stop-color="#00000066"/></radialGradient>`;
  const E = (x, y, r) => `<g transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${r * .86}" fill="url(#scl${id})"/><circle cx="${r * .18}" cy="${r * .1}" r="${r * .52}" fill="${iris}"/><circle cx="${r * .18}" cy="${r * .1}" r="${r * .52}" fill="url(#iri${id})"/><circle cx="${r * .2}" cy="${r * .12}" r="${r * .25}" fill="#0b0b0b"/><circle cx="${r * .38}" cy="${-r * .12}" r="${r * .13}" fill="#fff"/><path d="M${-r * 1.1} ${-r * 1.05} Q0 ${-r * .55} ${r * 1.1} ${-r * .25}" stroke="#1d1410" stroke-width="${r * .32}" fill="none" stroke-linecap="round"/></g>`;
  const teeth = (x1, x2, y, n, dep) => { let d = `M${x1} ${y}`; const w = (x2 - x1) / n; for (let i = 0; i < n; i++) d += ` L${x1 + w * i + w / 2} ${y + dep} L${x1 + w * (i + 1)} ${y}`; return d; };
  const crown = boss ? `<path d="M36 14 L39 -4 L48 6 L60 -8 L72 6 L81 -4 L84 14 Q60 10 36 14Z" fill="url(#cg${id})" stroke="#7a520a" stroke-width="1.4"/><path d="M37 12 Q60 8 83 12" stroke="#fff6" stroke-width="1.5" fill="none"/><circle cx="60" cy="3" r="3" fill="#e23b4a" stroke="#7a1520"/><circle cx="46" cy="9" r="2" fill="#4fb3ff"/><circle cx="74" cy="9" r="2" fill="#3ddc84"/>` : "";
  let defs = eyeDefs + `<linearGradient id="cg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#a86f0c"/></linearGradient>`, body = "";
  if (s === "chem") { defs += `<radialGradient id="gl${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff55"/><stop offset="1" stop-color="#bfe3ee33"/></radialGradient><linearGradient id="lq${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tc("#ffb066")}"/><stop offset="1" stop-color="${tc("#d9531a")}"/></linearGradient>`;
    body = `<ellipse cx="60" cy="114" rx="34" ry="5" fill="#0005"/><path d="M44 2 Q40 -4 46 -6" stroke="#ffffff40" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="50" y="10" width="20" height="34" rx="3" fill="url(#gl${id})" stroke="#9cc6d2" stroke-width="2"/><rect x="47" y="7" width="26" height="6" rx="3" fill="#d7eef5" stroke="#9cc6d2" stroke-width="1.5"/>
    <circle cx="60" cy="76" r="38" fill="url(#gl${id})" stroke="#9cc6d2" stroke-width="2.4"/><path d="M23.5 80 Q60 68 96.5 80 A36.5 36.5 0 0 1 23.5 80Z" fill="url(#lq${id})"/><path d="M24 80 Q60 68 96 80" stroke="#ffd2a0" stroke-width="2" fill="none"/>
    <circle cx="44" cy="100" r="2.6" fill="#ffe2c0aa"/><circle cx="78" cy="96" r="3.4" fill="#ffe2c0aa"/><circle cx="68" cy="104" r="1.8" fill="#ffe2c0aa"/>
    <path d="M34 58 Q38 46 50 42" stroke="#ffffffaa" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M55 16 L55 38" stroke="#ffffff88" stroke-width="2.5" stroke-linecap="round"/>
    ${E(47, 66, 9)}${E(73, 66, 9)}<path d="M44 86 Q60 96 76 86 Q60 92 44 86Z" fill="#5a1d06"/><path d="${teeth(47, 73, 87.5, 5, 3)}" fill="#fff" stroke="#5a1d06" stroke-width=".6"/>`; }
  else if (s === "bio") { const g1 = tc("#3ddc84"), g2 = tc("#16804a");
    defs += `<radialGradient id="mb${id}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="${tc("#b9f7cf")}"/><stop offset=".6" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></radialGradient>`;
    body = `<ellipse cx="62" cy="113" rx="38" ry="5" fill="#0005"/><path d="M100 82 Q118 86 112 100 Q106 112 116 116" stroke="#1c7a46" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g stroke="#1c7a46" stroke-width="2" stroke-linecap="round"><path d="M24 50 L16 44"/><path d="M34 36 L28 27"/><path d="M50 29 L48 19"/><path d="M68 27 L70 17"/><path d="M86 33 L92 25"/><path d="M98 46 L106 41"/><path d="M104 64 L113 63"/><path d="M18 72 L9 74"/><path d="M24 92 L16 99"/><path d="M42 104 L38 112"/></g>
    <path d="M20 70 Q14 34 52 30 Q92 22 102 58 Q112 96 72 104 Q24 112 20 70Z" fill="url(#mb${id})" stroke="#1c7a46" stroke-width="2.5"/><path d="M28 68 Q26 44 52 38 Q86 32 94 58" stroke="#e8fff0aa" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="38" cy="82" rx="6" ry="3.5" fill="#1c7a4655" transform="rotate(-20 38 82)"/><ellipse cx="88" cy="80" rx="5" ry="3" fill="#1c7a4655"/><circle cx="82" cy="46" r="3" fill="#1c7a4644"/>
    <circle cx="62" cy="62" r="17" fill="#dff8e8" stroke="#1c7a46" stroke-width="2"/>${E(62, 62, 14)}<path d="M46 88 Q62 98 80 86 Q62 92 46 88Z" fill="#0e3f22"/><path d="${teeth(50, 76, 88.5, 6, 3.4)}" fill="#f6fff8" stroke="#0e3f22" stroke-width=".6"/>`; }
  else if (s === "psy") { defs += `<radialGradient id="bn${id}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${tc("#f0dcff")}"/><stop offset=".55" stop-color="${tc("#c49cff")}"/><stop offset="1" stop-color="${tc("#7a4fc9")}"/></radialGradient>`;
    body = `<ellipse cx="62" cy="113" rx="34" ry="5" fill="#0005"/><path d="M62 92 L58 108 Q62 111 66 108 L66 92Z" fill="#9b72d9" stroke="#5a3497" stroke-width="1.5"/><ellipse cx="80" cy="94" rx="14" ry="9" fill="#a57ee0" stroke="#5a3497" stroke-width="1.5"/>
    <path d="M22 62 Q18 36 42 28 Q56 16 72 24 Q96 22 102 46 Q110 66 96 82 Q86 96 64 92 Q44 98 30 86 Q18 78 22 62Z" fill="url(#bn${id})" stroke="#5a3497" stroke-width="2.4"/>
    <g stroke="#6a3fb0" stroke-width="2" fill="none" stroke-linecap="round"><path d="M62 24 Q58 40 64 52"/><path d="M34 40 Q42 38 44 46 Q46 52 40 56"/><path d="M48 28 Q46 36 52 38"/><path d="M80 30 Q76 38 84 40 Q92 42 90 50"/><path d="M28 70 Q36 66 40 74"/><path d="M90 70 Q84 76 88 82"/><path d="M50 84 Q56 78 62 84"/><path d="M96 56 Q90 58 92 64"/></g>
    <path d="M34 46 Q40 32 56 30" stroke="#ffffff88" stroke-width="3" fill="none" stroke-linecap="round"/>${E(50, 60, 8.5)}${E(75, 60, 8.5)}
    <path d="M48 78 Q62 88 76 78 Q62 84 48 78Z" fill="#3a1d66"/><path d="${teeth(51, 73, 79.3, 5, 2.8)}" fill="#fff" stroke="#3a1d66" stroke-width=".6"/>`; }
  else { defs += `<linearGradient id="cv${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tc("#5aa8e6")}"/><stop offset="1" stop-color="${tc("#1f4f86")}"/></linearGradient><linearGradient id="pg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient>`;
    body = `<ellipse cx="60" cy="110" rx="44" ry="5" fill="#0005"/><path d="M12 36 Q36 26 60 38 Q84 26 108 36 L108 100 Q84 90 60 102 Q36 90 12 100Z" fill="url(#cv${id})" stroke="#163a63" stroke-width="2"/>
    <path d="M16 40 Q38 31 60 42 Q82 31 104 40 L104 96 Q82 86 60 98 Q38 86 16 96Z" fill="url(#pg${id})"/><path d="M60 42 L60 98" stroke="#b9a986" stroke-width="2"/><path d="M58 42 Q60 70 58 98" stroke="#00000018" stroke-width="5" fill="none"/>
    <g stroke="#b8ab8f" stroke-width="1.4"><path d="M22 80 L52 82 M68 82 L98 80 M22 87 L50 89 M70 89 L98 87 M24 46 L50 50 M70 50 L96 46"/></g>
    <path d="M12 36 Q36 26 60 38 Q84 26 108 36 M12 100 Q36 90 60 102 Q84 90 108 100" stroke="#f2c14e" stroke-width="2" fill="none"/>
    ${E(40, 62, 9)}${E(80, 62, 9)}<path d="M44 74 Q60 84 76 74 Q60 80 44 74Z" fill="#3a2a14"/><path d="${teeth(47, 73, 75.3, 6, 3)}" fill="#fffdf6" stroke="#3a2a14" stroke-width=".6"/>`; }
  return `<svg viewBox="0 -10 120 128" aria-hidden="true"><defs>${defs}</defs>${crown}${body}</svg>`;
}
const heartSVG = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C4 14 1 10 3.5 6 C6 2 10.5 3.5 12 7 C13.5 3.5 18 2 20.5 6 C23 10 20 14 12 21Z" fill="${on ? "#ff5a5f" : "#1b1b1b40"}" stroke="${on ? "#8a1d22" : "#ffffffaa"}" stroke-width="1.6"/></svg>`;
const medalSVG = (c, t) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 2 L22 20 L16 22 L8 4Z" fill="#ff6b4a"/><path d="M34 2 L26 20 L32 22 L40 4Z" fill="#4fb3ff"/><circle cx="24" cy="30" r="15" fill="${c}" stroke="#0004" stroke-width="3"/><text x="24" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#10201f" font-family="ui-rounded,system-ui">${t}</text></svg>`;
const COIN = `<svg class="ci" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#ffc845" stroke="#9a7410" stroke-width="2"/><rect x="8.6" y="5.5" width="2.8" height="9" rx="1.4" fill="#9a7410"/></svg>`;
const ICON = {
  due:`<svg viewBox="0 0 40 40"><rect x="5" y="8" width="30" height="27" rx="4" fill="#fff"/><rect x="5" y="8" width="30" height="8" rx="3" fill="#3ddc84"/><path d="M13 4 V11 M27 4 V11" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M13 25 L18 30 L28 20" stroke="#2f5a1d" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
  splan:`<svg viewBox="0 0 40 40"><rect x="8" y="5" width="24" height="31" rx="3" fill="#fff"/><rect x="14" y="2" width="12" height="6" rx="2" fill="#ffc845"/><path d="M13 16 l3 3 l5 -6 M13 27 l3 3 l5 -6" stroke="#5a3a1d" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M24 17 H28 M24 28 H28" stroke="#5a3a1d" stroke-width="2.8" stroke-linecap="round"/></svg>`,
  mixed:`<svg viewBox="0 0 40 40"><path d="M5 12 H13 L27 28 H33 M5 28 H13 L17 23 M23 17 L27 12 H33" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M30 8 L34 12 L30 16 M30 24 L34 28 L30 32" stroke="#ffc845" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
  test:`<svg viewBox="0 0 40 40"><circle cx="20" cy="23" r="14" fill="#fff"/><rect x="16" y="3" width="8" height="5" rx="2" fill="#ffc845"/><path d="M20 23 V13" stroke="#5a1d3a" stroke-width="3.5" stroke-linecap="round"/><path d="M20 23 L26 27" stroke="#ff6b4a" stroke-width="3" stroke-linecap="round"/></svg>`,
  rapid:`<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="#ffc845" stroke="#7a5a00" stroke-width="3"/><path d="M20 22 L20 12 M20 22 L27 26" stroke="#7a5a00" stroke-width="3" stroke-linecap="round"/><rect x="16" y="2" width="8" height="5" rx="2" fill="#7a5a00"/></svg>`,
  parkour:`<svg viewBox="0 0 40 40"><rect x="2" y="26" width="14" height="12" fill="#145a68"/><rect x="24" y="18" width="14" height="20" fill="#145a68"/><circle cx="18" cy="8" r="4" fill="#fff"/><path d="M18 12 L16 20 L10 24 M16 20 L22 22 M17 15 L24 12 M17 15 L11 13" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
  review:`<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="none" stroke="#fff" stroke-width="4"/><path d="M25 25 L36 36" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M12 17 L16 21 L23 13" stroke="#3ddc84" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
  train:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#fff"/><circle cx="20" cy="20" r="11" fill="#ff6b4a"/><circle cx="20" cy="20" r="6" fill="#fff"/><circle cx="20" cy="20" r="2.5" fill="#ff6b4a"/><path d="M20 20 L34 6" stroke="#3a2a00" stroke-width="3" stroke-linecap="round"/><path d="M31 4 L36 4 L36 9" fill="none" stroke="#3a2a00" stroke-width="3"/></svg>`,
  codex:`<svg viewBox="0 0 40 40"><rect x="6" y="9" width="20" height="26" rx="3" fill="#4fb3ff" transform="rotate(-8 16 22)"/><rect x="14" y="6" width="20" height="26" rx="3" fill="#fff"/><path d="M19 14 H29 M19 19 H29 M19 24 H25" stroke="#1b3550" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  daily:`<svg viewBox="0 0 40 40"><rect x="5" y="8" width="30" height="27" rx="5" fill="#fff"/><rect x="5" y="8" width="30" height="9" rx="4" fill="#4fb3ff"/><rect x="11" y="4" width="4" height="9" rx="2" fill="#1b3550"/><rect x="25" y="4" width="4" height="9" rx="2" fill="#1b3550"/><path d="M13 26 L18 30 L27 21" stroke="#3ddc84" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  rush:`<svg viewBox="0 0 40 40"><path d="M6 30 L8 12 L15 20 L20 8 L25 20 L32 12 L34 30 Z" fill="#ffc845" stroke="#7a5a00" stroke-width="2"/><rect x="6" y="30" width="28" height="5" rx="2" fill="#ff5a5f"/></svg>`,
  dx:`<svg viewBox="0 0 40 40"><rect x="8" y="5" width="24" height="31" rx="4" fill="#fff"/><rect x="14" y="2" width="12" height="7" rx="3" fill="#7c8b8d"/><path d="M11 22 H16 L18 16 L22 28 L24 22 H29" stroke="#ff5a5f" stroke-width="2.6" fill="none" stroke-linejoin="round"/></svg>`,
  hunt:`<svg viewBox="0 0 40 40"><rect x="6" y="16" width="28" height="18" rx="3" fill="#b5651d" stroke="#5a2f0a" stroke-width="2"/><path d="M6 18 Q20 4 34 18" fill="#d9822b" stroke="#5a2f0a" stroke-width="2"/><rect x="17" y="18" width="6" height="7" rx="1.5" fill="#ffc845"/><circle cx="30" cy="9" r="3" fill="#4fb3ff"/></svg>`,
  match:`<svg viewBox="0 0 40 40"><rect x="4" y="8" width="16" height="22" rx="4" fill="#ffc845" transform="rotate(-10 12 19)"/><rect x="20" y="10" width="16" height="22" rx="4" fill="#b48cff" transform="rotate(10 28 21)"/><path d="M15 20 H25" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`,
  chest:`<svg viewBox="0 0 64 56"><g class="lid"><path d="M6 24 Q32 0 58 24 Z" fill="#d9822b" stroke="#5a2f0a" stroke-width="3"/></g><rect x="6" y="24" width="52" height="28" rx="4" fill="#b5651d" stroke="#5a2f0a" stroke-width="3"/><rect x="6" y="32" width="52" height="5" fill="#8a4a12"/><rect x="27" y="26" width="10" height="12" rx="2" fill="#ffc845" stroke="#7a5a00" stroke-width="2"/><g class="gems"><circle cx="22" cy="20" r="5" fill="#4fb3ff"/><circle cx="32" cy="15" r="5" fill="#3ddc84"/><circle cx="42" cy="20" r="5" fill="#ff5a5f"/></g></svg>`,
  patient:`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#cfe9ff"/><circle cx="24" cy="19" r="8" fill="#f3cfa8"/><path d="M10 42 Q24 26 38 42" fill="#7fb8e6"/><rect x="20" y="30" width="8" height="2.5" fill="#fff"/><rect x="22.75" y="27.25" width="2.5" height="8" fill="#fff"/></svg>`,
  plan:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="20" cy="20" r="8" fill="none" stroke="#ff8a8a" stroke-width="3.5"/><circle cx="20" cy="20" r="2.6" fill="#fff"/><path d="M28 6 L34 6 L34 12 M34 6 L22 18" stroke="#ffc845" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  course:`<svg viewBox="0 0 40 40"><path d="M4 12 L20 5 L36 12 L20 19Z" fill="#ffc845" stroke="#7a5a00" stroke-width="1.5"/><path d="M10 15 V25 Q20 31 30 25 V15 L20 19Z" fill="#fff"/><path d="M34 13 V24" stroke="#ffc845" stroke-width="2.5"/><circle cx="34" cy="26" r="2.5" fill="#ffc845"/></svg>`,
  profile:`<svg viewBox="0 0 40 40"><path d="M20 3 L24 14 L36 14 L26 21 L30 33 L20 26 L10 33 L14 21 L4 14 L16 14Z" fill="#ffc845" stroke="#7a5a00" stroke-width="2"/></svg>`
};

/* ---------------- Router ---------------- */
let screen = "home", R = null, timers = [];
function clearTimers(){ timers.forEach(t => (clearInterval(t), cancelAnimationFrame(t))); timers = []; PK.stop(); }
function go(name, ...args){ clearTimers(); closeSheet(); screen = name; R = null; window.scrollTo(0, 0); (SCREENS[name] || SCREENS.home)(...args); enter(); MUSIC.play(name === "world" ? args[0] : "home"); }
function enter(){ app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter"); }
const top = (title, back = "home", right = "") => `<div class="top"><button class="iconbtn" data-go="${back}" aria-label="Back">‹</button><div class="title sp">${title}</div>${right}</div>`;

/* ---------------- Sheets ---------------- */
/* Diagram for a question, if it has one (q.g). Tap it to see it larger. */
function solHTML(q){ if (!window.SOLFIG || !window.DIAG) return ""; let f = null; try { f = SOLFIG(q); } catch (e) { return ""; } if (!f) return ""; const svg = DIAG.render(f.g); return svg ? `<figure class="dg sol" data-act="dgZoom"><span class="dgh">${f.h === "Concept" ? "Concept diagram" : f.h === "Labeled" ? "Labeled diagram" : "Solved diagram"}</span>${svg}${f.cap ? `<figcaption>${esc(f.cap)}</figcaption>` : ""}</figure>` : ""; }
function figHTML(q){ if (q && q.id !== QSHOW.id) QSHOW = {id:q.id, t:Date.now(), help:false}; if (!q || !q.g || !window.DIAG) return ""; const svg = DIAG.render(q.g); return svg ? `<figure class="dg" data-act="dgZoom">${svg}</figure>` : ""; }
function openSheet(html, onClose){ closeSheet(); const el = document.createElement("div"); el.className = "sheet"; el.innerHTML = `<div class="in" role="dialog" aria-modal="true"><div class="grabzone" aria-label="Drag down to close"><div class="grab"></div></div>${html}</div>`;
  // Sheets with their own close button close on an outside tap. Result sheets (Next, Finish, Retry...) only tuck away,
  // leaving a "Continue" button so you can look at the page behind them and then carry on.
  const closable = !!el.querySelector('[data-act="closesheet"]');
  const dismiss = () => { if (closable) { const cb = el.querySelector('[data-act="closesheet"]'); cb ? cb.click() : closeSheet(); onClose && onClose(); } else peekSheet(el); };
  el.addEventListener("click", e => { if (e.target === el) dismiss(); });
  document.body.appendChild(el); sheetDrag(el, dismiss); return el; }
/* Drag the sheet down by its handle (or by its content when scrolled to the top). It follows your finger,
   can be dragged back up, and only closes when you let go far enough down or with a quick flick. */
function sheetDrag(el, dismiss){
  const box = el.querySelector(".in"), zone = el.querySelector(".grabzone");
  let y0 = 0, dy = 0, fromZone = false, armed = false, dragging = false, hist = [];
  const set = (d, anim) => { box.style.transition = anim ? "transform .22s ease-out" : "none"; box.style.transform = d ? `translateY(${d}px)` : ""; el.style.backgroundColor = `rgba(0,0,0,${0.56 * Math.max(0, 1 - d / (box.offsetHeight || 1))})`; };
  const start = (y, target) => { fromZone = !!(zone && zone.contains(target)); armed = fromZone || box.scrollTop <= 0; y0 = y; dy = 0; dragging = false; hist = [[performance.now(), y]]; };
  const move = (y, ev) => {
    if (!armed) return;
    const d = y - y0;
    if (!dragging) {
      if (fromZone ? Math.abs(d) > 3 : (d > 6 && box.scrollTop <= 0)) { dragging = true; box.style.animation = "none"; y0 = y; }
      else { if (!fromZone && d < -6) armed = false; return; }
    }
    dy = Math.max(0, y - y0); set(dy, false);
    hist.push([performance.now(), y]); if (hist.length > 6) hist.shift();
    if (ev && ev.cancelable) ev.preventDefault();
  };
  const end = () => {
    if (!dragging) { armed = false; return; }
    dragging = armed = false;
    const [t1, p1] = hist[0], [t2, p2] = hist[hist.length - 1], v = (p2 - p1) / Math.max(1, t2 - t1);
    if (dy > box.offsetHeight * 0.3 || (v > 0.6 && dy > 40)) {
      box.style.transition = "transform .2s ease-in"; box.style.transform = `translateY(${box.offsetHeight + 40}px)`;
      setTimeout(() => { if (!el.isConnected) return; set(0, false); box.style.transition = ""; dismiss(); }, 200);
    } else set(0, true);
  };
  box.addEventListener("touchstart", e => start(e.touches[0].clientY, e.target), {passive:true});
  box.addEventListener("touchmove", e => move(e.touches[0].clientY, e), {passive:false});
  box.addEventListener("touchend", end); box.addEventListener("touchcancel", end);
  if (zone) zone.addEventListener("mousedown", e => {
    start(e.clientY, e.target); e.preventDefault();
    const mm = ev => move(ev.clientY, ev), mu = () => { document.removeEventListener("mousemove", mm); document.removeEventListener("mouseup", mu); end(); };
    document.addEventListener("mousemove", mm); document.addEventListener("mouseup", mu);
  });
}
function peekSheet(el){
  el.style.display = "none";
  let b = document.querySelector(".sheetpeek");
  if (!b) { b = document.createElement("button"); b.className = "sheetpeek"; b.type = "button"; b.textContent = "Continue ›"; document.body.appendChild(b); }
  b.onclick = () => { b.remove(); el.style.display = ""; el.style.backgroundColor = ""; const bx = el.querySelector(".in"); if (bx) { bx.style.transform = ""; bx.style.transition = ""; } };
}
function closeSheet(){ document.querySelectorAll(".sheet, .sheetpeek").forEach(s => s.remove()); }
function openPassage(pid, first){
  const P = PASS[pid]; if (!P) return;
  openSheet(`<p class="small muted" style="margin:0 0 4px;font-weight:800">${esc(P.kind)} passage${T ? "" : " · untimed"}</p><h2 style="font-size:26px;margin-bottom:14px">${esc(P.title)}</h2>
  <div class="passage">${P.paras.map((t, i) => `<p><span>${i + 1}</span>${esc(t)}</p>`).join("")}</div>
  ${P.g && window.DIAG ? `<figure class="dg" data-act="dgZoom">${DIAG.render(P.g)}</figure><p class="small muted center" style="margin:-4px 0 12px">${P.g.k === "grid" ? "Table 1" : "Figure 1"}</p>` : ""}
  <button class="btn" data-act="closesheet" style="width:100%">${first ? "Fight! Start the questions" : "Back to the question"}</button>`);
}

/* ---------------- Explanations ---------------- */
const PRAISE = ["Critical hit!","Nailed it!","Textbook!","Clean diagnosis!","Boom. Correct!","Big brain move!"];
const OOF = ["Ouch, not quite.","Miss! Learn it, then move on.","So close.","Plot twist: nope.","The trap got you."];
function explainHTML(q, order, pickD, ok){
  const rows = order.map((orig, d) => `<li class="${orig === q.a ? "r" : ""} ${d === pickD && orig !== q.a ? "p" : ""}"><b>${LET[d]}. ${esc(q.o[orig])}${orig === q.a ? '<span class="tag">Best answer</span>' : d === pickD ? '<span class="tag">Your pick</span>' : ""}</b><span>${esc(q.w[orig])}</span></li>`).join("");
  return `<div class="verdict ${ok ? "ok" : "bad"}">${ok ? pickOne(PRAISE) : pickOne(OOF)}</div>${ok ? "" : `<div class="muted" style="font-weight:800">Best answer: ${LET[order.indexOf(q.a)]}</div>`}
  <div class="takeaway"><small>High-yield takeaway</small>${esc(q.k)}</div>${ok ? "" : whyHTML(q)}${solHTML(q)}<ul class="whys">${rows}</ul>`;
}
const prep = q => ({q, order: shuffle([0,1,2,3])});
function optsHTML(cur){ return `<div class="opts">${cur.order.map((orig, d) => `<button class="opt" data-ans="${d}"><span class="L">${LET[d]}</span><span>${esc(cur.q.o[orig])}</span></button>`).join("")}</div>`; }
function markOpts(cur, d){
  document.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; const orig = cur.order[i]; if (orig === cur.q.a) b.classList.add("right"); else if (i === d) b.classList.add("wrong"); else b.classList.add("dim"); });
}

/* ---------------- Screens ---------------- */
const SCREENS = {};

SCREENS.home = () => {
  const L = lvlOf(S.xp), lo = xpFor(L), hi = xpFor(L + 1), a = acc();
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  app.innerHTML = `
  <div class="hero">
    <button class="iconbtn musicbtn" data-act="music" aria-label="Toggle music">${noteSVG(S.music)}</button>
    <div class="ava"><div class="idle">${heroSVG()}</div></div>
    <div>
      <div class="lvl">Level ${L} · ${esc(titleOf(L))}</div>
      <h2>${esc(S.name)}</h2>
      <div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, 100 * (S.xp - lo) / (hi - lo))}%"></i></div>
      <div class="small muted" style="margin-top:4px">${S.xp - lo} / ${hi - lo} XP to level ${L + 1}</div>
    </div>
  </div>
  <div class="stats3"><span class="pill">${COIN}${S.coins}</span><span class="pill">Streak: ${S.streak.days} day${S.streak.days===1?"":"s"}</span><span class="pill">${a == null ? "No answers yet" : a + "% accuracy"}</span></div>
  ${ios && !standalone ? `<div class="install"><b>Play offline:</b> tap the Share button in Safari, then <b>Add to Home Screen</b>. Open it once while online and it works anywhere after that.</div>` : ""}
  <div class="sect">Campaign <span class="small muted">4 worlds · ${QB.length} questions</span></div>
  <div class="worlds">${ORDER.map(s => { const d = SEC[s].stages.filter((_, i) => (S.stages[stageKey(s, i + 1)] || {}).done).length; return `
    <button class="world" data-world="${s}" style="background:${SEC[s].grad}">
      <div><div class="wn">${SEC[s].world}</div><div class="ws">${SEC[s].name}</div></div>
      ${enemySVG(s, 0, true)}
      <div class="wp">${d}/${nStages(s)} cleared · ★${worldStars(s)}</div>
    </button>`; }).join("")}</div>
  <button class="mode train" data-go="train"><div class="mi" style="background:#ffc845">${ICON.train}</div><div><b>Training Grounds</b><span>${QB.length} hand-written + ${GEN.variants.toLocaleString()} generated questions. Filter by AAMC category and difficulty</span></div><span></span></button>
  <div class="planrow"><button class="mode plan" data-go="plan"><div class="mi" style="background:#7a2a2d">${ICON.plan}</div><div><b>Weak Spots</b><span>Your study plan from your mistakes</span></div></button>
  <button class="mode plan" data-go="courses"><div class="mi" style="background:#1d4f7a">${ICON.course}</div><div><b>Mini Courses</b><span>${(window.COURSES || []).length} lessons with practice</span></div></button>
  ${(() => { const n = dueItems().length; return `<button class="mode plan" data-go="due"><div class="mi" style="background:#2f5a1d">${ICON.due}</div><div><b>Due Today</b><span>${n ? n + " topic" + (n === 1 ? "" : "s") + " to review" : "All caught up"}</span></div>${n ? `<span class="badge">${n}</span>` : ""}</button>`; })()}
  <button class="mode plan" data-go="studyplan"><div class="mi" style="background:#5a3a1d">${ICON.splan}</div><div><b>Study Plan</b><span>${S.splan && S.splan.exam ? Math.max(0, Math.ceil((new Date(S.splan.exam + "T08:00:00") - Date.now()) / 864e5)) + " days to test day" : "Set your test date"}</span></div></button>
  <button class="mode plan" data-act="mixedGo"><div class="mi" style="background:#3a1d5a">${ICON.mixed}</div><div><b>Mixed Practice</b><span>20 questions across all science topics</span></div></button>
  <button class="mode plan" data-go="testMenu"><div class="mi" style="background:#5a1d3a">${ICON.test}</div><div><b>Test Mode</b><span>Timed sections and a score estimate</span></div></button>
  <button class="mode plan" data-go="spass"><div class="mi" style="background:#1d5a52">${ICON.course}</div><div><b>Science Passages</b><span>${SPQ.length} experiment-based questions</span></div></button></div>
  <div class="sect">Challenges</div>
  <div class="modes">
    <button class="mode" data-go="daily"><div class="mi" style="background:#1d4f7a">${ICON.daily}</div><div><b>Daily Challenge</b><span>5 new questions every day. Keep your streak alive</span></div>${S.daily[dkey(new Date())] == null ? '<span class="badge">NEW</span>' : `<span class="pill">${S.daily[dkey(new Date())]}/5</span>`}</button>
    <button class="mode" data-act="rushGo"><div class="mi" style="background:#5a1d22">${ICON.rush}</div><div><b>Boss Rush</b><span>All 4 bosses back to back, 5 hearts. Best: ${S.best.rush || 0}/4</span></div><span></span></button>
    <button class="mode" data-go="dxMenu"><div class="mi" style="background:#145a34">${ICON.dx}</div><div><b>Diagnose the Patient</b><span>Clues arrive one by one. Call it early for big points</span></div><span></span></button>
    <button class="mode" data-go="huntMenu"><div class="mi" style="background:#3a2a5a">${ICON.hunt}</div><div><b>CARS Treasure Hunt</b><span>Tap the sentence that proves the answer</span></div><span></span></button>
    <button class="mode" data-go="matchMenu"><div class="mi" style="background:#4a3a0a">${ICON.match}</div><div><b>Match Blitz</b><span>Pair terms with meanings against the clock</span></div><span></span></button>
  </div>
  <div class="sect">Arcade</div>
  <div class="modes">
    <button class="mode" data-go="rapidMenu"><div class="mi" style="background:#4a3a0a">${ICON.rapid}</div><div><b>Rapid Fire</b><span>60 seconds. Combos multiply your score. Best: ${S.best.rapid}</span></div><span></span></button>
    <button class="mode" data-go="parkourMenu"><div class="mi" style="background:#145a68">${ICON.parkour}</div><div><b>Parkour Run</b><span>Jump across rooftops to land on your answer</span></div><span></span></button>
    <button class="mode" data-go="review"><div class="mi" style="background:#1e6b46">${ICON.review}</div><div><b>Redo Missed</b><span>Replay every question you missed until it sticks</span></div>${S.missed.length ? `<span class="badge">${S.missed.length}</span>` : "<span></span>"}</button>
    <button class="mode" data-go="codex"><div class="mi" style="background:#1d4f7a">${ICON.codex}</div><div><b>Codex</b><span>Your collection of high-yield flashcards</span></div><span class="pill">${S.codex.length}/${QB.length}</span></button>
    <button class="mode" data-go="profile"><div class="mi" style="background:#4b2c8a">${ICON.profile}</div><div><b>Profile, Badges & Shop</b><span>${S.badges.length}/${BADGES.length} badges · spend coins on gear</span></div><span></span></button>
  </div>
  <p class="small muted center" style="margin-top:22px">Original practice questions in the MCAT style. Not affiliated with or endorsed by the AAMC.</p>`;
};

const MAPX = [22, 74, 30, 70, 26, 72];
const DECOR = {
  chem:i => `<div class="dec flask" style="left:${[8, 80, 12, 84][i % 4]}%;top:${60 + i * 110}px"><svg viewBox="0 0 40 50"><rect x="15" y="2" width="10" height="16" fill="#e9f6ff" stroke="#1b3a40" stroke-width="2"/><path d="M15 18 L4 44 Q3 48 8 48 H32 Q37 48 36 44 L25 18Z" fill="#e9f6ff" stroke="#1b3a40" stroke-width="2"/><path d="M8 38 H32 L36 44 Q37 48 32 48 H8 Q3 48 4 44Z" fill="#ff8a3d"/></svg><i></i><i></i><i></i></div>`,
  bio:i => `<div class="dec vine" style="left:${[2, 88, 6, 90][i % 4]}%;top:${20 + i * 120}px"><svg viewBox="0 0 30 120"><path d="M15 0 Q2 30 15 60 T15 120" fill="none" stroke="#145a34" stroke-width="4"/><ellipse cx="7" cy="28" rx="7" ry="4" fill="#2fbf71"/><ellipse cx="23" cy="58" rx="7" ry="4" fill="#2fbf71"/><ellipse cx="7" cy="92" rx="7" ry="4" fill="#2fbf71"/></svg></div>`,
  psy:i => `<div class="dec thought" style="left:${[6, 80, 10, 82][i % 4]}%;top:${50 + i * 115}px;animation-delay:${-i * .7}s"><svg viewBox="0 0 60 44"><ellipse cx="30" cy="18" rx="26" ry="16" fill="#fff"/><circle cx="12" cy="36" r="4" fill="#fff"/><circle cx="6" cy="42" r="2" fill="#fff"/><text x="30" y="24" text-anchor="middle" font-size="16" font-weight="900" fill="#9b6bff" font-family="ui-rounded,system-ui">${["?","!","…","?"][i % 4]}</text></svg></div>`,
  cars:i => `<div class="dec page" style="left:${[4, 82, 8, 86][i % 4]}%;top:${40 + i * 120}px;animation-delay:${-i * 1.1}s"><svg viewBox="0 0 36 44"><path d="M2 2 H26 L34 10 V42 H2Z" fill="#fff8ea" stroke="#1b3550" stroke-width="2"/><path d="M8 16 H28 M8 22 H28 M8 28 H22" stroke="#9fb3c4" stroke-width="2"/></svg></div>`
};
let mapSel = {};
SCREENS.world = s => {
  const W = SEC[s], n = nStages(s), gap = 118, H = gap * (n - 1) + 120;
  const y = i => H - 60 - i * gap, cur = (() => { for (let i = 0; i < n; i++) if (!(S.stages[stageKey(s, i + 1)] || {}).done) return i; return n - 1; })();
  const sel = Math.min(mapSel[s] ?? cur, n - 1); mapSel[s] = sel;
  const pts = W.stages.map((_, i) => [MAPX[i], y(i)]);
  const path = pts.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" ");
  app.innerHTML = top(W.world) + `
  <div class="map" id="map" style="height:${H}px;background:${W.grad}">
    ${ambHTML(s)}${Array.from({length:Math.ceil(n * .8)}, (_, i) => DECOR[s](i)).join("")}
    <svg class="mappath" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="#ffffffaa" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="${path}" fill="none" stroke="#10201f55" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
    ${W.stages.map((name, i) => { const st = i + 1, k = S.stages[stageKey(s, st)] || {}, un = unlocked(s, st), boss = st === n; return `<button class="mnode ${un ? "" : "locked"} ${boss ? "boss" : ""} ${k.done ? "done" : ""} ${i === sel ? "sel" : ""}" data-mapnode="${s}|${i}" style="left:${pts[i][0]}%;top:${pts[i][1]}px;--c:${W.c}" aria-label="${esc(name)}">${boss ? "♛" : st}<span class="mstars">${[1,2,3].map(q => `<i class="${(k.stars || 0) >= q ? "on" : ""}">★</i>`).join("")}</span></button>`; }).join("")}
    <div class="mhero" id="mhero" style="left:${pts[sel][0]}%;top:${pts[sel][1]}px"><div class="idle">${heroSVG()}</div></div>
  </div>
  <div id="stagecard"></div>
  <p class="small muted" style="margin-top:12px">Tap a stage to walk there. 3 hearts per battle and each miss costs one: no misses = ★★★. Answer fast for crits, charge your special, and use power-ups from the bar under the arena.</p>`;
  stageCard(s, sel);
  setTimeout(() => { const h = document.getElementById("mhero"); if (h) h.scrollIntoView({block:"center", behavior:"smooth"}); }, 250);
};
function stageCard(s, i){
  const W = SEC[s], st = i + 1, k = S.stages[stageKey(s, st)] || {}, un = unlocked(s, st), boss = st === nStages(s), c = document.getElementById("stagecard"); if (!c) return;
  c.innerHTML = `<div class="scard"><div class="sfoe" data-s="${s}"><div class="idle">${enemySVG(s, i, boss)}</div></div><div class="sp"><div class="small" style="color:${W.c};font-weight:900">${boss ? "BOSS STAGE" : "Stage " + st}</div><b style="font-size:18px">${esc(W.stages[i])}</b><div class="small muted">vs ${esc(W.foes[i])} · ${s === "cars" ? "a new passage each time" : "6 fresh questions each time"}</div><div class="stars">${[1,2,3].map(n => `<span class="${(k.stars || 0) >= n ? "" : "off"}">★</span>`).join("")}</div></div></div>
  ${un ? `<button class="btn" data-stage="${s}|${st}" style="width:100%;margin-top:10px">${k.done ? "Replay battle" : "Fight!"}</button>` : `<button class="btn ghost" disabled style="width:100%;margin-top:10px">Clear stage ${st - 1} to unlock</button>`}`;
}
function walkTo(s, i){
  const n = nStages(s), gap = 118, H = gap * (n - 1) + 120, h = document.getElementById("mhero"); if (!h) return;
  if (!unlocked(s, i + 1)) { sfx("bad"); toast("Clear stage " + i + " first"); }
  mapSel[s] = i; document.querySelectorAll(".mnode").forEach((b, k) => b.classList.toggle("sel", k === i));
  h.classList.add("walking"); h.style.left = MAPX[i] + "%"; h.style.top = (H - 60 - i * gap) + "px";
  sfx("tap"); setTimeout(() => sfx("jump"), 250); setTimeout(() => { h.classList.remove("walking"); stageCard(s, i); }, 650);
}

/* ---------- Campaign battle ---------- */
function startStage(s, st){
  clearTimers(); closeSheet(); screen = "battle";
  const qs = stageQuestions(s, st); markServed(qs); save();
  R = {kind:"camp", s, st, list:(s === "cars" ? qs : shuffle(qs.slice())).map(prep), i:0, hearts:3, combo:0, correct:0, xp:0, coins:0, done:false, boss: st === nStages(s), meter:0, shield:false, special:false, used:false, gone:[], t0:performance.now()};
  renderBattle(); enter();
  MUSIC.play(R.boss ? "boss" : s);
  if (s === "cars") openPassage(R.list[0].q.p, true);
}
const heartsRow = () => Array.from({length:R.maxH || 3}, (_, i) => heartSVG(i < R.hearts)).join("");
function renderBattle(){
  const cur = R.list[R.i], sec = R.rush ? cur.q.s : R.s, W = SEC[sec], seg = R.rush ? R.list.filter(x => x.q.s === sec) : R.list;
  const n = R.list.length, hp = seg.length - seg.filter(x => x.ok).length, big = R.boss || R.rush;
  const foeIdx = R.rush ? W.foes.length - 1 : R.st - 1;
  app.innerHTML = top(R.rush ? `Boss Rush · ${ORDER.indexOf(sec) + 1}/4` : esc(W.stages[R.st - 1]) + (cur.q.p ? `<div class="small muted" style="font-weight:800">${esc(PASS[cur.q.p].title)}</div>` : ""), R.rush ? "home" : "world:" + R.s, `<span class="pill">${R.i + 1}/${n}</span>`) + `
  <div class="arena ${big ? "boss" : ""} ${R.rage ? "rage" : ""}" id="arena" style="background:${W.grad}">
    ${ambHTML(sec)}
    <div class="floor"></div>
    <div class="hearts" id="hearts">${heartsRow()}</div>
    <div class="hpbox"><div class="ename">${esc(W.foes[foeIdx])}${R.rage ? " · ENRAGED" : ""}</div><div class="hp"><i id="hpbar" style="width:${100 * hp / seg.length}%"></i></div></div>
    <div class="hero-s ${R.shield ? "shielded" : ""}" id="heroS"><div class="idle">${heroSVG()}</div></div>
    <div class="enemy-s ${R.rage ? "rage" : ""}" id="enemyS" data-s="${sec}"><div class="idle">${enemySVG(sec, foeIdx, big)}</div></div>
    <div class="combo" id="combo"></div>
  </div>
  <div class="itembar" id="itembar">${itemsHTML()}</div>
  ${cur.q.p ? `<button class="btn ghost passbtn" data-act="passage">Read the passage</button>` : ""}
  <div class="card">
    ${metaHTML(cur.q, R.combo > 1 ? "Combo x" + R.combo : "")}
    <p class="qtext">${esc(cur.q.q)}</p>${figHTML(cur.q)}
    <div id="hintbox"></div>
    ${optsHTML(cur)}
    <div id="explain"></div>
  </div>`;
  R.t0 = performance.now(); R.used = false; R.gone = [];
}
const ITEMS = {
  fifty:{n:"50/50",d:"Removes two wrong answers",p:30,ic:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#4fb3ff"/><path d="M12 2a10 10 0 0 1 0 20Z" fill="#1d6fb8"/><text x="12" y="16" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="ui-rounded,system-ui">½</text></svg>`},
  hint:{n:"Hint",d:"Shows the high-yield takeaway early",p:20,ic:`<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2Z" fill="#ffc845" stroke="#7a5a00" stroke-width="1.5"/><rect x="9" y="19" width="6" height="3" rx="1" fill="#7a5a00"/></svg>`},
  shield:{n:"Shield",d:"Blocks your next miss",p:40,ic:`<svg viewBox="0 0 24 24"><path d="M12 2 L20 5 V11 C20 16 16.5 20 12 22 C7.5 20 4 16 4 11 V5 Z" fill="#3ddc84" stroke="#145a34" stroke-width="1.6"/><path d="M8 12 L11 15 L16 9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`},
  potion:{n:"Heart +1",d:"Restores one heart",p:35,ic:`<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="4" rx="1" fill="#c9d6d8"/><path d="M8 6h8v3l3 5v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6l3-5Z" fill="#ff5a5f" stroke="#8a1d22" stroke-width="1.4"/><path d="M12 18c-3-2-4-3.5-3-5s2.5-.5 3 .5c.5-1 2-2 3-.5s0 3-3 5Z" fill="#fff"/></svg>`}
};
function itemsHTML(){
  const lock = !R || R.done;
  return Object.entries(ITEMS).map(([k, it]) => `<button class="itm ${k === "shield" && R.shield ? "on" : ""}" data-item="${k}" ${lock || !S.items[k] ? "disabled" : ""} aria-label="${it.n}: ${it.d}">${it.ic}<b>${k === "shield" && R.shield ? "Active" : it.n}</b><span>x${S.items[k] || 0}</span></button>`).join("")
    + `<button class="special ${R.meter >= 4 ? "ready" : ""} ${R.special ? "armed" : ""}" data-act="special" ${lock || R.meter < 4 || R.special ? "disabled" : ""} aria-label="Diagnosis Strike special move"><b>${R.special ? "Strike armed!" : R.meter >= 4 ? "Diagnosis Strike!" : "Special"}</b><span class="meter"><i style="width:${Math.min(100, R.meter / 4 * 100)}%"></i></span><small>${R.special ? "x2 XP if right" : R.meter >= 4 ? "Tap to unleash" : R.meter + "/4 charge"}</small></button>`;
}
function refreshItems(){ const b = document.getElementById("itembar"); if (b) b.innerHTML = itemsHTML(); }
function removeWrong(n){
  const cur = R.list[R.i], cands = cur.order.map((o, d) => d).filter(d => cur.order[d] !== cur.q.a && !R.gone.includes(d));
  shuffle(cands).slice(0, n).forEach(d => { R.gone.push(d); const b = document.querySelectorAll(".opt")[d]; if (b) { b.classList.add("gone"); b.disabled = true; } });
}
function useItem(k){
  if (!R || R.kind !== "camp" || R.done || !S.items[k]) return;
  const cur = R.list[R.i];
  if (k === "fifty") { if (R.gone.length >= 2) return toast("Already narrowed down"); removeWrong(2 - R.gone.length); R.used = true; QSHOW.help = true; sfx("tap"); }
  if (k === "hint") { const h = document.getElementById("hintbox"); if (h.innerHTML) return; h.innerHTML = `<div class="takeaway"><small>Hint</small>${esc(cur.q.k)}</div>`; R.used = true; QSHOW.help = true; sfx("tap"); }
  if (k === "shield") { if (R.shield) return toast("Shield already up"); R.shield = true; document.getElementById("heroS")?.classList.add("shielded"); sfx("shield"); }
  if (k === "potion") { if (R.hearts >= (R.maxH || 3)) return toast("Hearts are already full"); R.hearts++; document.getElementById("hearts").innerHTML = heartsRow(); anim("heroS", "healed"); sfx("heal"); }
  S.items[k]--; save(); refreshItems();
}
function useSpecial(){
  if (!R || R.kind !== "camp" || R.done || R.meter < 4 || R.special) return;
  R.meter = 0; R.special = true; removeWrong(Math.max(0, 2 - R.gone.length));
  const ar = document.getElementById("arena");
  if (ar) { const b = document.createElement("div"); b.className = "phase-banner strike"; b.textContent = "DIAGNOSIS STRIKE! x2 XP"; ar.appendChild(b); setTimeout(() => b.remove(), 1700); }
  anim("heroS", "charged"); sfx("charge"); refreshItems();
}
function anim(id, cls){ const el = document.getElementById(id); if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function answerCamp(d){
  if (R.done) return; R.done = true;
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a; cur.ok = ok;
  markOpts(cur, d);
  record(cur.q, ok, "camp", cur.order[d]);
  if (ok) {
    R.correct++; R.combo++; S.maxCombo = Math.max(S.maxCombo, R.combo);
    if (R.combo >= 5) award("combo5"); if (R.combo >= 10) award("combo10");
    const secs = (performance.now() - R.t0) / 1000, limit = cur.q.p ? 35 : 10 + cur.q.q.length / 25;
    const fast = !R.used && !R.special && secs <= limit, strike = R.special, crit = strike || fast || R.combo >= 3;
    const gain = Math.round((10 + Math.min(R.combo, 10) * 2) * (R.rage ? 1.5 : 1) * (strike ? 2 : 1)) + (fast ? 10 : 0); R.xp += gain; R.coins += 2 + (fast ? 1 : 0);
    if (!strike) R.meter = Math.min(4, R.meter + 1);
    const label = strike ? "STRIKE!" : fast ? "FAST CRIT!" : crit ? "CRIT!" : "";
    sfx(strike ? "strike" : crit ? "crit" : "ok"); anim("heroS", "lunge");
    if (strike) beamFX();
    setTimeout(() => { anim("enemyS", "hit"); hitFX(crit, (80 + R.combo * 20 + (R.rage ? 50 : 0)) * (strike ? 2 : 1), label); }, 180);
    if (R.meter === 4 && !strike) setTimeout(() => toast("Special charged! Tap Diagnosis Strike"), 600);
    if (R.boss && !R.rush && !R.rage && R.correct >= Math.ceil(R.list.length / 2) && R.correct < R.list.length) R.rageNext = true;
    const seg = R.rush ? R.list.filter(x => x.q.s === cur.q.s) : R.list;
    const hb = document.getElementById("hpbar"); if (hb) hb.style.width = 100 * (seg.length - seg.filter(x => x.ok).length) / seg.length + "%";
    const c = document.getElementById("combo"); if (c) { c.textContent = R.combo > 1 ? `Combo x${R.combo}! +${gain} XP` : `+${gain} XP`; anim("combo", "show"); }
  } else {
    R.combo = 0;
    if (R.shield) {
      R.shield = false; sfx("block"); anim("enemyS", "lungeL");
      setTimeout(() => { const h = document.getElementById("heroS"); h && h.classList.remove("shielded"); anim("heroS", "blocked"); blockFX(); }, 180);
    } else {
      R.hearts--; sfx("bad");
      anim("enemyS", "lungeL"); setTimeout(() => { anim("heroS", "hurt"); anim("arena", "shake"); missFX(); }, 180);
    }
    const h = document.getElementById("hearts"); if (h) h.innerHTML = heartsRow();
  }
  R.special = false; save(); refreshItems();
  const last = R.i + 1 >= R.list.length, dead = R.hearts <= 0;
  const ex = document.getElementById("explain");
  ex.innerHTML = `<div class="explain">${explainHTML(cur.q, cur.order, d, ok)}<button class="btn" data-act="nextCamp" style="width:100%">${dead ? "See result" : last ? "Finish the battle" : "Next question ›"}</button></div>`;
  setTimeout(() => ex.scrollIntoView({behavior:"smooth", block:"start"}), 750);
}
function nextCamp(){
  if (R.busy) return;
  if (R.hearts <= 0) return endStage(false);
  if (R.rush && R.i + 1 < R.list.length && R.list[R.i + 1].q.s !== R.list[R.i].q.s) {
    R.busy = true; R.downs = (R.downs || 0) + 1; window.scrollTo({top:0, behavior:"smooth"});
    anim("enemyS", "ko"); anim("heroS", "dance"); sfx("ko"); setTimeout(() => { sfx("win"); confetti(70); }, 350);
    const ar = document.getElementById("arena"); if (ar) { const b = document.createElement("div"); b.className = "phase-banner strike"; b.textContent = `BOSS DOWN! ${R.downs}/4`; ar.appendChild(b); }
    return setTimeout(() => { R.busy = false; advanceCamp(); }, 1500);
  }
  if (R.i + 1 >= R.list.length) return endStage(true);
  advanceCamp();
}
function advanceCamp(){
  R.i++; R.done = false;
  const pPrev = R.list[R.i - 1].q.p, pNow = R.list[R.i].q.p;
  renderBattle(); enter(); window.scrollTo(0, 0);
  if (R.rageNext) { R.rageNext = false; setTimeout(enrage, 450); }
  if (pNow && pNow !== pPrev) openPassage(pNow, true);
}
function endStage(win){
  if (R.ending) return; R.ending = true;
  if (R.rush) return endRush(win);
  const misses = R.list.length - R.correct, n = nStages(R.s);
  let stars = 0;
  if (win) {
    stars = Math.max(1, 3 - misses);
    const k = stageKey(R.s, R.st), old = S.stages[k] || {};
    S.stages[k] = {done:true, stars:Math.max(old.stars || 0, stars)};
    R.xp += 30 + (R.boss ? 50 : 0); R.coins += 10 * stars;
    if (R.boss || Math.random() < .5) { const k = pickOne(Object.keys(ITEMS)); S.items[k] = (S.items[k] || 0) + 1; R.drop = k; }
    if (stars === 3) award("perfect");
    if (worldDone(R.s)) award("w_" + R.s);
    if (ORDER.every(worldDone)) award("all");
  }
  addXP(R.xp); S.coins += R.coins; save();
  window.scrollTo({top:0, behavior:"smooth"});
  if (win) { anim("enemyS", "ko"); anim("heroS", "dance"); sfx("ko"); setTimeout(() => { sfx("win"); confetti(R.boss ? 220 : 120); }, 450); }
  else { anim("heroS", "ko"); sfx("lose"); }
  MUSIC.play(win ? "victory" : "home");
  const foe = SEC[R.s].foes[R.st - 1], hasNext = win && R.st < n;
  setTimeout(() => openSheet(`<div class="center">
    <div class="endart" style="${win ? "filter:grayscale(1) opacity(.5);transform:rotate(-12deg)" : ""}">${win ? enemySVG(R.s, R.st - 1, R.boss) : heroSVG()}</div>
    <h2 style="font-size:32px;color:${win ? "var(--gold)" : "var(--bad)"}">${win ? (R.boss ? "Boss defeated!" : "Victory!") : "Knocked out!"}</h2>
    <p class="muted" style="margin:6px 0 0">${win ? esc(foe) + " goes down." : "You ran out of hearts against " + esc(foe) + ". Every miss is saved to Weak Spots."}</p>
    <div class="bigstars">${[1,2,3].map(i => `<span style="color:${stars >= i ? "var(--gold)" : "#335a5d"}">★</span>`).join("")}</div>
    <div class="reward"><span class="pill">${R.correct}/${R.list.length} correct</span><span class="pill">+${R.xp} XP</span><span class="pill">${COIN}+${R.coins}</span>${R.drop ? `<span class="pill" style="color:var(--gold)">Loot: ${ITEMS[R.drop].n}</span>` : ""}</div>
    <div class="stack">
      ${hasNext ? `<button class="btn" data-stage="${R.s}|${R.st + 1}">Next stage ›</button>` : ""}
      ${win && R.st === n ? `<button class="btn gold" data-go="home">World cleared! Back to base</button>` : ""}
      <button class="btn ${hasNext ? "ghost" : ""}" data-stage="${R.s}|${R.st}">${win ? "Replay for more stars" : "Try again"}</button>
      <button class="btn ghost" data-go="world:${R.s}">World map</button>
    </div></div>`, () => go("world", R.s)), 1100);
}

/* ---------- Fresh question sets: least-seen first, recent ones held back ---------- */
function markServed(qs){ S.recent = (S.recent || []).concat(qs.map(q => q.id)).slice(-240); }
function fresh(pool, n){
  const recent = new Set(S.recent || []);
  const score = q => ((S.seen[q.id] || {}).n || 0) + (recent.has(q.id) ? 50 : 0) + Math.random() * .95;
  return pool.map(q => [score(q), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}
function freshPassage(pool){
  const pp = S.pplay || {}, recent = new Set(S.recentP || []);
  const ids = [...new Set(pool.map(q => q.p))];
  return ids.map(p => [(pp[p] || 0) + (recent.has(p) ? 50 : 0) + Math.random() * .95, p]).sort((a, b) => a[0] - b[0])[0]?.[1];
}
function usePassage(p){ S.pplay = S.pplay || {}; S.pplay[p] = (S.pplay[p] || 0) + 1; S.recentP = (S.recentP || []).concat(p).slice(-8); }
const STAGE_CATS = {bio:[["1A","1D"],["1B","1C"],["2A","2B","2C"],["3A","3B"],null], chem:[["4E","5A","5B"],["5C","5D"],["4A","4B"],["4C","4D"],null], psy:[["6A","7A"],["6B","7C"],["6C","7A","8A"],["7B","8B","8C"],["9A","9B","10A","RM"]]};
const RAMP = {1:[1,1,1,1,2,2], 2:[1,1,2,2,2,3], 3:[1,2,2,2,3,3], 4:[2,2,2,3,3,3], 5:[2,3,3,3,3,3]};
const GEN_STAGE = {1:["4E","5A"], 3:["4A","4B"], 4:["4C","4D"], 5:["5E","4A","4C","5A"]};
function stageQuestions(s, st){
  if (s === "cars") {
    const pool = QB.filter(q => q.s === "cars"), boss = st === nStages(s);
    const p = freshPassage(boss ? pool.filter(q => q.d >= 2) : pool); usePassage(p);
    return pool.filter(q => q.p === p);
  }
  const cats = STAGE_CATS[s][st - 1], base = QB.filter(q => q.s === s && (!cats || cats.includes(q.c)));
  const ramp = RAMP[Math.min(st, 5)], picked = [];
  if (s === "chem" && GEN_STAGE[st]) { const c = pickOne(GEN_STAGE[st]); const g = GEN.sample(1, {c, d:ramp[ramp.length - 1]})[0] || GEN.sample(1, {c})[0]; if (g) picked.push(g); }
  for (const d of ramp.slice(picked.length)) {
    const left = base.filter(q => !picked.includes(q));
    const q = fresh(left.filter(q => q.d === d), 1)[0] || fresh(left, 1)[0];
    if (q) picked.push(q);
  }
  return picked;
}

/* ---------- Battle effects ---------- */
const AMB = {chem:{n:9,html:i => `<span class="amb" style="left:${5 + Math.random() * 90}%;width:${6 + i % 4 * 4}px;height:${6 + i % 4 * 4}px;border-radius:50%;border:2px solid #fff9;--sway:${-20 + Math.random() * 40}px;animation-duration:${3 + Math.random() * 3}s;animation-delay:${-Math.random() * 5}s"></span>`},
  bio:{n:9,html:i => `<span class="amb" style="left:${5 + Math.random() * 90}%;width:${8 + i % 3 * 3}px;height:${5 + i % 3 * 2}px;border-radius:60% 0;background:#145a34aa;--sway:${-40 + Math.random() * 80}px;animation-duration:${4 + Math.random() * 3}s;animation-delay:${-Math.random() * 6}s"></span>`},
  psy:{n:10,html:i => `<span class="amb" style="left:${5 + Math.random() * 90}%;font-size:${10 + i % 3 * 5}px;color:#fff;--sway:${-30 + Math.random() * 60}px;animation-duration:${3 + Math.random() * 3}s;animation-delay:${-Math.random() * 5}s">✦</span>`},
  cars:{n:9,html:i => `<span class="amb" style="left:${5 + Math.random() * 90}%;font:900 ${11 + i % 3 * 4}px Georgia,serif;color:#1b3550aa;--sway:${-30 + Math.random() * 60}px;animation-duration:${4 + Math.random() * 3}s;animation-delay:${-Math.random() * 6}s">${"AaRgQeIs"[i % 8]}</span>`}};
function ambHTML(s){ const a = AMB[s]; return a ? Array.from({length:a.n}, (_, i) => a.html(i)).join("") : ""; }
function hitFX(crit, dmg, label){
  const ar = document.getElementById("arena"), en = document.getElementById("enemyS"); if (!ar || !en) return;
  const ab = ar.getBoundingClientRect(), eb = en.getBoundingClientRect(), x = eb.left - ab.left + eb.width / 2, y = eb.top - ab.top + eb.height * .4;
  const f = document.createElement("div"); f.className = "flash"; ar.appendChild(f); setTimeout(() => f.remove(), 300);
  const d = document.createElement("div"); d.className = "dmg" + (crit ? " crit" : ""); d.textContent = (label ? label + " " : "") + "-" + dmg; d.style.left = x + "px"; d.style.top = (y - 20) + "px"; ar.appendChild(d); setTimeout(() => d.remove(), 950);
  const cols = ["#fff", "#ffc845", "#ff6b4a", SEC[R.list[R.i].q.s].c];
  for (let i = 0; i < (crit ? 22 : 12); i++) { const p = document.createElement("span"), a = Math.random() * Math.PI * 2, r = 40 + Math.random() * (crit ? 80 : 50); p.className = "spark"; p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 4]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`; ar.appendChild(p); setTimeout(() => p.remove(), 650); }
  if (crit) anim("arena", "shake");
}
function beamFX(){
  const ar = document.getElementById("arena"); if (!ar) return;
  const b = document.createElement("div"); b.className = "beam"; ar.appendChild(b); setTimeout(() => b.remove(), 700);
}
function blockFX(){
  const ar = document.getElementById("arena"), h = document.getElementById("heroS"); if (!ar || !h) return;
  const ab = ar.getBoundingClientRect(), hb = h.getBoundingClientRect();
  const d = document.createElement("div"); d.className = "dmg block"; d.textContent = "BLOCKED!"; d.style.left = (hb.left - ab.left + hb.width / 2 + 20) + "px"; d.style.top = (hb.top - ab.top) + "px"; ar.appendChild(d); setTimeout(() => d.remove(), 950);
}
function missFX(){ const v = document.createElement("div"); v.className = "vignette"; document.body.appendChild(v); setTimeout(() => v.remove(), 550); }
function enrage(){
  if (!R || R.kind !== "camp" || R.rage) return; R.rage = true;
  const ar = document.getElementById("arena"), en = document.getElementById("enemyS"); if (!ar) return;
  ar.classList.add("rage"); en && en.classList.add("rage");
  const nm = ar.querySelector(".ename"); if (nm) nm.textContent += " · ENRAGED";
  const b = document.createElement("div"); b.className = "phase-banner"; b.textContent = "PHASE 2: ENRAGED! XP x1.5"; ar.appendChild(b); setTimeout(() => b.remove(), 1700);
  sfx("rage"); MUSIC.play("rage");
}
function confetti(n = 120){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c);
  const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; c.width = w * d; c.height = h * d; const x = c.getContext("2d"); x.scale(d, d);
  const cols = ["#ff6b4a","#ffc845","#3ddc84","#4fb3ff","#b48cff","#fff"];
  const ps = Array.from({length:n}, () => ({x:w / 2 + (Math.random() - .5) * 80, y:h * .35, vx:(Math.random() - .5) * 14, vy:-6 - Math.random() * 10, r:Math.random() * 6, vr:(Math.random() - .5) * .4, s:5 + Math.random() * 6, c:cols[Math.random() * 6 | 0]}));
  let t = 0;
  (function f(){ x.clearRect(0, 0, w, h); for (const p of ps) { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); } if (++t < 130) requestAnimationFrame(f); else c.remove(); })();
}

/* ---------- Boss Rush ---------- */
function startRush(){
  clearTimers(); closeSheet(); screen = "battle";
  const list = [];
  ORDER.forEach(s => {
    let qs;
    if (s === "cars") { const pool = QB.filter(q => q.s === "cars" && q.d >= 2); const p = freshPassage(pool); usePassage(p); qs = QB.filter(q => q.s === "cars" && q.p === p); }
    else { const hard = QB.filter(q => q.s === s && q.d === 3); qs = fresh(hard, s === "chem" ? 4 : 6); if (s === "chem") qs = qs.concat(GEN.sample(2, {d:3})); qs = shuffle(qs); }
    markServed(qs); qs.forEach(q => list.push(prep(q)));
  }); save();
  R = {kind:"camp", rush:true, s:"chem", st:0, list, i:0, hearts:5, maxH:5, combo:0, correct:0, xp:0, coins:0, done:false, boss:false, meter:0, shield:false, special:false, used:false, gone:[], t0:performance.now(), downs:0};
  renderBattle(); enter(); MUSIC.play("boss");
  if (list[0].q.p) openPassage(list[0].q.p, true);
}
function endRush(win){
  const downs = win ? 4 : (R.downs || 0);
  const nb = downs > (S.best.rush || 0); if (nb) S.best.rush = downs;
  R.coins += 15 * downs + (win ? 100 : 0); R.xp += 40 * downs;
  const loot = [];
  if (win) { award("rush"); for (let i = 0; i < 2; i++) { const k = pickOne(Object.keys(ITEMS)); S.items[k] = (S.items[k] || 0) + 1; loot.push(ITEMS[k].n); } }
  addXP(R.xp); S.coins += R.coins; save();
  window.scrollTo({top:0, behavior:"smooth"});
  if (win) { anim("enemyS", "ko"); anim("heroS", "dance"); sfx("ko"); setTimeout(() => { sfx("win"); confetti(240); }, 450); } else { anim("heroS", "ko"); sfx("lose"); }
  MUSIC.play(win ? "victory" : "home");
  setTimeout(() => openSheet(`<div class="center">
    <div class="endart">${win ? heroSVG({hat:"crown"}) : heroSVG()}</div>
    <h2 style="font-size:32px;color:${win ? "var(--gold)" : "var(--bad)"}">${win ? "Boss Rush cleared!" : "Rush over"}</h2>
    <p class="muted" style="margin:6px 0 0">${win ? "All four bosses, one set of hearts. Legendary." : "You took down " + downs + " of 4 bosses."}</p>
    <div class="bigstars">${[0,1,2,3].map(i => `<span style="color:${downs > i ? "var(--gold)" : "#335a5d"}">♛</span>`).join("")}</div>
    <div class="reward"><span class="pill">${R.correct}/${R.list.length} correct</span><span class="pill">+${R.xp} XP</span><span class="pill">${COIN}+${R.coins}</span>${loot.map(l => `<span class="pill" style="color:var(--gold)">Loot: ${l}</span>`).join("")}${nb ? '<span class="pill" style="color:var(--gold)">New best!</span>' : ""}</div>
    <div class="stack"><button class="btn" data-act="rushGo">${win ? "Rush again" : "Try again"}</button><button class="btn ghost" data-go="home">Home</button></div></div>`, () => go("home")), 1100);
}

/* ---------- Daily Challenge ---------- */
const dkey = d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
const hashStr = str => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
function seeded(a){ return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dailyList(day){
  const r = seeded(hashStr("mcatquest-" + day));
  const pools = {}; ["chem","bio","psy"].forEach(s => { const p = QB.filter(q => q.s === s); for (let i = p.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } pools[s] = p; });
  return ["chem","bio","psy","bio","chem"].map((s, i) => pools[s][i]);
}
function calendarHTML(){
  const cells = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dkey(d), v = S.daily[k]; cells.push(`<div class="cal ${v == null ? "" : v === 5 ? "perfect" : "done"} ${i === 0 ? "today" : ""}"><span>${"SMTWTFS"[d.getDay()]}</span><b>${v == null ? d.getDate() : v + "/5"}</b></div>`); }
  let streak = 0; for (let i = 0; i < 400; i++) { const d = new Date(); d.setDate(d.getDate() - i); if (S.daily[dkey(d)] != null) streak++; else if (i > 0) break; }
  return `<div class="calgrid">${cells.join("")}</div><p class="small muted center" style="margin:8px 0 0">Daily streak: <b style="color:var(--gold)">${streak}</b> · Gold = perfect 5/5</p>`;
}
SCREENS.daily = () => {
  const t = dkey(new Date()), done = S.daily[t];
  app.innerHTML = top("Daily Challenge") + `
  <div class="card center" style="padding:20px">
    <div style="width:70px;margin:0 auto">${ICON.daily}</div>
    <h2 style="font-size:28px;margin-top:8px">${done == null ? "Today's 5 questions" : "Done today: " + done + "/5"}</h2>
    <p class="muted">${done == null ? "Same 5 questions all day, mixed from Chem/Phys, Bio/Biochem and Psych/Soc. Rewards: 5 coins and 10 XP per right answer, plus a free power-up for a perfect 5/5." : "Nice. A new challenge unlocks at midnight. You can practice with a fresh set of 5 (no rewards)."}</p>
    <button class="btn" data-act="dailyGo" style="width:100%">${done == null ? "Start today's challenge" : "Practice with a fresh set"}</button>
  </div>
  <div class="sect">Last 14 days</div>
  <div class="card">${calendarHTML()}</div>`;
};
function startDaily(){
  const t = dkey(new Date());
  const practice = S.daily[t] != null, today = dailyList(t);
  const set = practice ? ["chem","bio","psy","bio","chem"].map((s, i) => fresh(QB.filter(q => q.s === s && !today.includes(q)), 5)[i]) : today;
  if (practice) markServed(set);
  startQuiz({mode:"daily", title:practice ? "Daily practice" : "Daily Challenge", back:"daily", list:set.map(prep), practice, onEnd: r => {
    let extra = "";
    if (!r.practice) {
      S.daily[t] = r.right; S.coins += 5 * r.right; addXP(10 * r.right);
      if (r.right === 5) { const k = pickOne(Object.keys(ITEMS)); S.items[k] = (S.items[k] || 0) + 1; extra = `<span class="pill" style="color:var(--gold)">Loot: ${ITEMS[k].n}</span>`; confetti(160); }
      if (Object.keys(S.daily).length >= 5) award("daily");
      save();
    }
    sfx("win"); MUSIC.play("victory");
    app.innerHTML = top("Daily Challenge", "home") + `<div class="card center" style="padding:22px"><div class="scorebig" style="font-size:50px">${r.right}/5</div>
      <p class="muted">${r.practice ? "Practice run, no rewards this time." : "Saved to your calendar."}</p>
      ${r.practice ? "" : `<div class="reward"><span class="pill">+${10 * r.right} XP</span><span class="pill">${COIN}+${5 * r.right}</span>${extra}</div>`}
      ${calendarHTML()}<div class="stack" style="margin-top:14px"><button class="btn ghost" data-go="home">Home</button></div></div>`;
    enter();
  }});
}

/* ---------- Generic quiz runner (used by Daily) ---------- */
function startQuiz(o){ clearTimers(); closeSheet(); screen = "quiz"; R = Object.assign({kind:"quiz", i:0, right:0, done:false}, o); renderQuiz(); enter(); if (R.list[0].q.p) openPassage(R.list[0].q.p, true); MUSIC.play("home"); }
function renderQuiz(){
  const cur = R.list[R.i];
  app.innerHTML = top(R.title, R.back, `<span class="pill">${R.i + 1}/${R.list.length}</span>`) + `
  ${cur.q.p ? `<button class="btn ghost passbtn" data-act="passage">Read the passage: ${esc(PASS[cur.q.p].title)}</button>` : ""}
  <div class="card">${metaHTML(cur.q, R.right + " right")}<p class="qtext">${esc(cur.q.q)}</p>${figHTML(cur.q)}${confHTML()}${optsHTML(cur)}<div id="explain"></div></div>`;
}
function answerQuiz(d){
  if (R.done) return; R.done = true;
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a; cur.ok = ok;
  markOpts(cur, d); record(cur.q, ok, R.mode, cur.order[d]); sfx(ok ? "ok" : "bad"); if (ok) R.right++; else missFX();
  const last = R.i + 1 >= R.list.length, ex = document.getElementById("explain");
  const cf = document.getElementById("conf"); if (cf) cf.remove();
  ex.innerHTML = `<div class="explain">${confNote(ok)}${explainHTML(cur.q, cur.order, d, ok)}<button class="btn" data-act="nextQuiz" style="width:100%">${last ? "See results" : "Next ›"}</button></div>`;
  setTimeout(() => ex.scrollIntoView({behavior:"smooth", block:"start"}), 300);
}
function nextQuiz(){ if (R.i + 1 >= R.list.length) return R.onEnd ? R.onEnd(R) : go(typeof R.back === "string" ? R.back : "home"); R.i++; R.done = false; renderQuiz(); enter(); window.scrollTo(0, 0); const a = R.list[R.i - 1].q.p, b = R.list[R.i].q.p; if (b && b !== a) openPassage(b, true); }

/* ---------- Training Grounds: pick section, AAMC category, difficulty, length ---------- */
let trSec = "bio", trCat = "all", trLen = 10, trGen = true;
SCREENS.train = () => {
  const cats = SEC_CATS[trSec], inSec = q => q.s === trSec, pool = c => QB.filter(q => inSec(q) && (c === "all" || q.c === c) && dOK(q)), n = c => pool(c).length;
  const fresh = c => pool(c).filter(q => !((S.seen[q.id] || {}).n)).length, lab = (c, plus) => { const t = n(c), f = fresh(c); return f ? `<em>${f} new</em> / ${t}${plus}` : `all done / ${t}${plus}`; };
  const gN = trSec === "chem" && trGen ? GEN.count(Object.assign(S.diff === "mix" ? {} : {d:+S.diff}, trCat === "all" ? {} : {c:trCat})) : 0;
  const avail = n(trCat) + gN;
  app.innerHTML = top("Training Grounds") + `
  <div class="card" style="padding:16px"><h2 style="font-size:24px">Drill exactly what you need</h2><p class="muted" style="margin:6px 0 0">Pick a section, an official AAMC content category and a difficulty. Every question has a full explanation and counts toward your stats, Weak Spots and Codex.</p></div>
  <div class="sect">Section</div>
  <div class="chips">${ORDER.map(s => `<button class="chip" data-trsec="${s}" aria-pressed="${trSec === s}">${SEC[s].name}</button>`).join("")}</div>
  <div class="sect">AAMC category <span class="small muted">${trSec === "cars" ? "CARS skills" : "Content categories"}</span></div>
  <div class="catlist"><button class="cat ${trCat === "all" ? "on" : ""}" data-trcat="all"><b>All</b><span>Every category</span><i>${lab("all", trSec === "chem" && trGen ? "+" : "")}</i></button>${cats.map(c => `<button class="cat ${trCat === c ? "on" : ""}" data-trcat="${c}"><b>${c}</b><span>${esc(CAT[c])}</span><i>${lab(c, trSec === "chem" && trGen && GEN.count({c}) ? "+" : "")}</i></button>`).join("")}</div>
  <div class="sect">Difficulty</div>${diffChips()}
  <div class="sect">Length</div>
  <div class="chips">${[10, 20, 40].map(k => `<button class="chip" data-trlen="${k}" aria-pressed="${trLen === k}">${k} questions</button>`).join("")}</div>
  ${trSec === "chem" ? `<div class="sect">Generated math questions</div><div class="chips"><button class="chip" data-trgen="1" aria-pressed="${trGen}">Include (${GEN.variants.toLocaleString()} variants)</button><button class="chip" data-trgen="0" aria-pressed="${!trGen}">Hand-written only</button></div>` : ""}
  <p class="small muted" style="margin-top:12px">${avail ? `${avail.toLocaleString()} questions match${fresh(trCat) ? `, ${fresh(trCat).toLocaleString()} you haven't answered yet` : ""}.` : "Nothing matches yet. Try another difficulty or category."}${trSec === "cars" ? " CARS questions stay grouped by passage." : ""}</p>
  <button class="btn" data-act="trGo" style="width:100%" ${avail ? "" : "disabled"}>Start training</button>`;
};
function startTrain(){
  let bank = QB.filter(q => q.s === trSec && (trCat === "all" || q.c === trCat) && dOK(q));
  let list;
  if (trSec === "cars") {
    const pp = S.pplay || {}, ps = [...new Set(bank.map(q => q.p))].map(p => [(pp[p] || 0) + Math.random(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]); list = [];
    for (const p of ps) { const qs = bank.filter(q => q.p === p); if (list.length && list.length + qs.length > trLen) break; list.push(...qs); }
  } else {
    const gen = trSec === "chem" && trGen ? GEN.sample(trLen, Object.assign(S.diff === "mix" ? {} : {d:+S.diff}, trCat === "all" ? {} : {c:trCat})) : [];
    const mix = fresh(bank, trSec === "chem" && trGen ? Math.ceil(trLen / 2) : trLen);
    list = shuffle(mix.concat(gen)).slice(0, trLen);
  }
  if (!list.length) return toast("Nothing matches those filters yet");
  markServed(list); if (trSec === "cars") [...new Set(list.map(q => q.p))].forEach(usePassage); save();
  startQuiz({mode:"train", title:"Training Grounds", back:"train", list:list.map(prep), onEnd: r => {
    const xp = r.right * 8, coins = r.right * 2; addXP(xp); S.coins += coins; save(); sfx("win"); MUSIC.play("victory"); if (r.right === r.list.length) confetti(120);
    const byC = {}; r.list.forEach(x => { const k = x.q.c; byC[k] = byC[k] || {n:0, c:0}; byC[k].n++; if (x.ok) byC[k].c++; });
    app.innerHTML = top("Training complete", "train") + `<div class="card center" style="padding:22px"><div class="scorebig" style="font-size:50px">${r.right}/${r.list.length}</div><div class="reward"><span class="pill">+${xp} XP</span><span class="pill">${COIN}+${coins}</span></div>
      <div class="stack" style="text-align:left;margin:6px 0 14px">${Object.entries(byC).map(([k, v]) => `<div class="secbar" style="--c:var(--gold)"><span title="${esc(CAT[k] || "")}">${esc(k)}</span><div class="bar"><i style="width:${100 * v.c / v.n}%"></i></div><span>${v.c}/${v.n}</span></div>`).join("")}</div>
      <div class="stack"><button class="btn" data-act="trGo">Train again</button><button class="btn ghost" data-go="train">Change filters</button></div></div>`;
    enter();
  }});
}

/* ---------- Diagnose the Patient ---------- */
const DXPTS = [300, 200, 120, 60];
SCREENS.dxMenu = () => {
  app.innerHTML = top("Diagnose the Patient") + `
  <div class="card center" style="padding:20px">
    <div style="width:78px;margin:0 auto">${ICON.dx}</div>
    <h2 style="font-size:28px;margin-top:8px">Make the call</h2>
    <p class="muted">Each patient starts with one clue. Diagnose early for big points (300), or reveal more clues to be safe: 200, 120, then 60. A wrong call scores 0. Five patients per shift.</p>
    <p class="scorebig">Best shift: ${S.best.dx || 0}</p>
    <button class="btn" data-act="dxGo" style="width:100%">Start my shift</button>
  </div>`;
};
function startDx(){
  clearTimers(); closeSheet(); screen = "dx";
  S.cplay = S.cplay || {};
  const picks = CASES.map((c, i) => [(S.cplay[i] || 0) + Math.random() * .95, c, i]).sort((a, b) => a[0] - b[0]).slice(0, 5);
  picks.forEach(x => S.cplay[x[2]] = (S.cplay[x[2]] || 0) + 1); save();
  R = {kind:"dx", cases:shuffle(picks.map(x => x[1])).map(c => ({c, cur:prep({q:c.t, o:c.o, a:0, w:c.w, k:c.k, s:"bio", t:"Diagnosis"})})), i:0, shown:1, score:0, solved:0, done:false};
  renderDx(); enter(); MUSIC.play("cars");
}
function renderDx(){
  const C = R.cases[R.i], c = C.c, pts = DXPTS[R.shown - 1];
  app.innerHTML = top("Diagnose the Patient", "dxMenu", `<span class="pill">${R.score} pts</span>`) + `
  <div class="patient">
    <div class="pt-top"><div class="pt-ava">${ICON.patient}</div><div><div class="small muted" style="font-weight:800">Patient ${R.i + 1} of 5</div><h2 style="font-size:22px">${esc(c.t)}</h2></div></div>
    <svg class="ecg" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 H60 L70 20 L76 6 L84 34 L90 20 H150 L160 20 L166 6 L174 34 L180 20 H240 L250 20 L256 6 L264 34 L270 20 H300" fill="none" stroke="#3ddc84" stroke-width="2.5"/></svg>
    <ol class="clues">${c.c.map((t, i) => i < R.shown || R.done ? `<li class="${i === R.shown - 1 && !R.done ? "new" : ""}"><b>Clue ${i + 1}</b>${esc(t)}</li>` : `<li class="locked"><b>Clue ${i + 1}</b>Locked</li>`).join("")}</ol>
    ${R.done ? "" : `<div class="row"><span class="pill" style="color:var(--gold)">Diagnose now: ${pts} pts</span><span class="sp"></span>${R.shown < 4 ? `<button class="btn ghost" data-act="dxClue" style="min-height:44px;padding:8px 14px;font-size:15px">Reveal clue ${R.shown + 1} (${DXPTS[R.shown]})</button>` : ""}</div>`}
  </div>
  <div class="card" style="margin-top:12px"><p class="qtext" style="font-size:16px">What is the most likely diagnosis?</p>${optsHTML(C.cur)}<div id="explain"></div></div>`;
}
function dxClue(){ if (R.done || R.shown >= 4) return; R.shown++; sfx("tap"); renderDx(); }
function answerDx(d){
  if (R.done) return; R.done = true;
  const C = R.cases[R.i], ok = C.cur.order[d] === 0, pts = ok ? DXPTS[R.shown - 1] : 0;
  R.score += pts; if (ok) R.solved++;
  sfx(ok ? (R.shown === 1 ? "crit" : "ok") : "bad"); if (!ok) missFX(); else if (R.shown === 1) confetti(60);
  renderDx(); markOpts(C.cur, d);
  const ex = document.getElementById("explain");
  ex.innerHTML = `<div class="explain">${ok ? `<div class="pill" style="color:var(--gold);margin-bottom:6px">+${pts} points${R.shown === 1 ? " · First-clue diagnosis!" : ""}</div>` : ""}${explainHTML(C.cur.q, C.cur.order, d, ok)}<button class="btn" data-act="nextDx" style="width:100%">${R.i + 1 >= R.cases.length ? "End shift" : "Next patient ›"}</button></div>`;
  setTimeout(() => ex.scrollIntoView({behavior:"smooth", block:"start"}), 300);
}
function nextDx(){
  if (R.i + 1 < R.cases.length) { R.i++; R.shown = 1; R.done = false; renderDx(); enter(); window.scrollTo(0, 0); return; }
  const nb = R.score > (S.best.dx || 0); if (nb) S.best.dx = R.score;
  if (R.score >= 1000) award("detective");
  const xp = Math.round(R.score / 10), coins = Math.round(R.score / 40); addXP(xp); S.coins += coins; save();
  sfx("win"); MUSIC.play("victory"); if (nb) confetti(150);
  app.innerHTML = top("Shift over", "dxMenu") + `<div class="card center" style="padding:24px"><div class="scorebig" style="font-size:50px">${R.score}</div><p style="font-weight:900;color:${nb ? "var(--gold)" : "var(--mute)"}">${nb ? "New best shift!" : "Best: " + S.best.dx}</p><div class="reward"><span class="pill">${R.solved}/5 diagnosed</span><span class="pill">+${xp} XP</span><span class="pill">${COIN}+${coins}</span></div><div class="stack"><button class="btn" data-act="dxGo">Another shift</button><button class="btn ghost" data-go="home">Home</button></div></div>`;
  enter();
}

/* ---------- CARS Treasure Hunt ---------- */
const sentences = t => t.match(/[^.!?]+[.!?]+["”']?(?:\s+|$)/g) || [t];
SCREENS.huntMenu = () => {
  const ids = [...new Set(HUNTS.map(h => h.p))];
  app.innerHTML = top("CARS Treasure Hunt") + `
  <div class="card center" style="padding:20px">
    <div style="width:78px;margin:0 auto">${ICON.hunt}</div>
    <h2 style="font-size:28px;margin-top:8px">Find the proof</h2>
    <p class="muted">Each clue asks for evidence. Tap the sentence in the passage that proves it. First try earns 3 gems, second try 1. This trains the core CARS skill: going back to the text.</p>
  </div>
  <button class="btn" data-hunt="random" style="width:100%;margin-bottom:12px">Surprise me: a passage I haven't hunted lately</button>
  <div class="sect">Or pick a passage</div>
  <div class="stack">${ids.map(id => `<button class="mode" data-hunt="${id}"><div class="mi" style="background:#1d4f7a">${ICON.hunt}</div><div><b>${esc(PASS[id].title)}</b><span>${esc(PASS[id].kind)} · ${HUNTS.filter(h => h.p === id).length} clues</span></div><span class="pill" style="color:var(--gold)">${S.best.hunt[id] || 0}/${HUNTS.filter(h => h.p === id).length * 3}</span></button>`).join("")}</div>`;
};
function startHunt(p){
  clearTimers(); closeSheet(); screen = "hunt";
  if (p === "random") { const ids = [...new Set(HUNTS.map(h => h.p))]; p = ids.map(x => [((S.pplay || {})["h:" + x] || 0) + Math.random() * .95, x]).sort((a, b) => a[0] - b[0])[0][1]; }
  S.pplay = S.pplay || {}; S.pplay["h:" + p] = (S.pplay["h:" + p] || 0) + 1; save();
  R = {kind:"hunt", p, list:shuffle(HUNTS.filter(h => h.p === p)), i:0, tries:0, gems:0, done:false};
  renderHunt(); enter(); MUSIC.play("cars");
}
function renderHunt(){
  const h = R.list[R.i], P = PASS[R.p];
  app.innerHTML = top("Treasure Hunt", "huntMenu", `<span class="pill" style="color:var(--gold)">${R.gems} gem${R.gems === 1 ? "" : "s"}</span>`) + `
  <div class="huntq"><div class="chest" id="chest">${ICON.chest}</div><div><div class="small" style="color:var(--gold);font-weight:900">Clue ${R.i + 1} of ${R.list.length} · ${R.tries === 0 ? "3 gems" : R.tries === 1 ? "1 gem" : "0 gems"}</div><b>${esc(h.q)}</b></div></div>
  <div class="card passage hunt"><h3 style="font-size:20px;margin-bottom:10px">${esc(P.title)}</h3>${P.paras.map((t, pi) => `<p><span>${pi + 1}</span>${sentences(t).map((x, si) => `<em data-sent="${pi}-${si}">${esc(x)}</em>`).join("")}</p>`).join("")}</div>`;
}
function tapSentence(el){
  if (!R || R.kind !== "hunt" || R.done) return;
  const h = R.list[R.i], ok = h.a.some(a => el.textContent.includes(a));
  if (ok) {
    const g = [3, 1][R.tries] || 0; R.gems += g; R.done = true; el.classList.add("found"); anim("chest", "open"); sfx(g === 3 ? "crit" : "coin");
    setTimeout(() => huntSheet(true, g), 600);
  } else {
    R.tries++; el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); sfx("bad");
    if (R.tries >= 3) { R.done = true; document.querySelectorAll("[data-sent]").forEach(x => { if (h.a.some(a => x.textContent.includes(a))) { x.classList.add("reveal"); x.scrollIntoView({behavior:"smooth", block:"center"}); } }); setTimeout(() => huntSheet(false, 0), 1200); }
    else { const t = document.querySelector(".huntq .small"); if (t) t.textContent = `Clue ${R.i + 1} of ${R.list.length} · ${R.tries === 1 ? "1 gem" : "0 gems"} · try again`; }
  }
}
function huntSheet(ok, g){
  const h = R.list[R.i], last = R.i + 1 >= R.list.length;
  openSheet(`<div class="verdict ${ok ? "ok" : "bad"}">${ok ? (g === 3 ? "Treasure found! +3 gems" : g ? "Found it! +1 gem" : "Found it!") : "Here's the proof"}</div>
  <div class="takeaway"><small>Why this sentence</small>${esc(h.why)}</div>
  <button class="btn" data-act="nextHunt" style="width:100%">${last ? "Finish hunt" : "Next clue ›"}</button>`);
}
function nextHunt(){
  closeSheet();
  if (R.i + 1 < R.list.length) { R.i++; R.tries = 0; R.done = false; renderHunt(); enter(); window.scrollTo(0, 0); return; }
  const max = R.list.length * 3, nb = R.gems > (S.best.hunt[R.p] || 0); if (nb) S.best.hunt[R.p] = R.gems;
  if (R.gems === max) award("hunter");
  addXP(R.gems * 10); S.coins += R.gems * 3; save(); sfx("win"); MUSIC.play("victory"); if (R.gems >= max - 1) confetti(120);
  app.innerHTML = top("Hunt complete", "huntMenu") + `<div class="card center" style="padding:24px"><div style="width:90px;margin:0 auto">${ICON.chest}</div><div class="scorebig" style="font-size:46px">${R.gems}/${max} gems</div><div class="reward"><span class="pill">+${R.gems * 10} XP</span><span class="pill">${COIN}+${R.gems * 3}</span>${nb ? '<span class="pill" style="color:var(--gold)">New best!</span>' : ""}</div><div class="stack"><button class="btn" data-hunt="${R.p}">Hunt again</button><button class="btn ghost" data-go="huntMenu">Pick another passage</button></div></div>`;
  enter();
}

/* ---------- Match Blitz ---------- */
SCREENS.matchMenu = () => {
  app.innerHTML = top("Match Blitz") + `
  <div class="card center" style="padding:20px">
    <div style="width:78px;margin:0 auto">${ICON.match}</div>
    <h2 style="font-size:28px;margin-top:8px">Pair them up</h2>
    <p class="muted">Tap a term, then its match. Six pairs, 45 seconds. A wrong pair costs 3 seconds. Combos boost your score, and leftover time adds a bonus.</p>
  </div>
  <button class="btn" data-match="-1" style="width:100%;margin-bottom:12px">Mixed bag: random pairs from every set</button>
  <div class="sect">Or pick a set <span class="small muted">6 random pairs each round</span></div>
  <div class="worlds">${MATCH.map((m, i) => `<button class="world" data-match="${i}" style="background:${SEC[m.c].grad};min-height:96px"><div class="wn" style="font-size:17px">${esc(m.n)}</div><div class="wp">Best: ${S.best.match[i] || 0}</div></button>`).join("")}</div>`;
};
function startMatch(i){
  clearTimers(); closeSheet(); screen = "match";
  const src = i === -1 ? {n:"Mixed bag", c:"psy", pairs:shuffle(MATCH.flatMap(x => shuffle(x.pairs.slice()).slice(0, 2))).slice(0, 6)} : MATCH[i];
  const m = {n:src.n, c:src.c, pairs:shuffle(src.pairs.slice()).slice(0, 6)}, idx = m.pairs.map((_, k) => k);
  R = {kind:"match", mi:i, m, L:shuffle(idx.slice()), Rt:shuffle(idx.slice()), sel:null, got:[], combo:0, score:0, end:performance.now() + 45000, over:false};
  app.innerHTML = top("Match Blitz", "matchMenu", `<span class="pill" id="mscore">0</span><span class="pill" id="tleft">45s</span>`) + `
  <div class="timer"><i id="tbar" style="width:100%"></i></div>
  <h2 style="font-size:22px;margin:4px 0 10px">${esc(m.n)}</h2>
  <div class="mgrid" id="mgrid"><div class="mcol">${R.L.map(k => `<button class="mcard term" data-ml="${k}">${esc(m.pairs[k][0])}</button>`).join("")}</div><div class="mcol">${R.Rt.map(k => `<button class="mcard def" data-mr="${k}">${esc(m.pairs[k][1])}</button>`).join("")}</div></div>`;
  enter(); MUSIC.play("rapid");
  const tick = () => {
    if (!R || R.kind !== "match" || R.over) return;
    const left = Math.max(0, (R.end - performance.now()) / 1000);
    const bar = document.getElementById("tbar"), tl = document.getElementById("tleft");
    if (bar) bar.style.width = (left / 45 * 100) + "%"; if (tl) tl.textContent = Math.ceil(left) + "s";
    if (left <= 0) return endMatch(false);
    timers.push(requestAnimationFrame(tick));
  };
  timers.push(requestAnimationFrame(tick));
}
function pickMatch(side, k, el){
  if (!R || R.kind !== "match" || R.over || R.got.includes(k)) return;
  if (!R.sel || R.sel.side === side) { document.querySelectorAll(".mcard.sel").forEach(x => x.classList.remove("sel")); R.sel = {side, k, el}; el.classList.add("sel"); sfx("tap"); return; }
  const a = R.sel; R.sel = null; a.el.classList.remove("sel");
  if (a.k === k) {
    R.got.push(k); R.combo++; R.score += 100 + (R.combo - 1) * 25; sfx("ok");
    [a.el, el].forEach(x => { x.classList.add("matched"); x.disabled = true; });
    const sc = document.getElementById("mscore"); if (sc) sc.textContent = R.score;
    if (R.got.length === R.m.pairs.length) setTimeout(() => endMatch(true), 350);
  } else {
    R.combo = 0; R.end -= 3000; sfx("bad");
    [a.el, el].forEach(x => { x.classList.remove("wrongm"); void x.offsetWidth; x.classList.add("wrongm"); });
  }
}
function endMatch(win){
  if (R.over) return; R.over = true; clearTimers();
  const left = Math.max(0, Math.round((R.end - performance.now()) / 1000)), bonus = win ? left * 20 : 0, total = R.score + bonus;
  const nb = total > (S.best.match[R.mi] || 0); if (nb) S.best.match[R.mi] = total;
  if (win && left >= 25) award("matcher");
  const xp = R.got.length * 5 + (win ? 15 : 0), coins = Math.round(total / 100); addXP(xp); S.coins += coins; save();
  sfx(win ? "win" : "lose"); MUSIC.play(win ? "victory" : "home"); if (win) confetti(nb ? 160 : 80);
  app.innerHTML = top(win ? "Matched!" : "Time's up", "matchMenu") + `<div class="card center" style="padding:22px"><div class="scorebig" style="font-size:50px">${total}</div>
    <p style="font-weight:900;color:${nb ? "var(--gold)" : "var(--mute)"}">${nb ? "New best for this set!" : "Best: " + (S.best.match[R.mi] || 0)}</p>
    <div class="reward"><span class="pill">${R.got.length}/${R.m.pairs.length} pairs</span>${win ? `<span class="pill">+${bonus} time bonus</span>` : ""}<span class="pill">+${xp} XP</span><span class="pill">${COIN}+${coins}</span></div>
    <div class="stack"><button class="btn" data-match="${R.mi}">Play again</button><button class="btn ghost" data-go="matchMenu">Other sets</button></div></div>
  <div class="sect">Review the pairs</div><div class="card stack">${R.m.pairs.map(([a, b]) => `<div class="row" style="justify-content:space-between;gap:12px"><b>${esc(a)}</b><span class="muted" style="text-align:right">${esc(b)}</span></div>`).join("")}</div>`;
  enter();
}

/* ---------- Codex ---------- */
let codexSec = "chem", flipped = {};
function codexChip(q){ const c = document.createElement("div"); c.className = "cchip"; c.innerHTML = `<b>+ Codex card</b>${esc(q.t)}`; document.body.appendChild(c); setTimeout(() => c.remove(), 2200); }
let codexView = "got", codexUnit = "all", codexDiff = "any", codexPage = 0;
const CODEX_PER = 20;
function codexPool(){ // cards in the chosen section, unit and difficulty, before the status filter
  return QB.filter(q => q.s === codexSec && (codexUnit === "all" || q.c === codexUnit) && (codexDiff === "any" || q.d === +codexDiff));
}
function codexFilter(list){
  const have = new Set(S.codex), missed = q => { const sn = S.seen[q.id]; return sn && sn.n > sn.c; };
  return codexView === "got" ? list.filter(q => have.has(q.id)) : codexView === "missed" ? list.filter(q => have.has(q.id) && missed(q)) : codexView === "locked" ? list.filter(q => !have.has(q.id)) : list;
}
SCREENS.codex = () => {
  const have = new Set(S.codex), secQ = QB.filter(q => q.s === codexSec), gotN = l => l.filter(q => have.has(q.id)).length;
  const pool = codexPool(), view = codexFilter(pool), pages = Math.max(1, Math.ceil(view.length / CODEX_PER));
  codexPage = Math.min(codexPage, pages - 1); const shown = view.slice(codexPage * CODEX_PER, codexPage * CODEX_PER + CODEX_PER);
  const studyN = codexView === "locked" ? 0 : view.filter(q => have.has(q.id)).length;
  const card = q => have.has(q.id) ? `<button class="fc ${flipped[q.id] ? "flip" : ""}" data-card="${q.id}" style="--c:${SEC[q.s].c}"><div class="in"><div class="face front"><small>${esc(q.c || "")}${q.st ? " · Stage " + q.st : ""}</small><b>${esc(q.t)}</b><span>Tap to flip</span></div><div class="face back"><small>${esc(q.t)}</small>${esc(q.k)}</div></div></button>`
    : `<div class="fc locked"><div class="in"><div class="face front"><small>${esc(q.c || "")}${q.st ? " · Stage " + q.st : ""}</small><b>???</b><span>Answer it right to unlock</span></div></div></div>`;
  const pager = view.length > CODEX_PER ? `<div class="pager"><button class="btn ghost sp" data-cpage="${codexPage - 1}" ${codexPage ? "" : "disabled"}>‹ Prev</button><span>Page ${codexPage + 1} of ${pages}</span><button class="btn ghost sp" data-cpage="${codexPage + 1}" ${codexPage + 1 < pages ? "" : "disabled"}>Next ›</button></div>` : "";
  const units = SEC_CATS[codexSec] || [];
  app.innerHTML = top("Codex", "home", `<span class="pill">${S.codex.filter(id => QB.some(q => q.id === id)).length}/${QB.length}</span>`) + `
  <p class="muted" style="margin:0 0 10px">Every question you get right unlocks its high-yield card. Pick a unit and filters, then tap a card to flip it.</p>
  <div class="sect">Section</div>
  <div class="chips">${ORDER.map(sec => { const l = QB.filter(q => q.s === sec); return `<button class="chip" data-csec="${sec}" aria-pressed="${codexSec === sec}">${SEC[sec].name} ${gotN(l)}/${l.length}</button>`; }).join("")}</div>
  <div class="sect">Unit</div>
  <div class="unitstrip"><button class="chip" data-cunit="all" aria-pressed="${codexUnit === "all"}">All ${gotN(secQ)}/${secQ.length}</button>${units.map(c => { const l = secQ.filter(q => q.c === c); return `<button class="chip" data-cunit="${c}" aria-pressed="${codexUnit === c}">${c} <small>${gotN(l)}/${l.length}</small></button>`; }).join("")}</div>
  <p class="small muted" style="margin:6px 2px 0">${codexUnit === "all" ? "All units in " + SEC[codexSec].name : esc(codexUnit + ": " + (CAT[codexUnit] || ""))}</p>
  <div class="sect">Show</div>
  <div class="chips">${[["got", "Unlocked"], ["missed", "Missed before"], ["locked", "Locked"], ["all", "All"]].map(([k, l]) => `<button class="chip" data-cview="${k}" aria-pressed="${codexView === k}">${l} ${codexFilterCount(pool, k)}</button>`).join("")}</div>
  <div class="sect">Difficulty</div>
  <div class="chips">${[["any", "Any"], ["1", "Easy"], ["2", "Medium"], ["3", "Hard"]].map(([k, l]) => `<button class="chip" data-cdiff="${k}" aria-pressed="${codexDiff === k}">${l}</button>`).join("")}</div>
  <button class="btn" data-act="study" style="width:100%;margin:14px 0 12px" ${studyN ? "" : "disabled"}>Study ${studyN} card${studyN === 1 ? "" : "s"} as flashcards</button>
  ${pager}
  ${view.length ? `<div class="cgrid">${shown.map(card).join("")}</div>` : `<p class="muted center" style="margin:18px 0">${codexView === "locked" ? "Everything here is unlocked. Nice work!" : codexView === "missed" ? "No missed cards here. Cards you once got wrong show up here after you unlock them." : "No cards here yet. Get questions right in this unit to unlock them."}</p>`}
  ${pager ? `<div style="margin-top:12px">${pager}</div>` : ""}`;
  const u = document.querySelector(".unitstrip"), on = u && u.querySelector('[aria-pressed="true"]');
  if (on && (on.offsetLeft < u.scrollLeft || on.offsetLeft + on.offsetWidth > u.scrollLeft + u.clientWidth)) u.scrollLeft = Math.max(0, on.offsetLeft - 16);
};
function codexRedraw(){ const y = window.scrollY, u0 = document.querySelector(".unitstrip"), sx = u0 ? u0.scrollLeft : 0; SCREENS.codex(); window.scrollTo(0, y); const u = document.querySelector(".unitstrip"), on = u && u.querySelector('[aria-pressed="true"]'); if (u && on && on.offsetLeft >= sx && on.offsetLeft + on.offsetWidth <= sx + u.clientWidth) u.scrollLeft = sx; }
function codexFilterCount(pool, k){ const v = codexView; codexView = k; const n = codexFilter(pool).length; codexView = v; return n; }
function study(){
  const have = new Set(S.codex), got = shuffle(codexFilter(codexPool()).filter(q => have.has(q.id)));
  if (!got.length) return;
  R = {kind:"study", list:got, i:0, flip:false};
  renderStudy(); enter();
}
function renderStudy(){
  const q = R.list[R.i];
  app.innerHTML = top("Flashcards", "codex", `<span class="pill">${R.i + 1}/${R.list.length}</span>`) + `
  <button class="fc big ${R.flip ? "flip" : ""}" data-act="studyFlip" style="--c:${SEC[q.s].c}"><div class="in"><div class="face front"><small>${SEC[q.s].name} · Stage ${q.st}</small><b>${esc(q.t)}</b><p>${esc(q.q)}</p><span>Tap to reveal the takeaway</span></div><div class="face back"><small>${esc(q.t)}</small><b style="font-size:19px;line-height:1.35">${esc(q.k)}</b><p>Answer: ${esc(q.o[q.a])}</p></div></div></button>
  <div class="row" style="margin-top:14px"><button class="btn ghost sp" data-act="studyPrev" ${R.i ? "" : "disabled"}>‹ Prev</button><button class="btn sp" data-act="studyNext">${R.i + 1 >= R.list.length ? "Done" : "Next ›"}</button></div>`;
}

/* ---------- Rapid Fire ---------- */
let rapidSec = "all";
SCREENS.rapidMenu = () => {
  app.innerHTML = top("Rapid Fire") + `
  <div class="card center" style="padding:22px 16px">
    <div style="width:84px;margin:0 auto">${ICON.rapid}</div>
    <h2 style="font-size:28px;margin-top:8px">60 seconds. Go.</h2>
    <p class="muted">Correct answers score 100, plus a bonus that grows with your combo. A miss costs 5 seconds. You'll review every miss with explanations at the end.</p>
    <p class="scorebig">Best: ${S.best.rapid}</p>
  </div>
  <div class="sect">Pick a section</div>
  <div class="chips">${[["all","All science"],["chem","Chem/Phys"],["bio","Bio/Biochem"],["psy","Psych/Soc"]].map(([k, l]) => `<button class="chip" data-rsec="${k}" aria-pressed="${rapidSec === k}">${l}</button>`).join("")}</div>
  <div class="sect">Difficulty</div>${diffChips()}
  <p class="small muted">Chem/Phys mixes in generated math questions. CARS lives in the campaign and Training Grounds because passages need time.</p>
  <button class="btn" data-act="rapidGo" style="width:100%;margin-top:14px">Start</button>`;
};
function startRapid(){
  clearTimers(); screen = "rapid";
  const pool = sciencePool(rapidSec, 80); markServed(pool.slice(0, 30)); save();
  if (!pool.length) { toast("No questions at that difficulty for this section yet"); return go("rapidMenu"); }
  R = {kind:"rapid", pool, pi:0, t:60, score:0, combo:0, best:0, right:0, total:0, misses:[], end:performance.now() + 60000, lock:false};
  rapidQ(); MUSIC.play("rapid");
  const tick = () => {
    if (!R || R.kind !== "rapid") return;
    const left = Math.max(0, (R.end - performance.now()) / 1000);
    const bar = document.getElementById("tbar"), tl = document.getElementById("tleft");
    if (bar) bar.style.width = (left / 60 * 100) + "%"; if (tl) tl.textContent = Math.ceil(left) + "s";
    if (left <= 0) return rapidEnd();
    timers.push(requestAnimationFrame(tick));
  };
  timers.push(requestAnimationFrame(tick));
}
function rapidQ(){
  if (R.pi >= R.pool.length) { shuffle(R.pool); R.pi = 0; }
  R.cur = prep(R.pool[R.pi++]); R.lock = false;
  app.innerHTML = `<div class="top"><button class="iconbtn" data-go="rapidMenu" aria-label="Quit">✕</button><div class="title sp scorebig" id="score" style="font-size:28px">${R.score}</div><span class="pill" id="tleft">60s</span></div>
  <div class="timer"><i id="tbar" style="width:100%"></i></div>
  <div class="card" id="rcard">${metaHTML(R.cur.q, R.combo > 1 ? "Combo x" + R.combo : "")}
  <p class="qtext">${esc(R.cur.q.q)}</p>${figHTML(R.cur.q)}${optsHTML(R.cur)}</div>`;
}
function answerRapid(d){
  if (R.lock) return; R.lock = true;
  const cur = R.cur, ok = cur.order[d] === cur.q.a; R.total++;
  markOpts(cur, d); record(cur.q, ok, "rapid", cur.order[d]);
  if (ok) { R.right++; R.combo++; R.score += 100 + Math.min(R.combo - 1, 10) * 25; S.maxCombo = Math.max(S.maxCombo, R.combo); if (R.combo >= 5) award("combo5"); if (R.combo >= 10) award("combo10"); sfx("ok"); anim("rcard", "flash-ok"); }
  else { R.combo = 0; R.end -= 5000; R.misses.push({cur, d}); sfx("bad"); anim("rcard", "flash-bad"); }
  const sc = document.getElementById("score"); if (sc) sc.textContent = R.score;
  setTimeout(() => { if (R && R.kind === "rapid" && performance.now() < R.end) rapidQ(); }, ok ? 380 : 900);
}
function rapidEnd(){
  const r = R; R = {kind:"rapidDone"}; clearTimers();
  const newBest = r.score > S.best.rapid; if (newBest) S.best.rapid = r.score;
  if (r.score >= 1500) award("rapid");
  addXP(r.right * 5); const coins = Math.floor(r.score / 100); S.coins += coins; save(); sfx("win"); MUSIC.play("victory"); if (newBest) confetti(140);
  app.innerHTML = top("Time!", "rapidMenu") + `
  <div class="card center" style="padding:22px">
    <div class="scorebig" style="font-size:54px">${r.score}</div>
    <p style="margin:0;font-weight:900;color:${newBest ? "var(--gold)" : "var(--mute)"}">${newBest ? "New personal best!" : "Best: " + S.best.rapid}</p>
    <div class="reward"><span class="pill">${r.right}/${r.total} correct</span><span class="pill">+${r.right * 5} XP</span><span class="pill">${COIN}+${coins}</span></div>
    <div class="stack"><button class="btn" data-act="rapidGo">Play again</button><button class="btn ghost" data-go="home">Home</button></div>
  </div>
  ${r.misses.length ? `<div class="sect">Review your misses</div><div class="stack">${r.misses.map(m => `<details class="miss"><summary>${esc(m.cur.q.q)}</summary>${explainHTML(m.cur.q, m.cur.order, m.d, false)}</details>`).join("")}</div>` : `<p class="center muted" style="margin-top:16px">No misses. Ice cold.</p>`}`;
}

/* ---------- Weak Spots ---------- */
SCREENS.review = () => {
  const n = S.missed.length, secOf = id => String(id).startsWith("g:") ? "chem" : (BYID[id] || {}).s;
  const bySec = ORDER.map(s => [s, S.missed.filter(id => secOf(id) === s).length]);
  app.innerHTML = top("Weak Spots") + `
  <div class="card center" style="padding:22px">
    <div style="width:70px;margin:0 auto">${ICON.review}</div>
    <h2 style="font-size:30px;margin-top:6px">${n} to fix</h2>
    <p class="muted">Every question you miss anywhere lands here. Get it right and it leaves the list. Fixed so far: ${S.reviewCleared}.</p>
    <div class="chips" style="justify-content:center;margin:10px 0">${bySec.map(([s, c]) => `<span class="pill" style="color:${SEC[s].c}">${SEC[s].name}: ${c}</span>`).join("")}</div>
    <div class="sect" style="justify-content:center">Difficulty</div>${diffChips()}
    <button class="btn" data-act="reviewGo" style="width:100%;margin-top:12px" ${n ? "" : "disabled"}>${n ? "Review up to 10" : "Nothing to fix yet. Go battle!"}</button>
  </div>`;
};
function startReview(){
  clearTimers(); screen = "reviewRun";
  const qs = shuffle(S.missed.map(getQ).filter(q => q && dOK(q))).slice(0, 10);
  if (!qs.length) { toast("No missed questions at that difficulty"); return go("review"); }
  R = {kind:"review", list:qs.map(prep), i:0, right:0, done:false};
  renderReview();
}
function renderReview(){
  const cur = R.list[R.i];
  app.innerHTML = top("Weak Spots", "review", `<span class="pill">${R.i + 1}/${R.list.length}</span>`) + `
  ${cur.q.p ? `<button class="btn ghost passbtn" data-act="passage">Read the passage</button>` : ""}
  <div class="card">${metaHTML(cur.q)}<p class="qtext">${esc(cur.q.q)}</p>${figHTML(cur.q)}${optsHTML(cur)}<div id="explain"></div></div>`;
}
function answerReview(d){
  if (R.done) return; R.done = true;
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a;
  markOpts(cur, d); record(cur.q, ok, "review", cur.order[d]); sfx(ok ? "ok" : "bad");
  if (ok) { R.right++; addXP(8); save(); }
  const last = R.i + 1 >= R.list.length, ex = document.getElementById("explain");
  ex.innerHTML = `<div class="explain">${ok ? '<div class="pill" style="margin-bottom:8px;color:var(--ok)">Fixed! Removed from Weak Spots</div>' : ""}${explainHTML(cur.q, cur.order, d, ok)}<button class="btn" data-act="nextReview" style="width:100%">${last ? "Finish" : "Next ›"}</button></div>`;
  setTimeout(() => ex.scrollIntoView({behavior:"smooth", block:"start"}), 250);
}
function nextReview(){
  if (R.i + 1 >= R.list.length) {
    sfx("win");
    app.innerHTML = top("Review done", "home") + `<div class="card center" style="padding:24px"><h2 style="font-size:30px">${R.right}/${R.list.length} fixed</h2><p class="muted">${S.missed.length} still on your list.</p><div class="stack"><button class="btn" data-go="review">Back to Weak Spots</button><button class="btn ghost" data-go="home">Home</button></div></div>`;
    return;
  }
  R.i++; R.done = false;
  const pPrev = R.list[R.i - 1].q.p, pNow = R.list[R.i].q.p;
  renderReview(); enter(); window.scrollTo(0, 0);
  if (pNow && pNow !== pPrev) openPassage(pNow, true);
}

/* ---------- Profile, badges, shop ---------- */
/* ---------------- Weak Spots (study plan) and Mini Courses ---------------- */
let planSec = "all", crsSec = "chem", curCourse = null, crsFrom = "courses", crsQuery = "", crsChk = {}, crsEx = {};
const pctOf = x => Math.round(x * 100);
const STATUS = {weak:["Needs work", "st-weak"], close:["Getting there", "st-close"], mastered:["Mastered", "st-ok"], few:["Not enough tries", "st-few"]};
const SPQ = window.SPQ || [], QBA = QB.concat(SPQ);
function planData(){ return window.CRS ? CRS.analyze(S, QBA) : {items:[]}; }
const unitName = c => `${c} · ${CAT[c] || ""}`;
function planCard(it){
  const c = it.course, title = c ? c.t : (CAT[it.unit] || it.unit), sub = `${SEC[it.s] ? SEC[it.s].name : ""} · ${c ? unitName(c.c[0]) : it.unit}`;
  const sig = [it.wrong && `${it.wrong} wrong`, it.slow && `${it.slow} slow`, it.help && `${it.help} with help or guessed`, it.cm && `${it.cm} confident miss${it.cm === 1 ? "" : "es"}`].filter(Boolean).join(" · ");
  const traps = it.traps.slice(0, 2).map(t => `<div class="trap"><small>You picked</small><b>${esc(t.pick)}</b><small>Why that's wrong</small><span>${esc(t.why)}</span><small>Correct answer</small><span class="ok">${esc(t.right)}</span></div>`).join("");
  return `<div class="plan-card ${it.status}"><div class="pc-top"><div><small>${esc(sub)}</small><b>${esc(title)}</b></div><span class="stpill ${STATUS[it.status][1]}">${STATUS[it.status][0]}</span></div>
  <div class="pbar"><i style="width:${Math.max(4, pctOf(it.score))}%"></i></div><p class="small muted" style="margin:4px 0 0">${pctOf(it.score)}% on your last ${it.n} tr${it.n === 1 ? "y" : "ies"}${sig ? " · " + sig : ""}</p>
  ${traps ? `<div class="traps">${traps}</div>` : ""}
  <div class="pc-btns">${c ? `<button class="btn sp" data-go="course:${c.id}" data-from="plan">Mini course ›</button>` : `<span class="small muted sp">Mini course for this unit is coming in a later update</span>`}<button class="btn ghost" data-plpr="${it.key}">Practice 10</button></div></div>`;
}
SCREENS.plan = () => {
  const A = planData(), its = A.items.filter(it => planSec === "all" || it.s === planSec);
  const weak = its.filter(i => i.status === "weak"), close = its.filter(i => i.status === "close"), mast = its.filter(i => i.status === "mastered"), few = its.filter(i => i.status === "few");
  const tries = (S.log || []).length + Object.values(S.seen || {}).reduce((a, b) => a + b.n, 0);
  app.innerHTML = top("Weak Spots") + `
  <p class="muted" style="margin:0 0 10px">Your study plan, built from your recent answers. Wrong answers, correct answers after a hint or 50/50, and slow correct answers all count. A topic is mastered at 80% or better on your recent tries.</p>
  ${its.length ? whyPanel() : ""}
  <div class="chips">${["all"].concat(ORDER).map(s => `<button class="chip" data-plsec="${s}" aria-pressed="${planSec === s}">${s === "all" ? "All" : SEC[s].name}</button>`).join("")}</div>
  ${!its.length ? `<div class="card center" style="padding:22px;margin-top:14px"><b>No answers here yet</b><p class="muted">Answer some questions in any mode and your weak spots show up here, with mini courses to fix them.</p><button class="btn" data-go="train">Go to Training Grounds</button></div>` : ""}
  ${weak.length ? `<div class="sect">Needs work <span class="small muted">${weak.length}</span></div>${weak.map(planCard).join("")}` : its.length ? `<div class="card" style="padding:14px;margin-top:14px"><b>Nothing needs work right now.</b><p class="small muted" style="margin:4px 0 0">Keep practicing to confirm your strong topics.</p></div>` : ""}
  ${close.length ? `<div class="sect">Getting there <span class="small muted">${close.length}</span></div>${close.map(planCard).join("")}` : ""}
  ${mast.length ? `<div class="sect">Mastered <span class="small muted">${mast.length}</span></div><div class="chips">${mast.map(it => it.course ? `<button class="chip done" data-go="course:${it.course.id}" data-from="plan">${esc(it.course.t)} ${pctOf(it.score)}%</button>` : `<span class="chip done">${esc(it.unit)} ${pctOf(it.score)}%</span>`).join("")}</div>` : ""}
  ${few.length ? `<div class="sect">Not enough tries yet <span class="small muted">${few.length}</span></div><div class="chips">${few.map(it => it.course ? `<button class="chip" data-go="course:${it.course.id}" data-from="plan">${esc(it.course.t)}</button>` : `<span class="chip">${esc(it.unit)}</span>`).join("")}</div>` : ""}
  <button class="btn ghost" data-go="courses" style="width:100%;margin-top:18px">Browse all mini courses</button>
  <p class="small muted center" style="margin-top:10px">Based on ${tries.toLocaleString()} answers.</p>`;
};
function practiceEnd(r, key, back){
  const xp = r.right * 8, coins = r.right * 2; addXP(xp); S.coins += coins; save(); sfx("win"); MUSIC.play("victory"); if (r.right === r.list.length) confetti(120);
  const ivNext = srsUpdate(key, r.right / r.list.length);
  const it = planData().items.find(x => x.key === key), c = CRS.get(key), name = c ? c.t : (CAT[(key.split(":")[2])] || key);
  const st = it ? STATUS[it.status] : null;
  app.innerHTML = top("Practice complete", back) + `<div class="card center" style="padding:22px"><div class="scorebig" style="font-size:50px">${r.right}/${r.list.length}</div><div class="reward"><span class="pill">+${xp} XP</span><span class="pill">${COIN}+${coins}</span></div>
    <p style="margin:12px 0 4px;font-weight:800">${esc(name)}</p>${it ? `<p class="small muted" style="margin:0 0 6px">Recent score now ${pctOf(it.score)}% on ${it.n} tries</p><span class="stpill ${st[1]}">${st[0]}</span>` : ""}<p class="small muted" style="margin:8px 0 0">Next review in ${ivNext} day${ivNext === 1 ? "" : "s"}.</p>
    <div class="stack" style="margin-top:16px"><button class="btn" data-plpr="${key}" data-from="${back}">Practice again</button>${c ? `<button class="btn ghost" data-go="course:${c.id}">Open the mini course</button>` : ""}<button class="btn ghost" data-go="${back}">${{course:"Back to the course", due:"Back to Due Today", studyplan:"Back to Study Plan"}[back] || "Back to Weak Spots"}</button></div></div>`;
  enter();
}
let planBack = "plan";
function crsOrder(l){ if (!l.some(q => q.p)) return shuffle(l); const g = [], by = {}; l.forEach(q => { const k = q.p || q.id; if (!by[k]) { by[k] = []; g.push(by[k]); } by[k].push(q); }); return g.flatMap(x => x); }
function planPractice(key, back){ planBack = ["course", "due", "studyplan"].includes(back) ? back : "plan";
  let list;
  if (key.startsWith("u:")) { const [, s, c] = key.split(":"); const sc = q => { const sn = S.seen[q.id]; return !sn ? 1 : sn.n > sn.c ? 0 : 2 + sn.n; };
    list = shuffle(QB.filter(q => q.s === s && q.c === c)).sort((a, b) => sc(a) - sc(b)).slice(0, 10); }
  else list = CRS.poolFor(key, QB, S, 10);
  if (!list.length) return toast("No questions for this yet");
  startQuiz({title:"Weak spot practice", list:crsOrder(list).map(prep), back:planBack, mode:"plan", onEnd:r => practiceEnd(r, key, planBack)});
}
function crsStatus(id, map){ const it = map[id]; if (it && it.status !== "few") return it.status; const p = (S.crs || {})[id]; return p && p.done ? "done" : it ? "few" : "new"; }
const CST = {weak:["Needs work", "st-weak"], close:["Getting there", "st-close"], mastered:["Mastered", "st-ok"], done:["Completed", "st-done"], few:["Started", "st-few"], new:["New", "st-new"]};
SCREENS.courses = () => {
  const map = {}; planData().items.forEach(it => { if (it.course) map[it.course.id] = it; });
  const list = (window.COURSES || []).filter(c => c.s === crsSec), q = crsQuery.trim().toLowerCase();
  const shown = q ? list.filter(c => (c.t + " " + c.c.join(" ") + " " + (c.sum || []).join(" ")).toLowerCase().includes(q)) : list;
  const units = (SEC_CATS[crsSec] || []).filter(u => shown.some(c => c.c[0] === u));
  const count = s => (window.COURSES || []).filter(c => c.s === s).length;
  app.innerHTML = top("Mini Courses") + `
  <p class="muted" style="margin:0 0 10px">Short lessons on every MCAT topic, each with diagrams, worked examples, common traps, a quick check and practice questions.</p>
  <div class="chips">${ORDER.map(s => `<button class="chip" data-crsec="${s}" aria-pressed="${crsSec === s}">${SEC[s].name} ${count(s)}</button>`).join("")}</div>
  ${list.length ? `<input class="crs-search" id="crsSearch" type="search" placeholder="Search ${SEC[crsSec].name} courses" value="${esc(crsQuery)}" aria-label="Search courses">` : ""}
  ${!list.length ? `<div class="card center" style="padding:22px;margin-top:14px"><b>${SEC[crsSec].name} mini courses are coming next</b><p class="muted">More courses for this section are on the way.</p></div>` : ""}
  ${units.map(u => `<div class="sect" style="font-size:16px">${esc(unitName(u))}</div><div class="crs-list">${shown.filter(c => c.c[0] === u).map(c => { const st = crsStatus(c.id, map); return `<button class="crs-row" data-go="course:${c.id}" data-from="courses"><div><b>${esc(c.t)}</b><span>${c.mins || 6} min · ${(c.pq || []).length + (c.qc || []).length} new questions</span></div><span class="stpill ${CST[st][1]}">${CST[st][0]}</span></button>`; }).join("")}</div>`).join("")}
  ${list.length && !shown.length ? `<p class="muted center" style="margin-top:16px">No course matches "${esc(crsQuery)}".</p>` : ""}`;
  const inp = document.getElementById("crsSearch"); if (inp) inp.oninput = () => { crsQuery = inp.value; const pos = inp.selectionStart; SCREENS.courses(); const n = document.getElementById("crsSearch"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
};
function qcBlock(c, i){
  const q = QB.find(x => x.id === `cq:${c.id}:c${i}`); if (!q) return "";
  const st = crsChk[q.id] || (crsChk[q.id] = {order:shuffle([0, 1, 2, 3]), pick:null}), done = st.pick != null;
  return `<div class="qc" id="qc${i}"><p class="qc-q"><small>Question ${i + 1}</small>${esc(q.q)}</p>${figHTML(q)}<div class="opts">${st.order.map((o, d) => `<button class="opt ${done ? (o === 0 ? "right" : d === st.pick ? "wrong" : "dim") : ""}" data-qc="${i}:${d}" ${done ? "disabled" : ""}><span class="L">${"ABCD"[d]}</span><span>${esc(q.o[o])}</span></button>`).join("")}</div>
  ${done ? `<div class="takeaway"><small>${st.order[st.pick] === 0 ? "Correct" : "Not quite"}</small>${esc(q.w[st.order[st.pick]])}${st.order[st.pick] !== 0 ? `<br><span class="muted">${esc(q.w[0])}</span>` : ""}</div>` : ""}</div>`;
}
SCREENS.course = id => {
  if (id) curCourse = id; const c = CRS.get(curCourse); if (!c) return go("courses");
  const it = planData().items.find(x => x.key === c.id), prog = (S.crs || {})[c.id] || {};
  const back = crsFrom === "plan" ? "plan" : "courses";
  const fig = g => { const svg = g && window.DIAG ? DIAG.render(g) : ""; return svg ? `<figure class="dg" data-act="dgZoom">${svg}</figure>` : ""; };
  const exs = (c.ex || []).map((e, i) => { const k = crsEx[c.id + i] || 0; return `<div class="ex"><p><small>Example ${i + 1}</small>${esc(e.q)}</p>${e.g ? fig(e.g) : ""}<ol>${e.steps.slice(0, k).map(s => `<li>${esc(s)}</li>`).join("")}</ol>${k >= e.steps.length ? `<div class="takeaway"><small>Answer</small>${esc(e.a)}</div>` : `<button class="btn ghost" data-exstep="${i}">${k ? "Next step" : "Show the solution step by step"}</button>`}</div>`; }).join("");
  const chkN = (c.qc || []).length, chkDone = (c.qc || []).filter((_, i) => (crsChk[`cq:${c.id}:c${i}`] || {}).pick != null).length;
  app.innerHTML = top("Mini Course", back) + `
  <div class="crs-head"><small>${esc(SEC[c.s].name)} · ${esc(unitName(c.c[0]))}</small><h2>${esc(c.t)}</h2><p class="small muted">${c.mins || 6} min${it && it.status !== "few" ? ` · Your recent score: ${pctOf(it.score)}% (${it.n} tries)` : ""}${prog.done ? " · Quick check: " + prog.chk + "/" + chkN : ""}</p></div>
  <div class="card lesson"><div class="lh">Key ideas</div><ul class="keys">${(c.sum || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
  ${(c.L || []).map(l => `<div class="card lesson"><div class="lh">${esc(l.h)}</div>${String(l.p).split("\n").map(p => `<p>${esc(p)}</p>`).join("")}${l.eq ? `<div class="eqbox">${l.eq.map(e => `<div>${esc(e)}</div>`).join("")}</div>` : ""}${fig(l.g)}</div>`).join("")}
  ${exs ? `<div class="sect">Worked examples</div>${exs}` : ""}
  ${(c.tr || []).length ? `<div class="sect">Common traps</div><div class="card lesson">${c.tr.map(([t, f]) => `<div class="trapitem"><b>${esc(t)}</b><span>${esc(f)}</span></div>`).join("")}</div>` : ""}
  ${chkN ? `<div class="sect">Quick check <span class="small muted">${chkDone}/${chkN}</span></div>${c.pass ? `<button class="btn ghost passbtn" data-crspass="${esc(c.pass.id)}" style="width:100%;margin-bottom:10px">Read the passage: ${esc(c.pass.title)}</button>` : ""}${(c.qc || []).map((_, i) => qcBlock(c, i)).join("")}` : ""}
  <button class="btn gold" data-act="crsPractice" style="width:100%;margin-top:16px">Practice 10 questions on this topic</button>
  <button class="btn ghost" data-go="${back}" style="width:100%;margin-top:10px">${back === "plan" ? "Back to Weak Spots" : "Back to all courses"}</button>`;
};
function crsAnswer(i, d){
  const c = CRS.get(curCourse), q = QB.find(x => x.id === `cq:${c.id}:c${i}`), st = crsChk[q.id]; if (!q || st.pick != null) return;
  QSHOW = {id:q.id, t:QSHOW.id === q.id ? QSHOW.t : Date.now(), help:false};
  st.pick = d; const ok = st.order[d] === 0; record(q, ok, "course", st.order[d]); sfx(ok ? "ok" : "bad");
  const n = (c.qc || []).length, res = (c.qc || []).map((_, j) => crsChk[`cq:${c.id}:c${j}`]).filter(x => x && x.pick != null);
  if (res.length === n) { S.crs = S.crs || {}; S.crs[c.id] = {done:true, chk:res.filter(x => x.order[x.pick] === 0).length, at:Date.now()}; addXP(10); save(); }
  const y = window.scrollY; SCREENS.course(); window.scrollTo(0, y);
}

/* ================= Learning tools: confidence, miss reasons, spaced review, mixed practice, timed sections, study plan ================= */
const CONF = [[2, "Sure"], [1, "Unsure"], [0, "Guess"]];
const WHY = [["k", "Didn't know it", "Content gap: study the mini course for this topic, then practice it."], ["r", "Misread it", "Slow down: reread the question stem and underline what it asks before looking at choices."], ["t", "Fell for a trap", "Before picking, say why each wrong choice is wrong. Watch for extreme words and true-but-irrelevant choices."], ["m", "Rushed / out of time", "Pacing: aim for about 1.5 minutes per science question and 10 minutes per CARS passage."]];
const confOn = () => S.confAsk !== false;
function confHTML(){ return confOn() ? `<div class="conf" id="conf"><small>How sure are you?</small>${CONF.map(([v, n]) => `<button class="chip" data-conf="${v}" aria-pressed="false">${n}</button>`).join("")}</div>` : ""; }
function setConf(v){ QSHOW.conf = v; document.querySelectorAll("[data-conf]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.conf === v ? "true" : "false")); sfx("tap"); }
function confNote(ok){ const c = QSHOW.conf; if (c == null) return ""; if (!ok && c === 2) return `<div class="confnote bad"><b>Confident miss.</b> You were sure, so this is probably a misconception. It's saved to <i>Fix confident misses</i> in Weak Spots.</div>`; if (ok && c === 0) return `<div class="confnote"><b>Lucky guess.</b> This counts as shaky until you get it right when you're sure.</div>`; return ""; }
function whyHTML(q){ return `<div class="whymiss" data-whyq="${esc(q.id)}"><small>Why did you miss it? (tap one)</small><div class="chips">${WHY.map(([c, n]) => `<button class="chip" data-why="${c}" aria-pressed="false">${n}</button>`).join("")}</div></div>`; }
function setWhy(b){ const box = b.closest("[data-whyq]"); if (!box) return; const id = box.dataset.whyq, c = b.dataset.why; for (let i = (S.log || []).length - 1; i >= 0; i--) if (S.log[i].i === id) { S.log[i].y = c; break; } save();
  box.querySelectorAll("[data-why]").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false")); const tip = WHY.find(w => w[0] === c); let el = box.querySelector(".whytip"); if (!el) { el = document.createElement("p"); el.className = "whytip small"; box.appendChild(el); } el.textContent = tip[2]; sfx("tap"); }

/* ---- Spaced review ---- */
const IVS = [1, 3, 7, 16, 35, 60], DAY = 864e5;
const dayStart = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
function srsSync(A){ S.srs = S.srs || {}; let ch = 0;
  for (const it of A.items) { if (it.status === "few" || S.srs[it.key]) continue; S.srs[it.key] = it.status === "mastered" ? {due:dayStart() + 7 * DAY, iv:7} : {due:dayStart(), iv:0}; ch = 1; }
  if (ch) save(); }
function srsUpdate(key, frac){ S.srs = S.srs || {}; const e = S.srs[key] || {iv:0}; let iv;
  if (frac >= .8) iv = IVS.find(x => x > e.iv) || 90; else if (frac >= .6) iv = Math.max(1, Math.min(e.iv || 1, 3)); else iv = 1;
  S.srs[key] = {due:dayStart() + iv * DAY, iv, last:Date.now()}; save(); return iv; }
function dueItems(A){ A = A || planData(); srsSync(A); const end = dayStart() + DAY, map = {}; A.items.forEach(it => map[it.key] = it);
  return Object.entries(S.srs || {}).filter(([k, e]) => e.due < end && map[k]).map(([k, e]) => Object.assign({due:e.due, iv:e.iv}, map[k])).sort((a, b) => a.due - b.due || a.score - b.score); }
const itemName = it => it.course ? it.course.t : `${it.unit} · ${CAT[it.unit] || ""}`;
SCREENS.due = () => {
  const A = planData(), due = dueItems(A), up = [];
  for (let d = 1; d <= 7; d++) { const a = dayStart() + d * DAY; up.push(Object.values(S.srs || {}).filter(e => e.due >= a && e.due < a + DAY).length); }
  app.innerHTML = top("Due Today") + `<p class="muted" style="margin:0 0 10px">Spaced review brings each topic back right before you'd start to forget it. Score 80% or better and the next review waits longer (1, 3, 7, 16, 35, then 60 days). Miss a lot and it comes back tomorrow.</p>
  ${due.length ? `<button class="btn" data-act="dueAll" style="width:100%;margin-bottom:12px">Review all due topics (${Math.min(20, due.length * 4)} questions)</button>${due.map(it => `<div class="crs-row" style="cursor:default"><div><b>${esc(itemName(it))}</b><span class="small muted">${SEC[it.s] ? SEC[it.s].name : ""} · recent ${pctOf(it.score)}% · ${it.iv ? "last gap " + it.iv + " day" + (it.iv === 1 ? "" : "s") : "first review"}</span></div><button class="btn small" data-plpr="${it.key}" data-from="due">Review</button></div>`).join("")}` : `<div class="card center" style="padding:22px"><b>Nothing is due today.</b><p class="muted">${Object.keys(S.srs || {}).length ? "Come back tomorrow, or do some mixed practice." : "Answer questions in any mode; topics you've practiced will be scheduled here."}</p><button class="btn" data-act="mixedGo">Mixed practice</button></div>`}
  <div class="sect">Coming up</div><div class="upbars">${up.map((n, i) => `<div><i style="height:${Math.min(60, n * 8) + 4}px"></i><small>${["Su","Mo","Tu","We","Th","Fr","Sa"][new Date(dayStart() + (i + 1) * DAY).getDay()]}</small><b>${n}</b></div>`).join("")}</div>`;
};
function dueAll(){ const due = dueItems(), list = [], keyOf = {};
  for (const it of due) { const pool = it.key.startsWith("u:") ? shuffle(QB.filter(q => q.s === it.s && q.c === it.unit && !q.crs)).slice(0, 4) : CRS.poolFor(it.key, QB, S, 4).slice(0, 4); pool.forEach(q => { if (!keyOf[q.id]) { keyOf[q.id] = it.key; list.push(q); } }); if (list.length >= 20) break; }
  if (!list.length) return toast("Nothing due right now");
  startQuiz({title:"Spaced review", list:crsOrder(list).map(prep), back:"due", mode:"due", onEnd:r => { const by = {}; r.list.forEach(x => { const k = keyOf[x.q.id]; (by[k] = by[k] || [0, 0])[1]++; if (x.ok) by[k][0]++; }); for (const k in by) srsUpdate(k, by[k][0] / by[k][1]); endScreen(r, "Spaced review done", "due", `${Object.keys(by).length} topics rescheduled based on how you did.`); }}); }

/* ---- Generic end screen with section breakdown ---- */
function endScreen(r, title, back, note){
  const xp = r.right * 8, coins = r.right * 2; addXP(xp); S.coins += coins; save(); sfx("win"); MUSIC.play("victory"); if (r.right === r.list.length) confetti(120);
  const by = {}; r.list.forEach(x => { const s = x.q.s; (by[s] = by[s] || [0, 0])[1]++; if (x.ok) by[s][0]++; });
  app.innerHTML = top(title, back) + `<div class="card center" style="padding:22px"><div class="scorebig" style="font-size:50px">${r.right}/${r.list.length}</div><div class="reward"><span class="pill">+${xp} XP</span><span class="pill">${COIN}+${coins}</span></div>
  ${note ? `<p class="small muted">${note}</p>` : ""}<div class="chips" style="justify-content:center;margin-top:8px">${Object.entries(by).map(([s, v]) => `<span class="chip">${SEC[s].name}: ${v[0]}/${v[1]}</span>`).join("")}</div>
  <div class="stack" style="margin-top:16px"><button class="btn" data-go="plan">See Weak Spots</button><button class="btn ghost" data-go="${back}">Back</button></div></div>`;
  enter(); }

/* ---- Mixed practice (interleaved) ---- */
function mixedGo(){
  const A = planData(), sci = ["chem", "bio", "psy"], used = new Set(), list = [];
  const add = q => { if (q && !used.has(q.id) && !q.p) { used.add(q.id); list.push(q); } };
  const weakKeys = A.items.filter(it => sci.includes(it.s) && (it.status === "weak" || it.status === "close")).slice(0, 6);
  weakKeys.forEach(it => { const p = it.key.startsWith("u:") ? shuffle(QB.filter(q => q.s === it.s && q.c === it.unit)) : CRS.poolFor(it.key, QB, S, 3); p.slice(0, 2).forEach(add); });
  const unseen = q => !S.seen[q.id] ? 0 : 1, cats = shuffle(sci.flatMap(s => SEC_CATS[s].map(c => [s, c])));
  for (let round = 0; list.length < 20 && round < 3; round++) for (const [s, c] of cats) { if (list.length >= 20) break; const p = shuffle(QB.filter(q => q.s === s && q.c === c && !q.p && !used.has(q.id))).sort((a, b) => unseen(a) - unseen(b)); add(p[0]); }
  S.mixedDay = today(); save();
  startQuiz({title:"Mixed Practice", list:shuffle(list).slice(0, 20).map(prep), back:"home", mode:"mixed", onEnd:r => endScreen(r, "Mixed practice done", "home", "Mixing topics is harder than one-unit practice, and it builds the skill of spotting which concept a question is testing.")});
}

/* ---- Timed sections and score estimate ---- */
const TLEN = {full:{sci:[59, 95], cars:[53, 90], n:"Full section"}, half:{sci:[30, 48], cars:[27, 46], n:"Half section"}, quick:{sci:[15, 24], cars:[12, 21], n:"Quick set"}};
const EST = [[0, 118], [.2, 118], [.35, 120], [.45, 122], [.55, 124], [.62, 125], [.68, 126], [.74, 127], [.8, 128], [.85, 129], [.9, 130], [.95, 131], [.98, 132], [1, 132]];
function estScaled(p){ for (let i = 1; i < EST.length; i++) if (p <= EST[i][0]) { const [x0, y0] = EST[i - 1], [x1, y1] = EST[i]; return Math.round(y0 + (y1 - y0) * (p - x0) / (x1 - x0 || 1)); } return 132; }
function latestEst(){ const L = {}; (S.tests || []).forEach(t => { if (t.n >= 12 && (!L[t.sec] || t.at > L[t.sec].at)) L[t.sec] = t; }); return L; }
let T = null, testSec = "chem", testLen = "half";
SCREENS.testMenu = () => {
  const L = latestEst(), all = ORDER.every(s => L[s]), tot = all ? ORDER.reduce((a, s) => a + L[s].scaled, 0) : null, hist = (S.tests || []).slice(-6).reverse();
  app.innerHTML = top("Test Mode") + `<p class="muted" style="margin:0 0 10px">Real MCAT timing, no explanations until the end, and a review screen to flag and revisit questions.</p>
  <div class="card" style="padding:16px"><div class="small muted" style="font-weight:800">Score estimate</div>
  <div class="scorebig" style="font-size:40px;margin:4px 0">${tot ? tot + '<span class="small muted"> / 528</span>' : '<span style="font-size:22px">Not enough sections yet</span>'}</div>
  <div class="chips">${ORDER.map(s => `<span class="chip">${SEC[s].name}: ${L[s] ? L[s].scaled : "not yet"}</span>`).join("")}</div>
  <p class="small muted" style="margin:8px 0 0">${tot ? "Sum of your latest timed section in each area." : "Take a timed section (Quick or longer) in each area to see a total."} This is a rough estimate from app questions. Official AAMC practice exams are the best predictor of your real score.</p></div>
  <div class="sect">Section</div><div class="chips">${ORDER.map(s => `<button class="chip" data-tsec="${s}" aria-pressed="${testSec === s}">${SEC[s].name}</button>`).join("")}</div>
  <div class="sect">Length</div><div class="stack">${Object.entries(TLEN).map(([k, v]) => { const [n, m] = v[testSec === "cars" ? "cars" : "sci"]; return `<button class="mode" data-tlen="${k}" aria-pressed="${testLen === k}"><div><b>${v.n}</b><span>About ${n} questions in ${m} minutes</span></div></button>`; }).join("")}</div>
  <button class="btn" data-act="testGo" style="width:100%;margin-top:14px">Start ${SEC[testSec].name} · ${TLEN[testLen].n}</button>
  ${hist.length ? `<div class="sect">Recent sections</div>${hist.map(t => `<div class="crs-row" style="cursor:default"><div><b>${SEC[t.sec].name} · ${TLEN[t.len] ? TLEN[t.len].n : ""}</b><span class="small muted">${new Date(t.at).toLocaleDateString()} · ${t.right}/${t.n} · ${t.pace}s per question</span></div><span class="pill">${t.scaled}</span></div>`).join("")}` : ""}`;
};
function buildTest(sec, len){
  const [n, min] = TLEN[len][sec === "cars" ? "cars" : "sci"], pool = QBA.filter(q => q.s === sec && !q.crs);
  const groups = {}; pool.forEach(q => { if (q.p) (groups[q.p] = groups[q.p] || []).push(q); });
  const sets = shuffle(Object.values(groups)).sort((a, b) => (a.some(q => S.seen[q.id]) ? 1 : 0) - (b.some(q => S.seen[q.id]) ? 1 : 0));
  const list = [], passTarget = sec === "cars" ? n : Math.round(n * .75);
  for (const g of sets) { if (list.length >= passTarget) break; if (sec !== "cars" && list.length + g.length > passTarget + 2) continue; list.push(...g.slice(0, 7)); }
  if (list.length < n) { const disc = shuffle(pool.filter(q => !q.p)).sort((a, b) => (S.seen[a.id] ? 1 : 0) - (S.seen[b.id] ? 1 : 0)); for (const q of disc) { if (list.length >= n) break; list.push(q); } }
  return {list:list.slice(0, sec === "cars" ? list.length : n), min};
}
function startTest(){ const {list, min} = buildTest(testSec, testLen); if (!list.length) return toast("No questions for this section yet");
  clearTimers(); closeSheet(); screen = "test"; R = null;
  T = {sec:testSec, len:testLen, list:list.map(prep), i:0, ans:{}, flag:{}, spent:list.map(() => 0), t0:Date.now(), limit:min * 60000 * list.length / TLEN[testLen][testSec === "cars" ? "cars" : "sci"][0], vt:Date.now(), rev:false};
  timers.push(setInterval(testTick, 1000)); renderTest(); enter(); if (T.list[0].q.p) openPassage(T.list[0].q.p, true); }
const clock = ms => { ms = Math.max(0, ms); const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; return m + ":" + String(s).padStart(2, "0"); };
function testTick(){ if (!T) return; const left = T.limit - (Date.now() - T.t0), el = document.getElementById("tclock"); if (el) { el.textContent = clock(left); el.classList.toggle("low", left < 5 * 60000); } if (left <= 0) { toast("Time's up"); endTest(); } }
function testLeave(){ if (T && !T.rev) { T.spent[T.i] += Date.now() - T.vt; T.vt = Date.now(); } }
function renderTest(){ const cur = T.list[T.i], a = T.ans[T.i], left = T.limit - (Date.now() - T.t0);
  app.innerHTML = `<div class="top"><button class="iconbtn" data-act="testReview" aria-label="Review">▦</button><div class="title sp">${SEC[T.sec].name} · ${T.i + 1}/${T.list.length}</div><span class="pill" id="tclock">${clock(left)}</span></div>
  ${cur.q.p ? `<button class="btn ghost passbtn" data-act="testPass">Read the passage: ${esc(PASS[cur.q.p].title)}</button>` : ""}
  <div class="card"><p class="qtext">${esc(cur.q.q)}</p>${cur.q.g && window.DIAG ? `<figure class="dg" data-act="dgZoom">${DIAG.render(cur.q.g)}</figure>` : ""}
  <div class="opts">${cur.order.map((orig, d) => `<button class="opt ${a === d ? "picked" : ""}" data-tans="${d}"><span class="L">${LET[d]}</span><span>${esc(cur.q.o[orig])}</span></button>`).join("")}</div></div>
  <div class="testnav"><button class="btn ghost" data-act="testPrev" ${T.i ? "" : "disabled"}>‹ Prev</button><button class="btn ghost ${T.flag[T.i] ? "flagged" : ""}" data-act="testFlag">${T.flag[T.i] ? "Flagged" : "Flag"}</button><button class="btn" data-act="testNext">${T.i + 1 >= T.list.length ? "Review" : "Next ›"}</button></div>`; }
function testMove(d){ testLeave(); const ni = T.i + d; if (ni >= T.list.length) return testReview(); if (ni < 0) return; const pp = T.list[T.i].q.p; T.i = ni; T.rev = false; renderTest(); window.scrollTo(0, 0); const np = T.list[T.i].q.p; if (np && np !== pp) openPassage(np, true); }
function testReview(){ testLeave(); T.rev = true; const un = T.list.filter((_, i) => T.ans[i] == null).length, fl = Object.values(T.flag).filter(Boolean).length;
  app.innerHTML = `<div class="top"><div class="title sp">Review</div><span class="pill" id="tclock">${clock(T.limit - (Date.now() - T.t0))}</span></div>
  <p class="muted">${un} unanswered · ${fl} flagged. Tap a number to go back.</p>
  <div class="tgrid">${T.list.map((_, i) => `<button class="${T.ans[i] == null ? "un" : "done"} ${T.flag[i] ? "fl" : ""}" data-tgo="${i}">${i + 1}</button>`).join("")}</div>
  <div class="stack" style="margin-top:16px"><button class="btn" data-act="testEnd">End section</button><button class="btn ghost" data-tgo="${T.i}">Back to question ${T.i + 1}</button></div>`; window.scrollTo(0, 0); }
function endTest(){ if (!T) return; testLeave(); clearTimers(); const X = T; T = null; let right = 0;
  X.list.forEach((cur, i) => { const d = X.ans[i], ok = d != null && cur.order[d] === cur.q.a; cur.ok = ok; cur.pick = d; if (ok) right++; if (d != null) { QSHOW = {id:cur.q.id, t:Date.now() - X.spent[i], help:false, conf:null}; record(cur.q, ok, "test", cur.order[d]); } });
  const n = X.list.length, pct = right / n, scaled = estScaled(pct), used = Math.min(X.limit, Date.now() - X.t0), pace = Math.round(used / 1000 / n), target = X.sec === "cars" ? 102 : 97;
  S.tests = (S.tests || []).concat([{sec:X.sec, len:X.len, n, right, pct, scaled, pace, at:Date.now()}]).slice(-60); addXP(right * 10); save(); sfx("win"); MUSIC.play("victory");
  const slow = X.list.map((c, i) => [i, X.spent[i]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  screen = "testResult"; TR = X;
  app.innerHTML = top("Section results", "testMenu") + `<div class="card center" style="padding:20px"><div class="small muted" style="font-weight:800">${SEC[X.sec].name} · ${TLEN[X.len].n}</div><div class="scorebig" style="font-size:48px">${right}/${n}</div>
  <div class="reward"><span class="pill">Estimate: ${scaled} (118 to 132)</span><span class="pill">+${right * 10} XP</span></div>
  <p class="small muted">Pace: ${pace} s per question (target about ${target} s). ${pace > target * 1.1 ? "You're running slow; practice moving on and flagging." : pace < target * .6 && pct < .7 ? "You have time to spare; slow down and reread." : "Good pacing."}</p>
  <p class="small muted">Longest questions: ${slow.map(([i, ms]) => `#${i + 1} (${Math.round(ms / 1000)} s)`).join(", ")}</p></div>
  <div class="sect">Review your answers</div><div class="tgrid">${X.list.map((c, i) => `<button class="${c.ok ? "ok" : c.pick == null ? "un" : "bad"}" data-tres="${i}">${i + 1}</button>`).join("")}</div>
  <p class="small muted">Green: right · red: wrong · grey: skipped. Tap any number to see the explanation and tag why you missed it.</p>
  <button class="btn ghost" data-go="plan" style="width:100%;margin-top:10px">See Weak Spots</button>`; enter(); }
let TR = null;
function testResItem(i){ const cur = TR.list[i]; sfx("tap");
  openSheet(`${cur.q.p ? `<button class="btn ghost" data-crspass="${esc(cur.q.p)}" style="width:100%;margin-bottom:8px">Read the passage: ${esc(PASS[cur.q.p].title)}</button>` : ""}<p class="qtext">${esc(cur.q.q)}</p>${cur.q.g && window.DIAG ? `<figure class="dg">${DIAG.render(cur.q.g)}</figure>` : ""}<div class="explain">${explainHTML(cur.q, cur.order, cur.pick == null ? -1 : cur.pick, cur.ok)}</div><button class="btn" data-act="closesheet" style="width:100%">Back</button>`); }

/* ---- Science passages (untimed practice) ---- */
let spSec = "chem";
SCREENS.spass = () => {
  const ids = Object.keys(PASS).filter(id => PASS[id].sci && PASS[id].s === spSec);
  app.innerHTML = top("Science Passages") + `<p class="muted" style="margin:0 0 10px">On the real MCAT most science questions come with a passage about an experiment. Read the setup, study the table or graph, then answer. Tap the figure to zoom in.</p>
  <div class="chips">${["chem", "bio", "psy"].map(s => `<button class="chip" data-spsec="${s}" aria-pressed="${spSec === s}">${SEC[s].name} ${Object.keys(PASS).filter(id => PASS[id].sci && PASS[id].s === s).length}</button>`).join("")}</div>
  ${ids.map(id => { const qs = SPQ.filter(q => q.p === id), done = qs.filter(q => S.seen[q.id]).length, right = qs.filter(q => S.seen[q.id] && S.seen[q.id].c > 0).length, c = qs[0] && qs[0].c;
    return `<button class="crs-row" data-sprun="${id}"><div><b>${esc(PASS[id].title)}</b><span class="small muted">${esc(c || "")} · ${esc(CAT[c] || "")} · ${qs.length} questions</span></div><span class="pill">${done ? right + "/" + qs.length : "New"}</span></button>`; }).join("")}
  <p class="small muted" style="margin-top:12px">These passages also appear in timed sections in Test Mode.</p>`;
};
function spRun(id){ const qs = SPQ.filter(q => q.p === id); if (!qs.length) return;
  startQuiz({title:PASS[id].title, list:qs.map(prep), back:"spass", mode:"spass", onEnd:r => endScreen(r, "Passage complete", "spass", "Science passages test reading data and reasoning from an experiment, not just recall.")}); }

/* ---- Study plan ---- */
function planPhase(days){ return days > 90 ? ["Content review", "Learn each topic once through the mini courses, with daily practice and spaced review."] : days > 28 ? ["Practice and application", "Shift toward mixed practice, timed sections and fixing weak spots. Start official AAMC materials."] : ["Final stretch", "Full-length practice exams (official AAMC), timed sections, and review of your misses. Light new content only."]; }
function todayCount(pred){ const t0 = dayStart(); return (S.log || []).filter(e => e.t >= t0 && (!pred || pred(e))).length; }
function nextUnit(){ const ord = ["chem", "bio", "psy"], s = ord[new Date().getDate() % 3], cov = SEC_CATS[s].map(c => { const qs = QB.filter(q => q.s === s && q.c === c); return [c, qs.filter(q => S.seen[q.id]).length / Math.max(1, qs.length)]; }).sort((a, b) => a[1] - b[1]); return [s, cov[0][0], cov[0][1]]; }
SCREENS.studyplan = () => {
  const P = S.splan;
  if (!P || !P.exam) { app.innerHTML = top("Study Plan") + `<p class="muted">Tell the app your test date and how much you can study, and it builds each day's plan from your Weak Spots, spaced reviews and timed practice.</p>
    <div class="card" style="padding:16px"><label class="small" style="font-weight:800">MCAT test date</label><input type="date" id="spDate" class="crs-search" style="margin:6px 0 12px" min="${new Date().toISOString().slice(0, 10)}">
    <label class="small" style="font-weight:800">Hours you can study per week</label><select id="spHrs" class="crs-search" style="margin-top:6px">${[5, 10, 15, 20, 25, 30, 40].map(h => `<option value="${h}" ${h === 15 ? "selected" : ""}>${h} hours</option>`).join("")}</select>
    <button class="btn" data-act="spSave" style="width:100%;margin-top:14px">Build my plan</button></div>`; return; }
  const exam = new Date(P.exam + "T08:00:00"), days = Math.ceil((exam - Date.now()) / DAY), [ph, phd] = planPhase(days), mins = Math.round(P.hrs * 60 / 7), goalQ = Math.max(10, Math.round(mins / 3));
  const A = planData(), due = dueItems(A), weak = A.items.filter(it => it.status === "weak" && it.course).slice(0, 2), [us, uc, ucov] = nextUnit(), done = todayCount(), dow = new Date().getDay();
  const testDay = days <= 28 ? dow % 2 === 0 : days <= 90 ? (dow === 2 || dow === 5) : dow === 6;
  const testedToday = (S.tests || []).some(t => t.at >= dayStart()), carsToday = todayCount(e => e.s === "cars"), mixedToday = S.mixedDay === today();
  const tasks = [];
  tasks.push({t:due.length ? `Spaced review: ${due.length} topic${due.length === 1 ? "" : "s"} due` : "Spaced review: all caught up", d:!due.length, b:due.length ? `<button class="btn small" data-go="due">Go</button>` : ""});
  weak.forEach(it => tasks.push({t:`Fix a weak spot: ${it.course.t} (${pctOf(it.score)}%)`, d:todayCount(e => e.k === it.key) >= 5, b:`<button class="btn small" data-go="course:${it.course.id}" data-from="studyplan">Course</button>`}));
  if (days > 28) tasks.push({t:`New content: ${SEC[us].name} ${uc} · ${CAT[uc] || ""} (${pctOf(ucov)}% seen)`, d:todayCount(e => e.c === uc) >= 8, b:`<button class="btn small" data-plpr="u:${us}:${uc}" data-from="studyplan">Practice</button>`});
  tasks.push({t:"CARS: one passage", d:carsToday >= 4, b:`<button class="btn small" data-act="spCars">Go</button>`});
  if (days <= 120) { const nx = Object.keys(PASS).filter(id => PASS[id].sci).find(id => !SPQ.some(q => q.p === id && S.seen[q.id])); if (nx) tasks.push({t:`Science passage: ${PASS[nx].title}`, d:todayCount(e => String(e.i).startsWith("sp:")) >= 5, b:`<button class="btn small" data-sprun="${nx}">Go</button>`}); }
  if (days <= 90) tasks.push({t:"Mixed practice: 20 questions", d:mixedToday, b:`<button class="btn small" data-act="mixedGo">Go</button>`});
  if (testDay) tasks.push({t:`Timed section (${days <= 28 ? "full" : days <= 90 ? "half" : "quick"})`, d:testedToday, b:`<button class="btn small" data-act="spTest" data-tl="${days <= 28 ? "full" : days <= 90 ? "half" : "quick"}">Go</button>`});
  if (days <= 60 && (dow === 0 || dow === 6)) tasks.push({t:"Weekend: take an official AAMC full-length practice exam (outside the app) and review it", d:false, b:""});
  app.innerHTML = top("Study Plan") + `<div class="card" style="padding:16px"><div class="small muted" style="font-weight:800">${days > 0 ? days + " days until your MCAT" : "Test day has passed"} · ${exam.toLocaleDateString()}</div>
  <div style="font-size:22px;font-weight:900;margin:4px 0">${ph}</div><p class="small muted" style="margin:0">${phd}</p></div>
  <div class="sect">Today <span class="small muted">goal about ${goalQ} questions (${mins} min)</span></div>
  <div class="bar" style="margin-bottom:10px"><i style="width:${Math.min(100, 100 * done / goalQ)}%"></i></div><p class="small muted" style="margin:-4px 0 10px">${done} answered today</p>
  ${tasks.map(k => `<div class="crs-row task ${k.d ? "done" : ""}" style="cursor:default"><div><b>${k.d ? "✓ " : ""}${esc(k.t)}</b></div>${k.d ? "" : k.b}</div>`).join("")}
  <div class="sect">Settings</div><div class="stack"><button class="btn ghost" data-act="confToggle">Ask "How sure are you?" before answering: ${confOn() ? "On" : "Off"}</button><button class="btn ghost" data-act="spReset">Change test date or hours</button></div>`;
};
function spCars(){ const groups = {}; QB.filter(q => q.s === "cars" && q.p && !q.crs).forEach(q => (groups[q.p] = groups[q.p] || []).push(q)); const sets = Object.values(groups).sort((a, b) => a.filter(q => S.seen[q.id]).length - b.filter(q => S.seen[q.id]).length); const g = sets[0]; if (!g) return;
  startQuiz({title:"CARS passage", list:g.map(prep), back:"studyplan", mode:"plan", onEnd:r => endScreen(r, "Passage done", "studyplan", "Aim for about 10 minutes per passage, questions included.")}); }

/* ---- Confident misses set ---- */
function confMisses(){ const last = {}; (S.log || []).forEach(e => last[e.i] = e); return Object.values(last).filter(e => !e.ok && e.cf === 2).map(e => QBA.find(q => q.id === e.i)).filter(Boolean); }
function confGo(){ const l = confMisses().slice(-15); if (!l.length) return toast("No confident misses right now");
  startQuiz({title:"Fix confident misses", list:crsOrder(l).map(prep), back:"plan", mode:"plan", onEnd:r => endScreen(r, "Misconceptions reviewed", "plan", "Questions you now get right drop off this list.")}); }
function whyPanel(){ const t0 = Date.now() - 60 * DAY, w = (S.log || []).filter(e => !e.ok && e.t > t0), tagged = w.filter(e => e.y), cm = confMisses().length;
  const cnt = {}; tagged.forEach(e => cnt[e.y] = (cnt[e.y] || 0) + 1); const topW = WHY.slice().sort((a, b) => (cnt[b[0]] || 0) - (cnt[a[0]] || 0))[0];
  return `<div class="card" style="padding:14px;margin-bottom:12px"><b>Why you miss questions</b>${tagged.length ? `<div class="whybars">${WHY.map(([c, n]) => `<div><span>${n}</span><i style="width:${Math.round(100 * (cnt[c] || 0) / tagged.length)}%"></i><b>${cnt[c] || 0}</b></div>`).join("")}</div><p class="small" style="margin:8px 0 0"><b>Biggest pattern:</b> ${esc(topW[2])}</p>` : `<p class="small muted" style="margin:6px 0 0">After a wrong answer, tap why you missed it. Patterns show up here.</p>`}
  <p class="small muted" style="margin:6px 0 0">${tagged.length} of ${w.length} misses in the last 60 days tagged.</p>${cm ? `<button class="btn" data-act="confGo" style="width:100%;margin-top:10px">Fix confident misses (${cm})</button>` : ""}</div>`; }

SCREENS.profile = () => {
  const L = lvlOf(S.xp), total = Object.values(S.stats).reduce((a, b) => a + b.n, 0);
  const item = (kind, key, label, price, svg) => { const own = S.owned[kind].includes(key), eq = (kind === "colors" ? S.color : S.hat) === key; return `<button class="item ${eq ? "eq" : ""}" data-buy="${kind}|${key}">${svg}<div>${label}</div><div class="small" style="color:${own ? "var(--mute)" : "var(--gold)"}">${eq ? "Equipped" : own ? "Owned" : COIN + price}</div></button>`; };
  app.innerHTML = top("Profile") + `
  <div class="hero"><div class="ava">${heroSVG()}</div><div><div class="lvl">Level ${L} · ${esc(titleOf(L))}</div><h2>${esc(S.name)}</h2><div class="stats3"><span class="pill">${COIN}${S.coins}</span><span class="pill">${S.xp} XP</span><span class="pill">Best combo ${S.maxCombo}</span></div></div></div>
  <div class="sect">Your stats <span class="small muted">${total} answered</span></div>
  <div class="card">${ORDER.map(s => { const a = acc(s), st = S.stats[s] || {n:0}; return `<div class="secbar" style="--c:${SEC[s].c}"><span>${SEC[s].name}</span><div class="bar"><i style="width:${a || 0}%"></i></div><span>${a == null ? "–" : a + "%"}</span></div>`; }).join("")}
  <p class="small muted" style="margin:8px 0 0">Accuracy across every mode. Rapid Fire bests: ${S.best.rapid}. Parkour best: ${S.best.parkour}/5.</p></div>
  <div class="sect">By AAMC category <span class="small muted">where to focus</span></div>
  <div class="card">${ORDER.map(s => { const rows = SEC_CATS[s].filter(c => S.cstats[c] && S.cstats[c].n); return rows.length ? `<div class="small" style="color:${SEC[s].c};font-weight:900;margin:6px 0 2px">${SEC[s].name}</div>` + rows.map(c => { const v = S.cstats[c], p = Math.round(100 * v.c / v.n); return `<div class="secbar" style="--c:${p >= 75 ? "var(--ok)" : p >= 50 ? "var(--gold)" : "var(--bad)"}"><span title="${esc(CAT[c])}">${c}</span><div class="bar"><i style="width:${p}%"></i></div><span>${p}%</span></div>`; }).join("") : ""; }).join("") || '<p class="muted" style="margin:0">Answer some questions to see your strengths by category.</p>'}</div>
  <div class="sect">Badges <span class="small muted">${S.badges.length}/${BADGES.length}</span></div>
  <div class="badges">${BADGES.map((b, i) => `<div class="bdg ${S.badges.includes(b.id) ? "" : "off"}">${medalSVG(b.c, i + 1)}${esc(b.n)}<div class="muted" style="font-weight:600;margin-top:2px">${esc(b.d)}</div></div>`).join("")}</div>
  <div class="sect">Shop: scrubs <span class="small muted">${COIN}${S.coins}</span></div>
  <div class="shop">${Object.entries(COLORS).map(([k, [c, p]]) => item("colors", k, k[0].toUpperCase() + k.slice(1), p, heroSVG({color:k}))).join("")}</div>
  <div class="sect">Shop: power-ups <span class="small muted">Used in campaign battles</span></div>
  <div class="shop">${Object.entries(ITEMS).map(([k, it]) => `<button class="item" data-buyitem="${k}"><div class="pic">${it.ic}</div><div>${it.n}</div><div class="small muted" style="font-weight:600">${it.d}</div><div class="small" style="color:var(--gold)">${COIN}${it.p} · own ${S.items[k] || 0}</div></button>`).join("")}</div>
  <div class="sect">Shop: gear</div>
  <div class="shop">${Object.entries(HATS).map(([k, [l, p]]) => item("hats", k, l, p, heroSVG({hat:k}))).join("")}</div>
  <div class="sect">Look</div>
  <div class="chips">${SKINS.map((c, i) => `<button class="chip" data-skin="${i}" aria-pressed="${S.skin === i}" aria-label="Skin tone ${i + 1}"><span style="display:inline-block;width:22px;height:22px;border-radius:50%;background:${c};vertical-align:middle"></span></button>`).join("")}</div>
  <div class="sect">Settings</div>
  <div class="card stack">
    <label class="small muted" for="nm">Hero name</label>
    <input class="field" id="nm" maxlength="20" value="${esc(S.name)}">
    <button class="btn ghost" data-act="sound">Sound effects: ${S.sound ? "On" : "Off"}</button>
    <button class="btn ghost" data-act="music">Music: ${S.music ? "On" : "Off"}</button>
    <button class="btn ghost" data-act="resetAsk" style="color:var(--bad)">Reset all progress</button>
  </div>
  <p class="small muted center" style="margin-top:16px">Progress is saved only on this device.</p>`;
  document.getElementById("nm").addEventListener("change", e => { S.name = e.target.value.trim() || "Michael"; save(); });
};
function buy(kind, key){
  const price = (kind === "colors" ? COLORS : HATS)[key][1];
  if (!S.owned[kind].includes(key)) {
    if (S.coins < price) { toast("Need " + (price - S.coins) + " more coins. Go win some battles!"); sfx("bad"); return; }
    S.coins -= price; S.owned[kind].push(key); sfx("coin"); toast("Unlocked!");
  } else sfx("tap");
  if (kind === "colors") S.color = key; else S.hat = key;
  save(); go("profile");
}

/* ---------- Parkour ---------- */
let pkSec = "all", pkChase = false;
SCREENS.parkourMenu = () => {
  app.innerHTML = top("Parkour Run") + `
  <div class="card center" style="padding:20px">
    <div style="width:84px;margin:0 auto">${ICON.parkour}</div>
    <h2 style="font-size:28px;margin-top:8px">Land on the answer</h2>
    <p class="muted">Each question has four rooftop flags: A, B, C and D. Climb to one and stand still to lock it in. Watch for springboards, crumbling stones, spinning saws and spikes. 5 questions per run.</p>
    <p class="scorebig">Best: ${S.best.parkour}/5</p>
  </div>
  <div class="sect">Mode</div>
  <div class="chips"><button class="chip" data-pkmode="run" aria-pressed="${!pkChase}">Free run</button><button class="chip" data-pkmode="chase" aria-pressed="${pkChase}">Chase: a ghost hunts you (3 hearts)</button></div>
  <div class="card row" style="margin-top:12px"><div style="width:40px;flex:none">${ICON.parkour}</div><div class="sp"><b>Double jump</b><div class="small muted">${S.perks.dj ? "Unlocked. Tap jump again in mid-air." : "Jump again in mid-air. Unlock for 150 coins."}</div></div>${S.perks.dj ? '<span class="pill" style="color:var(--ok)">Owned</span>' : `<button class="btn gold" data-act="buyDJ" style="min-height:44px;padding:8px 14px;font-size:15px">${COIN}150</button>`}</div>
  <div class="sect">Pick a section</div>
  <div class="chips">${[["all","All science"],["chem","Chem/Phys"],["bio","Bio/Biochem"],["psy","Psych/Soc"]].map(([k, l]) => `<button class="chip" data-psec="${k}" aria-pressed="${pkSec === k}">${l}</button>`).join("")}</div>
  <div class="sect">Difficulty</div>${diffChips()}
  <button class="btn" data-act="pkGo" style="width:100%;margin-top:14px">Start running</button>`;
};
function startParkour(){
  clearTimers(); screen = "parkour";
  const pool = shuffle(sciencePool(pkSec, 20).slice(0, 5)); markServed(pool); save();
  if (pool.length < 5) { toast("Not enough questions at that difficulty yet"); return go("parkourMenu"); }
  R = {kind:"pk", list:pool.map(prep), i:0, right:0, coins:0, done:false, chase:pkChase, hearts:3};
  renderParkour(); enter(); MUSIC.play("run");
}
function renderParkour(){
  const cur = R.list[R.i];
  app.innerHTML = top(R.chase ? "Chase Run" : "Parkour Run", "parkourMenu", `${R.chase ? `<span class="pill" id="pkh">${heartSVG(R.hearts > 0)}${heartSVG(R.hearts > 1)}${heartSVG(R.hearts > 2)}</span>` : ""}<span class="pill">${COIN}<span id="pkc">${R.coins}</span></span><span class="pill">${R.i + 1}/5</span>`) + `
  <div class="card" style="padding:12px">
    ${metaHTML(cur.q)}
    <p class="qtext" style="font-size:16px;margin-bottom:6px">${esc(cur.q.q)}</p>${figHTML(cur.q)}
    <div class="olist">${cur.order.map((o, d) => `<div><b>${LET[d]}</b><span>${esc(cur.q.o[o])}</span></div>`).join("")}</div>
  </div>
  <div class="pk" style="margin-top:10px"><canvas id="pkc-cv" width="560" height="480" aria-label="Parkour level"></canvas></div>
  <div class="pad" id="pad"><div><button data-k="L" aria-label="Left">◀</button><button data-k="R" aria-label="Right">▶</button></div><div><button class="j" data-k="J" aria-label="Jump">JUMP</button></div></div>
  <p class="small muted center">Keyboard works too: arrows or A/D to move, Space to jump.</p>
  <div id="explain"></div>`;
  document.querySelectorAll("#pad button").forEach(b => {
    const k = b.dataset.k;
    const on = e => { e.preventDefault(); PK.keys[k] = true; b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch(_){} };
    const off = () => { PK.keys[k] = false; b.classList.remove("on"); };
    b.addEventListener("pointerdown", on); ["pointerup","pointercancel","lostpointercapture"].forEach(ev => b.addEventListener(ev, off));
    b.addEventListener("contextmenu", e => e.preventDefault());
  });
  PK.start(document.getElementById("pkc-cv"), d => answerParkour(d), () => { R.coins++; S.coins++; const c = document.getElementById("pkc"); if (c) c.textContent = R.coins; sfx("coin"); }, {dj:S.perks.dj, chase:R.chase, onCaught:caught});
}
function caught(){
  R.hearts--; missFX(); sfx("bad");
  const h = document.getElementById("pkh"); if (h) h.innerHTML = [0,1,2].map(i => heartSVG(i < R.hearts)).join("");
  if (R.hearts <= 0) { PK.stop(); R.caughtOut = true; save(); sfx("lose"); MUSIC.play("home");
    app.innerHTML = top("Caught!", "parkourMenu") + `<div class="card center" style="padding:24px"><div style="width:120px;margin:0 auto">${heroSVG()}</div><h2 style="font-size:30px;color:var(--bad)">The ghost got you</h2><p class="muted">You landed ${R.right} answer${R.right === 1 ? "" : "s"} before it caught you three times.</p><div class="reward"><span class="pill">${COIN}+${R.coins} collected</span></div><div class="stack"><button class="btn" data-act="pkGo">Try again</button><button class="btn ghost" data-go="parkourMenu">Parkour menu</button></div></div>`; enter(); }
  else toast("Caught! " + R.hearts + " heart" + (R.hearts === 1 ? "" : "s") + " left");
}
function answerParkour(d){
  if (R.done) return; R.done = true;
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a;
  record(cur.q, ok, "pk", cur.order[d]); sfx(ok ? "ok" : "bad");
  if (ok) { R.right++; addXP(12); }
  save();
  const last = R.i + 1 >= R.list.length, ex = document.getElementById("explain");
  ex.innerHTML = `<div class="explain">${explainHTML(cur.q, cur.order, d, ok)}<button class="btn" data-act="nextPk" style="width:100%">${last ? "Finish run" : "Next rooftop ›"}</button></div>`;
  setTimeout(() => ex.scrollIntoView({behavior:"smooth", block:"start"}), 300);
}
function nextPk(){
  if (R.i + 1 >= R.list.length) {
    PK.stop();
    const nb = R.right > S.best.parkour; if (nb) S.best.parkour = R.right;
    if (R.right === 5) award("parkour");
    if (R.chase) { const bonus = 10 * R.right; S.coins += bonus; R.coins += bonus; }
    save(); sfx("win"); MUSIC.play("victory"); confetti(R.right >= 4 ? 140 : 50);
    app.innerHTML = top("Run complete", "parkourMenu") + `<div class="card center" style="padding:24px"><div class="scorebig" style="font-size:50px">${R.right}/5</div><p style="font-weight:900;color:${nb ? "var(--gold)" : "var(--mute)"}">${nb ? "New best landing streak!" : "Best: " + S.best.parkour + "/5"}</p><div class="reward"><span class="pill">+${R.right * 12} XP</span><span class="pill">${COIN}+${R.coins} collected</span></div><div class="stack"><button class="btn" data-act="pkGo">Run again</button><button class="btn ghost" data-go="home">Home</button></div></div>`;
    return;
  }
  R.i++; R.done = false; renderParkour(); enter(); window.scrollTo(0, 0);
}

/* Parkour engine: a 960-wide world seen through a 560-wide camera */
const PK = (() => {
  const W = 960, G = 440, VW = 560, VH = 480, GRAV = .6, JV = -13.6, SPD = 4.4;
  let cv, ctx, raf = 0, plats = [], spikes = [], coins = [], springs = [], saws = [], P, lock, tick = 0, flash = 0, camX = 0, onPick, onCoin, live = false, jPrev = false, acc = 0, last = 0, dust = [], opt = {}, chaser = null, running = false;
  const keys = {L:false, R:false, J:false};
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sky = []; for (let x = 0; x < W;) { const w = rnd(40, 90); sky.push({x, w, h:rnd(60, 190)}); x += w + rnd(2, 10); }
  const sky2 = []; for (let x = -20; x < W;) { const w = rnd(60, 120); sky2.push({x, w, h:rnd(30, 110)}); x += w + rnd(0, 6); }
  function build(){
    plats = []; spikes = []; coins = []; dust = []; springs = []; saws = [];
    const xs = [215, 430, 645, 860], pats = shuffle(["stairs","spring","lift","glide"]);
    xs.forEach((cx, i) => {
      const ay = Math.round(rnd(192, 222)), aw = 94;
      plats.push({k:"ans", i, x:cx - aw / 2, y:ay, w:aw, h:16});
      const p = pats[i];
      if (p === "stairs") { const a = {k:"st", x:cx - 158 + rnd(-6, 6), y:368, w:56, h:14}, b = {k:"st", x:cx - 100 + rnd(-6, 6), y:ay + 78, w:52, h:14, crumble:true}; plats.push(a, b); coins.push({x:a.x + 28, y:a.y - 24}, {x:b.x + 26, y:b.y - 24}); }
      else if (p === "spring") { springs.push({x:cx - 104, w:40, t:0}); coins.push({x:cx - 84, y:300}); }
      else if (p === "lift") plats.push({k:"st", x:cx - 114, y:400, w:56, h:14, mv:{ax:"y", a:402, b:ay + 62, sp:.022, ph:rnd(0, 6)}});
      else { const a = {k:"st", x:cx - 176, y:386, w:48, h:14}; plats.push(a, {k:"st", x:cx - 140, y:ay + 104, w:52, h:14, mv:{ax:"x", a:cx - 150, b:cx - 96, sp:.03, ph:rnd(0, 6)}}); coins.push({x:a.x + 24, y:a.y - 24}); }
    });
    plats.forEach(p => { p.px = p.x; p.py = p.y; p.y0 = p.y; });
    const gaps = shuffle([322, 537, 752]);
    spikes.push({x:gaps[0] + rnd(-18, 18) - 18, w:36});
    saws.push({a:gaps[1] - 48, b:gaps[1] + 48, sp:.018 + Math.random() * .01, ph:rnd(0, 6), r:15, x:gaps[1]});
    if (!opt.chase) spikes.push({x:gaps[2] + rnd(-18, 18) - 18, w:36});
    [110, 330, 545, 760].forEach(x => coins.push({x:x + rnd(-20, 20), y:G - 40}));
    spawn(); lock = {i:-1, t:0}; camX = 0;
  }
  function spawn(){ P = {x:22, y:G - 30, w:18, h:30, vx:0, vy:0, on:null, face:1, coy:0, buf:0, run:0, dj:false}; if (opt.chase) chaser = {x:-140, y:G - 60, wait:chaser ? 150 : 300}; }
  function die(){ flash = 14; sfx("bad"); spawn(); }
  function step(){
    tick++;
    for (const p of plats) {
      p.px = p.x; p.py = p.y;
      if (p.mv) { const m = p.mv, f = .5 - .5 * Math.cos(tick * m.sp + m.ph), v = m.a + (m.b - m.a) * f; if (m.ax === "y") p.y = v; else p.x = v; }
      if (p.crumble) {
        if (p.falling) { p.vf = (p.vf || 0) + .5; p.y += p.vf; if (p.y > G + 80) { p.falling = false; p.gone = true; p.rt = 170; } }
        else if (p.gone) { if (--p.rt <= 0) { p.gone = false; p.y = p.py = p.y0; p.ct = 0; p.vf = 0; } }
        else if (p.ct > 0 && !(P && P.on === p)) p.ct = Math.max(0, p.ct - 1 / 120);
      }
    }
    for (const w of saws) w.x = w.a + (w.b - w.a) * (.5 - .5 * Math.cos(tick * w.sp + w.ph));
    for (const sp of springs) if (sp.t > 0) sp.t--;
    if (!live) return;
    if (P.on && P.on !== "floor" && !P.on.falling) { P.x += P.on.x - P.on.px; P.y += P.on.y - P.on.py; }
    if (P.on && P.on.crumble && !P.on.falling) { P.on.ct = (P.on.ct || 0) + 1 / 60; if (P.on.ct > .5) { P.on.falling = true; sfx("ko"); } }
    const dir = (keys.R ? 1 : 0) - (keys.L ? 1 : 0);
    P.vx += (dir * SPD - P.vx) * (P.on ? .35 : .2); if (dir) P.face = dir;
    if (keys.J && !jPrev) P.buf = 7; if (P.buf > 0) P.buf--;
    if (P.on) P.coy = 7; else if (P.coy > 0) P.coy--;
    if (P.buf > 0 && P.coy > 0) { P.vy = JV; P.buf = 0; P.coy = 0; P.on = null; sfx("jump"); }
    else if (opt.dj && keys.J && !jPrev && !P.on && P.coy <= 0 && !P.dj) { P.vy = JV * .92; P.dj = true; P.buf = 0; sfx("jump"); for (let i = 0; i < 8; i++) dust.push({x:P.x + P.w / 2, y:P.y + P.h, vx:rnd(-2.5, 2.5), vy:rnd(.5, 2), l:16}); }
    if (!keys.J && P.vy < -5) P.vy = -5;
    jPrev = keys.J;
    P.vy = Math.min(P.vy + GRAV, 15);
    P.x = Math.max(0, Math.min(W - P.w, P.x + P.vx));
    const pb = P.y + P.h; P.y += P.vy; const nb = P.y + P.h;
    const was = P.on; P.on = null;
    if (nb >= G) { P.y = G - P.h; P.vy = 0; P.on = "floor"; }
    if (P.vy >= 0) for (const p of plats) { if (p.gone || p.falling) continue; if (P.x + P.w > p.x + 2 && P.x < p.x + p.w - 2 && pb <= Math.max(p.y, p.py) + 2 && nb >= p.y) { P.y = p.y - P.h; P.vy = 0; P.on = p; break; } }
    if (P.on) P.dj = false;
    if (P.on === "floor") for (const sp of springs) if (P.x + P.w > sp.x + 2 && P.x < sp.x + sp.w - 2) { P.vy = -18.2; P.on = null; P.coy = 0; sp.t = 14; sfx("charge"); break; }
    for (const w of saws) { const dx = P.x + P.w / 2 - w.x, dy = P.y + P.h / 2 - (G - w.r); if (dx * dx + dy * dy < (w.r + 10) ** 2) { die(); return; } }
    if (chaser) {
      if (chaser.wait > 0) chaser.wait--;
      else { const dx = P.x - chaser.x, dy = P.y - chaser.y, d = Math.hypot(dx, dy) || 1, v = 1.75 + Math.min(1, tick / 3000); chaser.x += dx / d * v; chaser.y += dy / d * v * .8; if (d < 22) { flash = 14; opt.onCaught && opt.onCaught(); spawn(); return; } }
    }
    if (P.on && !was) for (let i = 0; i < 6; i++) dust.push({x:P.x + P.w / 2, y:P.y + P.h, vx:rnd(-1.6, 1.6), vy:rnd(-1.4, -.2), l:18});
    if (P.on && Math.abs(P.vx) > .5) P.run += .32;
    for (const c of coins) if (!c.got && Math.abs(P.x + P.w / 2 - c.x) < 16 && Math.abs(P.y + P.h / 2 - c.y) < 22) { c.got = true; onCoin && onCoin(); }
    if (P.on === "floor") for (const s of spikes) if (P.x + P.w > s.x + 6 && P.x < s.x + s.w - 6) { die(); break; }
    if (P.on && P.on.k === "ans") { if (lock.i !== P.on.i) lock = {i:P.on.i, t:0}; lock.t += 1 / 60; if (lock.t >= .85) { live = false; keys.L = keys.R = keys.J = false; onPick && onPick(lock.i); } }
    else lock = {i:-1, t:0};
  }
  function draw(){
    const target = Math.max(0, Math.min(W - VW, P.x + P.w / 2 - VW / 2)); camX += (target - camX) * .15;
    const g = ctx.createLinearGradient(0, 0, 0, G); g.addColorStop(0, "#ffcf9e"); g.addColorStop(.7, "#ff9b76"); g.addColorStop(1, "#f47c6a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = "#fff1d6"; ctx.beginPath(); ctx.arc(420 - camX * .1, 120, 40, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(-camX * .4, 0); ctx.fillStyle = "rgba(150,70,90,.45)"; for (const b of sky) ctx.fillRect(b.x, G - b.h, b.w, b.h); ctx.restore();
    ctx.save(); ctx.translate(-Math.round(camX), 0);
    ctx.fillStyle = "#7d3f5a"; for (const b of sky2) ctx.fillRect(b.x, G - b.h, b.w, b.h);
    ctx.fillStyle = "rgba(255,214,150,.55)"; for (const b of sky2) for (let y = G - b.h + 10; y < G - 12; y += 16) for (let x = b.x + 8; x < b.x + b.w - 10; x += 16) if (((x * 7 + y * 3) | 0) % 5 < 2) ctx.fillRect(x, y, 6, 8);
    ctx.fillStyle = "#3b2433"; ctx.fillRect(0, G, W, VH - G); ctx.fillStyle = "#58364a"; ctx.fillRect(0, G, W, 5);
    ctx.fillStyle = "#4a2d3e"; for (let x = 0; x < W; x += 48) ctx.fillRect(x, G + 14, 30, 4);
    for (const s of spikes) { ctx.fillStyle = "#241520"; for (let x = s.x; x < s.x + s.w; x += 9) { ctx.beginPath(); ctx.moveTo(x, G); ctx.lineTo(x + 4.5, G - 15); ctx.lineTo(x + 9, G); ctx.fill(); } ctx.fillStyle = "#f2e6da"; for (let x = s.x; x < s.x + s.w; x += 9) { ctx.beginPath(); ctx.moveTo(x + 3, G - 9); ctx.lineTo(x + 4.5, G - 15); ctx.lineTo(x + 6, G - 9); ctx.fill(); } }
    ctx.fillStyle = "#fff"; ctx.font = "800 13px ui-rounded,system-ui,sans-serif"; ctx.fillText("START →", 8, G + 30);
    for (const c of coins) if (!c.got) { const b = Math.sin(tick * .1 + c.x) * 3; ctx.fillStyle = "#ffc845"; ctx.beginPath(); ctx.arc(c.x, c.y + b, 8, 0, 7); ctx.fill(); ctx.strokeStyle = "#9a7410"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff6"; ctx.fillRect(c.x - 2, c.y + b - 5, 3, 7); }
    for (const p of plats) {
      if (p.k === "st" && p.gone) continue;
      if (p.k === "st" && p.crumble) { const sh = p.ct > .15 && !p.falling ? Math.sin(tick * 1.7) * 2 : 0; ctx.save(); ctx.translate(sh, 0); ctx.fillStyle = "#8a7a6a"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.fillStyle = "#b8a893"; ctx.fillRect(p.x, p.y, p.w, 4); ctx.strokeStyle = "#4a3a2a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x + 12, p.y + 2); ctx.lineTo(p.x + 18, p.y + 9); ctx.lineTo(p.x + 14, p.y + 14); ctx.moveTo(p.x + 34, p.y + 3); ctx.lineTo(p.x + 30, p.y + 10); ctx.lineTo(p.x + 38, p.y + 14); ctx.stroke(); ctx.restore(); continue; }
      if (p.k === "st") { ctx.fillStyle = "#9c4532"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.fillStyle = "#d9734f"; ctx.fillRect(p.x, p.y, p.w, 4); ctx.fillStyle = "#7d3426"; for (let x = p.x + 10; x < p.x + p.w; x += 14) ctx.fillRect(x, p.y + 6, 2, p.h - 6); if (p.mv) { ctx.fillStyle = "#ffe2a8"; ctx.fillRect(p.x + p.w / 2 - 6, p.y + p.h, 12, 3); } }
      else {
        const sel = lock.i === p.i;
        ctx.fillStyle = "#145a68"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.fillStyle = "#2a9bb0"; ctx.fillRect(p.x, p.y, p.w, 5);
        ctx.fillStyle = "rgba(20,90,104,.35)"; ctx.fillRect(p.x + 12, p.y + p.h, 6, G - p.y - p.h); ctx.fillRect(p.x + p.w - 18, p.y + p.h, 6, G - p.y - p.h);
        const px = p.x + p.w - 16, topY = p.y - 58; ctx.fillStyle = "#2b1c24"; ctx.fillRect(px, topY, 4, 58);
        const fx = px - 40, fy = topY + 2; ctx.fillStyle = "#fff"; ctx.fillRect(fx, fy, 40, 30);
        if (sel) { const f = Math.min(1, lock.t / .85); ctx.fillStyle = "#ff6b4a"; ctx.fillRect(fx, fy + 30 - 30 * f, 40, 30 * f); }
        ctx.strokeStyle = "#2b1c24"; ctx.lineWidth = 2; ctx.strokeRect(fx, fy, 40, 30);
        ctx.fillStyle = sel && lock.t > .42 ? "#fff" : "#145a68"; ctx.font = "900 24px ui-rounded,system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillText(LET[p.i], fx + 20, fy + 25); ctx.textAlign = "start";
      }
    }
    for (const d of dust) { d.x += d.vx; d.y += d.vy; d.l--; ctx.fillStyle = `rgba(255,240,220,${d.l / 18})`; ctx.fillRect(d.x, d.y, 3, 3); } dust = dust.filter(d => d.l > 0);
    for (const sp of springs) { const c = sp.t > 0 ? 6 : 0, cx = sp.x + sp.w / 2; ctx.strokeStyle = "#c9d6d8"; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 4; i++) { const y = G - 4 - i * (4 - c / 2 + 2); ctx.moveTo(cx - 12, y); ctx.lineTo(cx + 12, y - 3); } ctx.stroke(); ctx.fillStyle = "#ff6b4a"; ctx.fillRect(sp.x, G - 22 + c * 0 - (sp.t > 0 ? 8 : 0), sp.w, 6); ctx.fillStyle = "#fff"; ctx.font = "900 10px ui-rounded,system-ui"; ctx.textAlign = "center"; ctx.fillText("▲", cx, G - 26 - (sp.t > 0 ? 8 : 0)); ctx.textAlign = "start"; }
    for (const w of saws) { const cy = G - w.r; ctx.save(); ctx.translate(w.x, cy); ctx.rotate(tick * .3); ctx.fillStyle = "#c9d6d8"; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? w.r : w.r + 6; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.fillStyle = "#5a6668"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.restore(); }
    if (chaser && chaser.wait <= 0) { const bob = Math.sin(tick * .15) * 4; ctx.save(); ctx.translate(chaser.x + 9, chaser.y + 12 + bob); ctx.fillStyle = "#6b3fbf"; ctx.beginPath(); ctx.arc(0, 0, 20, Math.PI, 0); ctx.lineTo(20, 18); for (let i = 0; i < 4; i++) ctx.lineTo(15 - i * 10, i % 2 ? 18 : 10); ctx.lineTo(-20, 18); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-7, -2, 6, 0, 7); ctx.arc(7, -2, 6, 0, 7); ctx.fill(); ctx.fillStyle = "#ff3b30"; ctx.beginPath(); ctx.arc(-6 + Math.sign(P.x - chaser.x) * 2, -2, 3, 0, 7); ctx.arc(8 + Math.sign(P.x - chaser.x) * 2, -2, 3, 0, 7); ctx.fill(); ctx.restore(); }
    runner();
    if (lock.i >= 0 && live) { ctx.fillStyle = "#2b1c24"; ctx.font = "800 14px ui-rounded,system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Locking in " + LET[lock.i] + "...", P.x + P.w / 2, P.y - 14); ctx.textAlign = "start"; }
    ctx.restore();
    // edge hints for flags off screen
    ctx.font = "900 15px ui-rounded,system-ui,sans-serif";
    const off = plats.filter(p => p.k === "ans" && (p.x + p.w < camX || p.x > camX + VW));
    const rightOff = off.filter(p => p.x > camX + VW).map(p => LET[p.i]).join(" "), leftOff = off.filter(p => p.x + p.w < camX).map(p => LET[p.i]).join(" ");
    ctx.fillStyle = "#2b1c24cc";
    if (rightOff) { const t = rightOff + " ›"; const w = ctx.measureText(t).width + 16; ctx.fillRect(VW - w - 6, 8, w, 26); ctx.fillStyle = "#fff"; ctx.fillText(t, VW - w + 2, 26); ctx.fillStyle = "#2b1c24cc"; }
    if (leftOff) { const t = "‹ " + leftOff; const w = ctx.measureText(t).width + 16; ctx.fillRect(6, 8, w, 26); ctx.fillStyle = "#fff"; ctx.fillText(t, 14, 26); }
    if (chaser && chaser.wait <= 0 && chaser.x + 30 < camX) { ctx.fillStyle = "#6b3fbfdd"; ctx.fillRect(6, VH - 40, 104, 28); ctx.fillStyle = "#fff"; ctx.font = "900 14px ui-rounded,system-ui"; ctx.fillText("‹ It's coming!", 12, VH - 21); }
    else if (chaser && chaser.wait > 0) { ctx.fillStyle = "#2b1c24cc"; ctx.fillRect(VW / 2 - 70, 44, 140, 26); ctx.fillStyle = "#fff"; ctx.font = "900 14px ui-rounded,system-ui"; ctx.textAlign = "center"; ctx.fillText("Chaser in " + Math.ceil(chaser.wait / 60) + "...", VW / 2, 62); ctx.textAlign = "start"; }
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash / 20})`; ctx.fillRect(0, 0, VW, VH); flash--; }
  }
  function runner(){
    const cx = P.x + P.w / 2, fy = P.y + P.h, air = !P.on, mv = Math.abs(P.vx) > .5, s = air ? 0 : mv ? Math.sin(P.run) : 0, col = COLORS[S.color][0], sc = Math.sin(tick * .25);
    ctx.save(); ctx.translate(cx, fy); ctx.scale(P.face, 1); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "#ff6b4a"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-1, -22); ctx.quadraticCurveTo(-10, -24 + sc * 2, -17 - (mv || air ? 4 : 0), -19 + sc * 3); ctx.stroke();
    ctx.strokeStyle = "#1d1420"; ctx.lineWidth = 4.5; ctx.beginPath();
    if (air) { ctx.moveTo(0, -12); ctx.lineTo(6, -6); ctx.lineTo(1, -1); ctx.moveTo(0, -12); ctx.lineTo(-5, -5); ctx.lineTo(-9, -2); }
    else { ctx.moveTo(0, -12); ctx.lineTo(s * 7, -5); ctx.lineTo(s * 9, 0); ctx.moveTo(0, -12); ctx.lineTo(-s * 7, -5); ctx.lineTo(-s * 9, 0); }
    ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(1, -22); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath();
    if (air) { ctx.moveTo(1, -20); ctx.lineTo(8, -27); ctx.moveTo(1, -20); ctx.lineTo(-6, -26); } else { ctx.moveTo(1, -20); ctx.lineTo(-s * 6 + 2, -14); ctx.moveTo(1, -20); ctx.lineTo(s * 6 + 2, -14); }
    ctx.stroke();
    ctx.fillStyle = SKINS[S.skin]; ctx.beginPath(); ctx.arc(2, -27, 5.5, 0, 7); ctx.fill(); ctx.fillStyle = "#2a1d17"; ctx.fillRect(-3, -33, 10, 3); ctx.fillStyle = "#ff6b4a"; ctx.fillRect(-3, -30, 10, 3);
    ctx.restore();
  }
  function loop(t){
    acc += Math.min(100, t - last); last = t;
    while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
    if (!running) return;
    if (ctx) draw();
    raf = requestAnimationFrame(loop);
  }
  function start(canvas, pick, coin, o = {}){
    stop(); cv = canvas; ctx = cv.getContext("2d");
    const d = Math.min(2, window.devicePixelRatio || 1); cv.width = VW * d; cv.height = VH * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    opt = o; chaser = null; onPick = pick; onCoin = coin; keys.L = keys.R = keys.J = false; jPrev = false; build(); live = true; running = true; last = performance.now(); acc = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop(){ cancelAnimationFrame(raf); raf = 0; live = false; running = false; ctx = null; }
  return {start, stop, keys};
})();
const KM = {ArrowLeft:"L", a:"L", A:"L", ArrowRight:"R", d:"R", D:"R", ArrowUp:"J", w:"J", W:"J", " ":"J"};
addEventListener("keydown", e => { if (screen !== "parkour" || e.target.closest("input")) return; const k = KM[e.key]; if (k) { e.preventDefault(); PK.keys[k] = true; } });
addEventListener("keyup", e => { const k = KM[e.key]; if (k) PK.keys[k] = false; });

/* ---------------- Music: tiny chiptune sequencer (no audio files, works offline) ---------------- */
const noteSVG = on => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/>${on ? "" : '<path d="M3 3 L21 21" stroke="#ff5a5f" stroke-width="2.6" stroke-linecap="round"/>'}</svg>`;
const MUSIC = (() => {
  const _ = -1;
  const T = {
    home:{bpm:112,root:60,sc:[0,2,4,5,7,9,11],bass:[0,_,0,_,0,_,0,_,3,_,3,_,4,_,4,_],lead:[4,_,6,7,_,6,4,_,2,_,4,_,1,_,_,_,4,_,6,7,_,9,7,_,6,_,4,_,7,_,_,_]},
    chem:{bpm:128,root:57,sc:[0,2,3,5,7,8,10],bass:[0,0,_,0,0,_,0,_,5,5,_,5,6,_,6,_],lead:[7,_,7,9,_,7,6,_,4,_,_,4,6,_,4,_,7,_,7,9,_,11,9,_,7,_,6,_,4,_,_,_],drum:1},
    cars:{bpm:92,root:62,sc:[0,2,3,5,7,9,10],bass:[0,_,_,_,4,_,_,_,3,_,_,_,4,_,_,_],lead:[_,4,_,5,6,_,4,_,_,3,_,4,5,_,_,_,_,4,_,5,6,_,8,_,7,_,6,_,4,_,_,_]},
    bio:{bpm:118,root:55,sc:[0,2,4,7,9],bass:[0,_,0,_,3,_,3,_,2,_,2,_,4,_,3,_],lead:[5,_,6,_,7,_,6,5,_,_,3,_,4,_,_,_,5,_,6,_,8,_,7,_,6,_,5,_,3,_,_,_],drum:1},
    psy:{bpm:100,root:52,sc:[0,1,4,5,7,8,10],bass:[0,_,_,0,_,_,1,_,0,_,_,0,_,_,6,_],lead:[7,_,8,_,7,_,5,_,4,_,_,5,4,_,1,_,7,_,8,_,10,_,8,_,7,_,_,_,5,_,_,_]},
    boss:{bpm:140,root:57,sc:[0,2,3,5,7,8,11],bass:[0,0,0,_,0,0,0,_,5,5,5,_,4,4,6,_],lead:[7,_,7,_,8,_,7,_,6,_,4,_,6,_,7,_,9,_,9,_,10,_,9,_,8,_,7,_,6,_,4,_],drum:1},
    rage:{bpm:164,root:56,sc:[0,1,3,5,7,8,11],bass:[0,0,0,0,1,1,0,0,0,0,0,0,6,6,5,5],lead:[7,8,7,_,7,8,10,_,8,7,6,_,4,_,6,_,7,8,7,_,10,11,10,_,8,_,7,_,6,_,_,_],drum:1},
    victory:{bpm:132,root:60,sc:[0,2,4,5,7,9,11],bass:[0,_,_,_,3,_,_,_,4,_,_,_,0,_,_,_],lead:[0,2,4,7,_,4,7,_,9,_,7,_,11,_,_,_,7,_,9,_,11,_,14,_,_,_,_,_,_,_,_,_]},
    rapid:{bpm:156,root:60,sc:[0,2,4,5,7,9,11],bass:[0,_,0,_,0,_,0,_,5,_,5,_,4,_,4,_],lead:[7,_,9,_,7,_,4,_,5,_,7,_,4,_,2,_,7,_,9,_,11,_,9,_,7,_,4,_,7,_,_,_],drum:1},
    run:{bpm:124,root:62,sc:[0,2,4,7,9],bass:[0,_,0,_,2,_,2,_,3,_,3,_,1,_,1,_],lead:[5,_,7,_,6,5,_,_,3,_,5,_,4,_,_,_,5,_,7,_,8,_,7,_,6,_,5,_,3,_,_,_],drum:1}
  };
  let cur = null, want = null, step = 0, next = 0, iv = 0, master = null, noise = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const deg = (th, d) => th.root + th.sc[((d % th.sc.length) + th.sc.length) % th.sc.length] + 12 * Math.floor(d / th.sc.length);
  function tone(f, t, d, type, vol){ const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function hat(t){ if (!noise) { noise = AC.createBuffer(1, AC.sampleRate * .05, AC.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6000; s.buffer = noise; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .04); s.connect(f); f.connect(g); g.connect(master); s.start(t); }
  function kick(t){ const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g); g.connect(master); o.start(t); o.stop(t + .16); }
  function tick(){
    if (!cur || !AC) return; const th = T[cur], sd = 60 / th.bpm / 2;
    while (next < AC.currentTime + .12) {
      const b = th.bass[step % 16], l = th.lead[step % 32];
      if (b !== _) tone(hz(deg(th, b) - 24), next, sd * .9, "triangle", .5);
      if (l !== _) tone(hz(deg(th, l)), next, sd * 1.6, "square", .16);
      if (th.drum) { if (step % 4 === 0) kick(next); if (step % 2 === 1) hat(next); }
      next += sd; step++;
      if (cur === "victory" && step >= 32) { stopLoop(); return; }
    }
  }
  function stopLoop(){ clearInterval(iv); iv = 0; cur = null; }
  function startLoop(name){
    if (!AC || !S.music || !T[name]) return;
    if (!master) { master = AC.createGain(); master.gain.value = .14; master.connect(AC.destination); }
    if (cur === name) return;
    cur = name; step = 0; next = AC.currentTime + .05; clearInterval(iv); iv = setInterval(tick, 25);
  }
  return {
    play(name){ want = name; if (S.music) startLoop(name); },
    unlock(){ try { audioInit(); if (S.music && want && !cur) startLoop(want); } catch(e){} },
    sync(){ if (S.music) { this.unlock(); startLoop(want || "home"); } else stopLoop(); },
    pause(){ stopLoop(); }
  };
})();
document.addEventListener("visibilitychange", () => { if (document.hidden) { MUSIC.pause(); AC && AC.suspend && AC.suspend(); } else if (AC) { audioInit(); MUSIC.sync(); } });

/* ---------------- Events ---------------- */
app.addEventListener("click", onClick);
document.addEventListener("touchend", () => MUSIC.unlock(), {passive:true}); document.body.addEventListener("click", e => { if (e.target.closest(".sheet")) onClick(e); });
function onClick(e){
  const sn = e.target.closest("[data-sent]"); if (sn) return tapSentence(sn);
  const fg = e.target.closest(".dg[data-act='dgZoom']"); if (fg) { sfx("tap"); return openSheet(`<div class="dg zoom">${fg.innerHTML}</div><button class="btn" data-act="closesheet" style="width:100%">Back</button>`); }
  const b = e.target.closest("button"); if (!b) return;
  MUSIC.unlock();
  const ds = b.dataset;
  if (ds.from) crsFrom = ds.from;
  if (ds.go) { sfx("tap"); const [n, arg] = ds.go.split(":"); return go(n, arg); }
  if (ds.plsec) { planSec = ds.plsec; sfx("tap"); return go("plan"); }
  if (ds.plpr) { sfx("tap"); return planPractice(ds.plpr, ds.from); }
  if (ds.crsec) { crsSec = ds.crsec; crsQuery = ""; sfx("tap"); return go("courses"); }
  if (ds.qc) { const [i, d] = ds.qc.split(":").map(Number); return crsAnswer(i, d); }
  if (ds.crspass) { sfx("tap"); return openPassage(ds.crspass, false); }
  if (ds.conf != null) return setConf(+ds.conf);
  if (ds.why) return setWhy(b);
  if (ds.spsec) { spSec = ds.spsec; sfx("tap"); return go("spass"); }
  if (ds.sprun) { sfx("tap"); return spRun(ds.sprun); }
  if (ds.tsec) { testSec = ds.tsec; sfx("tap"); return go("testMenu"); }
  if (ds.tlen) { testLen = ds.tlen; sfx("tap"); const y = scrollY; go("testMenu"); return scrollTo(0, y); }
  if (ds.tans != null && T) { T.ans[T.i] = +ds.tans; sfx("tap"); document.querySelectorAll("[data-tans]").forEach(x => x.classList.toggle("picked", x === b)); return; }
  if (ds.tgo != null && T) { sfx("tap"); T.i = +ds.tgo; T.rev = false; T.vt = Date.now(); renderTest(); return window.scrollTo(0, 0); }
  if (ds.tres != null && TR) return testResItem(+ds.tres);
  if (ds.exstep != null) { const k = curCourse + ds.exstep; crsEx[k] = (crsEx[k] || 0) + 1; sfx("tap"); const y = window.scrollY; SCREENS.course(); window.scrollTo(0, y); return; }
  if (ds.world) { sfx("tap"); return go("world", ds.world); }
  if (ds.stage) { sfx("tap"); const [s, st] = ds.stage.split("|"); return startStage(s, +st); }
  if (ds.ans != null) { const d = +ds.ans; if (R?.kind === "camp") answerCamp(d); else if (R?.kind === "rapid") answerRapid(d); else if (R?.kind === "review") answerReview(d); else if (R?.kind === "quiz") answerQuiz(d); else if (R?.kind === "dx") answerDx(d); return; }
  if (ds.hunt) { sfx("tap"); return startHunt(ds.hunt); }
  if (ds.diff) { S.diff = ds.diff; save(); sfx("tap"); const y = scrollY; go(screen); return scrollTo(0, y); }
  if (ds.trsec) { trSec = ds.trsec; trCat = "all"; sfx("tap"); const y = scrollY; go("train"); return scrollTo(0, y); }
  if (ds.trcat) { trCat = ds.trcat; sfx("tap"); const y = scrollY; go("train"); return scrollTo(0, y); }
  if (ds.trlen) { trLen = +ds.trlen; sfx("tap"); const y = scrollY; go("train"); return scrollTo(0, y); }
  if (ds.trgen) { trGen = ds.trgen === "1"; sfx("tap"); const y = scrollY; go("train"); return scrollTo(0, y); }
  if (ds.mapnode) { const [s, i] = ds.mapnode.split("|"); return walkTo(s, +i); }
  if (ds.pkmode) { pkChase = ds.pkmode === "chase"; sfx("tap"); return go("parkourMenu"); }
  if (ds.csec) { codexSec = ds.csec; codexUnit = "all"; codexPage = 0; sfx("tap"); return go("codex"); }
  if (ds.cunit) { codexUnit = ds.cunit; codexPage = 0; sfx("tap"); return codexRedraw(); }
  if (ds.cview) { codexView = ds.cview; codexPage = 0; sfx("tap"); return codexRedraw(); }
  if (ds.cdiff) { codexDiff = ds.cdiff; codexPage = 0; sfx("tap"); return codexRedraw(); }
  if (ds.cpage != null) { codexPage = Math.max(0, +ds.cpage); sfx("tap"); SCREENS.codex(); const g = document.querySelector(".cgrid, .pager"); if (g) g.scrollIntoView({block:"start"}); return; }
  if (ds.card) { flipped[ds.card] = !flipped[ds.card]; b.classList.toggle("flip"); sfx("tap"); return; }
  if (ds.match != null) { sfx("tap"); return startMatch(+ds.match); }
  if (ds.ml != null) return pickMatch("L", +ds.ml, b);
  if (ds.mr != null) return pickMatch("R", +ds.mr, b);
  if (ds.rsec) { rapidSec = ds.rsec; sfx("tap"); return go("rapidMenu"); }
  if (ds.psec) { pkSec = ds.psec; sfx("tap"); return go("parkourMenu"); }
  if (ds.buy) { const [k, key] = ds.buy.split("|"); return buy(k, key); }
  if (ds.buyitem) { const it = ITEMS[ds.buyitem]; if (S.coins < it.p) { sfx("bad"); return toast("Need " + (it.p - S.coins) + " more coins"); } S.coins -= it.p; S.items[ds.buyitem] = (S.items[ds.buyitem] || 0) + 1; save(); sfx("coin"); toast("Bought " + it.n); const y = scrollY; go("profile"); return scrollTo(0, y); }
  if (ds.item) return useItem(ds.item);
  if (ds.skin != null) { S.skin = +ds.skin; save(); sfx("tap"); return go("profile"); }
  switch (ds.act) {
    case "passage": { const cur = R.list[R.i]; return openPassage(cur.q.p, false); }
    case "closesheet": if (R && R.kind === "camp") R.t0 = performance.now(); return closeSheet();
    case "special": return useSpecial();
    case "rushGo": sfx("tap"); return startRush();
    case "crsPractice": { sfx("tap"); const l = CRS.poolFor(curCourse, QB, S, 10); if (!l.length) return toast("No practice questions yet"); const key = curCourse; return startQuiz({title:CRS.get(curCourse).t, list:crsOrder(l).map(prep), back:"course", mode:"course", onEnd:r => practiceEnd(r, key, "course")}); }
    case "trGo": sfx("tap"); return startTrain();
    case "buyDJ": if (S.coins < 150) { sfx("bad"); return toast("Need " + (150 - S.coins) + " more coins"); } S.coins -= 150; S.perks.dj = true; save(); sfx("coin"); confetti(80); toast("Double jump unlocked!"); return go("parkourMenu");
    case "study": sfx("tap"); return study();
    case "studyFlip": R.flip = !R.flip; b.classList.toggle("flip"); sfx("tap"); return;
    case "studyPrev": if (R.i > 0) { R.i--; R.flip = false; renderStudy(); } return;
    case "studyNext": if (R.i + 1 >= R.list.length) return go("codex"); R.i++; R.flip = false; renderStudy(); return;
    case "dailyGo": sfx("tap"); return startDaily();
    case "nextQuiz": return nextQuiz();
    case "dueAll": sfx("tap"); return dueAll();
    case "mixedGo": sfx("tap"); return mixedGo();
    case "testGo": sfx("tap"); return startTest();
    case "testNext": sfx("tap"); return testMove(1);
    case "testPrev": sfx("tap"); return testMove(-1);
    case "testFlag": T.flag[T.i] = !T.flag[T.i]; sfx("tap"); { const y = scrollY; renderTest(); scrollTo(0, y); } return;
    case "testReview": sfx("tap"); return testReview();
    case "testPass": sfx("tap"); return openPassage(T.list[T.i].q.p, false);
    case "testEnd": { const un = T.list.filter((_, i) => T.ans[i] == null).length; if (un && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = `End with ${un} unanswered? Tap again`; return; } return endTest(); }
    case "spSave": { const d = document.getElementById("spDate").value, h = +document.getElementById("spHrs").value; if (!d) return toast("Pick your test date"); S.splan = {exam:d, hrs:h}; save(); sfx("win"); return go("studyplan"); }
    case "spReset": S.splan = null; save(); return go("studyplan");
    case "spCars": sfx("tap"); return spCars();
    case "spTest": testLen = b.dataset.tl; sfx("tap"); return go("testMenu");
    case "confToggle": S.confAsk = !confOn(); save(); sfx("tap"); return go("studyplan");
    case "confGo": sfx("tap"); return confGo();
    case "dxGo": sfx("tap"); return startDx();
    case "dxClue": return dxClue();
    case "nextDx": return nextDx();
    case "nextHunt": return nextHunt();
    case "nextCamp": return nextCamp();
    case "rapidGo": return startRapid();
    case "reviewGo": return startReview();
    case "nextReview": return nextReview();
    case "pkGo": return startParkour();
    case "nextPk": return nextPk();
    case "sound": S.sound = !S.sound; save(); sfx("tap"); return go("profile");
    case "music": S.music = !S.music; save(); MUSIC.sync(); if (b.closest(".hero")) { b.innerHTML = noteSVG(S.music); return; } return go("profile");
    case "resetAsk": return openSheet(`<h2 style="font-size:26px">Reset everything?</h2><p class="muted">This erases your level, coins, stars, badges and Weak Spots on this device. It can't be undone.</p><div class="stack"><button class="btn" data-act="resetYes" style="background:var(--bad)">Yes, reset</button><button class="btn ghost" data-act="closesheet">Keep my progress</button></div>`);
    case "resetYes": S = JSON.parse(JSON.stringify(DEF)); save(); toast("Progress reset"); return go("home");
  }
}

/* ---------------- Boot ---------------- */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", e => {
    const d = e.data || {}; if (d.type !== "offline-status") return;
    let st = {}; try { st = JSON.parse(localStorage.getItem("mcatquest.offline") || "{}"); } catch (_) {}
    const ok = d.missing.length === 0;
    if (ok && !st.ok) toast("Saved for offline play ✓");
    if (!ok && navigator.onLine) toast("Offline save incomplete: " + d.missing.length + " file(s) missing on the site");
    try { localStorage.setItem("mcatquest.offline", JSON.stringify({ok})); } catch (_) {}
  });
  navigator.serviceWorker.ready.then(reg => setTimeout(() => { const w = navigator.serviceWorker.controller || reg.active; w && w.postMessage("offline-check"); }, 2500)).catch(() => {});
}
go("home");
})();
