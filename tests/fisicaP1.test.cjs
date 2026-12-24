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


// ---------------------------------------------------------------------------
// Le figure delle lezioni 11–15
// ---------------------------------------------------------------------------
const Cc = FP.DATI_P1C;
const numeriEn = (k) => (DICT.en[k].match(/\d+(?:\.\d+)?/g) || []).map(Number);

test('la notazione scientifica: 340 000, la virgola salta di 5 posti e diventa 3,4 · 10⁵', () => {
  const { cifre, x0, passo, salti } = Cc.notazione;
  const t = testi('fis-p1-notazione');
  const grandi = t.filter((q) => q.corpo === 28 && /^\d$/.test(q.testo)).sort((a, b) => a.p.x - b.p.x);
  assert.equal(grandi.map((q) => q.testo).join(''), cifre);
  grandi.forEach((q, i) => assert.ok(vicino(q.p.x, x0 + passo * i), `cifra ${i}`));
  const archi = grezze('fis-p1-notazione').find((q) => q.t === 'path' && q.bordo === 'rosso');
  assert.equal((archi.d.match(/Q/g) || []).length, salti, 'un arco per salto');
  const freccia = grezze('fis-p1-notazione').find((q) => q.t === 'freccia');
  assert.ok(freccia.a.x < freccia.da.x && vicino(freccia.da.x - freccia.a.x, passo * salti), 'la freccia va a sinistra di 5 posti');
  const virgola = t.find((q) => q.chiave === 'fis.p1.virgola');
  assert.ok(vicino(virgola.p.x, x0 + passo / 2), 'la virgola nuova sta fra la prima e la seconda cifra');
  assert.equal(t.find((q) => q.corpo === 17).testo, String(salti));
  // 3,4 · 10⁵ è proprio 340 000, in ogni lingua.
  for (const l of LINGUE) assert.equal(Math.round(Number(DICT[l]['fis.p1.n34'].replace(',', '.')) * 10 ** salti), Number(cifre), l);
  for (const l of LINGUE) assert.ok(DICT[l]['fis.p1.n34'].includes(DICT[l]['fis.p1.virgola']), `${l}: lo stesso segno dei decimali`);
  const coeff = Number(DICT.en['fis.p1.n34']);
  assert.ok(coeff >= 1 && coeff < 10, 'il numero davanti sta fra 1 e 10');
});

test('la formula v = d : t: d sopra la linea, t sotto, e le unità fanno lo stesso: m sopra, s sotto', () => {
  const t = testi('fis-p1-formula');
  const linee = grezze('fis-p1-formula').filter((q) => q.t === 'linea' && q.da.y === q.a.y && !q.tratteggio);
  for (const [sopra, sotto] of [['d', 't'], ['m', 's']]) {
    const a = t.find((q) => q.testo === sopra);
    const b = t.find((q) => q.testo === sotto);
    const l = linee.find((x) => vicino((x.da.x + x.a.x) / 2, a.p.x) && a.p.y < x.da.y && b.p.y > x.da.y);
    assert.ok(l, `${sopra} sopra e ${sotto} sotto la stessa linea`);
    assert.ok(vicino(a.p.x, b.p.x), 'centrati');
  }
  // I nomi giusti accanto alle lettere giuste.
  assert.equal(t.find((q) => q.chiave === 'fis.p1.distanza').tinta, t.find((q) => q.testo === 'd').tinta);
  assert.equal(t.find((q) => q.chiave === 'fis.p1.tempo').tinta, t.find((q) => q.testo === 't').tinta);
  assert.equal(t.find((q) => q.chiave === 'fis.p1.velocita').tinta, t.find((q) => q.testo === 'v').tinta);
});

test('il triangolo di d = v · t: d in alto, v e t in basso, e le tre formule scritte a destra', () => {
  const g = grezze('fis-p1-triangolo');
  const t = testi('fis-p1-triangolo');
  const tri = g.find((q) => q.t === 'poly' && q.punti.length === 3);
  const divisorio = g.find((q) => q.t === 'linea' && q.da.y === q.a.y && q.tinta === 'blu');
  const d = t.find((q) => q.testo === 'd' && q.corpo === 30);
  const v = t.find((q) => q.testo === 'v' && q.corpo === 30);
  const tt = t.find((q) => q.testo === 't' && q.corpo === 30);
  assert.ok(d.p.y < divisorio.da.y && v.p.y > divisorio.da.y && tt.p.y > divisorio.da.y);
  assert.ok(v.p.x < tt.p.x);
  const top = tri.punti.reduce((a, b) => (a.y < b.y ? a : b));
  assert.ok(vicino(d.p.x, top.x), 'd sotto la punta');
  assert.ok(t.some((q) => q.testo === 'd = v · t'));
  // v = d sopra t, t = d sopra v: si leggono coprendo la lettera cercata.
  for (const [chi, num, den] of [['v =', 'd', 't'], ['t =', 'd', 'v']]) {
    const eq = t.find((q) => q.testo === chi);
    const n = t.find((q) => q.testo === num && q.corpo === 15 && vicino(q.p.y, eq.p.y - 12));
    const dd = t.find((q) => q.testo === den && q.corpo === 15 && vicino(q.p.y, eq.p.y + 13));
    assert.ok(n && dd && vicino(n.p.x, dd.p.x), chi);
  }
});

test('la bilancia: x più 3 pesetti a sinistra, 7 pesetti a destra, e la scritta x = 7 − 3 = 4 torna', () => {
  const { centri } = FP.BILANCIA;
  const g = grezze('fis-p1-bilancia');
  const pesi = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  const cx = (q) => (Math.min(...q.punti.map((p) => p.x)) + Math.max(...q.punti.map((p) => p.x))) / 2;
  const sx = pesi.filter((q) => cx(q) < 200).length;
  const dx = pesi.filter((q) => cx(q) > 200).length;
  assert.deepEqual([sx, dx], [3, 7]);
  const scatola = g.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.ok(cx(scatola) < 200, 'la scatola x è a sinistra');
  assert.ok(testi('fis-p1-bilancia').some((q) => q.testo === `x = ${dx} − ${sx} = ${dx - sx}`));
  // Ogni pesetto ha il suo 1 al centro, e nessun peso sporge dal suo piatto.
  for (const q of pesi) {
    const c = cx(q);
    assert.ok(testi('fis-p1-bilancia').some((t) => t.testo === '1' && vicino(t.p.x, c)));
    const piatto = centri.find((x) => Math.abs(x - c) < 60);
    assert.ok(piatto !== undefined, 'il peso sta su un piatto');
  }
});

test('il righello degli strumenti: portata 20 cm dalla tacca 0 alla 20, e la lente con 1 mm fra due tacche', () => {
  const { x0, pxCm, cm } = Cc.portata;
  assert.equal(cm, 20);
  const quote = grezze('fis-p1-portata').filter((q) => q.t === 'linea' && q.tinta === 'blu' && q.da.y === q.a.y);
  assert.ok(quote.some((q) => vicino(q.da.x, x0) && vicino(q.a.x, x0 + cm * pxCm)));
  assert.ok(numeriEn('fis.p1.portata20').includes(cm));
  const lente = grezze('fis-p1-portata').find((q) => q.t === 'cerchio' && q.r === 40);
  const tacche = [...grezze('fis-p1-portata').filter((q) => q.t === 'path')[1].d.matchAll(/M([\d.]+) /g)].map((m) => Number(m[1]));
  assert.equal(tacche.length, 3);
  assert.ok(vicino(tacche[1] - tacche[0], tacche[2] - tacche[1]));
  const misura = grezze('fis-p1-portata').filter((q) => q.t === 'linea' && q.tinta === 'rosso' && q.da.y === q.a.y)[0];
  assert.ok(vicino(misura.a.x - misura.da.x, tacche[1] - tacche[0]), 'la quota rossa è lunga una tacca');
  assert.ok(Math.hypot(misura.da.x - lente.c.x, misura.da.y - lente.c.y) < 40);
  assert.ok(numeriEn('fis.p1.sensib1mm').includes(1));
});

test('il termometro dell’esercizio: una tacca per grado, i numeri sulle tacche lunghe, il liquido a 23 °C', () => {
  const { x, y0, pxGrado, max, valore } = Cc.termometro;
  const g = grezze('es-fis-p1-termometro');
  const tac = [...g.find((q) => q.t === 'path').d.matchAll(/M([\d.]+) ([\d.]+)H([\d.]+)/g)].map((m) => ({ y: Number(m[2]), l: Number(m[3]) - Number(m[1]) }));
  assert.equal(tac.length, max + 1);
  tac.forEach((q, gr) => {
    assert.ok(vicino(q.y, y0 - gr * pxGrado), `tacca ${gr}`);
    assert.equal(q.l, gr % 10 === 0 ? 18 : gr % 5 === 0 ? 12 : 6);
  });
  for (let gr = 0; gr <= max; gr += 10) assert.ok(testi('es-fis-p1-termometro').some((q) => q.testo === String(gr) && vicino(q.p.y, y0 - gr * pxGrado)));
  const liquido = g.find((q) => q.t === 'poly' && q.riempi === 'rosso');
  assert.ok(vicino(Math.min(...liquido.punti.map((p) => p.y)), y0 - valore * pxGrado), 'la cima del liquido');
  assert.ok(x > 0 && valore === 23);
});

test('i quattro bersagli: la media dei colpi e la loro dispersione dicono davvero accurate e precise', () => {
  const g = grezze('fis-p1-bersagli');
  const colpi = g.filter((q) => q.t === 'cerchio' && q.riempi === 'blu');
  const centri = g.filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  assert.equal(centri.length, 4);
  const attese = { 'fis.p1.tPA': [true, true], 'fis.p1.tPnA': [true, false], 'fis.p1.tAnP': [false, true], 'fis.p1.tNN': [false, false] };
  for (const c of centri) {
    const miei = colpi.filter((q) => Math.hypot(q.c.x - c.c.x, q.c.y - c.c.y) < 50);
    assert.equal(miei.length, 5);
    const m = { x: miei.reduce((s, q) => s + q.c.x, 0) / 5, y: miei.reduce((s, q) => s + q.c.y, 0) / 5 };
    const accurata = Math.hypot(m.x - c.c.x, m.y - c.c.y) < 3;
    const precisa = Math.max(...miei.map((q) => Math.hypot(q.c.x - m.x, q.c.y - m.y))) <= 10;
    // I colpi non si toccano: si contano uno per uno.
    for (const a of miei) for (const b of miei) if (a !== b) assert.ok(Math.hypot(a.c.x - b.c.x, a.c.y - b.c.y) > a.r + b.r, 'colpi staccati');
    const nome = testi('fis-p1-bersagli').find((q) => vicino(q.p.x, c.c.x) && q.p.y > c.c.y && q.p.y < c.c.y + 70);
    assert.deepEqual([precisa, accurata], attese[nome.chiave], nome.chiave);
  }
});

test('cinque misure: ogni puntino sul suo valore, la media 2,4 s, l’errore assoluto (2,6 − 2,2) : 2 = 0,2 s', () => {
  const { x0, da, pxDecimo } = Cc.asse;
  const mis = Cc.misure;
  const X = (v) => x0 + (v - da) * 10 * pxDecimo;
  const g = grezze('fis-p1-dispersione');
  const punti = g.filter((q) => q.t === 'cerchio' && q.riempi === 'blu').map((q) => q.c.x).sort((a, b) => a - b);
  assert.deepEqual(punti.map((x) => Math.round(x * 10) / 10), mis.slice().sort().map((v) => Math.round(X(v) * 10) / 10));
  const media = mis.reduce((s, v) => s + v, 0) / mis.length;
  const lo = Math.min(...mis), hi = Math.max(...mis);
  assert.ok(vicino(media, 2.4, 1e-9));
  const rossa = g.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  assert.ok(vicino(rossa.da.x, X(media), 0.06));
  const verde = g.find((q) => q.t === 'linea' && q.tinta === 'verde' && q.da.y === q.a.y);
  assert.ok(vicino(verde.da.x, X(lo), 0.06) && vicino(verde.a.x, X(hi), 0.06));
  // I numeri scritti nelle etichette sono quelli dei conti, in ogni lingua (qui in inglese, col punto).
  assert.ok(vicino(numeriEn('fis.p1.valoreMedio')[0], media, 1e-9));
  assert.ok(vicino(numeriEn('fis.p1.dispMaxMin')[0], hi - lo, 1e-9));
  const e = numeriEn('fis.p1.errAss');
  assert.ok(vicino(e[0], hi - lo, 1e-9) && e[1] === 2 && vicino(e[2], (hi - lo) / 2, 1e-9));
  assert.deepEqual(numeriEn('fis.p1.risultatoT'), [media, (hi - lo) / 2].map((v) => Math.round(v * 10) / 10 + 0));
  for (const [k, v] of [['fis.p1.d20', 2.0], ['fis.p1.d22', 2.2], ['fis.p1.d24', 2.4], ['fis.p1.d26', 2.6], ['fis.p1.d28', 2.8]]) {
    for (const l of LINGUE) assert.equal(Number(DICT[l][k].replace(',', '.')), v, `${k} ${l}`);
    assert.ok(testi('fis-p1-dispersione').some((q) => q.chiave === k && vicino(q.p.x, X(v), 0.06)), `${k} sotto la sua tacca`);
  }
});


// ---------------------------------------------------------------------------
// Le figure delle lezioni 16–20
// ---------------------------------------------------------------------------
const Dd = FP.DATI_P1D;
// La scala di un grafico riletta dai numeri dei suoi assi (corpo 11): sotto l'asse x
// centrati sulla tacca, a sinistra dell'asse y quattro punti sotto la tacca.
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
  return { X: (v) => x.a + x.b * v, Y: (v) => y.a + y.b * v, x: (px) => (px - x.a) / x.b, y: (px) => (px - y.a) / y.b };
}
const puntiDi = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === tinta && q.r >= 4).map((q) => q.c);
// Le righe di una tabella: coppie di numeri (corpo 12) alla stessa altezza, da sinistra a destra.
function righeTabella(nome, daX) {
  const n = testi(nome).filter((q) => q.corpo === 12 && /^\d+$/.test(q.testo) && q.p.x > daX);
  const ys = [...new Set(n.map((q) => q.p.y))].sort((a, b) => a - b);
  return ys.map((y) => n.filter((q) => q.p.y === y).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo)));
}

test('le cifre significative: verdi e sottolineate quelle che contano, grigi gli zeri davanti, e il numero nel cerchio torna', () => {
  // Contate in un altro modo: si toglie il segno dei decimali e poi gli zeri davanti.
  const conta = (n) => n.replace(',', '').replace(/^0+/, '').length;
  for (const c of Dd.cifre) assert.equal(FP.cifreSignificative(c.numero).filter(Boolean).length, conta(c.numero), c.numero);
  const t = testi('fis-p1-cifre');
  const cifre = t.filter((q) => q.corpo === 26 && /^\d$/.test(q.testo));
  const righe = [...new Set(cifre.map((q) => q.p.y))].sort((a, b) => a - b);
  assert.equal(righe.length, Dd.cifre.length);
  righe.forEach((y, i) => {
    const c = Dd.cifre[i];
    const r = cifre.filter((q) => q.p.y === y).sort((a, b) => a.p.x - b.p.x);
    assert.equal(r.map((q) => q.testo).join(''), c.numero.replace(',', ''));
    const davanti = c.numero.replace(',', '').match(/^0*/)[0].length;
    r.forEach((q, j) => assert.equal(q.tinta, j < davanti ? 'tenue' : 'verde', `${c.numero}: cifra ${j}`));
    const verdi = r.filter((q) => q.tinta === 'verde');
    const cerchio = t.find((q) => q.corpo === 16 && q.p.y === y && q.p.x > 300);
    assert.equal(Number(cerchio.testo), verdi.length, `${c.numero}: il numero nel cerchio`);
    const riga = grezze('fis-p1-cifre').find((q) => q.t === 'linea' && q.tinta === 'verde' && vicino(q.da.y, y + 18));
    assert.ok(vicino(riga.da.x, verdi[0].p.x - 8) && vicino(riga.a.x, verdi[verdi.length - 1].p.x + 8), `${c.numero}: la riga sotto le cifre che contano`);
    // Il segno dei decimali sta fra le due cifre giuste ed è quello della lingua.
    const sep = t.find((q) => q.chiave === 'fis.p1.virgola' && q.p.y === y);
    const k = c.numero.indexOf(',');
    assert.ok(sep.p.x > r[k - 1].p.x && sep.p.x < r[k].p.x, `${c.numero}: il segno dei decimali`);
    assert.ok(t.some((q) => q.testo === c.unita && q.p.y === y && q.p.x > r[r.length - 1].p.x), `${c.numero}: l'unità dopo il numero`);
  });
});

test('la molla: punti e tabella sulla stessa retta per 0, Δl = 2 · F', () => {
  const nome = 'fis-p1-grafico-diretta';
  const S = scalaAssi(nome);
  const { k, forze } = Dd.molla;
  const pt = puntiDi(nome, 'blu').map((c) => [Math.round(S.x(c.x) * 10) / 10 + 0, Math.round(S.y(c.y) * 10) / 10 + 0]);
  assert.deepEqual(pt, forze.map((f) => [f, k * f]));
  const retta = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'blu');
  assert.ok(vicino(S.x(retta.punti[0].x), 0, 0.02) && vicino(S.y(retta.punti[0].y), 0, 0.02), 'la retta parte da 0');
  for (const q of retta.punti) assert.ok(vicino(S.y(q.y), k * S.x(q.x), 0.05), 'la retta è Δl = 2 · F');
  const righe = righeTabella(nome, 270);
  assert.deepEqual(righe, forze.map((f) => [f, k * f]));
  for (const [f, l] of righe) assert.equal(l / f, k, 'il rapporto è sempre lo stesso');
  assert.ok(testi(nome).some((q) => q.testo === 'Δl : F = ' + k));
});

test('il viaggio di 12 km: v · t = 12 in ogni punto, sulla curva e nella tabella', () => {
  const nome = 'fis-p1-grafico-inversa';
  const S = scalaAssi(nome);
  const { d, velocita } = Dd.viaggio;
  const pt = puntiDi(nome, 'rosso').map((c) => [Math.round(S.x(c.x) * 10) / 10 + 0, Math.round(S.y(c.y) * 10) / 10 + 0]);
  assert.deepEqual(pt, velocita.map((v) => [v, d / v]));
  for (const [v, t] of pt) assert.equal(v * t, d);
  const curva = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'rosso');
  for (const q of curva.punti) assert.ok(Math.abs(q.y - S.Y(d / S.x(q.x))) <= 1, 'la curva è t = 12 : v');
  assert.deepEqual(righeTabella(nome, 270), velocita.map((v) => [v, d / v]));
  assert.ok(testi(nome).some((q) => q.testo === 'v · t = ' + d));
});

test('dalla tabella al grafico: ogni riga è un punto, e la riga rossa è il punto rosso con le sue guide', () => {
  const nome = 'fis-p1-grafico-tabella';
  const S = scalaAssi(nome);
  const { t0, aumento, minuti, evidenziato } = Dd.acqua;
  const T = (t) => t0 + aumento * t;
  const blu = puntiDi(nome, 'blu').map((c) => [Math.round(S.x(c.x) * 10) / 10 + 0, Math.round(S.y(c.y) * 10) / 10 + 0]);
  assert.deepEqual(blu, minuti.filter((t) => t !== evidenziato).map((t) => [t, T(t)]));
  const [r] = puntiDi(nome, 'rosso');
  assert.deepEqual([Math.round(S.x(r.x) * 10) / 10, Math.round(S.y(r.y) * 10) / 10], [evidenziato, T(evidenziato)]);
  const guide = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso');
  assert.equal(guide.length, 2);
  assert.ok(guide.some((q) => vicino(S.x(q.da.x), evidenziato, 0.02) && vicino(S.y(q.da.y), 0, 0.02)), 'la guida scende sull’asse t');
  assert.ok(guide.some((q) => vicino(S.x(q.da.x), 0, 0.02) && vicino(S.y(q.da.y), T(evidenziato), 0.02)), 'la guida va sull’asse T');
  assert.deepEqual(righeTabella(nome, 270), minuti.map((t) => [t, T(t)]));
  const rossa = grezze(nome).find((q) => q.t === 'poly' && q.riempi === 'pienoRosso');
  const dentro = testi(nome).filter((q) => q.p.x > rossa.punti[0].x && q.p.y > rossa.punti[0].y && q.p.y < rossa.punti[2].y && /^\d+$/.test(q.testo)).map((q) => Number(q.testo));
  assert.deepEqual(dentro.sort((a, b) => a - b), [evidenziato, T(evidenziato)]);
});

test('la passeggiata: la pendenza di ogni tratto è la velocità scritta accanto', () => {
  const nome = 'fis-p1-grafico-moto';
  const S = scalaAssi(nome);
  const m = Dd.moto;
  for (const tr of FP.TRATTI_MOTO) {
    const l = grezze(nome).find((q) => q.t === 'linea' && q.tinta === tr.tinta && q.spessore === 3);
    const a = [S.x(l.da.x), S.y(l.da.y)].map((v) => Math.round(v * 10) / 10 + 0);
    const b = [S.x(l.a.x), S.y(l.a.y)].map((v) => Math.round(v * 10) / 10 + 0);
    assert.deepEqual([a, b], [m[tr.da], m[tr.da + 1]], tr.chiave);
    const kmh = ((b[1] - a[1]) / (b[0] - a[0])) * 60;
    for (const lang of LINGUE) assert.ok(DICT[lang][tr.chiave].includes(String(kmh) + ' km/h'), `${tr.chiave} ${lang}: ${kmh} km/h`);
    assert.ok(testi(nome).some((q) => q.chiave === tr.chiave && q.tinta === tr.tinta), `${tr.chiave}: scritta del colore del suo tratto`);
  }
  const ultimo = [m[m.length - 2], m[m.length - 1]];
  assert.ok(testi(nome).some((q) => q.testo === (ultimo[1][0] - ultimo[0][0]) + ' min'));
  assert.ok(testi(nome).some((q) => q.testo === (ultimo[1][1] - ultimo[0][1]) + ' km'));
});

test('il tè che si raffredda: punti sul reticolo dei valori dati, e si raffredda sempre più piano', () => {
  const nome = 'es-fis-p1-grafico-te';
  const S = scalaAssi(nome);
  const pt = puntiDi(nome, 'rosso').map((c) => [Math.round(S.x(c.x) * 10) / 10 + 0, Math.round(S.y(c.y) * 10) / 10 + 0]);
  assert.deepEqual(pt, Dd.te);
  const verticali = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'tenue' && vicino(q.da.x, q.a.x)).map((q) => Math.round(S.x(q.da.x) * 10) / 10);
  assert.deepEqual(verticali, [0, 5, 10, 15, 20, 25, 30], 'una riga del reticolo ogni 5 minuti');
  const calo = Dd.te.slice(1).map((p, i) => (Dd.te[i][1] - p[1]) / (p[0] - Dd.te[i][0]));
  calo.slice(1).forEach((c, i) => assert.ok(c < calo[i], 'il calo al minuto diminuisce'));
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p1-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA;
  const t = grezze(nome).filter((q) => q.t === 'testo');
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
    // Il riquadro c'è, centrato sul blocco.
    const r = grezze(nome).find((q) => q.t === 'poly' && q.riempi === b.riempi && vicino(q.punti[0].x, x - largo / 2) && vicino(q.punti[0].y, y - alto / 2));
    assert.ok(r, `${b.chiave}: il riquadro`);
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
  assert.ok(t.some((q) => q.chiave === 'fis.p1.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
});

test('il metodo scientifico: sei passi numerati in ordine, e ogni freccia va da un passo al successivo', () => {
  const nome = 'fis-p1-metodo';
  const { passi, centri } = FP.METODO;
  const t = testi(nome);
  passi.forEach((k, i) => {
    const q = t.find((x) => x.chiave === k);
    assert.equal(q.testo, String(i + 1));
    assert.ok(vicino(q.p.x, centri[i][0]) && vicino(q.p.y, centri[i][1]), `${k}: nel suo riquadro`);
  });
  const frecce = grezze(nome).filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, passi.length);
  const vicinoA = (p) => centri.map((c, i) => [Math.hypot(c[0] - p.x, c[1] - p.y), i]).sort((a, b) => a[0] - b[0])[0][1];
  const coppie = frecce.map((f) => [vicinoA(f.da), vicinoA(f.a)]).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(coppie, passi.map((_, i) => [i, (i + 1) % passi.length]));
});

test('i tre pendoli: fili in scala, e il periodo cambia con la lunghezza, non con la massa', () => {
  const nome = 'fis-p1-pendolo';
  const { pendoli, pxCmPendolo, g } = Dd;
  // Il periodo rifatto a mano: per l = 1 m, T = 2π · √(1 : 9,81) ≈ 2,006 s; per 25 cm la metà.
  assert.ok(vicino(FP.periodoPendolo(1), 2 * Math.PI / Math.sqrt(g), 1e-12));
  assert.ok(vicino(FP.periodoPendolo(0.25) * 2, FP.periodoPendolo(1), 1e-12), 'quattro volte più lungo, periodo doppio');
  const palline = grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === 'pienoOcra');
  const fili = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'base' && vicino(q.da.x, q.a.x));
  pendoli.forEach((p, i) => {
    const b = palline.find((q) => vicino(q.c.x, p.x));
    const f = fili.find((q) => vicino(q.da.x, p.x));
    assert.ok(vicino(b.c.y - f.da.y, p.l * pxCmPendolo), `${i}: il filo è lungo ${p.l} cm in scala`);
    assert.ok(vicino(f.a.y, b.c.y - b.r), `${i}: il filo arriva alla pallina`);
    assert.ok(testi(nome).some((q) => q.testo === p.l + ' cm') && testi(nome).some((q) => q.testo === p.m + ' g'));
    const T = Math.round(FP.periodoPendolo(p.l / 100));
    assert.ok(testi(nome).some((q) => q.testo === String.fromCharCode(65 + i) + ': T ≈ ' + T + ' s'), `${i}: il periodo`);
  });
  // A e B: stessa lunghezza, massa diversa; A e C: stessa massa, lunghezza diversa.
  assert.ok(pendoli[0].l === pendoli[1].l && pendoli[0].m !== pendoli[1].m);
  assert.ok(pendoli[0].m === pendoli[2].m && pendoli[0].l !== pendoli[2].l);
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
  assert.equal(chiavi.length, 145);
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
  assert.deepEqual(NOMI.slice().sort(), ['es-fis-p1-cilindro', 'es-fis-p1-grafico-te', 'es-fis-p1-righello', 'es-fis-p1-termometro', 'fis-p1-bersagli', 'fis-p1-bicicletta', 'fis-p1-bilancia', 'fis-p1-cifre', 'fis-p1-derivate', 'fis-p1-dispersione', 'fis-p1-fenomeni', 'fis-p1-formula', 'fis-p1-grafico-diretta', 'fis-p1-grafico-inversa', 'fis-p1-grafico-moto', 'fis-p1-grafico-tabella', 'fis-p1-litro', 'fis-p1-mappa', 'fis-p1-metodo', 'fis-p1-misura', 'fis-p1-notazione', 'fis-p1-ordini', 'fis-p1-pendolo', 'fis-p1-portata', 'fis-p1-potenze', 'fis-p1-quadrato', 'fis-p1-rami', 'fis-p1-scala', 'fis-p1-storia-si', 'fis-p1-triangolo']);
});
