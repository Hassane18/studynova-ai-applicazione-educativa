// I controlli delle figure di « Rapporti, proporzioni e percentuali » e di
// « Calcolo letterale ».
//
// Si controlla che le figure dicano il vero: che una barra del 75 % sia
// tagliata ai tre quarti, che una tabella detta proporzionale lo sia davvero,
// che nel quadrato del binomio i due rettangoli ab siano proprio due e
// proprio uguali, che il trapezio abbia le misure della lezione.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const R = require(path.join(dir, 'geometry', 'rapporti.js'));
require(path.join(dir, 'geometry', 'figureRapporti.js'));

const prims = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return F.espandi(f.prims);
};
const largo = (q) => Math.max(...q.punti.map((p) => p.x)) - Math.min(...q.punti.map((p) => p.x));
const alto = (q) => Math.max(...q.punti.map((p) => p.y)) - Math.min(...q.punti.map((p) => p.y));
const scritte = (nome) => prims(nome).filter((q) => q.t === 'testo').map((q) => q.testo ?? '');

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('la barra di una percentuale è tagliata nel punto giusto', () => {
  for (const pc of [10, 25, 75, 80, 60]) {
    const p = F.espandi(R.barraPercentuale(0, 0, 400, 30, pc));
    const parte = p.find((q) => q.t === 'poly' && q.riempi === 'pienoRosso');
    const resto = p.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
    assert.ok(parte && resto, `${pc}%: servono le due parti`);
    assert.ok(Math.abs(largo(parte) - 4 * pc) < 1e-9, `${pc}%: la parte misura ${largo(parte)} invece di ${4 * pc}`);
    assert.ok(Math.abs(largo(parte) + largo(resto) - 400) < 1e-9, `${pc}%: le due parti non fanno l intero`);
  }
  assert.equal(R.tagliaPercentuale(100, 200, 25), 150, 'il 25% di 200 a partire da 100 cade a 150');
});

test('una tabella detta proporzionale deve esserlo davvero', () => {
  // Giuste: passano.
  assert.doesNotThrow(() => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[1, 3], [4, 12], [9, 27]], 'diretta'));
  assert.doesNotThrow(() => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[4, 30], [6, 20], [8, 15]], 'inversa'));
  // Sbagliate: l attrezzo si rifiuta di disegnarle.
  assert.throws(
    () => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[1, 3], [4, 12], [9, 28]], 'diretta'),
    /non è direttamente proporzionale/,
  );
  assert.throws(
    () => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[4, 30], [6, 20], [8, 16]], 'inversa'),
    /non è inversamente proporzionale/,
  );
  // E una tabella inversa non passa per diretta, né il contrario.
  assert.throws(() => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[4, 30], [6, 20]], 'diretta'), /proporzionale/);
  assert.throws(() => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[1, 3], [4, 12]], 'inversa'), /proporzionale/);
  assert.equal(R.costanteProporzionale([[4, 12]], 'diretta'), 3);
  assert.equal(R.costanteProporzionale([[4, 30]], 'inversa'), 120);
});

test('il quadrato del binomio contiene due rettangoli ab uguali', () => {
  const p = F.espandi(R.quadratoBinomio(0, 0, 150, 3, 2));
  // Solo i pezzi colorati: le quote dei lati si espandono anche in punte di
  // freccia, che sono poligoni pure loro.
  const pezzi = p.filter((q) => q.t === 'poly' && typeof q.riempi === 'string' && q.riempi.startsWith('pieno'));
  assert.equal(pezzi.length, 4, 'quattro pezzi: a², ab, ab, b²');
  const aree = pezzi.map((q) => largo(q) * alto(q));
  const totale = aree.reduce((s, x) => s + x, 0);
  assert.ok(Math.abs(totale - 150 * 150) < 1e-6, 'i quattro pezzi riempiono il quadrato');
  // Con a = 3 e b = 2 i lati stanno come 90 e 60.
  const la = 90;
  const lb = 60;
  const attese = [la * la, la * lb, la * lb, lb * lb].sort((x, y) => x - y);
  const trovate = [...aree].sort((x, y) => x - y);
  for (let i = 0; i < 4; i++) {
    assert.ok(Math.abs(trovate[i] - attese[i]) < 1e-6, `pezzo ${i}: area ${trovate[i]} invece di ${attese[i]}`);
  }
  // Il doppio prodotto: i due rettangoli ab sono proprio due e proprio uguali.
  const ab = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  assert.equal(ab.length, 2, 'i rettangoli ab sono due');
  assert.ok(Math.abs(largo(ab[0]) * alto(ab[0]) - largo(ab[1]) * alto(ab[1])) < 1e-6, 'i due rettangoli ab hanno la stessa area');
});

test('gli attrezzi rifiutano i dati senza senso', () => {
  assert.throws(() => R.barraPercentuale(0, 0, 100, 10, 120), /fra 0 e 100/);
  assert.throws(() => R.barraPercentuale(0, 0, 100, 10, -5), /fra 0 e 100/);
  assert.throws(() => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[1, 2]], 'diretta'), /almeno due/);
  assert.throws(() => R.tabellaProporzionale(0, 0, 100, ['a', 'b'], [[0, 2], [1, 3]], 'diretta'), /zero/);
  assert.throws(() => R.quadratoBinomio(0, 0, 100, 0, 2), /positivi/);
  assert.throws(() => R.rettangoloFattori(0, 0, 100, 50, [], 'y'), /positivo/);
});

// ---------------------------------------------------------------------------
// Le figure, con i numeri delle loro lezioni
// ---------------------------------------------------------------------------

test('la proporzione della lezione dà davvero x = 6', () => {
  const s = scritte('mat-proporzione');
  for (const t of ['2', '7', 'x', '21']) assert.ok(s.includes(t), `manca il termine ${t}`);
  assert.ok(s.includes('7 · x = 2 · 21'), 'manca l uguaglianza dei prodotti');
  assert.ok(s.includes('x = 42 : 7 = 6'), 'manca la soluzione');
  // E la soluzione è giusta: 2 : 7 = 6 : 21.
  assert.ok(Math.abs(2 / 7 - 6 / 21) < 1e-12, 'x = 6 non rende vera la proporzione');
});

test('nella regola del tre le due griglie hanno la stessa area', () => {
  const p = prims('mat-regola-tre');
  const griglie = p.filter((q) => q.t === 'poly' && (q.riempi === 'pienoVerde' || q.riempi === 'pienoViola'));
  assert.equal(griglie.length, 2, 'due griglie: 5 per 6 e 10 per 3');
  const [a, b] = griglie.map((q) => largo(q) * alto(q));
  assert.ok(Math.abs(a - b) < 1e-6, `le due aree sono ${a} e ${b}: il lavoro totale non è lo stesso`);
  // E sono proprio 30 caselle, cioè 30 persone-giorno.
  const lato = 16;
  assert.ok(Math.abs(a / (lato * lato) - 30) < 1e-9, 'le caselle devono essere 30');
});

test('nella variazione percentuale la barra dopo è tre quarti di quella prima', () => {
  const p = prims('mat-variazione-percentuale');
  const intere = p.filter((q) => q.t === 'poly' && !q.riempi);
  assert.equal(intere.length, 2, 'due barre, prima e dopo');
  const verde = p.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  assert.ok(Math.abs(largo(verde) / largo(intere[0]) - 30 / 40) < 1e-9, 'da 40 a 30 è tre quarti');
  assert.ok(scritte('mat-variazione-percentuale').some((t) => t.includes('−25%')), 'manca il −25%');
});

test('le tre figure sugli sconti tagliano la barra dove dice la lezione', () => {
  const taglio = (nome) => {
    const p = prims(nome);
    const pagato = p.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
    const intera = p.find((q) => q.t === 'poly' && !q.riempi && largo(q) > 200);
    return largo(pagato) / largo(intera);
  };
  assert.ok(Math.abs(taglio('mat-sconto') - 0.75) < 1e-9, 'sconto del 25%: si paga il 75%');
  assert.ok(Math.abs(taglio('mat-listino') - 0.8) < 1e-9, 'sconto del 20%: si paga l 80%');
  // E i numeri della lezione tornano.
  assert.ok(scritte('mat-sconto').includes('200 · 75 : 100 = 150 fr'), 'manca il conto dello sconto');
  assert.ok(Math.abs(200 * 0.75 - 150) < 1e-9, '200 al 75% fa 150');
  assert.ok(scritte('mat-listino').includes('72 : 0,80 = 90 fr'), 'manca il ritorno al listino');
  assert.ok(Math.abs(72 / 0.8 - 90) < 1e-9, '72 diviso 0,80 fa 90');
});

test('la trappola mostra perché sommare il 20% di 75 è sbagliato', () => {
  const s = scritte('mat-trappola-sconto');
  assert.ok(s.includes('75 + 15 = 90'), 'manca la via sbagliata');
  assert.ok(s.includes('75 : 0,80 = 93,75'), 'manca la via giusta');
  // I conti scritti devono essere veri, compresa la prova.
  assert.ok(Math.abs(75 * 0.2 - 15) < 1e-9, 'il 20% di 75 è 15');
  assert.ok(Math.abs(75 / 0.8 - 93.75) < 1e-9, '75 diviso 0,80 fa 93,75');
  assert.ok(Math.abs(93.75 * 0.2 - 18.75) < 1e-9, 'il 20% di 93,75 è 18,75');
  assert.ok(Math.abs(90 * 0.8 - 72) < 1e-9, 'la via sbagliata, ricontrollata, dà 72 e non 75');
  // La via sbagliata è barrata.
  const barra = prims('mat-trappola-sconto').find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.spessore >= 2);
  assert.ok(barra, 'la via sbagliata va barrata');
});

test('nei termini simili le tessere tornano: una a e undici unità', () => {
  const p = prims('mat-termini-simili');
  const unita = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  // Sopra 3 + 8 = 11 tessere, sotto 11: in tutto 22.
  assert.equal(unita.length, 22, `ci sono ${unita.length} tessere unità invece di 22`);
  const tessereA = p.filter((q) => q.t === 'testo' && (q.testo === 'a' || q.testo === '−a'));
  assert.equal(tessereA.filter((q) => q.testo === 'a').length, 3, 'due a sopra e una sotto');
  assert.equal(tessereA.filter((q) => q.testo === '−a').length, 1, 'una sola tessera meno a');
  assert.ok(scritte('mat-termini-simili').includes('a + 11'), 'manca il risultato');
});

test('il raccoglimento divide il rettangolo come y² e 4y', () => {
  const p = prims('mat-raccoglimento');
  const y2 = p.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  const q4y = p.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  assert.ok(y2 && q4y, 'servono i due pezzi');
  assert.ok(Math.abs(alto(y2) - alto(q4y)) < 1e-9, 'i due pezzi hanno la stessa altezza: il fattore comune y');
  // Con y disegnato lungo 5 parti, il pezzo y² è largo 5 e il pezzo 4y largo 4.
  assert.ok(Math.abs(largo(y2) / largo(q4y) - 5 / 4) < 1e-9, 'le due larghezze stanno come y sta a 4');
});

test('il trapezio della formula inversa ha le misure della lezione', () => {
  const p = prims('mat-formula-inversa');
  const trapezio = p.find((q) => q.t === 'poly' && q.punti.length === 4 && q.riempi === 'pieno');
  assert.ok(trapezio, 'manca il trapezio');
  const ys = trapezio.punti.map((q) => q.y);
  const basso = Math.max(...ys);
  const altoY = Math.min(...ys);
  const baseGrande = trapezio.punti.filter((q) => q.y === basso);
  const basePiccola = trapezio.punti.filter((q) => q.y === altoY);
  const B = Math.abs(baseGrande[0].x - baseGrande[1].x);
  const b = Math.abs(basePiccola[0].x - basePiccola[1].x);
  const h = basso - altoY;
  // In scala: B : b : h = 8 : 4 : 6.
  assert.ok(Math.abs(B / b - 2) < 1e-9, 'la base grande è il doppio della piccola');
  assert.ok(Math.abs(h / b - 6 / 4) < 1e-9, 'l altezza sta alla base piccola come 6 sta a 4');
  // E l area, con quelle misure, è proprio 36.
  assert.ok(Math.abs(((8 + 4) * 6) / 2 - 36) < 1e-9, 'con B = 8, b = 4, h = 6 l area è 36');
});

test('tutte le dodici figure del blocco esistono', () => {
  const attese = [
    'mat-proporzione', 'mat-proporzionalita', 'mat-regola-tre', 'mat-prezzo-al-chilo',
    'mat-variazione-percentuale', 'mat-sconto', 'mat-listino', 'mat-trappola-sconto',
    'mat-termini-simili', 'mat-quadrato-binomio', 'mat-raccoglimento', 'mat-formula-inversa',
  ];
  for (const nome of attese) assert.ok(F.figura(nome), `manca ${nome}`);
  assert.equal(attese.length, 12, 'dodici lezioni, dodici figure');
});

// Le due offerte si portano al chilo con lo STESSO calcolo della lezione,
// prezzo · 1000 : grammi, e ogni calcolo deve dare proprio il prezzo al chilo
// scritto sotto. Prima l offerta B diceva « 0,6 kg · 5 fr »: un conto che fa
// 3 fr, sopra la scritta « 5 fr/kg ».
test('nel confronto al chilo ogni calcolo dà il prezzo al chilo scritto sotto', () => {
  const s = F.espandi(F.figura('mat-prezzo-al-chilo').prims).filter((q) => q.t === 'testo').map((q) => q.testo ?? '');
  const conti = s.filter((t) => /^\d+(,\d+)? · 1000 : \d+$/.test(t));
  const alChilo = s.filter((t) => / fr\/kg$/.test(t)).map((t) => Number(t.replace(' fr/kg', '').replace(',', '.')));
  assert.equal(conti.length, 2, 'un calcolo per offerta, lo stesso per tutte e due');
  assert.equal(alChilo.length, 2, 'un prezzo al chilo per offerta');
  conti.forEach((c, i) => {
    const [prezzo, grammi] = c.split(' · 1000 : ');
    const v = (Number(prezzo.replace(',', '.')) * 1000) / Number(grammi);
    assert.ok(Math.abs(v - alChilo[i]) < 1e-9, `« ${c} » non fa ${alChilo[i]} fr/kg`);
  });
  // L offerta B viene dalla lezione: 0,6 kg a 5 fr al chilo costano 3 fr.
  assert.ok(Math.abs(0.6 * 5 - 3) < 1e-12);
  // Vince il prezzo al chilo più basso.
  assert.ok(alChilo[1] < alChilo[0], 'la B costa meno al chilo');
});
