// Le figure del corso completo di fisica, parte 8 « Ottica » (fis-p8-*, es-fis-p8-*).
// Primo: ogni figura riletta dal disegno (i fori allineati sul raggio, i tempi della luce ricalcolati dalle distanze della
// NASA, i quattro raggi che separano ombra e penombra, gli angoli uguali dello specchio piano e l'immagine alla stessa
// distanza, i raggi che passano per il fuoco a metà fra specchio e centro, la legge di Snell con n = 1,333).
// Secondo: le parole nelle quattro lingue, con i numeri scritti come li scrive ogni lingua. Terzo: le scritte, che non
// devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP8.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p8-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const linee = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && (!tinta || q.tinta === tinta));
const D = FP.DATI_P8A;
const numeri = (chiave, l) => A.numeriIn(DICT[l][chiave], l);
const gradi = (r) => (r * 180) / Math.PI;
const d1 = (v) => Math.round(v * 10) / 10;
// Tre punti in fila (area del triangolo quasi nulla, a meno degli arrotondamenti a un decimale del disegno).
const inFila = (a, b, c, t = 0.6) => Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / Math.hypot(c.x - a.x, c.y - a.y) <= t;

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('la luce in linea retta: il raggio passa per i fori dei tre cartoncini, e i tempi della luce tornano con le distanze della NASA', () => {
  const nome = 'fis-p8-raggi';
  const { lampada, cartoncini, foro, largo, occhio } = D.raggi;
  const [raggio] = frecce(nome, 'rosso');
  assert.ok(vicino(raggio.da.y, lampada.y) && vicino(raggio.a.y, lampada.y), 'il raggio è orizzontale');
  assert.ok(raggio.da.x <= lampada.x + lampada.r + 0.1 && raggio.a.x >= occhio.x - 16, 'dalla lampada all’occhio');
  const pezzi = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  assert.equal(pezzi.length, 2 * cartoncini.length);
  for (const x of cartoncini) {
    const sopra = pezzi.find((q) => vicino(q.punti[0].x, x - largo / 2) && q.punti[2].y <= lampada.y);
    const sotto = pezzi.find((q) => vicino(q.punti[0].x, x - largo / 2) && q.punti[0].y >= lampada.y);
    assert.ok(sopra && sotto, `il cartoncino a ${x} ha due pezzi`);
    // Il foro: fra il fondo del pezzo di sopra e la cima del pezzo di sotto passa il raggio, nel mezzo.
    assert.ok(vicino(sopra.punti[2].y, lampada.y - foro) && vicino(sotto.punti[0].y, lampada.y + foro), `il foro del cartoncino a ${x} è sul raggio`);
    assert.ok(raggio.da.x < x && raggio.a.x > x, 'il raggio attraversa il cartoncino');
  }
  // I tempi: distanza : velocità della luce.
  const tSole = D.raggi.distanzaSoleKm / D.raggi.cKmS;
  const tLuna = D.raggi.distanzaLunaKm / D.raggi.cKmS;
  assert.ok(Math.abs(tSole - (8 * 60 + 20)) <= 2, `${tSole} s`);
  assert.ok(Math.abs(tLuna - 1.3) < 0.05, `${tLuna} s`);
  for (const l of LINGUE) {
    assert.deepEqual(numeri('fis.p8.tempoSole', l), [8, 20], l);
    assert.deepEqual(numeri('fis.p8.tempoLuna', l), [1.3], l);
    assert.deepEqual(numeri('fis.p8.velocitaLuce', l), [300000], l);
  }
  // Le distanze e la velocità sono quelle delle fonti (NASA 149,598 e 0,3844 milioni di km; OpenStax 2,99792458 · 10⁸ m/s).
  assert.equal(D.raggi.distanzaSoleKm, 149598000);
  assert.equal(D.raggi.distanzaLunaKm, 384400);
  assert.equal(D.raggi.cKmS, 299792.458);
});

test('ombra e penombra: i quattro raggi partono dai bordi della sorgente e passano per i bordi del corpo; l’ombra sta fra le due penombre', () => {
  const nome = 'fis-p8-ombra';
  const { xSorgente, sorgente, xCorpo, corpo, xSchermo } = D.ombra;
  const S = sorgente.map((y) => ({ x: xSorgente, y }));
  const C = corpo.map((y) => ({ x: xCorpo, y }));
  const raggi = linee(nome, 'arancio');
  assert.equal(raggi.length, 4);
  for (const r of raggi) {
    assert.ok(S.some((s) => vicino(r.da.x, s.x) && vicino(r.da.y, s.y)), 'parte da un bordo della sorgente');
    assert.ok(C.some((c) => inFila(r.da, c, r.a)), 'passa per un bordo del corpo');
    assert.ok(vicino(r.a.x, xSchermo), 'arriva allo schermo');
  }
  const ys = raggi.map((r) => r.a.y).sort((a, b) => a - b);
  // Sullo schermo: penombra, ombra, penombra.
  const fasce = grezze(nome).filter((q) => q.t === 'poly' && vicino(q.punti[0].x, xSchermo));
  const ombra = fasce.find((q) => q.riempi === 'grigio');
  const pen = fasce.filter((q) => q.riempi === 'pienoViola').sort((a, b) => a.punti[0].y - b.punti[0].y);
  assert.ok(vicino(pen[0].punti[0].y, ys[0], 0.06) && vicino(pen[0].punti[2].y, ys[1], 0.06), 'penombra di sopra');
  assert.ok(vicino(ombra.punti[0].y, ys[1], 0.06) && vicino(ombra.punti[2].y, ys[2], 0.06), 'ombra');
  assert.ok(vicino(pen[1].punti[0].y, ys[2], 0.06) && vicino(pen[1].punti[2].y, ys[3], 0.06), 'penombra di sotto');
  // Le scritte: « ombra » accanto all'ombra, « penombra » accanto alle penombre.
  const t = testi(nome);
  const so = t.find((q) => q.chiave === 'fis.p8.ombra');
  assert.ok(so.p.y > ys[1] && so.p.y < ys[2]);
  const sp = t.filter((q) => q.chiave === 'fis.p8.penombra');
  assert.equal(sp.length, 2);
  assert.ok(sp.some((q) => q.p.y > ys[0] && q.p.y < ys[1]) && sp.some((q) => q.p.y > ys[2] && q.p.y < ys[3]));
  // L'eclissi: Sole, Luna e Terra sulla stessa retta, in quest'ordine; l'ombra della Luna tocca la Terra.
  const { y, sole, luna, terra } = D.eclissi;
  const cerchi = grezze(nome).filter((q) => q.t === 'cerchio' && vicino(q.c.y, y));
  assert.deepEqual(cerchi.map((q) => q.c.x).sort((a, b) => a - b), [sole.x, luna.x, terra.x]);
  const cono = grezze(nome).find((q) => q.t === 'poly' && q.riempi === 'grigio' && q.punti.length === 3);
  const punta = cono.punti[2];
  assert.ok(Math.abs(Math.hypot(punta.x - terra.x, punta.y - y) - terra.r) <= 1.2, 'la punta dell’ombra tocca la Terra');
});

test('la camera oscura: i raggi dalla cima e dal piede dell’oggetto passano per il foro, e l’immagine sul fondo è capovolta e più piccola nella proporzione giusta', () => {
  const nome = 'fis-p8-camera';
  const { xOggetto, cima, piede, foro, xFondo } = D.camera;
  const raggi = linee(nome, 'arancio');
  assert.equal(raggi.length, 2);
  for (const r of raggi) {
    assert.ok(vicino(r.da.x, xOggetto), 'parte dall’oggetto');
    assert.ok(inFila(r.da, foro, r.a, 0.1), 'passa per il foro');
    assert.ok(vicino(r.a.x, xFondo), 'arriva al fondo');
  }
  const [ogg, imm] = [frecce(nome, 'rosso').find((q) => vicino(q.da.x, xOggetto)), frecce(nome, 'rosso').find((q) => vicino(q.da.x, xFondo))];
  assert.ok(ogg.a.y < ogg.da.y, 'l’oggetto punta in su');
  assert.ok(imm.a.y > imm.da.y, 'l’immagine punta in giù: è capovolta');
  // L'altezza dell'immagine: altezza dell'oggetto · profondità : distanza (triangoli simili con il vertice nel foro).
  const atteso = (piede - cima) * (xFondo - foro.x) / (foro.x - xOggetto);
  assert.ok(Math.abs(Math.abs(imm.a.y - imm.da.y) - atteso) < 0.15, `${Math.abs(imm.a.y - imm.da.y)} invece di ${atteso}`);
  // Il foro: un'apertura nella parete davanti, proprio dove passano i raggi.
  const parete = linee(nome, 'base').filter((q) => vicino(q.da.x, foro.x) && vicino(q.a.x, foro.x));
  assert.equal(parete.length, 2);
  assert.ok(parete.some((q) => q.a.y < foro.y) && parete.some((q) => q.da.y > foro.y), 'la parete si apre attorno al foro');
});

test('lo specchio piano: angolo di riflessione uguale all’angolo di incidenza (20°), immagine dietro lo specchio alla stessa distanza e alta uguale', () => {
  const nome = 'fis-p8-specchio';
  const { x, xOggetto, base, cima, angolo } = D.specchio;
  const [arriva, riparte] = frecce(nome, 'arancio');
  const M = arriva.a;
  assert.ok(vicino(M.x, x), 'il raggio arriva sullo specchio');
  assert.ok(vicino(arriva.da.x, xOggetto) && vicino(arriva.da.y, cima), 'parte dalla cima dell’oggetto');
  // Angoli misurati dalla perpendicolare (orizzontale, perché lo specchio è verticale).
  const ai = gradi(Math.atan2(Math.abs(arriva.da.y - M.y), Math.abs(arriva.da.x - M.x)));
  const ar = gradi(Math.atan2(Math.abs(riparte.a.y - M.y), Math.abs(riparte.a.x - M.x)));
  assert.ok(Math.abs(ai - angolo) < 0.2 && Math.abs(ar - angolo) < 0.2, `${ai}° e ${ar}°`);
  assert.ok(riparte.a.x < x && arriva.da.x < x, 'raggio e riflesso stanno davanti allo specchio');
  // L'immagine: la punta rossa dietro lo specchio, alla stessa distanza e alla stessa altezza.
  const punta = grezze(nome).find((q) => q.t === 'poly' && q.riempi === 'rosso' && q.punti.length === 3);
  const I = punta.punti[0];
  assert.ok(vicino(I.x - x, x - xOggetto) && vicino(I.y, cima), 'immagine alla stessa distanza e altezza');
  const fusto = linee(nome, 'rosso').find((q) => q.tratteggio);
  assert.ok(vicino(fusto.da.y, base) && vicino(fusto.da.x, I.x), 'il piede dell’immagine è alla stessa altezza del piede dell’oggetto');
  // Il prolungamento del raggio riflesso dietro lo specchio passa per la cima dell'immagine.
  assert.ok(inFila(riparte.a, M, I), 'il riflesso sembra venire dall’immagine');
  const t = testi(nome);
  assert.equal(t.filter((q) => q.testo === `${angolo}°`).length, 2);
  for (const l of LINGUE) assert.ok(DICT[l]['fis.p8.immagine'], l);
});

test('gli specchi curvi: f = R : 2; nel concavo i raggi paralleli passano per F, nel convesso sembrano venire da F dietro lo specchio', () => {
  const nome = 'fis-p8-specchi-curvi';
  const cc = D.concavo;
  const cv = D.convesso;
  const rossi = grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  const Fc = rossi.find((q) => vicino(q.c.y, cc.C.y)).c;
  const Fv = rossi.find((q) => vicino(q.c.y, cv.C.y)).c;
  assert.ok(vicino(Fc.x - cc.C.x, cc.R / 2, 0.06) && vicino(cv.C.x - Fv.x, cv.R / 2, 0.06), 'il fuoco è a metà del raggio');
  const arrivi = frecce(nome, 'arancio').filter((q) => vicino(q.da.x, cc.x0));
  const riflessiConcavo = linee(nome, 'arancio');
  assert.equal(riflessiConcavo.length, cc.altezze.length);
  for (const r of riflessiConcavo) {
    // Il punto d'arrivo sta sull'arco di centro C e raggio R, e il riflesso passa per F.
    assert.ok(Math.abs(Math.hypot(r.da.x - cc.C.x, r.da.y - cc.C.y) - cc.R) <= 0.1, 'sullo specchio concavo');
    assert.ok(inFila(r.da, Fc, r.a), 'il riflesso passa per F');
    assert.ok(arrivi.some((a) => vicino(a.a.x, r.da.x) && vicino(a.a.y, r.da.y) && vicino(a.da.y, a.a.y)), 'arrivava parallelo all’asse');
  }
  const prolungamenti = linee(nome, 'tenue').filter((q) => q.tratteggio);
  assert.equal(prolungamenti.length, cv.altezze.length);
  for (const p of prolungamenti) {
    assert.ok(Math.abs(Math.hypot(p.da.x - cv.C.x, p.da.y - cv.C.y) - cv.R) <= 0.1, 'sullo specchio convesso');
    assert.ok(vicino(p.a.x, Fv.x, 0.06) && vicino(p.a.y, Fv.y, 0.06), 'il prolungamento arriva a F');
    const riflesso = frecce(nome, 'arancio').find((q) => vicino(q.da.x, p.da.x) && vicino(q.da.y, p.da.y));
    assert.ok(riflesso && inFila(Fv, riflesso.da, riflesso.a), 'il riflesso sta sulla retta che viene da F');
    assert.ok(riflesso.a.x < riflesso.da.x, 'torna verso sinistra');
  }
  for (const l of LINGUE) assert.match(DICT[l]['fis.p8.fR'], l === 'en' ? /^f = R ÷ 2$/ : /^f = R : 2$/);
});

test('la rifrazione: 50° nell’aria; nell’acqua l’angolo rispetta n₁ · sin θ₁ = n₂ · sin θ₂ con n₂ = 1,333 e il raggio si avvicina alla perpendicolare', () => {
  const nome = 'fis-p8-rifrazione';
  const { O, theta1, n1, n2 } = D.rifrazione;
  const [entra, esce] = frecce(nome, 'arancio');
  assert.ok(vicino(entra.a.x, O.x) && vicino(entra.a.y, O.y) && vicino(esce.da.x, O.x), 'i raggi si incontrano sul confine');
  const t1 = gradi(Math.atan2(Math.abs(entra.da.x - O.x), Math.abs(entra.da.y - O.y)));
  const t2 = gradi(Math.atan2(Math.abs(esce.a.x - O.x), Math.abs(esce.a.y - O.y)));
  assert.ok(Math.abs(t1 - theta1) < 0.15, `${t1}°`);
  assert.ok(Math.abs(n1 * Math.sin((t1 * Math.PI) / 180) - n2 * Math.sin((t2 * Math.PI) / 180)) < 0.004, `${t2}°`);
  assert.ok(t2 < t1, 'nell’acqua il raggio è più vicino alla perpendicolare');
  assert.ok(esce.a.y > O.y && entra.da.y < O.y && esce.a.x > O.x && entra.da.x < O.x, 'il raggio passa dall’altra parte');
  // La tabella 25.1 di OpenStax: acqua dolce 1,333; la figura scrive 1,33.
  assert.equal(n2, 1.333);
  for (const l of LINGUE) {
    assert.deepEqual(numeri('fis.p8.acquaN', l), [1.33], l);
    assert.deepEqual(numeri('fis.p8.ariaN', l), [1], l);
  }
  const t = testi(nome);
  assert.ok(t.some((q) => q.testo === `θ₁ = ${theta1}°`));
  assert.ok(t.some((q) => q.testo === `θ₂ ≈ ${Math.round(t2)}°`) && Math.round(t2) === 35);
});

const B = FP.DATI_P8B;
const angoloDaVert = (a, b) => gradi(Math.atan2(Math.abs(b.x - a.x), Math.abs(b.y - a.y)));
const angoloFra = (u, v) => gradi(Math.acos((u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y))));
const vettore = (q) => ({ x: q.a.x - q.da.x, y: q.a.y - q.da.y });

test('la riflessione totale: sotto l’angolo limite la luce esce e rispetta Snell, all’angolo limite (48,6°) esce radente, oltre torna giù con angoli uguali; nella fibra i rimbalzi superano i 42,2° del polistirene', () => {
  const nome = 'fis-p8-riflessione-totale';
  const { lampada, superficie, n1, n2 } = B.totale;
  const limite = gradi(Math.asin(n2 / n1));
  assert.ok(Math.abs(limite - 48.6) < 0.05, `${limite}`);
  const da = frecce(nome).filter((q) => vicino(q.da.x, lampada.x) && vicino(q.da.y, lampada.y));
  assert.equal(da.length, 3);
  const inc = da.map((q) => angoloDaVert(q.da, q.a)).sort((x, y) => x - y);
  assert.ok(inc[0] < limite && Math.abs(inc[1] - limite) < 0.15 && inc[2] > limite, inc.join(' '));
  for (const q of da) assert.ok(vicino(q.a.y, superficie), 'ogni raggio arriva alla superficie');
  const dopo = (q) => frecce(nome).filter((r) => vicino(r.da.x, q.a.x, 0.06) && vicino(r.da.y, q.a.y, 0.06));
  const [r1, r2, r3] = da.sort((x, y) => x.a.x - y.a.x);
  // 1: il raggio che sale nell'aria rispetta n₁ · sin θ₁ = n₂ · sin θ₂.
  const su = dopo(r1).find((q) => q.a.y < superficie);
  const t1 = angoloDaVert(r1.da, r1.a);
  const t2 = angoloDaVert(su.da, su.a);
  assert.ok(Math.abs(n1 * Math.sin((t1 * Math.PI) / 180) - n2 * Math.sin((t2 * Math.PI) / 180)) < 0.005, `${t1} ${t2}`);
  assert.ok(dopo(r1).some((q) => q.a.y > superficie), 'una parte debole torna giù');
  // 2: all'angolo limite il raggio esce radente, quasi orizzontale.
  const rad = dopo(r2)[0];
  assert.ok(Math.abs(rad.a.y - rad.da.y) <= 2.5 && rad.a.x > rad.da.x + 30, 'radente');
  // 3: oltre l'angolo limite torna tutto nell'acqua, con angolo uguale.
  const giu = dopo(r3);
  assert.equal(giu.length, 1);
  assert.ok(giu[0].a.y > superficie && Math.abs(angoloDaVert(giu[0].da, giu[0].a) - angoloDaVert(r3.da, r3.a)) < 0.2);
  // La fibra: i rimbalzi stanno sulle pareti, con angoli uguali e più grandi dell'angolo limite del polistirene.
  const { alto, basso, nFibra } = B.fibra;
  const limFibra = gradi(Math.asin(1 / nFibra));
  assert.ok(Math.abs(limFibra - 42.2) < 0.05);
  const tratti = linee(nome, 'rosso');
  assert.ok(tratti.length >= 4);
  for (const q of tratti) {
    const ang = angoloDaVert(q.da, q.a);
    assert.ok(ang > limFibra + 10, `${ang}`);
    assert.ok([alto, basso].some((y) => vicino(q.a.y, y, 0.06)), 'rimbalza sulla parete');
  }
});

test('il prisma: i sei colori seguono Snell all’entrata e all’uscita con gli indici disegnati, nell’ordine della tabella 25.2; il violetto devia più del rosso; la goccia dà circa 42° per il rosso', () => {
  const nome = 'fis-p8-dispersione';
  const { crown, esagera, incidenza } = B.prisma;
  // Gli indici della tabella crescono dal rosso al violetto, e quelli disegnati anche (stesso ordine, differenze × 8).
  for (let i = 1; i < crown.length; i++) assert.ok(crown[i] > crown[i - 1]);
  const percorsi = FP.percorsiPrisma();
  assert.deepEqual(percorsi.map((p) => +(p.n - 1.512).toFixed(6)), crown.map((n) => +(esagera * (n - 1.512)).toFixed(6)));
  const deviazioni = percorsi.map((p) => {
    const dEntrata = { x: Math.cos(((30 - incidenza) * Math.PI) / 180), y: Math.sin(((30 - incidenza) * Math.PI) / 180) };
    return angoloFra(dEntrata, p.dir);
  });
  for (let i = 1; i < deviazioni.length; i++) assert.ok(deviazioni[i] > deviazioni[i - 1], deviazioni.join(' '));
  // Snell all'uscita, riletto dal disegno: angoli rispetto alla normale della faccia destra.
  const nDx = { x: Math.sqrt(3) / 2, y: -0.5 };
  const tinte = B.prisma.tinte;
  percorsi.forEach((p, i) => {
    const dentro = linee(nome, tinte[i]).find((q) => vicino(q.da.x, p.entra.x, 0.06));
    const fuori = frecce(nome, tinte[i]).find((q) => vicino(q.da.x, d1(p.esce.x), 0.06));
    assert.ok(dentro && fuori, tinte[i]);
    const a1 = angoloFra(vettore(dentro), nDx);
    const a2 = angoloFra(vettore(fuori), nDx);
    assert.ok(Math.abs(p.n * Math.sin((a1 * Math.PI) / 180) - Math.sin((a2 * Math.PI) / 180)) < 0.01, `${tinte[i]}: ${a1} ${a2}`);
  });
  // La goccia: il raggio rosso esce a circa 42° dalla direzione della luce del Sole, il violetto un po' meno.
  const g = B.goccia;
  const ang = (n) => { const q = FP.percorsoGoccia(n); return gradi(Math.atan2(q.dir.y, -q.dir.x)); };
  const aR = ang(g.nRosso);
  const aV = ang(g.nViola);
  assert.ok(Math.abs(aR - 42) < 0.6, `rosso ${aR}`);
  assert.ok(aV < aR && aV > 39, `violetto ${aV}`);
  const t = testi(nome).find((q) => q.testo === '≈ 42°');
  assert.ok(t, 'la figura scrive ≈ 42°');
  const goc = grezze(nome).find((q) => q.t === 'cerchio' && q.r === g.r);
  for (const n of [g.nRosso, g.nViola]) {
    const q = FP.percorsoGoccia(n);
    for (const X of [q.entra, q.retro, q.esce]) assert.ok(Math.abs(Math.hypot(X.x - goc.c.x, X.y - goc.c.y) - g.r) < 0.01, 'i punti stanno sul bordo della goccia');
  }
});

test('le lenti: nella convergente i raggi paralleli passano per F′, nella divergente sembrano venire da F; F e F′ alla stessa distanza f dalle due parti', () => {
  const nome = 'fis-p8-lenti';
  const { x, conv, div, f, altezze } = B.lenti;
  const rossi = grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  assert.equal(rossi.length, 4);
  for (const yy of [conv, div]) {
    const xs = rossi.filter((q) => vicino(q.c.y, yy)).map((q) => q.c.x).sort((a, b) => a - b);
    assert.deepEqual(xs, [x - f, x + f]);
  }
  const uscite = frecce(nome, 'arancio').filter((q) => vicino(q.da.x, x));
  assert.equal(uscite.length, 2 * altezze.length);
  for (const q of uscite) {
    if (Math.abs(q.da.y - conv) < 60) assert.ok(inFila(q.da, { x: x + f, y: conv }, q.a, 0.6), 'per F′');
    else assert.ok(inFila({ x: x - f, y: div }, q.da, q.a, 0.6), 'come da F');
  }
  for (const l of LINGUE) assert.match(DICT[l]['fis.p8.potenza'], l === 'en' ? /^P = 1 ÷ f$/ : l === 'de' ? /^D = 1 : f$/ : /^P = 1 : f$/);
});

test('l’immagine della lente: i tre raggi dalla cima dell’oggetto si incontrano dove dice 1 : d₀ + 1 : dᵢ = 1 : f, e l’immagine è capovolta e alta h₀ · dᵢ : d₀', () => {
  const nome = 'fis-p8-immagine-lente';
  const { x, asse, f, d0, h0 } = B.immagine;
  const { di, hi } = FP.immagineLente();
  assert.ok(Math.abs(1 / d0 + 1 / di - 1 / f) < 1e-12);
  assert.ok(vicino(di, 100) && vicino(hi, -40));
  const I = { x: x + di, y: asse - hi };
  const T = { x: x - d0, y: asse - h0 };
  // Raggio per il centro: dritto, passa per T, il centro della lente e I.
  const verde = frecce(nome, 'verde')[0];
  assert.ok(inFila(verde.da, { x, y: asse }, verde.a, 0.6) && inFila(verde.da, I, verde.a, 0.6));
  // Raggio parallelo: orizzontale fino alla lente, poi per F′ e per I.
  const par = linee(nome, 'arancio')[0];
  assert.ok(vicino(par.da.y, par.a.y) && vicino(par.a.x, x));
  const dopo = frecce(nome, 'arancio')[0];
  assert.ok(inFila(dopo.da, { x: x + f, y: asse }, dopo.a, 0.6) && inFila(dopo.da, I, dopo.a, 0.6));
  // Raggio per F: passa per F, poi esce parallelo all'asse all'altezza di I.
  const viaF = linee(nome, 'viola')[0];
  assert.ok(inFila(viaF.da, { x: x - f, y: asse }, viaF.a, 0.6) && vicino(viaF.a.x, x, 0.06));
  const dopoF = frecce(nome, 'viola')[0];
  assert.ok(vicino(dopoF.da.y, dopoF.a.y) && vicino(dopoF.da.y, I.y, 0.1));
  // Le due frecce rosse: l'oggetto in su, l'immagine in giù.
  const [ogg, imm] = frecce(nome, 'rosso').sort((a, b) => a.da.x - b.da.x);
  assert.ok(vicino(ogg.a.x, T.x) && vicino(ogg.a.y, T.y) && vicino(imm.a.x, I.x) && vicino(imm.a.y, I.y));
  assert.ok(ogg.a.y < asse && imm.a.y > asse, 'l’immagine è capovolta');
});

test('l’occhio: i due raggi dalla cima dell’oggetto si incontrano in un punto della retina, sotto l’asse: l’immagine è reale e capovolta', () => {
  const nome = 'fis-p8-occhio';
  const { bulbo, lente, oggetto } = B.occhio;
  const { Q } = FP.puntoRetina();
  assert.ok(Math.abs(Math.hypot(Q.x - bulbo.x, Q.y - bulbo.y) - bulbo.r) < 1e-9, 'Q sta sul bulbo');
  assert.ok(Q.y > bulbo.y, 'sotto l’asse: capovolta');
  const ang = gradi(Math.atan2(Q.y - bulbo.y, Q.x - bulbo.x));
  assert.ok(Math.abs(ang) < 58, 'Q cade sull’arco rosso della retina');
  const raggi = linee(nome, 'arancio');
  assert.equal(raggi.length, 4);
  const arrivi = raggi.filter((q) => vicino(q.a.x, d1(Q.x), 0.06) && vicino(q.a.y, d1(Q.y), 0.06));
  assert.equal(arrivi.length, 2, 'due raggi arrivano in Q');
  for (const q of arrivi) assert.ok(vicino(q.da.x, lente), 'partono dalla lente');
  const partenze = raggi.filter((q) => vicino(q.da.x, oggetto.x) && vicino(q.da.y, oggetto.cima));
  assert.equal(partenze.length, 2);
  // Il raggio per il centro della lente non devia.
  const centro = { x: lente, y: bulbo.y };
  assert.ok(inFila({ x: oggetto.x, y: oggetto.cima }, centro, Q, 0.6));
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p8.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p8.'));
  assert.equal(chiavi.length, 64);
  for (const k of chiavi) for (const l of LINGUE) {
    assert.ok(DICT[l][k], `${k} (${l})`);
    A.numeriIn(DICT[l][k], l);
  }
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

test('nessuna scritta esce dalla figura, in nessuna lingua', () => {
  const guai = [];
  for (const nome of NOMI) {
    const { w, h } = F.figura(nome);
    for (const q of testi(nome)) for (const l of LINGUE) {
      const r = A.riquadro(q, scritta(q, l), 0.45);
      if (r.x0 < 0 || r.x1 > w || r.y0 < 0 || r.y1 > h) guai.push(`${nome} (${l}): « ${scritta(q, l)} »`);
    }
  }
  assert.deepEqual(guai, []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['fis-p8-camera', 'fis-p8-dispersione', 'fis-p8-immagine-lente', 'fis-p8-lenti', 'fis-p8-occhio', 'fis-p8-ombra', 'fis-p8-raggi', 'fis-p8-riflessione-totale', 'fis-p8-rifrazione', 'fis-p8-specchi-curvi', 'fis-p8-specchio']);
});
