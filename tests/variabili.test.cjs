// I controlli del 3º anno di liceo: variabili aleatorie, binomiale e altre distribuzioni.
//
// Primo: gli attrezzi (variabiliAleatorie.ts), rifatti per un'altra strada: le
// distribuzioni si contano elencando tutti gli esiti (sequenze di monete, di
// successi, sottoinsiemi di un'urna, cammini di Galton), i valori attesi e le
// varianze con la formula E(X²) − E(X)², le distribuzioni infinite sommando
// moltissimi termini, Poisson come limite della binomiale; i calci di cavallo
// si ricontano dalla tabella originale di Bortkiewicz copiata qui sotto.
// Secondo: ogni figura, riletta dal disegno: le colonne danno le probabilità
// attraverso la scala dell'asse, i punti d'appoggio stanno davvero in
// equilibrio, le frecce portano ogni esito nel suo valore.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri, e quei
// numeri sono quelli calcolati.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const V = require(path.join(dir, 'geometry', 'variabiliAleatorie.js'));
const PR = require(path.join(dir, 'geometry', 'probabilita.js'));
const FV = require(path.join(dir, 'geometry', 'figureVariabili.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(va|bi)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const frecceDi = (nome) => grezze(nome).filter((q) => q.t === 'freccia');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const somma = (l) => l.reduce((s, x) => s + x, 0);
const numeriIt = (k) => A.numeriIn(DICT.it[k], 'it');

// Un generatore di numeri sempre uguale, per i casi a caso.
function casuale(seme) {
  let s = seme >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

// Tutte le sequenze di n bit (1 = successo), contate una per una.
function sequenze(n) {
  const out = [];
  for (let m = 0; m < 2 ** n; m++) out.push(Array.from({ length: n }, (_, i) => (m >> i) & 1));
  return out;
}
// Tutti i sottoinsiemi di k elementi di {0, …, N − 1}, con una maschera di bit.
function sottoinsiemi(N, k) {
  const out = [];
  for (let m = 0; m < 2 ** N; m++) {
    const s = [];
    for (let i = 0; i < N; i++) if ((m >> i) & 1) s.push(i);
    if (s.length === k) out.push(s);
  }
  return out;
}
// E e Var con E(X²) − E(X)², una formula diversa da quella dello strumento.
const media = (d) => somma(d.valori.map((v, i) => v * d.prob[i]));
const varianzaMomenti = (d) => somma(d.valori.map((v, i) => v * v * d.prob[i])) - media(d) ** 2;

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('una distribuzione: controllata, ordinata, con i valori uguali fusi', () => {
  const d = V.distribuzione([3, 1, 3], [0.25, 0.5, 0.25]);
  assert.deepEqual(d.valori, [1, 3]);
  assert.deepEqual(d.prob, [0.5, 0.5]);
  assert.throws(() => V.distribuzione([1, 2], [0.5, 0.4]));
  assert.throws(() => V.distribuzione([1, 2], [1.2, -0.2]));
  assert.throws(() => V.distribuzione([1], [0.5, 0.5]));
  assert.throws(() => V.distribuzione([], []));
  assert.equal(V.probabilitaDi(d, 3), 0.5);
  assert.equal(V.probabilitaDi(d, 2), 0);
});

test('la somma di due dadi e le teste di n monete: contate a mano con due cicli e con Tartaglia', () => {
  const casi = new Array(13).fill(0);
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) casi[a + b]++;
  const s = V.sommaDueDadi();
  assert.deepEqual(s.valori, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(s.casi, casi.slice(2));
  assert.equal(s.totale, 36);
  for (let n = 1; n <= 8; n++) {
    let riga = [1];
    for (let i = 0; i < n; i++) riga = [...riga, 0].map((x, j) => x + (j > 0 ? riga[j - 1] : 0));
    const t = V.testeInMonete(n);
    assert.deepEqual(t.casi, riga, `n = ${n}`);
    assert.equal(t.totale, 2 ** n);
  }
});

test('valore atteso e varianza: la media sullo spazio campione e la formula E(X²) − E(X)²', () => {
  const dadi = V.daConteggio(V.sommaDueDadi());
  const omega = PR.spazioDueDadi();
  assert.ok(vicino(V.valoreAtteso(dadi), somma(omega.map(([a, b]) => a + b)) / 36));
  assert.ok(vicino(V.valoreAtteso(dadi), 7));
  assert.ok(vicino(V.varianza(dadi), 35 / 6));
  const r = casuale(7);
  for (let caso = 0; caso < 300; caso++) {
    const n = 1 + Math.floor(r() * 6);
    const valori = Array.from({ length: n }, () => Math.round((r() * 20 - 10) * 10) / 10);
    const pesi = valori.map(() => r() + 0.01);
    const d = V.distribuzione(valori, pesi.map((w) => w / somma(pesi)));
    assert.ok(vicino(V.valoreAtteso(d), media(d), 1e-9));
    assert.ok(vicino(V.varianza(d), varianzaMomenti(d), 1e-7));
    assert.ok(V.varianza(d) >= -1e-12);
    const a = Math.round((r() * 6 - 3) * 2) / 2;
    const b = Math.round(r() * 10);
    const y = V.trasforma(d, a, b);
    assert.ok(vicino(V.valoreAtteso(y), a * V.valoreAtteso(d) + b, 1e-9), 'E(aX + b)');
    assert.ok(vicino(V.varianza(y), a * a * V.varianza(d), 1e-7), 'Var(aX + b)');
    assert.ok(vicino(V.deviazioneStandard(y), Math.abs(a) * V.deviazioneStandard(d), 1e-7));
  }
  assert.deepEqual(V.moda(dadi), [7]);
  assert.deepEqual(V.moda(V.distribuzione([1, 2, 3], [0.4, 0.4, 0.2])), [1, 2]);
});

test('la funzione di ripartizione: cresce, parte da 0, arriva a 1, salta di P(X = x) in ogni valore', () => {
  const d = V.daConteggio(V.testeInMonete(3));
  assert.equal(V.ripartizione(d, -0.5), 0);
  assert.ok(vicino(V.ripartizione(d, 0), 1 / 8));
  assert.ok(vicino(V.ripartizione(d, 1.7), 4 / 8));
  assert.ok(vicino(V.ripartizione(d, 2), 7 / 8));
  assert.equal(V.ripartizione(d, 3), 1);
  assert.equal(V.ripartizione(d, 99), 1);
  let prima = 0;
  for (let x = -2; x <= 5; x += 0.05) {
    const f = V.ripartizione(d, x);
    assert.ok(f >= prima - 1e-12);
    prima = f;
  }
  d.valori.forEach((v, i) => assert.ok(vicino(V.ripartizione(d, v) - V.ripartizione(d, v - 1e-6), d.prob[i])));
});

test('la somma di due variabili indipendenti: due dadi uniformi danno la somma di due dadi; medie e varianze si sommano', () => {
  const u = V.distribuzioneUniforme(6);
  const s = V.sommaIndipendenti(u, u);
  const c = V.daConteggio(V.sommaDueDadi());
  assert.deepEqual(s.valori, c.valori);
  s.prob.forEach((p, i) => assert.ok(vicino(p, c.prob[i], 1e-12)));
  const r = casuale(11);
  for (let caso = 0; caso < 50; caso++) {
    const fai = () => {
      const n = 1 + Math.floor(r() * 4);
      const w = Array.from({ length: n }, () => r() + 0.05);
      return V.distribuzione(Array.from({ length: n }, (_, i) => i * (1 + Math.floor(r() * 3))), w.map((x) => x / somma(w)));
    };
    const x = fai();
    const y = fai();
    const z = V.sommaIndipendenti(x, y);
    assert.ok(vicino(V.valoreAtteso(z), V.valoreAtteso(x) + V.valoreAtteso(y), 1e-9));
    assert.ok(vicino(V.varianza(z), V.varianza(x) + V.varianza(y), 1e-9));
  }
});

test('i giochi: la roulette contata su 37 caselle, un gioco equo e uno no', () => {
  // Le 37 caselle una per una: una sola vince 35, le altre perdono 1.
  const caselle = Array.from({ length: 37 }, (_, i) => (i === 17 ? 35 : -1));
  const r = V.roulettePieno();
  assert.ok(vicino(V.valoreAtteso(r), somma(caselle) / 37));
  assert.ok(vicino(V.valoreAtteso(r), -1 / 37));
  assert.equal(V.equo(r), false);
  assert.ok(V.equo(V.guadagno([0, 2], [0.5, 0.5], 1)));
  assert.ok(vicino(V.valoreAtteso(V.guadagno([0, 10], [0.9, 0.1], 1)), 0));
  assert.throws(() => V.roulettePieno(1));
});

test('la binomiale: uguale al conteggio di tutte le sequenze di successi, con media np e varianza np(1 − p)', () => {
  const r = casuale(3);
  for (let n = 1; n <= 10; n++) {
    const p = Math.round(r() * 100) / 100;
    const conto = new Array(n + 1).fill(0);
    for (const s of sequenze(n)) {
      const k = somma(s);
      conto[k] += p ** k * (1 - p) ** (n - k);
    }
    for (let k = 0; k <= n; k++) assert.ok(vicino(V.binomiale(n, p, k), conto[k], 1e-12), `n = ${n}, k = ${k}`);
    const d = V.distribuzioneBinomiale(n, p);
    assert.ok(vicino(media(d), V.mediaBinomiale(n, p), 1e-9));
    assert.ok(vicino(varianzaMomenti(d), V.varianzaBinomiale(n, p), 1e-9));
    for (let k = 0; k <= n; k++) {
      assert.ok(vicino(V.alMassimo(n, p, k), somma(conto.slice(0, k + 1)), 1e-12));
      assert.ok(vicino(V.almeno(n, p, k), somma(conto.slice(k)), 1e-12));
    }
    if (p > 0 && p < 1) {
      const max = Math.max(...d.prob);
      const mode = d.valori.filter((_, i) => d.prob[i] > max - 1e-12);
      assert.deepEqual(V.modaBinomiale(n, p), mode, `moda n = ${n}, p = ${p}`);
    }
  }
  assert.equal(V.binomiale(5, 0.3, 6), 0);
  assert.equal(V.binomiale(5, 0.3, -1), 0);
  assert.deepEqual(V.modaBinomiale(5, 0.5), [2, 3]);
  assert.throws(() => V.binomiale(5, 1.5, 2));
});

test('la tavola di Galton: i 64 cammini di 6 urti, contati uno per uno', () => {
  const caselle = new Array(7).fill(0);
  for (const s of sequenze(6)) caselle[somma(s)]++;
  assert.deepEqual(V.stradeGalton(6), caselle);
  assert.equal(somma(caselle), 64);
});

test('uniforme, geometrica, ipergeometrica e Poisson: medie e varianze sommando, e l’urna contata', () => {
  for (let n = 1; n <= 30; n++) {
    const d = V.distribuzioneUniforme(n);
    assert.ok(vicino(media(d), V.mediaUniforme(n), 1e-9));
    assert.ok(vicino(varianzaMomenti(d), V.varianzaUniforme(n), 1e-7));
  }
  for (const p of [1 / 6, 0.5, 0.1, 1 / 3]) {
    let s = 0;
    let m = 0;
    let m2 = 0;
    for (let k = 1; k <= 3000; k++) {
      const q = V.geometrica(p, k);
      s += q;
      m += k * q;
      m2 += k * k * q;
    }
    assert.ok(vicino(s, 1, 1e-9));
    assert.ok(vicino(m, V.mediaGeometrica(p), 1e-6));
    assert.ok(vicino(m2 - m * m, V.varianzaGeometrica(p), 1e-5));
    for (let k = 1; k <= 12; k++) assert.ok(vicino(V.entroLaProva(p, k), somma(Array.from({ length: k }, (_, i) => V.geometrica(p, i + 1))), 1e-12));
  }
  assert.equal(V.geometrica(0.5, 0), 0);
  assert.throws(() => V.geometrica(0, 3));
  // L'urna: le palline 0..K−1 sono buone; si contano tutti i sottoinsiemi di n palline.
  for (const [N, K, n] of [[10, 4, 3], [8, 3, 5], [12, 5, 4], [6, 6, 2], [7, 0, 3]]) {
    const tutti = sottoinsiemi(N, n);
    const conto = new Array(n + 1).fill(0);
    for (const s of tutti) conto[s.filter((x) => x < K).length]++;
    for (let k = 0; k <= n; k++) assert.ok(vicino(V.ipergeometrica(N, K, n, k), conto[k] / tutti.length, 1e-12), `${N} ${K} ${n} ${k}`);
    const d = V.distribuzioneIpergeometrica(N, K, n);
    assert.ok(vicino(media(d), V.mediaIpergeometrica(N, K, n), 1e-9));
    assert.ok(vicino(varianzaMomenti(d), V.varianzaIpergeometrica(N, K, n), 1e-9));
  }
  assert.throws(() => V.ipergeometrica(5, 6, 2, 1));
  for (const l of [0.61, 2, 5.5]) {
    const q = Array.from({ length: 80 }, (_, k) => V.poisson(l, k));
    assert.ok(vicino(somma(q), 1, 1e-12));
    assert.ok(vicino(somma(q.map((x, k) => k * x)), l, 1e-9));
    assert.ok(vicino(somma(q.map((x, k) => k * k * x)) - l * l, l, 1e-9));
    // Poisson è il limite della binomiale con n grande e p = λ/n.
    const n = 100000;
    const p = l / n;
    for (let k = 0; k <= 6; k++) {
      let b = (1 - p) ** (n - k);
      for (let i = 0; i < k; i++) b *= ((n - i) / (i + 1)) * p;
      assert.ok(Math.abs(b - V.poisson(l, k)) < 1e-4, `λ = ${l}, k = ${k}`);
    }
  }
  assert.throws(() => V.poisson(0, 1));
});

// La tabella originale (Friendly, vonbort.sas): per ogni anno 1875–1894, i morti
// nei 14 corpi G, I, II, III, IV, V, VI, VII, VIII, IX, X, XI, XIV, XV.
const VON_BORT = `
75 0 0 0 0 0 0 0 1 1 0 0 0 1 0
76 2 0 0 0 1 0 0 0 0 0 0 0 1 1
77 2 0 0 0 0 0 1 1 0 0 1 0 2 0
78 1 2 2 1 1 0 0 0 0 0 1 0 1 0
79 0 0 0 1 1 2 2 0 1 0 0 2 1 0
80 0 3 2 1 1 1 0 0 0 2 1 4 3 0
81 1 0 0 2 1 0 0 1 0 1 0 0 0 0
82 1 2 0 0 0 0 1 0 1 1 2 1 4 1
83 0 0 1 2 0 1 2 1 0 1 0 3 0 0
84 3 0 1 0 0 0 0 1 0 0 2 0 1 1
85 0 0 0 0 0 0 1 0 0 2 0 1 0 1
86 2 1 0 0 1 1 1 0 0 1 0 1 3 0
87 1 1 2 1 0 0 3 2 1 1 0 1 2 0
88 0 1 1 0 0 1 1 0 0 0 0 1 1 0
89 0 0 1 1 0 1 1 0 0 1 2 2 0 2
90 1 2 0 2 0 1 1 2 0 2 1 1 2 2
91 0 0 0 1 1 1 0 1 1 0 3 3 1 0
92 1 3 2 0 1 1 3 0 1 1 0 1 1 0
93 0 1 0 0 0 1 0 2 0 0 1 3 0 0
94 1 0 0 0 0 0 0 0 1 0 1 1 0 0`;

test('Bortkiewicz: i 200 anni-corpo dei 10 corpi di Fisher ricontati dalla tabella originale', () => {
  const righe = VON_BORT.trim().split('\n').map((r) => r.trim().split(/\s+/).map(Number));
  assert.equal(righe.length, 20);
  // Fisher lasciò fuori i corpi G, I, VI e XI (colonne 1, 2, 7, 12).
  const morti = righe.flatMap((r) => r.slice(1).filter((_, i) => ![0, 1, 6, 11].includes(i)));
  assert.equal(morti.length, 200);
  const conto = new Array(5).fill(0);
  for (const m of morti) conto[m]++;
  assert.deepEqual(V.BORTKIEWICZ.osservati, conto);
  assert.equal(V.casiBortkiewicz(), 200);
  assert.equal(V.mortiBortkiewicz(), somma(morti));
  assert.equal(V.mortiBortkiewicz(), 122);
  assert.ok(vicino(V.mediaBortkiewicz(), 0.61));
  assert.deepEqual(V.attesiPoisson(200, 0.61, 4).map((x) => Math.round(x * 10) / 10), [108.7, 66.3, 20.2, 4.1, 0.6]);
  // Tutti e 14 i corpi: 280 anni-corpo e 196 morti, come scrive MacTutor (« più della metà senza morti »).
  const tutti = righe.flatMap((r) => r.slice(1));
  assert.equal(tutti.length, 280);
  assert.equal(somma(tutti), 196);
  assert.ok(tutti.filter((x) => x === 0).length > 140);
});

test('il dado simulato: le frequenze contate a mano, e con 6000 lanci tutte vicine a 1/6', () => {
  for (const n of FV.LANCI.quanti) {
    const lanci = PR.lanciDado(n, FV.LANCI.seme);
    const f = V.facceDado(n, FV.LANCI.seme);
    for (let faccia = 1; faccia <= 6; faccia++) assert.equal(Math.round(f[faccia - 1] * n), lanci.filter((x) => x === faccia).length);
    assert.ok(vicino(somma(f), 1, 1e-12));
  }
  const grandi = V.facceDado(6000, FV.LANCI.seme);
  for (const q of grandi) assert.ok(Math.abs(q - 1 / 6) < 0.01);
  const piccoli = V.facceDado(60, FV.LANCI.seme);
  assert.ok(Math.max(...piccoli.map((q) => Math.abs(q - 1 / 6))) > 0.05, 'con 60 lanci si devono vedere differenze');
});

// ---------------------------------------------------------------------------
// Secondo: le figure, rilette dal disegno
// ---------------------------------------------------------------------------

// Le colonne di un diagramma: rettangoli chiusi con il lato basso sull'asse.
function colonneDi(nome, g, filtro = () => true) {
  return prims(nome)
    .filter((q) => q.t === 'poly' && q.chiusa !== false && q.punti.length === 4 && filtro(q))
    .map((q) => {
      const xs = q.punti.map((p) => p.x);
      const ys = q.punti.map((p) => p.y);
      return { x: (Math.min(...xs) + Math.max(...xs)) / 2, alto: Math.min(...ys), basso: Math.max(...ys), q };
    })
    .filter((c) => vicino(c.basso, g.yBase, 0.11) && c.x > g.x0 && c.x < g.x1);
}
// Valore e probabilità letti da una colonna: il valore dalla posizione, la probabilità dall'altezza.
function leggi(g, c) {
  const fetta = (g.x1 - g.x0) / (g.vmax - g.vmin + 1);
  const v = g.vmin + (c.x - g.x0) / fetta - 0.5;
  return { v, p: ((g.yBase - c.alto) / (g.yBase - g.yTop)) * g.pMax };
}
// Confronta le colonne disegnate con una distribuzione (scarto ammesso: 0,1 px).
function stessaDistribuzione(nome, g, d, filtro, scarto = 0) {
  const lette = colonneDi(nome, g, filtro).map((c) => leggi(g, { ...c, x: c.x - scarto }));
  const tol = (0.11 / (g.yBase - g.yTop)) * g.pMax;
  const attese = d.valori.map((v, i) => ({ v, p: d.prob[i] })).filter((e) => e.v >= g.vmin && e.v <= g.vmax && (e.p / g.pMax) * (g.yBase - g.yTop) >= 1);
  assert.equal(lette.length, attese.length, `${nome}: colonne disegnate`);
  for (const e of attese) {
    const c = lette.find((l) => vicino(l.v, e.v, 0.02));
    assert.ok(c, `${nome}: manca la colonna di ${e.v}`);
    assert.ok(vicino(c.p, e.p, tol), `${nome}: la colonna di ${e.v} vale ${c.p}, non ${e.p}`);
  }
}
// Le tacche dell'asse verticale: la scritta dice il numero che sta a quell'altezza.
const valoreScritto = (q) => {
  const s = q.chiave ? DICT.it[q.chiave] : q.testo;
  const f = s.match(/^(\d+)\/(\d+)$/);
  return f ? Number(f[1]) / Number(f[2]) : Number(s.replace(',', '.'));
};
function tacche(nome, g) {
  const t = testi(nome).filter((q) => q.ancora === 'fine' && vicino(q.p.x, g.x0 - 8, 0.11));
  assert.ok(t.length >= 1, `${nome}: nessuna tacca`);
  for (const q of t) assert.ok(vicino(q.p.y, g.yBase - (valoreScritto(q) / g.pMax) * (g.yBase - g.yTop), 0.11), `${nome}: la tacca « ${scritta(q)} » non è alla sua altezza`);
}

test('X = numero di teste: ogni esito ha una freccia sola, verso il numero delle sue monete piene', () => {
  const m = FV.TRE_MONETE;
  const p = prims('mat-va-variabile');
  const monete = p.filter((q) => q.t === 'cerchio' && q.r === 8 && q.c.x < m.omega.x1);
  const frecce = frecceDi('mat-va-variabile').filter((q) => q.da.x === m.xPartenza);
  assert.equal(monete.length, 24);
  assert.equal(frecce.length, 8);
  const quante = [0, 0, 0, 0];
  for (const f of frecce) {
    const riga = monete.filter((c) => vicino(c.c.y, f.da.y));
    assert.equal(riga.length, 3);
    const teste = riga.filter((c) => c.riempi === 'ocra').length;
    assert.ok(vicino(f.a.y, m.yValore(teste)), 'la freccia arriva al numero giusto');
    assert.equal(f.tinta, FV.TINTE_VALORI[teste]);
    quante[teste]++;
  }
  assert.deepEqual(quante, [1, 3, 3, 1]);
  // Gli otto esiti sono tutti diversi.
  const righe = new Set(frecce.map((f) => monete.filter((c) => vicino(c.c.y, f.da.y)).sort((a, b) => a.c.x - b.c.x).map((c) => (c.riempi === 'ocra' ? 1 : 0)).join('')));
  assert.equal(righe.size, 8);
});

test('i diagrammi a colonne: ogni colonna ha l’altezza della sua probabilità e le tacche sono al posto giusto', () => {
  stessaDistribuzione('mat-va-distribuzione', FV.DUE_DADI, V.daConteggio(V.sommaDueDadi()));
  tacche('mat-va-distribuzione', FV.DUE_DADI);
  const rossa = colonneDi('mat-va-distribuzione', FV.DUE_DADI, (q) => q.bordo === 'rosso');
  assert.equal(rossa.length, 1);
  assert.equal(Math.round(leggi(FV.DUE_DADI, rossa[0]).v), FV.SOMMA_EVIDENZIATA);
  stessaDistribuzione('mat-bi-binomiale', FV.GRAFICO_CROCETTE, V.distribuzioneBinomiale(10, 0.25));
  tacche('mat-bi-binomiale', FV.GRAFICO_CROCETTE);
  const r5 = colonneDi('mat-bi-binomiale', FV.GRAFICO_CROCETTE, (q) => q.bordo === 'rosso');
  assert.equal(Math.round(leggi(FV.GRAFICO_CROCETTE, r5[0]).v), FV.CROCETTE.evidenziato);
  stessaDistribuzione('mat-bi-media', FV.GRAFICO_VENTI, V.distribuzioneBinomiale(20, 0.3), (q) => q.bordo === 'blu');
  tacche('mat-bi-media', FV.GRAFICO_VENTI);
  const geo = V.distribuzione([...Array.from({ length: 12 }, (_, i) => i + 1), 13], [...Array.from({ length: 12 }, (_, i) => V.geometrica(1 / 6, i + 1)), (5 / 6) ** 12]);
  stessaDistribuzione('mat-bi-geometrica', FV.GRAFICO_SEI, geo);
  tacche('mat-bi-geometrica', FV.GRAFICO_SEI);
  stessaDistribuzione('mat-va-somma', FV.UN_DADO, V.distribuzioneUniforme(6));
  stessaDistribuzione('mat-va-somma', FV.SOMMA_DADI, V.daConteggio(V.sommaDueDadi()));
  tacche('mat-va-somma', FV.UN_DADO);
  tacche('mat-va-somma', FV.SOMMA_DADI);
});

test('al massimo 1, almeno 2: le colonne verdi e rosse e i numeri scritti', () => {
  const g = FV.GRAFICO_PEZZI;
  const d = V.distribuzioneBinomiale(20, 0.05);
  stessaDistribuzione('mat-bi-cumulata', g, d);
  tacche('mat-bi-cumulata', g);
  for (const c of colonneDi('mat-bi-cumulata', g)) {
    const v = Math.round(leggi(g, c).v);
    assert.equal(c.q.bordo, v <= 1 ? 'verde' : 'rosso');
  }
  assert.deepEqual(numeriIt('mat.va.alMassimo1'), [1, Math.round(V.alMassimo(20, 0.05, 1) * 1000) / 1000]);
  assert.deepEqual(numeriIt('mat.va.almeno2'), [2, Math.round(V.almeno(20, 0.05, 2) * 1000) / 1000]);
});

test('μ e σ della binomiale: la linea tratteggiata in μ = np, la fascia da μ − σ a μ + σ, la freccia lunga σ', () => {
  const g = FV.GRAFICO_VENTI;
  const p = prims('mat-bi-media');
  const fetta = (g.x1 - g.x0) / 21;
  const xDi = (v) => g.x0 + (v + 0.5) * fetta;
  const mu = V.mediaBinomiale(20, 0.3);
  const sigma = Math.sqrt(V.varianzaBinomiale(20, 0.3));
  const linea = p.find((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso');
  assert.ok(vicino(linea.da.x, xDi(mu), 0.11));
  const fascia = p.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  const xs = fascia.punti.map((q) => q.x);
  assert.ok(vicino(Math.min(...xs), xDi(mu - sigma), 0.11));
  assert.ok(vicino(Math.max(...xs), xDi(mu + sigma), 0.11));
  const fr = frecceDi('mat-bi-media').find((q) => q.tinta === 'ocra');
  assert.ok(vicino((fr.a.x - fr.da.x) / fetta, sigma, 0.02));
  assert.ok(testi('mat-bi-media').some((q) => q.testo === `μ = ${mu}`));
  assert.deepEqual(numeriIt('mat.va.sigmaBin'), [Math.round(sigma * 100) / 100]);
});

test('i punti d’appoggio: le colonne del valore atteso e dell’uniforme stanno davvero in equilibrio', () => {
  for (const [nome, d] of [['mat-va-valore-atteso', V.distribuzione(FV.GOL.valori, FV.GOL.prob)], ['mat-bi-uniforme', V.distribuzioneUniforme(10)]]) {
    const p = prims(nome);
    const asse = p.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
    const yAsse = Math.min(...asse.punti.map((q) => q.y));
    const col = p.filter((q) => q.t === 'poly' && q.riempi === 'pieno').map((q) => {
      const xs = q.punti.map((t) => t.x);
      const ys = q.punti.map((t) => t.y);
      return { x: (Math.min(...xs) + Math.max(...xs)) / 2, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), basso: Math.max(...ys) };
    });
    assert.equal(col.length, d.valori.length);
    for (const c of col) assert.ok(vicino(c.basso, yAsse, 0.11), `${nome}: una colonna non poggia sull’asse`);
    const tri = p.find((q) => q.t === 'poly' && q.riempi === 'rosso' && q.punti.length === 3);
    const apice = tri.punti.reduce((a, b) => (a.y < b.y ? a : b));
    assert.ok(vicino(apice.y, Math.max(...asse.punti.map((q) => q.y)), 0.11), `${nome}: il triangolo tocca l’asse`);
    // Il momento delle colonne rispetto all'appoggio è zero (le larghezze sono uguali).
    const momento = somma(col.map((c) => c.w * c.h * (c.x - apice.x)));
    const peso = somma(col.map((c) => c.w * c.h));
    assert.ok(Math.abs(momento / peso) < 0.15, `${nome}: squilibrio di ${momento / peso} px`);
    // Le altezze sono proporzionali alle probabilità.
    col.sort((a, b) => a.x - b.x);
    const k = col[0].h / d.prob[0];
    col.forEach((c, i) => assert.ok(vicino(c.h, d.prob[i] * k, 0.2), `${nome}: altezza della colonna ${i}`));
  }
  assert.deepEqual(numeriIt('mat.va.eGol'), [V.valoreAtteso(V.distribuzione(FV.GOL.valori, FV.GOL.prob))].map((x) => Math.round(x * 10) / 10));
  assert.deepEqual(numeriIt('mat.va.eUniforme'), [V.mediaUniforme(10)]);
  // Le probabilità scritte sopra le colonne del valore atteso.
  const sopra = testi('mat-va-valore-atteso').filter((q) => q.chiave && q.chiave.startsWith('mat.va.d0')).sort((a, b) => a.p.x - b.p.x).map((q) => numeriIt(q.chiave)[0]);
  assert.deepEqual(sopra, FV.GOL.prob);
});

test('la funzione di ripartizione: i gradini, i pallini pieni a sinistra e vuoti a destra, i salti scritti', () => {
  const nome = 'mat-va-ripartizione';
  const p = prims(nome);
  const t = testi(nome);
  // La scala dai numeri dell'asse x (−1, 1, 2, 3, 4) e dalle frazioni dell'asse y.
  const nx = t.filter((q) => /^−?\d$/.test(q.testo) && q.ancora === 'mezzo');
  const kx = (nx[nx.length - 1].p.x - nx[0].p.x) / (Number(nx[nx.length - 1].testo.replace('−', '-')) - Number(nx[0].testo.replace('−', '-')));
  const X = (v) => nx[0].p.x + (v - Number(nx[0].testo.replace('−', '-'))) * kx;
  const ny = t.filter((q) => q.ancora === 'fine' && /^\d(\/8)?$/.test(q.testo));
  const yDi = (q) => valoreScritto(q);
  const ky = (ny[0].p.y - ny[ny.length - 1].p.y) / (yDi(ny[ny.length - 1]) - yDi(ny[0]));
  const Y = (f) => ny[0].p.y - (f - yDi(ny[0])) * ky;
  for (const q of ny) assert.ok(vicino(q.p.y, Y(yDi(q)), 0.15));
  const d = FV.salti();
  const gradini = p.filter((q) => q.t === 'linea' && q.tinta === 'blu');
  assert.equal(gradini.length, 5);
  for (const s of gradini) {
    const xm = ((s.da.x + s.a.x) / 2 - nx[0].p.x) / kx + Number(nx[0].testo.replace('−', '-'));
    assert.ok(vicino(s.da.y, Y(V.ripartizione(d, xm)), 0.15), `gradino a x = ${xm}`);
  }
  for (const v of d.valori) {
    const pieno = p.find((q) => q.t === 'cerchio' && q.riempi === 'blu' && vicino(q.c.x, X(v), 0.15));
    assert.ok(pieno && vicino(pieno.c.y, Y(V.ripartizione(d, v)), 0.15), `pallino pieno in ${v}`);
    const vuoto = p.find((q) => q.t === 'cerchio' && !q.riempi && vicino(q.c.x, X(v), 0.15));
    assert.ok(vuoto && vicino(vuoto.c.y, Y(V.ripartizione(d, v - 0.5)), 0.15), `pallino vuoto in ${v}`);
  }
  const salti = t.filter((q) => q.tinta === 'rosso').sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  assert.deepEqual(salti, d.prob.map((q) => `+${Math.round(q * 8)}/8`));
});

test('la roulette: 37 spicchi, uno verde, rossi e neri alternati, la nostra casella contornata', () => {
  const p = prims('mat-va-giochi');
  const spicchi = p.filter((q) => q.t === 'path' && q.riempi);
  assert.equal(spicchi.length, 37);
  const tinte = spicchi.map((q) => q.riempi);
  assert.equal(tinte.filter((t) => t === 'verde').length, 1);
  assert.equal(tinte.filter((t) => t === 'rosso').length, 18);
  assert.equal(tinte.filter((t) => t === 'inchiostro').length, 18);
  for (let i = 1; i < 36; i++) assert.notEqual(tinte[i], tinte[i + 1], 'rossi e neri si alternano');
  const contorno = p.filter((q) => q.t === 'path' && !q.riempi && q.bordo === 'giallo');
  assert.equal(contorno.length, 1);
  assert.deepEqual(numeriIt('mat.va.caselle37'), [37]);
  assert.deepEqual(numeriIt('mat.va.unaCasella'), [1, V.ROULETTE.paga]);
  assert.deepEqual(numeriIt('mat.va.altreCaselle'), [V.ROULETTE.caselle - 1, 1]);
  assert.deepEqual(numeriIt('mat.va.rouletteE'), [-1, 37, Math.round(V.valoreAtteso(V.roulettePieno()) * 1000) / 1000]);
});

test('due giochi con la stessa media: le colonne, le frecce lunghe σ, B è A allargato tre volte', () => {
  const g = FV.DUE_GIOCHI;
  const p = prims('mat-va-varianza');
  const frecce = frecceDi('mat-va-varianza').filter((q) => q.tinta === 'rosso').sort((a, b) => a.da.y - b.da.y);
  assert.equal(frecce.length, 2);
  [g.A, g.B].forEach((gioco, r) => {
    const d = V.distribuzione(gioco.valori, gioco.prob);
    const s = V.deviazioneStandard(d);
    assert.ok(vicino(frecce[r].da.x, FV.xGioco(V.valoreAtteso(d)), 0.11));
    assert.ok(vicino((frecce[r].a.x - frecce[r].da.x) / g.passo, s, 0.01), `freccia ${r}`);
    assert.deepEqual(numeriIt(g.chiavi[r]), [Math.round(s * 100) / 100]);
    const base = g.basi[r];
    const col = p.filter((q) => q.t === 'poly' && q.riempi === 'pieno' && vicino(Math.max(...q.punti.map((t) => t.y)), base, 0.11));
    assert.equal(col.length, 3);
    for (const c of col) {
      const x = (Math.min(...c.punti.map((t) => t.x)) + Math.max(...c.punti.map((t) => t.x))) / 2;
      const v = (x - g.x0) / g.passo;
      const i = gioco.valori.findIndex((w) => vicino(w, v, 0.01));
      assert.ok(i >= 0);
      assert.ok(vicino(base - Math.min(...c.punti.map((t) => t.y)), gioco.prob[i] * g.alto, 0.11));
    }
  });
  assert.ok(vicino(V.deviazioneStandard(V.distribuzione(g.B.valori, g.B.prob)) / V.deviazioneStandard(V.distribuzione(g.A.valori, g.A.prob)), 3));
});

test('Y = 2X + 5: ogni colonna di X ha la sua gemella alta uguale in 2v + 5, e una freccia ce la porta', () => {
  const c = FV.CAMBIO;
  const p = prims('mat-va-trasformazioni');
  const colonna = (base, tinta) => p.filter((q) => q.t === 'poly' && q.bordo === tinta && vicino(Math.max(...q.punti.map((t) => t.y)), base, 0.11)).map((q) => ({
    v: ((Math.min(...q.punti.map((t) => t.x)) + Math.max(...q.punti.map((t) => t.x))) / 2 - c.x0) / c.passo,
    h: base - Math.min(...q.punti.map((t) => t.y)),
  }));
  const sopra = colonna(c.basi[0], 'blu');
  const sotto = colonna(c.basi[1], 'verde');
  assert.equal(sopra.length, 4);
  assert.equal(sotto.length, 4);
  for (const s of sopra) {
    const gemella = sotto.find((t) => vicino(t.v, c.a * s.v + c.b, 0.01));
    assert.ok(gemella, `manca la colonna di ${c.a * s.v + c.b}`);
    assert.ok(vicino(gemella.h, s.h, 0.11));
  }
  const frecce = frecceDi('mat-va-trasformazioni').filter((q) => q.tinta === 'grigio');
  assert.equal(frecce.length, 4);
  for (const f of frecce) assert.ok(vicino((f.a.x - c.x0) / c.passo, c.a * ((f.da.x - c.x0) / c.passo) + c.b, 0.01));
  const X = FV.salti();
  assert.deepEqual(numeriIt('mat.va.eX'), [V.valoreAtteso(X)]);
  assert.deepEqual(numeriIt('mat.va.eY'), [c.a, V.valoreAtteso(X), c.b, V.valoreAtteso(V.trasforma(X, c.a, c.b))]);
});

test('i lanci simulati: le colonne, i conteggi scritti dentro e la linea di 1/6', () => {
  FV.LANCI.quanti.forEach((n, j) => {
    const g = FV.PANNELLI_LANCI[j];
    const f = V.facceDado(n, FV.LANCI.seme);
    const col = colonneDi('mat-va-statistica', g);
    assert.equal(col.length, 6);
    col.sort((a, b) => a.x - b.x).forEach((c, i) => {
      assert.ok(vicino(leggi(g, c).p, f[i], (0.11 / (g.yBase - g.yTop)) * g.pMax));
      const t = testi('mat-va-statistica').find((q) => vicino(q.p.x, c.x, 0.11) && q.p.y > c.alto && q.p.y < c.basso);
      assert.equal(Number(t.testo), Math.round(f[i] * n));
    });
    const linea = prims('mat-va-statistica').find((q) => q.t === 'linea' && q.tratteggio && vicino(q.da.x, g.x0));
    assert.ok(vicino(linea.da.y, g.yBase - ((1 / 6) / g.pMax) * (g.yBase - g.yTop), 0.11));
    tacche('mat-va-statistica', g);
    const lanci = PR.lanciDado(n, FV.LANCI.seme);
    const m = V.mediaEsiti(lanci);
    assert.deepEqual(numeriIt(FV.LANCI.chiavi[j]), [n, Math.round(m * (n >= 1000 ? 1000 : 10)) / (n >= 1000 ? 1000 : 10)]);
  });
});

test('la ruota della fortuna: gli spicchi misurano 1/2, 1/4, 1/8 e 1/8 e le scritte dicono premio e probabilità', () => {
  const r = FV.RUOTA;
  const p = prims('mat-va-verifica');
  const spicchi = p.filter((q) => q.t === 'path' && q.riempi && q.riempi.startsWith('pieno'));
  assert.equal(spicchi.length, 4);
  for (const s of r.settori) {
    const ampiezza = (s.a - s.da) / 360;
    const [num, den] = s.prob.split('/').map(Number);
    assert.ok(vicino(ampiezza, num / den));
    const t = testi('mat-va-verifica').find((q) => q.testo === `${s.premio} CHF (${s.prob})`);
    assert.ok(t, `manca la scritta di ${s.premio} CHF`);
    // La scritta è dalla parte del suo spicchio: l'angolo del punto sta fra i due bordi, o fuori dal cerchio lungo quella direzione.
    const ang = ((Math.atan2(t.p.x - r.c.x, -(t.p.y - r.c.y)) * 180) / Math.PI + 360) % 360;
    assert.ok(ang >= s.da - 12 && ang <= s.a + 12, `la scritta di ${s.premio} CHF è a ${ang}°`);
  }
  const premi = FV.premiRuota();
  assert.ok(vicino(somma(premi.prob), 1));
  assert.ok(vicino(V.valoreAtteso(premi), 2.375));
  assert.deepEqual(numeriIt('mat.va.biglietto'), [r.costo]);
});

test('l’albero di Bernoulli: 8 foglie, il prodotto lungo il cammino e k, con C(3, k) foglie per ogni k', () => {
  const t = testi('mat-bi-bernoulli');
  const prodotti = t.filter((q) => vicino(q.p.x, FV.ALBERO.xProdotto)).sort((a, b) => a.p.y - b.p.y);
  const kappa = t.filter((q) => vicino(q.p.x, FV.ALBERO.xK) && /^\d$/.test(q.testo)).sort((a, b) => a.p.y - b.p.y);
  assert.equal(prodotti.length, 8);
  assert.equal(kappa.length, 8);
  const sup = { '²': 2, '³': 3 };
  const esponente = (s, l) => {
    const m = s.match(new RegExp(`${l}([²³]?)`));
    return m ? (m[1] ? sup[m[1]] : 1) : 0;
  };
  // Le lettere sui nodi lungo ogni cammino, rilette: S (successo) o F (insuccesso).
  const lettere = t.filter((q) => q.chiave === 'mat.va.S' || q.chiave === 'mat.va.F');
  assert.equal(lettere.length, 14);
  prodotti.forEach((q, i) => {
    const k = Number(kappa[i].testo);
    assert.equal(esponente(q.testo, 'p'), k);
    assert.equal(esponente(q.testo, 'q'), 3 - k);
    assert.equal(q.tinta, kappa[i].tinta);
    // Il cammino della foglia i: un nodo per livello, quello alla sua altezza.
    let s = 0;
    for (let l = 1; l <= 3; l++) {
      const y = FV.nodoY(l, Math.floor(i / 2 ** (3 - l)));
      const n = lettere.find((x) => vicino(x.p.x, FV.ALBERO.x[l]) && vicino(x.p.y, Math.round(y * 10) / 10, 0.11));
      if (n.chiave === 'mat.va.S') s++;
    }
    assert.equal(s, k, `foglia ${i}`);
  });
  for (let k = 0; k <= 3; k++) assert.equal(kappa.filter((q) => Number(q.testo) === k).length, PR.combinazioni(3, k));
});

test('la tavola di Galton: le pile alte C(6, k), il cammino rosso che finisce nella casella delle sue mosse a destra', () => {
  const g = FV.GALTON;
  const p = prims('mat-bi-forma');
  const pile = p.filter((q) => q.t === 'poly' && q.chiusa !== false && q.punti.length === 4 && vicino(Math.max(...q.punti.map((t) => t.y)), g.base, 0.11));
  assert.equal(pile.length, 7);
  pile.sort((a, b) => a.punti[0].x - b.punti[0].x).forEach((q, k) => {
    const h = g.base - Math.min(...q.punti.map((t) => t.y));
    assert.ok(vicino(h / g.palla, PR.combinazioni(6, k), 0.05), `casella ${k}`);
    const x = (Math.min(...q.punti.map((t) => t.x)) + Math.max(...q.punti.map((t) => t.x))) / 2;
    assert.ok(vicino(x, FV.centroCasella(k), 0.11));
  });
  assert.equal(p.filter((q) => q.t === 'cerchio' && q.r === 3).length, 21);
  const cammino = p.find((q) => q.t === 'poly' && q.chiusa === false && q.bordo === 'rosso');
  // Ogni passo scende di una fila e si sposta di mezzo passo: a destra o a sinistra.
  let destra = 0;
  for (let i = 2; i < cammino.punti.length; i++) {
    const dx = cammino.punti[i].x - cammino.punti[i - 1].x;
    assert.ok(vicino(Math.abs(dx), g.dx / 2, 0.11));
    if (dx > 0) destra++;
  }
  const fine = cammino.punti[cammino.punti.length - 1];
  const casella = FV.centroCasella(destra);
  assert.ok(Math.abs(fine.x - casella) < g.dx / 2, 'il cammino finisce nella casella giusta');
  const rossa = pile.find((q) => q.bordo === 'rosso');
  assert.ok(vicino((Math.min(...rossa.punti.map((t) => t.x)) + Math.max(...rossa.punti.map((t) => t.x))) / 2, casella, 0.11));
  assert.deepEqual(numeriIt('mat.va.galtonPalline'), [2 ** g.righe]);
  const scritte = testi('mat-bi-forma').filter((q) => /^\d+$/.test(q.testo)).map((q) => Number(q.testo));
  for (let k = 0; k <= 6; k++) assert.ok(scritte.includes(PR.combinazioni(6, k)));
});

test('l’urna: le colonne piene senza rimettere, quelle tratteggiate rimettendo; 10 palline di cui 4 rosse', () => {
  const g = FV.GRAFICO_URNA;
  const u = FV.URNA;
  const fetta = (g.x1 - g.x0) / 4;
  stessaDistribuzione('mat-bi-ipergeometrica', g, V.distribuzioneIpergeometrica(u.N, u.K, u.n), (q) => !q.tratteggio && q.bordo === 'blu', -9);
  stessaDistribuzione('mat-bi-ipergeometrica', g, V.distribuzioneBinomiale(u.n, u.K / u.N), (q) => q.tratteggio && q.bordo === 'rosso', 9);
  tacche('mat-bi-ipergeometrica', g);
  assert.ok(fetta > 0);
  const palline = prims('mat-bi-ipergeometrica').filter((q) => q.t === 'cerchio' && q.r === 10);
  assert.equal(palline.length, u.N);
  assert.equal(palline.filter((q) => q.riempi === 'rosso').length, u.K);
  assert.deepEqual(numeriIt('mat.va.estrai3'), [u.n]);
});

test('i calci di cavallo: colonne piene contate, tratteggiate previste da Poisson, numeri scritti sopra', () => {
  const g = FV.GRAFICO_CAVALLI;
  const oss = V.distribuzione([0, 1, 2, 3, 4], V.BORTKIEWICZ.osservati.map((x) => x / 200));
  const scala = { ...g, pMax: g.pMax / 200 };
  stessaDistribuzione('mat-bi-poisson', scala, oss, (q) => !q.tratteggio && q.bordo === 'blu', -14);
  const att = V.attesiPoisson(200, V.mediaBortkiewicz(), 4).map((x) => x / 200);
  const resto = 1 - somma(att);
  stessaDistribuzione('mat-bi-poisson', scala, V.distribuzione([0, 1, 2, 3, 4, 5], [...att, resto]), (q) => q.tratteggio && q.bordo === 'rosso', 14);
  tacche('mat-bi-poisson', g);
  const numeri = testi('mat-bi-poisson').filter((q) => q.tinta === 'blu').sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  assert.deepEqual(numeri, V.BORTKIEWICZ.osservati);
  assert.deepEqual(numeriIt('mat.va.attesiPoisson'), [Math.round(V.mediaBortkiewicz() * 100) / 100]);
  assert.deepEqual(numeriIt('mat.va.poissonDid'), [200, V.mortiBortkiewicz(), Math.round(V.mediaBortkiewicz() * 100) / 100]);
});

test('i quattro ritratti: ogni pannello ha le colonne della sua distribuzione', () => {
  // Le quattro distribuzioni rifatte qui, non prese dal file del disegno.
  const attese = {
    'mat.va.nBinomiale': ['E = n · p', (k) => PR.combinazioni(6, k) / 64],
    'mat.va.nGeometrica': ['E = 1/p', (k) => (k >= 1 ? (2 / 3) ** (k - 1) / 3 : 0)],
    'mat.va.nIper': ['E = n · K/N', (k) => (k <= 3 ? (PR.combinazioni(4, k) * PR.combinazioni(6, 3 - k)) / PR.combinazioni(10, 3) : 0)],
    'mat.va.nPoisson': ['E = λ', (k) => (Math.exp(-2) * 2 ** k) / PR.fattoriale(k)],
  };
  assert.deepEqual(FV.RITRATTI.map((r) => r.chiave).sort(), Object.keys(attese).sort());
  for (const r of FV.RITRATTI) {
    const [formula, P] = attese[r.chiave];
    const g = r.g;
    assert.ok(testi('mat-bi-verifica').some((q) => q.testo === formula), `manca la formula ${formula}`);
    const d = { valori: [], prob: [] };
    for (let v = g.vmin; v <= g.vmax; v++) { d.valori.push(v); d.prob.push(P(v)); }
    const visibili = d.valori.filter((v, i) => (d.prob[i] / g.pMax) * (g.yBase - g.yTop) >= 1);
    assert.equal(colonneDi('mat-bi-verifica', g, (q) => q.bordo === r.tinta[1]).length, visibili.length, r.chiave);
    const col = colonneDi('mat-bi-verifica', g, (q) => q.bordo === r.tinta[1]);
    for (const c of col) {
      const l = leggi(g, c);
      const v = Math.round(l.v);
      assert.ok(vicino(l.v, v, 0.02));
      assert.ok(vicino(l.p, P(v), (0.11 / (g.yBase - g.yTop)) * g.pMax), `${r.chiave} ${v}`);
    }
    assert.ok(col.length >= 4);
  }
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 58 chiavi, gli stessi numeri nelle quattro lingue, i termini delle scuole', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.va.'));
  assert.equal(chiavi.length, 58);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.equal(DICT.de['mat.va.senza'], 'ohne Zurücklegen');
  assert.equal(DICT.de['mat.va.con'], 'mit Zurücklegen');
  assert.equal(DICT.fr['mat.va.senza'], 'sans remise');
  assert.equal(DICT.fr['mat.va.con'], 'avec remise');
  assert.deepEqual(LINGUE.map((l) => DICT[l]['mat.va.S']), ['S', 'S', 'T', 'S']);
  assert.deepEqual(LINGUE.map((l) => DICT[l]['mat.va.F']), ['F', 'E', 'N', 'F']);
  assert.ok(DICT.de['mat.va.bernoulliDid'].includes('Treffer') && DICT.de['mat.va.bernoulliDid'].includes('Niete'));
  assert.ok(DICT.fr['mat.va.galtonStrade'].includes('C(6 ; k)'));
  // I numeri delle didascalie vengono dai calcoli.
  assert.deepEqual(numeriIt('mat.va.mediaDid'), [20, 0.3, 20, 0.3, 6, 4.2, Math.round(Math.sqrt(4.2) * 100) / 100]);
  assert.deepEqual(numeriIt('mat.va.cumulataDid'), [20, 0.05, 1, Math.round(V.alMassimo(20, 0.05, 1) * 1000) / 1000, 2, Math.round(V.almeno(20, 0.05, 2) * 1000) / 1000]);
  assert.deepEqual(numeriIt('mat.va.sommaDid'), [3.5, 3.5, 3.5, 7, 35, 12, 35, 12, 35, 6]);
  assert.deepEqual(numeriIt('mat.va.eDado'), [V.mediaUniforme(6)]);
});

// ---------------------------------------------------------------------------
// Quarto: la posa delle scritte
// ---------------------------------------------------------------------------

// I nomi degli assi stanno di proposito vicino alla punta della freccia.
const nomeAsse = (e) => e.t === 'testo' && e.corsivo === true && ['x', 'k', 'X', 'Y', 'F(x)'].includes(e.testo);
const puntino = (e) => e.t === 'cerchio' && e.r <= 6 && e.riempi && e.riempi !== 'sfondo';
function senza(nome, togli) {
  const out = [];
  for (const q of grezze(nome)) for (const e of F.espandi([q])) out.push(togli(e) ? { t: 'nulla' } : e);
  return out;
}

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
    'mat-bi-bernoulli', 'mat-bi-binomiale', 'mat-bi-cumulata', 'mat-bi-forma', 'mat-bi-geometrica', 'mat-bi-ipergeometrica',
    'mat-bi-media', 'mat-bi-poisson', 'mat-bi-uniforme', 'mat-bi-verifica',
    'mat-va-distribuzione', 'mat-va-giochi', 'mat-va-ripartizione', 'mat-va-somma', 'mat-va-statistica', 'mat-va-trasformazioni',
    'mat-va-valore-atteso', 'mat-va-variabile', 'mat-va-varianza', 'mat-va-verifica',
  ]);
});
