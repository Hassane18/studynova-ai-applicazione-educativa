// I controlli delle figure di educazione civica.
//
// Una figura di civica sbagliata insegna un'istituzione falsa con l'autorità
// di un disegno: un Consiglio nazionale con 199 seggi, un Uri con due seggi
// al nazionale, la doppia maggioranza che si accontenta di 11 voti cantonali
// e mezzo, un sovrano che nello Stato di diritto sta ancora sopra la legge.
// Qui si controllano quattro cose. Primo: i conti degli attrezzi (civica.ts).
// Secondo: ogni figura rispetta i numeri della sua lezione e delle fonti
// ufficiali (DATI in figureCivica.ts), contati sul disegno con mezzi del test.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri, scritti come
// li scrive ogni lingua. Quarto: nessuna scritta tocca un'altra scritta o un
// contorno, in nessuna lingua, e nessuna sta su un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const C = require(path.join(dir, 'geometry', 'civica.js'));
const FC = require(path.join(dir, 'geometry', 'figureCivica.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI } = FC;
const NOMI = F.nomiFigure().filter((n) => n.startsWith('civ-'));
const prims = (nome) => F.espandi(F.figura(nome).prims);
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
// I rettangoli disegnati con quattro punti, con i loro estremi.
const rettangoli = (nome) => prims(nome)
  .filter((q) => q.t === 'poly' && q.punti.length === 4 && q.chiusa !== false)
  .map((q) => {
    const xs = q.punti.map((v) => v.x);
    const ys = q.punti.map((v) => v.y);
    return { q, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  });
// I quadratini di un tracciato « M x y H x V y H x Z », uno per seggio.
function quadratiniDi(d) {
  const out = [];
  for (const m of d.matchAll(/M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)V(-?[\d.]+)H(-?[\d.]+)Z/g)) {
    const [x0, y0, x1, y1] = [1, 2, 3, 4].map((i) => Number(m[i]));
    out.push({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 });
  }
  return out;
}
const tracciatiDiSeggi = (nome) => prims(nome).filter((q) => q.t === 'path' && /^M\d/.test(q.d));
// I pallini di un tracciato « M x y L x+0,1 y »: il centro e il diametro, che
// è lo spessore del tratto.
function puntiniDi(q) {
  return [...q.d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ cx: Number(m[1]), cy: Number(m[2]), lungo: Number(m[3]) - Number(m[1]), diametro: q.spessore }));
}
const grezze = (nome) => F.figura(nome).prims;
// Le tacche di un asse del tempo all'altezza y: righe verticali lunghe 8.
const tacche = (nome, y) => prims(nome)
  .filter((q) => q.t === 'linea' && q.da.x === q.a.x && Math.abs(q.da.y - (y - 4)) < 0.01 && Math.abs(q.a.y - (y + 4)) < 0.01)
  .map((q) => q.da.x)
  .sort((a, b) => a - b);

test('ci sono le sedici figure, una per lezione, con il nome della lezione', () => {
  const attese = [
    'civ-che-cos-e-stato', 'civ-costituzione-federale', 'civ-tre-poteri', 'civ-federalismo', 'civ-parlamento',
    'civ-consiglio-federale', 'civ-tribunale-federale', 'civ-democrazia-diretta', 'civ-elezioni-partiti', 'civ-diritti-doveri',
    'civ-diritti-umani', 'civ-sicurezza-sociale', 'civ-neutralita', 'civ-svizzera-europa-onu', 'civ-costituzione', 'civ-repubblica',
  ];
  assert.deepEqual([...NOMI].sort(), [...attese].sort());
});

// I dati sono controllati sulle fonti una volta per tutte (vedi i commenti di
// DATI): qui si bloccano, perché un ritocco distratto non passi in silenzio.
test('i dati sono quelli delle lezioni e delle fonti ufficiali', () => {
  assert.deepEqual(DATI.nazionale, { seggi: 200, zurigo: 36, ticino: 8, uri: 1 });
  assert.deepEqual({ ...DATI.cantoni }, { interi: 20, semicantoni: 6 });
  assert.deepEqual(DATI.consiglioFederale, { membri: 7 });
  assert.deepEqual(DATI.referendum, { firme: 50000, giorni: 100, cantoni: 8 });
  assert.deepEqual(DATI.iniziativa, { firme: 100000, mesi: 18 });
  assert.deepEqual([...DATI.costituzioni], [1848, 1874, 1999]);
  assert.equal(DATI.inVigore, 2000);
  assert.deepEqual(DATI.voto, { eta: 18, donne: 1971 });
  assert.deepEqual(DATI.proporzionale, { seggi: 10, voti: [50, 30, 20] });
  assert.deepEqual(DATI.dirittiUmani, { croceRossa: 1863, dichiarazione: 1948, convenzione: 1974 });
  assert.equal(DATI.neutralita, 1815);
  assert.deepEqual(DATI.europa, { consiglioEuropa: 1963, see: 1992, onu: 2002, schengen: 2008 });
  assert.deepEqual(DATI.italia, { referendum: 1946, inVigore: 1948 });
});

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('l emiciclo mette esattamente i seggi chiesti, nell anello giusto, da sinistra a destra', () => {
  const c = { x: 110, y: 124 };
  const file = C.seggiPerFila(200, 8, 40, 100);
  assert.equal(file.reduce((a, b) => a + b, 0), 200);
  // In proporzione al raggio: ogni fila sta entro un seggio dalla sua quota.
  const raggi = file.map((_, i) => 40 + (i * 60) / 7);
  const somma = raggi.reduce((a, b) => a + b, 0);
  file.forEach((k, i) => assert.ok(Math.abs(k - (200 * raggi[i]) / somma) < 1, `fila ${i}: ${k} seggi`));
  const posti = C.emiciclo(200, c, 40, 100, 8);
  assert.equal(posti.length, 200);
  assert.equal(new Set(posti.map((q) => `${q.x},${q.y}`)).size, 200, 'due seggi nello stesso posto');
  const angolo = (q) => Math.atan2(c.y - q.y, q.x - c.x);
  for (const q of posti) {
    const r = Math.hypot(q.x - c.x, q.y - c.y);
    assert.ok(r > 39.8 && r < 100.2 && q.y <= c.y + 0.05, `seggio fuori dall anello: ${q.x}, ${q.y}`);
  }
  // Le coordinate sono arrotondate al decimo: l'angolo può risalire di un
  // millesimo di radiante, non di più.
  for (let i = 1; i < posti.length; i++) assert.ok(angolo(posti[i]) <= angolo(posti[i - 1]) + 3e-3, 'i seggi vanno da sinistra a destra');
  // Con due file uguali i seggi fanno coppie allo stesso angolo.
  const stati = C.emiciclo(46, { x: 300, y: 124 }, 54, 66, 2, [23, 23]);
  for (let i = 0; i < 46; i += 2) {
    const a = Math.atan2(124 - stati[i].y, stati[i].x - 300);
    const b = Math.atan2(124 - stati[i + 1].y, stati[i + 1].x - 300);
    assert.ok(Math.abs(a - b) < 0.01, `coppia ${i / 2}`);
  }
  assert.throws(() => C.emiciclo(46, c, 54, 66, 2, [23, 22]));
  assert.throws(() => C.seggiPerFila(0, 1, 10, 20));
  assert.throws(() => C.seggiPerFila(10, 2, 20, 10));
});

test('i gruppi di seggi devono fare tutti i seggi, né uno di più né uno di meno', () => {
  assert.deepEqual(C.dividi([1, 2, 3, 4, 5], [2, 0, 3]), [[1, 2], [], [3, 4, 5]]);
  assert.throws(() => C.dividi([1, 2, 3], [1, 1]), /ne ha 3/);
  assert.throws(() => C.dividi([1, 2, 3], [1, 1.5, 0.5]));
  const d = C.quadratini([{ x: 10, y: 20 }, { x: 30, y: 40 }], 6);
  assert.deepEqual(quadratiniDi(d), [{ cx: 10, cy: 20, w: 6, h: 6 }, { cx: 30, cy: 40, w: 6, h: 6 }]);
  assert.deepEqual(puntiniDi({ d: C.puntini([{ x: 10, y: 20 }, { x: 30.5, y: 40 }]), spessore: 6 }).map((q) => [q.cx, q.cy, Math.round(q.lungo * 10) / 10]), [[10, 20, 0.1], [30.5, 40, 0.1]]);
});

test('cantoni e doppia maggioranza: 46 seggi, 23 voti cantonali, ne servono 12', () => {
  assert.equal(C.seggiAgliStati(20, 6), 46);
  assert.equal(C.votiCantonali(20, 6), 23);
  assert.equal(C.votiNecessari(23), 12);
  assert.equal(C.maggioranzaCantoni(12, 23), true);
  assert.equal(C.maggioranzaCantoni(11.5, 23), false, 'undici e mezzo contro undici e mezzo è un pareggio');
  assert.throws(() => C.maggioranzaCantoni(11.7, 23), 'i voti cantonali vanno a mezzi');
  assert.throws(() => C.maggioranzaCantoni(24, 23));
  assert.equal(C.doppiaMaggioranza(0.55, 15, 23), true);
  assert.equal(C.doppiaMaggioranza(0.52, 10, 23), false, 'il popolo da solo non basta');
  assert.equal(C.doppiaMaggioranza(0.49, 20, 23), false, 'i cantoni da soli non bastano');
  assert.equal(C.doppiaMaggioranza(0.5, 23, 23), false, 'la metà esatta non è una maggioranza');
  assert.throws(() => C.doppiaMaggioranza(1.2, 12, 23));
  assert.throws(() => C.seggiAgliStati(20.5, 6));
});

test('la ripartizione proporzionale fa i conti del metodo vero', () => {
  assert.equal(C.quotaDiSeggi(30, 10), 3);
  assert.deepEqual(C.ripartizione([50, 30, 20], 10), [5, 3, 2], 'l esempio della figura torna anche con il metodo vero');
  // Qui il metodo vero e la prima approssimazione non coincidono: 6, 2,5 e
  // 1,5 seggi « in proporzione », ma i seggi sono interi e vanno 7, 2 e 1.
  assert.deepEqual(C.ripartizione([60, 25, 15], 10), [7, 2, 1]);
  assert.deepEqual(C.ripartizione([50, 50], 2), [1, 1]);
  assert.throws(() => C.ripartizione([50, 50], 1), /sorte/);
  // Pari a metà strada: i primi due seggi uno ciascuno, il terzo è conteso.
  assert.throws(() => C.ripartizione([50, 50], 3), /sorte/);
  // I seggi dati sono sempre tutti, né uno di più né uno di meno.
  for (const [voti, seggi] of [[[50, 30, 20], 10], [[60, 25, 15], 10], [[40, 35, 25], 7], [[70, 20, 10], 5]]) {
    assert.equal(C.ripartizione(voti, seggi).reduce((a, b) => a + b, 0), seggi);
  }
  assert.throws(() => C.ripartizione([], 3));
});

test('i posti attorno al tavolo stanno alla stessa distanza, il primo in alto', () => {
  const posti = C.attorno({ x: 0, y: 0 }, 44, 7);
  assert.equal(posti.length, 7);
  for (const q of posti) assert.ok(Math.abs(Math.hypot(q.x, q.y) - 44) < 0.1);
  assert.ok(Math.abs(posti[0].x) < 0.1 && posti[0].y < 0, 'il primo posto è in alto');
});

// ---------------------------------------------------------------------------
// Le figure, una per una
// ---------------------------------------------------------------------------

test('Stato di diritto: il sovrano sta sopra la legge, nello Stato di diritto nessuno', () => {
  const p = prims('civ-che-cos-e-stato');
  const leggi = rettangoli('civ-che-cos-e-stato').filter((b) => b.q.riempi === 'pienoViola');
  const sinistra = leggi.find((b) => b.x1 < 190);
  const destra = leggi.find((b) => b.x0 > 190);
  assert.ok(sinistra && destra, 'una legge per parte');
  const teste = p.filter((q) => q.t === 'cerchio' && q.c.y > 140 && q.r > 4 && q.r < 6);
  const sovrano = teste.filter((q) => q.c.x < 190 && q.riempi === 'pienoOcra');
  assert.equal(sovrano.length, 1);
  assert.ok(sovrano[0].c.y < sinistra.y0, 'per secoli il sovrano stava sopra la legge');
  const sudditi = teste.filter((q) => q.c.x < 190 && q.riempi !== 'pienoOcra');
  assert.ok(sudditi.length === 3 && sudditi.every((q) => q.c.y > sinistra.y1), 'gli altri sotto la legge');
  const tutti = teste.filter((q) => q.c.x > 190);
  assert.equal(tutti.length, 4, 'chi governa e tre cittadini');
  assert.ok(tutti.every((q) => q.c.y > destra.y1), 'nello Stato di diritto tutti stanno sotto la legge, anche chi governa');
  assert.equal(new Set(tutti.map((q) => q.c.y)).size, 1, 'e tutti alla stessa altezza');
});

test('Costituzione federale: le tre date in scala e i 23 voti cantonali disegnati', () => {
  const x = tacche('civ-costituzione-federale', 30);
  assert.equal(x.length, 3);
  const [a, b, c] = DATI.costituzioni;
  assert.ok(Math.abs((x[1] - x[0]) / (x[2] - x[1]) - (b - a) / (c - b)) < 0.01, 'le distanze sull asse sono quelle degli anni');
  const voti = tracciatiDiSeggi('civ-costituzione-federale').flatMap((q) => quadratiniDi(q.d));
  const interi = voti.filter((q) => Math.abs(q.w - 8) < 0.15);
  const mezzi = voti.filter((q) => Math.abs(q.w - 4) < 0.15);
  assert.equal(interi.length, DATI.cantoni.interi);
  assert.equal(mezzi.length, DATI.cantoni.semicantoni);
  assert.equal(interi.length + mezzi.length / 2, 23);
});

test('Parlamento: 200 seggi al nazionale (Zurigo 36, Ticino 8, Uri 1), 46 agli Stati con due per cantone', () => {
  const conta = { naz: {}, sta: {} };
  const tutti = { naz: [], sta: [] };
  // I seggi stanno sopra la riga di base (y 124); sotto ci sono i pallini
  // della legenda.
  for (const q of tracciatiDiSeggi('civ-parlamento').filter((x) => x.spessore === 6)) {
    for (const s of puntiniDi(q).filter((x) => x.cy <= 124.05)) {
      const camera = s.cx < 215 ? 'naz' : 'sta';
      conta[camera][q.bordo] = (conta[camera][q.bordo] ?? 0) + 1;
      tutti[camera].push({ ...s, tinta: q.bordo });
    }
  }
  const NZ = DATI.nazionale;
  assert.deepEqual(conta.naz, { blu: NZ.zurigo, rosso: NZ.ticino, verde: NZ.uri, grigio: NZ.seggi - NZ.zurigo - NZ.ticino - NZ.uri });
  assert.deepEqual(conta.sta, { blu: 2, rosso: 2, verde: 2, grigio: C.seggiAgliStati(20, 6) - 6 });
  for (const camera of ['naz', 'sta']) {
    const s = tutti[camera];
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j < s.length; j++) {
        // Due pallini hanno almeno un'unità d'aria fra loro: la distanza dei
        // centri supera il diametro, che è lo spessore del tratto.
        assert.ok(Math.hypot(s[i].cx - s[j].cx, s[i].cy - s[j].cy) >= Math.max(s[i].diametro, s[j].diametro) + 1, `${camera}: due seggi si toccano`);
      }
    }
  }
  // Agli Stati i due seggi di un cantone stanno uno dietro l'altro.
  for (const tinta of ['blu', 'rosso', 'verde']) {
    const [u, v] = tutti.sta.filter((q) => q.tinta === tinta);
    const ang = (q) => Math.atan2(124 - q.cy, q.cx - 300);
    assert.ok(Math.abs(ang(u) - ang(v)) < 0.03, `i due seggi ${tinta} allo stesso angolo`);
  }
  // La tabella dice gli stessi numeri, con gli stessi colori.
  const numeri = testi('civ-parlamento').filter((q) => /^\d+$/.test(q.testo) && !q.chiave);
  const colonna = (x) => numeri.filter((q) => q.p.x === x).map((q) => [q.testo, q.tinta]);
  assert.deepEqual(colonna(110), [[String(NZ.zurigo), 'blu'], [String(NZ.ticino), 'rosso'], [String(NZ.uri), 'verde']]);
  assert.deepEqual(colonna(300), [['2', 'blu'], ['2', 'rosso'], ['2', 'verde']]);
});

test('Consiglio federale: sette posti uguali attorno al tavolo, un solo presidente, 246 elettori', () => {
  const p = prims('civ-consiglio-federale');
  const posti = p.filter((q) => q.t === 'cerchio' && q.r === 9);
  assert.equal(posti.length, DATI.consiglioFederale.membri);
  for (const q of posti) assert.ok(Math.abs(Math.hypot(q.c.x - 268, q.c.y - 94) - 44) < 0.2);
  assert.equal(posti.filter((q) => q.bordo === 'rosso').length, 1, 'un presidente, primo tra pari');
  assert.ok(testi('civ-consiglio-federale').some((q) => q.testo === `${DATI.nazionale.seggi} + ${C.seggiAgliStati(20, 6)} = 246` && 200 + 46 === 246));
});

test('tre poteri: tre caselle e tre frecce doppie, perché si controllano a vicenda', () => {
  const caselle = rettangoli('civ-tre-poteri').filter((b) => b.y1 - b.y0 > 100);
  assert.deepEqual(caselle.map((b) => b.q.riempi), ['pienoVerde', 'pieno', 'pienoOcra']);
  const punte = prims('civ-tre-poteri').filter((q) => q.t === 'poly' && q.punti.length === 3 && q.riempi === 'viola');
  assert.equal(punte.length, 6, 'tre frecce con due punte ciascuna');
  // Il Consiglio federale ha sette omini.
  const teste = prims('civ-tre-poteri').filter((q) => q.t === 'cerchio' && q.c.x > 136 && q.c.x < 244 && q.bordo === 'blu');
  assert.equal(teste.length, 7);
});

test('federalismo: tre livelli, il più largo in basso, e la sussidiarietà che sale', () => {
  const livelli = rettangoli('civ-federalismo').filter((b) => ['pienoRosso', 'pienoOcra', 'pienoVerde'].includes(b.q.riempi));
  assert.deepEqual(livelli.map((b) => b.q.riempi), ['pienoRosso', 'pienoOcra', 'pienoVerde']);
  for (let i = 1; i < 3; i++) {
    assert.ok(livelli[i].y0 > livelli[i - 1].y1, 'uno sotto l altro');
    assert.ok(livelli[i].x1 - livelli[i].x0 > livelli[i - 1].x1 - livelli[i - 1].x0, 'più largo in basso');
  }
  const freccia = grezze('civ-federalismo').find((q) => q.t === 'freccia');
  assert.ok(freccia && freccia.a.y < freccia.da.y, 'la sussidiarietà sale dai cittadini');
});

test('Tribunale federale: un gradino più in alto, e la figura non gli fa controllare le leggi federali', () => {
  const [cantone, federale] = rettangoli('civ-tribunale-federale').filter((b) => b.y1 - b.y0 > 40);
  assert.equal(cantone.q.riempi, 'pieno');
  assert.equal(federale.q.riempi, 'pienoOcra');
  assert.ok(federale.y0 < cantone.y0 && federale.x0 >= cantone.x1 - 0.01, 'si sale verso destra');
  // La lezione dice che « vigila perché le leggi rispettino la Costituzione »:
  // per le leggi federali non è così (Costituzione federale, art. 190). La
  // figura non lo ripete, in nessuna lingua.
  for (const q of testi('civ-tribunale-federale').filter((x) => x.chiave)) {
    for (const lang of A.LINGUE) assert.ok(!/Costituzione|Constitution|Verfassung/.test(DICT[lang][q.chiave]), `${q.chiave} (${lang})`);
  }
});

test('elezioni: le barre in proporzione ai voti e i 10 seggi divisi 5, 3 e 2', () => {
  const { voti, seggi } = DATI.proporzionale;
  const barre = rettangoli('civ-elezioni-partiti').filter((b) => ['blu', 'rosso', 'verde'].includes(b.q.riempi) && b.x0 === 64);
  assert.equal(barre.length, 3);
  const larghe = barre.map((b) => b.x1 - b.x0);
  for (let i = 1; i < 3; i++) assert.ok(Math.abs(larghe[i] / larghe[0] - voti[i] / voti[0]) < 0.01);
  const presi = tracciatiDiSeggi('civ-elezioni-partiti').map((q) => [q.bordo, puntiniDi(q).length]);
  assert.deepEqual(presi, [['blu', 5], ['rosso', 3], ['verde', 2]]);
  assert.equal(presi.reduce((a, [, n]) => a + n, 0), seggi);
  assert.deepEqual(presi.map(([, n]) => n), C.ripartizione(voti, seggi));
  const etichette = testi('civ-elezioni-partiti').filter((q) => q.chiave === 'civ.seggiParola').map((q) => q.testo);
  assert.deepEqual(etichette, ['5', '3', '2']);
});

test('Svizzera ed Europa: quattro tappe in scala, il no del 1992 con la croce', () => {
  const E = DATI.europa;
  const x = tacche('civ-svizzera-europa-onu', 40);
  const anni = [E.consiglioEuropa, E.see, E.onu, E.schengen];
  assert.equal(x.length, 4);
  for (let i = 2; i < 4; i++) {
    assert.ok(Math.abs((x[i] - x[i - 1]) / (x[1] - x[0]) - (anni[i] - anni[i - 1]) / (anni[1] - anni[0])) < 0.01);
  }
  // Ogni tappa è collegata alla sua carta, nell'ordine.
  const steli = prims('civ-svizzera-europa-onu').filter((q) => q.t === 'linea' && q.tinta === 'tenue' && q.da.y === 46);
  assert.deepEqual(steli.map((q) => q.da.x), x);
  const carte = rettangoli('civ-svizzera-europa-onu').filter((b) => b.y0 === 64);
  assert.deepEqual(carte.map((b) => b.q.riempi), ['pienoVerde', 'pienoRosso', 'pienoVerde', 'pienoVerde']);
  const croci = prims('civ-svizzera-europa-onu').filter((q) => q.t === 'linea' && q.tinta === 'rosso' && q.spessore === 2.6);
  assert.ok(croci.length === 2 && croci.every((q) => q.da.x > carte[1].x0 && q.da.x < carte[1].x1), 'la croce sta nella carta del 1992');
});

test('diritti umani: le tre date in ordine, da sinistra a destra', () => {
  const anni = testi('civ-diritti-umani').filter((q) => /^\d{4}$/.test(q.testo)).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  const D = DATI.dirittiUmani;
  assert.deepEqual(anni, [D.croceRossa, D.dichiarazione, D.convenzione]);
});

test('neutralità: tre no e due sì; i due paesi non si parlano', () => {
  const p = prims('civ-neutralita');
  const croci = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso' && q.spessore === 2.6);
  assert.equal(croci.filter((q) => q.da.x < 200).length, 6, 'tre croci a sinistra');
  assert.equal(croci.filter((q) => q.da.x > 200).length, 2, 'una croce sulla linea rotta fra i due paesi');
  assert.equal(p.filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === 'verde').length, 2);
  assert.ok(p.some((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso'), 'i rapporti sono rotti');
});

test('Repubblica italiana e Costituzione: le frecce salgono, la Costituzione sta sopra le leggi', () => {
  const frecce = grezze('civ-repubblica').filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 3);
  assert.ok(frecce.every((q) => q.a.y < q.da.y), 'i cittadini eleggono il Parlamento, il Parlamento elegge e dà la fiducia');
  const [costituzione, leggi] = rettangoli('civ-costituzione').filter((b) => b.x0 > 190 && ['pienoRosso', 'pieno'].includes(b.q.riempi));
  assert.ok(costituzione.q.riempi === 'pienoRosso' && costituzione.y1 <= leggi.y0, 'la Costituzione sta sopra le leggi ordinarie');
});

// ---------------------------------------------------------------------------
// I numeri nelle quattro lingue
// ---------------------------------------------------------------------------

test('le parole delle quattro lingue dicono i numeri della lezione e delle fonti', () => {
  const NZ = DATI.nazionale;
  const attesi = {
    'civ.riscrittaInVigore': [DATI.inVigore],
    'civ.ventitreVoti': [20, 6, C.votiCantonali(20, 6)],
    'civ.almeno12': [C.votiNecessari(23)],
    'civ.cantoni26': [DATI.cantoni.interi + DATI.cantoni.semicantoni],
    'civ.comuni2000': [2000],
    'civ.seggi200': [NZ.seggi],
    'civ.seggi46': [C.seggiAgliStati(20, 6)],
    'civ.conto46': [20, 2, 6, 1, C.seggiAgliStati(20, 6)],
    'civ.setteMembri': [DATI.consiglioFederale.membri],
    'civ.firme50': [DATI.referendum.firme],
    'civ.in100giorni': [DATI.referendum.giorni],
    'civ.oOttoCantoni': [DATI.referendum.cantoni],
    'civ.firme100': [DATI.iniziativa.firme],
    'civ.in18mesi': [DATI.iniziativa.mesi],
    'civ.nazionaleOgni2': [4],
    'civ.sistemaProporzionale': [DATI.proporzionale.seggi],
    'civ.trentaPerCento': [30, 10, C.quotaDiSeggi(30, 10)],
    'civ.voto18': [DATI.voto.eta, DATI.voto.donne],
    'civ.neutralitaDal': [DATI.neutralita],
    'civ.membroDal1963': [DATI.europa.consiglioEuropa],
    'civ.referendum1946': [DATI.italia.referendum],
    'civ.primoGennaio1948': [1, DATI.italia.inVigore],
    'civ.articolo1a': [1],
    'civ.articolo3a': [3],
    'civ.pilastro1': [1],
    'civ.pilastro2': [2],
    'civ.pilastro3': [3],
    'civ.avsGenerazioni': [1],
    'civ.cassaPerSe': [2],
  };
  for (const [k, v] of Object.entries(attesi)) {
    for (const lang of A.LINGUE) {
      assert.deepEqual(A.numeriIn(DICT[lang][k], lang), v, `${k} (${lang}): « ${DICT[lang][k]} »`);
    }
  }
  // Nessun'altra parola di civica porta numeri: chi ne aggiunge uno lo
  // aggiunge anche qui.
  const conNumeri = Object.keys(DICT.it).filter((k) => k.startsWith('civ.') && !k.endsWith('Did') && /\d/.test(DICT.it[k]));
  assert.deepEqual(conNumeri.filter((k) => !(k in attesi)), []);
});

// ---------------------------------------------------------------------------
// Le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta di civica si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta di civica tocca un contorno disegnato, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta di civica sta su un colore pieno, dove non si leggerebbe', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le parole delle figure di civica esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of testi(nome)) if (q.chiave) chiavi.add(q.chiave);
    chiavi.add(F.figura(nome).didascaliaChiave);
  }
  for (const k of chiavi) for (const lang of A.LINGUE) assert.ok(DICT[lang][k] && DICT[lang][k].trim(), `${k} (${lang})`);
});
