// Le figure del corso completo di fisica, parte 5 (fis-p5-*, es-fis-p5-*).
// Primo: ogni figura riletta dal disegno (il lavoro di una forza, la parte della forza lungo lo
// spostamento, la scala delle energie per potenze di dieci, l'energia cinetica che cresce con il
// quadrato della velocità, l'energia potenziale che dipende solo dal dislivello). Secondo: le parole
// nelle quattro lingue, con i numeri scritti come li scrive ogni lingua. Terzo: le scritte, che non
// devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP5.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p5-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const lunghezza = (f) => Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y);
const scatole = (nome) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.punti.length === 4);
const D = FP.DATI_P5A;

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('il lavoro: forza e spostamento nello stesso verso danno L = F · s = 200 J; tenendo ferma la cassa o portandola in piano L = 0', () => {
  const { forza, spostamento, pxN, pxMetro } = D.lavoro;
  const { divisori, suolo, centri } = FP.LAVORO;
  const t = testi('fis-p5-lavoro');
  const rosse = frecce('fis-p5-lavoro', 'rosso');
  const verdi = frecce('fis-p5-lavoro', 'verde');
  const riquadro = (x) => (x < divisori[0] ? 0 : x < divisori[1] ? 1 : 2);
  assert.equal(rosse.length, 3);
  for (const r of rosse) assert.ok(vicino(lunghezza(r), forza * pxN, 0.1), 'ogni forza è lunga 50 N');
  const [r1, r2, r3] = [0, 1, 2].map((i) => rosse.find((r) => riquadro(r.da.x) === i));
  // 1: la forza è orizzontale verso destra, come lo spostamento.
  assert.ok(vicino(r1.da.y, r1.a.y) && r1.a.x > r1.da.x);
  // 2 e 3: la forza della mano è verticale, verso l'alto.
  for (const r of [r2, r3]) assert.ok(vicino(r.da.x, r.a.x) && r.a.y < r.da.y);
  // Gli spostamenti: nel riquadro 1 e nel 3, lunghi 4 m, orizzontali; nel 2 nessuno.
  assert.equal(verdi.length, 2);
  for (const v of verdi) {
    assert.ok(vicino(v.da.y, v.a.y) && v.a.x > v.da.x, 'lo spostamento è orizzontale');
    assert.ok(vicino(lunghezza(v), spostamento * pxMetro, 0.1));
  }
  assert.deepEqual(verdi.map((v) => riquadro(v.da.x)).sort(), [0, 2]);
  assert.ok(t.some((s) => s.testo === 's = 0' && riquadro(s.p.x) === 1));
  // La cassa tratteggiata sta dove arriva: spostata di s.
  const piene = scatole('fis-p5-lavoro').filter((q) => q.riempi === 'pienoOcra');
  const vuote = scatole('fis-p5-lavoro').filter((q) => q.tratteggio);
  assert.equal(piene.length, 3);
  assert.equal(vuote.length, 2);
  for (const v of vuote) {
    const p = piene.find((q) => riquadro(q.punti[0].x) === riquadro(v.punti[0].x - 1));
    assert.ok(p && vicino(v.punti[0].x - p.punti[0].x, spostamento * pxMetro) && vicino(v.punti[0].y, p.punti[0].y));
  }
  // Nel riquadro 1 la cassa sta sul pavimento.
  assert.ok(vicino(piene.find((q) => riquadro(q.punti[0].x) === 0).punti[2].y, suolo));
  assert.ok(centri.every((c, i) => riquadro(c) === i));
  // Le scritte del conto: 50 · 4 = 200 nel riquadro 1, L = 0 negli altri due.
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.calcoloLavoro'], l), [forza, spostamento, forza * spostamento], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.lavoroZero'], l), [0], l);
  }
  const zeri = t.filter((s) => s.chiave === 'fis.p5.lavoroZero').map((s) => riquadro(s.p.x)).sort();
  assert.deepEqual(zeri, [1, 2]);
  assert.equal(riquadro(t.find((s) => s.chiave === 'fis.p5.calcoloLavoro').p.x), 0);
  assert.ok(DICT.it['fis.p5.calcoloLavoro'].startsWith('L =') && DICT.en['fis.p5.calcoloLavoro'].startsWith('W ='));
});

test('forza e spostamento: la fune di 50 N si scompone in 40 N lungo lo spostamento e 30 N verso l’alto; lavora solo la prima', () => {
  const { forza, orizzontale, verticale, spostamento, pxN, pxMetro } = D.angolo;
  const [rossa] = frecce('fis-p5-angolo', 'rosso');
  const [blu] = frecce('fis-p5-angolo', 'blu');
  const [viola] = frecce('fis-p5-angolo', 'viola');
  const [verde] = frecce('fis-p5-angolo', 'verde');
  // Le tre forze partono dallo stesso punto, in scala.
  for (const f of [blu, viola]) assert.ok(vicino(f.da.x, rossa.da.x) && vicino(f.da.y, rossa.da.y));
  assert.ok(vicino(lunghezza(rossa), forza * pxN, 0.1));
  assert.ok(vicino(lunghezza(blu), orizzontale * pxN, 0.1) && vicino(blu.da.y, blu.a.y) && blu.a.x > blu.da.x);
  assert.ok(vicino(lunghezza(viola), verticale * pxN, 0.1) && vicino(viola.da.x, viola.a.x) && viola.a.y < viola.da.y);
  // La rossa è la somma delle due componenti (la punta sta all'angolo del rettangolo).
  assert.ok(vicino(rossa.a.x, blu.a.x, 0.06) && vicino(rossa.a.y, viola.a.y, 0.06));
  assert.equal(orizzontale ** 2 + verticale ** 2, forza ** 2);
  // Lo spostamento è orizzontale, come la componente blu, lungo 10 m.
  assert.ok(vicino(verde.da.y, verde.a.y) && verde.a.x > verde.da.x && vicino(lunghezza(verde), spostamento * pxMetro, 0.1));
  const t = testi('fis-p5-angolo');
  for (const n of [forza, orizzontale, verticale]) assert.ok(t.some((s) => s.testo === `${n} N`), `${n} N`);
  assert.ok(t.some((s) => s.testo === `s = ${spostamento} m`));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.calcoloAngolo'], l), [orizzontale, spostamento, orizzontale * spostamento], l);
});

test('la scala delle energie: ogni pallino sta all’altezza del logaritmo della sua energia, e la scritta dice la stessa energia', () => {
  const { voci, min, max, pxDecade } = D.energie;
  const g = grezze('fis-p5-energie');
  const t = testi('fis-p5-energie');
  // Le tacche ogni due potenze di dieci, con la loro scritta a sinistra.
  const tacche = g.filter((q) => q.t === 'linea' && vicino(q.da.y, q.a.y) && vicino(q.a.x - q.da.x, 10));
  assert.equal(tacche.length, (max - min) / 2 + 1);
  const scritteTacche = t.filter((s) => s.ancora === 'fine');
  for (const q of tacche) {
    const s = scritteTacche.find((x) => vicino(x.p.y, q.da.y));
    assert.ok(s, `una scritta per la tacca a y = ${q.da.y}`);
    const e = s.testo === '1' ? 0 : Number(s.testo.slice(2).replace('⁻', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)));
    assert.ok(vicino(FP.yEnergia(10 ** e), q.da.y, 0.06), `10^${e}`);
  }
  // La scala: una potenza di dieci = pxDecade punti, verso l'alto.
  assert.ok(vicino(FP.yEnergia(10) - FP.yEnergia(100), pxDecade, 0.06));
  const pallini = g.filter((q) => q.t === 'cerchio' && q.riempi === 'rosso').sort((a, b) => b.c.y - a.c.y);
  assert.equal(pallini.length, voci.length);
  voci.forEach((v, i) => {
    const y = pallini[i].c.y;
    assert.ok(vicino(y, FP.yEnergia(v.joule), 0.06), v.chiave);
    const s = t.find((x) => x.chiave === v.chiave);
    assert.ok(s && vicino(s.p.y, y), `${v.chiave} accanto al suo pallino`);
    // Il numero di joule della scritta è proprio quello del pallino, in ogni lingua.
    for (const l of LINGUE) {
      const testo = DICT[l][v.chiave];
      const m = testo.match(/([\d.,]+)(?: · 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))? J$/);
      assert.ok(m, `${v.chiave} (${l}): ${testo}`);
      const mant = Number(l === 'it' || l === 'fr' ? m[1].replace(',', '.') : m[1]);
      const esp = m[2] ? Number(m[2].replace('⁻', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))) : 0;
      assert.ok(Math.abs(mant * 10 ** esp - v.joule) <= v.joule * 1e-9, `${v.chiave} (${l}): ${mant} · 10^${esp}`);
    }
  });
  // In ordine dal basso: la zanzara è la più piccola, la casa la più grande.
  assert.deepEqual(voci.map((v) => v.joule), voci.map((v) => v.joule).slice().sort((a, b) => a - b));
});

test('l’energia cinetica: barre alte ½ · m · v², 50, 200 e 450 kJ; con velocità doppia quattro volte, tripla nove volte', () => {
  const { massa, velocita, pxKJ } = D.cinetica;
  const { base, centri } = FP.CINETICA;
  const barre = scatole('fis-p5-cinetica').filter((q) => q.riempi === 'pieno').sort((a, b) => a.punti[0].x - b.punti[0].x);
  const t = testi('fis-p5-cinetica');
  assert.equal(barre.length, velocita.length);
  const kj = velocita.map((v) => (massa * v * v) / 2 / 1000);
  assert.deepEqual(kj, [50, 200, 450]);
  barre.forEach((q, i) => {
    const alta = base - q.punti[0].y;
    assert.ok(vicino(q.punti[2].y, base), 'la barra parte dalla base');
    assert.ok(vicino(alta, kj[i] * pxKJ, 0.1), `${velocita[i]} m/s`);
    const centro = (q.punti[0].x + q.punti[1].x) / 2;
    assert.ok(vicino(centro, centri[i]));
    assert.ok(t.some((s) => s.testo === `${kj[i]} kJ` && vicino(s.p.x, centro) && s.p.y < q.punti[0].y));
    assert.ok(t.some((s) => s.testo === `${velocita[i]} m/s` && vicino(s.p.x, centro) && s.p.y > base));
    assert.ok(t.some((s) => s.testo === `${Math.round(velocita[i] * 3.6)} km/h` && vicino(s.p.x, centro)));
  });
  const alt = barre.map((q) => base - q.punti[0].y);
  assert.ok(vicino(alt[1] / alt[0], 4, 1e-6) && vicino(alt[2] / alt[0], 9, 1e-6));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.auto1000'], l), [massa], l);
});

test('l’energia potenziale: due strade dal pavimento alla terrazza, lo stesso dislivello di 2 m, Ep = 10 · 10 · 2 = 200 J', () => {
  const { massa, g: gg, h, pxMetro } = D.potenziale;
  const { suolo, terrazza, rampa, quota } = FP.POTENZIALE;
  const g = grezze('fis-p5-potenziale');
  const t = testi('fis-p5-potenziale');
  const alto = suolo - h * pxMetro;
  // La terrazza è alta h, la rampa sale dal pavimento al suo bordo.
  const muri = g.filter((q) => q.t === 'poly' && q.chiusa === false);
  assert.ok(muri.some((q) => q.punti.some((p) => vicino(p.x, terrazza.x0) && vicino(p.y, alto)) && q.punti.some((p) => vicino(p.y, suolo))));
  const r = muri.find((q) => q.punti.length === 2);
  assert.ok(r && vicino(r.punti[0].x, rampa) && vicino(r.punti[0].y, suolo) && vicino(r.punti[1].x, terrazza.x0) && vicino(r.punti[1].y, alto));
  // Le due scatole: una sul pavimento, una sulla terrazza, entrambe di 10 kg.
  const box = scatole('fis-p5-potenziale').filter((q) => q.bordo === 'blu');
  assert.equal(box.length, 2);
  assert.ok(box.some((q) => vicino(q.punti[2].y, suolo)) && box.some((q) => vicino(q.punti[2].y, alto)));
  assert.equal(t.filter((s) => s.testo === `${massa} kg`).length, 2);
  // La freccia blu corre parallela alla rampa.
  const [blu] = frecce('fis-p5-potenziale', 'blu');
  const pend = (a, b) => (b.y - a.y) / (b.x - a.x);
  assert.ok(vicino(pend(blu.da, blu.a), pend(r.punti[0], r.punti[1]), 1e-3), 'parallela alla rampa');
  // La quota misura proprio h: dal pavimento alla terrazza.
  const quotaV = g.find((q) => q.t === 'linea' && vicino(q.da.x, quota) && vicino(q.a.x, quota));
  assert.ok(quotaV && vicino(Math.abs(quotaV.a.y - quotaV.da.y), h * pxMetro));
  assert.ok(t.some((s) => s.testo === `h = ${h} m`));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.calcoloPotenziale'], l), [massa, gg, h, massa * gg * h], l);
  assert.ok(DICT.de['fis.p5.calcoloPotenziale'].startsWith('Epot') && DICT.it['fis.p5.calcoloPotenziale'].startsWith('Ep ='));
});

const D5 = FP.DATI_P5B;
const area = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
const rettangoli = (nome, riempi) => scatole(nome).filter((q) => q.riempi === riempi);
const alto = (q) => q.punti[2].y - q.punti[0].y;
const largoR = (q) => q.punti[1].x - q.punti[0].x;

test('l’energia elastica: la retta F = k · Δl, l’area verde fino a 10 cm vale 1 J, tutta l’area fino a 20 cm 4 J', () => {
  const { k, allungamenti, pxCm, pxN } = D5.elastica;
  const { o } = FP.MOLLA;
  const g = grezze('fis-p5-elastica');
  const t = testi('fis-p5-elastica');
  // La scala si rilegge dalle tacche: i numeri sotto l'asse x sono cm, quelli a sinistra newton.
  const cm = t.filter((s) => /^\d+$/.test(s.testo) && s.testo !== '0' && s.p.y > o.y).map((s) => [Number(s.testo), s.p.x]);
  for (const [c, x] of cm) assert.ok(vicino(x, o.x + c * pxCm), `${c} cm`);
  const nn = t.filter((s) => /^\d+$/.test(s.testo) && s.ancora === 'fine' && s.p.y < o.y).map((s) => [Number(s.testo), s.p.y]);
  for (const [n, y] of nn) assert.ok(vicino(y, o.y - n * pxN), `${n} N`);
  assert.equal(cm.length, 4); assert.equal(nn.length, 4);
  // La retta blu parte dall'origine e ha pendenza k (in N per cm: k / 100).
  const retta = g.find((q) => q.t === 'linea' && q.tinta === 'blu');
  assert.ok(vicino(retta.da.x, o.x) && vicino(retta.da.y, o.y));
  const pend = ((o.y - retta.a.y) / pxN) / ((retta.a.x - o.x) / pxCm);
  assert.ok(vicino(pend, k / 100, 1e-9), 'pendenza k');
  // Le aree, rilette in N · cm e trasformate in joule (1 J = 100 N · cm).
  const inJ = (pts) => area(pts.map((p) => ({ x: (p.x - o.x) / pxCm, y: (o.y - p.y) / pxN }))) / 100;
  const verde = g.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  const gialla = g.find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  const ee = (m) => 0.5 * k * m * m;
  assert.ok(vicino(inJ(verde.punti), ee(allungamenti[0]), 1e-6), 'verde = 1 J');
  assert.ok(vicino(inJ(verde.punti) + inJ(gialla.punti), ee(allungamenti[1]), 1e-6), 'verde + gialla = 4 J');
  assert.deepEqual([ee(allungamenti[0]), ee(allungamenti[1])], [1, 4]);
  // I vertici in alto delle due aree stanno sulla retta.
  for (const p of [...verde.punti, ...gialla.punti]) if (p.y < o.y) assert.ok(vicino((o.y - p.y) / pxN, (k / 100) * ((p.x - o.x) / pxCm), 1e-6));
  for (const l of LINGUE) {
    assert.ok(DICT[l]['fis.p5.elaVerde'].endsWith('= 1 J'), l);
    assert.ok(DICT[l]['fis.p5.elaGialla'].endsWith(' 3 J'), l);
    assert.ok(DICT[l]['fis.p5.elaTotale'].includes('= 4 J'), l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.kMolla'], l), [k], l);
  }
  assert.ok(DICT.de['fis.p5.kMolla'].startsWith('D =') && DICT.it['fis.p5.kMolla'].startsWith('k ='));
});

test('l’energia meccanica: in ogni barra Ep = m · g · h in basso, Ec sopra, e la somma è sempre 200 J', () => {
  const { massa, g: gg, h0, altezze, pxJ } = D5.meccanica;
  const { base, centri } = FP.MECCANICA;
  const blu = rettangoli('fis-p5-meccanica', 'pieno').sort((a, b) => a.punti[0].x - b.punti[0].x);
  const rosse = rettangoli('fis-p5-meccanica', 'pienoRosso').sort((a, b) => a.punti[0].x - b.punti[0].x);
  const tot = massa * gg * h0;
  const t = testi('fis-p5-meccanica');
  altezze.forEach((h, i) => {
    const ep = massa * gg * h;
    const c = centri[i];
    const b = blu.find((q) => vicino((q.punti[0].x + q.punti[1].x) / 2, c));
    const r = rosse.find((q) => vicino((q.punti[0].x + q.punti[1].x) / 2, c));
    if (ep > 0) assert.ok(b && vicino(b.punti[2].y, base) && vicino(alto(b), ep * pxJ, 0.1), `Ep a ${h} m`);
    else assert.equal(b, undefined, 'a terra nessuna energia potenziale');
    if (ep < tot) {
      assert.ok(r && vicino(alto(r), (tot - ep) * pxJ, 0.1), `Ec a ${h} m`);
      assert.ok(vicino(r.punti[2].y, b ? b.punti[0].y : base, 0.06), 'la rossa sta sopra la blu');
      assert.ok(vicino(r.punti[0].y, base - tot * pxJ, 0.1), 'la cima è sempre a 200 J');
    } else assert.equal(r, undefined, 'in cima nessuna energia cinetica');
    assert.ok(t.some((s) => s.testo === `h = ${h} m` && vicino(s.p.x, c)));
    const v = FP.velocitaCaduta(h);
    assert.ok(vicino(0.5 * massa * v * v + ep, tot, 1e-9), 'Ec + Ep = 200 J');
    const s = t.find((x) => vicino(x.p.x, c) && x.p.y > base + 20);
    if (s.chiave) for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][s.chiave], l), [Math.round(v * 10) / 10], `${h} m (${l})`);
    else assert.equal(s.testo, `v = ${v} m/s`);
  });
  for (const l of LINGUE) assert.ok(DICT[l]['fis.p5.emTotale'].includes(`= ${tot} J`), l);
});

test('lo scivolo: 750 J di energia potenziale in cima; in fondo 750 J cinetici senza attrito, 540 + 210 J con l’attrito', () => {
  const { massa, g: gg, h, termica, pxJ } = D5.scivolo;
  const { base, centri } = FP.SCIVOLO;
  const tot = massa * gg * h;
  assert.equal(tot, 750);
  const colonna = (c) => scatole('fis-p5-scivolo').filter((q) => vicino((q.punti[0].x + q.punti[1].x) / 2, c) && q.punti[2].y <= base + 0.01);
  const [a, b, c] = centri.map(colonna);
  assert.deepEqual(a.map((q) => q.riempi), ['pieno']);
  assert.deepEqual(b.map((q) => q.riempi), ['pienoRosso']);
  assert.deepEqual(c.map((q) => q.riempi).sort(), ['pienoOcra', 'pienoRosso']);
  for (const col of [a, b, c]) assert.ok(vicino(col.reduce((s, q) => s + alto(q), 0), tot * pxJ, 0.1), 'ogni colonna è alta 750 J');
  assert.ok(vicino(alto(c.find((q) => q.riempi === 'pienoOcra')), termica * pxJ, 0.1));
  const t = testi('fis-p5-scivolo');
  for (const v of [tot, tot - termica, termica]) assert.ok(t.some((s) => s.testo === `${v} J`), `${v} J`);
  for (const l of LINGUE) {
    assert.ok(DICT[l]['fis.p5.totaleScivolo'].endsWith('750 J'), l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.scivoloAlto'], l), [h], l);
  }
});

test('le trasformazioni: quattro riquadri collegati da frecce verso il basso, e tre frecce del calore verso destra', () => {
  const { x, largo, alto: al, cime, perdite } = FP.CATENA;
  const box = scatole('fis-p5-trasformazioni').sort((p, q) => p.punti[0].y - q.punti[0].y);
  assert.equal(box.length, 4);
  box.forEach((q, i) => assert.ok(vicino(q.punti[0].x, x) && vicino(largoR(q), largo) && vicino(q.punti[0].y, cime[i]) && vicino(alto(q), al)));
  const giu = frecce('fis-p5-trasformazioni', 'base');
  assert.equal(giu.length, 3);
  giu.forEach((f, i) => assert.ok(vicino(f.da.x, f.a.x) && f.da.y > cime[i] + al && f.a.y < cime[i + 1], `freccia ${i + 1}`));
  const destra = frecce('fis-p5-trasformazioni', 'tenue');
  assert.equal(destra.length, perdite.length);
  for (const f of destra) assert.ok(vicino(f.da.y, f.a.y) && f.a.x > f.da.x && f.da.x > x + largo);
  const t = testi('fis-p5-trasformazioni');
  assert.equal(t.filter((s) => s.chiave === 'fis.p5.calore').length, perdite.length);
  for (let i = 1; i <= 4; i++) for (const k of ['a', 'b']) assert.ok(t.some((s) => s.chiave === `fis.p5.tr${i}${k}`));
});

test('la potenza: stesse scale e stesso lavoro, 1800 J; in metà tempo potenza doppia, 600 W contro 300 W', () => {
  const { massa, g: gg, h, tempi, pxJ, pxW } = D5.potenza;
  const { base, pxMetro } = FP.SCALE;
  const g = grezze('fis-p5-potenza');
  const scala = g.find((q) => q.t === 'poly' && q.chiusa === false);
  const ys = scala.punti.map((p) => p.y);
  assert.ok(vicino(Math.max(...ys) - Math.min(...ys), h * pxMetro), 'la scala sale di h');
  assert.ok(vicino(Math.max(...ys), base));
  const lavoro = massa * gg * h;
  assert.equal(lavoro, 1800);
  const verdi = rettangoli('fis-p5-potenza', 'pienoVerde');
  const rosse = rettangoli('fis-p5-potenza', 'pienoRosso').sort((a, b) => a.punti[0].y - b.punti[0].y);
  assert.equal(verdi.length, 2);
  for (const q of verdi) assert.ok(vicino(largoR(q), lavoro * pxJ, 0.1), 'lavoro uguale');
  rosse.forEach((q, i) => assert.ok(vicino(largoR(q), (lavoro / tempi[i]) * pxW, 0.1), `potenza ${i}`));
  assert.ok(vicino(largoR(rosse[0]) / largoR(rosse[1]), tempi[1] / tempi[0], 1e-3), 'tempo metà, potenza doppia');
  const t = testi('fis-p5-potenza');
  for (const v of [`${lavoro} J`, `${lavoro / tempi[0]} W`, `${lavoro / tempi[1]} W`]) assert.ok(t.some((s) => s.testo === v), v);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.scaleAnna'], l), [tempi[0]], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.scaleBen'], l), [tempi[1]], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.scaleDati'], l), [massa], l);
  }
});

const D6 = FP.DATI_P5C;
const poligoni = (nome, riempi, n) => grezze(nome).filter((q) => q.t === 'poly' && q.riempi === riempi && q.punti.length === n);
const linee = (nome) => grezze(nome).filter((q) => q.t === 'linea');

test('il rendimento: nei diagrammi di flusso il nastro utile e quello del calore sommano l’energia che entra; 40 % e 20 %', () => {
  const { xDivide } = FP.FLUSSO;
  const entrate = poligoni('fis-p5-flusso', 'pienoOcra', 4).sort((a, b) => a.punti[0].y - b.punti[0].y);
  const utili = poligoni('fis-p5-flusso', 'pienoVerde', 5).sort((a, b) => a.punti[0].y - b.punti[0].y);
  const calori = poligoni('fis-p5-flusso', 'pienoRosso', 7).sort((a, b) => a.punti[0].y - b.punti[0].y);
  assert.equal(entrate.length, 2);
  assert.equal(utili.length, 2);
  assert.equal(calori.length, 2);
  const t = testi('fis-p5-flusso');
  D6.flusso.forEach((v, i) => {
    const H = alto(entrate[i]);
    const u = utili[i].punti;
    const c = calori[i].punti;
    assert.ok(vicino(u[0].x, xDivide) && vicino(c[0].x, xDivide), 'i nastri partono dove finisce l’entrata');
    const Hu = u[4].y - u[0].y;
    const Hc = c[6].y - c[0].y;
    assert.ok(vicino(H, v.entrata * v.px, 0.1), `entrata ${i}`);
    assert.ok(vicino(Hu, v.utile * v.px, 0.1), `utile ${i}`);
    assert.ok(vicino(Hc, (v.entrata - v.utile) * v.px, 0.1), `calore ${i}`);
    assert.ok(vicino(Hu + Hc, H, 0.15), 'nulla si perde: utile + calore = entrata');
    assert.ok(vicino(c[4].y - c[2].y, Hc, 0.15), 'il nastro del calore non cambia larghezza');
    assert.ok(vicino(c[0].y, u[4].y, 0.05), 'il calore parte sotto la parte utile');
    for (const n of [v.entrata, v.utile, v.entrata - v.utile]) assert.ok(t.some((s) => s.testo === `${n} ${v.unita}`), `${n} ${v.unita}`);
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][v.chiave], l), [Math.round((100 * v.utile) / v.entrata)], `${v.chiave} (${l})`);
  });
  assert.deepEqual([D6.flusso[0].entrata, D6.flusso[0].utile], [2500, 1000], 'i numeri di OpenStax 7.7');
});

test('le macchine semplici: sei riquadri, ognuno con il suo nome e la forza che applichi tu in rosso', () => {
  const { centri, cime, scritta: ys } = FP.MACCHINE;
  const nomi = ['fis.p5.macLeva', 'fis.p5.macVerricello', 'fis.p5.macCarrucola', 'fis.p5.macPiano', 'fis.p5.macCuneo', 'fis.p5.macVite'];
  const t = testi('fis-p5-macchine');
  nomi.forEach((k, i) => {
    const s = t.find((q) => q.chiave === k);
    assert.ok(s, k);
    assert.ok(vicino(s.p.x, centri[i % 3]) && vicino(s.p.y, cime[Math.floor(i / 3)] + ys), `${k} nel suo riquadro`);
  });
  const cella = (p) => (p.x < 133 ? 0 : p.x < 267 ? 1 : 2) + (p.y < 104 ? 0 : 3);
  const conFreccia = new Set(frecce('fis-p5-macchine', 'rosso').map((f) => cella(f.da)));
  assert.deepEqual([...conFreccia].sort(), [0, 1, 2, 3, 4, 5]);
});

test('la leva: bracci 10 e 40 cm, 10 N alzano 40 N; la mano scende 8 cm mentre il carico sale 2 cm, stesso lavoro', () => {
  const { braccioCarico, braccioForza, carico, forza, sale, pxCm } = D6.leva;
  const { perno } = FP.LEVA;
  const barra = linee('fis-p5-leva').find((q) => q.spessore === 4);
  const xs = [barra.da.x, barra.a.x].sort((a, b) => a - b);
  assert.ok(vicino((perno.x - xs[0]) / pxCm, braccioCarico) && vicino((xs[1] - perno.x) / pxCm, braccioForza), 'i bracci');
  assert.equal(carico * braccioCarico, forza * braccioForza, 'momenti uguali: F₁ · b₁ = F₂ · b₂');
  const giro = linee('fis-p5-leva').find((q) => q.tratteggio);
  const [s, d] = giro.da.x < giro.a.x ? [giro.da, giro.a] : [giro.a, giro.da];
  const suPerno = s.y + ((perno.x - s.x) * (d.y - s.y)) / (d.x - s.x);
  assert.ok(vicino(suPerno, perno.y, 0.05), 'la leva gira attorno al fulcro');
  const su = (perno.y - s.y) / pxCm;
  const giu = (d.y - perno.y) / pxCm;
  assert.ok(vicino(su, sale, 0.02), 'il carico sale');
  assert.ok(vicino(giu / su, braccioForza / braccioCarico, 1e-3), 'la mano scende quattro volte tanto');
  assert.ok(vicino(carico * su, forza * giu, 0.05), 'lavoro uguale dalle due parti');
  const rossa = frecce('fis-p5-leva', 'rosso')[0];
  assert.ok(vicino(rossa.a.x, xs[1]) && rossa.a.y > rossa.da.y, 'la forza spinge in giù all’estremità del braccio lungo');
  const t = testi('fis-p5-leva');
  for (const v of [`${carico} N`, `${forza} N`, `${braccioCarico} cm`, `${braccioForza} cm`, `${sale} cm`, `${giu} cm`]) assert.ok(t.some((q) => q.testo === v), v);
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.levaLavoro'], l), [(carico * sale) / 100], l);
});

test('le carrucole: 1, 2 e 4 funi tengono il carico di 400 N, quindi 400, 200 e 100 N; per alzarlo di 1 m si tirano 1, 2 e 4 m', () => {
  const { peso, tratti } = D6.carrucole;
  const { attacchi } = FP.CARRUCOLE;
  const pannello = (x) => (x < 133 ? 0 : x < 267 ? 1 : 2);
  const funi = [0, 0, 0];
  for (const q of linee('fis-p5-carrucole')) {
    if (!vicino(q.da.x, q.a.x) || q.tinta !== 'base') continue;
    const i = pannello(q.da.x);
    const [su, giu] = [Math.min(q.da.y, q.a.y), Math.max(q.da.y, q.a.y)];
    if (vicino(giu, attacchi[i]) && su <= 52) funi[i]++;
  }
  assert.deepEqual(funi, tratti, 'le funi che tengono il carico');
  const t = testi('fis-p5-carrucole');
  tratti.forEach((n, i) => {
    assert.ok(t.some((q) => q.testo === `F = ${peso / n} N` && pannello(q.p.x) === i), `F nel pannello ${i}`);
    assert.equal(t.filter((q) => q.testo === `${peso} N` && pannello(q.p.x) === i).length, 1, 'lo stesso carico');
    const k = `fis.p5.tira${n}`;
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][k], l), [n], `${k} (${l})`);
    assert.equal((peso / n) * n, peso, 'forza · fune tirata = peso · 1 m');
  });
  assert.equal(frecce('fis-p5-carrucole', 'rosso').length, 3);
});

test('il piano inclinato: l = 5 m e h = 1 m, forza ideale 100 N; con 125 N il rendimento è 500 : 625 = 80 %', () => {
  const { peso, h, l, spinta, pxMetro } = D6.rampa;
  const tri = poligoni('fis-p5-rampa', 'pieno', 3)[0];
  const [A0, B, C] = tri.punti;
  assert.ok(vicino(B.y - C.y, h * pxMetro, 0.05), 'altezza');
  const ipo = Math.hypot(C.x - A0.x, C.y - A0.y);
  assert.ok(vicino(ipo, l * pxMetro, 0.2), 'lunghezza della rampa');
  const rossa = frecce('fis-p5-rampa', 'rosso')[0];
  const croce = (rossa.a.x - rossa.da.x) * (C.y - A0.y) - (rossa.a.y - rossa.da.y) * (C.x - A0.x);
  assert.ok(Math.abs(croce) / (lunghezza(rossa) * ipo) < 0.01, 'la spinta è parallela alla rampa');
  assert.ok(rossa.a.x > rossa.da.x && rossa.a.y < rossa.da.y, 'verso l’alto della rampa');
  const ideale = (peso * h) / l;
  assert.equal(ideale, 100);
  const rend = (100 * peso * h) / (spinta * l);
  assert.equal(rend, 80);
  for (const lg of LINGUE) {
    const n = (k) => A.numeriIn(DICT[lg][k], lg);
    assert.equal(n('fis.p5.rampaIdeale').at(-1), ideale, lg);
    assert.equal(n('fis.p5.rampaReale').at(-1), spinta, lg);
    assert.deepEqual(n('fis.p5.rampaUtile'), [peso, h, peso * h], lg);
    assert.deepEqual(n('fis.p5.rampaFatto'), [spinta, l, spinta * l], lg);
    assert.deepEqual(n('fis.p5.rampaRend'), [peso * h, spinta * l, rend], lg);
  }
  const t = testi('fis-p5-rampa');
  for (const v of [`${peso} N`, `F = ${spinta} N`, `h = ${h} m`, `l = ${l} m`]) assert.ok(t.some((q) => q.testo === v), v);
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p5-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P5;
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
  assert.ok(t.some((q) => q.chiave === 'fis.p5.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p5.mappaCentro'], l), [5], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p5.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p5.'));
  assert.equal(chiavi.length, 102);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p5-angolo', 'fis-p5-carrucole', 'fis-p5-cinetica', 'fis-p5-elastica', 'fis-p5-energie', 'fis-p5-flusso', 'fis-p5-lavoro', 'fis-p5-leva', 'fis-p5-macchine', 'fis-p5-mappa', 'fis-p5-meccanica', 'fis-p5-potenza', 'fis-p5-potenziale', 'fis-p5-rampa', 'fis-p5-scivolo', 'fis-p5-trasformazioni']);
});
