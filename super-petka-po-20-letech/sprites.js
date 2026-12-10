'use strict';
// =====================================================================
//  Grafika: barvy, sprity postaviček a nepřátel, procedurální kreslení
// =====================================================================
const T = 16;
const OUT = '#2a1a12';
const PAL = {
  S:'#f6c7a0', s:'#e0a07a', W:'#ffffff', E:'#1a1a1a', m:'#c2464a', e:'#1a1a1a',
  h:'#b8975a', '+':'#a0804c',                           // vlasy Miro + Sevi – špinavý blond, Mirův knírek
  K:'#30303f', Q:'#5a5a78', N:'#23232f', Z:'#16161d',   // Miro – černé oblečení, brýle
  B:'#2f6fe0', v:'#5a9af0', 3:'#2a4a8a', 4:'#ff8a1f',   // Sevi – modrá, oranžové boty
  '*':'#ff8a1f', '%':'#c8641a',                         // Seviho batůžek
  '&':'#3fd0ff', '!':'#c8f6ff', '?':'#1f8fc8',          // drahokam
  5:'#8a5a32', 6:'#5e3a1e', 7:'#d8b088',                // medvěd
  8:'#f4f6fa', 9:'#c4ccda',                             // lední medvěd
  1:'#4aa84a', 2:'#2f7a38', 0:'#cde07a',                // krokodýl
  C:'#93501f', c:'#cf8540', M:'#8c1c46', P:'#e2509c', p:'#f590c4', V:'#7e44c4', // Terezka
  U:'#f2cc52', u:'#fff2a8', n:'#c99a2e', I:'#2f6fd0', i:'#ffffff', q:'#1f3a7a', // Žofka – blond, bílý top, modrá sukně
  A:'#6b3b1f', a:'#8f5530', g:'#45230f',                // Samy – čokoládový labrador
  D:'#5a4636', d:'#8f7258', F:'#eab88e',                // ježek
  j:'#ff6a45', J:'#c8341f',                             // krab
  f:'#36a845', z:'#1f7a2e', R:'#b04ae0', r:'#e78af5', w:'#ffffff', // bodlák
  o:'#ff9a1f', l:'#ffd23f',                             // ryba
  b:'#4a2f66', H:'#8a5ab8',                             // netopýr
  Y:'#ffcc1a', y:'#fff6a8', O:'#d08a00',                // zlaťák
  X:'#ff3d5a', x:'#ffc0c8', G:'#6b6b80',                // srdce
  L:'#d6ecfa',
  k:'#5b7593', t:'#86a0bf', '^':'#1c1c24', '_':'#3c3c4a', // Števo – šedomodrá, černé vlasy a vousy
  '@':'#1c1c24', '~':'#3c3c4a', '-':'#86a088', '(':'#5d7862', // Ďuro – černé vlasy, šedozelené oblečení
  T:'#2a1f1a', '<':'#4a3a30', '$':'#d8343a', ':':'#6a6e7a' // Maťo – tmavé vlasy, červené tílko, šedé tepláky
};

const SPR = {
  stevo: [
    "...^^^^^^...", "..^^_^^^^^..", ".^^^^^^^^^^.", ".^^^^SSSSS^.",
    "^^^^SSSSWES.", "^.^^SSSSWES.", "^.^^SSSSSSs.", "^.^^S^^mm^^.",
    "^..^^^^^^^..", "....S^^S....", ".**BBBBBB...", "**BBBBBBBB..",
    "**vBBBBBBv..", "*%vBBBBBBv..", "**vBBBBBBv..", "**SBBBBBBS..",
    ".**333333...", "...333333...", "...33..33...", "...33..33...",
    "...33..33...", "...33..33...", "...44..44...", "...444.444.."
  ],
  stevoBack: [
    "S..^^^^^^..S", "S.^^_^^^^^.S", "S^^^^^^^^^^S", "S^^^^^^^^^^S",
    ".^^^^^^^^^^.", ".^^^^^^^^^^.", ".^^^^^^^^^^.", ".^^^^^^^^^^.",
    "..^^^^^^^^..", "....S^^S....", "...B*^^*B...", "..BB****BB..",
    "..vB****Bv..", "..vB*%%*Bv..", "..vB****Bv..", "..vBBBBBBv..",
    "...333333...", "...333333...", "...33..33...", "...33..33...",
    "...33..33...", "...33..33...", "...44..44...", "...44..44..."
  ],
  miro: [
    "....hhhhhh....", "...hhhhhhhh...", "..hhhhhhhhhh..", "..hhhhSSSSSS..",
    "..hhSSSSSWES..", "..hSSSSSSWES..", "...SSSSSS++Ss.", "...SSSSSSmmS..",
    "....SSSSSSS...", ".....SSSS.....", "..KKKKKKKKKK..", ".KKKKKKKKKKKK.",
    ".QKKKKKKKKKKQ.", ".QKKKKKKKKKKQ.", ".QKKKKKKKKKKQ.", ".QKKKKKKKKKKQ.",
    ".S.KKKKKKKK.S.", "...NNNNNNNN...", "...NNNNNNNN...", "...NNN..NNN...",
    "...NNN..NNN...", "...NNN..NNN...", "...ZZZZ.ZZZZ..", "...ZZZZ.ZZZZ.."
  ],
  terezkaOld: [
    "...cCCcCCc....", "..CCcCCcCCC...", ".CcCCCCCCcCC..", ".CCCCSSSSSCcC.",
    "CcCSSSSSWESCC.", "CCCSSSSSWESCc.", "CcCSSSSSSSSsC.", ".CCcSSSSSmmSC.",
    ".CcCCSSSSSSCc.", "..CCc.SSSS.Cc.", "...MMMMMMMM...", "..MMMMMMMMMM..",
    "..SMMMMMMMMS..", "..SMMMMMMMMS..", "..SPPPPPPPPS..", "..PPPPPPPPPP..",
    ".PpPpPpPpPpPp.", "...VV....VV...", "...VV....VV...", "...VV....VV...",
    "..MMM...MMM..."
  ],
  zofka: [
    "....UUUUUU....", "...UuuuUUUUU..", "..UUUUUUUUUUU.", "..UUUUUUUUUUU.",
    "..UUUSSSSWESU.", "..UUUSSSSWESU.", "..UUSSSSSSSsU.", "..UUUSSSSmmSU.",
    "..nnn.SSSS.nn.", "....iiiiii....", "...iiiiiiiii..", "..SiiiiIiiiS..",
    "..SiiiiiiiiS..", "..SiiiiIiiiS..", "..SiiiiiiiiS..", "...IIIIIIII...",
    "..IIiIIIiIII..", ".IIIIiIIIIiII.", ".iiiiiiiiiiii.", "...SS....SS...",
    "...SS....SS...", "...SS....SS...", "...SS....SS...", "..qqq...qqq..."
  ],
  samyOld: [
    "............AAAA..", "...........AAAAAA.", "...........gAAeAAA", "A..........gAAAAAe",
    ".A.........ggAAAAA", "..AaaaaaaaaYYAAm..", "..AAAAAAAAAYYAA...", "..AAAAAAAAAAAA....",
    "..gAAAAAAAAAAg....", "..gg.gg...gg.gg...", "..AA.AA...AA.AA...", "..gg.gg...gg.gg..."
  ],
  jezek: [
    "....D.D.D.......", "..DDdDdDdD......", ".DdDdDdDdDD.....", "DdDdDdDdDdDFF...",
    "DDdDdDdDdDFFeF..", "DdDdDdDdDdFFFFF.", "DDdDdDdDdDFFFFFe", ".DdDdDdDdDFFFFm.",
    "..DDDDDDDDFFF...", "...ee....ee....."
  ],
  krab: [
    "JJ............JJ", "Jj.J........J.jJ", ".JjJ..W..W..JjJ.", "...J..e..e..J...",
    "...jjjjjjjjjj...", "..jjjjjjjjjjjj..", "..jJjjjjjjjjJj..", "...jjjjjjjjjj...",
    "..J.J.J..J.J.J..", ".J..J.J..J.J..J."
  ],
  bodlak: [
    ".w..w..w..w...", "..RrRrRrRrR...", ".wRRrRRrRRrRw.", "..RRRRRRRRRR..",
    ".wRRWeRRWeRRw.", "..RRRRRRRRRR..", "..RRRmmmmRRR..", "...RRRRRRRR...",
    "....zfffffz...", "....zffffz....", ".....ffff.....", "......ff......",
    "......ff......", "..w.zzff......", "...zzzff......", "......ff......",
    "......ffzz.w..", "......ffzzz...", "......ff......", "......ff......",
    "..w.zzff......", "...zzzff......", "......ff......", "......ffzz.w..",
    "......ffzzz...", "......ff......", "......ff......", ".....zffz.....",
    "....zzffzz....", "...zzzzzzzz..."
  ],
  ryba: [
    "......oooo....", "o...oooooooo..", "oo.oolloooWeo.", "ooooollooooooo",
    "oo.oolloooooom", "o...oooooooo..", "......oooo...."
  ],
  meduza: [
    "...pppppp...", "..pPPPPPPp..", ".pPWePPWePp.", ".pPPPPPPPPp.",
    ".pPPPmmPPPp.", "..pppppppp..", "..P.P..P.P..", "...P.P..P.P.",
    "..P.P..P.P..", "...P.P..P.P.", "..P....P...."
  ],
  netopyr: [
    "b.....b..b.....b", "bb...bbbbbb...bb", "bHb..bXbbXb..bHb", "bHHbbbbbbbbbbHHb",
    ".bHHbbbmmbbbHHb.", "..bHb.bbbb.bHb..", "...b...bb...b..."
  ],
  medved: [
    "..55..........55..", ".5665........5665.", ".5555555555555555.", "555555555555555555",
    "5555We555555We5555", "5555ee555555ee5555", "555555777777555555", "555557777ee7777555",
    "555557777mm7775555", ".5555577777755555.", "..55555555555555..", "55.555555555555.55",
    "555555777777555555", "655555777777555556", ".5555577777755555.", ".5555577777755555.",
    ".5555577777755555.", ".5555557777555555.", ".5555555555555555.", ".5555555555555555.",
    "..55555555555555..", "..555555..555555..", "..555555..555555..", "..555555..555555..",
    ".6666666..6666666.", ".6666666..6666666."
  ],
  tucnak: [
    "....NNNN....", "...NNNNNN...", "..NNWWWeNN..", "..NWWWWWWoo.", "..NWWWWWWN..",
    ".NNWWWWWWNN.", ".NNWWWWWWNN.", "NNNWWWWWWNNN", ".NNWWWWWWNN.", ".NNWWWWWWNN.",
    "..NWWWWWWN..", "...NNNNNN...", "..oo....oo.."
  ],
  netopyr2: [
    "......b..b......", ".....bbbbbb.....", "..b..bXbbXb..b..", ".bHbbbbbbbbbbHb.",
    "bHHHbbbmmbbbHHHb", "bHb...bbbb...bHb", "b..............b"
  ],
  star: ["....Y....", "....Y....", "...YyY...", "YYYYyYYYY", ".YYyyyYY.", "..YYYYY..", "..YY.YY..", ".YY...YY.", "YY.....YY"],
  gem: ["..!&&&?..", ".!&&&&&?.", "!&&&&&&&?", ".?&&&&&?.", "..?&&&?..", "...?&?...", "....?...."],
  bigHeart: [".XX...XX.", "XxXX.XXXX", "XxXXXXXXX", "XXXXXXXXX", ".XXXXXXX.", "..XXXXX..", "...XXX...", "....X...."],
  coin: ["..YYYY..", ".YyYYYO.", "YyYYOYYO", "YyYYOYYO", "YyYYOYYO", "YyYYOYYO", ".YYYYYO.", "..OOOO.."],
  heart: [".XX.XX.", "XxXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
  heartEmpty: [".GG.GG.", "GGGGGGG", "GGGGGGG", ".GGGGG.", "..GGG..", "...G..."],
  cloud: [
    ".......WWWW.............", ".....WWWWWWWW...........", "....WWWWWWWWWW..WWWW....",
    "..WWWWWWWWWWWWWWWWWWWW..", ".WWWWWWWWWWWWWWWWWWWWWW.", "WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW", ".LLLLLLLLLLLLLLLLLLLLLL.", "..LLLLLLLLLLLLLLLLLLLL.."
  ]
};
const withRows = (base, from, rows) => { const r = base.slice(); rows.forEach((row, i) => r[from + i] = row); return r; };
SPR.stevoWalk    = withRows(SPR.stevo, 18, ["....3333....", "....333.....", "....333.....", ".....33.....", ".....44.....", "....4444...."]);
SPR.medvedSed   = SPR.medved.slice(0, 11).concat(["..55555777755555..", ".5555577777755555.", "555555777777555555",
  "555555777777555555", ".6655555555555566.", ".666666....666666."]);
const recolor = (rows, map) => rows.map(r => r.replace(/[567]/g, ch => map[ch]));
SPR.ledni = recolor(SPR.medved, { 5: '8', 6: '9', 7: '9' });
SPR.ledniSed = recolor(SPR.medvedSed, { 5: '8', 6: '9', 7: '9' });
function gridSprite(w, h, ops) {
  const g = Array.from({ length: h }, () => Array(w).fill('.'));
  ops((x0, x1, y0, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; });
  return g.map(r => r.join(''));
}
SPR.krokodyl = gridSprite(38, 11, f => {
  f(4, 27, 3, 8, '1'); f(6, 26, 8, 8, '0');
  f(0, 4, 6, 6, '1'); f(1, 4, 5, 5, '1'); f(3, 4, 4, 4, '1');
  f(26, 32, 2, 6, '1'); f(32, 37, 4, 6, '1');
  f(28, 31, 1, 1, '1'); f(29, 29, 2, 2, 'W'); f(30, 30, 2, 2, 'e');
  for (let x = 6; x <= 24; x += 3) f(x, x, 2, 2, '2');
  f(31, 37, 6, 6, '2'); [30, 32, 34, 36].forEach(x => f(x, x, 7, 7, 'W'));
  f(7, 8, 9, 10, '2'); f(20, 21, 9, 10, '2');
  [8, 13, 18, 23].forEach(x => f(x, x + 1, 5, 5, '2'));
});
SPR.miroWalk    = withRows(SPR.miro, 19, ["....NNNNNN....", "....NNNNN.....", ".....NNNN.....", "....ZZZZZZ....", "....ZZZZZZ...."]);
SPR.zofkaWalk  = withRows(SPR.zofka, 19, ["....SS.SS.....", "....SS.SS.....", ".....SS.S.....", ".....SSS......", "....qqqqq....."]);
SPR.miroBack = ["....hhhhhh....", "...hhhhhhhh...", "..hhhhhhhhhh..", "..hhhhhhhhhh..", "..hhhhhhhhhh..",
  "..shhhhhhhhs..", "...hhhhhhhh...", "...hhhhhhhh...", "....SSSSSS....", ".....SSSS....."].concat(SPR.miro.slice(10));
SPR.zofkaBack = ["....UUUUUU....", "...UUuuuUUU...", "..UUUUUUUUUU..", "..UUUUUUUUUU..", "..UUUUUUUUUU..",
  "..UUUUUUUUUU..", "..UUUUUUUUUU..", "..UUUUUUUUUU..", "..nnnnnnnnnn.."].concat(SPR.zofka.slice(9));

// Števo: jako Sevi, ale v šedomodré
const toGreen = rows => rows.map(r => r.replace(/B/g, 'k').replace(/v/g, 't'));
SPR.stevo = toGreen(SPR.stevo); SPR.stevoBack = toGreen(SPR.stevoBack); SPR.stevoWalk = toGreen(SPR.stevoWalk);
// Ďuro: tanečník – krátké černé vlasy, šedozelené oblečení, černé boty
SPR.duro = [
  "....@@@@@@....", "...@@~@~@@@@..", "..@@@@@@@@@@..", "..@@SSSSSSSS..",
  "..@SSSSSSWES..", "..SSSSSSSWES..", "...SSSSSSSSs..", "...SSSSSSmmS..",
  "....SSSSSSS...", ".....SSSS.....", "..---(ZZ(---..", ".----((((----.",
  ".--((((((((--.", ".--(((-((((--.", ".--((((((((--.", ".SS(((-((((SS.",
  "...((((((((...", "...((((((((...", "...(((..(((...", "...(((..(((...",
  "...(((..(((...", "...(((..(((...", "...ZZZZ.ZZZZ..", "...ZZZZ.ZZZZ.."
];
SPR.duroWalk = withRows(SPR.duro, 18, ["....((((((....", "....(((((.....", ".....((((.....", ".....((((.....", "....ZZZZZZ....", "....ZZZZZZ...."]);
SPR.duroBack = ["....@@@@@@....", "...@@~@~@@@@..", "..@@@@@@@@@@..", "..@@@@@@@@@@..", "..@@@@@@@@@@..",
  "..S@@@@@@@@S..", "...@@@@@@@@...", "...SSSSSSSS...", "....SSSSSS....", ".....SSSS....."].concat(SPR.duro.slice(10));
// Maťo: kulturista – tmavé krátké vlasy, široká ramena, červené tílko, šedé tepláky
SPR.mato = [
  ".....TTTTTT.....", "....TT<T<TTT....", "....TTTTTTTT....", "....TSSSSSSS....",
  "....SSSSSWES....", "....SSSSSWES....", "....SSSSSSSs....", "....SSSSSmmS....",
  ".....SSSSSS.....", "..SSSSSSSSSSSS..", ".SSS$$$$$$$$SSS.", "SSSS$$$$$$$$SSSS",
  "SSSS$$$$$$$$SSSS", "SSS.$$$$$$$$.SSS", "SSS.$$$$$$$$.SSS", ".SS.$$$$$$$$.SS.",
  ".SS.::::::::.SS.", "....::::::::....", "....:::..:::....", "....:::..:::....",
  "....:::..:::....", "....:::..:::....", "...ZZZZ..ZZZZ...", "...ZZZZ..ZZZZ..."
];
SPR.matoWalk = withRows(SPR.mato, 18, [".....::::::.....", ".....:::::......", "......::::......", "......::::......", ".....ZZZZZZ.....", ".....ZZZZZZ....."]);
SPR.matoBack = [".....TTTTTT.....", "....TTTTTTTT....", "....TTTTTTTT....", "....TTTTTTTT....", "....TTTTTTTT....",
  "....STTTTTTS....", "....SSSSSSSS....", "....SSSSSSSS....", ".....SSSSSS....."].concat(SPR.mato.slice(9));
delete SPR.terezkaOld; delete SPR.samyOld;

function makeCanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (fn) fn(c.getContext('2d')); return c; }
function shade(hex, f) {                                  // f > 0 zesvětlí, f < 0 ztmaví
  const n = parseInt(hex.slice(1), 16), ch = s => { const v = (n >> s) & 255; return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); };
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}
const NOSHADE = 'WEem.';
function makeSprite(rows, outline = OUT) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  return makeCanvas(w + 2, h + 2, g => {
    const at = (i, j) => j >= 0 && j < h && i >= 0 && i < rows[j].length ? rows[j][i] : '.';
    const on = (i, j) => at(i, j) !== '.';
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      if (on(i, j)) {
        const ch = rows[j][i]; let col = PAL[ch] || '#f0f';
        if (outline && !NOSHADE.includes(ch)) {                  // světlo zleva shora, stín vpravo dole
          if (at(i, j - 1) === '.' || (at(i - 1, j) === '.' && at(i, j - 2) === '.')) col = shade(col, 0.28);
          else if (at(i + 1, j) === '.' || at(i, j + 1) === '.') col = shade(col, -0.22);
          else if (at(i, j - 1) !== ch && !NOSHADE.includes(at(i, j - 1)) && at(i, j + 1) === ch) col = shade(col, -0.1);
        }
        g.fillStyle = col; g.fillRect(i + 1, j + 1, 1, 1);
      }
      else if (outline && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) { g.fillStyle = outline; g.fillRect(i + 1, j + 1, 1, 1); }
    }
  });
}
const IMG = {};
for (const k in SPR) IMG[k] = makeSprite(SPR[k], k === 'cloud' ? null : OUT);

// ---------------------------------------------------------------- pomocné kreslení
const rnd = (a, b, s = 0) => { let n = (a * 374761393 + b * 668265263 + s * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const px = (g, col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const tri = (w, p) => { const m = (((w % p) + p) % p) / p; return 1 - Math.abs(m * 2 - 1); };

function drawRound(g, cx, cy, r, base, light, dark, onlyTop) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (onlyTop && y > 0) continue;
    const d = x * x + y * y;
    if (d > r * r) continue;
    let col = base;
    if (d > (r - 1.2) * (r - 1.2)) col = OUT;
    else if (x + y < -r * 0.6) col = light;
    else if (x + y > r * 0.5) col = dark;
    px(g, col, cx + x, cy + y);
  }
}

// balvan 32×32, bublina, bublinka vzduchu
const BOULDER = makeCanvas(32, 32, g => {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = x - 15.5, dy = (y - 15.5) * 1.05, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 16) continue;
    let col = '#8d8f9e';
    if (d > 15) col = OUT; else if (dx + dy < -12) col = '#c5c8d4'; else if (dx + dy > 11) col = '#62647a';
    else if (rnd(x, y, 3) < 0.08) col = '#767889';
    px(g, col, x, y);
  }
  [[9,10],[10,11],[11,11],[12,12],[20,18],[21,19],[21,20],[22,21]].forEach(([x, y]) => px(g, '#55576a', x, y));
});
const BUBBLE = makeCanvas(36, 36, g => {
  for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) {
    const d = Math.hypot(x - 17.5, y - 17.5);
    if (d > 17.5) continue;
    if (d > 16.3) px(g, 'rgba(255,255,255,0.9)', x, y);
    else px(g, 'rgba(170,225,255,0.22)', x, y);
  }
  px(g, '#ffffff', 8, 9, 4, 2); px(g, '#ffffff', 7, 11, 2, 3);
});
const AIRIMG = makeCanvas(10, 10, g => {
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
    const d = Math.hypot(x - 4.5, y - 4.5);
    if (d > 4.8) continue;
    px(g, d > 3.7 ? '#ffffff' : '#9fe4ff', x, y);
  }
  px(g, '#ffffff', 3, 2, 2, 2);
});

// ---------------------------------------------------------------- dlaždice
const GROUND = {
  grass:  { base:'#b8743c', d:'#8e5228', l:'#d6915a', top:'#5fd04c', topD:'#3a9e3a', topL:'#a6f08a' },
  forest: { base:'#8a5a36', d:'#6a4024', l:'#a87048', top:'#3fae46', topD:'#2a7a32', topL:'#7ad86a' },
  grass2: { base:'#a8653a', d:'#7e4a28', l:'#c27f4e', top:'#6cc04a', topD:'#3f8f3a', topL:'#b0e070' },
  sand:   { base:'#efcb82', d:'#d1a75c', l:'#fff0c4', top:null, topL:'#fff6d8' },
  cave:   { base:'#5b4b6e', d:'#45385a', l:'#7a6a92', top:'#8f7fb0', topD:'#6a5a88', topL:'#b8a8e0' },
  snow:   { base:'#c9d6e6', d:'#afc0d6', l:'#e6eef8', top:'#ffffff', topD:'#b8cade', topL:'#ffffff' },
  asphalt:{ base:'#5a5a66', d:'#4a4a55', l:'#6e6e7a', top:null, topL:'#7a7a86', curb: true,
            under: { base:'#9a6a40', d:'#7a4e2c', l:'#b88458', top:null, topL:'#b88458' } }
};
function drawIce(g, x0, y0, sides) {
  px(g, '#8fd4f2', x0, y0, 16, 16);
  px(g, '#6fb8dc', x0, y0 + 12, 16, 4);
  for (let i = 0; i < 5; i++) { px(g, '#e8faff', x0 + 3 + i, y0 + 10 - i); px(g, '#e8faff', x0 + 9 + i, y0 + 13 - i); }
  if (sides.t) { px(g, OUT, x0, y0, 16, 1); px(g, '#e8faff', x0, y0 + 1, 16, 2); }
  if (sides.b) px(g, OUT, x0, y0 + 15, 16, 1);
  if (sides.l) px(g, OUT, x0, y0, 1, 16);
  if (sides.r) px(g, OUT, x0 + 15, y0, 1, 16);
}
function drawGroundTile(g, x0, y0, st, sides, grassTop) {
  if (st.under && !sides.t) st = st.under;               // pod asfaltem hlína
  px(g, st.base, x0, y0, 16, 16);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const r = rnd(x0 + i, y0 + j, 1);
    if (r < 0.07) px(g, st.d, x0 + i, y0 + j); else if (r < 0.11) px(g, st.l, x0 + i, y0 + j);
  }
  for (let k = 0; k < 2; k++) {                          // oblázky
    if (rnd(x0, y0, 20 + k) > 0.55) continue;
    const sx = x0 + 2 + Math.floor(rnd(x0, y0, 22 + k) * 11), sy = y0 + (sides.t ? 7 : 2) + Math.floor(rnd(x0, y0, 24 + k) * (sides.t ? 6 : 11));
    const big = rnd(x0, y0, 26 + k) < 0.4;
    px(g, st.d, sx - 1, sy + 1, big ? 5 : 4, 1); px(g, shade(st.base, 0.25), sx, sy, big ? 3 : 2, big ? 2 : 1); px(g, shade(st.base, 0.5), sx, sy, 1, 1);
  }
  if (sides.t && st.top && rnd(x0, y0, 30) < 0.4) {     // kořínek pod trávou
    const rx = x0 + 3 + Math.floor(rnd(x0, y0, 31) * 10);
    for (let j = 0; j < 4; j++) px(g, st.d, rx + (j % 2), y0 + 6 + j);
  }
  if (sides.t) {
    if (st.top && grassTop) {
      for (let i = 0; i < 16; i++) {
        const len = 4 + ((x0 / 16 + i) % 3 === 0 ? 2 : (i % 2));
        px(g, st.top, x0 + i, y0, 1, len); px(g, st.topD, x0 + i, y0 + len, 1, 1);
        if (rnd(x0 + i, y0, 32) < 0.3) px(g, st.topD, x0 + i, y0 + 2, 1, 2);            // stébla
      }
      px(g, st.topL, x0, y0, 16, 1);
      for (let i = 0; i < 16; i += 3) if (rnd(x0 + i, y0, 33) < 0.5) px(g, st.topL, x0 + i, y0 - 1, 1, 1);   // trsy nad hranou
    } else px(g, st.topL, x0, y0, 16, 2);
    if (st.curb) {                                        // obrubník závodní dráhy
      for (let i = 0; i < 16; i++) px(g, Math.floor((x0 + i) / 8) % 2 ? '#e8343a' : '#ffffff', x0 + i, y0, 1, 3);
      px(g, OUT, x0, y0 + 3, 16, 1);
      if (Math.floor(x0 / 16) % 2) px(g, '#e8e8f0', x0 + 3, y0 + 8, 10, 1);
    }
  }
  const edge = 'rgba(42,26,18,0.65)';
  if (sides.l) px(g, edge, x0, y0 + (sides.t ? 4 : 0), 1, 16 - (sides.t ? 4 : 0));
  if (sides.r) px(g, edge, x0 + 15, y0 + (sides.t ? 4 : 0), 1, 16 - (sides.t ? 4 : 0));
  if (sides.b) px(g, edge, x0, y0 + 15, 16, 1);
}
function drawRockTile(g, x0, y0, col, sides) {
  const [base, d, l] = col;
  px(g, base, x0, y0, 16, 16);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const r = rnd(x0 + i, y0 + j, 4);
    if (r < 0.08) px(g, d, x0 + i, y0 + j); else if (r < 0.12) px(g, l, x0 + i, y0 + j);
  }
  if (rnd(x0, y0, 5) < 0.35) { const cx = x0 + 3 + Math.floor(rnd(x0, y0, 6) * 9), cy = y0 + 3 + Math.floor(rnd(x0, y0, 7) * 9); px(g, d, cx, cy, 4, 1); px(g, d, cx + 3, cy + 1, 1, 2); }
  if (sides.t) { px(g, OUT, x0, y0, 16, 1); px(g, l, x0, y0 + 1, 16, 2); }
  if (sides.b) { px(g, d, x0, y0 + 13, 16, 2); px(g, OUT, x0, y0 + 15, 16, 1); }
  if (sides.l) px(g, OUT, x0, y0, 1, 16);
  if (sides.r) px(g, OUT, x0 + 15, y0, 1, 16);
}
function drawPlank(g, x, y0) {
  px(g, '#4a2e18', x, y0, 16, 8); px(g, '#d39248', x, y0 + 1, 16, 6); px(g, '#f2bd78', x, y0 + 1, 16, 1);
  px(g, '#a0662f', x, y0 + 6, 16, 1); px(g, '#4a2e18', x + 15, y0 + 1, 1, 6);
  px(g, '#5a3a22', x + 2, y0 + 3); px(g, '#5a3a22', x + 12, y0 + 3); px(g, '#b97c3c', x + 5, y0 + 4, 4, 1);
}
function drawStone(g, x0, y0) {
  px(g, OUT, x0, y0, 16, 16); px(g, '#a3abc0', x0 + 1, y0 + 1, 14, 14);
  px(g, '#dde2ee', x0 + 1, y0 + 1, 14, 1); px(g, '#dde2ee', x0 + 1, y0 + 1, 1, 14);
  px(g, '#6c7390', x0 + 1, y0 + 14, 14, 1); px(g, '#6c7390', x0 + 14, y0 + 1, 1, 14);
  px(g, '#838aa3', x0 + 5, y0 + 5, 3, 1); px(g, '#838aa3', x0 + 10, y0 + 10, 2, 1);
}
function drawCracked(g, x0, y0) {
  px(g, OUT, x0, y0, 16, 16); px(g, '#c99a6a', x0 + 1, y0 + 1, 14, 14);
  px(g, '#ecc596', x0 + 1, y0 + 1, 14, 1); px(g, '#ecc596', x0 + 1, y0 + 1, 1, 14);
  px(g, '#93683f', x0 + 1, y0 + 14, 14, 1); px(g, '#93683f', x0 + 14, y0 + 1, 1, 14);
  [[7,2],[7,3],[6,4],[6,5],[7,6],[8,7],[8,8],[9,9],[8,10],[7,11],[7,12],[4,7],[5,7],[10,5],[11,4]].forEach(([i, j]) => px(g, '#5a3a22', x0 + i, y0 + j));
}
function drawLadder(g, x0, y0) {
  px(g, '#4a2e18', x0 + 1, y0, 3, 16); px(g, '#4a2e18', x0 + 12, y0, 3, 16);
  px(g, '#b0743a', x0 + 2, y0, 1, 16); px(g, '#b0743a', x0 + 13, y0, 1, 16);
  for (const yy of [3, 11]) { px(g, '#4a2e18', x0 + 4, y0 + yy, 8, 3); px(g, '#e0a460', x0 + 4, y0 + yy + 1, 8, 1); }
}
function drawSlab(g, x0, y0) {
  px(g, OUT, x0, y0, 16, 8); px(g, '#a3abc0', x0, y0 + 1, 16, 6); px(g, '#dde2ee', x0, y0 + 1, 16, 1);
  px(g, '#6c7390', x0, y0 + 6, 16, 1); px(g, OUT, x0 + 7, y0 + 1, 1, 6);
}
function drawRamp(g, x0, y0) {                         // skokánek pro motokáry
  for (let i = 0; i < 16; i++) {
    const h = 2 + Math.round(i * 10 / 15), y = y0 + 16 - h;
    px(g, OUT, x0 + i, y - 1, 1, h + 1);
    if (i < 15) px(g, Math.floor((i + 16 - h) / 3) % 2 ? '#ffd84a' : '#2a2a36', x0 + i, y, 1, h);
  }
  px(g, OUT, x0 + 15, y0 + 3, 1, 13);
}
function drawBoost(g, x0, y0) {                         // turbo pás
  px(g, OUT, x0, y0 + 12, 16, 4); px(g, '#2a7ad8', x0, y0 + 13, 16, 3);
  for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) { px(g, '#bff0ff', x0 + 3 + k * 7 + j, y0 + 13 + j, 2, 1); px(g, '#bff0ff', x0 + 3 + k * 7 + j, y0 + 15 - j, 2, 1); }
}
function drawOil(g, x0, y0) {                           // olejová skvrna
  for (let i = -1; i < 17; i++) { const h = i < 2 || i > 13 ? 1 : 2; px(g, '#16121e', x0 + i, y0 + 16 - h, 1, h); }
  px(g, '#5a4a8a', x0 + 4, y0 + 14, 3, 1); px(g, '#3a8a7a', x0 + 9, y0 + 15, 3, 1);
}
function drawTyres(g, x, by) {                          // komín z pneumatik
  for (let k = 0; k < 3; k++) {
    const y = by - 5 - k * 6;
    px(g, OUT, x - 8, y - 3, 16, 7); px(g, '#2e2e38', x - 7, y - 2, 14, 5); px(g, '#4a4a58', x - 7, y - 2, 14, 1);
    px(g, k % 2 ? '#e8343a' : '#ffffff', x - 7, y, 14, 1);
  }
}
function drawTramp(g, x0, y0) {                       // trampolína (spodní polovina dlaždice)
  px(g, OUT, x0 + 1, y0 + 8, 14, 3); px(g, '#ff4b5c', x0 + 2, y0 + 9, 12, 1);
  for (const sx of [3, 7, 11]) { px(g, '#b8bcc8', x0 + sx, y0 + 11, 2, 1); px(g, '#b8bcc8', x0 + sx - 1, y0 + 12, 2, 1); px(g, '#b8bcc8', x0 + sx, y0 + 13, 2, 1); }
  px(g, OUT, x0 + 1, y0 + 14, 14, 2); px(g, '#5a5a6a', x0 + 2, y0 + 14, 12, 1);
}
const PUFF = makeCanvas(18, 12, g => {               // obláček, který se rozplyne
  [[5, 7, 5], [12, 7, 5], [9, 5, 5]].forEach(([cx, cy, r]) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) px(g, OUT, cx + x, cy + y);
  });
  [[5, 7, 4], [12, 7, 4], [9, 5, 4]].forEach(([cx, cy, r]) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) px(g, y > 1 ? '#d6e4f2' : '#ffffff', cx + x, cy + y);
  });
});
function drawSpikes(g, x0, y0) {
  for (let s = 0; s < 3; s++) {
    const bx = x0 + 1 + s * 5;
    for (let i = 0; i < 7; i++) { const w = Math.floor(i / 2); px(g, OUT, bx + 1 - w, y0 + 9 + i, w * 2 + 3, 1); px(g, i < 2 ? '#ffffff' : '#c8ccd8', bx + 2 - w, y0 + 9 + i, w * 2 + 1, 1); }
  }
}

// ---------------------------------------------------------------- dekorace
function drawTree(g, x, by, kind) {
  px(g, OUT, x - 3, by - 22, 6, 22); px(g, '#7a4a28', x - 2, by - 22, 4, 22); px(g, '#a06a3e', x - 2, by - 22, 1, 22);
  if (kind) drawRound(g, x, by - 30, 13, '#ff8fb8', '#ffc2d8', '#e0679a');
  else { drawRound(g, x, by - 30, 13, '#45b84a', '#7ddb6c', '#2f8f3a'); [[-5,-4],[4,-7],[2,2],[-3,4]].forEach(([a, b]) => px(g, '#ff4b5c', x + a, by - 30 + b, 2, 2)); }
}
function drawBush(g, x, by) {
  drawRound(g, x - 7, by, 7, '#4cc25a', '#86e27a', '#33923f', true);
  drawRound(g, x + 6, by, 8, '#4cc25a', '#86e27a', '#33923f', true);
  drawRound(g, x, by, 9, '#4cc25a', '#86e27a', '#33923f', true);
}
function drawPine(g, x, by, snow) {
  px(g, OUT, x - 2, by - 8, 4, 8); px(g, '#7a4a28', x - 1, by - 8, 2, 8);
  [[by - 6, 11, 12], [by - 15, 9, 11], [by - 23, 6, 9]].forEach(([bot, hw, hgt]) => {
    for (let i = 0; i <= hgt; i++) {
      const w = Math.round(hw * i / hgt), y = bot - hgt + i;
      px(g, OUT, x - w - 1, y, w * 2 + 2, 1);
      if (w > 0) { px(g, '#2f9a4a', x - w, y, w * 2, 1); px(g, '#55c06a', x - w, y, Math.max(1, Math.floor(w * 0.6)), 1); }
      if (snow && w > 0 && (i < 3 || i === hgt)) px(g, '#ffffff', x - w, y, w * 2, 1);
    }
    px(g, OUT, x - hw - 1, bot + 1, hw * 2 + 2, 1);
  });
}
function drawPalm(g, x, by) {
  let tx = x, ty = by;
  for (let i = 0; i < 34; i++) {
    const ox = Math.round(Math.sin(i / 14) * 5);
    px(g, OUT, x + ox - 2, by - i - 1, 5, 1); px(g, i % 4 < 2 ? '#b98448' : '#946232', x + ox - 1, by - i - 1, 3, 1);
    tx = x + ox; ty = by - i - 1;
  }
  const fr = [[-1, 0.1], [1, 0.1], [-0.8, -0.5], [0.8, -0.5], [-0.5, 0.6], [0.5, 0.6]];
  for (const pass of [0, 1]) for (const [dx, dy] of fr) for (let i = 0; i < 13; i++) {
    const fx = Math.round(tx + dx * i), fy = Math.round(ty + dy * i + i * i * 0.04);
    if (pass === 0) px(g, OUT, fx - 1, fy - 1, 4, 4); else px(g, i % 3 ? '#3fb84a' : '#6ad860', fx, fy, 2, 2);
  }
  px(g, OUT, tx - 3, ty + 1, 7, 4); px(g, '#7a4a20', tx - 2, ty + 2, 2, 2); px(g, '#7a4a20', tx + 1, ty + 2, 2, 2);
}
function drawCrystal(g, x, by, ci) {
  const [c1, c2] = [['#ff7ad0', '#ffc2ec'], ['#7ad8ff', '#d0f4ff'], ['#b48aff', '#e0d0ff']][ci % 3];
  [[0, 13, 2], [-5, 8, 2], [5, 7, 1]].forEach(([ox, hgt, hw]) => {
    for (let i = 0; i < hgt; i++) {
      const w = Math.min(hw, i), y = by - hgt + i;
      px(g, OUT, x + ox - w - 1, y, w * 2 + 3, 1); px(g, c1, x + ox - w, y, w * 2 + 1, 1); px(g, c2, x + ox - w, y, 1, 1);
    }
  });
}
function drawMushroom(g, x, by, glow) {
  px(g, OUT, x - 2, by - 5, 4, 5); px(g, '#f4ead8', x - 1, by - 5, 2, 5);
  px(g, OUT, x - 5, by - 9, 10, 5); px(g, glow ? '#5ad8ff' : '#e83a3a', x - 4, by - 8, 8, 3);
  px(g, '#ffffff', x - 3, by - 8); px(g, '#ffffff', x + 1, by - 7, 2, 1);
}
function drawFlower(g, x, by, c) { px(g, '#3a9e3a', x, by - 3, 1, 3); px(g, c, x - 1, by - 5, 3, 1); px(g, c, x, by - 6, 1, 3); px(g, '#ffe066', x, by - 5); }
function drawShell(g, x, by) { px(g, OUT, x - 3, by - 3, 6, 3); px(g, '#ffb0c8', x - 2, by - 3, 4, 2); px(g, '#ffe0ea', x - 2, by - 3); }
function drawSeaweed(g, x, by, hgt) {
  for (let i = 0; i < hgt; i++) { const ox = Math.round(Math.sin(i / 3 + x) * 1.5); px(g, '#145f34', x + ox - 1, by - i, 4, 1); px(g, i % 4 < 2 ? '#2fae5a' : '#4fd07a', x + ox, by - i, 2, 1); }
}
function drawCoral(g, x, by) {
  const c = '#ff6fa0';
  [[0, 12], [-4, 8], [4, 9]].forEach(([ox, h]) => { px(g, OUT, x + ox - 1, by - h - 1, 4, h + 1); px(g, c, x + ox, by - h, 2, h); });
  px(g, c, x - 3, by - 3, 8, 2);
}
function drawStalactite(g, x, y, len, col) {
  for (let i = 0; i < len; i++) { const w = Math.round(3 * (1 - i / len)); px(g, OUT, x - w - 1, y + i, w * 2 + 3, 1); px(g, col, x - w, y + i, w * 2 + 1, 1); }
}
function drawStalagmite(g, x, by) {
  for (let i = 0; i < 18; i++) { const w = Math.round(5 * (i / 18)); px(g, OUT, x - w - 1, by - 18 + i, w * 2 + 3, 1); px(g, '#6a5a86', x - w, by - 18 + i, w * 2 + 1, 1); px(g, '#8a7aa8', x - w, by - 18 + i, 1, 1); }
}
function drawSign(g, x, by) {
  px(g, OUT, x + 6, by - 14, 4, 14); px(g, '#8a5a30', x + 7, by - 14, 2, 14);
  px(g, OUT, x, by - 26, 16, 13); px(g, '#e8b46a', x + 1, by - 25, 14, 11); px(g, '#f7d496', x + 1, by - 25, 14, 1);
  px(g, '#e02c3c', x + 7, by - 23, 2, 5); px(g, '#e02c3c', x + 7, by - 17, 2, 2);
}
function drawHouse(g, x, by) {
  px(g, OUT, x + 3, by - 42, 58, 42); px(g, '#ffe2a8', x + 4, by - 41, 56, 41); px(g, '#f2c77e', x + 4, by - 41, 56, 2);
  for (let i = 0; i < 22; i++) {
    const half = 6 + i * 1.45;
    px(g, OUT, Math.round(x + 32 - half - 1), by - 64 + i, Math.round(half * 2 + 2), 1);
    px(g, i % 4 === 3 ? '#b8323a' : '#e8434c', Math.round(x + 32 - half), by - 64 + i, Math.round(half * 2), 1);
  }
  px(g, OUT, x + 44, by - 70, 8, 14); px(g, '#9a4a3a', x + 45, by - 69, 6, 13);
  px(g, OUT, x + 23, by - 26, 18, 26); px(g, '#3d8ae8', x + 24, by - 25, 16, 25); px(g, '#63a8ff', x + 24, by - 25, 16, 2);
  px(g, '#ffd84a', x + 36, by - 13, 2, 2);
  for (const wx of [x + 8, x + 45]) {
    px(g, OUT, wx, by - 32, 12, 12); px(g, '#ffe58a', wx + 1, by - 31, 10, 10);
    px(g, OUT, wx + 5, by - 31, 1, 10); px(g, OUT, wx + 1, by - 27, 10, 1); px(g, '#ff6fa8', wx, by - 20, 12, 3);
  }
}
function drawSnowman(g, x, by) {
  drawRound(g, x, by - 8, 8, '#ffffff', '#ffffff', '#d6e2ef');
  drawRound(g, x, by - 21, 6, '#ffffff', '#ffffff', '#d6e2ef');
  px(g, OUT, x - 5, by - 29, 11, 2); px(g, OUT, x - 3, by - 35, 7, 6); px(g, '#c8343a', x - 3, by - 31, 7, 1);
  px(g, OUT, x - 3, by - 23); px(g, OUT, x + 2, by - 23); px(g, '#ff8a1f', x, by - 21, 4, 1);
  px(g, OUT, x, by - 12); px(g, OUT, x, by - 7);
  px(g, '#7a4a28', x - 12, by - 18, 6, 1); px(g, '#7a4a28', x + 7, by - 19, 6, 1);
}
const DECO = {
  pineSnow: (g, x, by) => drawPine(g, x, by, true),
  snowman: drawSnowman,
  tree: (g, x, by) => drawTree(g, x, by, 0),
  cherry: (g, x, by) => drawTree(g, x, by, 1),
  bush: drawBush, pine: drawPine, palm: drawPalm,
  crystal: (g, x, by) => drawCrystal(g, x, by, Math.floor(x / 16)),
  stalagmite: drawStalagmite,
  tyres: drawTyres
};
