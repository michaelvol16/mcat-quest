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
    stages:["On Restoration","What the Line Teaches","The Uses of Boredom","The Myth of the Unrehearsed","Gifts and Debts","Boss: Maps and Their Silences"],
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
QB.forEach(q => { cnt[q.s] = (cnt[q.s] || 0) + 1; q.id = q.s + cnt[q.s]; if (q.a == null) q.a = 0; });
const BYID = Object.fromEntries(QB.map(q => [q.id, q]));
const nStages = s => SEC[s].stages.length;

/* ---------------- Save data ---------------- */
const KEY = "mcatquest.v1";
const DEF = {name:"Michael",xp:0,coins:0,color:"teal",hat:"band",skin:0,owned:{colors:["teal"],hats:["none","band"]},stages:{},stats:{},seen:{},missed:[],best:{rapid:0,parkour:0},badges:[],sound:true,music:true,streak:{last:"",days:0},maxCombo:0,reviewCleared:0,items:{fifty:1,hint:1,shield:1,potion:1}};
let S = load();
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
  {id:"all",n:"MCAT Legend",d:"Clear all four worlds",c:"#ffc845"}
];
const COLORS = {teal:["#1fa39a",0],coral:["#ff6b4a",50],gold:["#f2b632",80],violet:["#8a63e8",100],sky:["#3f9fe8",120],night:["#2b3445",150]};
const HATS = {none:["No hat",0],band:["Headband",0],cap:["Surgical cap",60],beret:["Beret",90],steth:["Stethoscope",120],crown:["Crown",250]};
const SKINS = ["#f3cfa8","#d9a273","#a86b45","#6e4128"];

/* ---------------- Sound ---------------- */
let AC;
/* iPhone: make audio play like media (ignores the silent switch, like a game or video) */
function audioInit(){
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch(e){}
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
function record(q, ok, mode){
  touchStreak();
  const st = S.stats[q.s] || (S.stats[q.s] = {n:0,c:0}); st.n++; if (ok) st.c++;
  const sn = S.seen[q.id] || (S.seen[q.id] = {n:0,c:0}); sn.n++; if (ok) sn.c++;
  const i = S.missed.indexOf(q.id);
  if (!ok && i < 0) S.missed.push(q.id);
  if (ok && i >= 0) { S.missed.splice(i, 1); if (mode === "review") { S.reviewCleared++; if (S.reviewCleared >= 10) award("review"); } }
  if (ok) award("first");
  save();
}
const stageKey = (s, st) => s + "-" + st;
const unlocked = (s, st) => st === 1 || !!(S.stages[stageKey(s, st - 1)] || {}).done;
const worldDone = s => SEC[s].stages.every((_, i) => (S.stages[stageKey(s, i + 1)] || {}).done);
const worldStars = s => SEC[s].stages.reduce((a, _, i) => a + ((S.stages[stageKey(s, i + 1)] || {}).stars || 0), 0);
const acc = s => { const t = s ? (S.stats[s] || {n:0,c:0}) : Object.values(S.stats).reduce((a, b) => ({n:a.n + b.n, c:a.c + b.c}), {n:0,c:0}); return t.n ? Math.round(100 * t.c / t.n) : null; };

/* ---------------- Art (inline SVG) ---------------- */
function heroSVG(opt = {}){
  const col = COLORS[opt.color || S.color][0], skin = SKINS[opt.skin ?? S.skin], hat = opt.hat || S.hat;
  const hats = {
    none:"",
    band:`<rect x="24" y="22" width="32" height="6" rx="3" fill="#ff6b4a"/><path d="M24 25 L14 20 L16 30 Z" fill="#ff6b4a"/>`,
    cap:`<path d="M22 26 Q40 4 58 26 Z" fill="${col}"/><rect x="21" y="24" width="38" height="5" rx="2.5" fill="${col}" stroke="#0003"/>`,
    beret:`<ellipse cx="38" cy="18" rx="20" ry="8" fill="#c0392b"/><circle cx="38" cy="10" r="3" fill="#c0392b"/>`,
    steth:`<path d="M30 48 Q30 64 40 64 Q50 64 50 48" fill="none" stroke="#c9d6d8" stroke-width="3"/><circle cx="40" cy="66" r="4" fill="#c9d6d8" stroke="#7c8b8d" stroke-width="1.5"/>`,
    crown:`<path d="M24 22 L26 8 L33 16 L40 5 L47 16 L54 8 L56 22 Z" fill="#ffc845" stroke="#b98d18" stroke-width="1.5"/><circle cx="40" cy="15" r="2" fill="#ff5a5f"/>`
  };
  return `<svg viewBox="0 0 80 100" aria-hidden="true">
  <ellipse cx="40" cy="96" rx="22" ry="4" fill="#0004"/>
  <rect x="28" y="70" width="9" height="22" rx="4" fill="#1d2b30"/><rect x="43" y="70" width="9" height="22" rx="4" fill="#1d2b30"/>
  <rect x="26" y="88" width="13" height="7" rx="3" fill="#fff"/><rect x="41" y="88" width="13" height="7" rx="3" fill="#fff"/>
  <rect x="22" y="44" width="36" height="32" rx="10" fill="${col}"/>
  <path d="M34 44 L40 54 L46 44" fill="none" stroke="#0003" stroke-width="3"/>
  <rect x="45" y="56" width="8" height="8" rx="2" fill="#0002"/>
  <rect x="14" y="46" width="9" height="22" rx="4.5" fill="${col}"/><rect x="57" y="46" width="9" height="22" rx="4.5" fill="${col}"/>
  <circle cx="18.5" cy="69" r="4.5" fill="${skin}"/><circle cx="61.5" cy="69" r="4.5" fill="${skin}"/>
  <rect x="35" y="38" width="10" height="8" fill="${skin}"/>
  <circle cx="40" cy="27" r="15" fill="${skin}"/>
  <path d="M25 26 Q26 10 40 11 Q54 10 55 26 Q50 17 40 18 Q30 17 25 26Z" fill="#2a1d17"/>
  <circle cx="34.5" cy="28" r="2.2" fill="#1b1b1b"/><circle cx="45.5" cy="28" r="2.2" fill="#1b1b1b"/>
  <path d="M35 34 Q40 38 45 34" fill="none" stroke="#1b1b1b" stroke-width="2" stroke-linecap="round"/>
  ${hats[hat] || ""}</svg>`;
}
function enemySVG(s, idx = 0, boss = false){
  const base = SEC[s].c, eye = `<circle cx="0" cy="0" r="9" fill="#fff"/><circle cx="2" cy="1" r="4.5" fill="#1b1b1b"/><circle cx="3.5" cy="-1" r="1.5" fill="#fff"/>`;
  const shade = ["#0000","#0002","#0003","#fff3","#0004","#fff2"][idx % 6];
  const crown = boss ? `<path d="M34 14 L38 -2 L48 8 L60 -6 L72 8 L82 -2 L86 14 Z" fill="#ffc845" stroke="#9a7410" stroke-width="2"/>` : "";
  let body = "";
  if (s === "chem") body = `<rect x="48" y="14" width="24" height="30" rx="4" fill="#e9f6ff" stroke="#1b3a40" stroke-width="3"/><circle cx="60" cy="76" r="40" fill="#e9f6ff" stroke="#1b3a40" stroke-width="3"/><path d="M22 80 Q60 66 98 80 A38 38 0 0 1 22 80Z" fill="${base}"/><circle cx="60" cy="76" r="38" fill="${shade}"/><circle cx="80" cy="60" r="4" fill="#fff8"/><circle cx="72" cy="48" r="2.5" fill="#fff8"/><g transform="translate(46 68)">${eye}</g><g transform="translate(74 68)">${eye}</g><path d="M46 92 Q60 84 74 92" fill="none" stroke="#1b3a40" stroke-width="3" stroke-linecap="round"/>`;
  else if (s === "bio") body = `<path d="M20 70 Q14 34 52 30 Q92 22 102 58 Q112 96 72 104 Q24 112 20 70Z" fill="${base}" stroke="#145a34" stroke-width="4"/><path d="M20 70 Q14 34 52 30 Q92 22 102 58 Q112 96 72 104 Q24 112 20 70Z" fill="${shade}"/><g stroke="#145a34" stroke-width="3" stroke-linecap="round"><path d="M30 38 L22 30"/><path d="M60 29 L60 18"/><path d="M92 40 L100 32"/><path d="M104 74 L114 76"/></g><circle cx="62" cy="64" r="18" fill="#e8fff0" stroke="#145a34" stroke-width="3"/><circle cx="64" cy="66" r="9" fill="#1b1b1b"/><circle cx="67" cy="62" r="3" fill="#fff"/><path d="M44 90 Q62 98 80 88" fill="none" stroke="#145a34" stroke-width="3"/><path d="M52 92 L55 99 L58 93 M66 93 L69 99 L72 92" fill="#fff" stroke="#145a34" stroke-width="1.5"/>`;
  else if (s === "psy") body = `<g fill="${base}" stroke="#4b2c8a" stroke-width="4"><circle cx="40" cy="60" r="22"/><circle cx="62" cy="44" r="24"/><circle cx="84" cy="60" r="22"/><circle cx="62" cy="76" r="26"/></g><g fill="${base}"><circle cx="40" cy="60" r="19"/><circle cx="62" cy="44" r="21"/><circle cx="84" cy="60" r="19"/><circle cx="62" cy="76" r="23"/></g><circle cx="62" cy="62" r="34" fill="${shade}"/><path d="M42 50 Q50 42 56 52 M70 40 Q78 34 84 46" fill="none" stroke="#4b2c8a" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="66" r="15" fill="#fff"/><circle cx="62" cy="66" r="10" fill="#4b2c8a"/><circle cx="62" cy="66" r="5" fill="#1b1b1b"/><circle cx="66" cy="62" r="2.5" fill="#fff"/><path d="M46 92 L52 86 L58 92 L64 86 L70 92 L76 86" fill="none" stroke="#4b2c8a" stroke-width="3"/>`;
  else body = `<path d="M16 40 Q38 30 60 42 Q82 30 104 40 L104 96 Q82 86 60 98 Q38 86 16 96Z" fill="#fff8ea" stroke="#1b3550" stroke-width="4"/><path d="M60 42 L60 98" stroke="#1b3550" stroke-width="3"/><path d="M16 40 Q38 30 60 42 L60 50 Q38 40 16 48Z" fill="${base}"/><path d="M104 40 Q82 30 60 42 L60 50 Q82 40 104 48Z" fill="${base}"/><rect x="16" y="40" width="88" height="58" fill="${shade}"/><g stroke="#9fb3c4" stroke-width="2"><path d="M24 80 L50 80 M70 80 L96 80 M24 88 L48 88 M72 88 L94 88"/></g><g transform="translate(40 62)">${eye}</g><g transform="translate(80 62)">${eye}</g><path d="M48 74 L54 82 L60 74 L66 82 L72 74" fill="#fff" stroke="#1b3550" stroke-width="2.5"/>`;
  return `<svg viewBox="0 -8 120 124" aria-hidden="true">${crown}${body}</svg>`;
}
const heartSVG = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C4 14 1 10 3.5 6 C6 2 10.5 3.5 12 7 C13.5 3.5 18 2 20.5 6 C23 10 20 14 12 21Z" fill="${on ? "#ff5a5f" : "#1b1b1b40"}" stroke="${on ? "#8a1d22" : "#ffffffaa"}" stroke-width="1.6"/></svg>`;
const medalSVG = (c, t) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 2 L22 20 L16 22 L8 4Z" fill="#ff6b4a"/><path d="M34 2 L26 20 L32 22 L40 4Z" fill="#4fb3ff"/><circle cx="24" cy="30" r="15" fill="${c}" stroke="#0004" stroke-width="3"/><text x="24" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#10201f" font-family="ui-rounded,system-ui">${t}</text></svg>`;
const COIN = `<svg class="ci" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#ffc845" stroke="#9a7410" stroke-width="2"/><rect x="8.6" y="5.5" width="2.8" height="9" rx="1.4" fill="#9a7410"/></svg>`;
const ICON = {
  rapid:`<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="#ffc845" stroke="#7a5a00" stroke-width="3"/><path d="M20 22 L20 12 M20 22 L27 26" stroke="#7a5a00" stroke-width="3" stroke-linecap="round"/><rect x="16" y="2" width="8" height="5" rx="2" fill="#7a5a00"/></svg>`,
  parkour:`<svg viewBox="0 0 40 40"><rect x="2" y="26" width="14" height="12" fill="#145a68"/><rect x="24" y="18" width="14" height="20" fill="#145a68"/><circle cx="18" cy="8" r="4" fill="#fff"/><path d="M18 12 L16 20 L10 24 M16 20 L22 22 M17 15 L24 12 M17 15 L11 13" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
  review:`<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="none" stroke="#fff" stroke-width="4"/><path d="M25 25 L36 36" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M12 17 L16 21 L23 13" stroke="#3ddc84" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
  profile:`<svg viewBox="0 0 40 40"><path d="M20 3 L24 14 L36 14 L26 21 L30 33 L20 26 L10 33 L14 21 L4 14 L16 14Z" fill="#ffc845" stroke="#7a5a00" stroke-width="2"/></svg>`
};

/* ---------------- Router ---------------- */
let screen = "home", R = null, timers = [];
function clearTimers(){ timers.forEach(t => (clearInterval(t), cancelAnimationFrame(t))); timers = []; PK.stop(); }
function go(name, ...args){ clearTimers(); closeSheet(); screen = name; R = null; window.scrollTo(0, 0); (SCREENS[name] || SCREENS.home)(...args); enter(); MUSIC.play(name === "world" ? args[0] : "home"); }
function enter(){ app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter"); }
const top = (title, back = "home", right = "") => `<div class="top"><button class="iconbtn" data-go="${back}" aria-label="Back">‹</button><div class="title sp">${title}</div>${right}</div>`;

/* ---------------- Sheets ---------------- */
function openSheet(html, onClose){ closeSheet(); const el = document.createElement("div"); el.className = "sheet"; el.innerHTML = `<div class="in" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; el.addEventListener("click", e => { if (e.target === el) { closeSheet(); onClose && onClose(); } }); document.body.appendChild(el); return el; }
function closeSheet(){ document.querySelectorAll(".sheet").forEach(s => s.remove()); }
function openPassage(pid, first){
  const P = PASS[pid]; if (!P) return;
  openSheet(`<p class="small muted" style="margin:0 0 4px;font-weight:800">${esc(P.kind)} passage · untimed</p><h2 style="font-size:26px;margin-bottom:14px">${esc(P.title)}</h2>
  <div class="passage">${P.paras.map((t, i) => `<p><span>${i + 1}</span>${esc(t)}</p>`).join("")}</div>
  <button class="btn" data-act="closesheet" style="width:100%">${first ? "Fight! Start the questions" : "Back to the question"}</button>`);
}

/* ---------------- Explanations ---------------- */
const PRAISE = ["Critical hit!","Nailed it!","Textbook!","Clean diagnosis!","Boom. Correct!","Big brain move!"];
const OOF = ["Ouch, not quite.","Miss! Learn it, then move on.","So close.","Plot twist: nope.","The trap got you."];
function explainHTML(q, order, pickD, ok){
  const rows = order.map((orig, d) => `<li class="${orig === q.a ? "r" : ""} ${d === pickD && orig !== q.a ? "p" : ""}"><b>${LET[d]}. ${esc(q.o[orig])}${orig === q.a ? '<span class="tag">Best answer</span>' : d === pickD ? '<span class="tag">Your pick</span>' : ""}</b><span>${esc(q.w[orig])}</span></li>`).join("");
  return `<div class="verdict ${ok ? "ok" : "bad"}">${ok ? pickOne(PRAISE) : pickOne(OOF)}</div>${ok ? "" : `<div class="muted" style="font-weight:800">Best answer: ${LET[order.indexOf(q.a)]}</div>`}
  <div class="takeaway"><small>High-yield takeaway</small>${esc(q.k)}</div><ul class="whys">${rows}</ul>`;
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
  <div class="sect">Arcade</div>
  <div class="modes">
    <button class="mode" data-go="rapidMenu"><div class="mi" style="background:#4a3a0a">${ICON.rapid}</div><div><b>Rapid Fire</b><span>60 seconds. Combos multiply your score. Best: ${S.best.rapid}</span></div><span></span></button>
    <button class="mode" data-go="parkourMenu"><div class="mi" style="background:#145a68">${ICON.parkour}</div><div><b>Parkour Run</b><span>Jump across rooftops to land on your answer</span></div><span></span></button>
    <button class="mode" data-go="review"><div class="mi" style="background:#1e6b46">${ICON.review}</div><div><b>Weak Spots</b><span>Replay the questions you missed until they stick</span></div>${S.missed.length ? `<span class="badge">${S.missed.length}</span>` : "<span></span>"}</button>
    <button class="mode" data-go="profile"><div class="mi" style="background:#4b2c8a">${ICON.profile}</div><div><b>Profile, Badges & Shop</b><span>${S.badges.length}/${BADGES.length} badges · spend coins on gear</span></div><span></span></button>
  </div>
  <p class="small muted center" style="margin-top:22px">Original practice questions in the MCAT style. Not affiliated with or endorsed by the AAMC.</p>`;
};

SCREENS.world = s => {
  const W = SEC[s];
  app.innerHTML = top(W.world) + `
  <div class="wbanner" style="background:${W.grad}"><h2>${W.world}</h2><p>${W.name}: ${W.blurb}</p>${enemySVG(s, 4, true)}</div>
  <div class="path">${W.stages.map((name, i) => { const st = i + 1, k = S.stages[stageKey(s, st)] || {}, un = unlocked(s, st), boss = st === nStages(s); return `
    <button class="node ${un ? "" : "locked"} ${boss ? "boss" : ""}" data-stage="${s}|${st}" ${un ? "" : "disabled"}>
      <div class="nn" style="background:${W.c}">${boss ? "♛" : st}</div>
      <div><b>${esc(name)}</b><div class="sub">${un ? (boss ? "Boss · " : "") + "vs " + esc(W.foes[i]) + " · " + QB.filter(q => q.s === s && q.st === st).length + " questions" : "Clear the stage before to unlock"}</div></div>
      <div class="stars">${[1,2,3].map(n => `<span class="${(k.stars || 0) >= n ? "" : "off"}">★</span>`).join("")}</div>
    </button>`; }).join("")}</div>
  <p class="small muted" style="margin-top:14px">You have 3 hearts per battle and each miss costs one. Finish with hearts left to win: no misses = ★★★. Answer fast for crits, charge your special with right answers, and use power-ups (50/50, Hint, Shield, Heart) from the bar under the arena. Win battles to find more.</p>`;
};

/* ---------- Campaign battle ---------- */
function startStage(s, st){
  clearTimers(); closeSheet(); screen = "battle";
  const qs = QB.filter(q => q.s === s && q.st === st);
  R = {kind:"camp", s, st, list:(s === "cars" ? qs : shuffle(qs.slice())).map(prep), i:0, hearts:3, combo:0, correct:0, xp:0, coins:0, done:false, boss: st === nStages(s), meter:0, shield:false, special:false, used:false, gone:[], t0:performance.now()};
  renderBattle(); enter();
  MUSIC.play(R.boss ? "boss" : s);
  if (s === "cars") openPassage(R.list[0].q.p, true);
}
function renderBattle(){
  const W = SEC[R.s], cur = R.list[R.i], n = R.list.length, hp = n - R.correct;
  app.innerHTML = top(esc(W.stages[R.st - 1]), "world:" + R.s, `<span class="pill">${R.i + 1}/${n}</span>`) + `
  <div class="arena ${R.boss ? "boss" : ""} ${R.rage ? "rage" : ""}" id="arena" style="background:${W.grad}">
    ${ambHTML(R.s)}
    <div class="floor"></div>
    <div class="hearts" id="hearts">${[0,1,2].map(i => heartSVG(i < R.hearts)).join("")}</div>
    <div class="hpbox"><div class="ename">${esc(W.foes[R.st - 1])}${R.rage ? " · ENRAGED" : ""}</div><div class="hp"><i id="hpbar" style="width:${100 * hp / n}%"></i></div></div>
    <div class="hero-s ${R.shield ? "shielded" : ""}" id="heroS"><div class="idle">${heroSVG()}</div></div>
    <div class="enemy-s ${R.rage ? "rage" : ""}" id="enemyS" data-s="${R.s}"><div class="idle">${enemySVG(R.s, R.st - 1, R.boss)}</div></div>
    <div class="combo" id="combo"></div>
  </div>
  <div class="itembar" id="itembar">${itemsHTML()}</div>
  ${cur.q.p ? `<button class="btn ghost passbtn" data-act="passage">Read the passage</button>` : ""}
  <div class="card">
    <div class="qmeta"><span>${esc(cur.q.t)}</span><span>${R.combo > 1 ? "Combo x" + R.combo : ""}</span></div>
    <p class="qtext">${esc(cur.q.q)}</p>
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
  if (k === "fifty") { if (R.gone.length >= 2) return toast("Already narrowed down"); removeWrong(2 - R.gone.length); R.used = true; sfx("tap"); }
  if (k === "hint") { const h = document.getElementById("hintbox"); if (h.innerHTML) return; h.innerHTML = `<div class="takeaway"><small>Hint</small>${esc(cur.q.k)}</div>`; R.used = true; sfx("tap"); }
  if (k === "shield") { if (R.shield) return toast("Shield already up"); R.shield = true; document.getElementById("heroS")?.classList.add("shielded"); sfx("shield"); }
  if (k === "potion") { if (R.hearts >= 3) return toast("Hearts are already full"); R.hearts++; document.getElementById("hearts").innerHTML = [0,1,2].map(i => heartSVG(i < R.hearts)).join(""); anim("heroS", "healed"); sfx("heal"); }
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
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a;
  markOpts(cur, d);
  record(cur.q, ok, "camp");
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
    if (R.boss && !R.rage && R.correct >= Math.ceil(R.list.length / 2) && R.correct < R.list.length) R.rageNext = true;
    const hb = document.getElementById("hpbar"); if (hb) hb.style.width = 100 * (R.list.length - R.correct) / R.list.length + "%";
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
    const h = document.getElementById("hearts"); if (h) h.innerHTML = [0,1,2].map(i => heartSVG(i < R.hearts)).join("");
  }
  R.special = false; save(); refreshItems();
  const last = R.i + 1 >= R.list.length, dead = R.hearts <= 0;
  const ex = document.getElementById("explain");
  ex.innerHTML = `<div class="explain">${explainHTML(cur.q, cur.order, d, ok)}<button class="btn" data-act="nextCamp" style="width:100%">${dead ? "See result" : last ? "Finish the battle" : "Next question ›"}</button></div>`;
  setTimeout(() => ex.scrollIntoView({behavior:"smooth", block:"start"}), 750);
}
function nextCamp(){
  if (R.hearts <= 0) return endStage(false);
  if (R.i + 1 >= R.list.length) return endStage(true);
  R.i++; R.done = false;
  const pPrev = R.list[R.i - 1].q.p, pNow = R.list[R.i].q.p;
  renderBattle(); enter(); window.scrollTo(0, 0);
  if (R.rageNext) { R.rageNext = false; setTimeout(enrage, 450); }
  if (pNow && pNow !== pPrev) openPassage(pNow, true);
}
function endStage(win){
  if (R.ending) return; R.ending = true;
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
  const cols = ["#fff", "#ffc845", "#ff6b4a", SEC[R.s].c];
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
  <p class="small muted">CARS lives in the campaign because its passages need time.</p>
  <button class="btn" data-act="rapidGo" style="width:100%;margin-top:14px">Start</button>`;
};
function startRapid(){
  clearTimers(); screen = "rapid";
  const pool = shuffle(QB.filter(q => q.s !== "cars" && (rapidSec === "all" || q.s === rapidSec)).slice());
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
  <div class="card" id="rcard"><div class="qmeta"><span>${SEC[R.cur.q.s].name} · ${esc(R.cur.q.t)}</span><span>${R.combo > 1 ? "Combo x" + R.combo : ""}</span></div>
  <p class="qtext">${esc(R.cur.q.q)}</p>${optsHTML(R.cur)}</div>`;
}
function answerRapid(d){
  if (R.lock) return; R.lock = true;
  const cur = R.cur, ok = cur.order[d] === cur.q.a; R.total++;
  markOpts(cur, d); record(cur.q, ok, "rapid");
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
  const n = S.missed.length;
  const bySec = ORDER.map(s => [s, S.missed.filter(id => BYID[id] && BYID[id].s === s).length]);
  app.innerHTML = top("Weak Spots") + `
  <div class="card center" style="padding:22px">
    <div style="width:70px;margin:0 auto">${ICON.review}</div>
    <h2 style="font-size:30px;margin-top:6px">${n} to fix</h2>
    <p class="muted">Every question you miss anywhere lands here. Get it right and it leaves the list. Fixed so far: ${S.reviewCleared}.</p>
    <div class="chips" style="justify-content:center;margin:10px 0">${bySec.map(([s, c]) => `<span class="pill" style="color:${SEC[s].c}">${SEC[s].name}: ${c}</span>`).join("")}</div>
    <button class="btn" data-act="reviewGo" style="width:100%" ${n ? "" : "disabled"}>${n ? "Review up to 10" : "Nothing to fix yet. Go battle!"}</button>
  </div>`;
};
function startReview(){
  clearTimers(); screen = "reviewRun";
  const ids = shuffle(S.missed.slice()).slice(0, 10);
  R = {kind:"review", list:ids.map(id => prep(BYID[id])).filter(x => x.q), i:0, right:0, done:false};
  renderReview();
}
function renderReview(){
  const cur = R.list[R.i];
  app.innerHTML = top("Weak Spots", "review", `<span class="pill">${R.i + 1}/${R.list.length}</span>`) + `
  ${cur.q.p ? `<button class="btn ghost passbtn" data-act="passage">Read the passage</button>` : ""}
  <div class="card"><div class="qmeta"><span>${SEC[cur.q.s].name} · ${esc(cur.q.t)}</span></div><p class="qtext">${esc(cur.q.q)}</p>${optsHTML(cur)}<div id="explain"></div></div>`;
}
function answerReview(d){
  if (R.done) return; R.done = true;
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a;
  markOpts(cur, d); record(cur.q, ok, "review"); sfx(ok ? "ok" : "bad");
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
SCREENS.profile = () => {
  const L = lvlOf(S.xp), total = Object.values(S.stats).reduce((a, b) => a + b.n, 0);
  const item = (kind, key, label, price, svg) => { const own = S.owned[kind].includes(key), eq = (kind === "colors" ? S.color : S.hat) === key; return `<button class="item ${eq ? "eq" : ""}" data-buy="${kind}|${key}">${svg}<div>${label}</div><div class="small" style="color:${own ? "var(--mute)" : "var(--gold)"}">${eq ? "Equipped" : own ? "Owned" : COIN + price}</div></button>`; };
  app.innerHTML = top("Profile") + `
  <div class="hero"><div class="ava">${heroSVG()}</div><div><div class="lvl">Level ${L} · ${esc(titleOf(L))}</div><h2>${esc(S.name)}</h2><div class="stats3"><span class="pill">${COIN}${S.coins}</span><span class="pill">${S.xp} XP</span><span class="pill">Best combo ${S.maxCombo}</span></div></div></div>
  <div class="sect">Your stats <span class="small muted">${total} answered</span></div>
  <div class="card">${ORDER.map(s => { const a = acc(s), st = S.stats[s] || {n:0}; return `<div class="secbar" style="--c:${SEC[s].c}"><span>${SEC[s].name}</span><div class="bar"><i style="width:${a || 0}%"></i></div><span>${a == null ? "–" : a + "%"}</span></div>`; }).join("")}
  <p class="small muted" style="margin:8px 0 0">Accuracy across every mode. Rapid Fire bests: ${S.best.rapid}. Parkour best: ${S.best.parkour}/5.</p></div>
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
let pkSec = "all";
SCREENS.parkourMenu = () => {
  app.innerHTML = top("Parkour Run") + `
  <div class="card center" style="padding:20px">
    <div style="width:84px;margin:0 auto">${ICON.parkour}</div>
    <h2 style="font-size:28px;margin-top:8px">Land on the answer</h2>
    <p class="muted">Each question has four rooftop flags: A, B, C and D. Climb to one and stand still to lock it in. Grab coins on the way and dodge the spikes. 5 questions per run, no timer.</p>
    <p class="scorebig">Best: ${S.best.parkour}/5</p>
  </div>
  <div class="sect">Pick a section</div>
  <div class="chips">${[["all","All science"],["chem","Chem/Phys"],["bio","Bio/Biochem"],["psy","Psych/Soc"]].map(([k, l]) => `<button class="chip" data-psec="${k}" aria-pressed="${pkSec === k}">${l}</button>`).join("")}</div>
  <button class="btn" data-act="pkGo" style="width:100%;margin-top:14px">Start running</button>`;
};
function startParkour(){
  clearTimers(); screen = "parkour";
  const pool = shuffle(QB.filter(q => q.s !== "cars" && (pkSec === "all" || q.s === pkSec)).slice()).slice(0, 5);
  R = {kind:"pk", list:pool.map(prep), i:0, right:0, coins:0, done:false};
  renderParkour(); enter(); MUSIC.play("run");
}
function renderParkour(){
  const cur = R.list[R.i];
  app.innerHTML = top("Parkour Run", "parkourMenu", `<span class="pill">${COIN}<span id="pkc">${R.coins}</span></span><span class="pill">${R.i + 1}/5</span>`) + `
  <div class="card" style="padding:12px">
    <div class="qmeta"><span>${SEC[cur.q.s].name} · ${esc(cur.q.t)}</span></div>
    <p class="qtext" style="font-size:16px;margin-bottom:6px">${esc(cur.q.q)}</p>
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
  PK.start(document.getElementById("pkc-cv"), d => answerParkour(d), () => { R.coins++; S.coins++; const c = document.getElementById("pkc"); if (c) c.textContent = R.coins; sfx("coin"); });
}
function answerParkour(d){
  if (R.done) return; R.done = true;
  const cur = R.list[R.i], ok = cur.order[d] === cur.q.a;
  record(cur.q, ok, "pk"); sfx(ok ? "ok" : "bad");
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
    save(); sfx("win"); MUSIC.play("victory"); confetti(R.right >= 4 ? 140 : 50);
    app.innerHTML = top("Run complete", "parkourMenu") + `<div class="card center" style="padding:24px"><div class="scorebig" style="font-size:50px">${R.right}/5</div><p style="font-weight:900;color:${nb ? "var(--gold)" : "var(--mute)"}">${nb ? "New best landing streak!" : "Best: " + S.best.parkour + "/5"}</p><div class="reward"><span class="pill">+${R.right * 12} XP</span><span class="pill">${COIN}+${R.coins} collected</span></div><div class="stack"><button class="btn" data-act="pkGo">Run again</button><button class="btn ghost" data-go="home">Home</button></div></div>`;
    return;
  }
  R.i++; R.done = false; renderParkour(); enter(); window.scrollTo(0, 0);
}

/* Parkour engine: a 960-wide world seen through a 560-wide camera */
const PK = (() => {
  const W = 960, G = 440, VW = 560, VH = 480, GRAV = .6, JV = -13.6, SPD = 4.4;
  let cv, ctx, raf = 0, plats = [], spikes = [], coins = [], P, lock, tick = 0, flash = 0, camX = 0, onPick, onCoin, live = false, jPrev = false, acc = 0, last = 0, dust = [];
  const keys = {L:false, R:false, J:false};
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sky = []; for (let x = 0; x < W;) { const w = rnd(40, 90); sky.push({x, w, h:rnd(60, 190)}); x += w + rnd(2, 10); }
  const sky2 = []; for (let x = -20; x < W;) { const w = rnd(60, 120); sky2.push({x, w, h:rnd(30, 110)}); x += w + rnd(0, 6); }
  function build(){
    plats = []; spikes = []; coins = []; dust = [];
    const xs = [215, 430, 645, 860], pats = shuffle(["stairs","stairs","lift","glide"]);
    xs.forEach((cx, i) => {
      const ay = Math.round(rnd(192, 222)), aw = 94;
      plats.push({k:"ans", i, x:cx - aw / 2, y:ay, w:aw, h:16});
      const p = pats[i];
      if (p === "stairs") { const a = {k:"st", x:cx - 158 + rnd(-6, 6), y:368, w:56, h:14}, b = {k:"st", x:cx - 100 + rnd(-6, 6), y:ay + 78, w:52, h:14}; plats.push(a, b); coins.push({x:a.x + 28, y:a.y - 24}, {x:b.x + 26, y:b.y - 24}); }
      else if (p === "lift") plats.push({k:"st", x:cx - 114, y:400, w:56, h:14, mv:{ax:"y", a:402, b:ay + 62, sp:.022, ph:rnd(0, 6)}});
      else { const a = {k:"st", x:cx - 176, y:386, w:48, h:14}; plats.push(a, {k:"st", x:cx - 140, y:ay + 104, w:52, h:14, mv:{ax:"x", a:cx - 150, b:cx - 96, sp:.03, ph:rnd(0, 6)}}); coins.push({x:a.x + 24, y:a.y - 24}); }
    });
    plats.forEach(p => { p.px = p.x; p.py = p.y; });
    [322, 537, 752].sort(() => Math.random() - .5).slice(0, 2).forEach(c => spikes.push({x:c + rnd(-18, 18) - 18, w:36}));
    [110, 330, 545, 760].forEach(x => coins.push({x:x + rnd(-20, 20), y:G - 40}));
    spawn(); lock = {i:-1, t:0}; camX = 0;
  }
  function spawn(){ P = {x:22, y:G - 30, w:18, h:30, vx:0, vy:0, on:null, face:1, coy:0, buf:0, run:0}; }
  function step(){
    tick++;
    for (const p of plats) { p.px = p.x; p.py = p.y; if (p.mv) { const m = p.mv, f = .5 - .5 * Math.cos(tick * m.sp + m.ph), v = m.a + (m.b - m.a) * f; if (m.ax === "y") p.y = v; else p.x = v; } }
    if (!live) return;
    if (P.on && P.on !== "floor") { P.x += P.on.x - P.on.px; P.y += P.on.y - P.on.py; }
    const dir = (keys.R ? 1 : 0) - (keys.L ? 1 : 0);
    P.vx += (dir * SPD - P.vx) * (P.on ? .35 : .2); if (dir) P.face = dir;
    if (keys.J && !jPrev) P.buf = 7; if (P.buf > 0) P.buf--;
    if (P.on) P.coy = 7; else if (P.coy > 0) P.coy--;
    if (P.buf > 0 && P.coy > 0) { P.vy = JV; P.buf = 0; P.coy = 0; P.on = null; sfx("jump"); }
    if (!keys.J && P.vy < -5) P.vy = -5;
    jPrev = keys.J;
    P.vy = Math.min(P.vy + GRAV, 15);
    P.x = Math.max(0, Math.min(W - P.w, P.x + P.vx));
    const pb = P.y + P.h; P.y += P.vy; const nb = P.y + P.h;
    const was = P.on; P.on = null;
    if (nb >= G) { P.y = G - P.h; P.vy = 0; P.on = "floor"; }
    if (P.vy >= 0) for (const p of plats) { if (P.x + P.w > p.x + 2 && P.x < p.x + p.w - 2 && pb <= Math.max(p.y, p.py) + 2 && nb >= p.y) { P.y = p.y - P.h; P.vy = 0; P.on = p; break; } }
    if (P.on && !was) for (let i = 0; i < 6; i++) dust.push({x:P.x + P.w / 2, y:P.y + P.h, vx:rnd(-1.6, 1.6), vy:rnd(-1.4, -.2), l:18});
    if (P.on && Math.abs(P.vx) > .5) P.run += .32;
    for (const c of coins) if (!c.got && Math.abs(P.x + P.w / 2 - c.x) < 16 && Math.abs(P.y + P.h / 2 - c.y) < 22) { c.got = true; onCoin && onCoin(); }
    if (P.on === "floor") for (const s of spikes) if (P.x + P.w > s.x + 6 && P.x < s.x + s.w - 6) { flash = 14; spawn(); sfx("bad"); break; }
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
    if (ctx) draw();
    raf = requestAnimationFrame(loop);
  }
  function start(canvas, pick, coin){
    stop(); cv = canvas; ctx = cv.getContext("2d");
    const d = Math.min(2, window.devicePixelRatio || 1); cv.width = VW * d; cv.height = VH * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    onPick = pick; onCoin = coin; keys.L = keys.R = keys.J = false; jPrev = false; build(); live = true; last = performance.now(); acc = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop(){ cancelAnimationFrame(raf); raf = 0; live = false; ctx = null; }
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
  const b = e.target.closest("button"); if (!b) return;
  MUSIC.unlock();
  const ds = b.dataset;
  if (ds.go) { sfx("tap"); const [n, arg] = ds.go.split(":"); return go(n, arg); }
  if (ds.world) { sfx("tap"); return go("world", ds.world); }
  if (ds.stage) { sfx("tap"); const [s, st] = ds.stage.split("|"); return startStage(s, +st); }
  if (ds.ans != null) { const d = +ds.ans; if (R?.kind === "camp") answerCamp(d); else if (R?.kind === "rapid") answerRapid(d); else if (R?.kind === "review") answerReview(d); return; }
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
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
go("home");
})();
