// I controlli delle figure di musica.
//
// Una figura di musica sbagliata insegna una cosa falsa con l'autorità della
// notazione: un La scritto dove la chiave di violino mette un Sol, una battuta
// di 4/4 che dura cinque tempi, una quinta contata con quattro note, un
// accordo minore con la terza maggiore. Qui si controllano quattro cose.
// Primo: i conti degli attrezzi (musica.ts), che nomi, gradini, semitoni,
// intervalli, scale e durate vengano giusti e che le richieste impossibili
// siano rifiutate. Secondo: ogni figura rispetta la sua lezione e i dati
// (DATI in figureMusica.ts), contati sul disegno con mezzi del test: le teste
// delle note si leggono dai tracciati, le righe del rigo pure. Terzo: le
// parole delle quattro lingue dicono gli stessi numeri e gli stessi nomi di
// nota. Quarto: nessuna scritta tocca un'altra scritta o un contorno, in
// nessuna lingua, e nessuna sta su un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const M = require(path.join(dir, 'geometry', 'musica.js'));
const ST = require(path.join(dir, 'geometry', 'storia.js'));
const FM = require(path.join(dir, 'geometry', 'figureMusica.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI } = FM;
const NOMI = F.nomiFigure().filter((n) => n.startsWith('mus-'));
const prims = (nome) => F.espandi(F.figura(nome).prims);
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const nt = M.nota;
const vicino = (a, b, tol = 0.15) => Math.abs(a - b) <= tol;

// Le ellissi dei tracciati: « M x y A rx ry rotazione 1 verso x2 y2 A … ».
// Il centro sta a metà fra il punto di partenza e quello d'arrivo del primo
// arco; verso 1 è il buco di una testa vuota.
function ellissi(d) {
  return [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)A([\d.]+) ([\d.]+) (-?[\d.]+) 1 ([01]) (-?[\d.]+) (-?[\d.]+)A/g)].map((m) => ({
    cx: (Number(m[1]) + Number(m[7])) / 2,
    cy: (Number(m[2]) + Number(m[8])) / 2,
    rx: Number(m[3]),
    ry: Number(m[4]),
    rot: Number(m[5]),
    buco: m[6] === '1',
  }));
}
// Le teste delle note di una figura: il contorno esterno di ogni ovale, con
// il suo tipo (intera, vuota, piena) e la sua tinta.
function teste(nome, tinta) {
  const out = [];
  for (const q of prims(nome)) {
    if (q.t !== 'path' || !q.riempi || (tinta && q.riempi !== tinta)) continue;
    const e = ellissi(q.d);
    for (const t of e.filter((x) => !x.buco)) {
      const buco = e.find((b) => b.buco && vicino(b.cx, t.cx, 0.02) && vicino(b.cy, t.cy, 0.02));
      out.push({ ...t, tinta: q.riempi, tipo: !buco ? 'piena' : t.rot === 0 ? 'intera' : 'vuota' });
    }
  }
  return out;
}
// Le righe orizzontali « M x0 y H x1 » dei tracciati: le righe dei righi.
const righe = (nome) => prims(nome)
  .filter((q) => q.t === 'path' && q.bordo && !q.riempi)
  .flatMap((q) => [...q.d.matchAll(/M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)/g)].map((m) => ({ x0: Number(m[1]), y: Number(m[2]), x1: Number(m[3]) })));
// Le cinque righe del rigo che passa sotto il punto x, dal basso in alto.
function rigoSotto(nome, x, yVicino) {
  const r = righe(nome).filter((l) => l.x0 <= x && x <= l.x1 && Math.abs(l.y - yVicino) < 48).sort((a, b) => b.y - a.y);
  assert.ok(r.length >= 5, `${nome}: un rigo sotto ${x}`);
  // Le cinque righe sono a distanza costante: si prende il gruppo giusto.
  for (let i = 0; i + 4 < r.length; i++) {
    const g = r.slice(i, i + 5);
    const passi = g.slice(1).map((l, j) => g[j].y - l.y);
    if (passi.every((s) => vicino(s, passi[0], 0.11))) return g.map((l) => l.y);
  }
  throw new Error(`${nome}: nessun rigo di cinque righe sotto ${x}`);
}
// La posizione di una testa su un rigo: 0 = prima riga, 1 = primo spazio …
const posizioneSu = (rigo, y) => Math.round((2 * (rigo[0] - y)) / (rigo[0] - rigo[1]));
// I rettangoli « M x y H x2 V y2 H x Z » dei tracciati pieni: travi e tasti.
const rettangoli = (q) => [...q.d.matchAll(/M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)V(-?[\d.]+)H/g)].map((m) => ({ x0: Number(m[1]), y0: Number(m[2]), x1: Number(m[3]), y1: Number(m[4]) }));
// Gli archetti « M x1 y Q cx cy x2 y » di una tinta.
const archetti = (nome, tinta) => prims(nome)
  .filter((q) => q.t === 'path' && q.bordo === tinta && !q.riempi)
  .flatMap((q) => [...q.d.matchAll(/M(-?[\d.]+) (-?[\d.]+)Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ x1: Number(m[1]), x2: Number(m[5]), y: Number(m[2]) })));
const cerchi = (nome, tinta) => prims(nome).filter((q) => q.t === 'cerchio' && q.riempi === tinta);
const conChiave = (nome, k) => testi(nome).filter((q) => q.chiave === k);
// Le fasce di una linea del tempo: rettangoli pieni di quattro punti.
const fasce = (nome, tinta) => prims(nome)
  .filter((q) => q.t === 'poly' && q.punti.length === 4 && q.riempi === tinta)
  .map((q) => ({ x0: Math.min(...q.punti.map((v) => v.x)), x1: Math.max(...q.punti.map((v) => v.x)), y: (Math.min(...q.punti.map((v) => v.y)) + Math.max(...q.punti.map((v) => v.y))) / 2, alto: Math.max(...q.punti.map((v) => v.y)) - Math.min(...q.punti.map((v) => v.y)), spessore: q.spessore }));

test('ci sono le diciassette figure, una per lezione, con il nome della lezione', () => {
  const attese = [
    'mus-suono', 'mus-pentagramma', 'mus-note', 'mus-figure', 'mus-battute', 'mus-alterazioni', 'mus-ritmo', 'mus-scala-maggiore',
    'mus-intervalli', 'mus-accordi', 'mus-dinamica', 'mus-famiglie', 'mus-classificazione', 'mus-voce', 'mus-medioevo-rinascimento',
    'mus-barocco-classicismo', 'mus-romanticismo-novecento',
  ];
  assert.deepEqual([...NOMI].sort(), [...attese].sort());
});

test('i dati delle figure sono quelli delle lezioni e delle fonti', () => {
  assert.deepEqual(DATI.figure, { semibreve: 4, minima: 2, semiminima: 1, croma: 0.5, semicroma: 0.25 });
  assert.equal(DATI.minimaConPunto, 3);
  assert.deepEqual(DATI.bpm, { ninnaNanna: 60, marcia: 120 });
  assert.deepEqual(DATI.voci, {
    soprano: ['C4', 'C6'], mezzosoprano: ['A3', 'A5'], contralto: ['F3', 'F5'], tenore: ['C3', 'C5'], baritono: ['A2', 'A4'], basso: ['E2', 'E4'],
  });
  assert.deepEqual(DATI.compositori, {
    monteverdi: [1567, 1643], vivaldi: [1678, 1741], bach: [1685, 1750], handel: [1685, 1759], haydn: [1732, 1809], mozart: [1756, 1791],
    beethoven: [1770, 1827], chopin: [1810, 1849], schumann: [1810, 1856], liszt: [1811, 1886], verdi: [1813, 1901], wagner: [1813, 1883],
    debussy: [1862, 1918], schonberg: [1874, 1951], stravinskij: [1882, 1971],
  });
  assert.deepEqual(DATI.barocco, [1600, 1750]);
  assert.deepEqual(DATI.classicismo, [1750, 1820]);
  assert.equal(DATI.orfeo, 1607);
  // Le durate dei dati sono proprio quelle che l'attrezzo calcola.
  for (const v of M.VALORI) assert.equal(M.quarti(v), DATI.figure[v]);
  assert.equal(M.quarti('minima', true), DATI.minimaConPunto);
});

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('una nota si scrive con lettera, alterazione e ottava, e il resto si ricava', () => {
  assert.deepEqual(nt('C4'), { lettera: 'C', ottava: 4, alterazione: 0 });
  assert.deepEqual(nt('F#4'), { lettera: 'F', ottava: 4, alterazione: 1 });
  assert.deepEqual(nt('Bb3'), { lettera: 'B', ottava: 3, alterazione: -1 });
  for (const s of ['C4', 'F#4', 'Bb3', 'E2', 'C6']) assert.equal(M.scritta(nt(s)), s);
  for (const s of ['H4', 'C#', 'c4', 'C10', 'Cx4', '']) assert.throws(() => nt(s), /si scrive come/);
  // Il Do centrale è il tasto 60; il La sopra, 69; Do diesis e Re bemolle
  // sono lo stesso tasto.
  assert.equal(M.semitono(nt('C4')), 60);
  assert.equal(M.semitono(nt('A4')), 69);
  assert.equal(M.semitono(nt('B3')), 59);
  assert.equal(M.semitono(nt('C#4')), M.semitono(nt('Db4')));
  assert.equal(M.gradino(nt('C#4')), M.gradino(nt('C4')));
  // Fra Mi e Fa e fra Si e Do c'è un semitono solo; altrove due.
  assert.deepEqual(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'].map((s, i, a) => (i ? M.semitoniFra(nt(a[i - 1]), nt(s)) : 0)), [0, 2, 2, 1, 2, 2, 2]);
  assert.equal(M.semitoniFra(nt('B4'), nt('C5')), 1);
});

test('la chiave dà il nome alle righe: Sol sulla seconda in violino, Fa sulla quarta in basso', () => {
  assert.equal(M.posizione(nt('E4'), 'violino'), 0);
  assert.equal(M.posizione(nt('G4'), 'violino'), 2);
  assert.equal(M.posizione(nt('F3'), 'basso'), 6);
  assert.deepEqual(M.rigaOSpazio(2), { tipo: 'riga', numero: 2 });
  assert.deepEqual(M.rigaOSpazio(6), { tipo: 'riga', numero: 4 });
  assert.deepEqual(M.rigaOSpazio(3), { tipo: 'spazio', numero: 2 });
  assert.deepEqual(M.rigaOSpazio(8), { tipo: 'riga', numero: 5 });
  assert.equal(M.rigaOSpazio(9), null);
  assert.equal(M.rigaOSpazio(-1), null);
  // Il secondo spazio: La in chiave di violino, Do in chiave di basso.
  assert.deepEqual(M.notaIn(3, 'violino'), nt('A4'));
  assert.deepEqual(M.notaIn(3, 'basso'), nt('C3'));
  for (let pos = -4; pos <= 12; pos++) for (const k of ['violino', 'basso']) assert.equal(M.posizione(M.notaIn(pos, k), k), pos);
  // Il Do centrale ha bisogno di un taglio sotto il violino e sopra il basso.
  assert.deepEqual(M.tagli(M.posizione(nt('C4'), 'violino')), [-2]);
  assert.deepEqual(M.tagli(M.posizione(nt('C4'), 'basso')), [10]);
  assert.deepEqual(M.tagli(M.posizione(nt('D4'), 'violino')), []);
  assert.deepEqual(M.tagli(M.posizione(nt('A3'), 'violino')), [-2, -4]);
  assert.deepEqual(M.tagli(M.posizione(nt('A5'), 'violino')), [10]);
});

test('l’intervallo conta i nomi delle note, estremi compresi', () => {
  assert.equal(M.intervallo(nt('C4'), nt('G4')), 5);
  assert.equal(M.passi(nt('C4'), nt('G4')), 4);
  assert.equal(M.intervallo(nt('C4'), nt('C4')), 1);
  assert.equal(M.intervallo(nt('C4'), nt('D4')), 2);
  assert.equal(M.intervallo(nt('C4'), nt('C5')), 8);
  assert.equal(M.intervallo(nt('G4'), nt('C4')), 5);
  // Un'alterazione non cambia il numero dell'intervallo.
  assert.equal(M.intervallo(nt('C4'), nt('Eb4')), 3);
  assert.equal(M.nomeIntervallo(5), 'mus.quinta');
  assert.equal(M.nomeIntervallo(1), 'mus.unisono');
  assert.equal(M.nomeIntervallo(8), 'mus.ottava');
  for (const k of [0, 9, 2.5]) assert.throws(() => M.nomeIntervallo(k), /da 1 a 8/);
});

test('la scala maggiore segue la ricetta: tono, tono, semitono, tono, tono, tono, semitono', () => {
  const doM = M.scalaMaggiore(nt('C4'));
  assert.deepEqual(doM.map(M.scritta), ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']);
  assert.deepEqual(M.distanze(doM), [2, 2, 1, 2, 2, 2, 1]);
  // Da un'altra nota servono i tasti neri: il Fa diesis per il Sol, il Si
  // bemolle per il Fa. I semitoni restano fra 3º e 4º e fra 7º e 8º grado.
  assert.deepEqual(M.scalaMaggiore(nt('G4')).map(M.scritta), ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5']);
  assert.deepEqual(M.scalaMaggiore(nt('F4')).map(M.scritta), ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5']);
  for (const t of ['C4', 'G4', 'F4', 'D4', 'Bb3', 'E4']) assert.deepEqual(M.distanze(M.scalaMaggiore(nt(t))), [...M.RICETTA_MAGGIORE]);
  // Il Sol diesis maggiore chiederebbe un Fa doppio diesis.
  assert.throws(() => M.scalaMaggiore(nt('G#4')), /doppia/);
});

test('la triade: la terza decide, 4 semitoni maggiore e 3 minore', () => {
  assert.deepEqual(M.triade(nt('C4'), 'maggiore').map(M.scritta), ['C4', 'E4', 'G4']);
  assert.deepEqual(M.triade(nt('A4'), 'minore').map(M.scritta), ['A4', 'C5', 'E5']);
  assert.deepEqual(M.triade(nt('C4'), 'minore').map(M.scritta), ['C4', 'Eb4', 'G4']);
  assert.equal(M.tipoDiTriade([nt('A4'), nt('C5'), nt('E5')]), 'minore');
  assert.equal(M.tipoDiTriade([nt('C4'), nt('E4'), nt('G4')]), 'maggiore');
  assert.throws(() => M.tipoDiTriade([nt('C4'), nt('E4'), nt('A4')]), /non è una triade/);
  assert.throws(() => M.tipoDiTriade([nt('C4'), nt('E4')]), /tre note/);
});

test('le durate dimezzano, il punto aggiunge la metà, e una battuta fa la somma giusta', () => {
  assert.deepEqual(M.VALORI.map((v) => M.quarti(v)), [4, 2, 1, 0.5, 0.25]);
  for (let i = 1; i < M.VALORI.length; i++) assert.equal(M.quarti(M.VALORI[i]) * 2, M.quarti(M.VALORI[i - 1]));
  assert.equal(M.quarti('minima', true), 3);
  assert.deepEqual(M.battuta([{ v: 'minima' }, { v: 'semiminima' }, { v: 'semiminima' }], [4, 4]), [0, 2, 3]);
  assert.deepEqual(M.battuta([{ v: 'minima', punto: true }], [3, 4]), [0]);
  assert.throws(() => M.battuta([{ v: 'minima' }, { v: 'minima' }, { v: 'semiminima' }], [4, 4]), /dura 4 tempi, non 5/);
  assert.throws(() => M.battuta([{ v: 'minima' }], [3, 4]), /dura 3 tempi, non 2/);
  assert.throws(() => M.battuta([{ v: 'croma' }], [6, 8]), /in quarti/);
  assert.equal(M.secondi(4, 60), 4);
  assert.equal(M.secondi(4, 120), 2);
  assert.throws(() => M.secondi(4, 0), /più di zero/);
});

test('la tastiera: niente tasto nero fra Mi e Fa e fra Si e Do', () => {
  const k = M.tastiera(0, 0, 10, 50, nt('C4'), nt('C5'));
  assert.equal(k.tasti.filter((t) => !t.nero).length, 8);
  assert.equal(k.tasti.filter((t) => t.nero).length, 5);
  for (const t of k.tasti.filter((x) => x.nero)) assert.ok(!['E', 'B'].includes(t.nota.lettera), M.scritta(t.nota));
  assert.equal(k.tasto(nt('Db4')), k.tasto(nt('C#4')));
  assert.equal(k.tasto(nt('C#4')).cx, k.tasto(nt('C4')).x1);
  // Dodici tasti in un'ottava: sette bianchi e cinque neri.
  assert.equal(M.tastiera(0, 0, 10, 50, nt('C4'), nt('B4')).tasti.length, 12);
  assert.throws(() => M.tastiera(0, 0, 10, 50, nt('C#4'), nt('C5')), /tasto bianco/);
  assert.throws(() => M.tastiera(0, 0, 10, 50, nt('C5'), nt('C4')), /dal grave all’acuto/);
  assert.throws(() => k.tasto(nt('D5')), /non sta su questa tastiera/);
});

test('una sinusoide ha quattro curve per ogni vibrazione e segue il seno', () => {
  const d = M.sinusoide(0, 100, 50, 10, 2);
  assert.equal((d.match(/C/g) ?? []).length, 8);
  // I punti a ogni quarto: asse, cresta, asse, valle (in SVG la cresta sta più in alto).
  const fine = [...d.matchAll(/C[^C]* (-?[\d.]+) (-?[\d.]+)(?=C|$)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(fine.slice(0, 4), [[12.5, 40], [25, 50], [37.5, 60], [50, 50]]);
  // Non solo i punti di arrivo: ogni curva, a metà, sta sul seno vero (a meno
  // di un centesimo dell'ampiezza).
  let da = { x: 0, y: 50 };
  for (const m of d.matchAll(/C(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/g)) {
    const [c1x, c1y, c2x, c2y, x, y] = m.slice(1).map(Number);
    const xm = 0.125 * da.x + 0.375 * c1x + 0.375 * c2x + 0.125 * x;
    const ym = 0.125 * da.y + 0.375 * c1y + 0.375 * c2y + 0.125 * y;
    assert.ok(Math.abs(ym - (50 - 10 * Math.sin((2 * Math.PI * xm) / 50))) < 0.15, `a x = ${xm}`);
    da = { x, y };
  }
  assert.throws(() => M.sinusoide(0, 100, 50, 10, 1.3), /intero/);
});

test('il gambo sta a destra se sale e a sinistra se scende; il punto di valore sta in uno spazio', () => {
  const r = { x0: 0, x1: 300, y: 80, sp: 8, chiave: 'violino' };
  const gambo = (prim) => prim.find((q) => q.t === 'linea');
  // Mi4 sta sotto la terza riga: gambo in su, a destra della testa.
  const su = gambo(M.scriviNota(r, 100, nt('E4'), 'semiminima'));
  assert.ok(su.da.x > 100 && su.a.y < su.da.y);
  // Si4 sta sulla terza riga: gambo in giù, a sinistra.
  const giu = gambo(M.scriviNota(r, 100, nt('B4'), 'semiminima'));
  assert.ok(giu.da.x < 100 && giu.a.y > giu.da.y);
  // Il punto: una nota su una riga lo mette nello spazio sopra, una nota in
  // uno spazio lo tiene alla sua altezza.
  const punto = (n) => M.scriviNota(r, 100, nt(n), 'minima', { punto: true }).find((q) => q.t === 'cerchio');
  assert.equal(punto('G4').c.y, M.yDi(r, M.posizione(nt('G4'), 'violino') + 1));
  assert.equal(punto('A4').c.y, M.yDi(r, M.posizione(nt('A4'), 'violino')));
  assert.ok(punto('G4').c.x > 100);
});

test('componi riunisce le linee e le teste, ma una testa vuota non buca la vicina', () => {
  const r = { x0: 0, x1: 300, y: 80, sp: 8, chiave: 'violino' };
  const lontane = M.componi([...M.scriviNota(r, 40, nt('C4'), 'semibreve'), ...M.scriviNota(r, 120, nt('G4'), 'semibreve')]);
  assert.equal(lontane.filter((q) => q.t === 'path' && q.riempi).length, 1);
  // L'unisono: due semibrevi che si toccano restano in due tracciati.
  const unisono = M.componi([...M.scriviNota(r, 40, nt('C4'), 'semibreve'), ...M.scriviNota(r, 40 + 2 * M.MEZZA_TESTA.intera * 8, nt('C4'), 'semibreve')]);
  assert.equal(unisono.filter((q) => q.t === 'path' && q.riempi).length, 2);
  // Gambi e righe dello stesso spessore diventano un tracciato solo.
  const linee = M.componi([{ t: 'linea', da: { x: 0, y: 0 }, a: { x: 1, y: 1 }, tinta: 'base', spessore: 1 }, { t: 'linea', da: { x: 2, y: 0 }, a: { x: 3, y: 1 }, tinta: 'base', spessore: 1 }]);
  assert.deepEqual(linee, [{ t: 'path', d: 'M0 0L1 1M2 0L3 1', bordo: 'base', spessore: 1 }]);
});

// ---------------------------------------------------------------------------
// Le figure
// ---------------------------------------------------------------------------

test('il pentagramma: la nota del secondo spazio è un La in violino e un Do in basso', () => {
  const rosse = teste('mus-pentagramma', 'rosso').sort((a, b) => a.cx - b.cx);
  assert.equal(rosse.length, 2);
  const chiavi = ['violino', 'basso'];
  rosse.forEach((t, i) => {
    const rigo = rigoSotto('mus-pentagramma', t.cx, t.cy);
    assert.equal(posizioneSu(rigo, t.cy), 3, 'secondo spazio');
    assert.equal(t.tipo, 'intera');
    // La riga blu è quella che la chiave nomina: la seconda o la quarta.
    const blu = prims('mus-pentagramma').filter((q) => q.t === 'linea' && q.tinta === 'blu' && q.da.x <= t.cx && t.cx <= q.a.x);
    assert.equal(blu.length, 1);
    assert.equal(posizioneSu(rigo, blu[0].da.y), chiavi[i] === 'violino' ? 2 : 6);
  });
  // Le scritte sotto dicono il nome giusto, in tutte e quattro le lingue.
  const la = M.NOMI_NOTE[M.notaIn(3, 'violino').lettera];
  const doo = M.NOMI_NOTE[M.notaIn(3, 'basso').lettera];
  assert.equal(conChiave('mus-pentagramma', 'mus.spazioLa')[0].p.x < 190, true);
  assert.equal(conChiave('mus-pentagramma', 'mus.spazioDo')[0].p.x > 190, true);
  for (const lang of A.LINGUE) {
    assert.ok(DICT[lang]['mus.spazioLa'].endsWith(` ${DICT[lang][la]}`), lang);
    assert.ok(DICT[lang]['mus.spazioDo'].endsWith(` ${DICT[lang][doo]}`), lang);
    assert.ok(DICT[lang]['mus.rigaSol'].endsWith(` ${DICT[lang]['mus.sol']}`), lang);
    assert.ok(DICT[lang]['mus.rigaFa'].endsWith(` ${DICT[lang]['mus.fa']}`), lang);
  }
  // In alto la scala che sale: undici semibrevi, la prima con il suo taglio.
  const sopra = teste('mus-pentagramma', 'base').filter((t) => t.cy < 122).sort((a, b) => a.cx - b.cx);
  assert.equal(sopra.length, 11);
  for (let i = 1; i < sopra.length; i++) assert.ok(sopra[i].cy < sopra[i - 1].cy);
  const rigoA = rigoSotto('mus-pentagramma', sopra[5].cx, sopra[5].cy);
  assert.equal(posizioneSu(rigoA, sopra[0].cy), -2);
  // Le righe numerate a destra sono proprio le cinque righe, dal basso.
  const numeri = testi('mus-pentagramma').filter((q) => q.tinta === 'blu' && /^[1-5]$/.test(q.testo)).sort((a, b) => Number(a.testo) - Number(b.testo));
  assert.deepEqual(numeri.map((q) => q.p.y), rigoA);
});

test('le note: i gradini bassi sono fra Mi e Fa e fra Si e Do, dove non c’è il tasto nero', () => {
  const scala = prims('mus-note').find((q) => q.t === 'poly' && q.riempi === 'pieno');
  // Le pedate della scala: le coppie di punti alla stessa altezza.
  const pedate = [];
  for (let i = 1; i + 1 < scala.punti.length; i += 2) pedate.push(scala.punti[i].y);
  assert.equal(pedate.length, 8);
  const alzate = pedate.slice(1).map((y, i) => pedate[i] - y);
  const unita = Math.min(...alzate);
  assert.deepEqual(alzate.map((a) => Math.round(a / unita)), [2, 2, 1, 2, 2, 2, 1]);
  // Le due alzate rosse sono quelle da un semitono.
  const rosse = prims('mus-note').filter((q) => q.t === 'linea' && q.tinta === 'rosso').map((q) => q.da.x).sort((a, b) => a - b);
  const xPedate = [];
  for (let i = 1; i + 1 < scala.punti.length; i += 2) xPedate.push(scala.punti[i].x);
  assert.deepEqual(rosse, [xPedate[3], xPedate[7]]);
  // Sotto, la tastiera: i tasti neri stanno sui confini fra bianchi, mai sopra
  // il confine Mi–Fa o Si–Do.
  const neri = prims('mus-note').filter((q) => q.t === 'path' && q.riempi === 'inchiostro').flatMap(rettangoli);
  assert.equal(neri.length, 5);
  for (const x of rosse) assert.ok(neri.every((k) => k.x1 <= x || k.x0 >= x), `tasto nero sul confine ${x}`);
});

test('le figure musicali: ogni riga dura quattro tempi e ogni figura è la metà della precedente', () => {
  const tutte = teste('mus-figure');
  const tipi = { semibreve: 'intera', minima: 'vuota', semiminima: 'piena', croma: 'piena', semicroma: 'piena' };
  M.VALORI.forEach((v, k) => {
    const y = 64 + 48 * k;
    const riga = tutte.filter((t) => vicino(t.cy, y, 0.6));
    assert.equal(riga.length, 2 ** k, v);
    assert.ok(riga.every((t) => t.tipo === tipi[v]), v);
    assert.equal(riga.length * M.quarti(v), 4);
  });
  // Le crome e le semicrome sono legate a gruppi di quattro: una trave per
  // gruppo per le crome, due per le semicrome.
  const travi = prims('mus-figure').filter((q) => q.t === 'path' && q.riempi === 'base').flatMap(rettangoli).filter((r) => vicino(r.y1 - r.y0, 2.5, 0.11));
  assert.equal(travi.length, 2 * 1 + 4 * 2);
  // Le durate scritte accanto: 4, 2 e 1 tempi.
  const valori = testi('mus-figure').filter((q) => q.chiave === 'mus.tempi' || q.chiave === 'mus.tempo').map((q) => Number(q.testo));
  assert.deepEqual(valori, [4, 2, 1]);
  // La minima con il punto, in rosso: una testa vuota e il punto.
  const rossa = teste('mus-figure', 'rosso');
  assert.equal(rossa.length, 1);
  assert.equal(rossa[0].tipo, 'vuota');
  assert.equal(cerchi('mus-figure', 'rosso').length, 1);
});

test('battute e tempo: i tempi contati sotto il rigo sono quelli scritti in alto', () => {
  const t = testi('mus-battute');
  const grandi = t.filter((q) => (q.corpo ?? 0) >= 14).map((q) => q.testo);
  assert.deepEqual(grandi, ['4', '4', '3', '4']);
  const conti = t.filter((q) => /^[1-4]$/.test(q.testo) && (q.corpo ?? 0) === 8 && (q.tinta === 'blu' || q.tinta === 'tenue'));
  assert.deepEqual(conti.map((q) => q.testo).join(''), '1234' + '1234' + '123' + '123');
  // Il tempo tenuto dalla minima è scritto più chiaro: uno per rigo.
  assert.equal(conti.filter((q) => q.tinta === 'tenue').length, 2);
  // Ogni battuta ha la sua etichetta: 4 tempi due volte, 3 tempi due volte.
  assert.deepEqual(conChiave('mus-battute', 'mus.tempi').map((q) => q.testo), ['4', '4', '3', '3']);
});

test('diesis, bemolle e bequadro: un tono fra Do e Re, un semitono fra Mi e Fa', () => {
  const k = M.tastiera(16, 52, 40, 96, nt('C4'), nt('G4'));
  const blu = archetti('mus-alterazioni', 'blu').filter((a) => a.y < 52);
  const rossi = archetti('mus-alterazioni', 'rosso').filter((a) => a.y < 52);
  assert.deepEqual(blu.map((a) => [a.x1, a.x2]), [[k.tasto(nt('C4')).cx, k.tasto(nt('C#4')).cx], [k.tasto(nt('C#4')).cx, k.tasto(nt('D4')).cx]]);
  assert.deepEqual(rossi.map((a) => [a.x1, a.x2]), [[k.tasto(nt('E4')).cx, k.tasto(nt('F4')).cx]]);
  // Sul rigo in basso: il diesis dell'armatura e quello accanto alla seconda
  // nota (due sbarre ciascuno), il bequadro dell'ultima (due sbarre).
  const sbarre = prims('mus-alterazioni').filter((q) => q.t === 'poly' && q.riempi === 'base' && q.punti.length === 4 && Math.min(...q.punti.map((v) => v.y)) > 192
    && Math.max(...q.punti.map((v) => v.y)) - Math.min(...q.punti.map((v) => v.y)) < 10);
  assert.equal(sbarre.length, 3 * 2);
  // Quattro semiminime: la somma fa la battuta di 4/4.
  assert.equal(teste('mus-alterazioni').filter((t) => t.cy > 192).length, 4);
});

test('ritmo e pulsazione: l’accento sul primo tempo, e 60 BPM sono un battito al secondo', () => {
  const battiti = cerchi('mus-ritmo', 'blu').filter((c) => c.c.y === 40);
  assert.equal(battiti.length, 8);
  const raggi = battiti.map((c) => c.r);
  for (let i = 0; i < 8; i += 4) {
    assert.ok(raggi[i] > raggi[i + 2] && raggi[i + 2] > raggi[i + 1] && raggi[i + 1] === raggi[i + 3]);
  }
  const corsa = (y) => cerchi('mus-ritmo', 'rosso').filter((c) => c.c.y === y).map((c) => c.c.x);
  const lenta = corsa(164);
  const veloce = corsa(194);
  assert.equal(lenta.length, 4);
  assert.equal(veloce.length, 8);
  // In quattro secondi: un battito al secondo contro due.
  assert.ok(vicino(lenta[1] - lenta[0], 2 * (veloce[1] - veloce[0]), 0.11));
  const secondi = testi('mus-ritmo').filter((q) => / s$/.test(q.testo)).map((q) => q.p.x);
  assert.equal(secondi.length, 5);
  assert.ok(vicino(lenta[1] - lenta[0], secondi[1] - secondi[0], 0.11));
});

test('la scala maggiore: i semitoni scritti sopra cadono fra 3º e 4º e fra 7º e 8º grado', () => {
  const note = teste('mus-scala-maggiore').sort((a, b) => a.cx - b.cx);
  assert.equal(note.length, 8);
  const rigo = rigoSotto('mus-scala-maggiore', note[4].cx, note[4].cy);
  assert.deepEqual(note.map((t) => posizioneSu(rigo, t.cy)), [-2, -1, 0, 1, 2, 3, 4, 5]);
  const parole = testi('mus-scala-maggiore').filter((q) => q.chiave === 'mus.tono' || q.chiave === 'mus.semitono').sort((a, b) => a.p.x - b.p.x);
  assert.deepEqual(parole.map((q) => (q.chiave === 'mus.semitono' ? 'S' : 'T')).join(''), 'TTSTTTS');
  parole.forEach((q, i) => assert.ok(note[i].cx < q.p.x && q.p.x < note[i + 1].cx));
  // La tastiera sotto è allineata alle note: ogni nota sopra il suo tasto.
  const k = M.tastiera(50, 132, 40, 80, nt('C4'), nt('C5'));
  M.scalaMaggiore(nt('C4')).forEach((n, i) => assert.ok(vicino(k.tasto(n).cx, note[i].cx, 0.06)));
});

test('gli intervalli: il numero sotto ogni coppia è quello che si conta sul rigo', () => {
  const nere = teste('mus-intervalli', 'base').filter((t) => t.cy < 130);
  const blu = teste('mus-intervalli', 'blu').sort((a, b) => a.cx - b.cx);
  assert.equal(blu.length, 8);
  const numeri = testi('mus-intervalli').filter((q) => q.tinta === 'viola').sort((a, b) => a.p.x - b.p.x);
  assert.deepEqual(numeri.map((q) => q.testo), ['1', '2', '3', '4', '5', '6', '7', '8']);
  const rigo = rigoSotto('mus-intervalli', blu[4].cx, blu[4].cy);
  blu.forEach((t, i) => {
    const doo = nere.find((x) => Math.abs(x.cx - numeri[i].p.x) < 8);
    assert.ok(doo, `il Do dell’intervallo ${i + 1}`);
    assert.equal(posizioneSu(rigo, doo.cy), -2);
    assert.equal(posizioneSu(rigo, t.cy) - posizioneSu(rigo, doo.cy) + 1, Number(numeri[i].testo));
  });
  // L'esempio Do – Sol: cinque nomi, quattro passi.
  assert.equal(archetti('mus-intervalli', 'rosso').length, 4);
  assert.deepEqual(testi('mus-intervalli').filter((q) => q.tinta === 'verde' && /^\d$/.test(q.testo)).map((q) => q.testo), ['1', '2', '3', '4', '5']);
});

test('gli accordi: 4 semitoni da Do a Mi, 3 da La a Do, contati tasto per tasto', () => {
  assert.equal(archetti('mus-accordi', 'blu').length, 4);
  assert.equal(archetti('mus-accordi', 'rosso').length, 3);
  for (const [tinta, attese] of [['blu', [-2, 0, 2]], ['rosso', [3, 5, 7]]]) {
    const t = teste('mus-accordi', tinta);
    assert.equal(t.length, 3);
    assert.ok(t.every((x) => vicino(x.cx, t[0].cx, 0.01)), 'una colonna');
    const rigo = rigoSotto('mus-accordi', t[0].cx, t[0].cy);
    assert.deepEqual(t.map((x) => posizioneSu(rigo, x.cy)).sort((a, b) => a - b), attese);
  }
});

test('dinamica e andamento: volume e velocità crescono a gradini', () => {
  const sbarre = fasce('mus-dinamica', 'pienoRosso').sort((a, b) => a.x0 - b.x0);
  assert.equal(sbarre.length, 5);
  for (let i = 1; i < 5; i++) assert.ok(sbarre[i].alto > sbarre[i - 1].alto);
  assert.deepEqual(testi('mus-dinamica').filter((q) => q.corsivo && q.tinta === 'rosso').map((q) => q.testo), ['pp', 'p', 'mf', 'f', 'ff']);
  const righe5 = [50, 76, 102, 128, 154].map((y) => cerchi('mus-dinamica', 'blu').filter((c) => c.c.y === y).length);
  assert.deepEqual(righe5, [2, 3, 4, 6, 8]);
  // Lo staccato ha i punti, il legato l'arco.
  assert.equal(cerchi('mus-dinamica', 'base').length, 4);
});

test('l’orchestra: dal direttore in fuori archi, legni, ottoni e percussioni', () => {
  // Il raggio interno di ogni corona, letto dagli archi dei suoi spicchi.
  const dentro = (riempi) => Math.min(...prims('mus-famiglie').filter((q) => q.t === 'path' && q.riempi === riempi).flatMap((q) => [...q.d.matchAll(/A(\d+) /g)].map((m) => Number(m[1]))));
  assert.ok(dentro('pieno') < dentro('pienoVerde') && dentro('pienoVerde') < dentro('pienoOcra') && dentro('pienoOcra') < dentro('pienoRosso'));
  assert.ok(conChiave('mus-famiglie', 'mus.violiniPrimi')[0].p.x < 190);
  assert.ok(conChiave('mus-famiglie', 'mus.violoncelli')[0].p.x > 190);
});

test('la classificazione: cinque gruppi in ordine, e il pianoforte è un cordofono', () => {
  const nomi = testi('mus-classificazione').filter((q) => ['mus.cordofoni', 'mus.aerofoni', 'mus.membranofoni', 'mus.idiofoni', 'mus.elettrofoni'].includes(q.chiave)).sort((a, b) => a.p.x - b.p.x);
  assert.deepEqual(nomi.map((q) => q.chiave), ['mus.cordofoni', 'mus.aerofoni', 'mus.membranofoni', 'mus.idiofoni', 'mus.elettrofoni']);
  const corde = conChiave('mus-classificazione', 'mus.pianoCorde')[0];
  assert.equal(corde.tinta, conChiave('mus-classificazione', 'mus.cordofoni')[0].tinta);
  for (const lang of A.LINGUE) assert.ok(DICT[lang]['mus.pianoCorde'].includes(DICT[lang]['mus.cordofoni'].replace(/s$|e$|i$/, '').slice(0, 7)), lang);
});

test('la voce: ogni estensione copre due ottave sulla tastiera vera, e il coro ha quattro voci', () => {
  const k = M.tastiera(164, 198, 7.6, 34, nt('E2'), nt('C6'));
  const sbarre = [...fasce('mus-voce', 'pienoRosso'), ...fasce('mus-voce', 'pieno')].filter((s) => s.x0 >= 164).sort((a, b) => a.y - b.y);
  const ordine = ['soprano', 'mezzosoprano', 'contralto', 'tenore', 'baritono', 'basso'];
  assert.equal(sbarre.length, 6);
  sbarre.forEach((s, i) => {
    const [da, a] = DATI.voci[ordine[i]].map(nt);
    assert.ok(vicino(s.x0, k.tasto(da).cx, 0.06) && vicino(s.x1, k.tasto(a).cx, 0.06), ordine[i]);
    assert.equal(M.semitoniFra(da, a), 24, 'due ottave');
  });
  // Dalla più acuta alla più grave, le donne sopra gli uomini.
  for (let i = 1; i < 6; i++) assert.ok(sbarre[i].x1 < sbarre[i - 1].x1);
  assert.deepEqual(sbarre.map((s) => s.spessore > 1), [true, false, true, true, false, true]);
});

test('Medioevo e Rinascimento: Ut, Re, Mi, Fa, Sol, La salgono di un gradino alla volta', () => {
  const rosse = teste('mus-medioevo-rinascimento', 'rosso').filter((t) => t.cy < 140).sort((a, b) => a.cx - b.cx);
  assert.equal(rosse.length, 6);
  const rigo = rigoSotto('mus-medioevo-rinascimento', rosse[3].cx, rosse[3].cy);
  assert.deepEqual(rosse.map((t) => posizioneSu(rigo, t.cy)), [-2, -1, 0, 1, 2, 3]);
  const sillabe = testi('mus-medioevo-rinascimento').filter((q) => q.tinta === 'rosso' && q.p.y === 112).map((q) => q.testo);
  assert.deepEqual(sillabe, ['UT', 'RE', 'MI', 'FA', 'SOL', 'LA']);
  // Polifonia: la voce alta (blu) sta sempre sopra la bassa (rosso), nelle stesse battute.
  const alta = teste('mus-medioevo-rinascimento', 'blu');
  const bassa = teste('mus-medioevo-rinascimento', 'rosso').filter((t) => t.cy > 150);
  assert.equal(alta.length, 3);
  assert.equal(bassa.length, 3);
  assert.ok(Math.max(...alta.map((t) => t.cy)) < Math.min(...bassa.map((t) => t.cy)));
});

test('Barocco e Classicismo: le vite in scala, e i 6 anni fra la morte di Bach e la nascita di Mozart', () => {
  const X = ST.scalaTempo(40, 360, 1560, 1840);
  for (const [chi, tinta] of [['monteverdi', 'ocra'], ['bach', 'ocra'], ['mozart', 'blu'], ['beethoven', 'viola']]) {
    const [n, m] = DATI.compositori[chi];
    assert.ok(fasce('mus-barocco-classicismo', tinta).some((f) => vicino(f.x0, X(n), 0.06) && vicino(f.x1, X(m), 0.06)), chi);
  }
  assert.equal(DATI.compositori.mozart[0] - DATI.compositori.bach[1], 6);
  // Le date che la lezione scrive nel testo.
  assert.deepEqual(DATI.compositori.mozart, [1756, 1791]);
  assert.deepEqual(DATI.compositori.beethoven, [1770, 1827]);
  const punti = cerchi('mus-barocco-classicismo', 'rosso').map((c) => c.c.x).sort((a, b) => a - b);
  assert.deepEqual(punti, [X(DATI.orfeo), X(1750), X(1756)]);
});

test('Romanticismo e Novecento: Verdi e Wagner nati lo stesso anno, e le dodici note uguali', () => {
  const X = ST.scalaTempo(40, 360, 1800, 2000);
  const rosse = fasce('mus-romanticismo-novecento', 'rosso').filter((f) => f.y < 180);
  assert.equal(rosse.length, 2);
  assert.ok(rosse.every((f) => vicino(f.x0, X(1813), 0.06)));
  for (const [chi, tinta] of [['chopin', 'blu'], ['verdi', 'rosso'], ['stravinskij', 'viola']]) {
    const [n, m] = DATI.compositori[chi];
    assert.ok(fasce('mus-romanticismo-novecento', tinta).some((f) => vicino(f.x0, X(n), 0.06) && vicino(f.x1, X(m), 0.06)), chi);
  }
  const dodici = prims('mus-romanticismo-novecento').filter((q) => q.t === 'cerchio' && q.c.y > 236);
  assert.equal(dodici.length, 12);
});

test('nessuna figura di musica mette la registrazione del suono nel Novecento', () => {
  // La lezione la mette lì, ma il fonografo di Edison è del 1877: la figura
  // non ripete l'affermazione, in nessuna lingua.
  for (const k of Object.keys(DICT.it).filter((x) => x.startsWith('mus.'))) {
    for (const lang of A.LINGUE) assert.ok(!/registra|enregistr|aufnahme|record/i.test(DICT[lang][k]), `${k} (${lang})`);
  }
});

// ---------------------------------------------------------------------------
// I numeri e i nomi nelle quattro lingue
// ---------------------------------------------------------------------------

test('i numeri delle scritte di musica sono gli stessi in tutte e quattro le lingue', () => {
  const tutte = (v) => ({ it: v, fr: v, de: v, en: v });
  const attesi = {
    'mus.dueVibrazioni': tutte([2]),
    'mus.quattroVibrazioni': tutte([4]),
    'mus.cinqueRighe': tutte([5, 4]),
    'mus.rigaSol': tutte([2]),
    'mus.rigaFa': tutte([4]),
    'mus.spazioLa': tutte([2]),
    'mus.spazioDo': tutte([2]),
    'mus.ottavaStessa': tutte([8]),
    'mus.durataInQuattro': tutte([4, 4]),
    'mus.minimaPunto': tutte([2, 1, DATI.minimaConPunto]),
    'mus.quattroQuarti': tutte([4, 4, 4, 1, 1, 1, 1, 4]),
    'mus.minimaDueQuarti': tutte([2, 1, 1, 4]),
    'mus.tonoSemitono': tutte([1, 2]),
    'mus.unTono': tutte([1]),
    'mus.unSemitono': tutte([1]),
    'mus.accenti': tutte([1, 3]),
    'mus.unBattitoAlSecondo': tutte([DATI.bpm.ninnaNanna / 60]),
    'mus.dueBattitiAlSecondo': tutte([DATI.bpm.marcia / 60]),
    'mus.stessoTempoVelocita': tutte([4, 4]),
    'mus.doveSemitoni': tutte([3, 4, 7, 8]),
    'mus.cinqueNomi': tutte([M.intervallo(nt('C4'), nt('G4'))]),
    'mus.quattroPassi': tutte([M.passi(nt('C4'), nt('G4'))]),
    'mus.doMi': tutte([M.semitoniFra(nt('C4'), nt('E4'))]),
    'mus.laDo': tutte([M.semitoniFra(nt('A4'), nt('C5'))]),
    'mus.orfeo': tutte([DATI.orfeo]),
    'mus.seiAnni': tutte([DATI.compositori.mozart[0], DATI.compositori.bach[1], DATI.compositori.mozart[0] - DATI.compositori.bach[1]]),
    'mus.nati1813': tutte([DATI.compositori.verdi[0]]),
    'mus.dodecafonia2': tutte([12]),
    // Il secolo: in italiano e in francese con le parole o i numeri romani,
    // in tedesco (e per Guido anche in inglese) con le cifre, come nelle lezioni.
    'mus.guidoArezzo': { it: [], fr: [], de: [11], en: [11] },
    'mus.ottocento': { it: [], fr: [], de: [19], en: [] },
    'mus.novecento': { it: [], fr: [], de: [20], en: [] },
    'mus.romanticismoNovecento': { it: [], fr: [], de: [20], en: [] },
  };
  for (const [k, v] of Object.entries(attesi)) {
    for (const lang of A.LINGUE) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), v[lang], `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  // Nessun'altra parola di musica porta cifre, in nessuna lingua.
  const conCifre = Object.keys(DICT.it).filter((k) => k.startsWith('mus.') && !k.endsWith('Did') && A.LINGUE.some((l) => /\d/.test(DICT[l][k])));
  assert.deepEqual(conCifre.filter((k) => !(k in attesi)), []);
});

test('i nomi delle note sono quelli delle lezioni: Do … Si, C … H in tedesco, C … B in inglese', () => {
  const chiavi = M.LETTERE.map((l) => M.NOMI_NOTE[l]);
  assert.deepEqual(chiavi.map((k) => DICT.it[k]), ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
  assert.deepEqual(chiavi.map((k) => DICT.fr[k]), ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
  assert.deepEqual(chiavi.map((k) => DICT.de[k]), ['C', 'D', 'E', 'F', 'G', 'A', 'H']);
  assert.deepEqual(chiavi.map((k) => DICT.en[k]), ['C', 'D', 'E', 'F', 'G', 'A', 'B']);
  assert.deepEqual(M.NOMI_INTERVALLI.map((k) => DICT.de[k]), ['Prime', 'Sekunde', 'Terz', 'Quarte', 'Quinte', 'Sexte', 'Septime', 'Oktave']);
});

// ---------------------------------------------------------------------------
// Le scritte
// ---------------------------------------------------------------------------

// Le cifre del tempo in chiave (4/4, 3/4) stanno sul rigo, con le righe che
// passano dietro, come in ogni spartito: sono le sole scritte che toccano un
// contorno apposta, e sono le sole grandi (corpo 2,8 interlinee).
const senzaTempo = (nome) => prims(nome).filter((q) => !(q.t === 'testo' && (q.corpo ?? 0) >= 14));

test('nessuna scritta di musica si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta di musica tocca un contorno disegnato, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, senzaTempo, scritta), []);
});

test('nessuna scritta di musica sta su un colore pieno, dove non si leggerebbe', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le parole delle figure di musica esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of testi(nome)) if (q.chiave) chiavi.add(q.chiave);
    chiavi.add(F.figura(nome).didascaliaChiave);
  }
  for (const k of chiavi) for (const lang of A.LINGUE) assert.ok(DICT[lang][k] && DICT[lang][k].trim(), `${k} (${lang})`);
});
