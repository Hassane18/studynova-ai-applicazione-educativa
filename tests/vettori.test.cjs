// I controlli del 2º anno di liceo: vettori e geometria analitica.
//
// Primo: gli attrezzi (vettori.ts), rifatti per un'altra strada: lunghezze con
// il teorema di Pitagora scritto qui, angoli con il teorema del coseno, aree
// con la formula di Gauss e con quella di Erone, distanze cercate provando i
// punti della retta, soluzioni controllate rimettendole nelle equazioni.
// Secondo: ogni figura, riletta dal disegno (scala letta dalle tacche e dai
// numeri degli assi, frecce misurate in quadretti, rette e circonferenze
// ricostruite dai pixel e confrontate con i dati della lezione).
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const V = require(path.join(dir, 'geometry', 'vettori.js'));
const FV = require(path.join(dir, 'geometry', 'figureVettori.js'));
const { daGradi } = require(path.join(dir, 'geometry', 'cantoni.js'));
const { LUOGHI } = require(path.join(dir, 'geometry', 'cantoniLuoghi.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(ve|ga)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
const intero = (r, k) => Math.floor(r() * (2 * k + 1)) - k;
// Strade diverse da vec.ts: niente hypot, niente prodotto vettoriale già pronto.
const lung = (v) => Math.sqrt(v.x * v.x + v.y * v.y);
const lung3 = (v) => Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
const meno = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
// Il teorema del coseno: l'angolo in O del triangolo O, a, b, in gradi.
function angoloCoseno(a, b) {
  const la = lung(a); const lb = lung(b); const lc = lung(meno(a, b));
  return Math.acos(Math.max(-1, Math.min(1, (la * la + lb * lb - lc * lc) / (2 * la * lb)))) * 180 / Math.PI;
}
// L'area di un poligono con la formula di Gauss (dei lacci).
function gauss(punti) {
  let s = 0;
  for (let i = 0; i < punti.length; i++) { const p = punti[i]; const q = punti[(i + 1) % punti.length]; s += p.x * q.y - q.x * p.y; }
  return Math.abs(s) / 2;
}
// La distanza minima di Q dai punti di una retta, cercata provando i punti:
// prima a passi grossi, poi stringendo attorno al migliore.
function distanzaProvando(Q, r) {
  const par = r.b !== 0 ? (t) => ({ x: t, y: (-r.c - r.a * t) / r.b }) : (t) => ({ x: -r.c / r.a, y: t });
  let lo = -1000; let hi = 1000;
  // Dieci restringimenti di 20 volte: il passo resta ben sopra la precisione dei numeri.
  for (let giro = 0; giro < 10; giro++) {
    let mig = lo; let dm = Infinity;
    const passo = (hi - lo) / 40;
    for (let t = lo; t <= hi; t += passo) { const d = lung(meno(par(t), Q)); if (d < dm) { dm = d; mig = t; } }
    lo = mig - passo; hi = mig + passo;
  }
  return lung(meno(par((lo + hi) / 2), Q));
}

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('vettori: punta meno coda, somme, multipli e combinazioni fatti componente per componente', () => {
  const r = casuale(11);
  for (let i = 0; i < 300; i++) {
    const P = { x: intero(r, 9), y: intero(r, 9) };
    const Q = { x: intero(r, 9), y: intero(r, 9) };
    const k = intero(r, 5);
    const h = intero(r, 5);
    assert.deepEqual(V.vettore(P, Q), { x: Q.x - P.x, y: Q.y - P.y });
    assert.deepEqual(V.somma(P, Q, P), { x: 2 * P.x + Q.x, y: 2 * P.y + Q.y });
    assert.deepEqual(V.differenza(P, Q), { x: P.x - Q.x, y: P.y - Q.y });
    assert.deepEqual(V.perNumero(k, P), { x: k * P.x + 0, y: k * P.y + 0 });
    assert.deepEqual(V.combinazione([k, h], [P, Q]), { x: k * P.x + h * Q.x + 0, y: k * P.y + h * Q.y + 0 });
    assert.ok(vicino(V.modulo(P), lung(P), 1e-12));
    assert.ok(vicino(V.distanza(P, Q), lung(meno(P, Q)), 1e-12));
    assert.deepEqual(V.puntoMedio(P, Q), { x: (P.x + Q.x) / 2 + 0, y: (P.y + Q.y) / 2 + 0 });
  }
  assert.equal(V.modulo({ x: 3, y: 4 }), 5);
  assert.deepEqual(V.baricentro({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 3 }), { x: 2, y: 1 });
  const u = V.versore({ x: 3, y: -4 });
  assert.ok(vicino(lung(u), 1, 1e-12) && vicino(u.x, 0.6) && vicino(u.y, -0.8));
  assert.throws(() => V.versore({ x: 0, y: 0 }));
  assert.throws(() => V.combinazione([1], [{ x: 1, y: 1 }, { x: 2, y: 2 }]));
});

test('basi: le coordinate trovate ricostruiscono il vettore, e due vettori collineari non sono una base', () => {
  const r = casuale(23);
  let basi = 0;
  for (let i = 0; i < 400; i++) {
    const a = { x: intero(r, 6), y: intero(r, 6) };
    const b = { x: intero(r, 6), y: intero(r, 6) };
    const w = { x: intero(r, 9), y: intero(r, 9) };
    // Collineari se uno è multiplo dell'altro: lo si prova con i multipli razionali piccoli.
    let multiplo = (a.x === 0 && a.y === 0) || (b.x === 0 && b.y === 0);
    for (let p = -12; p <= 12 && !multiplo; p++) for (let q = 1; q <= 12 && !multiplo; q++) if (q * b.x === p * a.x && q * b.y === p * a.y) multiplo = true;
    for (let p = -12; p <= 12 && !multiplo; p++) for (let q = 1; q <= 12 && !multiplo; q++) if (q * a.x === p * b.x && q * a.y === p * b.y) multiplo = true;
    assert.equal(V.collineari(a, b), multiplo, `(${a.x}; ${a.y}) e (${b.x}; ${b.y})`);
    if (multiplo) { assert.throws(() => V.coordinateInBase(w, a, b)); continue; }
    basi++;
    const [l, m] = V.coordinateInBase(w, a, b);
    assert.ok(vicino(l * a.x + m * b.x, w.x, 1e-9) && vicino(l * a.y + m * b.y, w.y, 1e-9), `w = ${l}a + ${m}b`);
  }
  assert.ok(basi > 200);
  assert.deepEqual(V.coordinateInBase({ x: 5, y: 4 }, { x: 2, y: 1 }, { x: 1, y: 2 }), [2, 1]);
  assert.ok(V.allineati({ x: 0, y: 1 }, { x: 2, y: 2 }, { x: 6, y: 4 }));
  assert.ok(!V.allineati({ x: 0, y: 1 }, { x: 2, y: 2 }, { x: 6, y: 5 }));
});

test('prodotto scalare e angoli: d’accordo con il teorema del coseno; a · b = 0 vuol dire perpendicolari', () => {
  const r = casuale(31);
  for (let i = 0; i < 400; i++) {
    const a = { x: intero(r, 8), y: intero(r, 8) };
    const b = { x: intero(r, 8), y: intero(r, 8) };
    assert.equal(V.prodottoScalare(a, b), a.x * b.x + a.y * b.y + 0);
    if (lung(a) === 0 || lung(b) === 0) { assert.throws(() => V.angolo(a, b)); continue; }
    const g = V.angolo(a, b);
    // Si confrontano i coseni: vicino a 0° e a 180° l'arcocoseno amplifica gli errori.
    assert.ok(vicino(Math.cos(g * Math.PI / 180), Math.cos(angoloCoseno(a, b) * Math.PI / 180), 1e-9), `angolo di (${a.x}; ${a.y}) e (${b.x}; ${b.y})`);
    assert.equal(V.perpendicolari(a, b), vicino(g, 90, 1e-9));
    assert.ok(vicino(V.proiezione(b, a), lung(b) * Math.cos(g * Math.PI / 180), 1e-9));
  }
  assert.equal(V.angolo({ x: 4, y: 2 }, { x: 1, y: 3 }), 45);
  assert.equal(V.angolo({ x: 1, y: 0 }, { x: -1, y: 0 }), 180);
  assert.throws(() => V.proiezione({ x: 1, y: 1 }, { x: 0, y: 0 }));
});

test('determinante e aree: |det| è l’area del parallelogramma (Gauss), metà è il triangolo (Erone)', () => {
  const r = casuale(41);
  for (let i = 0; i < 300; i++) {
    const a = { x: intero(r, 7), y: intero(r, 7) };
    const b = { x: intero(r, 7), y: intero(r, 7) };
    const O = { x: 0, y: 0 };
    assert.ok(vicino(V.areaParallelogramma(a, b), gauss([O, a, { x: a.x + b.x, y: a.y + b.y }, b]), 1e-9));
    assert.equal(V.determinante(a, b), -V.determinante(b, a) + 0);
    assert.equal(V.determinante(a, b) === 0, V.collineari(a, b));
    const A0 = { x: intero(r, 5), y: intero(r, 5) };
    const B0 = { x: A0.x + a.x, y: A0.y + a.y };
    const C0 = { x: A0.x + b.x, y: A0.y + b.y };
    const [p, q, s] = [lung(a), lung(b), lung(meno(a, b))];
    const m = (p + q + s) / 2;
    const erone = Math.sqrt(Math.max(0, m * (m - p) * (m - q) * (m - s)));
    assert.ok(vicino(V.areaTriangolo(A0, B0, C0), erone, 1e-6), `triangolo ${JSON.stringify([A0, B0, C0])}`);
  }
  assert.equal(V.determinante({ x: 4, y: 1 }, { x: 1, y: 3 }), 11);
});

test('nello spazio: lunghezza con Pitagora due volte, e tre vettori complanari quando uno è combinazione degli altri', () => {
  const r = casuale(53);
  for (let i = 0; i < 200; i++) {
    const a = { x: intero(r, 6), y: intero(r, 6), z: intero(r, 6) };
    const b = { x: intero(r, 6), y: intero(r, 6), z: intero(r, 6) };
    const k = intero(r, 3); const h = intero(r, 3);
    const c = { x: k * a.x + h * b.x, y: k * a.y + h * b.y, z: k * a.z + h * b.z };
    // Pitagora due volte: prima la diagonale del fondo, poi con l'altezza.
    const fondo = Math.sqrt(a.x * a.x + a.y * a.y);
    assert.ok(vicino(V.modulo3(a), Math.sqrt(fondo * fondo + a.z * a.z), 1e-9));
    assert.ok(V.complanari(a, b, c));
    // Il prodotto misto (a × b) · c, scritto qui per esteso.
    const misto = (u, v, w) => (u.y * v.z - u.z * v.y) * w.x + (u.z * v.x - u.x * v.z) * w.y + (u.x * v.y - u.y * v.x) * w.z;
    const d = { x: intero(r, 6), y: intero(r, 6), z: intero(r, 6) };
    assert.equal(V.determinante3(a, b, d), misto(a, b, d) + 0);
    assert.equal(V.prodottoScalare3(a, b), a.x * b.x + a.y * b.y + a.z * b.z);
    assert.deepEqual(V.vettore3(a, b), { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z });
  }
  assert.equal(V.modulo3({ x: 2, y: 6, z: 3 }), 7);
  assert.ok(!V.complanari({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }));
});

test('rette: forma parametrica e cartesiana dicono la stessa retta, con coefficienti interi semplici', () => {
  const r = casuale(61);
  for (let i = 0; i < 300; i++) {
    const p = { x: intero(r, 8), y: intero(r, 8) };
    const v = { x: intero(r, 6), y: intero(r, 6) };
    if (v.x === 0 && v.y === 0) { assert.throws(() => V.cartesianaDaParametrica({ p, v })); continue; }
    const c = V.cartesianaDaParametrica({ p, v });
    for (const t of [-3, -1, 0, 0.5, 2, 7]) assert.ok(V.sullaRetta(c, { x: p.x + t * v.x, y: p.y + t * v.y }), `t = ${t}`);
    assert.ok(!V.sullaRetta(c, { x: p.x - v.y, y: p.y + v.x }), 'un punto fuori dalla retta');
    assert.equal(c.a * v.x + c.b * v.y, 0, 'il vettore normale è perpendicolare al direttore');
    const g = (m, n) => (n ? g(n, m % n) : Math.abs(m));
    assert.equal(g(g(c.a, c.b), c.c), 1, 'coefficienti primi fra loro');
    assert.ok(c.a > 0 || (c.a === 0 && c.b > 0), 'il primo coefficiente non nullo è positivo');
    const back = V.parametricaDaCartesiana(c);
    assert.ok(V.sullaRetta(c, back.p) && V.sullaRetta(c, { x: back.p.x + back.v.x, y: back.p.y + back.v.y }));
    const q = { x: p.x + v.x * 3, y: p.y + v.y * 3 };
    assert.deepEqual(V.rettaPerDuePunti(p, q), c);
  }
  assert.deepEqual(V.cartesianaDaParametrica({ p: { x: 1, y: 1 }, v: { x: 2, y: 1 } }), { a: 1, b: -2, c: 1 });
  assert.equal(V.pendenza({ a: 1, b: -2, c: 1 }), 0.5);
  assert.equal(V.pendenza({ a: 1, b: 0, c: -3 }), null);
  assert.throws(() => V.semplifica({ a: 0, b: 0, c: 1 }));
});

test('due rette: il punto comune sta su tutte e due; parallele senza punti, coincidenti con infiniti', () => {
  const r = casuale(71);
  for (let i = 0; i < 300; i++) {
    const r1 = { a: intero(r, 6), b: intero(r, 6), c: intero(r, 9) };
    const r2 = { a: intero(r, 6), b: intero(r, 6), c: intero(r, 9) };
    if ((r1.a === 0 && r1.b === 0) || (r2.a === 0 && r2.b === 0)) continue;
    const pos = V.posizioneRette(r1, r2);
    const det = r1.a * r2.b - r1.b * r2.a;
    if (det !== 0) {
      assert.equal(pos.tipo, 'incidenti');
      assert.ok(V.sullaRetta(r1, pos.punto) && V.sullaRetta(r2, pos.punto));
      // L'angolo con le pendenze, quando ci sono: tan θ = |(m₁ − m₂) : (1 + m₁m₂)|.
      if (r1.b !== 0 && r2.b !== 0) {
        const m1 = -r1.a / r1.b; const m2 = -r2.a / r2.b;
        const atteso = 1 + m1 * m2 === 0 ? 90 : Math.atan(Math.abs((m1 - m2) / (1 + m1 * m2))) * 180 / Math.PI;
        assert.ok(vicino(V.angoloFraRette(r1, r2), atteso, 1e-6));
      }
    } else {
      // Un punto di r1 sta su r2? Se sì coincidono, se no sono parallele.
      const p = V.parametricaDaCartesiana(r1).p;
      assert.equal(pos.tipo, V.sullaRetta(r2, p) ? 'coincidenti' : 'parallele');
      assert.equal(V.angoloFraRette(r1, r2), 0);
    }
  }
  assert.deepEqual(V.posizioneRette({ a: 1, b: -2, c: 1 }, { a: 2, b: 1, c: -8 }), { tipo: 'incidenti', punto: { x: 3, y: 2 } });
  assert.equal(V.posizioneRette({ a: 1, b: -2, c: 1 }, { a: 2, b: -4, c: 2 }).tipo, 'coincidenti');
  assert.equal(V.posizioneRette({ a: 1, b: -2, c: 1 }, { a: 1, b: -2, c: -4 }).tipo, 'parallele');
  assert.equal(V.angoloFraRette({ a: 1, b: -2, c: 1 }, { a: 2, b: 1, c: -8 }), 90);
});

test('distanza punto–retta: la formula dà la distanza più corta trovata provando, e il piede sta sulla retta', () => {
  const r = casuale(83);
  for (let i = 0; i < 150; i++) {
    const rr = { a: intero(r, 6), b: intero(r, 6), c: intero(r, 12) };
    if (rr.a === 0 && rr.b === 0) continue;
    const Q = { x: intero(r, 9), y: intero(r, 9) };
    assert.ok(vicino(V.distanzaPuntoRetta(Q, rr), distanzaProvando(Q, rr), 1e-6), JSON.stringify([rr, Q]));
    const H = V.piedePerpendicolare(Q, rr);
    assert.ok(V.sullaRetta(rr, H));
    assert.ok(vicino(lung(meno(Q, H)), V.distanzaPuntoRetta(Q, rr), 1e-9));
  }
  assert.equal(V.distanzaPuntoRetta({ x: 7, y: 7 }, { a: 3, b: 4, c: -24 }), 5);
  assert.deepEqual(V.piedePerpendicolare({ x: 7, y: 7 }, { a: 3, b: 4, c: -24 }), { x: 4, y: 3 });
});

test('circonferenza: i punti presi sul giro soddisfano l’equazione, e completando i quadrati si torna al centro', () => {
  const r = casuale(97);
  for (let i = 0; i < 200; i++) {
    const c = { m: { x: intero(r, 6), y: intero(r, 6) }, r: 1 + Math.floor(r() * 8) };
    const { D, E, F: FF } = V.equazioneCirconferenza(c);
    for (let j = 0; j < 12; j++) {
      const g = (j / 12) * 2 * Math.PI + 0.3;
      const P = { x: c.m.x + c.r * Math.cos(g), y: c.m.y + c.r * Math.sin(g) };
      assert.ok(vicino(P.x * P.x + P.y * P.y + D * P.x + E * P.y + FF, 0, 1e-9));
      assert.ok(V.sullaCirconferenza(c, P));
    }
    assert.deepEqual(V.circonferenzaDaEquazione({ D, E, F: FF }), { m: { x: c.m.x + 0, y: c.m.y + 0 }, r: c.r });
  }
  assert.deepEqual(V.equazioneCirconferenza({ m: { x: 3, y: 2 }, r: 5 }), { D: -6, E: -4, F: -12 });
  assert.throws(() => V.circonferenzaDaEquazione({ D: 0, E: 0, F: 4 }), 'x² + y² + 4 = 0 non è una circonferenza');
  assert.throws(() => V.circonferenzaDaEquazione({ D: -2, E: 0, F: 1 }), 'raggio zero');
  assert.throws(() => V.equazioneCirconferenza({ m: { x: 0, y: 0 }, r: 0 }));
});

test('circonferenza per tre punti: il centro dista uguale dai tre; per tre punti allineati non ce n’è', () => {
  const r = casuale(101);
  for (let i = 0; i < 200; i++) {
    const P = [0, 1, 2].map(() => ({ x: intero(r, 8), y: intero(r, 8) }));
    const allineati = (P[1].x - P[0].x) * (P[2].y - P[0].y) === (P[1].y - P[0].y) * (P[2].x - P[0].x);
    if (allineati) { assert.throws(() => V.circonferenzaPerTrePunti(...P)); continue; }
    const c = V.circonferenzaPerTrePunti(...P);
    for (const Q of P) assert.ok(vicino(lung(meno(Q, c.m)), c.r, 1e-9));
  }
  assert.deepEqual(V.circonferenzaPerTrePunti({ x: 0, y: -2 }, { x: 8, y: 2 }, { x: -1, y: 5 }), { m: { x: 3, y: 2 }, r: 5 });
});

test('retta e circonferenza: distanza dal centro, metodo del discriminante e punti comuni vanno d’accordo', () => {
  const r = casuale(113);
  const conta = { secante: 0, tangente: 0, esterna: 0 };
  for (let i = 0; i < 400; i++) {
    const c = { m: { x: intero(r, 4), y: intero(r, 4) }, r: 1 + Math.floor(r() * 6) };
    const rr = i % 5 === 0 ? { a: 1, b: 0, c: -(c.m.x + intero(r, 7)) } : { a: intero(r, 4), b: intero(r, 4), c: intero(r, 12) };
    if (rr.a === 0 && rr.b === 0) continue;
    const pos = V.posizioneRettaCirconferenza(rr, c);
    const d = distanzaProvando(c.m, rr);
    const atteso = Math.abs(d - c.r) < 1e-6 ? 'tangente' : d < c.r ? 'secante' : 'esterna';
    assert.equal(pos.tipo, atteso, JSON.stringify([rr, c]));
    conta[pos.tipo]++;
    const delta = V.discriminanteRettaCirconferenza(rr, c);
    assert.equal(Math.abs(delta) < 1e-6 ? 'tangente' : delta > 0 ? 'secante' : 'esterna', atteso, `Δ = ${delta}`);
    assert.equal(pos.punti.length, { secante: 2, tangente: 1, esterna: 0 }[atteso]);
    for (const P of pos.punti) assert.ok(V.sullaRetta(rr, P) && V.sullaCirconferenza(c, P));
  }
  assert.ok(conta.secante > 50 && conta.tangente > 5 && conta.esterna > 50, JSON.stringify(conta));
});

test('tangenti: la tangente in P tocca soltanto, e dai punti esterni le tangenti fanno angolo retto col raggio', () => {
  const r = casuale(127);
  const terne = [];
  for (let a = -15; a <= 15; a++) for (let b = -15; b <= 15; b++) { const q = Math.round(Math.sqrt(a * a + b * b)); if (q * q === a * a + b * b && q > 0) terne.push([a, b, q]); }
  for (let i = 0; i < 200; i++) {
    const [a, b, q] = terne[Math.floor(r() * terne.length)];
    const c = { m: { x: intero(r, 5), y: intero(r, 5) }, r: q };
    const P = { x: c.m.x + a, y: c.m.y + b };
    const t = V.tangenteNelPunto(c, P);
    assert.ok(V.sullaRetta(t, P));
    assert.ok(vicino(distanzaProvando(c.m, t), c.r, 1e-6));
    assert.equal(V.posizioneRettaCirconferenza(t, c).tipo, 'tangente');
    const Q = { x: c.m.x + 2 * a + intero(r, 3), y: c.m.y + 2 * b + intero(r, 3) };
    const T = V.puntiDiContatto(c, Q);
    const dentro = lung(meno(Q, c.m)) < c.r;
    if (dentro) { assert.equal(T.length, 0); continue; }
    for (const X of T) {
      assert.ok(V.sullaCirconferenza(c, X));
      const raggio = meno(X, c.m); const verso = meno(Q, X);
      assert.ok(vicino(raggio.x * verso.x + raggio.y * verso.y, 0, 1e-6), 'angolo retto nel punto di contatto');
    }
  }
  assert.throws(() => V.tangenteNelPunto({ m: { x: 0, y: 0 }, r: 5 }, { x: 1, y: 1 }));
  assert.deepEqual(V.tangenteNelPunto({ m: { x: 0, y: 0 }, r: 5 }, { x: 3, y: 4 }), { a: 3, b: 4, c: -25 });
  assert.deepEqual(V.puntiDiContatto({ m: { x: 0, y: 0 }, r: 5 }, { x: 3, y: 4 }), [{ x: 3, y: 4 }]);
  assert.equal(V.puntiDiContatto({ m: { x: 0, y: 0 }, r: 5 }, { x: 25 / 3, y: 0 }).length, 2);
});

test('due circonferenze: secanti, tangenti o separate secondo la distanza dei centri', () => {
  const c1 = { m: { x: 0, y: 0 }, r: 5 };
  const sec = V.posizioneCirconferenze(c1, { m: { x: 8, y: 0 }, r: 5 });
  assert.equal(sec.tipo, 'secanti');
  assert.deepEqual(sec.punti, [{ x: 4, y: -3 }, { x: 4, y: 3 }]);
  assert.deepEqual(V.posizioneCirconferenze(c1, { m: { x: 8, y: 0 }, r: 3 }), { tipo: 'tangenti', punti: [{ x: 5, y: 0 }] });
  assert.deepEqual(V.posizioneCirconferenze(c1, { m: { x: 2, y: 0 }, r: 3 }), { tipo: 'tangenti', punti: [{ x: 5, y: 0 }] });
  assert.equal(V.posizioneCirconferenze(c1, { m: { x: 20, y: 0 }, r: 3 }).tipo, 'separate');
  assert.equal(V.posizioneCirconferenze(c1, { m: { x: 1, y: 0 }, r: 1 }).tipo, 'separate');
});

// ---------------------------------------------------------------------------
// Secondo: le figure, rilette dal disegno
// ---------------------------------------------------------------------------

// I pannelli di un piano: assi (frecce senza tinta, spesse 2), tacche (linee
// senza tinta, spesse 1,6), numeri degli assi (corpo 11). La scala viene dalle
// tacche, l'origine dai numeri scritti: così funziona anche quando lo zero è
// fuori finestra (le coordinate svizzere).
function piani(nome, passo = 1) {
  const pr = grezze(nome);
  const ff = pr.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const oriz = ff.filter((q) => q.da.y === q.a.y);
  const vert = ff.filter((q) => q.da.x === q.a.x);
  const tacche = pr.filter((q) => q.t === 'linea' && !q.tinta && q.spessore === 1.6);
  const numeri = pr.filter((q) => q.t === 'testo' && q.corpo === 11 && /^−?\d+$/.test(q.testo));
  const val = (q) => Number(q.testo.replace('−', '-'));
  return oriz.map((h) => {
    const x0 = Math.min(h.da.x, h.a.x); const x1 = Math.max(h.da.x, h.a.x);
    const v = vert.find((q) => q.da.x >= x0 && q.da.x <= x1);
    const Xa = v.da.x; const Ya = h.da.y;
    const tx = tacche.filter((q) => q.da.x === q.a.x && vicino((q.da.y + q.a.y) / 2, Ya, 0.01) && q.da.x >= x0 && q.da.x <= x1).map((q) => q.da.x).sort((m, n) => m - n);
    const ty = tacche.filter((q) => q.da.y === q.a.y && vicino((q.da.x + q.a.x) / 2, Xa, 0.01)).map((q) => q.da.y).sort((m, n) => m - n);
    // Il passo fra due tacche vicine (all'incrocio degli assi la tacca manca),
    // poi la retta dei minimi quadrati sulle tacche numerate.
    const passoPx = (s) => {
      const p0 = Math.min(...s.slice(1).map((d, i) => d - s[i]).filter((d) => d > 1));
      const ks = s.map((d) => Math.round((d - s[0]) / p0));
      const mk = ks.reduce((t, k) => t + k, 0) / ks.length;
      const md = s.reduce((t, d) => t + d, 0) / s.length;
      return ks.reduce((t, k, i) => t + (k - mk) * (s[i] - md), 0) / ks.reduce((t, k) => t + (k - mk) ** 2, 0);
    };
    const ux = passoPx(tx) / passo; const uy = passoPx(ty) / passo;
    const nx = numeri.filter((q) => vicino(q.p.y, Ya + 16, 0.2) && q.p.x >= x0 && q.p.x <= x1);
    const ny = numeri.filter((q) => vicino(q.p.x, Xa - 7, 0.2) && q.ancora === 'fine');
    const X0 = nx.reduce((t, q) => t + (q.p.x - val(q) * ux), 0) / nx.length;
    const Y0 = ny.reduce((t, q) => t + (q.p.y - 4 + val(q) * uy), 0) / ny.length;
    return { x0, x1, ux, uy, x: (px) => (px - X0) / ux, y: (py) => (Y0 - py) / uy, U: (p) => ({ x: (p.x - X0) / ux, y: (Y0 - p.y) / uy }), nx, ny };
  }).sort((p, q) => p.x0 - q.x0);
}
const T = 0.02; // in quadretti: i pixel sono arrotondati al decimo
const uguale = (p, q, t = T) => Math.abs(p.x - q.x) <= t && Math.abs(p.y - q.y) <= t;
function frecce(nome, tinta) {
  return grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === tinta);
}
// Una freccia letta in quadretti: coda, punta e componenti.
function leggiFreccia(pn, q) {
  const da = pn.U(q.da); const a = pn.U(q.a);
  return { da, a, v: { x: a.x - da.x, y: a.y - da.y } };
}
const linee = (nome, tinta, op = {}) => grezze(nome).filter((q) => q.t === 'linea' && q.tinta === tinta && (op.tratteggio === undefined || !!q.tratteggio === op.tratteggio));
const pallini = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === tinta && q.r < 6);
const vicinoA = (nome, testo, px, raggio) => grezze(nome).some((q) => q.t === 'testo' && q.testo === testo && Math.hypot(q.p.x - px.x, q.p.y - px.y) <= raggio);
// La retta per due punti letti, come a, b, c.
function rettaLetta(pn, q) {
  const P = pn.U(q.da); const Q = pn.U(q.a);
  return { a: Q.y - P.y, b: P.x - Q.x, c: Q.x * P.y - P.x * Q.y };
}
const suRetta = (r, P, t = 0.03) => Math.abs(r.a * P.x + r.b * P.y + r.c) / Math.sqrt(r.a * r.a + r.b * r.b) <= t;

test('le scale: ogni piano ha la stessa unità sui due assi, e i numeri cadono sulle tacche giuste', () => {
  for (const nome of NOMI.filter((n) => n !== 'mat-ve-spazio')) {
    for (const pn of piani(nome, nome === 'mat-ve-modulo' ? 5 : 1)) {
      assert.ok(vicino(pn.ux, pn.uy, 0.05), `${nome}: ${pn.ux} e ${pn.uy}`);
      for (const q of pn.nx) assert.ok(vicino(pn.x(q.p.x), Number(q.testo.replace('−', '-')), T), `${nome}: il numero ${q.testo} dell’asse x`);
      for (const q of pn.ny) assert.ok(vicino(pn.y(q.p.y - 4), Number(q.testo.replace('−', '-')), T), `${nome}: il numero ${q.testo} dell’asse y`);
    }
  }
});

test('che cos’è un vettore: tre frecce blu uguali a (3; 2), una rossa opposta', () => {
  const [pn] = piani('mat-ve-vettori');
  const { v, code, opposto } = FV.VETTORI_UGUALI;
  const blu = frecce('mat-ve-vettori', 'blu').map((q) => leggiFreccia(pn, q));
  assert.equal(blu.length, 3);
  for (const f of blu) assert.ok(uguale(f.v, v), JSON.stringify(f.v));
  assert.deepEqual(blu.map((f) => [Math.round(f.da.x) + 0, Math.round(f.da.y) + 0]).sort(), code.map((c) => [c.x, c.y]).sort());
  const [rosso] = frecce('mat-ve-vettori', 'rosso').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(rosso.v, { x: -v.x, y: -v.y }) && uguale(rosso.da, opposto));
});

test('la somma: le frecce blu, verde e rossa sono a, b e a + b dalla stessa coda; i tratteggi chiudono il parallelogramma', () => {
  const [pn] = piani('mat-ve-somma');
  const { coda, a, b } = FV.SOMMA;
  const [fa] = frecce('mat-ve-somma', 'blu').map((q) => leggiFreccia(pn, q));
  const [fb] = frecce('mat-ve-somma', 'verde').map((q) => leggiFreccia(pn, q));
  const [fs] = frecce('mat-ve-somma', 'rosso').map((q) => leggiFreccia(pn, q));
  for (const f of [fa, fb, fs]) assert.ok(uguale(f.da, coda));
  assert.ok(uguale(fa.v, a) && uguale(fb.v, b) && uguale(fs.v, { x: fa.v.x + fb.v.x, y: fa.v.y + fb.v.y }));
  // Il tratteggio verde è b messo in punta ad a, quello blu è a in punta a b.
  const [tv] = linee('mat-ve-somma', 'verde', { tratteggio: true }).map((q) => ({ da: pn.U(q.da), a: pn.U(q.a) }));
  const [tb] = linee('mat-ve-somma', 'blu', { tratteggio: true }).map((q) => ({ da: pn.U(q.da), a: pn.U(q.a) }));
  assert.ok(uguale(tv.da, fa.a) && uguale(tv.a, fs.a) && uguale(tb.da, fb.a) && uguale(tb.a, fs.a));
});

test('il prodotto per un numero: v, 3v e −2v, cioè tre frecce parallele con le lunghezze giuste', () => {
  const [pn] = piani('mat-ve-scalare');
  const { v, frecce: ff } = FV.MULTIPLI;
  ['blu', 'verde', 'rosso'].forEach((tinta, i) => {
    const [f] = frecce('mat-ve-scalare', tinta).map((q) => leggiFreccia(pn, q));
    assert.ok(uguale(f.v, { x: ff[i].k * v.x, y: ff[i].k * v.y }), `${tinta}: ${JSON.stringify(f.v)}`);
    assert.ok(vicino(lung(f.v), Math.abs(ff[i].k) * lung(v), 0.05));
    const nome = ff[i].k === 1 ? 'v' : String(ff[i].k).replace('-', '−');
    assert.ok(grezze('mat-ve-scalare').some((q) => q.t === 'testo' && q.tinta === tinta && q.testo === nome), `${tinta}: manca « ${nome} »`);
  });
});

test('le componenti: AB = B − A = (5; 3), e i due tratteggi misurano 5 e 3', () => {
  const [pn] = piani('mat-ve-componenti');
  const { A: PA, B: PB } = FV.COMPONENTI;
  const [f] = frecce('mat-ve-componenti', 'blu').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(f.da, PA) && uguale(f.a, PB));
  const [o] = linee('mat-ve-componenti', 'rosso', { tratteggio: true });
  const [w] = linee('mat-ve-componenti', 'verde', { tratteggio: true });
  const lo = Math.abs(pn.x(o.a.x) - pn.x(o.da.x)); const lw = Math.abs(pn.y(w.a.y) - pn.y(w.da.y));
  assert.ok(vicino(lo, PB.x - PA.x, T) && vicino(lw, PB.y - PA.y, T));
  assert.ok(vicinoA('mat-ve-componenti', String(Math.round(lo)), { x: (o.da.x + o.a.x) / 2, y: o.da.y }, 20));
  assert.ok(vicinoA('mat-ve-componenti', String(Math.round(lw)), { x: w.da.x, y: (w.da.y + w.a.y) / 2 }, 20));
  assert.match(DICT.it['mat.ve.componentiDid'], new RegExp(`\\(${PB.x - PA.x}; ${PB.y - PA.y}\\)`));
});

test('la distanza Lugano–Bellinzona: le coordinate sono quelle di swisstopo, e la freccia misura √(5² + 21²) ≈ 21,6 km', () => {
  // Le coordinate della figura vengono dai punti dei nomi di swisstopo (WGS84),
  // trasformati con le formule di swisstopo e arrotondati al chilometro.
  for (const [nome, P] of Object.entries(FV.LV95)) {
    const l = LUOGHI.TI.find((q) => q.nome === nome);
    const g = daGradi(l.lat, l.lon);
    assert.deepEqual({ x: Math.round(g.e), y: Math.round(g.n) }, P, nome);
  }
  const [pn] = piani('mat-ve-modulo', 5);
  const { Lugano: L, Bellinzona: B, Locarno: Lo } = FV.LV95;
  const [f] = frecce('mat-ve-modulo', 'blu').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(f.da, L, 0.05) && uguale(f.a, B, 0.05));
  const punti = grezze('mat-ve-modulo').filter((q) => q.t === 'cerchio').map((q) => pn.U(q.c));
  for (const P of [L, B, Lo]) assert.ok(punti.some((q) => uguale(q, P, 0.05)), JSON.stringify(P));
  const km = Math.round(lung(meno(B, L)) * 10) / 10;
  assert.equal(km, 21.6);
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.km216'], lang), [km], lang);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.moduloDid'], lang), [B.x - L.x, B.y - L.y, km], lang);
  }
});

test('la base obliqua: la freccia rossa è 2a + b, e il reticolo è fatto di rette parallele ad a e a b', () => {
  const [pn] = piani('mat-ve-combinazioni');
  const { a, b, coeff } = FV.BASE;
  const [w] = frecce('mat-ve-combinazioni', 'rosso').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(w.da, { x: 0, y: 0 }));
  assert.deepEqual(V.coordinateInBase({ x: Math.round(w.v.x), y: Math.round(w.v.y) }, a, b), coeff);
  const reticolo = linee('mat-ve-combinazioni', 'tenue', { tratteggio: true }).map((q) => ({ da: pn.U(q.da), a: pn.U(q.a) }));
  assert.ok(reticolo.length >= 14);
  const famA = new Set(); const famB = new Set();
  for (const s of reticolo.filter((q) => lung(meno(q.a, q.da)) > 1)) {
    const d = meno(s.a, s.da);
    const parA = Math.abs(d.x * a.y - d.y * a.x) < 0.05 * lung(d);
    const parB = Math.abs(d.x * b.y - d.y * b.x) < 0.05 * lung(d);
    assert.ok(parA || parB, 'una riga del reticolo storta');
    // Sulla riga, una delle due coordinate nella base è intera e non cambia.
    const [l0, m0] = V.coordinateInBase(s.da, a, b);
    const [l1, m1] = V.coordinateInBase(s.a, a, b);
    if (parA) { assert.ok(vicino(m0, m1, 0.03) && vicino(m0, Math.round(m0), 0.03)); famA.add(Math.round(m0)); }
    else { assert.ok(vicino(l0, l1, 0.03) && vicino(l0, Math.round(l0), 0.03)); famB.add(Math.round(l0)); }
  }
  // Le due famiglie ci sono tutte e due, con le righe che passano per 0, 1 e 2 volte l'altro vettore.
  for (const fam of [famA, famB]) for (const k of [0, 1, 2]) assert.ok(fam.has(k), `manca la riga numero ${k} di una famiglia`);
});

test('la dipendenza: a sinistra det = 0 (la stessa retta), a destra det = 5, come dicono le scritte', () => {
  const [sx, dx] = piani('mat-ve-dipendenza');
  const inPannello = (pn) => (q) => q.da.x >= pn.x0 && q.da.x <= pn.x1;
  const leggi = (pn, tinta) => frecce('mat-ve-dipendenza', tinta).filter(inPannello(pn)).map((q) => leggiFreccia(pn, q));
  const [a1] = leggi(sx, 'blu'); const [b1] = leggi(sx, 'rosso');
  const [a2] = leggi(dx, 'blu'); const [c2] = leggi(dx, 'verde');
  const det = (u, w) => Math.round(u.x * w.y - u.y * w.x);
  assert.equal(det(a1.v, b1.v), 0);
  assert.equal(det(a2.v, c2.v), V.determinante(FV.DIPENDENZA.a, FV.DIPENDENZA.c));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.collineari'], lang), [det(a1.v, b1.v)]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.nonCollineari'], lang), [det(a2.v, c2.v)]);
  }
});

test('nello spazio: la freccia rossa va da O a (2; 6; 3), lunga 7, e la scatola ha i suoi nove spigoli tratteggiati', () => {
  const { v } = FV.SPAZIO;
  const [f] = frecce('mat-ve-spazio', 'rosso');
  assert.deepEqual(f.da, FV.nelloSpazio({ x: 0, y: 0, z: 0 }));
  assert.deepEqual(f.a, FV.nelloSpazio(v));
  assert.equal(lung3(v), 7);
  const spigoli = linee('mat-ve-spazio', 'grigio', { tratteggio: true });
  assert.equal(spigoli.length, 9);
  const vertici = [];
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) vertici.push(FV.nelloSpazio({ x: i * v.x, y: j * v.y, z: k * v.z }));
  for (const s of spigoli) for (const e of [s.da, s.a]) assert.ok(vertici.some((q) => uguale(q, e, 0.01)), 'uno spigolo fuori dalla scatola');
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.spazioDid'], lang), [v.x, v.y, v.z, v.x, v.y, v.z, v.x ** 2, v.y ** 2, v.z ** 2, lung3(v)]);
});

test('il prodotto scalare: l’arco dice l’angolo del teorema del coseno, e la scritta dice a · b', () => {
  const [pn] = piani('mat-ve-prodotto-scalare');
  const [fa] = frecce('mat-ve-prodotto-scalare', 'blu').map((q) => leggiFreccia(pn, q));
  const [fb] = frecce('mat-ve-prodotto-scalare', 'verde').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(fa.v, FV.SCALARE.a) && uguale(fb.v, FV.SCALARE.b));
  const g = Math.round(angoloCoseno(fa.v, fb.v));
  assert.ok(grezze('mat-ve-prodotto-scalare').some((q) => q.t === 'angolo' && q.tinta === 'ocra'));
  assert.ok(grezze('mat-ve-prodotto-scalare').some((q) => q.t === 'testo' && q.tinta === 'ocra' && q.testo === `${g}°`), `manca « ${g}° »`);
  const ps = Math.round(fa.v.x * fb.v.x + fa.v.y * fb.v.y);
  assert.ok(grezze('mat-ve-prodotto-scalare').some((q) => q.t === 'testo' && q.tinta === 'rosso' && q.testo === String(ps)));
  // Il piede della proiezione: il tratteggio parte dalla punta di b e scende ad angolo retto su a.
  const [t] = linee('mat-ve-prodotto-scalare', 'grigio', { tratteggio: true }).map((q) => ({ da: pn.U(q.da), a: pn.U(q.a) }));
  const d = meno(t.a, t.da);
  assert.ok(uguale(t.da, fb.a) && vicino(d.x * fa.v.x + d.y * fa.v.y, 0, 0.1));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.prodottoScalareDid'], lang), [4, 1, 2, 3, ps, g]);
});

test('verifica del capitolo 22: a = (3; 1) e b = (−1; 2) con la coda nello stesso punto', () => {
  const [pn] = piani('mat-ve-verifica');
  const { coda, a, b } = FV.VERIFICA_VE;
  const [fa] = frecce('mat-ve-verifica', 'blu').map((q) => leggiFreccia(pn, q));
  const [fb] = frecce('mat-ve-verifica', 'verde').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(fa.da, coda) && uguale(fb.da, coda) && uguale(fa.v, a) && uguale(fb.v, b));
});

test('il determinante: il parallelogramma azzurro ha i vertici O, a, a + b, b e area 11 (formula di Gauss)', () => {
  const [pn] = piani('mat-ga-determinante');
  const { a, b } = FV.DETERMINANTE;
  const [pg] = grezze('mat-ga-determinante').filter((q) => q.t === 'poly' && q.riempi === 'pieno');
  const v = pg.punti.map((q) => pn.U(q));
  const attesi = [{ x: 0, y: 0 }, a, { x: a.x + b.x, y: a.y + b.y }, b];
  v.forEach((q, i) => assert.ok(uguale(q, attesi[i]), JSON.stringify(q)));
  const area = Math.round(gauss(v));
  assert.equal(area, Math.abs(V.determinante(a, b)));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.area11'], lang), [area]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.determinanteDid'], lang), [a.x, b.y, a.y, b.x, area]);
  }
});

test('la retta parametrica: i pallini sono A + t · v per t = −1, 0, 1, 2, ognuno con la sua scritta', () => {
  const [pn] = piani('mat-ga-retta-parametrica');
  const { A: PA, v, t } = FV.PARAMETRICA;
  const pp = pallini('mat-ga-retta-parametrica', 'blu').map((q) => ({ px: q.c, u: pn.U(q.c) }));
  assert.equal(pp.length, t.length);
  for (const k of t) {
    const atteso = { x: PA.x + k * v.x, y: PA.y + k * v.y };
    const p = pp.find((q) => uguale(q.u, atteso));
    assert.ok(p, `manca il punto di t = ${k}`);
    assert.ok(vicinoA('mat-ga-retta-parametrica', `t = ${String(k).replace('-', '−')}`, p.px, 40), `la scritta di t = ${k}`);
  }
  const [f] = frecce('mat-ga-retta-parametrica', 'rosso').map((q) => leggiFreccia(pn, q));
  assert.ok(uguale(f.da, PA) && uguale(f.v, v));
});

test('la retta cartesiana: i suoi punti soddisfano x − 2y + 1 = 0, e la freccia verde le è perpendicolare', () => {
  const [pn] = piani('mat-ga-retta-cartesiana');
  const { r } = FV.CARTESIANA;
  const [l] = linee('mat-ga-retta-cartesiana', 'blu');
  for (const e of [l.da, l.a]) assert.ok(suRetta(r, pn.U(e)));
  const [n] = frecce('mat-ga-retta-cartesiana', 'verde').map((q) => leggiFreccia(pn, q));
  assert.ok(suRetta(r, n.da));
  const d = V.direzione(r);
  assert.ok(vicino(n.v.x * d.x + n.v.y * d.y, 0, 0.05) && uguale(n.v, V.normale(r)));
  const eq = `x ${r.b < 0 ? '−' : '+'} ${Math.abs(r.b)}y ${r.c < 0 ? '−' : '+'} ${Math.abs(r.c)} = 0`;
  assert.ok(grezze('mat-ga-retta-cartesiana').some((q) => q.t === 'testo' && q.testo === eq), eq);
});

test('due rette: la blu e la rossa si incontrano nel pallino P ad angolo retto, la verde è parallela alla blu', () => {
  const [pn] = piani('mat-ga-rette');
  const [rb] = linee('mat-ga-rette', 'blu').filter((q) => q.spessore >= 2).map((q) => rettaLetta(pn, q));
  const [rr] = linee('mat-ga-rette', 'rosso').filter((q) => q.spessore >= 2).map((q) => rettaLetta(pn, q));
  const [rv] = linee('mat-ga-rette', 'verde').filter((q) => q.spessore >= 2).map((q) => rettaLetta(pn, q));
  const det = rb.a * rr.b - rb.b * rr.a;
  const X = { x: (-rb.c * rr.b + rr.c * rb.b) / det, y: (-rb.a * rr.c + rr.a * rb.c) / det };
  const [P] = pallini('mat-ga-rette', 'rosso').map((q) => pn.U(q.c));
  assert.ok(uguale(P, X, 0.03));
  const pos = V.posizioneRette(FV.DUE_RETTE.r, FV.DUE_RETTE.s);
  assert.ok(pos.tipo === 'incidenti' && uguale(P, pos.punto));
  assert.ok(vicino(rb.a * rr.a + rb.b * rr.b, 0, 0.05 * Math.hypot(rb.a, rb.b) * Math.hypot(rr.a, rr.b)), 'blu e rossa perpendicolari');
  assert.ok(vicino(rb.a * rv.b - rb.b * rv.a, 0, 0.01 * Math.hypot(rb.a, rb.b) * Math.hypot(rv.a, rv.b)), 'verde parallela alla blu');
  assert.ok(!suRetta(rb, V.parametricaDaCartesiana(FV.DUE_RETTE.t).p, 0.5), 'la verde non coincide con la blu');
  assert.match(DICT.it['mat.ve.retteDid'], new RegExp(`P\\(${pos.punto.x}; ${pos.punto.y}\\)`));
});

test('la distanza di Q dalla retta: il tratteggio scende ad angolo retto fino a H, ed è lungo 5', () => {
  const [pn] = piani('mat-ga-distanza');
  const { r, Q } = FV.DISTANZA;
  const [l] = linee('mat-ga-distanza', 'blu').map((q) => rettaLetta(pn, q));
  const [Pq] = pallini('mat-ga-distanza', 'rosso').map((q) => pn.U(q.c));
  const [H] = pallini('mat-ga-distanza', 'blu').map((q) => pn.U(q.c));
  assert.ok(uguale(Pq, Q) && suRetta(l, H) && suRetta(r, H));
  const d = meno(Pq, H);
  assert.ok(vicino(d.x * l.b - d.y * l.a, 0, 0.05 * lung(d) * Math.hypot(l.a, l.b)), 'QH perpendicolare alla retta');
  const dist = Math.round(lung(d) * 100) / 100;
  assert.equal(dist, V.distanzaPuntoRetta(Q, r));
  assert.ok(grezze('mat-ga-distanza').some((q) => q.t === 'testo' && q.testo === `d = ${dist}`));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.distanzaDid'], lang), [dist]);
});

// Una circonferenza disegnata, in quadretti.
function circLetta(pn, q) { return { m: pn.U(q.c), r: q.r / pn.ux }; }

test('la circonferenza: centro (3; 2), raggio 5, e P sta sul giro (3² + 4² = 5²)', () => {
  const [pn] = piani('mat-ga-circonferenza');
  const [cq] = grezze('mat-ga-circonferenza').filter((q) => q.t === 'cerchio' && q.bordo === 'blu' && q.r > 20);
  const c = circLetta(pn, cq);
  assert.ok(uguale(c.m, FV.CIRCONFERENZA.c.m) && vicino(c.r, FV.CIRCONFERENZA.c.r, T));
  const [P] = pallini('mat-ga-circonferenza', 'ocra').map((q) => pn.U(q.c));
  assert.ok(vicino(lung(meno(P, c.m)), c.r, 0.03));
  const d = meno(P, c.m);
  for (const n of [Math.round(d.x), Math.round(d.y), `r = ${Math.round(c.r)}`]) assert.ok(grezze('mat-ga-circonferenza').some((q) => q.t === 'testo' && q.testo === String(n)), `manca « ${n} »`);
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ve.circonferenzaDid'], lang), [Math.round(c.r), Math.round(d.x), Math.round(d.y), Math.round(c.r)]);
});

test('la circonferenza per tre punti: passa per A, B e C, e gli assi tratteggiati si incontrano nel centro', () => {
  const [pn] = piani('mat-ga-tre-punti');
  const [cq] = grezze('mat-ga-tre-punti').filter((q) => q.t === 'cerchio' && q.bordo === 'verde' && q.r > 20);
  const c = circLetta(pn, cq);
  const punti = pallini('mat-ga-tre-punti', 'blu').map((q) => pn.U(q.c));
  assert.equal(punti.length, 3);
  for (const P of punti) assert.ok(vicino(lung(meno(P, c.m)), c.r, 0.03));
  const [M] = pallini('mat-ga-tre-punti', 'rosso').map((q) => pn.U(q.c));
  assert.ok(uguale(M, c.m, 0.03));
  const assi = linee('mat-ga-tre-punti', 'viola', { tratteggio: true }).map((q) => rettaLetta(pn, q));
  assert.equal(assi.length, 2);
  for (const s of assi) {
    assert.ok(suRetta(s, M, 0.04));
    // Ogni asse è il luogo dei punti alla stessa distanza da due vertici.
    const ok = [[0, 1], [1, 2], [0, 2]].some(([i, j]) => suRetta(s, { x: (punti[i].x + punti[j].x) / 2, y: (punti[i].y + punti[j].y) / 2 }, 0.04));
    assert.ok(ok, 'un asse non passa per il punto medio di un lato');
  }
  const atteso = V.circonferenzaPerTrePunti(FV.TRE_PUNTI.A, FV.TRE_PUNTI.B, FV.TRE_PUNTI.C);
  assert.ok(uguale(M, atteso.m) && vicino(c.r, atteso.r, T));
});

test('retta e circonferenza: la rossa ha due punti comuni, la verde uno, la grigia nessuno, e le parole lo dicono', () => {
  const [pn] = piani('mat-ga-retta-circonferenza');
  const [cq] = grezze('mat-ga-retta-circonferenza').filter((q) => q.t === 'cerchio' && q.bordo === 'blu' && q.r > 20);
  const c = circLetta(pn, cq);
  const attese = { rosso: ['mat.ve.secante', 2], verde: ['mat.ve.tangente', 1], grigio: ['mat.ve.esterna', 0] };
  for (const [tinta, [chiave, n]] of Object.entries(attese)) {
    const [l] = linee('mat-ga-retta-circonferenza', tinta).filter((q) => q.spessore >= 2);
    const y = pn.y(l.da.y);
    const tipo = V.posizioneRettaCirconferenza({ a: 0, b: 1, c: -Math.round(y) }, { m: { x: Math.round(c.m.x) + 0, y: Math.round(c.m.y) + 0 }, r: Math.round(c.r) }).tipo;
    assert.equal(`mat.ve.${tipo}`, chiave, tinta);
    const pp = pallini('mat-ga-retta-circonferenza', tinta).map((q) => pn.U(q.c));
    assert.equal(pp.length, n, `${tinta}: ${pp.length} punti`);
    for (const P of pp) assert.ok(vicino(P.y, y, T) && vicino(lung(meno(P, c.m)), c.r, 0.03));
    const parola = grezze('mat-ga-retta-circonferenza').find((q) => q.t === 'testo' && q.chiave === chiave);
    assert.ok(vicino(parola.p.y, l.da.y, 0.5) && parola.tinta === tinta, `${chiave} accanto alla sua retta`);
    assert.ok(grezze('mat-ga-retta-circonferenza').some((q) => q.t === 'testo' && q.testo === `y = ${Math.round(y)}` && q.tinta === tinta));
  }
  assert.equal(DICT.de['mat.ve.esterna'], 'Passante');
});

test('la tangente: tocca la circonferenza in P, a distanza r dal centro, perpendicolare al raggio verde', () => {
  const [pn] = piani('mat-ga-tangenti');
  const [cq] = grezze('mat-ga-tangenti').filter((q) => q.t === 'cerchio' && q.bordo === 'blu' && q.r > 20);
  const c = circLetta(pn, cq);
  const [t] = linee('mat-ga-tangenti', 'rosso').filter((q) => q.spessore >= 2).map((q) => rettaLetta(pn, q));
  const dt = Math.abs(t.a * c.m.x + t.b * c.m.y + t.c) / Math.hypot(t.a, t.b);
  assert.ok(vicino(dt, c.r, 0.03), `distanza ${dt}`);
  const [P] = pallini('mat-ga-tangenti', 'rosso').map((q) => pn.U(q.c));
  assert.ok(suRetta(t, P) && vicino(lung(meno(P, c.m)), c.r, 0.03) && uguale(P, FV.TANGENTE.P));
  const [rg] = linee('mat-ga-tangenti', 'verde').map((q) => ({ da: pn.U(q.da), a: pn.U(q.a) }));
  const d = meno(rg.a, rg.da);
  assert.ok(vicino(d.x * t.b - d.y * t.a, 0, 0.05 * lung(d) * Math.hypot(t.a, t.b)), 'raggio perpendicolare alla tangente');
});

test('verifica del capitolo 23: i due pallini rossi stanno sulla circonferenza e sulla retta', () => {
  const [pn] = piani('mat-ga-verifica');
  const [cq] = grezze('mat-ga-verifica').filter((q) => q.t === 'cerchio' && q.bordo === 'blu' && q.r > 20);
  const c = circLetta(pn, cq);
  const [l] = linee('mat-ga-verifica', 'rosso').map((q) => rettaLetta(pn, q));
  const pp = pallini('mat-ga-verifica', 'rosso').map((q) => pn.U(q.c));
  assert.equal(pp.length, 2);
  for (const P of pp) assert.ok(suRetta(l, P) && vicino(lung(meno(P, c.m)), c.r, 0.03));
  assert.ok(uguale(c.m, FV.VERIFICA_GA.c.m) && vicino(c.r, FV.VERIFICA_GA.c.r, T));
  assert.deepEqual(V.posizioneRettaCirconferenza(FV.VERIFICA_GA.r, FV.VERIFICA_GA.c).punti, [{ x: -1, y: 1 }, { x: 2, y: 4 }]);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 27 chiavi, gli stessi numeri nelle quattro lingue, i nomi delle scuole svizzere', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.ve.'));
  assert.equal(chiavi.length, 27);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.match(DICT.de['mat.ve.collineari'], /kollinear/);
  assert.match(DICT.fr['mat.ve.collineari'], /colinéaires/);
  assert.match(DICT.de['mat.ve.cartesianaDid'], /Normalenvektor/);
  assert.match(DICT.de['mat.ve.trePuntiDid'], /Mittelsenkrechten/);
  assert.match(DICT.fr['mat.ve.trePuntiDid'], /médiatrices/);
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

// Il reticolo (righe sottili tenui) sta sotto le scritte per costruzione, i
// nomi degli assi stanno sulla punta della loro freccia, e il nome di un punto
// sta accanto al suo pallino: si tolgono dal controllo.
const reticolo = (e) => (e.t === 'linea' && e.tinta === 'tenue' && (e.spessore ?? 1) <= 1) || (e.t === 'cerchio' && e.r <= 5 && e.riempi);
const nomeAsse = (e) => e.t === 'testo' && e.corsivo === true && e.corpo === 13 && /^[xyzEN]$/.test(e.testo);
const pulite = (nome) => prims(nome).map((e) => (reticolo(e) || nomeAsse(e) ? { t: 'nulla' } : e));

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, una freccia o una circonferenza, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, pulite, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'mat-ga-circonferenza', 'mat-ga-determinante', 'mat-ga-distanza', 'mat-ga-retta-cartesiana', 'mat-ga-retta-circonferenza',
    'mat-ga-retta-parametrica', 'mat-ga-rette', 'mat-ga-tangenti', 'mat-ga-tre-punti', 'mat-ga-verifica',
    'mat-ve-combinazioni', 'mat-ve-componenti', 'mat-ve-dipendenza', 'mat-ve-modulo', 'mat-ve-prodotto-scalare',
    'mat-ve-scalare', 'mat-ve-somma', 'mat-ve-spazio', 'mat-ve-verifica', 'mat-ve-vettori',
  ]);
});
