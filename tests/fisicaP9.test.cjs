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

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

// ---------------------------------------------------------------------------
// Secondo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi fis.p9.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p9.'));
  assert.equal(chiavi.length, 72);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p9-cariche', 'fis-p9-condensatore', 'fis-p9-conduttori', 'fis-p9-corrente', 'fis-p9-coulomb', 'fis-p9-elettroscopio', 'fis-p9-fulmine', 'fis-p9-gabbia', 'fis-p9-linee', 'fis-p9-schema', 'fis-p9-simboli', 'fis-p9-strofinio', 'fis-p9-tensioni']);
});
