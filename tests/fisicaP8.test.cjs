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

const C = FP.DATI_P8C;
// I segmenti arancioni di un pannello dei difetti della vista.
const raggiPannello = (cx, cy) => linee('fis-p8-difetti', 'arancio').filter((q) => q.da.x >= cx - 150 && q.a.x <= cx + 45 && Math.abs(q.da.y - cy) < 50);
const incrocio = (p, q) => {
  const d1x = p.a.x - p.da.x, d1y = p.a.y - p.da.y, d2x = q.a.x - q.da.x, d2y = q.a.y - q.da.y;
  const den = d1x * d2y - d1y * d2x;
  const t = ((q.da.x - p.da.x) * d2y - (q.da.y - p.da.y) * d2x) / den;
  return { x: p.da.x + t * d1x, y: p.da.y + t * d1y };
};

test('i difetti della vista: senza occhiali i raggi del miope si incrociano davanti alla retina e quelli dell’ipermetrope dietro; con la lente giusta si incontrano sulla retina', () => {
  const { r, lente, occhiali, colonne, righe, fMiope, fIper, vicino: vic } = C.difetti;
  const retina = lente + r;
  // Le lenti ricalcolate in un altro modo: il punto remoto del miope e il punto prossimo dell'ipermetrope vengono messi a fuoco sulla retina.
  const remoto = (fMiope * retina) / (retina - fMiope);
  const prossimo = (fIper * retina) / (retina - fIper);
  const o = FP.occhialiDifetti();
  assert.ok(vicino(o.remoto, remoto, 1e-9) && vicino(o.prossimo, prossimo, 1e-9));
  assert.ok(vicino(o.fDiv, -(remoto - occhiali), 1e-9) && o.fDiv < 0, 'miopia: lente divergente');
  const fConv = 1 / (1 / (vic - occhiali) + 1 / -(prossimo - occhiali));
  assert.ok(vicino(o.fConv, fConv, 1e-9) && o.fConv > 0, 'ipermetropia: lente convergente');
  assert.ok(prossimo > 250, 'l’ipermetrope non vede nitido l’oggetto vicino');
  righe.forEach((cy, riga) => colonne.forEach((cx, col) => {
    const tutti = raggiPannello(cx, cy);
    const finali = tutti.filter((q) => Math.abs(Math.hypot(q.a.x - cx, q.a.y - cy) - r) < 0.2);
    assert.equal(finali.length, 2, `${riga}, ${col}`);
    const [p, q] = finali;
    const separati = Math.hypot(p.a.x - q.a.x, p.a.y - q.a.y);
    const X = incrocio(p, q);
    if (col === 1) {
      assert.ok(separati < 0.3, `con gli occhiali i raggi si incontrano sulla retina (${riga})`);
      assert.ok(vicino(p.a.x, cx + r, 0.2) && vicino(p.a.y, cy, 0.2));
    } else if (riga === 0) {
      assert.ok(separati > 10, 'miopia: immagine sfocata');
      assert.ok(vicino(X.x, cx - lente + fMiope, 0.3) && X.x < cx + r, 'si incrociano davanti alla retina');
    } else {
      assert.ok(separati > 10, 'ipermetropia: immagine sfocata');
      assert.ok(X.x > cx + r, 'si incontrerebbero dietro la retina');
    }
    // Da dove partono: dal lontano (raggi orizzontali) per il miope, dal pallino rosso vicino per l'ipermetrope.
    const primi = tutti.filter((q) => q.da.x < cx - lente - occhiali - 1);
    assert.equal(primi.length, 2);
    for (const q of primi) {
      if (riga === 0) assert.ok(vicino(q.da.y, q.a.y), 'raggi paralleli');
      else assert.ok(vicino(q.da.x, cx - lente - vic) && vicino(q.da.y, cy), 'dal punto vicino');
    }
  }));
  // Gli occhiali: divergenti (più sottili al centro) per il miope, convergenti per l'ipermetrope.
  const G = colonne[1] - lente - occhiali;
  const g = grezze('fis-p8-difetti');
  assert.ok(g.some((q) => q.t === 'path' && q.riempi === 'pieno' && q.d.startsWith(`M ${G - 6} ${righe[0] - 26}`)));
  assert.ok(g.some((q) => q.t === 'ellisse' && vicino(q.c.x, G) && vicino(q.c.y, righe[1]) && q.ry === 26));
});

test('i colori: la luce bianca (rosso, verde, blu) su un oggetto blu torna solo blu; la luce rossa sullo stesso oggetto non torna e l’oggetto sembra nero; rosso + verde = giallo, i tre insieme = bianco', () => {
  const nome = 'fis-p8-colori';
  const { oggetti, cima, largo, file } = C.colori;
  const g = grezze(nome);
  const [sx, dx] = oggetti;
  const pieni = g.filter((q) => q.t === 'poly' && vicino(q.punti[0].y, cima));
  assert.deepEqual(pieni.map((q) => q.riempi), ['blu', 'inchiostro']);
  const sopra = (ox) => (q) => vicino(q.a.y, cima - 2) && Math.abs(q.a.x - ox) <= largo / 2;
  assert.deepEqual(frecce(nome).filter(sopra(sx)).map((q) => q.tinta).sort(), ['blu', 'rosso', 'verde']);
  assert.deepEqual(frecce(nome).filter(sopra(dx)).map((q) => q.tinta), ['rosso']);
  const tornano = (ox) => frecce(nome).filter((q) => vicino(q.da.y, cima - 2) && Math.abs(q.da.x - ox) <= largo / 2 && q.a.y < q.da.y);
  assert.deepEqual(tornano(sx).map((q) => q.tinta), ['blu'], 'torna solo il blu');
  assert.deepEqual(tornano(dx), [], 'sotto luce rossa non torna niente');
  const punti = g.filter((q) => q.t === 'cerchio' && vicino(q.c.y, file)).sort((a, b) => a.c.x - b.c.x).map((q) => q.riempi);
  assert.deepEqual(punti, ['rosso', 'verde', 'giallo', 'rosso', 'verde', 'blu', 'chiaro']);
  const segni = testi(nome).filter((q) => vicino(q.p.y, file)).sort((a, b) => a.p.x - b.p.x).map((q) => q.testo).join(' ');
  assert.equal(segni, '+ = + + =');
});

test('il microscopio: l’obiettivo dà un’immagine reale, capovolta e tre volte più grande (1 : d₀ + 1 : dᵢ = 1 : f); l’oculare la ingrandisce 5 volte, come una lente d’ingrandimento', () => {
  const nome = 'fis-p8-strumenti';
  const M = C.microscopio;
  const d0 = M.obiettivo - M.oggetto;
  const m = FP.microscopio();
  assert.ok(Math.abs(1 / d0 + 1 / m.di - 1 / M.fOb) < 1e-12 && vicino(m.di, 120, 1e-9));
  assert.ok(vicino(m.mo, -3, 1e-9) && vicino(m.hi, -3 * M.h0, 1e-9), 'capovolta, tre volte più grande');
  assert.ok(m.d0e < M.fOc, 'l’immagine sta dentro il fuoco dell’oculare: fa da lente d’ingrandimento');
  assert.ok(m.die < 0 && vicino(m.me, 5, 1e-9) && vicino(m.mo * m.me, -15, 1e-9));
  const I = { x: M.obiettivo + m.di, y: M.asse - m.hi };
  const rossi = frecce(nome, 'rosso').sort((a, b) => a.da.x - b.da.x);
  assert.ok(vicino(rossi[0].a.y, M.asse - M.h0) && vicino(rossi[1].a.x, I.x) && vicino(rossi[1].a.y, I.y) && I.y > M.asse);
  const prima = linee(nome, 'arancio').filter((q) => vicino(q.a.x, I.x, 0.06) || (q.da.x < M.obiettivo + 1 && q.a.x > M.obiettivo + 1));
  assert.ok(prima.some((q) => inFila(q.da, { x: M.obiettivo + M.fOb, y: M.asse }, I)), 'un raggio passa per F′');
  assert.ok(prima.some((q) => inFila(q.da, { x: M.obiettivo, y: M.asse }, I)), 'uno passa per il centro');
  const V = { x: M.oculare + m.die, y: M.asse - m.hi * m.me };
  const dopo = frecce(nome, 'arancio');
  assert.equal(dopo.length, 2);
  for (const q of dopo) assert.ok(inFila(V, q.da, q.a, 0.8), 'escono come se venissero dall’immagine virtuale');
});

test('il telescopio: i raggi paralleli di una stella si incontrano nel fuoco dell’obiettivo ed escono paralleli, con la pendenza moltiplicata per f_ob : f_oc = 5', () => {
  const nome = 'fis-p8-strumenti';
  const T = C.telescopio;
  const Q = { x: T.obiettivo + T.fOb, y: T.asse + T.pendenza * T.fOb };
  const gialli = linee(nome, 'giallo');
  const dentro = gialli.filter((q) => vicino(q.da.x, T.obiettivo));
  assert.equal(dentro.length, 3);
  for (const q of dentro) assert.ok(inFila(q.da, Q, q.a, 0.4), 'per il fuoco');
  const fuori = frecce(nome, 'giallo');
  assert.equal(fuori.length, 3);
  for (const q of fuori) {
    const pend = (q.a.y - q.da.y) / (q.a.x - q.da.x);
    assert.ok(Math.abs(pend + (T.pendenza * T.fOb) / T.fOc) < 0.01, `pendenza ${pend}`);
  }
  for (const q of gialli.filter((q) => vicino(q.da.x, 10))) assert.ok(Math.abs((q.a.y - q.da.y) / (q.a.x - q.da.x) - T.pendenza) < 0.01);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p8.ingrandTel', l), [150, 30, 5]);
  assert.deepEqual(testi(nome).filter((q) => /^\d+$/.test(q.testo)).map((q) => Number(q.testo)).sort((a, b) => a - b), [T.fOc, T.fOb]);
});

test('la doppia fenditura: nel centro e nelle frange chiare i due cammini differiscono di 0 e di una lunghezza d’onda, dove c’è scuro di mezza; gli archi distano λ', () => {
  const nome = 'fis-p8-onda-luce';
  const { lambda, d, barriera, centro, schermo } = C.onda;
  // Le fenditure lette dai buchi della barriera.
  const bar = linee(nome, 'base').filter((q) => vicino(q.da.x, barriera) && vicino(q.a.x, barriera)).sort((a, b) => a.da.y - b.da.y);
  assert.equal(bar.length, 3);
  const fend = [(bar[0].a.y + bar[1].da.y) / 2, (bar[1].a.y + bar[2].da.y) / 2];
  assert.ok(vicino(fend[1] - fend[0], d));
  const diff = (y) => Math.hypot(schermo - barriera, y - fend[1]) - Math.hypot(schermo - barriera, y - fend[0]);
  const bande = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'rosso').map((q) => (q.punti[0].y + q.punti[2].y) / 2).sort((a, b) => a - b);
  assert.equal(bande.length, 3);
  assert.ok(Math.abs(diff(bande[0]) - lambda) < 0.05 && Math.abs(diff(bande[1])) < 1e-9 && Math.abs(diff(bande[2]) + lambda) < 0.05);
  // Con la formula di OpenStax d · sin θ = λ la frangia sarebbe quasi nello stesso punto.
  const approx = (schermo - barriera) * Math.tan(Math.asin(lambda / d));
  assert.ok(Math.abs(centro - bande[0] - approx) < 1.5);
  const scuro = testi(nome).find((q) => q.chiave === 'fis.p8.scuro');
  assert.ok(Math.abs(diff(scuro.p.y) - lambda / 2) < 0.05, 'scuro a mezza lunghezza d’onda');
  const chiaro = testi(nome).find((q) => q.chiave === 'fis.p8.chiaro');
  assert.ok(vicino(chiaro.p.y, bande[0], 0.06));
  // Gli archi delle creste: raggi multipli di λ, uguali per le due fenditure.
  const raggi = grezze(nome).filter((q) => q.t === 'path' && q.bordo === 'rosso').map((q) => Number(q.d.match(/A ([\d.]+)/)[1]));
  assert.deepEqual(raggi.sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => lambda * (Math.floor(i / 2) + 1)));
});

test('la polarizzazione: dopo il filtro verticale resta solo la vibrazione verticale; il filtro orizzontale non lascia passare niente', () => {
  const nome = 'fis-p8-onda-luce';
  const { asse, primo, secondo } = C.filtri;
  const ocra = linee(nome, 'ocra');
  const del = (x) => ocra.filter((q) => Math.abs(q.da.x - x) <= 6);
  assert.ok(del(primo).length === 3 && del(primo).every((q) => vicino(q.da.x, q.a.x)), 'primo filtro verticale');
  assert.ok(del(secondo).length === 3 && del(secondo).every((q) => vicino(q.da.y, q.a.y)), 'secondo filtro orizzontale');
  const arancio = frecce(nome, 'arancio');
  const fra = arancio.filter((q) => q.da.x > primo + 6 && q.a.x < secondo - 6 && !vicino(q.a.y, asse));
  assert.ok(fra.length === 2 && fra.every((q) => vicino(q.da.x, q.a.x)), 'fra i filtri solo una doppia freccia verticale');
  assert.equal(arancio.filter((q) => q.a.x > secondo + 6 || q.da.x > secondo + 6).length, 0, 'dopo il secondo filtro niente');
  const stella = arancio.filter((q) => q.a.x < primo - 10 && !vicino(q.da.y, q.a.y) || (q.a.x < 60 && q.da.x < 60));
  assert.ok(stella.length >= 6, 'prima del filtro: vibrazioni in tutte le direzioni');
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p8-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P8;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…14, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 14 }, (_, i) => i + 1));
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
  assert.ok(t.some((q) => q.chiave === 'fis.p8.mappaCentro' && vicino(q.p.x, centro.x) && vicino(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p8.mappaCentro'], l), [8], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p8.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p8.'));
  assert.equal(chiavi.length, 105);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p8-camera', 'fis-p8-colori', 'fis-p8-difetti', 'fis-p8-dispersione', 'fis-p8-immagine-lente', 'fis-p8-lenti', 'fis-p8-mappa', 'fis-p8-occhio', 'fis-p8-ombra', 'fis-p8-onda-luce', 'fis-p8-raggi', 'fis-p8-riflessione-totale', 'fis-p8-rifrazione', 'fis-p8-specchi-curvi', 'fis-p8-specchio', 'fis-p8-strumenti']);
});
