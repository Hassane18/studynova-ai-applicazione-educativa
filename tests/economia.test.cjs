// I controlli delle figure di economia.
//
// Una figura di economia sbagliata insegna un conto falso con l'autorità di
// un disegno: una barra dei ricavi più corta di quella dei costi mentre la
// lezione parla di profitto, un punto di pareggio dove le rette non si
// incontrano, una curva dell'interesse composto che non cresce come dice la
// lezione, un'eccedenza disegnata sotto l'equilibrio. Qui si controllano
// quattro cose. Primo: i conti degli attrezzi (economia.ts). Secondo: ogni
// figura rispetta i numeri della sua lezione (DATI in figureEconomia.ts),
// misurati sul disegno con mezzi del test, non presi dal codice della figura.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri, con la
// virgola o il punto della lingua. Quarto: nessuna scritta tocca un'altra
// scritta o un contorno, in nessuna lingua, e nessuna sta su un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const E = require(path.join(dir, 'geometry', 'economia.js'));
const FE = require(path.join(dir, 'geometry', 'figureEconomia.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI } = FE;
const NOMI = F.nomiFigure().filter((n) => n.startsWith('eco-'));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, tolleranza = 0.15) => Math.abs(a - b) <= tolleranza;
// I rettangoli disegnati con quattro punti, con i loro estremi.
const rettangoli = (nome) => prims(nome)
  .filter((q) => q.t === 'poly' && q.punti.length === 4 && q.chiusa !== false)
  .map((q) => {
    const xs = q.punti.map((v) => v.x);
    const ys = q.punti.map((v) => v.y);
    return { q, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), w: Math.max(...xs) - Math.min(...xs) };
  });
const testoLetterale = (nome, t) => testi(nome).filter((q) => q.testo === t && !q.chiave);
const conChiave = (nome, chiave) => testi(nome).filter((q) => q.chiave === chiave);
// Il punto in cui due segmenti si incrociano, se si incrociano.
function incrocio(a, b, c, d) {
  const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
  const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
  if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}
// La distanza di un punto da un segmento.
function distanza(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

test('ci sono le diciannove figure, una per lezione, con il nome della lezione', () => {
  const attese = [
    'eco-bisogni-beni', 'eco-scarsita-scelta', 'eco-sistema-economico', 'eco-domanda-offerta', 'eco-prezzo-equilibrio',
    'eco-concorrenza-monopolio', 'eco-inflazione', 'eco-profitto', 'eco-costi-fissi-variabili', 'eco-lavoro-salario',
    'eco-moneta', 'eco-risparmio-banca', 'eco-interesse-semplice', 'eco-interesse-composto', 'eco-bilancio-familiare',
    'eco-debito-credito', 'eco-imposte-assicurazioni', 'eco-pil', 'eco-commercio-estero',
  ];
  assert.deepEqual([...NOMI].sort(), [...attese].sort());
});

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('profitto, rate, bilancio, netto e PIL per abitante fanno i conti delle lezioni', () => {
  assert.equal(E.profitto(900, 650), 250);
  assert.equal(E.profitto(300, 380), -80);
  assert.throws(() => E.profitto(-1, 5), 'i ricavi non sono negativi');
  assert.equal(E.costoARate(24, 30), 720);
  assert.throws(() => E.costoARate(2.5, 30));
  assert.equal(E.bilancio(2400, 2100), 300);
  assert.equal(E.netto(5000, 650), 4350);
  assert.throws(() => E.netto(5000, 6000), 'le trattenute non superano il lordo');
  assert.equal(E.perAbitante(60e9, 3e6), 20000);
  assert.equal(E.conAumento(4, 0.05), 4.2);
  assert.throws(() => E.conAumento(4, 5), 'il 5% si scrive 0,05');
});

test('l’interesse semplice aggiunge sempre la stessa somma, il composto la fa crescere', () => {
  assert.equal(E.interesseSemplice(500, 0.04, 2), 40);
  assert.deepEqual(E.capitaliSemplici(500, 0.04, 2), [500, 520, 540]);
  assert.throws(() => E.interesseSemplice(500, 4, 2), 'il 4% si scrive 0,04');
  const c = E.capitaliComposti(1000, 0.05, 30);
  assert.deepEqual(c.slice(0, 4).map(E.centesimi), [1000, 1050, 1102.5, 1157.63]);
  assert.equal(E.capitaliSemplici(1000, 0.05, 30)[30], 2500);
  assert.ok(c[30] > 4300 && c[30] < 4400, `dopo 30 anni ${c[30]}: la lezione dice « oltre 4300 »`);
  // Il primo anno i due interessi coincidono, poi il composto passa avanti.
  const s = E.capitaliSemplici(1000, 0.05, 30);
  assert.ok(vicino(c[1], s[1], 1e-9));
  for (let t = 2; t <= 30; t++) assert.ok(c[t] > s[t]);
});

test('pareggio e costo medio: 100 torte, e più torte costano meno l’una', () => {
  assert.equal(E.pareggio(2000, 5, 25), 100);
  assert.throws(() => E.pareggio(2000, 25, 25), 'se il prezzo non supera il costo del pezzo, il pareggio non arriva');
  assert.equal(E.costoTotale(2000, 5, 100), 25 * 100, 'al pareggio i costi sono uguali ai ricavi');
  assert.deepEqual([50, 100, 200].map((q) => E.costoMedio(2000, 5, q)), [45, 25, 15]);
  assert.throws(() => E.costoMedio(2000, 5, 0));
});

test('domanda e offerta si incontrano nell’equilibrio, e meno patate alzano il prezzo', () => {
  const { domanda, offerta, raccolto } = DATI.mercato;
  const eq = E.equilibrio(domanda, offerta);
  assert.ok(vicino(eq.q, 5, 1e-9) && vicino(eq.p, 5, 1e-9));
  assert.ok(vicino(E.quantitaAlPrezzo(domanda, eq.p), E.quantitaAlPrezzo(offerta, eq.p), 1e-9));
  // Un raccolto dimezzato: a ogni prezzo metà delle patate di prima.
  const ridotta = E.offertaRidotta(offerta, raccolto);
  for (const p of [2, 5, 8]) assert.ok(vicino(E.quantitaAlPrezzo(ridotta, p), E.quantitaAlPrezzo(offerta, p) / 2, 1e-9));
  const eq2 = E.equilibrio(domanda, ridotta);
  assert.ok(eq2.p > eq.p && eq2.q < eq.q, 'meno offerta: prezzo più alto, meno patate vendute');
  assert.throws(() => E.equilibrio({ p0: 1, pendenza: 0.8 }, offerta), 'una domanda che sale non è una domanda');
});

test('la partecipazione alla cassa malati segue le regole dell’UFSP', () => {
  assert.deepEqual(E.partecipazione(1300, 300, 0.1, 700), { franchigia: 300, quota: 100, cassa: 900 });
  // Sotto la franchigia paga tutto la persona.
  assert.deepEqual(E.partecipazione(200, 300, 0.1, 700), { franchigia: 200, quota: 0, cassa: 0 });
  // La quota del 10% si ferma a 700 franchi all'anno.
  assert.deepEqual(E.partecipazione(10300, 300, 0.1, 700), { franchigia: 300, quota: 700, cassa: 9300 });
});

test('la scala porta i valori sul disegno', () => {
  const X = E.scala(0, 900, 86, 356);
  assert.equal(X(0), 86);
  assert.equal(X(900), 356);
  assert.equal(X(450), 221);
  assert.throws(() => E.scala(5, 5, 0, 10));
});

// ---------------------------------------------------------------------------
// Le figure rispettano i numeri delle lezioni
// ---------------------------------------------------------------------------

test('profitto: le barre sono in scala e la differenza è 250, poi una perdita di 80', () => {
  const r = rettangoli('eco-profitto');
  const ricavi = r.filter((b) => b.q.bordo === 'blu');
  const costi = r.filter((b) => b.q.bordo === 'arancio');
  assert.equal(ricavi.length, 2);
  assert.equal(costi.length, 2);
  const unita = ricavi[0].w / DATI.profitto[0].ricavi;
  DATI.profitto.forEach((c, i) => {
    assert.ok(vicino(ricavi[i].w, c.ricavi * unita, 0.2), `ricavi ${c.ricavi}`);
    assert.ok(vicino(costi[i].w, c.costi * unita, 0.2), `costi ${c.costi}`);
  });
  const diff = r.filter((b) => b.q.tratteggio);
  assert.equal(diff.length, 2);
  assert.equal(diff[0].q.bordo, 'verde', 'il primo caso è un profitto');
  assert.equal(diff[1].q.bordo, 'rosso', 'il secondo è una perdita');
  assert.ok(vicino(diff[0].w, 250 * unita, 0.2) && vicino(diff[1].w, 80 * unita, 0.2));
  assert.equal(testoLetterale('eco-profitto', '250').length, 1);
  assert.equal(testoLetterale('eco-profitto', '−80').length, 1);
});

test('pareggio: le rette dei ricavi e del costo totale si incontrano nel punto disegnato, a 100 torte', () => {
  const p = prims('eco-costi-fissi-variabili');
  const linee = p.filter((q) => q.t === 'linea' && (q.spessore ?? 1) === 2);
  const ricavi = linee.find((q) => q.tinta === 'blu');
  const totale = linee.find((q) => q.tinta === 'arancio');
  const x = incrocio(ricavi.da, ricavi.a, totale.da, totale.a);
  assert.ok(x, 'le due rette si incrociano');
  const punto = p.find((q) => q.t === 'cerchio' && q.riempi === 'viola');
  assert.ok(Math.hypot(punto.c.x - x.x, punto.c.y - x.y) < 0.3, `il punto è in (${punto.c.x}, ${punto.c.y}), le rette si incontrano in (${x.x}, ${x.y})`);
  // Sull'asse, sotto il punto, c'è la tacca delle 100 torte.
  const cento = testoLetterale('eco-costi-fissi-variabili', '100');
  assert.ok(cento.some((q) => vicino(q.p.x, punto.c.x, 0.2)), 'la tacca 100 sta sotto il pareggio');
  // La retta dei costi parte da 2000 (i costi fissi), quella dei ricavi da zero.
  const tacca2000 = testoLetterale('eco-costi-fissi-variabili', '2000')[0];
  assert.ok(vicino(totale.da.y, tacca2000.p.y, 0.2), 'il costo totale parte dai costi fissi');
  const fondo = p.find((q) => q.t === 'linea' && q.tinta === 'base' && q.da.y === q.a.y && q.a.x - q.da.x > 200);
  assert.ok(vicino(ricavi.da.y, fondo.da.y, 0.2), 'i ricavi partono da zero');
});

test('costo medio: le barre sono 45, 25 e 15 in scala', () => {
  const barre = rettangoli('eco-costi-fissi-variabili').filter((b) => b.q.bordo === 'viola');
  assert.equal(barre.length, 3);
  const alti = barre.map((b) => b.y1 - b.y0);
  const attesi = DATI.torte.medi.map((q) => E.costoMedio(DATI.torte.affitto, DATI.torte.materiali, q));
  alti.forEach((h, i) => assert.ok(vicino(h / alti[0], attesi[i] / attesi[0], 0.01), `barra ${i}: ${h}`));
  for (const v of attesi) assert.equal(testoLetterale('eco-costi-fissi-variabili', String(v)).length, 1);
});

test('equilibrio: il punto sta su entrambe le rette, l’eccedenza sopra e la penuria sotto', () => {
  const p = prims('eco-prezzo-equilibrio');
  const rette = p.filter((q) => q.t === 'linea' && (q.spessore ?? 1) === 2);
  const punti = p.filter((q) => q.t === 'cerchio' && q.riempi === 'verde');
  assert.equal(punti.length, 2, 'un equilibrio per grafico');
  for (const e of punti) {
    const dom = rette.filter((q) => q.tinta === 'blu' && distanza(e.c, q.da, q.a) < 0.3);
    const off = rette.filter((q) => q.tinta === 'arancio' && !q.tratteggio && distanza(e.c, q.da, q.a) < 0.3);
    assert.equal(dom.length, 1, `l’equilibrio in (${e.c.x}, ${e.c.y}) sta sulla domanda`);
    assert.equal(off.length, 1, `e sull’offerta`);
  }
  // Nel grafico di sinistra: l'eccedenza e la penuria vanno da una retta all'altra.
  const sinistra = punti.find((e) => e.c.x < 190);
  for (const [tinta, sopra] of [['viola', true], ['rosso', false]]) {
    const seg = rette.concat(p.filter((q) => q.t === 'linea')).find((q) => q.tinta === tinta && (q.spessore ?? 1) === 3);
    assert.ok(seg, `il segmento ${tinta}`);
    assert.equal(seg.da.y < sinistra.c.y, sopra, sopra ? 'l’eccedenza sta a un prezzo più alto' : 'la penuria a un prezzo più basso');
    for (const estremo of [seg.da, seg.a]) {
      assert.ok(rette.some((q) => q.da.x < 190 && distanza(estremo, q.da, q.a) < 0.3), `l’estremo (${estremo.x}, ${estremo.y}) sta su una retta`);
    }
  }
  // A destra il nuovo equilibrio sta più in alto del vecchio (cerchio vuoto).
  const destra = punti.find((e) => e.c.x > 190);
  const vecchio = p.find((q) => q.t === 'cerchio' && q.riempi === 'sfondo');
  assert.ok(destra.c.y < vecchio.c.y, 'meno patate: prezzo più alto');
  // L'offerta dopo il raccolto dimezzato parte dallo stesso punto ed è più ripida.
  const prima = rette.find((q) => q.tinta === 'arancio' && q.tratteggio);
  const dopo = rette.find((q) => q.tinta === 'arancio' && !q.tratteggio && q.da.x > 190);
  assert.ok(vicino(prima.da.x, dopo.da.x) && vicino(prima.da.y, dopo.da.y));
  const pendenza = (q) => (q.a.y - q.da.y) / (q.a.x - q.da.x);
  assert.ok(vicino(pendenza(dopo), 2 * pendenza(prima), 1e-6), 'metà raccolto: la retta è ripida il doppio');
});

test('interesse composto: la curva è 1000 · 1,05 anno per anno e passa 4300, la retta arriva a 2500', () => {
  const p = prims('eco-interesse-composto');
  const curva = p.find((q) => q.t === 'path' && q.bordo === 'rosso');
  const punti = curva.d.match(/-?\d+(\.\d+)?/g).map(Number);
  const ys = punti.filter((_, i) => i % 2 === 1);
  assert.equal(ys.length, DATI.composto.anni + 1, 'un punto per anno');
  const tacca = (v) => testoLetterale('eco-interesse-composto', String(v))[0].p.y;
  const Y = E.scala(1000, 4000, tacca(1000), tacca(4000));
  E.capitaliComposti(1000, 0.05, 30).forEach((v, t) => assert.ok(vicino(ys[t], Y(v), 0.15), `anno ${t}`));
  assert.ok(ys[30] < Y(4300), 'oltre 4300');
  const retta = p.find((q) => q.t === 'linea' && q.tinta === 'blu' && (q.spessore ?? 1) === 2);
  assert.ok(vicino(retta.a.y, Y(2500), 0.15) && vicino(retta.da.y, Y(1000), 0.15));
  assert.equal(testoLetterale('eco-interesse-composto', '2500').length, 1);
});

test('interesse semplice: ogni anno lo stesso blocco verde sopra la stessa base di 500', () => {
  const r = rettangoli('eco-interesse-semplice');
  const basi = r.filter((b) => b.q.bordo === 'blu');
  const blocchi = r.filter((b) => b.q.bordo === 'verde');
  assert.equal(basi.length, 3);
  assert.equal(blocchi.length, 0 + 1 + 2, 'nessun blocco all’inizio, uno dopo un anno, due dopo due');
  for (const b of basi) assert.ok(vicino(b.w, basi[0].w));
  for (const b of blocchi) assert.ok(vicino(b.w, basi[0].w * (20 / 500), 0.15), `blocco di ${b.w}`);
  for (const v of ['500', '520', '540']) assert.ok(testoLetterale('eco-interesse-semplice', v).length >= 1, v);
});

test('rate: 24 blocchi uguali, gli ultimi 4 rossi, e i 600 in contanti finiscono dove comincia il rosso', () => {
  const r = rettangoli('eco-debito-credito');
  const blocchi = r.filter((b) => !b.q.tratteggio && (b.q.bordo === 'blu' || b.q.bordo === 'rosso') && b.y0 === 24);
  assert.equal(blocchi.length, DATI.rate.numero);
  for (const b of blocchi) assert.ok(vicino(b.w, blocchi[0].w));
  const rossi = blocchi.filter((b) => b.q.bordo === 'rosso').sort((a, b) => a.x0 - b.x0);
  assert.equal(rossi.length, (DATI.rate.numero * DATI.rate.rata - DATI.rate.contanti) / DATI.rate.rata);
  assert.ok(rossi.every((b) => b.x0 >= Math.max(...blocchi.filter((x) => x.q.bordo === 'blu').map((x) => x.x1)) - 0.01), 'i rossi sono in fondo');
  const contanti = r.find((b) => b.q.bordo === 'verde');
  assert.ok(vicino(contanti.x1, rossi[0].x0, 0.2), 'il contante finisce dove comincia il costo in più');
  assert.ok(vicino(contanti.w, 20 * blocchi[0].w, 0.3), '600 franchi sono 20 rate');
});

test('bilancio, salario, risparmio e cassa malati: le parti delle barre sono in scala', () => {
  const larghezze = (nome, bordi) => bordi.map((b) => rettangoli(nome).find((r) => r.q.bordo === b && !r.q.tratteggio).w);
  const [entrate, uscite] = larghezze('eco-bilancio-familiare', ['verde', 'arancio']);
  assert.ok(vicino(uscite / entrate, 2100 / 2400, 0.002));
  const diff = rettangoli('eco-bilancio-familiare').find((r) => r.q.tratteggio);
  assert.ok(vicino(diff.w / entrate, 300 / 2400, 0.002));
  const [nettoW, tratt] = larghezze('eco-lavoro-salario', ['verde', 'arancio']);
  assert.ok(vicino(nettoW / (nettoW + tratt), 4350 / 5000, 0.002));
  const [spese, risparmio] = larghezze('eco-risparmio-banca', ['arancio', 'verde']);
  assert.ok(vicino(risparmio / (spese + risparmio), 200 / 1000, 0.002));
  const [franchigia, quota, cassa] = larghezze('eco-imposte-assicurazioni', ['arancio', 'rosso', 'verde']);
  const tot = franchigia + quota + cassa;
  assert.ok(vicino(franchigia / tot, 300 / 1300, 0.002) && vicino(quota / tot, 100 / 1300, 0.002) && vicino(cassa / tot, 900 / 1300, 0.002));
  for (const v of ['300', '100', '900']) assert.equal(testoLetterale('eco-imposte-assicurazioni', v).length, 1, v);
});

test('inflazione: in tasca ci sono 4 monete da un franco', () => {
  const monete = prims('eco-inflazione').filter((q) => q.t === 'ellisse' && q.riempi === 'pienoOcra');
  assert.equal(monete.length, DATI.inflazione.prezzo);
});

test('flusso circolare: ogni freccia va nel verso giusto', () => {
  const g = grezze('eco-sistema-economico');
  const frecce = g.filter((q) => q.t === 'freccia');
  const freccia = (chiave) => {
    const t = g.find((q) => q.t === 'testo' && q.chiave === chiave);
    return frecce.find((f) => f.da.y === f.a.y && vicino(f.da.y, t.p.y + 7, 0.01));
  };
  const destra = (f) => f.a.x > f.da.x;
  assert.ok(destra(freccia('eco.lavoro')), 'il lavoro va dalle famiglie (sinistra) alle imprese');
  assert.ok(!destra(freccia('eco.salari')), 'i salari vanno dalle imprese alle famiglie');
  assert.ok(!destra(freccia('eco.beniServizi')), 'beni e servizi vanno dalle imprese alle famiglie');
  assert.ok(destra(freccia('eco.spesa')), 'il denaro degli acquisti va alle imprese');
  assert.equal(freccia('eco.lavoro').tinta, 'verde');
  assert.equal(freccia('eco.salari').tinta, 'blu');
  // Le imposte salgono verso lo Stato (in alto), i servizi scendono.
  const verticali = frecce.filter((f) => f.da.x === f.a.x);
  assert.equal(verticali.length, 4);
  for (const f of verticali) assert.equal(f.a.y < f.da.y, f.tinta === 'blu', `freccia ${f.tinta} in x = ${f.da.x}`);
});

test('domanda e offerta: d’estate più persone che gelati e il prezzo sale, d’inverno il contrario', () => {
  const g = grezze('eco-domanda-offerta');
  const p = prims('eco-domanda-offerta');
  const persone = (sinistra) => p.filter((q) => q.t === 'cerchio' && q.bordo === 'blu' && (q.c.x < 190) === sinistra).length;
  const gelati = (sinistra) => p.filter((q) => q.t === 'cerchio' && q.riempi === 'rosa' && (q.c.x < 190) === sinistra).length;
  assert.ok(persone(true) > gelati(true), 'estate');
  assert.ok(persone(false) < gelati(false), 'inverno');
  const frecce = g.filter((q) => q.t === 'freccia' && q.da.x === q.a.x);
  const estate = frecce.find((f) => f.da.x < 190);
  const inverno = frecce.find((f) => f.da.x > 190);
  assert.ok(estate.a.y < estate.da.y && estate.tinta === 'rosso', 'd’estate il prezzo sale');
  assert.ok(inverno.a.y > inverno.da.y && inverno.tinta === 'verde', 'd’inverno scende');
});

test('concorrenza, oligopolio, monopolio: sei negozi, tre, uno', () => {
  // I muri dei negozi sono tracciati con un rettangolo per negozio: si contano
  // i rettangoli e si guarda in che colonna cade ciascuno.
  const muri = prims('eco-concorrenza-monopolio')
    .filter((q) => q.t === 'path' && q.riempi === 'pienoOcra' && q.bordo === 'base')
    .flatMap((q) => [...q.d.matchAll(/M (-?[\d.]+) (-?[\d.]+) H (-?[\d.]+)/g)].map((m) => ({ x0: Number(m[1]), x1: Number(m[3]) })));
  const colonna = (x0, x1) => muri.filter((b) => b.x0 > x0 && b.x1 < x1).length;
  assert.deepEqual([colonna(0, 127), colonna(127, 253), colonna(253, 380)], [6, 3, 1]);
});

test('commercio estero: le importazioni entrano nella Svizzera, le esportazioni escono', () => {
  const g = grezze('eco-commercio-estero');
  const svizzera = rettangoli('eco-commercio-estero').find((b) => b.q.riempi === 'pieno' && b.w > 200);
  const frecce = g.filter((q) => q.t === 'freccia');
  const entrano = frecce.filter((f) => f.tinta === 'blu');
  const escono = frecce.filter((f) => f.tinta === 'verde');
  assert.equal(entrano.length, 3);
  assert.equal(escono.length, 3);
  for (const f of entrano) assert.ok(f.a.y < svizzera.y0 && f.a.y > f.da.y && svizzera.y0 - f.a.y < 6, 'arriva sul bordo di sopra');
  for (const f of escono) assert.ok(f.da.y > svizzera.y1 && f.a.y > f.da.y && f.da.y - svizzera.y1 < 6, 'parte dal bordo di sotto');
});

test('moneta: il baratto fallisce (croce), con i franchi lo scambio riesce (spunta)', () => {
  const p = prims('eco-moneta');
  const croci = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso' && (q.spessore ?? 1) === 2.6);
  const spunte = p.filter((q) => q.t === 'poly' && q.chiusa === false && q.bordo === 'verde');
  assert.ok(croci.length === 2 && croci.every((q) => q.da.y < 100), 'la croce sta nel baratto, in alto');
  assert.ok(spunte.length === 1 && spunte[0].punti[0].y > 100, 'la spunta sta con la moneta, sotto');
});

// ---------------------------------------------------------------------------
// I numeri nelle quattro lingue
// ---------------------------------------------------------------------------

test('le parole delle quattro lingue dicono i numeri della lezione, con la virgola o il punto giusti', () => {
  const c = E.capitaliComposti(1000, 0.05, 30);
  const attesi = {
    'eco.hai50': [50],
    'eco.costoVero': [50],
    'eco.quattroFranchi': [DATI.inflazione.prezzo],
    'eco.piu020': [E.centesimi(DATI.inflazione.prezzo * DATI.inflazione.tasso)],
    'eco.quattroVenti': [E.conAumento(DATI.inflazione.prezzo, DATI.inflazione.tasso)],
    'eco.inTasca': [DATI.inflazione.prezzo],
    'eco.mancano020': [E.centesimi(E.conAumento(4, 0.05) - 4)],
    'eco.profittoConto': [900, 650, E.profitto(900, 650)],
    'eco.perditaConto': [300, 380, E.profitto(300, 380)],
    'eco.costiFissi': [DATI.torte.affitto],
    'eco.pareggio': [E.pareggio(DATI.torte.affitto, DATI.torte.materiali, DATI.torte.prezzo)],
    'eco.lordo': [DATI.salario.lordo],
    'eco.nettoConto': [E.netto(DATI.salario.lordo, DATI.salario.trattenute)],
    'eco.trattenuteConto': [DATI.salario.trattenute],
    'eco.reddito1000': [DATI.risparmio.reddito],
    'eco.spese800': [DATI.risparmio.spese],
    'eco.risparmio200': [DATI.risparmio.reddito - DATI.risparmio.spese],
    'eco.ogniAnno20': [4, 500, E.interesseSemplice(500, 0.04, 1)],
    'eco.formulaSemplice': [500, 0.04, 2, E.interesseSemplice(500, 0.04, 2)],
    'eco.capitaleFinale': [500, 40, 540],
    'eco.semplice': [1000 * 0.05],
    'eco.oltre4300': [4300],
    'eco.dopo3': [3, E.capitaliSemplici(1000, 0.05, 3)[3], E.centesimi(c[3])],
    'eco.bilancio300': [2400, 2100, E.bilancio(2400, 2100)],
    'eco.rate24': [DATI.rate.numero, DATI.rate.rata],
    'eco.contanti600': [DATI.rate.contanti],
    'eco.ventiPerCento': [E.costoARate(24, 30) - 600, ((E.costoARate(24, 30) - 600) / 600) * 100],
    'eco.ivaNormaleTasso': [E.centesimi(DATI.iva.normale * 100)],
    'eco.ivaRidottaTasso': [E.centesimi(DATI.iva.ridotta * 100)],
    'eco.ivaDal2024': [2024],
    'eco.cassaMalati': [DATI.cassaMalati.spese],
    'eco.quotaParte': [DATI.cassaMalati.quota * 100],
    'eco.paghiTu': [300, 100, 400, 900],
    'eco.tetto700': [10, DATI.cassaMalati.tetto],
    'eco.conto60': [60, 3, E.perAbitante(DATI.pil.pil, DATI.pil.abitanti)],
  };
  // Le parti dei conti tornano: la quota e il tetto sono quelli dell'UFSP.
  const parti = E.partecipazione(DATI.cassaMalati.spese, DATI.cassaMalati.franchigia, DATI.cassaMalati.quota, DATI.cassaMalati.tetto);
  assert.deepEqual(attesi['eco.paghiTu'], [parti.franchigia, parti.quota, parti.franchigia + parti.quota, parti.cassa]);
  for (const [k, v] of Object.entries(attesi)) {
    for (const lang of A.LINGUE) {
      assert.deepEqual(A.numeriIn(DICT[lang][k], lang), v, `${k} (${lang}): « ${DICT[lang][k]} »`);
    }
  }
  // La formula dell'interesse usa le lettere della lezione: Z e K in tedesco.
  assert.ok(DICT.de['eco.formulaSemplice'].startsWith('Z = K · i · t'));
  for (const lang of ['it', 'fr', 'en']) assert.ok(DICT[lang]['eco.formulaSemplice'].startsWith('I = C · i · t'));
});

// ---------------------------------------------------------------------------
// Le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta di economia si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta di economia tocca un contorno disegnato, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta di economia sta su un colore pieno, dove non si leggerebbe', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le parole delle figure di economia esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of testi(nome)) if (q.chiave) chiavi.add(q.chiave);
    chiavi.add(F.figura(nome).didascaliaChiave);
  }
  for (const k of chiavi) for (const lang of A.LINGUE) assert.ok(DICT[lang][k] && DICT[lang][k].trim(), `${k} (${lang})`);
});
