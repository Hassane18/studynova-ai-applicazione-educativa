// I controlli del 4º anno di liceo: l'integrale e le sue applicazioni.
//
// Primo: gli attrezzi (integrali.ts), rifatti per un'altra strada. Le somme di
// rettangoli si confrontano con le formule chiuse delle somme dei quadrati; le
// primitive si controllano derivandole; gli integrali esatti con la regola di
// Simpson e con somme di Riemann fittissime; le aree e i volumi con somme di
// strisce e di dischi; le lunghezze d'arco con spezzate sempre più fini.
// Secondo: ogni figura, riletta dal disegno. La scala viene dai numeri sugli
// assi; ogni zona colorata viene riportata in coordinate e la sua area,
// misurata con la formula dell'agrimensore (Gauss), deve dare l'integrale della
// lezione, rifatto qui.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const I = require(path.join(dir, 'geometry', 'integrali.js'));
const FI = require(path.join(dir, 'geometry', 'figureIntegrali.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(in|ap)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const testo = (nome, t) => testi(nome).find((q) => q.testo === t);
const numeroDi = (s) => Number(s.replace('−', '-').replace(',', '.'));
const somma = (l) => l.reduce((s, t) => s + t, 0);

function casuale(seme) {
  let s = seme >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const interoFra = (r, a, b) => a + Math.floor(r() * (b - a + 1));
// Il valore di un polinomio sommando a_k · x^k termine per termine.
function vale(p, x) {
  const n = p.length - 1;
  return somma(p.map((c, i) => c * x ** (n - i)));
}
const pendenza = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);
// Una somma di Riemann fittissima con i punti medi, scritta qui da capo.
function fitta(f, a, b, n = 200000) {
  const h = (b - a) / n;
  let s = 0;
  for (let k = 0; k < n; k++) s += f(a + (k + 0.5) * h);
  return s * h;
}
const quadrati = (n) => (n * (n + 1) * (2 * n + 1)) / 6; // 1² + 2² + … + n²

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('le somme di rettangoli per x² su [0; 2]: uguali alle formule chiuse, e si avvicinano a 8/3', () => {
  const q = (x) => x * x;
  for (const n of [1, 2, 4, 7, 10, 50]) {
    const h = 2 / n;
    assert.ok(vicino(I.sommaRiemann(q, 0, 2, n, 'sinistra'), h ** 3 * quadrati(n - 1), 1e-9), `sinistra ${n}`);
    assert.ok(vicino(I.sommaRiemann(q, 0, 2, n, 'destra'), h ** 3 * quadrati(n), 1e-9), `destra ${n}`);
    const d = I.sommeDarboux([1, 0, 0], 0, 2, n);
    assert.ok(vicino(d.inf, h ** 3 * quadrati(n - 1), 1e-9) && vicino(d.sup, h ** 3 * quadrati(n), 1e-9), `Darboux ${n}`);
    assert.ok(d.inf <= 8 / 3 && 8 / 3 <= d.sup);
  }
  assert.deepEqual(I.sommeDarboux([1, 0, 0], 0, 2, 4), { inf: 1.75, sup: 3.75 });
  // La differenza fra superiore e inferiore è (f(b) − f(a)) · h per una funzione crescente: 4 · 2/n.
  for (const n of [3, 8, 20]) {
    const d = I.sommeDarboux([1, 0, 0], 0, 2, n);
    assert.ok(vicino(d.sup - d.inf, 8 / n, 1e-9));
  }
  assert.ok(Math.abs(I.sommaRiemann(q, 0, 2, 2000, 'medio') - 8 / 3) < 1e-6);
  assert.throws(() => I.sommaRiemann(q, 0, 2, 0));
});

test('le somme inferiori e superiori di una funzione che sale e scende: il minimo e il massimo di ogni striscia', () => {
  const casi = [[[1, 0, 0], -1, 1, 2], [[-1, 0, 4], -2, 2, 4], [[1, 0, -3, 0], -2, 2, 5], [[1, -6, 9, 1], 0, 4, 3]];
  for (const [p, a, b, n] of casi) {
    const d = I.sommeDarboux(p, a, b, n);
    const h = (b - a) / n;
    let inf = 0;
    let sup = 0;
    for (let k = 0; k < n; k++) {
      const v = Array.from({ length: 20001 }, (_, i) => vale(p, a + k * h + (h * i) / 20000));
      inf += Math.min(...v) * h;
      sup += Math.max(...v) * h;
    }
    assert.ok(vicino(d.inf, inf, 1e-6) && vicino(d.sup, sup, 1e-6), `${p} su [${a}; ${b}]`);
    assert.ok(d.inf <= I.integralePolinomio(p, a, b) + 1e-9 && I.integralePolinomio(p, a, b) <= d.sup + 1e-9);
  }
});

test('primitive e integrali esatti: la derivata della primitiva ridà il polinomio, e Simpson ridà l’integrale', () => {
  const r = casuale(17);
  for (let i = 0; i < 60; i++) {
    const p = Array.from({ length: interoFra(r, 1, 6) }, () => interoFra(r, -5, 5));
    assert.ok(I.controllaPrimitiva(I.primitivaPolinomio(p, 5), p), `${p}`);
    assert.ok(!I.controllaPrimitiva(I.primitivaPolinomio(p, 5), [...p.slice(0, -1), p[p.length - 1] + 1]), `${p} + 1`);
    const G = I.primitivaPolinomio(p, 3);
    for (const x of [-1.5, 0.3, 2]) assert.ok(vicino(pendenza((t) => vale(G, t), x), vale(p, x), 1e-4 * (1 + Math.abs(vale(p, x)))));
    const a = interoFra(r, -3, 1);
    const b = a + interoFra(r, 1, 3);
    const esatto = I.integralePolinomio(p, a, b);
    assert.ok(vicino(esatto, fitta((x) => vale(p, x), a, b), 1e-5 * (1 + Math.abs(esatto))), `∫ ${p} da ${a} a ${b}`);
    // Scambiare gli estremi cambia il segno; spezzare l'intervallo somma i pezzi.
    assert.ok(vicino(I.integralePolinomio(p, b, a), -esatto, 1e-6));
    const c = (a + b) / 2;
    assert.ok(vicino(I.integralePolinomio(p, a, c) + I.integralePolinomio(p, c, b), esatto, 1e-6));
  }
  assert.equal(I.integralePolinomio([1, 0, 0], 0, 2), 2.666666667);
  assert.equal(I.integralePolinomio([3, 0, 0], 1, 2), 7);
  assert.equal(I.integralePolinomio([-1, 0, 4], -2, 2), 10.666666667);
  assert.deepEqual(I.primitivaPolinomio([2, 0], 5), [1, 0, 5]);
  // Il controllo che la lezione insegna: derivare il risultato. La costante non conta.
  assert.ok(I.controllaPrimitiva([1, 0, 0], [2, 0]) && I.controllaPrimitiva([1, 0, 5], [2, 0]) && I.controllaPrimitiva([1, 0, 0, 0], [3, 0, 0]));
  assert.ok(!I.controllaPrimitiva([1, 0, 0], [3, 0]) && !I.controllaPrimitiva([1, 0, 0, 0], [1, 0, 0]) && !I.controllaPrimitiva([2, 0], [2, 0]));
});

test('la funzione integrale: vale 0 all’inizio e la sua derivata è la funzione di partenza', () => {
  const r = casuale(29);
  for (let i = 0; i < 30; i++) {
    const p = Array.from({ length: interoFra(r, 1, 5) }, () => interoFra(r, -4, 4));
    const a = interoFra(r, -2, 2);
    const G = I.funzioneIntegrale(p, a);
    assert.ok(vicino(vale(G, a), 0, 1e-9));
    for (const x of [a - 1, a + 0.5, a + 2]) {
      assert.ok(vicino(pendenza((t) => vale(G, t), x), vale(p, x), 1e-4 * (1 + Math.abs(vale(p, x)))));
      assert.ok(vicino(vale(G, x), fitta((t) => vale(p, t), a, x, 20000), 1e-5 * (1 + Math.abs(vale(G, x)))));
    }
  }
  assert.deepEqual(I.funzioneIntegrale([1, 1], 0), [0.5, 1, 0]);
});

test('aree fra curva e asse e fra due curve: rifatte con il valore assoluto e strisce fittissime', () => {
  const r = casuale(37);
  for (let i = 0; i < 25; i++) {
    const p = Array.from({ length: interoFra(r, 2, 4) }, () => interoFra(r, -4, 4));
    if (p.every((c) => c === 0)) continue;
    const area = I.areaFraCurvaEAsse(p, -2, 2);
    assert.ok(vicino(area, fitta((x) => Math.abs(vale(p, x)), -2, 2), 1e-4 * (1 + area)), `${p}`);
  }
  assert.equal(I.areaFraCurvaEAsse([1, 0], -1, 2), 2.5);
  const fc = I.areaFraCurve([1, 2], [1, 0, 0]);
  assert.deepEqual(fc.punti, [-1, 2]);
  assert.ok(vicino(fc.area, 4.5, 1e-9) && vicino(fitta((x) => x + 2 - x * x, -1, 2), 4.5, 1e-8));
  const v = I.areaFraCurve([2, 0], [1, 0, 0]);
  assert.deepEqual(v.punti, [0, 2]);
  assert.ok(vicino(v.area, 4 / 3, 1e-8));
  // Due curve che si incrociano tre volte: x³ e x, area 1/4 + 1/4.
  assert.ok(vicino(I.areaFraCurve([1, 0, 0, 0], [1, 0]).area, 0.5, 1e-8));
  assert.throws(() => I.areaFraCurve([1, 0, 1], [0]));
});

test('il valor medio: la media per la larghezza è l’integrale, e la funzione la raggiunge in c', () => {
  const casi = [[[1, 0, 0], 0, 3], [[3, 0, 0], 1, 2], [[1, 0, -3, 0], 0, 3], [[2, 1], -1, 4], [[5], 0, 2]];
  for (const [p, a, b] of casi) {
    const { m, c } = I.valoreMedio(p, a, b);
    assert.ok(vicino(m * (b - a), I.integralePolinomio(p, a, b), 1e-8));
    assert.ok(c.length >= 1);
    for (const x of c) assert.ok(x >= a && x <= b && vicino(vale(p, x), m, 1e-6), `${p}: c = ${x}`);
  }
  const { m, c } = I.valoreMedio([1, 0, 0], 0, 3);
  assert.equal(m, 3);
  assert.ok(vicino(c[0], Math.sqrt(3), 1e-8));
});

test('i volumi di rotazione: uguali alla somma di tanti dischi sottili; sfera, cono e il solido di √x', () => {
  const dischi = (r2, a, b, n = 100000) => Math.PI * fitta(r2, a, b, n);
  assert.ok(vicino(I.volumeDaRaggioQuadro([1, 0], 0, 4).suPi, 8, 1e-9));
  assert.ok(vicino(I.volumeDaRaggioQuadro([1, 0], 0, 4).V, dischi((x) => x, 0, 4), 1e-6));
  for (const R of [1, 3, 5]) {
    const s = I.volumeDaRaggioQuadro([-1, 0, R * R], -R, R);
    assert.ok(vicino(s.V, (4 / 3) * Math.PI * R ** 3, 1e-6), `sfera ${R}`);
  }
  // Il cono di raggio 2 e altezza 6: il raggio cresce come x/3.
  const cono = I.volumeRotazione([1 / 3, 0], 0, 6);
  assert.ok(vicino(cono.V, (Math.PI * 4 * 6) / 3, 1e-6));
  assert.ok(vicino(I.volumeRotazione([1, 0, 1], 0, 1).V, dischi((x) => (x * x + 1) ** 2, 0, 1), 1e-6));
});

test('trapezi, Simpson e lunghezze d’arco: esatti dove devono, e l’errore cala come previsto', () => {
  assert.ok(vicino(I.trapezi((x) => 3 * x - 1, 0, 5, 1), 32.5, 1e-12));
  assert.ok(vicino(I.simpson((x) => x ** 3 - 2 * x, -1, 3, 2), I.integralePolinomio([1, 0, -2, 0], -1, 3), 1e-9));
  assert.ok(vicino(I.simpson(Math.sin, 0, Math.PI), 2, 1e-9));
  const f = (x) => 1 / (1 + x * x);
  assert.ok(vicino(I.trapezi(f, 0, 1, 4), 0.25 * (0.5 + 16 / 17 + 0.8 + 0.64 + 0.25), 1e-12));
  assert.ok(vicino(4 * I.simpson(f, 0, 1), Math.PI, 1e-10));
  // Raddoppiando i trapezi l'errore si divide circa per 4.
  const e1 = Math.abs(I.trapezi(f, 0, 1, 10) - Math.PI / 4);
  const e2 = Math.abs(I.trapezi(f, 0, 1, 20) - Math.PI / 4);
  assert.ok(e1 / e2 > 3.5 && e1 / e2 < 4.5);
  // L'arco di una retta è la sua lunghezza; quello di (2/3)x^(3/2) fra 0 e 3 è 14/3.
  assert.ok(vicino(I.lunghezzaArco(() => 2, 0, 3), 3 * Math.sqrt(5), 1e-9));
  assert.ok(vicino(I.lunghezzaArco(Math.sqrt, 0, 3), 14 / 3, 1e-6));
  const g = (x) => (2 / 3) * x ** 1.5;
  let prima = 0;
  for (const n of [1, 3, 10, 100, 1000]) {
    const L = I.lunghezzaSpezzata(g, 0, 3, n);
    assert.ok(L >= prima - 1e-12 && L <= 14 / 3 + 1e-12, `spezzata ${n}`);
    prima = L;
  }
  assert.ok(vicino(prima, 14 / 3, 1e-5));
  assert.throws(() => I.simpson(f, 0, 1, 3));
  assert.throws(() => I.trapezi(f, 0, 1, 0));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette dal disegno
// ---------------------------------------------------------------------------

test('le costanti dei disegni sono quelle della lezione', () => {
  assert.deepEqual([FI.AREA.a, FI.AREA.b, FI.AREA.n], [0, 2, 4]);
  assert.deepEqual(FI.PRIMITIVA.costanti, [-2, -1, 0, 1, 2]);
  assert.deepEqual([FI.FONDAMENTALE.a, FI.FONDAMENTALE.x], [0, 2]);
  assert.deepEqual([FI.TRAPEZI.a, FI.TRAPEZI.b, FI.TRAPEZI.n], [0, 1, 4]);
  assert.deepEqual(FI.VOLUMI.dischi, [0.5, 1.5, 2.5, 3.5, 4]);
  assert.deepEqual([FI.SFERA.r, FI.SFERA.x], [3, 1]);
  assert.deepEqual([FI.LAVORO.k, FI.LAVORO.x], [3, 20]);
  assert.deepEqual([FI.ARCO.a, FI.ARCO.b, FI.ARCO.n], [0, 3, 3]);
});

function adatta(coppie) {
  const n = coppie.length;
  const mx = somma(coppie.map((c) => c[0])) / n;
  const my = somma(coppie.map((c) => c[1])) / n;
  const b = somma(coppie.map((c) => (c[0] - mx) * (c[1] - my))) / somma(coppie.map((c) => (c[0] - mx) ** 2));
  return { a: my - b * mx, b };
}
// La scala di un riquadro, dai numeri sugli assi (16 sotto l'asse x, 7 a
// sinistra dell'asse y e 4 più in basso); si possono aggiungere coppie lette altrove.
function scala(nome, op = {}) {
  const { y0 = -Infinity, y1 = Infinity, x0 = -Infinity, x1 = Infinity, piuX = [], piuY = [], salta = [] } = op;
  const dentro = (p) => p.y >= y0 && p.y <= y1 && p.x >= x0 && p.x <= x1;
  const assi = grezze(nome).filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2 && dentro(q.da));
  const oriz = assi.filter((q) => q.da.y === q.a.y);
  const vert = assi.filter((q) => q.da.x === q.a.x);
  assert.ok(oriz.length === 1 && vert.length === 1, `${nome}: gli assi del riquadro non sono due`);
  const Ya = oriz[0].da.y;
  const Xa = vert[0].da.x;
  const num = testi(nome).filter((q) => q.corpo === 11 && /^−?\d+(,\d+)?$/.test(q.testo) && dentro(q.p) && !salta.includes(q.testo));
  const cx = [[0, Xa], ...num.filter((q) => vicino(q.p.y, Ya + 16, 0.06) && q.ancora === 'mezzo').map((q) => [numeroDi(q.testo), q.p.x]), ...piuX];
  const cy = [[0, Ya], ...num.filter((q) => vicino(q.p.x, Xa - 7, 0.06) && q.ancora === 'fine').map((q) => [numeroDi(q.testo), q.p.y - 4]), ...piuY];
  assert.ok(cx.length >= 2 && cy.length >= 2, `${nome}: pochi numeri sugli assi`);
  const sx = adatta(cx);
  const sy = adatta(cy);
  for (const [v, p] of cx) assert.ok(vicino(sx.a + sx.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  for (const [v, p] of cy) assert.ok(vicino(sy.a + sy.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  return { X: (x) => sx.a + sx.b * x, Y: (y) => sy.a + sy.b * y, x: (X) => (X - sx.a) / sx.b, y: (Y) => (Y - sy.a) / sy.b, Xa, Ya };
}
const cerchi = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && (q.riempi === tinta || (!q.riempi && q.bordo === tinta)));
const curve = (nome, tinta) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === tinta && !q.tratteggio && q.punti.length > 2);
const dritte = (nome, tinta, tratteggio = false) => grezze(nome)
  .filter((q) => (q.t === 'linea' && q.tinta === tinta) || (q.t === 'poly' && q.chiusa === false && q.bordo === tinta && q.punti.length === 2))
  .filter((q) => !!q.tratteggio === tratteggio)
  .map((q) => (q.t === 'linea' ? [q.da, q.a] : q.punti));
// Le zone colorate: poligoni chiusi con un riempimento chiaro (con o senza bordo).
const zone = (nome, riempi, dove = () => true) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.riempi === riempi && q.punti.every(dove));
// L'area di un poligono in coordinate, con la formula dell'agrimensore.
function areaIn(s, q) {
  const pts = q.punti.map((p) => [s.x(p.x), s.y(p.y)]);
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}
const box = (s, q) => {
  const xs = q.punti.map((p) => s.x(p.x));
  const ys = q.punti.map((p) => s.y(p.y));
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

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
function rettaLetta(s, [P, Q]) {
  const [x1, y1, x2, y2] = [s.x(P.x), s.y(P.y), s.x(Q.x), s.y(Q.y)];
  const m = (y2 - y1) / (x2 - x1);
  return { m, q: y1 - m * x1 };
}
const stessaRetta = (r, m, q, t = 0.03) => vicino(r.m, m, t) && vicino(r.q, q, t * 3);
const vicinoA = (s, c, x, y, t = 0.02) => vicino(s.x(c.c.x), x, t) && vicino(s.y(c.c.y), y, t);
function haPunto(nome, s, tinta, x, y, t = 0.02) {
  assert.ok(cerchi(nome, tinta).some((c) => vicinoA(s, c, x, y, t)), `${nome}: manca il punto ${tinta} (${x}; ${y})`);
}
// Una zona colorata della figura deve avere l'area attesa (scarto relativo ≤ 0,5 %).
function haZona(nome, s, riempi, area, dove) {
  const zs = zone(nome, riempi, dove);
  assert.ok(zs.length >= 1, `${nome}: nessuna zona ${riempi}`);
  const misurata = somma(zs.map((q) => areaIn(s, q)));
  assert.ok(Math.abs(misurata - area) <= 0.005 * area, `${nome}: zona ${riempi} di area ${misurata} invece di ${area}`);
  return zs;
}

test('il problema dell’area: i rettangoli rossi danno 3,75, i verdi 1,75, e stanno sopra e sotto y = x²', () => {
  const nome = 'mat-in-area';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x * x);
  const rossi = zone(nome, 'pienoRosso').map((q) => box(s, q)).sort((a, b) => a.x0 - b.x0);
  const verdi = zone(nome, 'pienoVerde').map((q) => box(s, q)).sort((a, b) => a.x0 - b.x0);
  assert.equal(rossi.length, 4);
  assert.equal(verdi.length, 3); // il primo rettangolo verde sarebbe alto 0
  rossi.forEach((r, k) => {
    assert.ok(vicino(r.x0, k / 2, 0.01) && vicino(r.x1, (k + 1) / 2, 0.01) && vicino(r.y0, 0, 0.01));
    assert.ok(vicino(r.y1, ((k + 1) / 2) ** 2, 0.02), `rosso ${k}: alto quanto la curva a destra`);
  });
  verdi.forEach((r, k) => assert.ok(vicino(r.y1, ((k + 1) / 2) ** 2, 0.02) && vicino(r.x0, (k + 1) / 2, 0.01), `verde ${k}`));
  const S = somma(rossi.map((r) => (r.x1 - r.x0) * r.y1));
  const s2 = somma(verdi.map((r) => (r.x1 - r.x0) * r.y1));
  assert.ok(vicino(S, 3.75, 0.03) && vicino(s2, 1.75, 0.03));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.sSup'], lang), [3.75]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.sInf'], lang), [1.75]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.vero'], lang), [8, 3, 2.67]);
  }
});

test('le somme che si stringono: per n = 1 … 10 i punti verdi e rossi sono le somme di x², la linea è 8/3', () => {
  const nome = 'mat-in-definito';
  const s = scala(nome);
  for (let n = 1; n <= 10; n++) {
    const h = 2 / n;
    haPunto(nome, s, 'verde', n, h ** 3 * quadrati(n - 1), 0.03);
    haPunto(nome, s, 'rosso', n, h ** 3 * quadrati(n), 0.03);
  }
  const [linea] = dritte(nome, 'blu', true).map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(linea, 0, 8 / 3));
});

test('l’area con il segno: il triangolo verde vale 2, il rosso 0,5, sotto e sopra la retta y = x', () => {
  const nome = 'mat-in-segno';
  const s = scala(nome);
  const [r] = dritte(nome, 'blu').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(r, 1, 0));
  haZona(nome, s, 'pienoVerde', 2);
  haZona(nome, s, 'pienoRosso', 0.5);
  const verde = box(s, zone(nome, 'pienoVerde')[0]);
  const rosso = box(s, zone(nome, 'pienoRosso')[0]);
  assert.ok(verde.y0 > -0.01 && rosso.y1 < 0.01, 'il verde sta sopra l’asse, il rosso sotto');
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.somma15'], lang), [2, -0.5, 1.5].map((v) => (v < 0 ? -v : v)));
});

test('le primitive: cinque curve x² + C con C = −2 … 2, e in x = 1 tutte le tangenti hanno pendenza 2', () => {
  const nome = 'mat-in-primitiva';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x * x, 'blu');
  const grigie = curve(nome, 'grigio');
  const C = grigie.map((c) => Math.round(somma(c.punti.map((P) => s.y(P.y) - s.x(P.x) ** 2)) / c.punti.length * 10) / 10).sort((a, b) => a - b);
  assert.deepEqual(C, [-2, -1, 1, 2]);
  for (const c of grigie) {
    const k = Math.round(somma(c.punti.map((P) => s.y(P.y) - s.x(P.x) ** 2)) / c.punti.length);
    for (const P of c.punti) assert.ok(sulGrafico(s, (x) => x * x + k, P));
  }
  const rosse = dritte(nome, 'rosso').map((l) => rettaLetta(s, l));
  assert.equal(rosse.length, 5);
  for (const c of [-2, -1, 0, 1, 2]) assert.ok(rosse.some((r) => stessaRetta(r, 2, c - 1)), `tangente con C = ${c}`);
});

test('il teorema fondamentale: l’area azzurra sotto t + 1 da 0 a 2 è 4, e F(x) = x²/2 + x passa per (2; 4)', () => {
  const nome = 'mat-in-fondamentale';
  const { alto } = FI.FONDAMENTALE;
  const su = scala(nome, { y1: alto });
  const giu = scala(nome, { y0: alto });
  controllaCurva(nome, su, (t) => t + 1, 'blu', 2, (p) => p.y < alto);
  haZona(nome, su, 'pieno', 4, (p) => p.y < alto);
  controllaCurva(nome, giu, (x) => x * x / 2 + x, 'verde', 30, (p) => p.y > alto);
  haPunto(nome, giu, 'rosso', 2, 4);
  // L'area della zona fino a x, per un altro x, è il valore di F: lo si rifà a mano.
  for (const x of [0.5, 1, 3]) assert.ok(vicino(x * x / 2 + x, fitta((t) => t + 1, 0, x, 1000), 1e-9));
});

test('calcolare con le primitive: l’area sotto 3x² fra 1 e 2 è 7', () => {
  const nome = 'mat-in-calcolo';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => 3 * x * x);
  const [z] = haZona(nome, s, 'pieno', 7);
  const b = box(s, z);
  assert.ok(vicino(b.x0, 1, 0.01) && vicino(b.x1, 2, 0.01));
  assert.equal(2 ** 3 - 1 ** 3, 7);
});

test('gli integrali immediati: l’area sotto 1/x fra 1 ed e vale 1, e la e sta sotto la sua tacca', () => {
  const nome = 'mat-in-immediati';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => 1 / x);
  const [z] = haZona(nome, s, 'pieno', 1);
  const b = box(s, z);
  assert.ok(vicino(b.x0, 1, 0.01) && vicino(b.x1, Math.E, 0.01));
  assert.ok(vicino(s.x(testo(nome, 'e').p.x), Math.E, 0.01));
  assert.ok(vicino(fitta((x) => 1 / x, 1, Math.E), 1, 1e-9));
});

test('la sostituzione: le due aree, sotto x² · 2x e sotto u fra 0 e 1, valgono entrambe 1/2', () => {
  const nome = 'mat-in-sostituzione';
  const { destra } = FI.SOSTITUZIONE;
  const sx = scala(nome, { x1: destra });
  const dx = scala(nome, { x0: destra });
  controllaCurva(nome, sx, (x) => 2 * x ** 3, 'blu', 30, (p) => p.x < destra);
  haZona(nome, sx, 'pieno', 0.5, (p) => p.x < destra);
  haZona(nome, dx, 'pieno', 0.5, (p) => p.x > destra);
  const [r] = dritte(nome, 'verde').map((l) => rettaLetta(dx, l));
  assert.ok(stessaRetta(r, 1, 0));
});

test('i trapezi: quattro trapezi con i vertici sulla curva 1/(1 + x²), che insieme fanno 0,7828', () => {
  const nome = 'mat-in-trapezi';
  const s = scala(nome);
  const f = (x) => 1 / (1 + x * x);
  controllaCurva(nome, s, f);
  const tz = zone(nome, 'pienoVerde');
  assert.equal(tz.length, 4);
  for (const q of tz) for (const P of q.punti) {
    const [x, y] = [s.x(P.x), s.y(P.y)];
    assert.ok(vicino(y, 0, 0.01) || vicino(y, f(x), 0.01), `vertice (${x}; ${y})`);
  }
  // La somma dei quattro trapezi rifatta qui, senza l'attrezzo né il file delle figure.
  const T4 = 0.25 * (0.5 + 16 / 17 + 0.8 + 0.64 + 0.25);
  const T = somma(tz.map((q) => areaIn(s, q)));
  assert.ok(vicino(T, T4, 0.003));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.t4'], lang), [Math.round(T4 * 1e4) / 1e4]); // il ₄ di T₄ non è un numero
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.pi4'], lang), [4, Math.round((Math.PI / 4) * 1e4) / 1e4]);
  }
  assert.ok(vicino(FI.SOMME_LEZIONE.trapezi, T4, 1e-12));
});

test('la verifica del capitolo 34: l’area sotto 4 − x² è 32/3, i due terzi del rettangolo tratteggiato 4 × 4', () => {
  const nome = 'mat-in-verifica';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => 4 - x * x);
  haZona(nome, s, 'pieno', 32 / 3);
  const [rett] = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.bordo === 'rosso' && q.tratteggio);
  const r = areaIn(s, rett);
  assert.ok(vicino(r, 16, 0.05));
  assert.ok(vicino((32 / 3) / r, 2 / 3, 0.01));
});

test('area e integrale del seno: verde sopra l’asse fra 0 e π, rosso sotto fra π e 2π, 2 ciascuno', () => {
  const nome = 'mat-ap-segno';
  const nomi = { 'π/2': Math.PI / 2, π: Math.PI, '3π/2': (3 * Math.PI) / 2, '2π': 2 * Math.PI };
  const pi = testi(nome).filter((q) => q.testo in nomi);
  assert.equal(pi.length, 4);
  const s = scala(nome, { piuX: pi.map((q) => [nomi[q.testo], q.p.x]), salta: ['1'] });
  controllaCurva(nome, s, Math.sin);
  const [v] = haZona(nome, s, 'pienoVerde', 2);
  const [r] = haZona(nome, s, 'pienoRosso', 2);
  const bv = box(s, v);
  const br = box(s, r);
  assert.ok(vicino(bv.x0, 0, 0.01) && vicino(bv.x1, Math.PI, 0.01) && bv.y0 > -0.01);
  assert.ok(vicino(br.x0, Math.PI, 0.01) && vicino(br.x1, 2 * Math.PI, 0.01) && br.y1 < 0.01);
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.integrale0'], lang), [2, 2, 0]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.area4'], lang), [2, 2, 4]);
  }
});

test('l’area fra due curve: fra y = x + 2 e y = x² c’è 9/2, con i punti d’incontro (−1; 1) e (2; 4)', () => {
  const nome = 'mat-ap-fra-curve';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x * x);
  const [r] = dritte(nome, 'verde').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(r, 1, 2));
  haZona(nome, s, 'pieno', 4.5);
  haPunto(nome, s, 'rosso', -1, 1);
  haPunto(nome, s, 'rosso', 2, 4);
});

test('il solido di √x: i dischi hanno raggio √x, la sezione disegnata ha area 2 · ∫ √x = 32/3', () => {
  const nome = 'mat-ap-volumi';
  const s = scala(nome);
  controllaCurva(nome, s, Math.sqrt, 'blu', 30, (p) => p.y <= s.Ya + 0.01);
  controllaCurva(nome, s, (x) => -Math.sqrt(x), 'blu', 30, (p) => p.y >= s.Ya - 0.01);
  haZona(nome, s, 'pieno', 32 / 3);
  const ell = grezze(nome).filter((q) => q.t === 'ellisse');
  assert.equal(ell.length, FI.VOLUMI.dischi.length);
  for (const x of FI.VOLUMI.dischi) {
    const e = ell.find((q) => vicino(s.x(q.c.x), x, 0.01));
    assert.ok(e && vicino(s.y(q2(e)), Math.sqrt(x), 0.02), `disco in ${x}`);
  }
  function q2(e) { return e.c.y - e.ry; }
  assert.ok(vicino(I.volumeDaRaggioQuadro([1, 0], 0, 4).suPi, 8, 1e-9));
});

test('la sfera: la circonferenza di raggio 3, il disco in x = 1 con raggio √8 e il raggio verde lungo 3', () => {
  const nome = 'mat-ap-sfera';
  const g = grezze(nome);
  const assi = g.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const Ya = assi.find((q) => q.da.y === q.a.y).da.y;
  const Xa = assi.find((q) => q.da.x === q.a.x).da.x;
  const [disco] = g.filter((q) => q.t === 'ellisse');
  const k = disco.c.x - Xa; // il disco è in x = 1
  assert.ok(k > 0 && vicino(disco.c.y, Ya, 0.11));
  const s = { X: (x) => Xa + k * x, Y: (y) => Ya - k * y, x: (X) => (X - Xa) / k, y: (Y) => (Ya - Y) / k };
  for (const c of curve(nome, 'blu')) for (const P of c.punti) assert.ok(vicino(Math.hypot(s.x(P.x), s.y(P.y)), 3, 1 / k), `(${P.x}; ${P.y})`);
  assert.ok(vicino(disco.ry / k, Math.sqrt(8), 0.01));
  const [verde] = dritte(nome, 'verde');
  assert.ok(vicino(Math.hypot(s.x(verde[1].x) - s.x(verde[0].x), s.y(verde[1].y) - s.y(verde[0].y)), 3, 0.01));
  const [rossa] = dritte(nome, 'rosso');
  assert.ok(vicino(Math.abs(s.y(rossa[1].y) - s.y(rossa[0].y)), Math.sqrt(8), 0.01) && vicino(s.x(rossa[0].x), 1, 0.01));
  assert.ok(vicino(I.volumeDaRaggioQuadro([-1, 0, 9], -3, 3).suPi, 36, 1e-9));
});

test('il valor medio: l’area sotto x² fra 0 e 3 è 9, quanto il rettangolo tratteggiato alto 3; il punto in (√3; 3)', () => {
  const nome = 'mat-ap-media';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x * x);
  haZona(nome, s, 'pieno', 9);
  const [rett] = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.bordo === 'rosso' && q.tratteggio);
  const b = box(s, rett);
  assert.ok(vicino(b.y1, 3, 0.01) && vicino(b.x1 - b.x0, 3, 0.01) && vicino(areaIn(s, rett), 9, 0.05));
  haPunto(nome, s, 'rosso', Math.sqrt(3), 3);
  assert.ok(vicino(s.x(testo(nome, '√3').p.x), Math.sqrt(3), 0.01));
});

test('dalla velocità allo spazio: sotto v = 10t fra 0 e 3 s ci sono 45 m', () => {
  const nome = 'mat-ap-moto';
  const s = scala(nome);
  const [r] = dritte(nome, 'blu').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(r, 10, 0, 0.1));
  haZona(nome, s, 'pieno', 45);
  assert.ok(testo(nome, 's = 45 m'));
});

test('il lavoro della molla: sotto F = 3x fra 0 e 20 cm ci sono 600 N · cm, cioè 6 J', () => {
  const nome = 'mat-ap-lavoro';
  const s = scala(nome);
  const [r] = dritte(nome, 'blu').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(r, 3, 0, 0.05));
  haZona(nome, s, 'pieno', 600);
  assert.equal((600 / 100), 6); // 1 J = 1 N · m = 100 N · cm
});

test('la lunghezza dell’arco: la spezzata rossa unisce i punti in 0, 1, 2, 3 e misura circa 4,65', () => {
  const nome = 'mat-ap-arco';
  const s = scala(nome);
  const f = (x) => (2 / 3) * x ** 1.5;
  controllaCurva(nome, s, f);
  for (const x of [0, 1, 2, 3]) haPunto(nome, s, 'rosso', x, f(x), 0.03);
  const pezzi = dritte(nome, 'rosso', true);
  assert.equal(pezzi.length, 3);
  const L = somma(pezzi.map(([P, Q]) => Math.hypot(s.x(Q.x) - s.x(P.x), s.y(Q.y) - s.y(P.y))));
  // La spezzata rifatta qui: tre pezzi fra i punti della curva in 0, 1, 2, 3.
  const L3 = somma([0, 1, 2].map((k) => Math.hypot(1, f(k + 1) - f(k))));
  assert.ok(vicino(L, L3, 0.02) && vicino(FI.SOMME_LEZIONE.spezzata, L3, 1e-9));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.spezzata'], lang), [Math.round(L3 * 100) / 100]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.in.arcoL'], lang), [14, 3, Math.round((14 / 3) * 100) / 100]);
  }
});

test('dalla portata al volume: sotto Q = 12 − t²/3 fra 0 e 6 minuti ci sono 48 litri', () => {
  const nome = 'mat-ap-flusso';
  const s = scala(nome);
  controllaCurva(nome, s, (t) => 12 - (t * t) / 3);
  haZona(nome, s, 'pieno', 48);
  assert.ok(vicino(fitta((t) => 12 - (t * t) / 3, 0, 6), 48, 1e-8));
});

test('la verifica del capitolo 35: fra y = 2x e y = x² c’è un’area di 4/3', () => {
  const nome = 'mat-ap-verifica';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => x * x);
  const [r] = dritte(nome, 'verde').map((l) => rettaLetta(s, l));
  assert.ok(stessaRetta(r, 2, 0));
  haZona(nome, s, 'pieno', 4 / 3);
  haPunto(nome, s, 'rosso', 0, 0);
  haPunto(nome, s, 'rosso', 2, 4);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 34 chiavi, gli stessi numeri nelle quattro lingue, i termini delle scuole', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.in.'));
  assert.equal(chiavi.length, 34);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.ok(DICT.de['mat.in.sSup'].startsWith('Obersumme'));
  assert.ok(DICT.de['mat.in.sInf'].startsWith('Untersumme'));
  assert.ok(DICT.de['mat.in.spezzata'].startsWith('Streckenzug'));
  assert.ok(DICT.fr['mat.in.sSup'].startsWith('somme supérieure'));
  assert.ok(DICT.it['mat.in.verificaInDid'].includes('Archimede'));
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

const NOMI_ASSI = new Set(['x', 'y', 'n', 't', 'u', 'F', 'V', 't (s)', 'v (m/s)', 'x (cm)', 'F (N)', 't (min)', 'Q (L/min)']);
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
    'mat-ap-arco', 'mat-ap-flusso', 'mat-ap-fra-curve', 'mat-ap-lavoro', 'mat-ap-media', 'mat-ap-moto', 'mat-ap-segno',
    'mat-ap-sfera', 'mat-ap-verifica', 'mat-ap-volumi',
    'mat-in-area', 'mat-in-calcolo', 'mat-in-definito', 'mat-in-fondamentale', 'mat-in-immediati', 'mat-in-primitiva',
    'mat-in-segno', 'mat-in-sostituzione', 'mat-in-trapezi', 'mat-in-verifica',
  ]);
});
