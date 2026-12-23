// I controlli delle figure di informatica.
//
// In informatica un disegno sbagliato insegna un errore che poi si ripete:
// una cifra binaria che vale 2, un resto della divisione per due che vale 3,
// un rombo da cui esce una freccia sola, un ciclo che dice 10 giri e ne fa 9.
// Qui si controllano quattro cose. Primo: i conti (binario, resti, codici
// ASCII, pixel, tempi delle password) rifatti dal test con mezzi suoi, non con
// quelli della figura. Secondo: la logica dei disegni (ogni rombo ha due
// uscite, il ramo preso è quello che dà la condizione, i pacchetti arrivano
// nell'ordine che danno le loro strade). Terzo: le parole delle quattro lingue
// dicono gli stessi numeri e gli stessi esempi delle lezioni. Quarto: nessuna
// scritta sta sul bianco fisso, che nel tema scuro la farebbe sparire.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const I = require(path.join(dir, 'geometry', 'informatica.js'));
const FI = require(path.join(dir, 'geometry', 'figureInformatica.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI, RETE, FLUSSO } = FI;
const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => n.startsWith('inf-'));

const grezze = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return f.prims;
};
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const conChiave = (nome, chiave) => {
  const t = testi(nome).filter((q) => q.chiave === chiave);
  assert.ok(t.length, `${nome}: manca la scritta ${chiave}`);
  return t;
};
const conTesto = (nome, testo) => testi(nome).filter((q) => q.testo === testo && !q.chiave);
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
const dice = (chiave, pezzo, lang) => {
  const t = DICT[lang][chiave];
  assert.ok(t, `${chiave} manca in ${lang}`);
  assert.ok(t.includes(pezzo), `${chiave} (${lang}) dovrebbe contenere « ${pezzo} »: « ${t} »`);
};
// I numeri interi come li scrivono le lezioni: 10 000 in italiano, francese e
// tedesco, 10,000 in inglese; sotto le diecimila senza separatore.
const intero = (n, lang) => {
  if (n < 10000) return String(n);
  return lang === 'en' ? n.toLocaleString('en-US') : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};
// L'area di un poligono (formula di Gauss).
const area = (punti) => Math.abs(punti.reduce((s, p, i) => {
  const q = punti[(i + 1) % punti.length];
  return s + p.x * q.y - q.x * p.y;
}, 0)) / 2;
const dentroPoligono = (pt, punti) => {
  let in_ = false;
  for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
    const a = punti[i];
    const b = punti[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
};
// Un rombo dei diagrammi: quattro vertici, quello in alto e quello in basso
// sulla stessa verticale, i due di lato sulla stessa orizzontale.
const eRombo = (q) => q.t === 'poly' && q.punti.length === 4 && q.chiusa !== false
  && Math.abs(q.punti[0].x - q.punti[2].x) < 0.01 && Math.abs(q.punti[1].y - q.punti[3].y) < 0.01
  && q.punti[0].y < q.punti[1].y && q.punti[2].y > q.punti[1].y;
const eParallelogramma = (q) => q.t === 'poly' && q.punti.length === 4 && q.chiusa !== false
  && Math.abs(q.punti[0].y - q.punti[1].y) < 0.01 && Math.abs(q.punti[2].y - q.punti[3].y) < 0.01
  && Math.abs((q.punti[1].x - q.punti[0].x) - (q.punti[2].x - q.punti[3].x)) < 0.01 && Math.abs(q.punti[0].x - q.punti[3].x) > 2;

// ---------------------------------------------------------------------------
// I conti, rifatti con mezzi propri
// ---------------------------------------------------------------------------

test('binario e decimale: andata e ritorno per tutti i numeri da 0 a 300', () => {
  for (let n = 0; n <= 300; n++) {
    assert.equal(I.binario(n), n.toString(2));
    assert.equal(I.decimale(I.binario(n)), n);
  }
  assert.equal(I.binario(5, 8), '00000101');
  assert.deepEqual(I.pesi(7), [64, 32, 16, 8, 4, 2, 1]);
  assert.equal(I.decimale('1001110'), 78, 'l esempio svolto della lezione 5');
  assert.throws(() => I.binario(-1));
  assert.throws(() => I.binario(2.5));
  assert.throws(() => I.binario(300, 8), /non sta/);
  assert.throws(() => I.decimale('1021'));
});

test('le divisioni per 2: resti sempre 0 o 1, letti dal basso danno il binario', () => {
  for (let n = 1; n <= 200; n++) {
    const passi = I.divisioniSuccessive(n);
    for (const p of passi) {
      assert.ok(p.resto === 0 || p.resto === 1, `resto ${p.resto}`);
      assert.equal(p.dividendo, 2 * p.quoziente + p.resto, `${p.dividendo} : 2`);
    }
    assert.equal(passi[passi.length - 1].quoziente, 0, 'ci si ferma a zero');
    assert.equal(passi.map((p) => p.resto).reverse().join(''), n.toString(2));
  }
  assert.equal(I.divisioniSuccessive(13).map((p) => p.resto).reverse().join(''), '1101', 'l esempio della lezione 6');
});

test('i codici ASCII sono quelli veri, e fuori dai 128 non si va', () => {
  for (const c of 'AaBbZz09 ') assert.equal(I.codiceAscii(c), c.charCodeAt(0));
  assert.equal(I.codiceAscii('A'), 65);
  assert.equal(I.codiceAscii('a'), 97);
  assert.equal(I.combinazioni(7), 128);
  assert.throws(() => I.codiceAscii('é'), /ASCII/);
  assert.throws(() => I.codiceAscii('AB'));
});

test('i giri di un ciclo si contano eseguendolo: < 10 da 1 fa 9 giri, ≤ 10 ne fa 10', () => {
  assert.equal(I.contaGiri(1, (i) => i < 10), 9);
  assert.equal(I.contaGiri(1, (i) => i <= 10), 10);
  assert.equal(I.contaGiri(0, (p) => p < 4), 4);
  assert.equal(I.contaGiri(5, (i) => i < 3), 0, 'una condizione falsa subito: zero giri');
  assert.throws(() => I.contaGiri(0, () => true), /non finisce/);
});

test('il massimo passo per passo è il massimo vero, per ogni lista', () => {
  const liste = [[3, 8, 5], [1], [9, 2, 7, 9], [-4, -2, -9], [5, 5, 5], [2, 4, 6, 8, 1]];
  for (const l of liste) {
    const { confronti, massimo } = I.massimoPassoPasso(l);
    assert.equal(massimo, Math.max(...l));
    assert.equal(confronti.length, l.length - 1);
    confronti.forEach((c, i) => {
      assert.equal(c.numero, l[i + 1]);
      assert.equal(c.dopo, Math.max(...l.slice(0, i + 2)));
      assert.equal(c.piuGrande, c.numero > c.prima);
    });
  }
  assert.throws(() => I.massimoPassoPasso([]));
});

test('le forme dei diagrammi rifiutano una scritta sul bianco fisso', () => {
  assert.throws(() => I.rettangolo({ x: 0, y: 0 }, 50, 20, { chiave: 'inf.fine', riempi: 'chiaro' }), /tema scuro/);
  assert.throws(() => I.rombo({ x: 0, y: 0 }, 50, 20, { testo: 'x > 1', riempi: 'chiaro' }), /tema scuro/);
  assert.doesNotThrow(() => I.ovale({ x: 0, y: 0 }, 50, 20, { riempi: 'chiaro' }), 'senza scritta il bianco va bene');
  const vuoto = I.rettangolo({ x: 0, y: 0 }, 50, 20, { chiave: 'inf.fine', vuoto: true });
  assert.equal(vuoto[0].riempi, undefined, 'vuoto vuol dire senza riempimento');
});

// ---------------------------------------------------------------------------
// I disegni dicono gli stessi numeri dei conti
// ---------------------------------------------------------------------------

test('2: le lampadine accese sono gli 1 del byte, e le combinazioni raddoppiano', () => {
  const p = prims('inf-bit-byte');
  const grandi = p.filter((q) => q.t === 'cerchio' && q.r === 11).sort((a, b) => a.c.x - b.c.x);
  assert.equal(grandi.length, 8, 'un byte, otto lampadine');
  assert.equal(grandi.map((q) => (q.riempi === 'giallo' ? '1' : '0')).join(''), DATI.byte);
  const cifre = testi('inf-bit-byte').filter((q) => q.corpo === 14).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo).join('');
  assert.equal(cifre, DATI.byte, 'le cifre sotto le lampadine');
  const conti = testi('inf-bit-byte').filter((q) => Math.abs(q.p.y - 198) < 0.5 && !q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  assert.deepEqual(conti, [2, 4, 8, 16, 32, 64, 128, 256]);
  const coppie = testi('inf-bit-byte').filter((q) => /^[01]{2}$/.test(q.testo ?? '')).map((q) => q.testo);
  assert.deepEqual([...coppie].sort(), ['00', '01', '10', '11'], 'con 2 bit, 4 combinazioni tutte diverse');
  for (const lang of LINGUE) {
    dice('inf.unByte', '8', lang);
    dice('inf.dueBit', '2', lang);
    dice('inf.dueBit', String(I.combinazioni(2)), lang);
  }
});

test('5: valori, lampadine, cifre e prodotti di 1001110 sono coerenti, e fanno 78', () => {
  const t = testi('inf-binario');
  const riga = (y) => t.filter((q) => Math.abs(q.p.y - y) < 0.5 && !q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  const valori = riga(44).map(Number);
  const cifre = riga(112);
  const prodotti = riga(142).map(Number);
  assert.deepEqual(valori, I.pesi(7));
  assert.equal(cifre.join(''), DATI.binario);
  prodotti.forEach((v, i) => assert.equal(v, Number(cifre[i]) * valori[i], `colonna ${i + 1}`));
  // Ogni valore è il doppio di quello alla sua destra.
  for (let i = 0; i + 1 < valori.length; i++) assert.equal(valori[i], 2 * valori[i + 1]);
  const accese = prims('inf-binario').filter((q) => q.t === 'cerchio' && q.r === 9).sort((a, b) => a.c.x - b.c.x).map((q) => (q.riempi === 'giallo' ? '1' : '0')).join('');
  assert.equal(accese, DATI.binario, 'le lampadine accese sono le cifre 1');
  const somma = prodotti.reduce((s, v) => s + v, 0);
  assert.equal(somma, 78, 'il risultato della lezione');
  assert.equal(conTesto('inf-binario', '1001110 = 64 + 8 + 4 + 2 = 78').length, 1);
});

test('6: ogni riga divide davvero per 2, e la freccia legge i resti dal basso', () => {
  const t = testi('inf-divisioni');
  const righe = t.filter((q) => /^\d+ : 2 = \d+$/.test(q.testo ?? '')).sort((a, b) => a.p.y - b.p.y);
  assert.equal(righe.length, 4);
  const resti = [];
  for (const r of righe) {
    const [d, q] = r.testo.match(/\d+/g).map(Number).filter((_, i) => i !== 1);
    assert.equal(q, Math.floor(d / 2), r.testo);
    const resto = t.find((x) => Math.abs(x.p.y - r.p.y) < 0.5 && x.corpo === 14);
    assert.equal(Number(resto.testo), d % 2, `il resto di ${d} : 2`);
    resti.push(resto.testo);
  }
  assert.equal(Number(righe[0].testo.split(' ')[0]), DATI.daConvertire);
  const freccia = grezze('inf-divisioni').find((q) => q.t === 'freccia' && q.tinta === 'verde');
  assert.ok(freccia.da.y > freccia.a.y, 'la freccia va dal basso verso l alto');
  assert.ok(freccia.da.y >= righe[righe.length - 1].p.y && freccia.a.y <= righe[0].p.y, 'e copre tutte le righe');
  const letto = [...resti].reverse().join('');
  assert.equal(conTesto('inf-divisioni', `13 → ${letto}`).length, 1);
  assert.equal(letto, '1101');
  assert.equal(conTesto('inf-divisioni', '= 8 + 4 + 0 + 1 = 13').length, 1, 'la verifica');
});

test('7: le lettere hanno i loro codici, e la parola della lezione è giusta in ogni lingua', () => {
  const t = testi('inf-ascii');
  for (const ch of DATI.lettere) {
    const x = t.find((q) => q.testo === ch && q.corpo === 22).p.x;
    const codice = t.find((q) => Math.abs(q.p.x - x) < 0.5 && q.corpo === 12);
    const bin = t.find((q) => Math.abs(q.p.x - x) < 0.5 && q.corpo === 9 && /^[01]{7}$/.test(q.testo));
    assert.equal(Number(codice.testo), ch.charCodeAt(0), ch);
    assert.equal(parseInt(bin.testo, 2), ch.charCodeAt(0), `${ch} in binario`);
  }
  assert.equal(conTesto('inf-ascii', '65 + 3 = 68').length, 1);
  assert.equal(conTesto('inf-ascii', '65 ≠ 97').length, 1);
  // La parola della lezione, con e senza maiuscola, e i loro codici.
  const parole = { it: 'Casa', fr: 'Maison', de: 'Haus', en: 'House' };
  const tre = { it: 'tre', fr: 'trois', de: 'drei', en: 'three' };
  for (const lang of LINGUE) {
    const su = DICT[lang]['inf.parolaMaiuscola'];
    const giu = DICT[lang]['inf.parolaMinuscola'];
    assert.equal(su, parole[lang], `la parola della lezione in ${lang}`);
    assert.equal(giu, su.toLowerCase());
    assert.equal(DICT[lang]['inf.codiceMaiuscola'], `${su[0]} = ${su.charCodeAt(0)}`);
    assert.equal(DICT[lang]['inf.codiceMinuscola'], `${giu[0]} = ${giu.charCodeAt(0)}`);
    dice('inf.treAvanti', tre[lang], lang);
    dice('inf.ascii128', '128', lang);
    dice('inf.ascii128', '7', lang);
  }
});

test('8: il cuore ha i suoi pixel rossi, la lente sta su un pixel rosso, i colori-luce sono giusti', () => {
  const p = prims('inf-pixel');
  const lato = 18;
  // Solo dentro la griglia: fuori c'è il quadratino rosso della tabella.
  const nellaGriglia = (q) => Math.min(...xs(q)) >= 20 && Math.max(...xs(q)) <= 20 + 8 * lato && Math.min(...ys(q)) >= 22 && Math.max(...ys(q)) <= 22 + 8 * lato;
  const rossi = p.filter((q) => q.t === 'poly' && q.riempi === 'rosso' && nellaGriglia(q)).reduce((s, q) => s + area(q.punti), 0);
  assert.equal(rossi, I.contaPixel(DATI.cuore, 'R') * lato * lato, 'l area rossa è quella dei pixel rossi della mappa');
  assert.equal(I.contaPixel(DATI.cuore, 'R'), 40);
  // Casella per casella: il centro di ogni casella è rosso se e solo se la
  // mappa dice R, e ogni rettangolo rosso ha gli spigoli sulle righe della
  // griglia. Un disegno spostato di un punto non passa.
  const rettangoliRossi = p.filter((q) => q.t === 'poly' && q.riempi === 'rosso' && nellaGriglia(q));
  for (const q of rettangoliRossi) {
    for (const v of q.punti) {
      assert.equal((v.x - 20) % lato, 0, `spigolo fuori griglia in x: ${v.x}`);
      assert.equal((v.y - 22) % lato, 0, `spigolo fuori griglia in y: ${v.y}`);
    }
  }
  DATI.cuore.forEach((riga, i) => [...riga].forEach((c, j) => {
    const centro = { x: 20 + j * lato + lato / 2, y: 22 + i * lato + lato / 2 };
    const rosso = rettangoliRossi.some((q) => dentroPoligono(centro, q.punti));
    assert.equal(rosso, c === 'R', `casella ${i}, ${j}`);
  }));
  const [ri, ci] = DATI.pixelInLente;
  assert.equal(DATI.cuore[ri][ci], 'R', 'la lente sta su un pixel rosso');
  const lente = p.find((q) => q.t === 'poly' && !q.riempi && q.bordo === 'blu');
  assert.deepEqual([Math.min(...xs(lente)), Math.min(...ys(lente))], [20 + ci * lato, 22 + ri * lato]);
  // La linea della lente arriva alla riga del rosso.
  const filo = p.find((q) => q.t === 'linea' && q.tinta === 'blu' && q.tratteggio);
  const riga = DATI.rgb.findIndex(([, , v]) => v[0] === 255 && v[1] === 0 && v[2] === 0);
  assert.equal(filo.a.y, 54 + riga * 24, 'la lente punta alla riga 255, 0, 0');
  // Ogni colore-luce ha i suoi tre numeri: il giallo è rosso più verde, il bianco tutti e tre.
  const attesi = { 'inf.rosso': [255, 0, 0], 'inf.verde': [0, 255, 0], 'inf.blu': [0, 0, 255], 'inf.giallo': [255, 255, 0], 'inf.bianco': [255, 255, 255] };
  for (const [chiave, , valori] of DATI.rgb) assert.deepEqual(valori, attesi[chiave], chiave);
  const t = testi('inf-pixel');
  for (const [chiave, , valori] of DATI.rgb) {
    const y = conChiave('inf-pixel', chiave)[0].p.y;
    const scritti = t.filter((q) => Math.abs(q.p.y - y) < 0.5 && !q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
    assert.deepEqual(scritti, valori, `la riga ${chiave}`);
  }
  // RVB in francese, RGB nelle altre lingue.
  assert.deepEqual(LINGUE.map((l) => DICT[l]['inf.canaleG']), ['G', 'V', 'G', 'G']);
  const pixel = DATI.lato * DATI.lato;
  for (const lang of LINGUE) {
    dice('inf.contoPixel', `${DATI.lato} × ${DATI.lato} = ${intero(pixel, lang)}`, lang);
    dice('inf.contoNumeri', `${intero(pixel, lang)} × 3 = ${intero(pixel * 3, lang)}`, lang);
    dice('inf.treNumeri', '255', lang);
  }
});

test('9: ogni rombo ha due uscite, sì e no, e dall inizio si arriva sempre alla fine', () => {
  const uscite = {};
  for (const [da, a, etichetta] of FLUSSO.frecce) (uscite[da] ??= []).push([a, etichetta]);
  for (const [nodo, forma] of Object.entries(FLUSSO.forme)) {
    const u = uscite[nodo] ?? [];
    if (forma === 'rombo') assert.deepEqual(u.map(([, e]) => e).sort(), ['no', 'si'], `${nodo}: un rombo ha un sì e un no`);
    else if (nodo === 'fine') assert.equal(u.length, 0, 'dalla fine non si esce');
    else assert.equal(u.length, 1, `${nodo}: una freccia sola`);
  }
  // Raggiungibili: tutti dall inizio, e la fine da tutti (nessun vicolo cieco).
  const raggiunti = (da) => {
    const visti = new Set([da]);
    const coda = [da];
    while (coda.length) for (const [a] of uscite[coda.shift()] ?? []) if (!visti.has(a)) { visti.add(a); coda.push(a); }
    return visti;
  };
  assert.equal(raggiunti('inizio').size, Object.keys(FLUSSO.forme).length);
  for (const nodo of Object.keys(FLUSSO.forme)) assert.ok(raggiunti(nodo).has('fine'), `da ${nodo} si arriva alla fine`);
  // Il disegno ha le stesse forme del grafo.
  const p = prims('inf-diagramma');
  const grandi = (f) => p.filter((q) => f(q) && larghezza(q) >= 100).length;
  const conta = (forma) => Object.values(FLUSSO.forme).filter((f) => f === forma).length;
  assert.equal(grandi(eRombo), conta('rombo'));
  assert.equal(grandi(eParallelogramma), conta('parallelogramma'));
  assert.equal(p.filter((q) => q.t === 'ellisse' && q.rx >= 40).length, conta('ovale'));
  // Il registro dei confronti è quello calcolato.
  const { confronti, massimo } = I.massimoPassoPasso(DATI.numeriMassimo);
  for (const c of confronti) {
    const t = testi('inf-diagramma').find((q) => q.testo === `${c.numero} > ${c.prima}?`);
    assert.ok(t, `manca il confronto ${c.numero} > ${c.prima}`);
    assert.equal(t.chiave, c.piuGrande ? 'inf.si' : 'inf.no');
  }
  assert.equal(massimo, 8, 'il risultato della lezione');
  assert.equal(conTesto('inf-diagramma', '8').length, 1);
  for (const lang of LINGUE) dice('inf.leggiNumeri', DATI.numeriMassimo.join(', '), lang);
});

// Il diagramma si può eseguire: si parte da « inizio » e si seguono le frecce,
// come farebbe il computer. Un « no » che portasse alla fine troppo presto, o
// un « sì » che tornasse indietro, darebbe un massimo sbagliato.
test('9: il diagramma, eseguito seguendo le frecce, trova davvero il massimo', () => {
  const uscite = {};
  for (const [da, a, etichetta] of FLUSSO.frecce) (uscite[da] ??= []).push([a, etichetta]);
  const segui = (nodo, risposta) => uscite[nodo].find(([, e]) => e === risposta)[0];
  const esegui = (numeri) => {
    let nodo = 'inizio';
    let i = 0;
    let massimo;
    let scritto;
    for (let passi = 0; nodo !== 'fine'; passi++) {
      assert.ok(passi < 200, 'il diagramma non finisce');
      if (nodo === 'primo') { massimo = numeri[0]; i = 1; }
      if (nodo === 'aggiorna') { massimo = numeri[i]; i++; }
      if (nodo === 'scrivi') scritto = massimo;
      if (nodo === 'altro') { nodo = segui(nodo, i < numeri.length ? 'si' : 'no'); continue; }
      if (nodo === 'maggiore') {
        const si = numeri[i] > massimo;
        if (!si) i++;
        nodo = segui(nodo, si ? 'si' : 'no');
        continue;
      }
      nodo = uscite[nodo][0][0];
    }
    return scritto;
  };
  for (const l of [[3, 8, 5], [7], [1, 2, 3, 4], [9, 4, 9, 1], [-3, -1, -7], [5, 5, 2]]) {
    assert.equal(esegui(l), Math.max(...l), `il massimo di ${l.join(', ')}`);
  }
});

test('i rombi di tutti i diagrammi hanno esattamente due frecce in uscita', () => {
  let rombi = 0;
  for (const nome of NOMI) {
    const p = prims(nome);
    const linee = p.filter((q) => q.t === 'linea');
    for (const r of p.filter((q) => eRombo(q) && larghezza(q) >= 100)) {
      rombi++;
      // Le uscite partono dal vertice in basso o da quelli di lato, mai da quello in alto.
      const vertici = r.punti.slice(1);
      const uscite = linee.filter((l) => vertici.some((v) => Math.hypot(l.da.x - v.x, l.da.y - v.y) <= 1.5));
      assert.equal(uscite.length, 2, `${nome}: il rombo in (${r.punti[0].x}, ${r.punti[1].y}) ha ${uscite.length} uscite`);
    }
  }
  assert.equal(rombi, 4, 'i rombi delle lezioni 9, 11 e 12');
});

test('10: il conto del saldo e dei punti, e il vecchio valore barrato', () => {
  const { prima, aggiunta } = DATI.saldo;
  assert.equal(conTesto('inf-variabile', `${prima} + ${aggiunta} = ${prima + aggiunta}`).length, 1);
  assert.equal(conTesto('inf-variabile', String(prima + aggiunta)).length, 1, 'il valore nuovo nel contenitore');
  // Il vecchio valore barrato a metà altezza.
  const vecchio = conTesto('inf-variabile', String(prima)).find((q) => q.tinta === 'grigio');
  const barra = prims('inf-variabile').find((q) => q.t === 'linea' && q.tinta === 'rosso');
  assert.equal(barra.da.y, vecchio.p.y);
  const p = DATI.punti;
  for (const lang of LINGUE) {
    dice('inf.saldoIstruzione', `+ ${aggiunta}`, lang);
    dice('inf.puntiPrima', `= ${p.prima}`, lang);
    dice('inf.puntiIstruzione', `+ ${p.aggiunta}`, lang);
    dice('inf.puntiDopo', `= ${p.prima + p.aggiunta}`, lang);
    dice('inf.nonEquazione', 'x = x + 1', lang);
  }
});

test('11: il ramo preso è quello che dà la condizione, 25 > 30 è falso', () => {
  const { valore, soglia } = DATI.temperatura;
  assert.equal(valore > soglia, false);
  const g = grezze('inf-se-altrimenti');
  // I due rami: le frecce che scendono verso i risultati.
  const scendono = F.espandi(g).filter((q) => q.t === 'freccia' || (q.t === 'linea' && q.a.y > q.da.y + 20));
  const sinistra = scendono.find((q) => q.da.x < 190);
  const destra = scendono.find((q) => q.da.x > 190);
  assert.equal(sinistra.tinta, 'grigio', 'il ramo del sì non è preso');
  assert.equal(destra.tinta, 'verde', 'il ramo del no è preso');
  assert.ok(destra.spessore > sinistra.spessore);
  const p = prims('inf-se-altrimenti');
  const uscita = (chiave) => {
    const t = conChiave('inf-se-altrimenti', chiave)[0];
    return p.find((q) => eParallelogramma(q) && dentroPoligono(t.p, q.punti));
  };
  assert.ok(uscita('inf.fresco').riempi, '« Fresco » è scritto');
  assert.ok(!uscita('inf.caldo').riempi && uscita('inf.caldo').tratteggio, '« Caldo » resta vuoto e tratteggiato');
  assert.equal(conChiave('inf-se-altrimenti', 'inf.falso')[0].testo, `${valore} > ${soglia}`);
  const fresco = { it: 'Fresco', fr: 'Frais', de: 'Kühl', en: 'Cool' };
  const caldo = { it: 'Caldo', fr: 'Chaud', de: 'Heiss', en: 'Hot' };
  for (const lang of LINGUE) {
    dice('inf.temperaturaValore', `= ${valore}`, lang);
    dice('inf.temperaturaDomanda', `> ${soglia}`, lang);
    dice('inf.fresco', fresco[lang], lang);
    dice('inf.caldo', caldo[lang], lang);
  }
});

test('12: cinque battiti numerati, e passi che va da 0 a 4 come il ciclo eseguito', () => {
  const cerchi = prims('inf-cicli').filter((q) => q.t === 'cerchio' && q.r === 13).sort((a, b) => a.c.x - b.c.x);
  assert.equal(cerchi.length, DATI.battiti);
  cerchi.forEach((c, i) => {
    const t = testi('inf-cicli').find((q) => Math.abs(q.p.x - c.c.x) < 0.5 && Math.abs(q.p.y - c.c.y) < 0.5);
    assert.equal(t.testo, String(i + 1));
  });
  const giri = I.contaGiri(0, (p) => p < DATI.passiMassimi);
  assert.equal(conTesto('inf-cicli', Array.from({ length: giri + 1 }, (_, i) => i).join(' → ')).length, 1);
  assert.equal(giri, 4, 'quattro passi, come nella lezione');
  for (const lang of LINGUE) {
    dice('inf.ripetiCinque', String(DATI.battiti), lang);
    dice('inf.cinqueVolte', String(DATI.battiti), lang);
    dice('inf.passiDomanda', `< ${DATI.passiMassimi}`, lang);
    dice('inf.rispostaNo', `= ${DATI.passiMassimi}`, lang);
  }
});

test('13: « < 10 » stampa 9 numeri, « ≤ 10 » ne stampa 10, e la media sbagliata è la somma', () => {
  const p = prims('inf-errori');
  for (const [chiave, simbolo, attesi] of [['inf.minoreDi', '<', 9], ['inf.minoreUgualeDi', '≤', 10]]) {
    const y = conChiave('inf-errori', chiave)[0].p.y;
    const fatte = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde' && Math.abs((Math.min(...ys(q)) + Math.max(...ys(q))) / 2 - y) < 0.5);
    assert.equal(fatte.length, attesi, `${chiave}: caselle stampate`);
    const conto = testi('inf-errori').find((q) => Math.abs(q.p.y - y) < 0.5 && q.corpo === 12);
    assert.equal(Number(conto.testo), attesi);
    for (const lang of LINGUE) dice(chiave, `i ${simbolo} ${DATI.contaFino}`, lang);
  }
  const [a, b] = DATI.media;
  assert.equal(conTesto('inf-errori', `→ ${a + b}`).length, 1, 'l errore del programma: la somma');
  for (const lang of LINGUE) {
    dice('inf.mediaDi', String(a), lang);
    dice('inf.mediaDi', String(b), lang);
    dice('inf.atteso', String((a + b) / 2), lang);
    dice('inf.sbagliareUno', `1`, lang);
    dice('inf.sbagliareUno', String(DATI.contaFino), lang);
  }
});

test('14: gli indirizzi della rete di casa stanno nella stessa rete privata e sono tutti diversi', () => {
  const tutti = [DATI.ip.router, ...DATI.ip.dispositivi];
  for (const ip of tutti) {
    const o = ip.split('.').map(Number);
    assert.equal(o.length, 4);
    o.forEach((v) => assert.ok(Number.isInteger(v) && v >= 0 && v <= 255, ip));
    assert.deepEqual(o.slice(0, 2), [192, 168], `${ip}: rete privata di casa`);
  }
  assert.equal(new Set(tutti.map((ip) => ip.split('.').slice(0, 3).join('.'))).size, 1, 'la stessa rete');
  assert.equal(new Set(tutti).size, tutti.length, 'ognuno il suo numero');
  assert.ok(DATI.ip.dispositivi.includes('192.168.1.10'), 'l esempio della lezione');
  for (const ip of tutti) assert.equal(conTesto('inf-rete-casa', ip).length, 1, ip);
});

test('15: il web nasce nel 1989 al CERN, e l indirizzo è quello della lezione in ogni lingua', () => {
  for (const lang of LINGUE) {
    dice('inf.web1989', '1989', lang);
    dice('inf.web1989', 'CERN', lang);
  }
  assert.deepEqual(LINGUE.map((l) => DICT[l]['inf.urlNome']), ['esempio', 'exemple', 'beispiel', 'example']);
  assert.deepEqual(LINGUE.map((l) => DICT[l]['inf.urlPagina']), ['/pagina', '/page', '/seite', '/page']);
  // Il web è uno solo dei servizi, ed è quello messo in evidenza.
  const p = prims('inf-internet-web');
  const pieni = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde' && altezza(q) === 24);
  assert.equal(pieni.length, 1);
  const web = conChiave('inf-internet-web', 'inf.web')[0];
  assert.ok(dentroPoligono(web.p, pieni[0].punti), 'il servizio evidenziato è il web');
});

test('16: i pacchetti arrivano nell ordine che danno le loro strade, senza passare dalla strada interrotta', () => {
  const N = RETE.nodi;
  const chiave = (a, b) => [a, b].sort().join('-');
  const link = new Set(RETE.collegamenti.map(([a, b]) => chiave(a, b)));
  const rotto = chiave(...RETE.interrotto);
  assert.ok(link.has(rotto), 'la strada interrotta è un collegamento vero');
  const lungo = (a, b) => Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y);
  const resta = RETE.pacchetti.map((pk) => {
    const [a, b] = pk.tratto;
    assert.ok(link.has(chiave(a, b)), `pacchetto ${pk.numero}: sta su un collegamento`);
    assert.notEqual(chiave(a, b), rotto, `pacchetto ${pk.numero}: non sulla strada interrotta`);
    let s = lungo(a, b) / 2;
    let da = b;
    for (const n of pk.poi) {
      assert.ok(link.has(chiave(da, n)), `pacchetto ${pk.numero}: ${da} → ${n} non è collegato`);
      assert.notEqual(chiave(da, n), rotto, `pacchetto ${pk.numero}: passa dalla strada interrotta`);
      s += lungo(da, n);
      da = n;
    }
    assert.ok(da.startsWith('c'), `pacchetto ${pk.numero}: la strada finisce al client`);
    return [pk.numero, s];
  });
  const ordine = [...resta].sort((x, y) => x[1] - y[1]).map(([n]) => n);
  assert.deepEqual(ordine, DATI.arrivo, 'chi ha meno strada arriva prima');
  assert.notDeepEqual(DATI.arrivo, [...DATI.arrivo].sort((a, b) => a - b), 'arrivano davvero in disordine');
  // Il disegno: ogni pacchetto con il suo numero a metà del suo tratto.
  const t = testi('inf-pacchetti');
  for (const pk of RETE.pacchetti) {
    const [a, b] = pk.tratto;
    const c = { x: (N[a].x + N[b].x) / 2, y: (N[a].y + N[b].y) / 2 };
    assert.ok(t.some((q) => q.testo === String(pk.numero) && Math.abs(q.p.x - c.x) < 0.5 && Math.abs(q.p.y - c.y) < 0.5), `pacchetto ${pk.numero}`);
  }
  const tratteggiate = prims('inf-pacchetti').filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso');
  assert.equal(tratteggiate.length, 1, 'una sola strada interrotta, rossa e tratteggiata');
  const file = (y) => t.filter((q) => Math.abs(q.p.y - y) < 0.5 && !q.chiave).sort((a, b) => a.p.x - b.p.x).map((q) => Number(q.testo));
  assert.deepEqual(file(202), DATI.arrivo);
  assert.deepEqual(file(232), [1, 2, 3, 4]);
});

test('17: i tempi scritti nelle quattro lingue sono quelli del conto', () => {
  const { simboli, alSecondo, lunghezze } = DATI.password;
  const ANNO = 365.25 * 24 * 3600;
  const unita = {
    it: [[/milioni di anni/, 1e6 * ANNO], [/anni/, ANNO], [/ore/, 3600]],
    fr: [[/millions d’années/, 1e6 * ANNO], [/ans/, ANNO], [/heures/, 3600]],
    de: [[/Millionen Jahre/, 1e6 * ANNO], [/Jahre/, ANNO], [/Stunden/, 3600]],
    en: [[/million years/, 1e6 * ANNO], [/years/, ANNO], [/hours/, 3600]],
  };
  for (const n of lunghezze) {
    const vero = I.secondiPerProvarle(n, simboli, alSecondo);
    for (const lang of LINGUE) {
      const t = DICT[lang][`inf.tempo${n}`];
      const numero = Number(t.match(/\d+/)[0]);
      const [, quanto] = unita[lang].find(([re]) => re.test(t));
      const scritto = numero * quanto;
      assert.ok(Math.abs(scritto - vero) / vero < 0.05, `${n} lettere (${lang}): « ${t} » invece di ${(vero / quanto).toFixed(1)}`);
    }
  }
  // Ogni lettera in più moltiplica per 26.
  assert.equal(I.secondiPerProvarle(9, 26, 1e7) / I.secondiPerProvarle(8, 26, 1e7), 26);
  // Le righe di quadratini sono lunghe quanto le password, e dentro ci sono lettere minuscole.
  const t = testi('inf-password');
  for (const n of lunghezze) {
    const y = conTesto('inf-password', String(n))[0].p.y;
    const lettere = t.filter((q) => Math.abs(q.p.y - y) < 0.5 && q.corpo === 8).map((q) => q.testo);
    assert.equal(lettere.length, n, `${n} lettere`);
    assert.ok(lettere.every((c) => /^[a-z]$/.test(c)));
  }
  const milioni = { it: '10 milioni', fr: '10 millions', de: '10 Millionen', en: '10 million' };
  for (const lang of LINGUE) {
    dice('inf.alSecondo', milioni[lang], lang);
    dice('inf.per26', String(simboli), lang);
  }
  assert.equal(alSecondo, 10 * 1e6);
});

test('17: le password sono quelle delle lezioni, e la frase lunga conta le sue lettere', () => {
  assert.deepEqual(LINGUE.map((l) => DICT[l]['inf.pwDebole']), ['Giulia2011!', 'Julie2011!', 'Julia2011!', 'Julia2011!']);
  assert.deepEqual(LINGUE.map((l) => DICT[l]['inf.pwForte']), ['ilgattoverdemangiatretorte', 'lechatvertmangetroisgâteaux', 'diegrünekatzeisstdreitorten', 'thegreencateatsthreecakes']);
  for (const lang of LINGUE) {
    const frase = DICT[lang]['inf.pwForte'];
    assert.ok([...frase].length >= 12, 'almeno una dozzina di caratteri, come dice la lezione');
    assert.equal(Number(DICT[lang]['inf.forte2'].match(/\d+/)[0]), [...frase].length, `${lang}: le lettere della frase`);
  }
});

test('18: il cronometro segna la durata della corsa, e solo il flash serve alla torcia', () => {
  const p = prims('inf-impronta');
  const spicchio = p.find((q) => q.t === 'poly' && q.riempi === 'pienoRosso' && q.punti.length > 6);
  const [c, primo] = spicchio.punti;
  const ultimo = spicchio.punti[spicchio.punti.length - 1];
  const angolo = (q) => ((Math.atan2(q.x - c.x, c.y - q.y) * 180) / Math.PI + 360) % 360;
  assert.equal(Math.round(angolo(primo)), 0, 'lo spicchio parte dalle 12');
  assert.equal(Math.round(angolo(ultimo)), DATI.corsa.durata * 6, `${DATI.corsa.durata} minuti`);
  // Lo spicchio gira in senso orario: gli angoli crescono.
  const angoli = spicchio.punti.slice(1).map(angolo);
  for (let i = 1; i < angoli.length; i++) assert.ok(angoli[i] > angoli[i - 1] || angoli[i - 1] > 350);
  const lancetta = p.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.da.x === c.x && q.da.y === c.y);
  assert.ok(Math.hypot(lancetta.a.x - ultimo.x, lancetta.a.y - ultimo.y) < 0.5, 'la lancetta sta sull ultimo minuto');
  const permessi = ['inf.permFlash', 'inf.permContatti', 'inf.permPosizione'].map((k) => conChiave('inf-impronta', k)[0]);
  assert.deepEqual(permessi.map((q) => q.tinta), ['verde', 'rosso', 'rosso']);
});

test('3: il JPEG letto come testo comincia davvero con « ÿØÿà », e i file sono quelli della lezione', () => {
  assert.equal(Buffer.from([0xff, 0xd8, 0xff, 0xe0]).toString('latin1'), 'ÿØÿà');
  assert.ok(conTesto('inf-sistema-operativo', 'ÿØÿà JFIF').length === 1);
  const base = { it: 'foto', fr: 'photo', de: 'foto', en: 'photo' };
  for (const lang of LINGUE) {
    assert.equal(DICT[lang]['inf.fotoJpg'], `${base[lang]}.jpg`);
    assert.equal(DICT[lang]['inf.fotoTxt'], `${base[lang]}.txt`);
  }
});

// ---------------------------------------------------------------------------
// Le regole di impaginazione, in tutte e quattro le lingue
// ---------------------------------------------------------------------------

test('nessuna scritta sta sul bianco fisso, che nel tema scuro la farebbe sparire', () => {
  const guai = [];
  let misurate = 0;
  for (const nome of NOMI) {
    const p = prims(nome);
    p.forEach((t, i) => {
      if (t.t !== 'testo' || !((t.testo && t.testo.length) || t.chiave)) return;
      misurate++;
      // L'ultima forma piena disegnata prima, sotto il centro della scritta.
      let sotto = null;
      for (let j = i - 1; j >= 0; j--) {
        const s = p[j];
        if (!s.riempi) continue;
        const dentro = s.t === 'cerchio' ? Math.hypot(t.p.x - s.c.x, t.p.y - s.c.y) < s.r
          : s.t === 'ellisse' ? ((t.p.x - s.c.x) / s.rx) ** 2 + ((t.p.y - s.c.y) / s.ry) ** 2 < 1
            : s.t === 'poly' && s.chiusa !== false && s.punti.length >= 3 ? dentroPoligono(t.p, s.punti) : false;
        if (dentro) { sotto = s; break; }
      }
      if (sotto && sotto.riempi === 'chiaro') guai.push(`${nome}: « ${t.testo || t.chiave} » sta sul bianco fisso`);
    });
  }
  assert.ok(misurate > 300, `troppo poche scritte: ${misurate}`);
  assert.deepEqual(guai, [], 'scritte sul bianco fisso');
});

test('nessuna scritta di informatica si accavalla a un altra, in nessuna delle quattro lingue', () => {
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

test('le scritte stanno dentro i loro riquadri, cerchi e forme, in tutte le lingue', () => {
  const guai = [];
  let misurate = 0;
  for (const nome of NOMI) {
    const p = prims(nome);
    const scatole = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && q.chiusa !== false && altezza(q) >= 10 && altezza(q) <= 80 && !eRombo(q) && !eParallelogramma(q) && (q.riempi || q.bordo));
    const rombi = p.filter((q) => eRombo(q));
    const paralleli = p.filter((q) => eParallelogramma(q));
    const cerchi = p.filter((q) => q.t === 'cerchio' && q.riempi && q.r >= 6);
    const ovali = p.filter((q) => q.t === 'ellisse' && q.rx >= 15);
    for (const t of p.filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave))) {
      const h = t.corpo ?? 12;
      const misura = (lang) => {
        const w = scritta(t, lang).length * h * 0.55;
        const a = t.ancora === 'fine' ? t.p.x - w : t.ancora === 'mezzo' ? t.p.x - w / 2 : t.p.x;
        return [a, a + w];
      };
      for (const b of scatole) {
        const x0 = Math.min(...xs(b));
        const x1 = Math.max(...xs(b));
        if (t.p.x < x0 || t.p.x > x1 || t.p.y < Math.min(...ys(b)) || t.p.y > Math.max(...ys(b))) continue;
        misurate++;
        for (const lang of LINGUE) {
          const [a, z] = misura(lang);
          if (a < x0 + 2 || z > x1 - 2) guai.push(`${nome} (${lang}): « ${scritta(t, lang)} » esce dal suo riquadro`);
        }
      }
      // Nel rombo la scritta deve stare dentro la larghezza che il rombo ha
      // all'altezza della scritta; nel parallelogramma dentro i lati obliqui.
      for (const r of rombi) {
        if (!dentroPoligono(t.p, r.punti)) continue;
        misurate++;
        const cx = r.punti[0].x;
        const mezza = (r.punti[1].x - cx) * (1 - (Math.abs(t.p.y - r.punti[1].y) + h * 0.45) / (r.punti[1].y - r.punti[0].y));
        for (const lang of LINGUE) {
          const [a, z] = misura(lang);
          if (a < cx - mezza + 2 || z > cx + mezza - 2) guai.push(`${nome} (${lang}): « ${scritta(t, lang)} » esce dal rombo`);
        }
      }
      for (const r of paralleli) {
        if (!dentroPoligono(t.p, r.punti)) continue;
        misurate++;
        const sx = Math.max(r.punti[0].x, r.punti[3].x);
        const dx = Math.min(r.punti[1].x, r.punti[2].x);
        for (const lang of LINGUE) {
          const [a, z] = misura(lang);
          if (a < sx || z > dx) guai.push(`${nome} (${lang}): « ${scritta(t, lang)} » esce dal parallelogramma`);
        }
      }
      for (const c of [...cerchi, ...ovali]) {
        const rx = c.r ?? c.rx;
        const ry = c.r ?? c.ry;
        if (((t.p.x - c.c.x) / rx) ** 2 + ((t.p.y - c.c.y) / ry) ** 2 > 1) continue;
        misurate++;
        const dy = Math.abs(t.p.y - c.c.y) + h * 0.45;
        const corda = 2 * rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) - 2;
        for (const lang of LINGUE) {
          const w = scritta(t, lang).length * h * 0.55;
          if (w > corda) guai.push(`${nome} (${lang}): « ${scritta(t, lang)} » esce dal cerchio`);
        }
      }
    }
  }
  assert.ok(misurate > 100, `troppo poche scritte misurate: ${misurate}`);
  assert.deepEqual(guai, [], 'scritte fuori dalla loro forma');
});

test('i simboli dei diagrammi hanno i loro colori in tutte le figure', () => {
  // I colori sono scritti qui, non letti dagli attrezzi: un test che li
  // leggesse da COLORI_FORME controllerebbe il disegno con se stesso.
  assert.deepEqual(I.COLORI_FORME, {
    ovale: ['pienoVerde', 'verde'], parallelogramma: ['pienoOcra', 'ocra'], rettangolo: ['pieno', 'blu'], rombo: ['pienoViola', 'viola'],
  });
  const bordi = Object.values(I.COLORI_FORME).map(([, b]) => b);
  assert.equal(new Set(bordi).size, 4, 'quattro simboli, quattro colori diversi: il colore ripete la forma');
  const ocra = 'ocra';
  const viola = 'viola';
  let contati = 0;
  for (const nome of NOMI) {
    for (const q of prims(nome)) {
      if (eRombo(q)) { contati++; assert.equal(q.bordo, viola, `${nome}: un rombo non viola`); }
      if (eParallelogramma(q) && !q.tratteggio) { contati++; assert.equal(q.bordo, ocra, `${nome}: un parallelogramma non ocra`); }
    }
  }
  assert.ok(contati >= 9, `troppo pochi simboli: ${contati}`);
});

test('tutte le venti figure di informatica esistono, con la didascalia nelle quattro lingue', () => {
  const attese = [
    'inf-computer', 'inf-bit-byte', 'inf-sistema-operativo', 'inf-algoritmo', 'inf-binario', 'inf-divisioni',
    'inf-ascii', 'inf-pixel', 'inf-diagramma', 'inf-variabile', 'inf-se-altrimenti', 'inf-cicli', 'inf-errori',
    'inf-rete-casa', 'inf-internet-web', 'inf-pacchetti', 'inf-password', 'inf-impronta', 'inf-fonti', 'inf-ia',
  ];
  assert.deepEqual([...NOMI].sort(), [...attese].sort());
  for (const nome of attese) {
    const f = F.figura(nome);
    assert.ok(f.didascaliaChiave, `${nome}: manca la didascalia`);
    for (const lang of LINGUE) assert.ok((DICT[lang][f.didascaliaChiave] ?? '').length > 40, `${nome}: didascalia corta o mancante in ${lang}`);
    for (const q of F.espandi(f.prims)) {
      if (q.t === 'testo' && q.chiave) for (const lang of LINGUE) assert.ok(DICT[lang][q.chiave], `${nome}: ${q.chiave} manca in ${lang}`);
    }
  }
  // Le parole dell'informatica: apostrofo tipografico, niente ß, niente spazi in più.
  for (const lang of LINGUE) {
    for (const [k, v] of Object.entries(DICT[lang])) {
      if (!k.startsWith('inf.')) continue;
      assert.ok(!v.includes("'"), `${k} (${lang}): apostrofo dritto`);
      assert.ok(!v.includes('ß'), `${k} (${lang}): ß`);
      assert.equal(v, v.trim(), `${k} (${lang}): spazi ai bordi`);
      assert.ok(!/ {2}/.test(v), `${k} (${lang}): spazi doppi`);
    }
  }
});
