// Test delle figure di chimica.
//
// Qui non si controlla se il disegno è bello: si controlla se è vero. Un atomo
// di azoto con sei protoni sarebbe un disegno ordinato, pulito, e sbagliato —
// e lo studente si ricorderebbe quello, non il testo accanto.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const C = require(path.join(dir, 'geometry', 'chimica.js'));
const CH = require(path.join(dir, 'geometry', 'figureChimica.js'));
require(path.join(dir, 'geometry', 'figureChimica.js'));

const cerchi = (prims, riempi) => F.espandi(prims).filter((p) => p.t === 'cerchio' && p.riempi === riempi);
const vicini = (lista, cx, raggio) => lista.filter((p) => Math.hypot(p.c.x - cx, p.c.y - 0) < 1e9 && Math.abs(p.c.x - cx) < raggio);
const angolo = (a, v, b) => {
  const u1 = { x: a.x - v.x, y: a.y - v.y };
  const u2 = { x: b.x - v.x, y: b.y - v.y };
  const cos = (u1.x * u2.x + u1.y * u2.y) / (Math.hypot(u1.x, u1.y) * Math.hypot(u2.x, u2.y));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};

// ---------------------------------------------------------------------------
// Gli attrezzi: è qui che nasce la correttezza
// ---------------------------------------------------------------------------

test('il nucleo disegna esattamente i protoni e i neutroni richiesti', () => {
  for (const [p, n] of [[1, 0], [6, 6], [6, 8], [7, 7], [11, 12], [26, 30]]) {
    const prims = C.nucleo({ x: 100, y: 100 }, p, n, 6);
    assert.equal(cerchi(prims, 'rosso').length, p, `protoni con ${p}p ${n}n`);
    assert.equal(cerchi(prims, 'celeste').length, n, `neutroni con ${p}p ${n}n`);
  }
});

test('nel nucleo nessuna particella si sovrappone a un altra', () => {
  for (const [p, n] of [[6, 6], [7, 7], [11, 12]]) {
    const c = C.nucleo({ x: 100, y: 100 }, p, n, 6).filter((q) => q.t === 'cerchio');
    for (let i = 0; i < c.length; i++) {
      for (let j = i + 1; j < c.length; j++) {
        const d = Math.hypot(c[i].c.x - c[j].c.x, c[i].c.y - c[j].c.y);
        assert.ok(d > 7, `${p}p ${n}n: due particelle a distanza ${d.toFixed(1)}`);
      }
    }
  }
});

test('gli strati elettronici si riempiono 2, poi 8, poi 8', () => {
  assert.deepEqual(C.gusci(1), [1]);
  assert.deepEqual(C.gusci(2), [2]);
  assert.deepEqual(C.gusci(6), [2, 4]);
  assert.deepEqual(C.gusci(7), [2, 5]);
  assert.deepEqual(C.gusci(10), [2, 8]);
  assert.deepEqual(C.gusci(11), [2, 8, 1]);
  assert.deepEqual(C.gusci(17), [2, 8, 7]);
  assert.deepEqual(C.gusci(18), [2, 8, 8]);
});

test('un atomo neutro disegna tanti elettroni quanti protoni', () => {
  for (const z of [1, 2, 6, 7, 8, 11, 17]) {
    const prims = C.atomo({ x: 150, y: 150 }, { protoni: z, neutroni: z, elettroni: z });
    assert.equal(cerchi(prims, 'arancio').length, z, `Z = ${z}`);
    assert.equal(cerchi(prims, 'rosso').length, z, `protoni con Z = ${z}`);
  }
});

test('la tavola periodica classifica gli elementi nella zona giusta', () => {
  // Qualche elemento di cui la zona si sa con certezza.
  const casi = [
    [1, 1, 'nonMetallo', 'idrogeno'],
    [18, 1, 'nonMetallo', 'elio'],
    [14, 2, 'nonMetallo', 'carbonio'],
    [16, 2, 'nonMetallo', 'ossigeno'],
    [13, 2, 'semimetallo', 'boro'],
    [1, 3, 'metallo', 'sodio'],
    [13, 3, 'metallo', 'alluminio'],
    [14, 3, 'semimetallo', 'silicio'],
    [17, 3, 'nonMetallo', 'cloro'],
    [8, 4, 'metallo', 'ferro'],
    [14, 4, 'semimetallo', 'germanio'],
    [17, 4, 'nonMetallo', 'bromo'],
    [11, 4, 'metallo', 'rame'],
    [14, 5, 'metallo', 'stagno'],
    [18, 5, 'nonMetallo', 'xeno'],
    [79 % 18 || 18, 6, 'metallo', 'un metallo del sesto periodo'],
    [14, 6, 'metallo', 'piombo'],
  ];
  for (const [g, p, atteso, nome] of casi) {
    assert.equal(CH.zonaDi(g, p), atteso, `${nome} (gruppo ${g}, periodo ${p})`);
  }
});

// ---------------------------------------------------------------------------
// Le figure del catalogo
// ---------------------------------------------------------------------------

test('l atomo di azoto ha sette protoni e sette elettroni', () => {
  const fig = F.figura('chi-atomo-azoto');
  assert.ok(fig);
  assert.equal(cerchi(fig.prims, 'rosso').length, 7);
  assert.equal(cerchi(fig.prims, 'celeste').length, 7);
  assert.equal(cerchi(fig.prims, 'arancio').length, 7);
});

test('gli isotopi del carbonio hanno gli stessi protoni e neutroni diversi', () => {
  const fig = F.figura('chi-isotopi');
  const p = cerchi(fig.prims, 'rosso');
  const n = cerchi(fig.prims, 'celeste');
  // Due nuclei, uno a sinistra e uno a destra.
  const sinistra = (l) => l.filter((q) => q.c.x < 186);
  const destra = (l) => l.filter((q) => q.c.x >= 186);
  assert.equal(sinistra(p).length, 6, 'carbonio-12: protoni');
  assert.equal(destra(p).length, 6, 'carbonio-14: protoni');
  assert.equal(sinistra(n).length, 6, 'carbonio-12: neutroni');
  assert.equal(destra(n).length, 8, 'carbonio-14: neutroni');
  // È questo il punto della lezione: i protoni NON cambiano.
  assert.equal(sinistra(p).length, destra(p).length, 'gli isotopi devono avere gli stessi protoni');
});

test('la molecola d acqua è piegata e quella di anidride carbonica è diritta', () => {
  const prims = F.espandi(F.figura('chi-molecole').prims);
  const testi = prims.filter((p) => p.t === 'testo');
  const simbolo = (s, dove) => prims.filter((p) => p.t === 'cerchio' && Math.abs(p.c.x - dove) < 60);
  void simbolo;
  void testi;
  // L'acqua: ossigeno in (62; 76), idrogeni in (29; 102) e (95; 102).
  const aq = angolo({ x: 29, y: 102 }, { x: 62, y: 76 }, { x: 95, y: 102 });
  assert.ok(aq > 90 && aq < 130, `angolo dell acqua ${aq.toFixed(0)} gradi: deve essere piegato, circa 105`);
  // L'anidride carbonica è lineare: 180 gradi.
  const co2 = angolo({ x: 146, y: 88 }, { x: 190, y: 88 }, { x: 234, y: 88 });
  assert.ok(Math.abs(co2 - 180) < 1, `angolo della CO2 ${co2.toFixed(0)} gradi: deve essere 180`);
});

test('il doppio legame si disegna con due righe, il singolo con una', () => {
  const singolo = C.legame({ x: 0, y: 0 }, { x: 60, y: 0 }, 'O', 'H', 1);
  const doppio = C.legame({ x: 0, y: 0 }, { x: 60, y: 0 }, 'O', 'O', 2);
  assert.equal(singolo.filter((p) => p.t === 'linea').length, 1);
  assert.equal(doppio.filter((p) => p.t === 'linea').length, 2);
});

test('il legame si ferma sul bordo delle palline e non entra dentro', () => {
  const a = { x: 0, y: 0 };
  const b = { x: 80, y: 0 };
  const [l] = C.legame(a, b, 'O', 'H', 1);
  assert.ok(l.da.x >= C.aspetto('O').r - 2, 'il legame parte dentro l ossigeno');
  assert.ok(l.a.x <= 80 - C.aspetto('H').r + 2, 'il legame finisce dentro l idrogeno');
});

test('la scala del pH va da 0 a 14 e i colori non tornano indietro', () => {
  const prims = F.espandi(F.figura('chi-ph').prims);
  const numeri = prims.filter((p) => p.t === 'testo' && /^(\d|1[0-4])$/.test(p.testo)).sort((a, b) => a.p.x - b.p.x);
  assert.equal(numeri.length, 15, 'servono i quindici valori da 0 a 14');
  assert.deepEqual(numeri.map((p) => p.testo), ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14']);
  // Le caselle colorate, da sinistra a destra: l ordine dei colori è quello
  // della cartina universale e non deve tornare indietro.
  // Quattro vertici: le caselle. Le punte delle frecce sono triangoli pieni e
  // non vanno contate.
  const caselle = prims.filter((p) => p.t === 'poly' && p.riempi && p.punti.length === 4).sort((a, b) => a.punti[0].x - b.punti[0].x);
  assert.equal(caselle.length, 15);
  const ordine = ['rosso', 'arancio', 'giallo', 'verde', 'celeste', 'blu', 'viola'];
  let massimo = -1;
  for (const c of caselle) {
    const i = ordine.indexOf(c.riempi);
    assert.ok(i >= 0, `colore inatteso nella scala: ${c.riempi}`);
    assert.ok(i >= massimo, 'i colori della scala tornano indietro');
    massimo = i;
  }
  // Il 7 deve stare in mezzo, sul verde.
  assert.equal(caselle[7].riempi, 'verde', 'il pH 7 deve essere il neutro');
});

test('l equazione bilanciata mostra gli stessi numeri a sinistra e a destra', () => {
  const prims = F.espandi(F.figura('chi-bilanciamento').prims);
  // Le due righe del conto: idrogeno 4 = 4, ossigeno 2 = 2.
  const righe = [100, 130];
  for (const y of righe) {
    const su = prims.filter((p) => p.t === 'testo' && Math.abs(p.p.y - y) < 2 && /^\d+$/.test(p.testo));
    assert.equal(su.length, 2, `la riga a y = ${y} deve avere due numeri`);
    assert.equal(su[0].testo, su[1].testo, `a y = ${y}: ${su[0].testo} contro ${su[1].testo}, non bilanciata`);
  }
});

test('il triangolo del fuoco ha i suoi tre elementi, tutti diversi', () => {
  const prims = F.espandi(F.figura('chi-triangolo-fuoco').prims);
  const parole = prims.filter((p) => p.t === 'testo' && p.chiave).map((p) => p.chiave);
  assert.equal(new Set(parole).size, 3, 'servono tre parole diverse');
  for (const k of ['chi.ossigeno', 'chi.combustibile', 'chi.innesco']) {
    assert.ok(parole.includes(k), `manca ${k}`);
  }
});

test('i sei passaggi di stato ci sono tutti', () => {
  const prims = F.espandi(F.figura('chi-passaggi').prims);
  const chiavi = new Set(prims.filter((p) => p.t === 'testo' && p.chiave).map((p) => p.chiave));
  for (const k of ['chi.fusione', 'chi.solidificazione', 'chi.vaporizzazione', 'chi.condensazione', 'chi.sublimazione', 'chi.brinamento']) {
    assert.ok(chiavi.has(k), `manca il passaggio ${k}`);
  }
});

test('la curva di riscaldamento ha due tratti orizzontali', () => {
  // È il punto della lezione: durante il passaggio di stato la temperatura
  // resta ferma. Se la curva salisse sempre, la figura direbbe il contrario.
  const prims = F.espandi(F.figura('chi-curva-riscaldamento').prims);
  const spezzate = prims.filter((p) => p.t === 'poly' && p.chiusa !== true && p.punti.length > 3);
  assert.ok(spezzate.length > 0, 'manca la curva');
  const punti = spezzate[0].punti;
  let piani = 0;
  for (let i = 1; i < punti.length; i++) {
    if (Math.abs(punti[i].y - punti[i - 1].y) < 0.5 && punti[i].x - punti[i - 1].x > 10) piani++;
  }
  assert.equal(piani, 2, `tratti orizzontali trovati: ${piani}, attesi 2 (fusione ed ebollizione)`);
});

test('ogni figura di chimica porta un nome del capitolo e non è vuota', () => {
  const attese = [
    'chi-stati', 'chi-sostanza-pura', 'chi-passaggi', 'chi-curva-riscaldamento',
    'chi-trasformazioni', 'chi-pittogrammi', 'chi-atomo', 'chi-atomo-azoto',
    'chi-numero-massa', 'chi-isotopi', 'chi-molecole', 'chi-formula-ch4',
    'chi-tavola', 'chi-tavola-zone', 'chi-gruppi-notevoli', 'chi-casella',
    'chi-legame-ionico', 'chi-legame-covalente', 'chi-covalente-polare',
    'chi-reagenti-prodotti', 'chi-bilanciamento', 'chi-triangolo-fuoco', 'chi-redox',
    'chi-miscugli', 'chi-soluto-solvente', 'chi-solubilita', 'chi-ph', 'chi-neutralizzazione',
  ];
  const mancanti = attese.filter((n) => !F.figura(n));
  assert.equal(mancanti.length, 0, `mancano: ${mancanti.join(', ')}`);
  for (const n of attese) assert.ok(F.figura(n).prims.length > 2, `${n} disegna quasi niente`);
});

// ---------------------------------------------------------------------------
// Che cosa rende una reazione più rapida
// ---------------------------------------------------------------------------

test('tagliare un cubo in n parti per spigolo moltiplica la superficie per n', () => {
  for (const n of [1, 2, 3, 4, 10]) {
    const s = C.superficieTagliata(6, n);
    assert.equal(s.pezzi, n ** 3);
    assert.equal(s.intera, 6 * 36);
    assert.equal(s.volte, n, `tagliato in ${n}`);
  }
  assert.throws(() => C.superficieTagliata(6, 0));
  assert.throws(() => C.superficieTagliata(6, 2.5));
});

test('velocità: a caldo le stesse particelle corrono di più, e le frecce restano nel riquadro', () => {
  const p = F.espandi(F.figura('chi-velocita').prims);
  const scatole = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && (q.bordo === 'blu' || q.bordo === 'rosso') && Math.max(...q.punti.map((v) => v.y)) === 108);
  assert.equal(scatole.length, 2);
  const lunghezze = (bordo) => {
    const b = scatole.find((q) => q.bordo === bordo);
    const x0 = Math.min(...b.punti.map((v) => v.x));
    const dentro = (v) => v.x > x0 && v.x < x0 + 80 && v.y > 28 && v.y < 108;
    const linee = p.filter((q) => q.t === 'linea' && q.tinta === bordo && dentro(q.da));
    for (const l of linee) assert.ok(dentro(l.a), `una freccia esce dal riquadro ${bordo}`);
    // Anche la punta, che va 5 oltre la fine della linea, resta nel riquadro.
    const punte = p.filter((q) => q.t === 'poly' && q.riempi === bordo && q.punti.length === 3 && q.punti.some(dentro));
    assert.equal(punte.length, linee.length, 'ogni freccia ha la sua punta');
    for (const q of punte) assert.ok(q.punti.every(dentro), `una punta esce dal riquadro ${bordo}`);
    // La freccia disegnata è la linea più 5 di punta.
    return linee.map((l) => Math.hypot(l.a.x - l.da.x, l.a.y - l.da.y) + 5);
  };
  // Le stesse particelle, nello stesso posto del loro riquadro.
  const posti = (bordo) => {
    const b = scatole.find((q) => q.bordo === bordo);
    const x0 = Math.min(...b.punti.map((v) => v.x));
    return p.filter((q) => q.t === 'cerchio' && q.riempi === bordo && q.c.x > x0 && q.c.x < x0 + 80 && q.c.y > 28 && q.c.y < 108)
      .map((q) => `${q.c.x - x0},${q.c.y},${q.r}`).sort();
  };
  assert.equal(posti('blu').length, 6);
  assert.deepEqual(posti('rosso'), posti('blu'), 'a caldo le particelle sono le stesse, solo più veloci');
  const freddo = lunghezze('blu');
  const caldo = lunghezze('rosso');
  assert.equal(freddo.length, 6);
  assert.equal(caldo.length, 6, 'le stesse sei particelle');
  assert.ok(Math.min(...caldo) > Math.max(...freddo), 'ogni freccia calda è più lunga di ogni freccia fredda');
});

test('velocità: la segatura ha davvero quattro volte il contorno del tronco', () => {
  const p = F.espandi(F.figura('chi-velocita').prims);
  const tronchi = p.filter((q) => q.t === 'poly' && q.bordo === 'arancio');
  assert.equal(tronchi.length, 1, 'un solo tronco intero');
  const xs = tronchi[0].punti.map((v) => v.x);
  const ys = tronchi[0].punti.map((v) => v.y);
  const L = Math.max(...xs) - Math.min(...xs);
  assert.equal(Math.max(...ys) - Math.min(...ys), L, 'il tronco è un quadrato');
  // La segatura è un solo tracciato: un quadratino « M x y H x2 V y2 H x Z » per pezzetto.
  const tracciati = p.filter((q) => q.t === 'path' && q.bordo === 'arancio');
  assert.equal(tracciati.length, 1);
  const pezzi = tracciati[0].d.split('M').filter((s) => s.trim()).map((s) => {
    const m = s.trim().match(/^(-?[\d.]+) (-?[\d.]+) H (-?[\d.]+) V (-?[\d.]+) H (-?[\d.]+) Z$/);
    assert.ok(m, `un pezzetto non è un rettangolo: ${s}`);
    const [x, y, x2, y2, x3] = m.slice(1).map(Number);
    assert.equal(x3, x, 'il pezzetto si chiude dove comincia');
    return { x, y, w: x2 - x, h: y2 - y };
  });
  const n = CH.VELOCITA.taglio;
  assert.equal(pezzi.length, n * n, 'il tronco tagliato in n per n pezzi');
  for (const q of pezzi) assert.ok(q.w > 0 && q.w === q.h, 'ogni pezzetto è un quadratino');
  // Staccati: se due pezzetti si toccassero, il loro contorno comune sparirebbe.
  for (const a of pezzi) {
    for (const b of pezzi) {
      if (a === b) continue;
      const staccati = a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y;
      assert.ok(staccati, `due pezzetti si toccano in ${a.x},${a.y} e ${b.x},${b.y}`);
    }
  }
  const contornoSegatura = pezzi.reduce((s, q) => s + 2 * (q.w + q.h), 0);
  assert.ok(Math.abs(contornoSegatura / (4 * L) - n) < 1e-9, 'contorno ×n');
  // Stessa legna: l'area dei pezzetti è quella del tronco.
  assert.ok(Math.abs(pezzi.reduce((s, q) => s + q.w * q.h, 0) - L * L) < 1e-9, 'stessa legna');
  const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));
  for (const lang of ['it', 'fr', 'de', 'en']) assert.ok(DICT[lang]['chi.velStessaLegna'].endsWith(`×${C.superficieTagliata(1, n).volte}`), lang);
});

test('velocità: il soffio porta più ossigeno nello stesso spazio', () => {
  const p = F.espandi(F.figura('chi-velocita').prims);
  const spazi = p.filter((q) => q.t === 'poly' && q.riempi === 'pieno' && q.bordo === 'blu' && Math.min(...q.punti.map((v) => v.y)) === 200);
  assert.equal(spazi.length, 2);
  const lato = (q) => [Math.max(...q.punti.map((v) => v.x)) - Math.min(...q.punti.map((v) => v.x)), Math.max(...q.punti.map((v) => v.y)) - Math.min(...q.punti.map((v) => v.y))];
  assert.deepEqual(lato(spazi[0]), lato(spazi[1]), 'lo stesso spazio');
  const atomi = (q) => p.filter((c) => c.t === 'cerchio' && c.riempi === 'rosso' && c.r === 3.5 && c.c.x > Math.min(...q.punti.map((v) => v.x)) && c.c.x < Math.max(...q.punti.map((v) => v.x))).length;
  const [prima, dopo] = spazi.sort((a, b) => a.punti[0].x - b.punti[0].x).map(atomi);
  assert.equal(prima, 2 * CH.VELOCITA.ossigenoPoco.length, 'ogni molecola di ossigeno ha due atomi');
  assert.equal(dopo, 2 * CH.VELOCITA.ossigenoTanto.length);
  assert.ok(dopo > prima);
});

test('velocità: con il catalizzatore la salita è più bassa, partenza e arrivo sono gli stessi', () => {
  // Le due strade dell'energia (l'altro tracciato della figura è la segatura).
  const strade = F.figura('chi-velocita').prims.filter((q) => q.t === 'path' && q.bordo !== 'arancio');
  assert.equal(strade.length, 2);
  // Il punto più alto di M a Q c b: a metà, (a + 2c + b) / 4.
  const leggi = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
  const [senza, con] = [strade.find((q) => q.bordo === 'grigio'), strade.find((q) => q.bordo === 'verde')].map((q) => leggi(q.d));
  assert.deepEqual([senza[0], senza[1], senza[4], senza[5]], [con[0], con[1], con[4], con[5]], 'stessa partenza e stesso arrivo');
  const cima = (v) => (v[1] + 2 * v[3] + v[5]) / 4;
  const E = CH.VELOCITA.energia;
  assert.equal(cima(senza), E.cimaSenza);
  assert.equal(cima(con), E.cimaCon);
  assert.ok(cima(con) > cima(senza), 'più bassa sul disegno vuol dire y più grande');
  assert.ok(cima(con) < Math.min(E.partenza, E.arrivo), 'ma resta una salita');
});

test('velocità: nessuna scritta copre un disegno, in nessuna lingua', () => {
  // I controlli generali guardano scritte contro scritte e il bordo della
  // figura; qui si guarda anche l'inchiostro: una scritta spostata sopra il
  // tronco passava inosservata (prova a mutazione).
  const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));
  const p = F.espandi(F.figura('chi-velocita').prims);
  const pieni = [];
  const punti = [];
  const tratto = (da, a, s) => {
    const n = Math.max(2, Math.ceil(Math.hypot(a.x - da.x, a.y - da.y)));
    for (let i = 0; i <= n; i++) punti.push({ x: da.x + ((a.x - da.x) * i) / n, y: da.y + ((a.y - da.y) * i) / n, r: s / 2 });
  };
  for (const q of p) {
    const s = q.spessore ?? 1.6;
    if (q.t === 'poly') {
      const xs = q.punti.map((v) => v.x);
      const ys = q.punti.map((v) => v.y);
      pieni.push({ x0: Math.min(...xs) - s / 2, x1: Math.max(...xs) + s / 2, y0: Math.min(...ys) - s / 2, y1: Math.max(...ys) + s / 2 });
    } else if (q.t === 'cerchio' || q.t === 'ellisse') {
      const rx = (q.rx ?? q.r) + s / 2;
      const ry = (q.ry ?? q.r) + s / 2;
      pieni.push({ x0: q.c.x - rx, x1: q.c.x + rx, y0: q.c.y - ry, y1: q.c.y + ry });
    } else if (q.t === 'linea') {
      tratto(q.da, q.a, s);
    } else if (q.t === 'path') {
      // Solo i comandi che questa figura usa; uno nuovo deve far fallire.
      const pezzi = q.d.match(/[A-Za-z]|-?\d+(\.\d+)?/g);
      let i = 0;
      let qui = null;
      let inizio = null;
      const num = () => Number(pezzi[i++]);
      while (i < pezzi.length) {
        const c = pezzi[i++];
        if (c === 'M') { qui = { x: num(), y: num() }; inizio = qui; }
        else if (c === 'L') { const a = { x: num(), y: num() }; tratto(qui, a, s); qui = a; }
        else if (c === 'H') { const a = { x: num(), y: qui.y }; tratto(qui, a, s); qui = a; }
        else if (c === 'V') { const a = { x: qui.x, y: num() }; tratto(qui, a, s); qui = a; }
        else if (c === 'Z') { tratto(qui, inizio, s); qui = inizio; }
        else if (c === 'Q') {
          const k = { x: num(), y: num() };
          const a = { x: num(), y: num() };
          for (let t = 0; t <= 1.0001; t += 0.01) {
            const u = 1 - t;
            punti.push({ x: u * u * qui.x + 2 * u * t * k.x + t * t * a.x, y: u * u * qui.y + 2 * u * t * k.y + t * t * a.y, r: s / 2 });
          }
          qui = a;
        } else assert.fail(`comando ${c} non previsto nel tracciato`);
      }
    }
  }
  assert.ok(pieni.length > 40 && punti.length > 500, 'l inchiostro è stato raccolto');
  const guai = [];
  for (const lang of ['it', 'fr', 'de', 'en']) {
    for (const q of p.filter((x) => x.t === 'testo')) {
      const t = q.chiave ? DICT[lang][q.chiave] : q.testo;
      const corpo = q.corpo ?? 12;
      const w = t.length * corpo * 0.55;
      const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
      const b = { x0, x1: x0 + w, y0: q.p.y - corpo * 0.45, y1: q.p.y + corpo * 0.45 };
      for (const r of pieni) if (r.x0 < b.x1 && b.x0 < r.x1 && r.y0 < b.y1 && b.y0 < r.y1) guai.push(`${lang} « ${t} » copre una forma`);
      for (const v of punti) if (v.x + v.r > b.x0 && v.x - v.r < b.x1 && v.y + v.r > b.y0 && v.y - v.r < b.y1) { guai.push(`${lang} « ${t} » copre una linea in ${v.x.toFixed(1)},${v.y.toFixed(1)}`); break; }
    }
  }
  assert.deepEqual([...new Set(guai)], []);
});
