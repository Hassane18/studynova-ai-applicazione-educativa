// I controlli delle figure di « Statistica e probabilità ».
//
// Due idee guidano questi controlli. Primo: ogni numero scritto in una
// figura deve uscire dai dati della lezione: la media è davvero la somma
// divisa per quanti sono, le percentuali sommano a 100, le caselle verdi dei
// due dadi sono davvero 11. Secondo: il disegno deve dire la stessa cosa dei
// numeri: le colonne dell'istogramma si toccano e quelle del grafico a barre
// no, le fette della torta sono proporzionali, la sbarra della media pesata
// sta in equilibrio davvero, e anche i pallini stanno in equilibrio sulla
// media.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const S = require(path.join(dir, 'geometry', 'statistica.js'));
const L = require(path.join(dir, 'math', 'stats.js'));
require(path.join(dir, 'geometry', 'figureStatistica.js'));

const prims = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return F.espandi(f.prims);
};
const scritte = (nome) => prims(nome).filter((q) => q.t === 'testo').map((q) => q.testo ?? '');
const ys = (q) => q.punti.map((p) => p.y);
const xs = (q) => q.punti.map((p) => p.x);
const altezza = (q) => Math.max(...ys(q)) - Math.min(...ys(q));
const larghezza = (q) => Math.max(...xs(q)) - Math.min(...xs(q));
const xMin = (q) => Math.min(...xs(q));
const xMax = (q) => Math.max(...xs(q));

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('media, mediana, moda e campo di variazione fanno i conti delle lezioni', () => {
  assert.equal(S.media([6, 7, 8]), 7);
  assert.equal(S.media([4, 8, 6, 2]), 5);
  assert.equal(S.mediana([4, 5, 5, 6, 9]), 5);
  assert.equal(S.mediana([9, 4, 6, 5, 5]), 5, 'la mediana si cerca nella lista ordinata');
  assert.equal(S.mediana([1, 2, 3, 4]), 2.5, 'con un numero pari di valori, la media dei due centrali');
  assert.deepEqual(S.moda([4, 5, 5, 6, 9]), [5]);
  assert.deepEqual(S.moda([1, 2, 3]), [], 'se ogni valore compare una volta, la moda non c è');
  assert.ok(Math.abs(S.media([4, 5, 5, 6, 9]) - 5.8) < 1e-12);
  // Il secondo esempio sulla mediana: un valore lontanissimo sposta la media, non la mediana.
  assert.equal(S.media([4000, 4000, 4000, 4000, 100000]), 23200);
  assert.equal(S.mediana([4000, 4000, 4000, 4000, 100000]), 4000);
  assert.equal(S.mediaPesata([4, 5.5], [1, 2]), 5);
  assert.equal(S.media([4, 5.5]), 4.75);
  assert.equal(S.mediaPesata([4, 5.5], [10, 5]), 4.5);
  assert.equal(S.campoVariazione([5, 5, 5, 5, 5]), 0);
  assert.equal(S.campoVariazione([1, 3, 5, 7, 9]), 8);
  assert.equal(S.campoVariazione([8, 32]), 24);
  assert.throws(() => S.media([]), /nessun valore/);
  assert.throws(() => S.mediaPesata([4, 5], [1]), /peso/);
  assert.throws(() => S.mediaPesata([4, 5], [0, 0]), /somma dei pesi/);
});

test('i conti delle figure coincidono con quelli del laboratorio di matematica', () => {
  // Due calcoli scritti in modo indipendente devono dare lo stesso numero.
  for (const v of [[6, 7, 8], [4, 8, 6, 2], [4, 5, 5, 6, 9], [1, 3, 5, 7, 9], [4000, 4000, 4000, 4000, 100000]]) {
    assert.ok(Math.abs(S.media(v) - L.mean(v).result) < 1e-12, `media di ${v}`);
    assert.equal(S.mediana(v), L.median(v).result, `mediana di ${v}`);
  }
  assert.deepEqual(S.moda([4, 5, 5, 6, 9]), L.mode([4, 5, 5, 6, 9]).result);
});

test('frequenze relative, frazioni, probabilità e coppie di dadi', () => {
  assert.deepEqual(S.frequenzeRelative([8, 6, 4, 2]), [0.4, 0.3, 0.2, 0.1]);
  assert.throws(() => S.frequenzeRelative([8, -1]), /conteggi/);
  assert.throws(() => S.frequenzeRelative([0, 0]), /senza dati/);
  assert.equal(S.frazione(2, 10), '1/5');
  assert.equal(S.frazione(4, 10), '2/5');
  assert.equal(S.frazione(12, 4), '3');
  assert.equal(S.probabilita(2, 10), 0.2);
  assert.throws(() => S.probabilita(11, 10), /casi favorevoli/);
  assert.throws(() => S.probabilita(-1, 10), /casi favorevoli/);
  assert.equal(S.contaCoppie(() => true), 36);
  assert.equal(S.contaCoppie((a, b) => a !== 6 && b !== 6), 25);
});

test('l istogramma ha le colonne attaccate e alte quanto le frequenze', () => {
  const p = F.espandi(S.istogramma(70, 200, 240, 144, [[0, 5], [5, 10], [10, 15]], [3, 7, 2], { cima: 8 }));
  const col = p.filter((q) => q.t === 'poly' && q.riempi).sort((a, b) => xMin(a) - xMin(b));
  assert.equal(col.length, 3);
  for (let i = 1; i < col.length; i++) assert.ok(Math.abs(xMax(col[i - 1]) - xMin(col[i])) < 1e-9, 'due colonne vicine devono toccarsi');
  [3, 7, 2].forEach((f, i) => assert.ok(Math.abs(altezza(col[i]) - f * 18) < 0.05, `la colonna ${i + 1} deve essere alta ${f} tacche`));
  assert.throws(() => S.istogramma(0, 100, 100, 50, [[0, 5], [6, 10]], [1, 2]), /non si toccano/);
  assert.throws(() => S.istogramma(0, 100, 100, 50, [[0, 5], [5, 10]], [1, 9], { cima: 8 }), /esce/);
});

test('il grafico a barre ha le barre separate', () => {
  const p = F.espandi(S.barre(40, 100, 120, 60, [{ valore: 8 }, { valore: 6 }, { valore: 4 }], { cima: 8, passo: 2 }));
  const b = p.filter((q) => q.t === 'poly' && q.riempi).sort((a, c) => xMin(a) - xMin(c));
  assert.equal(b.length, 3);
  for (let i = 1; i < b.length; i++) assert.ok(xMin(b[i]) - xMax(b[i - 1]) > 4, 'fra due barre ci vuole un vuoto');
  assert.throws(() => S.barre(40, 100, 120, 60, [{ valore: 8 }], { cima: 8, passo: 2, vuoto: 0 }), /separate/);
  assert.throws(() => S.barre(40, 100, 120, 60, [{ valore: 98 }], { base: 99, cima: 104, passo: 1 }), /esce/);
});

test('la torta ha fette proporzionali e deve fare l intero', () => {
  const parti = [40, 30, 20, 10];
  const p = S.torta(100, 100, 50, parti.map((v) => ({ valore: v, riempi: 'pieno' })), { totale: 100 });
  const fette = p.filter((q) => q.t === 'path');
  assert.equal(fette.length, 4);
  // L'angolo di un punto sul bordo, in senso orario da mezzogiorno.
  const angolo = (x, y) => ((Math.atan2(x - 100, 100 - y) * 180) / Math.PI + 360) % 360;
  fette.forEach((f, i) => {
    // M cx cy L x0 y0 A r r 0 grande 1 x1 y1 Z
    const n = f.d.match(/-?\d+(\.\d+)?/g).map(Number);
    const ampiezza = (angolo(n[9], n[10]) - angolo(n[2], n[3]) + 360) % 360;
    assert.ok(Math.abs(ampiezza - 3.6 * parti[i]) < 0.1, `la fetta ${i + 1} deve essere di ${3.6 * parti[i]}°, è di ${ampiezza.toFixed(1)}°`);
  });
  assert.throws(() => S.torta(0, 0, 10, [{ valore: 60, riempi: 'pieno' }, { valore: 30, riempi: 'pieno' }], { totale: 100 }), /intero/);
});

// ---------------------------------------------------------------------------
// Le figure, con i numeri delle loro lezioni
// ---------------------------------------------------------------------------

test('82: la parte che sporge sopra la media riempie esattamente i vuoti', () => {
  const p = prims('mat-media-livella');
  const sporge = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoRosso');
  const vuoti = p.filter((q) => q.t === 'poly' && q.tratteggio && !q.riempi);
  const su = sporge.reduce((s, q) => s + altezza(q), 0);
  const giu = vuoti.reduce((s, q) => s + altezza(q), 0);
  assert.ok(su > 0 && Math.abs(su - giu) < 1e-6, `sopra ${su}, sotto ${giu}: la media deve pareggiare`);
  const linea = p.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  assert.ok(Math.abs(linea.da.y - (196 - 5 * 18)) < 1e-6, 'la linea della media deve stare a 5');
  const s = scritte('mat-media-livella');
  assert.ok(s.includes('4 + 8 + 6 + 2 = 20') && s.includes('20 : 4 = 5'));
});

test('83: l istogramma della lezione, con la classe più frequente in verde', () => {
  const col = prims('mat-istogramma').filter((q) => q.t === 'poly' && q.riempi).sort((a, b) => xMin(a) - xMin(b));
  assert.deepEqual(col.map((q) => Math.round(altezza(q) / 18)), [3, 7, 2]);
  assert.equal(col[1].riempi, 'pienoVerde', 'la classe 5–10 è la più frequente');
  for (let i = 1; i < col.length; i++) assert.ok(Math.abs(xMax(col[i - 1]) - xMin(col[i])) < 1e-9, 'le colonne si toccano');
});

test('84: le barre sono lunghe quanto le percentuali e il conto dà 90', () => {
  const b = prims('mat-barre-percentuali').filter((q) => q.t === 'poly' && q.riempi).sort((a, c) => Math.min(...ys(a)) - Math.min(...ys(c)));
  assert.deepEqual(b.map((q) => Math.round((larghezza(q) / 230) * 100)), [50, 20, 30]);
  const s = scritte('mat-barre-percentuali');
  assert.ok(s.includes('300 · 30 : 100 = 90'), 'manca il conto della bici');
  assert.ok(s.includes('30% − 20% = 10'), 'manca la differenza in punti percentuali');
});

test('85: le biglie disegnate sono quelle della lezione', () => {
  const p = prims('mat-sacchetti');
  const biglie = (tinta) => p.filter((q) => q.t === 'cerchio' && q.riempi === tinta).length;
  assert.equal(biglie('grigio'), 8);
  assert.equal(biglie('rosso'), 2);
  assert.equal(biglie('verde'), 4);
  assert.equal(biglie('giallo'), 6);
  const s = scritte('mat-sacchetti');
  for (const t of ['2/10 = 1/5', '0,2 = 20%', '4/10 = 2/5', '0,4 = 40%']) assert.ok(s.includes(t), `manca « ${t} »`);
});

test('86: la tabella delle frequenze e i suoi due controlli', () => {
  const s = scritte('mat-tabella-frequenze');
  for (const t of ['8/20 = 0,4', '6/20 = 0,3', '4/20 = 0,2', '2/20 = 0,1', '40%', '30%', '20%', '10%', '20/20 = 1', '100%']) {
    assert.ok(s.includes(t), `manca « ${t} »`);
  }
  assert.ok(s.includes('8 + 6 + 4 + 2 = 20 ✓'), 'manca il primo controllo');
  assert.ok(s.includes('40% + 30% + 20% + 10% = 100% ✓'), 'manca il secondo controllo');
});

test('87: mediana, moda e media stanno dove devono', () => {
  const p = prims('mat-moda-mediana');
  const caselle = p.filter((q) => q.t === 'poly' && q.riempi && altezza(q) === 28).sort((a, b) => xMin(a) - xMin(b));
  assert.equal(caselle.length, 5);
  const lista = p.filter((q) => q.t === 'testo' && q.p.y === 34).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  assert.deepEqual(lista, [4, 5, 5, 6, 9], 'la lista deve essere ordinata');
  assert.equal(caselle.findIndex((q) => q.riempi === 'pienoVerde'), 2, 'la mediana è la casella di mezzo');
  const X = (v) => 50 + ((v - 3) / 7) * 280;
  const pallini = p.filter((q) => q.t === 'cerchio' && q.r === 6);
  assert.equal(pallini.length, 5, 'un pallino per voto');
  assert.equal(pallini.filter((q) => Math.abs(q.c.x - X(5)) < 1e-6).length, 2, 'due pallini sul 5: è la moda');
  const fulcro = p.find((q) => q.t === 'poly' && q.riempi === 'rosso');
  assert.ok(Math.abs(fulcro.punti[0].x - X(5.8)) < 1e-6, 'il triangolo della media deve stare a 5,8');
  // Ed è davvero il punto di equilibrio dei pallini.
  const momento = pallini.reduce((s, q) => s + (q.c.x - fulcro.punti[0].x), 0);
  assert.ok(Math.abs(momento) < 1e-6, 'la media è il punto in cui i pallini stanno in equilibrio');
});

test('88: la sbarra della media pesata sta davvero in equilibrio', () => {
  const p = prims('mat-media-pesata');
  const X = (v) => 50 + ((v - 3.5) / 2.5) * 280;
  const blocchi = p.filter((q) => q.t === 'poly' && (q.riempi === 'pieno' || q.riempi === 'pienoOcra'));
  assert.equal(blocchi.length, 3, 'un blocco per il compito, due per l esame');
  const fulcro = p.find((q) => q.t === 'poly' && q.riempi === 'rosso');
  assert.ok(Math.abs(fulcro.punti[0].x - X(5)) < 1e-6, 'il fulcro sta sulla media pesata, 5');
  const momento = blocchi.reduce((s, q) => s + ((xMin(q) + xMax(q)) / 2 - fulcro.punti[0].x), 0);
  assert.ok(Math.abs(momento) < 1e-6, 'i blocchi a sinistra e a destra del fulcro si bilanciano');
  const normale = p.find((q) => q.t === 'poly' && q.riempi === 'chiaro');
  assert.ok(Math.abs(normale.punti[0].x - X(4.75)) < 1e-6, 'il segno della media normale sta a 4,75');
  assert.ok(scritte('mat-media-pesata').includes('(4 · 1 + 5,5 · 2) : (1 + 2) = 15 : 3 = 5'));
});

test('89: stessa media, campo di variazione 0 e 8', () => {
  const pallini = prims('mat-campo-variazione').filter((q) => q.t === 'cerchio' && q.r === 5);
  const A = pallini.filter((q) => q.c.y < 110);
  const B = pallini.filter((q) => q.c.y > 150);
  assert.equal(A.length, 5);
  assert.equal(B.length, 5);
  assert.equal(new Set(A.map((q) => q.c.x)).size, 1, 'nel gruppo A sono tutti uguali');
  const X = (v) => 90 + v * 25;
  assert.deepEqual(B.map((q) => q.c.x).sort((a, b) => a - b), [1, 3, 5, 7, 9].map(X));
  const s = scritte('mat-campo-variazione');
  assert.ok(s.includes('5 − 5 = 0') && s.includes('9 − 1 = 8'));
});

test('90: barre e torta mostrano la stessa classe, e la torta fa 100%', () => {
  const p = prims('mat-tre-grafici');
  const s = scritte('mat-tre-grafici');
  for (const t of ['40%', '30%', '20%', '10%']) assert.ok(s.includes(t), `manca la fetta ${t}`);
  const barre = p.filter((q) => q.t === 'poly' && q.riempi && Math.max(...ys(q)) === 78).sort((a, b) => xMin(a) - xMin(b));
  assert.deepEqual(barre.map((q) => Math.round(altezza(q) / 7)), [8, 6, 4, 2]);
  assert.equal(p.filter((q) => q.t === 'path').length, 4, 'quattro fette');
});

test('91: con l asse da 99 la seconda colonna sembra cinque volte la prima', () => {
  const col = prims('mat-asse-tagliato').filter((q) => q.t === 'poly' && q.riempi === 'pieno').sort((a, b) => xMin(a) - xMin(b));
  assert.equal(col.length, 4);
  const [s0, s1, d0, d1] = col.map(altezza);
  assert.ok(Math.abs(s1 / s0 - 1.04) < 1e-3, `da 0 il rapporto è ${(s1 / s0).toFixed(3)}: deve essere 1,04, quasi uguali`);
  assert.ok(Math.abs(d1 / d0 - 5) < 1e-6, `da 99 il rapporto è ${(d1 / d0).toFixed(3)}: deve sembrare 5 volte`);
  assert.ok(Math.abs((104 - 100) / 100 - 0.04) < 1e-12, 'la crescita vera è del 4%');
});

test('92: ogni evento sta sulla scala alla sua probabilità', () => {
  const X = (v) => 40 + v * 300;
  const punti = prims('mat-scala-probabilita').filter((q) => q.t === 'cerchio' && q.c.y === 112);
  const attesi = [0, 3 / 6, 1, 8 / 20, 12 / 20].map(X).sort((a, b) => a - b);
  assert.deepEqual(punti.map((q) => q.c.x).sort((a, b) => a - b), attesi);
});

test('93: lo stesso punto rosso sta a 3/4 su tutte e tre le scale', () => {
  const rossi = prims('mat-tre-forme').filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  assert.equal(rossi.length, 3);
  const X = (v) => 130 + v * 210;
  for (const q of rossi) assert.ok(Math.abs(q.c.x - X(0.75)) < 1e-9);
  const s = scritte('mat-tre-forme');
  for (const t of ['3/4', '0,75', '75%']) assert.ok(s.includes(t), `manca « ${t} »`);
  assert.ok(s.includes('2/5 = 0,4 = 40% < 45%'));
});

test('94: le caselle verdi sono le 11 con almeno un 6', () => {
  const celle = prims('mat-evento-contrario').filter((q) => q.t === 'poly' && larghezza(q) === 21 && altezza(q) === 21);
  assert.equal(celle.length, 36);
  assert.equal(celle.filter((q) => q.riempi === 'pienoVerde').length, 11);
  assert.equal(celle.filter((q) => q.riempi === 'pieno').length, 25);
  assert.ok(scritte('mat-evento-contrario').includes('P = 1 − 25/36 = 11/36'));
});

test('95: l albero ha 12 percorsi e il percorso rosso vale 1/12', () => {
  const p = prims('mat-albero');
  const foglie = p.filter((q) => q.t === 'testo' && /^[1-6]$/.test(q.testo));
  assert.equal(foglie.length, 12, '2 × 6 = 12 foglie');
  const rami = p.filter((q) => q.t === 'linea');
  assert.equal(rami.length, 2 + 12, 'due rami per la moneta, dodici per il dado');
  const rossi = rami.filter((q) => q.tinta === 'rosso');
  assert.equal(rossi.length, 2, 'il percorso testa-6 è fatto di due rami');
  const sei = foglie.find((q) => q.testo === '6' && q.tinta === 'rosso');
  assert.ok(sei && Math.abs(rossi[1].a.y - sei.p.y) < 1e-9, 'il ramo rosso finisce sul 6');
  const s = scritte('mat-albero');
  assert.ok(s.includes('1/2 · 1/6 = 1/12'));
  assert.ok(s.includes('2 × 6 = 12'));
});

test('tutte le quattordici figure di statistica e probabilità esistono', () => {
  const attese = [
    'mat-media-livella', 'mat-istogramma', 'mat-barre-percentuali', 'mat-sacchetti', 'mat-tabella-frequenze',
    'mat-moda-mediana', 'mat-media-pesata', 'mat-campo-variazione', 'mat-tre-grafici', 'mat-asse-tagliato',
    'mat-scala-probabilita', 'mat-tre-forme', 'mat-evento-contrario', 'mat-albero',
  ];
  for (const n of attese) assert.ok(F.figura(n), `manca ${n}`);
  assert.equal(attese.length, 14, 'quattordici lezioni, quattordici figure');
});
