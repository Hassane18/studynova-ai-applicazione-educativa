// Le figure del corso completo di fisica, parte 9 « Elettricità » (fis-p9-*, es-fis-p9-*).
// Primo: ogni figura riletta dal disegno (i segni + e − contati linea per linea, le frecce delle forze che si allontanano o si
// avvicinano, la carica totale che non cambia nello strofinio, le foglioline dell'elettroscopio, gli elettroni liberi e legati,
// le frecce di Coulomb proporzionali a q₁ · q₂ : r², le linee di campo tangenti al campo ricalcolato qui e mai incrociate).
// Secondo: le parole nelle quattro lingue. Terzo: le scritte, che non devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP9.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p9-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vic = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const cerchi = (nome) => grezze(nome).filter((q) => q.t === 'cerchio');
const D = FP.DATI_P9A;
const numeri = (chiave, l) => A.numeriIn(DICT[l][chiave], l);
const lungo = (q) => Math.hypot(q.a.x - q.da.x, q.a.y - q.da.y);
const dentro = (p, [x0, y0, x1, y1]) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;

// I segni disegnati: un + è una linea rossa orizzontale con una verticale che la taglia a metà; un − una linea blu orizzontale.
function segni(nome) {
  const ls = grezze(nome).filter((q) => q.t === 'linea');
  const orizz = (q) => vic(q.da.y, q.a.y) && !vic(q.da.x, q.a.x);
  const out = [];
  for (const q of ls.filter(orizz)) {
    const c = { x: (q.da.x + q.a.x) / 2, y: q.da.y };
    if (q.tinta === 'blu') out.push({ c, s: '−' });
    if (q.tinta === 'rosso') {
      const v = ls.find((w) => w.tinta === 'rosso' && vic(w.da.x, w.a.x) && vic(w.da.x, c.x, 0.06) && vic((w.da.y + w.a.y) / 2, c.y, 0.06));
      assert.ok(v, `${nome}: il + in (${c.x}; ${c.y}) ha la sua linea verticale`);
      out.push({ c, s: '+' });
    }
  }
  return out;
}
const conta = (lista, box) => {
  const qui = lista.filter((x) => dentro(x.c, box));
  return { piu: qui.filter((x) => x.s === '+').length, meno: qui.filter((x) => x.s === '−').length };
};
// Il segno dentro un cerchio, letto dalle linee.
const segnoDelCerchio = (nome, c) => {
  const qui = segni(nome).filter((x) => Math.hypot(x.c.x - c.c.x, x.c.y - c.c.y) < c.r * 0.4);
  return qui.length === 0 ? '0' : qui[0].s;
};

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('le cariche: nelle coppie uguali le frecce si allontanano, nella coppia opposta si avvicinano; l’atomo di elio ha tanti protoni quanti elettroni', () => {
  const nome = 'fis-p9-cariche';
  const { r, coppie, atomo } = D.cariche;
  const ff = frecce(nome, 'verde');
  assert.equal(ff.length, 2 * coppie.length);
  const scritte = testi(nome);
  for (const { y, a, b } of coppie) {
    const ca = cerchi(nome).find((q) => vic(q.c.x, a.x) && vic(q.c.y, y) && q.r === r);
    const cb = cerchi(nome).find((q) => vic(q.c.x, b.x) && vic(q.c.y, y) && q.r === r);
    assert.ok(ca && cb, `le due cariche della riga ${y}`);
    const sa = segnoDelCerchio(nome, ca);
    const sb = segnoDelCerchio(nome, cb);
    assert.equal(sa, a.s);
    assert.equal(sb, b.s);
    const fa = ff.find((q) => vic(q.da.y, y) && Math.abs(q.da.x - a.x) < r + 6);
    const fb = ff.find((q) => vic(q.da.y, y) && Math.abs(q.da.x - b.x) < r + 6);
    assert.ok(fa && fb, `le frecce della riga ${y}`);
    // Verso: uguali → la freccia di a va a sinistra (via da b) e quella di b a destra; opposte → al contrario.
    const uguali = sa === sb;
    assert.equal(fa.a.x < fa.da.x, uguali, `riga ${y}: freccia di sinistra`);
    assert.equal(fb.a.x > fb.da.x, uguali, `riga ${y}: freccia di destra`);
    assert.ok(vic(lungo(fa), lungo(fb), 0.15), 'azione e reazione: frecce lunghe uguali');
    const t = scritte.find((q) => vic(q.p.y, y));
    assert.equal(t.chiave, uguali ? 'fis.p9.respingono' : 'fis.p9.attraggono');
  }
  // L'atomo: dentro l'orbita, i protoni (+), i neutroni (senza segno) e gli elettroni (−) sull'orbita.
  const tutti = cerchi(nome).filter((q) => Math.hypot(q.c.x - atomo.c.x, q.c.y - atomo.c.y) <= atomo.orbita + 0.5 && q.r < atomo.orbita);
  const tipi = tutti.map((q) => ({ q, s: segnoDelCerchio(nome, q) }));
  const p = tipi.filter((x) => x.s === '+').length;
  const n = tipi.filter((x) => x.s === '0' && x.q.riempi === 'grigio').length;
  const e = tipi.filter((x) => x.s === '−').length;
  assert.deepEqual([p, n, e], [2, 2, 2]);
  for (const x of tipi.filter((x) => x.s === '−')) assert.ok(vic(Math.hypot(x.q.c.x - atomo.c.x, x.q.c.y - atomo.c.y), atomo.orbita, 0.1), 'gli elettroni stanno sull’orbita');
  assert.equal(p - e, 0, 'neutro');
});

test('lo strofinio: prima vetro e seta sono neutri; dopo il vetro ha 2 elettroni in meno e la seta 2 in più; la carica totale resta zero', () => {
  const nome = 'fis-p9-strofinio';
  const S = segni(nome);
  const { sinistra, destra, elettroni, freccia: fr } = D.strofinio;
  const netta = (c) => c.piu - c.meno;
  const vp = conta(S, sinistra.vetro);
  const sp = conta(S, sinistra.seta);
  const vd = conta(S, destra.vetro);
  const sd = conta(S, destra.seta);
  assert.equal(netta(vp), 0);
  assert.equal(netta(sp), 0);
  assert.equal(netta(vd), elettroni, 'il vetro è positivo di 2');
  assert.equal(netta(sd), -elettroni, 'la seta è negativa di 2');
  assert.equal(vd.piu, vp.piu, 'i protoni non si spostano');
  assert.equal(sd.piu, sp.piu);
  assert.equal(vp.meno - vd.meno, elettroni, 'il vetro ha perso 2 elettroni');
  assert.equal(sd.meno - sp.meno, elettroni, 'la seta ne ha presi 2');
  assert.equal(netta(vp) + netta(sp), netta(vd) + netta(sd), 'carica totale conservata');
  // La freccia blu degli elettroni va dal vetro alla seta.
  const [f] = frecce(nome, 'blu');
  assert.ok(f.da.x >= destra.vetro[2] && f.da.x - destra.vetro[2] < 10 && f.a.x <= destra.seta[0] && destra.seta[0] - f.a.x < 10);
  assert.ok(vic(f.da.y, fr.y) && f.da.y > destra.seta[1] && f.da.y < destra.seta[3]);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p9.dueElettroni', l), [elettroni], l);
  // Sotto ogni oggetto il suo nome e il suo stato.
  const t = testi(nome);
  const sotto = (x0, x1, y) => t.find((q) => vic(q.p.y, y) && q.p.x > x0 && q.p.x < x1).chiave;
  assert.equal(sotto(destra.vetro[0], destra.vetro[2], 230), 'fis.p9.positivo');
  assert.equal(sotto(destra.seta[0], destra.seta[2], 230), 'fis.p9.negativa');
  assert.equal(sotto(sinistra.vetro[0], sinistra.vetro[2], 230), 'fis.p9.neutro');
  assert.equal(sotto(sinistra.seta[0], sinistra.seta[2], 230), 'fis.p9.neutra');
});

test('l’elettroscopio: scarico le foglioline pendono quasi parallele; con la bacchetta negativa vicina il pomello si carica + e le foglioline −, e si aprono', () => {
  const nome = 'fis-p9-elettroscopio';
  const E = D.elettroscopio;
  const foglie = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'ocra');
  assert.equal(foglie.length, 4);
  const angolo = (q) => (Math.atan2(q.a.x - q.da.x, q.a.y - q.da.y) * 180) / Math.PI;
  const sx = foglie.filter((q) => q.da.x < E.xSeparatore);
  const dx = foglie.filter((q) => q.da.x > E.xSeparatore);
  const apertura = (coppia) => Math.abs(angolo(coppia[0]) - angolo(coppia[1]));
  assert.ok(apertura(sx) < 6, `scarico: ${apertura(sx)}°`);
  assert.ok(apertura(dx) > 30, `aperte: ${apertura(dx)}°`);
  for (const q of dx) assert.ok(vic(q.da.x, E.destra.x) && vic(q.da.y, E.yAsta), 'le foglioline partono dal fondo dell’asta');
  const S = segni(nome);
  const bacchetta = conta(S, E.bacchetta);
  assert.deepEqual(bacchetta, { piu: 0, meno: 4 }, 'la bacchetta è negativa');
  const r = E.rPomello;
  const pomello = conta(S, [E.destra.x - r, E.yPomello - r, E.destra.x + r, E.yPomello + r]);
  const zonaFoglie = conta(S, [E.destra.x - 60, E.yAsta, E.destra.x + 60, E.yFoglie]);
  assert.deepEqual(pomello, { piu: 2, meno: 0 }, 'il pomello prende il segno opposto a quello della bacchetta');
  assert.deepEqual(zonaFoglie, { piu: 0, meno: 2 }, 'le foglioline prendono lo stesso segno della bacchetta');
  assert.equal(pomello.piu - zonaFoglie.meno, 0, 'nessuna carica è entrata: in tutto l’elettroscopio resta neutro');
  const sinistro = conta(S, [E.xSeparatore - 200, 0, E.xSeparatore, 266]);
  assert.deepEqual(sinistro, { piu: 0, meno: 0 }, 'quello scarico non ha segni');
});

test('conduttori e isolanti: nel metallo gli elettroni stanno fra gli ioni e si muovono, nell’isolante ognuno è attaccato al suo atomo; l’anima di rame esce dalla guaina', () => {
  const nome = 'fis-p9-conduttori';
  const C = D.conduttori;
  const cc = cerchi(nome).map((q) => ({ q, s: segnoDelCerchio(nome, q) }));
  const ioni = cc.filter((x) => x.s === '+' && x.q.r === C.rIone);
  const elettroni = cc.filter((x) => x.s === '−' && x.q.r === C.rElettrone);
  const metallo = (x) => x.q.c.x < C.xSeparatore;
  const quanti = C.ioniX.length * C.ioniY.length;
  assert.equal(ioni.filter(metallo).length, quanti);
  assert.equal(ioni.filter((x) => !metallo(x)).length, quanti);
  const vicinoIone = (e, gruppo) => Math.min(...gruppo.map((i) => Math.hypot(i.q.c.x - e.q.c.x, i.q.c.y - e.q.c.y)));
  const liberi = elettroni.filter(metallo);
  const legati = elettroni.filter((x) => !metallo(x));
  assert.equal(liberi.length, C.liberi.length);
  assert.equal(legati.length, quanti, 'un elettrone per ogni atomo dell’isolante');
  for (const e of liberi) assert.ok(vicinoIone(e, ioni.filter(metallo)) > C.rIone + C.rElettrone + 4, 'libero: lontano dagli ioni');
  for (const e of legati) assert.ok(vicinoIone(e, ioni.filter((x) => !metallo(x))) <= C.rIone + C.rElettrone + 1, 'legato: attaccato al suo atomo');
  // Ogni elettrone libero ha la sua freccia (si muove), quelli legati no.
  const ff = frecce(nome, 'blu');
  assert.equal(ff.length, liberi.length);
  for (const e of liberi) assert.ok(ff.some((f) => Math.hypot(f.da.x - e.q.c.x, f.da.y - e.q.c.y) < 8), 'la freccia parte dall’elettrone');
  const [gx0, gy0, gx1, gy1] = C.guaina;
  const [ax0, ay0, ax1, ay1] = C.anima;
  assert.ok(ay0 > gy0 && ay1 < gy1 && ax0 === gx0 && ax1 > gx1, 'l’anima sta dentro la guaina e ne esce dalla parte spellata');
});

test('la legge di Coulomb: le frecce sono proporzionali a q₁ · q₂ : r²; a distanza doppia un quarto, con carica doppia il doppio', () => {
  const nome = 'fis-p9-coulomb';
  const C = D.coulomb;
  const ff = frecce(nome, 'verde');
  const t = testi(nome);
  const righe = C.righe.map(({ y }) => {
    const due = cerchi(nome).filter((q) => vic(q.c.y, y) && q.r === C.rCarica).sort((a, b) => a.c.x - b.c.x);
    assert.equal(due.length, 2);
    for (const q of due) assert.equal(segnoDelCerchio(nome, q), '+');
    const carica = (x) => {
      const s = t.find((q) => vic(q.p.x, x) && vic(q.p.y, y - 24)).testo;
      return s === 'q' ? 1 : Number(s.replace('q', ''));
    };
    const fr = ff.filter((q) => vic(q.da.y, y));
    assert.equal(fr.length, 2);
    // Le cariche sono uguali di segno: le frecce si allontanano e sono lunghe uguali (azione e reazione).
    const [fa, fb] = fr.sort((a, b) => a.da.x - b.da.x);
    assert.ok(fa.a.x < fa.da.x && fb.a.x > fb.da.x);
    assert.ok(vic(lungo(fa), lungo(fb), 0.15));
    return { d: due[1].c.x - due[0].c.x, q: carica(due[0].c.x) * carica(due[1].c.x), f: lungo(fa) };
  });
  const r = righe[0].d;
  for (const x of righe) {
    const atteso = (righe[0].f * x.q) / righe[0].q / (x.d / r) ** 2;
    assert.ok(vic(x.f, atteso, 0.2), `freccia ${x.f}, attesa ${atteso}`);
  }
  assert.ok(vic(righe[0].f / righe[1].f, 4, 0.05), 'distanza doppia: forza quattro volte più piccola');
  assert.ok(vic(righe[2].f / righe[0].f, 2, 0.02), 'carica doppia: forza doppia');
  // Le scritte delle distanze e delle forze.
  const quota = (y) => t.find((q) => vic(q.p.y, y + 37)).testo;
  assert.deepEqual(C.righe.map(({ y }) => quota(y)), ['r', '2r', 'r']);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p9.quarto', l), [4], l);
  assert.ok(t.some((q) => q.chiave === 'fis.p9.quarto' && vic(q.p.y, C.righe[1].y)));
  assert.ok(t.some((q) => q.testo === '2 F' && vic(q.p.y, C.righe[2].y)));
});

test('le linee di campo: escono dal +, entrano nel −; nella coppia ogni linea è tangente al campo ricalcolato qui, parte dal + e non incrocia le altre', () => {
  const nome = 'fis-p9-linee';
  const L = D.linee;
  const ff = frecce(nome, 'arancio');
  const dist = (p, c) => Math.hypot(p.x - c.x, p.y - c.y);
  const radiali = (c) => ff.filter((q) => dist(q.da, c) <= L.esterno + 0.2 && dist(q.a, c) <= L.esterno + 0.2);
  const rp = radiali(L.piu);
  const rm = radiali(L.meno);
  assert.equal(rp.length, L.raggi);
  assert.equal(rm.length, L.raggi);
  for (const q of rp) assert.ok(dist(q.a, L.piu) > dist(q.da, L.piu), 'dal + verso fuori');
  for (const q of rm) assert.ok(dist(q.a, L.meno) < dist(q.da, L.meno), 'verso il − da fuori');
  // Il campo di una carica + e una − uguali, scritto di nuovo qui: E = k · q · (P − C) : |P − C|³, sommato.
  const { piu, meno } = L.dipolo;
  const E = (p) => {
    let x = 0, y = 0;
    for (const [c, q] of [[piu, 1], [meno, -1]]) {
      const dx = p.x - c.x, dy = p.y - c.y, r3 = (dx * dx + dy * dy) ** 1.5;
      x += (q * dx) / r3; y += (q * dy) / r3;
    }
    return { x, y };
  };
  const linee = grezze(nome).filter((q) => q.t === 'poly' && q.bordo === 'arancio' && q.chiusa === false);
  assert.equal(linee.length, L.partenze.length);
  const { x0, y0, x1, y1 } = L.riquadro;
  const sulBordo = (p) => vic(p.x, x0, 0.11) || vic(p.x, x1, 0.11) || vic(p.y, y0, 0.11) || vic(p.y, y1, 0.11);
  linee.forEach((linea, k) => {
    const pp = linea.punti;
    const angolo = L.partenze[k];
    const partenza = (Math.atan2(pp[0].y - piu.y, pp[0].x - piu.x) * 180) / Math.PI;
    assert.ok(Math.abs(partenza - angolo) < 1 || Math.abs(Math.abs(partenza) - 180) < 1 && Math.abs(angolo) === 180, `parte con ${angolo}°`);
    assert.ok(dist(pp[0], piu) <= L.rCarica + 1.2, 'parte dal +');
    const fine = pp[pp.length - 1];
    const alMeno = dist(fine, meno) <= L.rCarica + 1.2;
    // Con le cariche a questa distanza, dentro la figura arrivano al − le linee che partono verso di lui (fino a 60°);
    // le altre fanno un giro largo ed escono dal disegno.
    if (Math.abs(angolo) <= 60) assert.ok(alMeno, `la linea di ${angolo}° arriva al −`);
    else assert.ok(!alMeno && sulBordo(fine), `la linea di ${angolo}° esce dalla figura`);
    for (let i = 0; i + 1 < pp.length; i++) {
      const a = pp[i], b = pp[i + 1];
      const l = Math.hypot(b.x - a.x, b.y - a.y);
      if (l < 2) continue;
      const e = E({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const cos = ((b.x - a.x) * e.x + (b.y - a.y) * e.y) / (l * Math.hypot(e.x, e.y));
      assert.ok(cos > Math.cos((6 * Math.PI) / 180), `tratto ${i}: ${((Math.acos(Math.min(1, cos)) * 180) / Math.PI).toFixed(1)}° dal campo`);
    }
  });
  // Le linee non si incrociano (lontano dalle cariche, dove tutte si toccano).
  const incrocio = (p, q, r, s) => {
    const d = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
    if (Math.abs(d) < 1e-9) return false;
    const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / d;
    const u = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / d;
    return t > 0 && t < 1 && u > 0 && u < 1;
  };
  const lontano = (p) => dist(p, piu) > 24 && dist(p, meno) > 24;
  for (let i = 0; i < linee.length; i++) for (let j = i + 1; j < linee.length; j++) {
    const a = linee[i].punti, b = linee[j].punti;
    for (let m = 0; m + 1 < a.length; m++) {
      if (!lontano(a[m]) || !lontano(a[m + 1])) continue;
      for (let n = 0; n + 1 < b.length; n++) {
        if (!lontano(b[n]) || !lontano(b[n + 1])) continue;
        assert.ok(!incrocio(a[m], a[m + 1], b[n], b[n + 1]), `le linee ${i} e ${j} si incrociano`);
      }
    }
  }
  // Le punte di freccia sulle linee della coppia vanno nel verso del campo.
  const punte = ff.filter((q) => !rp.includes(q) && !rm.includes(q));
  assert.equal(punte.length, linee.length);
  for (const q of punte) {
    const e = E({ x: (q.da.x + q.a.x) / 2, y: (q.da.y + q.a.y) / 2 });
    assert.ok((q.a.x - q.da.x) * e.x + (q.a.y - q.da.y) * e.y > 0, 'la punta segue il campo');
  }
});

// ---------------------------------------------------------------------------
// Lezioni 6–10
// ---------------------------------------------------------------------------
const DB = FP.DATI_P9B;
const linee = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && (!tinta || (q.tinta ?? 'base') === tinta));
const polys = (nome, tinta) => grezze(nome).filter((q) => q.t === 'poly' && q.bordo === tinta);
const chiaviDi = (nome) => testi(nome).map((q) => q.chiave).filter(Boolean);

test('il fulmine: in alto nella nube cariche +, in basso −; il terreno sotto la nube si carica +; la saetta va dalla nube alla punta del parafulmine e il filo scende fino alla messa a terra', () => {
  const nome = 'fis-p9-fulmine';
  const D2 = DB.fulmine;
  const n = D2.nube;
  const nube = grezze(nome).find((q) => q.t === 'path' && q.riempi === 'grigio');
  assert.ok(nube, 'la nube');
  const yMezzo = (n.basso + Math.min(...n.archi.map((a) => a[1]))) / 2;
  const ss = segni(nome);
  const inNube = ss.filter((x) => x.c.x > n.x0 && x.c.x < n.x1 && x.c.y < n.basso);
  assert.equal(inNube.filter((x) => x.s === '+').length, 3);
  assert.equal(inNube.filter((x) => x.s === '−').length, 5);
  for (const x of inNube) assert.equal(x.s === '+', x.c.y < yMezzo, `il segno in (${x.c.x}; ${x.c.y})`);
  const t = D2.terreno;
  const suolo = ss.filter((x) => x.c.y > n.basso);
  assert.equal(suolo.length, t.indotte.x.length);
  for (const x of suolo) {
    assert.equal(x.s, '+', 'sul terreno le cariche indotte sono positive');
    assert.ok(x.c.y < t.y && t.y - x.c.y < 14, 'appena sopra la linea del terreno');
    assert.ok(x.c.x > n.x0 && x.c.x < n.x1, 'proprio sotto la nube');
  }
  const [saetta] = polys(nome, 'giallo');
  const primo = saetta.punti[0];
  const ultimo = saetta.punti[saetta.punti.length - 1];
  assert.ok(vic(primo.y, n.basso) && primo.x > n.x0 && primo.x < n.x1, 'la saetta parte dal fondo della nube');
  const asta = linee(nome, 'ocra').find((q) => vic(q.da.x, q.a.x) && !vic(q.da.y, q.a.y));
  assert.ok(asta, 'l’asta verticale');
  const punta = { x: asta.da.x, y: Math.min(asta.da.y, asta.a.y) };
  assert.ok(vic(ultimo.x, punta.x) && vic(ultimo.y, punta.y), 'la saetta arriva sulla punta del parafulmine');
  assert.ok(vic(Math.max(asta.da.y, asta.a.y), D2.casa.colmo.y), 'l’asta sta sul colmo del tetto');
  const [calata] = polys(nome, 'ocra');
  const c0 = calata.punti[0];
  const c1 = calata.punti[calata.punti.length - 1];
  assert.ok(Math.hypot(c0.x - asta.da.x, c0.y - Math.max(asta.da.y, asta.a.y)) < 8, 'il filo parte dalla base dell’asta');
  assert.ok(c1.y > t.y, 'il filo scende sotto il terreno');
  const terra = linee(nome, 'ocra').filter((q) => vic(q.da.y, q.a.y) && q.da.y > t.y);
  assert.equal(terra.length, 3, 'le tre righe della messa a terra');
  assert.ok(terra.every((q) => vic((q.da.x + q.a.x) / 2, c1.x)) && vic(Math.min(...terra.map((q) => q.da.y)), c1.y), 'la messa a terra è in fondo al filo');
  const larghe = terra.sort((a, b) => a.da.y - b.da.y).map((q) => Math.abs(q.a.x - q.da.x));
  assert.ok(larghe[0] > larghe[1] && larghe[1] > larghe[2], 'le righe della messa a terra si accorciano');
});

test('la gabbia di Faraday: le linee del campo finiscono sulla parete di sinistra, ognuna su una carica −, e ripartono da una carica + a destra; dentro non c’è nessuna linea e le cariche indotte si compensano', () => {
  const nome = 'fis-p9-gabbia';
  const g = DB.gabbia;
  const ff = frecce(nome, 'arancio');
  assert.equal(ff.length, 2 * g.righe.length);
  const ss = segni(nome);
  for (const q of ff) {
    assert.ok(vic(q.da.y, q.a.y) && q.a.x > q.da.x, 'freccia orizzontale verso destra');
    const sx = q.a.x <= g.x0;
    const dx = q.da.x >= g.x1;
    assert.ok(sx || dx, 'nessuna linea dentro la gabbia');
    if (sx) {
      assert.ok(g.x0 - q.a.x <= 4, 'la linea arriva alla parete');
      const s = ss.find((x) => vic(x.c.y, q.da.y) && x.c.x > g.x0 && x.c.x - g.x0 < 14);
      assert.ok(s && s.s === '−', `sulla parete di sinistra, alla riga ${q.da.y}, una carica −`);
    } else {
      assert.ok(q.da.x - g.x1 <= 4, 'la linea riparte dalla parete');
      const s = ss.find((x) => vic(x.c.y, q.da.y) && x.c.x < g.x1 && g.x1 - x.c.x < 14);
      assert.ok(s && s.s === '+', `sulla parete di destra, alla riga ${q.da.y}, una carica +`);
    }
  }
  assert.equal(ss.filter((x) => x.s === '+').length, ss.filter((x) => x.s === '−').length, 'la gabbia resta neutra');
  const zero = testi(nome).find((q) => q.testo === 'E = 0');
  assert.ok(zero && dentro(zero.p, [g.x0, g.y0, g.x1, g.y1]), 'E = 0 è scritto dentro');
});

test('la scala delle tensioni: ogni tacca è una potenza di 10 e ogni punto sta all’altezza del numero scritto accanto, in tutte le lingue', () => {
  const nome = 'fis-p9-tensioni';
  const T = DB.tensioni;
  const tacche = linee(nome).filter((q) => vic(q.da.y, q.a.y) && vic((q.da.x + q.a.x) / 2, T.x));
  assert.equal(tacche.length, T.eMax - T.eMin + 1);
  const ys = tacche.map((q) => q.da.y).sort((a, b) => b - a);
  const passo = ys[0] - ys[1];
  for (let i = 1; i < ys.length; i++) assert.ok(vic(ys[i - 1] - ys[i], passo), 'tacche equidistanti');
  // y della tacca più bassa = 10^eMin; le scritte delle tacche dicono il valore: « 1 kV » sta 3 tacche sopra « 1 V ».
  const prefissi = { m: -3, '': 0, k: 3, M: 6, G: 9 };
  const esponente = (y) => T.eMin + (ys[0] - y) / passo;
  for (const q of testi(nome).filter((q) => /^1 [kMG]?V$/.test(q.testo))) {
    const e = prefissi[q.testo.slice(2, -1)];
    assert.ok(vic(esponente(q.p.y), e, 1e-9), `la tacca « ${q.testo} »`);
  }
  const punti = cerchi(nome).filter((q) => q.riempi === 'arancio');
  assert.equal(punti.length, T.voci.length);
  for (const l of LINGUE) for (const q of testi(nome).filter((q) => q.chiave && q.chiave.startsWith('fis.p9.t'))) {
    const s = DICT[l][q.chiave];
    const m = s.match(/([0-9][0-9.,]*) ?(m|k|M|G)?V\b/);
    assert.ok(m, `${q.chiave} (${l}): un valore in volt`);
    const [v] = A.numeriIn(m[1], l);
    const e = Math.log10(v) + prefissi[m[2] ?? ''];
    const p = punti.find((c) => vic(c.c.y, q.p.y));
    assert.ok(p, `${q.chiave}: il suo punto`);
    assert.ok(Math.abs(esponente(p.c.y) - e) < 0.01, `${q.chiave} (${l}): punto a 10^${esponente(p.c.y).toFixed(3)}, scritto 10^${e.toFixed(3)}`);
  }
});

test('il condensatore: tante cariche + sulla piastra collegata al polo + quante − sull’altra, frecce del campo uguali e parallele da + a −; nel grafico la retta passa per l’origine e il triangolo dell’energia ha i vertici giusti', () => {
  const nome = 'fis-p9-condensatore';
  const C2 = DB.condensatore;
  const pl = C2.piastre;
  const piastre = linee(nome).filter((q) => vic(q.da.x, q.a.x) && q.spessore === 4);
  assert.equal(piastre.length, 2);
  assert.ok(vic(Math.abs(piastre[0].a.y - piastre[0].da.y), Math.abs(piastre[1].a.y - piastre[1].da.y)), 'piastre uguali');
  const ss = segni(nome).filter((x) => x.c.y < pl.y1 + 1);
  const piu = ss.filter((x) => x.s === '+');
  const meno = ss.filter((x) => x.s === '−');
  assert.equal(piu.length, meno.length);
  assert.ok(piu.every((x) => x.c.x - pl.xPiu > 0 && x.c.x - pl.xPiu < 12), 'le + sulla faccia interna della piastra di sinistra');
  assert.ok(meno.every((x) => pl.xMeno - x.c.x > 0 && pl.xMeno - x.c.x < 12), 'le − sulla faccia interna della piastra di destra');
  const ff = frecce(nome, 'arancio');
  assert.equal(ff.length, C2.frecce.length);
  const lun = lungo(ff[0]);
  for (const q of ff) {
    assert.ok(vic(q.da.y, q.a.y) && q.a.x > q.da.x, 'dal + al −');
    assert.ok(vic(lungo(q), lun), 'campo uniforme: frecce uguali');
    assert.ok(q.da.x > pl.xPiu && q.a.x < pl.xMeno, 'fra le piastre');
  }
  const yy = ff.map((q) => q.da.y).sort((a, b) => a - b);
  for (let i = 2; i < yy.length; i++) assert.ok(vic(yy[i] - yy[i - 1], yy[1] - yy[0]), 'frecce equidistanti');
  // La pila: la linea lunga (polo +) è quella collegata alla piastra delle cariche +.
  const b = C2.pila;
  const barre = linee(nome).filter((q) => vic(q.da.x, q.a.x) && Math.abs(q.da.x - b.x) < 6 && q.da.y > pl.y1);
  assert.equal(barre.length, 2);
  const lunga = barre.reduce((m, q) => (Math.abs(q.a.y - q.da.y) > Math.abs(m.a.y - m.da.y) ? q : m));
  const filoPiu = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'base' && q.punti.some((p) => vic(p.x, pl.xPiu) && vic(p.y, pl.y1)));
  const fine = filoPiu.punti[filoPiu.punti.length - 1];
  assert.ok(Math.abs(fine.x - lunga.da.x) < Math.abs(fine.x - barre.find((q) => q !== lunga).da.x), 'la piastra + è collegata alla linea lunga della pila');
  const g = C2.grafico;
  // La retta è la sola linea blu obliqua (le altre linee blu sono i segni −).
  const retta = linee(nome, 'blu').find((q) => !vic(q.da.y, q.a.y) && !vic(q.da.x, q.a.x));
  assert.ok(vic(retta.da.x, g.o.x) && vic(retta.da.y, g.o.y), 'la retta parte dall’origine: Q proporzionale a U');
  const tri = grezze(nome).find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  const v = tri.punti.map((p) => `${p.x};${p.y}`).sort();
  assert.deepEqual(v, [`${g.o.x};${g.o.y}`, `${g.punto.x};${g.o.y}`, `${g.punto.x};${g.punto.y}`].sort(), 'il triangolo sotto la retta');
  assert.ok(vic(retta.a.x, g.punto.x) && vic(retta.a.y, g.punto.y), 'la retta finisce nel vertice del triangolo');
});

test('la corrente: ogni elettrone nel filo va verso il polo +, la freccia I va dal + al −, al contrario degli elettroni', () => {
  const nome = 'fis-p9-corrente';
  const C2 = DB.corrente;
  const [x0, y0, x1, y1] = C2.filo;
  const ss = segni(nome);
  const el = ss.filter((x) => dentro(x.c, [x0, y0, x1, y1]));
  assert.equal(el.length, C2.elettroni.length);
  assert.ok(el.every((x) => x.s === '−'), 'nel filo si muovono gli elettroni, negativi');
  const poli = ss.filter((x) => !dentro(x.c, [x0, y0, x1, y1]));
  const piu = poli.find((x) => x.s === '+');
  const meno = poli.find((x) => x.s === '−');
  assert.ok(piu && meno);
  const versoPiu = Math.sign(piu.c.x - meno.c.x);
  const piccole = frecce(nome, 'blu').filter((q) => dentro(q.da, [x0, y0, x1, y1]));
  assert.equal(piccole.length, el.length);
  for (const q of piccole) assert.equal(Math.sign(q.a.x - q.da.x), versoPiu, 'l’elettrone va verso il +');
  const [I] = frecce(nome, 'verde');
  assert.equal(Math.sign(I.a.x - I.da.x), -versoPiu, 'la corrente convenzionale va dal + al −');
  const grande = frecce(nome, 'blu').find((q) => !dentro(q.da, [x0, y0, x1, y1]));
  assert.equal(Math.sign(grande.a.x - grande.da.x), versoPiu, 'la freccia degli elettroni è opposta a I');
});

test('i simboli: la pila ha la linea lunga dal lato del +, la lampadina la croce, l’interruttore aperto la levetta alzata e quello chiuso no, il condensatore due linee uguali, il nodo il pallino', () => {
  const nome = 'fis-p9-simboli';
  const S = DB.simboli;
  const riga = (i) => S.y0 + i * S.passo;
  const inRiga = (q, i) => Math.abs(((q.da?.y ?? q.c?.y ?? q.punti?.[0].y) + (q.a?.y ?? q.c?.y ?? q.punti?.[0].y)) / 2 - riga(i)) < 16;
  const ls = linee(nome);
  // 0: la pila.
  const barre = ls.filter((q) => inRiga(q, 0) && vic(q.da.x, q.a.x));
  assert.equal(barre.length, 2);
  const [lunga, corta] = barre.sort((a, b) => Math.abs(b.a.y - b.da.y) - Math.abs(a.a.y - a.da.y));
  assert.ok(corta.spessore > lunga.spessore, 'la linea corta è più spessa');
  const piu = segni(nome).find((x) => x.s === '+' && Math.abs(x.c.y - riga(0)) < 24);
  assert.ok(Math.abs(piu.c.x - lunga.da.x) < Math.abs(piu.c.x - corta.da.x), 'il + sta dalla parte della linea lunga');
  // 1: la lampadina, cerchio con due diagonali che si incrociano al centro.
  const lamp = cerchi(nome).find((q) => vic(q.c.y, riga(1)) && q.r > 10);
  const diag = ls.filter((q) => inRiga(q, 1) && !vic(q.da.x, q.a.x) && !vic(q.da.y, q.a.y));
  assert.equal(diag.length, 2);
  for (const q of diag) assert.ok(vic((q.da.x + q.a.x) / 2, lamp.c.x) && vic((q.da.y + q.a.y) / 2, lamp.c.y), 'la croce è centrata');
  // 2 e 3: la levetta dell'interruttore.
  const leva = (i) => ls.find((q) => inRiga(q, i) && q.spessore === 2.4 && Math.abs(q.a.x - q.da.x) < 30);
  assert.ok(leva(2).a.y < leva(2).da.y - 5, 'aperto: levetta alzata');
  assert.ok(vic(leva(3).a.y, leva(3).da.y), 'chiuso: levetta sul filo');
  // 4: il resistore è un rettangolo.
  const rett = grezze(nome).find((q) => q.t === 'poly' && q.chiusa && q.punti.length === 4 && Math.abs(q.punti[0].y - riga(4)) < 10);
  assert.ok(rett, 'il rettangolo del resistore');
  // 5: il condensatore, due linee verticali uguali e parallele.
  const cond = ls.filter((q) => inRiga(q, 5) && vic(q.da.x, q.a.x));
  assert.equal(cond.length, 2);
  assert.ok(vic(Math.abs(cond[0].a.y - cond[0].da.y), Math.abs(cond[1].a.y - cond[1].da.y)), 'linee uguali');
  // 7: il nodo, un pallino pieno dove i fili si uniscono.
  const nodo = cerchi(nome).find((q) => vic(q.c.y, riga(7)) && q.riempi === 'base');
  assert.ok(nodo && vic(nodo.c.x, S.x), 'il pallino del nodo');
  assert.deepEqual(chiaviDi(nome), S.nomi, 'ogni riga ha il suo nome');
});

test('lo schema: i fili formano un rettangolo chiuso, interrotto solo dove stanno la pila, l’interruttore chiuso e la lampadina, che sono anche nel disegno dal vero', () => {
  const nome = 'fis-p9-schema';
  const S = DB.schema;
  const suLato = (p) => (vic(p.x, S.x0) || vic(p.x, S.x1)) ? (p.y >= S.y0 - 1e-6 && p.y <= S.y1 + 1e-6) : (vic(p.y, S.y0) || vic(p.y, S.y1)) && p.x >= S.x0 - 1e-6 && p.x <= S.x1 + 1e-6;
  const fili = linee(nome).filter((q) => q.da.x >= S.x0 - 1 && (q.spessore ?? 2) === 2 && suLato(q.da) && suLato(q.a));
  const perimetro = 2 * (S.x1 - S.x0 + S.y1 - S.y0);
  const coperto = fili.reduce((t, q) => t + lungo(q), 0);
  const L = S.lampadina;
  const buchi = 8 + 26 + 2 * L.r;
  assert.ok(vic(coperto + buchi, perimetro, 1e-6), `fili ${coperto} + buchi ${buchi} = perimetro ${perimetro}`);
  // Nei buchi: la pila in basso, l'interruttore chiuso in alto, la lampadina a destra.
  const barre = linee(nome).filter((q) => vic(q.da.x, q.a.x) && Math.abs(q.da.x - S.pila.x) < 6 && Math.abs((q.da.y + q.a.y) / 2 - S.y1) < 1);
  assert.equal(barre.length, 2, 'la pila sul lato basso');
  const leva = linee(nome).find((q) => q.spessore === 2.4 && vic(q.da.y, S.y0) && vic(q.a.y, S.y0));
  assert.ok(leva && Math.abs(leva.da.x - S.interruttore.x) < 14, 'l’interruttore chiuso sul lato alto');
  const lamp = cerchi(nome).find((q) => vic(q.c.x, S.x1) && vic(q.c.y, L.y));
  assert.ok(lamp && lamp.r === L.r, 'la lampadina sul lato destro');
  // Il disegno dal vero ha gli stessi pezzi: una pila (rettangolo verde), una lampadina accesa (cerchio giallo), un interruttore.
  assert.ok(grezze(nome).some((q) => q.t === 'poly' && q.riempi === 'pienoVerde' && q.punti[0].x < 200), 'la pila dal vero');
  assert.ok(cerchi(nome).some((q) => q.riempi === 'giallo' && q.c.x < 200), 'la lampadina dal vero');
  assert.deepEqual(chiaviDi(nome), ['fis.p9.disegno', 'fis.p9.schema']);
});

// ---------------------------------------------------------------------------
// Lezioni 11–15
// ---------------------------------------------------------------------------
// I numeri di una scritta letterale (« I = 1 A », « R₁ = 2 Ω »): il pedice non è un numero.
const numeriTesto = (t) => A.numeriIn(t.replace(/[₀-₉]/g, ''), 'it');
const testoCon = (nome, re) => testi(nome).filter((q) => re.test(q.testo));
// La pila disegnata in verticale: la linea lunga e sottile (polo +) e quella corta e spessa.
function pilaDi(nome) {
  const ls = linee(nome).filter((q) => vic(q.da.y, q.a.y));
  const lunga = ls.find((q) => q.spessore === 2 && vic(lungo(q), 24));
  const corta = ls.find((q) => q.spessore === 4.5 && vic(lungo(q), 12));
  assert.ok(lunga && corta && vic((lunga.da.x + lunga.a.x) / 2, (corta.da.x + corta.a.x) / 2), `${nome}: la pila`);
  return { x: (lunga.da.x + lunga.a.x) / 2, yPiu: lunga.da.y, yMeno: corta.da.y };
}
// Quanti fili toccano un punto: 1 per ogni filo che finisce lì, 2 per ogni filo che ci passa in mezzo.
function gradi(nome) {
  const spesse = linee(nome).filter((q) => q.spessore === 4.5);
  const barraPila = (q) => spesse.some((w) => vic(Math.abs(w.da.y - q.da.y), 8) && vic(w.da.x + w.a.x, q.da.x + q.a.x));
  const fili = linee(nome, 'base').filter((q) => (q.spessore ?? 2) === 2 && !q.tratteggio && !barraPila(q));
  const su = (q, p) => {
    const lx = [q.da.x, q.a.x].sort((a, b) => a - b), ly = [q.da.y, q.a.y].sort((a, b) => a - b);
    const allineato = vic(q.da.x, q.a.x) ? vic(p.x, q.da.x) && p.y > ly[0] + 1e-6 && p.y < ly[1] - 1e-6
      : vic(q.da.y, q.a.y) && vic(p.y, q.da.y) && p.x > lx[0] + 1e-6 && p.x < lx[1] - 1e-6;
    return allineato ? 2 : (vic(q.da.x, p.x) && vic(q.da.y, p.y)) || (vic(q.a.x, p.x) && vic(q.a.y, p.y)) ? 1 : 0;
  };
  const punti = [];
  for (const q of fili) for (const p of [q.da, q.a]) if (!punti.some((r) => vic(r.x, p.x) && vic(r.y, p.y))) punti.push(p);
  return punti.map((p) => ({ p, g: fili.reduce((t, q) => t + su(q, p), 0) }));
}
const nodiDisegnati = (nome) => cerchi(nome).filter((q) => q.riempi === 'base' && q.r === 3.5).map((q) => q.c);
const resistori = (nome) => grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'sfondo' && q.punti.length === 4 && q.chiusa);
const centro = (q) => ({ x: (q.punti[0].x + q.punti[2].x) / 2, y: (q.punti[0].y + q.punti[2].y) / 2 });
// Una scala letta da un grafico: tacche corte sull'asse e il numero scritto accanto.
function scalaDi(nome, o) {
  const tacche = linee(nome, 'base').filter((q) => vic(lungo(q), 8));
  const xs = [], ys = [];
  for (const q of testi(nome).filter((t) => /^[0-9]+$/.test(t.testo))) {
    const v = Number(q.testo);
    const tx = tacche.find((t) => vic(t.da.x, t.a.x) && vic(t.da.x, q.p.x) && vic((t.da.y + t.a.y) / 2, o.y));
    const ty = tacche.find((t) => vic(t.da.y, t.a.y) && vic(t.da.y, q.p.y) && vic((t.da.x + t.a.x) / 2, o.x));
    if (tx) xs.push((tx.da.x - o.x) / v);
    if (ty) ys.push((o.y - ty.da.y) / v);
  }
  assert.ok(xs.length >= 3 && ys.length >= 3, `${nome}: almeno tre tacche per asse`);
  for (const k of xs) assert.ok(vic(k, xs[0], 1e-6), `${nome}: tacche dell’asse x equidistanti`);
  for (const k of ys) assert.ok(vic(k, ys[0], 1e-6), `${nome}: tacche dell’asse y equidistanti`);
  return { x: (px) => (px - o.x) / xs[0], y: (py) => (o.y - py) / ys[0] };
}
const origineDi = (nome) => {
  const ff = frecce(nome, 'base');
  const o = ff.find((q) => ff.some((w) => w !== q && vic(w.da.x, q.da.x) && vic(w.da.y, q.da.y)));
  assert.ok(o, `${nome}: i due assi partono dallo stesso punto`);
  return o.da;
};

test('i tre fili: la resistenza scritta accanto a ogni striscia è proporzionale alla lunghezza divisa per la sezione, in tutte le lingue', () => {
  const nome = 'fis-p9-filo';
  const strisce = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  assert.equal(strisce.length, 3);
  const misura = (q) => ({ l: q.punti[1].x - q.punti[0].x, a: q.punti[2].y - q.punti[0].y, y: (q.punti[0].y + q.punti[2].y) / 2, x1: q.punti[1].x });
  const [r0, ...altre] = strisce.map(misura);
  assert.ok(strisce.every((q) => vic(q.punti[0].x, strisce[0].punti[0].x)), 'partono tutte dallo stesso punto');
  const valori = { R: 1, '2R': 2 };
  for (const r of [r0, ...altre]) {
    const rapporto = (r.l / r.a) / (r0.l / r0.a);
    const q = testi(nome).find((t) => vic(t.p.y, r.y) && t.p.x > r.x1);
    assert.ok(q, 'la resistenza accanto alla striscia');
    if (q.chiave) {
      for (const l of LINGUE) assert.match(DICT[l][q.chiave], /^R (:|÷) 2$/);
      assert.ok(vic(rapporto, 0.5), `striscia ${r.y}: ${rapporto}`);
    } else assert.ok(vic(rapporto, valori[q.testo]), `striscia ${r.y}: ${rapporto} per « ${q.testo} »`);
    const sopra = testi(nome).filter((t) => vic(t.p.x, (strisce[0].punti[0].x + r.x1) / 2) && t.p.y < r.y);
    const nomeStriscia = sopra.sort((m, n) => n.p.y - m.p.y)[0];
    assert.equal(nomeStriscia.testo, `${vic(r.l, 2 * r0.l) ? '2L' : 'L'}, ${vic(r.a, 2 * r0.a) ? '2A' : 'A'}`);
  }
});

test('la resistività: ogni materiale sta all’altezza del suo valore letto sulla scala delle potenze di 10 (valori di Wikipedia ricopiati qui), i conduttori in basso e gli isolanti in alto', () => {
  const nome = 'fis-p9-resistivita';
  const sup = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const esp = (t) => (t === '1' ? 0 : /^10[⁻⁰-⁹¹²³]+$/.test(t) ? Number([...t.slice(2)].map((c) => sup[c]).join('')) : null);
  const tacche = linee(nome, 'base').filter((q) => vic(q.da.y, q.a.y) && vic(lungo(q), 10));
  const punti = [];
  for (const q of testi(nome)) {
    const e = esp(q.testo);
    if (e === null) continue;
    const t = tacche.find((w) => vic(w.da.y, q.p.y));
    assert.ok(t, `la tacca di « ${q.testo} »`);
    punti.push({ e, y: t.da.y });
  }
  assert.ok(punti.length >= 5);
  punti.sort((a, b) => a.e - b.e);
  const k = (punti[0].y - punti[1].y) / (punti[1].e - punti[0].e);
  for (const p of punti) assert.ok(vic(punti[0].y - p.y, (p.e - punti[0].e) * k, 1e-6), 'tacche equidistanti');
  const esponenteDi = (y) => punti[0].e + (punti[0].y - y) / k;
  // Wikipedia « Electrical resistivity and conductivity », tabella a 20 °C (Ω · m).
  const fonte = { 'fis.p9.mRame': 1.68e-8, 'fis.p9.mNichelcromo': 110e-8, 'fis.p9.mMare': 2.1e-1, 'fis.p9.mSilicio': 2.3e3, 'fis.p9.mGomma': 1e13, 'fis.p9.mTeflon': [1e23, 1e25] };
  const pallini = cerchi(nome).filter((q) => q.riempi === 'arancio');
  assert.equal(pallini.length, Object.keys(fonte).length);
  for (const [chiave, v] of Object.entries(fonte)) {
    const q = testi(nome).find((t) => t.chiave === chiave);
    const c = pallini.find((w) => vic(w.c.y, q.p.y));
    assert.ok(c, `${chiave}: il pallino`);
    const e = esponenteDi(c.c.y);
    if (Array.isArray(v)) {
      assert.ok(e > Math.log10(v[0]) && e < Math.log10(v[1]), `${chiave}: 10^${e}`);
      for (const l of LINGUE) assert.match(DICT[l][chiave], /10²³.*10²⁵/);
    } else assert.ok(Math.abs(e - Math.log10(v)) < 0.01, `${chiave}: 10^${e.toFixed(3)} invece di 10^${Math.log10(v).toFixed(3)}`);
  }
  const yDi = (ch) => testi(nome).find((t) => t.chiave === ch).p.y;
  assert.ok(yDi('fis.p9.gConduttori') > yDi('fis.p9.mSilicio') && yDi('fis.p9.gIsolanti') < yDi('fis.p9.mSilicio'), 'conduttori in basso, isolanti in alto');
  assert.equal(10 ** (punti[1].e - punti[0].e), 10000);
  for (const l of LINGUE) assert.ok(DICT[l]['fis.p9.perDiecimila'].endsWith('× 10 000'), l);
});

test('il grafico U-I: due rette per l’origine; la resistenza U : I letta sul disegno è quella scritta col suo colore, e le guide tratteggiate a 8 V arrivano alle due correnti', () => {
  const nome = 'fis-p9-ohm';
  const o = origineDi(nome);
  const sc = scalaDi(nome, o);
  const rette = linee(nome).filter((q) => q.tinta === 'blu' || q.tinta === 'rosso');
  assert.equal(rette.length, 2);
  const R = {};
  for (const q of rette) {
    assert.ok(vic(q.da.x, o.x) && vic(q.da.y, o.y), 'la retta parte dall’origine');
    R[q.tinta] = sc.x(q.a.x) / (sc.y(q.a.y) / 1000);
    const scritta = testi(nome).find((t) => t.tinta === q.tinta);
    assert.deepEqual(numeriTesto(scritta.testo), [R[q.tinta]]);
  }
  const guide = linee(nome).filter((q) => q.tratteggio);
  const verticale = guide.find((q) => vic(q.da.x, q.a.x));
  const u = sc.x(verticale.da.x);
  for (const r of Object.values(R)) {
    const h = guide.find((q) => vic(q.da.y, q.a.y) && vic(sc.y(q.da.y), (1000 * u) / r, 1e-6));
    assert.ok(h, `la guida a ${(1000 * u) / r} mA`);
    assert.ok(vic(Math.max(h.da.x, h.a.x), verticale.da.x) && vic(Math.min(h.da.x, h.a.x), o.x), 'dalla retta all’asse');
  }
  for (const l of LINGUE) {
    const n = numeri('fis.p9.ohmDid', l);
    assert.ok([u, 400, R.blu, R.rosso].every((v) => n.includes(v)), `${l}: ${n}`);
  }
});

test('la serie: un solo percorso; la corrente scritta è U : (R₁ + R₂ + R₃), ogni tensione è R · I e le tensioni sommate danno quella della pila; la freccia esce dal polo +', () => {
  const nome = 'fis-p9-serie';
  assert.deepEqual(gradi(nome).filter((x) => x.g >= 3), [], 'nessun nodo: un solo percorso');
  assert.deepEqual(nodiDisegnati(nome), []);
  const rr = resistori(nome).map(centro).sort((a, b) => a.x - b.x);
  assert.equal(rr.length, 3);
  const U = numeriTesto(testoCon(nome, /^[0-9]+ V$/).find((q) => q.p.x < rr[0].x - 40).testo)[0];
  const R = rr.map((c) => numeriTesto(testi(nome).find((t) => vic(t.p.x, c.x) && t.p.y < c.y && / Ω$/.test(t.testo)).testo)[0]);
  const I = U / R.reduce((a, b) => a + b, 0);
  let somma = 0;
  rr.forEach((c, i) => {
    const v = numeriTesto(testi(nome).find((t) => vic(t.p.x, c.x) && t.p.y > c.y && t.tinta === 'blu').testo)[0];
    assert.ok(vic(v, R[i] * I), `U${i + 1} = ${v}`);
    somma += v;
  });
  assert.ok(vic(somma, U), 'le tensioni si sommano');
  assert.deepEqual(numeriTesto(testi(nome).find((t) => /^I = /.test(t.testo)).testo), [I]);
  assert.deepEqual(numeriTesto(testi(nome).find((t) => /^R = /.test(t.testo)).testo), [...R, R.reduce((a, b) => a + b, 0)]);
  const p = pilaDi(nome);
  assert.ok(p.yPiu < p.yMeno, 'il polo + in alto');
  const f = frecce(nome, 'verde')[0];
  assert.ok(f.da.y > p.yMeno && f.a.x < f.da.x, 'sul filo di sotto la corrente torna verso il polo −, cioè verso sinistra');
});

test('il parallelo: due nodi disegnati dove si incontrano tre fili; ogni ramo ha la tensione della pila, la corrente del ramo è U : R e quella totale è la somma', () => {
  const nome = 'fis-p9-parallelo';
  const nodi = gradi(nome).filter((x) => x.g >= 3).map((x) => x.p);
  const disegnati = nodiDisegnati(nome);
  assert.equal(nodi.length, 2);
  assert.ok(nodi.every((n) => disegnati.some((d) => vic(d.x, n.x) && vic(d.y, n.y))) && disegnati.length === 2, 'un pallino su ogni nodo e solo lì');
  const U = numeriTesto(testoCon(nome, /^[0-9]+ V$/)[0].testo)[0];
  const rami = resistori(nome).map(centro).sort((a, b) => a.x - b.x);
  let totale = 0;
  for (const c of rami) {
    const R = numeriTesto(testi(nome).find((t) => vic(t.p.y, c.y) && t.p.x > c.x && / Ω$/.test(t.testo)).testo)[0];
    const sI = testi(nome).find((t) => /^I[₁₂] = /.test(t.testo) && t.p.x > c.x && t.p.x < c.x + 20);
    assert.deepEqual(numeriTesto(sI.testo), [U / R]);
    const f = frecce(nome, 'verde').find((q) => vic(q.da.x, c.x) && vic(q.a.x, c.x));
    assert.ok(f && f.a.y > f.da.y, 'nel ramo la corrente scende dal filo del polo +');
    totale += U / R;
  }
  assert.deepEqual(numeriTesto(testi(nome).find((t) => /^I = /.test(t.testo)).testo), [totale]);
  assert.ok(pilaDi(nome).yPiu < pilaDi(nome).yMeno, 'il polo + in alto, verso il filo di sopra');
  const Rtot = 1 / rami.reduce((t, c) => t + 1 / numeriTesto(testi(nome).find((q) => vic(q.p.y, c.y) && q.p.x > c.x && / Ω$/.test(q.testo)).testo)[0], 0);
  for (const l of LINGUE) assert.ok(numeri('fis.p9.paralleloDid', l).includes(Rtot), `${l}: ${Rtot} Ω`);
});

test('il circuito misto: R₂ e R₃ fra gli stessi due nodi, R₁ prima; le correnti e le tensioni scritte sono quelle ricalcolate qui', () => {
  const nome = 'fis-p9-misto';
  const nodi = gradi(nome).filter((x) => x.g >= 3).map((x) => x.p);
  const disegnati = nodiDisegnati(nome);
  assert.equal(nodi.length, 2);
  assert.ok(nodi.every((n) => disegnati.some((d) => vic(d.x, n.x) && vic(d.y, n.y))) && disegnati.length === 2, 'un pallino su ogni nodo e solo lì');
  const [xA, xB] = nodi.map((n) => n.x).sort((a, b) => a - b);
  const rr = resistori(nome).map(centro);
  const valore = (i) => {
    const q = testi(nome).find((t) => t.testo.startsWith(`R${'₁₂₃'[i - 1]} = `));
    const c = rr.find((r) => vic(r.x, q.p.x) && Math.abs(r.y - q.p.y) < 25);
    assert.ok(c, `il resistore R${i} sotto o sopra il suo nome`);
    return { R: numeriTesto(q.testo)[0], c };
  };
  const [r1, r2, r3] = [1, 2, 3].map(valore);
  assert.ok(r1.c.x < xA, 'R₁ prima del primo nodo');
  for (const r of [r2, r3]) assert.ok(r.c.x > xA && r.c.x < xB, 'R₂ e R₃ fra i due nodi');
  const U = numeriTesto(testoCon(nome, /^[0-9]+ V$/).find((q) => q.tinta !== 'blu').testo)[0];
  const Rp = (r2.R * r3.R) / (r2.R + r3.R);
  const I = U / (r1.R + Rp);
  const valoriDi = (re) => numeriTesto(testi(nome).find((t) => re.test(t.testo)).testo);
  assert.deepEqual(valoriDi(/^R₂₃ = /), [Rp]);
  assert.deepEqual(valoriDi(/^I = /), [I]);
  assert.deepEqual(valoriDi(/^I₂ = /), [(I * Rp) / r2.R]);
  assert.deepEqual(valoriDi(/^I₃ = /), [(I * Rp) / r3.R]);
  assert.deepEqual(numeriTesto(testi(nome).find((t) => t.tinta === 'blu').testo), [r1.R * I]);
  for (const l of LINGUE) assert.ok([Rp, r1.R + Rp, I, (I * Rp) / r2.R, (I * Rp) / r3.R].every((v) => numeri('fis.p9.mistoDid', l).includes(v)), l);
});

test('la pila vera: pila ideale e resistenza interna dentro il riquadro tratteggiato, il resistore fuori; I = U₀ : (r + R) e U = U₀ − r · I; nel grafico la retta va da U₀ al cortocircuito e il punto verde è (I; U)', () => {
  const nome = 'fis-p9-pila-interna';
  const cassa = grezze(nome).find((q) => q.t === 'poly' && q.tratteggio);
  const [x0, y0] = [cassa.punti[0].x, cassa.punti[0].y];
  const [x1, y1] = [cassa.punti[2].x, cassa.punti[2].y];
  const p = pilaDi(nome);
  assert.ok(p.x > x0 && p.x < x1 && p.yPiu > y0 && p.yMeno < y1, 'la pila ideale nel riquadro');
  const rr = resistori(nome).map(centro);
  assert.equal(rr.filter((c) => c.x > x0 && c.x < x1).length, 1, 'una resistenza interna');
  assert.equal(rr.filter((c) => c.x > x1).length, 1, 'un resistore fuori');
  const morsetti = cerchi(nome).filter((q) => q.riempi === 'sfondo');
  assert.ok(morsetti.length === 2 && morsetti.every((m) => vic(m.c.x, x1)), 'i due morsetti sul bordo del riquadro');
  const v = (re) => numeriTesto(testi(nome).find((t) => re.test(t.testo)).testo)[0];
  const [U0, r, R] = [v(/^U₀ = /), v(/^r = /), v(/^R = /)];
  const I = U0 / (r + R);
  const U = U0 - r * I;
  assert.equal(v(/^I = /), I);
  assert.equal(v(/^U = [0-9]/), U);
  const o = origineDi(nome);
  const sc = scalaDi(nome, o);
  const retta = linee(nome, 'blu')[0];
  const [a, b] = [retta.da, retta.a].sort((m, n) => m.x - n.x);
  assert.ok(vic(sc.x(a.x), 0) && vic(sc.y(a.y), U0), 'a corrente zero la tensione è U₀');
  assert.ok(vic(sc.y(b.y), 0) && vic(sc.x(b.x), U0 / r), 'a tensione zero la corrente di cortocircuito U₀ : r');
  const punto = cerchi(nome).find((q) => q.riempi === 'verde');
  assert.ok(vic(sc.x(punto.c.x), I) && vic(sc.y(punto.c.y), U), 'il punto di lavoro (I; U)');
  assert.ok(p.yPiu < p.yMeno && frecce(nome, 'verde')[0].a.x > frecce(nome, 'verde')[0].da.x, 'la corrente esce dal polo + e va verso il resistore');
});

// ---------------------------------------------------------------------------
// Lezioni 16–18
// ---------------------------------------------------------------------------
const strumentiDi = (nome) => cerchi(nome).filter((q) => q.riempi === 'sfondo' && q.r > 10)
  .map((q) => ({ c: q.c, r: q.r, lettera: testi(nome).find((t) => vic(t.p.x, q.c.x) && vic(t.p.y, q.c.y)).testo }));

test('le misure: l’amperometro sta in serie su un filo, il voltmetro è collegato ai due capi del resistore da 4 Ω; le letture scritte sono I = U : (R₁ + R₂) e U₂ = R₂ · I', () => {
  const nome = 'fis-p9-misure';
  const st = strumentiDi(nome);
  assert.deepEqual(st.map((x) => x.lettera).sort(), ['A', 'V']);
  const fili = linee(nome, 'base').filter((q) => (q.spessore ?? 2) === 2);
  const capi = (m) => fili.filter((q) => [q.da, q.a].some((p) => vic(p.y, m.c.y) && (vic(p.x, m.c.x - m.r) || vic(p.x, m.c.x + m.r)))).length;
  const A = st.find((x) => x.lettera === 'A');
  const V = st.find((x) => x.lettera === 'V');
  assert.equal(capi(A), 2, 'l’amperometro interrompe un filo e ne è un pezzo: è in serie');
  assert.equal(capi(V), 2, 'anche il voltmetro ha due fili');
  // I due fili del voltmetro arrivano ai due nodi disegnati, e fra i due nodi c'è solo il resistore da 4 Ω.
  const nodi = nodiDisegnati(nome).sort((a, b) => a.x - b.x);
  assert.equal(nodi.length, 2);
  assert.ok(gradi(nome).filter((x) => x.g >= 3).every((x) => nodi.some((n) => vic(n.x, x.p.x) && vic(n.y, x.p.y))), 'i nodi sono quelli disegnati');
  const rr = resistori(nome).map(centro);
  const fra = rr.filter((c) => c.x > nodi[0].x && c.x < nodi[1].x && vic(c.y, nodi[0].y));
  assert.equal(fra.length, 1, 'fra i due nodi c’è un solo resistore');
  const valoreDi = (c) => numeriTesto(testi(nome).find((t) => vic(t.p.x, c.x) && Math.abs(t.p.y - c.y) < 30 && / Ω$/.test(t.testo)).testo)[0];
  const R2 = valoreDi(fra[0]);
  const Rtot = rr.reduce((t, c) => t + valoreDi(c), 0);
  const U = numeriTesto(testi(nome).find((t) => / V$/.test(t.testo) && t.tinta !== 'blu').testo)[0];
  const I = U / Rtot;
  assert.equal(R2, 4);
  assert.deepEqual(numeriTesto(testi(nome).find((t) => t.tinta === 'verde' && / A$/.test(t.testo)).testo), [I]);
  assert.deepEqual(numeriTesto(testi(nome).find((t) => t.tinta === 'blu' && / V$/.test(t.testo)).testo), [R2 * I]);
  assert.ok(pilaDi(nome).yPiu < pilaDi(nome).yMeno);
  assert.deepEqual(chiaviDi(nome).sort(), ['fis.p9.amperometroSerie', 'fis.p9.voltmetroParallelo']);
});

test('l’energia: nei due grafici potenza-tempo l’area del rettangolo, letta con le tacche, è l’energia scritta, e le due aree sono uguali', () => {
  const nome = 'fis-p9-energia';
  const rett = grezze(nome).filter((q) => q.t === 'poly' && (q.riempi === 'pieno' || q.riempi === 'pienoVerde'));
  assert.equal(rett.length, 2);
  const energie = rett.map((q) => {
    const x0 = Math.min(...q.punti.map((p) => p.x)), x1 = Math.max(...q.punti.map((p) => p.x));
    const y0 = Math.min(...q.punti.map((p) => p.y)), y1 = Math.max(...q.punti.map((p) => p.y));
    const o = { x: x0, y: y1 };
    assert.ok(frecce(nome, 'base').filter((f) => vic(f.da.x, o.x) && vic(f.da.y, o.y)).length === 2, 'il rettangolo parte dall’origine dei suoi assi');
    const nums = testi(nome).filter((t) => /^[0-9]+$/.test(t.testo));
    const xs = nums.filter((t) => vic(t.p.y, o.y + 14) && t.p.x > o.x && t.p.x < o.x + 170).map((t) => (t.p.x - o.x) / Number(t.testo));
    const ys = nums.filter((t) => vic(t.p.x, o.x - 10)).map((t) => (o.y - t.p.y) / Number(t.testo));
    assert.ok(xs.length >= 2 && xs.every((k) => vic(k, xs[0])) && ys.length >= 2 && ys.every((k) => vic(k, ys[0])), 'tacche equidistanti');
    const h = (x1 - x0) / xs[0];
    const kw = (y1 - y0) / ys[0];
    const dentro = testi(nome).find((t) => t.p.x > x0 && t.p.x < x1 && t.p.y > y0 && t.p.y < y1);
    assert.deepEqual(numeriTesto(dentro.testo), [kw * h], 'l’energia scritta dentro il rettangolo');
    const sopra = testi(nome).find((t) => vic(t.p.y, y0 - 14) && /kW/.test(t.testo));
    assert.deepEqual(numeriTesto(sopra.testo), [kw, h], 'potenza e tempo scritti sopra');
    return kw * h;
  });
  assert.ok(vic(energie[0], energie[1]), 'stessa energia');
  for (const l of LINGUE) assert.ok(numeri('fis.p9.stessaEnergia', l).includes(energie[0]), l);
});

test('la corrente alternata: la pila dà una retta costante; la sinusoide ha il picco scritto, la linea tratteggiata dei 230 V sta a picco : √2, e il periodo della freccia dà i 50 Hz della scritta', () => {
  const nome = 'fis-p9-alternata';
  const dc = linee(nome, 'verde')[0];
  assert.ok(vic(dc.da.y, dc.a.y), 'la tensione della pila non cambia');
  assert.ok(testi(nome).some((t) => t.testo === '12 V' && vic(t.p.y, dc.da.y)));
  const sin = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'blu');
  const ys = sin.punti.map((p) => p.y);
  const yMax = Math.min(...ys), yMin = Math.max(...ys);
  const y0 = (yMax + yMin) / 2;
  const A = (yMin - yMax) / 2;
  assert.ok(vic(sin.punti[0].y, y0, 0.1), 'comincia da zero');
  const picco = numeriTesto(testi(nome).find((t) => vic(t.p.y, yMax, 0.2) && / V$/.test(t.testo)).testo)[0];
  assert.ok(testi(nome).some((t) => t.testo === `−${picco} V` && vic(t.p.y, yMin, 0.2)), 'il picco negativo');
  const eff = linee(nome, 'rosso').find((q) => q.tratteggio);
  const vEff = numeriTesto(testi(nome).find((t) => t.tinta === 'rosso').testo)[0];
  assert.equal(vEff, 230);
  assert.ok(Math.abs((y0 - eff.da.y) / A - vEff / picco) < 0.002, 'la linea efficace all’altezza giusta');
  assert.ok(Math.abs(picco - vEff * Math.SQRT2) < 1, 'picco = 230 · √2');
  // Il periodo: la distanza fra due massimi della curva è la lunghezza della freccia T.
  const massimi = sin.punti.filter((p, i) => i > 0 && i < sin.punti.length - 1 && p.y <= sin.punti[i - 1].y && p.y < sin.punti[i + 1].y);
  assert.equal(massimi.length, 2, 'due periodi');
  const fT = frecce(nome, 'base').filter((f) => vic(f.da.y, f.a.y) && f.da.y < yMax && f.da.y > dc.da.y + 40);
  assert.equal(fT.length, 2, 'la doppia freccia del periodo');
  const lungT = Math.abs(fT[0].a.x - fT[1].a.x);
  assert.ok(Math.abs(massimi[1].x - massimi[0].x - lungT) < 3, 'la freccia T è un periodo');
  const T = numeriTesto(testi(nome).find((t) => /^T = /.test(t.testo)).testo)[0];
  for (const l of LINGUE) assert.ok(numeri('fis.p9.alternata', l).includes(1000 / T), `${l}: ${1000 / T} Hz`);
});

test('l’interruttore differenziale: l’anello abbraccia fase e neutro; la corrente va sulla fase e torna sul neutro; la differenza scritta in rosso va a terra ed è quella delle parole', () => {
  const nome = 'fis-p9-differenziale';
  const fili = linee(nome, 'base').filter((q) => q.spessore === 2.4);
  assert.equal(fili.length, 2);
  const [L, N] = fili.sort((a, b) => a.da.y - b.da.y);
  const anello = grezze(nome).find((q) => q.t === 'ellisse');
  assert.ok(anello.c.y - anello.ry < L.da.y && anello.c.y + anello.ry > N.da.y, 'l’anello racchiude i due fili');
  const xApp = Math.max(L.da.x, L.a.x);
  const fv = frecce(nome, 'verde');
  const fL = fv.find((f) => vic(f.da.y, L.da.y)), fN = fv.find((f) => vic(f.da.y, N.da.y));
  assert.ok(fL.a.x > fL.da.x && fN.a.x < fN.da.x, 'verso l’apparecchio sulla fase, indietro sul neutro');
  const num = (f) => numeriTesto(testi(nome).find((t) => t.tinta === 'verde' && vic(t.p.x, (f.da.x + f.a.x) / 2) && Math.abs(t.p.y - f.da.y) < 20).testo)[0];
  const iL = num(fL), iN = num(fN);
  const rossa = frecce(nome, 'rosso')[0];
  assert.ok(rossa.a.y > rossa.da.y && rossa.da.x > xApp - 100, 'la dispersione scende dall’apparecchio');
  const terra = linee(nome, 'base').filter((q) => vic(q.da.y, q.a.y) && q.da.y > rossa.a.y && vic((q.da.x + q.a.x) / 2, rossa.a.x));
  assert.equal(terra.length, 3, 'il simbolo della terra sotto la freccia');
  assert.deepEqual(numeriTesto(testi(nome).find((t) => t.tinta === 'rosso').testo), [iL - iN]);
  for (const l of LINGUE) {
    assert.ok([iL, iN].every((v) => numeri('fis.p9.differenza', l).includes(v)), l);
    assert.ok(numeri('fis.p9.differenzialeDid', l).includes(iL - iN), l);
  }
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p9-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P9;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…18, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 18 }, (_, i) => i + 1));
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
    assert.ok(vic(titolo.p.x, x) && vic(titolo.p.y, y - 8), `${b.chiave}: nel suo riquadro`);
    const lez = t.find((q) => q.chiave === b.lezioni);
    assert.ok(vic(lez.p.x, x) && vic(lez.p.y, y + 10), `${b.lezioni}: sotto il nome`);
    for (const l of LINGUE) assert.deepEqual(espandi(DICT[l][b.lezioni]), b.numeri, `${b.lezioni} (${l})`);
    const r = grezze(nome).find((q) => q.t === 'poly' && q.riempi === b.riempi && vic(q.punti[0].x, x - largo / 2) && vic(q.punti[0].y, y - alto / 2));
    assert.ok(r, `${b.chiave}: il riquadro`);
    assert.ok(x - largo / 2 >= 2 && x + largo / 2 <= 398, `${b.chiave}: dentro la figura`);
    // Il nome del blocco ci sta nel riquadro in ogni lingua, con almeno 6 punti d'aria per parte.
    for (const l of LINGUE) assert.ok(DICT[l][b.chiave].length * 12 * 0.55 <= largo - 12, `${b.chiave} (${l}): troppo lungo`);
  });
  // Sei raggi: ognuno parte dal bordo dell'ellisse e arriva al bordo di un riquadro diverso.
  const raggi = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  assert.equal(raggi.length, 6);
  const sullEllisse = (p) => Math.abs(((p.x - centro.x) / centro.rx) ** 2 + ((p.y - centro.y) / centro.ry) ** 2 - 1) <= 0.03;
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
  assert.ok(t.some((q) => q.chiave === 'fis.p9.mappaCentro' && vic(q.p.x, centro.x) && vic(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p9.mappaCentro'], l), [9], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p9.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p9.'));
  assert.equal(chiavi.length, 116);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p9-alternata', 'fis-p9-cariche', 'fis-p9-condensatore', 'fis-p9-conduttori', 'fis-p9-corrente', 'fis-p9-coulomb', 'fis-p9-differenziale', 'fis-p9-elettroscopio', 'fis-p9-energia', 'fis-p9-filo', 'fis-p9-fulmine', 'fis-p9-gabbia', 'fis-p9-linee', 'fis-p9-mappa', 'fis-p9-misto', 'fis-p9-misure', 'fis-p9-ohm', 'fis-p9-parallelo', 'fis-p9-pila-interna', 'fis-p9-resistivita', 'fis-p9-schema', 'fis-p9-serie', 'fis-p9-simboli', 'fis-p9-strofinio', 'fis-p9-tensioni']);
});
