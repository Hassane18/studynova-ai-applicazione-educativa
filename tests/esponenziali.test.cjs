// I controlli del 2º anno di liceo: funzioni esponenziali e logaritmi.
//
// Primo: gli attrezzi (esponenziali.ts), rifatti per un'altra strada:
// logaritmi cercati con la bisezione, potenze intere fatte moltiplicando,
// interessi e dimezzamenti contati anno per anno, disequazioni controllate
// provando i numeri uno per uno su una griglia fitta.
// Secondo: ogni figura, riletta dal disegno (scala letta dalle tacche, punti
// confrontati con le formule scritte qui, posizioni sul regolo misurate).
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const E = require(path.join(dir, 'geometry', 'esponenziali.js'));
const FE = require(path.join(dir, 'geometry', 'figureEsponenziali.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-(ex|lg)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const rel = (a, b, t = 1e-12) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
// a elevato a k, con k intero, fatto moltiplicando: niente Math.pow.
function potenzaIntera(a, k) {
  let v = 1;
  for (let i = 0; i < Math.abs(k); i++) v *= a;
  return k < 0 ? 1 / v : v;
}
// Il logaritmo cercato con la bisezione: l'esponente y per cui a elevato a y fa x.
function logBisezione(a, x) {
  let lo = -60; let hi = 60;
  const sale = a > 1;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    const v = Math.exp(m * Math.log(a));
    if ((v < x) === sale) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}
// Un numero sta in un insieme di intervalli?
const dentro = (insieme, x) => insieme.some((i) => (x > i.da || (i.daIncluso && x === i.da)) && (x < i.a || (i.aIncluso && x === i.a)));
const confronta = (u, verso, v) => (verso === '>' ? u > v : verso === '>=' ? u >= v : verso === '<' ? u < v : u <= v);

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('logaritmi: la bisezione dà lo stesso esponente, e i risultati interi sono interi', () => {
  const r = casuale(7);
  for (let i = 0; i < 300; i++) {
    const a = [2, 3, 10, Math.E, 0.5, 0.2, 1.5][i % 7];
    const x = 10 ** (r() * 8 - 4);
    assert.ok(rel(E.log(a, x), logBisezione(a, x), 1e-9), `log_${a} ${x}`);
  }
  for (const [a, x, k] of [[2, 8, 3], [10, 1000, 3], [3, 1 / 9, -2], [5, 1, 0], [0.5, 4, -2], [10, 0.001, -3], [4, 2, 0.5]]) {
    assert.equal(E.log(a, x), k, `log_${a} ${x}`);
  }
  assert.equal(E.lg(10000), 4);
  assert.ok(vicino(E.ln(Math.E ** 3), 3, 1e-12));
  for (const [a, x] of [[1, 5], [0, 5], [-2, 4], [2, 0], [2, -8]]) assert.throws(() => E.log(a, x), `log_${a} ${x}`);
  assert.throws(() => E.ln(0));
  assert.throws(() => E.potenza(-2, 0.5));
  assert.equal(E.potenza(9, 0.5), 3);
});

test('logaritmi esatti: la frazione n/d è giusta perché a elevato a n/d torna x', () => {
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  for (const [a, x, atteso] of [[4, 8, [3, 2]], [8, 4, [2, 3]], [9, 27, [3, 2]], [2, 1 / 8, [-3, 1]], [27, 3, [1, 3]], [16, 8, [3, 4]], [2, 10, null], [10, 2, null]]) {
    const v = E.logEsatto(a, x);
    assert.deepEqual(v, atteso, `log_${a} ${x}`);
    if (v) {
      assert.ok(v[1] > 0 && mcd(v[0], v[1]) === 1);
      // (a elevato a n) = (x elevato a d), con potenze intere: x è davvero a elevato a n/d.
      assert.ok(rel(potenzaIntera(a, v[0]), potenzaIntera(x, v[1]), 1e-12));
    }
  }
});

test('le proprietà: prodotto, quoziente, potenza e cambio di base, su numeri a caso', () => {
  const r = casuale(11);
  for (let i = 0; i < 200; i++) {
    const a = [2, 3, 10, 7, 0.5][i % 5];
    const x = 0.01 + r() * 50; const y = 0.01 + r() * 50; const k = Math.round(r() * 8) - 4;
    assert.ok(rel(E.log(a, x * y), E.log(a, x) + E.log(a, y), 1e-9));
    assert.ok(rel(E.log(a, x / y), E.log(a, x) - E.log(a, y), 1e-9));
    assert.ok(rel(E.log(a, potenzaIntera(x, k)), k * E.log(a, x), 1e-9));
    for (const b of [2, 10, Math.E]) assert.ok(rel(E.cambioBase(a, x, b), logBisezione(a, x), 1e-9));
  }
});

test('crescita e dimezzamento: lo stesso risultato contando periodo per periodo', () => {
  for (const [n0, q] of [[1000, 1.05], [80, 0.5], [3, 2], [500, 0.9]]) {
    let v = n0;
    for (let k = 0; k <= 30; k++) {
      assert.ok(rel(E.crescita(n0, q, k), v, 1e-12), `${n0}, ${q}, ${k}`);
      v *= q;
    }
  }
  // Dimezzare: 30 anni per volta.
  assert.equal(E.dimezzamento(100, 30, 30), 50);
  assert.equal(E.dimezzamento(100, 30, 90), 12.5);
  // Aspettare t1 e poi t2 è come aspettare t1 + t2, anche a metà di un periodo.
  for (const [t1, t2] of [[7, 11], [12.5, 0.3], [45, 45]]) {
    assert.ok(rel(E.dimezzamento(E.dimezzamento(64, 30, t1), 30, t2), E.dimezzamento(64, 30, t1 + t2), 1e-12));
  }
  assert.throws(() => E.crescita(1, 0, 1));
  assert.throws(() => E.crescita(1, 2, 1, 0));
});

test('tempo di raddoppio e interesse composto: anno per anno con i centesimi', () => {
  // L'interesse composto della lezione di economia, rifatto qui.
  let c = 1000;
  for (let anno = 1; anno <= 20; anno++) c *= 1.05;
  assert.ok(rel(E.capitaleComposto(1000, 0.05, 20), c, 1e-12));
  assert.ok(vicino(c, 2653.2977, 1e-4));
  // Raddoppio: il capitale passa 2000 fra il 14º e il 15º anno, e il tempo esatto sta lì.
  const t2 = E.tempoDiRaddoppio(0.05);
  assert.ok(1000 * 1.05 ** 14 < 2000 && 1000 * 1.05 ** 15 > 2000);
  assert.ok(t2 > 14 && t2 < 15 && vicino(1.05 ** t2, 2, 1e-12));
  assert.equal(Math.round(t2 * 10) / 10, 14.2);
  // Moltiplicare per 1000 a forza di raddoppi: 10 periodi bastano appena (2 elevato a 10 = 1024).
  assert.ok(vicino(E.tempoPerFattore(2, 1000), logBisezione(2, 1000), 1e-9));
  assert.ok(E.tempoPerFattore(2, 1000) < 10 && E.tempoPerFattore(2, 1000) > 9);
  assert.ok(vicino(E.tempoPerFattore(0.5, 1 / 8, 30), 90, 1e-9));
});

test('il numero e: (1 + 1/n) elevato a n cresce e si avvicina a e', () => {
  // Calcolato moltiplicando n volte per (1 + 1/n), per gli n della figura.
  let prima = 0;
  for (const n of FE.EULERO) {
    let v = 1;
    for (let i = 0; i < n; i++) v *= 1 + 1 / n;
    assert.ok(rel(E.eulero(n), v, 1e-12), `n = ${n}`);
    assert.ok(v > prima && v < Math.E, `n = ${n}`);
    prima = v;
  }
  assert.equal(E.eulero(1), 2);
  assert.equal(E.eulero(2), 2.25);
  assert.ok(Math.abs(E.eulero(1e6) - Math.E) < 2e-6);
  assert.throws(() => E.eulero(0));
});

test('equazioni esponenziali: ogni soluzione rimessa nell’equazione la soddisfa', () => {
  for (const [m, q, k] of [[1, 1, 4], [2, -1, 5], [-3, 2, -7], [0.5, 0, 3]]) {
    const x = E.stessaBase(m, q, k);
    assert.ok(vicino(2 ** (m * x + q), 2 ** k, 1e-9), `${m}x + ${q} = ${k}`);
  }
  assert.throws(() => E.stessaBase(0, 1, 2));
  assert.equal(E.esponenzialeSemplice(2, 8), 3);
  assert.ok(vicino(3 ** E.esponenzialeSemplice(3, 20), 20, 1e-9));
  assert.equal(E.esponenzialeSemplice(2, 0), null);
  assert.equal(E.esponenzialeSemplice(2, -4), null);
  // 4ˣ − 6 · 2ˣ + 8 = 0: t = 2 e t = 4, quindi x = 1 e x = 2.
  const a = E.esponenzialeQuadratica(2, -6, 8);
  assert.deepEqual(a.t, [2, 4]);
  assert.deepEqual(a.x, [1, 2]);
  // 4ˣ + 2ˣ − 6 = 0: t = −3 non dà soluzioni, resta x = 1.
  const b = E.esponenzialeQuadratica(2, 1, -6);
  assert.deepEqual(b.t, [-3, 2]);
  assert.deepEqual(b.x, [1]);
  for (const [base, p, qq] of [[2, -6, 8], [3, -12, 27], [2, 1, -6], [5, -26, 25]]) {
    for (const x of E.esponenzialeQuadratica(base, p, qq).x) assert.ok(vicino(base ** (2 * x) + p * base ** x + qq, 0, 1e-9));
  }
});

test('equazioni logaritmiche: le accettate risolvono l’equazione, le scartate escono dal dominio', () => {
  const s = E.logaritmicaSomma(2, 0, -2, 3);
  assert.deepEqual(s, { candidate: [-2, 4], accettate: [4], scartate: [-2] });
  for (const [a, p, r, k] of [[2, 0, -2, 3], [3, 1, -1, 1], [10, 0, 3, 1], [2, 2, 3, 1], [2, -1, -3, 3]]) {
    const { candidate, accettate, scartate } = E.logaritmicaSomma(a, p, r, k);
    assert.equal(accettate.length + scartate.length, candidate.length);
    for (const x of candidate) assert.ok(vicino((x + p) * (x + r), a ** k, 1e-9));
    for (const x of accettate) assert.ok(vicino(Math.log(x + p) / Math.log(a) + Math.log(x + r) / Math.log(a), k, 1e-9));
    for (const x of scartate) assert.ok(x + p <= 0 || x + r <= 0);
  }
  for (const [a, m, q, k] of [[2, 1, 0, 3], [10, 2, -4, 2], [3, -1, 5, 1]]) {
    const x = E.logaritmicaSemplice(a, m, q, k);
    assert.ok(m * x + q > 0 && vicino(Math.log(m * x + q) / Math.log(a), k, 1e-9));
  }
});

test('disequazioni esponenziali e logaritmiche: provate numero per numero', () => {
  const griglia = Array.from({ length: 4001 }, (_, i) => -20 + i / 100);
  for (const a of [2, 3, 0.5, 0.2]) {
    for (const verso of ['>', '>=', '<', '<=']) {
      for (const b of [4, 1, 0.25, 9, 0, -3]) {
        const sol = E.disequazioneEsponenziale(a, verso, b);
        for (const x of griglia) {
          const v = a ** x;
          // Vicino all'estremo il calcolo in virgola mobile non decide: si salta.
          if (b > 0 && Math.abs(v - b) < 1e-9 * b) continue;
          assert.equal(dentro(sol, x), confronta(v, verso, b), `${a}ˣ ${verso} ${b} in x = ${x}`);
        }
      }
      for (const k of [3, 0, -1, 2]) {
        const sol = E.disequazioneLogaritmica(a, verso, k);
        for (const x of griglia) {
          if (x <= 0) { assert.equal(dentro(sol, x), false, `log fuori dal dominio in ${x}`); continue; }
          const v = Math.log(x) / Math.log(a);
          if (Math.abs(v - k) < 1e-9) continue;
          assert.equal(dentro(sol, x), confronta(v, verso, k), `log_${a} x ${verso} ${k} in x = ${x}`);
        }
      }
    }
  }
  // Gli estremi: la prova sulla griglia li salta, qui si guardano uno per uno.
  assert.deepEqual(E.disequazioneEsponenziale(2, '>=', 4), [{ da: 2, a: Infinity, daIncluso: true, aIncluso: false }]);
  assert.deepEqual(E.disequazioneEsponenziale(2, '>', 4), [{ da: 2, a: Infinity, daIncluso: false, aIncluso: false }]);
  assert.deepEqual(E.disequazioneEsponenziale(0.5, '>=', 4), [{ da: -Infinity, a: -2, daIncluso: false, aIncluso: true }]);
  assert.deepEqual(E.disequazioneLogaritmica(2, '<=', 3), [{ da: 0, a: 8, daIncluso: false, aIncluso: true }]);
  assert.deepEqual(E.disequazioneLogaritmica(2, '<', 3), [{ da: 0, a: 8, daIncluso: false, aIncluso: false }]);
  // Il dominio di log(4 − x²): proprio l'intervallo aperto fra −2 e 2.
  assert.deepEqual(E.dominioLogTrinomio({ a: -1, b: 0, c: 4 }), [{ da: -2, a: 2, daIncluso: false, aIncluso: false }]);
  for (const x of griglia) {
    const t = { a: 1, b: -1, c: -6 };
    assert.equal(dentro(E.dominioLogTrinomio(t), x), x * x - x - 6 > 0, `dominio in ${x}`);
  }
});

test('le scale delle scienze: pH, magnitudo, decibel e stelle', () => {
  assert.equal(E.pH(1e-7), 7);
  assert.equal(E.pH(0.001), 3);
  for (const ph of [1, 2.5, 7, 11.3]) assert.ok(rel(E.pH(E.concentrazioneH(ph)), ph, 1e-12));
  // Un pH più basso di 1 vuol dire dieci volte più ioni H⁺.
  assert.ok(rel(E.concentrazioneH(4) / E.concentrazioneH(5), 10, 1e-12));
  assert.ok(rel(E.rapportoAmpiezze(1), 10, 1e-12));
  assert.ok(rel(E.rapportoEnergie(2), 1000, 1e-12));
  assert.equal(Math.round(E.rapportoEnergie(1)), 32);
  assert.equal(E.decibel(10), 10);
  assert.equal(E.decibel(100), 20);
  assert.equal(Math.round(E.decibel(2)), 3);
  assert.equal(E.decibelInsieme(60, 10), 70);
  assert.equal(Math.round(E.decibelInsieme(60, 2)), 63);
  assert.ok(rel(E.rapportoLuminosita(5), 100, 1e-12));
  assert.ok(vicino(E.rapportoLuminosita(1), 2.512, 1e-3));
});

// ---------------------------------------------------------------------------
// Secondo: le figure, rilette dal disegno
// ---------------------------------------------------------------------------

const linee = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && q.tinta === tinta);
const pallini = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && q.bordo === tinta);
const testo = (nome, s) => testi(nome).find((q) => q.testo === s);
const conChiave = (nome, k) => testi(nome).find((q) => q.chiave === k);

// I pannelli di un grafico: gli assi sono le frecce di spessore 2 senza tinta,
// la scala viene dalle tacche (lineette di spessore 1,6 senza tinta); passoX e
// passoY dicono quanto vale una tacca.
function pannelli(nome, passoX = 1, passoY = 1) {
  const pr = grezze(nome);
  const ff = pr.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const oriz = ff.filter((q) => q.da.y === q.a.y);
  const vert = ff.filter((q) => q.da.x === q.a.x);
  const tacche = pr.filter((q) => q.t === 'linea' && !q.tinta && q.spessore === 1.6);
  return oriz.map((h) => {
    const x0 = Math.min(h.da.x, h.a.x); const x1 = Math.max(h.da.x, h.a.x);
    const v = vert.find((q) => q.da.x >= x0 && q.da.x <= x1);
    const X0 = v.da.x; const Y0 = h.da.y;
    const tx = tacche.filter((q) => q.da.x === q.a.x && vicino((q.da.y + q.a.y) / 2, Y0, 0.01) && q.da.x >= x0 && q.da.x <= x1).map((q) => q.da.x - X0);
    const ty = tacche.filter((q) => q.da.y === q.a.y && vicino((q.da.x + q.a.x) / 2, X0, 0.01)).map((q) => Y0 - q.da.y);
    // Il passo fra due tacche vicine, poi la retta dei minimi quadrati: funziona
    // anche quando l'asse non passa per lo zero (le colonne del numero e).
    const unita = (ds) => {
      const s = ds.slice().sort((m, n) => m - n);
      const passo = Math.min(...s.slice(1).map((d, i) => d - s[i]).filter((d) => d > 1));
      const ks = s.map((d) => Math.round((d - s[0]) / passo));
      const mk = ks.reduce((t, k) => t + k, 0) / ks.length;
      const md = s.reduce((t, d) => t + d, 0) / s.length;
      return ks.reduce((t, k, i) => t + (k - mk) * (s[i] - md), 0) / ks.reduce((t, k) => t + (k - mk) ** 2, 0);
    };
    const ux = unita(tx) / passoX; const uy = unita(ty) / passoY;
    // L'origine può essere fuori finestra (asse appoggiato al bordo): la si ritrova da una tacca.
    return { x0, x1, X0, Y0, ux, uy, x: (px) => (px - X0) / ux, y: (py) => (Y0 - py) / uy, P: (x, y) => ({ x: X0 + x * ux, y: Y0 - y * uy }) };
  }).sort((p, q) => p.x0 - q.x0);
}

// Le curve di ogni grafico, per tinta: la formula e la sua inversa (per i tratti quasi verticali).
const L2 = (x) => Math.log(x) / Math.LN2;
const CURVE = {
  'mat-ex-potenze-reali': { pannelli: [{ blu: [(x) => 2 ** x, L2] }] },
  'mat-ex-funzione': { pannelli: [{ blu: [(x) => 2 ** x, L2], rosso: [(x) => 3 ** x, (y) => Math.log(y) / Math.log(3)] }] },
  'mat-ex-base': { pannelli: [{ blu: [(x) => 2 ** x, L2], rosso: [(x) => 0.5 ** x, (y) => -L2(y)] }] },
  'mat-ex-trasformazioni': { pannelli: [{ grigio: [(x) => 2 ** x, L2], blu: [(x) => 2 ** (x - 1) + 2, (y) => L2(y - 2) + 1] }] },
  'mat-ex-interesse': { passoX: 5, passoY: 500, pannelli: [{ blu: [(t) => 1000 * 1.05 ** t, (y) => Math.log(y / 1000) / Math.log(1.05)], rosso: [(t) => 1000 + 50 * t, (y) => (y - 1000) / 50] }] },
  'mat-ex-dimezzamento': { passoX: 30, passoY: 25, pannelli: [{ blu: [(t) => 100 * 0.5 ** (t / 30), (y) => -30 * L2(y / 100)] }] },
  'mat-ex-equazioni': { pannelli: [{ blu: [(x) => 2 ** x, L2] }] },
  'mat-ex-disequazioni': { pannelli: [{ blu: [(x) => 2 ** x, L2] }, { blu: [(x) => 0.5 ** x, (y) => -L2(y)] }] },
  'mat-ex-verifica': { passoX: 3, passoY: 10, pannelli: [{ blu: [(t) => 80 * 0.5 ** (t / 3), (y) => -3 * L2(y / 80)] }] },
  'mat-lg-cambio-base': { pannelli: [{ blu: [L2, (y) => 2 ** y], verde: [Math.log, Math.exp], rosso: [Math.log10, (y) => 10 ** y] }] },
  'mat-lg-funzione': { pannelli: [{ blu: [(x) => 2 ** x, L2], rosso: [L2, (y) => 2 ** y] }] },
  'mat-lg-dominio': { pannelli: [{ blu: [(x) => L2(4 - x * x), (y, x) => Math.sign(x) * Math.sqrt(4 - 2 ** y)] }] },
  'mat-lg-equazioni-esp': { passoY: 2, pannelli: [{ blu: [(x) => 2 ** x, L2] }] },
  'mat-lg-equazioni': { pannelli: [{ blu: [(x) => L2(x) + L2(x - 2), (y) => 1 + Math.sqrt(1 + 2 ** y)] }] },
  'mat-lg-disequazioni': { pannelli: [{ blu: [L2, (y) => 2 ** y] }] },
  'mat-lg-verifica': { pannelli: [{ blu: [(x) => Math.log(x) / Math.log(3), (y) => 3 ** y] }] },
};

test('i grafici: ogni punto di ogni curva sta sulla sua formula (a meno di un punto)', () => {
  for (const [nome, { passoX = 1, passoY = 1, pannelli: forme }] of Object.entries(CURVE)) {
    const pn = pannelli(nome, passoX, passoY);
    assert.equal(pn.length, forme.length, nome);
    pn.forEach((p, i) => {
      for (const [tinta, [f, inv]] of Object.entries(forme[i])) {
        const curve = grezze(nome).filter((q) => q.t === 'poly' && !q.chiusa && q.bordo === tinta && q.punti.length > 4 && q.punti.every((pt) => pt.x >= p.x0 - 1 && pt.x <= p.x1 + 1));
        assert.ok(curve.length > 0, `${nome}: manca la curva ${tinta}`);
        let n = 0;
        for (const c of curve) for (const pt of c.punti) {
          const x = p.x(pt.x); const y = p.y(pt.y);
          const dy = Math.abs(f(x) - y) * p.uy;
          // L'inversa può non esistere per quel y (in cima a una curva): allora conta solo dy.
          const dxGrezzo = inv ? Math.abs(inv(y, x) - x) * p.ux : Infinity;
          const dx = Number.isNaN(dxGrezzo) ? Infinity : dxGrezzo;
          assert.ok(Math.min(dy, dx) < 1, `${nome} (${tinta}): punto (${x.toFixed(3)}, ${y.toFixed(3)}) fuori dalla curva`);
          n++;
        }
        assert.ok(n > 20, `${nome} (${tinta}): troppo pochi punti`);
      }
    });
  }
});

// Un pallino della tinta data nel punto (x, y) del grafico?
function c_e(nome, p, tinta, x, y, vuoto) {
  const q = p.P(x, y);
  return pallini(nome, tinta).some((c) => Math.hypot(c.c.x - q.x, c.c.y - q.y) < 0.6 && (vuoto === undefined || (vuoto ? !c.riempi : !!c.riempi)));
}

test('potenze reali: il pallino rosso è 2 elevato a √2, fra 2 elevato a 1 e 2 elevato a 2', () => {
  const [p] = pannelli('mat-ex-potenze-reali');
  const x = FE.POTENZE_REALI.x;
  assert.ok(vicino(x * x, 2, 1e-12));
  assert.ok(c_e('mat-ex-potenze-reali', p, 'rosso', x, 2 ** x));
  for (const k of FE.POTENZE_REALI.interi) assert.ok(c_e('mat-ex-potenze-reali', p, 'blu', k, potenzaIntera(2, k)), `2 elevato a ${k}`);
  assert.ok(2 < 2 ** x && 2 ** x < 4);
  assert.ok(testo('mat-ex-potenze-reali', '√2'));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.dueRadice'], lang), [Math.round(2 ** x * 1000) / 1000]);
});

test('funzioni esponenziali: (1; 2), (1; 3) e il punto comune (0; 1)', () => {
  const [p] = pannelli('mat-ex-funzione');
  assert.ok(c_e('mat-ex-funzione', p, 'blu', 1, 2));
  assert.ok(c_e('mat-ex-funzione', p, 'rosso', 1, 3));
  assert.ok(c_e('mat-ex-funzione', p, 'viola', 0, 1));
  const [q] = pannelli('mat-ex-base');
  assert.ok(c_e('mat-ex-base', q, 'blu', 1, 2) && c_e('mat-ex-base', q, 'rosso', -1, 2), 'i due punti allo specchio');
});

test('traslazione: il punto blu è quello grigio spostato di 1 a destra e 2 in su, e l’asintoto è y = 2', () => {
  const [p] = pannelli('mat-ex-trasformazioni');
  const { destra, su } = FE.TRASLAZIONE;
  assert.ok(c_e('mat-ex-trasformazioni', p, 'grigio', 0, 1));
  assert.ok(c_e('mat-ex-trasformazioni', p, 'blu', destra, 1 + su));
  const [as] = linee('mat-ex-trasformazioni', 'viola');
  assert.ok(vicino(p.y(as.da.y), su, 0.01) && vicino(p.y(as.a.y), su, 0.01));
});

test('interesse composto: il raddoppio verde e i capitali dopo 20 anni', () => {
  const [p] = pannelli('mat-ex-interesse', 5, 500);
  let c = 1000; let anni = 0;
  while (c < 2000) { c *= 1.05; anni++; }
  const verde = pallini('mat-ex-interesse', 'verde').map((q) => ({ x: p.x(q.c.x), y: p.y(q.c.y) }));
  assert.equal(verde.length, 1);
  assert.ok(verde[0].x > anni - 1 && verde[0].x < anni && vicino(verde[0].y, 2000, 2), `raddoppio a ${verde[0].x}`);
  assert.ok(vicino(1000 * 1.05 ** verde[0].x, 2000, 2));
  let c20 = 1000;
  for (let i = 0; i < 20; i++) c20 *= 1.05;
  assert.ok(c_e('mat-ex-interesse', p, 'blu', 20, c20));
  assert.ok(c_e('mat-ex-interesse', p, 'rosso', 20, 1000 + 20 * 50));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.t142'], lang), [Math.round(verde[0].x * 10) / 10]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.interesseDid'], lang), [1000, 5, Math.round(verde[0].x * 10) / 10]);
  }
});

test('dimezzamento: ogni 30 anni il pallino rosso vale la metà del precedente', () => {
  const [p] = pannelli('mat-ex-dimezzamento', 30, 25);
  const rossi = pallini('mat-ex-dimezzamento', 'rosso').map((q) => ({ x: p.x(q.c.x), y: p.y(q.c.y) })).sort((u, v) => u.x - v.x);
  assert.equal(rossi.length, 5);
  rossi.forEach((q, k) => {
    assert.ok(vicino(q.x, 30 * k, 0.05), `t = ${q.x}`);
    assert.ok(vicino(q.y, 100 / potenzaIntera(2, k), 0.05), `${q.y} %`);
  });
  assert.equal(FE.DIMEZZAMENTO.tDimezzamento, 30);
  assert.ok(testo('mat-ex-dimezzamento', 'Cs-137'));
});

test('il numero e: le colonne sono alte (1 + 1/n) elevato a n e restano sotto la riga di e', () => {
  const [p] = pannelli('mat-ex-numero-e', 1, 0.25);
  // Qui l'asse x sta in basso, a 1,8: le altezze si contano da lì.
  const colonne = grezze('mat-ex-numero-e').filter((q) => q.t === 'poly' && q.chiusa).sort((u, v) => u.punti[0].x - v.punti[0].x);
  assert.equal(colonne.length, FE.EULERO.length);
  const base = Math.max(...colonne[0].punti.map((q) => q.y));
  colonne.forEach((c, i) => {
    const n = FE.EULERO[i];
    let v = 1;
    for (let k = 0; k < n; k++) v *= 1 + 1 / n;
    const cima = Math.min(...c.punti.map((q) => q.y));
    assert.ok(vicino(1.8 + (base - cima) / p.uy, v, 0.003), `n = ${n}`);
    assert.ok(testo('mat-ex-numero-e', String(n)), `n = ${n} scritto`);
  });
  const [riga] = linee('mat-ex-numero-e', 'rosso');
  assert.ok(vicino(1.8 + (base - riga.da.y) / p.uy, Math.E, 0.003));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.e'], lang), [2.718]);
});

test('equazioni esponenziali: il pallino rosso sta dove 2ˣ incontra 8 (e 10)', () => {
  const [p] = pannelli('mat-ex-equazioni');
  assert.ok(c_e('mat-ex-equazioni', p, 'rosso', 3, potenzaIntera(2, 3)));
  const [q] = pannelli('mat-lg-equazioni-esp', 1, 2);
  const x = logBisezione(2, 10);
  assert.ok(c_e('mat-lg-equazioni-esp', q, 'rosso', x, 10));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.x332'], lang), [Math.round(x * 100) / 100]);
});

test('disequazioni esponenziali: il tratto verde è dove la curva sta sopra la retta y = 4', () => {
  const pn = pannelli('mat-ex-disequazioni');
  const verdi = linee('mat-ex-disequazioni', 'verde').filter((q) => q.spessore === 5);
  assert.equal(verdi.length, 2);
  pn.forEach((p, i) => {
    const a = FE.DISEQUAZIONI_EX[i].base;
    const s = verdi.find((q) => q.da.x >= p.x0 - 1 && q.a.x <= p.x1 + 1);
    const [u, v] = [p.x(s.da.x), p.x(s.a.x)].sort((m, n) => m - n);
    // Provato numero per numero sulla finestra: verde se e solo se a elevato a x > 4.
    for (let x = -3.2; x <= 3.2; x += 0.01) {
      if (Math.abs(x - logBisezione(a, 4)) < 0.02) continue;
      assert.equal(x >= u && x <= v, a ** x > 4, `pannello ${i + 1}, x = ${x.toFixed(2)}`);
    }
    const estremo = a > 1 ? u : v;
    assert.ok(c_e('mat-ex-disequazioni', p, 'verde', estremo, 0, true), 'pallino vuoto all’estremo');
  });
});

test('verifica del capitolo 20: 80, 40, 20, 10, 5 ogni 3', () => {
  const [p] = pannelli('mat-ex-verifica', 3, 10);
  for (let k = 0; k <= 4; k++) assert.ok(c_e('mat-ex-verifica', p, 'blu', 3 * k, 80 / potenzaIntera(2, k)), `t = ${3 * k}`);
});

test('che cos’è un logaritmo: sopra ogni esponente c’è la sua potenza di 2', () => {
  const { esponenti, scelto } = FE.RIGHELLO;
  const sopra = testi('mat-lg-definizione').filter((q) => q.tinta === 'blu' || (q.tinta === 'rosso' && q.p.y < FE.RIGHELLO.y));
  const sotto = testi('mat-lg-definizione').filter((q) => (q.tinta === 'viola' || (q.tinta === 'rosso' && q.p.y > FE.RIGHELLO.y && q.p.y < FE.RIGHELLO.y + 40)) && !q.corsivo);
  for (const k of esponenti) {
    const giu = sotto.find((q) => Number(q.testo.replace('−', '-')) === k);
    assert.ok(giu, `esponente ${k}`);
    const su = sopra.find((q) => vicino(q.p.x, giu.p.x, 0.01));
    const [num, den] = su.testo.split('/').map(Number);
    assert.ok(vicino(num / (den || 1), potenzaIntera(2, k), 1e-12), `${su.testo} sopra ${k}`);
  }
  assert.ok(testo('mat-lg-definizione', `log₂ ${potenzaIntera(2, scelto)} = ${scelto}`));
});

test('il regolo: le lunghezze sono logaritmi, e il 4 di sotto cade sotto l’8 di sopra', () => {
  const { x0, lungo, sopra, sotto, a, b } = FE.REGOLO;
  const t = grezze('mat-lg-proprieta').filter((q) => q.t === 'linea' && !q.tinta && q.da.x === q.a.x);
  const su = t.filter((q) => q.da.y < sopra[1] + 1 && q.da.y > sopra[0]).map((q) => q.da.x).sort((m, n) => m - n);
  const giu = t.filter((q) => q.da.y >= sotto[0] - 1 && q.da.y < sotto[1]).map((q) => q.da.x).sort((m, n) => m - n);
  assert.equal(su.length, 10);
  assert.equal(giu.length, 10);
  su.forEach((x, i) => assert.ok(vicino(x, x0 + lungo * Math.log10(i + 1), 0.002), `sopra ${i + 1}`));
  // Il regolo di sotto è spostato di log 2: il suo 1 sta sotto il 2 di sopra.
  assert.ok(vicino(giu[0], su[a - 1], 0.002));
  giu.forEach((x, i) => assert.ok(vicino(x - giu[0], su[i] - su[0], 0.002), `sotto ${i + 1}`));
  // E quindi il suo 4 sta sotto l'8 di sopra: 2 · 4 = 8.
  assert.ok(vicino(giu[b - 1], su[a * b - 1], 0.004));
  for (const lang of LINGUE) {
    const parola = lang === 'de' ? 'lg' : 'log';
    assert.equal(DICT[lang]['mat.ex.somma'], `${parola} 2 + ${parola} 4 = ${parola} 8`);
    assert.equal(DICT[lang]['mat.ex.ylg'], `y = ${parola} x`);
  }
});

test('tre basi: ogni curva vale 1 nella sua base, e tutte passano per (1; 0)', () => {
  const [p] = pannelli('mat-lg-cambio-base');
  for (const [b, tinta] of FE.TRE_BASI) {
    assert.ok(c_e('mat-lg-cambio-base', p, tinta, b, 1), `base ${b}`);
    // Ogni curva parte dal bordo basso della finestra (y = −3,2) e arriva al bordo destro (x = 10,8).
    const pt = grezze('mat-lg-cambio-base').filter((q) => q.t === 'poly' && q.bordo === tinta).flatMap((q) => q.punti);
    assert.ok(vicino(Math.min(...pt.map((q) => p.y(q.y))), -3.2, 0.02), `base ${b}: non parte dal fondo`);
    assert.ok(vicino(Math.max(...pt.map((q) => p.x(q.x))), 10.8, 0.02), `base ${b}: non arriva in fondo`);
  }
});

test('la funzione inversa: (1; 2) e (2; 1) sono simmetrici rispetto a y = x', () => {
  const [p] = pannelli('mat-lg-funzione');
  assert.ok(vicino(p.ux, p.uy, 0.01), 'scala uguale sui due assi');
  for (const [x, y] of [[1, 2], [0, 1]]) {
    assert.ok(c_e('mat-lg-funzione', p, 'blu', x, y));
    assert.ok(c_e('mat-lg-funzione', p, 'rosso', y, x));
  }
});

test('il dominio: la curva vive solo fra −2 e 2, e gli zeri rossi sono ±√3', () => {
  const [p] = pannelli('mat-lg-dominio');
  const curva = grezze('mat-lg-dominio').filter((q) => q.t === 'poly' && q.bordo === 'blu').flatMap((q) => q.punti).map((q) => p.x(q.x));
  assert.ok(Math.min(...curva) > -2 && Math.max(...curva) < 2);
  for (const s of [-2, 2]) assert.ok(c_e('mat-lg-dominio', p, 'verde', s, 0, true));
  for (const s of [-Math.sqrt(3), Math.sqrt(3)]) {
    assert.ok(vicino(Math.log2(4 - s * s), 0, 1e-12));
    assert.ok(c_e('mat-lg-dominio', p, 'rosso', s, 0));
  }
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.dominio'], lang), [-2, 2]);
});

test('l’equazione logaritmica: x = 4 accettata sulla retta y = 3, x = −2 segnata e scartata', () => {
  const [p] = pannelli('mat-lg-equazioni');
  assert.ok(c_e('mat-lg-equazioni', p, 'rosso', 4, 3));
  assert.ok(vicino(Math.log2(4) + Math.log2(4 - 2), 3, 1e-12));
  // La crocetta: due tratti rossi che si incrociano sull'asse in x = −2.
  const croce = linee('mat-lg-equazioni', 'rosso').filter((q) => q.spessore === 2.4);
  assert.equal(croce.length, 2);
  for (const q of croce) assert.ok(vicino(p.x((q.da.x + q.a.x) / 2), -2, 0.01) && vicino(p.y((q.da.y + q.a.y) / 2), 0, 0.01));
  assert.ok(c_e('mat-lg-equazioni', p, 'verde', 2, 0, true));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.scartata'], lang), [-2]);
});

test('la disequazione logaritmica: il tratto verde va da 0 a 8, estremi esclusi', () => {
  const [p] = pannelli('mat-lg-disequazioni');
  const [v] = linee('mat-lg-disequazioni', 'verde').filter((q) => q.spessore === 5);
  const [u, w] = [p.x(v.da.x), p.x(v.a.x)].sort((m, n) => m - n);
  assert.ok(vicino(u, 0, 0.01) && vicino(w, potenzaIntera(2, 3), 0.01));
  for (const s of [0, 8]) assert.ok(c_e('mat-lg-disequazioni', p, 'verde', s, 0, true));
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.ex.sol08'], lang), [0, 8]);
});

test('la carta logaritmica: decadi uguali, e i pallini di 2ˣ stanno su una retta', () => {
  const { x0, kx, y0, decade } = FE.CARTA;
  // Le tacche lunghe (12 punti) sono le decadi 10 e 100, e la cima 1000.
  const lunghe = grezze('mat-lg-scale').filter((q) => q.t === 'linea' && !q.tinta && q.da.y === q.a.y && Math.abs(q.a.x - q.da.x) === 12).map((q) => q.da.y).sort((m, n) => n - m);
  assert.equal(lunghe.length, 3);
  lunghe.forEach((y, i) => assert.ok(vicino(y0 - y, (i + 1) * decade, 0.002)));
  const pal = pallini('mat-lg-scale', 'rosso').map((q) => q.c).sort((u, v) => u.x - v.x);
  assert.equal(pal.length, 10);
  pal.forEach((q, x) => {
    assert.ok(vicino(q.x, x0 + kx * x, 0.002));
    // L'altezza è il logaritmo decimale di 2ˣ, in decadi.
    assert.ok(vicino((y0 - q.y) / decade, Math.log10(potenzaIntera(2, x)), 1e-4), `x = ${x}`);
  });
  // Pendenza costante: tutti allineati.
  const m = (pal[9].y - pal[0].y) / (pal[9].x - pal[0].x);
  for (const q of pal) assert.ok(vicino(q.y, pal[0].y + m * (q.x - pal[0].x), 0.01));
});

test('verifica del capitolo 21: i pallini dicono la base 3', () => {
  const [p] = pannelli('mat-lg-verifica');
  for (const x of FE.VERIFICA_LG.punti) {
    const k = Math.round(Math.log(x) / Math.log(3));
    assert.ok(vicino(potenzaIntera(3, k), x, 1e-12));
    assert.ok(c_e('mat-lg-verifica', p, 'blu', x, k), `(${x}; ${k})`);
  }
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: gli stessi numeri nelle quattro lingue, e lg soltanto in tedesco', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.ex.'));
  assert.equal(chiavi.length, 40);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
    for (const lang of ['it', 'fr', 'en']) assert.ok(!/\blg\b/.test(DICT[lang][k]), `${k} (${lang}) scrive lg`);
    assert.ok(!/\blog \d|log x/.test(DICT.de[k]), `${k} (de) scrive log invece di lg`);
  }
  assert.deepEqual(A.numeriIn(DICT.it['mat.ex.dimezzamentoDid'], 'it'), [137, 30, 90]);
  assert.match(DICT.de['mat.ex.composto'], /Zinseszins/);
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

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

test('nessuna scritta tocca una linea, una curva o un asse, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => nomeAsse(e)), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'mat-ex-base', 'mat-ex-dimezzamento', 'mat-ex-disequazioni', 'mat-ex-equazioni', 'mat-ex-funzione',
    'mat-ex-interesse', 'mat-ex-numero-e', 'mat-ex-potenze-reali', 'mat-ex-trasformazioni', 'mat-ex-verifica',
    'mat-lg-cambio-base', 'mat-lg-definizione', 'mat-lg-disequazioni', 'mat-lg-dominio', 'mat-lg-equazioni',
    'mat-lg-equazioni-esp', 'mat-lg-funzione', 'mat-lg-proprieta', 'mat-lg-scale', 'mat-lg-verifica',
  ]);
});
