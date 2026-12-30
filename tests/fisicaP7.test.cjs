// Le figure del corso completo di fisica, parte 7 « Onde e suono » (fis-p7-*, es-fis-p7-*).
// Primo: ogni figura riletta dal disegno (la curva dell'oscillazione con il suo periodo e la sua ampiezza, il pendolo di
// 1 m a 12°, la molla spostata di +A con la forza verso l'equilibrio, l'onda che avanza di un quarto di lunghezza d'onda
// mentre il tappo va solo su e giù, le spire più fitte dove c'è la compressione, λ = 10 m letta con la scala dell'asse).
// Secondo: le parole nelle quattro lingue, con i numeri scritti come li scrive ogni lingua. Terzo: le scritte, che non
// devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP7.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p7-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const curve = (nome, bordo) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === bordo);
const cerchi = (nome) => grezze(nome).filter((q) => q.t === 'cerchio');
const D = FP.DATI_P7A;
const numeri = (chiave, l) => A.numeriIn(DICT[l][chiave], l);

// Le creste di una curva disegnata (y verso il basso): i punti più alti dei loro vicini.
const creste = (punti) => punti.filter((p, i) => i > 0 && i < punti.length - 1 && p.y < punti[i - 1].y && p.y <= punti[i + 1].y);

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('il moto oscillatorio: la curva è x = 2 cm · cos(2π · t : 2 s), le creste sono a 2 s l’una dall’altra e f = 1 : T = 0,5 Hz', () => {
  const nome = 'fis-p7-periodo';
  const { A: amp, T, durata, x0, pxS, yc, pxCm } = D.periodo;
  const t = testi(nome);
  // La scala si legge dai numeri degli assi: i secondi sotto, i centimetri a sinistra.
  for (let s = 0; s <= durata; s++) assert.ok(t.some((q) => q.testo === String(s) && vicino(q.p.x, x0 + s * pxS)), `tacca ${s} s`);
  for (const [scritto, cm] of [['2', 2], ['0', 0], ['−2', -2]]) assert.ok(t.some((q) => q.testo === scritto && vicino(q.p.y, yc - cm * pxCm)), `tacca ${scritto} cm`);
  const [curva] = curve(nome, 'rosso');
  const tempo = (x) => (x - x0) / pxS;
  const posizione = (y) => (yc - y) / pxCm;
  assert.ok(vicino(tempo(curva.punti[0].x), 0) && vicino(tempo(curva.punti.at(-1).x), durata));
  for (const p of curva.punti) assert.ok(vicino(posizione(p.y), amp * Math.cos((2 * Math.PI * tempo(p.x)) / T), 0.01), `t = ${tempo(p.x)}`);
  // Le creste: a 0, 2 e 4 s. Un periodo è il tempo fra due creste vicine.
  const c = creste(curva.punti).map((p) => tempo(p.x));
  assert.deepEqual(c.map((x) => Math.round(x * 100) / 100), [T, 2 * T]);
  assert.ok(vicino(posizione(curva.punti[0].y), amp, 0.01), 'a t = 0 il corpo parte dalla cresta');
  // La quota blu è lunga un periodo e sta fra due creste; quella ocra va dall'equilibrio alla cresta.
  const blu = frecce(nome, 'blu');
  const xs = blu.map((f) => f.a.x).sort((a, b) => a - b);
  assert.ok(vicino(tempo(xs[1]) - tempo(xs[0]), T, 0.01) && vicino(tempo(xs[0]), T, 0.01));
  assert.ok(t.some((q) => q.testo === `T = ${T} s`));
  const ocra = frecce(nome, 'ocra');
  const ys = ocra.map((f) => f.a.y).sort((a, b) => a - b);
  assert.ok(vicino(posizione(ys[0]), amp, 0.01) && vicino(posizione(ys[1]), 0, 0.01));
  assert.ok(t.some((q) => q.testo === `A = ${amp} cm`));
  // La riga tratteggiata dell'equilibrio è a 0 cm.
  const riga = grezze(nome).find((q) => q.t === 'linea' && q.tratteggio && vicino(q.da.y, q.a.y) && q.a.x - q.da.x > 100);
  assert.ok(vicino(posizione(riga.da.y), 0));
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p7.f05', l), [1, 1 / T], l);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p7.periodoDid', l), [amp, T], l);
});

test('il pendolo e la molla: filo di 1 m a 12° (sotto 15°), T = 2π · √(L : g) ≈ 2,0 s; la molla spostata di +A e richiamata verso 0', () => {
  const nome = 'fis-p7-pendolo-molla';
  const { L, g, angolo, perno, px } = D.pendolo;
  const t = testi(nome);
  // Il filo parte dal perno; la pallina è alla sua estremità.
  const filo = grezze(nome).find((q) => q.t === 'linea' && q.tinta === 'base' && vicino(q.da.x, perno.x) && vicino(q.da.y, perno.y));
  const lungo = Math.hypot(filo.a.x - filo.da.x, filo.a.y - filo.da.y);
  assert.ok(vicino(lungo, L * px, 0.1));
  const gradi = (Math.atan2(filo.a.x - filo.da.x, filo.a.y - filo.da.y) * 180) / Math.PI;
  assert.ok(vicino(gradi, angolo, 0.1) && gradi < 15, `${gradi}°`);
  const pallina = cerchi(nome).find((q) => q.bordo === 'blu');
  assert.ok(vicino(pallina.c.x, filo.a.x, 0.1) && vicino(pallina.c.y, filo.a.y, 0.1));
  assert.ok(t.some((q) => q.testo === `${angolo}°`) && t.some((q) => q.testo === `L = ${L} m`));
  // Il periodo, calcolato in un altro modo: 2π · √(1 : 9,81) ≈ 2,006 s.
  const atteso = 2 * Math.PI * Math.sqrt(L / g);
  assert.ok(vicino(FP.periodoPendolo(L), atteso, 1e-12));
  assert.ok(vicino(FP.periodoPendolo(4 * L), 2 * atteso, 1e-12), 'filo 4 volte più lungo, periodo doppio');
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p7.tPendolo', l), [Math.round(atteso * 10) / 10], l);
  // La molla: le tacche −A, 0, +A sono equidistanti, e il corpo sta su +A.
  const { m, k, xe, pxA, muro } = D.molla;
  const tacca = (s) => t.find((q) => q.testo === s).p.x;
  assert.ok(vicino(tacca('0'), xe) && vicino(tacca('+A') - tacca('0'), pxA) && vicino(tacca('0') - tacca('−A'), pxA));
  const corpo = grezze(nome).find((q) => q.t === 'poly' && q.chiusa && q.riempi === 'pienoOcra');
  const centro = corpo.punti.reduce((s, p) => s + p.x, 0) / corpo.punti.length;
  assert.ok(vicino(centro, tacca('+A'), 0.1));
  // La molla va dal muro al corpo.
  const [molla] = curve(nome, 'base');
  assert.ok(vicino(molla.punti[0].x, muro) && vicino(molla.punti.at(-1).x, Math.min(...corpo.punti.map((p) => p.x)), 0.1));
  // La forza di richiamo parte dal corpo e punta verso l'equilibrio.
  const [forza] = frecce(nome, 'rosso');
  assert.ok(vicino(forza.da.x, centro, 0.1) && forza.a.x < forza.da.x && forza.a.x > xe && forza.a.x - xe < 10);
  // T = 2π · √(m : k) = 2π · √(1 : 100) ≈ 0,63 s, scritto nelle quattro lingue con k (D in tedesco).
  const tm = 2 * Math.PI * Math.sqrt(m / k);
  assert.ok(vicino(FP.periodoMolla(m, k), tm, 1e-12));
  for (const l of LINGUE) {
    assert.deepEqual(numeri('fis.p7.tMolla', l), [m, k, Math.round(tm * 100) / 100], l);
    assert.ok(DICT[l]['fis.p7.tMolla'].includes(l === 'de' ? 'D = 100' : 'k = 100'), l);
  }
});

test('che cos’è un’onda: in tre istanti a un quarto di periodo l’uno dall’altro la cresta avanza di λ : 4, il tappo resta fermo e va solo su e giù', () => {
  const nome = 'fis-p7-onda';
  const { lambda, A: amp, righe, tappo, spostamento } = D.onda;
  assert.equal(spostamento, lambda / 4);
  const blu = curve(nome, 'blu');
  assert.equal(blu.length, 3);
  const tappi = cerchi(nome).filter((q) => q.bordo === 'ocra' && q.c.y < righe[2] + amp + 1);
  const segni = cerchi(nome).filter((q) => q.bordo === 'blu' && q.c.y < righe[2] + amp + 1);
  const primeCreste = [];
  blu.forEach((curva, i) => {
    const yc = righe[i];
    // La curva è un'onda vera: le creste sono a una lunghezza d'onda l'una dall'altra, tutte alla stessa altezza.
    const c = creste(curva.punti);
    assert.ok(c.length >= 2, `riga ${i + 1}`);
    for (let j = 1; j < c.length; j++) assert.ok(vicino(c[j].x - c[j - 1].x, lambda, 0.5), `riga ${i + 1}: λ`);
    for (const p of c) assert.ok(vicino(p.y, yc - amp, 0.1), `riga ${i + 1}: cresta alta A`);
    primeCreste.push(c[0].x);
    // Il segno blu sta su una cresta.
    const s = segni.find((q) => q.c.y > yc - amp - 2 && q.c.y < yc + amp + 2);
    assert.ok(c.some((p) => vicino(p.x, s.c.x, 0.1) && vicino(p.y, s.c.y, 0.1)), `riga ${i + 1}: il segno è su una cresta`);
    // Il tappo sta sulla curva.
    const k = tappi.find((q) => q.c.y > yc - amp - 2 && q.c.y < yc + amp + 2);
    const sotto = curva.punti.find((p) => vicino(p.x, k.c.x, 0.1));
    assert.ok(sotto && vicino(sotto.y, k.c.y, 0.1), `riga ${i + 1}: il tappo galleggia`);
  });
  // Da una riga all'altra (un quarto di periodo) le creste vanno avanti di λ : 4.
  for (let i = 1; i < 3; i++) assert.ok(vicino(primeCreste[i] - primeCreste[i - 1], lambda / 4, 0.5), `riga ${i + 1}`);
  const xsSegni = segni.map((q) => q.c.x).sort((a, b) => a - b);
  assert.ok(vicino(xsSegni[1] - xsSegni[0], lambda / 4, 0.1) && vicino(xsSegni[2] - xsSegni[1], lambda / 4, 0.1));
  // Il tappo non si sposta di lato: stessa x nelle tre righe; in altezza va da +A a 0 a −A.
  assert.equal(tappi.length, 3);
  for (const k of tappi) assert.ok(vicino(k.c.x, tappo));
  const alzate = tappi.sort((a, b) => a.c.y - b.c.y).map((k, i) => Math.round(righe[i] - k.c.y));
  assert.deepEqual(alzate, [amp, 0, -amp]);
});

test('onde trasversali e longitudinali: nella corda il punto va su e giù, nella molla le spire avanti e indietro; spire fitte nella compressione', () => {
  const nome = 'fis-p7-trasversale';
  const { lambda, A: amp, yc, da } = D.trasversale;
  const t = testi(nome);
  const [corda] = curve(nome, 'blu');
  for (const p of corda.punti) assert.ok(vicino(p.y, yc - amp * Math.sin((2 * Math.PI * (p.x - da)) / lambda), 0.06));
  const verdi = frecce(nome, 'verde');
  const rosse = frecce(nome, 'rosso');
  // Le frecce verdi (l'onda) vanno verso destra; le rosse (le particelle) sono doppie.
  for (const f of verdi) assert.ok(f.a.x > f.da.x && vicino(f.a.y, f.da.y));
  const sopra = rosse.filter((f) => f.da.y < 120);
  const sotto = rosse.filter((f) => f.da.y > 120);
  assert.equal(sopra.length, 2);
  assert.equal(sotto.length, 2);
  // Trasversale: il moto delle particelle è perpendicolare all'onda. Longitudinale: parallelo.
  for (const f of sopra) assert.ok(vicino(f.da.x, f.a.x), 'corda: verticale');
  for (const f of sotto) assert.ok(vicino(f.da.y, f.a.y), 'molla: orizzontale');
  const punto = cerchi(nome).find((q) => q.bordo === 'rosso');
  assert.ok(vicino(punto.c.x, sopra[0].da.x) && vicino(punto.c.y, FP.puntoCorda(punto.c.x), 0.1));
  // Le spire: tutte verticali, alle x di spire(); dove sono più fitte c'è la scritta della compressione.
  const { su, giu, U, passo } = D.longitudinale;
  const linee = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'blu' && vicino(q.da.y, su) && vicino(q.a.y, giu));
  const xs = linee.map((q) => q.da.x).sort((a, b) => a - b);
  assert.deepEqual(xs, FP.spire().map((x) => Math.round(x * 10) / 10));
  const intervalli = xs.slice(1).map((x, i) => ({ da: xs[i], a: x, d: x - xs[i] }));
  const dove = (x) => intervalli.filter((s) => s.da <= x + 0.1 && s.a >= x - 0.1).map((s) => s.d);
  const min = Math.min(...intervalli.map((s) => s.d));
  const max = Math.max(...intervalli.map((s) => s.d));
  const comp = t.find((q) => q.chiave === 'fis.p7.compressione');
  const rare = t.find((q) => q.chiave === 'fis.p7.rarefazione');
  for (const d of dove(comp.p.x)) assert.ok(vicino(d, min, 0.25), `compressione: ${d}`);
  for (const d of dove(rare.p.x)) assert.ok(vicino(d, max, 0.25), `rarefazione: ${d}`);
  // Le spire si spostano al massimo di U dalla loro posizione di riposo.
  FP.spire().forEach((x, i) => assert.ok(Math.abs(x - (da + i * passo)) <= U + 1e-9));
  assert.ok(min < passo && max > passo);
});

test('lunghezza d’onda e velocità: le creste distano 10 m sulla scala dell’asse, T = 5 s, quindi v = λ : T = 2 m/s', () => {
  const nome = 'fis-p7-lunghezza';
  const { lambda, T, metri, x0, pxM, yc, pxA } = D.lunghezza;
  const t = testi(nome);
  // La scala: i numeri dell'asse dicono i metri.
  const tacche = t.filter((q) => /^\d+$/.test(q.testo)).map((q) => ({ m: Number(q.testo), x: q.p.x }));
  assert.equal(tacche.length, metri / 5 + 1);
  const scala = (tacche.at(-1).x - tacche[0].x) / (tacche.at(-1).m - tacche[0].m);
  for (const q of tacche) assert.ok(vicino(q.x, tacche[0].x + (q.m - tacche[0].m) * scala));
  const metro = (x) => tacche[0].m + (x - tacche[0].x) / scala;
  const [onda] = curve(nome, 'blu');
  const c = creste(onda.punti).map((p) => metro(p.x));
  for (let j = 1; j < c.length; j++) assert.ok(vicino(c[j] - c[j - 1], lambda, 0.01));
  // La quota rossa misura una lunghezza d'onda, da cresta a cresta.
  const rosse = frecce(nome, 'rosso').map((f) => metro(f.a.x)).sort((a, b) => a - b);
  assert.ok(vicino(rosse[1] - rosse[0], lambda, 0.01) && c.some((m) => vicino(m, rosse[0], 0.01)));
  assert.ok(t.some((q) => q.testo === `λ = ${lambda} m`));
  // Il gabbiano sta su una cresta; l'onda va verso destra.
  const gabbiano = cerchi(nome).find((q) => q.bordo === 'ocra');
  assert.ok(vicino(gabbiano.c.y, yc - pxA, 0.1) && c.some((m) => vicino(m, metro(gabbiano.c.x), 0.01)));
  for (const f of frecce(nome, 'verde')) assert.ok(f.a.x > f.da.x);
  assert.equal(pxM, scala);
  void x0;
  // v = λ : T = λ · f, nelle quattro lingue.
  const v = lambda / T;
  assert.equal(v, lambda * (1 / T));
  for (const l of LINGUE) {
    assert.deepEqual(numeri('fis.p7.vOnda', l), [lambda, T, v], l);
    assert.deepEqual(numeri('fis.p7.lunghezzaDid', l), [lambda, T, v], l);
    assert.deepEqual(numeri('fis.p7.gabbiano', l), [T], l);
  }
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p7.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p7.'));
  assert.equal(chiavi.length, 30);
  for (const k of chiavi) for (const l of LINGUE) {
    assert.ok(DICT[l][k], `${k} (${l})`);
    A.numeriIn(DICT[l][k], l);
  }
  for (const nome of NOMI) {
    const did = F.figura(nome).didascaliaChiave;
    if (did) for (const l of LINGUE) assert.ok(DICT[l][did], `${nome}: ${did} (${l})`);
    for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
  }
  // In inglese la divisione si scrive ÷, nelle altre lingue con i due punti.
  for (const l of ['it', 'fr', 'de']) assert.ok(DICT[l]['fis.p7.vOnda'].startsWith('v = λ : T'), l);
  assert.ok(DICT.en['fis.p7.vOnda'].startsWith('v = λ ÷ T'));
});

// ---------------------------------------------------------------------------
// Terzo: le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, un arco o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('nessuna scritta esce dalla figura, in nessuna lingua', () => {
  const guai = [];
  for (const nome of NOMI) {
    const { w, h } = F.figura(nome);
    for (const q of testi(nome)) for (const l of LINGUE) {
      const r = A.riquadro(q, scritta(q, l), 0.45);
      if (r.x0 < 0 || r.x1 > w || r.y0 < 0 || r.y1 > h) guai.push(`${nome} (${l}): « ${scritta(q, l)} »`);
    }
  }
  assert.deepEqual(guai, []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['fis-p7-lunghezza', 'fis-p7-onda', 'fis-p7-pendolo-molla', 'fis-p7-periodo', 'fis-p7-trasversale']);
});
