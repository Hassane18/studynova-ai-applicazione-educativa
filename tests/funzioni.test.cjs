// I controlli del 1º anno di liceo dopo il secondo grado: altre equazioni,
// sistemi e funzioni.
//
// Quattro cose, come per il secondo grado. Primo: gli attrezzi (funzioni.ts),
// rifacendo i conti per un'altra strada (sostituendo i numeri, contando).
// Secondo: ogni figura, letta dal disegno con mezzi del test: la scala viene
// dalle tacche degli assi, e ogni curva, ogni punto, ogni freccia deve dire
// le formule e i numeri scritti qui per esteso. Terzo: le parole delle
// quattro lingue dicono gli stessi numeri. Quarto: nessuna scritta tocca
// un'altra scritta, una curva o un asse, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FU = require(path.join(dir, 'geometry', 'funzioni.js'));
const FE = require(path.join(dir, 'geometry', 'figureEquazioniLiceo.js'));
const FF = require(path.join(dir, 'geometry', 'figureFunzioni.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-(eq|sis|fl)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const letto = (s) => (typeof s === 'string' && /^−?\d+(,\d+)?$/.test(s) ? Number(s.replace('−', '-').replace(',', '.')) : NaN);
const vicino = (a, b, t = 0.02) => Math.abs(a - b) <= t;

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('equazioni fratte: le candidate che annullano un denominatore si scartano', () => {
  assert.deepEqual(FU.filtraCondizioni([0, 1], [0, 2]), { accettate: [1], scartate: [0] });
  assert.deepEqual(FU.filtraCondizioni([1, -1], [1, -1]), { accettate: [], scartate: [1, -1] });
  // L'equazione della lezione, provata sostituendo: x/(x − 2) − 1/x = 2/(x(x − 2)).
  const sx = (x) => x / (x - 2) - 1 / x;
  const dx = (x) => 2 / (x * (x - 2));
  assert.ok(vicino(sx(1), dx(1), 1e-12));
  assert.ok(!Number.isFinite(dx(0)));
  assert.deepEqual({ ...FE.FRATTA.trinomio }, { a: 1, b: -1, c: 0 });
  assert.deepEqual(FE.FRATTA.esclusi, [0, 2]);
});

test('equazioni irrazionali: l’elevamento al quadrato aggiunge soluzioni estranee, e l’attrezzo le riconosce', () => {
  // √(x + 2) = x: 2 vale, −1 no (√1 = 1, non −1).
  assert.deepEqual(FU.risolviIrrazionale(1, 2, 1, 0), { candidate: [-1, 2], accettate: [2], estranee: [-1] });
  // √(x + 7) = x + 1: 2 vale, −3 no.
  assert.deepEqual(FU.risolviIrrazionale(1, 7, 1, 1), { candidate: [-3, 2], accettate: [2], estranee: [-3] });
  // Per tante equazioni, ogni accettata soddisfa l'equazione di partenza e ogni estranea no.
  for (const [a, b, c, d] of [[2, 3, 1, 0], [1, 1, 1, -1], [3, 4, 2, 1], [1, 0, 1, -2], [-1, 6, 1, 0]]) {
    const r = FU.risolviIrrazionale(a, b, c, d);
    for (const x of r.accettate) assert.ok(a * x + b >= 0 && vicino(Math.sqrt(a * x + b), c * x + d, 1e-9), `${[a, b, c, d]}: ${x}`);
    for (const x of r.estranee) assert.ok(!(a * x + b >= 0 && vicino(Math.sqrt(a * x + b), c * x + d, 1e-9)), `${[a, b, c, d]}: ${x}`);
    // Le candidate soddisfano tutte l'equazione elevata al quadrato.
    for (const x of r.candidate) assert.ok(vicino(a * x + b, (c * x + d) ** 2, 1e-9));
  }
});

test('equazioni di grado superiore: biquadratiche, Ruffini e soluzioni intere', () => {
  assert.deepEqual(FU.risolviBiquadratica(1, -5, 4), { t: [1, 4], x: [-2, -1, 1, 2] });
  assert.deepEqual(FU.risolviBiquadratica(1, 3, -4).x, [-1, 1]); // t = −4 non dà x reali
  assert.deepEqual(FU.risolviBiquadratica(1, 1, 1).x, []);
  // x³ − 2x² − 5x + 6 = (x − 1)(x² − x − 6): resto 0, quoziente x² − x − 6.
  assert.deepEqual(FU.ruffini([1, -2, -5, 6], 1), { quoziente: [1, -1, -6], resto: 0 });
  // Il resto è il valore del polinomio nel punto (teorema del resto).
  for (let r = -4; r <= 4; r++) assert.equal(FU.ruffini([1, -2, -5, 6], r).resto, r ** 3 - 2 * r * r - 5 * r + 6);
  assert.deepEqual(FU.radiciIntere([1, -2, -5, 6]), [-2, 1, 3]);
  assert.deepEqual(FU.radiciIntere([1, 0, -4, 0]), [-2, 0, 2]);
  assert.deepEqual(FU.radiciIntere([1, 0, 1]), []);
  // Il valore di x⁴ − 5x² + 4, sostituendo.
  for (let x = -3; x <= 3; x++) assert.equal(FU.valorePolinomio([1, 0, -5, 0, 4], x), x ** 4 - 5 * x * x + 4);
});

test('sistemi lineari: una, nessuna o infinite soluzioni, e il sistema di tre equazioni', () => {
  assert.deepEqual(FU.sistema2(1, 1, 5, 1, -1, 1), { tipo: 'una', x: 3, y: 2 });
  assert.deepEqual(FU.sistema2(1, 1, 5, 1, 1, 2), { tipo: 'nessuna' });
  assert.deepEqual(FU.sistema2(1, 1, 5, 2, 2, 10), { tipo: 'infinite' });
  // Per sostituzione: la soluzione trovata soddisfa le due equazioni.
  for (const [a1, b1, c1, a2, b2, c2] of [[2, 3, 12, 1, -1, 1], [3, -2, 4, 1, 4, -1], [5, 1, 7, 2, 2, 6]]) {
    const r = FU.sistema2(a1, b1, c1, a2, b2, c2);
    assert.equal(r.tipo, 'una');
    assert.ok(vicino(a1 * r.x + b1 * r.y, c1, 1e-9) && vicino(a2 * r.x + b2 * r.y, c2, 1e-9));
  }
  // La lezione: x + y + z = 6, x − y + z = 2, x + y − z = 0 → (1; 2; 3).
  assert.deepEqual(FU.sistema3([[1, 1, 1, 6], [1, -1, 1, 2], [1, 1, -1, 0]]), [1, 2, 3]);
  assert.equal(FU.sistema3([[1, 1, 1, 6], [2, 2, 2, 12], [1, -1, 0, 0]]), null);
});

test('sistemi di disequazioni: l’intersezione contiene un numero se e solo se lo contengono tutti gli insiemi', () => {
  const R = (da, a, di = false, ai = false) => ({ da, a, daIncluso: di, aIncluso: ai });
  const I = Infinity;
  const dentro = (ins, x) => ins.some((q) => (x > q.da || (q.daIncluso && x === q.da)) && (x < q.a || (q.aIncluso && x === q.a)));
  const insiemi = [
    [R(-2, 2)], [R(1, I, true)], [R(-I, 0), R(1, 3, true, true)], [R(-1, 1, true, true)], [R(-I, -1, false, true), R(2, I)], [R(0, 0, true, true)],
    // Estremi che coincidono, compresi in un insieme ed esclusi nell'altro.
    [R(-2, 2, true, true)], [R(1, 3)], [R(-I, 2, false, true)],
  ];
  for (const p of insiemi) {
    for (const q of insiemi) {
      const r = FU.intersezione(p, q);
      for (let x = -4; x <= 4; x += 0.5) assert.equal(dentro(r, x), dentro(p, x) && dentro(q, x), `x = ${x}`);
    }
  }
  assert.deepEqual(FU.intersezione([R(-2, 2)], [R(1, I, true)]), [R(1, 2, true, false)]);
});

test('funzioni: zeri, simmetrie, crescenza, composizione, inversa e trasformazioni', () => {
  assert.deepEqual(FU.zeri((x) => ((x + 2) * (x - 1) * (x - 3)) / 2, -3, 4), [-2, 1, 3]);
  assert.deepEqual(FU.zeri((x) => 1 / (x - 2), -1, 5), []); // un asintoto non è uno zero
  assert.deepEqual(FU.zeri((x) => (x * x * x - 4 * x) / 2, -3, 3), [-2, 0, 2]);
  assert.equal(FU.simmetria((x) => 4 - x * x), 'pari');
  assert.equal(FU.simmetria((x) => (x * x * x) / 2), 'dispari');
  assert.equal(FU.simmetria((x) => x * x + x), 'nessuna');
  assert.equal(FU.simmetria((x) => Math.abs(x)), 'pari');
  assert.equal(FU.monotona((x) => x * x * x - 3 * x, -2.5, -1), 'crescente');
  assert.equal(FU.monotona((x) => x * x * x - 3 * x, -1, 1), 'decrescente');
  assert.equal(FU.monotona((x) => x * x, -1, 1), 'nessuna');
  // Strettamente: una funzione costante, o con un tratto piatto, non è né crescente né iniettiva.
  assert.equal(FU.monotona(() => 1, -1, 1), 'nessuna');
  assert.equal(FU.iniettiva((x) => Math.max(0, x), -2, 2), false);
  assert.equal(FU.iniettiva((x) => (x * x * x) / 4, -3, 3), true);
  assert.equal(FU.iniettiva((x) => x * x - 1, -3, 3), false);
  const f = (x) => x * x;
  const g = (x) => x + 1;
  assert.equal(FU.componi(f, g)(2), 9);
  assert.equal(FU.componi(g, f)(2), 5);
  assert.deepEqual(FU.inversaAffine(2, 1), { m: 0.5, q: -0.5 });
  // L'inversa annulla la funzione: f⁻¹(f(x)) = x.
  for (const [m, q] of [[2, 1], [-3, 4], [0.5, -2]]) {
    const inv = FU.inversaAffine(m, q);
    // L'attrezzo arrotonda al miliardesimo (i numeri finiscono nelle figure).
    for (let x = -3; x <= 3; x++) assert.ok(vicino(inv.m * (m * x + q) + inv.q, x, 1e-6));
  }
  assert.throws(() => FU.inversaAffine(0, 3));
  const t = FU.trasforma(f, { p: 2, s: 1 });
  for (let x = -2; x <= 4; x++) assert.equal(t(x), (x - 2) ** 2 + 1);
  assert.equal(FU.trasforma(Math.sqrt, { k: 2 })(9), 6);
  assert.equal(FU.trasforma(Math.sqrt, { h: -1 })(-4), 2);
});

// ---------------------------------------------------------------------------
// Secondo: le figure, lette dal disegno
// ---------------------------------------------------------------------------

// I pannelli di un piano: un asse x e l'asse y che lo incrocia (frecce di
// spessore 2 senza tinta). La scala viene dalle tacche: lineette di 8 punti
// a cavallo degli assi, una per ogni intero della finestra.
function pannelli(nome) {
  const pr = grezze(nome);
  const ff = pr.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const oriz = ff.filter((q) => q.da.y === q.a.y);
  const vert = ff.filter((q) => q.da.x === q.a.x);
  const tacche = pr.filter((q) => q.t === 'linea' && !q.tinta && q.spessore === 1.6);
  return oriz.map((h) => {
    const x0 = Math.min(h.da.x, h.a.x);
    const x1 = Math.max(h.da.x, h.a.x);
    const v = vert.find((q) => q.da.x >= x0 && q.da.x <= x1 && h.da.y >= Math.min(q.da.y, q.a.y) && h.da.y <= Math.max(q.da.y, q.a.y));
    assert.ok(v, `${nome}: un asse x senza asse y`);
    const X0 = v.da.x;
    const Y0 = h.da.y;
    const y0 = Math.min(v.da.y, v.a.y);
    const y1 = Math.max(v.da.y, v.a.y);
    const tx = tacche.filter((q) => q.da.x === q.a.x && vicino((q.da.y + q.a.y) / 2, Y0, 0.01) && q.da.x >= x0 && q.da.x <= x1).map((q) => q.da.x - X0);
    const ty = tacche.filter((q) => q.da.y === q.a.y && vicino((q.da.x + q.a.x) / 2, X0, 0.01) && q.da.y >= y0 && q.da.y <= y1).map((q) => Y0 - q.da.y);
    // L'unità: prima stimata dalla tacca più vicina, poi quella che mette
    // meglio tutte le tacche (minimi quadrati), perché le posizioni sono
    // arrotondate al decimo. Ogni tacca deve poi stare a meno di 0,15 punti
    // dal suo intero.
    const unita = (ds) => {
      const u0 = Math.min(...ds.map(Math.abs).filter((d) => d > 1));
      const ks = ds.map((d) => Math.round(d / u0));
      return ds.reduce((t, d, i) => t + d * ks[i], 0) / ks.reduce((t, k) => t + k * k, 0);
    };
    const ux = unita(tx);
    const uy = unita(ty);
    for (const d of tx) assert.ok(Math.abs(d - ux * Math.round(d / ux)) < 0.15, `${nome}: tacche x non equidistanti`);
    for (const d of ty) assert.ok(Math.abs(d - uy * Math.round(d / uy)) < 0.15, `${nome}: tacche y non equidistanti`);
    // La finestra in x: dalla prima all'ultima tacca (gli assi sporgono un poco).
    const xmin = Math.min(0, ...tx) / ux;
    const xmax = Math.max(0, ...tx) / ux;
    return {
      x0, x1, y0, y1, X0, Y0, ux, uy, xmin, xmax,
      x: (px) => (px - X0) / ux, y: (py) => (Y0 - py) / uy,
      X: (x) => X0 + ux * x, Y: (y) => Y0 - uy * y,
      contiene: (pt) => pt.x >= x0 - 1 && pt.x <= x1 + 1 && pt.y >= y0 - 1 && pt.y <= y1 + 1,
    };
  }).sort((a, b) => a.x0 - b.x0);
}
const nelPannello = (nome, pn, filtro) => grezze(nome).filter((q) => filtro(q) && pn.contiene(q.t === 'cerchio' || q.t === 'ellisse' ? q.c : q.punti ? q.punti[0] : q.da ?? q.p));

// Le curve di ogni figura, per tinta, scritte qui per esteso.
const sq = Math.sqrt;
const CURVE = {
  'mat-eq-irrazionali': [{ blu: (x) => sq(x + 2), grigio: (x) => -sq(x + 2), verde: (x) => x }],
  'mat-eq-grado-superiore': [{ blu: (x) => x ** 4 - 5 * x * x + 4 }],
  'mat-sis-lineari': [{ blu: (x) => 5 - x, rosso: (x) => x - 1 }, { blu: (x) => 5 - x, rosso: (x) => 2 - x }, { blu: (x) => 5 - x, rosso: (x) => (10 - 2 * x) / 2 }],
  'es-mat-sis-rette': [{ blu: (x) => -x + 4, rosso: (x) => 2 * x - 2 }],
  'mat-fl-dominio': [{ blu: (x) => sq(x + 1) }, { blu: (x) => 1 / (x - 2) }],
  'mat-fl-grafico': [{ blu: (x) => x * x - 2 }, {}],
  'mat-fl-zeri-segno': [{ verde: (x) => ((x + 2) * (x - 1) * (x - 3)) / 2, rosso: (x) => ((x + 2) * (x - 1) * (x - 3)) / 2 }],
  'mat-fl-crescenza': [{ blu: (x) => x ** 3 - 3 * x }],
  'mat-fl-iniettiva': [{ blu: (x) => x * x - 1 }, { blu: (x) => x ** 3 / 4 }],
  'mat-fl-pari-dispari': [{ blu: (x) => 4 - x * x }, { blu: (x) => x ** 3 / 2 }],
  'mat-fl-elementari': [{ blu: (x) => x / 2, verde: (x) => -x + 3, viola: (x) => x * x - 2 }],
  'mat-fl-razionali-irrazionali': [{ blu: (x) => 1 / x }, { verde: (x) => sq(x) }],
  'mat-fl-valore-assoluto': [{ blu: (x) => Math.abs(x - 1) }, { blu: (x) => -x, verde: (x) => x + 1 }],
  'mat-fl-traslazioni': [{ grigio: (x) => x * x, blu: (x) => (x - 2) ** 2 + 1 }],
  'mat-fl-dilatazioni': [{ grigio: (x) => sq(x), blu: (x) => 2 * sq(x), rosso: (x) => -sq(x), verde: (x) => sq(-x) }],
  'mat-fl-inversa': [{ grigio: (x) => x, blu: (x) => 2 * x + 1, verde: (x) => (x - 1) / 2 }],
  'mat-fl-verifica': [{ blu: (x) => sq(x + 3) - 1 }],
  'es-mat-fl-grafico': [{ blu: (x) => (x ** 3 - 4 * x) / 2 }],
};

test('ogni curva disegnata è la funzione della sua lezione, punto per punto, e non ce ne sono altre', () => {
  let controllati = 0;
  for (const [nome, perPannello] of Object.entries(CURVE)) {
    const pp = pannelli(nome);
    assert.equal(pp.length, perPannello.length, `${nome}: pannelli`);
    pp.forEach((pn, i) => {
      const curve = nelPannello(nome, pn, (q) => q.t === 'poly' && q.chiusa === false);
      const tinte = new Set(curve.map((q) => q.bordo));
      assert.deepEqual([...tinte].sort(), Object.keys(perPannello[i]).sort(), `${nome}, pannello ${i + 1}: le tinte delle curve`);
      for (const q of curve) {
        const f = perPannello[i][q.bordo];
        for (const pt of q.punti) {
          // La distanza dalla curva vera, in punti di carta: si cercano i
          // punti della curva nei dintorni (anche l'estremo del dominio, dove
          // la radice parte in verticale) e il più vicino deve stare entro un
          // punto. Le coordinate del disegno sono arrotondate al decimo.
          const x = pn.x(pt.x);
          const candidati = [];
          let prima = null;
          for (let k = -40; k <= 40; k++) {
            const v = x + (k * 0.05) / pn.ux;
            const finito = Number.isFinite(f(v));
            if (finito) candidati.push(v);
            if (prima !== null && prima.finito !== finito) {
              let lo = prima.v; let hi = v;
              for (let j = 0; j < 60; j++) { const m = (lo + hi) / 2; if (Number.isFinite(f(m)) === finito) hi = m; else lo = m; }
              candidati.push(finito ? hi : lo);
            }
            prima = { v, finito };
          }
          const dist = Math.min(...candidati.filter((v) => Number.isFinite(f(v))).map((v) => Math.hypot(pn.X(v) - pt.x, pn.Y(f(v)) - pt.y)));
          assert.ok(dist <= 1, `${nome}, pannello ${i + 1}, ${q.bordo}: il punto (${x.toFixed(3)}; ${pn.y(pt.y).toFixed(3)}) è a ${dist.toFixed(2)} punti dalla curva`);
          controllati++;
        }
      }
    });
  }
  assert.ok(controllati > 2000, `${controllati} punti`);
});

// I punti segnati, per figura e pannello: [x, y, tinta, pieno].
const PUNTI = {
  'mat-eq-irrazionali': [[[2, 2, 'verde', true], [-1, -1, 'rosso', false]]],
  'mat-eq-grado-superiore': [[[-2, 0, 'rosso', true], [-1, 0, 'rosso', true], [1, 0, 'rosso', true], [2, 0, 'rosso', true]]],
  'mat-sis-lineari': [[[3, 2, 'base', true]], [], []],
  'mat-fl-dominio': [[[-1, 0, 'verde', true]], [[2, 0, 'rosso', false]]],
  'mat-fl-grafico': [[[1, -1, 'rosso', true]], [[1, -sq(3), 'rosso', true], [1, sq(3), 'rosso', true]]],
  'mat-fl-zeri-segno': [[[-2, 0, 'base', false], [1, 0, 'base', false], [3, 0, 'base', false]]],
  'mat-fl-crescenza': [[[-1, 2, 'viola', true], [1, -2, 'viola', true]]],
  'mat-fl-iniettiva': [[[-sq(3), 2, 'rosso', true], [sq(3), 2, 'rosso', true]], [[2, 2, 'rosso', true]]],
  'mat-fl-pari-dispari': [[[-1.5, 1.75, 'viola', true], [1.5, 1.75, 'viola', true]], [[-1.5, -1.6875, 'viola', true], [1.5, 1.6875, 'viola', true]]],
  'mat-fl-razionali-irrazionali': [[], [[0, 0, 'verde', true], [4, 2, 'verde', true]]],
  'mat-fl-valore-assoluto': [[[1, 0, 'blu', true]], [[1, -1, 'blu', false], [1, 2, 'verde', true]]],
  'mat-fl-traslazioni': [[[0, 0, 'grigio', true], [2, 1, 'blu', true]]],
  'mat-fl-inversa': [[[1, 3, 'blu', true], [3, 1, 'verde', true]]],
  'mat-fl-verifica': [[[-3, -1, 'blu', true]]],
  'es-mat-sis-rette': [[]],
  'es-mat-fl-grafico': [[]],
};

test('i punti segnati sono quelli dei conti: posizione, tinta, pieno o vuoto', () => {
  for (const [nome, perPannello] of Object.entries(PUNTI)) {
    const pp = pannelli(nome);
    pp.forEach((pn, i) => {
      const cerchi = nelPannello(nome, pn, (q) => q.t === 'cerchio');
      // Ogni punto atteso ha il suo cerchio, a meno di 0,05 unità (le
      // posizioni sono arrotondate al decimo di punto), e non ce ne sono altri.
      assert.equal(cerchi.length, perPannello[i].length, `${nome}, pannello ${i + 1}: quanti punti`);
      for (const [x, y, t, pieno] of perPannello[i]) {
        const c = cerchi.find((q) => vicino(pn.x(q.c.x), x, 0.05) && vicino(pn.y(q.c.y), y, 0.05));
        assert.ok(c, `${nome}, pannello ${i + 1}: manca il punto (${x}; ${y})`);
        assert.equal(c.bordo, t, `${nome}: tinta del punto (${x}; ${y})`);
        assert.equal(c.riempi === c.bordo, pieno, `${nome}: il punto (${x}; ${y}) è ${pieno ? 'pieno' : 'vuoto'}`);
      }
    });
  }
  // I conti, rifatti qui: la curva passa davvero per ogni punto (dove c'è una curva sola).
  assert.ok(vicino((1.5) ** 3 / 2, 1.6875, 1e-12));
  assert.ok(vicino(4 - 1.5 ** 2, 1.75, 1e-12));
});

test('equazione fratta: crocette sui numeri esclusi, la candidata 0 scartata, la 1 accettata', () => {
  const pr = grezze('mat-eq-fratte');
  const tt = pr.filter((q) => q.t === 'testo');
  // Le due rette: righe con le tacche e i numeri grigi.
  const righe = [...new Set(pr.filter((q) => q.t === 'linea' && q.tinta === 'base' && q.spessore === 1.8).map((q) => q.da.y))].sort((a, b) => a - b);
  assert.equal(righe.length, 2);
  const rettaDi = (y) => {
    const n = tt.filter((q) => q.tinta === 'tenue' && q.p.y > y && q.p.y < y + 30 && !Number.isNaN(letto(q.testo)));
    const u = (n[1].p.x - n[0].p.x) / (letto(n[1].testo) - letto(n[0].testo));
    return (px) => letto(n[0].testo) + (px - n[0].p.x) / u;
  };
  const v0 = rettaDi(righe[0]);
  const v1 = rettaDi(righe[1]);
  // Le crocette: coppie di linee rosse incrociate. Il loro centro è il numero escluso.
  const centri = (y) => {
    const ll = pr.filter((q) => q.t === 'linea' && q.tinta === 'rosso' && q.spessore === 2.4 && vicino((q.da.y + q.a.y) / 2, y, 0.1));
    return [...new Set(ll.map((q) => Math.round(((q.da.x + q.a.x) / 2) * 10) / 10))];
  };
  assert.deepEqual(centri(righe[0]).map((x) => Math.round(v0(x) * 100) / 100).sort(), [0, 2]);
  assert.deepEqual(centri(righe[1]).map((x) => Math.round(v1(x) * 100) / 100), [0]);
  const pallini = pr.filter((q) => q.t === 'cerchio' && q.c.y === righe[1]).map((q) => [Math.round(v1(q.c.x) * 100) / 100, q.riempi === 'verde']).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(pallini, [[0, false], [1, true]]);
  // Le scritte « scartata » sotto lo 0 e « accettata » sotto l'1.
  const sotto = (chiave) => tt.filter((q) => q.chiave === chiave).map((q) => Math.round(v1(q.p.x) * 100) / 100);
  assert.deepEqual(sotto('mat.eq.scartata'), [0]);
  assert.deepEqual(sotto('mat.eq.accettata'), [1]);
  // Le soluzioni di x² − x = 0 sono 0 e 1, sostituendo gli interi.
  const sol = [];
  for (let x = -5; x <= 5; x++) if (x * x - x === 0) sol.push(x);
  assert.deepEqual(sol, [0, 1]);
});

test('sistema di disequazioni: le tre rette dicono x² − 4 < 0, x ≥ 1 e la loro intersezione 1 ≤ x < 2', () => {
  const pr = grezze('mat-sis-disequazioni');
  const tt = pr.filter((q) => q.t === 'testo');
  const righe = [...new Set(pr.filter((q) => q.t === 'linea' && q.tinta === 'base' && q.spessore === 1.8).map((q) => q.da.y))].sort((a, b) => a - b);
  assert.equal(righe.length, 3);
  const condizioni = [(x) => x * x - 4 < 0, (x) => x - 1 >= 0, (x) => x * x - 4 < 0 && x - 1 >= 0];
  righe.forEach((y, i) => {
    const n = tt.filter((q) => q.tinta === 'tenue' && q.p.y > y && q.p.y < y + 30 && !Number.isNaN(letto(q.testo)));
    const u = (n[1].p.x - n[0].p.x) / (letto(n[1].testo) - letto(n[0].testo));
    const X = (v) => n[0].p.x + (v - letto(n[0].testo)) * u;
    const tratti = pr.filter((q) => q.t === 'linea' && q.spessore === 5 && q.da.y === y);
    const pallini = pr.filter((q) => q.t === 'cerchio' && q.c.y === y);
    for (let v = -3; v <= 4; v += 0.5) {
      const pallino = pallini.find((q) => vicino(q.c.x, X(v), 0.2));
      const coperto = tratti.some((q) => Math.min(q.da.x, q.a.x) - 0.2 <= X(v) && X(v) <= Math.max(q.da.x, q.a.x) + 0.2);
      // Negli estremi decide il pallino (pieno compreso, vuoto escluso); altrove il tratto.
      const preso = pallino ? pallino.riempi === pallino.bordo : coperto;
      assert.equal(preso, condizioni[i](v), `riga ${i + 1}, x = ${v}`);
    }
    // La riga del risultato è verde, le altre blu.
    for (const q of tratti) assert.equal(q.tinta, i === 2 ? 'verde' : 'blu');
  });
  for (const q of FE.SISTEMA_DISEQUAZIONI) assert.ok(tt.some((x) => x.testo === q.scritta), q.scritta);
});

test('sistemi lineari: le scritte sono le equazioni delle rette, e il tipo di soluzione quello dei conti', () => {
  const tt = testi('mat-sis-lineari');
  const titoli = tt.filter((q) => q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => q.chiave);
  assert.deepEqual(titoli, ['mat.eq.una', 'mat.eq.nessuna', 'mat.eq.infinite']);
  const eq = [['x + y = 5', 'x − y = 1'], ['x + y = 5', 'x + y = 2'], ['x + y = 5', '2x + 2y = 10']];
  assert.deepEqual(FE.SISTEMI.map((s) => s.scritte), eq);
  for (const s of FE.SISTEMI) for (const e of s.scritte) assert.ok(tt.some((q) => q.testo === e), e);
  assert.ok(tt.some((q) => q.testo === '(3; 2)'));
  // Il terzo sistema è la stessa retta: la rossa tratteggiata sopra la blu.
  const pn = pannelli('mat-sis-lineari')[2];
  const rossa = nelPannello('mat-sis-lineari', pn, (q) => q.t === 'poly' && q.bordo === 'rosso');
  assert.equal(rossa.length, 1);
  assert.ok(rossa[0].tratteggio);
});

test('il diagramma a frecce di x²: una freccia per ogni x, verso il suo quadrato; l’immagine è {0; 1; 4}', () => {
  const pr = grezze('mat-fl-definizione');
  const ell = pr.filter((q) => q.t === 'ellisse').sort((a, b) => a.c.x - b.c.x);
  assert.equal(ell.length, 2);
  const dentro = (e, p) => ((p.x - e.c.x) / e.rx) ** 2 + ((p.y - e.c.y) / e.ry) ** 2 < 1;
  const tt = pr.filter((q) => q.t === 'testo');
  const A = tt.filter((q) => dentro(ell[0], q.p) && !Number.isNaN(letto(q.testo)));
  const B = tt.filter((q) => dentro(ell[1], q.p) && !Number.isNaN(letto(q.testo)));
  assert.deepEqual(A.map((q) => letto(q.testo)).sort((a, b) => a - b), [-2, -1, 0, 1, 2]);
  assert.deepEqual(B.map((q) => letto(q.testo)).sort((a, b) => a - b), [0, 1, 2, 3, 4]);
  const frecce = pr.filter((q) => q.t === 'freccia');
  for (const a of A) {
    const da = frecce.filter((q) => vicino(q.da.y, a.p.y, 0.5) && q.da.x < ell[0].c.x + ell[0].rx);
    assert.equal(da.length, 1, `da ${a.testo} deve partire una freccia sola`);
    const arrivo = B.find((b) => vicino(b.p.y, da[0].a.y, 0.5));
    assert.equal(letto(arrivo.testo), letto(a.testo) ** 2, `${a.testo} va a ${arrivo.testo}`);
  }
  // In verde gli elementi raggiunti, in grigio gli altri.
  const raggiunti = new Set(A.map((q) => letto(q.testo) ** 2));
  for (const b of B) assert.equal(b.tinta, raggiunti.has(letto(b.testo)) ? 'verde' : 'tenue', b.testo);
  assert.ok(tt.some((q) => q.testo === '{0; 1; 4}'));
});

test('il diagramma dell’esercizio non è una funzione: da a partono due frecce, da c nessuna', () => {
  const pr = grezze('es-mat-fl-diagramma');
  const tt = pr.filter((q) => q.t === 'testo');
  const frecce = pr.filter((q) => q.t === 'freccia');
  const conta = (lettera) => frecce.filter((q) => vicino(q.da.y, tt.find((x) => x.testo === lettera).p.y, 0.5)).length;
  assert.deepEqual(['a', 'b', 'c'].map(conta), [2, 1, 0]);
});

test('zeri e segno: la fascia dice i segni che si ottengono sostituendo, e il verde sta sopra l’asse', () => {
  const nome = 'mat-fl-zeri-segno';
  const f = (x) => ((x + 2) * (x - 1) * (x - 3)) / 2;
  const [pn] = pannelli(nome);
  const fascia = testi(nome).filter((q) => q.p.y === 318).sort((a, b) => a.p.x - b.p.x);
  const attesi = [];
  const prove = [-2.5, -2, 0, 1, 2, 3, 3.5];
  for (const x of prove) attesi.push(f(x) === 0 ? '0' : f(x) > 0 ? '+' : '−');
  assert.deepEqual(fascia.map((q) => q.testo), attesi);
  // Ogni segno sta nel suo tratto: il + fra −2 e 1, eccetera.
  fascia.forEach((q, i) => assert.ok(vicino(pn.x(q.p.x), prove[i], 0.6) || (q.testo === '0' && vicino(pn.x(q.p.x), prove[i], 0.01)), `${q.testo} fuori posto`));
  for (const q of nelPannello(nome, pn, (x) => x.t === 'poly')) {
    for (const pt of q.punti) {
      if (q.bordo === 'verde') assert.ok(pt.y <= pn.Y0 + 0.2);
      else assert.ok(pt.y >= pn.Y0 - 0.2);
    }
  }
});

test('crescenza: le frecce della fascia salgono dove la curva sale, e le linee tratteggiate sono a x = −1 e x = 1', () => {
  const nome = 'mat-fl-crescenza';
  const [pn] = pannelli(nome);
  // I punti in cui la derivata 3x² − 3 vale zero.
  const critici = [-1, 1];
  const tratteggi = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'viola').map((q) => Math.round(pn.x(q.da.x) * 100) / 100).sort((a, b) => a - b);
  assert.deepEqual(tratteggi, critici);
  const curva = nelPannello(nome, pn, (q) => q.t === 'poly').flatMap((q) => q.punti);
  const frecce = grezze(nome).filter((q) => q.t === 'freccia' && (q.tinta === 'verde' || q.tinta === 'rosso')).sort((a, b) => a.da.x - b.da.x);
  assert.equal(frecce.length, 3);
  for (const fr of frecce) {
    const sale = fr.a.y < fr.da.y;
    assert.equal(fr.tinta, sale ? 'verde' : 'rosso');
    // I punti della curva sotto la freccia: in y salgono (in pixel scendono) se la freccia sale.
    const sotto = curva.filter((p) => p.x > Math.min(fr.da.x, fr.a.x) && p.x < Math.max(fr.da.x, fr.a.x)).sort((a, b) => a.x - b.x);
    assert.ok(sotto.length > 5);
    for (let i = 1; i < sotto.length; i++) assert.ok(sale ? sotto[i].y <= sotto[i - 1].y + 0.11 : sotto[i].y >= sotto[i - 1].y - 0.11, 'la curva va dall’altra parte');
  }
  assert.ok(testi(nome).some((q) => q.testo === '(−1; 2)'));
  assert.ok(testi(nome).some((q) => q.testo === '(1; −2)'));
});

test('retta verticale e retta orizzontale: la circonferenza ha due punti su x = 1, x² − 1 due punti su y = 2', () => {
  const [p1, p2] = pannelli('mat-fl-grafico');
  for (const pn of [p1, p2]) {
    const v = nelPannello('mat-fl-grafico', pn, (q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso');
    assert.equal(v.length, 1);
    assert.ok(vicino(pn.x(v[0].da.x), 1, 0.01) && v[0].da.x === v[0].a.x);
  }
  // La circonferenza: centro nell'origine, raggio 2, scala uguale sui due assi.
  const [c] = nelPannello('mat-fl-grafico', p2, (q) => q.t === 'ellisse');
  assert.ok(vicino(p2.x(c.c.x), 0, 0.01) && vicino(p2.y(c.c.y), 0, 0.01));
  assert.ok(vicino(c.rx / p2.ux, 2, 0.01) && vicino(c.ry / p2.uy, 2, 0.01));
  assert.ok(Math.abs(p2.ux / p2.uy - 1) < 0.005);
  const [q1, q2] = pannelli('mat-fl-iniettiva');
  for (const [pn, n] of [[q1, 2], [q2, 1]]) {
    const h = nelPannello('mat-fl-iniettiva', pn, (q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso');
    assert.equal(h.length, 1);
    assert.ok(vicino(pn.y(h[0].da.y), 2, 0.01));
    assert.equal(nelPannello('mat-fl-iniettiva', pn, (q) => q.t === 'cerchio').length, n);
  }
});

test('inversa: la retta verde è lo specchio della blu rispetto a y = x', () => {
  const nome = 'mat-fl-inversa';
  const [pn] = pannelli(nome);
  assert.ok(Math.abs(pn.ux / pn.uy - 1) < 0.005, 'serve la stessa scala sui due assi');
  const curva = (t) => nelPannello(nome, pn, (q) => q.t === 'poly' && q.bordo === t)[0].punti.map((p) => [pn.x(p.x), pn.y(p.y)]);
  const blu = curva('blu');
  const verde = curva('verde');
  // Ogni punto (a; b) della blu, scambiato in (b; a), sta sulla retta verde.
  const [[x1, y1], [x2, y2]] = verde;
  const m = (y2 - y1) / (x2 - x1);
  for (const [a, b] of blu) assert.ok(vicino(y1 + m * (b - x1), a, 0.01), `(${b}; ${a})`);
  assert.ok(testi(nome).some((q) => q.testo === '(1; 3)') && testi(nome).some((q) => q.testo === '(3; 1)'));
});

test('traslazione: il vertice va da (0; 0) a (2; 1), e le frecce dicono 2 a destra e 1 in alto', () => {
  const nome = 'mat-fl-traslazioni';
  const [pn] = pannelli(nome);
  const fr = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === 'rosso').map((q) => [pn.x(q.a.x) - pn.x(q.da.x), pn.y(q.a.y) - pn.y(q.da.y)]);
  assert.equal(fr.length, 2);
  const oriz = fr.find(([, dy]) => Math.abs(dy) < 0.01);
  const vert = fr.find(([dx]) => Math.abs(dx) < 0.01);
  assert.ok(oriz && vicino(oriz[0], 2, 0.4) && oriz[0] > 0);
  assert.ok(vert && vicino(vert[1], 1, 0.3) && vert[1] > 0);
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.fl.destra'], lang), [2]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.fl.alto'], lang), [1]);
  }
});

test('pari e dispari: i punti sono simmetrici rispetto all’asse y e all’origine', () => {
  const [p1, p2] = pannelli('mat-fl-pari-dispari');
  const pts = (pn) => nelPannello('mat-fl-pari-dispari', pn, (q) => q.t === 'cerchio').map((q) => [pn.x(q.c.x), pn.y(q.c.y)]).sort((a, b) => a[0] - b[0]);
  const [a, b] = pts(p1);
  assert.ok(vicino(a[0], -b[0]) && vicino(a[1], b[1]));
  const [c, d] = pts(p2);
  assert.ok(vicino(c[0], -d[0]) && vicino(c[1], -d[1]));
});

test('composizione: le macchine danno f(g(2)) = 9 e g(f(2)) = 5, nell’ordine disegnato', () => {
  const tt = testi('mat-fl-composizione');
  const f = (x) => x * x;
  const g = (x) => x + 1;
  for (const [titolo, prima, poi] of [['f(g(2)) = 9', g, f], ['g(f(2)) = 5', f, g]]) {
    const t = tt.find((q) => q.testo === titolo);
    assert.ok(t, titolo);
    const riga = tt.filter((q) => q.p.y > t.p.y && q.p.y < t.p.y + 60).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
    const x = letto(riga[0]);
    assert.equal(x, 2);
    assert.equal(letto(riga[2]), prima(x));
    assert.equal(letto(riga[4]), poi(prima(x)));
    assert.equal(riga[1], prima === g ? 'g(x) = x + 1' : 'f(x) = x²');
    assert.equal(riga[3], poi === g ? 'g(x) = x + 1' : 'f(x) = x²');
  }
});

test('i domini segnati in verde sono quelli delle formule', () => {
  const [p1, p2] = pannelli('mat-fl-dominio');
  for (const [pn, ok] of [[p1, (x) => x + 1 >= 0], [p2, (x) => x - 2 !== 0]]) {
    const verdi = nelPannello('mat-fl-dominio', pn, (q) => q.t === 'linea' && q.tinta === 'verde' && q.spessore === 5);
    // Si provano i quarti fra gli interi: gli estremi interi li decidono i pallini.
    for (let x = Math.round(pn.xmin) + 0.25; x < Math.round(pn.xmax); x += 0.25) {
      if (Number.isInteger(x)) continue;
      const coperto = verdi.some((q) => pn.x(Math.min(q.da.x, q.a.x)) <= x + 1e-6 && x - 1e-6 <= pn.x(Math.max(q.da.x, q.a.x)));
      assert.equal(coperto, ok(x), `pannello ${pn === p1 ? 1 : 2}, x = ${x}`);
    }
  }
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.fl.domF'], lang), [-1]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.fl.domG'], lang), [2]);
  }
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole delle figure esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of grezze(nome)) if (q.chiave) chiavi.add(q.chiave);
    const d = F.figura(nome).didascaliaChiave;
    if (d) chiavi.add(d);
  }
  assert.ok(chiavi.size >= 50, `solo ${chiavi.size} chiavi`);
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k], `${k} (${lang})`);
});

test('le didascalie e le scritte con numeri dicono gli stessi numeri nelle quattro lingue', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.eq.') || k.startsWith('mat.fl.'));
  assert.ok(chiavi.length >= 50);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  // Qualche numero che le didascalie devono dire, perché la figura lo mostra.
  assert.deepEqual(A.numeriIn(DICT.it['mat.eq.sisDisDid'], 'it'), [1, 2]);
  assert.deepEqual(A.numeriIn(DICT.it['mat.fl.composizioneDid'], 'it'), [2, 9, 5]);
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

const reticolo = (q) => q.t === 'linea' && q.tinta === 'tenue' && (q.spessore ?? 1) <= 1 && !q.tratteggio;
const nomeAsse = (q) => q.t === 'testo' && q.corsivo === true;
function senza(nome, togli) {
  const out = [];
  for (const q of grezze(nome)) {
    const asse = q.t === 'freccia' && !q.tinta && q.spessore === 2;
    for (const e of F.espandi([q])) out.push(togli(e, asse) ? { t: 'nulla' } : e);
  }
  return out;
}

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una curva, un asse o un contorno, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => reticolo(e) || nomeAsse(e)), scritta), []);
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e, asse) => reticolo(e) || asse || (e.t === 'testo' && !nomeAsse(e))), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'es-mat-fl-diagramma', 'es-mat-fl-grafico', 'es-mat-sis-rette',
    'mat-eq-fratte', 'mat-eq-grado-superiore', 'mat-eq-irrazionali',
    'mat-fl-composizione', 'mat-fl-crescenza', 'mat-fl-definizione', 'mat-fl-dilatazioni', 'mat-fl-dominio',
    'mat-fl-elementari', 'mat-fl-grafico', 'mat-fl-iniettiva', 'mat-fl-inversa', 'mat-fl-pari-dispari',
    'mat-fl-razionali-irrazionali', 'mat-fl-traslazioni', 'mat-fl-valore-assoluto', 'mat-fl-verifica', 'mat-fl-zeri-segno',
    'mat-sis-disequazioni', 'mat-sis-lineari',
  ]);
});
