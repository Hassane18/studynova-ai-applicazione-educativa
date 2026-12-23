// I controlli del 3º anno di liceo: successioni, serie, limiti e asintoti.
//
// Primo: gli attrezzi (analisi.ts), rifatti per un'altra strada: le somme si
// fanno addizionando un termine alla volta, le divisioni di polinomi si
// controllano rimoltiplicando, i limiti all'infinito si guardano calcolando la
// funzione molto lontano, i buchi e gli asintoti si riconoscono avvicinandosi.
// Secondo: ogni figura, riletta dal disegno. Nei piani cartesiani la scala si
// ricava dai numeri scritti sugli assi; poi ogni punto e ogni curva vengono
// riportati in coordinate e confrontati con la loro formula.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const N = require(path.join(dir, 'geometry', 'analisi.js'));
const FA = require(path.join(dir, 'geometry', 'figureAnalisi.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(su|li)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const numeroDi = (s) => Number(s.replace('−', '-').replace(',', '.'));

// ---------------------------------------------------------------------------
// Strade diverse
// ---------------------------------------------------------------------------

// Un generatore di numeri sempre uguale, per i casi a caso.
function casuale(seme) {
  let s = seme >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const interoFra = (r, a, b) => a + Math.floor(r() * (b - a + 1));

// La somma di una lista, un termine dopo l'altro.
const somma = (lista) => lista.reduce((s, t) => s + t, 0);

// Il prodotto di due polinomi (coefficienti dal grado più alto).
function per(a, b) {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; }));
  return out;
}
function piu(a, b) {
  const n = Math.max(a.length, b.length);
  const A2 = [...new Array(n - a.length).fill(0), ...a];
  const B2 = [...new Array(n - b.length).fill(0), ...b];
  return A2.map((x, i) => x + B2[i]);
}
const senzaZeri = (p) => { let i = 0; while (i < p.length - 1 && Math.abs(p[i]) < 1e-12) i++; return p.slice(i); };

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('termini, ricorrenza e Fibonacci: rifatti a mano e con la formula di Binet', () => {
  assert.deepEqual(N.primiTermini((n) => n * n, 6), [1, 4, 9, 16, 25, 36]);
  assert.deepEqual(N.primiTermini((n) => 1 / n, 4), [1, 0.5, 0.333333333, 0.25]);
  assert.deepEqual(N.ricorrenza(3, (a) => a + 4, 5), [3, 7, 11, 15, 19]);
  assert.deepEqual(N.ricorrenza(1, (a) => 2 * a, 6), [1, 2, 4, 8, 16, 32]);
  assert.deepEqual(N.ricorrenza(1, (a, n) => a * (n + 1), 5), [1, 2, 6, 24, 120]);
  const phi = (1 + Math.sqrt(5)) / 2;
  const fib = N.fibonacci(30);
  fib.forEach((v, i) => assert.equal(v, Math.round(phi ** (i + 1) / Math.sqrt(5)), `F${i + 1}`));
  for (let i = 2; i < fib.length; i++) assert.equal(fib[i], fib[i - 1] + fib[i - 2]);
  assert.deepEqual(N.fibonacci(1), [1]);
  assert.throws(() => N.primiTermini((n) => n, 0));
});

test('progressioni: ogni termine e ogni somma rifatti addizionando un passo alla volta', () => {
  const r = casuale(7);
  for (let k = 0; k < 200; k++) {
    const a1 = interoFra(r, -20, 20);
    const d = interoFra(r, -9, 9);
    const n = interoFra(r, 1, 40);
    const termini = [a1];
    while (termini.length < n) termini.push(termini[termini.length - 1] + d);
    assert.equal(N.aritmetica(a1, d, n), termini[n - 1]);
    assert.equal(N.sommaAritmetica(a1, d, n), somma(termini));
    if (n >= 2) assert.equal(N.ragioneAritmetica(termini), d);
    const q = [2, 3, -2, 0.5, -0.5, 1, -1][interoFra(r, 0, 6)];
    const g = [a1 || 1];
    while (g.length < Math.min(n, 15)) g.push(g[g.length - 1] * q);
    assert.ok(vicino(N.geometrica(g[0], q, g.length), g[g.length - 1], 1e-6));
    assert.ok(vicino(N.sommaGeometrica(g[0], q, g.length), somma(g), 1e-6));
    if (g.length >= 2) assert.equal(N.ragioneGeometrica(g), q);
  }
  assert.equal(N.sommaAritmetica(1, 1, 100), 5050);
  assert.equal(N.ragioneAritmetica([1, 2, 4]), null);
  assert.equal(N.ragioneGeometrica([1, 2, 3]), null);
  assert.equal(N.ragioneGeometrica([0, 0, 0]), null);
  // Una lista con uno zero non è una progressione geometrica, nemmeno di due termini.
  assert.equal(N.ragioneGeometrica([3, 0]), null);
  assert.equal(N.ragioneGeometrica([0, 5]), null);
  assert.equal(N.sommaGeometrica(5, 1, 7), 35);
});

test('monotonia: crescente, decrescente, costante o nessuna', () => {
  assert.equal(N.monotonia(N.primiTermini((n) => 2 - 1 / n, 20)), 'crescente');
  assert.equal(N.monotonia(N.primiTermini((n) => 1 / n, 20)), 'decrescente');
  assert.equal(N.monotonia([3, 3, 3]), 'costante');
  assert.equal(N.monotonia(N.primiTermini((n) => (-1) ** n / n, 10)), 'nessuna');
  assert.equal(N.monotonia([1, 2, 2, 5]), 'crescente');
});

test('l’indice da cui in poi: controllato con la definizione, termine per termine', () => {
  const casi = [
    [(n) => 1 / n, 0, 0.1], [(n) => 1 / n, 0, 0.03], [(n) => 1 + (-1) ** n / n, 1, 0.3], [(n) => 1 + (-1) ** n / n, 1, 0.1],
    [(n) => (n + 1) / n, 1, 0.05], [(n) => 2 - 1 / n, 2, 0.01], [(n) => 0.5 ** n, 0, 0.001],
  ];
  for (const [a, L, eps] of casi) {
    const M = N.indiceDaCui(a, L, eps);
    for (let n = M; n < M + 2000; n++) assert.ok(Math.abs(a(n) - L) < eps, `n = ${n}`);
    if (M > 1) assert.ok(!(Math.abs(a(M - 1) - L) < eps));
  }
  assert.equal(N.indiceDaCui((n) => 1 / n, 0, 0.1), 11);
  assert.equal(N.indiceDaCui((n) => 1 + (-1) ** n / n, 1, 0.3), 4);
  assert.throws(() => N.indiceDaCui((n) => n, 0, 0.1));
  assert.throws(() => N.indiceDaCui((n) => 1 / n, 0, 0));
});

test('le serie: somme parziali, serie geometrica, armonica e Basilea', () => {
  assert.deepEqual(N.sommeParziali([1, 2, 3, 4]), [1, 3, 6, 10]);
  for (const [a, q] of [[1, 0.5], [3, 0.25], [2, -0.5], [0.9, 0.1], [5, -0.8]]) {
    let s = 0;
    let t = a;
    for (let k = 0; k < 400; k++) { s += t; t *= q; }
    assert.ok(vicino(N.serieGeometrica(a, q), s, 1e-9), `${a}, ${q}`);
  }
  assert.equal(N.serieGeometrica(1, 1), null);
  assert.equal(N.serieGeometrica(1, -1), null);
  assert.equal(N.serieGeometrica(1, 2), null);
  assert.equal(N.serieGeometrica(0, 5), 0);
  let H = 0;
  for (let n = 1; n <= 200; n++) {
    H += 1 / n;
    assert.ok(vicino(N.armonica(n), H, 1e-12));
  }
  for (const K of [1, 2, 3, 4, 5, 6]) {
    const n = N.armonicaSupera(K);
    assert.ok(N.armonica(n) > K && (n === 1 || N.armonica(n - 1) <= K), `K = ${K}`);
  }
  assert.deepEqual([2, 3, 4, 5].map(N.armonicaSupera), [4, 11, 31, 83]);
  // Basilea: sempre sotto π²/6 e sotto 2 (Jakob Bernoulli), con un errore minore di 1/n.
  for (let n = 1; n <= 2000; n++) {
    const s = N.basilea(n);
    assert.ok(s < N.SOMMA_BASILEA && s < 2);
    assert.ok(N.SOMMA_BASILEA - s < 1 / n);
  }
  assert.ok(vicino(N.SOMMA_BASILEA, 1.6449340668, 1e-9));
});

test('i decimali periodici sono serie geometriche: la frazione ridotta rifà il decimale', () => {
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  for (const periodo of ['3', '9', '27', '142857', '12', '05', '1']) {
    const [p, q] = N.periodoInFrazione(periodo);
    assert.equal(mcd(p, q), 1);
    const decimale = Number('0.' + periodo.repeat(Math.ceil(16 / periodo.length)).slice(0, 15));
    assert.ok(vicino(p / q, decimale, 1e-13), periodo);
  }
  assert.deepEqual(N.periodoInFrazione('9'), [1, 1]);
  assert.deepEqual(N.periodoInFrazione('3'), [1, 3]);
  assert.throws(() => N.periodoInFrazione('a'));
});

test('gli intervalli annidati: ognuno contiene il numero, è dentro il precedente e largo 10⁻ᵏ', () => {
  for (const x of [Math.SQRT2, Math.PI, Math.E, 1 / 3]) {
    const iv = N.intervalliAnnidati(x, 6);
    iv.forEach(([a, b], k) => {
      assert.ok(a <= x && x < b);
      assert.ok(vicino(b - a, 10 ** -k, 1e-9));
      if (k > 0) assert.ok(a >= iv[k - 1][0] - 1e-12 && b <= iv[k - 1][1] + 1e-12);
    });
  }
  assert.deepEqual(N.intervalliAnnidati(Math.SQRT2, 2), [[1, 2], [1.4, 1.5], [1.41, 1.42]]);
});

test('polinomi: valore, grado e divisione con resto, controllata rimoltiplicando', () => {
  const r = casuale(11);
  for (let k = 0; k < 300; k++) {
    const num = Array.from({ length: interoFra(r, 1, 6) }, () => interoFra(r, -9, 9));
    const den = Array.from({ length: interoFra(r, 1, 4) }, () => interoFra(r, -9, 9));
    if (den[0] === 0) den[0] = 1;
    if (num[0] === 0) num[0] = 2;
    const x = interoFra(r, -5, 5);
    assert.equal(N.valore(num, x), num.reduce((s, c, i) => s + c * x ** (num.length - 1 - i), 0));
    const { quoziente, resto } = N.dividi(num, den);
    const ricostruito = senzaZeri(piu(per(den, quoziente), resto));
    assert.equal(ricostruito.length, senzaZeri(num).length);
    ricostruito.forEach((c, i) => assert.ok(vicino(c, senzaZeri(num)[i], 1e-6)));
    assert.ok(N.grado(resto) < N.grado(den) || (resto.length === 1 && resto[0] === 0));
  }
  assert.equal(N.grado([0, 0, 3, 1]), 1);
  assert.throws(() => N.dividi([1, 2], [0]));
});

test('limiti all’infinito delle razionali: il confronto dei gradi contro il valore lontano', () => {
  const r = casuale(5);
  for (let k = 0; k < 300; k++) {
    const num = Array.from({ length: interoFra(r, 1, 4) }, () => interoFra(r, -6, 6));
    const den = Array.from({ length: interoFra(r, 1, 4) }, () => interoFra(r, -6, 6));
    if (num[0] === 0) num[0] = 3;
    if (den[0] === 0) den[0] = -2;
    const f = N.razionale(num, den);
    for (const verso of [1, -1]) {
      const L = N.limiteAllInfinito(num, den, verso);
      const lontano = f(verso * 1e7);
      if (Number.isFinite(L)) assert.ok(vicino(lontano, L, 1e-4), `${num}/${den} ${verso}`);
      else assert.ok(Math.sign(lontano) === Math.sign(L) && Math.abs(lontano) > 1e5, `${num}/${den} ${verso}`);
    }
    const o = N.asintotoObliquo(num, den);
    if (o) {
      assert.equal(N.grado(num), N.grado(den) + 1);
      assert.ok(vicino(f(1e6) - (o.m * 1e6 + o.q), 0, 1e-3));
    } else assert.notEqual(N.grado(num), N.grado(den) + 1);
    const h = N.asintotoOrizzontale(num, den);
    assert.equal(h === null, N.grado(num) > N.grado(den));
  }
});

test('buchi e asintoti verticali: riconosciuti avvicinandosi da sinistra e da destra', () => {
  const casi = [
    { num: [1, 0, -1], den: [1, -1], atteso: [{ x: 1, tipo: 'buco', limite: 2 }] },
    { num: [1], den: [1, -2], atteso: [{ x: 2, tipo: 'asintoto', sinistra: -Infinity, destra: Infinity }] },
    // (x − 2)(x + 2) / ((x − 1)(x − 2)) = (x + 2)/(x − 1): vicino a 1 il numeratore vale 3.
    { num: [1, 0, -4], den: [1, -3, 2], atteso: [{ x: 1, tipo: 'asintoto', sinistra: -Infinity, destra: Infinity }, { x: 2, tipo: 'buco', limite: 4 }] },
    { num: [1], den: [1, -2, 1], atteso: [{ x: 1, tipo: 'asintoto', sinistra: Infinity, destra: Infinity }] },
    { num: [1, -2, 1], den: [1, -1], atteso: [{ x: 1, tipo: 'buco', limite: 0 }] },
    // Il denominatore semplificato non vale 1: il limite è 4 : 2.
    { num: [1, 0, -4], den: [2, -4], atteso: [{ x: 2, tipo: 'buco', limite: 2 }] },
    { num: [1, -1], den: [1, -2, 1], atteso: [{ x: 1, tipo: 'asintoto', sinistra: -Infinity, destra: Infinity }] },
    { num: [2, 0, 0], den: [1, 0, 1], atteso: [] },
  ];
  for (const c of casi) {
    const pc = N.puntiCritici(c.num, c.den);
    assert.deepEqual(pc, c.atteso, `${c.num}/${c.den}`);
    const f = N.razionale(c.num, c.den);
    for (const p of pc) {
      const sx = f(p.x - 1e-5);
      const dx = f(p.x + 1e-5);
      if (p.tipo === 'buco') assert.ok(vicino(sx, p.limite, 1e-3) && vicino(dx, p.limite, 1e-3));
      else assert.ok(Math.sign(sx) === Math.sign(p.sinistra) && Math.sign(dx) === Math.sign(p.destra) && Math.abs(sx) > 1e3 && Math.abs(dx) > 1e3);
    }
  }
});

test('avvicinarsi, classificare le discontinuità e il limite di sin x : x', () => {
  const f = (x) => (x * x - 1) / (x - 1);
  const v = N.avvicinati(f, 1, -1);
  assert.deepEqual(v.map((p) => p.x), [0.9, 0.99, 0.999, 0.9999]);
  v.forEach((p) => assert.ok(vicino(p.y, p.x + 1, 1e-9)));
  assert.deepEqual(N.avvicinati(f, 1, 1, 2).map((p) => p.x), [1.1, 1.01]);
  assert.equal(N.classifica(1, 1, 1), 'continua');
  assert.equal(N.classifica(1, 2.5, 1), 'salto');
  assert.equal(N.classifica(2, 2, null), 'eliminabile');
  assert.equal(N.classifica(2, 2, 3.5), 'eliminabile');
  assert.equal(N.classifica(Infinity, Infinity, null), 'infinita');
  assert.equal(N.classifica(-Infinity, 3, 3), 'infinita');
  for (const x of [0.1, 0.01, -0.01, 0.001]) assert.ok(vicino(N.senoSuX(x), 1, x * x));
  assert.ok(Number.isNaN(N.senoSuX(0)));
  assert.equal(N.pulito(0.1 + 0.2), 0.3);
  assert.ok(Object.is(N.pulito(-0), 0));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette
// ---------------------------------------------------------------------------

// La scala di un piano cartesiano, letta dal disegno: gli assi sono le frecce
// senza tinta spesse 2; i numeri dell'asse x stanno 16 sotto l'asse, centrati
// sulla tacca; quelli dell'asse y 7 a sinistra, con il centro 4 più in basso.
// Insieme allo zero (l'incrocio) danno, con i minimi quadrati, X(x) e Y(y).
function adatta(coppie) {
  const n = coppie.length;
  const mx = somma(coppie.map((c) => c[0])) / n;
  const my = somma(coppie.map((c) => c[1])) / n;
  const b = somma(coppie.map((c) => (c[0] - mx) * (c[1] - my))) / somma(coppie.map((c) => (c[0] - mx) ** 2));
  return { a: my - b * mx, b };
}
function scala(nome) {
  const g = grezze(nome);
  const assi = g.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const oriz = assi.find((q) => q.da.y === q.a.y);
  const vert = assi.find((q) => q.da.x === q.a.x);
  assert.ok(oriz && vert, `${nome}: mancano gli assi`);
  const Ya = oriz.da.y;
  const Xa = vert.da.x;
  const num = testi(nome).filter((q) => q.corpo === 11 && /^−?\d+(,\d+)?$/.test(q.testo));
  const cx = [[0, Xa], ...num.filter((q) => vicino(q.p.y, Ya + 16, 0.06) && q.ancora === 'mezzo').map((q) => [numeroDi(q.testo), q.p.x])];
  const cy = [[0, Ya], ...num.filter((q) => vicino(q.p.x, Xa - 7, 0.06) && q.ancora === 'fine').map((q) => [numeroDi(q.testo), q.p.y - 4])];
  assert.ok(cx.length >= 3 && cy.length >= 2, `${nome}: pochi numeri sugli assi`);
  const sx = adatta(cx);
  const sy = adatta(cy);
  // I numeri devono cadere proprio sulle loro tacche (scarto ≤ 0,1).
  for (const [v, p] of cx) assert.ok(vicino(sx.a + sx.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  for (const [v, p] of cy) assert.ok(vicino(sy.a + sy.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  return { X: (x) => sx.a + sx.b * x, Y: (y) => sy.a + sy.b * y, x: (X) => (X - sx.a) / sx.b, y: (Y) => (Y - sy.a) / sy.b };
}
const cerchi = (nome, op = {}) => grezze(nome).filter((q) => q.t === 'cerchio' && (!op.tinta || q.riempi === op.tinta || q.bordo === op.tinta));
const curve = (nome, tinta) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === tinta && !q.tratteggio);
const tratteggiate = (nome, tinta) => prims(nome).filter((q) => (q.t === 'linea' && q.tinta === tinta) || (q.t === 'poly' && q.bordo === tinta)).filter((q) => q.tratteggio);
const estremi = (q) => (q.t === 'linea' ? [q.da, q.a] : q.punti);

// Ogni vertice di una curva sta sul grafico di f entro 1 unità di disegno:
// si cerca il punto del grafico più vicino spostandosi di poco a destra e a sinistra.
function sulGrafico(s, f, P) {
  let best = Infinity;
  for (let dx = -1; dx <= 1; dx += 0.05) {
    const y = f(s.x(P.x + dx));
    if (Number.isFinite(y)) best = Math.min(best, Math.hypot(dx, s.Y(y) - P.y));
  }
  return best <= 1;
}
function controllaCurva(nome, f, tinta = 'blu', almeno = 30) {
  const s = scala(nome);
  const cs = curve(nome, tinta);
  assert.ok(cs.length > 0, `${nome}: nessuna curva ${tinta}`);
  let n = 0;
  for (const c of cs) for (const P of c.punti) {
    assert.ok(sulGrafico(s, f, P), `${nome}: (${P.x}; ${P.y}) non sta sul grafico`);
    n++;
  }
  assert.ok(n >= almeno, `${nome}: curva troppo corta`);
  return s;
}

test('i punti di aₙ = n²: sei punti isolati, il quarto rosso con le guide e la scritta 16', () => {
  const s = scala('mat-su-successioni');
  const punti = cerchi('mat-su-successioni').map((c) => ({ n: s.x(c.c.x), a: s.y(c.c.y), rosso: c.riempi === 'rosso' }));
  assert.equal(punti.length, FA.QUADRATI.termini);
  punti.forEach((p, i) => {
    assert.ok(vicino(p.n, i + 1, 0.02) && vicino(p.a, (i + 1) ** 2, 0.1), `punto ${i + 1}`);
    assert.equal(p.rosso, i + 1 === FA.QUADRATI.evidenziato);
  });
  assert.equal(tratteggiate('mat-su-successioni', 'rosso').length, 2);
  assert.ok(testi('mat-su-successioni').some((q) => q.testo === `a₄ = ${FA.QUADRATI.evidenziato ** 2}`));
  assert.equal(curve('mat-su-successioni', 'blu').length, 0, 'una successione non si disegna come una linea continua');
});

test('Fibonacci: sei quadrati di lato 1, 1, 2, 3, 5, 8 che riempiono un rettangolo 13 × 8 senza sovrapporsi', () => {
  const q = grezze('mat-su-ricorsive').filter((e) => e.t === 'poly' && e.chiusa && e.riempi);
  const u = FA.FIBONACCI.u;
  const lati = q.map((e) => (e.punti[1].x - e.punti[0].x) / u);
  assert.deepEqual(lati, [1, 1, 2, 3, 5, 8]);
  q.forEach((e) => assert.equal(e.punti[2].y - e.punti[1].y, e.punti[1].x - e.punti[0].x, 'non è un quadrato'));
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
    const a = q[i].punti;
    const b = q[j].punti;
    const sovrapposti = Math.min(a[1].x, b[1].x) > Math.max(a[0].x, b[0].x) && Math.min(a[2].y, b[2].y) > Math.max(a[0].y, b[0].y);
    assert.ok(!sovrapposti, `${i} e ${j} si sovrappongono`);
  }
  const xs = q.flatMap((e) => e.punti.map((p) => p.x));
  const ys = q.flatMap((e) => e.punti.map((p) => p.y));
  const W = (Math.max(...xs) - Math.min(...xs)) / u;
  const H = (Math.max(...ys) - Math.min(...ys)) / u;
  assert.deepEqual([W, H], [13, 8]);
  assert.equal(somma(lati.map((l) => l * l)), W * H);
  q.forEach((e, i) => {
    const c = { x: (e.punti[0].x + e.punti[1].x) / 2, y: (e.punti[0].y + e.punti[2].y) / 2 };
    assert.ok(testi('mat-su-ricorsive').some((t) => t.testo === String(lati[i]) && vicino(t.p.x, c.x, 0.1) && vicino(t.p.y, c.y, 0.1)));
  });
  assert.ok(testi('mat-su-ricorsive').some((t) => t.testo === `${N.fibonacci(8).join(', ')}, …`));
});

test('le colonne di Gauss: blu la progressione, verde la stessa rovesciata, ogni colonna alta a₁ + aₙ', () => {
  const g = FA.GAUSS;
  const r = grezze('mat-su-aritmetiche').filter((e) => e.t === 'poly' && e.riempi);
  const blu = r.filter((e) => e.bordo === 'blu');
  const verdi = r.filter((e) => e.bordo === 'verde');
  const alt = (e) => (e.punti[2].y - e.punti[1].y) / g.unita;
  const sb = blu.map(alt);
  assert.equal(N.ragioneAritmetica(sb), g.d);
  assert.deepEqual(sb, N.primiTermini((n) => N.aritmetica(g.a1, g.d, n), g.n));
  assert.deepEqual(verdi.map(alt), [...sb].reverse());
  blu.forEach((b, i) => {
    assert.equal(verdi[i].punti[2].y, b.punti[0].y, 'la colonna verde poggia su quella blu');
    assert.equal(alt(b) + alt(verdi[i]), sb[0] + sb[sb.length - 1]);
  });
  const t = testi('mat-su-aritmetiche').map((q) => q.testo);
  const alto = sb[0] + sb[sb.length - 1];
  assert.ok(t.includes(`${g.n} · ${alto} = ${g.n * alto}`));
  assert.ok(t.includes(`S₅ = ${g.n * alto} : 2 = ${somma(sb)}`));
  assert.ok(testi('mat-su-aritmetiche').some((q) => q.chiave === 'mat.an.ragioneD'));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.ragioneD'], lang), [g.d]);
  assert.ok(DICT.fr['mat.an.ragioneD'].startsWith('r ='), 'in francese la ragione si chiama r');
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.aritmeticheDid'], lang), [...sb, g.n, alto, g.n * alto, somma(sb)]);
});

test('le colonne che si dimezzano: altezze proporzionali ai numeri scritti sotto, quoziente 1/2', () => {
  const m = FA.META;
  const r = grezze('mat-su-geometriche').filter((e) => e.t === 'poly' && e.riempi);
  const alt = r.map((e) => (e.punti[2].y - e.punti[1].y) / m.unita);
  const sotto = testi('mat-su-geometriche').filter((q) => q.p.y > m.base).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  alt.forEach((h, i) => assert.ok(vicino(h, sotto[i], 1e-6)));
  assert.equal(N.ragioneGeometrica(sotto), 0.5);
  assert.equal(grezze('mat-su-geometriche').filter((e) => e.t === 'freccia').length, sotto.length - 1);
  assert.equal(testi('mat-su-geometriche').filter((q) => q.testo === '· 1/2').length, sotto.length - 1);
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.geometricheDid'], lang), [...sotto, 1, 2]);
});

test('aₙ = 2 − 1/n: dieci punti che salgono sempre, sotto la retta tratteggiata y = 2', () => {
  const s = scala('mat-su-monotonia');
  const p = cerchi('mat-su-monotonia').map((c) => [s.x(c.c.x), s.y(c.c.y)]);
  assert.equal(p.length, FA.SALE.termini);
  p.forEach(([n, a], i) => assert.ok(vicino(n, i + 1, 0.02) && vicino(a, 2 - 1 / (i + 1), 0.02)));
  assert.equal(N.monotonia(p.map((q) => q[1])), 'crescente');
  const [tetto] = tratteggiate('mat-su-monotonia', 'verde');
  assert.ok(vicino(s.y(tetto.da.y), 2, 0.02) && vicino(s.y(tetto.a.y), 2, 0.02));
  assert.ok(p.every(([, a]) => a < 2));
});

test('la striscia ε: rossi i termini fuori, blu quelli dentro, e la linea in N', () => {
  const { L, eps, termini } = FA.STRISCIA;
  const s = scala('mat-su-limite');
  const p = cerchi('mat-su-limite').map((c) => ({ n: s.x(c.c.x), a: s.y(c.c.y), tinta: c.riempi }));
  assert.equal(p.length, termini);
  const M = N.indiceDaCui(FA.aStriscia, L, eps);
  p.forEach((q, i) => {
    assert.ok(vicino(q.n, i + 1, 0.02) && vicino(q.a, FA.aStriscia(i + 1), 0.01));
    const dentro = Math.abs(q.a - L) < eps;
    assert.equal(q.tinta, dentro ? 'blu' : 'rosso', `n = ${i + 1}`);
    assert.equal(dentro, i + 1 >= M);
    // Nessun punto a cavallo del bordo: almeno 3 unità di disegno di margine.
    assert.ok(Math.abs(Math.abs(s.Y(q.a) - s.Y(L)) - Math.abs(s.Y(L + eps) - s.Y(L))) > 3, `n = ${i + 1} sta sul bordo`);
  });
  const [fascia] = grezze('mat-su-limite').filter((e) => e.t === 'poly' && e.riempi === 'pieno');
  const yf = fascia.punti.map((q) => s.y(q.y));
  assert.ok(vicino(Math.max(...yf), L + eps, 0.01) && vicino(Math.min(...yf), L - eps, 0.01));
  const [lineaN] = tratteggiate('mat-su-limite', 'grigio');
  assert.ok(vicino(s.x(lineaN.da.x), M, 0.02));
  assert.ok(testi('mat-su-limite').some((q) => q.testo === `N = ${M}`));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.eps'], lang), [eps]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.limiteDid'], lang), [M, L, L, eps]);
  }
});

test('il quadrato 1/2 + 1/4 + …: pezzi dentro il quadrato, senza sovrapporsi, ognuno metà del precedente', () => {
  const q = FA.QUADRATO;
  const pezzi = grezze('mat-su-serie-geometrica').filter((e) => e.t === 'poly' && e.riempi);
  const area = (e) => (e.punti[1].x - e.punti[0].x) * (e.punti[2].y - e.punti[1].y) / q.lato ** 2;
  pezzi.forEach((e, i) => {
    assert.ok(vicino(area(e), 2 ** -(i + 1), 1e-9), `pezzo ${i + 1}`);
    for (const p of e.punti) assert.ok(p.x >= q.x0 - 1e-9 && p.x <= q.x0 + q.lato + 1e-9 && p.y >= q.y0 - 1e-9 && p.y <= q.y0 + q.lato + 1e-9);
  });
  for (let i = 0; i < pezzi.length; i++) for (let j = i + 1; j < pezzi.length; j++) {
    const a = pezzi[i].punti;
    const b = pezzi[j].punti;
    assert.ok(!(Math.min(a[1].x, b[1].x) > Math.max(a[0].x, b[0].x) + 1e-9 && Math.min(a[2].y, b[2].y) > Math.max(a[0].y, b[0].y) + 1e-9));
  }
  const t = testi('mat-su-serie-geometrica');
  ['1/2', '1/4', '1/8', '1/16'].forEach((nome, i) => {
    const e = pezzi[i].punti;
    assert.ok(t.some((x) => x.testo === nome && x.p.x > e[0].x && x.p.x < e[1].x && x.p.y > e[0].y && x.p.y < e[2].y), nome);
  });
  for (let k = 1; k <= 4; k++) assert.ok(t.some((x) => x.testo === `s${'₁₂₃₄'[k - 1]} = ${2 ** k - 1}/${2 ** k}`), `s${k}`);
  assert.equal(N.serieGeometrica(0.5, 0.5), 1);
});

test('armonica e Basilea: i punti rossi superano 3 dall’undicesimo, i blu restano sotto π²/6', () => {
  const s = scala('mat-su-serie');
  const rossi = cerchi('mat-su-serie', { tinta: 'rosso' }).map((c) => [s.x(c.c.x), s.y(c.c.y)]);
  const blu = cerchi('mat-su-serie', { tinta: 'blu' }).map((c) => [s.x(c.c.x), s.y(c.c.y)]);
  assert.equal(rossi.length, FA.DUE_SERIE.termini);
  assert.equal(blu.length, FA.DUE_SERIE.termini);
  rossi.forEach(([n, y], i) => {
    let H = 0;
    for (let k = 1; k <= i + 1; k++) H += 1 / k;
    assert.ok(vicino(n, i + 1, 0.02) && vicino(y, H, 0.02));
  });
  blu.forEach(([n, y], i) => {
    let B = 0;
    for (let k = 1; k <= i + 1; k++) B += 1 / (k * k);
    assert.ok(vicino(n, i + 1, 0.02) && vicino(y, B, 0.02) && y < Math.PI ** 2 / 6);
  });
  assert.equal(rossi.findIndex(([, y]) => y > 3) + 1, 11);
  const [linea] = tratteggiate('mat-su-serie', 'blu');
  assert.ok(vicino(s.y(linea.da.y), Math.PI ** 2 / 6, 0.01));
});

test('√2 sulla retta: la diagonale girata con il compasso cade nel punto rosso, fra A e B', () => {
  const r = FA.RETTA;
  const g = grezze('mat-su-reali');
  const diag = g.find((e) => e.t === 'linea' && e.tinta === 'rosso');
  const lung = Math.hypot(diag.a.x - diag.da.x, diag.a.y - diag.da.y);
  assert.ok(vicino(lung / r.unita, Math.SQRT2, 0.002));
  const punto = g.find((e) => e.t === 'cerchio' && e.riempi === 'rosso');
  assert.ok(vicino(punto.c.x - diag.da.x, lung, 0.15) && vicino(punto.c.y, r.y, 1e-9));
  const arco = g.find((e) => e.t === 'path' && e.tratteggio);
  const m = /A ([\d.]+) [\d.]+ 0 0 1 ([\d.]+) ([\d.]+)$/.exec(arco.d);
  assert.ok(m && vicino(Number(m[1]), lung, 0.15) && vicino(Number(m[2]), punto.c.x, 0.15));
  const blu = g.find((e) => e.t === 'linea' && e.tinta === 'blu');
  const verde = g.find((e) => e.t === 'linea' && e.tinta === 'verde');
  assert.ok(blu.a.x < punto.c.x && verde.da.x > punto.c.x, 'il taglio passa proprio da √2');
  const t = testi('mat-su-reali');
  assert.ok(t.find((q) => q.testo === 'A').p.x < punto.c.x && t.find((q) => q.testo === 'B').p.x > punto.c.x);
  for (const k of [0, 1, 2]) assert.ok(t.some((q) => q.testo === String(k) && vicino(q.p.x, r.o + k * r.unita, 0.1)));
});

test('la palla: cade da 4 m e ogni rimbalzo è alto la metà del precedente; in tutto 12 m', () => {
  const b = FA.PALLA;
  const g = grezze('mat-su-verifica');
  const caduta = g.find((e) => e.t === 'linea' && e.tratteggio);
  const metro = (caduta.a.y - caduta.da.y) / b.h0;
  const archi = g.filter((e) => e.t === 'path').map((e) => {
    const m = /Q [\d.]+ ([\d.]+) /.exec(e.d);
    return (b.suolo - Number(m[1])) / 2 / metro;
  });
  assert.equal(archi.length, b.rimbalzi);
  archi.forEach((h, i) => assert.ok(vicino(h, b.h0 / 2 ** (i + 1), 0.01), `rimbalzo ${i + 1}`));
  const strada = b.h0 + 2 * N.serieGeometrica(b.h0 / 2, 0.5);
  const t = testi('mat-su-verifica').map((q) => q.testo);
  assert.ok(t.includes(`= 4 + 2 · 4 = ${strada}`) && t.includes(`${b.h0} m`) && t.includes('2 m') && t.includes('1 m'));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.verificaSuDid'], lang), [b.h0, strada]);
});

test('il buco di (x² − 1)/(x − 1): la retta y = x + 1, il cerchietto vuoto in (1; 2), due frecce verso il buco', () => {
  const s = controllaCurva('mat-li-idea', (x) => x + 1);
  const [pc] = N.puntiCritici(FA.IDEA.num, FA.IDEA.den);
  assert.deepEqual(pc, { x: 1, tipo: 'buco', limite: 2 });
  const b = cerchi('mat-li-idea').find((c) => c.riempi === 'sfondo');
  assert.ok(b && vicino(s.x(b.c.x), 1, 0.02) && vicino(s.y(b.c.y), 2, 0.02));
  const frecce = grezze('mat-li-idea').filter((e) => e.t === 'freccia' && e.tinta);
  assert.equal(frecce.length, 2);
  for (const f of frecce) assert.ok(Math.abs(s.x(f.a.x) - 1) < Math.abs(s.x(f.da.x) - 1), 'la freccia va verso x = 1');
  assert.ok(frecce.some((f) => s.x(f.da.x) < 1) && frecce.some((f) => s.x(f.da.x) > 1));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.buco'], lang), [1, 2]);
});

test('l’asintoto orizzontale: 2x²/(x² + 1) sempre sotto la retta y = 2', () => {
  const s = controllaCurva('mat-li-infinito', N.razionale(FA.ORIZZONTALE.num, FA.ORIZZONTALE.den));
  assert.equal(N.asintotoOrizzontale(FA.ORIZZONTALE.num, FA.ORIZZONTALE.den), FA.ORIZZONTALE.L);
  const [l] = tratteggiate('mat-li-infinito', 'verde');
  assert.ok(vicino(s.y(l.da.y), 2, 0.01));
  for (const c of curve('mat-li-infinito', 'blu')) for (const p of c.punti) assert.ok(s.y(p.y) < 2);
});

test('l’asintoto verticale di 1/(x − 2): −∞ a sinistra in basso, +∞ a destra in alto', () => {
  const s = controllaCurva('mat-li-infiniti', N.razionale(FA.VERTICALE.num, FA.VERTICALE.den));
  const [l] = tratteggiate('mat-li-infiniti', 'rosso');
  assert.ok(vicino(s.x(l.da.x), 2, 0.01) && vicino(s.x(l.a.x), 2, 0.01));
  for (const c of curve('mat-li-infiniti', 'blu')) for (const p of c.punti) assert.ok(s.x(p.x) < 2 ? s.y(p.y) < 0 : s.y(p.y) > 0);
  const t = testi('mat-li-infiniti');
  const meno = t.find((q) => q.testo === '−∞');
  const piuInf = t.find((q) => q.testo === '+∞');
  assert.ok(s.x(meno.p.x) < 2 && s.y(meno.p.y) < 0 && s.x(piuInf.p.x) > 2 && s.y(piuInf.p.y) > 0);
});

test('la tabella dei conti: a sinistra uguaglianze, a destra le quattro forme indeterminate', () => {
  const t = testi('mat-li-regole');
  const xm = (FA.CONTI.xs[0] + FA.CONTI.xs[1]) / 2;
  const sinistra = t.filter((q) => vicino(q.p.x, xm, 0.1) && q.testo);
  const destra = t.filter((q) => q.p.x > FA.CONTI.xs[1] && q.testo);
  assert.equal(sinistra.length, 5);
  assert.ok(sinistra.every((q) => q.testo.includes(' = ')));
  assert.deepEqual(destra.map((q) => q.testo).sort(), ['+∞ − (+∞)', '0 : 0', '0 · ∞', '∞ : ∞'].sort());
  assert.ok(destra.every((q) => !q.testo.includes('=') && q.tinta === 'rosso'));
  // I risultati a sinistra, rifatti con i numeri molto grandi e molto piccoli.
  const G = 1e12;
  assert.ok(G + 5 > 1e11 && G + G > 1e11 && -3 * G < -1e11 && 5 / G < 1e-11 && 5 / (1 / G) > 1e11);
  assert.ok(t.some((q) => q.chiave === 'mat.an.calcolabili' && q.tinta === 'verde'));
  assert.ok(t.some((q) => q.chiave === 'mat.an.indeterminate' && q.tinta === 'rosso'));
});

test('il confronto dei gradi: n < m va a 0, n = m al rapporto dei coefficienti, n > m all’infinito', () => {
  const q = FA.PANNELLI;
  const t = testi('mat-li-razionali');
  FA.GRADI.forEach((g, i) => {
    const gn = N.grado(g.num);
    const gd = N.grado(g.den);
    const testa = gn < gd ? 'n < m' : gn === gd ? 'n = m' : 'n > m';
    assert.equal(g.testa, testa);
    const L = N.limiteAllInfinito(g.num, g.den, 1);
    const atteso = Number.isFinite(L) ? `→ ${L}` : '→ ±∞';
    assert.equal(g.esito, atteso);
    const cx = q.x0 + i * q.passo + q.largo / 2;
    for (const s of [g.testa, g.formula, g.esito]) assert.ok(t.some((x) => x.testo === s && vicino(x.p.x, cx, 0.1)), s);
    // La curva del pannello, riportata in coordinate, segue la sua formula.
    const r = { x0: q.x0 + i * q.passo, y0: q.y0, w: q.largo, h: q.alto, xmin: q.xmin, xmax: q.xmax, ymin: g.ymin, ymax: g.ymax };
    const f = N.razionale(g.num, g.den);
    const cs = curve('mat-li-razionali', 'blu').filter((c) => c.punti.every((p) => p.x >= r.x0 - 0.1 && p.x <= r.x0 + r.w + 0.1));
    assert.ok(cs.length > 0);
    for (const c of cs) for (const p of c.punti) {
      const x = r.xmin + ((p.x - r.x0) / r.w) * (r.xmax - r.xmin);
      const y = r.ymax - ((p.y - r.y0) / r.h) * (r.ymax - r.ymin);
      assert.ok(Math.abs(FA.inRiquadro(r, x, f(x)).y - p.y) <= 1.2, `pannello ${i}`);
      assert.ok(y >= r.ymin - 0.05 && y <= r.ymax + 0.05);
    }
  });
});

test('la forma 0/0: la curva 1/(√x + 1), il buco in (1; 1/2) e il punto pieno in (0; 1)', () => {
  // La curva disegnata è 1/(√x + 1) per x ≥ 0 (ai bordi l'arrotondamento può dare un x appena negativo),
  // che coincide con (√x − 1)/(x − 1) dappertutto tranne in 1.
  const semplificata = (x) => 1 / (Math.sqrt(Math.max(x, 0)) + 1);
  for (const x of [0, 0.25, 0.5, 2, 3, 4, 6.5]) assert.ok(vicino(FA.radiceFratto(x), semplificata(x), 1e-12));
  const s = controllaCurva('mat-li-indeterminate', semplificata);
  assert.ok(Number.isNaN(FA.radiceFratto(1)));
  for (const lato of [1, -1]) for (const p of N.avvicinati(FA.radiceFratto, 1, lato, 5)) assert.ok(vicino(p.y, 0.5, 0.03));
  const b = cerchi('mat-li-indeterminate').find((c) => c.riempi === 'sfondo');
  assert.ok(vicino(s.x(b.c.x), 1, 0.02) && vicino(s.y(b.c.y), 0.5, 0.01));
  const pieno = cerchi('mat-li-indeterminate').find((c) => c.riempi === 'blu');
  assert.ok(vicino(s.x(pieno.c.x), 0, 0.02) && vicino(s.y(pieno.c.y), 1, 0.01));
  assert.ok(testi('mat-li-indeterminate').some((q) => q.testo === '1/2' && vicino(q.p.y, s.Y(0.5), 0.1)));
});

test('tre discontinuità: salto, eliminabile, infinita, nello stesso ordine delle scritte', () => {
  const g = grezze('mat-li-continuita');
  const pannello = (x) => Math.floor((x - 16) / 140);
  const pieni = g.filter((e) => e.t === 'cerchio' && e.riempi === 'blu');
  const vuoti = g.filter((e) => e.t === 'cerchio' && e.riempi === 'sfondo');
  // Salto: il punto pieno (il valore) è sotto il buco (il limite da destra).
  const p0 = pieni.find((e) => pannello(e.c.x) === 0);
  const v0 = vuoti.find((e) => pannello(e.c.x) === 0);
  assert.ok(vicino(p0.c.x, v0.c.x, 0.1) && p0.c.y > v0.c.y);
  // Eliminabile: il valore (pieno) sta sopra il buco, sulla stessa verticale.
  const p1 = pieni.find((e) => pannello(e.c.x) === 1);
  const v1 = vuoti.find((e) => pannello(e.c.x) === 1);
  assert.ok(vicino(p1.c.x, v1.c.x, 0.1) && p1.c.y < v1.c.y);
  // Infinita: una linea tratteggiata rossa e nessun cerchio.
  assert.ok(g.some((e) => e.t === 'path' && e.tratteggio && e.bordo === 'rosso' && pannello(Number(e.d.split(' ')[1])) === 2));
  assert.ok(!g.some((e) => e.t === 'cerchio' && pannello(e.c.x) === 2));
  const s = FA.SALTO;
  const e = FA.ELIMINABILE;
  const attese = [N.classifica(s.sinistra, s.destra, s.sinistra), N.classifica(e.limite, e.limite, e.valore), N.classifica(Infinity, Infinity, null)];
  assert.deepEqual(attese, ['salto', 'eliminabile', 'infinita']);
  const chiavi = testi('mat-li-continuita').filter((q) => q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => q.chiave);
  assert.deepEqual(chiavi, attese.map((k) => `mat.an.${k}`));
});

test('l’asintoto obliquo: la curva, la retta y = x − 1 tratteggiata e l’asintoto verticale x = 1', () => {
  const f = N.razionale(FA.OBLIQUO.num, FA.OBLIQUO.den);
  const s = controllaCurva('mat-li-obliqui', f);
  const o = N.asintotoObliquo(FA.OBLIQUO.num, FA.OBLIQUO.den);
  assert.deepEqual(o, { m: 1, q: -1 });
  const [retta] = tratteggiate('mat-li-obliqui', 'verde');
  for (const p of estremi(retta)) assert.ok(vicino(s.y(p.y), s.x(p.x) - 1, 0.02));
  const [vert] = tratteggiate('mat-li-obliqui', 'rosso');
  assert.ok(vicino(s.x(vert.da.x), 1, 0.01));
  assert.ok(testi('mat-li-obliqui').some((q) => q.testo === 'y = x − 1'));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.obliquiDid'], lang), [1, 1]);
});

test('sin x < x < tan x: il segmento rosso, l’arco blu e il segmento verde misurati sul disegno', () => {
  const { o, R, x } = FA.CERCHIO;
  const g = grezze('mat-li-notevoli');
  const rosso = g.find((e) => e.t === 'linea' && e.tinta === 'rosso');
  const verde = g.find((e) => e.t === 'linea' && e.tinta === 'verde');
  const arco = g.find((e) => e.t === 'path' && e.bordo === 'blu');
  const m = /A [\d.]+ [\d.]+ 0 0 0 ([\d.]+) ([\d.]+)$/.exec(arco.d);
  const P = { x: Number(m[1]), y: Number(m[2]) };
  const ang = Math.atan2(o.y - P.y, P.x - o.x);
  const lr = Math.abs(rosso.a.y - rosso.da.y);
  const lv = Math.abs(verde.a.y - verde.da.y);
  assert.ok(vicino(ang, x, 0.002));
  assert.ok(vicino(lr / R, Math.sin(x), 0.002) && vicino(lv / R, Math.tan(x), 0.002));
  assert.ok(lr < R * ang && R * ang < lv);
  assert.ok(vicino(rosso.da.x, P.x, 0.1) && vicino(verde.da.x, o.x + R, 0.1));
});

test('la verifica: la curva, gli zeri −1 e 2, l’asintoto verticale x = 1 e quello obliquo y = x', () => {
  const v = FA.VERIFICA_LI;
  const f = N.razionale(v.num, v.den);
  const s = controllaCurva('mat-li-verifica', f);
  const zeri = cerchi('mat-li-verifica', { tinta: 'rosso' }).map((c) => [s.x(c.c.x), s.y(c.c.y)]);
  assert.deepEqual(zeri.map(([z]) => Math.round(z * 100) / 100), v.zeri);
  zeri.forEach(([z, y]) => assert.ok(vicino(z, Math.round(z), 0.02) && vicino(f(Math.round(z)), 0, 1e-9) && vicino(y, 0, 0.02)));
  const [pc] = N.puntiCritici(v.num, v.den);
  assert.equal(pc.tipo, 'asintoto');
  const [vert] = tratteggiate('mat-li-verifica', 'rosso');
  assert.ok(vicino(s.x(vert.da.x), pc.x, 0.01));
  assert.deepEqual(N.asintotoObliquo(v.num, v.den), { m: 1, q: 0 });
  const [obl] = tratteggiate('mat-li-verifica', 'verde');
  for (const p of estremi(obl)) assert.ok(vicino(s.y(p.y), s.x(p.x), 0.02));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.verificaLiDid'], lang), [-1, 2, pc.x]);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 31 chiavi, gli stessi numeri nelle quattro lingue, i termini delle scuole', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.an.'));
  assert.equal(chiavi.length, 31);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.equal(DICT.de['mat.an.asVerticale'], 'senkrechte Asymptote');
  assert.equal(DICT.de['mat.an.asOrizzontale'], 'waagrechte Asymptote');
  assert.equal(DICT.de['mat.an.asObliquo'], 'schiefe Asymptote');
  assert.equal(DICT.de['mat.an.eliminabile'], 'hebbar');
  assert.equal(DICT.de['mat.an.infinita'], 'Polstelle');
  assert.equal(DICT.fr['mat.an.asObliquo'], 'asymptote oblique');
  assert.equal(DICT.fr['mat.an.indeterminate'], 'formes indéterminées');
  assert.equal(DICT.fr['mat.an.buco'], 'il manque le point (1 ; 2)');
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.an.ricorsiveDid'], lang), N.fibonacci(6));
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

// I nomi degli assi (in corsivo) stanno accanto alla punta della freccia per
// costruzione; i pallini pieni piccoli stanno accanto ai loro nomi.
const nomeAsse = (q) => q.t === 'testo' && q.corsivo === true && (q.testo === 'x' || q.testo === 'y' || q.testo === 'n' || q.testo === 'aₙ' || q.testo === 'sₙ');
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
    'mat-li-continuita', 'mat-li-idea', 'mat-li-indeterminate', 'mat-li-infiniti', 'mat-li-infinito', 'mat-li-notevoli',
    'mat-li-obliqui', 'mat-li-razionali', 'mat-li-regole', 'mat-li-verifica',
    'mat-su-aritmetiche', 'mat-su-geometriche', 'mat-su-limite', 'mat-su-monotonia', 'mat-su-reali', 'mat-su-ricorsive',
    'mat-su-serie', 'mat-su-serie-geometrica', 'mat-su-successioni', 'mat-su-verifica',
  ]);
});
