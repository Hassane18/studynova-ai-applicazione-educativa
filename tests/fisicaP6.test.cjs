// Le figure del corso completo di fisica, parte 6 (fis-p6-*, es-fis-p6-*).
// Primo: ogni figura riletta dal disegno (le velocità delle particelle che crescono con √T, le due scale del
// termometro, le due temperature che si incontrano a 50 °C, le sbarre lunghe quanto Δl = α · l · ΔT, il serbatoio
// che trabocca e lo stagno con il fondo a 4 °C). Secondo: le parole nelle quattro lingue, con i numeri scritti come
// li scrive ogni lingua. Terzo: le scritte, che non devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP6.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p6-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const lunghezza = (f) => Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y);
const scatole = (nome) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.punti.length === 4);
const D = FP.DATI_P6A;

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('le particelle: a temperatura doppia le frecce sono √2 volte più lunghe; con il doppio delle particelle restano uguali', () => {
  const { temperature, quante, pxBase } = D.particelle;
  const { x, largo } = FP.PARTICELLE;
  const scatola = (px) => x.findIndex((x0) => px >= x0 && px <= x0 + largo);
  const cerchi = grezze('fis-p6-particelle').filter((q) => q.t === 'cerchio');
  const verdi = frecce('fis-p6-particelle', 'verde');
  for (let i = 0; i < 3; i++) {
    const c = cerchi.filter((q) => scatola(q.c.x) === i);
    const f = verdi.filter((q) => scatola(q.da.x) === i);
    assert.equal(c.length, quante[i], `scatola ${i + 1}: particelle`);
    assert.equal(f.length, quante[i], `scatola ${i + 1}: una freccia per particella`);
    // Ogni freccia parte dal centro di una particella e resta dentro la sua scatola.
    for (const q of f) {
      assert.ok(c.some((k) => vicino(k.c.x, q.da.x, 0.05) && vicino(k.c.y, q.da.y, 0.05)));
      assert.equal(scatola(q.a.x), i);
    }
    const attesa = pxBase * Math.sqrt(temperature[i] / temperature[0]);
    for (const q of f) assert.ok(vicino(lunghezza(q), attesa, 0.15), `scatola ${i + 1}: ${lunghezza(q)} invece di ${attesa}`);
    // La scritta sopra dice la temperatura in kelvin.
    assert.ok(testi('fis-p6-particelle').some((s) => s.testo === `${temperature[i]} K` && scatola(s.p.x) === i));
  }
  // La seconda scatola è a temperatura doppia: Ec media doppia (3/2 · k · T), frecce √2 volte più lunghe.
  assert.equal(temperature[1], 2 * temperature[0]);
  assert.equal(temperature[2], temperature[0]);
  assert.equal(quante[2], 2 * quante[0]);
  // Le particelle calde sono rosse, le altre blu.
  for (const k of cerchi) assert.equal(k.bordo, scatola(k.c.x) === 1 ? 'rosso' : 'blu');
  // Sotto: la prima scatola è il punto di partenza; le altre due hanno l'energia interna doppia.
  const sotto = testi('fis-p6-particelle').filter((s) => s.chiave);
  assert.deepEqual(sotto.filter((s) => s.chiave === 'fis.p6.eiDoppia').map((s) => scatola(s.p.x)).sort(), [1, 2]);
  assert.equal(scatola(sotto.find((s) => s.chiave === 'fis.p6.ecDoppia').p.x), 1);
  assert.equal(scatola(sotto.find((s) => s.chiave === 'fis.p6.ecStessa').p.x), 2);
  assert.equal(scatola(sotto.find((s) => s.chiave === 'fis.p6.partenza').p.x), 0);
});

test('il termometro: 1,8 punti per grado Celsius, quindi ogni tacca ha a destra °F = 9/5 · °C + 32 alla stessa altezza', () => {
  const { segni, liquido, base, pxGrado } = D.termometro;
  const t = testi('fis-p6-termometro');
  for (const c of segni) {
    const y = FP.yCelsius(c);
    assert.ok(vicino(y, Math.round((base - c * pxGrado) * 10) / 10));
    const sx = t.find((s) => s.testo === `${c} °C`);
    assert.ok(sx && vicino(sx.p.y, y), `${c} °C`);
    const f = FP.fahrenheit(c);
    const dx = t.find((s) => vicino(s.p.y, y) && s.p.x > FP.TERMOMETRO.x);
    assert.ok(dx, `${c} °C: manca la scritta a destra`);
    const scritto = dx.chiave ? A.numeriIn(DICT.it[dx.chiave], 'it')[0] : Number(dx.testo.split(' ')[0]);
    assert.ok(vicino(scritto, f, 1e-9), `${c} °C = ${f} °F, scritto ${scritto}`);
    // Due tacche, una per lato, all'altezza giusta.
    const tacche = grezze('fis-p6-termometro').filter((q) => q.t === 'linea' && vicino(q.da.y, y) && vicino(q.a.y, y));
    assert.equal(tacche.length, 2);
  }
  // Un grado Fahrenheit è un punto: da 32 a 212 °F ci sono 180 punti, come da 0 a 100 °C.
  assert.ok(vicino(FP.yCelsius(0) - FP.yCelsius(100), 180));
  // Il liquido arriva alla tacca della temperatura ambiente, 25 °C = 77 °F.
  const colonna = scatole('fis-p6-termometro').find((q) => q.riempi === 'pienoRosso');
  assert.ok(vicino(Math.min(...colonna.punti.map((p) => p.y)), FP.yCelsius(liquido)));
  assert.equal(FP.fahrenheit(liquido), 77);
  assert.ok(vicino(FP.fahrenheit(37), 98.6, 1e-9));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.f986'], l), [98.6], l);
});

test('l’equilibrio: l’acqua calda parte da 80 °C, la fredda da 20 °C, la media resta 50 °C e alla fine si incontrano', () => {
  const { calda, fredda, minuti, pxMinuto, pxGrado } = D.equilibrio;
  const { o } = FP.EQUILIBRIO;
  const linee = grezze('fis-p6-equilibrio').filter((q) => q.t === 'poly' && !q.chiusa);
  const rossa = linee.find((q) => q.bordo === 'rosso');
  const blu = linee.find((q) => q.bordo === 'blu');
  const T = (y) => (o.y - y) / pxGrado;
  const m = (x) => (x - o.x) / pxMinuto;
  assert.ok(vicino(T(rossa.punti[0].y), calda, 0.06) && vicino(m(rossa.punti[0].x), 0));
  assert.ok(vicino(T(blu.punti[0].y), fredda, 0.06) && vicino(m(blu.punti[0].x), 0));
  assert.equal(rossa.punti.length, blu.punti.length);
  for (let i = 0; i < rossa.punti.length; i++) {
    const [r, b] = [rossa.punti[i], blu.punti[i]];
    assert.ok(vicino(r.x, b.x));
    // In ogni istante quello che la calda perde lo guadagna la fredda: la media è 50 °C.
    assert.ok(vicino((T(r.y) + T(b.y)) / 2, (calda + fredda) / 2, 0.06), `minuto ${m(r.x)}`);
    assert.ok(T(r.y) >= T(b.y) - 0.06, 'la calda non scende sotto la fredda');
    if (i > 0) {
      assert.ok(r.y >= rossa.punti[i - 1].y, 'la calda scende sempre');
      assert.ok(b.y <= blu.punti[i - 1].y, 'la fredda sale sempre');
    }
  }
  const [rf, bf] = [rossa.punti.at(-1), blu.punti.at(-1)];
  assert.ok(vicino(m(rf.x), minuti) && T(rf.y) - T(bf.y) < 1, 'alla fine meno di un grado di differenza');
  // La riga tratteggiata dell'equilibrio sta a 50 °C, e la scritta lo dice in ogni lingua.
  const riga = grezze('fis-p6-equilibrio').find((q) => q.t === 'linea' && q.tratteggio);
  assert.ok(vicino(T(riga.da.y), 50, 0.06) && vicino(riga.da.y, riga.a.y));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.equilibrio50'], l), [50], l);
  // Gli assi: i numeri delle tacche dicono la scala vera.
  for (let t = 0; t <= 100; t += 20) assert.ok(testi('fis-p6-equilibrio').some((s) => s.testo === String(t) && vicino(T(s.p.y), t, 0.06)));
  for (let k = 0; k <= minuti; k += 2) assert.ok(testi('fis-p6-equilibrio').some((s) => s.testo === String(k) && vicino(m(s.p.x), k, 0.01)));
});

test('la dilatazione: ogni barra è lunga Δl = α · 1 m · 100 °C (80 punti per mm), e la scritta dice gli stessi millimetri', () => {
  const { materiali, pxMm, lunghezza: l, salto } = D.dilatazione;
  const { x0, righe } = FP.DILATAZIONE;
  const barre = scatole('fis-p6-dilatazione').filter((q) => q.riempi === 'pienoOcra');
  const t = testi('fis-p6-dilatazione');
  assert.equal(barre.length, materiali.length);
  // I coefficienti sono quelli della tabella 13.2 di OpenStax, a 20 °C.
  assert.deepEqual(materiali.map((m) => Math.round(m.alfa * 1e7) / 10), [25, 17, 12, 9, 3, 0.9]);
  assert.equal(l, 1);
  assert.equal(salto, 100);
  materiali.forEach((m, i) => {
    const mm = m.alfa * l * salto * 1000;
    assert.ok(vicino(FP.allungamentoMm(m.alfa), mm, 1e-12));
    const b = barre.find((q) => vicino((q.punti[0].y + q.punti[2].y) / 2, righe[i]));
    assert.ok(b, m.chiave);
    assert.ok(vicino(b.punti[0].x, x0) && vicino(b.punti[1].x - b.punti[0].x, mm * pxMm, 0.06), `${m.chiave}: ${b.punti[1].x - b.punti[0].x}`);
    const nome = t.find((s) => s.chiave === m.chiave);
    const valore = t.find((s) => s.chiave === m.mm);
    assert.ok(vicino(nome.p.y, righe[i]) && vicino(valore.p.y, righe[i]) && valore.p.x > b.punti[1].x);
    for (const lg of LINGUE) assert.deepEqual(A.numeriIn(DICT[lg][m.mm], lg), [Math.round(mm * 100) / 100], `${m.mm} (${lg})`);
  });
  // In ordine dal più dilatabile al meno dilatabile.
  for (let i = 1; i < materiali.length; i++) assert.ok(materiali[i].alfa < materiali[i - 1].alfa);
  for (const lg of LINGUE) assert.deepEqual(A.numeriIn(DICT[lg]['fis.p6.dilatazioneDati'], lg), [1, 100], lg);
});

test('i liquidi e l’acqua: dal serbatoio di 60 L escono (950 − 35) · 10⁻⁶ · 60 · 20 ≈ 1,1 L; nello stagno 0 °C sotto il ghiaccio e 4 °C sul fondo', () => {
  const { litri, da, a } = D.serbatoio;
  assert.ok(vicino(FP.trabocco(), 1.098, 1e-9));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.trabocca'], l), [Math.round(FP.trabocco() * 10) / 10], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.serbatoio'], l), [litri], l);
  }
  const t = testi('fis-p6-acqua');
  assert.ok(t.some((s) => s.testo === `${da} °C → ${a} °C`));
  const { stagno: g, righe } = FP.ACQUA;
  // Il ghiaccio sta in alto, attaccato al bordo dello stagno.
  const ghiaccio = scatole('fis-p6-acqua').find((q) => q.riempi === 'pieno');
  assert.ok(vicino(ghiaccio.punti[0].y, g.sopra) && vicino(ghiaccio.punti[0].x, g.x[0]) && vicino(ghiaccio.punti[1].x, g.x[1]));
  const zero = t.find((s) => s.testo === '0 °C');
  const quattro = t.find((s) => s.testo === '4 °C');
  assert.ok(zero.p.y > ghiaccio.punti[2].y && zero.p.y < quattro.p.y && quattro.p.y < g.fondo, '0 °C sotto il ghiaccio, 4 °C più in basso');
  assert.ok(vicino(zero.p.y, righe.zero) && vicino(quattro.p.y, righe.quattro));
  // La freccia dell'acqua più densa scende verso il fondo; il pesce sta sul fondo, nell'acqua a 4 °C.
  const [giu] = frecce('fis-p6-acqua', 'celeste');
  assert.ok(vicino(giu.da.x, giu.a.x) && giu.a.y > giu.da.y);
  const pesce = grezze('fis-p6-acqua').find((q) => q.t === 'ellisse');
  assert.ok(pesce.c.y > quattro.p.y && pesce.c.y < g.fondo);
  // La benzina cola fuori dal serbatoio: una forma piena che scende lungo il fianco destro.
  const { serbatoio: s } = FP.ACQUA;
  const cola = grezze('fis-p6-acqua').find((q) => q.t === 'poly' && q.chiusa && q.punti.length > 4);
  assert.ok(Math.max(...cola.punti.map((p) => p.x)) > s.x + s.largo && Math.max(...cola.punti.map((p) => p.y)) > s.y);
});

test('il calore specifico: ogni barra è lunga ΔT = 4186 J : (1 kg · c), e la scritta dice gli stessi gradi in ogni lingua', () => {
  const { joule, massa, pxGrado, materiali } = FP.DATI_P6B.calore;
  const { x0, righe } = FP.CALORE;
  // I calori specifici sono quelli della tabella 14.1 di OpenStax, in J/(kg · °C).
  assert.deepEqual(materiali.map((m) => m.c), [4186, 900, 840, 452, 387, 128]);
  const barre = scatole('fis-p6-calorespecifico').filter((q) => q.riempi);
  const t = testi('fis-p6-calorespecifico');
  assert.equal(barre.length, materiali.length);
  materiali.forEach((m, i) => {
    const dT = joule / (massa * m.c);
    assert.ok(vicino(FP.salitaGradi(m.c), dT, 1e-12));
    const b = barre.find((q) => vicino((q.punti[0].y + q.punti[2].y) / 2, righe[i]));
    assert.ok(b && vicino(b.punti[0].x, x0) && vicino(b.punti[1].x - b.punti[0].x, dT * pxGrado, 0.06), m.chiave);
    const val = t.find((s) => s.chiave === m.gradi);
    assert.ok(vicino(val.p.y, righe[i]) && val.p.x > b.punti[1].x);
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][m.gradi], l), [Math.round(dT * 10) / 10], `${m.gradi} (${l})`);
  });
  // L'acqua, con il calore specifico più grande, si scalda meno di tutti.
  assert.ok(materiali.every((m) => m.c <= materiali[0].c));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.caloreDati'], l).slice(0, 2), [4186, 1], l);
});

test('il calorimetro: la pentola scende da 150 °C, l’acqua sale da 20 °C, si incontrano a 59,1 °C, e il calore ceduto è uguale a quello ricevuto', () => {
  const { mAl, cAl, tAl, mAcqua, cAcqua, tAcqua, pxGrado, pxKJ } = FP.DATI_P6B.pentola;
  const { base, frecce: colonne, barre } = FP.CALORIMETRO;
  const tf = FP.temperaturaFinale();
  // Il risultato dell'esempio 14.3 di OpenStax.
  assert.ok(vicino(tf, 88430 / 1496.5, 1e-9) && vicino(tf, 59.1, 0.01));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.tFinale'], l), [59.1], l);
  const T = (y) => (base - y) / pxGrado;
  const [rossa] = frecce('fis-p6-calorimetro', 'rosso');
  const [blu] = frecce('fis-p6-calorimetro', 'blu');
  assert.ok(vicino(rossa.da.x, colonne[0]) && vicino(T(rossa.da.y), tAl, 0.05) && rossa.a.y > rossa.da.y && vicino(T(rossa.a.y + 3), tf, 0.1));
  assert.ok(vicino(blu.da.x, colonne[1]) && vicino(T(blu.da.y), tAcqua, 0.05) && blu.a.y < blu.da.y && vicino(T(blu.a.y - 3), tf, 0.1));
  const riga = grezze('fis-p6-calorimetro').find((q) => q.t === 'linea' && q.tratteggio);
  assert.ok(vicino(T(riga.da.y), tf, 0.05));
  const ceduto = mAl * cAl * (tAl - tf);
  const ricevuto = mAcqua * cAcqua * (tf - tAcqua);
  assert.ok(vicino(ceduto, ricevuto, 1e-6));
  const pieni = scatole('fis-p6-calorimetro').filter((q) => q.riempi);
  assert.equal(pieni.length, 2);
  for (const [i, q] of pieni.entries()) {
    assert.ok(vicino(q.punti[0].x, barre.x) && vicino(q.punti[1].x - q.punti[0].x, (ceduto / 1000) * pxKJ, 0.06));
    assert.ok(vicino((q.punti[0].y + q.punti[2].y) / 2, barre.righe[i]));
  }
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p6.kj409'], l), [Math.round(ceduto / 100) / 10], l);
});

test('la conducibilità: ogni pallino sta al logaritmo della sua k (46 punti per potenza di dieci), rosso se k ≥ 10, e la scritta dice la stessa k', () => {
  const { min, pxDecade, materiali } = FP.DATI_P6B.conduttori;
  const { x0, righe0, passo } = FP.CONDUTTORI;
  // I valori della tabella 14.3 di OpenStax, vicino a 0 °C.
  assert.deepEqual(materiali.map((m) => m.k), [390, 220, 80, 14, 2.2, 0.84, 0.6, 0.04, 0.023, 0.01]);
  const pallini = grezze('fis-p6-conduttori').filter((q) => q.t === 'cerchio');
  const t = testi('fis-p6-conduttori');
  assert.equal(pallini.length, materiali.length);
  materiali.forEach((m, i) => {
    const y = righe0 + passo * i;
    const p = pallini.find((q) => vicino(q.c.y, y));
    assert.ok(p && vicino(p.c.x, x0 + (Math.log10(m.k) - min) * pxDecade, 0.06), m.chiave);
    assert.equal(p.riempi, m.k >= 10 ? 'rosso' : 'blu');
    assert.ok(vicino(t.find((s) => s.chiave === m.chiave).p.y, y));
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][m.chiave], l), [m.k], `${m.chiave} (${l})`);
    if (i > 0) assert.ok(m.k < materiali[i - 1].k, 'in ordine dal miglior conduttore');
  });
  // Le tacche dicono le potenze di dieci giuste.
  for (const [k, e] of [['fis.p6.k001', -2], ['fis.p6.k01', -1]]) {
    const s = t.find((q) => q.chiave === k);
    assert.ok(vicino(s.p.x, FP.xConduttore(10 ** e)));
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][k], l), [10 ** e], `${k} (${l})`);
  }
  for (const e of [0, 1, 2, 3]) assert.ok(t.some((s) => s.testo === String(10 ** e) && vicino(s.p.x, FP.xConduttore(10 ** e))));
});

test('la convezione: le frecce rosse salgono dal termosifone e vanno lungo il soffitto, le blu scendono e tornano lungo il pavimento: un giro chiuso', () => {
  const { stanza, termosifone, giro } = FP.CONVEZIONE;
  const rosse = frecce('fis-p6-convezione', 'rosso');
  const blu = frecce('fis-p6-convezione', 'blu');
  assert.equal(rosse.length, 2);
  assert.equal(blu.length, 2);
  const su = rosse.find((f) => vicino(f.da.x, f.a.x));
  const soffitto = rosse.find((f) => vicino(f.da.y, f.a.y));
  const giu = blu.find((f) => vicino(f.da.x, f.a.x));
  const pavimento = blu.find((f) => vicino(f.da.y, f.a.y));
  assert.ok(su.a.y < su.da.y, 'l’aria calda sale');
  assert.ok(soffitto.a.x < soffitto.da.x && vicino(soffitto.da.y, giro.su), 'lungo il soffitto verso la parete fredda');
  assert.ok(giu.a.y > giu.da.y, 'l’aria fredda scende');
  assert.ok(pavimento.a.x > pavimento.da.x && vicino(pavimento.da.y, giro.giu), 'lungo il pavimento verso il termosifone');
  // La freccia che sale parte sopra il termosifone; quella del pavimento arriva al termosifone.
  const tsx = scatole('fis-p6-convezione').find((q) => q.riempi === 'pienoRosso');
  assert.ok(su.da.x > tsx.punti[0].x && su.da.x < tsx.punti[1].x && su.da.y < tsx.punti[0].y);
  assert.ok(pavimento.a.x <= tsx.punti[0].x && pavimento.a.x > tsx.punti[0].x - 20);
  assert.ok(vicino(tsx.punti[0].x, termosifone.x));
  // Tutto dentro la stanza.
  for (const f of [...rosse, ...blu]) for (const p of [f.da, f.a]) assert.ok(p.x > stanza.x && p.x < stanza.x + stanza.largo && p.y > stanza.y && p.y < stanza.y + stanza.alto);
});

test('l’irraggiamento: le frecce vanno dal Sole alla Terra; a 600 K la barra è 2⁴ = 16 volte quella a 300 K', () => {
  const { sole, terra, barre, temperature } = FP.IRRAGGIAMENTO;
  const f = frecce('fis-p6-irraggiamento', 'arancio');
  assert.equal(f.length, 3);
  for (const q of f) {
    assert.ok(Math.hypot(q.da.x - sole.x, q.da.y - sole.y) > sole.r && q.a.x > q.da.x);
    assert.ok(Math.hypot(q.a.x - terra.x, q.a.y - terra.y) > terra.r && q.a.x < terra.x);
  }
  const b = scatole('fis-p6-irraggiamento').filter((q) => q.riempi === 'pienoRosso').sort((p, q) => p.punti[0].y - q.punti[0].y);
  assert.equal(b.length, 2);
  const larghezza = (q) => q.punti[1].x - q.punti[0].x;
  assert.ok(vicino(larghezza(b[0]), barre.px) && vicino(larghezza(b[1]) / larghezza(b[0]), (temperature[1] / temperature[0]) ** 4, 1e-9));
  const t = testi('fis-p6-irraggiamento');
  assert.ok(t.some((s) => s.testo === '× 1') && t.some((s) => s.testo === '× 16'));
  for (const l of LINGUE) assert.ok(DICT[l]['fis.p6.stefan'].includes('T⁴'), l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p6.* nelle quattro lingue, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p6.'));
  assert.equal(chiavi.length, 81);
  for (const k of chiavi) for (const l of LINGUE) assert.ok(DICT[l][k], `${k} (${l})`);
  for (const nome of NOMI) {
    const did = F.figura(nome).didascaliaChiave;
    if (did) for (const l of LINGUE) assert.ok(DICT[l][did], `${nome}: ${did} (${l})`);
    for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
  }
  // Δl in it/fr/de, ΔL in inglese, come scrive OpenStax.
  for (const l of ['it', 'fr', 'de']) assert.ok(DICT[l]['fis.p6.dilatazioneDid'].includes('Δl = α · l · ΔT'), l);
  assert.ok(DICT.en['fis.p6.dilatazioneDid'].includes('ΔL = α · L · ΔT'));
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p6-acqua', 'fis-p6-calorespecifico', 'fis-p6-calorimetro', 'fis-p6-conduttori', 'fis-p6-convezione', 'fis-p6-dilatazione', 'fis-p6-equilibrio', 'fis-p6-irraggiamento', 'fis-p6-particelle', 'fis-p6-termometro']);
});
