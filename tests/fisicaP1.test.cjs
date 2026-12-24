// Le figure del corso completo di fisica, parte 1 (fis-p1-*, es-fis-p1-*).
// Primo: ogni figura riletta dal disegno (righelli, matita, gomma, rami, bicicletta,
// frazioni). Secondo: le parole nelle quattro lingue. Terzo: le scritte, che non
// devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP1.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p1-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

// Le tacche di un righello, rilette dal path: « M x y V y2 » per ogni tacca.
function tacche(nome) {
  const path = grezze(nome).find((q) => q.t === 'path' && /^M[\d.]+ [\d.]+V/.test(q.d));
  assert.ok(path, `${nome}: manca il path delle tacche`);
  return [...path.d.matchAll(/M([\d.]+) ([\d.]+)V([\d.]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), l: Number(m[3]) - Number(m[2]) }));
}

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('i righelli: una tacca ogni millimetro, alla stessa distanza, più lunghe ai mezzi centimetri e ai centimetri', () => {
  for (const [nome, d] of [['fis-p1-misura', FP.DATI_P1.misura], ['es-fis-p1-righello', FP.DATI_P1.righello]]) {
    const t = tacche(nome);
    assert.equal(t.length, d.cm * 10 + 1, nome);
    t.forEach((q, i) => {
      assert.ok(vicino(q.x, d.x0 + (i * d.pxCm) / 10, 0.051), `${nome}: tacca ${i}`);
      assert.equal(q.l, i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5, `${nome}: lunghezza della tacca ${i}`);
    });
    // I numeri 0, 1, …, cm stanno sotto le tacche lunghe.
    const numeri = grezze(nome).filter((q) => q.t === 'testo' && /^\d+$/.test(q.testo) && q.corpo === 10);
    assert.deepEqual(numeri.map((q) => Number(q.testo)), Array.from({ length: d.cm + 1 }, (_, i) => i));
    for (const q of numeri) assert.ok(vicino(q.p.x, d.x0 + Number(q.testo) * d.pxCm, 0.051), `${nome}: numero ${q.testo}`);
  }
});

test('la matita della lezione comincia sullo zero e ha la punta proprio sul 12', () => {
  const d = FP.DATI_P1.misura;
  const g = grezze('fis-p1-misura');
  const xs = g.filter((q) => q.t === 'poly' && (q.riempi === 'giallo' || q.riempi === 'pienoOcra' || q.riempi === 'base') && q.punti.length <= 4 && q.punti.every((p) => p.y < d.y))
    .flatMap((q) => q.punti.map((p) => p.x));
  assert.ok(vicino(Math.min(...xs), d.x0), 'la matita comincia sullo zero');
  assert.ok(vicino(Math.max(...xs), d.x0 + d.matita * d.pxCm), 'la punta sta sul 12');
  // E la scritta grande dice proprio 12 cm.
  const grandi = g.filter((q) => q.t === 'testo' && q.corpo === 30).map((q) => q.testo);
  assert.deepEqual(grandi, [String(d.matita), 'cm']);
});

test('la gomma dell’esercizio va dal 2 al 7,5: è lunga 5,5 cm', () => {
  const d = FP.DATI_P1.righello;
  const gomma = grezze('es-fis-p1-righello').find((q) => q.t === 'poly' && q.riempi === 'pienoRosso');
  const xs = gomma.punti.map((p) => p.x);
  const da = (Math.min(...xs) - d.x0) / d.pxCm;
  const a = (Math.max(...xs) - d.x0) / d.pxCm;
  assert.ok(vicino(da, 2) && vicino(a, 7.5), `${da} – ${a}`);
  assert.ok(vicino(a - da, 5.5));
});

test('i rami della fisica: sette nodi, tutti collegati al cerchio centrale', () => {
  const g = grezze('fis-p1-rami');
  const centro = g.find((q) => q.t === 'cerchio' && q.r === 42);
  const nodi = g.filter((q) => q.t === 'cerchio' && q.r === 22);
  assert.equal(nodi.length, FP.DATI_P1.rami.length);
  const linee = g.filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  for (const n of nodi) {
    // Una linea che parte dal bordo del centro e arriva al bordo del nodo.
    const ok = linee.some((l) => vicino(Math.hypot(l.da.x - centro.c.x, l.da.y - centro.c.y), 42, 0.2) && vicino(Math.hypot(l.a.x - n.c.x, l.a.y - n.c.y), 22, 0.2));
    assert.ok(ok, `nodo in ${n.c.x}, ${n.c.y}`);
  }
  // Ogni ramo ha la sua parola, e la parola sta vicino al suo nodo.
  const parole = g.filter((q) => q.t === 'testo' && q.chiave && q.chiave !== 'fis.p1.fisica');
  assert.deepEqual(parole.map((q) => q.chiave.slice(7)), [...FP.DATI_P1.rami]);
  parole.forEach((q, i) => assert.ok(vicino(q.p.x, nodi[i].c.x) && vicino(Math.abs(q.p.y - nodi[i].c.y), 34), q.chiave));
});

test('la bicicletta: ogni etichetta ha due righe, la parte e il fenomeno, e una linea che parte da un puntino rosso sulla parte', () => {
  const g = grezze('fis-p1-bicicletta');
  const puntini = g.filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  const linee = g.filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  assert.equal(FP.BICI.etichette.length, 5);
  for (const [parte, fenomeno, c, dove] of FP.BICI.etichette) {
    const riga1 = g.find((q) => q.t === 'testo' && q.chiave === parte);
    const riga2 = g.find((q) => q.t === 'testo' && q.chiave === fenomeno);
    assert.ok(riga1 && riga2, parte);
    // Le due righe una sotto l'altra, centrate sullo stesso punto.
    assert.ok(vicino(riga1.p.x, c.x) && vicino(riga2.p.x, c.x) && vicino(riga2.p.y - riga1.p.y, 16), parte);
    // La linea arriva appena sotto (o appena sopra) le due righe, al centro…
    const fine = dove === 'sopra' ? { x: c.x, y: riga2.p.y + 10 } : { x: c.x, y: riga1.p.y - 10 };
    const l = linee.find((x) => vicino(x.a.x, fine.x, 0.06) && vicino(x.a.y, fine.y, 0.06));
    assert.ok(l, `${parte}: la linea arriva all’etichetta`);
    // … e parte da un puntino rosso, che sta sul lato giusto dell’etichetta.
    assert.ok(puntini.some((p) => vicino(p.c.x, l.da.x, 0.06) && vicino(p.c.y, l.da.y, 0.06)), `${parte}: il puntino all’altro capo`);
    assert.ok(dove === 'sopra' ? l.da.y > fine.y : l.da.y < fine.y, `${parte}: la parte sta ${dove === 'sopra' ? 'sotto' : 'sopra'} l’etichetta`);
  }
  // Le due ruote sono uguali: una bicicletta, non un monociclo con un aiutino.
  const ruote = g.filter((q) => q.t === 'cerchio' && q.spessore === 3.4);
  assert.equal(ruote.length, 2);
  assert.equal(ruote[0].r, ruote[1].r);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

test('fenomeno fisico e chimico: due metà, una parola per ogni cosa disegnata', () => {
  const g = grezze('fis-p1-fenomeni');
  const chiavi = g.filter((q) => q.t === 'testo').map((q) => q.chiave);
  assert.deepEqual(chiavi, ['fis.p1.fenFisico', 'fis.p1.ghiaccio', 'fis.p1.acqua', 'fis.p1.stessaSostanza',
    'fis.p1.fenChimico', 'fis.p1.carta', 'fis.p1.cenereFumo', 'fis.p1.nuoveSostanze']);
  // Ogni scritta sta dalla parte giusta della riga tratteggiata.
  const riga = g.find((q) => q.t === 'linea' && q.tratteggio).da.x;
  for (const q of g.filter((x) => x.t === 'testo')) {
    const sinistra = ['fis.p1.fenFisico', 'fis.p1.ghiaccio', 'fis.p1.acqua', 'fis.p1.stessaSostanza'].includes(q.chiave);
    assert.equal(q.p.x < riga, sinistra, q.chiave);
  }
});

test('le grandezze derivate: ogni frazione ha il numeratore sopra la linea e il denominatore sotto, centrati', () => {
  const g = grezze('fis-p1-derivate');
  const barre = g.filter((q) => q.t === 'linea' && q.spessore === 1.6);
  assert.equal(barre.length, 4);
  const testi = g.filter((q) => q.t === 'testo');
  const coppie = [];
  for (const b of barre) {
    const cx = (b.da.x + b.a.x) / 2;
    const sopra = testi.find((q) => vicino(q.p.x, cx) && vicino(q.p.y, b.da.y - 12));
    const sotto = testi.find((q) => vicino(q.p.x, cx) && vicino(q.p.y, b.da.y + 13));
    assert.ok(sopra && sotto, `frazione in ${cx}`);
    coppie.push(`${sopra.testo}/${sotto.testo}`);
  }
  assert.deepEqual(coppie, ['d/t', 'm/s', 'm/V', 'kg/m³']);
  // Ogni riga finisce con l'unità che i conti a sinistra danno.
  const unita = testi.filter((q) => q.tinta === 'rosso').map((q) => q.testo);
  assert.deepEqual(unita, ['m²', 'm/s', 'kg/m³']);
});

test('gli ordini di grandezza: una tacca per ogni potenza di 10, e ogni cosa sulla potenza giusta per la sua misura vera', () => {
  const { x, yMin, pxPotenza, da, a } = B.scalaOrdini;
  const g = grezze('fis-p1-ordini');
  const t = g.find((q) => q.t === 'path');
  const ys = [...t.d.matchAll(/M([\d.]+) ([\d.]+)H/g)].map((m) => Number(m[2]));
  assert.equal(ys.length, a - da + 1);
  ys.forEach((y, i) => assert.ok(vicino(y, yMin - i * pxPotenza), `tacca ${da + i}`));
  // Le misure vere, dalle fonti (non dal file della figura): l'esponente è quello della potenza di 10 più vicina.
  const vere = { 'fis.p1.oAtomo': 1.06e-10, 'fis.p1.oGlobulo': 7.5e-6, 'fis.p1.oSabbia': 1e-3, 'fis.p1.oPersona': 1.7, 'fis.p1.oTerra': 2 * 6371e3, 'fis.p1.oSole': 149597870700 };
  assert.deepEqual(B.ordini.map((o) => o[1]), Object.keys(vere));
  const scr = testi('fis-p1-ordini');
  for (const [e, chiave] of B.ordini) {
    assert.equal(Math.round(Math.log10(vere[chiave])), e, chiave);
    const y = yMin - (e - da) * pxPotenza;
    assert.ok(g.some((q) => q.t === 'cerchio' && vicino(q.c.x, x) && vicino(q.c.y, y)), `${chiave}: puntino sull’asse`);
    const nome = scr.find((q) => q.chiave === chiave);
    assert.ok(vicino(nome.p.y, y) && nome.p.x > x, `${chiave}: il nome a destra, alla sua altezza`);
    const dieci = scr.find((q) => q.testo === '10' && vicino(q.p.y, y + 2));
    const esp = scr.find((q) => q.corpo === 10 && vicino(q.p.y, y - 5));
    assert.ok(dieci && dieci.p.x < x, `${chiave}: « 10 » a sinistra`);
    assert.equal(esp.testo, String(e).replace('-', '−'), `${chiave}: esponente`);
  }
});

test('la velocità del suono che le lezioni usano è 340 m/s', () => {
  assert.equal(FP.DATI_P1.velocitaSuono, 340);
});


// ---------------------------------------------------------------------------
// Le figure delle lezioni 6–10
// ---------------------------------------------------------------------------
const B = FP.DATI_P1B;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const lato = (poly) => Math.max(...poly.punti.map((p) => p.x)) - Math.min(...poly.punti.map((p) => p.x));

test('la storia del SI: cinque tappe in ordine, ogni anno sopra o sotto il suo puntino, con le due righe che lo spiegano', () => {
  const g = grezze('fis-p1-storia-si');
  const punti = g.filter((q) => q.t === 'cerchio' && q.r === 6).sort((a, b) => a.c.x - b.c.x);
  assert.equal(punti.length, B.storia.length);
  const passi = punti.slice(1).map((p, i) => p.c.x - punti[i].c.x);
  assert.ok(passi.every((d) => vicino(d, passi[0])), 'tappe equidistanti (la figura dice « non in scala »)');
  assert.ok(testi('fis-p1-storia-si').some((q) => q.chiave === 'fis.p1.nonInScala'));
  const anni = B.storia.map((x) => x[0]);
  assert.deepEqual(anni, anni.slice().sort((a, b) => a - b));
  assert.deepEqual(anni, [1791, 1875, 1960, 1983, 2019]);
  B.storia.forEach(([anno, a, b], i) => {
    const t = testi('fis-p1-storia-si').find((q) => q.testo === String(anno));
    const r1 = testi('fis-p1-storia-si').find((q) => q.chiave === a);
    const r2 = testi('fis-p1-storia-si').find((q) => q.chiave === b);
    assert.ok(t && r1 && r2, String(anno));
    for (const q of [t, r1, r2]) assert.ok(vicino(q.p.x, punti[i].c.x), `${anno}: allineato al suo puntino`);
    assert.ok(vicino(r2.p.y - r1.p.y, 15), `${anno}: le due righe una sotto l’altra`);
    const sopra = t.p.y < punti[i].c.y;
    assert.equal(sopra, i % 2 === 0, `${anno}: alternati sopra e sotto`);
    assert.ok(sopra ? r2.p.y < t.p.y : r1.p.y > t.p.y, `${anno}: la spiegazione sta oltre l’anno`);
  });
  // L'ultima tappa, quella di oggi, è rossa.
  assert.equal(punti[punti.length - 1].riempi, 'rosso');
});

test('il litro: il cubo grande ha il lato 10 volte quello piccolo, e la quota dice 10 cm', () => {
  const g = grezze('fis-p1-litro');
  const grande = g.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.ok(vicino(lato(grande), B.litro.pxCm * B.litro.grande), 'lato del cubo grande');
  const piccolo = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde' && q.bordo === 'verde').find((q) => new Set(q.punti.map((p) => p.y)).size === 2 && new Set(q.punti.map((p) => p.x)).size === 2);
  assert.ok(piccolo && vicino(lato(piccolo), B.litro.pxCm * B.litro.piccolo), 'lato del cubo piccolo');
  assert.equal(lato(grande) / lato(piccolo), 10);
  const quota = g.find((q) => q.t === 'linea' && q.da.y === q.a.y && vicino(Math.abs(q.a.x - q.da.x), lato(grande)));
  assert.ok(quota, 'la quota è lunga quanto il lato');
  for (const t of ['10 cm = 1 dm', '1 dm³ = 1 L', '1 cm³ = 1 mL']) assert.ok(testi('fis-p1-litro').some((q) => q.testo === t), t);
});

test('le unità di lunghezza: sette caselle in fila, dal km al mm, con il metro in blu e le due frecce opposte', () => {
  const g = grezze('fis-p1-scala');
  const nomi = testi('fis-p1-scala').filter((q) => !q.chiave).sort((a, b) => a.p.x - b.p.x);
  assert.deepEqual(nomi.map((q) => q.testo), B.scala);
  assert.deepEqual(B.scala, ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm']);
  const passi = nomi.slice(1).map((q, i) => q.p.x - nomi[i].p.x);
  assert.ok(passi.every((d) => vicino(d, passi[0])));
  assert.equal(nomi.find((q) => q.testo === 'm').tinta, 'blu');
  const frecce = g.filter((q) => q.t === 'freccia');
  const verde = frecce.find((q) => q.tinta === 'verde');
  const rossa = frecce.find((q) => q.tinta === 'rosso');
  assert.ok(verde.a.x > verde.da.x, 'la freccia verde va verso le unità piccole');
  assert.ok(rossa.a.x < rossa.da.x, 'la freccia rossa va verso le unità grandi');
  const per = testi('fis-p1-scala').find((q) => q.chiave === 'fis.p1.perDieci');
  const diviso = testi('fis-p1-scala').find((q) => q.chiave === 'fis.p1.divisoDieci');
  assert.ok(per.tinta === 'verde' && per.p.y < verde.da.y, '« × 10 » sopra la freccia verde');
  assert.ok(diviso.tinta === 'rosso' && diviso.p.y > rossa.da.y, '« : 10 » sotto la freccia rossa');
  for (const l of LINGUE) {
    assert.ok(DICT[l]['fis.p1.perDieci'].startsWith('× 10'), l);
    assert.ok(DICT[l]['fis.p1.divisoDieci'].startsWith(l === 'en' ? '÷ 10' : ': 10'), l);
  }
});

test('il decimetro quadrato: 10 · 10 quadretti uguali, uno colorato di 1 cm²', () => {
  const { x0, y0, pxCm, lato: n } = B.quadrato;
  const g = grezze('fis-p1-quadrato');
  const reticolo = g.find((q) => q.t === 'path');
  const v = [...reticolo.d.matchAll(/M([\d.]+) ([\d.]+)V([\d.]+)/g)].map((m) => Number(m[1]));
  const h = [...reticolo.d.matchAll(/M([\d.]+) ([\d.]+)H([\d.]+)/g)].map((m) => Number(m[2]));
  assert.equal(v.length, n - 1);
  assert.equal(h.length, n - 1);
  v.forEach((x, i) => assert.ok(vicino(x, x0 + (i + 1) * pxCm, 0.051)));
  h.forEach((y, i) => assert.ok(vicino(y, y0 + (i + 1) * pxCm, 0.051)));
  const bordo = g.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.ok(vicino(lato(bordo), n * pxCm));
  const quadretto = g.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  assert.ok(vicino(lato(quadretto), pxCm));
  // Il quadretto colorato è proprio una casella del reticolo.
  const xs = quadretto.punti.map((p) => p.x);
  assert.ok([x0, ...v, x0 + n * pxCm].some((x) => vicino(x, Math.min(...xs), 0.051)));
  assert.ok(testi('fis-p1-quadrato').some((q) => q.testo === '100 cm²'));
  const freccia = g.find((q) => q.t === 'freccia');
  assert.ok(vicino(freccia.a.y, (Math.min(...quadretto.punti.map((p) => p.y)) + Math.max(...quadretto.punti.map((p) => p.y))) / 2), 'la freccia indica il quadretto');
});

test('le potenze di 10: dal 10³ al 10⁻³, ogni riga con il numero giusto e il suo prefisso', () => {
  const t = testi('fis-p1-potenze');
  const dieci = t.filter((q) => q.testo === '10' && q.corpo === 15).sort((a, b) => a.p.y - b.p.y);
  assert.equal(dieci.length, B.potenze.length);
  B.potenze.forEach(([e, numero, prefisso], i) => {
    const y = dieci[i].p.y;
    const esp = t.find((q) => q.corpo === 11 && vicino(q.p.y, y - 8));
    assert.equal(esp && esp.testo, String(e).replace('-', '−'), `riga ${i}: esponente`);
    assert.ok(esp.p.x > dieci[i].p.x, 'l’esponente sta a destra');
    const n = t.find((q) => vicino(q.p.y, y - 2) && (q.chiave === numero || q.testo === numero));
    assert.ok(n, `riga ${i}: il numero`);
    const valore = numero.startsWith('fis.') ? Number(DICT.en[numero]) : Number(numero);
    assert.ok(vicino(valore, 10 ** e, 1e-12), `riga ${i}: ${valore} = 10^${e}`);
    if (prefisso) assert.ok(t.some((q) => q.chiave === prefisso && vicino(q.p.y, y - 2)), `riga ${i}: prefisso`);
  });
  // Il numero si scrive come ogni lingua scrive i decimali.
  assert.equal(DICT.it['fis.p1.n001'], '0,01');
  assert.equal(DICT.fr['fis.p1.n001'], '0,01');
  assert.equal(DICT.de['fis.p1.n001'], '0.01');
  assert.equal(DICT.en['fis.p1.n001'], '0.01');
});

test('il cilindro graduato: una tacca ogni 2 mL, i numeri sulle tacche lunghe e l’acqua (il fondo del menisco) a 34 mL', () => {
  const { x, y0, pxMl, max, passo, acqua } = B.cilindro;
  const g = grezze('es-fis-p1-cilindro');
  const t = g.find((q) => q.t === 'path' && /H/.test(q.d) && !q.riempi);
  const tac = [...t.d.matchAll(/M([\d.]+) ([\d.]+)H([\d.]+)/g)].map((m) => ({ y: Number(m[2]), l: Number(m[3]) - Number(m[1]) }));
  assert.equal(tac.length, max / passo);
  tac.forEach((q, i) => {
    const ml = (i + 1) * passo;
    assert.ok(vicino(q.y, y0 - ml * pxMl, 0.051), `tacca ${ml}`);
    assert.equal(q.l, ml % 10 === 0 ? 18 : 9);
  });
  for (let ml = 10; ml <= max; ml += 10) assert.ok(testi('es-fis-p1-cilindro').some((q) => q.testo === String(ml) && vicino(q.p.y, y0 - ml * pxMl)), `numero ${ml}`);
  const liquido = g.find((q) => q.t === 'path' && q.riempi === 'pieno');
  const m = liquido.d.match(/^M([\d.]+) ([\d.]+)Q([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)/).slice(1).map(Number);
  // Il punto più basso di una curva quadratica simmetrica: un quarto, metà, un quarto.
  const fondo = 0.25 * m[1] + 0.5 * m[3] + 0.25 * m[5];
  assert.ok(vicino(fondo, y0 - acqua * pxMl), 'il fondo del menisco è sulla tacca dei 34 mL');
  assert.equal(acqua, 34);
  assert.ok(x > 0);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p1.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p1.'));
  assert.equal(chiavi.length, 75);
  for (const k of chiavi) for (const l of LINGUE) assert.ok(DICT[l][k], `${k} (${l})`);
  for (const nome of NOMI) for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
  // I nomi che le lezioni usano.
  assert.equal(DICT.fr['fis.p1.densita'], 'masse volumique');
  assert.equal(DICT.de['fis.p1.unitaMisura'], 'Masseinheit');
  assert.equal(DICT.de['fis.p1.termologia'], 'Wärmelehre');
});

// ---------------------------------------------------------------------------
// Terzo: le scritte
// ---------------------------------------------------------------------------

const puntino = (e) => e.t === 'cerchio' && e.r <= 6 && e.riempi && e.riempi !== 'sfondo';

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, un arco o un cerchio, in nessuna lingua', () => {
  const senza = (nome) => prims(nome).map((e) => (puntino(e) ? { t: 'nulla' } : e));
  assert.deepEqual(A.scritteSuiContorni(NOMI, senza, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['es-fis-p1-cilindro', 'es-fis-p1-righello', 'fis-p1-bicicletta', 'fis-p1-derivate', 'fis-p1-fenomeni', 'fis-p1-litro', 'fis-p1-misura', 'fis-p1-ordini', 'fis-p1-potenze', 'fis-p1-quadrato', 'fis-p1-rami', 'fis-p1-scala', 'fis-p1-storia-si']);
});
