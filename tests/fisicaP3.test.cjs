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

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p3.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p3.'));
  assert.equal(chiavi.length, 39);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p3-asse', 'fis-p3-media', 'fis-p3-moto', 'fis-p3-percorso', 'fis-p3-spostamento', 'fis-p3-tachimetro', 'fis-p3-tempo', 'fis-p3-traiettorie', 'fis-p3-treno', 'fis-p3-velocita']);
});
