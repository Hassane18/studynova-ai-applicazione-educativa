// I controlli degli elementi e delle loro figure.
//
// Una tavola periodica sbagliata insegna il falso con l'autorità di un poster
// appeso in ogni aula: il ferro nel gruppo sbagliato, la massa del cobalto
// data al nichel, un gas nobile colorato da metallo, un nome che in tedesco
// non corrisponde al simbolo. Qui si controllano quattro cose.
// Primo: i dati (elementi.ts) contro le fonti, cioè le masse della CIAAW 2024,
// le categorie e gli stati di PubChem, e i semimetalli della figura che c'era
// già (chi-tavola-zone). Secondo: il posto nella tavola calcolato dal numero
// atomico. Terzo: ogni figura disegna quello che i dati dicono, letto sul
// disegno con mezzi del test (le caselle si ricavano dalle coordinate, i
// colori dai tracciati). Quarto: le parole delle quattro lingue e le scritte,
// che non devono toccarsi né toccare un contorno in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const E = require(path.join(dir, 'geometry', 'elementi.js'));
const FE = require(path.join(dir, 'geometry', 'figureElementi.js'));
const FC = require(path.join(dir, 'geometry', 'figureChimica.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { ELEMENTI, CATEGORIE, ASPETTO_CATEGORIA } = E;
const NOMI = F.nomiFigure().filter((n) => n.startsWith('chi-el-') || n.startsWith('es-chi-el-'));
const prims = (nome) => F.espandi(F.figura(nome).prims);
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const LINGUE = ['it', 'fr', 'de', 'en'];
const per = (simbolo) => E.elemento(simbolo);
const insieme = (cat) => ELEMENTI.filter((e) => e.categoria === cat).map((e) => e.simbolo).sort().join(' ');
const ordina = (s) => s.split(' ').sort().join(' ');

// I rettangoli di un tracciato « M x y H x2 V y2 H x Z », e i segmenti della
// griglia « M x y H x2 » e « M x y V y2 ».
const rettangoli = (d) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)V(-?[\d.]+)H(-?[\d.]+)Z/g)].map((m) => ({ x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4] }));
const orizzontali = (d) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)(?=M|$)/g)].map((m) => ({ y: +m[2], da: Math.min(+m[1], +m[3]), a: Math.max(+m[1], +m[3]) }));
const verticali = (d) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)V(-?[\d.]+)(?=M|$)/g)].map((m) => ({ x: +m[1], da: Math.min(+m[2], +m[3]), a: Math.max(+m[2], +m[3]) }));
const dentro = (p, r) => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1;

// ---------------------------------------------------------------------------
// 1. I dati
// ---------------------------------------------------------------------------

test('ci sono 118 elementi, in ordine di numero atomico, con simboli tutti diversi', () => {
  assert.equal(ELEMENTI.length, 118);
  ELEMENTI.forEach((e, i) => assert.equal(e.z, i + 1));
  assert.equal(new Set(ELEMENTI.map((e) => e.simbolo)).size, 118);
  for (const e of ELEMENTI) assert.match(e.simbolo, /^[A-Z][a-z]?$/, e.simbolo);
  assert.equal(E.elemento(26).simbolo, 'Fe');
  assert.equal(E.elemento('Og').z, 118);
  assert.throws(() => E.elemento('Xx'));
  assert.throws(() => E.elemento(119));
});

test('le masse sono quelle della CIAAW 2024, e fra parentesi solo per gli elementi senza massa standard', () => {
  // Alcuni valori scritti a mano dalla fonte, compreso uno cambiato nel 2024.
  const fonte = { H: '1.0080', He: '4.0026', Li: '6.94', C: '12.011', O: '15.999', Na: '22.990', Cl: '35.45', Ar: '39.95', Fe: '55.845', Zr: '91.222', Ag: '107.87', I: '126.90', Au: '196.97', Pb: '207.2', U: '238.03', Tc: '[97]', Po: '[209]', Lr: '[266]', Og: '[294]' };
  for (const [s, m] of Object.entries(fonte)) assert.equal(per(s).massa, m, s);
  // Senza massa standard: il tecnezio, il promezio, dal polonio all'attinio, e
  // tutti dal nettunio in su. Torio, protoattinio e uranio una massa standard
  // ce l'hanno, perché in natura hanno una composizione isotopica costante.
  const radioattivi = ELEMENTI.filter((e) => e.massa.startsWith('[')).map((e) => e.z);
  const attesi = [43, 61, 84, 85, 86, 87, 88, 89, ...Array.from({ length: 26 }, (_, i) => 93 + i)];
  assert.deepEqual(radioattivi, attesi);
  for (const e of ELEMENTI) assert.match(e.massa, /^(\d+\.\d+|\[\d+\])$/, `${e.simbolo}: ${e.massa}`);
});

test('la massa cresce con Z, salvo le inversioni note', () => {
  // Argon e potassio, cobalto e nichel, tellurio e iodio sono le inversioni
  // famose (Mendeleev le mise lo stesso in quest'ordine, per le proprietà).
  // Fra i radioattivi si confrontano numeri di massa di isotopi, non medie.
  const m = (e) => Number(e.massa.replace(/[[\]]/g, ''));
  const inversioni = [];
  for (let i = 1; i < 118; i++) if (m(ELEMENTI[i]) < m(ELEMENTI[i - 1])) inversioni.push(`${ELEMENTI[i - 1].simbolo}>${ELEMENTI[i].simbolo}`);
  assert.deepEqual(inversioni, ['Ar>K', 'Co>Ni', 'Te>I', 'Th>Pa', 'U>Np', 'Pu>Am', 'Db>Sg']);
});

test('le categorie sono quelle di PubChem, con i semimetalli della figura chi-tavola-zone', () => {
  assert.equal(ordina('B Si Ge As Sb Te Po'), insieme('semimetallo'));
  assert.equal(ordina('H C N O P S Se'), insieme('nonMetallo'));
  assert.equal(ordina('F Cl Br I At Ts'), insieme('alogeno'));
  assert.equal(ordina('He Ne Ar Kr Xe Rn Og'), insieme('gasNobile'));
  assert.equal(ordina('Li Na K Rb Cs Fr'), insieme('alcalino'));
  assert.equal(ordina('Be Mg Ca Sr Ba Ra'), insieme('alcalinoTerroso'));
  assert.equal(ordina('Al Ga In Sn Tl Pb Bi Nh Fl Mc Lv'), insieme('altroMetallo'));
  const conta = Object.fromEntries(CATEGORIE.map((c) => [c, ELEMENTI.filter((e) => e.categoria === c).length]));
  assert.deepEqual(conta, { alcalino: 6, alcalinoTerroso: 6, transizione: 38, altroMetallo: 11, lantanide: 15, attinide: 15, semimetallo: 7, nonMetallo: 7, alogeno: 6, gasNobile: 7 });
  // Ogni categoria sta dove deve stare nella tavola.
  for (const e of ELEMENTI) {
    const { gruppo, riga, periodo } = E.posizione(e.z);
    if (riga === 8) assert.equal(e.categoria, 'lantanide', e.simbolo);
    if (riga === 9) assert.equal(e.categoria, 'attinide', e.simbolo);
    if (gruppo !== null && gruppo >= 3 && gruppo <= 12) assert.equal(e.categoria, 'transizione', e.simbolo);
    if (gruppo === 1 && periodo > 1) assert.equal(e.categoria, 'alcalino', e.simbolo);
    if (gruppo === 2) assert.equal(e.categoria, 'alcalinoTerroso', e.simbolo);
  }
});

test('le zone delle categorie concordano con la figura delle tre zone che c era già', () => {
  // La figura chi-tavola-zone colora metalli, non metalli e semimetalli con
  // zonaDi(gruppo, periodo). Le nuove categorie non devono contraddirla. Gli
  // alogeni non hanno una zona sola: lì l'astato è un semimetallo e il
  // tennesso, che nessuno ha mai visto in quantità, cade fra i metalli.
  const alogeni = { F: 'nonMetallo', Cl: 'nonMetallo', Br: 'nonMetallo', I: 'nonMetallo', At: 'semimetallo', Ts: 'metallo' };
  for (const e of ELEMENTI) {
    const { gruppo, periodo } = E.posizione(e.z);
    const zona = FC.zonaDi(gruppo ?? 3, periodo);
    const attesa = E.zonaDiCategoria(e.categoria) ?? alogeni[e.simbolo];
    assert.equal(zona, attesa, `${e.simbolo}: la figura delle zone dice ${zona}`);
  }
});

test('lo stato a 25 °C: undici gas, due liquidi, e « ignoto » dove nessuno ne ha mai visto un pezzo', () => {
  const con = (st) => ELEMENTI.filter((e) => e.stato === st).map((e) => e.simbolo).sort().join(' ');
  assert.equal(con('gas'), ordina('H He N O F Ne Cl Ar Kr Xe Rn'));
  assert.equal(con('liquido'), ordina('Br Hg'));
  const ignoti = ELEMENTI.filter((e) => e.stato === 'ignoto').map((e) => e.z);
  assert.deepEqual(ignoti, [85, 87, ...Array.from({ length: 19 }, (_, i) => 100 + i)]);
  assert.equal(ELEMENTI.filter((e) => e.stato === 'solido').length, 118 - 11 - 2 - 21);
});

// ---------------------------------------------------------------------------
// 2. Il posto nella tavola
// ---------------------------------------------------------------------------

test('il posto nella tavola si calcola dal numero atomico, come nel disegno della IUPAC', () => {
  const casi = {
    H: [1, 1, 1, 1], He: [1, 18, 1, 18], Li: [2, 1, 2, 1], B: [2, 13, 2, 13], Ne: [2, 18, 2, 18], Na: [3, 1, 3, 1],
    Al: [3, 13, 3, 13], K: [4, 1, 4, 1], Sc: [4, 3, 4, 3], Fe: [4, 8, 4, 8], Zn: [4, 12, 4, 12], Ga: [4, 13, 4, 13],
    Kr: [4, 18, 4, 18], Ag: [5, 11, 5, 11], Cs: [6, 1, 6, 1], Ba: [6, 2, 6, 2], Hf: [6, 4, 6, 4], Au: [6, 11, 6, 11],
    Rn: [6, 18, 6, 18], Fr: [7, 1, 7, 1], Rf: [7, 4, 7, 4], Og: [7, 18, 7, 18],
    La: [6, null, 8, 3], Lu: [6, null, 8, 17], Ac: [7, null, 9, 3], U: [7, null, 9, 6], Lr: [7, null, 9, 17],
  };
  for (const [s, [periodo, gruppo, riga, colonna]] of Object.entries(casi)) {
    assert.deepEqual(E.posizione(per(s).z), { periodo, gruppo, riga, colonna }, s);
  }
  // Le lunghezze dei periodi: 2, 8, 8, 18, 18, 32, 32.
  const lunghezze = [1, 2, 3, 4, 5, 6, 7].map((p) => ELEMENTI.filter((e) => E.posizione(e.z).periodo === p).length);
  assert.deepEqual(lunghezze, [2, 8, 8, 18, 18, 32, 32]);
  // Nessuna casella è occupata due volte, e i due rimandi del gruppo 3 sono vuoti.
  const posti = ELEMENTI.map((e) => { const p = E.posizione(e.z); return `${p.riga}:${p.colonna}`; });
  assert.equal(new Set(posti).size, 118);
  assert.ok(!posti.includes('6:3') && !posti.includes('7:3'));
  for (const z of [0, 119, 1.5, -3]) assert.throws(() => E.posizione(z));
});

// ---------------------------------------------------------------------------
// 3. Le parole delle quattro lingue
// ---------------------------------------------------------------------------

test('ogni elemento ha un nome in ogni lingua, tutti diversi, uguali a quelli delle lezioni', () => {
  for (const lang of LINGUE) {
    const nomi = ELEMENTI.map((e) => DICT[lang][E.chiaveNome(e.simbolo)]);
    for (const [i, n] of nomi.entries()) assert.ok(n && n.trim() === n, `${lang} ${ELEMENTI[i].simbolo}`);
    assert.equal(new Set(nomi).size, 118, `${lang}: due elementi con lo stesso nome`);
  }
  const fissi = {
    O: ['ossigeno', 'oxygène', 'Sauerstoff', 'oxygen'],
    Na: ['sodio', 'sodium', 'Natrium', 'sodium'],
    K: ['potassio', 'potassium', 'Kalium', 'potassium'],
    Si: ['silicio', 'silicium', 'Silizium', 'silicon'],
    S: ['zolfo', 'soufre', 'Schwefel', 'sulphur'],
    I: ['iodio', 'iode', 'Iod', 'iodine'],
    W: ['tungsteno', 'tungstène', 'Wolfram', 'tungsten'],
    Hg: ['mercurio', 'mercure', 'Quecksilber', 'mercury'],
    Ts: ['tennesso', 'tennesse', 'Tenness', 'tennessine'],
  };
  for (const [s, nomi] of Object.entries(fissi)) LINGUE.forEach((l, i) => assert.equal(DICT[l][E.chiaveNome(s)], nomi[i], `${l} ${s}`));
  // Gli stessi nomi delle chiavi che le figure di chimica usavano già.
  for (const [vecchia, s] of [['chi.sodio', 'Na'], ['chi.ossigeno', 'O'], ['chi.azoto', 'N']]) {
    for (const l of LINGUE) assert.equal(DICT[l][E.chiaveNome(s)].toLowerCase(), DICT[l][vecchia].toLowerCase(), `${l} ${s}`);
  }
});

test('la massa nel dizionario è quella dei dati, con la virgola in italiano e in francese', () => {
  for (const e of ELEMENTI) {
    for (const l of LINGUE) assert.equal(DICT[l][E.chiaveMassa(e.simbolo)], E.massaScritta(e.massa, l), `${l} ${e.simbolo}`);
  }
  assert.equal(DICT.it['chi.massa.Fe'], '55,845');
  assert.equal(DICT.fr['chi.massa.Fe'], '55,845');
  assert.equal(DICT.de['chi.massa.Fe'], '55.845');
  assert.equal(DICT.en['chi.massa.Fe'], '55.845');
  assert.equal(DICT.it['chi.massa.Po'], '[209]');
  for (const c of CATEGORIE) for (const l of LINGUE) assert.ok(DICT[l][E.chiaveCategoria(c)], `${l} ${c}`);
});

// ---------------------------------------------------------------------------
// 4. Le figure
// ---------------------------------------------------------------------------

// Le caselle di una figura fatta di blocchi: per ogni scritta, la casella in
// cui cade il suo centro, ricavata dalle coordinate e dalla griglia.
function casellaDi(q, g) {
  return { riga: Math.floor((q.p.y - g.y0) / g.lato) + 1, colonna: Math.floor((q.p.x - g.x0) / g.lato) + 1 };
}

// Il colore sotto un punto, letto dai rettangoli pieni dei tracciati.
function coloreSotto(p, nome) {
  const colori = prims(nome).filter((q) => q.t === 'path' && q.riempi).flatMap((q) => rettangoli(q.d).map((r) => ({ ...r, riempi: q.riempi })));
  const sotto = colori.filter((r) => dentro(p, r));
  return sotto.length === 1 ? sotto[0].riempi : sotto.map((r) => r.riempi).join('+') || 'niente';
}

test('la tavola grande mette ogni elemento nella sua casella, del colore della sua categoria', () => {
  const g = FE.GRIGLIA;
  const simboli = testi('chi-el-tavola').filter((q) => /^[A-Z][a-z]?$/.test(q.testo));
  assert.equal(simboli.length, 88);
  const visti = new Set();
  for (const q of simboli) {
    const e = per(q.testo);
    const { riga, colonna } = casellaDi(q, g);
    const pos = E.posizione(e.z);
    assert.deepEqual({ riga, colonna }, { riga: pos.riga, colonna: pos.colonna }, `${e.simbolo} è nella casella sbagliata`);
    assert.equal(coloreSotto(q.p, 'chi-el-tavola'), ASPETTO_CATEGORIA[e.categoria].riempi, `${e.simbolo} è sul colore sbagliato`);
    assert.equal(q.tinta, ASPETTO_CATEGORIA[e.categoria].testo, `${e.simbolo} è scritto con l'inchiostro sbagliato`);
    visti.add(e.z);
  }
  assert.equal(visti.size, 88);
  // I rimandi alle due righe in basso, nel gruppo 3 dei periodi 6 e 7.
  for (const [testo, riga, cat] of [['57–71', 6, 'lantanide'], ['89–103', 7, 'attinide']]) {
    const q = testi('chi-el-tavola').find((x) => x.testo === testo);
    assert.ok(q, testo);
    assert.deepEqual(casellaDi(q, g), { riga, colonna: 3 });
    assert.equal(coloreSotto(q.p, 'chi-el-tavola'), ASPETTO_CATEGORIA[cat].riempi);
  }
  // I numeri dei gruppi sopra la prima casella di ogni colonna, quelli dei periodi a sinistra.
  const numeri = testi('chi-el-tavola').filter((q) => /^\d+$/.test(q.testo));
  for (let gr = 1; gr <= 18; gr++) {
    const q = numeri.find((x) => x.testo === String(gr) && x.tinta === 'blu');
    assert.ok(q, `manca il gruppo ${gr}`);
    assert.equal(casellaDi(q, g).colonna, gr);
    // Subito sopra la prima casella piena della colonna, calcolata dai dati e
    // non con la funzione del disegno: se la funzione sbaglia, qui si vede.
    const prima = Math.min(...ELEMENTI.map((e) => E.posizione(e.z)).filter((p) => p.colonna === gr && p.riga <= 7).map((p) => p.riga));
    assert.equal(casellaDi(q, g).riga, prima - 1, `il numero del gruppo ${gr} non sta sopra la sua prima casella`);
  }
  for (let p = 1; p <= 7; p++) {
    const q = numeri.find((x) => x.testo === String(p) && x.tinta === 'verde');
    assert.ok(q, `manca il periodo ${p}`);
    assert.equal(casellaDi(q, g).riga, p);
    assert.ok(q.p.x < g.x0);
  }
});

test('ogni casella della tavola ha i suoi quattro bordi nella griglia', () => {
  for (const [nome, g, righe] of [['chi-el-tavola', FE.GRIGLIA, [1, 7]], ['chi-el-tavola-f', { ...FE.GRIGLIA, y0: 10 - 7 * FE.GRIGLIA.lato }, [8, 9]]]) {
    const griglia = prims(nome).find((q) => q.t === 'path' && !q.riempi && q.bordo);
    const oriz = orizzontali(griglia.d);
    const vert = verticali(griglia.d);
    const caselle = ELEMENTI.map((e) => E.posizione(e.z)).filter((p) => p.riga >= righe[0] && p.riga <= righe[1]);
    if (nome === 'chi-el-tavola') caselle.push({ riga: 6, colonna: 3 }, { riga: 7, colonna: 3 });
    for (const c of caselle) {
      const a = FE.angoloCasella(c.riga, c.colonna, g);
      const b = FE.angoloCasella(c.riga + 1, c.colonna + 1, g);
      const h = (y) => oriz.some((s) => s.y === y && s.da <= a.x && s.a >= b.x);
      const v = (x) => vert.some((s) => s.x === x && s.da <= a.y && s.a >= b.y);
      assert.ok(h(a.y) && h(b.y) && v(a.x) && v(b.x), `${nome}: alla casella ${c.riga}:${c.colonna} manca un bordo`);
    }
  }
});

test('le due righe in basso hanno i lantanidi e gli attinidi in ordine, e la legenda ha le dieci categorie', () => {
  const g = { ...FE.GRIGLIA, y0: 10 - 7 * FE.GRIGLIA.lato };
  const simboli = testi('chi-el-tavola-f').filter((q) => /^[A-Z][a-z]?$/.test(q.testo));
  assert.equal(simboli.length, 30);
  for (const q of simboli) {
    const e = per(q.testo);
    const pos = E.posizione(e.z);
    assert.deepEqual(casellaDi(q, g), { riga: pos.riga, colonna: pos.colonna }, e.simbolo);
    assert.equal(coloreSotto(q.p, 'chi-el-tavola-f'), ASPETTO_CATEGORIA[e.categoria].riempi, e.simbolo);
  }
  const riga8 = simboli.filter((q) => casellaDi(q, g).riga === 8).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  assert.deepEqual(riga8, ELEMENTI.filter((e) => e.z >= 57 && e.z <= 71).map((e) => e.simbolo));
  const riga9 = simboli.filter((q) => casellaDi(q, g).riga === 9).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  assert.deepEqual(riga9, ELEMENTI.filter((e) => e.z >= 89 && e.z <= 103).map((e) => e.simbolo));
  // Il nome di ogni riga sta alla sua altezza, a sinistra della prima casella.
  for (const [cat, riga] of [['lantanide', 8], ['attinide', 9]]) {
    const q = testi('chi-el-tavola-f').find((x) => x.chiave === E.chiaveCategoria(cat) && x.ancora === 'fine');
    assert.ok(q, cat);
    assert.equal(casellaDi(q, g).riga, riga, cat);
    assert.ok(q.p.x < FE.angoloCasella(riga, 3, g).x, cat);
  }
  // La legenda: un quadratino del colore giusto accanto a ogni nome di categoria.
  const p = prims('chi-el-tavola-f');
  const quadratini = p.filter((q) => q.t === 'poly' && q.punti.length === 4);
  assert.equal(quadratini.length, 10);
  CATEGORIE.forEach((c, i) => {
    const q = quadratini[i];
    assert.equal(q.riempi, ASPETTO_CATEGORIA[c].riempi, c);
    const voce = p.find((t) => t.t === 'testo' && t.chiave === E.chiaveCategoria(c) && t.ancora === 'inizio');
    assert.ok(voce, c);
    assert.ok(Math.abs(voce.p.y - (q.punti[0].y + q.punti[2].y) / 2) < 0.6, `${c}: la scritta non è accanto al suo colore`);
    assert.ok(voce.p.x > q.punti[1].x && voce.p.x - q.punti[1].x < 10, c);
  });
});

// Le schede di una striscia: per ogni riquadro, le scritte che stanno dentro.
function schede(nome) {
  const p = prims(nome);
  return p.filter((q) => q.t === 'poly' && q.punti.length === 4 && q.bordo === 'base').map((q) => {
    const r = { x0: q.punti[0].x, y0: q.punti[0].y, x1: q.punti[2].x, y1: q.punti[2].y };
    const scritte = p.filter((t) => t.t === 'testo' && dentro(t.p, r));
    return { riempi: q.riempi, scritte, r };
  });
}

test('le famiglie coprono i 118 elementi una volta sola', () => {
  const tutti = Object.values(FE.FAMIGLIE).flatMap((f) => [...f.zs]).sort((a, b) => a - b);
  assert.deepEqual(tutti, Array.from({ length: 118 }, (_, i) => i + 1));
  // Le famiglie di gruppo sono colonne intere della tavola.
  for (const [nome, gruppo] of [['chi-el-gruppo-boro', 13], ['chi-el-gruppo-carbonio', 14], ['chi-el-gruppo-azoto', 15], ['chi-el-gruppo-ossigeno', 16], ['chi-el-alogeni', 17], ['chi-el-gas-nobili', 18], ['chi-el-alcalino-terrosi', 2], ['chi-el-alcalini', 1]]) {
    const attesi = ELEMENTI.filter((e) => E.posizione(e.z).gruppo === gruppo).map((e) => e.z);
    assert.deepEqual([...FE.FAMIGLIE[nome].zs], attesi, nome);
  }
});

test('ogni scheda di una famiglia dice numero atomico, simbolo, nome e massa giusti', () => {
  for (const [nome, f] of Object.entries(FE.FAMIGLIE)) {
    const s = schede(nome);
    assert.equal(s.length, f.zs.length, nome);
    s.forEach((sc, i) => {
      const e = E.elemento(f.zs[i]);
      const a = ASPETTO_CATEGORIA[e.categoria];
      assert.equal(sc.riempi, a.riempi, `${nome} ${e.simbolo}: colore`);
      const t = (x) => sc.scritte.find(x);
      assert.ok(t((q) => q.testo === String(e.z) && q.ancora === 'inizio'), `${nome} ${e.simbolo}: numero atomico`);
      assert.ok(t((q) => q.testo === e.simbolo && q.peso === 'forte'), `${nome} ${e.simbolo}: simbolo`);
      assert.ok(t((q) => q.chiave === E.chiaveNome(e.simbolo)), `${nome} ${e.simbolo}: nome`);
      assert.ok(t((q) => q.chiave === E.chiaveMassa(e.simbolo)), `${nome} ${e.simbolo}: massa`);
      assert.equal(sc.scritte.length, 4, `${nome} ${e.simbolo}: scritte in più`);
      // Sui colori pieni si scrive in nero fisso, sui riempimenti chiari con l'inchiostro del tema.
      for (const q of sc.scritte) assert.ok([a.testo, a.secondo].includes(q.tinta), `${nome} ${e.simbolo}: inchiostro ${q.tinta}`);
    });
  }
});

test('la tavolina di ogni famiglia colora di blu proprio le sue caselle', () => {
  for (const [nome, f] of Object.entries(FE.FAMIGLIE)) {
    const p = prims(nome);
    const blu = p.find((q) => q.t === 'path' && q.riempi === 'blu');
    const neutre = p.find((q) => q.t === 'path' && q.riempi === 'sfondo');
    const rb = rettangoli(blu.d);
    const rn = rettangoli(neutre.d);
    assert.equal(rb.length, f.zs.length, nome);
    assert.equal(rb.length + rn.length, 120, nome);
    // Si rifà la tavolina con i numeri atomici e si confrontano gli angoli.
    const x0 = Math.min(...rn.map((r) => r.x0), ...rb.map((r) => r.x0));
    const y0 = Math.min(...rn.map((r) => r.y0), ...rb.map((r) => r.y0));
    const atteso = f.zs.map((z) => { const q = E.posizione(z); return `${x0 + (q.colonna - 1) * 7}:${y0 + (q.riga - 1) * 7 + (q.riga > 7 ? 4 : 0)}`; }).sort();
    assert.deepEqual(rb.map((r) => `${r.x0}:${r.y0}`).sort(), atteso, nome);
  }
});

test('negli esercizi una scheda nasconde simbolo e nome, e lascia numero atomico e massa', () => {
  for (const [nome, z] of Object.entries(FE.NASCOSTI)) {
    const f = FE.FAMIGLIE[nome];
    assert.ok(f.zs.includes(z), nome);
    const s = schede(`es-${nome}`);
    const i = f.zs.indexOf(z);
    const e = E.elemento(z);
    const nascosta = s[i].scritte;
    assert.ok(nascosta.find((q) => q.testo === '?'), nome);
    assert.ok(!nascosta.find((q) => q.testo === e.simbolo || q.chiave === E.chiaveNome(e.simbolo)), `${nome}: la risposta si legge`);
    assert.ok(nascosta.find((q) => q.testo === String(z)) && nascosta.find((q) => q.chiave === E.chiaveMassa(e.simbolo)), nome);
    // In tutta la figura il simbolo nascosto non compare da nessuna parte.
    assert.ok(!testi(`es-${nome}`).some((q) => q.testo === e.simbolo), nome);
    s.forEach((sc, j) => { if (j !== i) assert.ok(sc.scritte.find((q) => q.testo === E.elemento(f.zs[j]).simbolo), `${nome}: manca ${E.elemento(f.zs[j]).simbolo}`); });
  }
});

test('« dove sta? »: la casella rossa è proprio quella dell elemento', () => {
  const g = { lato: 15, x0: 30, y0: 26 };
  for (const s of FE.DOVE) {
    const p = prims(`es-chi-el-dove-${s}`);
    const rosse = rettangoli(p.find((q) => q.t === 'path' && q.riempi === 'rosso').d);
    assert.equal(rosse.length, 1, s);
    const pos = E.posizione(per(s).z);
    const a = FE.angoloCasella(pos.riga, pos.colonna, g);
    assert.deepEqual({ x: rosse[0].x0, y: rosse[0].y0 }, a, s);
    // Nessun simbolo: si riconosce dal gruppo e dal periodo, scritti ai bordi.
    assert.ok(!p.some((q) => q.t === 'testo' && /^[A-Z][a-z]?$/.test(q.testo)), s);
    for (let n = 1; n <= 18; n++) assert.ok(p.some((q) => q.t === 'testo' && q.testo === String(n) && q.tinta === 'blu'), `${s}: gruppo ${n}`);
    for (let n = 1; n <= 7; n++) assert.ok(p.some((q) => q.t === 'testo' && q.testo === String(n) && q.tinta === 'verde'), `${s}: periodo ${n}`);
  }
});

test('la casella spiegata è quella del ferro, e il polonio ha la massa fra parentesi', () => {
  const t = testi('chi-el-casella');
  for (const x of ['26', 'Fe', '84', 'Po']) assert.ok(t.some((q) => q.testo === x), x);
  for (const k of ['chi.el.Fe', 'chi.massa.Fe', 'chi.el.Po', 'chi.massa.Po', 'chi.numeroAtomico', 'chi.simbolo', 'chi.nome', 'chi.el.massaAtomica', 'chi.el.parentesiA', 'chi.el.parentesiB']) {
    assert.ok(t.some((q) => q.chiave === k), k);
  }
  // Ogni freccia arriva alla riga della scritta che nomina, dentro la casella.
  const p = prims('chi-el-casella');
  const linee = p.filter((q) => q.t === 'linea');
  for (const [chiave, cosa] of [['chi.numeroAtomico', '26'], ['chi.simbolo', 'Fe']]) {
    const etichetta = t.find((q) => q.chiave === chiave);
    const bersaglio = t.find((q) => q.testo === cosa);
    const freccia = linee.find((l) => Math.abs(l.da.y - etichetta.p.y) < 0.5 && Math.abs(l.a.y - etichetta.p.y) < 0.5);
    assert.ok(freccia, chiave);
    assert.ok(Math.abs(freccia.a.y - bersaglio.p.y) < 1, `${chiave}: la freccia non arriva all'altezza di ${cosa}`);
  }
  for (const chiave of ['chi.nome', 'chi.el.massaAtomica']) {
    const etichetta = t.find((q) => q.chiave === chiave);
    const bersaglio = t.find((q) => q.chiave === (chiave === 'chi.nome' ? 'chi.el.Fe' : 'chi.massa.Fe'));
    const freccia = linee.find((l) => Math.abs(l.da.y - etichetta.p.y) < 0.5);
    assert.ok(freccia && Math.abs(freccia.a.y - bersaglio.p.y) < 1, chiave);
  }
});

// ---------------------------------------------------------------------------
// 5. Le scritte, in tutte e quattro le lingue
// ---------------------------------------------------------------------------

test('nessuna scritta degli elementi si sovrappone a un altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta degli elementi tocca un contorno, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('sui colori pieni si scrive solo in nero fisso, che si legge in tutti e due i temi', () => {
  // Il controllo comune segnala ogni scritta su un colore pieno; qui sono
  // volute (gli alogeni, i gas nobili, i lantanidi e gli attinidi hanno caselle
  // di colore pieno), ma solo con l'inchiostro che non cambia con il tema.
  const senzaNero = (nome) => prims(nome).filter((q) => !(q.t === 'testo' && q.tinta === 'inchiostro'));
  assert.deepEqual(A.scritteSuPieni(NOMI, senzaNero, scritta), []);
  const pieni = new Set(['rosa', 'arancio', 'giallo', 'celeste']);
  for (const nome of NOMI) {
    for (const sc of schede(nome).filter((x) => pieni.has(x.riempi))) {
      for (const q of sc.scritte) assert.equal(q.tinta, 'inchiostro', `${nome}: ${scritta(q)}`);
    }
  }
});
