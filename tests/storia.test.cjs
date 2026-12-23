// I controlli delle figure di storia.
//
// In storia un disegno sbagliato insegna una cosa falsa: un periodo che dura
// troppo, una data dalla parte sbagliata della linea, un paese a est che sta
// a ovest, una percentuale che non è quella del voto. Qui si controllano
// quattro cose. Primo: i conti con le date (l'anno zero non esiste, il 1900
// sta nel XIX secolo, dal 509 al 27 a.C. passano 482 anni). Secondo: il tempo
// e i numeri sono in scala (ogni anno lo stesso spazio, ogni barra lunga
// quanto il suo numero). Terzo: i luoghi stanno dalla parte giusta (la Francia
// a ovest, l'Italia a sud, la California a ovest del Ticino). Quarto: le
// parole delle quattro lingue dicono gli stessi numeri dei dati, ciascuna con
// la sua virgola o il suo punto, e l'era (a.C., av. J.-C., v. Chr., BC) viene
// sempre dal dizionario, mai da un testo scritto una volta per tutte.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const T = require(path.join(dir, 'geometry', 'storia.js'));
const G = require(path.join(dir, 'geometry', 'geografia.js'));
const FS = require(path.join(dir, 'geometry', 'figureStoria.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI, MONDO, LUOGHI } = FS;
const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => n.startsWith('sto-'));

const grezze = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return f.prims;
};
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const conChiave = (nome, chiave) => {
  const t = testi(nome).find((q) => q.chiave === chiave);
  assert.ok(t, `${nome}: manca la scritta ${chiave}`);
  return t;
};
// La scritta come la disegna Figura.tsx: « numeri parola ».
const scritta = (q, lang) => {
  const parola = q.chiave ? (DICT[lang][q.chiave] ?? '') : '';
  if (q.testo && q.testo.length) return parola ? `${q.testo} ${parola}` : q.testo;
  return parola;
};
const xs = (q) => q.punti.map((p) => p.x);
const ys = (q) => q.punti.map((p) => p.y);
const larghezza = (q) => Math.max(...xs(q)) - Math.min(...xs(q));
const altezza = (q) => Math.max(...ys(q)) - Math.min(...ys(q));
const vicino = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} invece di ${b}`);

// I numeri come li scrive ogni lingua. Migliaia: 21 000 in italiano, francese
// e tedesco, 21,000 in inglese; sotto le diecimila niente separatore, tranne
// la virgola inglese (1,000). Decimali: 65,7 in italiano e francese, 65.7 in
// tedesco e inglese, come nelle lezioni.
const intero = (n, lang) => {
  if (lang === 'en') return n.toLocaleString('en-US');
  return n < 10000 ? String(n) : G.migliaia(n);
};
const decimale = (v, lang) => {
  const s = v.toFixed(1);
  return lang === 'it' || lang === 'fr' ? s.replace('.', ',') : s;
};
const dice = (chiave, pezzo, lang) => {
  const t = DICT[lang][chiave];
  assert.ok(t, `${chiave} manca in ${lang}`);
  assert.ok(t.includes(pezzo), `${chiave} (${lang}) dovrebbe contenere « ${pezzo} »: « ${t} »`);
};

// La direzione da un luogo all altro come su una carta con il nord in alto:
// angolo in gradi da nord, in senso orario (0 = nord, 90 = est). La calcola il
// test, da latitudine e longitudine, senza usare le funzioni della figura.
const rotta = (da, a) => {
  const est = (a[1] - da[1]) * Math.cos((da[0] * Math.PI) / 180);
  const nord = a[0] - da[0];
  return ((Math.atan2(est, nord) * 180) / Math.PI + 360) % 360;
};
// La stessa misura su un vettore del disegno (y verso il basso).
const angolo = (dx, dy) => ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
const scarto = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const dentro = (pt, punti) => {
  let in_ = false;
  for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
    const a = punti[i];
    const b = punti[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
};

// ---------------------------------------------------------------------------
// I conti con le date
// ---------------------------------------------------------------------------

test('l anno zero non esiste: le durate che passano da avanti a dopo Cristo', () => {
  assert.throws(() => T.astronomico(0));
  assert.equal(T.durata(-1, 1), 1, 'dall 1 a.C. all 1 d.C. passa un anno solo');
  assert.equal(T.durata(-509, -27), 482, 'la Repubblica romana');
  assert.equal(T.durata(-27, 476), 502, 'l Impero, fino al 476: non 503');
  assert.equal(T.durata(-3200, 476), 3675, 'la storia antica');
  assert.equal(T.durata(1291, 1470), 179, 'dal Patto al Libro bianco');
});

test('il secolo di un anno: il 1900 sta ancora nel XIX, il 1901 nel XX', () => {
  const casi = [[1, 1], [100, 1], [101, 2], [1492, 15], [1848, 19], [1900, 19], [1901, 20], [-500, -5], [-501, -6]];
  for (const [a, s] of casi) assert.equal(T.secolo(a), s, `secolo del ${a}`);
  assert.equal(T.romano(19), 'XIX');
  assert.equal(T.romano(4), 'IV');
  assert.equal(T.romano(1999), 'MCMXCIX');
  assert.throws(() => T.romano(0));
  assert.throws(() => T.secolo(0));
});

test('l era viene dal dizionario: 509 a.C., av. J.-C., v. Chr., BC', () => {
  assert.deepEqual(T.etichettaAnno(-509), { testo: '509', chiave: 'sto.aC' });
  assert.deepEqual(T.etichettaAnno(476, { dc: true }), { testo: '476', chiave: 'sto.dC' });
  assert.deepEqual(T.etichettaAnno(1848), { testo: '1848' });
  assert.throws(() => T.etichettaAnno(0));
  assert.throws(() => T.etichettaAnno(1.5));
  const ere = { it: ['a.C.', 'd.C.'], fr: ['av. J.-C.', 'apr. J.-C.'], de: ['v. Chr.', 'n. Chr.'], en: ['BC', 'AD'] };
  for (const lang of LINGUE) {
    assert.equal(DICT[lang]['sto.aC'], ere[lang][0], `prima di Cristo in ${lang}`);
    assert.equal(DICT[lang]['sto.dC'], ere[lang][1], `dopo Cristo in ${lang}`);
    // Le frasi che seguono un anno avanti Cristo cominciano con l era della lingua.
    for (const k of ['sto.ultimoRe', 'sto.augusto', 'sto.scrittura3200']) {
      assert.ok(DICT[lang][k].startsWith(ere[lang][0]), `${k} (${lang}) deve cominciare con « ${ere[lang][0]} »`);
    }
  }
  // Nessuna figura scrive l era come testo fisso: in inglese resterebbe « a.C. ».
  const guai = [];
  for (const nome of NOMI) {
    for (const q of testi(nome)) {
      if (q.testo && /a\.C\.|d\.C\.|J\.-C\.|Chr\.|\bBC\b|\bAD\b/.test(q.testo)) guai.push(`${nome}: « ${q.testo} »`);
    }
  }
  assert.deepEqual(guai, [], 'era scritta come testo fisso');
  // E l asse di Roma prende davvero le sue etichette dal dizionario.
  const assi = testi('sto-roma').filter((q) => q.chiave === 'sto.aC' || q.chiave === 'sto.dC');
  assert.deepEqual(assi.map((q) => `${q.testo} ${q.chiave}`).sort(), ['27 sto.aC', '476 sto.dC', '509 sto.aC']);
});

test('la linea del tempo dà lo stesso spazio a ogni anno, anche attorno a Cristo', () => {
  const X = T.scalaTempo(0, 100, -100, 100);
  vicino(X(-100), 0, 1e-9, 'inizio');
  vicino(X(100), 100, 1e-9, 'fine');
  // Fra l 1 a.C. e l 1 d.C. c è un anno solo: mezzo passo, non uno intero.
  vicino(X(1) - X(-1), 100 / 199, 0.01, 'dall 1 a.C. all 1 d.C.');
  assert.throws(() => X(101));
  assert.throws(() => X(-101));
  assert.throws(() => T.scalaTempo(0, 100, 100, -100));
});

// ---------------------------------------------------------------------------
// Il tempo e i numeri in scala
// ---------------------------------------------------------------------------

test('2: le quattro età sono lunghe quanto sono durate', () => {
  const d = DATI.periodi;
  const bande = grezze('sto-periodi').filter((q) => q.t === 'poly' && q.chiusa && Math.min(...ys(q)) === 27 && Math.max(...ys(q)) === 41)
    .sort((a, b) => Math.min(...xs(a)) - Math.min(...xs(b)));
  assert.equal(bande.length, 4, 'quattro fasce in alto');
  const durate = [T.durata(d.scrittura, d.roma), T.durata(d.roma, d.colombo), T.durata(d.colombo, d.rivoluzione), T.durata(d.rivoluzione, d.oggi)];
  const totL = bande.reduce((s, q) => s + larghezza(q), 0);
  const totD = durate.reduce((s, v) => s + v, 0);
  bande.forEach((q, i) => vicino(larghezza(q) / totL, durate[i] / totD, 0.001, `fascia ${i}`));
  // La storia antica occupa davvero più di due terzi della linea.
  assert.ok(larghezza(bande[0]) / totL > 2 / 3);
});

test('8: la Repubblica e l Impero sono lunghi 482 e 502 anni', () => {
  const p = grezze('sto-roma').filter((q) => q.t === 'poly' && q.chiusa && altezza(q) === 18);
  assert.equal(p.length, 2);
  const [rep, imp] = p.sort((a, b) => Math.min(...xs(a)) - Math.min(...xs(b)));
  vicino(larghezza(rep) / larghezza(imp), 482 / 502, 0.002, 'Repubblica su Impero');
  assert.equal(rep.riempi, 'pienoVerde');
  assert.equal(imp.riempi, 'pieno');
});

test('11: il documento, il racconto e la festa stanno al loro anno', () => {
  const d = DATI.tell;
  const pallini = grezze('sto-tell').filter((q) => q.t === 'cerchio' && q.r === 5).map((q) => q.c.x).sort((a, b) => a - b);
  assert.equal(pallini.length, 3);
  vicino((pallini[1] - pallini[0]) / (pallini[2] - pallini[0]), (d.sarnen - d.patto) / (d.festa - d.patto), 0.002, 'Sarnen fra 1291 e 1891');
  assert.equal(d.sarnen - d.patto, 179);
  for (const lang of LINGUE) for (const a of ['1291', '1470', '1891']) dice('sto.tellDid', a, lang);
});

test('17 e 21: le guerre durano sulla linea quanto sono durate', () => {
  // Dal 28 giugno 1914 all 11 novembre 1918: 4,37 anni; dal 1° settembre 1939 al 2 settembre 1945: 6,0.
  const giorni = (a, b) => (Date.UTC(...b) - Date.UTC(...a)) / 86400000;
  const casi = [
    ['sto-prima-guerra', 320 / 5, giorni([1914, 5, 28], [1918, 10, 11]) / 365.25],
    ['sto-seconda-guerra', 320 / 7, giorni([1939, 8, 1], [1945, 8, 2]) / 365.25],
  ];
  for (const [nome, pxAnno, anni] of casi) {
    const banda = grezze(nome).find((q) => q.t === 'poly' && q.chiusa && q.riempi === 'pienoRosso' && altezza(q) === 10);
    assert.ok(banda, `${nome}: manca la fascia della guerra`);
    vicino(larghezza(banda) / pxAnno, anni, 0.01, `${nome}: anni di guerra`);
  }
});

test('26: ogni barra arriva all anno del voto alle donne', () => {
  const barre = grezze('sto-suffragio-mondo').filter((q) => q.t === 'poly' && q.chiusa && altezza(q) === 8);
  assert.equal(barre.length, DATI.suffragio.length);
  const x0 = Math.min(...xs(barre[0]));
  const pxAnno = (360 - 150) / 100;
  barre.forEach((q, i) => {
    const [chiave, anno] = DATI.suffragio[i];
    vicino(Math.max(...xs(q)) - x0, (anno - 1890) * pxAnno, 0.01, chiave);
    assert.equal(q.riempi, chiave === 'sto.svizzera' ? 'pienoRosso' : 'pieno', `${chiave}: colore`);
  });
  // La Svizzera arriva 78 anni dopo la Nuova Zelanda, come dice la didascalia.
  const anno = Object.fromEntries(DATI.suffragio);
  assert.equal(anno['sto.svizzera'] - anno['sto.nuovaZelanda'], 78);
  for (const lang of LINGUE) dice('sto.suffragioMondoDid', '78', lang);
});

test('14: le barre dei deputati e della popolazione sono proporzionali', () => {
  const d = DATI.stati1789;
  const p = grezze('sto-francia').filter((q) => q.t === 'poly' && q.chiusa);
  const deputati = p.filter((q) => Math.min(...ys(q)) === 98).sort((a, b) => Math.min(...xs(a)) - Math.min(...xs(b)));
  assert.equal(deputati.length, 3);
  const tot = d.clero + d.nobilta + d.terzo;
  [d.clero, d.nobilta, d.terzo].forEach((n, i) => vicino(larghezza(deputati[i]), (340 * n) / tot, 0.05, `ordine ${i}`));
  const popolo = p.filter((q) => Math.min(...ys(q)) === 26).sort((a, b) => Math.min(...xs(a)) - Math.min(...xs(b)));
  vicino(larghezza(popolo[0]) / 340, d.privilegiati / d.popolazione, 0.001, 'i privilegiati');
  // Per testa il terzo stato vince, per ordine perde.
  assert.ok(d.terzo > d.clero + d.nobilta);
  assert.ok(testi('sto-francia').some((q) => q.testo === `${d.clero} + ${d.nobilta} = ${d.clero + d.nobilta} < ${d.terzo}`));
  for (const lang of LINGUE) {
    dice('sto.franciaDid', String(d.terzo), lang);
    dice('sto.franciaDid', String(d.clero + d.nobilta), lang);
    dice('sto.franciaDid', String(Math.round((1 - d.privilegiati / d.popolazione) * 100)), lang);
    dice('sto.popolazione1789', String(d.popolazione), lang);
  }
});

test('5: la caccia e la raccolta occupano il 97% della storia della specie', () => {
  const p = grezze('sto-neolitico').filter((q) => q.t === 'poly' && q.chiusa && Math.min(...ys(q)) === 24);
  assert.equal(p.length, 2);
  const [caccia, agricoltura] = p.sort((a, b) => Math.min(...xs(a)) - Math.min(...xs(b)));
  vicino(larghezza(agricoltura) / (larghezza(caccia) + larghezza(agricoltura)), DATI.agricoltura / DATI.specie, 0.001, 'agricoltura');
  assert.equal(conChiave('sto-neolitico', 'sto.cacciaRaccolta').testo, '97%');
});

test('24: le barre dell Africa sono alte quanto i paesi, e il 1960 ne conta 17', () => {
  const barre = grezze('sto-decolonizzazione').filter((q) => q.t === 'poly' && q.chiusa && Math.max(...ys(q)) === 196 && q.punti.length === 4);
  const anni = Object.entries(DATI.africa);
  assert.equal(barre.length, anni.length);
  barre.forEach((q, i) => vicino(altezza(q), anni[i][1] * 8, 0.01, `anno ${anni[i][0]}`));
  assert.equal(DATI.africa[1960], 17);
  assert.equal(Math.max(...Object.values(DATI.africa)), 17, 'il 1960 è l anno con più indipendenze');
  const rosse = barre.filter((q) => q.riempi === 'rosso');
  assert.equal(rosse.length, 1, 'una sola barra rossa, quella del 1960');
  vicino(altezza(rosse[0]), 17 * 8, 0.01, 'la barra rossa');
  assert.ok(DATI.africa[1962] >= 1, 'nel 1962 c è l Algeria');
});

test('29: i punti della CO2 stanno alla loro altezza, e +53% è il conto giusto', () => {
  const yP = (ppm) => Math.round((200 - ((ppm - 260) / 180) * 170) * 100) / 100;
  const pieni = grezze('sto-co2').filter((q) => q.t === 'cerchio' && q.riempi === 'rosso' && q.c.y < 205);
  assert.equal(pieni.length, DATI.co2MaunaLoa.length);
  pieni.forEach((q, i) => vicino(q.c.y, yP(DATI.co2MaunaLoa[i][1]), 0.01, `Mauna Loa ${DATI.co2MaunaLoa[i][0]}`));
  // Le misure salgono sempre, anno dopo anno.
  for (let i = 1; i < DATI.co2MaunaLoa.length; i++) assert.ok(DATI.co2MaunaLoa[i][1] > DATI.co2MaunaLoa[i - 1][1]);
  const p0 = DATI.co2Ghiaccio[0][1];
  const p1 = DATI.co2MaunaLoa[DATI.co2MaunaLoa.length - 1][1];
  assert.equal(conChiave('sto-co2', 'sto.piuMeta').testo, '+53%');
  assert.equal(Math.round((p1 / p0 - 1) * 100), 53);
  const scritte = testi('sto-co2').map((q) => q.testo);
  assert.ok(scritte.includes(`${Math.round(p0)} ppm`) && scritte.includes(`${Math.round(p1)} ppm`));
  for (const lang of LINGUE) {
    dice('sto.co2Did', String(Math.round(p0)), lang);
    dice('sto.co2Did', String(Math.round(p1)), lang);
  }
});

test('28: le barre dei due voti sull ONU dividono il 100% come le urne', () => {
  const v = DATI.voti;
  const verdi = grezze('sto-onu').filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde' && altezza(q) === 16);
  assert.equal(verdi.length, 2);
  vicino(larghezza(verdi[0]) / 230, (100 - v.onu1986No) / 100, 0.001, '1986');
  vicino(larghezza(verdi[1]) / 230, v.onu2002Si / 100, 0.001, '2002');
  for (const lang of LINGUE) {
    dice('sto.si1986', decimale(100 - v.onu1986No, lang) + '%', lang);
    dice('sto.no1986', decimale(v.onu1986No, lang) + '%', lang);
    dice('sto.si2002', decimale(v.onu2002Si, lang) + '%', lang);
    dice('sto.no2002', decimale(100 - v.onu2002Si, lang) + '%', lang);
    dice('sto.cantoniOnu', String(v.cantoniSi), lang);
    dice('sto.cantoniOnu', String(v.cantoniNo), lang);
  }
  assert.ok(v.cantoniSi > v.cantoniNo, 'nel 2002 vincono anche i cantoni');
  assert.equal(v.cantoniSi + v.cantoniNo, 23, 'i voti dei cantoni sono 23');
});

test('22 e 7: gli omini contano giusto', () => {
  // 21 omini da mille: 21 000 rifugiati.
  const teste = grezze('sto-asilo').filter((q) => q.t === 'cerchio' && q.riempi === 'pienoVerde' && Math.abs(q.r - 26 * 0.17) < 0.01);
  assert.equal(teste.length * DATI.asilo.perOmino, DATI.asilo.accolti);
  // Atene: dieci abitanti, uno solo vota; la stima sta fra 1 su 10 e 1 su 5.
  const a = DATI.atene;
  const blu = grezze('sto-atene').filter((q) => q.t === 'cerchio' && q.riempi === 'pieno');
  const tutti = grezze('sto-atene').filter((q) => q.t === 'cerchio');
  assert.equal(tutti.length, 10);
  assert.equal(blu.length, 1);
  assert.ok(a.votanti / a.abitantiMin < 1 / 5);
  assert.ok(a.votanti / a.abitantiMax >= 1 / 10);
});

// ---------------------------------------------------------------------------
// I luoghi dalla parte giusta
// ---------------------------------------------------------------------------

test('25: ogni freccia delle migrazioni punta nella direzione vera', () => {
  // I settori della rosa dei venti, da ciò che si sa: Roma a sud-sud-est del
  // Ticino, Parigi a ovest-nord-ovest, Mosca a est-nord-est, San Francisco a
  // ovest, Buenos Aires a sud-ovest, Melbourne a sud-est.
  const settori = {
    'sto.italia': [135, 165], 'sto.francia': [285, 315], 'sto.russia': [50, 80],
    'sto.california': [255, 275], 'sto.argentina': [195, 225], 'sto.australia': [120, 145],
  };
  const frecce = grezze('sto-migrazioni').filter((q) => q.t === 'freccia');
  const partenze = frecce.filter((q) => q.tinta === 'ocra');
  const arrivi = frecce.filter((q) => q.tinta === 'blu');
  assert.equal(partenze.length, LUOGHI.partenze.length);
  assert.equal(arrivi.length, LUOGHI.arrivi.length);
  LUOGHI.partenze.forEach(([chiave, luogo], i) => {
    const q = partenze[i];
    const disegno = angolo(q.a.x - q.da.x, q.a.y - q.da.y);
    const vero = rotta(LUOGHI.ticino, luogo);
    assert.ok(scarto(disegno, vero) < 1, `${chiave}: la freccia va a ${disegno.toFixed(1)}°, il luogo sta a ${vero.toFixed(1)}°`);
    const [lo, hi] = settori[chiave];
    assert.ok(vero >= lo && vero <= hi, `${chiave}: ${vero.toFixed(1)}° fuori dal settore ${lo}–${hi}`);
  });
  // All arrivo la freccia viene DA quel paese: la sua coda sta dalla parte del paese.
  const settoriArrivo = { 'sto.italia': [135, 165], 'sto.spagnaPortogallo': [215, 250], 'sto.jugoslavia': [90, 115] };
  LUOGHI.arrivi.forEach(([chiave, luogo], i) => {
    const q = arrivi[i];
    const daDove = angolo(q.da.x - q.a.x, q.da.y - q.a.y);
    const vero = rotta(LUOGHI.svizzera, luogo);
    assert.ok(scarto(daDove, vero) < 1, `${chiave}: la coda sta a ${daDove.toFixed(1)}°, il paese a ${vero.toFixed(1)}°`);
    const [lo, hi] = settoriArrivo[chiave];
    assert.ok(vero >= lo && vero <= hi, `${chiave}: ${vero.toFixed(1)}° fuori dal settore ${lo}–${hi}`);
  });
});

test('18: ogni vicino della Svizzera sta dalla parte del suo confine', () => {
  const centro = { x: 190, y: 112 };
  const dove = (chiave) => {
    const t = conChiave('sto-neutralita', chiave);
    return angolo(t.p.x - centro.x, t.p.y - centro.y);
  };
  const lati = {
    'sto.germania': [0, 45], 'sto.francia': [225, 315], 'sto.italia1915': [135, 225],
    'sto.austriaUngheria': [45, 135], 'sto.liechtenstein': [45, 90],
  };
  for (const [chiave, [lo, hi]] of Object.entries(lati)) {
    const a = dove(chiave);
    const dentroSettore = lo === 0 ? a <= hi || a >= 360 - hi : a >= lo && a <= hi;
    assert.ok(dentroSettore, `${chiave} sta a ${a.toFixed(0)}°, fuori da ${lo}–${hi}`);
  }
  // E la freccia del nord punta in su.
  const n = grezze('sto-neutralita').find((q) => q.t === 'freccia');
  assert.ok(n.a.y < n.da.y && n.a.x === n.da.x, 'il nord sta in alto');
});

test('12: la carta del mondo mette terre, mari e porti al loro posto', () => {
  // Una carta in cui un grado vale un pixel: x = 10 + (lon + 180), y = 24 + (75 − lat).
  const C = (lat, lon) => ({ x: 10 + (lon + 180), y: 24 + (75 - lat) });
  const terre = grezze('sto-scoperte').filter((q) => q.t === 'poly' && q.riempi === 'chiaro');
  const acque = grezze('sto-scoperte').filter((q) => q.t === 'poly' && q.riempi === 'pieno' && q.punti.length > 4);
  assert.equal(terre.length, MONDO.terre.length);
  const suTerra = (lat, lon) => terre.some((q) => dentro(C(lat, lon), q.punti)) && !acque.some((q) => dentro(C(lat, lon), q.punti));
  const terraferma = {
    Parigi: [48.9, 2.35], Ciad: [15, 19], Brasilia: [-15.8, -47.9], Kansas: [38.5, -98], 'Alice Springs': [-23.7, 133.9],
    Mosca: [55.75, 37.6], Pechino: [39.9, 116.4], Delhi: [28.6, 77.2], Madagascar: [-19, 46.5], Groenlandia: [72, -40],
  };
  for (const [nome, [la, lo]] of Object.entries(terraferma)) assert.ok(suTerra(la, lo), `${nome} dovrebbe stare sulla terraferma`);
  const mare = {
    'Atlantico del nord': [30, -40], Pacifico: [0, -150], 'Oceano Indiano': [-20, 80], Mediterraneo: [35, 18],
    'Mar Nero': [43, 34], 'Mar Caspio': [42, 51], 'Golfo del Messico': [25, -90], 'Mare del Nord': [56, 3],
  };
  for (const [nome, [la, lo]] of Object.entries(mare)) assert.ok(!suTerra(la, lo), `${nome} dovrebbe essere acqua`);
  // I tratti in mare aperto delle tre rotte non passano sulla terra.
  const aperto = {
    colombo: [[27.5, -40], [25.5, -60]],
    gama: [[0, -25], [-20, -20], [5, 58]],
    magellano: [[8, -15], [-8, -33], [-40, -80], [-20, -100], [-5, -140], [10, -175], [-20, 100], [-35, 50], [-36, 20], [-20, 0], [0, -10]],
  };
  for (const [nome, punti] of Object.entries(aperto)) {
    for (const [la, lo] of punti) {
      assert.ok(MONDO.rotte[nome].some(([a, b]) => a === la && b === lo), `${nome}: ${la}, ${lo} fa parte della rotta`);
      assert.ok(!suTerra(la, lo), `${nome}: ${la}, ${lo} cade sulla terra`);
    }
  }
  // I porti e le mete, dove stanno davvero.
  const R = MONDO.rotte;
  vicino(R.colombo[0][0], 37.2, 0.3, 'Palos, latitudine');
  vicino(R.colombo[0][1], -6.9, 0.3, 'Palos, longitudine');
  assert.ok(R.colombo.some(([la, lo]) => Math.abs(la - 24.1) < 0.3 && Math.abs(lo + 74.5) < 0.3), 'Colombo arriva a San Salvador');
  assert.ok(R.gama.some(([la, lo]) => Math.abs(la - 11.25) < 0.3 && Math.abs(lo - 75.8) < 0.3), 'Vasco da Gama arriva a Calicut');
  assert.ok(R.gama.some(([la, lo]) => la < -34.36 && lo > 17 && lo < 21), 'Vasco da Gama doppia il Capo di Buona Speranza');
  assert.ok(R.magellano.some(([la, lo]) => la < -53 && la > -54 && lo < -70 && lo > -72), 'Magellano passa dallo stretto');
  assert.ok(R.magellano.some(([la, lo]) => Math.abs(la - 10.3) < 0.3 && Math.abs(lo - 124) < 0.3), 'Magellano arriva a Mactan');
  assert.ok(R.magellano.some(([la, lo]) => Math.abs(la - 0.7) < 0.3 && Math.abs(lo - 127.4) < 0.3), 'Elcano passa dalle Molucche');
  assert.deepEqual(R.magellano[0], R.magellano[R.magellano.length - 1], 'il giro del mondo torna da dove è partito');
  // Il giro del mondo attraversa il meridiano di 180° una volta sola: due pezzi.
  assert.equal(T.spezzaRotta(R.magellano).length, 2);
  assert.equal(T.spezzaRotta(R.colombo).length, 1);
  for (const pezzo of T.spezzaRotta(R.magellano)) {
    for (let i = 1; i < pezzo.length; i++) assert.ok(Math.abs(pezzo[i][1] - pezzo[i - 1][1]) <= 180, 'nessun salto da un bordo all altro');
  }
  // I tre pallini: San Salvador, Calicut e il porto di partenza.
  const pallini = grezze('sto-scoperte').filter((q) => q.t === 'cerchio');
  const atteso = [C(24.1, -74.5), C(11.25, 75.8), C(36.8, -6.4)];
  atteso.forEach((p, i) => {
    vicino(pallini[i].c.x, p.x, 0.06, `pallino ${i}, x`);
    vicino(pallini[i].c.y, p.y, 0.06, `pallino ${i}, y`);
  });
});

// ---------------------------------------------------------------------------
// Le parole nelle quattro lingue
// ---------------------------------------------------------------------------

test('le parole dicono gli stessi numeri dei dati, scritti come li scrive ogni lingua', () => {
  for (const lang of LINGUE) {
    dice('sto.storiaSpecie', intero(DATI.specie, lang), lang);
    dice('sto.anniFa', intero(DATI.specie, lang), lang);
    dice('sto.agricolturaUltimi', intero(DATI.agricoltura, lang), lang);
    dice('sto.stimaAtene', intero(DATI.atene.votanti, lang), lang);
    dice('sto.stimaAtene', intero(DATI.atene.abitantiMin, lang), lang);
    dice('sto.stimaAtene', intero(DATI.atene.abitantiMax, lang), lang);
    dice('sto.accolti', intero(DATI.asilo.accolti, lang), lang);
    dice('sto.asiloDid', intero(DATI.asilo.accolti, lang), lang);
    dice('sto.ominoMille', intero(DATI.asilo.perOmino, lang), lang);
    dice('sto.siRomancio', decimale(DATI.voti.romancio1938Si, lang) + '%', lang);
    dice('sto.voto1959', `${DATI.voti.femminile1959No}%`, lang);
    dice('sto.voto1971', decimale(DATI.voti.femminile1971Si, lang) + '%', lang);
    dice('sto.romaDid', String(T.durata(-509, -27)), lang);
    dice('sto.guerraFreddaDid', String(1991 - 1947), lang);
    dice('sto.decolonizzazioneDid', String(DATI.africa[1960]), lang);
    dice('sto.periodiDid', intero(3600, lang), lang);
  }
  assert.ok(T.durata(-3200, 476) > 3600 && T.durata(-3200, 476) < 3700, 'più di 3600 anni, e non 3700');
  // Nelle parole non c è mai il punto decimale in italiano e francese, né la
  // virgola decimale in tedesco e inglese. La virgola delle migliaia inglesi
  // (3,600) ha tre cifre dopo di sé: quella non è un decimale.
  for (const lang of ['it', 'fr']) {
    for (const [k, v] of Object.entries(DICT[lang])) if (k.startsWith('sto.')) assert.ok(!/\d\.\d/.test(v), `${k} (${lang}): « ${v} »`);
  }
  for (const [k, v] of Object.entries(DICT.de)) if (k.startsWith('sto.')) assert.ok(!/\d,\d/.test(v), `${k} (de): « ${v} »`);
  for (const [k, v] of Object.entries(DICT.en)) if (k.startsWith('sto.')) assert.ok(!/\d,\d{1,2}(?!\d)/.test(v), `${k} (en): « ${v} »`);
});

test('le date della guerra sono scritte per esteso, all inglese in inglese', () => {
  const date = {
    'sto.sarajevo': ['28', '1914'], 'sto.armistizio': ['11', '1918'], 'sto.polonia': ['1', '1939'],
    'sto.fineEuropa': ['8', '1945'], 'sto.resaGiappone': ['2', '1945'],
  };
  for (const lang of LINGUE) {
    for (const [k, [giorno, anno]] of Object.entries(date)) {
      dice(k, anno, lang);
      assert.ok(new RegExp(`(^|\\D)${giorno}(\\D|$)`).test(DICT[lang][k]), `${k} (${lang}): manca il giorno ${giorno}`);
      // Niente « 1.9.1939 »: un lettore inglese lo leggerebbe 9 gennaio.
      assert.ok(!/\d+\.\d+\.\d{4}/.test(DICT[lang][k]), `${k} (${lang}): data in cifre`);
    }
  }
  assert.ok(DICT.en['sto.sarajevo'].startsWith('28 June 1914'));
  assert.ok(DICT.en['sto.armistizio'].startsWith('11 November 1918'));
  assert.ok(DICT.de['sto.sarajevo'].startsWith('28. Juni 1914'));
});

test('nessuna scritta di storia si accavalla a un altra, in nessuna delle quattro lingue', () => {
  const riquadro = (q, lang) => {
    const t = scritta(q, lang);
    const w = t.length * (q.corpo ?? 12) * 0.55;
    const h = q.corpo ?? 12;
    const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
    return { x0, x1: x0 + w, y0: q.p.y - h * 0.45, y1: q.p.y + h * 0.45 };
  };
  const guai = [];
  for (const nome of NOMI) {
    const s = testi(nome).filter((q) => (q.testo && q.testo.length) || q.chiave);
    for (const lang of LINGUE) {
      for (let i = 0; i < s.length; i++) {
        for (let j = i + 1; j < s.length; j++) {
          const a = riquadro(s[i], lang);
          const b = riquadro(s[j], lang);
          if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) {
            guai.push(`${nome} (${lang}): « ${scritta(s[i], lang)} » e « ${scritta(s[j], lang)} »`);
          }
        }
      }
    }
  }
  assert.deepEqual(guai, [], 'scritte accavallate');
});

test('le scritte stanno dentro i loro riquadri e i loro cerchi, in tutte le lingue', () => {
  const guai = [];
  let misurate = 0;
  for (const nome of NOMI) {
    const p = prims(nome);
    const scatole = p.filter((q) => q.t === 'poly' && q.riempi && q.punti.length === 4 && q.chiusa !== false && altezza(q) >= 10 && altezza(q) <= 80);
    const cerchi = p.filter((q) => q.t === 'cerchio' && q.riempi && q.r >= 6);
    for (const t of p.filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave))) {
      const h = t.corpo ?? 12;
      for (const b of scatole) {
        const x0 = Math.min(...xs(b));
        const x1 = Math.max(...xs(b));
        const y0 = Math.min(...ys(b));
        const y1 = Math.max(...ys(b));
        if (t.p.x < x0 || t.p.x > x1 || t.p.y < y0 || t.p.y > y1) continue;
        misurate++;
        for (const lang of LINGUE) {
          const w = scritta(t, lang).length * h * 0.55;
          const a = t.ancora === 'fine' ? t.p.x - w : t.ancora === 'mezzo' ? t.p.x - w / 2 : t.p.x;
          if (a < x0 + 2 || a + w > x1 - 2) guai.push(`${nome} (${lang}): « ${scritta(t, lang)} » esce dal suo riquadro`);
        }
      }
      for (const c of cerchi) {
        const dy = Math.abs(t.p.y - c.c.y);
        if (Math.hypot(t.p.x - c.c.x, t.p.y - c.c.y) > c.r) continue;
        misurate++;
        const corda = 2 * Math.sqrt(Math.max(0, c.r ** 2 - (dy + h * 0.45) ** 2)) - 2;
        for (const lang of LINGUE) {
          const w = scritta(t, lang).length * h * 0.55;
          if (w > corda) guai.push(`${nome} (${lang}): « ${scritta(t, lang)} » esce dal cerchio`);
        }
      }
    }
  }
  assert.ok(misurate > 60, `troppo poche scritte misurate: ${misurate}`);
  assert.deepEqual(guai, [], 'scritte fuori dal loro riquadro');
});

test('tutte le ventinove figure di storia esistono, con la didascalia nelle quattro lingue', () => {
  const attese = [
    'sto-fonti', 'sto-periodi', 'sto-cause', 'sto-attendibilita', 'sto-neolitico', 'sto-civilta', 'sto-atene', 'sto-roma',
    'sto-feudalesimo', 'sto-comuni', 'sto-tell', 'sto-scoperte', 'sto-riforma', 'sto-francia', 'sto-industria',
    'sto-stato-federale', 'sto-prima-guerra', 'sto-neutralita', 'sto-totalitarismi', 'sto-difesa-spirituale',
    'sto-seconda-guerra', 'sto-asilo', 'sto-guerra-fredda', 'sto-decolonizzazione', 'sto-migrazioni',
    'sto-suffragio-mondo', 'sto-suffragio-svizzera', 'sto-onu', 'sto-co2',
  ];
  assert.deepEqual([...NOMI].sort(), [...attese].sort());
  for (const nome of attese) {
    const f = F.figura(nome);
    assert.ok(f.didascaliaChiave, `${nome}: manca la didascalia`);
    for (const lang of LINGUE) assert.ok((DICT[lang][f.didascaliaChiave] ?? '').length > 40, `${nome}: didascalia corta o mancante in ${lang}`);
  }
  // Le parole della storia: apostrofo tipografico, niente ß, niente spazi in più.
  for (const lang of LINGUE) {
    for (const [k, v] of Object.entries(DICT[lang])) {
      if (!k.startsWith('sto.')) continue;
      assert.ok(!v.includes("'"), `${k} (${lang}): apostrofo dritto`);
      assert.ok(!v.includes('ß'), `${k} (${lang}): ß`);
      assert.equal(v, v.trim(), `${k} (${lang}): spazi ai bordi`);
    }
  }
});

test('13: i 13 cantoni del Cinquecento, quattro riformati, sette cattolici, due misti', () => {
  const conta = (f) => DATI.tredici.filter(([, q]) => q === f).length;
  assert.equal(DATI.tredici.length, 13);
  assert.equal(conta('r'), 4);
  assert.equal(conta('c'), 7);
  assert.equal(conta('m'), 2);
  const riformati = DATI.tredici.filter(([, q]) => q === 'r').map(([s]) => s).sort();
  assert.deepEqual(riformati, ['BE', 'BS', 'SH', 'ZH']);
  const legenda = ['sto.riformati', 'sto.cattolici', 'sto.misti'].map((k) => conChiave('sto-riforma', k).testo);
  assert.deepEqual(legenda, ['4', '7', '2']);
  // Le date sulla linea, in ordine e al loro posto.
  const date = ['sto.lutero', 'sto.zwingli', 'sto.kappel', 'sto.calvino'].map((k) => Number(conChiave('sto-riforma', k).testo));
  assert.deepEqual(date, [1517, 1519, 1531, 1536]);
});

// I dati del disegno sono quelli delle lezioni e delle fonti: se qualcuno
// cambiasse una data in DATI, le figure resterebbero coerenti con sé stesse
// e sbagliate per lo studente. Qui le date stanno scritte come le dicono le
// lezioni (« Ricorda: … ») e le fonti citate accanto ai dati.
test('i dati delle figure sono le date e i numeri delle lezioni e delle fonti', () => {
  assert.deepEqual(DATI.periodi, { scrittura: -3200, roma: 476, colombo: 1492, rivoluzione: 1789, oggi: 2026 });
  assert.deepEqual(DATI.tell, { patto: 1291, sarnen: 1470, stato: 1848, festa: 1891 });
  assert.deepEqual(DATI.stati1789, { clero: 291, nobilta: 270, terzo: 578, popolazione: 28, privilegiati: 0.5 });
  assert.deepEqual(DATI.atene, { votanti: 30000, abitantiMin: 250000, abitantiMax: 300000 });
  assert.equal(DATI.specie, 300000);
  assert.equal(DATI.agricoltura, 10000);
  assert.deepEqual(DATI.asilo, { accolti: 21000, perOmino: 1000 });
  assert.deepEqual(DATI.voti, {
    femminile1959No: 67, femminile1971Si: 65.7, onu1986No: 75.7, onu2002Si: 54.6, cantoniSi: 12, cantoniNo: 11, romancio1938Si: 91.6,
  });
  assert.deepEqual(DATI.co2Ghiaccio[0], [1750, 278.3], 'IPCC: 278,3 ppm nel 1750');
  assert.deepEqual(DATI.co2MaunaLoa[0], [1959, 315.98], 'NOAA: media del 1959');
  assert.deepEqual(DATI.co2MaunaLoa[DATI.co2MaunaLoa.length - 1], [2024, 424.61], 'NOAA: media del 2024');
  const anno = Object.fromEntries(DATI.suffragio);
  assert.equal(anno['sto.svizzera'], 1971);
  assert.equal(anno['sto.nuovaZelanda'], 1893);
  // Le date che le figure scrivono, come le dice la lezione.
  assert.deepEqual(['sto.lutero', 'sto.zwingli', 'sto.kappel', 'sto.calvino'].map((k) => conChiave('sto-riforma', k).testo), ['1517', '1519', '1531', '1536']);
  assert.equal(conChiave('sto-comuni', 'sto.legnano').testo, '1176');
  assert.equal(conChiave('sto-riforma', 'sto.trento').chiave, 'sto.trento');
  const carte = testi('sto-stato-federale').filter((q) => /^\d{4}$/.test(q.testo ?? '') && q.corpo === 13).map((q) => q.testo).sort();
  assert.deepEqual(carte, ['1798', '1803', '1815', '1847', '1848']);
});
