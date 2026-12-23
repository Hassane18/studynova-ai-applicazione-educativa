// I controlli del 4º anno di liceo: la distribuzione normale.
//
// Primo: gli attrezzi (normale.ts), rifatti per un'altra strada. normale.ts calcola Φ come integrale con la regola
// di Simpson; qui Φ viene dalla serie di Taylor della funzione degli errori e, nelle code, dalla frazione continua di
// Laplace per il rapporto di Mills. I quantili si ricontrollano rimettendoli in Φ, la binomiale con un triangolo di
// Pascal costruito per somme, media e varianza delle variabili continue con le formule chiuse.
// Secondo: ogni figura, riletta dal disegno. La scala viene dai numeri sugli assi (anche quelli decimali, che sono
// chiavi del dizionario); ogni zona colorata viene riportata in coordinate e la sua area, misurata con la formula
// dell'agrimensore, deve dare la probabilità che la lezione cita, ricalcolata qui.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri, e sono quelli giusti.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const N = require(path.join(dir, 'geometry', 'normale.js'));
const FN = require(path.join(dir, 'geometry', 'figureNormale.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-no-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const numeroDi = (s) => Number(s.replace('−', '-').replace(',', '.'));
const somma = (l) => l.reduce((s, t) => s + t, 0);

// ---------------------------------------------------------------------------
// Una strada diversa per Φ
// ---------------------------------------------------------------------------

// erf con la serie di Taylor: 2/√π · Σ (−1)ⁿ x²ⁿ⁺¹ / (n! (2n + 1)). Va bene fino a |x| ≈ 3.
function erf(x) {
  let s = 0;
  let termine = x; // x^(2n+1) / n!
  for (let n = 0; n < 200; n++) {
    const t = termine / (2 * n + 1);
    s += n % 2 === 0 ? t : -t;
    termine *= (x * x) / (n + 1);
    if (Math.abs(t) < 1e-17) break;
  }
  return (2 / Math.sqrt(Math.PI)) * s;
}
// La coda destra 1 − Φ(z) per z grande: φ(z) / (z + 1/(z + 2/(z + 3/(z + …)))), la frazione continua di Laplace.
function coda(z) {
  let f = z;
  for (let k = 120; k >= 1; k--) f = z + k / f;
  return Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI) / f;
}
function PhiTaylor(z) {
  if (z > 4) return 1 - coda(z);
  if (z < -4) return coda(-z);
  return 0.5 * (1 + erf(z / Math.SQRT2));
}
const dens = (x, mu = 0, s = 1) => Math.exp(-(((x - mu) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));

// Il triangolo di Pascal costruito per somme, per la binomiale esatta.
function rigaPascal(n) {
  let r = [1];
  for (let i = 0; i < n; i++) r = [...r, 0].map((v, k) => v + (k > 0 ? r[k - 1] : 0));
  return r;
}
const binom = (n, p, k) => rigaPascal(n)[k] * p ** k * (1 - p) ** (n - k);

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('Φ come integrale coincide con la serie di Taylor e con la frazione continua, e con i valori delle tabelle', () => {
  for (let z = -6; z <= 6.0001; z += 0.05) assert.ok(vicino(N.Phi(z), PhiTaylor(z), 1e-11), `Φ(${z.toFixed(2)})`);
  // I valori a quattro decimali di ogni tabella della normale standard.
  const tabella = [[0, 0.5], [0.5, 0.6915], [1, 0.8413], [1.5, 0.9332], [1.96, 0.975], [2, 0.9772], [2.5, 0.9938], [3, 0.9987]];
  for (const [z, v] of tabella) assert.equal(N.arrotonda(N.Phi(z), 4), v, `tabella in ${z}`);
  // Simmetria, crescita, limiti.
  for (const z of [0.3, 1, 2.2, 3.7]) assert.ok(vicino(N.Phi(-z), 1 - N.Phi(z), 1e-12));
  let prima = -1;
  for (let z = -10; z <= 10; z += 0.25) {
    const v = N.Phi(z);
    assert.ok(v >= prima && v >= 0 && v <= 1);
    prima = v;
  }
  assert.equal(N.Phi(12), 1);
  assert.equal(N.Phi(-12), 0);
  assert.throws(() => N.Phi(Number.NaN));
});

test('la densità: area 1, simmetrica, alta 1 / (σ√(2π)) in μ, con i flessi a μ ± σ', () => {
  for (const [mu, s] of [[0, 1], [3, 2], [-1, 0.5], [170, 10]]) {
    // Area con i trapezi su ± 10 σ.
    const n = 20000;
    const h = (20 * s) / n;
    let area = 0;
    for (let i = 0; i <= n; i++) area += (i === 0 || i === n ? 0.5 : 1) * N.densitaNormale(mu - 10 * s + i * h, mu, s);
    assert.ok(vicino(area * h, 1, 1e-9));
    for (const d of [0.3, 1, 2.5]) assert.ok(vicino(N.densitaNormale(mu + d * s, mu, s), N.densitaNormale(mu - d * s, mu, s), 1e-15));
    for (const x of [mu - s, mu, mu + 2 * s]) assert.ok(vicino(N.densitaNormale(x, mu, s), dens(x, mu, s), 1e-15));
    assert.ok(vicino(N.altezzaMassima(s), dens(mu, mu, s), 1e-15));
    // I flessi: la derivata seconda numerica cambia segno proprio a μ ± σ.
    const d2 = (x) => {
      const e = 1e-3 * s;
      return (dens(x + e, mu, s) - 2 * dens(x, mu, s) + dens(x - e, mu, s)) / (e * e);
    };
    const [f1, f2] = N.flessiNormale(mu, s);
    assert.ok(vicino(f1, mu - s, 1e-12) && vicino(f2, mu + s, 1e-12));
    for (const f of [f1, f2]) assert.ok(d2(f - 0.01 * s) * d2(f + 0.01 * s) < 0, `flesso in ${f}`);
    assert.ok(d2(mu) < 0 && d2(mu + 2 * s) > 0);
  }
  assert.throws(() => N.densitaNormale(0, 0, 0));
  assert.throws(() => N.densitaNormale(0, 0, -1));
});

test('standardizzare, la probabilità di un intervallo e la regola 68–95–99,7', () => {
  for (const [x, mu, s] of [[185, 170, 10], [492, 500, 4], [3, 0, 1], [-2, 1, 3]]) {
    const z = N.standardizza(x, mu, s);
    assert.ok(vicino(z, (x - mu) / s, 1e-15) && vicino(N.destandardizza(z, mu, s), x, 1e-12));
    assert.ok(vicino(N.ripartizioneNormale(x, mu, s), PhiTaylor((x - mu) / s), 1e-11));
  }
  // P(a ≤ X ≤ b) contro una somma fittissima della densità.
  for (const [a, b, mu, s] of [[160, 185, 170, 10], [490, 510, 500, 4], [-1, 2, 0, 1]]) {
    const n = 100000;
    const h = (b - a) / n;
    let v = 0;
    for (let i = 0; i < n; i++) v += dens(a + (i + 0.5) * h, mu, s) * h;
    assert.ok(vicino(N.probabilitaFra(a, b, mu, s), v, 1e-9));
  }
  assert.throws(() => N.probabilitaFra(3, 1));
  const regola = [1, 2, 3].map((k) => PhiTaylor(k) - PhiTaylor(-k));
  [1, 2, 3].forEach((k, i) => assert.ok(vicino(N.entroKSigma(k), regola[i], 1e-11)));
  assert.deepEqual(regola.map((v) => N.arrotonda(v * 100, 2)), [68.27, 95.45, 99.73]);
  assert.throws(() => N.entroKSigma(-1));
});

test('i quantili: rimessi in Φ ridanno la probabilità, e quelli famosi sono 1,2816, 1,6449, 1,96, 2,3263', () => {
  for (let p = 0.001; p < 1; p += 0.0137) {
    const z = N.quantile(p);
    assert.ok(vicino(PhiTaylor(z), p, 1e-10), `p = ${p}`);
  }
  const famosi = [[0.9, 1.2816], [0.95, 1.6449], [0.975, 1.96], [0.99, 2.3263]];
  for (const [p, z] of famosi) assert.equal(N.arrotonda(N.quantile(p), 4), z);
  assert.ok(vicino(N.quantile(0.5), 0, 1e-12) && vicino(N.quantile(0.2), -N.quantile(0.8), 1e-12));
  assert.ok(vicino(N.quantileNormale(0.95, 500, 4), 500 + 4 * N.quantile(0.95), 1e-12));
  assert.throws(() => N.quantile(0));
  assert.throws(() => N.quantile(1));
});

test('variabili continue: probabilità, media e varianza della uniforme e del triangolo, e che cosa è una densità', () => {
  for (const [a, b] of [[0, 10], [2, 5], [-1, 3]]) {
    const u = N.uniformeContinua(a, b);
    assert.ok(vicino(u.media, (a + b) / 2, 1e-15) && vicino(u.varianza, (b - a) ** 2 / 12, 1e-12));
    assert.ok(vicino(N.probabilitaContinua(u.f, a, b), 1, 1e-6));
  }
  const u = N.uniformeContinua(0, 10);
  assert.ok(vicino(N.probabilitaContinua(u.f, 2, 5), 0.3, 1e-9));
  const tri = (x) => (x >= 0 && x <= 2 ? x / 2 : 0);
  // Con le formule chiuse: E = ∫ x²/2 = 8/6 = 4/3; E(X²) = ∫ x³/2 = 2; Var = 2 − 16/9 = 2/9.
  assert.ok(vicino(N.mediaContinua(tri, 0, 2), 4 / 3, 1e-9));
  assert.ok(vicino(N.varianzaContinua(tri, 0, 2), 2 / 9, 1e-9));
  assert.ok(vicino(N.probabilitaContinua(tri, 0, 1), 0.25, 1e-9));
  assert.ok(N.eDensita(tri, 0, 2));
  assert.ok(!N.eDensita((x) => x, 0, 2), 'area 2');
  assert.ok(!N.eDensita((x) => 1.5 - x, 0, 2), 'negativa dopo 1,5 anche se l’area fosse 1');
  assert.throws(() => N.uniformeContinua(3, 3));
});

test('la binomiale esatta con il triangolo di Pascal, e la normale che la approssima con la correzione di continuità', () => {
  for (const [n, p] of [[10, 0.5], [20, 0.3], [36, 0.5]]) {
    for (let k = 0; k <= n; k += 3) assert.ok(vicino(N.binomialeFra(n, p, k, k), binom(n, p, k), 1e-13));
    assert.ok(vicino(N.binomialeFra(n, p, 0, n), 1, 1e-12));
  }
  // B(36; 0,5): μ = 18, σ = 3. La correzione di continuità avvicina molto l'approssimazione al valore esatto.
  for (const [k1, k2] of [[15, 21], [18, 18], [10, 14], [20, 36]]) {
    const esatta = somma(Array.from({ length: k2 - k1 + 1 }, (_, i) => binom(36, 0.5, k1 + i)));
    const con = N.approssimaBinomiale(36, 0.5, k1, k2);
    const senza = N.approssimaBinomiale(36, 0.5, k1, k2, false);
    assert.ok(Math.abs(con - esatta) < 0.005, `[${k1}; ${k2}] con la correzione`);
    assert.ok(Math.abs(con - esatta) < Math.abs(senza - esatta), `[${k1}; ${k2}] la correzione aiuta`);
    assert.ok(vicino(con, PhiTaylor((k2 + 0.5 - 18) / 3) - PhiTaylor((k1 - 0.5 - 18) / 3), 1e-10));
  }
  assert.ok(N.regolaPratica(36, 0.5) && !N.regolaPratica(20, 0.5) && N.regolaPratica(100, 0.1) && !N.regolaPratica(99, 0.1));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette dal disegno
// ---------------------------------------------------------------------------

test('le costanti dei disegni sono quelle della lezione', () => {
  assert.deepEqual(FN.CONTINUA, { a: 0, b: 10, da: 2, fino: 5 });
  assert.deepEqual([FN.DENSITA.b, FN.DENSITA.x], [2, 1]);
  assert.deepEqual(FN.CAMPANE.map((c) => [c.mu, c.sigma]), [[0, 1], [0, 2], [3, 1]]);
  assert.deepEqual([FN.STANDARD.mu, FN.STANDARD.sigma, FN.STANDARD.x], [170, 10, 185]);
  assert.equal(FN.TABELLA.z, 1);
  assert.deepEqual(FN.REGOLA.k, [1, 2, 3]);
  assert.equal(FN.QUANTILI.p, 0.95);
  assert.deepEqual(FN.BINOMIALE, { n: 36, p: 0.5, da: 9, a: 27 });
  assert.deepEqual(FN.VERIFICA_NO, { mu: 500, sigma: 4, x: 492 });
});

function adatta(coppie) {
  const n = coppie.length;
  const mx = somma(coppie.map((c) => c[0])) / n;
  const my = somma(coppie.map((c) => c[1])) / n;
  const b = somma(coppie.map((c) => (c[0] - mx) * (c[1] - my))) / somma(coppie.map((c) => (c[0] - mx) ** 2));
  return { a: my - b * mx, b };
}
// La scala di un riquadro, dai numeri sugli assi: quelli di piano (testo fisso) e quelli decimali (chiavi, letti
// in italiano). Numeri x 16 px sotto l'asse x; numeri y 7 px a sinistra dell'asse y e 4 px più in basso della tacca.
function scala(nome, op = {}) {
  const { y0 = -Infinity, y1 = Infinity } = op;
  const dentro = (p) => p.y >= y0 && p.y <= y1;
  const assi = grezze(nome).filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2 && dentro(q.da));
  const oriz = assi.filter((q) => q.da.y === q.a.y);
  const vert = assi.filter((q) => q.da.x === q.a.x);
  assert.ok(oriz.length === 1 && vert.length === 1, `${nome}: gli assi del riquadro non sono due`);
  const Ya = oriz[0].da.y;
  const Xa = vert[0].da.x;
  const num = testi(nome).filter((q) => q.corpo === 11 && dentro(q.p) && /^−?\d+(,\d+)?$/.test(scritta(q, 'it')));
  const cx = num.filter((q) => vicino(q.p.y, Ya + 16, 0.06) && q.ancora === 'mezzo').map((q) => [numeroDi(scritta(q, 'it')), q.p.x]);
  const cy = [[0, Ya], ...num.filter((q) => vicino(q.p.x, Xa - 7, 0.06) && q.ancora === 'fine').map((q) => [numeroDi(scritta(q, 'it')), q.p.y - 4])];
  assert.ok(cx.length >= 2 && cy.length >= 2, `${nome}: pochi numeri sugli assi`);
  const sx = adatta(cx);
  const sy = adatta(cy);
  for (const [v, p] of cx) assert.ok(vicino(sx.a + sx.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  for (const [v, p] of cy) assert.ok(vicino(sy.a + sy.b * v, p, 0.11), `${nome}: il numero ${v} non è sulla sua tacca`);
  return { X: (x) => sx.a + sx.b * x, Y: (y) => sy.a + sy.b * y, x: (X) => (X - sx.a) / sx.b, y: (Y) => (Y - sy.a) / sy.b, Xa, Ya };
}
const curve = (nome, tinta, dove = () => true) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === tinta && !q.tratteggio && q.punti.length > 2 && q.punti.every(dove));
const linee = (nome, tinta, tratteggio, dove = () => true) => grezze(nome)
  .filter((q) => (q.t === 'linea' && q.tinta === tinta) || (q.t === 'poly' && q.chiusa === false && q.bordo === tinta && q.punti.length === 2))
  .filter((q) => !!q.tratteggio === tratteggio)
  .map((q) => (q.t === 'linea' ? [q.da, q.a] : q.punti))
  .filter((l) => l.every(dove));
const zone = (nome, riempi, dove = () => true) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.riempi === riempi && q.punti.every(dove));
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
// Il baricentro di un poligono, in coordinate: è il punto di equilibrio della lezione 346.
function baricentroX(s, q) {
  const pts = q.punti.map((p) => [s.x(p.x), s.y(p.y)]);
  let a = 0;
  let cx = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    const c = x1 * y2 - x2 * y1;
    a += c;
    cx += (x1 + x2) * c;
  }
  return cx / (3 * a);
}
function haZona(nome, s, riempi, area, dove, t = 0.005) {
  const zs = zone(nome, riempi, dove);
  assert.ok(zs.length >= 1, `${nome}: nessuna zona ${riempi}`);
  const misurata = somma(zs.map((q) => areaIn(s, q)));
  assert.ok(Math.abs(misurata - area) <= t * area, `${nome}: zona ${riempi} di area ${misurata} invece di ${area}`);
  return zs;
}
function sulGrafico(s, f, P) {
  let best = Infinity;
  for (let dx = -1; dx <= 1; dx += 0.05) best = Math.min(best, Math.hypot(dx, s.Y(f(s.x(P.x + dx))) - P.y));
  return best <= 1;
}
function controllaCurva(nome, s, f, tinta, dove = () => true, almeno = 30) {
  const cs = curve(nome, tinta, dove);
  assert.ok(cs.length > 0, `${nome}: nessuna curva ${tinta}`);
  let n = 0;
  for (const c of cs) for (const P of c.punti) {
    assert.ok(sulGrafico(s, f, P), `${nome}: (${P.x}; ${P.y}) non sta sul grafico ${tinta}`);
    n++;
  }
  assert.ok(n >= almeno, `${nome}: curva ${tinta} troppo corta`);
}
const cerchi = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === tinta);
function haPunto(nome, s, tinta, x, y, t = 0.02) {
  assert.ok(cerchi(nome, tinta).some((c) => vicino(s.x(c.c.x), x, t) && vicino(s.y(c.c.y), y, t)), `${nome}: manca il punto ${tinta} (${x}; ${y})`);
}
function verticale(nome, s, tinta, x, dove = () => true) {
  assert.ok(linee(nome, tinta, true, dove).some(([P, Q]) => vicino(P.x, Q.x, 0.11) && vicino(s.x(P.x), x, 0.02)), `${nome}: manca la linea ${tinta} in x = ${x}`);
}

test('la variabile continua: densità 1/10 su [0; 10] e un rettangolo colorato di area 0,3 fra 2 e 5', () => {
  const nome = 'mat-no-continua';
  const s = scala(nome);
  const [l] = linee(nome, 'blu', false).filter(([P, Q]) => vicino(P.y, Q.y, 0.11));
  assert.ok(vicino(s.y(l[0].y), 0.1, 0.002) && vicino(s.x(l[0].x), 0, 0.02) && vicino(s.x(l[1].x), 10, 0.02));
  const [z] = haZona(nome, s, 'pieno', 0.3);
  const xs = z.punti.map((p) => s.x(p.x));
  assert.ok(vicino(Math.min(...xs), 2, 0.02) && vicino(Math.max(...xs), 5, 0.02));
});

test('densità e ripartizione: f(x) = x/2, l’area fino a 1 vale 0,25, e F(x) = x²/4 passa per (1; 0,25)', () => {
  const nome = 'mat-no-densita';
  const { alto } = FN.DENSITA;
  const su = scala(nome, { y1: alto });
  const giu = scala(nome, { y0: alto });
  const [l] = linee(nome, 'blu', false, (p) => p.y < alto);
  assert.ok(vicino((su.y(l[1].y) - su.y(l[0].y)) / (su.x(l[1].x) - su.x(l[0].x)), 0.5, 0.01) && vicino(su.y(l[0].y), 0, 0.01));
  haZona(nome, su, 'pieno', 0.25, (p) => p.y < alto);
  controllaCurva(nome, giu, (x) => (x <= 0 ? 0 : x >= 2 ? 1 : (x * x) / 4), 'verde', (p) => p.y > alto);
  haPunto(nome, giu, 'rosso', 1, 0.25);
});

test('valore atteso: il triangolo colorato ha area 1 e il suo baricentro sta sopra la punta del fulcro, in μ = 4/3', () => {
  const nome = 'mat-no-media';
  const s = scala(nome);
  const [z] = haZona(nome, s, 'pieno', 1);
  assert.ok(vicino(baricentroX(s, z), 4 / 3, 0.01), 'baricentro');
  const [fulcro] = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.riempi === 'rosso');
  const punta = fulcro.punti.reduce((a, b) => (b.y < a.y ? b : a));
  assert.ok(vicino(s.x(punta.x), 4 / 3, 0.01) && punta.y > s.Ya);
  verticale(nome, s, 'rosso', 4 / 3);
});

test('tre campane: ognuna è la densità con il suo μ e σ, e i punti blu sono i flessi in ± 1', () => {
  const nome = 'mat-no-campana';
  const s = scala(nome);
  for (const c of FN.CAMPANE) controllaCurva(nome, s, (x) => dens(x, c.mu, c.sigma), c.tinta);
  haPunto(nome, s, 'blu', -1, dens(1));
  haPunto(nome, s, 'blu', 1, dens(1));
  // Le scritte dicono μ e σ della curva del loro colore.
  for (const c of FN.CAMPANE) assert.ok(testi(nome).some((q) => q.tinta === c.tinta && q.testo === `μ = ${c.mu}, σ = ${c.sigma}`));
});

test('la normale standard: l’area fino a 185 in N(170; 10) è uguale all’area fino a z = 1,5', () => {
  const nome = 'mat-no-standard';
  const { alto } = FN.STANDARD;
  const su = scala(nome, { y1: alto });
  const giu = scala(nome, { y0: alto });
  controllaCurva(nome, su, (x) => dens(x, 170, 10), 'blu', (p) => p.y < alto);
  controllaCurva(nome, giu, (x) => dens(x), 'blu', (p) => p.y > alto);
  const atteso = PhiTaylor(1.5);
  haZona(nome, su, 'pieno', PhiTaylor(1.5) - PhiTaylor(-4), (p) => p.y < alto);
  haZona(nome, giu, 'pieno', PhiTaylor(1.5) - PhiTaylor(-4.2), (p) => p.y > alto);
  assert.ok(atteso > 0.933 && atteso < 0.9333);
  verticale(nome, su, 'rosso', 185, (p) => p.y < alto);
  verticale(nome, giu, 'rosso', 1.5, (p) => p.y > alto);
});

test('la tabella: l’area a sinistra di 1 vale Φ(1) ≈ 0,8413, e la curva verde è Φ', () => {
  const nome = 'mat-no-tabella';
  const { alto } = FN.TABELLA;
  const su = scala(nome, { y1: alto });
  const giu = scala(nome, { y0: alto });
  controllaCurva(nome, su, (x) => dens(x), 'blu', (p) => p.y < alto);
  haZona(nome, su, 'pieno', PhiTaylor(1) - PhiTaylor(-4.2), (p) => p.y < alto);
  controllaCurva(nome, giu, PhiTaylor, 'verde', (p) => p.y > alto);
  haPunto(nome, giu, 'rosso', 1, PhiTaylor(1), 0.01);
});

test('la regola: le tre fasce colorate valgono 68,27 %, 95,45 % e 99,73 %, e le quote vanno da − k a k', () => {
  const nome = 'mat-no-regola';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => dens(x), 'blu');
  const riempi = ['pieno', 'pienoVerde', 'pienoOcra'];
  [1, 2, 3].forEach((k, i) => {
    const [z] = haZona(nome, s, riempi[i], PhiTaylor(k) - PhiTaylor(-k));
    const xs = z.punti.map((p) => s.x(p.x));
    assert.ok(vicino(Math.min(...xs), -k, 0.02) && vicino(Math.max(...xs), k, 0.02));
  });
  const tinte = ['blu', 'verde', 'ocra'];
  [1, 2, 3].forEach((k, i) => {
    const q = linee(nome, tinte[i], false).filter(([P, Q]) => vicino(P.y, Q.y, 0.11) && P.y > s.Ya + 20);
    assert.ok(q.some(([P, Q]) => vicino(Math.min(s.x(P.x), s.x(Q.x)), -k, 0.02) && vicino(Math.max(s.x(P.x), s.x(Q.x)), k, 0.02)), `quota ${k}`);
  });
});

test('i quantili: a sinistra di z ≈ 1,645 il 95 % (azzurro), a destra il 5 % (rosso)', () => {
  const nome = 'mat-no-quantili';
  const s = scala(nome);
  const zq = 1.6448536269514722;
  assert.ok(vicino(PhiTaylor(zq), 0.95, 1e-12));
  controllaCurva(nome, s, (x) => dens(x), 'blu');
  haZona(nome, s, 'pieno', PhiTaylor(zq) - PhiTaylor(-4.2));
  haZona(nome, s, 'pienoRosso', PhiTaylor(4.2) - PhiTaylor(zq), undefined, 0.02);
  verticale(nome, s, 'rosso', zq);
});

test('la binomiale B(36; 0,5): ogni colonna è alta quanto il triangolo di Pascal dice, la curva rossa è N(18; 3)', () => {
  const nome = 'mat-no-binomiale';
  const s = scala(nome);
  const barre = zone(nome, 'pieno');
  assert.equal(barre.length, 27 - 9 + 1);
  for (const b of barre) {
    const xs = b.punti.map((p) => s.x(p.x));
    const k = Math.round((Math.min(...xs) + Math.max(...xs)) / 2);
    assert.ok(vicino(Math.max(...xs) - Math.min(...xs), 1, 0.02));
    assert.ok(vicino(Math.max(...b.punti.map((p) => s.y(p.y))), binom(36, 0.5, k), 0.0015), `colonna ${k}`);
  }
  controllaCurva(nome, s, (x) => dens(x, 18, 3), 'rosso');
});

test('la verifica: bottiglie N(500; 4), la coda rossa sotto 492 vale Φ(−2) ≈ 2,28 %', () => {
  const nome = 'mat-no-verifica';
  const s = scala(nome);
  controllaCurva(nome, s, (x) => dens(x, 500, 4), 'blu');
  haZona(nome, s, 'pienoRosso', PhiTaylor(-2) - PhiTaylor(-4), undefined, 0.01);
  verticale(nome, s, 'rosso', 492);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: gli stessi numeri nelle quattro lingue, e i numeri giusti', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.no.'));
  assert.equal(chiavi.length, 30);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  const it = (k) => A.numeriIn(DICT.it[k], 'it');
  assert.deepEqual(it('mat.no.pUniforme'), [2, 5, 0.3]);
  assert.deepEqual(it('mat.no.pTriangolo'), [1, 0.25]);
  assert.deepEqual(it('mat.no.phi1'), [1, Math.round(PhiTaylor(1) * 1e4) / 1e4]);
  assert.deepEqual(it('mat.no.area8413'), [Math.round(PhiTaylor(1) * 1e4) / 1e4]);
  assert.deepEqual(it('mat.no.p68'), [Math.round((PhiTaylor(1) - PhiTaylor(-1)) * 1e4) / 100]);
  assert.deepEqual(it('mat.no.p95'), [Math.round((PhiTaylor(2) - PhiTaylor(-2)) * 1e4) / 100]);
  assert.deepEqual(it('mat.no.p997'), [Math.round((PhiTaylor(3) - PhiTaylor(-3)) * 1e4) / 100]);
  assert.deepEqual(it('mat.no.z1645'), [1.645]);
  assert.deepEqual([it('mat.no.q95'), it('mat.no.q5')], [[95], [5]]);
  assert.deepEqual(it('mat.no.z15'), [185, 170, 10, (185 - 170) / 10]);
  assert.deepEqual(it('mat.no.p492'), [492, Math.round(PhiTaylor(-2) * 1e4) / 100]);
  assert.deepEqual(it('mat.no.b36'), [36, 0.5]);
  assert.ok(DICT.fr['mat.no.b36'] === 'B(36 ; 0,5)' && DICT.en['mat.no.b36'] === 'B(36, 0.5)');
  assert.ok(DICT.de['mat.no.tabellaDid'].includes('Standardnormalverteilung') && DICT.fr['mat.no.standardDid'].includes('centrée réduite'));
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

const NOMI_ASSI = new Set(['x', 'y', 'z', 'k', 'f', 'F', 'P', 'φ', 'Φ', 't (min)', 'x (ml)']);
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
    'mat-no-binomiale', 'mat-no-campana', 'mat-no-continua', 'mat-no-densita', 'mat-no-media',
    'mat-no-quantili', 'mat-no-regola', 'mat-no-standard', 'mat-no-tabella', 'mat-no-verifica',
  ]);
});
