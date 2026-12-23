// I controlli del 2º anno di liceo: calcolo combinatorio e probabilità.
//
// Primo: gli attrezzi (probabilita.ts), rifatti per un'altra strada: si
// elencano davvero tutte le file, tutti i sottoinsiemi (con i bit), tutti i
// lanci; il triangolo di Tartaglia si ricostruisce con una tabella; le
// probabilità si contano caso per caso.
// Secondo: ogni figura, riletta dal disegno (palline, tessere, cifre delle
// rotelle, numeri del triangolo, foglie degli alberi con il prodotto dei rami
// letto dalle scritte, caselle delle tabelle, il percorso sul reticolo, la
// curva della frequenza confrontata con la simulazione).
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const P = require(path.join(dir, 'geometry', 'probabilita.js'));
const FP = require(path.join(dir, 'geometry', 'figureProbabilita.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(cb|pr)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const frazioneDi = (s) => { const m = /^(\d+)\/(\d+)$/.exec(s.trim()); assert.ok(m, `« ${s} » non è una frazione`); return Number(m[1]) / Number(m[2]); };

// ---------------------------------------------------------------------------
// Strade diverse per contare
// ---------------------------------------------------------------------------

// Tutte le sequenze di k elementi presi fra n (con ripetizione), contando in base n.
function sequenze(n, k) {
  const out = [];
  for (let c = 0; c < n ** k; c++) {
    const s = [];
    let r = c;
    for (let i = 0; i < k; i++) { s.push(r % n); r = Math.floor(r / n); }
    out.push(s.reverse());
  }
  return out;
}
const tuttiDiversi = (s) => new Set(s).size === s.length;
// Il numero di bit accesi: un sottoinsieme di {0, …, n − 1} è un numero.
const bit = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
// Il triangolo di Tartaglia ricostruito con una tabella intera, riga per riga.
function tabellaPascal(N) {
  const T = [[1]];
  for (let n = 1; n <= N; n++) {
    T.push([]);
    for (let k = 0; k <= n; k++) T[n].push((k > 0 ? T[n - 1][k - 1] : 0) + (k < n ? T[n - 1][k] : 0));
  }
  return T;
}
const PASCAL = tabellaPascal(45);
// Tutte le permutazioni di un array (Heap), per contare gli anagrammi diversi.
function heap(a) {
  const out = [];
  const c = a.slice();
  const gen = (k) => {
    if (k === 1) { out.push(c.join('')); return; }
    gen(k - 1);
    for (let i = 0; i < k - 1; i++) {
      if (k % 2 === 0) [c[i], c[k - 1]] = [c[k - 1], c[i]];
      else [c[0], c[k - 1]] = [c[k - 1], c[0]];
      gen(k - 1);
    }
  };
  gen(c.length);
  return out;
}

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('fattoriale: 0! = 1, ogni n! è n volte il precedente, e un conto troppo grande viene rifiutato', () => {
  assert.equal(P.fattoriale(0), 1);
  let f = 1;
  for (let n = 1; n <= 18; n++) { f *= n; assert.equal(P.fattoriale(n), f); assert.equal(P.permutazioni(n), f); }
  assert.throws(() => P.fattoriale(19));
  assert.throws(() => P.fattoriale(-1));
  assert.throws(() => P.fattoriale(2.5));
});

test('disposizioni, con e senza ripetizione: si elencano tutte le sequenze e si contano', () => {
  for (let n = 1; n <= 6; n++) {
    for (let k = 0; k <= n; k++) {
      const tutte = sequenze(n, k);
      assert.equal(P.disposizioniConRipetizione(n, k), tutte.length, `${n} alla ${k}`);
      assert.equal(P.disposizioni(n, k), tutte.filter(tuttiDiversi).length, `D(${n}, ${k})`);
      assert.equal(P.elencaDisposizioni([...Array(n).keys()], k).length, P.disposizioni(n, k));
    }
  }
  assert.throws(() => P.disposizioni(3, 4));
  assert.equal(P.principioMoltiplicazione([3, 2]), 6);
  assert.equal(P.principioMoltiplicazione([8, 7, 6]), P.disposizioni(8, 3));
});

test('combinazioni: i sottoinsiemi di k elementi contati con i bit, e la tabella di Tartaglia fino a 45', () => {
  for (let n = 0; n <= 12; n++) {
    for (let k = 0; k <= n; k++) {
      let c = 0;
      for (let x = 0; x < 2 ** n; x++) if (bit(x) === k) c++;
      assert.equal(P.combinazioni(n, k), c, `C(${n}, ${k})`);
      assert.equal(P.elencaCombinazioni([...Array(n).keys()], k).length, c);
    }
  }
  for (let n = 0; n <= 45; n++) for (let k = 0; k <= n; k++) assert.equal(P.combinazioni(n, k), PASCAL[n][k]);
  assert.equal(P.combinazioni(42, 6), 5245786);
  assert.equal(P.combinazioni(5, 7), 0);
  // Ogni gruppo elencato una volta sola, con gli indici in ordine crescente.
  const gruppi = P.elencaCombinazioni([0, 1, 2, 3, 4], 3);
  assert.equal(new Set(gruppi.map((g) => g.join())).size, gruppi.length);
  for (const g of gruppi) assert.ok(g.every((v, i) => i === 0 || g[i - 1] < v));
});

test('permutazioni con ripetizione: gli anagrammi diversi contati generando tutte le permutazioni', () => {
  for (const w of ['ANNA', 'MAMMA', 'BANANA', 'TICINO', 'ROSSO']) {
    const diversi = new Set(heap([...w])).size;
    assert.equal(P.anagrammi(w), diversi, w);
    assert.equal(P.elencaAnagrammi(w).length, diversi, w);
    // E con i fattoriali scritti qui: n! diviso il prodotto dei fattoriali dei gruppi.
    const gruppi = [...P.contaLettere(w).values()];
    const fat = (n) => (n <= 1 ? 1 : n * fat(n - 1));
    assert.equal(P.anagrammi(w), fat(w.length) / gruppi.reduce((s, g) => s * fat(g), 1));
  }
  assert.deepEqual(P.elencaAnagrammi('ANNA'), ['AANN', 'ANAN', 'ANNA', 'NAAN', 'NANA', 'NNAA']);
});

test('il triangolo e il binomio: righe uguali alla tabella, somme 2ⁿ, (a + b)ⁿ rifatto con i numeri', () => {
  for (let n = 0; n <= 25; n++) {
    assert.deepEqual(P.rigaTartaglia(n), PASCAL[n]);
    assert.equal(P.rigaTartaglia(n).reduce((s, v) => s + v, 0), 2 ** n);
  }
  assert.equal(P.triangoloTartaglia(7).length, 7);
  for (const [a, b] of [[1, 1], [2, 3], [-1, 4], [5, -2]]) for (let n = 0; n <= 8; n++) assert.equal(P.sviluppoBinomio(a, b, n), (a + b) ** n);
  assert.deepEqual(P.paroleAB(3), ['aaa', 'aab', 'aba', 'abb', 'baa', 'bab', 'bba', 'bbb']);
});

test('percorsi su un reticolo: contati passo per passo con una tabella', () => {
  for (let d = 0; d <= 6; d++) {
    for (let s = 0; s <= 6; s++) {
      const T = Array.from({ length: d + 1 }, () => Array(s + 1).fill(0));
      for (let i = 0; i <= d; i++) for (let j = 0; j <= s; j++) T[i][j] = i === 0 || j === 0 ? 1 : T[i - 1][j] + T[i][j - 1];
      assert.equal(P.percorsiReticolo(d, s), T[d][s]);
    }
  }
  assert.equal(P.percorsiReticolo(4, 3), 35);
});

test('probabilità contate caso per caso: due dadi, monete, almeno un sei, condizionata, indipendenza', () => {
  const omega = P.spazioDueDadi();
  assert.equal(omega.length, 36);
  let sette = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === 7) sette++;
  assert.ok(vicino(P.laplace(omega, ([a, b]) => a + b === 7), sette / 36));
  assert.equal(P.laplaceFrazione(omega, ([a, b]) => a + b === 7), '1/6');
  assert.equal(P.laplaceFrazione(omega, ([a, b]) => a + b === 10), '1/12');
  const monete = P.spazioMonete(3);
  assert.equal(new Set(monete.map((m) => m.join(''))).size, 8);
  assert.equal(P.laplaceFrazione(monete, FP.almenoDueTeste), '1/2');
  // Almeno un sei in 4 lanci: tutti i 6⁴ lanci, uno per uno.
  const quattro = sequenze(6, 4);
  const conSei = quattro.filter((s) => s.includes(5)).length;
  assert.ok(vicino(P.almenoUno(1 / 6, 4), conSei / quattro.length));
  assert.ok(P.almenoUno(1 / 6, 4) > 0.5);
  assert.ok(vicino(P.almenoUno(1 / 36, 2), sequenze(36, 2).filter((s) => s.includes(0)).length / 1296));
  assert.ok(P.almenoUno(1 / 36, 24) < 0.5);
  // P(somma 8 | primo dado 3), contando.
  const primo3 = omega.filter(([a]) => a === 3);
  assert.ok(vicino(P.condizionata(1 / 36, 6 / 36), primo3.filter(([a, b]) => a + b === 8).length / primo3.length));
  // Somma 7 e primo dado 3 sono indipendenti; somma 8 e primo dado 3 no.
  assert.equal(P.indipendenti(1 / 6, 1 / 6, 1 / 36), true);
  assert.equal(P.indipendenti(5 / 36, 1 / 6, 1 / 36), false);
  assert.throws(() => P.condizionata(0.2, 0));
  assert.throws(() => P.condizionata(0, 0));
  assert.throws(() => P.condizionata(0.5, 0.3));
  assert.throws(() => P.contrario(1.5));
  assert.ok(vicino(P.contrario(0.25), 0.75));
});

test('regola dell’unione: confrontata con insiemi veri, contati elemento per elemento', () => {
  let s = 7;
  const caso = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let prova = 0; prova < 200; prova++) {
    const n = 20;
    const A = new Set(); const B = new Set();
    for (let x = 0; x < n; x++) { if (caso() < 0.5) A.add(x); if (caso() < 0.4) B.add(x); }
    const AeB = [...A].filter((x) => B.has(x)).length;
    const AoB = new Set([...A, ...B]).size;
    assert.ok(vicino(P.unione(A.size / n, B.size / n, AeB / n), AoB / n));
  }
  assert.throws(() => P.unione(0.2, 0.5, 0.3));
});

test('estrazioni senza reimmissione e il lotto: ogni estrazione ordinata elencata', () => {
  // Urna con 5 rosse (0..4) e 3 blu (5..7): due estrazioni in ordine, senza rimettere.
  const coppie = sequenze(8, 2).filter(tuttiDiversi);
  assert.equal(coppie.length, 56);
  assert.ok(vicino(P.tuttiSenzaReimmissione(5, 8, 2), coppie.filter(([a, b]) => a < 5 && b < 5).length / 56));
  // Un lotto piccolo, 3 su 10, contato davvero; e la somma delle probabilità del lotto vero.
  const scelti = [0, 1, 2];
  for (let g = 0; g <= 3; g++) {
    let c = 0; let tot = 0;
    for (let x = 0; x < 2 ** 10; x++) {
      if (bit(x) !== 3) continue;
      tot++;
      if (scelti.filter((v) => (x >> v) & 1).length === g) c++;
    }
    assert.ok(vicino(P.lotto(g, 10, 3), c / tot), `${g} giusti su 3`);
  }
  let somma = 0;
  for (let g = 0; g <= 6; g++) somma += P.lotto(g);
  assert.ok(vicino(somma, 1));
  assert.ok(vicino(P.lotto(6), 1 / 5245786));
  // Swisslos: 42 numeri, 6 estratti, 6 numeri fortunati.
  assert.deepEqual(P.SWISS_LOTTO, { numeri: 42, estratti: 6, fortunati: 6 });
  assert.equal(P.bigliettiSwissLotto(), 31474716);
});

test('il generatore con il seme: sempre gli stessi lanci, facce da 1 a 6, frequenze vicine a 1/6', () => {
  assert.deepEqual(P.lanciDado(50, 103), P.lanciDado(50, 103));
  assert.notDeepEqual(P.lanciDado(50, 103), P.lanciDado(50, 104));
  const molti = P.lanciDado(60000, 1);
  for (let f = 1; f <= 6; f++) assert.ok(Math.abs(molti.filter((x) => x === f).length / 60000 - 1 / 6) < 0.01, `faccia ${f}`);
  assert.ok(molti.every((x) => Number.isInteger(x) && x >= 1 && x <= 6));
  const e = P.lanciDado(600, 103);
  const fr = P.frequenzaCumulata(e, 6);
  for (const n of [1, 7, 60, 600]) assert.ok(vicino(fr[n - 1], e.slice(0, n).filter((x) => x === 6).length / n));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette dal disegno
// ---------------------------------------------------------------------------

test('il principio di moltiplicazione: 3 strade blu da A a B, 2 verdi da B a C, 6 foglie diverse', () => {
  const s = FP.STRADE;
  const g = grezze('mat-cb-moltiplicazione');
  const strade = g.filter((q) => q.t === 'path').map((q) => {
    const n = q.d.match(/-?\d+(\.\d+)?/g).map(Number);
    return { tinta: q.bordo, da: { x: n[0], y: n[1] }, a: { x: n[4], y: n[5] } };
  });
  const blu = strade.filter((q) => q.tinta === 'blu');
  const verdi = strade.filter((q) => q.tinta === 'verde');
  assert.equal(blu.length, 3);
  assert.equal(verdi.length, 2);
  for (const q of blu) assert.deepEqual([q.da, q.a], [s.A, s.B]);
  for (const q of verdi) assert.deepEqual([q.da, q.a], [s.B, s.C]);
  const foglie = testi('mat-cb-moltiplicazione').filter((q) => vicino(q.p.y, s.yFoglie)).map((q) => q.testo);
  assert.equal(new Set(foglie).size, blu.length * verdi.length);
  for (const p of ['1', '2', '3']) for (const q of ['a', 'b']) assert.ok(foglie.includes(p + q));
  assert.ok(testi('mat-cb-moltiplicazione').some((q) => q.testo === `3 · 2 = ${foglie.length}`));
});

test('le permutazioni: 6 file di tre palline, tutte diverse, raggruppate per la prima', () => {
  const f = FP.FILE;
  const palline = prims('mat-cb-permutazioni').filter((q) => q.t === 'cerchio' && q.r === f.r);
  const righe = [...new Set(palline.map((q) => q.c.y))].sort((a, b) => a - b);
  assert.equal(righe.length, 6);
  const file = righe.map((y) => palline.filter((q) => q.c.y === y).sort((a, b) => a.c.x - b.c.x).map((q) => q.riempi));
  for (const fila of file) assert.deepEqual(fila.slice().sort(), FP.PALLINE.slice().sort());
  assert.equal(new Set(file.map((x) => x.join())).size, 6);
  // Due file per gruppo, e il nodo del gruppo ha il colore della prima pallina.
  const nodi = prims('mat-cb-permutazioni').filter((q) => q.t === 'cerchio' && q.r === 6);
  for (let g = 0; g < 3; g++) {
    assert.equal(file[2 * g][0], file[2 * g + 1][0]);
    const nodo = nodi.find((q) => q.c.y > righe[2 * g] && q.c.y < righe[2 * g + 1]);
    assert.ok(nodo, `nodo del gruppo ${g}`);
    assert.equal(nodo.riempi, file[2 * g][0]);
  }
  assert.ok(testi('mat-cb-permutazioni').some((q) => q.testo === `3! = ${P.fattoriale(3)}`));
});

test('gli anagrammi: la parola in alto, sotto 6 parole diverse fatte con le stesse lettere', () => {
  const t = FP.TESSERE;
  const lettere = testi('mat-cb-anagrammi').filter((q) => q.corpo === 15);
  const righe = [...new Set(lettere.map((q) => q.p.y))].sort((a, b) => a - b);
  assert.deepEqual(righe, [t.yParola, ...t.righe]);
  const parole = [];
  for (const y of righe) {
    const r = lettere.filter((q) => q.p.y === y).sort((a, b) => a.p.x - b.p.x);
    // Le lettere di una parola stanno a un passo l'una dall'altra; fra due parole c'è più spazio.
    let corrente = [r[0]];
    for (let i = 1; i < r.length; i++) {
      if (vicino(r[i].p.x - r[i - 1].p.x, t.passo, 0.2)) corrente.push(r[i]);
      else { parole.push(corrente.map((q) => q.testo).join('')); corrente = [r[i]]; }
    }
    parole.push(corrente.map((q) => q.testo).join(''));
  }
  assert.equal(parole[0], FP.PAROLA);
  const sotto = parole.slice(1);
  assert.equal(sotto.length, P.anagrammi(FP.PAROLA));
  assert.equal(new Set(sotto).size, sotto.length);
  for (const w of sotto) assert.equal([...w].sort().join(''), [...FP.PAROLA].sort().join(''));
  for (const q of lettere) assert.equal(q.tinta, FP.TINTE_LETTERE[q.testo]);
});

test('il podio: il primo gradino è il più alto e sopra i gradini ci sono 8, 7, 6 scelte', () => {
  const p = FP.PODIO;
  const g = p.gradini.slice().sort((a, b) => a.posto - b.posto);
  assert.ok(g[0].cima < g[1].cima && g[1].cima < g[2].cima);
  const cerchi = prims('mat-cb-disposizioni').filter((q) => q.t === 'cerchio');
  const numeri = testi('mat-cb-disposizioni').filter((q) => q.tinta === 'blu');
  const scelte = g.map((gr) => {
    const c = cerchi.find((q) => q.c.x > gr.x0 && q.c.x < gr.x1 && q.c.y < gr.cima);
    assert.ok(c, `cerchio sopra il gradino ${gr.posto}`);
    return Number(numeri.find((q) => vicino(q.p.x, c.c.x) && vicino(q.p.y, c.c.y)).testo);
  });
  assert.deepEqual(scelte, [8, 7, 6]);
  const prodotto = scelte.reduce((a, b) => a * b, 1);
  assert.equal(prodotto, P.disposizioni(p.corridori, 3));
  assert.ok(testi('mat-cb-disposizioni').some((q) => q.testo === `8 · 7 · 6 = ${prodotto}`));
});

test('il lucchetto: 4 rotelle, ogni rotella mostra tre cifre consecutive, la riga rossa le inquadra', () => {
  const l = FP.LUCCHETTO;
  const t = testi('mat-cb-codice');
  const rotelle = prims('mat-cb-codice').filter((q) => q.t === 'poly' && q.riempi === 'sfondo');
  assert.equal(rotelle.length, l.rotelle);
  for (const r of rotelle) {
    const xs = r.punti.map((q) => q.x);
    const cifre = t.filter((q) => q.p.x > Math.min(...xs) && q.p.x < Math.max(...xs)).sort((a, b) => a.p.y - b.p.y).map((q) => Number(q.testo));
    assert.equal(cifre.length, 3);
    assert.equal((cifre[0] + 1) % 10, cifre[1]);
    assert.equal((cifre[1] + 1) % 10, cifre[2]);
  }
  const telaio = prims('mat-cb-codice').find((q) => q.t === 'poly' && q.bordo === 'rosso');
  const ys = telaio.punti.map((q) => q.y);
  const xs = telaio.punti.map((q) => q.x);
  const grandi = t.filter((q) => q.corpo === 17);
  assert.deepEqual(grandi.map((q) => Number(q.testo)), l.mostrate);
  for (const q of grandi) assert.ok(q.p.y > Math.min(...ys) && q.p.y < Math.max(...ys) && q.p.x > Math.min(...xs) && q.p.x < Math.max(...xs));
  assert.equal(P.disposizioniConRipetizione(10, l.rotelle), 10000);
  assert.ok(t.some((q) => q.testo === '10 · 10 · 10 · 10 = 10⁴'));
});

test('le coppie: 12 caselle ordinate, ogni coppia senza ordine due volte con lo stesso colore, 6 a destra', () => {
  const g = FP.GRIGLIA;
  const t = testi('mat-cb-combinazioni');
  const caselle = t.filter((q) => q.p.x > g.x0 && q.p.x < g.x0 + 4 * g.lato && q.p.y > g.y0 && q.p.y < g.y0 + 4 * g.lato);
  assert.equal(caselle.length, P.disposizioni(4, 2));
  const perCoppia = new Map();
  for (const q of caselle) {
    assert.equal(q.testo.length, 2);
    assert.notEqual(q.testo[0], q.testo[1]);
    const i = Math.floor((q.p.y - g.y0) / g.lato);
    const j = Math.floor((q.p.x - g.x0) / g.lato);
    assert.equal(q.testo, FP.LETTERE[i] + FP.LETTERE[j]);
    const chiave = [...q.testo].sort().join('');
    perCoppia.set(chiave, [...(perCoppia.get(chiave) ?? []), q.tinta]);
  }
  assert.equal(perCoppia.size, P.combinazioni(4, 2));
  for (const [, tinte] of perCoppia) { assert.equal(tinte.length, 2); assert.equal(tinte[0], tinte[1]); }
  const lista = t.filter((q) => vicino(q.p.x, g.xLista) && q.p.y < 220);
  assert.equal(lista.length, 6);
  for (const q of lista) assert.equal(perCoppia.get(q.testo)[0], q.tinta);
  assert.ok(t.some((q) => q.testo === '12 : 2 = 6'));
});

test('il triangolo di Tartaglia: ogni numero letto al suo posto, il 4 + 6 = 10 in rosso, le somme 2ⁿ', () => {
  const T = FP.TARTAGLIA;
  const cerchi = prims('mat-cb-tartaglia').filter((q) => q.t === 'cerchio');
  const t = testi('mat-cb-tartaglia');
  assert.equal(cerchi.length, (T.righe * (T.righe + 1)) / 2);
  const rossi = [];
  for (const c of cerchi) {
    const n = Math.round((c.c.y - T.y0) / T.dy);
    const k = Math.round((c.c.x - T.cx) / T.dx + n / 2);
    const v = t.find((q) => vicino(q.p.x, c.c.x, 0.1) && vicino(q.p.y, c.c.y, 0.1));
    assert.equal(Number(v.testo), PASCAL[n][k], `riga ${n}, posto ${k}`);
    if (c.riempi === 'pienoRosso') rossi.push([n, k]);
  }
  rossi.sort();
  assert.deepEqual(rossi, [[4, 1], [4, 2], [5, 2]]);
  assert.equal(PASCAL[4][1] + PASCAL[4][2], PASCAL[5][2]);
  for (let n = 0; n < T.righe; n++) {
    const y = T.y0 + n * T.dy;
    assert.equal(Number(t.find((q) => q.p.x === T.xSomma && vicino(q.p.y, y)).testo), 2 ** n);
    assert.equal(Number(t.find((q) => q.p.x === T.xN && vicino(q.p.y, y)).testo), n);
  }
});

test('l’albero di (a + b)³: 8 parole da sinistra a destra, colore secondo il numero di b, coefficienti 1 3 3 1', () => {
  const a = FP.ALBERO_AB;
  const t = testi('mat-cb-binomio');
  const parole = t.filter((q) => vicino(q.p.y, a.y[a.n]) && /^[ab]{3}$/.test(q.testo)).sort((x, y) => x.p.x - y.p.x);
  assert.deepEqual(parole.map((q) => q.testo), P.paroleAB(3));
  // La parola di una foglia si rilegge salendo: a sinistra del padre è a, a destra è b.
  const nodi = prims('mat-cb-binomio').filter((q) => q.t === 'cerchio');
  for (const q of parole) {
    let x = q.p.x;
    let parola = '';
    for (let l = a.n - 1; l >= 0; l--) {
      const padre = nodi.filter((c) => vicino(c.c.y, a.y[l])).sort((c1, c2) => Math.abs(c1.c.x - x) - Math.abs(c2.c.x - x))[0];
      parola = (x < padre.c.x ? 'a' : 'b') + parola;
      x = padre.c.x;
    }
    assert.equal(parola, q.testo);
    assert.equal(q.tinta, a.tinteB[[...q.testo].filter((c) => c === 'b').length]);
  }
  const conti = [0, 1, 2, 3].map((nb) => parole.filter((q) => [...q.testo].filter((c) => c === 'b').length === nb).length);
  assert.deepEqual(conti, P.coefficientiBinomio(3));
  a.xGruppi.forEach((x, k) => {
    const g = t.find((q) => q.p.x === x && q.p.y === a.yGruppi);
    assert.equal(Number(g.testo.split(' ')[0]), conti[k]);
    assert.equal(g.tinta, a.tinteB[k]);
  });
});

test('lo schema: ogni rombo ha un sì e un no, e ogni strada porta alla formula giusta', () => {
  const s = FP.SCHEMA;
  const p = prims('mat-cb-scegliere');
  // Una formula letta e valutata per n = 5 e k = 2.
  const valuta = (f, n, k) => {
    const fat = (m) => (m <= 1 ? 1 : m * fat(m - 1));
    let e = f.replace(/ᵏ/g, '**k').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-');
    e = e.replace(/\(([^()]*)\)!/g, 'fat($1)').replace(/([nk])!/g, 'fat($1)');
    return Function('n', 'k', 'fat', `return ${e};`)(n, k, fat);
  };
  const atteso = { [P.disposizioniConRipetizione(5, 2)]: 'mat.pr.conRipetizione', [P.disposizioni(5, 2)]: 'disp', [P.combinazioni(5, 2)]: 'comb' };
  assert.equal(Object.keys(atteso).length, 3);
  // Dove arriva la punta di ogni freccia: in cima a quale scatola?
  const frecce = p.filter((q) => q.t === 'linea' && q.tinta === 'grigio');
  const scatola = (u) => {
    const fine = u.punti[u.punti.length - 1];
    assert.ok(frecce.some((l) => vicino(l.a.x, fine.x, 8) && vicino(l.a.y, fine.y, 8)), 'la freccia arriva al suo punto');
    return s.scatole.find((b) => vicino(fine.x, b.c.x) && vicino(fine.y, b.c.y - s.h / 2));
  };
  for (const d of ['d1', 'd2']) assert.deepEqual(s.uscite.filter((u) => u.da === d).map((u) => u.risposta).sort(), ['mat.pr.no', 'mat.pr.si']);
  const u = (d, r) => s.uscite.find((x) => x.da === d && x.risposta === r);
  // d1 sì porta al secondo rombo.
  const fine = u('d1', 'mat.pr.si').punti.slice(-1)[0];
  assert.ok(vicino(fine.x, s.d2.c.x) && vicino(fine.y, s.d2.c.y - s.d2.hh));
  const conRip = scatola(u('d2', 'mat.pr.si'));
  const semplici = scatola(u('d2', 'mat.pr.no'));
  const comb = scatola(u('d1', 'mat.pr.no'));
  assert.equal(valuta(conRip.formula, 5, 2), P.disposizioniConRipetizione(5, 2));
  assert.equal(valuta(semplici.formula, 5, 2), P.disposizioni(5, 2));
  assert.equal(valuta(comb.formula, 5, 2), P.combinazioni(5, 2));
  assert.equal(valuta(semplici.formula, 7, 7), P.fattoriale(7));
  assert.equal(conRip.tipo, 'mat.pr.conRipetizione');
  assert.equal(semplici.nome, 'mat.pr.disposizioni');
  assert.equal(comb.nome, 'mat.pr.combinazioni');
  // Le domande dei rombi.
  assert.equal(s.d1.chiave, 'mat.pr.ordine');
  assert.equal(s.d2.chiave, 'mat.pr.ripetere');
  // Ogni scritta delle risposte sta vicino alla sua strada.
  for (const x of s.uscite) {
    const vicini = x.punti.some((q, i) => i > 0 && Math.min(Math.hypot(x.etichetta.x - q.x, x.etichetta.y - q.y), Math.hypot(x.etichetta.x - x.punti[i - 1].x, x.etichetta.y - x.punti[i - 1].y)) < 50);
    assert.ok(vicini);
  }
});

test('il reticolo: 4 × 3 isolati, un percorso rosso di 7 passi solo a destra e in su, da A a B', () => {
  const r = FP.RETICOLO;
  const via = grezze('mat-cb-verifica').find((q) => q.t === 'path');
  const pezzi = [...via.d.matchAll(/M (\S+) (\S+) L (\S+) (\S+)/g)].map((m) => m.slice(1).map(Number));
  const orizzontali = pezzi.filter(([, y1, , y2]) => y1 === y2);
  const verticali = pezzi.filter(([x1, , x2]) => x1 === x2);
  assert.equal(orizzontali.length, r.su + 1);
  assert.equal(verticali.length, r.destra + 1);
  const percorso = grezze('mat-cb-verifica').find((q) => q.t === 'poly' && q.bordo === 'rosso');
  assert.equal(percorso.chiusa, false);
  const pt = percorso.punti;
  assert.deepEqual(pt[0], { x: r.x0, y: r.y0 });
  assert.deepEqual(pt[pt.length - 1], { x: r.x0 + r.destra * r.passo, y: r.y0 - r.su * r.passo });
  assert.equal(pt.length - 1, r.destra + r.su);
  for (let i = 1; i < pt.length; i++) {
    const dx = pt[i].x - pt[i - 1].x;
    const dy = pt[i].y - pt[i - 1].y;
    assert.ok((dx === r.passo && dy === 0) || (dx === 0 && dy === -r.passo), `passo ${i}`);
  }
  for (const lang of LINGUE) assert.ok(A.numeriIn(DICT[lang]['mat.pr.verificaCbDid'], lang).includes(P.percorsiReticolo(r.destra, r.su)));
});

test('lo spazio campione: 8 terne di monete diverse, nell’anello tratteggiato quelle con almeno due teste', () => {
  const m = FP.MONETE;
  const monete = prims('mat-pr-spazio-campione').filter((q) => q.t === 'cerchio' && q.r === m.r && q.c.y < m.omega.y1);
  assert.equal(monete.length, 24);
  const anello = grezze('mat-pr-spazio-campione').find((q) => q.t === 'path' && q.tratteggio);
  const n = anello.d.match(/-?\d+(\.\d+)?/g).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  const dentro = (c) => c.c.x - m.r > Math.min(...xs) && c.c.x + m.r < Math.max(...xs) && c.c.y - m.r > Math.min(...ys) && c.c.y + m.r < Math.max(...ys);
  const terne = [];
  for (const y of m.righe) {
    const riga = monete.filter((q) => q.c.y === y).sort((a, b) => a.c.x - b.c.x);
    for (let i = 0; i < riga.length; i += 3) {
      const t = riga.slice(i, i + 3);
      assert.ok(vicino(t[1].c.x - t[0].c.x, m.scarto) && vicino(t[2].c.x - t[1].c.x, m.scarto));
      terne.push({ esito: t.map((q) => (q.riempi === 'ocra' ? 1 : 0)), dentro: t.every(dentro), fuori: t.every((q) => !dentro(q)) });
    }
  }
  assert.equal(new Set(terne.map((t) => t.esito.join(''))).size, 8);
  for (const t of terne) {
    assert.ok(t.dentro || t.fuori, 'una terna è tutta dentro o tutta fuori');
    assert.equal(t.dentro, FP.almenoDueTeste(t.esito));
  }
  // La leggenda: la moneta piena accanto a « testa », la vuota accanto a « croce ».
  const leggenda = prims('mat-pr-spazio-campione').filter((q) => q.t === 'cerchio' && q.c.y > m.omega.y1);
  const t = testi('mat-pr-spazio-campione');
  for (const c of leggenda) {
    const k = t.filter((q) => q.chiave && vicino(q.p.y, c.c.y)).sort((a, b) => Math.abs(a.p.x - c.c.x) - Math.abs(b.p.x - c.c.x))[0].chiave;
    assert.equal(k, c.riempi === 'ocra' ? 'mat.pr.testa' : 'mat.pr.croce');
  }
});

test('gli eventi di un dado: ogni numero sta nella regione giusta di A e di B', () => {
  const e = FP.DADO_EVENTI;
  const t = testi('mat-pr-eventi').filter((q) => /^[1-6]$/.test(q.testo));
  assert.equal(t.length, 6);
  const cA = prims('mat-pr-eventi').find((q) => q.t === 'cerchio' && q.bordo === 'blu');
  const cB = prims('mat-pr-eventi').find((q) => q.t === 'cerchio' && q.bordo === 'verde');
  const inA = t.filter((q) => Math.hypot(q.p.x - cA.c.x, q.p.y - cA.c.y) < cA.r - 10).map((q) => Number(q.testo)).sort();
  const inB = t.filter((q) => Math.hypot(q.p.x - cB.c.x, q.p.y - cB.c.y) < cB.r - 10).map((q) => Number(q.testo)).sort();
  assert.deepEqual(inA, [2, 4, 6]);
  assert.deepEqual(inB, [4, 5, 6]);
  assert.deepEqual(inA, e.A);
  assert.deepEqual(inB, e.B);
  // Lontani dai bordi: nessun numero sta a cavallo di un cerchio.
  for (const q of t) for (const c of [cA, cB]) assert.ok(Math.abs(Math.hypot(q.p.x - c.c.x, q.p.y - c.c.y) - c.r) > 12);
  // La lente colorata ha i due vertici sui due cerchi.
  const lente = grezze('mat-pr-eventi').find((q) => q.t === 'path' && q.riempi === 'pieno');
  const n = lente.d.match(/-?\d+(\.\d+)?/g).map(Number);
  for (const v of [{ x: n[0], y: n[1] }, { x: n[7], y: n[8] }]) for (const c of [cA, cB]) assert.ok(vicino(Math.hypot(v.x - c.c.x, v.y - c.c.y), c.r, 0.15));
});

test('la somma di due dadi: ogni casella è riga + colonna, 6 caselle rosse di somma 7, 3 blu di somma 10', () => {
  const d = FP.DADI;
  const t = testi('mat-pr-laplace');
  const pieni = prims('mat-pr-laplace').filter((q) => q.t === 'poly' && q.riempi);
  let rosse = 0; let blu = 0;
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      const cx = d.x0 + (c - 0.5) * d.lato;
      const cy = d.y0 + (r - 0.5) * d.lato;
      const q = t.find((x) => vicino(x.p.x, cx) && vicino(x.p.y, cy));
      assert.equal(Number(q.testo), r + c);
      const sotto = pieni.find((x) => Math.min(...x.punti.map((p) => p.x)) < cx && Math.max(...x.punti.map((p) => p.x)) > cx && Math.min(...x.punti.map((p) => p.y)) < cy && Math.max(...x.punti.map((p) => p.y)) > cy);
      if (sotto?.riempi === 'pienoRosso') { rosse++; assert.equal(r + c, d.somma); }
      if (sotto?.riempi === 'pieno') { blu++; assert.equal(r + c, d.altra); }
    }
  }
  assert.equal(rosse, P.spazioDueDadi().filter(([a, b]) => a + b === d.somma).length);
  assert.equal(blu, P.spazioDueDadi().filter(([a, b]) => a + b === d.altra).length);
  for (let k = 1; k <= 6; k++) {
    assert.ok(t.some((q) => q.testo === String(k) && vicino(q.p.y, d.y0 - 14) && vicino(q.p.x, d.x0 + (k - 0.5) * d.lato)));
    assert.ok(t.some((q) => q.testo === String(k) && vicino(q.p.x, d.x0 - 14) && vicino(q.p.y, d.y0 + (k - 0.5) * d.lato)));
  }
});

test('la frequenza relativa: la curva blu è la simulazione, finisce a 1/6, e all’inizio oscilla molto', () => {
  const s = FP.SIMULAZIONE;
  const curva = grezze('mat-pr-frequenza').find((q) => q.t === 'poly' && q.bordo === 'blu');
  assert.equal(curva.chiusa, false);
  const f = P.frequenzaCumulata(P.lanciDado(s.lanci, s.seme), s.faccia);
  for (const p of curva.punti) {
    const n = Math.round(((p.x - s.x0) / (s.x1 - s.x0)) * s.lanci);
    const v = ((s.y0 - p.y) / (s.y0 - s.y1)) * s.fMax;
    assert.ok(Math.abs(v - f[n - 1]) < 0.002, `n = ${n}`);
  }
  const ultimo = curva.punti[curva.punti.length - 1];
  assert.ok(vicino(ultimo.x, s.x1, 0.1));
  assert.ok(vicino(f[s.lanci - 1], 1 / 6));
  assert.ok(Math.max(...f.slice(0, 30).map((v) => Math.abs(v - 1 / 6))) > 0.2);
  assert.ok(Math.max(...f.slice(150).map((v) => Math.abs(v - 1 / 6))) < 0.03);
  const tratteggio = prims('mat-pr-frequenza').find((q) => q.t === 'linea' && q.tratteggio);
  assert.ok(vicino(((s.y0 - tratteggio.da.y) / (s.y0 - s.y1)) * s.fMax, 1 / 6, 0.002));
  const t = testi('mat-pr-frequenza');
  for (const n of s.tacche) assert.ok(t.some((q) => q.testo === String(n) && vicino(q.p.x, FP.xLanci(n), 0.1)));
});

test('la regola dell’unione: i numeri delle regioni sommano 100 e la formula torna', () => {
  const b = FP.BIGLIETTI;
  const t = testi('mat-pr-assiomi');
  const cA = prims('mat-pr-assiomi').find((q) => q.t === 'cerchio' && q.bordo === 'blu');
  const cB = prims('mat-pr-assiomi').find((q) => q.t === 'cerchio' && q.bordo === 'verde');
  const regione = (q) => {
    const a = Math.hypot(q.p.x - cA.c.x, q.p.y - cA.c.y) < cA.r;
    const bb = Math.hypot(q.p.x - cB.c.x, q.p.y - cB.c.y) < cB.r;
    return a && bb ? 'entrambi' : a ? 'soloA' : bb ? 'soloB' : 'fuori';
  };
  const numeri = t.filter((q) => /^\d+$/.test(q.testo));
  const conti = { soloA: 0, entrambi: 0, soloB: 0, fuori: 0 };
  for (const q of numeri) conti[regione(q)] += Number(q.testo);
  assert.deepEqual(conti, { soloA: b.soloA, entrambi: b.entrambi, soloB: b.soloB, fuori: b.fuori });
  assert.equal(Object.values(conti).reduce((x, y) => x + y, 0), b.n);
  const formula = t.find((q) => q.testo.startsWith('P(A ∪ B)')).testo;
  const fr = [...formula.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
  assert.ok(vicino(fr[0] + fr[1] - fr[2], fr[3]));
  assert.ok(vicino(P.unione(fr[0], fr[1], fr[2]), fr[3]));
  assert.ok(vicino(fr[0], (conti.soloA + conti.entrambi) / b.n));
});

test('la schedina: 42 numeri in ordine, 6 cerchiati, un numero fortunato su 6, e il conto in quattro lingue', () => {
  const s = FP.SCHEDINA;
  const t = testi('mat-pr-combinatoria');
  const cerchi = prims('mat-pr-combinatoria').filter((q) => q.t === 'cerchio');
  for (let v = 1; v <= 42; v++) {
    const c = FP.centroNumero(v);
    assert.ok(t.some((q) => q.testo === String(v) && vicino(q.p.x, c.x) && vicino(q.p.y, c.y)), `numero ${v}`);
  }
  const cerchiati = cerchi.filter((c) => c.c.x < s.fx).map((c) => Number(t.find((q) => vicino(q.p.x, c.c.x) && vicino(q.p.y, c.c.y)).testo)).sort((a, b) => a - b);
  assert.deepEqual(cerchiati, s.scelti);
  assert.equal(new Set(cerchiati).size, 6);
  const fortunati = cerchi.filter((c) => c.c.x > s.fx);
  assert.equal(fortunati.length, 1);
  assert.equal(Number(t.find((q) => vicino(q.p.x, fortunati[0].c.x) && vicino(q.p.y, fortunati[0].c.y)).testo), s.fortunato);
  for (let v = 1; v <= 6; v++) assert.ok(t.some((q) => q.testo === String(v) && vicino(q.p.x, FP.centroFortunato(v).x)));
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.pr.lottoConto'], lang), [P.combinazioni(42, 6), 6, P.bigliettiSwissLotto()]);
    assert.ok(A.numeriIn(DICT[lang]['mat.pr.combinatoriaDid'], lang).includes(P.bigliettiSwissLotto()));
  }
});

// Un albero letto dal disegno: ogni ramo con la frazione scritta più vicina al
// suo punto di mezzo; ogni foglia con il prodotto dei rami che la raggiungono.
function foglieLette(nome, xFoglie, ancora) {
  const p = prims(nome);
  const rami = p.filter((q) => q.t === 'linea' && q.tinta === 'grigio');
  const frazioni = p.filter((q) => q.t === 'testo' && q.tinta === 'viola' && /^\d+\/\d+$/.test(q.testo));
  assert.equal(frazioni.length, rami.length, 'una frazione per ogni ramo');
  const valore = (r) => {
    const m = { x: (r.da.x + r.a.x) / 2, y: (r.da.y + r.a.y) / 2 };
    const q = frazioni.slice().sort((a, b) => Math.hypot(a.p.x - m.x, a.p.y - m.y) - Math.hypot(b.p.x - m.x, b.p.y - m.y))[0];
    assert.ok(Math.hypot(q.p.x - m.x, q.p.y - m.y) < 20, 'la frazione sta accanto al suo ramo');
    return frazioneDi(q.testo);
  };
  const foglie = p.filter((q) => q.t === 'testo' && q.p.x === xFoglie && q.ancora === ancora && /^\d+\/\d+$/.test(q.testo));
  return foglie.map((f) => {
    // Il ramo che arriva all'altezza della foglia, poi quello che arriva da dove esso parte.
    const ultimo = rami.filter((r) => vicino(r.a.y, f.p.y, 0.6)).sort((a, b) => b.a.x - a.a.x)[0];
    const primo = rami.filter((r) => vicino(r.a.y, ultimo.da.y, 0.6) && r.a.x < ultimo.da.x).sort((a, b) => b.a.x - a.a.x)[0];
    return { f, letta: frazioneDi(f.testo), prodotto: valore(ultimo) * valore(primo) };
  });
}

test('l’albero di due lanci: ogni foglia è il prodotto dei suoi rami, le rosse hanno un 6, il totale è 1', () => {
  const t = FP.DUE_LANCI;
  const foglie = foglieLette('mat-pr-albero', t.xProdotti, 'inizio');
  assert.equal(foglie.length, 4);
  let somma = 0;
  for (const x of foglie) {
    assert.ok(vicino(x.letta, x.prodotto), `foglia ${x.f.testo}`);
    somma += x.letta;
  }
  assert.ok(vicino(somma, 1));
  // Le rosse sono quelle con almeno un sei: tutte tranne l'ultima, « non 6 » due volte.
  const rosse = foglie.filter((x) => x.f.tinta === 'rosso').reduce((s, x) => s + x.letta, 0);
  assert.ok(vicino(rosse, P.almenoUno(1 / 6, 2)));
  const ultima = foglie.sort((a, b) => b.f.p.y - a.f.p.y)[0];
  assert.equal(ultima.f.tinta, 'grigio');
  const formula = testi('mat-pr-albero').find((q) => q.testo.startsWith('1 − ')).testo;
  const [, a, b, c, d] = /1 − (\d+)\/(\d+) = (\d+)\/(\d+)/.exec(formula).map(Number);
  assert.ok(vicino(1 - a / b, c / d));
  assert.ok(vicino(c / d, rosse));
});

test('la tabella pioggia–ritardo: somme di righe e colonne, la riga colorata, la condizionata 18/30', () => {
  const T = FP.TABELLA;
  const t = testi('mat-pr-condizionata');
  const cella = (r, c) => Number(t.find((q) => vicino(q.p.x, (T.xs[c] + T.xs[c + 1]) / 2) && vicino(q.p.y, (T.ys[r] + T.ys[r + 1]) / 2)).testo);
  const v = [1, 2, 3].map((r) => [1, 2, 3].map((c) => cella(r, c)));
  for (const riga of v) assert.equal(riga[0] + riga[1], riga[2]);
  for (let c = 0; c < 3; c++) assert.equal(v[0][c] + v[1][c], v[2][c]);
  assert.equal(v[2][2], 100);
  const intestazioni = (r, c) => t.find((q) => vicino(q.p.x, (T.xs[c] + T.xs[c + 1]) / 2) && vicino(q.p.y, (T.ys[r] + T.ys[r + 1]) / 2)).chiave;
  assert.equal(intestazioni(0, 1), 'mat.pr.ritardo');
  assert.equal(intestazioni(1, 0), 'mat.pr.piove');
  const rossa = prims('mat-pr-condizionata').find((q) => q.t === 'poly' && q.riempi === 'pienoRosso');
  const cx = (rossa.punti[0].x + rossa.punti[2].x) / 2;
  const cy = (rossa.punti[0].y + rossa.punti[2].y) / 2;
  assert.equal(Number(t.find((q) => vicino(q.p.x, cx) && vicino(q.p.y, cy)).testo), v[0][0]);
  const formula = t.find((q) => q.testo.includes(' = ')).testo;
  const [, a, b, c, d] = /(\d+)\/(\d+) = (\d+)\/(\d+)/.exec(formula).map(Number);
  assert.deepEqual([a, b], [v[0][0], v[0][2]]);
  assert.ok(vicino(c / d, P.condizionata(v[0][0] / 100, v[0][2] / 100)));
  // Pioggia e ritardo non sono indipendenti: 18/100 non è 30/100 · 32/100.
  assert.equal(P.indipendenti(v[0][2] / 100, v[2][0] / 100, v[0][0] / 100), false);
});

test('il quadrato dell’indipendenza: il rettangolo rosso è 1/2 · 1/6 = 1/12 dell’area', () => {
  const q = FP.AREA;
  const pieni = prims('mat-pr-indipendenti').filter((x) => x.t === 'poly' && x.riempi);
  const area = (x) => (Math.max(...x.punti.map((p) => p.x)) - Math.min(...x.punti.map((p) => p.x))) * (Math.max(...x.punti.map((p) => p.y)) - Math.min(...x.punti.map((p) => p.y)));
  const tutto = q.lato * q.lato;
  const rosso = pieni.find((x) => x.riempi === 'pienoRosso');
  const blu = pieni.find((x) => x.riempi === 'pieno');
  assert.ok(vicino(area(blu) / tutto, q.pA[0] / q.pA[1]));
  assert.ok(vicino(area(rosso) / tutto, (q.pA[0] / q.pA[1]) * (q.pB[0] / q.pB[1])));
  const scritta12 = testi('mat-pr-indipendenti').find((x) => x.tinta === 'rosso');
  assert.ok(vicino(frazioneDi(scritta12.testo), area(rosso) / tutto));
  assert.ok(P.indipendenti(1 / 2, 1 / 6, area(rosso) / tutto));
});

test('l’urna: 5 rosse e 3 blu, e ogni foglia dell’albero è il prodotto dei rami, senza rimettere dentro', () => {
  const u = FP.URNA;
  const palline = prims('mat-pr-verifica').filter((q) => q.t === 'cerchio' && q.r === u.r);
  assert.equal(palline.filter((q) => q.riempi === 'rosso').length, u.rosse);
  assert.equal(palline.filter((q) => q.riempi === 'blu').length, u.blu);
  const foglie = foglieLette('mat-pr-verifica', u.xProdotti, 'inizio');
  assert.equal(foglie.length, 4);
  // Le probabilità vere, contando le estrazioni ordinate di due palline diverse.
  const colore = palline.map((q) => q.riempi);
  const coppie = sequenze(8, 2).filter(tuttiDiversi);
  const t = testi('mat-pr-verifica');
  let somma = 0;
  for (const x of foglie) {
    assert.ok(vicino(x.letta, x.prodotto));
    // Le due lettere sul percorso: quella al secondo livello alla stessa altezza, e quella del primo livello.
    const seconda = t.find((q) => q.p.x === u.x2 && vicino(q.p.y, x.f.p.y)).testo;
    const i = u.y2.indexOf(x.f.p.y);
    const prima = t.find((q) => q.p.x === u.x1 && vicino(q.p.y, u.y1[Math.floor(i / 2)])).testo;
    const nome = (c) => (c === 'rosso' ? 'R' : 'B');
    const conto = coppie.filter(([a, b]) => nome(colore[a]) === prima && nome(colore[b]) === seconda).length / coppie.length;
    assert.ok(vicino(x.letta, conto), `${prima}${seconda}`);
    somma += x.letta;
  }
  assert.ok(vicino(somma, 1));
  assert.ok(vicino(foglie.find((x) => x.f.p.y === u.y2[0]).letta, P.tuttiSenzaReimmissione(5, 8, 2)));
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 43 chiavi, gli stessi numeri nelle quattro lingue, i nomi delle scuole svizzere e di Swisslos', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.pr.'));
  assert.equal(chiavi.length, 43);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.equal(DICT.de['mat.pr.disposizioni'], 'Variationen');
  assert.equal(DICT.fr['mat.pr.disposizioni'], 'arrangements');
  assert.equal(DICT.de['mat.pr.combinazioni'], 'Kombinationen');
  assert.equal(DICT.fr['mat.pr.fortunato'], 'numéro chance');
  assert.equal(DICT.de['mat.pr.fortunato'], 'Glückszahl');
  // Testa e croce: in francese « face » è la testa e « pile » la croce.
  assert.equal(DICT.fr['mat.pr.testa'], 'face');
  assert.equal(DICT.fr['mat.pr.croce'], 'pile');
  assert.equal(DICT.de['mat.pr.testa'], 'Kopf');
  assert.equal(DICT.en['mat.pr.testa'], 'heads');
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

// I pallini pieni piccoli (punti e nodi degli alberi) stanno accanto ai loro
// nomi per costruzione: si tolgono dal controllo dei contorni.
const puntino = (e) => e.t === 'cerchio' && e.r <= 6 && e.riempi;
const pulite = (nome) => prims(nome).map((e) => (puntino(e) ? { t: 'nulla' } : e));

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, una freccia o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, pulite, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'mat-cb-anagrammi', 'mat-cb-binomio', 'mat-cb-codice', 'mat-cb-combinazioni', 'mat-cb-disposizioni',
    'mat-cb-moltiplicazione', 'mat-cb-permutazioni', 'mat-cb-scegliere', 'mat-cb-tartaglia', 'mat-cb-verifica',
    'mat-pr-albero', 'mat-pr-assiomi', 'mat-pr-combinatoria', 'mat-pr-condizionata', 'mat-pr-eventi',
    'mat-pr-frequenza', 'mat-pr-indipendenti', 'mat-pr-laplace', 'mat-pr-spazio-campione', 'mat-pr-verifica',
  ]);
});
