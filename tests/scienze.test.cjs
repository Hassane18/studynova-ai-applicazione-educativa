// I controlli delle figure di scienze.
//
// Una figura di scienze sbagliata insegna una cosa falsa con l'autorità di
// un disegno: un'aria con il 30% di ossigeno, una crosta spessa come il
// mantello, un pannello solare che crea energia, un termometro che segna
// un'altra temperatura da quella scritta sotto. Qui si controllano quattro
// cose. Primo: i conti degli attrezzi (quadretti, scala della Terra, crescita
// di una popolazione, ore sul quadrante, energia di un giorno). Secondo: ogni
// figura rispetta i suoi dati e le sue fonti (DATI in figureScienze.ts),
// misurati sul disegno con mezzi del test. Terzo: le parole delle quattro
// lingue dicono gli stessi numeri, con la virgola o il punto della lingua.
// Quarto: nessuna scritta si sovrappone a un'altra in nessuna lingua, e
// nessuna sta su un colore pieno, dove non si leggerebbe.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const SC = require(path.join(dir, 'geometry', 'scienze.js'));
const FS = require(path.join(dir, 'geometry', 'figureScienze.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI } = FS;
const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => n.startsWith('sci-'));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scritta = (q, lang = 'it') => [q.testo, q.chiave ? DICT[lang][q.chiave] : ''].filter(Boolean).join(' ').trim();
const conTesto = (nome, testo) => testi(nome).filter((q) => q.testo === testo && !q.chiave);
const limiti = (punti) => {
  const xs = punti.map((v) => v.x);
  const ys = punti.map((v) => v.y);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const vicino = (a, b, tolleranza = 0.15) => Math.abs(a - b) <= tolleranza;
// I quadratini di un tracciato « M x y H x2 V y2 H x Z ».
const contaQuadratini = (d) => (d.match(/M /g) ?? []).length;

test('ci sono le ventitré figure, una per lezione', () => {
  const attese = [
    'sci-ciclo-acqua', 'sci-rocce', 'sci-struttura-terra', 'sci-tettonica', 'sci-atmosfera', 'sci-suolo',
    'sci-acqua-risorse', 'sci-materie-prime', 'sci-acqua-potabile', 'sci-rifiuti-riciclo', 'sci-vettori-energia',
    'sci-strategia-energetica', 'sci-biodiversita-cause', 'sci-biodiversita-svizzera', 'sci-specie-invasive',
    'sci-effetto-serra', 'sci-clima-cause', 'sci-clima-co2-futuro', 'sci-alimentazione', 'sci-sonno-movimento',
    'sci-dipendenze', 'sci-metodo-scientifico', 'sci-modelli',
  ];
  assert.deepEqual([...NOMI].sort(), [...attese].sort());
});

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('i quadretti sono esattamente quelli della griglia', () => {
  assert.deepEqual(SC.quadretti([2, 1, 3], 3), [0, 0, 1, 2, 2, 2]);
  assert.equal(SC.quadretti([78, 21, 1], 10).length, 100);
  assert.throws(() => SC.quadretti([78, 21], 10), 'novantanove quadretti non fanno una griglia');
  assert.throws(() => SC.quadretti([50.5, 49.5], 10));
});

test('la scala della Terra porta le profondità ai raggi giusti', () => {
  assert.equal(SC.raggioAProfondita(0, 170), 170);
  assert.equal(SC.raggioAProfondita(SC.RAGGIO_TERRA_KM, 170), 0);
  assert.ok(vicino(SC.raggioAProfondita(2900, 6371), 3471, 1e-9));
  assert.throws(() => SC.raggioAProfondita(7000, 170));
  assert.throws(() => SC.raggioAProfondita(-1, 170));
});

test('la crescita libera raddoppia, quella frenata non passa il tetto', () => {
  const libera = SC.crescitaLibera(10, 6, 1);
  assert.deepEqual(libera, [10, 20, 40, 80, 160, 320, 640]);
  const frenata = SC.crescitaFrenata(10, 30, 1, 80);
  for (let i = 1; i < frenata.length; i++) {
    assert.ok(frenata[i] >= frenata[i - 1], 'la crescita frenata non scende');
    assert.ok(frenata[i] <= 80 + 1e-9, 'e non supera il tetto');
  }
  assert.ok(frenata[frenata.length - 1] > 79, 'alla lunga arriva al tetto');
  assert.throws(() => SC.crescitaFrenata(10, 6, 1, 5), 'un tetto sotto la partenza non ha senso');
});

test('il quadrante di 24 ore: mezzanotte in alto, le ore in senso orario', () => {
  const c = { x: 100, y: 100 };
  assert.deepEqual(SC.suQuadrante24(c, 50, 0), { x: 100, y: 50 });
  assert.deepEqual(SC.suQuadrante24(c, 50, 6), { x: 150, y: 100 });
  assert.deepEqual(SC.suQuadrante24(c, 50, 12), { x: 100, y: 150 });
  assert.deepEqual(SC.suQuadrante24(c, 50, 18), { x: 50, y: 100 });
  assert.equal(SC.oreFra(22, 7), 9);
  assert.equal(SC.oreFra(7, 22), 15);
  assert.throws(() => SC.oreFra(25, 1));
  // Un arco di più di 12 ore è l'arco grande del cerchio.
  assert.match(SC.arcoOre(c, 50, 7, 22), / 0 1 1 /);
  assert.match(SC.arcoOre(c, 50, 22, 7), / 0 0 1 /);
});

test('la potenza tenuta un giorno intero diventa energia', () => {
  assert.equal(SC.kWhAlGiorno(2000), 48);
  assert.equal(SC.kWhAlGiorno(1000), 24);
  assert.throws(() => SC.kWhAlGiorno(-1));
});

test('le differenze fra due gruppi si contano tutte', () => {
  assert.deepEqual(SC.differenze({ a: '1', b: '2' }, { a: '1', b: '3' }), ['b']);
  assert.deepEqual(SC.differenze({ a: '1' }, { a: '1', c: '2' }), ['c']);
  assert.deepEqual(SC.differenze({ a: '1' }, { a: '1' }), []);
});

test('il termometro mette il liquido alla temperatura giusta', () => {
  assert.equal(SC.livelloTermometro(-30, -30, 30, 176, 56), 176);
  assert.equal(SC.livelloTermometro(30, -30, 30, 176, 56), 56);
  assert.equal(SC.livelloTermometro(0, -30, 30, 176, 56), 116);
  assert.throws(() => SC.livelloTermometro(40, -30, 30, 176, 56));
});

// ---------------------------------------------------------------------------
// Le figure e i loro dati
// ---------------------------------------------------------------------------

test('ciclo dell’acqua: il vapore sale, la pioggia scende, il fiume arriva al mare', () => {
  const p = prims('sci-ciclo-acqua');
  // Le onde verticali: l'onda della superficie del mare è orizzontale.
  const vapore = p.filter((q) => q.t === 'poly' && q.bordo === 'celeste' && q.chiusa === false && q.punti.length > 10 && Math.abs(q.punti[q.punti.length - 1].x - q.punti[0].x) < 10);
  assert.equal(vapore.length, 3, 'tre frecce di evaporazione');
  for (const q of vapore) assert.ok(q.punti[q.punti.length - 1].y < q.punti[0].y - 40, 'il vapore sale');
  // I tratti di pioggia, più verticali che orizzontali: il trattino orizzontale
  // dei fiocchi di neve non è pioggia.
  const pioggia = p.filter((q) => q.t === 'linea' && q.tinta === 'celeste' && Math.hypot(q.a.x - q.da.x, q.a.y - q.da.y) < 15 && Math.abs(q.a.x - q.da.x) < Math.abs(q.a.y - q.da.y));
  assert.ok(pioggia.length >= 5);
  for (const q of pioggia) assert.ok(q.a.y > q.da.y, 'la pioggia scende');
  const fiume = grezze('sci-ciclo-acqua').filter((q) => q.t === 'freccia' && q.tinta === 'celeste');
  assert.equal(fiume.length, 1);
  const mare = p.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.ok(fiume[0].a.x <= limiti(mare.punti).x1 + 1, 'la punta del fiume arriva al mare');
});

test('struttura della Terra: i confini in scala, la crosta più sottile del bordo', () => {
  const cupole = prims('sci-struttura-terra').filter((q) => q.t === 'path' && q.riempi);
  const raggio = (riempi) => Number(cupole.find((q) => q.riempi === riempi).d.match(/A (\d+(\.\d+)?)/)[1]);
  const R0 = raggio('pienoRosso');
  const T = DATI.terra;
  // Le profondità delle fonti (Treccani, modello PREM), scritte qui a parte:
  // un confine spostato nei dati sposterebbe anche la sua scritta, e il
  // disegno resterebbe d'accordo con sé stesso ma non con la Terra.
  assert.deepEqual([T.mantello, T.nucleoEsterno, T.crostaMin, T.crostaMax], [2900, 5150, 5, 70]);
  assert.ok(vicino(raggio('pienoOcra'), (R0 * (6371 - T.mantello)) / 6371, 0.06), 'il mantello finisce a 2900 km');
  assert.ok(vicino(raggio('giallo'), (R0 * (6371 - T.nucleoEsterno)) / 6371, 0.06), 'il nucleo esterno finisce a 5150 km');
  // « in scala: non più spessa di questa linea »: 70 km disegnati sono meno del bordo.
  const bordo = prims('sci-struttura-terra').find((q) => q.t === 'path' && q.bordo === 'ocra');
  assert.ok((R0 * T.crostaMax) / 6371 <= bordo.spessore, 'la crosta in scala sta dentro lo spessore del bordo');
  for (const km of [T.mantello, T.nucleoEsterno]) assert.equal(conTesto('sci-struttura-terra', `${km} km`).length, 1);
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.crosta'].includes(String(T.crostaMin)) && DICT[lang]['sci.crosta'].includes(String(T.crostaMax)), lang);
    assert.ok(DICT[lang]['sci.raggioTerra'].includes(String(SC.RAGGIO_TERRA_KM)), lang);
  }
});

test('placche: le frecce vanno nel verso del loro bordo', () => {
  const f = grezze('sci-tettonica').filter((q) => q.t === 'freccia');
  const di = (tinta) => f.filter((q) => q.tinta === tinta);
  // Si allontanano: la freccia di sinistra va a sinistra, quella di destra a destra.
  const [a1, a2] = di('blu').sort((p, q) => p.da.x - q.da.x);
  assert.ok(a1.a.x < a1.da.x && a2.a.x > a2.da.x, 'si allontanano');
  // Si scontrano: le due frecce si vengono incontro.
  const [b1, b2] = di('rosso').sort((p, q) => p.da.x - q.da.x);
  assert.ok(b1.a.x > b1.da.x && b2.a.x < b2.da.x, 'si scontrano');
  // Scivolano accanto: una sale, l'altra scende.
  const [c1, c2] = di('viola').sort((p, q) => p.da.x - q.da.x);
  assert.ok(c1.a.y < c1.da.y && c2.a.y > c2.da.y, 'scivolano in versi opposti');
  for (const lang of LINGUE) assert.ok(DICT[lang]['sci.magnitudoUna'].includes('6'), `la magnitudo 6 della lezione (${lang})`);
});

test('atmosfera: cento quadretti contati, 78 + 21 + 1', () => {
  const tracciati = prims('sci-atmosfera').filter((q) => q.t === 'path' && q.riempi && /H/.test(q.d));
  const conta = Object.fromEntries(tracciati.map((q) => [q.riempi, contaQuadratini(q.d)]));
  assert.deepEqual(conta, { blu: DATI.aria[0], verde: DATI.aria[1], grigio: DATI.aria[2] });
  assert.equal(DATI.aria.reduce((s, n) => s + n, 0), 100);
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.azoto78'].includes(`${DATI.aria[0]}%`), lang);
    assert.ok(DICT[lang]['sci.ossigeno21'].includes(`${DATI.aria[1]}%`), lang);
    assert.ok(DICT[lang]['sci.argon1'].includes(`${DATI.aria[2]}%`), lang);
  }
});

test('atmosfera: gli strati sono in scala e l’ozono sta nella stratosfera', () => {
  const p = prims('sci-atmosfera');
  const strato = (riempi) => limiti(p.find((q) => q.t === 'poly' && q.riempi === riempi && q.bordo === 'tenue').punti);
  const S0 = DATI.strati;
  const tropo = strato('pieno');
  const strato2 = strato('pienoVerde');
  const meso = strato('pienoViola');
  const unita = (tropo.y1 - tropo.y0) / S0.troposfera;
  assert.ok(vicino((strato2.y1 - strato2.y0) / unita, S0.stratosfera - S0.troposfera, 1e-6), 'stratosfera in scala');
  assert.ok(vicino((meso.y1 - meso.y0) / unita, S0.mesosfera - S0.stratosfera, 1e-6), 'mesosfera in scala');
  const ozono = limiti(p.find((q) => q.t === 'poly' && q.bordo === 'blu' && q.tratteggio).punti);
  assert.ok(ozono.y0 >= strato2.y0 && ozono.y1 <= strato2.y1, 'lo strato di ozono sta dentro la stratosfera');
  for (const km of [S0.troposfera, S0.stratosfera, S0.mesosfera]) assert.equal(conTesto('sci-atmosfera', `${km} km`).length, 1);
});

test('acqua sulla Terra: le barre sono le parti dell’USGS, e i secchi fanno 130 litri', () => {
  const p = prims('sci-acqua-risorse');
  const largo = (q) => { const l = limiti(q.punti); return l.x1 - l.x0; };
  const sopra = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && limiti(q.punti).y0 === 30);
  const salata = sopra.find((q) => q.riempi === 'blu');
  const dolce = sopra.find((q) => q.riempi === 'celeste');
  assert.ok(vicino(largo(salata) / (largo(salata) + largo(dolce)), DATI.acquaDecimi.salata / 1000, 1e-3));
  const sotto = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && limiti(q.punti).y0 === 96);
  const tot = sotto.reduce((s, q) => s + largo(q), 0);
  const D2 = DATI.dolceDecimi;
  assert.ok(vicino(largo(sotto.find((q) => q.riempi === 'pieno')) / tot, D2.ghiaccio / 1000, 1e-3), 'ghiaccio 68,7%');
  assert.ok(vicino(largo(sotto.find((q) => q.riempi === 'pienoOcra')) / tot, D2.sottoterra / 1000, 1e-3), 'sotto terra 30,1%');
  assert.equal(D2.ghiaccio + D2.sottoterra + D2.superficie, 1000);
  const secchi = p.filter((q) => q.t === 'poly' && q.riempi === 'pieno' && q.bordo === 'celeste' && q.punti.length === 4 && largo(q) === 14);
  assert.equal(secchi.length * DATI.caffe.secchio, DATI.caffe.litri);
  for (const lang of LINGUE) {
    const t = DICT[lang]['sci.secchi'];
    for (const n of [secchi.length, DATI.caffe.secchio, DATI.caffe.litri]) assert.ok(new RegExp(`\\b${n}\\b`).test(t), `${lang}: ${n} in « ${t} »`);
  }
});

test('i decimali delle parole seguono la lingua: virgola in it, fr, de, punto in en', () => {
  const casi = { 'sci.dolce25': '2,5', 'sci.salata975': '97,5', 'sci.ghiaccio687': '68,7', 'sci.sottoterra301': '30,1', 'sci.superficie12': '1,2' };
  for (const [k, n] of Object.entries(casi)) {
    for (const lang of ['it', 'fr', 'de']) assert.ok(DICT[lang][k].includes(n), `${k} (${lang})`);
    assert.ok(DICT.en[k].includes(n.replace(',', '.')), `${k} (en)`);
  }
});

test('acqua del rubinetto: falde e sorgenti 80, laghi 20', () => {
  const p = prims('sci-acqua-potabile');
  const barra = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && limiti(q.punti).y0 === 202);
  const largo = (riempi) => { const l = limiti(barra.find((q) => q.riempi === riempi).punti); return l.x1 - l.x0; };
  assert.ok(vicino(largo('pieno') / largo('pienoViola'), DATI.potabile.falde / DATI.potabile.laghi, 1e-6));
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.falde80'].includes(`${DATI.potabile.falde}%`), lang);
    assert.ok(DICT[lang]['sci.laghi20'].includes(`${DATI.potabile.laghi}%`), lang);
  }
  // Il serbatoio sta più in alto delle case: è il dislivello che dà la pressione.
  const serbatoio = limiti(p.find((q) => q.t === 'poly' && q.riempi === 'pieno' && q.bordo === 'base' && limiti(q.punti).x0 === 134).punti);
  const tetti = p.filter((q) => q.t === 'poly' && q.riempi === 'rosso' && q.punti.length === 3);
  assert.equal(tetti.length, 2);
  for (const t of tetti) assert.ok(serbatoio.y1 < limiti(t.punti).y0, 'il serbatoio è sopra le case');
});

test('rifiuti: la piramide si restringe, e i dati 2023 tornano', () => {
  const p = prims('sci-rifiuti-riciclo');
  const livelli = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && String(q.riempi).startsWith('pieno') && q.bordo).sort((a, b) => limiti(a.punti).y0 - limiti(b.punti).y0);
  assert.equal(livelli.length, 5);
  for (let i = 1; i < 5; i++) {
    const a = limiti(livelli[i - 1].punti);
    const b = limiti(livelli[i].punti);
    assert.ok(b.x1 - b.x0 < a.x1 - a.x0, 'ogni gradino è più stretto di quello sopra');
  }
  // I numeri dei gradini sono in ordine dall'alto: 1. evitare ... 5. smaltire.
  const numeri = testi('sci-rifiuti-riciclo').filter((q) => /^\d\.$/.test(q.testo)).sort((a, b) => a.p.y - b.p.y).map((q) => q.testo);
  assert.deepEqual(numeri, ['1.', '2.', '3.', '4.', '5.']);
  const Rf = DATI.rifiuti2023;
  assert.equal(Rf.riciclati + Rf.bruciati, Rf.totale);
  const pr = Math.round((100 * Rf.riciclati) / Rf.totale);
  const pb = Math.round((100 * Rf.bruciati) / Rf.totale);
  assert.equal(pr + pb, 100);
  const barra = p.filter((q) => q.t === 'poly' && limiti(q.punti).y0 === 200);
  const largo = (riempi) => { const l = limiti(barra.find((q) => q.riempi === riempi).punti); return l.x1 - l.x0; };
  assert.ok(vicino(largo('verde') / (largo('verde') + largo('arancio')), Rf.riciclati / Rf.totale, 1e-3));
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.riciclati52'].includes(`${pr}%`), lang);
    assert.ok(DICT[lang]['sci.bruciati48'].includes(`${pb}%`), lang);
  }
});

test('pannello solare: la luce che entra è tutta in quella che esce', () => {
  const p = prims('sci-vettori-energia');
  const spessore = (q) => Math.abs(q.punti[q.punti.length - 1].y - q.punti[0].y);
  const entra = limiti(p.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra' && q.bordo === 'giallo').punti);
  const corrente = p.find((q) => q.t === 'poly' && q.riempi === 'pieno' && q.bordo === 'blu' && q.punti.length === 7);
  const calore = p.find((q) => q.t === 'poly' && q.riempi === 'pienoRosso' && q.bordo === 'rosso' && q.punti.length === 7);
  const luce = entra.y1 - entra.y0;
  assert.ok(vicino(spessore(corrente) + spessore(calore), luce, 1e-9), 'niente si crea e niente si perde');
  assert.ok(vicino(spessore(corrente) / luce, DATI.pannello.elettricita / DATI.pannello.luce, 1e-9));
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.luce100'].includes(String(DATI.pannello.luce)), lang);
    assert.ok(DICT[lang]['sci.elettricita20'].includes(String(DATI.pannello.elettricita)), lang);
    assert.ok(DICT[lang]['sci.calore80'].includes(String(DATI.pannello.luce - DATI.pannello.elettricita)), lang);
  }
});

test('società a 2000 watt: oggi più del doppio, e 2000 W per un giorno fanno 48 kWh', () => {
  const p = prims('sci-strategia-energetica');
  const W = DATI.watt;
  const largo = (q) => { const l = limiti(q.punti); return l.x1 - l.x0; };
  const obiettivo = p.find((q) => q.t === 'poly' && q.riempi === 'verde' && limiti(q.punti).y0 === 36);
  const oggi = p.filter((q) => q.t === 'poly' && q.riempi === 'rosso' && limiti(q.punti).y0 === 74);
  assert.ok(oggi.reduce((s, q) => s + largo(q), 0) >= 2 * largo(obiettivo), 'oggi almeno il doppio');
  const kwh = SC.kWhAlGiorno(W.obiettivo);
  for (const lang of LINGUE) {
    const t = DICT[lang]['sci.kwhGiorno'];
    assert.ok(t.includes(String(W.obiettivo)) && t.includes('24') && t.includes(`${kwh} kWh`), `${lang}: « ${t} »`);
    assert.ok(DICT[lang]['sci.obiettivo2000'].includes(String(W.obiettivo)), lang);
  }
  // Le due lampadine: le barre stanno come 60 sta a 8.
  const alto = (q) => { const l = limiti(q.punti); return l.y1 - l.y0; };
  const incand = p.find((q) => q.t === 'poly' && q.riempi === 'rosso' && limiti(q.punti).x0 === 232);
  const led = p.find((q) => q.t === 'poly' && q.riempi === 'verde' && limiti(q.punti).x0 === 316);
  assert.ok(vicino(alto(incand) / alto(led), W.incandescenza / W.led, 1e-9));
  assert.equal(conTesto('sci-strategia-energetica', `${W.incandescenza} W`).length, 1);
  assert.equal(conTesto('sci-strategia-energetica', `${W.led} W`).length, 1);
  // La didascalia, scritta a mano nelle quattro lingue, dice gli stessi watt:
  // un numero cambiato nei dati e non nelle parole non passa.
  for (const lang of LINGUE) {
    const did = DICT[lang]['sci.strategiaDid'];
    assert.ok(new RegExp(`\\b${W.incandescenza}\\b`).test(did) && new RegExp(`\\b${W.led}\\b`).test(did), lang);
  }
});

test('specie invasive: stessa partenza, una raddoppia ogni anno, l’altra si ferma', () => {
  const p = prims('sci-specie-invasive');
  const linea = (tinta) => p.find((q) => q.t === 'poly' && q.bordo === tinta && q.chiusa === false).punti;
  const rossa = linea('rosso');
  const verde = linea('verde');
  const I = DATI.invasive;
  assert.equal(rossa.length, I.anni + 1);
  assert.deepEqual(rossa[0], verde[0], 'stessa partenza');
  // Sul disegno l'altezza sopra l'asse raddoppia ogni anno.
  const asse = rossa[0].y + I.iniziale * (rossa[0].y - rossa[1].y) / (2 * I.iniziale - I.iniziale);
  for (let a = 1; a < rossa.length; a++) {
    assert.ok(vicino((asse - rossa[a].y) / (asse - rossa[a - 1].y), 2, 0.02), `anno ${a}: il doppio dell’anno prima`);
  }
  const tetto = asse - (I.tetto * (asse - rossa[0].y)) / I.iniziale;
  for (const q of verde) assert.ok(q.y >= tetto - 0.2, 'la popolazione frenata non passa il tetto');
});

test('effetto serra: i termometri segnano −18 e +15, la luce scende e l’infrarosso sale', () => {
  const p = prims('sci-effetto-serra');
  const liquidi = p.filter((q) => q.t === 'poly' && q.riempi === 'rosso' && q.punti.length === 4).sort((a, b) => limiti(a.punti).x0 - limiti(b.punti).x0);
  assert.equal(liquidi.length, 2);
  const S0 = DATI.serra;
  assert.equal(limiti(liquidi[0].punti).y0, SC.livelloTermometro(S0.senza, -30, 30, 176, 56));
  assert.equal(limiti(liquidi[1].punti).y0, SC.livelloTermometro(S0.con, -30, 30, 176, 56));
  assert.equal(conTesto('sci-effetto-serra', `−${-S0.senza} °C`).length, 1);
  assert.equal(conTesto('sci-effetto-serra', `+${S0.con} °C`).length, 1);
  // Le temperature della lezione, scritte anche nella didascalia di ogni lingua.
  for (const lang of LINGUE) {
    const did = DICT[lang]['sci.effettoSerraDid'];
    assert.ok(did.includes(`−${-S0.senza} °C`) && did.includes(`+${S0.con} °C`), lang);
  }
  // La linea dello zero sta fra i due livelli.
  const zero = p.find((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'tenue');
  assert.ok(limiti(liquidi[1].punti).y0 < zero.da.y && zero.da.y < limiti(liquidi[0].punti).y0);
  const fascia = limiti(p.find((q) => q.t === 'poly' && q.riempi === 'pieno' && q.punti.length === 4).punti);
  for (const f of grezze('sci-effetto-serra').filter((q) => q.t === 'freccia' && q.tinta === 'giallo')) assert.ok(f.a.y > f.da.y, 'la luce scende');
  const onde = (tinta) => p.filter((q) => q.t === 'poly' && q.bordo === tinta && q.chiusa === false);
  const rosse = onde('rosso');
  assert.ok(rosse.some((q) => q.punti[q.punti.length - 1].y < fascia.y0), 'una parte dell’infrarosso esce');
  assert.ok(rosse.some((q) => { const y = q.punti[q.punti.length - 1].y; return y > fascia.y0 && y < fascia.y1; }), 'una parte resta nei gas');
  for (const q of onde('arancio')) {
    assert.ok(q.punti[0].y > fascia.y0 && q.punti[0].y < fascia.y1, 'parte dai gas');
    assert.ok(q.punti[q.punti.length - 1].y > fascia.y1, 'e torna verso il basso');
  }
});

test('CO₂: la curva è quella della NOAA e sta sopra il livello di prima dell’industria', () => {
  const p = prims('sci-clima-cause');
  const curva = p.find((q) => q.t === 'poly' && q.bordo === 'rosso' && q.chiusa === false).punti;
  assert.equal(curva.length, DATI.co2.length);
  for (let i = 1; i < curva.length; i++) {
    assert.ok(curva[i].x > curva[i - 1].x && curva[i].y < curva[i - 1].y, 'gli anni avanzano e la CO₂ sale');
    assert.ok(DATI.co2[i][0] > DATI.co2[i - 1][0] && DATI.co2[i][1] > DATI.co2[i - 1][1]);
  }
  // In scala: dal primo all'ultimo punto, quote proporzionali ai valori.
  const zero = p.find((q) => q.t === 'linea' && q.tinta === 'base' && Math.abs(q.a.y - q.da.y) < 0.01 && q.a.x - q.da.x > 250).da.y;
  const k = (zero - curva[0].y) / DATI.co2[0][1];
  DATI.co2.forEach(([, v], i) => assert.ok(vicino(zero - curva[i].y, v * k, 0.11), `il valore ${v} sta alla sua altezza`));
  const pre = p.find((q) => q.t === 'linea' && q.tinta === 'grigio' && q.tratteggio);
  assert.ok(vicino(zero - pre.da.y, DATI.co2Preindustriale * k, 0.11), 'la linea di prima dell’industria sta a 280');
  assert.equal(conTesto('sci-clima-cause', String(DATI.co2[0][1])).length, 1);
  assert.equal(conTesto('sci-clima-cause', String(DATI.co2[DATI.co2.length - 1][1])).length, 1);
  for (const lang of LINGUE) assert.ok(DICT[lang]['sci.primaIndustria'].includes(String(DATI.co2Preindustriale)), lang);
});

test('la vasca della CO₂: oggi il livello è più alto di prima dell’industria', () => {
  const p = prims('sci-clima-co2-futuro');
  const oggi = p.find((q) => q.t === 'linea' && q.tinta === 'blu' && !q.tratteggio);
  const prima = p.find((q) => q.t === 'linea' && q.tinta === 'grigio' && q.tratteggio);
  assert.ok(oggi.da.y < prima.da.y);
});

test('alimentazione: dieci cucchiaini da 5 g sono i 50 g della bibita', () => {
  const cucchiaini = prims('sci-alimentazione').filter((q) => q.t === 'ellisse' && q.rx === 7 && q.ry === 5);
  const B = DATI.bibita;
  assert.equal(cucchiaini.length * B.cucchiaino, B.zucchero);
  assert.equal(conTesto('sci-alimentazione', `${B.ml} ml`).length, 1);
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.zucchero50'].includes(`${B.zucchero} g`), lang);
    assert.ok(new RegExp(`^${cucchiaini.length}\\b`).test(DICT[lang]['sci.cucchiaini10']) && DICT[lang]['sci.cucchiaini10'].includes(`${B.cucchiaino} g`), lang);
  }
});

test('sonno: la notte disegnata dura fra 8 e 10 ore, il movimento 60 minuti', () => {
  const Sn = DATI.sonno;
  const Mv = DATI.movimento;
  const ore = SC.oreFra(Sn.da, Sn.a);
  assert.ok(ore >= Sn.minimo && ore <= Sn.massimo);
  assert.equal(SC.oreFra(Mv.da, Mv.a) * 60, Mv.minuti);
  const archi = prims('sci-sonno-movimento').filter((q) => q.t === 'path' && q.spessore === 9);
  const estremi = (q) => q.d.match(/-?\d+(\.\d+)?/g).map(Number);
  const c = { x: 100, y: 118 };
  for (const [tinta, da, a] of [['viola', Sn.da, Sn.a], ['verde', Mv.da, Mv.a]]) {
    const n = estremi(archi.find((q) => q.bordo === tinta));
    const r = n[2];
    assert.deepEqual({ x: n[0], y: n[1] }, SC.suQuadrante24(c, r, da), `${tinta}: parte all’ora giusta`);
    assert.deepEqual({ x: n[7], y: n[8] }, SC.suQuadrante24(c, r, a), `${tinta}: finisce all’ora giusta`);
  }
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.sonnoOre'].includes(String(Sn.minimo)) && DICT[lang]['sci.sonnoOre'].includes(String(Sn.massimo)), lang);
    assert.ok(DICT[lang]['sci.movimentoMinuti'].includes(String(Mv.minuti)), lang);
  }
});

test('dipendenze: le frecce dei limiti stanno alle età della legge', () => {
  const E = DATI.eta;
  // La scala dell'età si legge dalle sue scritte « 10 » e « 30 ».
  const x10 = conTesto('sci-dipendenze', '10')[0].p.x;
  const x30 = conTesto('sci-dipendenze', '30')[0].p.x;
  const X = (a) => x10 + ((a - 10) * (x30 - x10)) / 20;
  const frecce = grezze('sci-dipendenze').filter((q) => q.t === 'freccia');
  assert.ok(frecce.some((q) => q.tinta === 'ocra' && vicino(q.a.x, X(E.birraVino))), 'birra e vino a 16');
  assert.ok(frecce.some((q) => q.tinta === 'rosso' && vicino(q.a.x, X(E.superalcolici))), 'superalcolici a 18');
  const cervello = limiti(prims('sci-dipendenze').find((q) => q.t === 'poly' && q.riempi === 'pienoViola').punti);
  assert.ok(vicino(cervello.x1, X(E.cervello)), 'il cervello matura fino a 25');
  for (const lang of LINGUE) {
    assert.ok(DICT[lang]['sci.limite16'].startsWith(String(E.birraVino)), lang);
    assert.ok(DICT[lang]['sci.limite18a'].startsWith(String(E.superalcolici)), lang);
    assert.ok(DICT[lang]['sci.ticino'].includes(String(E.ticino)), lang);
    assert.ok(DICT[lang]['sci.cervelloMatura'].includes(String(E.cervello)), lang);
  }
});

test('metodo scientifico: i passi in ordine, e l’esperimento cambia una sola cosa', () => {
  assert.deepEqual(SC.differenze(DATI.esperimento.controllo, DATI.esperimento.prova), ['fertilizzante']);
  const numeri = testi('sci-metodo-scientifico').filter((q) => /^\d$/.test(q.testo)).sort((a, b) => a.p.y - b.p.y).map((q) => q.testo);
  assert.deepEqual(numeri, ['1', '2', '3', '4', '5', '6', '7']);
  const p = prims('sci-metodo-scientifico');
  const vasi = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra' && q.bordo === 'ocra').sort((a, b) => a.punti[0].x - b.punti[0].x);
  assert.equal(vasi.length, 2);
  const dx = vasi[1].punti[0].x - vasi[0].punti[0].x;
  vasi[0].punti.forEach((v, i) => assert.deepEqual({ x: v.x + dx, y: v.y }, vasi[1].punti[i], 'i due vasi sono uguali'));
  const granuli = p.filter((q) => q.t === 'cerchio' && q.riempi === 'blu' && q.r === 1.6);
  const vasoProva = limiti(vasi[1].punti);
  assert.ok(granuli.length > 0 && granuli.every((q) => q.c.x > vasoProva.x0 && q.c.x < vasoProva.x1), 'il fertilizzante solo nel gruppo di prova');
});

test('modelli: gli atomi in ordine di tempo, la previsione cala con i giorni', () => {
  const A = DATI.atomi;
  assert.ok(A[0] < A[1] && A[1] < A[2]);
  assert.equal(conTesto('sci-modelli', `Dalton, ${A[0]}`).length, 1);
  assert.equal(conTesto('sci-modelli', `Bohr, ${A[1]}`).length, 1);
  for (const lang of LINGUE) assert.ok(DICT[lang]['sci.dal1926'].includes(String(A[2])), lang);
  const curva = prims('sci-modelli').find((q) => q.t === 'poly' && q.bordo === 'blu' && q.chiusa === false).punti;
  for (let i = 1; i < curva.length; i++) assert.ok(curva[i].x > curva[i - 1].x && curva[i].y > curva[i - 1].y, 'l’affidabilità cala');
});

// ---------------------------------------------------------------------------
// Le scritte, in tutte e quattro le lingue
// ---------------------------------------------------------------------------

test('nessuna scritta di scienze si sovrappone a un’altra, in nessuna lingua', () => {
  const guai = [];
  for (const nome of NOMI) {
    const scritte = testi(nome).filter((q) => scritta(q).length);
    for (const lang of LINGUE) {
      const box = scritte.map((q) => {
        const t = scritta(q, lang);
        const c = q.corpo ?? 12;
        const w = t.length * c * 0.55;
        const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
        return { t, x0, x1: x0 + w, y0: q.p.y - c * 0.45, y1: q.p.y + c * 0.45 };
      });
      for (let i = 0; i < box.length; i++) {
        for (let j = i + 1; j < box.length; j++) {
          const a = box[i];
          const b = box[j];
          if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) guai.push(`${nome} (${lang}): « ${a.t} » e « ${b.t} »`);
        }
      }
    }
  }
  assert.deepEqual(guai, []);
});

// Gli attrezzi per leggere i contorni stanno nel file comune ai test delle
// figure, così scienze ed economia li misurano nello stesso modo.
const { puntiArco, segmentiTracciato, contorni, entra } = require('./aiuti-figure.cjs');

test('i tracciati e gli archi del controllo dei contorni si leggono giusti', () => {
  // Un mezzo cerchio di raggio 10 sopra la corda da (0,0) a (20,0): il punto
  // più alto è (10,-10), e nessun punto scende sotto la corda.
  const s = segmentiTracciato('M 0 0 A 10 10 0 0 1 20 0');
  const ys = s.flat().map((q) => q.y);
  assert.ok(vicino(Math.min(...ys), -10, 0.05), `cima ${Math.min(...ys)}`);
  assert.ok(Math.max(...ys) <= 1e-9);
  // H e V spostano un solo numero; Z chiude sul punto di partenza.
  const q = segmentiTracciato('M 1 2 H 5 V 7 Z');
  assert.deepEqual(q.map(([a, b]) => [a.x, a.y, b.x, b.y]), [[1, 2, 5, 2], [5, 2, 5, 7], [5, 7, 1, 2]]);
  assert.throws(() => segmentiTracciato('M 0 0 l 5 5'), 'un comando relativo non si legge in silenzio');
  assert.ok(entra({ x0: 0, x1: 10, y0: 0, y1: 4 }, { x: -5, y: 2 }, { x: 15, y: 2 }), 'una linea che attraversa');
  assert.ok(!entra({ x0: 0, x1: 10, y0: 0, y1: 4 }, { x: -5, y: 6 }, { x: 15, y: 6 }), 'una linea che passa sotto');
});

test('nessuna scritta di scienze tocca un contorno disegnato, in nessuna lingua', () => {
  // Il controllo generale guarda solo l'italiano e solo le linee spesse. Qui
  // ogni lingua e ogni contorno: « Grundwasser » finiva sul tubo del pozzo, un
  // cerchio tratteggiato (le onde di un terremoto) sfiorava « viele Schäden »,
  // « rivière » usciva dalla valle sul suo bordo, « station d’épuration »
  // toccava il tetto di una casa, « pourquoi elle diminue » il fumo di un
  // camino e « verschiedene Ökosysteme » i due lati del suo riquadro. In
  // italiano, con le parole più corte, non si vedeva niente.
  const guai = [];
  for (const nome of NOMI) {
    const p = prims(nome);
    const bordi = contorni(p);
    for (const q of p.filter((x) => x.t === 'testo' && scritta(x))) {
      for (const lang of LINGUE) {
        const t = scritta(q, lang);
        const c = q.corpo ?? 12;
        const w = t.length * c * 0.55;
        const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'inizio' ? q.p.x : q.p.x - w / 2;
        // Un'unità d'aria oltre il mezzo spessore del tratto: una parola
        // incollata al bordo del suo riquadro non tocca, ma non si legge bene
        // (« verschiedene Ökosysteme » riempiva il suo da parte a parte).
        const m = (s) => s.sp / 2 + 1;
        const b = bordi.find((s) => entra({ x0: x0 - m(s), x1: x0 + w + m(s), y0: q.p.y - c * 0.38 - m(s), y1: q.p.y + c * 0.38 + m(s) }, s.da, s.a));
        if (b) { guai.push(`${nome} (${lang}): « ${t} » tocca un contorno (${b.cosa})`); break; }
      }
    }
  }
  assert.deepEqual(guai, []);
});

test('nessuna scritta di scienze sta su un colore pieno, dove non si leggerebbe', () => {
  // Sui riempimenti chiari (pieno, pienoVerde, …) e sullo sfondo una scritta si
  // legge in entrambi i temi; su un colore pieno no: nel tema scuro le scritte
  // diventano chiare e i colori pieni anche.
  const PIENI = new Set(['blu', 'verde', 'rosso', 'ocra', 'viola', 'arancio', 'celeste', 'rosa', 'grigio', 'giallo', 'base', 'tenue']);
  const dentroPoligono = (pt, punti) => {
    let dentro = false;
    for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
      const a = punti[i];
      const b = punti[j];
      if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
    }
    return dentro;
  };
  const guai = [];
  for (const nome of NOMI) {
    const p = prims(nome);
    p.forEach((q, i) => {
      if (q.t !== 'testo' || !scritta(q)) return;
      for (const s of p.slice(0, i)) {
        if (!PIENI.has(s.riempi)) continue;
        let sotto = false;
        if (s.t === 'poly' && s.chiusa !== false && s.punti.length >= 3) sotto = dentroPoligono(q.p, s.punti);
        else if (s.t === 'cerchio') sotto = Math.hypot(q.p.x - s.c.x, q.p.y - s.c.y) < s.r;
        else if (s.t === 'ellisse') sotto = ((q.p.x - s.c.x) / s.rx) ** 2 + ((q.p.y - s.c.y) / s.ry) ** 2 < 1;
        if (sotto) { guai.push(`${nome}: « ${scritta(q)} » su ${s.riempi}`); break; }
      }
    });
  }
  assert.deepEqual(guai, []);
});

test('le parole delle figure di scienze esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of testi(nome)) if (q.chiave) chiavi.add(q.chiave);
    chiavi.add(F.figura(nome).didascaliaChiave);
  }
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k] && DICT[lang][k].trim(), `${k} (${lang})`);
});
