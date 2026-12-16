import { APP_VERSION } from './version.js';
import {
  createDealer,
  checkAnswer,
  parseNumberInput,
  fr,
  FAM,
  CHAPTERS_BY_GRADE,
  GRADE_LABELS
} from './generate.js';
import { createFX } from './fx.js';
import { migrateRecords } from './records.js';

const $ = (id) => document.getElementById(id);

const LS_PLAYER = 'physique-flash-player';
const LS_RECORDS = 'physique-flash-records';
const LS_GRADE = 'physique-flash-grade';

let grade = '6e', mode = 'traj', diff = 'moyen', duration = 60;
let player = { name: 'Paloma' };
let records = {};

/** Paliers de départ, plafond, pénalité et bonus par niveau choisi. */
const RULES = {
  facile: { start: 1, max: 3, min: 1, penalty: 2, bonus: 1, step: 4 },
  moyen: { start: 2, max: 4, min: 1, penalty: 3, bonus: 1.35, step: 4 },
  expert: { start: 3, max: 5, min: 2, penalty: 4, bonus: 2, step: 3 }
};
const R = () => RULES[diff];
const diffLabel = () => (diff === 'moyen' ? GRADE_LABELS[grade] : diff === 'facile' ? 'Tranquille' : 'Expert');

/* ---------- mémoire locale ---------- */

function loadPersisted() {
  try {
    const p = JSON.parse(localStorage.getItem(LS_PLAYER) || 'null');
    if (p && typeof p.name === 'string' && p.name.trim()) player.name = p.name.trim().slice(0, 14);
  } catch { /* on garde Paloma */ }
  try {
    const g = localStorage.getItem(LS_GRADE);
    if (g && CHAPTERS_BY_GRADE[g]) grade = g;
  } catch { /* on garde 6e */ }
  try {
    const r = JSON.parse(localStorage.getItem(LS_RECORDS) || '{}');
    records = migrateRecords(r);
  } catch { records = {}; }
}
function savePlayer() {
  try { localStorage.setItem(LS_PLAYER, JSON.stringify({ name: player.name })); } catch { /* quota */ }
}
function saveGrade() {
  try { localStorage.setItem(LS_GRADE, grade); } catch { /* quota */ }
}
function saveRecords() {
  try { localStorage.setItem(LS_RECORDS, JSON.stringify(records)); } catch { /* quota */ }
}

/* ---------- son ---------- */

let muted = false, actx = null, master = null;
function unlockAudio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (!master) { master = actx.createGain(); master.gain.value = 0.9; master.connect(actx.destination); }
    if (actx.state === 'suspended') actx.resume();
  } catch { /* pas d'audio */ }
}
document.addEventListener('pointerdown', unlockAudio, { passive: true });
document.addEventListener('keydown', unlockAudio);

function beep(freq, dur, type) {
  if (muted) return;
  try {
    unlockAudio();
    if (!actx) return;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.26, actx.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g); g.connect(master || actx.destination);
    o.start(); o.stop(actx.currentTime + dur + 0.02);
  } catch { /* ignore */ }
}
const sGood = () => { beep(880, 0.09); setTimeout(() => beep(1320, 0.1), 70); };
const sBad = () => beep(150, 0.22, 'sawtooth');
const sUp = () => { beep(660, 0.08); setTimeout(() => beep(990, 0.08), 60); setTimeout(() => beep(1480, 0.14), 120); };
const sFanfare = () => [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => beep(f, 0.16), i * 110));

$('mute').addEventListener('click', function () {
  muted = !muted;
  this.textContent = muted ? '🔇' : '🔊';
  this.setAttribute('aria-label', muted ? 'Remettre le son' : 'Couper le son');
  if (!muted) { unlockAudio(); sGood(); }
});

const FX = createFX($('fx'));

/* ---------- manche ---------- */

let G = {};
let misses = [];

function reset(queue) {
  if (G && G.advanceTimer) clearTimeout(G.advanceTimer);
  G = {
    running: false, paused: false, left: duration, score: 0, shown: 0, streak: 0, best: 0,
    good: 0, total: 0, level: R().start, top: R().start,
    q: null, typed: '', ordered: [], qStart: 0, log: [], locked: false, advanceTimer: null,
    dealer: createDealer({ grade, mode, diff, memory: 10 }),
    queue: Array.isArray(queue) ? queue.slice() : null
  };
}

function paintScore() {
  const step = () => {
    const d = G.score - G.shown;
    if (Math.abs(d) < 1) { G.shown = G.score; $('score').textContent = G.score; return; }
    G.shown += d * 0.3;
    $('score').textContent = Math.round(G.shown);
    requestAnimationFrame(step);
  };
  step();
}
function paintBumpers() {
  const s = G.streak;
  for (let i = 0; i < 3; i++) {
    $('b' + i).classList.toggle('on', (s % 3 === 0 && s > 0) ? true : (s % 3) > i);
  }
  const m = $('multi');
  m.textContent = s >= 9 ? '×3' : '×2';
  m.classList.toggle('on', s >= 5);
}
const mult = () => (G.streak >= 9 ? 3 : G.streak >= 5 ? 2 : 1);

function paintLevel(up) {
  const el = $('lvl');
  el.textContent = 'Palier ' + G.level;
  if (up) { el.classList.add('up'); setTimeout(() => el.classList.remove('up'), 700); }
}
function paintAnswer(bad) {
  const el = $('ans');
  el.classList.toggle('bad', !!bad);
  if (G.typed === '') { el.classList.add('empty'); el.textContent = 'Tape ta réponse'; }
  else { el.classList.remove('empty'); el.textContent = G.typed; }
}

function paintFigure(svgMarkup) {
  const fig = $('qfig');
  fig.replaceChildren();
  if (!svgMarkup) { fig.classList.add('hide'); return; }
  const doc = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg && svg.nodeName.toLowerCase() === 'svg') {
    fig.appendChild(document.importNode(svg, true));
    fig.classList.remove('hide');
  } else {
    fig.classList.add('hide');
  }
}

function hideFeedback() {
  if (G.advanceTimer) { clearTimeout(G.advanceTimer); G.advanceTimer = null; }
  G.paused = false;
  const exp = $('qexp');
  exp.classList.add('hide');
  exp.classList.remove('good', 'bad');
  $('expNext').classList.add('hide');
}

function showFeedback(ok, explain, aLabel) {
  if (!explain) return false;
  const exp = $('qexp');
  exp.classList.remove('hide', 'good', 'bad');
  exp.classList.add(ok ? 'good' : 'bad');
  $('qexpHead').textContent = ok ? 'Bien joué !' : 'Réponse : ' + aLabel;
  $('qexpBody').textContent = explain;
  if (!ok) {
    G.paused = true;
    $('expNext').classList.remove('hide');
  } else {
    $('expNext').classList.add('hide');
  }
  return true;
}

function nextQ() {
  hideFeedback();
  if (G.queue) {
    if (!G.queue.length) return finish();
    G.q = G.queue.shift();
  } else {
    G.q = G.dealer.next(G.level);
  }
  G.typed = '';
  G.ordered = [];
  G.qStart = performance.now();
  G.locked = false;

  const qt = $('qtext');
  qt.textContent = G.q.t;
  $('qtag').textContent = G.q.tag;
  paintFigure(G.q.svg);
  qt.classList.toggle('long', G.q.t.length > 26);
  qt.classList.toggle('xlong', G.q.t.length > 44);
  qt.classList.toggle('xxlong', G.q.t.length > 76);
  const c = $('qcard');
  c.classList.remove('in', 'good', 'bad');
  void c.offsetWidth;
  c.classList.add('in');
  paintChoices();
}

/** Les options d'une question à toucher, ou null quand la réponse se tape. */
function choiceList() {
  const list = G.q && G.q.choices;
  return Array.isArray(list) && list.length > 1 ? list : null;
}

/** Les éléments d'une question de remise en ordre, ou null sinon. */
function orderList() {
  const list = G.q && G.q.order;
  return Array.isArray(list) && list.length > 1 ? list : null;
}

/** Une question à choix ou d'ordre remplace le pavé et l'afficheur par des boutons. */
function paintChoices() {
  const box = $('choices');
  const hint = $('orderHint');
  const list = choiceList();
  const ord = orderList();
  box.replaceChildren();

  if (ord) {
    box.classList.remove('hide');
    box.classList.add('stack');
    hint.textContent = 'Touche les éléments dans l’ordre (1 → ' + ord.length + ')';
    hint.classList.remove('hide');
    $('pad').classList.add('hide');
    $('ans').classList.add('hide');
    ord.forEach((label, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice';
      b.dataset.o = String(i);
      const txt = document.createElement('span');
      txt.textContent = label;
      b.appendChild(txt);
      box.appendChild(b);
    });
    return;
  }

  hint.classList.add('hide');
  box.classList.toggle('hide', !list);
  $('pad').classList.toggle('hide', !!list);
  $('ans').classList.toggle('hide', !!list);
  if (!list) { paintAnswer(false); return; }
  const longest = Math.max(...list.map((c) => c.label.length));
  box.classList.toggle('stack', longest > 13 || list.length === 3);
  list.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'choice';
    b.dataset.i = String(i);
    b.textContent = c.label;
    box.appendChild(b);
  });
}

function paintOrderBadges() {
  const ord = orderList();
  if (!ord) return;
  const kids = [...$('choices').children];
  kids.forEach((b, i) => {
    const label = ord[i];
    const pos = G.ordered.indexOf(label);
    const oldBadge = b.querySelector('.order-badge');
    if (oldBadge) oldBadge.remove();
    if (pos !== -1) {
      b.classList.add('ordered');
      const badge = document.createElement('span');
      badge.className = 'order-badge';
      badge.textContent = String(pos + 1);
      b.appendChild(badge);
    } else {
      b.classList.remove('ordered');
    }
  });
}

function toggleOrder(i) {
  const ord = orderList();
  if (!G.running || G.locked || !ord || ord[i] === undefined) return;
  const label = ord[i];
  const pos = G.ordered.indexOf(label);
  if (pos !== -1) {
    G.ordered.splice(pos, 1);
    paintOrderBadges();
    return;
  }
  G.ordered.push(label);
  paintOrderBadges();
  if (G.ordered.length === ord.length) {
    G.locked = true;
    const given = G.ordered.slice();
    resolve(given, given.join(' → '));
  }
}

/** Un seul tap compte : la question se verrouille dès la première option touchée. */
function choose(i) {
  const list = choiceList();
  if (!G.running || G.locked || !list || !list[i]) return;
  G.locked = true;
  const c = list[i];
  const btn = $('choices').children[i];
  if (btn) btn.classList.add(c.v === G.q.a ? 'picked' : 'missed');
  if (c.v !== G.q.a) {
    const goodIdx = list.findIndex((x) => x.v === G.q.a);
    const goodBtn = $('choices').children[goodIdx];
    if (goodBtn) goodBtn.classList.add('picked');
  }
  resolve(c.v, c.label);
}
$('choices').addEventListener('click', (e) => {
  const b = e.target.closest('.choice');
  if (!b) return;
  if (b.dataset.o !== undefined) toggleOrder(+b.dataset.o);
  else if (b.dataset.i !== undefined) choose(+b.dataset.i);
});

$('expNext').addEventListener('click', () => {
  if (G.running && G.paused) nextQ();
});

function ready() {
  return G.typed !== '' && !G.typed.endsWith(',');
}
function submit() {
  if (!G.running || G.locked || choiceList() || orderList() || !ready()) return;
  G.locked = true;
  resolve(parseNumberInput(G.typed), G.typed);
}

function resolve(given, givenLabel) {
  const ok = checkAnswer(G.q, given);
  const secs = (performance.now() - G.qStart) / 1000;
  G.total++;
  const card = $('qcard');
  const entry = {
    t: G.q.t, a: G.q.aLabel, ok, given: givenLabel, s: secs,
    fam: G.q.fam, famKey: G.q.famKey, tag: G.q.tag, explain: G.q.explain || '', item: G.q
  };
  G.log.push(entry);

  const hasExp = showFeedback(ok, G.q.explain, G.q.aLabel);

  if (ok) {
    G.good++; G.streak++; G.best = Math.max(G.best, G.streak);
    const speed = secs < 2 ? 60 : secs < 4 ? 40 : secs < 7 ? 25 : 15;
    G.score += Math.round((speed + G.level * 5) * mult() * R().bonus);
    if (G.streak === 5 || G.streak === 9) sUp(); else sGood();
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('good');
    paintScore(); paintBumpers();
    if (G.streak % R().step === 0 && G.level < R().max) {
      G.level++;
      G.top = Math.max(G.top, G.level);
      paintLevel(true);
    }
    G.advanceTimer = setTimeout(() => { if (G.running) nextQ(); }, hasExp ? 1050 : 200);
  } else {
    G.streak = 0;
    G.left = Math.max(0, G.left - R().penalty);
    sBad();
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('bad');
    G.typed = '';
    if (!choiceList() && !orderList()) paintAnswer(true);
    paintBumpers();
    if (G.level > R().min && G.total > 3 && G.good / G.total < 0.6) { G.level--; paintLevel(false); }
    if (!hasExp) {
      G.advanceTimer = setTimeout(() => { if (G.running) nextQ(); }, 700);
    }
  }
}

function press(k) {
  if (!G.running || G.locked || choiceList() || orderList()) return;
  if (k === 'ok') return submit();
  if (k === 'del') { G.typed = G.typed.slice(0, -1); return paintAnswer(false); }
  if (k === ',') {
    if (G.typed === '' || G.typed.includes(',')) return;
    G.typed += ',';
    return paintAnswer(false);
  }
  if (G.typed.replace(',', '').length >= 6) return;
  G.typed += k;
  paintAnswer(false);
  if (!G.q.tol && ready() && G.typed.length >= fr(G.q.a).length) setTimeout(submit, 60);
}
$('pad').addEventListener('click', (e) => {
  const b = e.target.closest('.key');
  if (b) press(b.dataset.k);
});
document.addEventListener('keydown', (e) => {
  if (!G.running) return;
  if (G.paused) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQ(); }
    return;
  }
  const ord = orderList();
  if (ord) {
    if (e.key === 'Backspace' && G.ordered.length > 0) {
      e.preventDefault();
      G.ordered.pop();
      paintOrderBadges();
      return;
    }
    const n = e.ctrlKey || e.metaKey || e.altKey ? NaN : +e.key;
    if (n >= 1 && n <= Math.min(9, ord.length)) { e.preventDefault(); toggleOrder(n - 1); }
    return;
  }
  const list = choiceList();
  if (list) {
    const n = e.ctrlKey || e.metaKey || e.altKey ? NaN : +e.key;
    if (n >= 1 && n <= Math.min(9, list.length)) { e.preventDefault(); choose(n - 1); }
    return;
  }
  if (e.key >= '0' && e.key <= '9') press(e.key);
  else if (e.key === ',' || e.key === '.') press(',');
  else if (e.key === 'Backspace') { e.preventDefault(); press('del'); }
  else if (e.key === 'Enter') press('ok');
});

/* ---------- chrono ---------- */

let timer = null;
function renderHud() {
  const t = Math.ceil(G.left);
  $('time').textContent = t;
  $('time').classList.toggle('low', t <= 10);
  $('bar').value = Math.round(G.left / duration * 1000);
  $('bar').classList.toggle('low', t <= 10);
}
function tick() {
  if (G.paused) return;
  G.left -= 0.1;
  if (G.left <= 0) { G.left = 0; renderHud(); finish(); return; }
  renderHud();
}

function begin(queue) {
  reset(queue);
  G.running = true;
  $('setup').classList.add('hide');
  $('over').classList.add('hide');
  $('who').classList.add('hide');
  $('play').classList.remove('hide');
  $('score').textContent = '0';
  paintBumpers(); paintLevel(false); renderHud(); nextQ();
  clearInterval(timer);
  timer = setInterval(tick, 100);
}

function finish() {
  G.running = false;
  hideFeedback();
  clearInterval(timer);
  $('choices').replaceChildren();
  $('orderHint').classList.add('hide');
  $('play').classList.add('hide');
  $('over').classList.remove('hide');

  const acc = G.total ? Math.round(G.good / G.total * 100) : 0;
  const times = G.log.filter((l) => l.ok).map((l) => l.s);
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  $('finalScore').textContent = G.score;
  $('sGood').textContent = G.good;
  $('sAcc').textContent = acc + '%';
  $('sSpeed').textContent = fr(Math.round(avg * 10) / 10) + 's';

  const rec = records[player.name] = records[player.name] || {};
  const key = grade + ':' + mode + ':' + diff;
  const isRecord = G.total > 0 && G.score > (rec[key] || 0);
  if (!G.queue) {
    rec[key] = Math.max(rec[key] || 0, G.score);
    saveRecords();
  }
  $('finalCap').textContent = G.queue
    ? 'points · rattrapage des erreurs'
    : isRecord
      ? 'NOUVEAU RECORD · palier ' + G.top
      : 'points · record ' + diffLabel() + ' : ' + (rec[key] || 0) + ' · palier ' + G.top;
  if (isRecord && !G.queue) sUp();

  const tags = $('chalTags');
  tags.replaceChildren();
  [
    [GRADE_LABELS[grade], true],
    [FAM[mode] || mode, true],
    [diffLabel(), true],
    ['palier ' + G.top + '/' + R().max, false],
    [duration < 120 ? duration + ' s' : '2 min', false],
    [G.total + (G.total > 1 ? ' questions' : ' question'), false]
  ].forEach(([txt, hi]) => {
    const s = document.createElement('span');
    s.textContent = txt;
    if (hi) s.className = 'hi';
    tags.appendChild(s);
  });

  const byFam = {};
  G.log.forEach((l) => {
    const f = l.fam || '—';
    byFam[f] = byFam[f] || { ok: 0, n: 0, t: 0 };
    byFam[f].n++; byFam[f].t += l.s;
    if (l.ok) byFam[f].ok++;
  });
  const fl = $('famList');
  fl.replaceChildren();
  Object.entries(byFam).sort((a, b) => b[1].n - a[1].n).forEach(([f, v]) => {
    const pct = Math.round(v.ok / v.n * 100);
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = f;
    const b = document.createElement('b');
    b.className = pct >= 90 ? 'ok' : pct >= 70 ? 'mid' : 'ko';
    b.append(document.createTextNode(v.ok + '/' + v.n + ' '));
    const dim = document.createElement('span');
    dim.className = 'dim-sm';
    dim.textContent = '· ' + fr(Math.round(v.t / v.n * 10) / 10) + ' s';
    b.append(dim);
    li.append(name, b);
    fl.appendChild(li);
  });

  FX.clear();
  const cb = $('celeb');
  cb.className = 'celeb hide';
  if (G.total >= 8) {
    const tier = acc >= 95 ? { cls: '', icon: '🎆', fx: 'feu', title: 'Feu d’artifice !' }
      : acc >= 90 ? { cls: 'arg', icon: '🌟', fx: 'etoiles', title: 'Pluie d’étoiles !' }
        : acc >= 80 ? { cls: 'bro', icon: '🎉', fx: 'confettis', title: 'Confettis !' }
          : null;
    if (tier) {
      cb.classList.remove('hide');
      if (tier.cls) cb.classList.add(tier.cls);
      $('celebIcon').textContent = tier.icon;
      $('celebTitle').textContent = tier.title;
      $('celebSub').textContent = acc + ' % de réussite';
      FX.play(tier.fx, tier.fx === 'feu' ? 3400 : 2000);
      if (tier.fx === 'feu') sFanfare(); else sUp();
    }
  }

  let msg;
  if (G.total === 0) msg = 'Rien de joué cette fois. On réessaie ?';
  else if (acc >= 90 && avg < 3) msg = 'Rapide et juste, ' + player.name + '. Rien à dire.';
  else if (acc >= 90) msg = 'Presque tout juste, ' + player.name + '. Maintenant, plus vite.';
  else if (acc >= 70) msg = 'Bonne manche. Regarde la liste en dessous et relance.';
  else msg = 'On relit les définitions, ' + player.name + ', puis on relance une manche.';
  if (acc >= 90 && avg < 3.5 && diff !== 'expert') msg += ' Essaie le niveau au-dessus.';
  if (G.best >= 5) msg += ' Meilleure série : ' + G.best + ' d’affilée.';
  $('praise').textContent = msg;

  const wrong = G.log.filter((l) => !l.ok);
  const slow = G.log.filter((l) => l.ok).sort((a, b) => b.s - a.s).slice(0, 3).filter((l) => l.s > 5);
  const list = $('recapList');
  list.replaceChildren();
  wrong.slice(0, 6).forEach((l) => {
    const li = document.createElement('li');
    const row = document.createElement('div');
    row.className = 'recap-row';
    const span = document.createElement('span');
    span.className = 'stem';
    span.append(document.createTextNode(l.t + ' → '));
    const b = document.createElement('b');
    b.textContent = l.a;
    span.append(b);
    if (l.given && l.given !== l.a) {
      const s = document.createElement('s');
      s.textContent = ' ' + l.given;
      span.append(s);
    }
    row.append(span);
    li.append(row);
    if (l.explain) {
      const note = document.createElement('span');
      note.className = 'exp-note';
      note.textContent = l.explain;
      li.append(note);
    }
    list.appendChild(li);
  });
  slow.forEach((l) => {
    const li = document.createElement('li');
    const row = document.createElement('div');
    row.className = 'recap-row';
    const span = document.createElement('span');
    span.className = 'stem';
    span.append(document.createTextNode(l.t + ' → '));
    const b = document.createElement('b');
    b.textContent = l.a;
    span.append(b);
    const em = document.createElement('em');
    em.textContent = fr(Math.round(l.s * 10) / 10) + ' s';
    row.append(span, em);
    li.append(row);
    list.appendChild(li);
  });
  $('recap').classList.toggle('hide', list.children.length === 0);

  misses = wrong.map((l) => l.item);
  $('retry').classList.toggle('hide', misses.length === 0);
  $('retry').textContent = 'Rejouer les erreurs (' + misses.length + ')';
}

/* ---------- navigation ---------- */

$('toSetup').addEventListener('click', () => {
  const n = $('pname').value.trim();
  player.name = n === '' ? 'Championne' : n.charAt(0).toUpperCase() + n.slice(1);
  savePlayer();
  $('tagline').textContent = 'Le chrono tourne. À toi de jouer, ' + player.name + ' !';
  $('who').classList.add('hide');
  $('setup').classList.remove('hide');
});
$('pname').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('toSetup').click(); });
$('changePlayer').addEventListener('click', () => {
  $('setup').classList.add('hide');
  $('who').classList.remove('hide');
});

function renderGradeUI() {
  [...$('grades').children].forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.grade === grade));
  });
  $('diffMidLabel').textContent = '😃 ' + GRADE_LABELS[grade];

  const list = CHAPTERS_BY_GRADE[grade] || CHAPTERS_BY_GRADE['6e'];
  const validKeys = list.map((c) => c.key).concat('mix');
  if (!validKeys.includes(mode)) mode = list[0].key;

  const box = $('modes');
  box.replaceChildren();
  list.forEach((ch) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.mode = ch.key;
    b.setAttribute('aria-pressed', String(mode === ch.key));
    const sp = document.createElement('span');
    sp.textContent = ch.label;
    const sm = document.createElement('small');
    sm.textContent = ch.hint;
    b.append(sp, sm);
    box.appendChild(b);
  });

  const mixBtn = document.createElement('button');
  mixBtn.type = 'button';
  mixBtn.className = 'chip' + (list.length % 2 === 0 ? ' wide' : '');
  mixBtn.dataset.mode = 'mix';
  mixBtn.setAttribute('aria-pressed', String(mode === 'mix'));
  const mSp = document.createElement('span');
  mSp.textContent = 'Mélange ' + GRADE_LABELS[grade];
  const mSm = document.createElement('small');
  mSm.textContent = 'les ' + list.length + ' chapitres de ' + GRADE_LABELS[grade] + ', sans prévenir';
  mixBtn.append(mSp, mSm);
  box.appendChild(mixBtn);
}

function chipGroup(id, assign) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    [...$(id).children].forEach((c) => c.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    assign(b.dataset);
  });
}
chipGroup('grades', (d) => {
  if (!d.grade || !CHAPTERS_BY_GRADE[d.grade]) return;
  grade = d.grade;
  saveGrade();
  renderGradeUI();
});
chipGroup('modes', (d) => { mode = d.mode; });
chipGroup('diffs', (d) => { diff = d.diff; });
chipGroup('durs', (d) => { duration = +d.dur; });

$('start').addEventListener('click', () => begin(null));
$('again').addEventListener('click', () => { FX.clear(); begin(null); });
$('retry').addEventListener('click', () => { FX.clear(); begin(misses); });
$('back').addEventListener('click', () => {
  FX.clear();
  $('over').classList.add('hide');
  $('setup').classList.remove('hide');
});
$('quit').addEventListener('click', () => { if (G.running) finish(); });

/* ---------- version ---------- */

function hardReload() {
  const go = () => location.reload();
  if (!navigator.serviceWorker) return go();
  navigator.serviceWorker.getRegistrations()
    .then((rs) => Promise.all(rs.map((r) => r.unregister())))
    .then(go)
    .catch(go);
}
$('reloadBtn').addEventListener('click', hardReload);
$('reloadLatest').addEventListener('click', hardReload);

async function checkVersion() {
  try {
    const r = await fetch('version.json', { cache: 'no-store' });
    const j = await r.json();
    if (j.version && j.version !== APP_VERSION) $('updateBanner').classList.remove('hide');
  } catch { /* hors ligne */ }
}

$('verNum').textContent = APP_VERSION;
loadPersisted();
renderGradeUI();
$('pname').value = player.name;
$('tagline').textContent = 'Le chrono tourne. À toi de jouer, ' + player.name + ' !';
reset(null);
checkVersion();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
