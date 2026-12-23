// I controlli del secondo grado (liceo, 1º anno).
//
// Una figura sbagliata di matematica insegna un errore con l'autorità di un
// disegno: una parabola che taglia l'asse in 2,5 mentre la lezione dice 2, un
// tratto verde dove il trinomio è negativo, una tabella dei segni con un segno
// girato. Qui si controllano quattro cose. Primo: gli attrezzi
// (secondoGrado.ts), rifacendo i conti per un'altra strada: i trinomi sono
// costruiti dalle loro soluzioni, e le disequazioni si provano sostituendo i
// numeri. Secondo: ogni figura, letta dal disegno con mezzi del test (gli
// assi, le tacche, i numeri scritti, i punti dei tracciati), dice i numeri
// della sua lezione, scritti qui per esteso. Terzo: le parole delle quattro
// lingue dicono gli stessi numeri e le stesse soluzioni. Quarto: nessuna
// scritta tocca un'altra scritta o una curva, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const S = require(path.join(dir, 'geometry', 'secondoGrado.js'));
const FS = require(path.join(dir, 'geometry', 'figureSecondoGrado.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => n.startsWith('mat-sg-') || n.startsWith('es-mat-sg-'));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const f = (t, x) => t.a * x * x + t.b * x + t.c;
// Un numero scritto in una figura: meno tipografico, virgola decimale.
const letto = (s) => (typeof s === 'string' && /^−?\d+(,\d+)?$/.test(s) ? Number(s.replace('−', '-').replace(',', '.')) : NaN);
// Le soluzioni intere di un trinomio, trovate sostituendo: tutte quelle delle
// lezioni sono numeri interi, ed è la strada che userebbe uno studente.
const interiCheAnnullano = (t, da = -30, a = 30) => {
  const out = [];
  for (let x = da; x <= a; x++) if (f(t, x) === 0) out.push(x);
  return out;
};

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

// I trinomi costruiti dalle loro soluzioni: k(x − r)(x − s) = kx² − k(r + s)x + krs.
const RADICI = [-3, -1.5, 0, 0.5, 2, 4];
const FATTORI = [1, -1, 2, -0.5];
const COSTRUITI = [];
for (const k of FATTORI) {
  for (const r of RADICI) {
    for (const s of RADICI) {
      if (s < r) continue;
      COSTRUITI.push({ t: { a: k, b: -k * (r + s), c: k * r * s }, radici: r === s ? [r] : [r, s] });
    }
  }
}
// E quelli senza soluzioni: k((x − h)² + m) con m > 0.
const SENZA = [];
for (const k of FATTORI) for (const h of [-2, 0, 1.5]) for (const m of [0.5, 3]) SENZA.push({ a: k, b: -2 * k * h, c: k * (h * h + m) });

test('soluzioni: un trinomio costruito dalle sue soluzioni le restituisce, in ordine', () => {
  for (const { t, radici } of COSTRUITI) assert.deepEqual(S.soluzioni(t), radici, JSON.stringify(t));
  for (const t of SENZA) assert.deepEqual(S.soluzioni(t), [], JSON.stringify(t));
});

test('discriminante e numero delle soluzioni vanno d’accordo', () => {
  for (const { t, radici } of COSTRUITI) {
    const d = S.discriminante(t);
    if (radici.length === 2) assert.ok(d > 0, JSON.stringify(t));
    else assert.ok(Math.abs(d) < 1e-9, JSON.stringify(t));
    assert.equal(S.quanteSoluzioni(t), radici.length);
  }
  for (const t of SENZA) {
    assert.ok(S.discriminante(t) < 0);
    assert.equal(S.quanteSoluzioni(t), 0);
  }
  assert.equal(S.discriminante({ a: 1, b: -5, c: 6 }), 1);
  assert.equal(S.discriminante({ a: 1, b: -2, c: -3 }), 16);
});

test('somma e prodotto (Viète) sono quelli delle soluzioni', () => {
  for (const { t, radici } of COSTRUITI) {
    const [r, s] = radici.length === 2 ? radici : [radici[0], radici[0]];
    const sp = S.sommaProdotto(t);
    assert.ok(Math.abs(sp.somma - (r + s)) < 1e-9 && Math.abs(sp.prodotto - r * s) < 1e-9, JSON.stringify(t));
  }
});

test('il vertice sta a metà fra le soluzioni ed è il punto più basso (a > 0) o più alto (a < 0)', () => {
  for (const { t, radici } of COSTRUITI) {
    const v = S.vertice(t);
    const centro = radici.length === 2 ? (radici[0] + radici[1]) / 2 : radici[0];
    assert.ok(Math.abs(v.x - centro) < 1e-9, JSON.stringify(t));
    assert.ok(Math.abs(v.y - f(t, v.x)) < 1e-9);
    for (const d of [-0.3, 0.3]) assert.ok(t.a > 0 ? f(t, v.x + d) > v.y : f(t, v.x + d) < v.y);
  }
});

test('con a = 0 non è un’equazione di secondo grado: gli attrezzi rifiutano', () => {
  assert.throws(() => S.discriminante({ a: 0, b: 2, c: 1 }));
  assert.throws(() => S.soluzioni({ a: 0, b: 2, c: 1 }));
  assert.throws(() => S.vertice({ a: 0, b: 2, c: 1 }));
  assert.throws(() => S.risolviDisequazione({ a: 0, b: 2, c: 1 }, '>'));
});

const VERSI = { '>': (v) => v > 0, '>=': (v) => v >= 0, '<': (v) => v < 0, '<=': (v) => v <= 0 };
// Il segno, con le soluzioni che valgono zero esattamente anche se il conto
// in virgola mobile lascia un resto di 1e-16.
const segnoVero = (v) => (Math.abs(v) < 1e-9 ? 0 : v);
const PROVE = (() => {
  const xs = [];
  for (let x = -8; x <= 8; x += 0.25) xs.push(x);
  for (const r of RADICI) xs.push(r, r - 1e-3, r + 1e-3);
  return xs;
})();

test('disequazioni: ogni numero sta nell’insieme delle soluzioni se e solo se sostituito la soddisfa', () => {
  for (const t of [...COSTRUITI.map((c) => c.t), ...SENZA]) {
    for (const [verso, vale] of Object.entries(VERSI)) {
      const insieme = S.risolviDisequazione(t, verso);
      for (const x of PROVE) assert.equal(S.contiene(insieme, x), vale(segnoVero(f(t, x))), `${JSON.stringify(t)} ${verso} 0 in x = ${x}`);
      // Gli intervalli sono in ordine, separati, e finiscono nelle soluzioni o all'infinito.
      for (let i = 0; i < insieme.length; i++) {
        const q = insieme[i];
        assert.ok(q.da <= q.a);
        if (i > 0) assert.ok(insieme[i - 1].a < q.da || (insieme[i - 1].a === q.da && !(insieme[i - 1].aIncluso && q.daIncluso)));
        for (const e of [q.da, q.a]) assert.ok(!Number.isFinite(e) || S.soluzioni(t).includes(e));
      }
    }
  }
});

test('disequazioni: i casi delle lezioni, per esteso', () => {
  const R = (da, a, di = false, ai = false) => ({ da, a, daIncluso: di, aIncluso: ai });
  const I = Infinity;
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -5, c: 6 }, '>'), [R(-I, 2), R(3, I)]);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -5, c: 6 }, '>='), [R(-I, 2, false, true), R(3, I, true, false)]);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -5, c: 6 }, '<'), [R(2, 3)]);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -5, c: 6 }, '<='), [R(2, 3, true, true)]);
  // Δ = 0: x² − 4x + 4 = (x − 2)².
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -4, c: 4 }, '>'), [R(-I, 2), R(2, I)]);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -4, c: 4 }, '>='), [R(-I, I)]);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -4, c: 4 }, '<'), []);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: -4, c: 4 }, '<='), [R(2, 2, true, true)]);
  // Δ < 0.
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: 2, c: 3 }, '>'), [R(-I, I)]);
  assert.deepEqual(S.risolviDisequazione({ a: 1, b: 2, c: 3 }, '<'), []);
  assert.deepEqual(S.risolviDisequazione({ a: -1, b: 0, c: 4 }, '>'), [R(-2, 2)]);
});

test('tabella dei segni: i segni sono quelli che si ottengono sostituendo i numeri', () => {
  const casi = [
    { num: [{ m: 1, q: 3, nome: 'x + 3' }, { m: 1, q: -1, nome: 'x − 1' }], den: [] },
    { num: [{ m: 1, q: -2, nome: 'x − 2' }], den: [{ m: 1, q: 1, nome: 'x + 1' }] },
    { num: [{ m: -2, q: 4, nome: '−2x + 4' }, { m: 1, q: 0, nome: 'x' }], den: [{ m: 3, q: 3, nome: '3x + 3' }] },
  ];
  const valoreDi = (c, x) => c.num.reduce((p, g) => p * (g.m * x + g.q), 1) / c.den.reduce((p, g) => p * (g.m * x + g.q), 1);
  for (const c of casi) {
    const tab = S.tabellaSegni(c.num, c.den);
    const zeri = [...c.num, ...c.den].map((g) => -g.q / g.m || 0).sort((x, y) => x - y);
    assert.deepEqual(tab.punti, zeri);
    // Un numero di prova dentro ogni tratto.
    const prove = [zeri[0] - 0.7, ...zeri.slice(1).map((z, i) => (zeri[i] + z) / 2), zeri[zeri.length - 1] + 0.7];
    prove.forEach((x, k) => {
      assert.equal(tab.risultato[k], Math.sign(valoreDi(c, x)), `${JSON.stringify(c.num)} tratto ${k}`);
      tab.righe.forEach((r, j) => {
        const g = [...c.num, ...c.den][j];
        assert.equal(r.segni[k], Math.sign(g.m * x + g.q));
      });
    });
    // Nei punti critici: zero se si annulla il numeratore, impossibile se il denominatore.
    tab.punti.forEach((p, k) => assert.equal(tab.neiPunti[k], c.den.some((g) => -g.q / g.m === p) ? null : 0));
    for (const [verso, vale] of Object.entries(VERSI)) {
      const insieme = S.soluzioniDallaTabella(tab, verso);
      for (let x = -6; x <= 6; x += 0.25) {
        const den = c.den.reduce((p, g) => p * (g.m * x + g.q), 1);
        const atteso = den !== 0 && vale(segnoVero(valoreDi(c, x)));
        assert.equal(S.contiene(insieme, x), atteso, `${verso} in x = ${x}`);
      }
    }
  }
  // Due strade per la stessa disequazione: (x + 3)(x − 1) = x² + 2x − 3.
  const tab = S.tabellaSegni([{ m: 1, q: 3, nome: 'x + 3' }, { m: 1, q: -1, nome: 'x − 1' }]);
  for (const verso of Object.keys(VERSI)) assert.deepEqual(S.soluzioniDallaTabella(tab, verso), S.risolviDisequazione({ a: 1, b: 2, c: -3 }, verso));
});

test('le soluzioni si scrivono come le scrive ogni lingua', () => {
  const R = (da, a, di = false, ai = false) => ({ da, a, daIncluso: di, aIncluso: ai });
  const I = Infinity;
  const fuori = [R(-I, 2), R(3, I)];
  assert.equal(S.scriviIntervalli(fuori, 'it'), ']−∞; 2[ ∪ ]3; +∞[');
  assert.equal(S.scriviIntervalli(fuori, 'fr'), ']−∞; 2[ ∪ ]3; +∞[');
  assert.equal(S.scriviIntervalli(fuori, 'de'), ']−∞; 2[ ∪ ]3; +∞[');
  assert.equal(S.scriviIntervalli(fuori, 'en'), '(−∞, 2) ∪ (3, +∞)');
  assert.equal(S.scriviIntervalli([R(-1, 3, true, true)], 'it'), '[−1; 3]');
  assert.equal(S.scriviIntervalli([R(-1, 3, true, true)], 'en'), '[−1, 3]');
  assert.equal(S.scriviIntervalli([R(-I, 0.5)], 'it'), ']−∞; 0,5[');
  assert.equal(S.scriviIntervalli([R(-I, 0.5)], 'de'), ']−∞; 0.5[');
  assert.equal(S.scriviIntervalli([R(2, 2, true, true)], 'fr'), '{2}');
  assert.equal(S.scriviIntervalli([], 'de'), '∅');
  assert.equal(S.scriviIntervalli([R(-I, I)], 'en'), 'ℝ');
  assert.equal(S.scriviDisuguaglianze(fuori, 'it'), 'x < 2 oppure x > 3');
  assert.equal(S.scriviDisuguaglianze(fuori, 'fr'), 'x < 2 ou x > 3');
  assert.equal(S.scriviDisuguaglianze(fuori, 'de'), 'x < 2 oder x > 3');
  assert.equal(S.scriviDisuguaglianze(fuori, 'en'), 'x < 2 or x > 3');
  assert.equal(S.scriviDisuguaglianze([R(-1, 3, true, false)], 'it'), '−1 ≤ x < 3');
  assert.equal(S.scriviDisuguaglianze([R(-I, 2), R(2, I)], 'it'), 'x ≠ 2');
  assert.equal(S.scriviDisuguaglianze([R(2, 2, true, true)], 'en'), 'x = 2');
  assert.equal(S.scriviDisuguaglianze([R(1, I, true)], 'de'), 'x ≥ 1');
  assert.equal(S.scriviDisuguaglianze([R(-I, 1.5, false, true)], 'fr'), 'x ≤ 1,5');
  assert.equal(S.scriviTrinomio({ a: 1, b: -5, c: 6 }), 'x² − 5x + 6');
  assert.equal(S.scriviTrinomio({ a: -1, b: 0, c: 4 }), '−x² + 4');
  assert.equal(S.scriviTrinomio({ a: 2, b: -3, c: 0 }), '2x² − 3x');
  assert.equal(S.scriviTrinomio({ a: 0.5, b: 1, c: -1 }, 'it'), '0,5x² + x − 1');
  assert.equal(S.scriviTrinomio({ a: 0.5, b: 1, c: -1 }, 'de'), '0.5x² + x − 1');
});

// ---------------------------------------------------------------------------
// Secondo: le figure, lette dal disegno
// ---------------------------------------------------------------------------

// I trinomi delle lezioni, scritti per esteso: le figure li prendono da
// ESEMPI, e qui si controlla che ESEMPI dica proprio questi.
const LEZIONE = {
  equazione: [1, -5, 6], pura: [1, 0, -4], spuria: [1, -3, 0], formula: [1, -2, -3],
  dueSoluzioni: [1, -4, 3], unaSoluzione: [1, -4, 4], nessunaSoluzione: [1, -4, 5],
  parabola: [1, -4, 3], palla: [-5, 20, 0], disequazione: [1, -5, 6],
  segnoPiu: [1, -2, -3], segnoMeno: [-1, 2, 3], deltaZero: [1, -4, 4], deltaNegativo: [1, -2, 3],
  profitto: [-1, 10, -16], esRadici: [1, -1, -6], esNessuna: [1, 2, 3], esSegno: [-1, 0, 4],
};
const T = Object.fromEntries(Object.entries(LEZIONE).map(([k, [a, b, c]]) => [k, { a, b, c }]));

test('i trinomi delle figure sono quelli delle lezioni', () => {
  assert.deepEqual(Object.keys(FS.ESEMPI).sort(), Object.keys(LEZIONE).sort());
  for (const k of Object.keys(LEZIONE)) assert.deepEqual({ ...FS.ESEMPI[k] }, T[k], k);
});

// Gli archi di parabola di una figura: tracciati « M x y » seguiti da uno o
// più pezzi « Q cx cy x y ». Un arco si legge come una curva sola: punto(k)
// è il punto la cui x sta alla frazione k fra le x dei due estremi (in ogni
// pezzo di parabola la x cresce in modo lineare con il parametro, perché il
// punto di controllo sta a metà, e il test lo controlla).
const ARCO = /^M(-?[\d.]+) (-?[\d.]+)((?:Q-?[\d.]+ -?[\d.]+ -?[\d.]+ -?[\d.]+)+)$/;
function archi(nome) {
  return grezze(nome)
    .filter((q) => q.t === 'path' && ARCO.test(q.d))
    .map((q) => {
      const m = q.d.match(ARCO);
      let cur = { x: Number(m[1]), y: Number(m[2]) };
      const pezzi = [];
      for (const g of m[3].matchAll(/Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/g)) {
        const [cx, cy, x, y] = g.slice(1).map(Number);
        assert.ok(Math.abs(cx - (cur.x + x) / 2) < 0.11, `${nome}: un punto di controllo non sta a metà`);
        pezzi.push({ da: cur, c: { x: cx, y: cy }, a: { x, y } });
        cur = { x, y };
      }
      const x0 = pezzi[0].da.x;
      const y0 = pezzi[0].da.y;
      const x1 = cur.x;
      const y1 = cur.y;
      const punto = (k) => {
        const x = x0 + k * (x1 - x0);
        const p = pezzi.find((z) => (x - z.da.x) * (x - z.a.x) <= 1e-9) ?? (k <= 0 ? pezzi[0] : pezzi[pezzi.length - 1]);
        const s = Math.min(1, Math.max(0, (x - p.da.x) / (p.a.x - p.da.x)));
        return { x: (1 - s) ** 2 * p.da.x + 2 * (1 - s) * s * p.c.x + s * s * p.a.x, y: (1 - s) ** 2 * p.da.y + 2 * (1 - s) * s * p.c.y + s * s * p.a.y };
      };
      return { tinta: q.bordo, x0, y0, x1, y1, punto, pezzi };
    });
}
const CAMPIONI = Array.from({ length: 41 }, (_, i) => i / 40);
// Gli assi del piano: frecce di spessore 2 senza tinta.
function assi(nome) {
  const ff = grezze(nome).filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  return {
    orizzontali: ff.filter((q) => q.da.y === q.a.y).map((q) => ({ y: q.da.y, x0: Math.min(q.da.x, q.a.x), x1: Math.max(q.da.x, q.a.x) })),
    verticali: ff.filter((q) => q.da.x === q.a.x).map((q) => ({ x: q.da.x, y0: Math.min(q.da.y, q.a.y), y1: Math.max(q.da.y, q.a.y) })),
  };
}
// I riquadri dei pannelli: un asse x e l'asse y che lo incrocia. Una figura
// può averne più d'uno, affiancati o uno sopra l'altro.
function riquadri(nome) {
  const { orizzontali, verticali } = assi(nome);
  return orizzontali.map((h) => {
    const v = verticali.find((q) => q.x >= h.x0 && q.x <= h.x1 && h.y >= q.y0 && h.y <= q.y1);
    assert.ok(v, `${nome}: un asse x senza asse y`);
    return { asse: h, x0: h.x0, x1: h.x1, y0: v.y0, y1: v.y1, xAsseY: v.x };
  });
}
// L'asse x del pannello in cui sta un arco.
const asseDi = (nome, a) => {
  const r = riquadri(nome).find((q) => [0, 0.5, 1].every((k) => {
    const p = a.punto(k);
    return p.x >= q.x0 - 1 && p.x <= q.x1 + 1 && p.y >= q.y0 - 1 && p.y <= q.y1 + 1;
  }));
  assert.ok(r, `${nome}: un arco fuori da ogni pannello`);
  return r.asse;
};

// Le unità di un piano a pannello unico, lette dai numeri scritti sugli assi:
// sull'asse x al centro sotto la tacca, sull'asse y a sinistra.
function scala(nome) {
  const { orizzontali, verticali } = assi(nome);
  assert.equal(orizzontali.length, 1, `${nome}: un solo asse x`);
  assert.equal(verticali.length, 1, `${nome}: un solo asse y`);
  const Y0 = orizzontali[0].y;
  const X0 = verticali[0].x;
  const nx = testi(nome).filter((q) => q.ancora === 'mezzo' && q.corpo === 11 && Math.abs(q.p.y - (Y0 + 16)) < 0.01 && !Number.isNaN(letto(q.testo)));
  const ny = testi(nome).filter((q) => q.ancora === 'fine' && q.corpo === 11 && Math.abs(q.p.x - (X0 - 7)) < 0.01 && !Number.isNaN(letto(q.testo)));
  assert.ok(nx.length >= 1 && ny.length >= 1, `${nome}: servono numeri su entrambi gli assi`);
  // L'unità che mette meglio tutti i numeri (minimi quadrati), poi ogni
  // numero deve stare a meno di 0,15 punti dal suo posto: le posizioni sono
  // arrotondate al decimo.
  const unita = (coppie) => coppie.reduce((s, [v, d]) => s + v * d, 0) / coppie.reduce((s, [v]) => s + v * v, 0);
  const ux = unita(nx.map((q) => [letto(q.testo), q.p.x - X0]));
  const uy = unita(ny.map((q) => [letto(q.testo), Y0 - (q.p.y - 4)]));
  for (const q of nx) assert.ok(Math.abs(X0 + ux * letto(q.testo) - q.p.x) < 0.15, `${nome}: il numero ${q.testo} dell'asse x fuori posto`);
  for (const q of ny) assert.ok(Math.abs(Y0 - uy * letto(q.testo) - (q.p.y - 4)) < 0.15, `${nome}: il numero ${q.testo} dell'asse y fuori posto`);
  const X = (x) => X0 + ux * x;
  const Y = (y) => Y0 - uy * y;
  return { X0, Y0, X, Y, x: (px) => (px - X0) / ux, y: (py) => (Y0 - py) / uy };
}

const PANNELLO_UNICO = {
  'mat-sg-equazione': T.equazione,
  'mat-sg-formula': T.formula,
  'mat-sg-parabola': T.parabola,
  'mat-sg-problemi': T.palla,
  'mat-sg-disequazioni': T.disequazione,
  'mat-sg-problemi-disequazioni': T.profitto,
  'es-mat-sg-radici': T.esRadici,
  'es-mat-sg-nessuna': T.esNessuna,
  'es-mat-sg-segno': T.esSegno,
};

test('ogni curva delle figure a un pannello è la parabola della sua lezione, punto per punto', () => {
  for (const [nome, t] of Object.entries(PANNELLO_UNICO)) {
    const s = scala(nome);
    const aa = archi(nome);
    assert.ok(aa.length >= 1, nome);
    for (const a of aa) {
      for (const k of CAMPIONI) {
        const q = a.punto(k);
        const atteso = s.Y(f(t, s.x(q.x)));
        assert.ok(Math.abs(q.y - atteso) < 1, `${nome}: in x = ${s.x(q.x).toFixed(2)} la curva è a ${s.y(q.y).toFixed(2)} invece di ${f(t, s.x(q.x)).toFixed(2)}`);
      }
    }
    // Gli archi si toccano: la curva è una sola, senza buchi.
    const ord = [...aa].sort((p, q) => p.x0 - q.x0);
    for (let i = 1; i < ord.length; i++) assert.ok(Math.hypot(ord[i].x0 - ord[i - 1].x1, ord[i].y0 - ord[i - 1].y1) < 0.01, `${nome}: un buco nella curva`);
  }
});

test('nelle figure a un pannello i punti sull’asse x sono le soluzioni, e ogni soluzione ha il suo numero', () => {
  for (const [nome, t] of Object.entries(PANNELLO_UNICO)) {
    if (nome === 'mat-sg-problemi') continue; // lì i punti sono a 15 m, sotto il suo test
    const s = scala(nome);
    const radici = interiCheAnnullano(t);
    const sullAsse = grezze(nome).filter((q) => q.t === 'cerchio' && Math.abs(q.c.y - s.Y0) < 0.01).map((q) => s.x(q.c.x));
    // Negli esercizi la risposta non è segnata: nessun punto.
    if (nome.startsWith('es-')) assert.deepEqual(sullAsse, [], nome);
    else assert.deepEqual(sullAsse.map((v) => Math.round(v * 100) / 100).sort((a, b) => a - b), radici, nome);
    // Il numero di ogni soluzione (tranne lo zero) sta sotto l'asse, a meno di 20 punti dalla sua tacca.
    for (const r of radici) {
      if (r === 0) continue;
      const n = testi(nome).filter((q) => letto(q.testo) === r && Math.abs(q.p.y - (s.Y0 + 16)) < 0.01 && Math.abs(q.p.x - s.X(r)) < 20);
      assert.equal(n.length, 1, `${nome}: il numero ${r}`);
    }
  }
});

test('le tinte dicono il segno: verde sopra l’asse x, rosso sotto, in ogni figura e pannello', () => {
  let controllati = 0;
  for (const nome of NOMI) {
    for (const a of archi(nome).filter((q) => q.tinta === 'verde' || q.tinta === 'rosso')) {
      const asse = asseDi(nome, a);
      for (const k of CAMPIONI) {
        const q = a.punto(k);
        if (a.tinta === 'verde') assert.ok(q.y <= asse.y + 0.05, `${nome}: un pezzo verde sotto l'asse`);
        else assert.ok(q.y >= asse.y - 0.05, `${nome}: un pezzo rosso sopra l'asse`);
      }
      // E il pezzo non sta tutto sull'asse.
      assert.ok(Math.abs(a.punto(0.5).y - asse.y) > 2, nome);
      controllati++;
    }
  }
  assert.ok(controllati >= 20, `solo ${controllati} pezzi colorati`);
});

test('le linee spesse sull’asse x sono verdi dove la curva è sopra e rosse dove è sotto', () => {
  for (const nome of ['mat-sg-disequazioni', 'mat-sg-problemi-disequazioni']) {
    const s = scala(nome);
    const aa = archi(nome);
    // La curva sopra la x: l'arco che copre quella x, con x lineare nel parametro.
    const curvaIn = (px) => {
      const a = aa.find((q) => Math.min(q.x0, q.x1) - 0.01 <= px && px <= Math.max(q.x0, q.x1) + 0.01);
      return a ? a.punto((px - a.x0) / (a.x1 - a.x0)).y : null;
    };
    const tratti = grezze(nome).filter((q) => q.t === 'linea' && q.spessore === 5 && Math.abs(q.da.y - s.Y0) < 0.01);
    assert.ok(tratti.some((q) => q.tinta === 'verde'), nome);
    for (const q of tratti) {
      for (let k = 1; k < 20; k++) {
        const px = q.da.x + ((q.a.x - q.da.x) * k) / 20;
        const cy = curvaIn(px);
        if (cy === null) continue; // fuori dalla finestra della curva
        if (q.tinta === 'verde') assert.ok(cy < s.Y0, `${nome}: tratto verde in x = ${s.x(px).toFixed(2)} ma la curva è sotto`);
        else assert.ok(cy > s.Y0, `${nome}: tratto rosso in x = ${s.x(px).toFixed(2)} ma la curva è sopra`);
      }
    }
  }
});

// I pannelli di una figura, uno per asse x, con i loro archi e le scritte sotto.
function pannelli(nome) {
  return riquadri(nome).sort((p, q) => (Math.abs(p.asse.y - q.asse.y) > 1 ? p.asse.y - q.asse.y : p.x0 - q.x0)).map((r) => ({
    asse: r.asse,
    xAsseY: r.xAsseY,
    archi: archi(nome).filter((a) => stessoAsse(asseDi(nome, a), r.asse)).sort((p, q) => p.x0 - q.x0),
    punti: grezze(nome).filter((q) => q.t === 'cerchio' && Math.abs(q.c.y - r.asse.y) < 0.01 && q.c.x >= r.x0 && q.c.x <= r.x1),
  }));
}
const stessoAsse = (p, q) => p.y === q.y && p.x0 === q.x0 && p.x1 === q.x1;
// I segni che si leggono sulla curva, da sinistra a destra: + per un pezzo
// sopra l'asse, − per uno sotto, 0 dove due pezzi si incontrano sull'asse.
function segniDellaCurva(p) {
  const out = [];
  p.archi.forEach((a, i) => {
    if (i > 0 && Math.abs(a.y0 - p.asse.y) < 0.05) out.push('0');
    out.push(a.punto(0.5).y < p.asse.y ? '+' : '−');
  });
  return out;
}

test('la fascia dei segni sotto i grafici dice i segni della curva e quelli della lezione', () => {
  const attesi = {
    'mat-sg-segno-trinomio': [['+', '0', '−', '0', '+'], ['−', '0', '+', '0', '−']],
    'mat-sg-delta-zero-negativo': [['+', '0', '+'], ['+']],
  };
  const trinomi = { 'mat-sg-segno-trinomio': [T.segnoPiu, T.segnoMeno], 'mat-sg-delta-zero-negativo': [T.deltaZero, T.deltaNegativo] };
  for (const [nome, righe] of Object.entries(attesi)) {
    const pp = pannelli(nome);
    assert.equal(pp.length, righe.length, nome);
    const fascia = testi(nome).filter((q) => q.p.y === 296);
    pp.forEach((p, i) => {
      const qui = fascia.filter((q) => q.p.x >= p.asse.x0 && q.p.x <= p.asse.x1).sort((a, b) => a.p.x - b.p.x);
      const letti = qui.map((q) => q.testo);
      assert.deepEqual(letti, righe[i], `${nome}, pannello ${i + 1}: la fascia`);
      assert.deepEqual(segniDellaCurva(p), righe[i], `${nome}, pannello ${i + 1}: la curva`);
      for (const q of qui) assert.ok(q.testo === '0' ? !q.tinta || q.tinta === 'base' : q.tinta === (q.testo === '+' ? 'verde' : 'rosso'), `${nome}: tinta di « ${q.testo} »`);
      // Gli stessi segni sostituendo i numeri nel trinomio della lezione.
      const t = trinomi[nome][i];
      const r = interiCheAnnullano(t);
      const prove = r.length ? [r[0] - 1, ...r.slice(1).map((v, k) => (r[k] + v) / 2), r[r.length - 1] + 1] : [0];
      const daiNumeri = [];
      prove.forEach((x, k) => {
        if (k > 0) daiNumeri.push('0');
        daiNumeri.push(f(t, x) > 0 ? '+' : '−');
      });
      assert.deepEqual(daiNumeri, righe[i], `${nome}: sostituendo i numeri`);
      // Un punto per ogni soluzione, dove la curva tocca l'asse.
      assert.equal(p.punti.length, r.length, `${nome}: i punti`);
    });
  }
});

test('il discriminante: due, uno, nessun punto, come dice Δ e come dicono le parole', () => {
  const pp = pannelli('mat-sg-discriminante');
  const trinomi = [T.dueSoluzioni, T.unaSoluzione, T.nessunaSoluzione];
  assert.equal(pp.length, 3);
  const scritteDelta = testi('mat-sg-discriminante').filter((q) => q.testo.startsWith('Δ')).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  assert.deepEqual(scritteDelta, ['Δ > 0', 'Δ = 0', 'Δ < 0']);
  const parole = testi('mat-sg-discriminante').filter((q) => q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => q.chiave);
  assert.deepEqual(parole, ['mat.sg.due', 'mat.sg.una', 'mat.sg.nessuna']);
  trinomi.forEach((t, i) => {
    const d = t.b * t.b - 4 * t.a * t.c;
    assert.equal(Math.sign(d), [1, 0, -1][i]);
    assert.equal(pp[i].punti.length, [2, 1, 0][i], `pannello ${i + 1}`);
    // Il punto sta dove la curva tocca l'asse: lì la curva è sull'asse.
    for (const c of pp[i].punti) {
      const a = pp[i].archi.find((q) => Math.min(q.x0, q.x1) <= c.c.x && c.c.x <= Math.max(q.x0, q.x1));
      assert.ok(a, `pannello ${i + 1}: un punto fuori dalla curva`);
      assert.ok(Math.abs(a.punto((c.c.x - a.x0) / (a.x1 - a.x0)).y - pp[i].asse.y) < 0.5, `pannello ${i + 1}: la curva non passa dal punto`);
    }
  });
  for (const lang of LINGUE) for (const [k, n] of [['mat.sg.due', 2], ['mat.sg.una', 1]]) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), [n], `${k} (${lang})`);
});

test('pura e spuria: i punti sono ±2 e 0, 3, e le formule sono quelle dei trinomi', () => {
  const pp = pannelli('mat-sg-incomplete');
  assert.equal(pp.length, 2);
  const formule = testi('mat-sg-incomplete').filter((q) => q.testo.endsWith('= 0')).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  assert.deepEqual(formule, [`${S.scriviTrinomio(T.pura)} = 0`, `${S.scriviTrinomio(T.spuria)} = 0`]);
  assert.deepEqual(formule, ['x² − 4 = 0', 'x² − 3x = 0']);
  [T.pura, T.spuria].forEach((t, i) => {
    const r = interiCheAnnullano(t);
    assert.deepEqual(r, [[-2, 2], [0, 3]][i]);
    assert.equal(pp[i].punti.length, 2);
    // I punti, in ordine, sono equidistanti come le soluzioni: rapporto delle distanze dall'asse y.
    const v = pp[i].xAsseY;
    const xs = pp[i].punti.map((q) => q.c.x - v).sort((a, b) => a - b);
    const u = (xs[1] - xs[0]) / (r[1] - r[0]);
    xs.forEach((x, k) => assert.ok(Math.abs(x - u * r[k]) < 0.05, `pannello ${i + 1}: punto ${k + 1}`));
  });
  assert.deepEqual(testi('mat-sg-incomplete').filter((q) => q.chiave).map((q) => q.chiave), ['mat.sg.pura', 'mat.sg.spuria']);
});

test('l’equazione: x₁ e x₂ scritti sono le soluzioni, e le frecce vanno ai loro punti', () => {
  const nome = 'mat-sg-equazione';
  const s = scala(nome);
  const r = interiCheAnnullano(T.equazione);
  assert.deepEqual(r, [2, 3]);
  assert.ok(testi(nome).some((q) => q.testo === `x₁ = ${r[0]}, x₂ = ${r[1]}`));
  assert.ok(testi(nome).some((q) => q.testo === 'y = x² − 5x + 6'));
  const frecce = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === 'rosso');
  assert.equal(frecce.length, 2);
  frecce.sort((a, b) => a.a.x - b.a.x).forEach((q, i) => assert.ok(Math.abs(s.x(q.a.x) - r[i]) < 0.1 && s.y(q.a.y) > 0 && s.y(q.a.y) < 0.5, `freccia ${i + 1}`));
});

test('la formula risolutiva: centro −b/(2a) = 1, distanza √Δ/(2a) = 2, come nel disegno', () => {
  const nome = 'mat-sg-formula';
  const s = scala(nome);
  const { a, b, c } = T.formula;
  const centro = -b / (2 * a);
  const distanza = Math.sqrt(b * b - 4 * a * c) / (2 * a);
  assert.equal(centro, 1);
  assert.equal(distanza, 2);
  assert.deepEqual(interiCheAnnullano(T.formula), [centro - distanza, centro + distanza]);
  assert.ok(testi(nome).some((q) => q.testo === `−b/(2a) = ${centro}`));
  assert.ok(testi(nome).some((q) => q.testo === `√Δ/(2a) = ${distanza}`));
  // La linea tratteggiata del centro e le due frecce verdi, uguali, dal centro alle soluzioni.
  const tratteggio = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'viola');
  assert.equal(tratteggio.length, 1);
  assert.ok(Math.abs(s.x(tratteggio[0].da.x) - centro) < 0.01 && tratteggio[0].da.x === tratteggio[0].a.x);
  const verdi = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === 'verde').map((q) => [s.x(q.da.x), s.x(q.a.x)]).sort((p, q) => p[1] - q[1]);
  assert.equal(verdi.length, 2);
  verdi.forEach(([da, fine], i) => {
    assert.ok(Math.abs(da - centro) < 0.01);
    assert.ok(Math.abs(fine - [centro - distanza, centro + distanza][i]) < 0.01);
  });
});

test('la parabola: vertice V(2; −1), asse x = 2, intersezione (0; 3), dove dice il disegno', () => {
  const nome = 'mat-sg-parabola';
  const s = scala(nome);
  const t = T.parabola;
  const vx = -t.b / (2 * t.a);
  const vy = f(t, vx);
  assert.deepEqual([vx, vy, t.c], [2, -1, 3]);
  const cerchi = grezze(nome).filter((q) => q.t === 'cerchio');
  const c = (x, y) => cerchi.find((q) => Math.abs(s.x(q.c.x) - x) < 0.01 && Math.abs(s.y(q.c.y) - y) < 0.01);
  assert.ok(c(vx, vy), 'il punto del vertice');
  assert.ok(c(0, t.c), 'il punto sull’asse y');
  assert.ok(testi(nome).some((q) => q.testo === `V(${vx}; −1)`));
  assert.ok(testi(nome).some((q) => q.testo === `(0; ${t.c})`));
  assert.ok(testi(nome).some((q) => q.testo === `x = ${vx}`));
  const tratteggio = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'viola');
  assert.equal(tratteggio.length, 1);
  assert.ok(Math.abs(s.x(tratteggio[0].da.x) - vx) < 0.01 && tratteggio[0].da.x === tratteggio[0].a.x);
});

test('la palla: è a 15 m a t = 1 s e a t = 3 s, e il disegno lo dice', () => {
  const nome = 'mat-sg-problemi';
  const s = scala(nome);
  assert.equal(FS.QUOTA_PALLA, 15);
  // 20t − 5t² = 15, cioè −5t² + 20t − 15 = 0: si prova sostituendo.
  const quando = interiCheAnnullano({ a: -5, b: 20, c: -15 });
  assert.deepEqual(quando, [1, 3]);
  // Le linee tratteggiate orizzontali (la quota e le guide dei punti) stanno tutte a 15 m,
  // e una attraversa tutto il grafico.
  const linee = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso' && q.da.y === q.a.y);
  assert.ok(linee.length >= 1);
  for (const q of linee) assert.ok(Math.abs(s.y(q.da.y) - 15) < 0.01);
  assert.ok(linee.some((q) => Math.abs(q.a.x - q.da.x) > 0.9 * (assi(nome).orizzontali[0].x1 - assi(nome).orizzontali[0].x0)));
  const punti = grezze(nome).filter((q) => q.t === 'cerchio').map((q) => [s.x(q.c.x), s.y(q.c.y)].map((v) => Math.round(v * 100) / 100)).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(punti, [[1, 15], [3, 15]]);
  for (const t of quando) assert.ok(testi(nome).some((q) => q.testo === `t = ${t}`));
  assert.ok(testi(nome).some((q) => q.testo === 'h = 20t − 5t²'));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.sg.problemiDid'], lang), [15, 1, 3], lang);
});

test('il guadagno: positivo fra 2 e 8, come dicono il disegno e le parole', () => {
  const nome = 'mat-sg-problemi-disequazioni';
  const r = interiCheAnnullano(T.profitto);
  assert.deepEqual(r, [2, 8]);
  for (const x of [2.5, 5, 7.5]) assert.ok(f(T.profitto, x) > 0);
  for (const x of [1, 9]) assert.ok(f(T.profitto, x) < 0);
  assert.ok(testi(nome).some((q) => q.testo === '2 < x < 8'));
  assert.equal(S.scriviDisuguaglianze(S.risolviDisequazione(T.profitto, '>'), 'it'), '2 < x < 8');
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.sg.guadagnoDid'], lang), [2, 8], lang);
  // « guadagno » sopra l'asse, le due « perdita » sotto.
  const Y0 = assi(nome).orizzontali[0].y;
  for (const q of testi(nome).filter((x) => x.chiave === 'mat.sg.guadagno')) assert.ok(q.p.y < Y0);
  const perdite = testi(nome).filter((x) => x.chiave === 'mat.sg.perdita');
  assert.equal(perdite.length, 2);
  for (const q of perdite) assert.ok(q.p.y > Y0);
});

test('la disequazione: le scritte > 0 stanno sopra l’asse, < 0 sotto', () => {
  const nome = 'mat-sg-disequazioni';
  const Y0 = assi(nome).orizzontali[0].y;
  const piu = testi(nome).filter((q) => q.testo === '> 0');
  const meno = testi(nome).filter((q) => q.testo === '< 0');
  assert.equal(piu.length, 2);
  assert.equal(meno.length, 1);
  for (const q of piu) assert.ok(q.p.y < Y0 && q.tinta === 'verde');
  for (const q of meno) assert.ok(q.p.y > Y0 && q.tinta === 'rosso');
  // Le soluzioni sono escluse (> 0): pallini vuoti.
  const pallini = grezze(nome).filter((q) => q.t === 'cerchio');
  assert.equal(pallini.length, 2);
  for (const q of pallini) assert.ok(!q.riempi);
});

test('la tabella dei segni: punti critici, segni e colonne colorate sono quelli dei conti', () => {
  const nome = 'mat-sg-tabella-segni';
  const tt = testi(nome);
  const fattori = FS.FATTORI_TABELLA;
  assert.deepEqual(fattori.map((g) => [g.m, g.q, g.nome]), [[1, 3, 'x + 3'], [1, -1, 'x − 1']]);
  const zeri = fattori.map((g) => -g.q / g.m).sort((a, b) => a - b);
  assert.deepEqual(zeri, [-3, 1]);
  // I punti critici scritti in alto, in ordine.
  const yTop = Math.min(...tt.filter((q) => !Number.isNaN(letto(q.testo))).map((q) => q.p.y));
  const inAlto = tt.filter((q) => q.p.y === yTop).sort((a, b) => a.p.x - b.p.x);
  assert.deepEqual(inAlto.map((q) => letto(q.testo)), zeri);
  const xDi = new Map(inAlto.map((q) => [letto(q.testo), q.p.x]));
  // Le righe, lette per nome: i segni e gli zeri in ordine da sinistra a destra.
  const prove = [zeri[0] - 1, (zeri[0] + zeri[1]) / 2, zeri[1] + 1];
  const righe = [
    { nome: 'x + 3', valore: (x) => x + 3 },
    { nome: 'x − 1', valore: (x) => x - 1 },
    { nome: '(x + 3)(x − 1)', valore: (x) => (x + 3) * (x - 1) },
  ];
  for (const r of righe) {
    const etichetta = tt.find((q) => q.testo === r.nome && q.ancora === 'fine');
    assert.ok(etichetta, r.nome);
    const nellaRiga = tt.filter((q) => q.p.y === etichetta.p.y && q !== etichetta).sort((a, b) => a.p.x - b.p.x);
    const attesi = [];
    prove.forEach((x, k) => {
      if (k > 0 && r.valore(zeri[k - 1]) === 0) attesi.push('0');
      else if (k > 0) attesi.push(null); // nessuna scritta nel punto critico
      attesi.push(r.valore(x) > 0 ? '+' : '−');
    });
    assert.deepEqual(nellaRiga.map((q) => q.testo), attesi.filter((v) => v !== null), r.nome);
    // Lo zero sta proprio sotto il suo punto critico.
    for (const q of nellaRiga.filter((x) => x.testo === '0')) assert.ok(zeri.some((z) => Math.abs(xDi.get(z) - q.p.x) < 0.1 && r.valore(z) === 0), `${r.nome}: zero fuori posto`);
  }
  // Le colonne verdi coprono i + dell'ultima riga e nessun −.
  const ultima = tt.find((q) => q.testo === '(x + 3)(x − 1)');
  const verdi = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  const dentro = (q) => verdi.some((v) => {
    const xs = v.punti.map((p) => p.x);
    const ys = v.punti.map((p) => p.y);
    return q.p.x > Math.min(...xs) && q.p.x < Math.max(...xs) && q.p.y > Math.min(...ys) && q.p.y < Math.max(...ys);
  });
  const segniUltima = tt.filter((q) => q.p.y === ultima.p.y && (q.testo === '+' || q.testo === '−'));
  assert.equal(segniUltima.length, 3);
  for (const q of segniUltima) assert.equal(dentro(q), q.testo === '+', `colonna di « ${q.testo} »`);
  // La soluzione scritta sotto, in ogni lingua, è quella della tabella.
  for (const lang of LINGUE) assert.equal(DICT[lang]['mat.sg.tabSoluzione'], S.scriviDisuguaglianze(S.soluzioniDallaTabella(FS.TABELLA, '>'), lang), lang);
  assert.equal(DICT.it['mat.sg.tabSoluzione'], 'x < −3 oppure x > 1');
  assert.ok(tt.some((q) => q.chiave === 'mat.sg.tabSoluzione'));
});

// I numeri di una retta della figura degli intervalli, letti dalle tacche.
function rettaDi(prs, y) {
  const n = prs.filter((q) => q.t === 'testo' && q.tinta === 'tenue' && q.p.y > y && q.p.y < y + 30 && !Number.isNaN(letto(q.testo)));
  assert.ok(n.length >= 2);
  const [p, q] = n;
  const u = (q.p.x - p.p.x) / (letto(q.testo) - letto(p.testo));
  return { X: (v) => p.p.x + (v - letto(p.testo)) * u, v: (px) => letto(p.testo) + (px - p.p.x) / u };
}

test('gli intervalli: tratti, pallini pieni e vuoti e scritte dicono lo stesso insieme', () => {
  const nome = 'mat-sg-intervalli';
  const prs = grezze(nome);
  const casi = FS.INTERVALLI_FIGURA;
  assert.equal(casi.length, 3);
  const righe = [...new Set(prs.filter((q) => q.t === 'linea' && q.tinta === 'base' && q.spessore === 1.8).map((q) => q.da.y))].sort((a, b) => a - b);
  assert.equal(righe.length, 3);
  casi.forEach((caso, i) => {
    const y = righe[i];
    const r = rettaDi(prs, y);
    // Le scritte: il dizionario dice l'insieme scritto dall'attrezzo, nelle quattro lingue.
    for (const lang of LINGUE) assert.equal(DICT[lang][caso.chiave], S.scriviIntervalli(caso.insieme, lang), `${caso.chiave} (${lang})`);
    assert.equal(caso.scritte.join(' oppure '), S.scriviDisuguaglianze(caso.insieme, 'it'));
    for (const s of caso.scritte) assert.ok(prs.some((q) => q.t === 'testo' && q.testo === s && q.p.y < y), s);
    // I pallini agli estremi finiti: pieno se l'estremo è compreso.
    const pallini = prs.filter((q) => q.t === 'cerchio' && q.c.y === y);
    const estremi = caso.insieme.flatMap((q) => [[q.da, q.daIncluso], [q.a, q.aIncluso]]).filter(([v]) => Number.isFinite(v));
    assert.equal(pallini.length, estremi.length, `riga ${i + 1}: i pallini`);
    for (const [v, incluso] of estremi) {
      const c = pallini.find((q) => Math.abs(r.v(q.c.x) - v) < 0.01);
      assert.ok(c, `riga ${i + 1}: il pallino in ${v}`);
      assert.equal(c.riempi === 'verde', incluso, `riga ${i + 1}: il pallino in ${v} è ${incluso ? 'pieno' : 'vuoto'}`);
    }
    // I tratti verdi coprono l'insieme: ogni numero intero della retta sta
    // sotto un tratto se e solo se appartiene all'insieme.
    const tratti = prs.filter((q) => q.t === 'linea' && q.tinta === 'verde' && q.da.y === y);
    for (let v = -3; v <= 4; v += 0.5) {
      const sotto = tratti.some((q) => Math.min(q.da.x, q.a.x) - 0.06 <= r.X(v) && r.X(v) <= Math.max(q.da.x, q.a.x) + 0.06);
      const estremo = estremi.some(([e]) => e === v);
      if (!estremo) assert.equal(sotto, S.contiene(caso.insieme, v), `riga ${i + 1}, x = ${v}`);
    }
  });
});

test('l’esercizio sull’intervallo: −1 < x < 4, con due pallini vuoti', () => {
  const prs = grezze('es-mat-sg-intervallo');
  const q = FS.INTERVALLO_ESERCIZIO;
  assert.deepEqual(q, { da: -1, a: 4, daIncluso: false, aIncluso: false });
  assert.equal(S.scriviDisuguaglianze([q], 'it'), '−1 < x < 4');
  const y = prs.find((p) => p.t === 'linea' && p.tinta === 'verde').da.y;
  const r = rettaDi(prs, y);
  const pallini = prs.filter((p) => p.t === 'cerchio').map((p) => [Math.round(r.v(p.c.x) * 100) / 100, p.riempi === 'verde']).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(pallini, [[-1, false], [4, false]]);
  const tratto = prs.find((p) => p.t === 'linea' && p.tinta === 'verde');
  assert.deepEqual([r.v(tratto.da.x), r.v(tratto.a.x)].map((v) => Math.round(v * 100) / 100), [-1, 4]);
  // Niente scritte: la risposta la dà lo studente.
  assert.equal(prs.filter((p) => p.t === 'testo' && /x/.test(p.testo)).length, 0);
});

test('somma e prodotto: le coppie con prodotto 12 sono tutte, e solo quella con somma 7 è verde', () => {
  const nome = 'mat-sg-somma-prodotto';
  // Le coppie di interi positivi u < w con u · w = 12, trovate provando.
  const coppie = [];
  for (let u = 1; u * u < 12; u++) if (12 % u === 0) coppie.push([u, 12 / u]);
  assert.deepEqual(FS.COPPIE, coppie);
  assert.deepEqual({ ...FS.TRINOMIO_COPPIE }, { a: 1, b: -7, c: 12 });
  const tt = testi(nome);
  for (const [u, w] of coppie) {
    for (const s of [`(${u}; ${w})`, `${u} · ${w} = ${u * w}`, `${u} + ${w} = ${u + w}`]) {
      const q = tt.find((x) => x.testo === s);
      assert.ok(q, s);
      assert.equal(q.tinta === 'verde', u + w === 7, s);
    }
  }
  // La scomposizione scritta, controllata sviluppando: (x − 3)(x − 4) = x² − 7x + 12.
  assert.ok(tt.some((q) => q.testo === 'x² − 7x + 12 = (x − 3)(x − 4)'));
  for (let x = -3; x <= 6; x++) assert.ok((x - 3) * (x - 4) === x * x - 7 * x + 12);
  assert.deepEqual(interiCheAnnullano(FS.TRINOMIO_COPPIE), [3, 4]);
});

test('il completamento del quadrato: x² + 6x + 9 = (x + 3)², e ogni pezzo ha la sua area', () => {
  const nome = 'mat-sg-completamento';
  for (let x = -5; x <= 5; x += 0.5) assert.equal(x * x + 6 * x + 9, (x + 3) ** 2);
  const rett = grezze(nome).filter((q) => q.t === 'poly').map((q) => {
    const xs = q.punti.map((p) => p.x);
    const ys = q.punti.map((p) => p.y);
    return { q, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  });
  assert.equal(rett.length, 4);
  const tt = testi(nome);
  const dentro = (r) => tt.filter((q) => q.p.x > r.x0 && q.p.x < r.x1 && q.p.y > r.y0 && q.p.y < r.y1).map((q) => q.testo);
  // Il quadrato grande, i due rettangoli uguali, l'angolo: per lati e per scritte.
  const [grande] = rett.filter((r) => r.x1 - r.x0 === r.y1 - r.y0 && dentro(r).includes('x²'));
  const angolo = rett.find((r) => dentro(r).includes('9'));
  assert.ok(grande && angolo);
  assert.equal(angolo.x1 - angolo.x0, angolo.y1 - angolo.y0);
  assert.ok(angolo.q.tratteggio, 'l’angolo che manca è tratteggiato');
  const lungo = grande.x1 - grande.x0;
  const corto = angolo.x1 - angolo.x0;
  const rettangoli = rett.filter((r) => dentro(r).includes('3x'));
  assert.equal(rettangoli.length, 2);
  for (const r of rettangoli) assert.deepEqual([r.x1 - r.x0, r.y1 - r.y0].sort((a, b) => a - b), [corto, lungo]);
  // I lati scritti fuori: x lungo il lato lungo, 3 lungo quello corto.
  const lati = tt.filter((q) => q.testo === 'x' || q.testo === '3');
  assert.equal(lati.filter((q) => q.testo === 'x').length, 2);
  assert.equal(lati.filter((q) => q.testo === '3').length, 2);
  for (const q of lati.filter((x) => x.testo === '3')) assert.ok((q.p.x > angolo.x0 && q.p.x < angolo.x1) || (q.p.y > angolo.y0 && q.p.y < angolo.y1));
});

test('i sei casi: Δ per colonna, a per riga, il numero dei punti e il verso della parabola', () => {
  const nome = 'mat-sg-sei-casi';
  assert.equal(FS.SEI_CASI.length, 6);
  const tt = testi(nome);
  assert.deepEqual(tt.filter((q) => q.testo.startsWith('Δ')).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo), ['Δ > 0', 'Δ = 0', 'Δ < 0']);
  assert.deepEqual(tt.filter((q) => q.testo.startsWith('a ')).sort((a, b) => a.p.y - b.p.y).map((q) => q.testo), ['a > 0', 'a < 0']);
  const pp = pannelli(nome);
  assert.equal(pp.length, 6);
  FS.SEI_CASI.forEach((t, i) => {
    const col = i % 3;
    const rig = Math.floor(i / 3);
    const d = t.b * t.b - 4 * t.a * t.c;
    assert.equal(Math.sign(d), [1, 0, -1][col], `caso ${i + 1}: Δ`);
    assert.equal(Math.sign(t.a), rig === 0 ? 1 : -1, `caso ${i + 1}: a`);
    const p = pp[i];
    assert.equal(p.punti.length, [2, 1, 0][col], `caso ${i + 1}: i punti`);
    // Il punto più basso (a > 0) o più alto (a < 0) sta al centro del pannello.
    const tutti = p.archi.flatMap((a) => CAMPIONI.map((k) => a.punto(k)));
    const estremo = tutti.reduce((m, q) => ((rig === 0 ? q.y > m.y : q.y < m.y) ? q : m));
    const centro = p.xAsseY;
    assert.ok(Math.abs(estremo.x - centro) < 3, `caso ${i + 1}: la parabola è girata dalla parte sbagliata`);
    // E i segni si leggono sulla curva come li dà il trinomio.
    const r = interiCheAnnullano(t, -3, 3);
    assert.deepEqual(segniDellaCurva(p).filter((s) => s !== '0'), (r.length === 2 ? [-2, 0, 2] : r.length === 1 ? [-1, 1] : [0]).map((x) => (f(t, x) > 0 ? '+' : '−')), `caso ${i + 1}`);
  });
});

test('gli esercizi da leggere non hanno scritte che diano la risposta', () => {
  for (const nome of ['es-mat-sg-radici', 'es-mat-sg-nessuna', 'es-mat-sg-segno']) {
    for (const q of testi(nome)) assert.ok(!Number.isNaN(letto(q.testo)) || q.testo === 'x' || q.testo === 'y', `${nome}: « ${q.testo} »`);
    assert.equal(grezze(nome).filter((q) => q.t === 'cerchio').length, 0, nome);
    // Le soluzioni intere si leggono: ci sono i numeri di tutte.
    const s = scala(nome);
    const scritti = testi(nome).filter((q) => Math.abs(q.p.y - (s.Y0 + 16)) < 0.01).map((q) => letto(q.testo));
    for (const r of interiCheAnnullano(PANNELLO_UNICO[nome])) if (r !== 0) assert.ok(scritti.includes(r), `${nome}: manca ${r}`);
  }
  assert.deepEqual(interiCheAnnullano(T.esRadici), [-2, 3]);
  assert.deepEqual(interiCheAnnullano(T.esNessuna), []);
  assert.ok(T.esNessuna.b ** 2 - 4 * T.esNessuna.a * T.esNessuna.c < 0);
  assert.deepEqual(interiCheAnnullano(T.esSegno), [-2, 2]);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole delle figure del secondo grado esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of grezze(nome)) if (q.chiave) chiavi.add(q.chiave);
    const d = F.figura(nome).didascaliaChiave;
    if (d) chiavi.add(d);
  }
  assert.ok(chiavi.size >= 30, `solo ${chiavi.size} chiavi`);
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k], `${k} (${lang})`);
});

test('le didascalie dicono gli stessi numeri nelle quattro lingue', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.sg.') && k.endsWith('Did'));
  assert.ok(chiavi.length >= 15);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

// Il reticolo (linee sottili tenui) non conta: i numeri degli assi ci stanno
// sopra per costruzione, come in ogni figura del piano. Il nome di un asse
// (x, y, t (s), …) sta per costruzione accanto alla punta del suo asse: si
// controlla contro tutto il resto, ma non contro gli assi.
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

test('nessuna scritta del secondo grado si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta del secondo grado tocca una curva, un asse o un contorno, in nessuna lingua', () => {
  // Tutte le scritte tranne i nomi degli assi, contro tutto tranne il reticolo.
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => reticolo(e) || nomeAsse(e)), scritta), []);
  // I nomi degli assi, contro tutto tranne il reticolo e gli assi.
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e, asse) => reticolo(e) || asse || (e.t === 'testo' && !nomeAsse(e))), scritta), []);
});

test('nessuna scritta del secondo grado sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure del secondo grado sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'es-mat-sg-intervallo', 'es-mat-sg-nessuna', 'es-mat-sg-radici', 'es-mat-sg-segno',
    'mat-sg-completamento', 'mat-sg-delta-zero-negativo', 'mat-sg-discriminante', 'mat-sg-disequazioni',
    'mat-sg-equazione', 'mat-sg-formula', 'mat-sg-incomplete', 'mat-sg-intervalli', 'mat-sg-parabola',
    'mat-sg-problemi', 'mat-sg-problemi-disequazioni', 'mat-sg-segno-trinomio', 'mat-sg-sei-casi',
    'mat-sg-somma-prodotto', 'mat-sg-tabella-segni',
  ]);
});
