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

// ---------------------------------------------------------------------------
// Blocco B (lezioni 706–710)
// ---------------------------------------------------------------------------
const DB = FP.DATI_P7B;
const linee = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && (!tinta || q.tinta === tinta));
const lungo = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
// Gli archi « M x y A r r 0 a v x y » di un path: centro, raggio, estremi.
const archi = (nome) => grezze(nome).filter((q) => q.t === 'path').map((q) => {
  const n = q.d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  return { da: { x: n[0], y: n[1] }, r: n[2], a: { x: n[7], y: n[8] } };
});

test('la riflessione: sulla corda con l’estremo fisso l’impulso arriva dritto e torna capovolto', () => {
  const nome = 'fis-p7-riflessione';
  const { muro, righe, centro, h } = DB.riflessione;
  const corde = curve(nome, 'blu');
  assert.equal(corde.length, 2);
  corde.forEach((c, r) => {
    const yc = righe[r];
    const picco = c.punti.reduce((m, p) => (Math.abs(p.y - yc) > Math.abs(m.y - yc) ? p : m));
    assert.ok(vicino(picco.x, centro, 1.3), `riga ${r + 1}: il picco sta a ${centro}`);
    assert.ok(vicino(picco.y, r === 0 ? yc - h : yc + h, 0.2), r === 0 ? 'prima: impulso verso l’alto' : 'dopo: impulso capovolto');
    assert.ok(vicino(c.punti.at(-1).x, muro, 0.1), 'la corda arriva al muro');
  });
  const [verso, via] = frecce(nome, 'rosso').sort((a, b) => a.da.y - b.da.y);
  assert.ok(verso.a.x > verso.da.x && verso.da.y < righe[0], 'prima: va verso il muro');
  assert.ok(via.a.x < via.da.x && via.da.y > righe[1], 'dopo: torna indietro');
});

test('la rifrazione: in acqua bassa i fronti sono più vicini (λ più corta) e il raggio si piega verso la perpendicolare, con λ1 : sin θ1 = λ2 : sin θ2', () => {
  const nome = 'fis-p7-riflessione';
  const { confine, lambda1, lambda2, y0, raggio } = DB.rifrazione;
  const blu = linee(nome, 'blu');
  const sx = blu.filter((q) => Math.max(q.da.x, q.a.x) <= confine + 0.1);
  const dx = blu.filter((q) => Math.min(q.da.x, q.a.x) >= confine - 0.1);
  assert.equal(sx.length + dx.length, blu.length);
  const studia = (gruppo, lambda) => {
    const lungo0 = gruppo.reduce((m, q) => (lungo(q.da, q.a) > lungo(m.da, m.a) ? q : m));
    const w = { x: lungo0.a.x - lungo0.da.x, y: lungo0.a.y - lungo0.da.y };
    const l = Math.hypot(w.x, w.y);
    const u = { x: w.x / l, y: w.y / l };
    for (const q of gruppo) {
      const v = { x: q.a.x - q.da.x, y: q.a.y - q.da.y };
      assert.ok(Math.abs(u.x * v.y - u.y * v.x) / Math.hypot(v.x, v.y) < 0.02, 'fronti paralleli');
    }
    const n = { x: -u.y, y: u.x };
    const quote = gruppo.map((q) => ((q.da.x + q.a.x) / 2) * n.x + ((q.da.y + q.a.y) / 2) * n.y).sort((a, b) => a - b);
    for (let i = 1; i < quote.length; i++) assert.ok(vicino(quote[i] - quote[i - 1], lambda, 0.2), `λ: ${quote[i] - quote[i - 1]}`);
    // L'angolo fra il fronte e il confine verticale è lo stesso fra il raggio e la perpendicolare al confine.
    return { theta: Math.acos(Math.abs(u.y)), u };
  };
  const a = studia(sx, lambda1);
  const b = studia(dx, lambda2);
  assert.ok(lambda2 < lambda1 && b.theta < a.theta, 'più lenta, più corta, più vicina alla perpendicolare');
  assert.ok(vicino(Math.sin(a.theta) / Math.sin(b.theta), lambda1 / lambda2, 0.01));
  // I fronti delle due parti si toccano sul confine.
  for (const q of sx) {
    const p = [q.da, q.a].find((t) => vicino(t.x, confine, 0.1));
    if (p && p.y > y0 + 1) assert.ok(dx.some((r) => [r.da, r.a].some((t) => vicino(t.x, confine, 0.1) && vicino(t.y, p.y, 0.15))), `fronte spezzato a y = ${p.y}`);
  }
  // Il raggio rosso è perpendicolare ai fronti da tutte e due le parti e passa per il confine.
  const r1 = linee(nome, 'rosso').find((q) => vicino(q.a.x, confine) && vicino(q.a.y, raggio));
  const [r2] = frecce(nome, 'rosso').filter((f) => vicino(f.da.x, confine) && vicino(f.da.y, raggio));
  const perpendicolare = (q, u) => Math.abs((q.a.x - q.da.x) * u.x + (q.a.y - q.da.y) * u.y) / lungo(q.da, q.a) < 0.02;
  assert.ok(r1 && perpendicolare(r1, a.u), 'raggio in acqua profonda');
  assert.ok(r2 && perpendicolare(r2, b.u) && r2.a.x > r2.da.x, 'raggio in acqua bassa');
});

test('l’interferenza: la curva rossa è la somma punto per punto delle due onde; in fase ampiezza doppia, in opposizione zero', () => {
  const nome = 'fis-p7-interferenza';
  const { colonne, largo, righe, a } = DB.interferenza;
  const tutte = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false);
  colonne.forEach((x0, c) => {
    const nella = tutte.filter((q) => q.punti[0].x >= x0 - 0.1 && q.punti.at(-1).x <= x0 + largo + 0.1);
    const [o1, o2, somma] = righe.map((yc) => nella.find((q) => q.punti.every((p) => Math.abs(p.y - yc) <= 2 * a + 0.2)));
    assert.equal(o1.bordo, 'blu');
    assert.equal(o2.bordo, 'verde');
    assert.equal(somma.bordo, 'rosso');
    somma.punti.forEach((p, i) => {
      const s = righe[0] - o1.punti[i].y + (righe[1] - o2.punti[i].y);
      assert.ok(vicino(righe[2] - p.y, s, 0.15), `colonna ${c + 1}, x = ${p.x}`);
    });
    const ampiezza = Math.max(...somma.punti.map((p) => Math.abs(p.y - righe[2])));
    assert.ok(vicino(ampiezza, c === 0 ? 2 * a : 0, 0.15), `colonna ${c + 1}: ampiezza ${ampiezza}`);
  });
});

test('la diffrazione: con una fessura larga λ dietro il muro ci sono semicerchi a λ, 2λ, 3λ…; con una fessura di 5λ fronti dritti larghi come la fessura', () => {
  const nome = 'fis-p7-diffrazione';
  const { lambda, centro, pannelli } = DB.diffrazione;
  const muri = linee(nome, 'base');
  pannelli.forEach(({ muro, fessura }, i) => {
    const pezzi = muri.filter((q) => vicino(q.da.x, muro) && vicino(q.a.x, muro));
    assert.equal(pezzi.length, 2);
    const buco = Math.max(...pezzi.map((q) => Math.min(q.da.y, q.a.y))) - Math.min(...pezzi.map((q) => Math.max(q.da.y, q.a.y)));
    assert.ok(vicino(buco, fessura), `pannello ${i + 1}: fessura ${buco}`);
    // Prima del muro: fronti dritti a λ l'uno dall'altro, l'ultimo a λ dal muro.
    const prima = linee(nome, 'blu').filter((q) => vicino(q.da.x, q.a.x) && q.da.x < muro && q.da.x > muro - 80).map((q) => q.da.x).sort((a, b) => a - b);
    for (let k = 1; k < prima.length; k++) assert.ok(vicino(prima[k] - prima[k - 1], lambda));
    assert.ok(vicino(muro - prima.at(-1), lambda));
  });
  assert.equal(pannelli[0].fessura, lambda);
  assert.equal(pannelli[1].fessura, 5 * lambda);
  // Fessura stretta: semicerchi con il centro nella fessura, raggi λ, 2λ, ….
  const m0 = pannelli[0].muro;
  const semi = archi(nome).filter((q) => vicino(q.da.x, m0, 0.1) && vicino(q.a.x, m0, 0.1));
  assert.deepEqual(semi.map((q) => Math.round(q.r)), [1, 2, 3, 4, 5].map((k) => k * lambda));
  for (const q of semi) assert.ok(vicino(lungo(q.da, q.a), 2 * q.r, 0.2) && vicino((q.da.y + q.a.y) / 2, centro, 0.1));
  // Fessura larga: fronti dritti lunghi quanto la fessura, a λ, 2λ, … dal muro.
  const m1 = pannelli[1].muro;
  const dritti = linee(nome, 'blu').filter((q) => q.da.x > m1 && vicino(q.da.x, q.a.x));
  assert.deepEqual(dritti.map((q) => Math.round(q.da.x - m1)), [1, 2, 3, 4, 5].map((k) => k * lambda));
  for (const q of dritti) assert.ok(vicino(lungo(q.da, q.a), pannelli[1].fessura));
});

test('le onde stazionarie: nella riga n ci sono n + 1 nodi a L : n l’uno dall’altro e n ventri, quindi λ = 2 · L : n e f = n · f₁', () => {
  const nome = 'fis-p7-stazionarie';
  const { x0, L, righe, a } = DB.stazionarie;
  const c = cerchi(nome);
  const t = testi(nome);
  righe.forEach((yc, i) => {
    const n = i + 1;
    const nodi = c.filter((q) => q.bordo === 'rosso' && vicino(q.c.y, yc)).map((q) => q.c.x).sort((u, v) => u - v);
    assert.equal(nodi.length, n + 1, `riga ${n}: nodi`);
    nodi.forEach((x, k) => assert.ok(vicino(x, x0 + (k * L) / n, 0.1)));
    const ventri = c.filter((q) => q.bordo === 'ocra' && Math.abs(q.c.y - yc) <= a + 0.2);
    assert.equal(ventri.length, n, `riga ${n}: ventri`);
    for (const v of ventri) assert.ok(vicino(Math.abs(v.c.y - yc), a, 0.15), 'il ventre è il punto più lontano');
    // La corda: y = yc − a · sin(n · π · (x − x0) : L), ferma agli estremi.
    const corda = curve(nome, 'blu').find((q) => q.punti.every((p) => Math.abs(p.y - yc) <= a + 0.2));
    for (const p of corda.punti) assert.ok(vicino(yc - p.y, a * Math.sin((n * Math.PI * (p.x - x0)) / L), 0.08));
    // Fra due nodi vicini c'è mezza lunghezza d'onda.
    const lambda = 2 * (nodi[1] - nodi[0]);
    assert.ok(vicino(lambda, (2 * L) / n, 0.2));
    assert.ok(t.some((q) => vicino(q.p.y, yc + 9) && q.testo === (n === 1 ? 'f₁' : `f = ${n} · f₁`)));
  });
  assert.ok(t.some((q) => q.testo === 'λ = 2 · L') && t.some((q) => q.testo === 'λ = L') && t.some((q) => q.chiave === 'fis.p7.lambda3'));
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p7.lambda3', l), [2, 3], l);
});

test('il suono come onda di pressione: le particelle sono più fitte proprio dove la curva rossa della pressione ha i massimi', () => {
  const nome = 'fis-p7-pressione';
  const { x0, lambda, righe, quante, asse, pxP } = DB.pressione;
  const punti = cerchi(nome).filter((q) => q.bordo === 'base');
  assert.equal(punti.length, righe.length * quante);
  const riga = punti.filter((q) => vicino(q.c.y, righe[0])).map((q) => q.c.x).sort((u, v) => u - v);
  assert.equal(riga.length, quante);
  for (const y of righe) assert.deepEqual(punti.filter((q) => vicino(q.c.y, y)).map((q) => q.c.x).sort((u, v) => u - v), riga);
  const spazi = riga.slice(1).map((x, i) => ({ mezzo: (x + riga[i]) / 2, d: x - riga[i] }));
  const min = Math.min(...spazi.map((s) => s.d));
  const max = Math.max(...spazi.map((s) => s.d));
  const [curvaP] = curve(nome, 'rosso');
  for (const p of curvaP.punti) assert.ok(vicino(asse - p.y, pxP * FP.pressioneAria(p.x), 0.06));
  // Dove la pressione è massima (x0 + λ/2 + k · λ) gli spazi fra le particelle sono i più piccoli.
  for (let x = x0 + lambda / 2; x < riga.at(-1); x += lambda) {
    const vicini = spazi.filter((s) => Math.abs(s.mezzo - x) < 6);
    for (const s of vicini) assert.ok(vicino(s.d, min, 0.3), `compressione a ${x}: ${s.d}`);
    const alto = curvaP.punti.reduce((m, p) => (Math.abs(p.x - x) < Math.abs(m.x - x) ? p : m));
    assert.ok(vicino(alto.y, asse - pxP, 0.1), `pressione massima a ${x}`);
  }
  for (let x = x0 + lambda; x < riga.at(-1); x += lambda) {
    for (const s of spazi.filter((q) => Math.abs(q.mezzo - x) < 6)) assert.ok(vicino(s.d, max, 0.3), `rarefazione a ${x}`);
  }
  const t = testi(nome);
  assert.ok(vicino(t.find((q) => q.chiave === 'fis.p7.compressione').p.x, x0 + lambda / 2));
  assert.ok(vicino(t.find((q) => q.chiave === 'fis.p7.rarefazione').p.x, x0 + lambda));
  const quota = frecce(nome, 'rosso').map((f) => f.a.x).sort((u, v) => u - v);
  assert.ok(vicino(quota[1] - quota[0], lambda, 0.1) && vicino(quota[0], x0 + lambda / 2, 0.1), 'λ da compressione a compressione');
});

test('la velocità del suono: sette barre lunghe quanto i valori della tabella 17.1 di OpenStax, gas ocra, liquidi blu, solidi verdi', () => {
  const nome = 'fis-p7-velocita-suono';
  const { righe, x0, pxV, y0, passo, asse } = DB.velocita;
  // I valori copiati di nuovo dalla tabella 17.1 (gas a 0 °C, acqua dolce a 20 °C, solidi).
  const tabella = { 'fis.p7.gomma': 54, 'fis.p7.aria0': 331, 'fis.p7.elio0': 965, 'fis.p7.acquaDolce': 1480, 'fis.p7.piombo': 1960, 'fis.p7.alluminio': 5120, 'fis.p7.acciaio': 5960 };
  assert.deepEqual(Object.fromEntries(righe.map((r) => [r.chiave, r.v])), tabella);
  const barre = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && vicino(q.punti[0].x, x0) && q.punti[0].y > 28);
  assert.equal(barre.length, righe.length);
  const t = testi(nome);
  righe.forEach((r, i) => {
    const yc = y0 + i * passo;
    const b = barre.find((q) => vicino((q.punti[0].y + q.punti[2].y) / 2, yc));
    const fine = Math.max(...b.punti.map((p) => p.x));
    assert.ok(vicino(fine - x0, r.v * pxV, 0.06), `${r.chiave}: barra`);
    assert.equal(b.bordo, ['ocra', 'blu', 'verde'][r.stato]);
    assert.ok(t.some((q) => q.testo === String(r.v) && vicino(q.p.y, yc) && q.p.x > fine));
    assert.ok(t.some((q) => q.chiave === r.chiave && vicino(q.p.y, yc) && q.p.x < x0));
    if (i > 0) assert.ok(r.v > righe[i - 1].v, 'in ordine di velocità');
  });
  for (const v of [0, 2000, 4000, 6000]) assert.ok(t.some((q) => q.testo === String(v) && vicino(q.p.x, x0 + v * pxV) && q.p.y > asse));
  // Nell'acciaio il suono è circa 18 volte più veloce che nell'aria a 0 °C.
  assert.equal(Math.round(5960 / 331), 18);
});

// ---------------------------------------------------------------------------
// Blocco C (lezioni 711–714)
// ---------------------------------------------------------------------------
const DC = FP.DATI_P7C;

test('altezza, intensità e timbro: periodi, ampiezze e forma delle sei onde letti dal disegno', () => {
  const nome = 'fis-p7-timbro';
  const { colonne, largo, righe, a, piccola } = DC.timbro;
  const tutte = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false);
  const onda = (r, c) => tutte.find((q) => vicino(q.punti[0].x, colonne[c], 0.1) && q.punti.every((p) => Math.abs(p.y - righe[r]) <= a + 0.2));
  // Il numero di periodi: quante volte la curva sale passando per la linea di mezzo.
  const salite = (q, yc) => q.punti.filter((p, i) => i > 0 && q.punti[i - 1].y > yc + 1e-9 && p.y <= yc + 1e-9).length;
  const ampiezza = (q, yc) => Math.max(...q.punti.map((p) => Math.abs(p.y - yc)));
  const g = onda(0, 0), ac = onda(0, 1);
  assert.equal(salite(g, righe[0]) * 2, salite(ac, righe[0]), 'l’acuto ha frequenza doppia del grave');
  assert.ok(vicino(ampiezza(g, righe[0]), a, 0.1) && vicino(ampiezza(ac, righe[0]), a, 0.1), 'stessa ampiezza');
  const pi = onda(1, 0), fo = onda(1, 1);
  assert.equal(salite(pi, righe[1]), salite(fo, righe[1]), 'piano e forte: stessa frequenza');
  assert.ok(vicino(ampiezza(pi, righe[1]), piccola, 0.1) && vicino(ampiezza(fo, righe[1]), a, 0.1) && piccola < a);
  const pu = onda(2, 0), ar = onda(2, 1);
  assert.equal(salite(pu, righe[2]), salite(ar, righe[2]), 'timbro: stesso periodo');
  assert.ok(vicino(ampiezza(pu, righe[2]), a, 0.1) && vicino(ampiezza(ar, righe[2]), a, 0.2), 'timbro: stessa ampiezza');
  // La forma è diversa: la curva con le armoniche si allontana dalla sinusoide di almeno 3 punti.
  const scarto = Math.max(...ar.punti.map((p, i) => Math.abs(p.y - pu.punti[i].y)));
  assert.ok(scarto > 3, `scarto ${scarto}`);
  // Ogni onda con le armoniche torna uguale dopo un periodo.
  const n = ar.punti.length - 1;
  for (let i = 0; i <= n / 2; i++) assert.ok(vicino(ar.punti[i].y, ar.punti[i + n / 2].y, 0.15));
  assert.equal(largo % 2, 0);
});

test('l’eco: il suono fa andata e ritorno, 2 · 340 m a 340 m/s, e sull’asse del tempo l’eco cade a 2 s', () => {
  const nome = 'fis-p7-eco';
  const { x0, parete, d, v, pxS, asse } = DC.eco;
  assert.equal(FP.tempoEco(), (2 * d) / v);
  assert.equal(FP.tempoEco(), 2);
  const t = testi(nome);
  assert.ok(t.some((q) => q.testo === `d = ${d} m`) && t.some((q) => q.testo === `v = ${v} m/s`));
  const [andata] = frecce(nome, 'rosso');
  const [ritorno] = frecce(nome, 'blu');
  assert.ok(andata.a.x > andata.da.x && ritorno.a.x < ritorno.da.x, 'andata verso la parete, ritorno verso la sorgente');
  // La tacca di ogni secondo sta a pxS punti; le barre del grido e dell'eco a 0 e 2 s.
  for (let s = 0; s <= 2; s++) assert.ok(t.some((q) => q.testo === String(s) && vicino(q.p.x, x0 + s * pxS) && q.p.y > asse));
  const barre = grezze(nome).filter((q) => q.t === 'linea' && q.spessore === 3);
  const rossa = barre.find((q) => q.tinta === 'rosso'), blu = barre.find((q) => q.tinta === 'blu');
  assert.ok(vicino(rossa.da.x, x0) && vicino(blu.da.x, x0 + 2 * pxS));
  // La quota d va dalla sorgente alla parete.
  const quota = frecce(nome, 'base').filter((f) => vicino(f.da.y, f.a.y) && f.da.y < asse).map((f) => f.a.x).sort((p, q) => p - q);
  assert.deepEqual(quota, [x0, parete]);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p7.tempoEco', l), [2, 2], l);
});

test('l’effetto Doppler: cerchi con centri che avanzano con la sorgente; davanti i fronti distano (1 − 0,4) · λ, dietro (1 + 0,4) · λ', () => {
  const nome = 'fis-p7-doppler';
  const { yc, lambda, rapporto, fronti, ascoltatori } = DC.doppler;
  const blu = cerchi(nome).filter((q) => q.bordo === 'blu' && !q.riempi).sort((p, q) => q.r - p.r);
  assert.equal(blu.length, fronti);
  blu.forEach((q, i) => {
    assert.ok(vicino(q.r, (fronti - i) * lambda), `raggio ${i}`);
    if (i > 0) assert.ok(vicino(q.c.x - blu[i - 1].c.x, rapporto * lambda, 0.05), 'il centro avanza di vs · T');
    assert.ok(vicino(q.c.y, yc));
  });
  const davanti = blu.map((q) => q.c.x + q.r);
  const dietro = blu.map((q) => q.c.x - q.r);
  for (let i = 1; i < fronti; i++) {
    assert.ok(vicino(davanti[i - 1] - davanti[i], (1 - rapporto) * lambda, 0.05), 'davanti più fitti');
    assert.ok(vicino(dietro[i] - dietro[i - 1], (1 + rapporto) * lambda, 0.05), 'dietro più radi');
  }
  // La sorgente è dentro il cerchio più piccolo e la freccia rossa va verso destra.
  const sorgente = cerchi(nome).find((q) => q.riempi === 'rosso');
  assert.ok(vicino(sorgente.c.x - blu.at(-1).c.x, rapporto * lambda, 0.05));
  const [mossa] = frecce(nome, 'rosso');
  assert.ok(mossa.a.x > mossa.da.x);
  const verdi = cerchi(nome).filter((q) => q.riempi === 'verde').map((q) => q.c.x).sort((p, q) => p - q);
  assert.deepEqual(verdi, ascoltatori);
  assert.ok(verdi[0] < Math.min(...dietro) && verdi[1] > Math.max(...davanti), 'gli ascoltatori stanno fuori da tutti i fronti');
});

test('la scala dei decibel: gli esempi della tabella 17.2 di OpenStax a 2 punti per dB e i limiti svizzeri in rosso al loro livello', () => {
  const nome = 'fis-p7-decibel';
  const { esempi, limiti, asse, y0, pxDb } = DC.decibel;
  // I valori copiati di nuovo dalle fonti: OpenStax tabella 17.2; Suva 85; V-NISSG 93, 100 e 125.
  assert.deepEqual(esempi.map((e) => e[0]), [0, 20, 40, 60, 80, 100, 120, 140]);
  assert.deepEqual(limiti.map((e) => e[0]), [85, 93, 100, 125]);
  const t = testi(nome);
  for (const [db, chiave] of esempi) {
    const n = t.find((q) => q.testo === String(db) && q.p.x > asse);
    assert.ok(n && vicino(n.p.y, y0 - db * pxDb), `${db} dB`);
    assert.ok(t.some((q) => q.chiave === chiave && vicino(q.p.y, n.p.y) && q.p.x > n.p.x));
  }
  const rosse = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'rosso');
  for (const [db, chiave] of limiti) {
    assert.ok(rosse.some((q) => vicino(q.da.y, y0 - db * pxDb) && vicino(q.a.x, asse)), `${db} dB(A)`);
    const s = t.find((q) => q.chiave === chiave);
    assert.ok(vicino(s.p.y, y0 - db * pxDb) && s.p.x < asse);
    for (const l of LINGUE) assert.equal(numeri(chiave, l)[0], db, `${chiave} ${l}`);
  }
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p7-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P7;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…14, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 14 }, (_, i) => i + 1));
  // In ogni lingua, i numeri scritti sotto il nome del blocco sono proprio le sue lezioni.
  const espandi = (s) => {
    const r = s.match(/(\d+)–(\d+)/);
    if (r) return Array.from({ length: Number(r[2]) - Number(r[1]) + 1 }, (_, i) => Number(r[1]) + i);
    return (s.match(/\d+/g) || []).map(Number);
  };
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    const titolo = t.find((q) => q.chiave === b.chiave);
    assert.equal(titolo.testo, String(i + 1), `${b.chiave}: numerato ${i + 1}`);
    assert.ok(vicino(titolo.p.x, x) && vicino(titolo.p.y, y - 8), `${b.chiave}: nel suo riquadro`);
    const lez = t.find((q) => q.chiave === b.lezioni);
    assert.ok(vicino(lez.p.x, x) && vicino(lez.p.y, y + 10), `${b.lezioni}: sotto il nome`);
    for (const l of LINGUE) assert.deepEqual(espandi(DICT[l][b.lezioni]), b.numeri, `${b.lezioni} (${l})`);
    const r = grezze(nome).find((q) => q.t === 'poly' && q.riempi === b.riempi && vicino(q.punti[0].x, x - largo / 2) && vicino(q.punti[0].y, y - alto / 2));
    assert.ok(r, `${b.chiave}: il riquadro`);
    assert.ok(x - largo / 2 >= 2 && x + largo / 2 <= 398, `${b.chiave}: dentro la figura`);
    // Il nome del blocco ci sta nel riquadro in ogni lingua, con almeno 6 punti d'aria per parte.
    for (const l of LINGUE) assert.ok(DICT[l][b.chiave].length * 12 * 0.55 <= largo - 12, `${b.chiave} (${l}): troppo lungo`);
  });
  // Sei raggi: ognuno parte dal bordo dell'ellisse e arriva al bordo di un riquadro diverso.
  const raggi = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  assert.equal(raggi.length, 6);
  const sullEllisse = (p) => vicino(((p.x - centro.x) / centro.rx) ** 2 + ((p.y - centro.y) / centro.ry) ** 2, 1, 0.03);
  const sulRiquadro = (p, [x, y]) => {
    const dx = Math.abs(p.x - x) - largo / 2, dy = Math.abs(p.y - y) - alto / 2;
    return (Math.abs(dx) <= 0.06 && dy <= 0.06) || (Math.abs(dy) <= 0.06 && dx <= 0.06);
  };
  const toccati = raggi.map((q) => {
    assert.ok(sullEllisse(q.da), 'il raggio parte dall’ellisse');
    const i = centri.findIndex((c) => sulRiquadro(q.a, c));
    assert.ok(i >= 0, 'il raggio arriva a un riquadro');
    return i;
  });
  assert.deepEqual(toccati.sort(), [0, 1, 2, 3, 4, 5]);
  assert.ok(t.some((q) => q.chiave === 'fis.p7.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p7.mappaCentro'], l), [7], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p7.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p7.'));
  assert.equal(chiavi.length, 123);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p7-decibel', 'fis-p7-diffrazione', 'fis-p7-doppler', 'fis-p7-eco', 'fis-p7-interferenza', 'fis-p7-lunghezza', 'fis-p7-mappa', 'fis-p7-onda', 'fis-p7-pendolo-molla', 'fis-p7-periodo', 'fis-p7-pressione', 'fis-p7-riflessione', 'fis-p7-stazionarie', 'fis-p7-timbro', 'fis-p7-trasversale', 'fis-p7-velocita-suono']);
});
