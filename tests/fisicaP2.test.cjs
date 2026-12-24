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

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p2.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p2.'));
  assert.equal(chiavi.length, 32);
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
  assert.deepEqual(NOMI.slice().sort(), ['es-fis-p2-immersione', 'fis-p2-bilancia', 'fis-p2-densita', 'fis-p2-immersione', 'fis-p2-particelle', 'fis-p2-terra-luna']);
});
