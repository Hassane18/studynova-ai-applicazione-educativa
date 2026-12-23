// I controlli del 4º anno di liceo: la derivata e lo studio di funzione.
//
// Primo: gli attrezzi (derivate.ts), rifatti per un'altra strada. Le derivate
// esatte dei polinomi si confrontano con il rapporto incrementale calcolato
// con h piccolissimo; le regole del prodotto, del quoziente e della catena con
// la derivata numerica della funzione intera; gli zeri con polinomi costruiti
// dalle loro radici; massimi, minimi e flessi guardando i valori vicini;
// i massimi assoluti e la scatola con una ricerca su una griglia fitta;
// Newton con le frazioni esatte 3/2, 17/12, 577/408.
// Secondo: ogni figura, riletta dal disegno. La scala si ricava dai numeri
// scritti sugli assi (o dai punti con il nome, dove gli assi non hanno
// numeri); poi curve, rette, punti e scritte vengono riportati in coordinate
// e confrontati con le formule della lezione, rifatte qui.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const D = require(path.join(dir, 'geometry', 'derivate.js'));
const FD = require(path.join(dir, 'geometry', 'figureDerivate.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(de|sd)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const numeroDi = (s) => Number(s.replace('−', '-').replace(',', '.'));
const somma = (l) => l.reduce((s, t) => s + t, 0);

// ---------------------------------------------------------------------------
// Strade diverse
// ---------------------------------------------------------------------------

function casuale(seme) {
  let s = seme >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const interoFra = (r, a, b) => a + Math.floor(r() * (b - a + 1));

// Il valore di un polinomio sommando a_k · x^k termine per termine (non Horner).
function vale(p, x) {
  const n = p.length - 1;
  return somma(p.map((c, i) => c * x ** (n - i)));
}
// Il polinomio con le radici date: (x − r₁)(x − r₂)…, moltiplicato a mano.
function dalleRadici(radici, k = 1) {
  let p = [k];
  for (const r of radici) {
    const q = new Array(p.length + 1).fill(0);
    p.forEach((c, i) => { q[i] += c; q[i + 1] -= c * r; });
    p = q;
  }
  return p;
}
// La pendenza vera, con il rapporto incrementale simmetrico e h piccolissimo.
const pendenza = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);
const curvatura = (f, x, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('il rapporto incrementale e la velocità media: le pendenze delle secanti della lezione', () => {
  const q = (x) => x * x;
  assert.equal(D.rapportoIncrementale(q, 1, 2), 4);
  assert.equal(D.rapportoIncrementale(q, 1, 1.5), 3.5);
  assert.equal(D.rapportoIncrementale(q, 1, 1), 3);
  assert.equal(D.rapportoIncrementale(q, 1, 0.1), 2.1);
  assert.equal(D.rapportoIncrementale(q, 1, 0.01), 2.01);
  assert.equal(D.rapportoIncrementale(q, 1, -0.01), 1.99);
  // Per x² il rapporto vale 2a + h: lo si controlla su cento casi.
  const r = casuale(7);
  for (let i = 0; i < 100; i++) {
    const a = interoFra(r, -9, 9);
    const h = interoFra(r, 1, 40) / 10 * (r() < 0.5 ? -1 : 1);
    assert.ok(vicino(D.rapportoIncrementale(q, a, h), 2 * a + h, 1e-9));
  }
  assert.equal(D.velocitaMedia((t) => 5 * t * t, 1, 3), 20);
  // La derivata numerica con h piccolo, da una parte e dall'altra.
  assert.ok(vicino(D.derivataNumerica(Math.sin, 0), 1, 1e-9));
  assert.ok(vicino(D.derivataNumerica((x) => x ** 3, 2), 12, 1e-8));
  assert.ok(vicino(D.derivataNumerica(Math.exp, 1), Math.E, 1e-8));
  assert.equal(D.velocitaMedia((t) => 5 * t * t, 0, 2), 10);
  assert.deepEqual(D.secante(q, 1, 3), { m: 4, q: -3 });
  assert.throws(() => D.rapportoIncrementale(q, 1, 0));
  assert.throws(() => D.secante(q, 2, 2));
});

test('derivata dei polinomi: coefficiente per coefficiente, come il rapporto incrementale con h piccolo', () => {
  assert.deepEqual(D.derivaPolinomio([1, 0, 0]), [2, 0]);
  assert.deepEqual(D.derivaPolinomio([1, 0, -3, 0]), [3, 0, -3]);
  assert.deepEqual(D.derivaPolinomio([5]), [0]);
  assert.deepEqual(D.derivaPolinomio([0, 0, 3, 1]), [3]);
  assert.deepEqual(D.derivataSeconda([1, 0, -6, 0, 0]), [12, 0, -12]);
  const r = casuale(11);
  for (let i = 0; i < 60; i++) {
    const p = Array.from({ length: interoFra(r, 1, 6) }, () => interoFra(r, -6, 6));
    const dp = D.derivaPolinomio(p);
    for (const x of [-2, -0.5, 0, 0.7, 1.5, 3]) {
      const atteso = pendenza((t) => vale(p, t), x);
      assert.ok(vicino(vale(dp, x), atteso, 1e-5 * (1 + Math.abs(atteso))), `${p} in ${x}`);
    }
  }
});

test('le regole del prodotto, del quoziente e della catena: contro la derivata numerica della funzione intera', () => {
  const r = casuale(23);
  const poli = () => Array.from({ length: interoFra(r, 1, 4) }, () => interoFra(r, -5, 5));
  for (let i = 0; i < 50; i++) {
    const u = poli();
    const v = poli();
    const prodotto = D.derivataProdotto(u, v);
    const comp = D.derivataComposta(u, v);
    for (const x of [-1.3, -0.4, 0.6, 1.1, 2]) {
      const dp = pendenza((t) => vale(u, t) * vale(v, t), x);
      assert.ok(vicino(vale(prodotto, x), dp, 1e-4 * (1 + Math.abs(dp))), 'prodotto');
      const dc = pendenza((t) => vale(u, vale(v, t)), x);
      assert.ok(vicino(vale(comp, x), dc, 1e-4 * (1 + Math.abs(dc))), 'catena');
      assert.ok(vicino(vale(D.componiPolinomi(u, v), x), vale(u, vale(v, x)), 1e-6 * (1 + Math.abs(vale(u, vale(v, x))))), 'composta');
      if (Math.abs(vale(v, x)) > 0.5) {
        const q = D.derivataQuoziente(u, v);
        const dq = pendenza((t) => vale(u, t) / vale(v, t), x);
        assert.ok(vicino(vale(q.num, x) / vale(q.den, x), dq, 1e-4 * (1 + Math.abs(dq))), 'quoziente');
      }
    }
  }
  // Somma, differenza e prodotto di polinomi di lunghezze diverse, valutati termine per termine.
  for (let i = 0; i < 60; i++) {
    const a = poli();
    const b = Array.from({ length: interoFra(r, 1, 6) }, () => interoFra(r, -5, 5));
    for (const x of [-2, -0.5, 1, 3]) {
      assert.ok(vicino(vale(D.piuPolinomi(a, b), x), vale(a, x) + vale(b, x), 1e-6), 'somma');
      assert.ok(vicino(vale(D.piuPolinomi(b, a), x), vale(a, x) + vale(b, x), 1e-6), 'somma rovesciata');
      assert.ok(vicino(vale(D.menoPolinomi(a, b), x), vale(a, x) - vale(b, x), 1e-6), 'differenza');
      assert.ok(vicino(vale(D.perPolinomi(a, b), x), vale(a, x) * vale(b, x), 1e-6 * (1 + Math.abs(vale(a, x) * vale(b, x)))), 'prodotto');
    }
  }
  assert.deepEqual(D.piuPolinomi([1, 2], [3, 0, 0]), [3, 1, 2]);
  // Gli esempi della lezione: (3x + 1)² ha derivata 18x + 6, che in 1 vale 24.
  assert.deepEqual(D.derivataComposta([1, 0, 0], [3, 1]), [18, 6]);
  assert.deepEqual(D.derivataProdotto([1, 0], [1, 0, 0]), [3, 0, 0]);
  assert.deepEqual(D.derivataQuoziente([1, 0, 0], [1, -1]), { num: [1, -2, 0], den: [1, -2, 1] });
  assert.throws(() => D.derivataQuoziente([1], [0]));
});

test('la retta tangente: tocca la curva e ha la pendenza giusta; il suo zero è il passo di Newton', () => {
  assert.deepEqual(D.tangente([1, 0, 0], 1), { m: 2, q: -1 });
  assert.deepEqual(D.tangente([1, -4, 5], 3), { m: 2, q: -4 });
  assert.deepEqual(D.tangente([1, 0, -2, 0], 1), { m: 1, q: -2 });
  assert.deepEqual(D.tangente([5, 0, 0], 2), { m: 20, q: -20 });
  const r = casuale(5);
  for (let i = 0; i < 40; i++) {
    const p = Array.from({ length: 4 }, () => interoFra(r, -4, 4));
    const a = interoFra(r, -3, 3);
    const t = D.tangente(p, a);
    assert.ok(vicino(t.m * a + t.q, vale(p, a), 1e-9));
    assert.ok(vicino(t.m, pendenza((x) => vale(p, x), a), 1e-5));
  }
  assert.equal(D.zeroDellaRetta({ m: 4, q: -6 }), 1.5);
  assert.throws(() => D.zeroDellaRetta({ m: 0, q: 1 }));
  const g = D.tangenteDi(Math.sin, Math.cos, 0);
  assert.deepEqual(g, { m: 1, q: 0 });
});

test('gli zeri dei polinomi: costruiti dalle radici, anche doppie e triple, e senza zeri reali', () => {
  const r = casuale(31);
  for (let i = 0; i < 80; i++) {
    const n = interoFra(r, 1, 5);
    const radici = Array.from({ length: n }, () => interoFra(r, -6, 6));
    const p = dalleRadici(radici, interoFra(r, 1, 3) * (r() < 0.5 ? -1 : 1));
    assert.deepEqual(D.zeriPolinomio(p), [...new Set(radici)].sort((a, b) => a - b), `radici ${radici}`);
  }
  assert.deepEqual(D.zeriPolinomio([1, 0, 1]), []);
  assert.deepEqual(D.zeriPolinomio([1, 0, 0, 0, 1]), []);
  const [a, b] = D.zeriPolinomio([1, 0, -2]);
  assert.ok(vicino(a, -Math.SQRT2, 1e-8) && vicino(b, Math.SQRT2, 1e-8));
  assert.deepEqual(D.zeriPolinomio([1, 0, -3, 2]), [-2, 1]);
  assert.throws(() => D.zeriPolinomio([0]));
});

test('crescenza, massimi, minimi e flessi: il segno di f′ e di f″ guardato nei punti vicini', () => {
  const casi = [[1, 0, -3, 0], [1, -6, 9, 1], [1, -3, 0, 0], [1, 0, -3, 2], [1, 0, -6, 0, 0], [-1, 0, 4, 0], [1, 0, 0, 0], [2, -3, -12, 5]];
  for (const p of casi) {
    const f = (x) => vale(p, x);
    for (const t of D.monotonia(p)) {
      const x = t.da === -Infinity ? t.a - 0.5 : t.a === Infinity ? t.da + 0.5 : (t.da + t.a) / 2;
      assert.equal(Math.sign(pendenza(f, x)), t.segno, `${p}: tratto ${t.da}..${t.a}`);
    }
    for (const s of D.stazionari(p)) {
      assert.ok(vicino(pendenza(f, s.x), 0, 1e-5), `${p}: f′(${s.x}) ≠ 0`);
      assert.ok(vicino(s.y, f(s.x), 1e-9));
      const [sx, dx] = [f(s.x - 0.01), f(s.x + 0.01)];
      if (s.tipo === 'massimo') assert.ok(sx < s.y && dx < s.y, `${p}: ${s.x} non è un massimo`);
      if (s.tipo === 'minimo') assert.ok(sx > s.y && dx > s.y, `${p}: ${s.x} non è un minimo`);
      if (s.tipo === 'flesso') assert.ok((sx - s.y) * (dx - s.y) < 0, `${p}: ${s.x} non è un flesso orizzontale`);
    }
    for (const q of D.flessi(p)) {
      assert.ok(curvatura(f, q.x - 0.05) * curvatura(f, q.x + 0.05) < 0, `${p}: in ${q.x} f″ non cambia segno`);
      assert.ok(vicino(q.pendenza, pendenza(f, q.x), 1e-5));
    }
  }
  assert.deepEqual(D.stazionari([1, 0, -3, 0]), [{ x: -1, y: 2, tipo: 'massimo' }, { x: 1, y: -2, tipo: 'minimo' }]);
  assert.deepEqual(D.stazionari([1, 0, 0, 0]), [{ x: 0, y: 0, tipo: 'flesso' }]);
  assert.deepEqual(D.flessi([1, 0, -6, 0, 0]), [{ x: -1, y: -5, pendenza: 8 }, { x: 1, y: -5, pendenza: -8 }]);
  assert.deepEqual(D.flessi([1, 0, 0, 0, 0]), []);
  assert.deepEqual(D.concavita([1, -3, 0, 0]).map((t) => t.segno), [-1, 1]);
  assert.deepEqual(D.monotonia([7]), []);
});

test('massimi e minimi assoluti su un intervallo: rifatti con una griglia di diecimila punti', () => {
  const casi = [[[1, -6, 9, 1], 0, 4], [[1, 0, -3, 0], -2, 3], [[-1, 0, 4, 0], -3, 1], [[1, -2, 1], 0, 3], [[1, 0, -6, 0, 0], -1, 2.5]];
  for (const [p, a, b] of casi) {
    const e = D.estremiAssoluti(p, a, b);
    const v = Array.from({ length: 10001 }, (_, i) => vale(p, a + ((b - a) * i) / 10000));
    assert.ok(vicino(e.max, Math.max(...v), 1e-6), `${p}: massimo`);
    assert.ok(vicino(e.min, Math.min(...v), 1e-6), `${p}: minimo`);
  }
  assert.deepEqual(D.estremiAssoluti([1, -6, 9, 1], 0, 4), { max: 5, min: 1, doveMax: [1, 4], doveMin: [0, 3] });
  assert.throws(() => D.estremiAssoluti([1, 0], 2, 1));
});

test('Rolle e Lagrange: la tangente nel punto trovato è parallela alla secante', () => {
  assert.deepEqual(D.rolle([1, -4, 0], 0, 4), [2]);
  assert.deepEqual(D.rolle([5], 0, 4), [2]);
  assert.deepEqual(D.valorMedio([3, 1], 0, 4), { m: 3, c: [2] });
  assert.throws(() => D.rolle([1, 0, 0, 0], 0, 1));
  assert.deepEqual(D.valorMedio([1, 0, 0, 0], -1, 2), { m: 3, c: [1] });
  const r = casuale(41);
  for (let i = 0; i < 40; i++) {
    const p = Array.from({ length: 4 }, () => interoFra(r, -4, 4));
    const a = interoFra(r, -4, 0);
    const b = a + interoFra(r, 1, 4);
    const { m, c } = D.valorMedio(p, a, b);
    assert.ok(vicino(m, (vale(p, b) - vale(p, a)) / (b - a), 1e-9));
    assert.ok(c.length >= 1, `${p} su [${a}; ${b}]: nessun c`);
    for (const x of c) {
      assert.ok(x > a && x < b);
      assert.ok(vicino(pendenza((t) => vale(p, t), x), m, 1e-5));
    }
  }
});

test('de l’Hôpital: il rapporto delle derivate è il valore di f/g vicinissimo a x₀', () => {
  const casi = [
    [Math.log, (x) => 1 / x, (x) => x * x - 1, (x) => 2 * x, 1, 0.5],
    [Math.sin, Math.cos, (x) => x, () => 1, 0, 1],
    [(x) => Math.exp(x) - 1, Math.exp, (x) => x, () => 1, 0, 1],
    [(x) => 1 - Math.cos(x), Math.sin, (x) => x, () => 1, 0, 0],
    [(x) => x * x - 4, (x) => 2 * x, (x) => x - 2, () => 1, 2, 4],
  ];
  for (const [f, df, g, dg, x0, L] of casi) {
    assert.ok(vicino(D.hopital(f, df, g, dg, x0), L, 1e-9));
    assert.ok(vicino(f(x0 + 1e-6) / g(x0 + 1e-6), L, 1e-5));
    assert.ok(vicino(f(x0 - 1e-6) / g(x0 - 1e-6), L, 1e-5));
  }
  assert.throws(() => D.hopital((x) => x + 1, () => 1, (x) => x, () => 1, 0));
  assert.throws(() => D.hopital((x) => x * x, (x) => 2 * x, (x) => x * x, (x) => 2 * x, 0));
});

test('il metodo di Newton per √2: 2, 3/2, 17/12, 577/408, e l’errore si eleva al quadrato', () => {
  const xs = D.newton((x) => x * x - 2, (x) => 2 * x, 2, 4);
  const esatti = [2, 3 / 2, 17 / 12, 577 / 408, 665857 / 470832];
  xs.forEach((x, i) => assert.ok(vicino(x, esatti[i], 1e-15), `passo ${i}`));
  for (let i = 1; i < 4; i++) {
    const e0 = xs[i - 1] - Math.SQRT2;
    const e1 = xs[i] - Math.SQRT2;
    assert.ok(e1 > 0 && e1 <= e0 * e0, `passo ${i}: ${e1} non è ≤ ${e0 * e0}`);
  }
  // Ogni passo è lo zero della tangente nel punto precedente.
  for (let i = 0; i < 3; i++) {
    const t = D.tangenteDi((x) => x * x - 2, (x) => 2 * x, xs[i]);
    assert.ok(vicino(D.zeroDellaRetta(t), xs[i + 1], 1e-9));
  }
  assert.throws(() => D.newton((x) => x * x + 1, (x) => 2 * x, 0, 3));
  assert.throws(() => D.newton((x) => x, () => 1, 1, 0));
});

test('la scatola senza coperchio: x = L/6 e V = 2L³/27, come trova una ricerca fitta', () => {
  for (const L of [12, 30, 21, 1]) {
    const V = D.volumeScatola(L);
    const { x, V: vmax } = D.scatolaMigliore(L);
    assert.ok(vicino(x, L / 6, 1e-8));
    assert.ok(vicino(vmax, (2 * L ** 3) / 27, 1e-6 * L ** 3));
    let best = 0;
    let dove = 0;
    for (let i = 1; i < 60000; i++) {
      const t = (L / 2) * (i / 60000);
      if (V(t) > best) { best = V(t); dove = t; }
    }
    assert.ok(vicino(dove, L / 6, L / 1e4) && vicino(best, vmax, 1e-6 * L ** 3), `L = ${L}`);
  }
  assert.deepEqual(D.scatolaMigliore(12), { x: 2, V: 128 });
  assert.throws(() => D.scatolaMigliore(0));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette dal disegno
// ---------------------------------------------------------------------------

// Le costanti dei disegni sono quelle della lezione: se cambiassero, il disegno e
// l'attesa si sposterebbero insieme e il controllo non vedrebbe niente.
test('le costanti dei disegni sono quelle della lezione', () => {
  assert.deepEqual(FD.TANGENTE.q, [3, 2.5]);
  assert.deepEqual([FD.DEFINIZIONE.a, FD.DEFINIZIONE.h], [1, 2]);
  assert.deepEqual(FD.FUNZIONE.xs, [-2, -1, 0, 1, 2]);
  assert.deepEqual(FD.ELEMENTARI.xs, [0, Math.PI / 2, Math.PI]);
  assert.deepEqual(FD.PRODOTTO, { x0: 70, y0: 280, u: 210, v: 140, du: 64, dv: 44 });
  assert.equal(FD.SCATOLA.L, 12);
  assert.deepEqual(FD.MONOTONIA.f, [1, 0, -3, 0]);
});

function adatta(coppie) {
  const n = coppie.length;
  const mx = somma(coppie.map((c) => c[0])) / n;
  const my = somma(coppie.map((c) => c[1])) / n;
  const b = somma(coppie.map((c) => (c[0] - mx) * (c[1] - my))) / somma(coppie.map((c) => (c[0] - mx) ** 2));
  return { a: my - b * mx, b };
}
// La scala di un riquadro: gli assi sono le frecce senza tinta spesse 2 (dentro
// la fascia verticale [y0; y1] e orizzontale [x0; x1] del riquadro), i numeri
// dell'asse x stanno 16 sotto l'asse e quelli dell'asse y 7 a sinistra, 4 più
// in basso. Si possono aggiungere coppie (valore, pixel) lette altrove.
function scala(nome, op = {}) {
  const { y0 = -Infinity, y1 = Infinity, x0 = -Infinity, x1 = Infinity, piuX = [], piuY = [], salta = [] } = op;
  const dentro = (p) => p.y >= y0 && p.y <= y1 && p.x >= x0 && p.x <= x1;
  const g = grezze(nome);
  const assi = g.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2 && dentro(q.da));
  const oriz = assi.filter((q) => q.da.y === q.a.y);
  const vert = assi.filter((q) => q.da.x === q.a.x);
  assert.ok(oriz.length === 1 && vert.length === 1, `${nome}: gli assi del riquadro non sono due`);
  const Ya = oriz[0].da.y;
  const Xa = vert[0].da.x;
  const num = testi(nome).filter((q) => q.corpo === 11 && /^−?\d+(,\d+)?$/.test(q.testo) && dentro(q.p) && !salta.includes(q.testo));
  const cx = [[0, Xa], ...num.filter((q) => vicino(q.p.y, Ya + 16, 0.06) && q.ancora === 'mezzo').map((q) => [numeroDi(q.testo), q.p.x]), ...piuX];
  const cy = [[0, Ya], ...num.filter((q) => vicino(q.p.x, Xa - 7, 0.06) && q.ancora === 'fine').map((q) => [numeroDi(q.testo), q.p.y - 4]), ...piuY];
  assert.ok(cx.length >= 3 && cy.length >= 2, `${nome}: pochi numeri sugli assi`);
  const sx = adatta(cx);
  const sy = adatta(cy);
  for (const [v, p] of cx) assert.ok(vicino(sx.a + sx.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  for (const [v, p] of cy) assert.ok(vicino(sy.a + sy.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  return { X: (x) => sx.a + sx.b * x, Y: (y) => sy.a + sy.b * y, x: (X) => (X - sx.a) / sx.b, y: (Y) => (Y - sy.a) / sy.b, Xa, Ya };
}
const cerchi = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && (q.riempi === tinta || (!q.riempi && q.bordo === tinta)));
const curve = (nome, tinta) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === tinta && !q.tratteggio && q.punti.length > 2);
// Le linee dritte di una tinta: segmenti (« linea ») e rette (poligonali di due punti).
const dritte = (nome, tinta, tratteggio = false) => grezze(nome)
  .filter((q) => (q.t === 'linea' && q.tinta === tinta) || (q.t === 'poly' && q.bordo === tinta && q.punti.length === 2))
  .filter((q) => !!q.tratteggio === tratteggio)
  .map((q) => (q.t === 'linea' ? [q.da, q.a] : q.punti));

function sulGrafico(s, f, P) {
  let best = Infinity;
  for (let dx = -1; dx <= 1; dx += 0.05) {
    const y = f(s.x(P.x + dx));
    if (Number.isFinite(y)) best = Math.min(best, Math.hypot(dx, s.Y(y) - P.y));
  }
  return best <= 1;
}
function controllaCurva(nome, s, f, tinta = 'blu', almeno = 30, dentro = () => true) {
  const cs = curve(nome, tinta).filter((c) => c.punti.every(dentro));
  assert.ok(cs.length > 0, `${nome}: nessuna curva ${tinta}`);
  let n = 0;
  for (const c of cs) for (const P of c.punti) {
    assert.ok(sulGrafico(s, f, P), `${nome}: (${P.x}; ${P.y}) non sta sul grafico ${tinta}`);
    n++;
  }
  assert.ok(n >= almeno, `${nome}: curva ${tinta} troppo corta`);
  return cs;
}
// La retta letta da un segmento del disegno: pendenza e valore in 0, in coordinate.
function rettaLetta(s, [P, Q]) {
  const [x1, y1, x2, y2] = [s.x(P.x), s.y(P.y), s.x(Q.x), s.y(Q.y)];
  const m = (y2 - y1) / (x2 - x1);
  return { m, q: y1 - m * x1 };
}
const stessaRetta = (r, m, q, t = 0.03) => vicino(r.m, m, t) && vicino(r.q, q, t * 3);
// Un punto del disegno, in coordinate.
const inCoordinate = (s, c) => [s.x(c.c.x), s.y(c.c.y)];
const vicinoA = (s, c, x, y, t = 0.02) => { const [a, b] = inCoordinate(s, c); return vicino(a, x, t) && vicino(b, y, t); };
function haPunto(nome, s, tinta, x, y, t = 0.02) {
  assert.ok(cerchi(nome, tinta).some((c) => vicinoA(s, c, x, y, t)), `${nome}: manca il punto ${tinta} (${x}; ${y})`);
}
const testo = (nome, t) => testi(nome).find((q) => q.testo === t);

test('dalla secante alla tangente: y = x², le secanti per P e Q₁, Q₂ e la tangente di pendenza 2', () => {
  const nome = 'mat-de-tangente';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x * x);
  const { a, q } = FD.TANGENTE;
  assert.deepEqual(q, [3, 2.5]);
  const verdi = dritte(nome, 'verde').map((l) => rettaLetta(s, l));
  for (const b of q) {
    const m = (b * b - a * a) / (b - a);
    assert.ok(verdi.some((r) => stessaRetta(r, m, a * a - m * a)), `secante verso ${b}`);
    haPunto(nome, s, 'verde', b, b * b);
  }
  const [rossa] = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(rossa, 2 * a, -a * a));
  haPunto(nome, s, 'rosso', 1, 1);
  // Le pendenze scritte nella legenda sono quelle delle rette disegnate.
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.pq1'], lang).slice(-1), [4]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.pq2'], lang).slice(-1), [3.5]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.tangenteP'], lang), [2]);
  }
});

test('la velocità: s = 5t², la secante da A(1; 5) a B(3; 45) parallela alla tangente in P(2; 20)', () => {
  const nome = 'mat-de-velocita';
  const s = scala(nome);
  controllaCurva(nome, s, (t) => 5 * t * t);
  const [verde] = dritte(nome, 'verde').map((l) => rettaLetta(s, l));
  const [rossa] = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(verde, 20, -15, 0.1) && stessaRetta(rossa, 20, -20, 0.1));
  haPunto(nome, s, 'verde', 1, 5, 0.1);
  haPunto(nome, s, 'verde', 3, 45, 0.1);
  haPunto(nome, s, 'rosso', 2, 20, 0.1);
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.vMedia'], lang), [(45 - 5) / (3 - 1)]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.vIstante'], lang), [2, 10 * 2]);
  }
});

test('la definizione: P e Q sulla curva, il triangolo con base h e altezza Δy, la secante e la tangente', () => {
  const nome = 'mat-de-definizione';
  const { a, h } = FD.DEFINIZIONE;
  const f = (x) => x * x / 2 + 1;
  // Qui gli assi non hanno numeri: la scala viene dai punti P e Q e dall'incrocio degli assi.
  const g = grezze(nome);
  const P = cerchi(nome, 'rosso')[0].c;
  const Q = cerchi(nome, 'verde')[0].c;
  const asse = g.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const Ya = asse.find((q) => q.da.y === q.a.y).da.y;
  const Xa = asse.find((q) => q.da.x === q.a.x).da.x;
  const sx = adatta([[0, Xa], [a, P.x], [a + h, Q.x]]);
  const sy = adatta([[0, Ya], [f(a), P.y], [f(a + h), Q.y]]);
  const s = { X: (x) => sx.a + sx.b * x, Y: (y) => sy.a + sy.b * y, x: (X) => (X - sx.a) / sx.b, y: (Y) => (Y - sy.a) / sy.b };
  for (const [v, p] of [[0, Xa], [a, P.x], [a + h, Q.x]]) assert.ok(vicino(s.X(v), p, 0.11));
  for (const [v, p] of [[0, Ya], [f(a), P.y], [f(a + h), Q.y]]) assert.ok(vicino(s.Y(v), p, 0.11));
  controllaCurva(nome, s, f);
  const base = dritte(nome, 'base').map(([u, v]) => [s.x(u.x), s.y(u.y), s.x(v.x), s.y(v.y)]);
  assert.ok(base.some(([x1, y1, x2, y2]) => vicino(x1, a, 0.02) && vicino(x2, a + h, 0.02) && vicino(y1, f(a), 0.02) && vicino(y2, f(a), 0.02)), 'la base h');
  assert.ok(base.some(([x1, y1, x2, y2]) => vicino(x1, a + h, 0.02) && vicino(x2, a + h, 0.02) && vicino(y1, f(a), 0.02) && vicino(y2, f(a + h), 0.02)), 'l’altezza Δy');
  const [verde] = dritte(nome, 'verde').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(verde, (f(a + h) - f(a)) / h, f(a) - a * (f(a + h) - f(a)) / h));
  const [rossa] = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(rossa, a, f(a) - a * a));
  assert.ok(vicino(testo(nome, 'a').p.x, P.x, 0.11) && vicino(testo(nome, 'a + h').p.x, Q.x, 0.11));
  assert.ok(vicino(testo(nome, 'f(a)').p.y, P.y, 0.11) && vicino(testo(nome, 'f(a + h)').p.y, Q.y, 0.11));
});

test('i punti angolosi di |x² − 1|: in ±1 le due semitangenti hanno pendenze diverse, −2 e 2', () => {
  const nome = 'mat-de-derivabile';
  const s = scala(nome);
  const f = (x) => Math.abs(x * x - 1);
  controllaCurva(nome, s, f);
  for (const c of [-1, 1]) haPunto(nome, s, 'rosso', c, 0);
  const rosse = dritte(nome, 'rosso').map(([u, v]) => [[s.x(u.x), s.y(u.y)], [s.x(v.x), s.y(v.y)]]);
  assert.equal(rosse.length, 4);
  for (const c of [-1, 1]) {
    const qui = rosse.filter((l) => l.some(([x, y]) => vicino(x, c, 0.02) && vicino(y, 0, 0.02)));
    assert.equal(qui.length, 2, `semitangenti in ${c}`);
    for (const [[x1, y1], [x2, y2]] of qui) {
      const m = (y2 - y1) / (x2 - x1);
      const lato = (x1 + x2) / 2 < c ? -1 : 1;
      // La pendenza del ramo da quel lato, misurata sulla funzione.
      const vera = pendenza(f, c + lato * 1e-3, 1e-5);
      assert.ok(vicino(m, vera, 0.02), `in ${c}, lato ${lato}: ${m} invece di ${vera}`);
    }
  }
});

test('la funzione derivata: sopra le tangenti a x², sotto i punti (x; 2x) sulla retta verde, uno sotto l’altro', () => {
  const nome = 'mat-de-funzione';
  const { alto, xs } = FD.FUNZIONE;
  const su = scala(nome, { y1: alto });
  const giu = scala(nome, { y0: alto });
  controllaCurva(nome, su, (x) => x * x, 'blu', 30, (p) => p.y < alto);
  const [verde] = dritte(nome, 'verde').map((l) => rettaLetta(giu, l));
  assert.ok(stessaRetta(verde, 2, 0));
  const rossi = cerchi(nome, 'rosso');
  for (const x of xs) {
    const sopra = rossi.find((c) => c.c.y < alto && vicinoA(su, c, x, x * x));
    const sotto = rossi.find((c) => c.c.y > alto && vicinoA(giu, c, x, 2 * x));
    assert.ok(sopra && sotto, `x = ${x}`);
    assert.ok(vicino(sopra.c.x, sotto.c.x, 0.11), `x = ${x}: i due punti non sono uno sotto l’altro`);
    const tangente = dritte(nome, 'rosso').find(([u, v]) => u.y < alto && vicino((u.x + v.x) / 2, sopra.c.x, 0.2));
    assert.ok(tangente && vicino(rettaLetta(su, tangente).m, 2 * x, 0.03), `tangente in ${x}`);
  }
});

test('la regola del prodotto: quattro rettangoli che si toccano, ognuno con la sua scritta dentro', () => {
  const nome = 'mat-de-regole';
  const { x0, y0, u, v, du, dv } = FD.PRODOTTO;
  const rett = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa);
  const box = (q) => ({ x0: Math.min(...q.punti.map((p) => p.x)), x1: Math.max(...q.punti.map((p) => p.x)), y0: Math.min(...q.punti.map((p) => p.y)), y1: Math.max(...q.punti.map((p) => p.y)) });
  const attesi = {
    pieno: [x0, y0 - v, x0 + u, y0, 'u · v'],
    pienoVerde: [x0 + u, y0 - v, x0 + u + du, y0, 'Δu · v'],
    pienoRosso: [x0, y0 - v - dv, x0 + u, y0 - v, 'u · Δv'],
    pienoOcra: [x0 + u, y0 - v - dv, x0 + u + du, y0 - v, 'Δu·Δv'],
  };
  for (const [riempi, [a, b, c, d, t]] of Object.entries(attesi)) {
    const q = rett.find((r) => r.riempi === riempi);
    assert.deepEqual(box(q), { x0: a, x1: c, y0: b, y1: d }, riempi);
    const w = testo(nome, t);
    assert.ok(w.p.x > a && w.p.x < c && w.p.y > b && w.p.y < d, `« ${t} » fuori dal suo rettangolo`);
  }
  // Le aree: il rettangolo grande più le tre strisce fanno (u + Δu)(v + Δv).
  assert.equal(u * v + du * v + u * dv + du * dv, (u + du) * (v + dv));
  assert.ok(du * dv < Math.min(du * v, u * dv) / 2, 'l’angolino deve essere il pezzo più piccolo');
});

test('la catena: (3x + 1)² in x = 1 dà u = 4, y = 16 e dy/dx = 3 · 8 = 24, come la derivata numerica', () => {
  const nome = 'mat-de-catena';
  const tutti = testi(nome).map((q) => q.testo);
  const vera = pendenza((x) => (3 * x + 1) ** 2, 1);
  assert.ok(vicino(vera, 24, 1e-6));
  for (const t of ['x = 1', 'u = 3x + 1 = 4', 'y = u² = 16', 'du/dx = 3', 'dy/du = 2u = 8', 'dy/dx = 3 · 8 = 24', '· 3', '· 8', '· 24']) {
    assert.ok(tutti.includes(t), `manca « ${t} »`);
  }
  // Le frecce vanno da una scatola alla successiva, da sinistra a destra.
  const frecce = grezze(nome).filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 3);
  assert.ok(frecce.slice(0, 2).every((f) => f.a.x > f.da.x && f.da.y === f.a.y));
});

test('le derivate elementari: le tangenti a sin x in 0, π/2 e π hanno pendenza cos x, e i punti verdi stanno sul coseno', () => {
  const nome = 'mat-de-elementari';
  const nomi = { 'π/2': Math.PI / 2, π: Math.PI, '3π/2': (3 * Math.PI) / 2, '2π': 2 * Math.PI };
  const pi = testi(nome).filter((q) => q.testo in nomi);
  assert.equal(pi.length, 4);
  const Ya = grezze(nome).find((q) => q.t === 'freccia' && q.da.y === q.a.y).da.y;
  const s = scala(nome, { piuX: pi.map((q) => [nomi[q.testo], q.p.x]), salta: ['1'] });
  assert.ok(pi.every((q) => vicino(q.p.y, Ya + 28, 0.06)));
  // Il numero 1 dell'asse y sta 12 sopra la sua tacca.
  assert.ok(vicino(testo(nome, '1').p.y, s.Y(1) - 12, 0.11));
  controllaCurva(nome, s, Math.sin, 'blu');
  controllaCurva(nome, s, Math.cos, 'verde');
  const rosse = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  for (const x of FD.ELEMENTARI.xs) {
    assert.ok(rosse.some((r) => stessaRetta(r, Math.cos(x), Math.sin(x) - Math.cos(x) * x, 0.02)), `tangente in ${x}`);
    haPunto(nome, s, 'rosso', x, Math.sin(x));
    haPunto(nome, s, 'verde', x, Math.cos(x));
  }
});

test('la retta tangente: y = 2x − 4 in P(3; 2), il triangolo 1 e 2, il vertice V(2; 1) con la tangente orizzontale', () => {
  const nome = 'mat-de-retta-tangente';
  const s = scala(nome);
  const f = (x) => x * x - 4 * x + 5;
  controllaCurva(nome, s, f);
  const [rossa] = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(rossa, pendenza(f, 3), f(3) - 3 * pendenza(f, 3)));
  haPunto(nome, s, 'rosso', 3, 2);
  haPunto(nome, s, 'verde', 2, 1);
  const ocra = dritte(nome, 'ocra').map(([u, v]) => [s.x(u.x), s.y(u.y), s.x(v.x), s.y(v.y)]);
  assert.ok(ocra.some(([x1, y1, x2, y2]) => vicino(x2 - x1, 1, 0.02) && vicino(y1, y2, 0.02)), 'il passo 1');
  assert.ok(ocra.some(([x1, y1, x2, y2]) => vicino(x1, x2, 0.02) && vicino(y2 - y1, 2, 0.02) && vicino(x1, 4, 0.02)), 'la salita 2');
  const [verde] = dritte(nome, 'verde', true).map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(verde, 0, 1));
  assert.ok(testo(nome, 'y = 2x − 4') && testo(nome, 'y = 1'));
});

test('la verifica del capitolo 32: la tangente y = x − 2 in A(1; −1) ritaglia y = x³ − 2x in C(−2; −4)', () => {
  const nome = 'mat-de-verifica';
  const s = scala(nome);
  const f = (x) => x ** 3 - 2 * x;
  controllaCurva(nome, s, f);
  const [rossa] = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(rossa, 1, -2));
  haPunto(nome, s, 'rosso', 1, -1);
  haPunto(nome, s, 'verde', -2, -4);
  // C sta davvero sulla curva e sulla tangente.
  assert.equal(f(-2), -4);
  assert.equal(-2 - 2, -4);
});

test('la crescenza: y = x³ − 3x, e la tabella dei segni ha + − + con le frecce sotto i tratti giusti', () => {
  const nome = 'mat-sd-monotonia';
  const [, , rf] = FD.MONOTONIA.righe;
  const s = scala(nome, { y1: 230 });
  const f = (x) => x ** 3 - 3 * x;
  controllaCurva(nome, s, f, 'blu', 30, (p) => p.y < 230);
  haPunto(nome, s, 'rosso', -1, 2);
  haPunto(nome, s, 'verde', 1, -2);
  const segni = testi(nome).filter((q) => q.testo === '+' || q.testo === '−');
  assert.equal(segni.length, 3);
  for (const q of segni) {
    const x = s.x(q.p.x);
    assert.equal(q.testo === '+' ? 1 : -1, Math.sign(pendenza(f, x)), `segno in ${x}`);
    assert.equal(q.tinta, q.testo === '+' ? 'verde' : 'rosso');
  }
  const frecce = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta);
  assert.equal(frecce.length, 3);
  for (const fr of frecce) {
    const xm = s.x((fr.da.x + fr.a.x) / 2);
    const sale = fr.a.y < fr.da.y;
    assert.equal(sale, pendenza(f, xm) > 0, `freccia in ${xm}`);
    assert.ok(Math.abs((fr.da.y + fr.a.y) / 2 - rf) < 1);
  }
  for (const x of [-1, 1]) {
    const t = testi(nome).find((q) => q.testo === String(x).replace('-', '−') && q.corpo === 12);
    assert.ok(t && vicino(t.p.x, s.X(x), 0.11), `la colonna di ${x}`);
  }
});

test('massimi e minimi: (1; 5) e (3; 1), gli estremi A(0; 1) e B(4; 5) vuoti, e il 5 raggiunto due volte', () => {
  const nome = 'mat-sd-estremi';
  const s = scala(nome);
  const f = (x) => x ** 3 - 6 * x * x + 9 * x + 1;
  controllaCurva(nome, s, f);
  haPunto(nome, s, 'rosso', 1, 5);
  haPunto(nome, s, 'verde', 3, 1);
  const vuoti = cerchi(nome, 'blu').filter((c) => !c.riempi);
  assert.equal(vuoti.length, 2);
  assert.ok(vuoti.some((c) => vicinoA(s, c, 0, 1)) && vuoti.some((c) => vicinoA(s, c, 4, 5)));
  const tratteggio = dritte(nome, 'rosso', true).map(([u, v]) => [s.x(u.x), s.y(u.y), s.x(v.x), s.y(v.y)]);
  assert.ok(tratteggio.some(([x1, y1, x2, y2]) => vicino(x1, 1, 0.02) && vicino(x2, 4, 0.02) && vicino(y1, 5, 0.02) && vicino(y2, 5, 0.02)));
  assert.equal(f(1), f(4));
});

test('Lagrange: la secante da A(−1; −1) a B(2; 8) e la tangente in C(1; 1) hanno la stessa pendenza 3', () => {
  const nome = 'mat-sd-teoremi';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x ** 3);
  const [verde] = dritte(nome, 'verde').map((l) => rettaLetta(s, l));
  const [rossa] = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(verde, 3, 2) && stessaRetta(rossa, 3, -2));
  haPunto(nome, s, 'verde', -1, -1);
  haPunto(nome, s, 'verde', 2, 8);
  haPunto(nome, s, 'rosso', 1, 1);
  assert.ok(vicino(pendenza((x) => x ** 3, 1), (8 - -1) / (2 - -1), 1e-6));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.mAB'], lang), [3]);
});

test('la concavità di x⁴ − 6x²: verde dove f″ > 0, rosso dove f″ < 0, i flessi (±1; −5) con le loro tangenti', () => {
  const nome = 'mat-sd-concavita';
  const s = scala(nome);
  const f = (x) => x ** 4 - 6 * x * x;
  const ff = (x) => 12 * x * x - 12;
  for (const [tinta, segno] of [['verde', 1], ['rosso', -1]]) {
    for (const c of controllaCurva(nome, s, f, tinta, 20)) for (const P of c.punti) {
      assert.ok(ff(s.x(P.x)) * segno >= -0.2, `${tinta} in ${s.x(P.x)}`);
    }
  }
  for (const x of [-1, 1]) haPunto(nome, s, 'ocra', x, -5);
  const ocra = dritte(nome, 'ocra', true).map((l) => rettaLetta(s, l));
  assert.ok(ocra.some((r) => stessaRetta(r, 8, 3, 0.1)) && ocra.some((r) => stessaRetta(r, -8, 3, 0.1)));
});

test('lo studio di x³ − 3x²: massimo (0; 0), minimo (2; −4), flesso (1; −2), zero in 3', () => {
  const nome = 'mat-sd-studio';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x ** 3 - 3 * x * x);
  haPunto(nome, s, 'rosso', 0, 0);
  haPunto(nome, s, 'verde', 2, -4);
  haPunto(nome, s, 'ocra', 1, -2);
  haPunto(nome, s, 'blu', 3, 0);
});

test('la razionale x² / (x − 1): gli asintoti x = 1 e y = x + 1, massimo (0; 0) e minimo (2; 4)', () => {
  const nome = 'mat-sd-razionale';
  const s = scala(nome);
  const f = (x) => (x * x) / (x - 1);
  controllaCurva(nome, s, f);
  const [vert] = dritte(nome, 'rosso', true);
  assert.ok(vicino(s.x(vert[0].x), 1, 0.01) && vicino(s.x(vert[1].x), 1, 0.01));
  const [obliquo] = dritte(nome, 'verde', true).map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(obliquo, 1, 1));
  haPunto(nome, s, 'rosso', 0, 0);
  haPunto(nome, s, 'verde', 2, 4);
  // L'asintoto obliquo è il quoziente di x² diviso x − 1 (resto 1).
  for (const x of [50, 500, -500]) assert.ok(vicino(f(x) - (x + 1), 1 / (x - 1), 1e-9));
});

test('la scatola: i quattro quadrati d’angolo sono 2/12 del foglio, e V(x) ha il massimo in (2; 128)', () => {
  const nome = 'mat-sd-ottimizzazione';
  const { L, foglio, destra } = FD.SCATOLA;
  const rett = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa);
  const lato = (q) => Math.max(...q.punti.map((p) => p.x)) - Math.min(...q.punti.map((p) => p.x));
  const angoli = rett.filter((q) => q.riempi === 'pienoRosso');
  assert.equal(angoli.length, 4);
  for (const q of angoli) assert.ok(vicino(lato(q) / foglio.lato, 2 / L, 1e-3));
  const s = scala(nome, { x0: destra });
  controllaCurva(nome, s, (x) => x * (L - 2 * x) ** 2, 'blu', 30, (p) => p.x > destra);
  haPunto(nome, s, 'rosso', 2, 128, 0.5);
  assert.ok(testo(nome, 'V(2) = 128'));
});

test('de l’Hôpital: ln x e x² − 1 per (1; 0), le tangenti tratteggiate di pendenza 1 e 2', () => {
  const nome = 'mat-sd-hopital';
  const s = scala(nome);
  controllaCurva(nome, s, Math.log, 'blu');
  controllaCurva(nome, s, (x) => x * x - 1, 'verde');
  const [blu] = dritte(nome, 'blu', true).map((l) => rettaLetta(s, l));
  const [verde] = dritte(nome, 'verde', true).map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(blu, pendenza(Math.log, 1), -1) && stessaRetta(verde, pendenza((x) => x * x - 1, 1), -2));
  haPunto(nome, s, 'rosso', 1, 0);
  assert.ok(testo(nome, 'f′(1) = 1') && testo(nome, 'g′(1) = 2'));
});

test('Newton: da x₀ = 2 la tangente porta a 1,5 e poi a 17/12; le scritte x₀ e x₁ sono sotto i loro punti', () => {
  const nome = 'mat-sd-newton';
  const x0 = testo(nome, 'x₀');
  const s = scala(nome, { piuX: [[2, x0.p.x]] });
  controllaCurva(nome, s, (x) => x * x - 2);
  const passi = [2, 1.5, 17 / 12];
  const rosse = dritte(nome, 'rosso').map(([u, v]) => [s.x(u.x), s.y(u.y), s.x(v.x), s.y(v.y)]);
  for (let i = 0; i < 2; i++) {
    const x = passi[i];
    assert.ok(rosse.some(([x1, y1, x2, y2]) => vicino(x1, x, 0.01) && vicino(y1, x * x - 2, 0.02) && vicino(x2, passi[i + 1], 0.01) && vicino(y2, 0, 0.02)), `passo ${i}`);
    haPunto(nome, s, 'rosso', x, x * x - 2, 0.02);
  }
  assert.ok(vicino(testo(nome, 'x₁').p.x, s.X(1.5), 0.11));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.de.radice2'], lang), [2, 1.41421]);
  assert.ok(vicino(Math.SQRT2, 1.41421, 1e-5));
});

test('la verifica del capitolo 33: x³ − 3x + 2 con zeri −2 e 1, massimo (−1; 4), flesso (0; 2), minimo (1; 0)', () => {
  const nome = 'mat-sd-verifica';
  const s = scala(nome);
  const f = (x) => x ** 3 - 3 * x + 2;
  controllaCurva(nome, s, f);
  haPunto(nome, s, 'blu', -2, 0);
  haPunto(nome, s, 'rosso', -1, 4);
  haPunto(nome, s, 'ocra', 0, 2);
  haPunto(nome, s, 'verde', 1, 0);
  for (const x of [-3, -1.5, 0, 0.5, 2]) assert.ok(vicino(f(x), (x - 1) ** 2 * (x + 2), 1e-9));
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 32 chiavi, gli stessi numeri nelle quattro lingue, i termini delle scuole', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.de.'));
  assert.equal(chiavi.length, 32);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.equal(DICT.de['mat.de.massimo'], 'Hochpunkt');
  assert.equal(DICT.de['mat.de.minimo'], 'Tiefpunkt');
  assert.equal(DICT.de['mat.de.flesso'], 'Wendepunkt');
  assert.equal(DICT.de['mat.de.angoloso'], 'Knickstelle');
  assert.equal(DICT.fr['mat.de.flesso'], 'point d’inflexion');
  assert.ok(DICT.de['mat.de.teoremiDid'].includes('Mittelwertsatz'));
  assert.ok(DICT.fr['mat.de.teoremiDid'].includes('accroissements finis'));
  assert.ok(DICT.en['mat.de.teoremiDid'].includes('mean value theorem'));
  assert.ok(DICT.it['mat.de.teoremiDid'].includes('Lagrange'));
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

const NOMI_ASSI = new Set(['x', 'y', 't (s)', 's (m)', 'V']);
const nomeAsse = (q) => q.t === 'testo' && q.corsivo === true && NOMI_ASSI.has(q.testo) && q.corpo === 13;
function senza(nome, togli) {
  const out = [];
  for (const q of grezze(nome)) for (const e of F.espandi([q])) out.push(togli(e) ? { t: 'nulla' } : e);
  return out;
}
const puntino = (e) => e.t === 'cerchio' && e.r <= 6 && e.riempi && e.riempi !== 'sfondo';

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, una freccia o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => nomeAsse(e) || puntino(e)), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'mat-de-catena', 'mat-de-definizione', 'mat-de-derivabile', 'mat-de-elementari', 'mat-de-funzione', 'mat-de-regole',
    'mat-de-retta-tangente', 'mat-de-tangente', 'mat-de-velocita', 'mat-de-verifica',
    'mat-sd-concavita', 'mat-sd-estremi', 'mat-sd-hopital', 'mat-sd-monotonia', 'mat-sd-newton', 'mat-sd-ottimizzazione',
    'mat-sd-razionale', 'mat-sd-studio', 'mat-sd-teoremi', 'mat-sd-verifica',
  ]);
});
