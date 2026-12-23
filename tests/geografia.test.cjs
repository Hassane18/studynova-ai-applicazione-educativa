// I controlli delle figure di geografia.
//
// In geografia un disegno sbagliato insegna una cosa falsa: una città dalla
// parte sbagliata, un fiume che finisce nel lago sbagliato, una barra più
// lunga del suo numero. Qui si controllano tre cose. Primo: i dati sono
// coerenti con le loro fonti e con le lezioni (le piogge di Lugano sommano
// al totale annuo di MeteoSvizzera, i cantoni sono 26, i settori fanno 100).
// Secondo: il disegno dice la stessa cosa dei dati (barre proporzionali, il
// righello della carta che finisce dove finiscono i chilometri, l'angolo di
// Lugano che è davvero 46°). Terzo: le cose stanno dalla parte giusta
// (Lugano a sud di Bellinzona, il Vallese a ovest del Ticino, il Giura a nord
// delle Alpi).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const G = require(path.join(dir, 'geometry', 'geografia.js'));
const FG = require(path.join(dir, 'geometry', 'figureGeografia.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const { DATI, CANTONI } = FG;
const grezze = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return f.prims;
};
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scritte = (nome) => testi(nome).map((q) => q.testo ?? '');
const conChiave = (nome, chiave) => {
  const t = testi(nome).find((q) => q.chiave === chiave);
  assert.ok(t, `${nome}: manca la scritta ${chiave}`);
  return t;
};
const xs = (q) => q.punti.map((p) => p.x);
const ys = (q) => q.punti.map((p) => p.y);
const larghezza = (q) => Math.max(...xs(q)) - Math.min(...xs(q));
const altezza = (q) => Math.max(...ys(q)) - Math.min(...ys(q));
const somma = (v) => v.reduce((a, b) => a + b, 0);
const vicino = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} invece di ${b}`);

// La distanza di un punto da una spezzata (o dal contorno di un poligono).
const distanzaSegmento = (p, a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
};
const distanzaSpezzata = (p, punti, chiusa) => {
  let d = Infinity;
  for (let i = 0; i + 1 < punti.length; i++) d = Math.min(d, distanzaSegmento(p, punti[i], punti[i + 1]));
  if (chiusa) d = Math.min(d, distanzaSegmento(p, punti[punti.length - 1], punti[0]));
  return d;
};
// La distanza vera fra due punti della Terra (formula dell'emisenoverso).
const kmFra = ([la1, lo1], [la2, lo2]) => {
  const r = Math.PI / 180;
  const a = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
};

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('la scala 1:n: quanti chilometri fa un centimetro', () => {
  assert.equal(G.kmPerCm(100000), 1);
  assert.equal(G.kmPerCm(50000), 0.5);
  // L'esempio della lezione: 6 cm su una carta 1:50 000 sono 3 km.
  assert.equal(6 * G.kmPerCm(50000), 3);
  assert.throws(() => G.kmPerCm(0));
  assert.throws(() => G.kmPerCm(-5));
});

test('il globo visto di lato: paralleli orizzontali, latitudine vera sul bordo', () => {
  const cx = 100;
  const cy = 100;
  const R = 80;
  assert.deepEqual(G.suGlobo(cx, cy, R, 0, 0), { x: 100, y: 100 });
  assert.deepEqual(G.suGlobo(cx, cy, R, 90, 0), { x: 100, y: 20 });
  // Un parallelo ha la stessa altezza a ogni longitudine: è orizzontale.
  for (const lon of [-90, -40, 0, 25, 90]) assert.equal(G.suGlobo(cx, cy, R, 46, lon).y, G.suGlobo(cx, cy, R, 46, 0).y);
  // Sul bordo del disco l'angolo fra l'equatore e il raggio è la latitudine.
  for (const lat of [23.44, 46, 66.56]) {
    const b = G.suGlobo(cx, cy, R, lat, 90);
    vicino((Math.atan2(cy - b.y, b.x - cx) * 180) / Math.PI, lat, 0.02, `angolo sul bordo per ${lat}°`);
  }
  // L'est sta a destra, l'ovest a sinistra.
  assert.ok(G.suGlobo(cx, cy, R, 46, 9).x > cx);
  assert.ok(G.suGlobo(cx, cy, R, 46, -74).x < cx);
  assert.throws(() => G.suGlobo(cx, cy, R, 91, 0));
  assert.throws(() => G.suGlobo(cx, cy, R, 0, 120));
});

test('l orologio piccolo: la lancetta delle ore punta all ora giusta', () => {
  const c = { x: 50, y: 50 };
  const lancette = (ore, min) => G.orologino(c, 24, ore, min).filter((q) => q.t === 'linea' && q.da.x === c.x && q.da.y === c.y);
  const angolo = (q) => (Math.atan2(c.y - q.a.y, q.a.x - c.x) * 180) / Math.PI;
  const giro = (g) => ((g % 360) + 360) % 360;
  for (const [ore, min] of [[8, 0], [13, 0], [14, 0], [3, 30]]) {
    const [minuti, oreL] = lancette(ore, min);
    vicino(giro(angolo(oreL)), giro(90 - ((ore % 12) * 30 + min * 0.5)), 0.5, `ore ${ore}:${min}`);
    vicino(giro(angolo(minuti)), giro(90 - min * 6), 0.5, `minuti ${ore}:${min}`);
    // La lancetta delle ore è più corta di quella dei minuti, e tutte e due
    // stanno dentro il quadrante.
    const lung = (q) => Math.hypot(q.a.x - c.x, q.a.y - c.y);
    assert.ok(lung(oreL) > 0 && lung(oreL) < lung(minuti) && lung(minuti) < 24);
  }
  // Alle 8 la lancetta delle ore punta in basso a sinistra.
  const [, otto] = lancette(8, 0);
  assert.ok(otto.a.x < c.x && otto.a.y > c.y);
  assert.throws(() => G.orologino(c, 24, 24));
  assert.throws(() => G.orologino(c, 8, 3));
});

test('i fusi orari: verso est si aggiunge, verso ovest si toglie', () => {
  // L'esempio della lezione: a Berna (+1) sono le 14, a New York (−5) le 8.
  assert.equal(G.oraNelFuso(14, 1, -5), 8);
  assert.equal(G.oraNelFuso(14, 1, 0), 13);
  // Oltre la mezzanotte, in avanti e indietro.
  assert.equal(G.oraNelFuso(23, 0, 2), 1);
  assert.equal(G.oraNelFuso(1, 0, -5), 20);
  assert.throws(() => G.oraNelFuso(24, 0, 1));
  assert.throws(() => G.oraNelFuso(1.5, 0, 1));
});

test('le migliaia si separano con uno spazio solo', () => {
  assert.equal(G.migliaia(421878), '421 878');
  assert.equal(G.migliaia(50000), '50 000');
  assert.equal(G.migliaia(10000000), '10 000 000');
  assert.equal(G.migliaia(999), '999');
  assert.throws(() => G.migliaia(2.5));
});

test('il climogramma vuole dodici mesi e valori dentro gli assi', () => {
  const T = DATI.luganoT;
  const P = DATI.luganoP;
  const op = { tMin: 0, tMax: 25, tPasso: 5, pMax: 200, pPasso: 50 };
  assert.throws(() => G.climogramma(0, 200, 240, 160, T.slice(1), P, op), /dodici/);
  assert.throws(() => G.climogramma(0, 200, 240, 160, T, P.map((p) => p + 30), op), /pioggia/);
  assert.throws(() => G.climogramma(0, 200, 240, 160, T.map((t) => t - 5), P, op), /temperatura/);
});

test('le barre con i valori e la barra divisa in parti rifiutano i dati impossibili', () => {
  assert.throws(() => G.barreValori(0, 0, 200, [{ valore: 60 }], { massimo: 50, passo: 10 }), /esce/);
  assert.throws(() => G.barreValori(0, 0, 200, [{ valore: 6 }], { massimo: 50, passo: 15 }), /passo/);
  assert.throws(() => G.barraImpilata(0, 0, 200, 20, [{ valore: 60, riempi: 'pieno' }, { valore: 30, riempi: 'pieno' }]), /intero/);
  // Le parti sono proporzionali: 25 su 100 di 200 sono 50.
  const p = G.barraImpilata(0, 0, 200, 20, [{ valore: 25, riempi: 'pieno' }, { valore: 75, riempi: 'pieno' }]);
  assert.deepEqual(p.filter((q) => q.t === 'poly').map(larghezza), [50, 150]);
});

test('la carta in scala: un chilometro è lungo uguale verso nord e verso est', () => {
  vicino(G.kmGradoLon(0), 111.32, 0.001, 'un grado di longitudine all equatore');
  vicino(G.kmGradoLon(60), 55.66, 0.01, 'un grado di longitudine a 60°');
  vicino(G.kmGradoLon(46.22), 77.02, 0.01, 'un grado di longitudine a Lugano');
  assert.throws(() => G.kmGradoLon(90));
  const C = G.cartaLocale({ nord: 46.5, ovest: 8.5, latMedia: 46.2, x0: 10, y0: 20, pxKm: 3 });
  assert.deepEqual(C(46.5, 8.5), { x: 10, y: 20 });
  const o = C(46.2, 8.8);
  const nord = C(46.2 + 1 / G.KM_GRADO_LAT, 8.8);
  const est = C(46.2, 8.8 + 1 / G.kmGradoLon(46.2));
  vicino(o.y - nord.y, 3, 0.02, 'un chilometro verso nord');
  vicino(est.x - o.x, 3, 0.02, 'un chilometro verso est');
  assert.throws(() => G.cartaLocale({ nord: 46, ovest: 8, latMedia: 46, x0: 0, y0: 0, pxKm: 0 }));
});

// ---------------------------------------------------------------------------
// I dati e le loro fonti
// ---------------------------------------------------------------------------

test('le piogge di Lugano sommano al totale annuo di MeteoSvizzera', () => {
  assert.equal(DATI.luganoT.length, 12);
  assert.equal(DATI.luganoP.length, 12);
  vicino(somma(DATI.luganoP), DATI.luganoPAnno, 1e-9, 'somma delle piogge');
  assert.equal(DATI.luganoPAnno, 1566.6);
  // Luglio il mese più caldo, gennaio il più freddo, maggio il più piovoso.
  assert.equal(DATI.luganoT.indexOf(Math.max(...DATI.luganoT)), 6);
  assert.equal(DATI.luganoT.indexOf(Math.min(...DATI.luganoT)), 0);
  assert.equal(DATI.luganoP.indexOf(Math.max(...DATI.luganoP)), 4);
});

test('i continenti: sette, l Asia la più grande, più di quattro volte l Europa', () => {
  const v = DATI.continenti.map(([, km2]) => km2);
  assert.equal(v.length, 7);
  assert.deepEqual([...v].sort((a, b) => b - a), v, 'in ordine di grandezza');
  assert.equal(DATI.continenti[0][0], 'gfa.asia');
  const europa = DATI.continenti.find(([k]) => k === 'gfa.europa')[1];
  assert.ok(v[0] > 4 * europa, 'la didascalia dice: più di quattro volte l Europa');
  // Le terre emerse della Terra sono circa 149 milioni di km².
  assert.ok(somma(v) > 148e6 && somma(v) < 151e6, `le terre emerse fanno ${somma(v)} km²`);
});

test('lingue, settori, regioni e città: i conti delle lezioni', () => {
  // Le quattro lingue nazionali non fanno 100: la nota della figura lo spiega.
  const lingue = DATI.lingue.map(([, p]) => p);
  assert.deepEqual([...lingue].sort((a, b) => b - a), lingue);
  assert.ok(somma(lingue) < 100);
  // La lezione 13: tedesco circa due terzi, francese circa un quarto,
  // italiano meno di un decimo.
  assert.ok(lingue[0] > 55 && lingue[0] < 70);
  assert.ok(lingue[1] > 20 && lingue[1] < 30);
  assert.ok(lingue[2] < 10);
  // I settori fanno 100, il terziario circa tre quarti, il secondario circa
  // un quinto, il primario pochi punti (lezione 18).
  const s = DATI.settori;
  vicino(s.primario + s.secondario + s.terziario, 100, 1e-9, 'i settori');
  assert.ok(s.terziario > 70 && s.terziario < 80);
  assert.ok(s.secondario > 15 && s.secondario < 25);
  assert.ok(s.primario < 5);
  // Le regioni naturali fanno 100.
  assert.equal(DATI.regioni.alpi + DATI.regioni.altopiano + DATI.regioni.giura, 100);
  // Le città nell ordine della lezione 19: Zurigo, Ginevra, Basilea, Losanna, Berna.
  assert.deepEqual(DATI.citta.map(([k]) => k), ['gfa.zurigo', 'gfa.ginevra', 'gfa.basilea', 'gfa.losanna', 'gfa.berna']);
  const ab = DATI.citta.map(([, n]) => n);
  assert.deepEqual([...ab].sort((a, b) => b - a), ab);
});

test('i 26 cantoni: 17 di lingua tedesca, 4 francese, 1 italiana, 3 bilingui, 1 trilingue', () => {
  assert.equal(CANTONI.length, 26);
  assert.equal(new Set(CANTONI.map(([s]) => s)).size, 26);
  const conta = (f) => CANTONI.filter(([, l]) => f(l)).length;
  assert.equal(conta((l) => l.length === 1 && l[0] === 'de'), 17);
  assert.equal(conta((l) => l.length === 1 && l[0] === 'fr'), 4);
  assert.equal(conta((l) => l.length === 1 && l[0] === 'it'), 1);
  // La lezione 13: bilingui Berna, Friburgo e Vallese; trilingui i Grigioni.
  assert.deepEqual(CANTONI.filter(([, l]) => l.length === 2).map(([s]) => s), ['BE', 'FR', 'VS']);
  assert.deepEqual(CANTONI.filter(([, l]) => l.length === 3).map(([s]) => s), ['GR']);
  assert.deepEqual(CANTONI.find(([s]) => s === 'TI')[1], ['it']);
  assert.deepEqual(new Set(CANTONI.find(([s]) => s === 'GR')[1]), new Set(['de', 'rm', 'it']));
});

test('il Ticino: le città e i fiumi stanno dove stanno davvero', () => {
  const T = DATI.ticino;
  const [latB, lonB] = T.bellinzona;
  const [latL, lonL] = T.lugano;
  const [latC, lonC] = T.locarno;
  // Lugano a sud di Bellinzona e un poco a ovest; Locarno a ovest.
  assert.ok(latL < latB && lonL < lonB);
  assert.ok(lonB - lonL < 0.15, 'Lugano è appena a ovest, non lontana');
  assert.ok(lonC < lonL && Math.abs(latC - latB) < 0.05);
  // Circa 22 km fra Bellinzona e Lugano, circa 18 fra Bellinzona e Locarno.
  vicino(kmFra(T.bellinzona, T.lugano), 22, 1.5, 'Bellinzona–Lugano in km');
  vicino(kmFra(T.bellinzona, T.locarno), 18, 1.5, 'Bellinzona–Locarno in km');
  // Il Lago di Lugano sta più in alto: si versa nel Lago Maggiore.
  assert.ok(T.quotaLugano > T.quotaMaggiore);
  // Il Ticino scende: ogni punto più a valle è più a sud di Airolo.
  assert.ok(T.fiumeTicino.slice(2).every(([la]) => la < T.fiumeTicino[1][0]));
});

// ---------------------------------------------------------------------------
// Le figure, una per lezione
// ---------------------------------------------------------------------------

test('1: il righello della carta finisce proprio dove finiscono i 3 km', () => {
  const p = prims('gfa-scala');
  const righello = p.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  const km = p.filter((q) => q.t === 'poly' && q.riempi !== 'pienoOcra' && altezza(q) === 8);
  assert.equal(km.length, 3, 'tre blocchi da un chilometro');
  assert.equal(Math.min(...km.flatMap(xs)), Math.min(...xs(righello)));
  assert.equal(Math.max(...km.flatMap(xs)), Math.max(...xs(righello)), 'i 6 cm finiscono sui 3 km');
  // Ogni chilometro è lungo come 2 cm del righello: 1:50 000.
  for (const k of km) vicino(larghezza(k), larghezza(righello) / 3, 1e-9, 'un chilometro');
  // Le due righe tratteggiate scendono dritte.
  const righe = grezze('gfa-scala').filter((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  assert.equal(righe.length, 2);
  for (const r of righe) assert.equal(r.da.x, r.a.x);
  const s = scritte('gfa-scala');
  assert.ok(s.includes('6 cm · 50 000 = 300 000 cm'));
  assert.ok(s.includes('300 000 cm : 100 000 = 3 km'));
  assert.ok(s.includes('1:10 000') && s.includes('1:10 000 000'));
});

test('2: l angolo di Lugano è davvero 46° e Lugano sta sul suo parallelo', () => {
  const g = grezze('gfa-coordinate');
  const ang = g.find((q) => q.t === 'angolo');
  assert.equal(ang.a.y, ang.v.y, 'un lato dell angolo è l equatore');
  vicino((Math.atan2(ang.v.y - ang.b.y, ang.b.x - ang.v.x) * 180) / Math.PI, 46, 0.02, 'latitudine di Lugano');
  assert.equal(ang.testo, '46°');
  const globo = g.find((q) => q.t === 'cerchio' && q.r > 50);
  const lugano = g.find((q) => q.t === 'cerchio' && q.riempi === 'rosso' && Math.hypot(q.c.x - globo.c.x, q.c.y - globo.c.y) < globo.r);
  const parallelo = g.find((q) => q.t === 'linea' && q.tinta === 'blu' && q.tratteggio);
  assert.equal(lugano.c.y, parallelo.da.y, 'Lugano sta sul parallelo dei 46°');
  assert.ok(lugano.c.x > globo.c.x, 'Lugano sta a est di Greenwich');
});

test('3: tre fusi evidenziati, a 5 e a 1 fuso da Greenwich, e tre orologi giusti', () => {
  const p = prims('gfa-fusi');
  const fusi = p.filter((q) => q.t === 'poly' && Math.abs(altezza(q) - 22) < 1e-9 && Math.abs(larghezza(q) - 14) < 1e-9);
  assert.equal(fusi.length, 24, '24 fusi');
  const x = (riempi) => Math.min(...xs(fusi.find((q) => q.riempi === riempi)));
  assert.equal(x('pienoVerde') - x('pieno'), 5 * 14, 'New York sta 5 fusi a ovest di Greenwich');
  assert.equal(x('pienoRosso') - x('pienoVerde'), 14, 'Berna sta 1 fuso a est di Greenwich');
  const s = scritte('gfa-fusi');
  for (const f of [-5, 0, 1]) assert.ok(s.includes(`${G.oraNelFuso(14, 1, f)}:00`));
  assert.ok(s.includes('14 − 6 = 8'));
  assert.ok(s.includes('360° : 24 = 15° → 1 h'));
});

test('6: tropici e circoli polari al loro posto, e il fascio vicino al polo scalda un arco più lungo', () => {
  const g = grezze('gfa-fasce');
  const disco = g.find((q) => q.t === 'cerchio');
  const { c, r } = disco;
  const tratteggi = g.filter((q) => q.t === 'linea' && q.tratteggio).map((q) => q.da.y).sort((a, b) => a - b);
  const attese = [66.56, 23.44, -23.44, -66.56].map((l) => Math.round((c.y - r * Math.sin((l * Math.PI) / 180)) * 100) / 100);
  assert.deepEqual(tratteggi, attese);
  const s = scritte('gfa-fasce');
  for (const t of ['23,4° N', '66,6° N', '23,4° S', '66,6° S']) assert.ok(s.includes(t), `manca ${t}`);
  // L'arco scaldato da un fascio: dal path « M x1 y1 A R R 0 0 0 x2 y2 ».
  const arco = (tinta) => {
    const q = g.find((x) => x.t === 'path' && x.bordo === tinta && x.spessore === 4.5);
    const n = q.d.match(/-?\d+(\.\d+)?/g).map(Number);
    const a1 = Math.atan2(n[1] - c.y, n[0] - c.x);
    const a2 = Math.atan2(n[8] - c.y, n[7] - c.x);
    assert.ok(n[0] < c.x && n[7] < c.x, 'il Sole è a sinistra');
    const d = Math.abs(a1 - a2);
    return r * Math.min(d, 2 * Math.PI - d);
  };
  const equatore = arco('rosso');
  const polo = arco('blu');
  assert.ok(polo > 1.8 * equatore, `arco al polo ${polo.toFixed(1)}, all equatore ${equatore.toFixed(1)}`);
  // I raggi si fermano sulla superficie della Terra.
  for (const f of g.filter((q) => q.t === 'freccia')) vicino(Math.hypot(f.a.x - c.x, f.a.y - c.y), r, 2.5, 'la punta di un raggio');
});

test('7: barre alte quanto le piogge, linea alta quanto le temperature', () => {
  const p = prims('gfa-climogramma');
  const barre = p.filter((q) => q.t === 'poly' && q.riempi === 'pieno' && Math.max(...ys(q)) === 206);
  assert.equal(barre.length, 12);
  barre.forEach((b, i) => vicino(altezza(b), (DATI.luganoP[i] / 200) * 160, 0.02, `pioggia del mese ${i + 1}`));
  const linea = p.find((q) => q.t === 'poly' && q.bordo === 'rosso' && q.chiusa === false);
  assert.equal(linea.punti.length, 12);
  linea.punti.forEach((q, i) => {
    vicino(q.y, 206 - (DATI.luganoT[i] / 25) * 160, 0.02, `temperatura del mese ${i + 1}`);
    // Il punto del mese sta sopra la barra dello stesso mese.
    vicino(q.x, (Math.min(...xs(barre[i])) + Math.max(...xs(barre[i]))) / 2, 0.02, `mese ${i + 1} allineato`);
  });
});

test('5: le barre dei continenti sono lunghe quanto la loro superficie', () => {
  const barre = prims('gfa-continenti').filter((q) => q.t === 'poly' && Math.min(...xs(q)) === 124 && altezza(q) === 18);
  assert.equal(barre.length, 7);
  barre.forEach((b, i) => vicino((larghezza(b) / 206) * 50e6, DATI.continenti[i][1], 0.051e6, DATI.continenti[i][0]));
  assert.equal(barre[0].bordo, 'ocra', 'l Asia in evidenza');
  // Ogni valore con un decimale, anche quello dell Europa: 10,0 e non 10.
  const valori = barre.map((b) => testi('gfa-continenti').find((q) => q.p.x === Math.max(...xs(b)) + 5 && Math.abs(q.p.y - (Math.min(...ys(b)) + 9)) < 0.01).testo);
  assert.deepEqual(valori, DATI.continenti.map(([, km2]) => (Math.round(km2 / 100000) / 10).toFixed(1).replace('.', ',')));
});

test('9 e 12: le barre divise in parti sono proporzionali', () => {
  const r = prims('gfa-regioni').filter((q) => q.t === 'poly' && altezza(q) === 32);
  assert.deepEqual(r.slice(0, 3).map(larghezza), [75, 150, 25], 'Altopiano 30%, Alpi 60%, Giura 10%');
  assert.deepEqual(r.slice(3).map((q) => Math.round(larghezza(q) * 100) / 100), [166.67, 83.33], 'due terzi e un terzo');
  const s = prims('gfa-settori').filter((q) => q.t === 'poly' && altezza(q) === 34);
  const d = DATI.settori;
  [d.primario, d.secondario, d.terziario].forEach((v, i) => vicino(larghezza(s[i]), (320 * v) / 100, 0.02, `settore ${i + 1}`));
  // La scritta del primario, troppo stretto, sta sopra il suo pezzo.
  const tacca = prims('gfa-settori').find((q) => q.t === 'linea' && q.tinta === 'verde');
  vicino(tacca.da.x, (Math.min(...xs(s[0])) + Math.max(...xs(s[0]))) / 2, 0.02, 'la tacca del primario');
});

test('11: le barre delle lingue sono lunghe quanto le percentuali', () => {
  const barre = prims('gfa-lingue').filter((q) => q.t === 'poly' && Math.min(...xs(q)) === 108 && altezza(q) === 22);
  assert.equal(barre.length, 4);
  barre.forEach((b, i) => vicino(larghezza(b), (DATI.lingue[i][1] / 70) * 228, 0.02, DATI.lingue[i][0]));
  const s = scritte('gfa-lingue');
  for (const t of ['61,1%', '22,6%', '7,8%', '0,4%']) assert.ok(s.includes(t));
  conChiave('gfa-lingue', 'gfa.altreLingue');
  conChiave('gfa-lingue', 'gfa.piuLingue');
});

test('13: ogni cantone ha i colori delle sue lingue e la legenda conta giusto', () => {
  const p = prims('gfa-cantoni');
  const colore = { de: 'pieno', fr: 'pienoVerde', it: 'pienoRosso', rm: 'pienoViola' };
  for (const [sigla, lingue] of CANTONI) {
    const t = testi('gfa-cantoni').find((q) => q.testo === sigla);
    assert.ok(t, `manca ${sigla}`);
    const dentro = p.filter((q) => q.t === 'poly' && q.riempi && q.punti.every((v) => Math.abs(v.x - t.p.x) <= 18 && Math.abs(v.y - t.p.y) <= 15));
    // E una riga, di bordo, che passi sopra la sigla non c è: il contorno
    // della casella sta sul bordo.
    // Si guardano i lati, non i vertici: la diagonale di un bilingue va da
    // un angolo all altro, e i suoi due estremi stanno tutti e due sul bordo.
    for (const q of p.filter((x) => x.t === 'poly' && x.bordo && x.punti.every((v) => Math.abs(v.x - t.p.x) <= 18 && Math.abs(v.y - t.p.y) <= 15))) {
      const n = q.punti.length;
      for (let i = 0; i < (q.chiusa ? n : n - 1); i++) {
        const a = q.punti[i];
        const b = q.punti[(i + 1) % n];
        const sulBordo = (a.x === b.x && Math.abs(a.x - t.p.x) === 18) || (a.y === b.y && Math.abs(a.y - t.p.y) === 15);
        assert.ok(sulBordo, `${sigla}: una riga attraversa la casella`);
      }
    }
    assert.deepEqual(new Set(dentro.map((q) => q.riempi)), new Set(lingue.map((l) => colore[l])), `colori di ${sigla}`);
  }
  const legenda = ['gfa.cTedesco', 'gfa.cFrancese', 'gfa.cItaliano', 'gfa.cBilingui', 'gfa.cTrilingue'].map((k) => conChiave('gfa-cantoni', k).testo);
  assert.deepEqual(legenda, ['17', '4', '1', '3', '1']);
  assert.equal(conChiave('gfa-cantoni', 'gfa.cantoniTitolo').testo, '26');
});

test('14: ogni vicino del Ticino sta dalla parte giusta del confine e della rosa dei venti', () => {
  const p = prims('gfa-ticino-confini');
  const confine = p.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  const dove = (q) => conChiave('gfa-ticino-confini', q).p;
  const uri = testi('gfa-ticino-confini').find((q) => q.testo === 'Uri').p;
  const ticino = dove('gfa.ticino');
  const vallese = dove('gfa.vallese');
  const grigioni = dove('gfa.grigioni');
  const piemonte = dove('gfa.piemonte');
  const lombardia = dove('gfa.lombardia');
  // I cantoni svizzeri sopra il confine di Stato, le regioni italiane sotto.
  for (const q of [uri, ticino, vallese, grigioni]) assert.ok(q.y < confine.da.y);
  for (const q of [piemonte, lombardia, dove('gfa.italia')]) assert.ok(q.y > confine.da.y);
  // Uri a nord, il Vallese a ovest, i Grigioni a est; il Piemonte a ovest,
  // la Lombardia a est.
  assert.ok(uri.y < ticino.y && Math.abs(uri.x - ticino.x) < 1);
  assert.ok(vallese.x < ticino.x && grigioni.x > ticino.x);
  assert.ok(piemonte.x < ticino.x && lombardia.x > ticino.x);
});

test('15: la carta del Ticino mette ogni cosa al suo posto, in scala', () => {
  const T = DATI.ticino;
  const p = prims('gfa-ticino-territorio');
  const C = G.cartaLocale({ nord: T.cornice.nord, ovest: T.cornice.ovest, latMedia: 46.22, x0: 108, y0: 24, pxKm: T.pxKm });
  const punto = (q) => C(q[0], q[1]);
  const pallini = p.filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  for (const c of ['bellinzona', 'locarno', 'lugano']) {
    assert.ok(pallini.some((q) => q.c.x === punto(T[c]).x && q.c.y === punto(T[c]).y), `il pallino di ${c}`);
  }
  const b = punto(T.bellinzona);
  const u = punto(T.lugano);
  const l = punto(T.locarno);
  // Sul disegno Lugano sta sotto Bellinzona e un poco a sinistra.
  assert.ok(u.y > b.y && u.x < b.x);
  assert.ok(l.x < u.x);
  // In scala: la distanza disegnata è quella vera.
  vicino(Math.hypot(u.x - b.x, u.y - b.y) / T.pxKm, kmFra(T.bellinzona, T.lugano), 0.25, 'km sulla carta');
  const poligono = (lista) => p.find((q) => q.t === 'poly' && q.punti.length === lista.length && q.punti[0].x === punto(lista[0]).x && q.punti[0].y === punto(lista[0]).y);
  const ticino = poligono(T.fiumeTicino);
  const maggia = poligono(T.fiumeMaggia);
  const maggiore = poligono(T.lagoMaggiore);
  const ceresio = poligono(T.lagoLugano);
  for (const q of [ticino, maggia, maggiore, ceresio]) assert.ok(q, 'un fiume o un lago manca');
  // Il Ticino passa da Bellinzona e finisce nel Lago Maggiore; la Maggia
  // finisce nel lago a Locarno, che sta sulla riva.
  assert.ok(distanzaSpezzata(b, ticino.punti, false) < 4, 'il Ticino passa da Bellinzona');
  assert.ok(distanzaSpezzata(ticino.punti[ticino.punti.length - 1], maggiore.punti, true) < 1.5, 'la foce del Ticino');
  assert.ok(distanzaSpezzata(maggia.punti[maggia.punti.length - 1], maggiore.punti, true) < 1.5, 'la foce della Maggia');
  assert.ok(distanzaSpezzata(l, maggiore.punti, true) < 1.5, 'Locarno sulla riva');
  assert.ok(distanzaSpezzata(u, ceresio.punti, true) < 1.5, 'Lugano sulla riva');
  assert.ok(distanzaSpezzata(b, maggiore.punti, true) > 20, 'Bellinzona non sta sul lago');
  // La cornice taglia il Lago Maggiore, che continua in Italia; il Lago di
  // Lugano sta tutto dentro.
  const basso = C(T.cornice.sud, T.cornice.est).y;
  assert.ok(maggiore.punti.some((q) => q.y === basso));
  assert.ok(ceresio.punti.every((q) => q.y < basso));
  // La scala grafica: due tratti da 5 km.
  const tratti = p.filter((q) => q.t === 'poly' && altezza(q) === 6);
  assert.equal(tratti.length, 2);
  for (const t of tratti) vicino(larghezza(t), 5 * T.pxKm, 1e-9, '5 km');
  const s = scritte('gfa-ticino-territorio');
  for (const t of ['10 km', `${T.quotaMaggiore} m`, `${T.quotaLugano} m`]) assert.ok(s.includes(t), `manca ${t}`);
});

test('16: i pendolari entrano in città dai comuni intorno', () => {
  const g = grezze('gfa-periurbano');
  const [anello, citta] = g.filter((q) => q.t === 'cerchio');
  const frecce = g.filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 4);
  for (const f of frecce) {
    const da = Math.hypot(f.da.x - citta.c.x, f.da.y - citta.c.y);
    const a = Math.hypot(f.a.x - citta.c.x, f.a.y - citta.c.y);
    assert.ok(a < da, 'la freccia va verso la città');
    assert.ok(da <= anello.r && a >= citta.r, 'dai comuni fino al bordo della città');
  }
});

test('16: « città » e « lavoro e scuola » stanno dentro il cerchio della città in tutte le lingue', () => {
  const g = grezze('gfa-periurbano');
  const [, citta] = g.filter((q) => q.t === 'cerchio');
  for (const k of ['gfa.citta', 'gfa.lavoroScuola']) {
    const q = conChiave('gfa-periurbano', k);
    for (const lang of ['it', 'fr', 'de', 'en']) {
      const mezza = (DICT[lang][k].length * (q.corpo ?? 12) * 0.55) / 2;
      // Gli angoli del riquadro della scritta devono stare dentro il cerchio.
      for (const dy of [-0.45, 0.45]) {
        const y = q.p.y + dy * (q.corpo ?? 12) - citta.c.y;
        assert.ok(Math.hypot(mezza, y) < citta.r - 1, `${k} (${lang}) esce dal cerchio della città`);
      }
    }
  }
});

test('17: i pallini di ogni quadrato fanno quello che dice la sua scritta', () => {
  const p = prims('gfa-densita');
  const quadrati = p.filter((q) => q.t === 'poly' && q.riempi === 'chiaro' && larghezza(q) === 96);
  assert.equal(quadrati.length, 3);
  const pallini = p.filter((q) => q.t === 'cerchio' && q.r === 3);
  const conti = quadrati.map((qd) => pallini.filter((c) => c.c.x > Math.min(...xs(qd)) && c.c.x < Math.max(...xs(qd)) && c.c.y > Math.min(...ys(qd)) && c.c.y < Math.max(...ys(qd))).length);
  const etichette = quadrati.map((qd) => testi('gfa-densita').find((t) => t.testo && Math.abs(t.p.x - (Math.min(...xs(qd)) + 48)) < 1 && t.p.y > Math.max(...ys(qd))).testo);
  assert.deepEqual(etichette, ['> 450', '≈ 215', '< 20']);
  const vero = { '>': (a, n) => a > n, '<': (a, n) => a < n, '≈': (a, n) => Math.abs(a - n) <= 5 };
  conti.forEach((n, i) => {
    const [segno, valore] = etichette[i].split(' ');
    assert.ok(vero[segno](n * 10, Number(valore)), `${n} pallini = ${n * 10} abitanti, la scritta dice « ${etichette[i]} »`);
  });
  // La legenda: un pallino = 10 abitanti. E il conto dell esempio svolto.
  assert.equal(conChiave('gfa-densita', 'gfa.abitanti').testo, '= 10');
  assert.equal(conChiave('gfa-densita', 'gfa.abKm2').testo, '60 000 : 300 = 200');
  assert.equal(60000 / 300, 200);
});

test('18: primario, secondario e terziario in fila, ognuno con il suo esempio', () => {
  const x = (k) => conChiave('gfa-tre-settori', k).p.x;
  assert.ok(x('gfa.primarioBreve') < x('gfa.secondarioBreve') && x('gfa.secondarioBreve') < x('gfa.terziarioBreve'));
  for (const [settore, verbo, esempio] of [['gfa.primarioBreve', 'gfa.prende', 'gfa.boscaiolo'], ['gfa.secondarioBreve', 'gfa.trasforma', 'gfa.falegname'], ['gfa.terziarioBreve', 'gfa.serve', 'gfa.negozio']]) {
    assert.equal(x(verbo), x(settore));
    assert.equal(x(esempio), x(settore));
  }
  for (const f of grezze('gfa-tre-settori').filter((q) => q.t === 'freccia')) assert.ok(f.a.x > f.da.x, 'il legno va da sinistra a destra');
});

test('19 e 4: le barre delle città sono lunghe quanto gli abitanti', () => {
  const barre = prims('gfa-citta').filter((q) => q.t === 'poly' && Math.min(...xs(q)) === 96 && altezza(q) === 20);
  assert.equal(barre.length, 5);
  // Le coordinate sono arrotondate al centesimo: mezzo centesimo di unità
  // vale circa 11 abitanti su questa scala.
  barre.forEach((b, i) => vicino((larghezza(b) / 218) * 500000, DATI.citta[i][1], 12, DATI.citta[i][0]));
  const s = scritte('gfa-citta');
  for (const [, n] of DATI.citta) assert.ok(s.includes(G.migliaia(n)), `manca ${G.migliaia(n)}`);
  // Nel confronto dei grafici le stesse città, con le stesse proporzioni.
  const colonne = prims('gfa-carte-grafici').filter((q) => q.t === 'poly' && q.riempi === 'pieno' && Math.max(...ys(q)) === 80);
  assert.equal(colonne.length, 5);
  vicino(altezza(colonne[0]) / altezza(colonne[4]), DATI.citta[0][1] / DATI.citta[4][1], 0.01, 'Zurigo contro Berna');
  const linea = prims('gfa-carte-grafici').find((q) => q.t === 'poly' && q.bordo === 'rosso' && q.chiusa === false);
  assert.equal(linea.punti.indexOf(linea.punti.reduce((a, b) => (b.y < a.y ? b : a))), 6, 'il punto più alto è luglio');
});

test('10: da sud a nord Alpi, Altopiano e Giura, e la galleria passa sotto le montagne', () => {
  const p = prims('gfa-sezione');
  const fascia = (tinta) => p.find((q) => q.t === 'linea' && q.tinta === tinta && q.spessore === 3);
  const alpi = fascia('verde');
  const altopiano = fascia('ocra');
  const giura = fascia('viola');
  assert.ok(alpi.a.x <= altopiano.da.x && altopiano.a.x <= giura.da.x, 'Alpi, poi Altopiano, poi Giura');
  const x = (k) => conChiave('gfa-sezione', k).p.x;
  const lugano = testi('gfa-sezione').find((q) => q.testo === 'Lugano').p.x;
  assert.ok(lugano < x('gfa.gottardo') && x('gfa.gottardo') < x('gfa.zurigo') && x('gfa.zurigo') < x('gfa.basilea'));
  assert.ok(x('gfa.zurigo') > altopiano.da.x && x('gfa.zurigo') < altopiano.a.x, 'Zurigo sull Altopiano');
  assert.ok(x('gfa.basilea') > giura.a.x, 'Basilea oltre il Giura');
  // La galleria sta sotto il profilo delle montagne in ogni punto.
  const profilo = p.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra').punti.slice(1, -1);
  const galleria = p.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  for (let x0 = galleria.da.x; x0 <= galleria.a.x; x0 += 4) {
    const i = profilo.findIndex((q, k) => k + 1 < profilo.length && q.x <= x0 && profilo[k + 1].x >= x0);
    const [a, c] = [profilo[i], profilo[i + 1]];
    const terra = a.y + ((c.y - a.y) * (x0 - a.x)) / (c.x - a.x);
    const tunnel = galleria.da.y + ((galleria.a.y - galleria.da.y) * (x0 - galleria.da.x)) / (galleria.a.x - galleria.da.x);
    assert.ok(tunnel > terra + 2, `a x = ${x0} la galleria esce dalla montagna`);
  }
});

test('8: affluenti nel fiume, fiume nel mare, gocce ai due lati dello spartiacque', () => {
  const p = prims('gfa-fiume');
  const fiume = p.find((q) => q.t === 'poly' && q.spessore === 3);
  const mare = p.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.equal(fiume.punti[fiume.punti.length - 1].x, Math.min(...xs(mare)), 'la foce sul mare');
  const sorgente = p.find((q) => q.t === 'cerchio');
  assert.deepEqual(sorgente.c, fiume.punti[0], 'la sorgente all inizio del fiume');
  const affluenti = p.filter((q) => q.t === 'poly' && q.spessore === 1.6 && q.chiusa === false);
  assert.equal(affluenti.length, 3);
  for (const a of affluenti) {
    const fine = a.punti[a.punti.length - 1];
    assert.ok(fiume.punti.some((q) => q.x === fine.x && q.y === fine.y), 'un affluente finisce nel fiume');
  }
  const cresta = p.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  const gocce = p.filter((q) => q.t === 'cerchio' && q.c.y > cresta.da.y);
  assert.equal(gocce.length, 2);
  assert.ok(gocce.some((g) => g.c.x < cresta.da.x) && gocce.some((g) => g.c.x > cresta.da.x));
  for (const f of grezze('gfa-fiume').filter((q) => q.t === 'freccia')) {
    assert.ok(f.a.y > f.da.y, 'le gocce scendono');
    assert.ok(Math.sign(f.a.x - cresta.da.x) === Math.sign(f.da.x - cresta.da.x), 'e non tornano indietro');
  }
});

test('tutte le diciannove figure di geografia esistono, con la didascalia nelle quattro lingue', () => {
  const attese = [
    'gfa-scala', 'gfa-coordinate', 'gfa-fusi', 'gfa-carte-grafici', 'gfa-continenti', 'gfa-fasce', 'gfa-climogramma',
    'gfa-fiume', 'gfa-regioni', 'gfa-sezione', 'gfa-lingue', 'gfa-settori', 'gfa-cantoni', 'gfa-ticino-confini',
    'gfa-ticino-territorio', 'gfa-periurbano', 'gfa-densita', 'gfa-tre-settori', 'gfa-citta',
  ];
  assert.equal(attese.length, 19, 'diciannove lezioni, diciannove figure');
  assert.deepEqual(F.nomiFigure().filter((n) => n.startsWith('gfa-')), [...attese].sort(), 'una per lezione');
  for (const nome of attese) {
    const k = F.figura(nome).didascaliaChiave;
    for (const lang of ['it', 'fr', 'de', 'en']) assert.ok(DICT[lang][k], `${nome}: manca la didascalia in ${lang}`);
  }
});
