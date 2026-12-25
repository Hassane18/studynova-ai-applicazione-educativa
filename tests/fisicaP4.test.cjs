// Le figure del corso completo di fisica, parte 4 (fis-p4-*, es-fis-p4-*).
// Primo: ogni figura riletta dal disegno (il carrello della cinematica e della dinamica, le forze in
// scala sulla carta a quadretti, i tre effetti di una forza, le forze di contatto e a distanza, il peso
// che punta verso il centro della Terra). Secondo: le parole nelle quattro lingue, con i numeri scritti
// come li scrive ogni lingua. Terzo: le scritte, che non devono toccarsi né toccare i contorni, in
// nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP4.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p4-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const lunghezza = (f) => Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y);
const D = FP.DATI_P4A;

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('la dinamica: sopra il carrello sta dove dice x = ½ · a · t², sotto la forza di 20 N su 10 kg dà la stessa a', () => {
  const { x0, pxMetro, strada, largo, pxV, largo2, pxN } = FP.DINAMICA;
  const { tempi, a, massa, forza } = D.dinamica;
  const g = grezze('fis-p4-dinamica');
  const t = testi('fis-p4-dinamica');
  const larghi = (w) => g.filter((q) => q.t === 'poly' && q.chiusa && vicino(q.punti[1].x - q.punti[0].x, w));
  const carrelli = larghi(largo).filter((q) => q.punti[2].y < 126).sort((p, q) => p.punti[0].x - q.punti[0].x);
  assert.equal(carrelli.length, tempi.length);
  const verdi = frecce('fis-p4-dinamica', 'verde');
  carrelli.forEach((q, i) => {
    const centro = (q.punti[0].x + q.punti[1].x) / 2;
    const tt = tempi[i];
    const metri = (centro - x0) / pxMetro;
    assert.ok(vicino(metri, 0.5 * a * tt * tt), `t = ${tt} s: il carrello sta a ½ · a · t²`);
    assert.ok(q.punti[2].y < strada, 'il carrello sta sopra la strada');
    const v = a * tt;
    assert.ok(t.some((s) => s.testo === `t = ${tt} s` && vicino(s.p.x, centro) && s.p.y < q.punti[0].y), `t = ${tt} s sopra`);
    assert.ok(t.some((s) => s.testo === `v = ${v} m/s` && vicino(s.p.x, centro) && s.p.y < q.punti[0].y), `v = ${v} m/s sopra`);
    assert.ok(t.some((s) => s.testo === `${metri} m` && vicino(s.p.x, centro) && s.p.y > strada), `${metri} m sotto la strada`);
    const f = verdi.find((v2) => vicino(v2.da.x, q.punti[1].x, 0.06));
    if (v === 0) assert.equal(f, undefined, 'da fermo nessuna freccia della velocità');
    else {
      assert.ok(f, `t = ${tt} s: la freccia della velocità parte dal muso`);
      assert.ok(vicino(f.da.y, f.a.y) && f.a.x > f.da.x, 'la velocità va verso destra');
      assert.ok(vicino(lunghezza(f), v * pxV, 0.1), 'la freccia è lunga in proporzione alla velocità');
    }
  });
  // La velocità cresce di a ogni secondo: è la a scritta in mezzo.
  assert.ok(t.some((s) => s.testo === `a = ${a} m/s²`));
  assert.equal(carrelli.at(-1).riempi, 'pienoRosso');
  // Sotto: il carrello di 10 kg spinto da una freccia rossa di 20 N, lunga forza · pxN, che arriva al suo fianco.
  const [grande] = larghi(largo2);
  assert.ok(grande && grande.punti[0].y > 126);
  assert.ok(t.some((s) => s.testo === `${massa} kg`));
  const rosse = frecce('fis-p4-dinamica', 'rosso');
  assert.equal(rosse.length, 1);
  assert.ok(vicino(rosse[0].a.x, grande.punti[0].x, 0.06) && rosse[0].a.x > rosse[0].da.x, 'la forza spinge il fianco sinistro');
  assert.ok(vicino(lunghezza(rosse[0]), forza * pxN, 0.1));
  assert.ok(t.some((s) => s.testo === `F = ${forza} N`));
  // Dinamica e cinematica d'accordo: F : m è proprio l'accelerazione del carrello di sopra.
  assert.equal(forza / massa, a);
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.aDaF'], l), [forza, massa, a], l);
  assert.ok(DICT.en['fis.p4.aDaF'].includes('÷') && !DICT.it['fis.p4.aDaF'].includes('÷'));
});

test('le forze in scala: 4 quadretti fanno 40 N, 3 quadretti 30 N; il pallino è il punto di applicazione', () => {
  const { x0, y0, lato, colonne, righe, scatola } = FP.SCALA;
  const { newtonQuadretto, f1, f2 } = D.scala;
  const g = grezze('fis-p4-scala');
  const t = testi('fis-p4-scala');
  // La carta a quadretti: tutte le righe e le colonne, ogni lato lungo un quadretto.
  const griglia = g.find((q) => q.t === 'path' && q.bordo === 'tenue');
  const verticali = [...griglia.d.matchAll(/M(\d+(?:\.\d+)?) \d+(?:\.\d+)?V/g)].map((m) => Number(m[1]));
  assert.deepEqual(verticali, Array.from({ length: colonne + 1 }, (_, i) => x0 + i * lato));
  const orizzontali = [...griglia.d.matchAll(/M\d+(?:\.\d+)? (\d+(?:\.\d+)?)H/g)].map((m) => Number(m[1]));
  assert.deepEqual(orizzontali, Array.from({ length: righe + 1 }, (_, j) => y0 + j * lato));
  const rossa = frecce('fis-p4-scala', 'rosso')[0];
  const blu = frecce('fis-p4-scala', 'blu')[0];
  assert.ok(vicino((lunghezza(rossa) / lato) * newtonQuadretto, f1), 'F₁ letta in quadretti');
  assert.ok(vicino((lunghezza(blu) / lato) * newtonQuadretto, f2), 'F₂ letta in quadretti');
  assert.ok(vicino(rossa.da.y, rossa.a.y) && rossa.a.x > rossa.da.x, 'F₁ orizzontale verso destra');
  assert.ok(vicino(blu.da.x, blu.a.x) && blu.a.y < blu.da.y, 'F₂ verticale verso l’alto');
  // Le frecce partono dai lati della scatola, a metà, e restano dentro la carta.
  assert.ok(vicino(rossa.da.x, scatola.x + scatola.lato) && vicino(rossa.da.y, scatola.y + scatola.lato / 2));
  assert.ok(vicino(blu.da.x, scatola.x + scatola.lato / 2) && vicino(blu.da.y, scatola.y));
  for (const f of [rossa, blu]) {
    assert.ok(f.a.x <= x0 + colonne * lato && f.a.y >= y0, 'la punta sta sulla carta');
    assert.ok(g.some((q) => q.t === 'cerchio' && vicino(q.c.x, f.da.x) && vicino(q.c.y, f.da.y) && q.riempi === f.tinta), 'il pallino del punto di applicazione');
  }
  assert.ok(t.some((s) => s.testo === `F₁ = ${f1} N` && s.tinta === 'rosso' && vicino(s.p.y, rossa.a.y)));
  assert.ok(t.some((s) => s.testo === `F₂ = ${f2} N` && s.tinta === 'blu' && vicino(s.p.y, blu.a.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.quadretto'], l), [1, newtonQuadretto], l);
  // La linea di richiamo parte dal pallino rosso e arriva alla scritta del punto di applicazione.
  const richiamo = g.find((q) => q.t === 'linea' && vicino(q.da.x, rossa.da.x) && q.a.y > q.da.y);
  const app = t.find((s) => s.chiave === 'fis.p4.applicazione');
  assert.ok(richiamo && vicino(app.p.x, richiamo.a.x) && app.p.y > richiamo.a.y);
});

test('gli effetti di una forza: più veloce, curva verso il centro, molla più lunga', () => {
  const { foto, curva, muro, riposo, tesa, yRiposo, yTesa } = FP.EFFETTI;
  const g = grezze('fis-p4-effetti');
  const palle = g.filter((q) => q.t === 'cerchio' && q.r === foto.r);
  // 1. Le foto della palla spinta: distanze che crescono sempre della stessa quantità.
  const prime = palle.filter((q) => q.c.x < 133).map((q) => q.c.x).sort((a, b) => a - b);
  assert.deepEqual(prime, D.effetti.foto);
  const passi = prime.slice(1).map((x, i) => x - prime[i]);
  const salti = passi.slice(1).map((p, i) => p - passi[i]);
  assert.ok(salti.every((s) => s > 0 && vicino(s, salti[0])), 'moto uniformemente accelerato');
  const rosse = frecce('fis-p4-effetti', 'rosso');
  const r1 = rosse.find((f) => f.da.x < 133);
  assert.ok(vicino(r1.da.y, r1.a.y) && r1.a.x > r1.da.x, 'la forza spinge nel verso del moto');
  // 2. Le foto della palla che curva: tutte sul percorso, alla stessa distanza lungo il percorso.
  const { x0, cx, cy, r } = curva;
  const seconde = palle.filter((q) => q.c.x > 133 && q.c.x < 267);
  assert.equal(seconde.length, 6);
  const sulPercorso = (p) => (vicino(p.y, cy - r) && p.x >= x0 && p.x <= cx) || (vicino(Math.hypot(p.x - cx, p.y - cy), r, 0.1) && p.x >= cx);
  for (const q of seconde) assert.ok(sulPercorso(q.c), 'la foto sta sul percorso');
  const ascissa = (p) => (p.x <= cx && vicino(p.y, cy - r) ? p.x - x0 : cx - x0 + r * (Math.PI / 2 - Math.atan2(cy - p.y, p.x - cx)));
  const s = seconde.map((q) => ascissa(q.c)).sort((a, b) => a - b);
  for (let i = 1; i < s.length; i++) assert.ok(vicino(s[i] - s[i - 1], curva.passo, 0.15), 'rapidità costante');
  const r2 = rosse.find((f) => f.da.x > 133 && f.da.x < 267);
  assert.ok(vicino(Math.hypot(r2.da.x - cx, r2.da.y - cy), r, 0.1), 'la forza agisce su una foto della curva');
  const croce = (r2.a.x - r2.da.x) * (cy - r2.da.y) - (r2.a.y - r2.da.y) * (cx - r2.da.x);
  assert.ok(Math.abs(croce) < 2 * lunghezza(r2), 'la forza punta verso il centro della curva');
  assert.ok(Math.hypot(r2.a.x - cx, r2.a.y - cy) < r, 'verso il centro, non verso l’esterno');
  // 3. La molla: a riposo arriva alla linea tratteggiata, tirata è più lunga e la forza tira via dal muro.
  const molle = g.filter((q) => q.t === 'poly' && q.chiusa === false);
  const aRiposo = molle.find((q) => vicino(q.punti[0].y, yRiposo));
  const tirata = molle.find((q) => vicino(q.punti[0].y, yTesa));
  assert.ok(vicino(aRiposo.punti[0].x, muro) && vicino(aRiposo.punti.at(-1).x, riposo));
  assert.ok(vicino(tirata.punti[0].x, muro) && vicino(tirata.punti.at(-1).x, tesa) && tesa > riposo);
  assert.ok(g.some((q) => q.t === 'linea' && q.tratteggio && vicino(q.da.x, riposo) && vicino(q.a.x, riposo)));
  const r3 = rosse.find((f) => f.da.x > 267);
  assert.ok(vicino(r3.da.x, tesa) && vicino(r3.da.y, yTesa) && r3.a.x > r3.da.x, 'la forza tira la molla via dal muro');
  assert.equal(rosse.length, 3);
});

test('contatto e distanza: a sinistra la forza parte dove c’è il contatto, a destra c’è aria fra i due corpi', () => {
  const { divisore, cassa, corda, magnete, pallina, mela, terra2 } = FP.CONTATTO;
  const rosse = frecce('fis-p4-contatto', 'rosso');
  assert.equal(rosse.length, 4);
  const sinistra = rosse.filter((f) => f.da.x < divisore);
  const destra = rosse.filter((f) => f.da.x > divisore);
  assert.equal(sinistra.length, 2);
  assert.equal(destra.length, 2);
  // La mano: la freccia parte dal fianco della cassa, dove arriva il braccio, e spinge verso destra.
  const [kx, ky, , kh] = cassa;
  const g = grezze('fis-p4-contatto');
  const mano = sinistra.find((f) => vicino(f.da.x, kx));
  assert.ok(mano && mano.da.y > ky && mano.da.y < ky + kh && mano.a.x > mano.da.x);
  assert.ok(g.some((q) => q.t === 'linea' && vicino(q.a.x, kx) && q.a.y > ky && q.a.y < ky + kh), 'il braccio tocca la cassa');
  // La corda: la freccia parte dove la corda tocca il blocco e tira verso l'alto, lungo la corda.
  const filo = sinistra.find((f) => vicino(f.da.x, corda[0]) && vicino(f.da.y, corda[1]));
  assert.ok(filo && filo.a.y < filo.da.y && vicino(filo.a.x, filo.da.x));
  assert.ok(g.some((q) => q.t === 'linea' && vicino(q.da.x, corda[0]) && vicino(q.a.x, corda[0]) && vicino(q.a.y, corda[1])), 'la corda arriva al blocco');
  // Il magnete: la forza sulla pallina punta verso il magnete, e fra i due resta un tratto d'aria.
  const [mx, my, mw, mh] = magnete;
  const mag = destra.find((f) => vicino(f.da.x, pallina.c.x) && vicino(f.da.y, pallina.c.y));
  assert.ok(mag && mag.a.x < mag.da.x && vicino(mag.a.y, my + mh / 2), 'attira verso il magnete');
  assert.ok(pallina.c.x - pallina.r - (mx + mw) >= 20, 'aria fra magnete e pallina');
  assert.ok(mag.a.x > mx + mw, 'la freccia non entra nel magnete');
  // La mela: il peso punta in basso, e la mela non tocca né il ramo né il suolo.
  const giu = destra.find((f) => vicino(f.da.x, mela.c.x) && vicino(f.da.y, mela.c.y));
  assert.ok(giu && giu.a.y > giu.da.y && vicino(giu.a.x, giu.da.x));
  assert.ok(mela.c.y - mela.r > 150 && giu.a.y < terra2, 'nessun contatto');
  assert.ok(testi('fis-p4-contatto').some((s) => s.chiave === 'fis.p4.contatto' && s.p.x < divisore));
  assert.ok(testi('fis-p4-contatto').some((s) => s.chiave === 'fis.p4.distanza' && s.p.x > divisore));
});

test('il peso: quattro frecce uguali, ognuna prolungata passa per il centro della Terra', () => {
  const { c, r, pallina, freccia } = FP.TERRA;
  const g = grezze('fis-p4-peso');
  const t = testi('fis-p4-peso');
  const rosse = frecce('fis-p4-peso', 'rosso');
  assert.equal(rosse.length, D.peso.luoghi.length);
  D.peso.luoghi.forEach((l) => {
    const ang = (FP.angoloLuogo(l.lat, l.lato) * Math.PI) / 180;
    const atteso = { x: c.x + (r + pallina) * Math.cos(ang), y: c.y - (r + pallina) * Math.sin(ang) };
    const f = rosse.find((q) => vicino(q.da.x, atteso.x, 0.06) && vicino(q.da.y, atteso.y, 0.06));
    assert.ok(f, `${l.chiave ?? l.testo}: la freccia parte dal corpo appoggiato sulla Terra`);
    assert.ok(g.some((q) => q.t === 'cerchio' && q.r === pallina && vicino(q.c.x, f.da.x) && vicino(q.c.y, f.da.y)));
    // Allineata con il centro e rivolta verso il centro.
    const croce = (f.a.x - f.da.x) * (c.y - f.da.y) - (f.a.y - f.da.y) * (c.x - f.da.x);
    assert.ok(Math.abs(croce) < 0.1 * freccia * r, `${l.chiave ?? l.testo}: allineata con il centro`);
    assert.ok(Math.hypot(f.a.x - c.x, f.a.y - c.y) < Math.hypot(f.da.x - c.x, f.da.y - c.y), 'punta verso il centro');
    assert.ok(vicino(lunghezza(f), freccia, 0.15), 'la stessa lunghezza: corpi uguali, peso quasi uguale');
    // La linea tratteggiata continua la freccia fino al centro.
    assert.ok(g.some((q) => q.t === 'linea' && q.tratteggio && vicino(q.da.x, f.a.x) && vicino(q.da.y, f.a.y) && vicino(q.a.x, c.x) && vicino(q.a.y, c.y)));
    // Il nome del luogo vicino al suo corpo.
    const nome = t.find((s) => (l.chiave ? s.chiave === l.chiave : s.testo === l.testo));
    assert.ok(nome && Math.hypot(nome.p.x - f.da.x, nome.p.y - f.da.y) < 32, `${l.chiave ?? l.testo}: il nome accanto`);
  });
  // Lugano sta a 46° di latitudine, come dice swisstopo (46,008°).
  assert.equal(D.peso.luoghi.find((l) => l.testo === 'Lugano').lat, Math.round(46.00806));
  assert.ok(g.some((q) => q.t === 'cerchio' && q.r === r && vicino(q.c.x, c.x) && vicino(q.c.y, c.y)));
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p4.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p4.'));
  assert.equal(chiavi.length, 24);
  for (const k of chiavi) for (const l of LINGUE) assert.ok(DICT[l][k], `${k} (${l})`);
  for (const nome of NOMI) {
    const did = F.figura(nome).didascaliaChiave;
    if (did) for (const l of LINGUE) assert.ok(DICT[l][did], `${nome}: ${did} (${l})`);
    for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
  }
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p4-contatto', 'fis-p4-dinamica', 'fis-p4-effetti', 'fis-p4-peso', 'fis-p4-scala']);
});
