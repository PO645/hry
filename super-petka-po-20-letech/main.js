'use strict';
// =====================================================================
//  Ovládání, menu, ukládání, smyčka, testy (#test) a náhled úrovně (#map1..5)
// =====================================================================
let screen = 'title', titleSel = 0, titleT = 0;

function loadSave() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem('super-petka-po-20-letech') || 'null'); } catch (e) {}
  const best = LEVELS.map((_, i) => s && Array.isArray(s.best) && s.best[i] != null ? s.best[i] : null);
  return { best };
}
let save = loadSave();
const NL = LEVELS.length;
const moveSel = d => { titleSel = (titleSel + d + NL) % NL; };
function recordResult(li, coins) {
  save.best[li] = Math.max(save.best[li] || 0, coins);
  try { localStorage.setItem('super-petka-po-20-letech', JSON.stringify(save)); } catch (e) {}
}
function play(li) { titleSel = li; startLevel(li); screen = 'game'; }
function continueAfter() {
  if (G.state === 'win') play(G.li + 1);
  else if (G.state === 'over') play(G.li);
  else if (G.state === 'end') { screen = 'title'; titleSel = 0; }
}

// ---------------------------------------------------------------- klávesnice
const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Space: 'jump', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' };
const POWER_KEYS = ['KeyX', 'KeyK', 'ShiftLeft', 'ShiftRight'];
addEventListener('keydown', e => {
  const code = e.code;
  if (code === 'Space' || code.startsWith('Arrow') || code === 'Tab') e.preventDefault();
  if (screen === 'title') {
    if (code === 'ArrowLeft') moveSel(-1);
    else if (code === 'ArrowRight') moveSel(1);
    else if (code === 'ArrowUp') moveSel(-4);
    else if (code === 'ArrowDown') moveSel(4);
    else if (/^Digit[1-8]$/.test(code)) play(+code[5] - 1);
    else if ((code === 'Space' || code === 'Enter') && !e.repeat) play(titleSel);
    return;
  }
  if (code === 'Escape') { screen = 'title'; return; }
  if (G.state !== 'play') { if ((code === 'Space' || code === 'Enter') && !e.repeat) continueAfter(); return; }
  const k = KEYMAP[code];
  if (k) { if (k === 'jump' && !keys.jump) jumpPressed = true; keys[k] = true; }
  if (POWER_KEYS.includes(code) && !e.repeat) powerPressed = true;
  const m = /^(Digit|Numpad)([1-5])$/.exec(code);
  if (m) switchTo(+m[2] - 1);
  if ((code === 'KeyC' || code === 'Tab') && !e.repeat) switchTo((G.p.ci + 1) % 5);
  if (code === 'KeyR' && !e.repeat) play(G.li);
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

// ---------------------------------------------------------------- dotyk
if (isTouch) document.body.classList.add('touch');
document.querySelectorAll('[data-k]').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); b.classList.add('on');
    if (screen === 'title') {
      if (k === 'left') moveSel(-1);
      else if (k === 'right') moveSel(1);
      else if (k === 'up') moveSel(-4);
      else if (k === 'down') moveSel(4);
      else if (k === 'jump' || k === 'power') play(titleSel);
      return;
    }
    if (G.state !== 'play') { if (k === 'jump' || k === 'power') continueAfter(); return; }
    if (k === 'power') { powerPressed = true; return; }
    if (k === 'jump' && !keys.jump) jumpPressed = true;
    keys[k] = true;
  });
  const off = () => { if (k !== 'power') keys[k] = false; b.classList.remove('on'); };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, off));
});
document.getElementById('menuBtn').addEventListener('pointerdown', e => { e.preventDefault(); screen = 'title'; });
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (screen === 'title') { for (let i = 0; i < NL; i++) { const [bx, by] = titleBox(i); if (x >= bx && x < bx + 76 && y >= by && y < by + 24) play(i); } return; }
  if (G.state !== 'play') { continueAfter(); return; }
  PORTRAIT_X.forEach((px0, i) => { if (x >= px0 && x < px0 + 19 && y < 22) switchTo(i); });
});

// ---------------------------------------------------------------- velikost
const stage = document.getElementById('stage');
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.width = W * s + 'px'; stage.style.height = H * s + 'px';
  stage.style.setProperty('--u', s + 'px');
}

// ---------------------------------------------------------------- smyčka
let last = 0, acc = 0;
function loop(ms) {
  const now = ms / 1000, dt = Math.min(0.1, last ? now - last : 0); last = now;
  if (screen === 'title') { titleT += dt; drawTitle(titleT, titleSel, save.best); }
  else { acc += dt; while (acc >= STEP) { update(STEP); acc -= STEP; } drawGame(true); }
  requestAnimationFrame(loop);
}

// ---------------------------------------------------------------- automatické testy (#test)
function runTests() {
  const out = [];
  const check = (name, ok, info) => out.push((ok ? 'OK   ' : 'FAIL ') + name + '  ' + info + (ok ? '' : hurtLog));
  const at = (t, s) => Math.abs(t - s) < STEP / 2;
  let hurtLog = '';
  const taps = (t, list) => list.some(s => t >= s && t < s + 0.25);
  function sim(li, opts, seconds, script) {
    startLevel(li, Object.assign({ keep: [], test: true }, opts));
    hurtLog = '';
    for (let i = 0, n = Math.round(seconds / STEP); i < n; i++) {
      const t = i * STEP, h0 = G.hearts;
      script(t, G.p);
      update(STEP);
      if (G.hearts < h0 && !hurtLog) hurtLog = ' [zásah t=' + t.toFixed(2) + ' x=' + (G.p.x / T).toFixed(2) + ' y=' + (G.p.y / T).toFixed(2) + ' bal=' + G.boulders.map(b => (b.x / T).toFixed(2) + '/' + (b.y / T).toFixed(2)).join(',') + ']';
      if (G.state !== 'play') break;
    }
    for (const k in keys) keys[k] = false;
    return G;
  }
  const jumpAt = (t, list) => { if (taps(t, list)) { if (!keys.jump) jumpPressed = true; keys.jump = true; } else keys.jump = false; };
  const tx = g => (g.p.x / T).toFixed(1);
  const tripleRight = (t) => { keys.right = true; jumpAt(t, [0.05, 0.42, 0.8]); };
  const dive = (xLimit) => (t, p) => { keys.right = true; keys.down = p.x < xLimit * T && p.y + p.h < 13.8 * T; keys.up = p.x >= xLimit * T; };
  let g;
  try {
    g = sim(0, { at: 38, c: 0 }, 3, tripleRight);            check('L1 Števo trojskokem přes zeď', g.p.x > 43 * T, 'x=' + tx(g));
    g = sim(0, { at: 38, c: 1 }, 3, tripleRight);            check('L1 Miro zeď nepřeskočí', g.p.x < 41 * T, 'x=' + tx(g));
    g = sim(0, { at: 52, c: 4 }, 2.5, () => { keys.right = true; }); check('L1 Maťo rozbije celou zeď', g.p.x > 58 * T && tile(55, 0) === '.', 'x=' + tx(g) + ' rozbito=' + g.broken);
    g = sim(0, { at: 52, c: 0 }, 2.5, () => { keys.right = true; }); check('L1 Števo zeď nerozbije', g.p.x < 55 * T, 'x=' + tx(g));
    g = sim(0, { at: 66, c: 1, keep: ['bodlak'] }, 5, t => { keys.right = t > 1; if (at(t, 0.1) || at(t, 0.7)) powerPressed = true; });
    check('L1 Miro sestřelí bodláka', g.p.x > 77 * T && g.hearts === 3, 'x=' + tx(g) + ' srdce=' + g.hearts);
    g = sim(0, { at: 66, c: 0, keep: ['bodlak'] }, 3, () => { keys.right = true; }); check('L1 Števo kolem bodláka neprojde', g.hearts < 3 && g.p.x < 72 * T, 'srdce=' + g.hearts);
    g = sim(0, { at: 9, c: 0 }, 3, t => { keys.up = t < 1.6; keys.right = t >= 1.6 && t < 2.2; });
    check('L1 žebřík nahoru na plošinu', g.p.onGround && Math.abs(g.p.y + g.p.h - 6 * T) < 0.5 && g.p.x > 10 * T, 'x=' + tx(g) + ' spodek=' + (g.p.y + g.p.h));
    g = sim(0, { at: 9, c: 4 }, 1.5, () => { keys.up = true; }); check('L1 Maťo vyleze po žebříku', g.p.y + g.p.h < 8 * T, 'spodek=' + (g.p.y + g.p.h));

    const befriend = t => { if (at(t, 0.1)) powerPressed = true; keys.right = t > 0.3; };
    g = sim(1, { at: 17, c: 2, keep: ['medved'] }, 3, befriend);
    check('L2 Žofka skamarádí medvěda a projde', g.p.x > 25 * T && g.enemies[0].friend, 'x=' + tx(g));
    g = sim(1, { at: 17, c: 2, keep: ['medved'] }, 0.3, t => { if (at(t, 0.1)) powerPressed = true; }); check('Zázrak, když Žofka skamarádí zvířátko', g.magic > 0, 'magic=' + g.magic.toFixed(2));
    g = sim(0, { at: 66, c: 2, keep: ['bodlak'] }, 0.3, t => { if (at(t, 0.1)) powerPressed = true; }); check('Bez zvířátka žádný zázrak', !(g.magic > 0), 'magic=' + g.magic);
    g = sim(1, { at: 17, c: 0, keep: ['medved'] }, 3, () => { keys.right = true; });
    check('L2 Števo přes medvěda neprojde (bez zranění)', g.p.x < 20 * T && g.hearts === 3, 'x=' + tx(g) + ' srdce=' + g.hearts);
    g = sim(1, { at: 17, c: 1, keep: ['medved'] }, 3, t => { keys.right = t > 1; if (at(t, 0.1) || at(t, 0.7)) powerPressed = true; });
    check('L2 Miro medvěda nesestřelí', g.p.x < 20 * T && !g.enemies[0].dead, 'x=' + tx(g));
    g = sim(1, { at: 10, c: 2, keep: ['jezek'] }, 3, t => { if (at(t, 0.1)) powerPressed = true; keys.right = t > 0.3 && t < 1.5; });
    check('L2 skamarádný ježek neublíží a cupitá', g.hearts === 3 && g.enemies[0].friend, 'srdce=' + g.hearts);
    g = sim(0, { at: 66, c: 2, keep: ['bodlak'] }, 1, t => { if (at(t, 0.1)) powerPressed = true; });
    check('L1 bodlák není zvířátko', !g.enemies[0].friend, 'kamarád=' + !!g.enemies[0].friend);
    g = sim(1, { at: 35, c: 1 }, 5, () => { keys.right = true; });
    check('L2 Miro odtlačí balvan do díry', g.p.x > 49 * T && g.boulders[0].y === 9 * T && g.hearts === 3, 'x=' + tx(g) + ' balvanY=' + g.boulders[0].y);
    g = sim(1, { at: 35, c: 0 }, 3, () => { keys.right = true; }); check('L2 Števo balvan neposune', g.p.x < 39 * T, 'x=' + tx(g));
    g = sim(1, { at: 35, c: 4 }, 5, () => { keys.right = true; });
    check('L2 Maťo odtlačí balvan do díry', g.p.x > 49 * T && g.boulders[0].y === 9 * T && g.hearts === 3, 'x=' + tx(g) + ' balvanY=' + g.boulders[0].y);
    g = sim(1, { at: 59, c: 3 }, 6, t => { keys.right = true; jumpAt(t, [0.05]); if (at(t, 0.3)) powerPressed = true; });
    check('L2 Ďuro přeletí propast v bublině', g.p.x > 78 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(1, { at: 59, c: 0 }, 7, t => { keys.right = true; jumpAt(t, [0.05, 0.42, 0.8, 1.15, 1.5]); });
    check('L2 Števo přeletí propast pětiskokem a padákem', g.p.x > 78 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(1, { at: 59, c: 1 }, 4, tripleRight); check('L2 Miro propast nepřeskočí', g.deaths > 0, 'pády=' + g.deaths);
    let maxFall = 0, chuteSeen = false;
    g = sim(0, { at: 20, c: 0 }, 1.5, (t, p) => { jumpAt(t, [0.05]); if (!p.onGround && p.vy > 0) maxFall = Math.max(maxFall, p.vy); if (p.chute) chuteSeen = true; });
    check('Števo padá s padákem pomalu', chuteSeen && maxFall <= 71, 'max rychlost pádu=' + maxFall.toFixed(0));
    maxFall = 0;
    g = sim(0, { at: 20, c: 1 }, 1.5, (t, p) => { jumpAt(t, [0.05]); if (!p.onGround && p.vy > 0) maxFall = Math.max(maxFall, p.vy); });
    check('Miro padá normálně (bez padáku)', maxFall > 200, 'max rychlost pádu=' + maxFall.toFixed(0));

    // prodloužení úrovní
    const orig = [112, 132, 140, 142, 130, 0, 0, 152];
    const widths = LEVELS.map(f => f().W);
    check('Každá úroveň je zhruba 3x delší', widths.every((w, i) => w >= orig[i] * 2.8), 'šířky=' + widths.join(','));
    g = sim(1, { at: 128, c: 2, keep: ['medved'] }, 3, befriend); check('L2 nový úsek: medvěd', g.p.x > 137 * T, 'x=' + tx(g));
    g = sim(1, { at: 151, c: 1 }, 4, () => { keys.right = true; });
    const bh = g.boulders.find(b => Math.abs(b.x - 161 * T) < 1);
    check('L2 nový úsek: balvan do díry', !!bh && bh.y === 9 * T, 'balvan=' + (bh ? bh.y : 'nenalezen'));
    g = sim(1, { at: 186, c: 3 }, 7, t => { keys.right = true; jumpAt(t, [0.05]); if (at(t, 0.3)) powerPressed = true; });
    check('L2 nový úsek: propast v bublině', g.p.x > 205 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(2, { at: 216, row: 8, c: 4 }, 14, dive(255)); check('L3 druhá podmořská jeskyně (Maťo)', g.p.x > 255 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(2, { at: 216, row: 8, c: 1 }, 14, dive(255)); check('L3 druhá jeskyně: Miro nepřeplave', g.deaths > 0, 'pády=' + g.deaths);

    g = sim(2, { at: 20, c: 0 }, 8, dive(38)); check('L3 Števo podplave skálu', g.p.x > 39 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(2, { at: 44, row: 8, c: 4 }, 14, dive(84)); check('L3 Maťo proplave podmořskou jeskyní', g.p.x > 84 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(2, { at: 44, row: 8, c: 0 }, 14, dive(84)); check('L3 Števo jeskyní nepřeplave (vzduch)', g.deaths > 0, 'pády=' + g.deaths);
    g = sim(2, { at: 44, row: 8, c: 4 }, 3, (t, p) => { keys.right = t > 0.2 && t < 0.6; keys.up = t > 0.6 && t < 1.6; jumpAt(t, [1.6]); keys.left = t > 1.6 && t < 2.2; });
    check('L3 výskok z vody na ostrůvek', g.p.onGround && Math.abs(g.p.y + g.p.h - 8 * T) < 0.5, 'spodek=' + (g.p.y + g.p.h));

    g = sim(3, { at: 38, c: 0 }, 5, tripleRight); check('L4 Števo vyskočí na skalní stupeň', g.p.x > 54 * T, 'x=' + tx(g));
    g = sim(3, { at: 38, c: 1 }, 3, tripleRight); check('L4 Miro na stupeň nevyskočí', g.p.x < 41 * T, 'x=' + tx(g));
    g = sim(3, { at: 85, c: 1 }, 5, () => { keys.right = true; }); check('L4 Miro odtlačí balvan na bodce', g.p.x > 99 * T && g.hearts === 3, 'x=' + tx(g) + ' srdce=' + g.hearts);

    g = sim(4, { at: 29, c: 2, keep: ['ledni'] }, 3, befriend);   check('L5 Žofka skamarádí ledního medvěda', g.p.x > 37 * T, 'x=' + tx(g));
    g = sim(4, { at: 39, c: 0 }, 4, tripleRight);                    check('L5 Števo trojskokem přes ledovou zeď', g.p.x > 46 * T, 'x=' + tx(g));
    g = sim(4, { at: 70, c: 1 }, 4, () => { keys.right = true; });  check('L5 Miro odtlačí balvan do díry', g.p.x > 84 * T && g.hearts === 3, 'x=' + tx(g) + ' srdce=' + g.hearts);
    g = sim(4, { at: 61, c: 4 }, 2, () => { keys.right = true; });  check('L5 Maťo rozbije zeď', g.p.x > 67 * T, 'x=' + tx(g));
    g = sim(4, { at: 15, c: 0 }, 0.9, t => { keys.right = t < 0.5; }); check('L5 na ledu se klouže', g.p.vx > 50, 'vx=' + g.p.vx.toFixed(0));
    g = sim(4, { at: 30, c: 0 }, 0.9, t => { keys.right = t < 0.5; }); check('L5 na sněhu se zastaví', g.p.vx === 0, 'vx=' + g.p.vx.toFixed(0));

    g = sim(7, { at: 62, c: 1 }, 7, t => { keys.right = true; jumpAt(t, [3.4, 4.2]); }); check('L8 Miro dotlačí balvan ke zdi a vyleze', g.p.x > 72 * T, 'x=' + tx(g));
    g = sim(7, { at: 62, c: 2 }, 4, t => { keys.right = true; jumpAt(t, [1.5, 2.2]); }); check('L8 Žofka zeď bez balvanu nepřeleze', g.p.x < 70 * T, 'x=' + tx(g));
    g = sim(7, { at: 30, c: 2, keep: ['medved'] }, 3, befriend);   check('L8 Žofka skamarádí medvěda', g.p.x > 36 * T, 'x=' + tx(g));
    let rode = false;
    g = sim(7, { at: 15, c: 2, keep: ['krokodyl'] }, 9, (t, p) => {
      if (at(t, 0.1)) powerPressed = true;
      if (p.ride) rode = true;
      keys.right = (t > 0.5 && t < 0.75) || (rode && p.x > 22.5 * T);
      jumpAt(t, rode && p.x > 22.5 * T ? [t] : [0.5]);
    });
    check('L8 Žofka se sveze na krokodýlovi', rode && g.p.x > 26 * T && g.hearts === 3, 'x=' + tx(g) + ' jízda=' + rode + ' srdce=' + g.hearts);
    g = sim(7, { at: 15, c: 0, keep: ['krokodyl'] }, 4, t => { keys.right = t > 0.5 && t < 0.75; jumpAt(t, [0.5]); });
    check('L8 nepřátelský krokodýl kousne', g.hearts < 3, 'srdce=' + g.hearts);

    g = sim(0, { at: 5, c: 0 }, 0.2, () => {}); switchTo(4); check('Přepnutí na Maťa', G.p.ci === 4 && Math.abs(G.p.y + G.p.h - 9 * T) < 0.5, 'ci=' + G.p.ci);
    g = sim(0, { at: 70, c: 4 }, 0.2, () => {}); switchTo(1); check('Miro se do nízkého tunelu… (tunel 2 dlaždice) vejde', G.p.ci === 1, 'ci=' + G.p.ci);

    // Števa bomby
    g = sim(0, { at: 52, c: 0 }, 2, t => { if (at(t, 0.1)) powerPressed = true; });
    check('Bomba rozbije popraskanou zeď', tile(55, 0) === '.', 'dlaždice=' + tile(55, 0));
    g = sim(0, { at: 67, c: 0, keep: ['bodlak'] }, 2, t => { if (at(t, 0.1)) powerPressed = true; });
    check('Bomba zničí bodláka', !!g.enemies[0].dead, 'mrtvý=' + !!g.enemies[0].dead);
    let airBomb = false;
    g = sim(0, { at: 20, c: 0 }, 1.5, (t, p) => { jumpAt(t, [0.05]); if (at(t, 0.5)) powerPressed = true; if (!p.onGround && G.bombs.length) airBomb = true; });
    check('Števo hází bombu i ve vzduchu (na padáku)', airBomb, 've vzduchu=' + airBomb);
    g = sim(1, { at: 17, c: 0, keep: ['medved'] }, 2, t => { if (at(t, 0.1)) powerPressed = true; });
    check('Bomba medvědovi neublíží', !g.enemies[0].dead, 'mrtvý=' + !!g.enemies[0].dead);

    // nové prvky (úroveň 1, prodloužená část)
    let minBottom = 1e9;
    g = sim(0, { at: 117, c: 1 }, 2, (t, p) => { keys.right = t < 0.25; minBottom = Math.min(minBottom, p.y + p.h); });
    check('Trampolína vystřelí vysoko', 9 * T - minBottom > 90, 'výška=' + (9 * T - minBottom).toFixed(0));
    g = sim(0, { at: 158, c: 2 }, 8, (t, p) => { keys.right = !p.ride || p.x > 166 * T; });
    check('Jezdící plošina převeze přes jámu', g.p.x > 170 * T && g.deaths === 0, 'x=' + tx(g) + ' pády=' + g.deaths);
    g = sim(0, { at: 210, c: 1 }, 1.3, () => {});
    check('Obláček se pod nohama rozplyne', g.deaths > 0, 'pády=' + g.deaths);
    g = sim(0, { at: 211, c: 1 }, 0.2, () => {});
    check('Srdíčko přidá život', g.hearts === 4, 'srdce=' + g.hearts);
    g = sim(0, { at: 251, c: 1 }, 6, (t, p) => { jumpAt(t, [0.1]); keys.right = (t > 0.1 && t < 0.3) || p.y + p.h <= 3 * T + 2; });
    check('Výtah vyveze k superhvězdě', g.p.star > 0, 'hvězda=' + g.p.star.toFixed(1));
    g = sim(0, { at: 15, c: 1, keep: ['jezek'] }, 2.5, (t, p) => { if (t === 0) p.star = 8; keys.right = true; });
    check('Se superhvězdou nepřítel padne, srdce zůstanou', g.enemies[0].dead > 0 && g.hearts === 3, 'srdce=' + g.hearts);

    // Věž
    startLevel(5, { test: true });
    let towerOk = true;
    for (let k = 0; k <= 12; k++) {
      const row = 64 - 5 * k, below = k === 0 ? 69 : row + 5, lad = k % 2 === 0 ? 11 : 18, side = k % 2 === 0 ? 12 : 17;
      if (tile(lad, row) !== 'H' || !SOLID[tile(lad, below)] || tile(side, row) !== 'S') towerOk = false;
    }
    check('Věž: žebříky navazují na terasy', towerOk && LV.R * T > 1000, 'výška=' + LV.R * T);
    g = sim(5, { at: 9, c: 1 }, 9, (t, p) => {
      const bottom = p.y + p.h, target = bottom > 66 * T ? 11 : 18, cxp = p.x + p.w / 2;
      if (p.climb) { keys.up = true; keys.left = keys.right = false; return; }
      keys.up = Math.abs(cxp - (target * T + 8)) < 3; keys.right = cxp < target * T + 6; keys.left = cxp > target * T + 10;
    });
    check('Věž: Miro vyleze po dvou žebřících', Math.abs(g.p.y + g.p.h - 59 * T) < 1, 'spodek=' + (g.p.y + g.p.h) / T);
    let rise = 0;
    g = sim(5, { at: 27, c: 0 }, 3, (t, p) => { jumpAt(t, [0.05, 0.42, 0.8, 1.15, 1.5]); rise = Math.max(rise, 69 * T - (p.y + p.h)); });
    check('Věž: Števo vyskočí šachtou vysoko', rise > 9 * T, 'výška=' + (rise / T).toFixed(1) + ' řad');
    rise = 0;
    g = sim(5, { at: 27, c: 3 }, 6, (t, p) => { jumpAt(t, [0.05]); if (at(t, 0.3)) powerPressed = true; keys.up = t > 0.3; rise = Math.max(rise, 69 * T - (p.y + p.h)); });
    check('Věž: Ďuro vyletí v bublině', rise > 20 * T, 'výška=' + (rise / T).toFixed(1) + ' řad');

    // závod motokár (úroveň 7)
    const autopilot = (t, p) => {
      const cx = p.x + p.w / 2, look = Math.max(18, p.vx * 0.12), tAt = x => tile(Math.floor(x / T), LV.GR - 1);
      let rampNear = false; for (let d = 0; d <= 40; d += 4) if (tAt(cx + d) === 'J') rampNear = true;
      const gapAhead = groundTop(cx + look) === null || groundTop(cx + 12) === null, coneAhead = G.enemies.some(e => !e.dead && e.x - (p.x + p.w) > 0 && e.x - (p.x + p.w) < look + 6);
      const oilAhead = tAt(cx + look) === 'O';
      keys.right = true;
      jumpAt(t, p.onGround && !rampNear && (gapAhead || coneAhead || oilAhead) ? [t] : []);
      if (p.turboCd <= 0 && p.onGround && !rampNear) powerPressed = true;
    };
    g = sim(6, { keep: null, c: 0 }, 60, autopilot);
    check('Závod: dobrý řidič dojede do cíle první', g.state === 'win' && g.place === 1 && g.deaths === 0, 'stav=' + g.state + ' místo=' + g.place + ' pády=' + g.deaths + ' x=' + tx(g) + ' zlaťáky=' + g.coinsGot + '/' + g.coinsTotal + ' čas=' + g.t.toFixed(1));
    g = sim(6, { keep: null, c: 4 }, 12, () => { keys.right = true; });
    check('Závod: bez skákání spadne do díry a vrátí se před ni', g.deaths > 0 && g.p.x < 29 * T && g.hearts < 3, 'pády=' + g.deaths + ' x=' + tx(g));
    let jumpTop = 1e9, rampTop = 1e9;
    g = sim(6, { at: 2, c: 1 }, 2.5, (t, p) => { keys.right = true; jumpAt(t, [2]); if (t > 2) jumpTop = Math.min(jumpTop, p.y); });
    const kx = 26 + 2 + 15 + 17 + 7;
    g = sim(6, { at: kx - 9, c: 1 }, 3, (t, p) => { keys.right = true; if (p.x > kx * T - 40) rampTop = Math.min(rampTop, p.y); });
    check('Závod: skokánek vyhodí výš než skok', 9 * T - 14 - rampTop > (9 * T - 14 - jumpTop) + 10 && g.p.x > (kx + 8) * T && g.deaths === 0, 'skokánek=' + (9 * T - 14 - rampTop).toFixed(0) + ' skok=' + (9 * T - 14 - jumpTop).toFixed(0) + ' x=' + tx(g));
    g = sim(6, { c: 0 }, 45, () => {});
    check('Závod: soupeři dojedou do cíle', g.rivals.every(r => r.done), 'soupeři=' + g.rivals.map(r => (r.x / T).toFixed(0)).join(','));
    startLevel(6, {}); keys.right = true; for (let i = 0; i < 240; i++) update(STEP); keys.right = false;
    check('Závod: během odpočtu se nejede', G.count > 0 && Math.abs(G.p.x - (T + T / 2 - KART_W / 2)) < 0.01, 'odpočet=' + G.count.toFixed(1) + ' x=' + G.p.x.toFixed(1));
    g = sim(6, { at: 4, c: 0 }, 0.3, () => {}); switchTo(4);
    check('Závod: řidiče jde vystřídat', G.p.ci === 4 && G.p.kart && G.p.w === KART_W, 'ci=' + G.p.ci);
    let onBridge = 0, jt = -1;
    g = sim(6, { at: 85, c: 3 }, 6, (t, p) => { keys.right = true; if (jt < 0 && p.x > 88 * T) jt = t; jumpAt(t, jt >= 0 ? [jt] : []); if (p.onGround && Math.abs(p.y + p.h - 7 * T) < 0.5) onBridge += STEP; });
    check('Závod: dá se jet horní cestou po mostě', onBridge > 1.5 && g.deaths === 0, 'na mostě=' + onBridge.toFixed(1) + ' s, x=' + tx(g));
    startLevel(6, { test: true });
    check('Závod: žádný olej a souběžná horní cesta', !LV.map.some(r => r.includes('O')) && LV.map[7].filter(c => c === '=').length >= 50, 'mostů=' + LV.map[7].filter(c => c === '=').length);
    g = sim(0, { at: 54, c: 4 }, 1, t => { if (at(t, 0.1)) powerPressed = true; });
    check('Maťo pěstí rozbije zeď', g.broken > 0, 'rozbito=' + g.broken);
    check('Žádné ukládací praporky', LEVELS.every(f => f().cps.length === 0), '');

    // kouřový test: každá úroveň 25 s náhodného ovládání se všemi nepřáteli
    for (let li = 0; li < NL; li++) {
      let seed = li + 1; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      startLevel(li, { test: true });
      for (let i = 0; i < 3000; i++) {
        if (i % 30 === 0) { keys.right = R() < 0.7; keys.left = !keys.right && R() < 0.3; keys.up = R() < 0.2; keys.down = R() < 0.1; if (R() < 0.4) jumpPressed = true; keys.jump = R() < 0.5; if (R() < 0.15) powerPressed = true; if (R() < 0.1) switchTo(Math.floor(R() * 5)); }
        update(STEP);
        if (!isFinite(G.p.x) || !isFinite(G.p.y)) throw new Error('NaN pozice v úrovni ' + (li + 1));
        if (G.state !== 'play') startLevel(li, { test: true });
      }
      drawGame(true);
      check('Kouřový test úrovně ' + (li + 1), true, 'bez chyby');
    }
  } catch (err) { out.push('FAIL výjimka: ' + err.message + ' ' + (err.stack || '').split('\n')[1]); }
  for (const k in keys) keys[k] = false;
  const d = document.createElement('div'); d.id = 'test'; d.textContent = out.join('\n'); document.body.appendChild(d);
  document.title = out.every(l => l.startsWith('OK')) ? 'TESTY OK' : 'TESTY FAIL';
}

// ---------------------------------------------------------------- náhled celé úrovně (#map1..#map5)
function drawMapPreview(li) {
  startLevel(li, { test: true });
  VW = LV.W * T; VH = LV.R * T;
  cv.width = VW; cv.height = VH; ctx.imageSmoothingEnabled = false;
  document.body.classList.add('map');
  stage.style.width = VW + 'px'; stage.style.height = VH + 'px';
  G.camX = 0; G.camY = 0;
  drawGame(false);
}

// ---------------------------------------------------------------- start
const params = new URLSearchParams(location.search);
function start() {
  if (location.hash === '#test') { runTests(); screen = 'title'; }
  const mm = /^#map([1-8])$/.exec(location.hash);
  if (mm) { drawMapPreview(+mm[1] - 1); return; }
  addEventListener('resize', fit); fit();
  if (params.has('lvl')) {
    startLevel(+params.get('lvl') - 1, { at: params.has('at') ? +params.get('at') : undefined, row: params.has('row') ? +params.get('row') : undefined, c: params.has('c') ? +params.get('c') - 1 : undefined });
    screen = 'game';
  }
  if (params.has('end')) { startLevel(LEVELS.length - 1, { test: true }); G.state = 'end'; screen = 'game'; }   // náhled závěru
  requestAnimationFrame(loop);
}
Promise.race([document.fonts.load('8px "Press Start 2P"'), new Promise(r => setTimeout(r, 1500))]).then(start, start);
