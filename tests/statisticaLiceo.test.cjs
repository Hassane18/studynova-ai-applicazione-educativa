// I controlli del capitolo « Statistica descrittiva » (liceo, 1º anno).
//
// Primo: gli attrezzi (statisticaLiceo.ts), rifatti per un'altra strada:
// la varianza con la formula scritta qui, la tabella di frequenze scritta dato
// per dato, gli spostamenti e gli allungamenti provati su molti dati.
// Secondo: ogni figura, riletta dal disegno (la scala dalle tacche numerate,
// i pallini, le linee della media e della mediana, la fascia verde, le
// celle della tabella, le colonne).
// Terzo e quarto: le parole e le scritte nelle quattro lingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const S = require(path.join(dir, 'geometry', 'statisticaLiceo.js'));
const FS = require(path.join(dir, 'geometry', 'figureStatisticaLiceo.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-sta-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;

// I conti scritti qui, senza passare dagli attrezzi.
const somma = (v) => v.reduce((s, x) => s + x, 0);
const mediaQui = (v) => somma(v) / v.length;
const varianzaQui = (v) => { const m = mediaQui(v); return somma(v.map((x) => (x - m) ** 2)) / v.length; };
const medianaQui = (v) => { const o = [...v].sort((a, b) => a - b); const k = o.length; return k % 2 ? o[(k - 1) / 2] : (o[k / 2 - 1] + o[k / 2]) / 2; };
const ordina = (v) => [...v].sort((a, b) => a - b);

// Un generatore di numeri sempre uguale, per ripetere le prove.
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('varianza e deviazione standard: l’esempio classico 2, 4, 4, 4, 5, 5, 7, 9 ha media 5, varianza 4, σ = 2', () => {
  const v = [2, 4, 4, 4, 5, 5, 7, 9];
  assert.deepEqual(S.scarti(v), [-3, -1, -1, -1, 0, 0, 2, 4]);
  assert.equal(S.varianza(v), 4);
  assert.equal(S.deviazioneStandard(v), 2);
  assert.equal(S.varianzaScorciatoia(v), 4);
  assert.equal(S.varianzaCampione(v), 32 / 7);
  assert.equal(S.varianza([7]), 0);
  assert.throws(() => S.varianza([]));
  assert.throws(() => S.varianzaCampione([7]));
});

test('varianza: sui dati a caso coincide con la formula scritta qui, con la scorciatoia e con n − 1', () => {
  const r = casuale(7);
  for (let prova = 0; prova < 300; prova++) {
    const n = 1 + Math.floor(r() * 12);
    const v = Array.from({ length: n }, () => Math.round(r() * 200 - 100) / 4);
    assert.ok(vicino(somma(S.scarti(v)), 0, 1e-9), 'gli scarti sommano a zero');
    assert.ok(vicino(S.varianza(v), varianzaQui(v), 1e-9));
    assert.ok(vicino(S.varianzaScorciatoia(v), varianzaQui(v), 1e-7));
    assert.ok(vicino(S.deviazioneStandard(v) ** 2, varianzaQui(v), 1e-9));
    assert.ok(S.deviazioneStandard(v) >= 0);
    if (n >= 2) assert.ok(vicino(S.varianzaCampione(v), (varianzaQui(v) * n) / (n - 1), 1e-9));
  }
});

test('tabella di frequenze: media, varianza e mediana come i dati scritti uno per uno', () => {
  const r = casuale(11);
  for (let prova = 0; prova < 200; prova++) {
    const k = 1 + Math.floor(r() * 6);
    const x = [];
    while (x.length < k) { const c = Math.floor(r() * 20) - 5; if (!x.includes(c)) x.push(c); }
    const f = x.map(() => Math.floor(r() * 5));
    if (somma(f) === 0) f[0] = 1;
    const dati = [];
    x.forEach((v, i) => { for (let j = 0; j < f[i]; j++) dati.push(v); });
    assert.deepEqual(ordina(S.espandi(x, f)), ordina(dati));
    assert.ok(vicino(S.mediaFrequenze(x, f), mediaQui(dati), 1e-9));
    assert.ok(vicino(S.varianzaFrequenze(x, f), varianzaQui(dati), 1e-9));
    assert.equal(S.medianaFrequenze(x, f), medianaQui(dati));
  }
  assert.throws(() => S.espandi([1, 2], [1]), 'una frequenza manca');
  assert.throws(() => S.espandi([1, 2], [1, -1]), 'frequenza negativa');
  assert.throws(() => S.espandi([1, 2], [1, 0.5]), 'frequenza non intera');
  assert.throws(() => S.espandi([1, 1], [1, 1]), 'valore ripetuto');
  assert.throws(() => S.espandi([1, 2], [0, 0]), 'nessun dato');
});

test('spostare e allungare i dati: la media diventa a · media + b, la σ diventa |a| · σ', () => {
  const r = casuale(3);
  for (let prova = 0; prova < 200; prova++) {
    const v = Array.from({ length: 2 + Math.floor(r() * 9) }, () => Math.round(r() * 100));
    const a = Math.round(r() * 8 - 4);
    const b = Math.round(r() * 40 - 20);
    const w = S.trasforma(v, a, b);
    assert.ok(vicino(mediaQui(w), a * mediaQui(v) + b, 1e-9));
    assert.ok(vicino(Math.sqrt(varianzaQui(w)), Math.abs(a) * Math.sqrt(varianzaQui(v)), 1e-9));
  }
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette dal disegno
// ---------------------------------------------------------------------------

// La scala di una retta, letta dalle tacche numerate: le scritte che sono
// solo un numero, 22 unità sotto l'asse.
function scala(nome, yAsse) {
  const n = testi(nome).filter((q) => /^\d+$/.test(q.testo) && !q.chiave && vicino(q.p.y, yAsse + 22, 0.01));
  assert.ok(n.length >= 2, `${nome}: tacche numerate sull’asse ${yAsse}`);
  const [a, b] = [n[0], n[n.length - 1]];
  const k = (Number(b.testo) - Number(a.testo)) / (b.p.x - a.p.x);
  // Ogni tacca numerata deve stare dove dice il suo numero.
  for (const q of n) assert.ok(vicino(Number(a.testo) + (q.p.x - a.p.x) * k, Number(q.testo), 1e-6), `${nome}: tacca ${q.testo}`);
  return (x) => Number(a.testo) + (x - a.p.x) * k;
}
// Gli assi: le linee orizzontali lunghe, nere.
const assi = (nome) => prims(nome).filter((q) => q.t === 'linea' && q.tinta === 'base' && vicino(q.da.y, q.a.y) && Math.abs(q.a.x - q.da.x) > 200).map((q) => q.da.y);
const pallini = (nome) => grezze(nome).filter((q) => q.t === 'cerchio');
const verticali = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && q.tinta === tinta && q.tratteggio && vicino(q.da.x, q.a.x));
const arrot = (v) => Math.round(v * 1e6) / 1e6;

// I valori di una pila di pallini: ogni pallino sopra l'asse vale il numero
// sotto di lui; nella stessa colonna, i pallini stanno uno sopra l'altro.
function valoriDeiPallini(nome, yAsse, lettore, tra = -Infinity) {
  const p = pallini(nome).filter((c) => c.c.y < yAsse && c.c.y > tra);
  const colonne = new Map();
  for (const c of p) {
    const v = arrot(lettore(c.c.x));
    assert.ok(Number.isInteger(v), `${nome}: un pallino fuori da una tacca (${v})`);
    if (!colonne.has(v)) colonne.set(v, []);
    colonne.get(v).push(c.c.y);
  }
  for (const [v, ys] of colonne) {
    const o = ys.sort((a, b) => b - a);
    assert.ok(o[0] + 6 < yAsse, `${nome}: il pallino di ${v} tocca l’asse`);
    for (let i = 1; i < o.length; i++) assert.ok(o[i - 1] - o[i] >= 12 + 1, `${nome}: due pallini di ${v} si toccano`);
  }
  return ordina(p.map((c) => arrot(lettore(c.c.x))));
}

test('stessa media, dispersione diversa: i pallini sono i dati, la linea rossa è la media, la fascia verde va da media − σ a media + σ', () => {
  const nome = 'mat-sta-varianza';
  const ys = ordina([...new Set(assi(nome))]);
  assert.equal(ys.length, FS.GRUPPI.length);
  const rosse = verticali(nome, 'rosso');
  const verdi = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'verde' && vicino(q.da.y, q.a.y));
  const ts = testi(nome);
  ys.forEach((y, i) => {
    const g = FS.GRUPPI[i];
    const X = scala(nome, y);
    const v = valoriDeiPallini(nome, y, X, i === 0 ? -Infinity : ys[i - 1] + 30);
    assert.deepEqual(v, ordina(g.valori), `riga ${g.nome}`);
    const m = mediaQui(v);
    const s = Math.sqrt(varianzaQui(v));
    const rossa = rosse.find((l) => vicino(Math.max(l.da.y, l.a.y), y));
    assert.ok(rossa, `riga ${g.nome}: la linea della media arriva all’asse`);
    assert.ok(vicino(X(rossa.da.x), m, 1e-6), `riga ${g.nome}: media ${m}`);
    const verde = verdi.find((l) => l.da.y > y && l.da.y < y + 16);
    assert.ok(verde, `riga ${g.nome}: la fascia verde sotto l’asse`);
    assert.ok(vicino(X(Math.min(verde.da.x, verde.a.x)), m - s, 1e-6) && vicino(X(Math.max(verde.da.x, verde.a.x)), m + s, 1e-6), `riga ${g.nome}: fascia da ${m - s} a ${m + s}`);
    assert.ok(ts.some((q) => q.testo === `σ = ${s}` && q.p.y < y && q.p.y > y - 60), `riga ${g.nome}: σ = ${s}`);
    assert.ok(ts.some((q) => q.testo === g.nome && q.p.y < y && q.p.y > y - 40), `riga ${g.nome}: il nome`);
  });
  // Stessa media, σ diverse: è quello che la figura deve mostrare.
  const medie = FS.GRUPPI.map((g) => mediaQui(g.valori));
  const sigma = FS.GRUPPI.map((g) => Math.sqrt(varianzaQui(g.valori)));
  assert.equal(new Set(medie).size, 1);
  assert.equal(new Set(sigma).size, FS.GRUPPI.length);
  assert.deepEqual(A.numeriIn(DICT.it['mat.sta.media5'], 'it'), [medie[0]]);
  assert.ok(ts.some((q) => q.chiave === 'mat.sta.media5'));
});

test('tabella di frequenze: ogni cella è il conto della sua riga, i totali sono le somme, le colonne sono alte come le frequenze', () => {
  const nome = 'mat-sta-frequenze';
  const { x, f } = FS.TABELLA;
  const ts = testi(nome);
  const cella = (j, y) => {
    const q = ts.filter((t) => vicino(t.p.x, FS.X_COLONNE[j], 0.01) && vicino(t.p.y, y, 0.01));
    assert.equal(q.length, 1, `colonna ${j}, riga ${y}`);
    return q[0].testo;
  };
  const n = somma(f);
  const m = somma(x.map((k, i) => k * f[i])) / n;
  assert.equal(cella(3, FS.Y_INTESTAZIONE), `(x − ${m})² · f`);
  x.forEach((k, i) => {
    const y = FS.Y_RIGHE_TAB[i];
    assert.equal(Number(cella(0, y)), k);
    assert.equal(Number(cella(1, y)), f[i]);
    assert.equal(Number(cella(2, y)), Number(cella(0, y)) * Number(cella(1, y)));
    assert.equal(Number(cella(3, y)), (Number(cella(0, y)) - m) ** 2 * Number(cella(1, y)));
  });
  const colonna = (j) => FS.Y_RIGHE_TAB.map((y) => Number(cella(j, y)));
  assert.equal(cella(0, FS.Y_TOTALE), 'Σ');
  for (const j of [1, 2, 3]) assert.equal(Number(cella(j, FS.Y_TOTALE)), somma(colonna(j)));
  // Le righe della tabella: ogni riga di dati sta fra due righe disegnate.
  const orizzontali = grezze(nome).filter((q) => q.t === 'linea' && vicino(q.da.y, q.a.y) && q.da.x < 20).map((q) => q.da.y);
  const tutte = ordina([FS.Y_INTESTAZIONE, ...FS.Y_RIGHE_TAB, FS.Y_TOTALE]);
  for (let i = 0; i + 1 < tutte.length; i++) assert.ok(orizzontali.some((y) => y > tutte[i] && y < tutte[i + 1]), `riga fra ${tutte[i]} e ${tutte[i + 1]}`);
  // Le colonne: alte come la frequenza, una per valore, da sinistra a destra.
  const barre = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'pieno').map((q) => {
    const xs = q.punti.map((p) => p.x); const ys = q.punti.map((p) => p.y);
    return { c: (Math.min(...xs) + Math.max(...xs)) / 2, h: Math.max(...ys) - Math.min(...ys), base: Math.max(...ys) };
  }).sort((a, b) => a.c - b.c);
  assert.equal(barre.length, x.length);
  const u = barre[0].h / f[0];
  barre.forEach((b, i) => {
    assert.ok(vicino(b.h, f[i] * u, 1e-6), `colonna di ${x[i]}`);
    assert.ok(vicino(b.base, FS.BARRE.yBase));
    const sotto = ts.find((t) => vicino(t.p.x, b.c, 0.01) && t.p.y > b.base);
    assert.equal(Number(sotto.testo), x[i]);
  });
  // Il triangolo rosso sotto la colonna della media.
  const tri = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'rosso');
  assert.equal(tri.length, 1);
  const punta = tri[0].punti.reduce((a, b) => (b.y < a.y ? b : a));
  const passo = barre[1].c - barre[0].c;
  assert.ok(vicino(x[0] + (punta.x - barre[0].c) / passo, m, 1e-6));
  // Le formule sotto: gli stessi numeri della tabella.
  const v = somma(colonna(3)) / n;
  assert.deepEqual(A.numeriIn(DICT.it['mat.sta.mediaTab'], 'it'), [somma(colonna(2)), n, m]);
  assert.deepEqual(A.numeriIn(DICT.it['mat.sta.varianzaTab'], 'it'), [somma(colonna(3)), n, v, Math.sqrt(v)]);
});

test('lo stipendio alto: i pallini sono gli stipendi, la linea verde è la mediana, la rossa è la media, più a destra', () => {
  const nome = 'mat-sta-scegliere';
  const y = FS.SCALA_STIPENDI.y;
  const X = scala(nome, y);
  const v = valoriDeiPallini(nome, y, X);
  assert.deepEqual(v, ordina(FS.STIPENDI));
  const rossi = pallini(nome).filter((c) => c.riempi === 'rosso').map((c) => arrot(X(c.c.x)));
  assert.deepEqual(rossi, [Math.max(...v)], 'solo lo stipendio più alto è rosso');
  const [verde] = verticali(nome, 'verde');
  const [rossa] = verticali(nome, 'rosso');
  assert.ok(vicino(X(verde.da.x), medianaQui(v), 1e-6));
  assert.ok(vicino(X(rossa.da.x), mediaQui(v), 1e-6));
  assert.ok(mediaQui(v) > medianaQui(v), 'il dato alto tira la media a destra della mediana');
  // Senza lo stipendio alto, media e mediana quasi coincidono.
  const senza = v.slice(0, -1);
  assert.ok(Math.abs(mediaQui(senza) - medianaQui(senza)) < 0.5);
  assert.deepEqual(A.numeriIn(DICT.it['mat.sta.mediana5'], 'it'), [medianaQui(v)]);
  assert.deepEqual(A.numeriIn(DICT.it['mat.sta.media7'], 'it'), [mediaQui(v)]);
  const ts = testi(nome);
  const tM = ts.find((q) => q.chiave === 'mat.sta.media7');
  const tMe = ts.find((q) => q.chiave === 'mat.sta.mediana5');
  assert.ok(tM.ancora === 'inizio' && tM.p.x > rossa.da.x, 'la scritta della media sta a destra della sua linea');
  assert.ok(tMe.ancora === 'fine' && tMe.p.x < verde.da.x, 'la scritta della mediana sta a sinistra della sua linea');
});

test('esercizi: i pallini sono i dati dell’esercizio, la tabella dice x e f', () => {
  const y = assi('es-mat-sta-punti')[0];
  const v = valoriDeiPallini('es-mat-sta-punti', y, scala('es-mat-sta-punti', y));
  assert.deepEqual(v, ordina(FS.PUNTI_ESERCIZIO));
  // Le risposte delle lezioni: media 5, varianza 4, σ = 2.
  assert.deepEqual([mediaQui(v), varianzaQui(v), Math.sqrt(varianzaQui(v))], [5, 4, 2]);
  const ts = testi('es-mat-sta-tabella');
  const riga = (y) => ts.filter((q) => vicino(q.p.y, y) && /^\d+$/.test(q.testo)).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  assert.ok(ts.some((q) => q.testo === 'x' && vicino(q.p.y, 30)) && ts.some((q) => q.testo === 'f' && vicino(q.p.y, 70)));
  const x = riga(30);
  const f = riga(70);
  assert.deepEqual(x, FS.TABELLA_ESERCIZIO.x);
  assert.deepEqual(f, FS.TABELLA_ESERCIZIO.f);
  // Le risposte delle lezioni: 10 dati, media 2,4, moda 3, mediana 2,5.
  const dati = S.espandi(x, f);
  assert.equal(dati.length, 10);
  assert.ok(vicino(mediaQui(dati), 2.4, 1e-9));
  assert.equal(x[f.indexOf(Math.max(...f))], 3);
  assert.equal(medianaQui(dati), 2.5);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole delle figure esistono in tutte e quattro le lingue, con gli stessi numeri', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of grezze(nome)) if (q.chiave) chiavi.add(q.chiave);
    const d = F.figura(nome).didascaliaChiave;
    if (d) chiavi.add(d);
  }
  assert.equal(chiavi.size, 9);
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k], `${k} (${lang})`);
  for (const k of Object.keys(DICT.it).filter((x) => x.startsWith('mat.sta.'))) {
    assert.ok(chiavi.has(k), `${k} non è usata`);
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang})`);
  }
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca un contorno, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['es-mat-sta-punti', 'es-mat-sta-tabella', 'mat-sta-frequenze', 'mat-sta-scegliere', 'mat-sta-varianza']);
});
