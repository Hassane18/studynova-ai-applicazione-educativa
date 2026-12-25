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

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p3.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p3.'));
  assert.equal(chiavi.length, 20);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p3-asse', 'fis-p3-moto', 'fis-p3-percorso', 'fis-p3-traiettorie', 'fis-p3-treno']);
});
