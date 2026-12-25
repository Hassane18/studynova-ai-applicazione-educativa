// Le figure del corso completo di fisica, parte 3 (fis-p3-*, es-fis-p3-*).
// Primo: ogni figura riletta dal disegno (il carrello fotografato ogni secondo, il treno e il passeggero,
// l'asse delle posizioni, le tre traiettorie, la strada da casa a scuola). Secondo: le parole nelle quattro
// lingue, con i numeri scritti come li scrive ogni lingua. Terzo: le scritte, che non devono toccarsi né
// toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP3.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p3-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const D = FP.DATI_P3A;

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('il movimento: il carrello fotografato ogni secondo, sempre più lontano dall’albero, 4 m al secondo', () => {
  const { albero, px, strada, largo } = FP.MOTO;
  const g = grezze('fis-p3-moto');
  const t = testi('fis-p3-moto');
  const carrelli = g.filter((q) => q.t === 'poly' && vicino(q.punti[1].x - q.punti[0].x, largo)).sort((a, b) => a.punti[0].x - b.punti[0].x);
  assert.equal(carrelli.length, D.moto.tempi.length);
  const posizioni = carrelli.map((q) => ((q.punti[0].x + q.punti[1].x) / 2 - albero) / px);
  assert.deepEqual(posizioni, D.moto.distanze);
  // Un intervallo di tempo uguale, uno spostamento uguale: 4 m ogni secondo.
  for (let i = 1; i < posizioni.length; i++) {
    assert.ok(vicino((posizioni[i] - posizioni[i - 1]) / (D.moto.tempi[i] - D.moto.tempi[i - 1]), 4));
  }
  carrelli.forEach((q, i) => {
    const x = (q.punti[0].x + q.punti[1].x) / 2;
    assert.ok(q.punti[2].y <= strada, 'il carrello sta sopra la strada');
    assert.ok(t.some((s) => s.testo === `t = ${D.moto.tempi[i]} s` && vicino(s.p.x, x)), `t = ${D.moto.tempi[i]} s sopra il carrello`);
    assert.ok(t.some((s) => s.testo === `${D.moto.distanze[i]} m` && vicino(s.p.x, x) && s.p.y > strada), `${D.moto.distanze[i]} m sotto`);
  });
  // L'ultimo carrello è quello rosso, l'adesso; l'albero sta a 0 m.
  assert.equal(carrelli.at(-1).riempi, 'pienoRosso');
  assert.ok(g.some((q) => q.t === 'cerchio' && q.riempi === 'pienoVerde' && vicino(q.c.x, albero)));
  assert.ok(t.some((s) => s.testo === '0 m' && vicino(s.p.x, albero)));
});

test('il sistema di riferimento: 80 km/h del treno più 5 km/h del passeggero fanno 85 km/h rispetto ai binari', () => {
  const { vagone, freccia } = FP.TRENO;
  const [vx, vy, vw, vh] = vagone;
  const g = grezze('fis-p3-treno');
  const frecce = g.filter((q) => q.t === 'freccia');
  const rossa = frecce.find((f) => f.tinta === 'rosso');
  const verde = frecce.find((f) => f.tinta === 'verde');
  // Tutte e due verso destra: il passeggero cammina nello stesso verso del treno.
  assert.ok(rossa.a.x > rossa.da.x && vicino(rossa.a.y, rossa.da.y));
  assert.ok(verde.a.x > verde.da.x && vicino(verde.a.y, verde.da.y));
  assert.ok(vicino(verde.da.x, freccia[0]) && vicino(verde.a.x, freccia[1]));
  // La freccia del passeggero sta dentro il vagone, quella del treno sopra.
  assert.ok(verde.da.x > vx && verde.a.x < vx + vw && verde.da.y > vy && verde.da.y < vy + vh);
  assert.ok(rossa.da.y < vy);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.trenoV'], l), [D.treno.treno], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.passeggeroV'], l), [D.treno.passeggero], l);
    const [a, b, c] = A.numeriIn(DICT[l]['fis.p3.somma85'], l);
    assert.ok(a === D.treno.treno && b === D.treno.passeggero && c === a + b, l);
  }
});

test('la posizione: le tacche da −5 a +5 m, O nell’origine, A a +3 m e B a −2 m', () => {
  const { o, px, y } = FP.ASSE;
  const g = grezze('fis-p3-asse');
  const t = testi('fis-p3-asse');
  for (let m = D.asse.min; m <= D.asse.max; m++) {
    const x = o + m * px;
    assert.ok(g.some((q) => q.t === 'linea' && vicino(q.da.x, x) && vicino(q.a.x, x)), `tacca ${m}`);
    const scritto = m < 0 ? `−${-m}` : String(m);
    assert.ok(t.some((s) => s.testo === scritto && vicino(s.p.x, x) && s.p.y > y), `numero ${m}`);
  }
  assert.ok(t.some((s) => s.testo === 'O' && vicino(s.p.x, o)));
  const punto = (tinta) => g.find((q) => q.t === 'cerchio' && q.riempi === tinta);
  assert.ok(vicino((punto('blu').c.x - o) / px, D.asse.a) && vicino(punto('blu').c.y, y));
  assert.ok(vicino((punto('rosso').c.x - o) / px, D.asse.b) && vicino(punto('rosso').c.y, y));
  // Le scritte dicono lo stesso numero, con il segno.
  assert.ok(t.some((s) => s.testo === `A: x = +${D.asse.a} m` && vicino(s.p.x, punto('blu').c.x)));
  assert.ok(t.some((s) => s.testo === `B: x = −${-D.asse.b} m` && vicino(s.p.x, punto('rosso').c.x)));
  // L'asse è orientato: la freccia punta verso destra, cioè verso le posizioni positive.
  const asse = g.find((q) => q.t === 'freccia');
  assert.ok(asse.a.x > asse.da.x && asse.a.x > o + D.asse.max * px);
});

test('le traiettorie: il corpo sta sulla sua traiettoria e la freccia la segue', () => {
  const g = grezze('fis-p3-traiettorie');
  // Rettilinea: il pallino sulla retta tratteggiata, la freccia parallela.
  const retta = g.find((q) => q.t === 'linea' && q.tratteggio);
  const palla1 = g.find((q) => q.t === 'cerchio' && q.bordo === 'blu');
  const freccia1 = g.find((q) => q.t === 'freccia' && q.tinta === 'blu');
  const croce = (u, v) => u.x * v.y - u.y * v.x;
  const dir = { x: retta.a.x - retta.da.x, y: retta.a.y - retta.da.y };
  assert.ok(Math.abs(croce(dir, { x: palla1.c.x - retta.da.x, y: palla1.c.y - retta.da.y })) / Math.hypot(dir.x, dir.y) < 0.5, 'sulla retta');
  assert.ok(Math.abs(croce(dir, { x: freccia1.a.x - freccia1.da.x, y: freccia1.a.y - freccia1.da.y })) / Math.hypot(dir.x, dir.y) < 0.3, 'parallela');
  // Circolare: il pallino sul cerchio tratteggiato, la freccia tangente (orizzontale in cima).
  const { cy, r } = FP.TRAIETTORIE.cerchio;
  const giro = g.find((q) => q.t === 'cerchio' && q.tratteggio);
  assert.ok(vicino(giro.r, r) && vicino(giro.c.y, cy));
  const palla2 = g.find((q) => q.t === 'cerchio' && q.riempi === 'pienoVerde');
  assert.ok(vicino(Math.hypot(palla2.c.x - giro.c.x, palla2.c.y - giro.c.y), r), 'sul cerchio');
  const freccia2 = g.find((q) => q.t === 'freccia' && q.tinta === 'verde');
  assert.ok(vicino(freccia2.da.y, freccia2.a.y) && vicino(palla2.c.x, giro.c.x), 'tangente in cima');
  // Curvilinea: la curva quadratica tratteggiata; il pallino nel suo punto più alto (t = 1/2).
  const curva = g.find((q) => q.t === 'path' && q.tratteggio);
  const n = curva.d.match(/-?\d+(\.\d+)?/g).map(Number);
  const [x0, y0, xc, yc, x1, y1] = n;
  const cima = { x: (x0 + 2 * xc + x1) / 4, y: (y0 + 2 * yc + y1) / 4 };
  const palla3 = g.find((q) => q.t === 'cerchio' && q.riempi === 'pienoRosso');
  assert.ok(vicino(palla3.c.x, cima.x) && vicino(palla3.c.y, cima.y), 'nel punto più alto');
  assert.ok(vicino(y0, y1), 'parte e arriva alla stessa altezza');
  const freccia3 = g.find((q) => q.t === 'freccia' && q.tinta === 'rosso');
  assert.ok(vicino(freccia3.da.y, freccia3.a.y) && freccia3.a.x > freccia3.da.x, 'in cima la palla va orizzontale');
  // Il punto di controllo resta dentro la figura.
  assert.ok(yc >= 0 && xc <= F.figura('fis-p3-traiettorie').w);
  const t = testi('fis-p3-traiettorie');
  for (const k of ['fis.p3.rettilinea', 'fis.p3.circolare', 'fis.p3.curvilinea']) assert.ok(t.some((s) => s.chiave === k));
});

test('lo spazio percorso: 300 m verso est più 400 m verso nord, in scala; la linea d’aria è 500 m', () => {
  const { k, partenza } = FP.PERCORSO;
  const g = grezze('fis-p3-percorso');
  const rosse = g.filter((q) => q.t === 'freccia' && q.tinta === 'rosso');
  assert.equal(rosse.length, 2);
  const [primo, secondo] = rosse;
  assert.ok(vicino(primo.da.x, partenza[0]) && vicino(primo.da.y, partenza[1]));
  // Verso est (destra) e poi verso nord (su), e il secondo tratto parte dove finisce il primo.
  assert.ok(vicino(primo.da.y, primo.a.y) && primo.a.x > primo.da.x);
  assert.ok(vicino(secondo.da.x, secondo.a.x) && secondo.a.y < secondo.da.y);
  assert.ok(vicino(secondo.da.x, primo.a.x) && vicino(secondo.da.y, primo.a.y));
  const lung = (f) => Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y) / k;
  assert.ok(vicino(lung(primo), D.percorso.est) && vicino(lung(secondo), D.percorso.nord));
  const aria = g.find((q) => q.t === 'linea' && q.tratteggio);
  assert.ok(vicino(aria.da.x, primo.da.x) && vicino(aria.a.x, secondo.a.x) && vicino(aria.a.y, secondo.a.y));
  const dAria = Math.hypot(aria.a.x - aria.da.x, aria.a.y - aria.da.y) / k;
  assert.ok(vicino(dAria, Math.hypot(D.percorso.est, D.percorso.nord)) && vicino(dAria, 500, 1e-9));
  // Il nord in alto.
  const nord = g.find((q) => q.t === 'freccia' && q.tinta === 'tenue');
  assert.ok(vicino(nord.da.x, nord.a.x) && nord.a.y < nord.da.y);
  assert.ok(testi('fis-p3-percorso').some((s) => s.testo === 'N' && vicino(s.p.x, nord.a.x)));
  for (const l of LINGUE) {
    const [a, b, c] = A.numeriIn(DICT[l]['fis.p3.somma700'], l);
    assert.ok(a === D.percorso.est && b === D.percorso.nord && c === a + b, l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.lineaAria'], l), [500], l);
  }
});

test('lo spostamento: andata da 1 a 6 m e ritorno a 3 m, in scala; spazio percorso 8 m, spostamento +2 m', () => {
  const D2 = FP.DATI_P3B.spostamento;
  const { o, px, asse } = FP.SPOSTAMENTO;
  const g = grezze('fis-p3-spostamento');
  const m = (x) => (x - o) / px;
  const rosse = g.filter((q) => q.t === 'freccia' && q.tinta === 'rosso');
  assert.equal(rosse.length, 2);
  const [andata, ritorno] = rosse;
  assert.ok(vicino(m(andata.da.x), D2.partenza) && vicino(m(andata.a.x), D2.svolta), 'andata da 1 a 6 m');
  assert.ok(vicino(m(ritorno.da.x), D2.svolta) && vicino(m(ritorno.a.x), D2.arrivo), 'ritorno da 6 a 3 m');
  assert.ok(andata.a.x > andata.da.x && ritorno.a.x < ritorno.da.x, 'prima avanti, poi indietro');
  const percorso = Math.abs(m(andata.a.x) - m(andata.da.x)) + Math.abs(m(ritorno.a.x) - m(ritorno.da.x));
  const blu = g.find((q) => q.t === 'freccia' && q.tinta === 'blu');
  const spost = m(blu.a.x) - m(blu.da.x);
  assert.ok(vicino(percorso, 8) && vicino(spost, 2), `${percorso} m e ${spost} m`);
  // La freccia blu parte dove parte la strada e finisce dove finisce.
  assert.ok(vicino(blu.da.x, andata.da.x) && vicino(blu.a.x, ritorno.a.x));
  // I pallini sull'asse: verde alla partenza, blu all'arrivo; le tacche da 0 a 8 m.
  const pallino = (tinta) => g.find((q) => q.t === 'cerchio' && q.riempi === tinta);
  assert.ok(vicino(m(pallino('verde').c.x), D2.partenza) && vicino(pallino('verde').c.y, asse));
  assert.ok(vicino(m(pallino('blu').c.x), D2.arrivo) && vicino(pallino('blu').c.y, asse));
  const t = testi('fis-p3-spostamento');
  for (let k = 0; k <= 8; k++) assert.ok(t.some((s) => s.testo === String(k) && vicino(m(s.p.x), k) && s.p.y > asse), `tacca ${k}`);
  assert.ok(t.some((s) => s.testo === `Δx = +${D2.arrivo - D2.partenza} m`));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.somma8'], l), [5, 3, 8], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.delta2'], l), [D2.arrivo, D2.partenza, D2.arrivo - D2.partenza], l);
  }
});

test('il tempo: gli istanti 4 s e 16 s sui loro punti della linea del tempo, il tratto blu fra loro è Δt = 12 s', () => {
  const D2 = FP.DATI_P3B.tempo;
  const { o, px, asse } = FP.TEMPO;
  const g = grezze('fis-p3-tempo');
  const s = (x) => (x - o) / px;
  const verde = g.find((q) => q.t === 'cerchio' && q.riempi === 'verde');
  const rosso = g.find((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  assert.ok(vicino(s(verde.c.x), D2.inizio) && vicino(s(rosso.c.x), D2.fine));
  assert.ok(vicino(verde.c.y, asse) && vicino(rosso.c.y, asse));
  // Il tratto blu spesso sull'asse è proprio l'intervallo fra i due istanti.
  const tratto = g.find((q) => q.t === 'linea' && q.tinta === 'blu' && q.spessore >= 4);
  assert.ok(vicino(s(tratto.da.x), D2.inizio) && vicino(s(tratto.a.x), D2.fine) && vicino(tratto.da.y, asse));
  const t = testi('fis-p3-tempo');
  assert.ok(t.some((x) => x.testo === `Δt = ${D2.fine} s − ${D2.inizio} s = ${D2.fine - D2.inizio} s`));
  assert.ok(t.some((x) => x.testo === `t₀ = ${D2.inizio} s` && vicino(x.p.x, verde.c.x)));
  assert.ok(t.some((x) => x.testo === `t₁ = ${D2.fine} s` && vicino(x.p.x, rosso.c.x)));
  for (let k = 0; k <= D2.max; k += 2) assert.ok(t.some((x) => x.testo === String(k) && vicino(s(x.p.x), k)), `secondo ${k}`);
});

test('la velocità: nello stesso tempo A fa 50 m e B 80 m, in scala sul righello; v = d : t in ogni lingua', () => {
  const D2 = FP.DATI_P3B.velocita;
  const { o, px } = FP.VELOCITA;
  const g = grezze('fis-p3-velocita');
  const m = (x) => (x - o) / px;
  const blu = g.find((q) => q.t === 'freccia' && q.tinta === 'blu');
  const rossa = g.find((q) => q.t === 'freccia' && q.tinta === 'rosso');
  assert.ok(vicino(m(blu.da.x), 0) && vicino(m(blu.a.x), D2.a));
  assert.ok(vicino(m(rossa.da.x), 0) && vicino(m(rossa.a.x), D2.b));
  assert.ok(rossa.a.x > blu.a.x, 'B arriva più lontano');
  const t = testi('fis-p3-velocita');
  for (let k = 0; k <= 100; k += 20) assert.ok(t.some((x) => x.testo === String(k) && vicino(m(x.p.x), k)), `${k} m`);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.velA'], l), [D2.a, D2.tempo, D2.a / D2.tempo], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.velB'], l), [D2.b, D2.tempo, D2.b / D2.tempo], l);
  }
});

test('la velocità media: i tre tratti della gita in scala sulla barra del tempo, 18 km in 2 h = 9 km/h', () => {
  const { tratti } = FP.DATI_P3B.media;
  const { o, pxMin, barra } = FP.MEDIA;
  const g = grezze('fis-p3-media');
  const blocchi = g.filter((q) => q.t === 'poly' && vicino(q.punti[0].y, barra[0]) && vicino(q.punti[2].y, barra[1])).sort((a, b) => a.punti[0].x - b.punti[0].x);
  assert.equal(blocchi.length, tratti.length);
  let t = 0;
  blocchi.forEach((q, i) => {
    assert.ok(vicino((q.punti[0].x - o) / pxMin, t) && vicino((q.punti[1].x - q.punti[0].x) / pxMin, tratti[i].min), `tratto ${i + 1}`);
    assert.equal(q.riempi, tratti[i].km === 0 ? 'pienoOcra' : 'pieno');
    t += tratti[i].min;
  });
  const km = tratti.reduce((a, b) => a + b.km, 0);
  assert.ok(km === 18 && t === 120 && km / (t / 60) === 9);
  const tx = testi('fis-p3-media');
  for (const tr of tratti.filter((x) => x.km > 0)) assert.ok(tx.some((x) => x.testo === `${tr.km} km`));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.media18'], l), [12, 6, km], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.media2h'], l), [t, t / 60], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.media9'], l), [km, t / 60, km / (t / 60)], l);
  }
});

test('il tachimetro: le tacche da 0 a 140 km/h sull’arco, la lancetta su 50 km/h', () => {
  const { v, max } = FP.DATI_P3B.tachimetro;
  const { c, r, inizio, ampiezza } = FP.TACHIMETRO;
  const g = grezze('fis-p3-tachimetro');
  // Rilegge il valore di un punto dal suo angolo attorno al centro.
  const valore = (p) => {
    let a = (Math.atan2(c.y - p.y, p.x - c.x) * 180) / Math.PI;
    // Le tacche vanno da inizio (225°) a inizio − ampiezza (−45°): gli angoli si portano fra −90° e 270°.
    if (a <= inizio - ampiezza - 45) a += 360;
    return ((inizio - a) / ampiezza) * max;
  };
  const lancetta = g.find((q) => q.t === 'linea' && q.tinta === 'rosso');
  assert.ok(vicino(lancetta.da.x, c.x) && vicino(lancetta.da.y, c.y));
  assert.ok(Math.abs(valore(lancetta.a) - v) < 0.2, `la lancetta segna ${valore(lancetta.a)}`);
  const t = testi('fis-p3-tachimetro');
  for (let k = 0; k <= max; k += 20) {
    const s = t.find((x) => x.testo === String(k));
    assert.ok(s && Math.abs(valore(s.p) - k) < 0.3, `numero ${k}`);
  }
  const tacche = g.filter((q) => q.t === 'linea' && q.tinta === 'base');
  assert.equal(tacche.length, max / 10 + 1);
  for (const q of tacche) assert.ok(Math.hypot(q.a.x - c.x, q.a.y - c.y) <= r + 0.1, 'la tacca resta dentro il quadrante');
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.istantanea50'], l), [v], l);
});

// La scala di un grafico disegnato con piano, letta dai numeri sugli assi (corpo 11).
function scalaAssi(nome) {
  const n = testi(nome).filter((q) => q.corpo === 11 && /^\d+$/.test(q.testo));
  const retta = (arr, k, sp) => {
    const o = arr.slice().sort((a, b) => Number(a.testo) - Number(b.testo));
    const v0 = Number(o[0].testo), v1 = Number(o[o.length - 1].testo);
    const b = (o[o.length - 1].p[k] - o[0].p[k]) / (v1 - v0);
    const a = o[0].p[k] - sp - b * v0;
    for (const q of o) assert.ok(vicino(a + b * Number(q.testo) + sp, q.p[k], 0.2), `${nome}: numero ${q.testo} fuori scala`);
    return { a, b };
  };
  const x = retta(n.filter((q) => q.ancora === 'mezzo'), 'x', 0);
  const y = retta(n.filter((q) => q.ancora === 'fine'), 'y', 4);
  return { x: (px) => (px - x.a) / x.b, y: (px) => (px - y.a) / y.b };
}

test('da km/h a m/s: 1 km = 1000 m, 1 h = 3600 s, e 72 km/h diventano 20 m/s dividendo per 3,6', () => {
  const { kmh, metri, secondi } = FP.DATI_P3C.kmh;
  const { riga, sx, dx } = FP.KMH;
  const ms = (kmh * metri) / secondi;
  assert.ok(ms === 20 && secondi / metri === 3.6);
  const t = testi('fis-p3-kmh');
  for (const x of [`1 km = ${metri} m`, `1 h = ${secondi} s`]) assert.ok(t.some((q) => q.testo === x), x);
  const dentro = (q, [x0, x1]) => q.p.x > x0 && q.p.x < x1 && q.p.y > riga[0] && q.p.y < riga[1];
  assert.ok(t.some((q) => q.testo === `${kmh} km/h` && dentro(q, sx)), 'i km/h nel riquadro di sinistra');
  assert.ok(t.some((q) => q.testo === `${ms} m/s` && dentro(q, dx)), 'i m/s nel riquadro di destra');
  const f = grezze('fis-p3-kmh').find((q) => q.t === 'freccia');
  assert.ok(f.tinta === 'rosso' && f.da.x > sx[1] && f.a.x < dx[0] && f.a.x > f.da.x, 'la freccia va dai km/h ai m/s');
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.kmh72'], l), [kmh, kmh * metri, secondi, ms], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.diviso36'], l), [secondi / metri], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.kmhRegola'], l), [secondi / metri], l);
  }
});

test('da m/s a km/h: sul righello doppio ogni numero di sotto è quello di sopra per 3,6', () => {
  const { max, passo, evidenza } = FP.DATI_P3C.scala;
  const { o, px, sopra, sotto } = FP.SCALA;
  const t = testi('fis-p3-scala').filter((q) => /^\d+$/.test(q.testo));
  const su = t.filter((q) => q.p.y < sopra).sort((a, b) => a.p.x - b.p.x);
  const giu = t.filter((q) => q.p.y > sotto).sort((a, b) => a.p.x - b.p.x);
  assert.equal(su.length, max / passo + 1);
  assert.equal(giu.length, su.length);
  su.forEach((q, i) => {
    const v = Number(q.testo);
    assert.ok(vicino((q.p.x - o) / px, v), `${v} m/s al suo posto`);
    assert.ok(vicino(giu[i].p.x, q.p.x) && Math.abs(Number(giu[i].testo) - v * 3.6) < 1e-9, `${v} m/s = ${giu[i].testo} km/h`);
  });
  const f = grezze('fis-p3-scala').find((q) => q.t === 'freccia');
  assert.ok(f.tinta === 'rosso' && vicino((f.da.x - o) / px, evidenza) && vicino(f.a.x, f.da.x) && f.da.y < f.a.y, 'la freccia rossa scende da 10 m/s ai km/h');
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.ms1'], l), [1, 3.6], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.ms10'], l), [evidenza, 3.6, evidenza * 3.6], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.per36'], l), [3.6], l);
  }
});

test('il moto uniforme: un corpo fa 10 m ogni secondo, l’altro spazi sempre più grandi; tutti e due 40 m in 4 s', () => {
  const { tempi, uniforme, vario } = FP.DATI_P3C.uniforme;
  const { o, px, righe } = FP.UNIFORME;
  const g = grezze('fis-p3-uniforme');
  const passi = (pos) => pos.slice(1).map((m, i) => m - pos[i]);
  [[uniforme, righe[0], 'blu'], [vario, righe[1], 'rosso']].forEach(([pos, y, tinta]) => {
    const pallini = g.filter((q) => q.t === 'cerchio' && vicino(q.c.y, y)).sort((a, b) => a.c.x - b.c.x);
    assert.deepEqual(pallini.map((q) => Math.round(((q.c.x - o) / px) * 10) / 10), pos, `posizioni (${tinta})`);
    assert.ok(pallini.every((q) => q.bordo === tinta));
    const t = testi('fis-p3-uniforme');
    pallini.forEach((q, i) => assert.ok(t.some((x) => x.testo === `${tempi[i]} s` && vicino(x.p.x, q.c.x) && x.p.y < y), `${tempi[i]} s sopra il pallino`));
    passi(pos).forEach((d, i) => assert.ok(t.some((x) => x.testo === `${d} m` && x.tinta === tinta && x.p.x > pallini[i].c.x && x.p.x < pallini[i + 1].c.x && x.p.y > y), `${d} m fra due pallini`));
  });
  assert.ok(passi(uniforme).every((d) => d === passi(uniforme)[0]), 'spazi uguali in tempi uguali');
  passi(vario).slice(1).forEach((d, i) => assert.ok(d > passi(vario)[i], 'spazi sempre più grandi'));
  assert.ok(uniforme.at(-1) === 40 && vario.at(-1) === 40 && tempi.at(-1) === 4);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.uniforme10'], l), [10], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.stessa40'], l), [40, 4, 40 / 4], l);
  }
});

test('la legge oraria: x = 10 m + 5 m/s · t sull’asse e nella tabella', () => {
  const { x0, v, tempi } = FP.DATI_P3C.legge;
  const { o, px, asse, tabella } = FP.LEGGE;
  const g = grezze('fis-p3-legge');
  const t = testi('fis-p3-legge');
  assert.ok(t.some((q) => q.testo === `x = ${x0} m + ${v} m/s · t`));
  const pallini = g.filter((q) => q.t === 'cerchio' && vicino(q.c.y, asse)).sort((a, b) => a.c.x - b.c.x);
  assert.deepEqual(pallini.map((q) => (q.c.x - o) / px), tempi.map((s) => x0 + v * s));
  assert.equal(pallini[0].riempi, 'verde');
  pallini.forEach((q, i) => assert.ok(t.some((x) => x.testo === `t = ${tempi[i]} s` && vicino(x.p.x, q.c.x) && x.p.y < asse), `t = ${tempi[i]} s sopra la sua posizione`));
  assert.ok(t.some((q) => q.testo === `x₀ = ${x0} m` && vicino(q.p.x, pallini[0].c.x)));
  for (const q of t.filter((x) => /^\d+$/.test(x.testo) && x.p.y > asse && x.p.y < tabella.y)) assert.ok(vicino((q.p.x - o) / px, Number(q.testo)), `numero ${q.testo} dell’asse`);
  const riga = (k) => t.filter((q) => /^\d+$/.test(q.testo) && vicino(q.p.y, tabella.y + k * tabella.alta + tabella.alta / 2)).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  assert.deepEqual(riga(0), tempi);
  assert.deepEqual(riga(1), tempi.map((s) => x0 + v * s));
  for (const l of LINGUE) assert.ok(DICT[l]['fis.p3.leggeNome'].endsWith('x = x₀ + v · t'), l);
});

test('il grafico spazio-tempo: A 5 m/s, B 10 m/s (più ripido), C fermo, D indietro a 10 m/s', () => {
  const nome = 'fis-p3-grafico';
  const pt = FP.DATI_P3C.grafico.punti;
  const S = scalaAssi(nome);
  const velocita = [5, 10, 0, -10];
  FP.TRATTI_GRAFICO.forEach((tr, i) => {
    const l = grezze(nome).find((q) => q.t === 'linea' && q.tinta === tr.tinta && q.spessore === 3);
    const a = [S.x(l.da.x), S.y(l.da.y)].map((v) => Math.round(v * 10) / 10 + 0);
    const b = [S.x(l.a.x), S.y(l.a.y)].map((v) => Math.round(v * 10) / 10 + 0);
    assert.deepEqual([a, b], [pt[i], pt[i + 1]], tr.lettera);
    assert.equal((b[1] - a[1]) / (b[0] - a[0]), velocita[i], `pendenza del tratto ${tr.lettera}`);
    assert.ok(testi(nome).some((q) => q.testo === tr.lettera && q.tinta === tr.tinta), `lettera ${tr.lettera} del colore del suo tratto`);
  });
  assert.ok(testi(nome).some((q) => q.testo === `${pt[2][0] - pt[1][0]} s`));
  assert.ok(testi(nome).some((q) => q.testo === `${pt[2][1] - pt[1][1]} m`));
});

test('il moto accelerato: posizioni a/2 · t², spazi 1, 3, 5, 7 m (dispari), velocità a · t nella tabella', () => {
  const { a, tempi } = FP.DATI_P3D.accelerato;
  const { o, px, pista, tabella } = FP.ACCEL;
  const g = grezze('fis-p3-accelerato');
  const t = testi('fis-p3-accelerato');
  const pallini = g.filter((q) => q.t === 'cerchio' && vicino(q.c.y, pista)).sort((x, y) => x.c.x - y.c.x);
  const pos = pallini.map((q) => (q.c.x - o) / px);
  assert.deepEqual(pos.map((m) => Math.round(m * 10) / 10), tempi.map((s) => (a / 2) * s * s));
  const spazi = pos.slice(1).map((m, i) => m - pos[i]);
  assert.deepEqual(spazi, [1, 3, 5, 7], 'gli spazi di ogni secondo sono i numeri dispari');
  spazi.forEach((d, i) => assert.ok(t.some((x) => x.testo === `${d} m` && x.p.x > pallini[i].c.x && x.p.x < pallini[i + 1].c.x && x.p.y > pista), `${d} m fra due pallini`));
  pallini.forEach((q, i) => {
    const s = t.find((x) => x.testo === `${tempi[i]} s` && x.p.y < pista);
    assert.ok(s && Math.abs(s.p.x - q.c.x) <= 6, `${tempi[i]} s accanto al suo pallino`);
  });
  const riga = (k) => t.filter((q) => /^\d+$/.test(q.testo) && vicino(q.p.y, tabella.y + k * tabella.alta + tabella.alta / 2)).sort((x, y) => x.p.x - y.p.x).map((q) => Number(q.testo));
  assert.deepEqual(riga(0), tempi);
  assert.deepEqual(riga(1), tempi.map((s) => a * s));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.accTitolo'], l), [a, a], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.dispari'], l), [1, 3, 5, 7], l);
  }
});

test('il grafico velocità-tempo: A accelera a 3 m/s², B costante, C frena a −6 m/s²', () => {
  const nome = 'fis-p3-vt';
  const pt = FP.DATI_P3D.vt.punti;
  const S = scalaAssi(nome);
  const acc = [3, 0, -6];
  FP.TRATTI_VT.forEach((tr, i) => {
    const l = grezze(nome).find((q) => q.t === 'linea' && q.tinta === tr.tinta && q.spessore === 3);
    const a = [S.x(l.da.x), S.y(l.da.y)].map((v) => Math.round(v * 10) / 10 + 0);
    const b = [S.x(l.a.x), S.y(l.a.y)].map((v) => Math.round(v * 10) / 10 + 0);
    assert.deepEqual([a, b], [pt[i], pt[i + 1]], tr.lettera);
    assert.equal((b[1] - a[1]) / (b[0] - a[0]), acc[i], `accelerazione del tratto ${tr.lettera}`);
    assert.ok(testi(nome).some((q) => q.testo === tr.lettera && q.tinta === tr.tinta));
  });
  // Il triangolo tratteggiato sul tratto A: 6 m/s in 2 s, cioè 3 m/s².
  const tr = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'tenue');
  const orizz = tr.find((q) => vicino(q.da.y, q.a.y));
  const vert = tr.find((q) => vicino(q.da.x, q.a.x));
  const dt = Math.round(Math.abs(S.x(orizz.a.x) - S.x(orizz.da.x)) * 10) / 10;
  const dv = Math.round(Math.abs(S.y(vert.a.y) - S.y(vert.da.y)) * 10) / 10;
  assert.ok(dt === 2 && dv === 6 && dv / dt === acc[0]);
  assert.ok(testi(nome).some((q) => q.testo === `${dt} s`) && testi(nome).some((q) => q.testo === `${dv} m/s`));
});

test('la caduta libera: d = 5 · t² sul metro, v = 10 · t nelle scritte e nelle frecce', () => {
  const { g, tempi } = FP.DATI_P3D.caduta;
  const { x, y0, px, r, freccia } = FP.CADUTA;
  const gr = grezze('fis-p3-caduta');
  const t = testi('fis-p3-caduta');
  const sassi = gr.filter((q) => q.t === 'cerchio' && vicino(q.c.x, x)).sort((a, b) => a.c.y - b.c.y);
  assert.deepEqual(sassi.map((q) => (q.c.y - y0) / px), tempi.map((s) => (g / 2) * s * s));
  sassi.forEach((q, i) => {
    const s = tempi[i];
    const d = (g / 2) * s * s;
    assert.ok(t.some((z) => z.testo === `t = ${s} s, v = ${g * s} m/s` && vicino(z.p.y, q.c.y)), `scritta del sasso a ${s} s`);
    assert.ok(t.some((z) => z.testo === `${d} m` && vicino(z.p.y, q.c.y)), `${d} m sul metro`);
    const f = gr.find((z) => z.t === 'freccia' && vicino(z.da.x, x) && vicino(z.da.y, q.c.y + r));
    if (s === 0) assert.ok(!f, 'da fermo nessuna freccia');
    else assert.ok(f && f.a.y > f.da.y && Math.abs((f.a.y - f.da.y) / freccia - g * s) < 0.2, `la freccia a ${s} s è lunga come v`);
  });
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.cadutaTitolo'], l), [9.81, g], l);
});

test('il lancio verso l’alto: h = 20 · t − 5 · t², frecce in su in salita e in giù in discesa, v = 0 in cima', () => {
  const { v0, g, tempi } = FP.DATI_P3D.lancio;
  const { suolo, px, colonne, freccia } = FP.LANCIO;
  const gr = grezze('fis-p3-lancio');
  const t = testi('fis-p3-lancio');
  for (const s of tempi) {
    const h = v0 * s - (g / 2) * s * s;
    const v = v0 - g * s;
    const cols = s < 2 ? [0] : s > 2 ? [1] : [0, 1];
    for (const k of cols) {
      const x = colonne[k];
      const p = gr.find((q) => q.t === 'cerchio' && vicino(q.c.x, x) && vicino((suolo - q.c.y) / px, h));
      assert.ok(p, `palla a ${s} s alta ${h} m`);
      const f = gr.find((q) => q.t === 'freccia' && Math.abs(q.da.x - x) <= 24 && (vicino(q.da.y, p.c.y) || vicino(q.a.y, p.c.y)));
      if (v === 0) assert.ok(!f, 'in cima nessuna freccia');
      else {
        assert.ok(f, `freccia a ${s} s`);
        const su = f.a.y < f.da.y;
        assert.equal(su, v > 0, `la freccia a ${s} s va ${v > 0 ? 'in su' : 'in giù'}`);
        assert.ok(Math.abs(Math.abs(f.a.y - f.da.y) / freccia - Math.abs(v)) < 0.2, `lunga come |v| a ${s} s`);
      }
      const segno = v > 0 ? '+' : v < 0 ? '−' : '';
      assert.ok(t.some((z) => z.testo === `v = ${segno}${Math.abs(v)} m/s` && Math.abs(z.p.y - p.c.y) <= 8), `v a ${s} s`);
    }
  }
  assert.equal(v0 / g, 2, 'in cima dopo 2 s');
  assert.equal(v0 * 2 - (g / 2) * 4, 20, 'altezza massima 20 m');
});

test('il moto circolare: le palline sulla circonferenza, v tangente e a verso il centro; i numeri di r e T', () => {
  const { r: raggio, T } = FP.DATI_P3D.circolare;
  const { c, r } = FP.CIRCOLARE;
  const gr = grezze('fis-p3-circolare');
  const giro = gr.find((q) => q.t === 'cerchio' && vicino(q.c.x, c.x) && vicino(q.c.y, c.y) && q.r === r);
  assert.ok(giro, 'la circonferenza');
  const palline = gr.filter((q) => q.t === 'cerchio' && q.r === 7);
  assert.equal(palline.length, 2);
  for (const p of palline) {
    assert.ok(vicino(Math.hypot(p.c.x - c.x, p.c.y - c.y), r, 0.1), 'la pallina sta sulla circonferenza');
    const raggioV = [p.c.x - c.x, p.c.y - c.y];
    const fv = gr.find((q) => q.t === 'freccia' && q.tinta === 'blu' && vicino(q.da.x, p.c.x) && vicino(q.da.y, p.c.y));
    const dv = [fv.a.x - fv.da.x, fv.a.y - fv.da.y];
    assert.ok(Math.abs(dv[0] * raggioV[0] + dv[1] * raggioV[1]) < 1e-6, 'v è tangente');
    const fa = gr.find((q) => q.t === 'freccia' && q.tinta === 'rosso' && Math.hypot(q.da.x - p.c.x, q.da.y - p.c.y) < 10);
    const da = [fa.a.x - fa.da.x, fa.a.y - fa.da.y];
    const verso = (da[0] * -raggioV[0] + da[1] * -raggioV[1]) / (Math.hypot(...da) * r);
    assert.ok(verso > 0.999, 'a punta verso il centro');
  }
  const v = (2 * Math.PI * raggio) / T;
  assert.ok(testi('fis-p3-circolare').some((q) => q.testo === `r = ${raggio} m`));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.giro'], l), [2, raggio, Math.round(2 * Math.PI * raggio * 10) / 10, T, Math.round(v * 100) / 100], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.centripeta'], l), [Math.round((v * v / raggio) * 100) / 100], l);
  }
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p3-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P3;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…20, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1));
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
  assert.ok(t.some((q) => q.chiave === 'fis.p3.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p3.mappaCentro'], l), [3], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p3.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p3.'));
  assert.equal(chiavi.length, 81);
  for (const k of chiavi) for (const l of LINGUE) assert.ok(DICT[l][k], `${k} (${l})`);
  for (const nome of NOMI) for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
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

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['fis-p3-accelerato', 'fis-p3-asse', 'fis-p3-caduta', 'fis-p3-circolare', 'fis-p3-grafico', 'fis-p3-kmh', 'fis-p3-lancio', 'fis-p3-legge', 'fis-p3-mappa', 'fis-p3-media', 'fis-p3-moto', 'fis-p3-percorso', 'fis-p3-scala', 'fis-p3-spostamento', 'fis-p3-tachimetro', 'fis-p3-tempo', 'fis-p3-traiettorie', 'fis-p3-treno', 'fis-p3-uniforme', 'fis-p3-velocita', 'fis-p3-vt']);
});
