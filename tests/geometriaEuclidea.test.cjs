// I controlli del capitolo « Geometria euclidea » (liceo, 1º anno).
//
// Primo: gli attrezzi (geometriaEuclidea.ts), rifatti per un'altra strada:
// con le coordinate, contando i punti di una griglia, sommando dischi sottili.
// Secondo: ogni figura, riletta dal disegno (angoli misurati sui vertici,
// lunghezze divise per l'unità, quadrati che sono davvero quadrati).
// Terzo e quarto: le parole e le scritte nelle quattro lingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const G = require(path.join(dir, 'geometry', 'geometriaEuclidea.js'));
const FG = require(path.join(dir, 'geometry', 'figureGeometriaEuclidea.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-geo-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const uguale = (p, q, t = 0.01) => dist(p, q) <= t;
// L'angolo in v fra le direzioni verso a e verso b, in gradi (fra 0 e 180).
const angolo = (v, a, b) => {
  const u = { x: a.x - v.x, y: a.y - v.y }; const w = { x: b.x - v.x, y: b.y - v.y };
  const c = (u.x * w.x + u.y * w.y) / (Math.hypot(u.x, u.y) * Math.hypot(w.x, w.y));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};
const area = (pt) => Math.abs(pt.reduce((s, p, i) => { const q = pt[(i + 1) % pt.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
const lati = (pt) => pt.map((p, i) => dist(p, pt[(i + 1) % pt.length]));
const numero = (t) => Number(String(t).replace('°', ''));
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('somma degli angoli interni: misurata sui poligoni regolari e su poligoni convessi a caso', () => {
  const r = casuale(5);
  for (let n = 3; n <= 12; n++) {
    // Un poligono convesso: n punti su un cerchio, ad angoli crescenti a caso.
    const t = Array.from({ length: n }, () => r() * 2 * Math.PI).sort((a, b) => a - b);
    const pt = t.map((a) => ({ x: Math.cos(a), y: Math.sin(a) }));
    let s = 0;
    for (let i = 0; i < n; i++) s += angolo(pt[i], pt[(i + n - 1) % n], pt[(i + 1) % n]);
    if (t.some((a, i) => (t[(i + 1) % n] - a + 2 * Math.PI) % (2 * Math.PI) > Math.PI)) continue; // non convesso
    assert.ok(vicino(s, G.sommaAngoliInterni(n), 1e-6), `n = ${n}`);
  }
  assert.equal(G.sommaAngoliInterni(3), 180);
  assert.equal(G.sommaAngoliInterni(6), 720);
  assert.throws(() => G.sommaAngoliInterni(2));
  assert.throws(() => G.sommaAngoliInterni(4.5));
  assert.equal(G.angoloEsterno(40, 70), 110);
  assert.throws(() => G.angoloEsterno(100, 80));
});

test('esistenza di un triangolo: c’è un terzo vertice solo se ogni lato è minore della somma degli altri due', () => {
  for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) for (let c = 1; c <= 12; c++) {
    // Il terzo vertice: le circonferenze di raggio a (centro 0) e b (centro c) si tagliano fuori dalla retta.
    const x = (c * c + a * a - b * b) / (2 * c);
    const y2 = a * a - x * x;
    assert.equal(G.triangoloEsiste(a, b, c), y2 > 1e-12, `${a}, ${b}, ${c}`);
  }
  assert.deepEqual(G.terzoLato(3, 4), { min: 1, max: 7 });
  assert.equal(G.triangoloEsiste(3, 4, 7), false, 'un triangolo schiacciato non esiste');
  assert.throws(() => G.triangoloEsiste(0, 4, 5));
});

test('angolo alla circonferenza: misurato in punti a caso, è la metà dell’angolo al centro', () => {
  const r = casuale(9);
  for (let prova = 0; prova < 300; prova++) {
    const a = r() * 360; const centro = 10 + r() * 340; const b = a + centro;
    const p = b + r() * (360 - centro); // sull'arco che non contiene l'arco AB
    const pt = (g) => ({ x: Math.cos((g * Math.PI) / 180), y: Math.sin((g * Math.PI) / 180) });
    if (Math.abs(p - b) < 1 || Math.abs(p - a - 360) < 1) continue;
    assert.ok(vicino(angolo(pt(p), pt(a), pt(b)), G.angoloAllaCirconferenza(centro), 1e-6));
  }
  assert.throws(() => G.angoloAllaCirconferenza(0));
  assert.throws(() => G.angoloAllaCirconferenza(400));
});

test('archi, settori e segmenti: la lunghezza misurata con una spezzata, l’area contando i punti di una griglia', () => {
  for (const [r, g] of [[6, 90], [5, 60], [4, 120], [3, 200], [2, 300]]) {
    let l = 0; const n = 20000;
    for (let i = 0; i < n; i++) {
      const a = (g * Math.PI) / 180 / n;
      l += 2 * r * Math.sin(a / 2);
    }
    assert.ok(vicino(G.lunghezzaArco(r, g), l, 1e-6));
    // Il segmento: i punti del cerchio dall'altra parte della corda rispetto al centro (oltre 180°, dalla stessa).
    const t = (g * Math.PI) / 180;
    const P1 = { x: r, y: 0 }; const P2 = { x: r * Math.cos(t), y: r * Math.sin(t) };
    const lato = (x, y) => (P2.x - P1.x) * (y - P1.y) - (P2.y - P1.y) * (x - P1.x);
    const centro = lato(0, 0);
    let dentro = 0; let settore = 0; const k = 600; const h = (2 * r) / k;
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
      const x = -r + (i + 0.5) * h; const y = -r + (j + 0.5) * h;
      if (x * x + y * y > r * r) continue;
      let ang = Math.atan2(y, x); if (ang < 0) ang += 2 * Math.PI;
      if (ang <= t) settore += h * h;
      const oltre = Math.sign(lato(x, y)) !== Math.sign(centro);
      if (g <= 180 ? oltre : !oltre) dentro += h * h;
    }
    assert.ok(vicino(G.areaSettore(r, g), settore, 0.02 * r * r), `settore ${r}, ${g}`);
    assert.ok(vicino(G.areaSegmento(r, g), dentro, 0.02 * r * r), `segmento ${r}, ${g}`);
  }
  assert.ok(vicino(G.areaSegmento(6, 90), 9 * Math.PI - 18, 1e-9));
  assert.throws(() => G.areaSettore(6, 0));
});

test('similitudine e Talete: un triangolo ingrandito da un punto ha lati × k e area × k²', () => {
  const r = casuale(13);
  for (let prova = 0; prova < 100; prova++) {
    const t = [0, 1, 2].map(() => ({ x: r() * 10, y: r() * 10 }));
    if (area(t) < 1) continue;
    const k = 0.5 + r() * 3;
    const O = { x: r() * 10, y: r() * 10 };
    const g = t.map((p) => ({ x: O.x + k * (p.x - O.x), y: O.y + k * (p.y - O.y) }));
    const s = G.similitudine(k);
    lati(t).forEach((l, i) => assert.ok(vicino(lati(g)[i], s.lunghezze * l, 1e-9)));
    assert.ok(vicino(area(g), s.aree * area(t), 1e-6));
    assert.ok(vicino(s.volumi, k ** 3, 1e-12));
    // Talete: sulle rette O-t0 e O-t1, i punti t e g sono tagliati da parallele.
    const oa = dist(O, t[0]); const ab = dist(t[0], g[0]); const oa1 = dist(O, t[1]);
    assert.ok(vicino(G.talete(oa, ab, oa1), dist(t[1], g[1]), 1e-6));
  }
});

test('Euclide e Pitagora: costruito il triangolo con le coordinate, cateti, altezza e proiezioni tornano', () => {
  const r = casuale(17);
  for (let prova = 0; prova < 200; prova++) {
    const p = 0.5 + r() * 20; const q = 0.5 + r() * 20;
    const e = G.euclide(p, q);
    const Av = { x: 0, y: 0 }; const B = { x: p + q, y: 0 }; const C = { x: p, y: Math.sqrt(p * q) };
    assert.ok(vicino(angolo(C, Av, B), 90, 1e-6), 'in C l’angolo è retto');
    assert.ok(vicino(dist(Av, C), e.a, 1e-9) && vicino(dist(B, C), e.b, 1e-9) && vicino(e.c, dist(Av, B), 1e-12));
    assert.ok(vicino(e.a * e.a + e.b * e.b, e.c * e.c, 1e-6));
    assert.ok(vicino(G.ipotenusa(e.a, e.b), e.c, 1e-9));
    assert.ok(vicino(G.cateto(e.c, e.a), e.b, 1e-6));
  }
  for (const [a, b, c] of [[3, 4, 5], [5, 12, 13], [8, 15, 17], [20, 21, 29], [9, 40, 41]]) {
    assert.equal(G.eRettangolo(a, b, c), true);
    assert.equal(G.eRettangolo(c, a, b), true);
    assert.equal(G.eRettangolo(a, b, c + 1), false);
  }
  assert.equal(G.eRettangolo(1, 2, 3), false, 'non è nemmeno un triangolo');
  assert.throws(() => G.cateto(5, 5));
  assert.ok(vicino(G.diagonaleParallelepipedo(2, 3, 6), 7, 1e-12));
});

test('volumi: sfera e cono sommando dischi sottili, cilindro come area di base per altezza', () => {
  for (const r of [1, 2.5, 3, 7]) {
    let sfera = 0; let cono = 0; const n = 20000; const dz = (2 * r) / n;
    for (let i = 0; i < n; i++) {
      const z = -r + (i + 0.5) * dz;
      sfera += Math.PI * (r * r - z * z) * dz;
      const rr = (r * (i + 0.5)) / n; // il cono alto 2r: il raggio cresce da 0 a r
      cono += Math.PI * rr * rr * dz;
    }
    assert.ok(vicino(G.volumeSfera(r), sfera, 1e-4 * r ** 3));
    assert.ok(vicino(G.volumeCono(r, 2 * r), cono, 1e-4 * r ** 3));
    assert.ok(vicino(G.volumeCilindro(r, 2 * r), Math.PI * r * r * 2 * r, 1e-9));
    // Archimede: cono, sfera, cilindro come 1 : 2 : 3.
    assert.ok(vicino(G.volumeSfera(r) / G.volumeCono(r, 2 * r), 2, 1e-12));
    assert.ok(vicino(G.volumeCilindro(r, 2 * r) / G.volumeCono(r, 2 * r), 3, 1e-12));
  }
  assert.throws(() => G.volumeSfera(-1));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette dal disegno
// ---------------------------------------------------------------------------

const segmenti = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && (!tinta || q.tinta === tinta));
const angoli = (nome) => grezze(nome).filter((q) => q.t === 'angolo');
const poligoni = (nome) => grezze(nome).filter((q) => q.t === 'poly');
const cerchi = (nome) => grezze(nome).filter((q) => q.t === 'cerchio');
const conTesto = (nome, t) => testi(nome).filter((q) => q.testo === t);

test('parallela: r passa per C ed è parallela ad AB; gli angoli con la stessa lettera sono uguali e α + β + γ = 180°', () => {
  const nome = 'mat-geo-parallele';
  const [tri] = poligoni(nome);
  const [Av, B, C] = tri.punti;
  const [r] = segmenti(nome, 'viola');
  assert.ok(vicino(r.da.y, C.y) && vicino(r.a.y, C.y), 'r passa per C');
  assert.ok(vicino((r.a.y - r.da.y) * (B.x - Av.x), (B.y - Av.y) * (r.a.x - r.da.x)), 'r ∥ AB');
  const misura = {};
  for (const q of angoli(nome)) {
    const g = angolo(q.v, q.a, q.b);
    if (misura[q.testo] !== undefined) assert.ok(vicino(misura[q.testo], g, 1e-6), `i due ${q.testo} sono uguali`);
    misura[q.testo] = g;
  }
  assert.deepEqual(Object.keys(misura).sort(), ['α', 'β', 'γ']);
  assert.ok(vicino(misura['α'] + misura['β'] + misura['γ'], 180, 1e-6));
  assert.ok(vicino(misura['α'], angolo(Av, B, C), 1e-6) && vicino(misura['β'], angolo(B, Av, C), 1e-6) && vicino(misura['γ'], angolo(C, Av, B), 1e-6));
  // In C i tre angoli stanno uno accanto all'altro, sopra il lato AB.
  assert.equal(angoli(nome).filter((q) => uguale(q.v, C)).length, 3);
});

test('esistenza: a sinistra le circonferenze non si toccano, a destra si incontrano nel vertice C', () => {
  const nome = 'mat-geo-triangolo-esistenza';
  const u = FG.ESISTENZA.unita;
  const cs = cerchi(nome).filter((c) => c.tratteggio);
  assert.equal(cs.length, 4);
  const ts = testi(nome);
  FG.ESISTENZA.prove.forEach(({ A: a, base }) => {
    const ca = cs.find((c) => uguale(c.c, a));
    const cb = cs.find((c) => vicino(c.c.y, a.y) && c.c.x > a.x && c !== ca && dist(c.c, a) < 10 * u);
    const d = dist(ca.c, cb.c) / u;
    assert.equal(d, base);
    const [r1, r2] = [ca.r / u, cb.r / u];
    const esiste = d < r1 + r2 && d > Math.abs(r1 - r2);
    assert.equal(esiste, G.triangoloEsiste(r1, r2, d));
    const formula = ts.find((q) => /[<>]/.test(q.testo) && vicino(q.p.x, (ca.c.x + cb.c.x) / 2, 1));
    assert.deepEqual(A.numeriIn(formula.testo, 'it'), [r1, r2, d]);
    assert.ok(formula.testo.includes(esiste ? '>' : '<'));
    // La disuguaglianza scritta è vera: 3 + 4 < 8 sì, 3 + 4 < 7 no.
    const [x, y, z] = A.numeriIn(formula.testo, 'it');
    assert.ok(esiste ? x + y > z : x + y < z, `${formula.testo} è falsa`);
    assert.equal(formula.tinta, esiste ? 'verde' : 'rosso');
    const chiave = ts.find((q) => q.chiave && vicino(q.p.x, formula.p.x, 1));
    assert.equal(chiave.chiave, esiste ? 'mat.geo.siChiude' : 'mat.geo.nonSiChiude');
    if (esiste) {
      const C = cerchi(nome).find((c) => c.riempi === 'rosso').c;
      assert.ok(vicino(dist(C, ca.c), ca.r, 0.01) && vicino(dist(C, cb.c), cb.r, 0.01), 'C sta su tutte e due');
      assert.ok(C.y < a.y, 'C sopra la base');
    } else {
      const bastoni = segmenti(nome).filter((l) => l.spessore === 4).map((l) => dist(l.da, l.a) / u).sort();
      assert.deepEqual(bastoni, [r1, r2]);
    }
  });
});

test('angoli alla circonferenza: i punti stanno sul cerchio, gli angoli scritti sono quelli misurati, sul diametro 90°', () => {
  const nome = 'mat-geo-angoli-circonferenza';
  const { O, r, O2, r2 } = FG.CIRCONFERENZA;
  const as = angoli(nome);
  const centro = as.find((q) => uguale(q.v, O));
  for (const q of as) {
    for (const p of [q.a, q.b]) assert.ok(vicino(dist(p, O), r, 0.01), 'A e B sul cerchio');
    if (q !== centro) assert.ok(vicino(dist(q.v, O), r, 0.01), 'il vertice sul cerchio');
    assert.ok(vicino(numero(q.testo), angolo(q.v, q.a, q.b), 0.01), `${q.testo} misurato`);
  }
  const allaCirc = as.filter((q) => q !== centro);
  assert.equal(allaCirc.length, 2);
  for (const q of allaCirc) assert.ok(vicino(numero(q.testo) * 2, numero(centro.testo)), 'la metà');
  const [retto] = grezze(nome).filter((q) => q.t === 'angoloRetto');
  assert.ok(vicino(dist(retto.v, O2), r2, 0.01) && vicino(dist(retto.a, retto.b), 2 * r2, 0.01) && uguale({ x: (retto.a.x + retto.b.x) / 2, y: (retto.a.y + retto.b.y) / 2 }, O2));
  assert.ok(vicino(angolo(retto.v, retto.a, retto.b), 90, 0.01));
  assert.equal(conTesto(nome, '90°').length, 1);
});

test('settore e segmento: l’arco del settore va da A a B sul cerchio, l’angolo è 90°, le parole fanno i conti giusti', () => {
  const nome = 'mat-geo-segmento-circolare';
  const { O, raggio, unita } = FG.SETTORE;
  const r = raggio * unita;
  const [settore] = grezze(nome).filter((q) => q.t === 'path');
  const n = settore.d.match(/-?\d+(\.\d+)?/g).map(Number);
  const [ox, oy, ax, ay, rx, ry, , , , bx, by] = n;
  assert.ok(uguale({ x: ox, y: oy }, O) && vicino(rx, r) && vicino(ry, r));
  const Av = { x: ax, y: ay }; const B = { x: bx, y: by };
  assert.ok(vicino(dist(Av, O), r, 0.01) && vicino(dist(B, O), r, 0.01));
  const g = angolo(O, Av, B);
  assert.ok(vicino(g, 90, 0.01));
  const [tri] = poligoni(nome).filter((q) => q.riempi === 'pieno');
  assert.deepEqual(tri.punti.map((p) => [p.x, p.y]), [[O.x, O.y], [ax, ay], [bx, by]]);
  const tr = testi(nome).find((q) => q.testo.startsWith('r = '));
  assert.equal(numero(tr.testo.slice(4)), raggio);
  assert.deepEqual(A.numeriIn(DICT.it['mat.geo.settore'], 'it'), [raggio * raggio, 360 / g, (raggio * raggio * g) / 360]);
  assert.deepEqual(A.numeriIn(DICT.it['mat.geo.triangolo'], 'it'), [raggio, raggio, 2, (raggio * raggio) / 2]);
  const [nove, diciotto, risultato] = A.numeriIn(DICT.it['mat.geo.segmento'], 'it');
  assert.ok(vicino(nove * Math.PI - diciotto, G.areaSegmento(raggio, g), 1e-9));
  assert.equal(risultato, Math.round(G.areaSegmento(raggio, g) * 100) / 100);
});

test('similitudine: il triangolo grande ha i lati doppi e contiene 4 copie del piccolo', () => {
  const nome = 'mat-geo-similitudine';
  const u = FG.SIMILI.unita;
  const k = FG.SIMILI.k;
  const tri = poligoni(nome).filter((q) => q.punti.length === 3);
  const misure = (q) => lati(q.punti).map((l) => Math.round((l / u) * 1000) / 1000).sort((a, b) => a - b);
  const piccolo = tri.find((q) => uguale(q.punti[0], FG.SIMILI.piccolo));
  const grande = tri.find((q) => uguale(q.punti[0], FG.SIMILI.grande) && !q.riempi);
  assert.deepEqual(misure(piccolo), [3, 4, 5]);
  assert.deepEqual(misure(grande), misure(piccolo).map((l) => l * k));
  const copie = tri.filter((q) => q !== piccolo && q !== grande);
  assert.equal(copie.length, k * k);
  for (const c of copie) assert.deepEqual(misure(c), misure(piccolo));
  assert.ok(vicino(copie.reduce((s, c) => s + area(c.punti), 0), area(grande.punti), 1e-6), 'le copie riempiono il triangolo grande');
  assert.ok(vicino(area(grande.punti) / area(piccolo.punti), k * k, 1e-9));
  // Ogni numero sta vicino al lato che misura.
  for (const t of [piccolo, grande]) {
    t.punti.forEach((p, i) => {
      const q = t.punti[(i + 1) % 3];
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      const vicina = testi(nome).filter((x) => /^\d+$/.test(x.testo)).sort((a, b) => dist(a.p, m) - dist(b.p, m))[0];
      assert.equal(Number(vicina.testo), Math.round(dist(p, q) / u));
    });
  }
  assert.ok(conTesto(nome, `k = ${k}`).length === 1 && conTesto(nome, `k² = ${k * k}`).length === 1);
  assert.deepEqual(A.numeriIn(DICT.it['mat.geo.areaK'], 'it'), [k * k]);
});

// Una figura di Talete: O, A, B su una retta e A′, B′ sull'altra.
function letturaTalete(nome, punti) {
  const [O, Av, B, A1, B1] = punti;
  const allineati = (p, q, s) => vicino((q.x - p.x) * (s.y - p.y), (q.y - p.y) * (s.x - p.x), 0.05 * dist(p, q) * dist(p, s));
  assert.ok(allineati(O, Av, B) && allineati(O, A1, B1), `${nome}: i punti sono allineati`);
  const par = segmenti(nome, 'viola');
  assert.equal(par.length, 2);
  const dir = par.map((l) => Math.atan2(l.a.y - l.da.y, l.a.x - l.da.x));
  assert.ok(vicino(dir[0], dir[1], 1e-3), `${nome}: le due rette viola sono parallele`);
  for (const [X, Y] of [[Av, A1], [B, B1]]) {
    const l = par.find((s) => allineati(s.da, s.a, X) && allineati(s.da, s.a, Y));
    assert.ok(l, `${nome}: una parallela passa per ${X.x}, ${X.y}`);
  }
  return { oa: dist(O, Av), ab: dist(Av, B), oa1: dist(O, A1), a1b1: dist(A1, B1) };
}

test('Talete: le parallele uniscono A con A′ e B con B′, e i segmenti scritti sono proporzionali', () => {
  const nome = 'mat-geo-talete';
  const u = FG.TALETE.unita;
  const punti = cerchi(nome).map((c) => c.c);
  assert.equal(punti.length, 5);
  const O = punti.find((p) => uguale(p, FG.TALETE.O));
  const sopra = punti.filter((p) => p.y < O.y - 1).sort((a, b) => dist(O, a) - dist(O, b));
  const sotto = punti.filter((p) => vicino(p.y, O.y) && p !== O).sort((a, b) => a.x - b.x);
  const m = letturaTalete(nome, [O, ...sotto, ...sopra]);
  const scritti = testi(nome).filter((q) => /^\d+$/.test(q.testo)).map((q) => Number(q.testo));
  assert.deepEqual(scritti.sort(), [m.oa, m.ab, m.oa1, m.a1b1].map((l) => Math.round(l / u)).sort());
  for (const l of [m.oa, m.ab, m.oa1, m.a1b1]) assert.ok(vicino(l / u, Math.round(l / u), 0.01));
  assert.ok(vicino(m.oa / m.ab, m.oa1 / m.a1b1, 1e-3));
  const f = conTesto(nome, `${FG.TALETE.prima[0]} : ${FG.TALETE.prima[1]} = ${FG.TALETE.seconda[0]} : ${FG.TALETE.seconda[1]}`);
  assert.equal(f.length, 1);
});

// Il triangolo di Euclide letto dal disegno: ipotenusa orizzontale, piede H.
function letturaEuclide(nome, u) {
  const [tri] = poligoni(nome);
  const [Av, B, C] = tri.punti;
  const [alt] = segmenti(nome, 'rosso');
  const H = [alt.da, alt.a].find((p) => vicino(p.y, Av.y));
  assert.ok(vicino(angolo(C, Av, B), 90, 0.01), `${nome}: angolo retto in C`);
  assert.ok(vicino(angolo(H, B, C), 90, 0.01), `${nome}: l’altezza è perpendicolare all’ipotenusa`);
  return { p: dist(Av, H) / u, q: dist(H, B) / u, h: dist(C, H) / u, a: dist(Av, C) / u, b: dist(B, C) / u, c: dist(Av, B) / u };
}

test('Euclide: proiezioni 9 e 16, altezza 12, cateti 15 e 20, come dicono le scritte', () => {
  const nome = 'mat-geo-euclide';
  const m = letturaEuclide(nome, FG.EUCLIDE.unita);
  for (const k of Object.keys(m)) assert.ok(vicino(m[k], Math.round(m[k]), 0.01), `${k} intero`);
  assert.ok(vicino(m.a ** 2, m.c * m.p, 0.1) && vicino(m.b ** 2, m.c * m.q, 0.1) && vicino(m.h ** 2, m.p * m.q, 0.1));
  const R = (v) => Math.round(v);
  for (const t of [`${R(m.a)}² = ${R(m.c)} · ${R(m.p)}`, `${R(m.b)}² = ${R(m.c)} · ${R(m.q)}`, `${R(m.h)}² = ${R(m.p)} · ${R(m.q)}`, `h = ${R(m.h)}`]) assert.equal(conTesto(nome, t).length, 1, t);
  for (const v of [m.a, m.b, m.p, m.q]) assert.equal(conTesto(nome, String(R(v))).length, 1, String(R(v)));
});

test('Pitagora: i quadrati sono quadrati sui lati, e ogni rettangolo sotto l’ipotenusa vale il quadrato del suo cateto', () => {
  const nome = 'mat-geo-pitagora';
  const u = FG.PITAGORA.unita;
  const [tri] = poligoni(nome).filter((q) => q.punti.length === 3);
  const [Av, B, C] = tri.punti;
  assert.ok(vicino(angolo(C, Av, B), 90, 0.01));
  const quattro = poligoni(nome).filter((q) => q.punti.length === 4);
  const quadrato = (q) => { const l = lati(q.punti); return l.every((x) => vicino(x, l[0], 0.01)) && q.punti.every((p, i) => vicino(angolo(p, q.punti[(i + 3) % 4], q.punti[(i + 1) % 4]), 90, 0.01)); };
  const sul = (q, X, Y) => q.punti.some((p) => uguale(p, X)) && q.punti.some((p) => uguale(p, Y));
  const qa = quattro.find((q) => sul(q, Av, C) && quadrato(q));
  const qb = quattro.find((q) => sul(q, C, B) && quadrato(q));
  assert.ok(qa && qb, 'i quadrati sui cateti');
  // Fuori dal triangolo: il centro del quadrato e il terzo vertice stanno da parti opposte del lato.
  const fuori = (q, X, Y, Z) => { const c = q.punti.reduce((s, p) => ({ x: s.x + p.x / 4, y: s.y + p.y / 4 }), { x: 0, y: 0 }); const s = (p) => Math.sign((Y.x - X.x) * (p.y - X.y) - (Y.y - X.y) * (p.x - X.x)); return s(c) !== s(Z); };
  assert.ok(fuori(qa, Av, C, B) && fuori(qb, C, B, Av));
  const rett = quattro.filter((q) => q !== qa && q !== qb);
  assert.equal(rett.length, 2);
  const sotto = rett.reduce((s, q) => s + area(q.punti), 0);
  assert.ok(vicino(sotto, dist(Av, B) ** 2, 0.5), 'i due rettangoli fanno il quadrato dell’ipotenusa');
  for (const q of rett) {
    const pari = q.riempi === qa.riempi ? qa : qb;
    assert.ok(vicino(area(q.punti), area(pari.punti), 0.5), 'stesso colore, stessa area');
  }
  const numeri = testi(nome).filter((t) => /^\d+$/.test(t.testo)).map((t) => Number(t.testo)).sort((a, b) => a - b);
  // Ogni numero sta dentro il quadrato o il rettangolo che misura.
  const dentro = (pt, punti) => { let d = false; for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) { const a = punti[i]; const b = punti[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) d = !d; } return d; };
  for (const t of testi(nome).filter((x) => /^\d+$/.test(x.testo))) {
    const casa = quattro.find((q) => dentro(t.p, q.punti));
    assert.ok(casa, `il ${t.testo} sta in un quadrato o in un rettangolo`);
    assert.equal(Math.round(area(casa.punti) / u / u), Number(t.testo), `il ${t.testo} misura la sua figura`);
  }
  const aa = Math.round(area(qa.punti) / u / u); const bb = Math.round(area(qb.punti) / u / u);
  assert.deepEqual(numeri, [aa, aa, bb, bb].sort((a, b) => a - b));
  assert.equal(conTesto(nome, `${aa} + ${bb} = ${Math.round((dist(Av, B) / u) ** 2)}`).length, 1);
});

test('Archimede: stesso raggio e stessa altezza 2r; i volumi scritti sono 18π, 36π, 54π, come 1 : 2 : 3', () => {
  const nome = 'mat-geo-volumi-sfera';
  const { raggio, unita } = FG.ARCHIMEDE;
  const [sfera] = cerchi(nome);
  const ellissi = grezze(nome).filter((q) => q.t === 'ellisse');
  assert.ok(ellissi.every((e) => vicino(e.rx, sfera.r)), 'tutti lo stesso raggio');
  const tr = testi(nome).find((q) => q.testo.startsWith('r = '));
  const r = sfera.r / unita;
  assert.equal(Number(tr.testo.slice(4)), r);
  assert.equal(r, raggio);
  // Le altezze: la punta del cono e i due cerchi del cilindro distano 2r dalla base.
  const verdi = segmenti(nome, 'verde');
  const punta = Math.min(...verdi.flatMap((l) => [l.da.y, l.a.y]));
  const base = Math.max(...verdi.flatMap((l) => [l.da.y, l.a.y]));
  assert.ok(vicino(base - punta, 2 * sfera.r));
  const ocra = ellissi.filter((e) => e.bordo === 'ocra').map((e) => e.c.y).sort((a, b) => a - b);
  assert.ok(vicino(ocra[1] - ocra[0], 2 * sfera.r));
  const v = [Math.PI * r * r * 2 * r / 3, (4 / 3) * Math.PI * r ** 3, Math.PI * r * r * 2 * r];
  const scritti = testi(nome).filter((q) => q.testo.endsWith('π')).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo.slice(0, -1)));
  assert.deepEqual(scritti, v.map((x) => Math.round(x / Math.PI)));
  const rapporti = testi(nome).filter((q) => /^\d$/.test(q.testo)).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  v.forEach((x) => assert.ok(vicino(x / v[0], Math.round(x / v[0]), 1e-9), 'rapporti interi'));
  assert.deepEqual(rapporti, v.map((x) => Math.round(x / v[0])));
});

test('esercizi: la x di Talete vale 10, l’altezza di Euclide 6, l’angolo alla circonferenza 50°', () => {
  {
    const nome = 'es-mat-geo-talete';
    const u = FG.ES_TALETE.unita;
    const par = segmenti(nome, 'viola');
    const [r1, r2] = segmenti(nome, 'base');
    // I punti: dove le parallele tagliano le due rette.
    const taglia = (l, s) => {
      const d1 = { x: l.a.x - l.da.x, y: l.a.y - l.da.y }; const d2 = { x: s.a.x - s.da.x, y: s.a.y - s.da.y };
      const den = d1.x * d2.y - d1.y * d2.x;
      const t = ((s.da.x - l.da.x) * d2.y - (s.da.y - l.da.y) * d2.x) / den;
      return { x: l.da.x + t * d1.x, y: l.da.y + t * d1.y };
    };
    const O = r1.da;
    const [Av, B] = par.map((l) => taglia(l, r1)).sort((a, b) => dist(O, a) - dist(O, b));
    const [A1, B1] = par.map((l) => taglia(l, r2)).sort((a, b) => dist(O, a) - dist(O, b));
    const m = letturaTalete(nome, [O, Av, B, A1, B1]);
    assert.ok(vicino(m.a1b1 / u, 10, 0.02));
    assert.ok(vicino(m.oa / u, 3, 0.02) && vicino(m.ab / u, 5, 0.02) && vicino(m.oa1 / u, 6, 0.02));
    assert.equal(conTesto(nome, 'x').length, 1);
  }
  {
    const m = letturaEuclide('es-mat-geo-euclide', FG.ES_EUCLIDE.unita);
    assert.ok(vicino(m.p, 4, 0.01) && vicino(m.q, 9, 0.01) && vicino(m.h, 6, 0.01));
    assert.equal(conTesto('es-mat-geo-euclide', 'h = ?').length, 1);
  }
  {
    const as = angoli('es-mat-geo-angolo');
    const c = as.find((q) => uguale(q.v, FG.ES_ANGOLO.O));
    const x = as.find((q) => q.testo === 'x');
    assert.ok(vicino(numero(c.testo), angolo(c.v, c.a, c.b), 0.01));
    assert.ok(vicino(angolo(x.v, x.a, x.b), 50, 0.01));
    assert.ok(vicino(dist(x.v, FG.ES_ANGOLO.O), FG.ES_ANGOLO.r, 0.01));
  }
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole delle figure esistono in tutte e quattro le lingue, con gli stessi numeri', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of grezze(nome)) if (q.chiave) chiavi.add(q.chiave);
    const d = F.figura(nome).didascaliaChiave;
    if (d) chiavi.add(d);
  }
  assert.equal(chiavi.size, 15);
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k], `${k} (${lang})`);
  for (const k of Object.keys(DICT.it).filter((x) => x.startsWith('mat.geo.'))) {
    assert.ok(chiavi.has(k), `${k} non è usata`);
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang})`);
  }
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca un contorno, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'es-mat-geo-angolo', 'es-mat-geo-euclide', 'es-mat-geo-talete', 'mat-geo-angoli-circonferenza', 'mat-geo-euclide', 'mat-geo-parallele',
    'mat-geo-pitagora', 'mat-geo-segmento-circolare', 'mat-geo-similitudine', 'mat-geo-talete', 'mat-geo-triangolo-esistenza', 'mat-geo-volumi-sfera',
  ]);
});
