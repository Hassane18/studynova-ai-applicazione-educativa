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

// ---------------------------------------------------------------------------
// Lezioni 6–10: massa e peso, forza elastica, legge di Hooke, attrito, forza normale
// ---------------------------------------------------------------------------

const DB = FP.DATI_P4B;

// La scala di un grafico fatto con « piano », riletta dai numeri sugli assi (corpo 11, solo cifre):
// quelli dell'asse x sono centrati sotto la tacca, quelli dell'asse y finiscono a sinistra, 4 punti sotto la tacca.
function scalaAssi(nome) {
  const n = testi(nome).filter((q) => q.corpo === 11 && /^\d+$/.test(q.testo));
  const retta = (arr, k, sp) => {
    const o = arr.slice().sort((a, b) => Number(a.testo) - Number(b.testo));
    const v0 = Number(o[0].testo), v1 = Number(o[o.length - 1].testo);
    const b = (o[o.length - 1].p[k] - o[0].p[k]) / (v1 - v0);
    const a = o[0].p[k] - sp - b * v0;
    for (const q of o) assert.ok(vicino(a + b * Number(q.testo) + sp, q.p[k], 0.2), `${nome}: numero ${q.testo} fuori scala`);
    return { a, b };
  };
  const x = retta(n.filter((q) => q.ancora === 'mezzo'), 'x', 0);
  const y = retta(n.filter((q) => q.ancora === 'fine'), 'y', 4);
  return { x: (px) => (px - x.a) / x.b, y: (px) => (px - y.a) / y.b };
}
// I numeri degli assi sono scritti al decimo di punto: la scala riletta è giusta al decimo di unità.
const arrotonda = (v) => Math.round(v * 10) / 10 + 0;
const leggi = (S, q) => [arrotonda(S.x(q.x)), arrotonda(S.y(q.y))];

test('massa e peso: sulla Luna il peso è circa un sesto, ma la stessa spinta dà la stessa accelerazione', () => {
  const nome = 'fis-p4-inerzia';
  const { massa, forza, gTerra, gLuna, pxN } = DB.inerzia;
  const { centri, y, largo, alto } = FP.INERZIA;
  const g = grezze(nome);
  const t = testi(nome);
  const blocchi = g.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  assert.equal(blocchi.length, 2);
  [gTerra, gLuna].forEach((gg, i) => {
    const x = centri[i];
    const b = blocchi.find((q) => vicino(Math.min(...q.punti.map((p) => p.x)), x - largo / 2));
    assert.ok(b && vicino(Math.max(...b.punti.map((p) => p.y)) - Math.min(...b.punti.map((p) => p.y)), alto), `blocco ${i}`);
    // Il peso: blu, verticale verso il basso, dal centro del blocco, lungo m · g in scala.
    const peso = frecce(nome, 'blu').find((f) => vicino(f.da.x, x) && vicino(f.da.y, y));
    assert.ok(peso && vicino(peso.a.x, x) && peso.a.y > peso.da.y, `peso ${i}`);
    assert.ok(vicino(lunghezza(peso) / pxN, massa * gg, 0.1), `peso ${i} in scala`);
    assert.ok(t.some((s) => s.testo === `≈ ${Math.round(massa * gg)} N` && s.tinta === 'blu' && vicino(s.p.y, peso.a.y)));
    // La spinta: rossa, orizzontale verso destra, finisce sulla faccia sinistra del blocco; uguale nei due luoghi.
    const spinta = frecce(nome, 'rosso').find((f) => vicino(f.a.x, x - largo / 2) && vicino(f.a.y, y));
    assert.ok(spinta && vicino(spinta.da.y, y) && vicino(spinta.a.y, y) && spinta.da.x < spinta.a.x, `spinta ${i}`);
    assert.ok(vicino(lunghezza(spinta) / pxN, forza, 0.05), `spinta ${i} in scala`);
    assert.ok(t.some((s) => s.testo === `${forza} N` && s.tinta === 'rosso' && vicino(s.p.x, x - largo / 2 - (forza * pxN) / 2)));
    assert.ok(t.some((s) => s.testo === `${massa} kg` && vicino(s.p.x, x) && s.p.y < y - alto / 2));
  });
  // Il peso sulla Terra è circa 6 volte quello sulla Luna; la massa (10 kg) è scritta uguale nei due posti.
  assert.equal(Math.round(gTerra / gLuna), 6);
  const lung = frecce(nome, 'blu').filter((f) => vicino(f.da.y, y)).map(lunghezza).sort((a, b) => b - a);
  assert.equal(lung.length, 2);
  assert.equal(Math.round(lung[0] / lung[1]), 6);
  // Nessuna forza normale qui: arriva nella lezione 10.
  assert.equal(frecce(nome, 'verde').length, 0);
  // a = F : m nelle quattro lingue, e la divisione col simbolo ÷ solo in inglese.
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.aInerzia'], l), [forza, massa, forza / massa], l);
    assert.equal(DICT[l]['fis.p4.aInerzia'].includes('÷'), l === 'en', l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.inerziaDid'], l), [massa], l);
  }
  assert.equal(t.filter((s) => s.chiave === 'fis.p4.aInerzia').length, 2);
});

test('la forza elastica: opposta alla deformazione, 2 N per ogni cm; la mano la equilibra', () => {
  const nome = 'fis-p4-elastica';
  const { k, tirata, compressa } = DB.elastica;
  const { muro, riposo, righe, pxCm, lato, pxN } = FP.ELASTICA;
  const g = grezze(nome);
  const t = testi(nome);
  const molle = g.filter((q) => q.t === 'poly' && q.chiusa === false);
  const blocchi = g.filter((q) => q.t === 'poly' && q.riempi === 'pieno');
  [0, tirata, -compressa].forEach((cm, i) => {
    const y = righe[i];
    const x = riposo + cm * pxCm;
    // La molla va dal muro al blocco, e il blocco sta spostato di cm centimetri dal trattino del riposo.
    const m = molle.find((q) => vicino(q.punti[0].y, y));
    assert.ok(vicino(m.punti[0].x, muro) && vicino(m.punti[m.punti.length - 1].x, x), `molla ${i}`);
    const b = blocchi.find((q) => vicino(Math.min(...q.punti.map((p) => p.x)), x) && vicino(Math.min(...q.punti.map((p) => p.y)), y - lato / 2));
    assert.ok(b, `blocco ${i}`);
    assert.ok(g.some((q) => q.t === 'linea' && q.tratteggio && vicino(q.da.x, riposo) && q.da.y < y && q.a.y > y), `riposo ${i}`);
    const rosse = frecce(nome, 'rosso').filter((f) => vicino(f.da.y, y));
    const blu = frecce(nome, 'blu').filter((f) => f.da.y < y && f.da.y > y - lato);
    if (cm === 0) { assert.equal(rosse.length + blu.length, 0); return; }
    const forza = Math.abs(cm) * k;
    const el = blu[0];
    const mano = rosse[0];
    // La forza elastica ha il verso opposto allo spostamento del blocco; la mano ha il verso dello spostamento.
    assert.equal(Math.sign(el.a.x - el.da.x), -Math.sign(cm), `verso della forza elastica ${i}`);
    assert.equal(Math.sign(mano.a.x - mano.da.x), Math.sign(cm), `verso della mano ${i}`);
    assert.ok(vicino(lunghezza(el) / pxN, forza) && vicino(lunghezza(mano) / pxN, forza), `forze ${i} in scala`);
    assert.ok(vicino(Math.min(mano.da.x, mano.a.x), x + lato), 'la mano agisce sulla faccia destra');
    assert.ok(t.some((s) => s.testo === `${forza} N` && s.tinta === 'blu' && vicino(s.p.x, (el.da.x + el.a.x) / 2)));
    assert.ok(t.some((s) => s.testo === `${forza} N` && s.tinta === 'rosso' && vicino(s.p.y, y)));
    // La quota misura proprio lo spostamento, da sinistra a destra.
    const q = g.find((z) => z.t === 'quota' && z.testo === `${Math.abs(cm)} cm`);
    assert.ok(q && vicino(q.da.x, Math.min(riposo, x)) && vicino(q.a.x, Math.max(riposo, x)) && q.da.y > y, `quota ${i}`);
    assert.ok(t.some((s) => s.chiave === ['fis.p4.aRiposo', 'fis.p4.tirata', 'fis.p4.compressa'][i] && s.p.y < y - lato));
  });
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.elasticaDid'], l), [k * tirata, tirata, k * compressa, compressa], l);
});

test('la legge di Hooke: rette per l’origine, la pendenza è la costante elastica, A più rigida di B', () => {
  const nome = 'fis-p4-hooke';
  const { molle, misure } = DB.hooke;
  const S = scalaAssi(nome);
  const g = grezze(nome);
  const t = testi(nome);
  for (const m of molle) {
    const l = g.find((q) => q.t === 'linea' && q.tinta === m.tinta && q.spessore === 3);
    const da = leggi(S, l.da);
    const a = leggi(S, l.a);
    assert.deepEqual(da, [0, 0], `${m.nome} passa per l’origine`);
    assert.equal(arrotonda((a[1] - da[1]) / (a[0] - da[0])), m.k, `pendenza di ${m.nome}`);
    const punti = g.filter((q) => q.t === 'cerchio' && q.riempi === m.tinta).map((q) => leggi(S, q.c)).sort((p, q) => p[0] - q[0]);
    assert.deepEqual(punti, misure.map((x) => [x, arrotonda(m.k * x)]), `misure di ${m.nome}`);
    const lettera = t.find((s) => s.testo === m.nome);
    assert.ok(lettera && lettera.tinta === m.tinta && vicino(lettera.p.y, l.a.y) && lettera.p.x > l.a.x, `lettera ${m.nome}`);
  }
  assert.ok(molle[0].k > molle[1].k, 'A è più rigida');
  // Il triangolo della pendenza: 2 cm in orizzontale, 2 N in verticale, cioè k di A.
  const tr = g.filter((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'tenue');
  const orizz = tr.find((q) => vicino(q.da.y, q.a.y));
  const vert = tr.find((q) => vicino(q.da.x, q.a.x));
  const dx = arrotonda(Math.abs(S.x(orizz.a.x) - S.x(orizz.da.x)));
  const dy = arrotonda(Math.abs(S.y(vert.a.y) - S.y(vert.da.y)));
  assert.ok(dx === 2 && dy === 2 && dy / dx === molle[0].k);
  assert.ok(t.some((s) => s.testo === `${dx} cm`) && t.some((s) => s.testo === `${dy} N`));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.kA'], l), [molle[0].k], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.kB'], l), [molle[1].k], l);
    // La costante si chiama D nei libri di lingua tedesca (LEIFIphysik), k nelle altre lingue.
    assert.equal(DICT[l]['fis.p4.kA'][0], l === 'de' ? 'D' : 'k', l);
  }
});

test('l’attrito: lo statico cresce con la spinta fino a μs · N = 25 N, poi resta il dinamico μd · N = 15 N', () => {
  const nome = 'fis-p4-attrito';
  const { massa, g: gg, muS, muD, fMax } = DB.attrito;
  const N = massa * gg;
  const S = scalaAssi(nome);
  const g = grezze(nome);
  const t = testi(nome);
  assert.equal(N, 50);
  const blu = g.find((q) => q.t === 'linea' && q.tinta === 'blu' && q.spessore === 3);
  const rossa = g.find((q) => q.t === 'linea' && q.tinta === 'rosso' && q.spessore === 3);
  // Finché la cassa è ferma l'attrito è uguale alla spinta: la retta blu ha pendenza 1 e arriva a μs · N.
  assert.deepEqual([leggi(S, blu.da), leggi(S, blu.a)], [[0, 0], [muS * N, muS * N]]);
  // Dopo, l'attrito dinamico non dipende dalla spinta: la retta rossa è orizzontale a μd · N.
  assert.deepEqual([leggi(S, rossa.da), leggi(S, rossa.a)], [[muS * N, muD * N], [fMax, muD * N]]);
  assert.ok(muD < muS, 'il dinamico è minore dello statico (OpenStax, tabella 5.1: legno su legno 0,5 e 0,3)');
  const salto = g.find((q) => q.t === 'linea' && q.tratteggio);
  assert.deepEqual([leggi(S, salto.da), leggi(S, salto.a)], [[muS * N, muS * N], [muS * N, muD * N]]);
  assert.ok(g.some((q) => q.t === 'cerchio' && q.riempi === 'blu' && vicino(q.c.x, blu.a.x) && vicino(q.c.y, blu.a.y)));
  assert.ok(t.some((s) => s.testo === `${muS * N} N` && s.tinta === 'blu'));
  assert.ok(t.some((s) => s.testo === `${muD * N} N` && s.tinta === 'rosso' && s.p.y < rossa.a.y));
  assert.ok(t.some((s) => s.chiave === 'fis.p4.statico' && s.tinta === 'blu') && t.some((s) => s.chiave === 'fis.p4.dinamico' && s.tinta === 'rosso'));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.attritoDid'], l), [massa, muS * N, muD * N], l);
});

test('la forza normale: 20 N sul tavolo, 30 N se spingi in giù con 10 N, 10 N se tiri in su con 10 N', () => {
  const nome = 'fis-p4-normale';
  const { massa, g: gg, extra, casi } = DB.normale;
  const { centri, y, alto, pxN, scarto } = FP.NORMALE;
  const peso = massa * gg;
  const g = grezze(nome);
  const t = testi(nome);
  casi.forEach((c, i) => {
    const x = centri[i];
    const P_ = frecce(nome, 'blu').find((f) => vicino(f.da.x, x) && vicino(f.da.y, y));
    const N_ = frecce(nome, 'verde').find((f) => vicino(f.da.x, x) && vicino(f.da.y, y));
    assert.ok(P_ && P_.a.y > P_.da.y && vicino(lunghezza(P_) / pxN, peso), `peso ${i}`);
    assert.ok(N_ && N_.a.y < N_.da.y, `normale ${i} verso l’alto`);
    const n = lunghezza(N_) / pxN;
    // Il blocco è fermo: le forze in su uguagliano le forze in giù.
    assert.ok(vicino(n, peso + c * extra), `normale ${i} = ${n}`);
    assert.ok(t.some((s) => s.testo === `${peso} N` && s.tinta === 'blu' && s.p.x < x));
    assert.ok(t.some((s) => s.testo === `${peso + c * extra} N` && s.tinta === 'verde' && s.p.x < x));
    const rosse = frecce(nome, 'rosso').filter((f) => vicino(f.da.x, x + scarto));
    if (c === 0) { assert.equal(rosse.length, 0); return; }
    const r = rosse[0];
    assert.ok(vicino(lunghezza(r) / pxN, extra), `forza in più ${i}`);
    assert.equal(Math.sign(r.a.y - r.da.y), c, `verso della forza in più ${i}`);
    const top = y - alto / 2;
    assert.ok(vicino(c > 0 ? r.a.y : r.da.y, top), 'la forza in più tocca la faccia di sopra');
    if (c < 0) assert.ok(g.some((q) => q.t === 'linea' && vicino(q.da.x, x + scarto) && vicino(q.da.y, top) && q.a.y < r.a.y), 'il filo');
  });
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.normaleDid'], l), [massa, peso, peso + extra, peso - extra], l);
});

// ---------------------------------------------------------------------------
// Lezioni 11–15: forze equilibrate, principio d'inerzia, secondo e terzo principio, le tre leggi.
// ---------------------------------------------------------------------------
const DC = FP.DATI_P4C;
const vettore = (f) => ({ x: f.a.x - f.da.x, y: f.a.y - f.da.y });

test('le forze equilibrate: in ogni riquadro due forze sullo stesso corpo, lunghe quanto dicono e con somma zero', () => {
  const nome = 'fis-p4-equilibrio';
  const { fune, pxFune, lampada, pxLampada, auto, pxAuto } = DC.equilibrio;
  const { nodo, lampada: L, auto: AU, separa } = FP.EQUILIBRIO;
  const tutte = frecce(nome);
  const riquadri = [
    { dove: (f) => f.da.x < 200 && f.da.y < separa, forza: fune, px: pxFune, tinte: ['rosso', 'blu'] },
    { dove: (f) => f.da.x > 200 && f.da.y < separa, forza: lampada, px: pxLampada, tinte: ['verde', 'blu'] },
    { dove: (f) => f.da.y > separa, forza: auto, px: pxAuto, tinte: ['rosso', 'ocra'] },
  ];
  for (const r of riquadri) {
    const due = tutte.filter(r.dove);
    assert.equal(due.length, 2, `${r.forza} N: due frecce`);
    assert.deepEqual(due.map((f) => f.tinta).sort(), r.tinte.slice().sort());
    for (const f of due) assert.ok(vicino(lunghezza(f) / r.px, r.forza, 0.15), `${f.tinta} lunga ${r.forza} N`);
    const [u, v] = due.map(vettore);
    // Risultante zero: la somma dei due vettori è nulla.
    assert.ok(vicino(u.x + v.x, 0, 0.15) && vicino(u.y + v.y, 0, 0.15), `${r.forza} N: somma zero`);
  }
  // Le due forze della fune partono dal nodo, il corpo su cui agiscono.
  assert.ok(tutte.filter((f) => vicino(f.da.x, nodo.x) && vicino(f.da.y, nodo.y)).length === 2);
  // La lampada: il filo tira in su (verde), il peso tira in giù (blu).
  const su = tutte.find((f) => f.tinta === 'verde');
  const giu = tutte.find((f) => f.tinta === 'blu' && f.da.x > 200);
  assert.ok(su.a.y < L.y && giu.a.y > L.y);
  // L'auto: la forza motrice in avanti parte dal muso, attrito e aria indietro dalla coda.
  const motrice = tutte.find((f) => f.tinta === 'rosso' && f.da.y > separa);
  const resist = tutte.find((f) => f.tinta === 'ocra');
  assert.ok(vicino(motrice.da.x, AU.x + AU.largo) && motrice.a.x > motrice.da.x);
  assert.ok(vicino(resist.da.x, AU.x) && resist.a.x < resist.da.x);
  const t = testi(nome);
  assert.equal(t.filter((s) => s.chiave === 'fis.p4.risZero').length, 3);
  for (const n of [fune, lampada, auto]) assert.ok(t.filter((s) => s.testo === `${n} N`).length === 2, `${n} N scritto due volte`);
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.risZero'], l), [0], l);
});

test('il principio d’inerzia: sul ghiaccio tratti uguali e velocità costante, sul tappeto l’attrito frena fino a fermare', () => {
  const nome = 'fis-p4-ghiaccio';
  const { v0, frenata, tempi, pxMetro, pxV, pxAttrito } = DC.inerzia;
  const { x0, righe, r } = FP.GHIACCIO;
  const g = grezze(nome);
  const t = testi(nome);
  // La posizione e la velocità calcolate qui, passo per passo, con tanti piccoli intervalli (non con la formula).
  const simula = (a, tFin) => { let x = 0, v = v0; const dt = 1e-4; for (let k = 0; k < Math.round(tFin / dt); k++) { const vn = Math.max(0, v - a * dt); x += ((v + vn) / 2) * dt; v = vn; } return { x, v }; };
  [0, frenata].forEach((a, i) => {
    const y = righe[i];
    const dischi = g.filter((q) => q.t === 'cerchio' && q.r === r && vicino(q.c.y, y)).map((q) => q.c.x).sort((p, q) => p - q);
    assert.equal(dischi.length, tempi.length);
    const metri = dischi.map((cx) => (cx - x0) / pxMetro);
    tempi.forEach((tt, k) => {
      const s = simula(a, tt);
      assert.ok(vicino(metri[k], s.x, 0.01), `riga ${i}, ${tt} s: ${metri[k]} m`);
      const verde = frecce(nome, 'verde').find((f) => vicino(f.da.y, y) && vicino(f.da.x, dischi[k] + r));
      const rossa = frecce(nome, 'rosso').find((f) => vicino(f.da.y, y) && vicino(f.da.x, dischi[k] - r));
      if (s.v < 1e-6) {
        assert.ok(!verde && !rossa, 'fermo: nessuna freccia');
        assert.ok(t.some((q) => q.chiave === 'fis.p4.fermo' && vicino(q.p.y, y) && q.p.x > dischi[k]));
        return;
      }
      assert.ok(verde && vicino(lunghezza(verde) / pxV, s.v, 0.01) && verde.a.x > verde.da.x, `velocità a ${tt} s`);
      // L'attrito c'è solo sul tappeto, è opposto al moto e resta uguale mentre il disco scivola.
      if (a === 0) assert.ok(!rossa, 'sul ghiaccio nessun attrito');
      else assert.ok(rossa && vicino(lunghezza(rossa), pxAttrito) && rossa.a.x < rossa.da.x, `attrito a ${tt} s`);
    });
    const tratti = metri.slice(1).map((m, k) => Math.round((m - metri[k]) * 10) / 10);
    for (const d of tratti) assert.ok(t.some((q) => q.testo === `${d} m`), `${d} m scritto`);
    if (a === 0) assert.ok(tratti.every((d) => d === tratti[0]), 'tratti uguali in tempi uguali');
    else assert.ok(tratti[1] < tratti[0], 'tratti sempre più corti');
  });
});

test('il secondo principio: a = F : m, rette per l’origine; con 12 N la massa doppia prende metà accelerazione', () => {
  const nome = 'fis-p4-secondo';
  const { masse, forze, confronto } = DC.secondo;
  const S = scalaAssi(nome);
  const g = grezze(nome);
  const t = testi(nome);
  const acc = [];
  for (const { m, tinta } of masse) {
    const l = g.find((q) => q.t === 'linea' && q.tinta === tinta && q.spessore === 3);
    const da = leggi(S, l.da), a = leggi(S, l.a);
    assert.deepEqual(da, [0, 0], `${m} kg passa per l’origine`);
    // La pendenza della retta a–F è 1 : m.
    assert.equal(arrotonda((a[1] - da[1]) / (a[0] - da[0])), arrotonda(1 / m), `pendenza ${m} kg`);
    const punti = g.filter((q) => q.t === 'cerchio' && q.riempi === tinta).map((q) => leggi(S, q.c)).sort((p, q) => p[0] - q[0]);
    assert.deepEqual(punti, forze.map((f) => [f, arrotonda(f / m)]), `punti ${m} kg`);
    assert.ok(t.some((s) => s.testo === `${m} kg` && s.tinta === tinta && s.p.x > l.a.x));
    acc.push(confronto / m);
    assert.ok(t.some((s) => s.testo === `${confronto / m} m/s²` && s.tinta === tinta), `${confronto / m} m/s²`);
  }
  assert.equal(masse[1].m, 2 * masse[0].m);
  assert.equal(acc[1] * 2, acc[0], 'massa doppia, metà accelerazione');
  const tr = g.find((q) => q.t === 'linea' && q.tratteggio);
  assert.deepEqual([leggi(S, tr.da), leggi(S, tr.a)], [[confronto, acc[1]], [confronto, acc[0]]]);
});

test('il terzo principio: due forze di 120 N uguali e opposte, ognuna sul suo corpo, e accelerazioni 3 e 1,5 m/s²', () => {
  const nome = 'fis-p4-terzo';
  const { mA, mB, forza, pxN } = DC.terzo;
  const { contatto, yF } = FP.TERZO;
  const g = grezze(nome);
  const t = testi(nome);
  const rossa = frecce(nome, 'rosso')[0];
  const blu = frecce(nome, 'blu')[0];
  assert.equal(frecce(nome).length, 2);
  for (const f of [rossa, blu]) {
    assert.ok(vicino(f.da.x, contatto) && vicino(f.da.y, yF), 'parte dal punto di contatto');
    assert.ok(vicino(lunghezza(f) / pxN, forza, 0.15), 'lunga 120 N');
  }
  const [u, v] = [rossa, blu].map(vettore);
  assert.ok(vicino(u.x + v.x, 0, 0.15) && vicino(u.y + v.y, 0, 0.15), 'uguali e opposte');
  // Ogni forza agisce sul corpo del suo colore: la rossa (B su A) su A, a sinistra del contatto; la blu (A su B) su B.
  const corpi = g.filter((q) => q.t === 'poly');
  const cA = corpi.find((q) => q.bordo === 'rosso');
  const cB = corpi.find((q) => q.bordo === 'blu');
  assert.ok(Math.max(...cA.punti.map((p) => p.x)) === contatto && rossa.a.x < contatto);
  assert.ok(Math.min(...cB.punti.map((p) => p.x)) === contatto && blu.a.x > contatto);
  const dentro = (c, s) => s.p.x > Math.min(...c.punti.map((p) => p.x)) && s.p.x < Math.max(...c.punti.map((p) => p.x)) && s.p.y > Math.min(...c.punti.map((p) => p.y)) && s.p.y < Math.max(...c.punti.map((p) => p.y));
  assert.ok(t.some((s) => s.testo === `${mA} kg` && dentro(cA, s)) && t.some((s) => s.testo === `${mB} kg` && dentro(cB, s)));
  assert.ok(t.some((s) => s.chiave === 'fis.p4.bSuA' && s.tinta === 'rosso') && t.some((s) => s.chiave === 'fis.p4.aSuB' && s.tinta === 'blu'));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.accA'], l), [forza, mA, forza / mA], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.accB'], l), [forza, mB, forza / mB], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.terzoDid'], l), [forza], l);
  }
  assert.equal(forza / mA, 3);
  assert.equal(forza / mB, 1.5);
});

test('le tre leggi: risultante zero, forza e accelerazione nello stesso verso, coppia uguale e opposta su due corpi', () => {
  const nome = 'fis-p4-leggi';
  const { centri, divisori } = FP.LEGGI;
  const t = testi(nome);
  const nel = (i) => (f) => f.da.x > (i ? divisori[i - 1] : 0) && f.da.x < (i < 2 ? divisori[i] : 400);
  const [p1, p2, p3] = [0, 1, 2].map((i) => frecce(nome).filter(nel(i)));
  // 1: due forze rosse uguali e opposte sullo stesso blocco.
  assert.equal(p1.length, 2);
  assert.ok(p1.every((f) => f.tinta === 'rosso') && vicino(lunghezza(p1[0]), lunghezza(p1[1])));
  assert.ok(vicino(vettore(p1[0]).x + vettore(p1[1]).x, 0) && vicino(vettore(p1[0]).y + vettore(p1[1]).y, 0));
  // 2: la forza (rossa) e l'accelerazione (verde) puntano dalla stessa parte.
  const F_ = p2.find((f) => f.tinta === 'rosso');
  const a_ = p2.find((f) => f.tinta === 'verde');
  assert.ok(F_ && a_ && Math.sign(vettore(F_).x) === Math.sign(vettore(a_).x) && vicino(vettore(F_).y, 0) && vicino(vettore(a_).y, 0));
  // 3: due frecce di colore diverso dallo stesso punto, uguali e opposte.
  assert.equal(p3.length, 2);
  assert.ok(vicino(p3[0].da.x, p3[1].da.x) && vicino(p3[0].da.y, p3[1].da.y) && p3[0].tinta !== p3[1].tinta);
  assert.ok(vicino(vettore(p3[0]).x + vettore(p3[1]).x, 0) && vicino(lunghezza(p3[0]), lunghezza(p3[1])));
  ['fis.p4.legge1', 'fis.p4.legge2', 'fis.p4.legge3'].forEach((k, i) => assert.ok(t.some((s) => s.chiave === k && vicino(s.p.x, centri[i]))));
  for (const l of LINGUE) {
    assert.deepEqual([1, 2, 3].map((n) => A.numeriIn(DICT[l][`fis.p4.legge${n}`], l)), [[1], [2], [3]], l);
    assert.equal(DICT[l]['fis.p4.aFm'], l === 'en' ? 'a = F ÷ m' : 'a = F : m', l);
  }
});

// ---------------------------------------------------------------------------
// Lezioni 16–20: risultante, equilibrio dei corpi, piano inclinato, forza centripeta, ascensore.
// ---------------------------------------------------------------------------
const DD = FP.DATI_P4D;

test('la risultante: 30 N e 40 N perpendicolari danno 50 N, uguale con il parallelogramma e con il metodo punta-coda', () => {
  const nome = 'fis-p4-risultante';
  const { f1, f2, pxN } = DD.risultante;
  const t = testi(nome);
  // Pitagora calcolato qui, non letto dalla figura.
  assert.equal(Math.sqrt(f1 * f1 + f2 * f2), 50);
  for (const o of FP.RISULTANTE.origini) {
    const vicine = frecce(nome).filter((f) => Math.abs(f.da.x - o.x) < 120 && Math.abs(f.a.x - o.x) < 120);
    const blu = vicine.find((f) => f.tinta === 'blu');
    const verde = vicine.find((f) => f.tinta === 'verde');
    const rossa = vicine.find((f) => f.tinta === 'rosso');
    assert.ok(vicino(blu.da.x, o.x) && vicino(blu.da.y, o.y) && vicino(lunghezza(blu) / pxN, f1) && vicino(blu.a.y, blu.da.y), 'blu orizzontale di 30 N');
    assert.ok(vicino(lunghezza(verde) / pxN, f2) && vicino(verde.a.x, verde.da.x) && verde.a.y < verde.da.y, 'verde verticale di 40 N');
    assert.ok(vicino(rossa.da.x, o.x) && vicino(rossa.da.y, o.y) && vicino(lunghezza(rossa) / pxN, 50, 0.05), 'rossa di 50 N dall’origine');
    // La punta della risultante è la somma dei due vettori.
    const somma = { x: o.x + vettore(blu).x + vettore(verde).x, y: o.y + vettore(blu).y + vettore(verde).y };
    assert.ok(vicino(rossa.a.x, somma.x, 0.15) && vicino(rossa.a.y, somma.y, 0.15), 'punta = somma');
    const parallelogramma = vicino(verde.da.x, o.x) && vicino(verde.da.y, o.y);
    const puntaCoda = vicino(verde.da.x, blu.a.x) && vicino(verde.da.y, blu.a.y);
    assert.ok(o === FP.RISULTANTE.origini[0] ? parallelogramma : puntaCoda, 'metodo giusto nel riquadro giusto');
  }
  for (const n of [f1, f2, 50]) assert.equal(t.filter((q) => q.testo === `${n} N`).length, 2, `${n} N due volte`);
  assert.ok(t.some((q) => q.testo === `${f1}² + ${f2}² = 50²`));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.risultanteDid'], l), [f1, f2, 50], l);
});

test('l’equilibrio dei corpi: l’armadio torna diritto, è al limite o si ribalta secondo dove cade la verticale del baricentro', () => {
  const nome = 'fis-p4-stabilita';
  const { largo, alto, angoli } = DD.stabilita;
  const { perni, suolo } = FP.STABILITA;
  const g = grezze(nome);
  const t = testi(nome);
  // L'angolo limite: la tangente è largo : alto, cioè il baricentro sta proprio sopra lo spigolo.
  assert.ok(vicino(Math.tan((angoli[1] * Math.PI) / 180), largo / alto, 1e-9));
  const armadi = g.filter((q) => q.t === 'poly' && q.bordo === 'blu');
  assert.equal(armadi.length, 3);
  const chiavi = ['fis.p4.torna', 'fis.p4.limite', 'fis.p4.cade'];
  perni.forEach((perno, i) => {
    const a = armadi.find((q) => q.punti.some((p) => vicino(p.x, perno.x, 0.06) && vicino(p.y, perno.y, 0.06)));
    assert.ok(a, `armadio ${i} appoggiato sul perno`);
    const lati = a.punti.map((p, k) => Math.hypot(a.punti[(k + 1) % 4].x - p.x, a.punti[(k + 1) % 4].y - p.y)).sort((x, y) => x - y);
    assert.ok(vicino(lati[0], largo, 0.2) && vicino(lati[3], alto, 0.2), `lati ${lati}`);
    // Il baricentro, calcolato qui come media dei quattro vertici, è il pallino rosso.
    const G = { x: a.punti.reduce((s, p) => s + p.x, 0) / 4, y: a.punti.reduce((s, p) => s + p.y, 0) / 4 };
    const pallino = g.find((q) => q.t === 'cerchio' && q.riempi === 'rosso' && vicino(q.c.x, G.x, 0.15) && vicino(q.c.y, G.y, 0.15));
    assert.ok(pallino, `baricentro ${i}`);
    const verticale = g.find((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'rosso' && vicino(q.da.x, pallino.c.x) && vicino(q.a.x, pallino.c.x));
    assert.ok(verticale && vicino(verticale.a.y, suolo), `verticale ${i} fino al suolo`);
    const scarto = G.x - perno.x;
    const atteso = scarto < -0.5 ? 0 : scarto > 0.5 ? 2 : 1;
    assert.equal(atteso, i, `armadio ${i}: scarto ${scarto}`);
    assert.ok(t.some((q) => q.chiave === chiavi[i] && Math.abs(q.p.x - perno.x) < 40), `scritta ${chiavi[i]}`);
  });
});

test('il piano inclinato: base 4, altezza 3, lunghezza 5; 100 N si scompongono in 60 N lungo il piano e 80 N contro il piano', () => {
  const nome = 'fis-p4-piano';
  const { massa, g: gg, h, b, l, pxN } = DD.piano;
  const peso = massa * gg;
  const t = testi(nome);
  const rampa = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'ocra');
  const xs = rampa.punti.map((p) => p.x), ys = rampa.punti.map((p) => p.y);
  const base = Math.max(...xs) - Math.min(...xs), alt = Math.max(...ys) - Math.min(...ys);
  const ipo = Math.hypot(base, alt);
  // Le proporzioni del disegno sono quelle del piano: 4 : 3 : 5.
  assert.ok(vicino(base / alt, b / h, 1e-9) && vicino(ipo / alt, l / h, 1e-9));
  const par = peso * (alt / ipo), perp = peso * (base / ipo);
  assert.deepEqual([par, perp], [60, 80]);
  const f = (tinta) => frecce(nome, tinta).find((q) => q.spessore === 2.6);
  const P_ = f('blu'), R = f('rosso'), V = f('viola'), N = f('verde');
  assert.ok(vicino(vettore(P_).x, 0) && vicino(lunghezza(P_) / pxN, peso, 0.15), 'peso verticale di 100 N');
  // La componente parallela va lungo l'ipotenusa, verso il basso; la perpendicolare entra nel piano.
  const giu = { x: -base / ipo, y: alt / ipo };
  const dentro = { x: alt / ipo, y: base / ipo };
  const dir = (q) => ({ x: vettore(q).x / lunghezza(q), y: vettore(q).y / lunghezza(q) });
  assert.ok(vicino(dir(R).x, giu.x, 0.01) && vicino(dir(R).y, giu.y, 0.01) && vicino(lunghezza(R) / pxN, par, 0.15), 'parallela');
  assert.ok(vicino(dir(V).x, dentro.x, 0.01) && vicino(dir(V).y, dentro.y, 0.01) && vicino(lunghezza(V) / pxN, perp, 0.15), 'perpendicolare');
  assert.ok(vicino(vettore(N).x, -vettore(V).x, 0.15) && vicino(vettore(N).y, -vettore(V).y, 0.15), 'normale opposta alla perpendicolare');
  assert.ok(vicino(vettore(R).x + vettore(V).x, vettore(P_).x, 0.2) && vicino(vettore(R).y + vettore(V).y, vettore(P_).y, 0.2), 'le due componenti danno il peso');
  for (const [n, tinta] of [[peso, 'blu'], [par, 'rosso'], [perp, 'viola'], [perp, 'verde']]) assert.ok(t.some((q) => q.testo === `${n} N` && q.tinta === tinta), `${n} N ${tinta}`);
  for (const l2 of LINGUE) assert.deepEqual(A.numeriIn(DICT[l2]['fis.p4.pianoDid'], l2), [peso, par, perp, perp], l2);
});

test('la forza centripeta: verso il centro, F = m · v² : r = 4 N; la velocità è tangente; con il filo rotto la pallina va dritta', () => {
  const nome = 'fis-p4-centripeta';
  const { massa, v, r, pxN, pxV, pxMetro } = DD.centripeta;
  const O = FP.GIRO.centro;
  const F = (massa * v * v) / r;
  assert.equal(F, 4);
  const g = grezze(nome);
  const rosse = frecce(nome, 'rosso').filter((q) => q.spessore === 2.6);
  assert.equal(rosse.length, 2);
  for (const q of rosse) {
    assert.ok(vicino(Math.hypot(q.da.x - O.x, q.da.y - O.y), r * pxMetro), 'parte dalla pallina sulla circonferenza');
    const rad = { x: O.x - q.da.x, y: O.y - q.da.y };
    const u = vettore(q);
    assert.ok(vicino(u.x * rad.y - u.y * rad.x, 0, 1e-6) && u.x * rad.x + u.y * rad.y > 0, 'punta verso il centro');
    assert.ok(vicino(lunghezza(q) / pxN, F, 0.02), 'lunga 4 N');
    const verde = frecce(nome, 'verde').find((w) => vicino(w.da.x, q.da.x) && vicino(w.da.y, q.da.y));
    const w = vettore(verde);
    assert.ok(vicino(w.x * rad.x + w.y * rad.y, 0, 1e-6) && vicino(lunghezza(verde) / pxV, v, 0.02), 'velocità tangente');
    // Senso orario sullo schermo: velocità = raggio verso l'esterno ruotato di 90°.
    assert.ok(vicino(w.x, (rad.y / Math.hypot(rad.x, rad.y)) * lunghezza(verde), 0.1) && vicino(w.y, (-rad.x / Math.hypot(rad.x, rad.y)) * lunghezza(verde), 0.1), 'senso orario');
  }
  const tangente = g.find((q) => q.t === 'linea' && q.tratteggio && q.tinta === 'verde');
  assert.ok(vicino(tangente.da.x, O.x - r * pxMetro) && vicino(tangente.da.y, O.y) && vicino(tangente.a.x, tangente.da.x), 'filo rotto: dritto lungo la tangente');
  assert.ok(!g.some((q) => q.t === 'linea' && !q.tratteggio && vicino(q.da.x, O.x) && vicino(q.a.x, O.x - r * pxMetro)), 'a sinistra il filo non c’è');
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.calcoloCentripeta'], l), [massa, v, r, F], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.massa05'], l), [massa], l);
  }
});

test('l’ascensore: il peso resta 500 N, la bilancia segna m · (g + a): 600, 500 e 400 N', () => {
  const nome = 'fis-p4-ascensore';
  const { massa, g: gg, a, casi, pxN } = DD.ascensore;
  const { centri } = FP.ASCENSORE;
  const t = testi(nome);
  const peso = massa * gg;
  casi.forEach((c, i) => {
    const x = centri[i];
    const blu = frecce(nome, 'blu').find((q) => Math.abs(q.da.x - x) < 10 && q.spessore === 2.4 && q.a.y > q.da.y);
    const verde = frecce(nome, 'verde').find((q) => Math.abs(q.da.x - x) < 10 && q.a.y < q.da.y);
    assert.ok(blu && vicino(lunghezza(blu) / pxN, peso, 0.15), `peso ${i}`);
    const n = lunghezza(verde) / pxN;
    // Secondo principio sulla ragazza: Fₙ − peso = m · a, con a positiva in su.
    assert.ok(vicino(n - peso, massa * c * a, 0.15), `bilancia ${i}: ${n}`);
    assert.ok(t.some((q) => q.testo === `${Math.round(n)} N` && vicino(q.p.x, x)), `scritta ${Math.round(n)} N`);
    const ocra = frecce(nome, 'ocra').filter((q) => Math.abs(q.da.x - x) < 60);
    if (c === 0) assert.equal(ocra.length, 0);
    else assert.equal(Math.sign(ocra[0].da.y - ocra[0].a.y), c, `verso dell’accelerazione ${i}`);
  });
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.ascensoreDid'], l), [massa, peso, 600, 500, 400], l);
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p4-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P4;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…20, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1));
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
    assert.ok(x - largo / 2 >= 2 && x + largo / 2 <= 398, `${b.chiave}: dentro la figura`);
    // Il nome del blocco ci sta nel riquadro in ogni lingua, con almeno 6 punti d'aria per parte.
    for (const l of LINGUE) assert.ok(DICT[l][b.chiave].length * 12 * 0.55 <= largo - 12, `${b.chiave} (${l}): troppo lungo`);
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
  assert.ok(t.some((q) => q.chiave === 'fis.p4.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p4.mappaCentro'], l), [4], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p4.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p4.'));
  assert.equal(chiavi.length, 108);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p4-ascensore', 'fis-p4-attrito', 'fis-p4-centripeta', 'fis-p4-contatto', 'fis-p4-dinamica', 'fis-p4-effetti', 'fis-p4-elastica', 'fis-p4-equilibrio', 'fis-p4-ghiaccio', 'fis-p4-hooke', 'fis-p4-inerzia', 'fis-p4-leggi', 'fis-p4-mappa', 'fis-p4-normale', 'fis-p4-peso', 'fis-p4-piano', 'fis-p4-risultante', 'fis-p4-scala', 'fis-p4-secondo', 'fis-p4-stabilita', 'fis-p4-terzo']);
});
