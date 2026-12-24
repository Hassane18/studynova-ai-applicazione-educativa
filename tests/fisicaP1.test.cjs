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

test('la velocità del suono che le lezioni usano è 340 m/s', () => {
  assert.equal(FP.DATI_P1.velocitaSuono, 340);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p1.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p1.'));
  assert.equal(chiavi.length, 36);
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
  assert.deepEqual(NOMI.slice().sort(), ['es-fis-p1-righello', 'fis-p1-bicicletta', 'fis-p1-derivate', 'fis-p1-fenomeni', 'fis-p1-misura', 'fis-p1-rami']);
});
