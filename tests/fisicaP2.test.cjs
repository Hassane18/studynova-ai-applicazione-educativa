// Le figure del corso completo di fisica, parte 2 (fis-p2-*, es-fis-p2-*).
// Primo: ogni figura riletta dal disegno (atomi nella lente, pesi della bilancia, livelli
// dell'acqua, barre delle densità, molle dei dinamometri). Secondo: le parole nelle quattro
// lingue, con i numeri scritti come li scrive ogni lingua. Terzo: le scritte, che non devono
// toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP2.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p2-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const D = FP.DATI_P2;
const D2 = FP.DATI_P2B;
const D3 = FP.DATI_P2C;

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('la lente: tutti gli atomi stanno dentro, in file regolari, e i numeri sono quelli della fonte', () => {
  const { c, r, passo, raggioAtomo } = FP.LENTE;
  const g = grezze('fis-p2-particelle');
  const lente = g.find((q) => q.t === 'cerchio' && q.r === r);
  assert.ok(lente && vicino(lente.c.x, c.x) && vicino(lente.c.y, c.y));
  const atomi = g.filter((q) => q.t === 'cerchio' && q.r === raggioAtomo);
  assert.ok(atomi.length >= 60, `${atomi.length} atomi`);
  for (const a of atomi) {
    assert.ok(Math.hypot(a.c.x - c.x, a.c.y - c.y) + raggioAtomo <= r - 2, 'atomo intero dentro la lente');
    // Sulla griglia: distanze dal centro della lente multiple del passo.
    assert.ok(vicino(((a.c.x - (c.x - r)) / passo) % 1, 0, 0.01) || vicino(((a.c.x - (c.x - r)) / passo) % 1, 1, 0.01));
  }
  // Due atomi vicini non si toccano.
  for (let i = 0; i < atomi.length; i++) for (let j = i + 1; j < atomi.length; j++) assert.ok(Math.hypot(atomi[i].c.x - atomi[j].c.x, atomi[i].c.y - atomi[j].c.y) >= 2 * raggioAtomo);
  // OpenStax: 0,0001 cm : 0,000 000 015 cm ≈ 6667, cioè « circa 7000 » (entro il 10 %).
  const quanti = D.filo.spessoreCm / D.filo.atomoCm;
  assert.ok(Math.abs(quanti - D.filo.atomi) / D.filo.atomi < 0.1, String(quanti));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.filoLargo'], l), [D.filo.spessoreCm], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.atomiFila'], l), [D.filo.atomi], l);
  }
});

test('la bilancia: in equilibrio, i pesi stanno sul piatto di destra e sommati danno la massa scritta', () => {
  const { giogo, piatti, centri, pesi } = FP.BILANCIA_P2;
  const g = grezze('fis-p2-bilancia');
  const linee = g.filter((q) => q.t === 'linea');
  assert.ok(linee.some((q) => vicino(q.da.y, giogo) && vicino(q.a.y, giogo) && vicino(q.da.x, centri[0]) && vicino(q.a.x, centri[1])), 'giogo orizzontale');
  assert.ok(linee.some((q) => q.tinta === 'rosso' && vicino(q.da.x, 200) && vicino(q.a.x, 200)), 'indice dritto, sullo zero');
  const blocchi = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra' && q.punti.length === 4 && q.punti[0].y < piatti);
  assert.equal(blocchi.length, pesi.length);
  blocchi.forEach((b, i) => {
    const xs = b.punti.map((p) => p.x);
    const ys = b.punti.map((p) => p.y);
    assert.ok(Math.min(...xs) >= centri[1] - 60 && Math.max(...xs) <= centri[1] + 60, 'sul piatto di destra');
    assert.ok(vicino(Math.max(...ys), piatti - 1.5, 0.06), 'appoggiato al piatto');
    const t = testi('fis-p2-bilancia').find((q) => q.testo === pesi[i].g + ' g');
    assert.ok(t && vicino(t.p.x, (Math.min(...xs) + Math.max(...xs)) / 2, 0.06), `${pesi[i].g} g sopra il suo peso`);
    if (i > 0) assert.ok(Math.max(...ys) - Math.min(...ys) < blocchi[i - 1].punti[2].y - blocchi[i - 1].punti[0].y, 'peso più piccolo, blocco più basso');
  });
  const somma = D.bilancia.pesi.reduce((s, p) => s + p, 0);
  assert.equal(somma, 175);
  assert.deepEqual(pesi.map((p) => p.g), D.bilancia.pesi);
  assert.ok(testi('fis-p2-bilancia').some((q) => q.testo === 'm = 100 g + 50 g + 20 g + 5 g = 175 g'));
});

// Il livello dell'acqua di un cilindro: il primo punto del path dell'acqua sta 3 punti sopra il livello.
function livelli(nome, y0, pxMl) {
  return grezze(nome).filter((q) => q.t === 'path' && q.riempi === 'pieno').map((q) => {
    const m = q.d.match(/^M([\d.]+) ([\d.]+)Q([\d.]+) ([\d.]+)/);
    return { x: Number(m[1]), ml: Math.round(((y0 - (Number(m[2]) + 3)) / pxMl) * 10) / 10, fondoMenisco: (y0 - (Number(m[4]) - 3)) / pxMl };
  });
}

test('il sasso nel cilindro: l’acqua sale da 60 a 75 mL, le tacche e i numeri sono al loro posto, e V = 15 cm³', () => {
  for (const [nome, dati, geo] of [['fis-p2-immersione', D.immersione, FP.IMMERSIONE], ['es-fis-p2-immersione', D.immersioneEs, FP.IMMERSIONE_ES]]) {
    const lv = livelli(nome, geo.y0, geo.pxMl);
    assert.deepEqual(lv.map((l) => l.ml), [dati.prima, dati.dopo], nome);
    // Le tacche: una ogni « passo » mL, in un solo path per cilindro.
    const tacche = grezze(nome).filter((q) => q.t === 'path' && !q.riempi);
    assert.equal(tacche.length, 2);
    for (const t of tacche) {
      const ys = [...t.d.matchAll(/M[\d.]+ ([\d.]+)H/g)].map((m) => Number(m[1]));
      assert.equal(ys.length, dati.max / dati.passo, nome);
      ys.forEach((y, i) => assert.ok(vicino(y, geo.y0 - (i + 1) * dati.passo * geo.pxMl, 0.051), `${nome}: tacca ${i + 1}`));
    }
    // I numeri della scala stanno all'altezza delle loro tacche.
    const numeri = testi(nome).filter((q) => /^\d+$/.test(q.testo) && q.ancora === 'fine');
    assert.equal(numeri.length, 2 * (dati.max / dati.ogni));
    for (const q of numeri) assert.ok(vicino(q.p.y, geo.y0 - Number(q.testo) * geo.pxMl, 0.051), `${nome}: ${q.testo}`);
    // Il sasso, nel secondo cilindro, è tutto sotto l'acqua.
    const sasso = grezze(nome).find((q) => q.t === 'poly' && q.riempi === 'grigio');
    assert.ok(sasso.punti.every((p) => p.x > geo.x[1] && p.x < geo.x[1] + 64 && p.y > geo.y0 - dati.dopo * geo.pxMl), `${nome}: sasso sott'acqua`);
  }
  const t = testi('fis-p2-immersione').map((q) => q.testo);
  assert.ok(t.includes('15 mL') && t.includes('V = 75 mL − 60 mL = 15 cm³'));
  // L'esercizio non scrive la risposta.
  assert.ok(!testi('es-fis-p2-immersione').some((q) => /12/.test(q.testo)));
});

test('le densità: barre in scala, colori giusti e numeri uguali alla fonte in ogni lingua', () => {
  const { x0, y0, passoY } = FP.BARRE;
  const g = grezze('fis-p2-densita');
  D.densita.forEach((s, i) => {
    const y = y0 + i * passoY;
    const barra = g.find((q) => q.t === 'poly' && vicino(q.punti[0].y, y) && vicino(q.punti[0].x, x0));
    assert.ok(barra, s.nome);
    assert.ok(vicino(barra.punti[1].x - x0, s.rho * D.pxDensita, 0.051), `${s.nome}: lunghezza`);
    assert.equal(barra.bordo, s.rho < 1 ? 'verde' : s.rho > 1 ? 'rosso' : 'blu');
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][s.valore], l), [s.rho], `${s.valore} (${l})`);
  });
  // Le tacche dell'asse: 0, 5, 10, 15, 20 nel punto giusto.
  for (const v of [0, 5, 10, 15, 20]) assert.ok(g.some((q) => q.t === 'testo' && q.testo === String(v) && vicino(q.p.x, x0 + v * D.pxDensita, 0.051)), String(v));
  // Il ghiaccio è meno denso dell'acqua (galleggia), l'oro circa 2,5 volte il ferro (OpenStax).
  const rho = Object.fromEntries(D.densita.map((s) => [s.nome, s.rho]));
  assert.ok(rho['fis.p2.ghiaccio'] < rho['fis.p2.acqua']);
  assert.ok(vicino(rho['fis.p2.oro'] / rho['fis.p2.ferro'], 2.5, 0.05));
});

test('Terra e Luna: la stessa massa, ma la molla si allunga in proporzione al peso, 9,81 N contro 1,62 N', () => {
  const { terra, luna, massa, pxNewton, riposo } = D.gravita;
  const { centri, attacco, scala } = FP.DINAMOMETRO;
  const g = grezze('fis-p2-terra-luna');
  const molle = g.filter((q) => q.t === 'poly' && q.chiusa === false);
  assert.equal(molle.length, 2);
  [terra, luna].forEach((gg, i) => {
    const m = molle.find((q) => vicino(q.punti[0].x, centri[i]));
    const fine = m.punti[m.punti.length - 1].y;
    assert.ok(vicino(m.punti[0].y, attacco));
    assert.ok(vicino((fine - attacco - riposo) / pxNewton, gg * massa, 0.01), `allungamento ${i}`);
    // L'indice rosso arriva alla scala proprio dove finisce la molla.
    assert.ok(g.some((q) => q.t === 'linea' && q.tinta === 'rosso' && vicino(q.da.y, fine, 0.06) && vicino(q.a.x, centri[i] + scala)), `indice ${i}`);
    // Il blocco da 1 kg è appeso alla fine della molla.
    assert.ok(g.some((q) => q.t === 'poly' && q.riempi === 'pieno' && vicino(q.punti[0].y, fine, 0.06)), `blocco ${i}`);
  });
  const allungamento = (i) => molle.find((q) => vicino(q.punti[0].x, centri[i])).punti.at(-1).y - attacco - riposo;
  assert.ok(vicino(allungamento(0) / allungamento(1), terra / luna, 0.05));
  // Le scritte: lo stesso m = 1 kg nei due lati, e il peso nella lingua giusta (P, G, W).
  assert.equal(testi('fis-p2-terra-luna').filter((q) => q.testo === 'm = 1 kg').length, 2);
  const simbolo = { it: 'P', fr: 'P', de: 'G', en: 'W' };
  for (const l of LINGUE) {
    assert.ok(DICT[l]['fis.p2.pesoTerra'].startsWith(simbolo[l] + ' = '), l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.pesoTerra'], l), [terra], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.pesoLuna'], l), [luna], l);
  }
  // NASA: la gravità della Luna è circa un sesto di quella della Terra.
  assert.ok(Math.abs(terra / luna - 6) < 0.1);
});

test('gli stati: le stesse 12 particelle, ordinate nel solido, vicine sul fondo nel liquido, sparse nel gas', () => {
  const { x, y, lato, alto, r, passo } = FP.STATI;
  const g = grezze('fis-p2-stati');
  const palline = g.filter((q) => q.t === 'cerchio' && q.r === r);
  const scatola = (s) => palline.filter((q) => q.c.x > x[s] && q.c.x < x[s] + lato);
  const dist = (a, b) => Math.hypot(a.c.x - b.c.x, a.c.y - b.c.y);
  const vicinoPiu = (lista, a) => Math.min(...lista.filter((b) => b !== a).map((b) => dist(a, b)));
  for (const s of [0, 1, 2]) {
    const ps = scatola(s);
    assert.equal(ps.length, D2.particelle, `stato ${s}`);
    for (const a of ps) {
      // Intere dentro la scatola, e mai una sopra l'altra.
      assert.ok(a.c.x - r > x[s] + 1 && a.c.x + r < x[s] + lato - 1 && a.c.y - r > y + 1 && a.c.y + r < y + alto - 1, `fuori ${s}`);
      assert.ok(vicinoPiu(ps, a) >= 2 * r, `sovrapposte ${s}`);
    }
  }
  // Solido: una griglia, ogni particella ha la vicina a esattamente un passo, e il blocco sta sul fondo.
  const solido = scatola(0);
  for (const a of solido) assert.ok(vicino(vicinoPiu(solido, a), passo, 0.11));
  assert.equal(new Set(solido.map((a) => a.c.y)).size, 3);
  assert.equal(new Set(solido.map((a) => a.c.x)).size, 4);
  // Liquido: tutte vicine (al massimo un diametro e mezzo dalla più vicina), sotto la superficie disegnata.
  const liquido = scatola(1);
  const superficie = g.find((q) => q.t === 'linea' && q.tinta === 'celeste');
  assert.ok(superficie.da.x > x[1] && superficie.a.x < x[1] + lato);
  for (const a of liquido) {
    assert.ok(vicinoPiu(liquido, a) <= 3 * r, 'liquido sparso');
    assert.ok(a.c.y - r > superficie.da.y + 0.7, 'sopra la superficie');
  }
  // Gas: lontane fra loro e sparse in tutta la scatola, ognuna con la sua freccia di movimento.
  const gas = scatola(2);
  for (const a of gas) assert.ok(vicinoPiu(gas, a) >= 4 * r, 'gas troppo fitto');
  const xs = gas.map((a) => a.c.x), ys = gas.map((a) => a.c.y);
  assert.ok(Math.max(...xs) - Math.min(...xs) >= 0.7 * lato && Math.max(...ys) - Math.min(...ys) >= 0.7 * alto);
  const frecce = g.filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, gas.length);
  for (const f of frecce) {
    const da = gas.find((a) => vicino(Math.hypot(f.da.x - a.c.x, f.da.y - a.c.y), r + 1, 0.15));
    assert.ok(da, 'freccia senza particella');
    for (const p of [f.da, f.a]) assert.ok(p.x > x[2] + 2 && p.x < x[2] + lato - 2 && p.y > y + 2 && p.y < y + alto - 2, 'freccia fuori');
  }
  // Le scritte sotto ogni scatola: forma propria solo il solido, volume proprio solido e liquido.
  const sotto = (s, k) => testi('fis-p2-stati').some((q) => q.chiave === k && vicino(q.p.x, x[s] + lato / 2));
  assert.ok(sotto(0, 'fis.p2.formaPropria') && sotto(1, 'fis.p2.formaNo') && sotto(2, 'fis.p2.formaNo'));
  assert.ok(sotto(0, 'fis.p2.volumeProprio') && sotto(1, 'fis.p2.volumeProprio') && sotto(2, 'fis.p2.volumeNo'));
});

test('le siringhe: lo stantuffo dell’aria è a 20 mL (partito da 40), quello dell’acqua resta a 40 mL', () => {
  const { x0, px, y, alto, testa } = FP.SIRINGHE;
  const g = grezze('fis-p2-siringhe');
  const teste = g.filter((q) => q.t === 'poly' && q.riempi === 'grigio' && vicino(q.punti[1].x - q.punti[0].x, testa) && vicino(q.punti[2].y - q.punti[1].y, alto - 4));
  assert.equal(teste.length, 2);
  const volume = (i) => (teste.find((q) => vicino(q.punti[0].y, y[i] + 2)).punti[0].x - x0) / px;
  assert.equal(volume(0), D2.siringa.dopoAria);
  assert.equal(volume(1), D2.siringa.dopoAcqua);
  // La riga tratteggiata dice dove stava lo stantuffo dell'aria: 40 mL.
  const prima = g.filter((q) => q.t === 'linea' && q.tratteggio);
  assert.equal(prima.length, 1);
  assert.equal((prima[0].da.x - x0) / px, D2.siringa.prima);
  assert.ok(prima[0].da.y > y[0] && prima[0].a.y < y[0] + alto);
  // L'acqua riempie da 0 allo stantuffo; i puntini dell'aria stanno tutti prima dello stantuffo.
  const acqua = g.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.equal((acqua.punti[1].x - x0) / px, D2.siringa.dopoAcqua);
  assert.ok(vicino(acqua.punti[0].x, x0));
  const puntini = g.filter((q) => q.t === 'cerchio' && q.r === 2);
  assert.ok(puntini.length >= 15);
  for (const q of puntini) assert.ok(q.c.x - q.r > x0 && q.c.x + q.r < x0 + volume(0) * px && q.c.y > y[0] && q.c.y < y[0] + alto);
  // I numeri della scala sono al loro posto, sopra ogni siringa.
  for (const yy of y) for (let m = 0; m <= D2.siringa.max; m += 10) assert.ok(testi('fis-p2-siringhe').some((q) => q.testo === String(m) && vicino(q.p.x, x0 + m * px) && q.p.y < yy));
  // Le scritte dicono gli stessi numeri del disegno, in ogni lingua.
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.siComprime'], l), [D2.siringa.prima, D2.siringa.dopoAria], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.nonSiComprime'], l), [D2.siringa.dopoAcqua], l);
  }
});

test('i passaggi di stato: sei frecce, rosse verso il disordine e blu verso l’ordine, ognuna col suo nome', () => {
  const { cx, cy, largo, alto } = FP.PASSAGGI;
  const g = grezze('fis-p2-passaggi');
  const nodo = (p) => cx.findIndex((x) => Math.abs(p.x - x) <= largo / 2 + 1 && Math.abs(p.y - cy) <= alto / 2 + 1);
  const frecce = g.filter((q) => q.t === 'freccia');
  const archi = g.filter((q) => q.t === 'path');
  assert.equal(frecce.length, 6);
  assert.equal(archi.length, 2);
  const trovate = [];
  for (const f of frecce) {
    let da;
    let a;
    const arco = archi.find((q) => q.bordo === f.tinta);
    const n = (s) => s.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const [xs, ys, , , xe, ye] = n(arco.d);
    if (vicino(f.a.x, xe) && vicino(f.a.y, ye)) {
      // La punta di un arco: l'arco parte da un riquadro e arriva nell'altro.
      da = nodo({ x: xs, y: ys });
      a = nodo({ x: xe, y: ye });
    } else {
      // Una freccia diritta fra due riquadri vicini: da che parte va?
      assert.ok(vicino(f.da.y, f.a.y));
      const sx = cx.findIndex((x) => x + largo / 2 < Math.min(f.da.x, f.a.x) && x + 140 - largo / 2 > Math.max(f.da.x, f.a.x));
      assert.ok(sx >= 0);
      [da, a] = f.a.x > f.da.x ? [sx, sx + 1] : [sx + 1, sx];
    }
    assert.ok(da >= 0 && a >= 0 && da !== a);
    // Verso il disordine (solido → liquido → gas) è rossa: assorbe calore.
    assert.equal(f.tinta, a > da ? 'rosso' : 'blu');
    trovate.push(`${da}${a}`);
    const atteso = FP.FRECCE_PASSAGGI.find((q) => q.da === da && q.a === a);
    assert.ok(testi('fis-p2-passaggi').some((q) => q.chiave === atteso.chiave && q.tinta === f.tinta), atteso.chiave);
  }
  assert.deepEqual(trovate.sort(), ['01', '02', '10', '12', '20', '21']);
  // Gli stessi nomi della lezione di chimica « I passaggi di stato ».
  assert.equal(DICT.fr['fis.p2.brinamento'], 'condensation solide');
  assert.equal(DICT.de['fis.p2.brinamento'], 'Resublimieren');
  assert.equal(DICT.en['fis.p2.brinamento'], 'deposition');
});

test('le scale di temperatura: in scala, e ogni valore in kelvin è quello in gradi Celsius più 273,15', () => {
  const { xC, xK, px } = FP.SCALE;
  const g = grezze('fis-p2-scale');
  const tacca = (x, yy) => g.some((q) => q.t === 'linea' && vicino(q.da.y, yy) && vicino(q.a.y, yy) && q.da.x < x && q.a.x > x);
  const T = D2.temperature;
  for (const t of T) {
    const yy = FP.altezzaScala(t.c);
    assert.ok(tacca(xC, yy) && tacca(xK, yy), `tacche ${t.c}`);
    for (const l of LINGUE) {
      const k = A.numeriIn(DICT[l][t.k], l);
      assert.equal(k.length, 1);
      assert.ok(vicino(k[0], t.c + 273.15, 1e-9), `${l}: ${t.k}`);
      const c = t.cChiave ? A.numeriIn(DICT[l][t.cChiave], l)[0] : Number(testi('fis-p2-scale').find((q) => vicino(q.p.y, yy) && q.p.x < xC).testo.split(' ')[0]);
      assert.ok(vicino(c, t.c, 1e-9), `${l}: ${t.c}`);
    }
  }
  // In scala: 100 gradi fra il ghiaccio che fonde e l'acqua che bolle, 273,15 fra lo zero assoluto e 0 °C.
  assert.ok(vicino(FP.altezzaScala(0) - FP.altezzaScala(100), 100 * px, 0.11));
  assert.ok(vicino(FP.altezzaScala(-273.15) - FP.altezzaScala(0), 273.15 * px, 0.11));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.formulaK'], l), [273.15], l);
  assert.equal(D2.zeroAssoluto, -273.15);
});

test('il mattone: lo stesso mattone su tre facce, impronte in vera grandezza e p = F : S per ciascuna', () => {
  const { cm, terra, impronta } = FP.MATTONE;
  const g = grezze('fis-p2-mattone');
  const ocra = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  assert.equal(ocra.length, 9);
  const rosse = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoRosso');
  assert.equal(rosse.length, 3);
  const scritte = testi('fis-p2-mattone');
  for (let i = 0; i < 3; i++) {
    // Davanti, sopra, fianco: dal disegno la larghezza, l'altezza e la profondità in centimetri.
    const [davanti, sopra] = ocra.slice(3 * i, 3 * i + 2);
    const largo = (davanti.punti[1].x - davanti.punti[0].x) / cm;
    const alto = (davanti.punti[0].y - davanti.punti[3].y) / cm;
    assert.ok(vicino(davanti.punti[0].y, terra), 'appoggiato a terra');
    const dd = sopra.punti[2].x - sopra.punti[1].x;
    assert.ok(vicino(dd, sopra.punti[1].y - sopra.punti[2].y), 'assonometria a 45°');
    const fondo = (dd * Math.SQRT2) / (FP.MATTONE.k * cm);
    // Lo stesso mattone ogni volta: 20 × 10 × 5 cm.
    assert.deepEqual([largo, alto, fondo].map((v) => Math.round(v * 10) / 10).sort((a, b) => a - b), D2.mattone.lati.slice().sort((a, b) => a - b), `mattone ${i}`);
    assert.ok(Math.abs(fondo - Math.round(fondo)) < 0.05);
    // L'impronta, vista dall'alto, ha la stessa larghezza e la profondità vera.
    const r = rosse[i];
    assert.ok(vicino(r.punti[0].y, impronta) && vicino(r.punti[0].x, davanti.punti[0].x));
    const area = ((r.punti[1].x - r.punti[0].x) / cm) * ((r.punti[2].y - r.punti[1].y) / cm);
    assert.ok(vicino(area, largo * Math.round(fondo), 1e-6));
    // Le due scritte sotto l'impronta: la superficie e la pressione, che è F diviso S in m².
    const sotto = scritte.filter((q) => vicino(q.p.x, davanti.punti[0].x + (largo * cm) / 2));
    const kArea = sotto.find((q) => q.chiave).chiave;
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][kArea], l), [Math.round(area)], `${l} ${kArea}`);
    const p = sotto.find((q) => q.testo.startsWith('p = '));
    assert.equal(p.testo, `p = ${D2.mattone.forza / (area / 10000)} Pa`);
  }
  // La forza è la stessa per tutti: tre frecce rosse verso il basso, tre volte « 20 N ».
  const frecce = g.filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 3);
  for (const f of frecce) assert.ok(f.tinta === 'rosso' && vicino(f.da.x, f.a.x) && f.a.y > f.da.y);
  assert.equal(scritte.filter((q) => q.testo === `${D2.mattone.forza} N`).length, 3);
  // Le pressioni: 1000, 2000 e 4000 Pa, cioè doppia quando la superficie è metà.
  assert.deepEqual(scritte.filter((q) => q.testo.startsWith('p = ')).map((q) => q.testo), ['p = 1000 Pa', 'p = 2000 Pa', 'p = 4000 Pa']);
  for (const l of LINGUE) assert.equal(DICT[l]['fis.p2.s200'][0], l === 'de' || l === 'en' ? 'A' : 'S', l);
});

test('le direzioni: a 1, 2 e 3 m quattro frecce uguali, lunghe in proporzione alla pressione dell’acqua', () => {
  const { superficie, pxMetro, pxKPa, r, x0, x1, fondo } = FP.DIREZIONI;
  const g = grezze('fis-p2-direzioni');
  const frecce = g.filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 12);
  const lunghezze = [];
  D3.profondita.forEach((h, i) => {
    const y = superficie + h * pxMetro;
    const punto = g.find((q) => q.t === 'cerchio' && q.r === r && vicino(q.c.y, y));
    assert.ok(punto, `punto a ${h} m`);
    const sue = frecce.filter((f) => vicino(Math.hypot(f.da.x - punto.c.x, f.da.y - punto.c.y), r + 2, 0.01));
    assert.equal(sue.length, 4, `quattro frecce a ${h} m`);
    // Una per direzione: destra, sinistra, giù, su.
    const versi = sue.map((f) => `${Math.sign(Math.round(f.a.x - f.da.x))},${Math.sign(Math.round(f.a.y - f.da.y))}`).sort();
    assert.deepEqual(versi, ['-1,0', '0,-1', '0,1', '1,0']);
    const l = sue.map((f) => Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y));
    for (const x of l) assert.ok(vicino(x, l[0], 0.11), 'frecce uguali');
    assert.ok(vicino(l[0], (h * D3.acqua * D3.g / 1000) * pxKPa, 0.11));
    lunghezze.push(l[0]);
    for (const f of sue) assert.ok(f.a.x > x0 + 2 && f.a.x < x1 - 2 && f.a.y > superficie + 2 && f.a.y < fondo - 2, 'freccia nella vasca');
    assert.ok(testi('fis-p2-direzioni').some((q) => q.testo === `${h} m` && vicino(q.p.y, y)));
  });
  assert.ok(vicino(lunghezze[1] / lunghezze[0], 2, 0.02) && vicino(lunghezze[2] / lunghezze[0], 3, 0.02), 'doppia a 2 m, tripla a 3 m');
  for (const l of LINGUE) ['fis.p2.k981', 'fis.p2.k1962', 'fis.p2.k2943'].forEach((k, i) => assert.deepEqual(A.numeriIn(DICT[l][k], l), [Math.round(9.81 * (i + 1) * 100) / 100], `${l} ${k}`));
});

test('il torchio: pistoni alla stessa altezza, superficie 5 volte più grande e forza 5 volte più grande', () => {
  const { pxCm2, pistone } = FP.TORCHIO;
  const g = grezze('fis-p2-torchio');
  const pistoni = g.filter((q) => q.t === 'poly' && q.riempi === 'grigio').sort((a, b) => a.punti[0].x - b.punti[0].x);
  assert.equal(pistoni.length, 2);
  for (const q of pistoni) assert.ok(vicino(q.punti[0].y, pistone), 'stessa altezza');
  const larghi = pistoni.map((q) => q.punti[1].x - q.punti[0].x);
  assert.ok(vicino(larghi[0] / pxCm2, D3.torchio.s1) && vicino(larghi[1] / pxCm2, D3.torchio.s2));
  const t = testi('fis-p2-torchio');
  const f1 = Number(t.find((q) => q.testo.startsWith('F₁')).testo.match(/= (\d+)/)[1]);
  const f2 = Number(t.find((q) => q.testo.startsWith('F₂')).testo.match(/= (\d+)/)[1]);
  assert.equal(f1, D3.torchio.f1);
  // F₁ : S₁ = F₂ : S₂, cioè la stessa pressione nei due pistoni.
  assert.ok(vicino(f1 / larghi[0], f2 / larghi[1], 1e-9));
  const frecce = g.filter((q) => q.t === 'freccia');
  const centro = (q) => (q.punti[0].x + q.punti[1].x) / 2;
  assert.ok(frecce.some((f) => f.tinta === 'rosso' && vicino(f.da.x, centro(pistoni[0])) && f.a.y > f.da.y), 'F₁ verso il basso');
  assert.ok(frecce.some((f) => f.tinta === 'verde' && vicino(f.da.x, centro(pistoni[1])) && f.a.y < f.da.y), 'F₂ verso l’alto');
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.s1'], l), [D3.torchio.s1]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.s2'], l), [D3.torchio.s2]);
    assert.equal(DICT[l]['fis.p2.s1'][0], l === 'de' || l === 'en' ? 'A' : 'S');
  }
});

test('Stevino: tre recipienti diversi, la stessa altezza d’acqua e la stessa pressione sul fondo', () => {
  const { fondo, pxMetro } = FP.STEVINO;
  const g = grezze('fis-p2-stevino');
  const acque = g.filter((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.equal(acque.length, 3);
  const area = (pp) => Math.abs(pp.reduce((s2, a, i) => s2 + a.x * pp[(i + 1) % pp.length].y - pp[(i + 1) % pp.length].x * a.y, 0)) / 2;
  const aree = acque.map((q) => area(q.punti));
  for (const q of acque) {
    const ys = q.punti.map((a) => a.y);
    assert.ok(vicino(Math.max(...ys), fondo) && vicino(fondo - Math.min(...ys), D3.stevino.h * pxMetro), 'altezza 1 m');
  }
  // Forme e quantità d'acqua diverse: le aree sono tutte diverse.
  assert.equal(new Set(aree.map((a) => Math.round(a))).size, 3);
  const pf = testi('fis-p2-stevino').filter((q) => q.chiave === 'fis.p2.p981');
  assert.equal(pf.length, 3);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.p981'], l), [Math.round(FP.pressioneAcqua(D3.stevino.h) / 10) / 100], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.stessaAltezza'], l), [D3.stevino.h], l);
  }
  assert.ok(g.some((q) => q.t === 'linea' && q.tratteggio && vicino(q.da.y, fondo - pxMetro)), 'il pelo dell’acqua alla stessa altezza');
});

test('Archimede: in acqua la molla si accorcia della spinta, uguale al peso dell’acqua spostata', () => {
  const { centri, attacco, riposo, pxNewton, sasso, pelo, vasca } = FP.ARCHIMEDE;
  const g = grezze('fis-p2-archimede');
  const molle = g.filter((q) => q.t === 'poly' && q.chiusa === false && q.punti.length > 6);
  assert.equal(molle.length, 2);
  const forza = (i) => (molle.find((q) => vicino(q.punti[0].x, centri[i])).punti.at(-1).y - attacco - riposo) / pxNewton;
  const peso = (D3.sasso.volumeCm3 * D3.sasso.densita / 1000) * D3.g;
  const spinta = (D3.sasso.volumeCm3 / 1000) * D3.acqua / 1000 * D3.g;
  assert.ok(vicino(forza(0), peso, 0.004), `in aria ${forza(0)}`);
  assert.ok(vicino(forza(1), peso - spinta, 0.004), `in acqua ${forza(1)}`);
  assert.ok(vicino(forza(0) - forza(1), 0.981, 0.006));
  // Il sasso di destra è tutto sott'acqua e non tocca il fondo; quello di sinistra è fuori dalla vasca.
  const sassi = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra' && vicino(q.punti[1].x - q.punti[0].x, sasso[0]));
  assert.equal(sassi.length, 2);
  const destra = sassi.find((q) => q.punti[0].x > 200);
  assert.ok(destra.punti[0].y > pelo + 2 && destra.punti[2].y < vasca[3] - 2);
  assert.ok(sassi.find((q) => q.punti[0].x < 200).punti[1].x < vasca[0]);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.r2943'], l), [2.943]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.r1962'], l), [1.962]);
    const [a, b, c] = A.numeriIn(DICT[l]['fis.p2.spinta'], l);
    assert.ok(vicino(a, 2.943) && vicino(b, 1.962) && vicino(c, 0.981) && vicino(a - b, c, 1e-9), l);
  }
  assert.ok(vicino(peso, 2.943, 1e-9) && vicino(spinta, 0.981, 1e-9));
});

test('il galleggiamento: la parte sott’acqua è ρ del corpo diviso ρ dell’acqua, e il ferro sta sul fondo', () => {
  const { pelo, fondo, lato, x } = FP.GALLEGGIA;
  const g = grezze('fis-p2-galleggia');
  FP.CORPI_GALLEGGIA.forEach((c, i) => {
    const cubo = g.find((q) => q.t === 'poly' && q.riempi === c.riempi && vicino(q.punti[0].x, x[i]));
    assert.ok(cubo && vicino(cubo.punti[1].x - cubo.punti[0].x, lato) && vicino(cubo.punti[2].y - cubo.punti[1].y, lato));
    const giu = cubo.punti[2].y;
    if (c.rho < 1) assert.ok(vicino((giu - pelo) / lato, c.rho, 0.002), `${c.nome}: ${(giu - pelo) / lato}`);
    else assert.ok(vicino(giu, fondo), 'il ferro sul fondo');
    const rho = D.densita.find((d) => d.nome === c.nome).rho;
    assert.equal(rho, c.rho);
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][c.valore], l), [c.rho]);
  });
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.sotto24'], l), [24]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.sotto917'], l), [91.7]);
  }
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p2-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P2;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…15, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 15 }, (_, i) => i + 1));
  // In ogni lingua, i numeri scritti sotto il nome del blocco sono proprio le sue lezioni.
  const espandi = (s) => {
    const r = s.match(/(\d+)–(\d+)/);
    if (r) return Array.from({ length: Number(r[2]) - Number(r[1]) + 1 }, (_, i) => Number(r[1]) + i);
    return (s.match(/\d+/g) || []).map(Number);
  };
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    const titolo = t.find((q) => q.chiave === b.chiave);
    assert.equal(titolo.testo, String(i + 1), `${b.chiave}: numerato ${i + 1}`);
    assert.ok(vicino(titolo.p.x, x) && vicino(titolo.p.y, y - 8), `${b.chiave}: nel suo riquadro`);
    const lez = t.find((q) => q.chiave === b.lezioni);
    assert.ok(vicino(lez.p.x, x) && vicino(lez.p.y, y + 10), `${b.lezioni}: sotto il nome`);
    for (const l of LINGUE) assert.deepEqual(espandi(DICT[l][b.lezioni]), b.numeri, `${b.lezioni} (${l})`);
    const r = grezze(nome).find((q) => q.t === 'poly' && q.riempi === b.riempi && vicino(q.punti[0].x, x - largo / 2) && vicino(q.punti[0].y, y - alto / 2));
    assert.ok(r, `${b.chiave}: il riquadro`);
    // Il riquadro sta dentro la figura e non tocca l'ellisse del centro.
    assert.ok(x - largo / 2 >= 2 && x + largo / 2 <= 398, `${b.chiave}: dentro la figura`);
  });
  // Sei raggi: ognuno parte dal bordo dell'ellisse e arriva al bordo di un riquadro diverso.
  const raggi = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  assert.equal(raggi.length, 6);
  const sullEllisse = (p) => vicino(((p.x - centro.x) / centro.rx) ** 2 + ((p.y - centro.y) / centro.ry) ** 2, 1, 0.03);
  const sulRiquadro = (p, [x, y]) => {
    const dx = Math.abs(p.x - x) - largo / 2, dy = Math.abs(p.y - y) - alto / 2;
    return (Math.abs(dx) <= 0.06 && dy <= 0.06) || (Math.abs(dy) <= 0.06 && dx <= 0.06);
  };
  const toccati = raggi.map((q) => {
    assert.ok(sullEllisse(q.da), 'il raggio parte dall’ellisse');
    const i = centri.findIndex((c) => sulRiquadro(q.a, c));
    assert.ok(i >= 0, 'il raggio arriva a un riquadro');
    return i;
  });
  assert.deepEqual(toccati.sort(), [0, 1, 2, 3, 4, 5]);
  assert.ok(t.some((q) => q.chiave === 'fis.p2.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p2.mappaCentro'], l), [2], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p2.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p2.'));
  assert.equal(chiavi.length, 102);
  for (const k of chiavi) for (const l of LINGUE) assert.ok(DICT[l][k], `${k} (${l})`);
  for (const nome of NOMI) for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
  // In francese la densità con l'unità si chiama « masse volumique », come nelle lezioni.
  assert.ok(DICT.fr['fis.p2.densitaDid'].includes('masse volumique'));
});

// ---------------------------------------------------------------------------
// Terzo: le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, un arco o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['es-fis-p2-immersione', 'fis-p2-archimede', 'fis-p2-bilancia', 'fis-p2-densita', 'fis-p2-direzioni', 'fis-p2-galleggia', 'fis-p2-immersione', 'fis-p2-mappa', 'fis-p2-mattone', 'fis-p2-particelle', 'fis-p2-passaggi', 'fis-p2-scale', 'fis-p2-siringhe', 'fis-p2-stati', 'fis-p2-stevino', 'fis-p2-terra-luna', 'fis-p2-torchio']);
});
