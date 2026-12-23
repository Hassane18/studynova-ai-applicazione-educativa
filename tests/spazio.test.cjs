// I controlli del 3º anno di liceo: rette, piani e sfere nello spazio.
//
// Primo: gli attrezzi (spazio.ts), rifatti per un'altra strada: il prodotto
// vettoriale con l'identità di Lagrange, il determinante con la formula dei
// sei termini (le permutazioni con il loro segno), le distanze cercando il
// minimo fra tanti punti, gli angoli con l'arcocoseno, le sfere controllando
// che i punti trovati stiano davvero su tutte le superfici, la trilaterazione
// partendo da un punto noto, le distanze sulla Terra con la formula
// dell'emisenoverso (haversine).
// Secondo: ogni figura, riletta dal disegno: la direzione da cui si guarda si
// ricava dagli assi disegnati, la scala e l'origine dai punti segnati; poi
// ogni punto, ogni sfera, ogni cerchio sta dove la lezione dice.
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const S = require(path.join(dir, 'geometry', 'spazio.js'));
const FS = require(path.join(dir, 'geometry', 'figureSpazio.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-(sp|sf)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const numeriIt = (k) => A.numeriIn(DICT.it[k], 'it');

// I vettori come terne [x, y, z], con conti scritti qui da capo.
const V = (x, y, z) => ({ x, y, z });
const arr = (p) => [p.x, p.y, p.z];
const piu = (a, b) => a.map((x, i) => x + b[i]);
const meno = (a, b) => a.map((x, i) => x - b[i]);
const per = (k, a) => a.map((x) => k * x);
const sc = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const lun = (a) => Math.sqrt(sc(a, a));
const dist = (a, b) => lun(meno(a, b));
// Il prodotto vettoriale con il simbolo di Levi-Civita: ε_ijk a_j b_k.
function levi(a, b) {
  const eps = (i, j, k) => ((j - i) * (k - i) * (k - j)) / 2;
  return [0, 1, 2].map((i) => {
    let s = 0;
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) s += eps(i, j, k) * a[j] * b[k];
    return s;
  });
}
// Il determinante con le sei permutazioni e il loro segno (formula di Leibniz).
const PERM = [[0, 1, 2, 1], [1, 2, 0, 1], [2, 0, 1, 1], [0, 2, 1, -1], [1, 0, 2, -1], [2, 1, 0, -1]];
const leibniz = (m) => PERM.reduce((s, [a, b, c, segno]) => s + segno * m[0][a] * m[1][b] * m[2][c], 0);

function casuale(seme) {
  let s = seme >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const caso = casuale(20261223);
const intero = (a, b) => a + Math.floor(caso() * (b - a + 1));
const terna = (a = -5, b = 5) => [intero(a, b), intero(a, b), intero(a, b)];

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('il riferimento: proiezioni, distanze dagli assi, simmetrici e ottanti', () => {
  const P = V(3, 4, 2);
  assert.deepEqual(S.proiezioneSuPiano(P, 'xy'), V(3, 4, 0));
  assert.deepEqual(S.proiezioneSuPiano(P, 'xz'), V(3, 0, 2));
  assert.deepEqual(S.proiezioneSuPiano(P, 'yz'), V(0, 4, 2));
  assert.deepEqual(S.proiezioneSuAsse(P, 'y'), V(0, 4, 0));
  for (let k = 0; k < 200; k++) {
    const p = terna();
    const Q = V(...p);
    // La distanza da un asse: quella dal punto dell'asse alla stessa quota.
    assert.ok(vicino(S.distanzaDaAsse(Q, 'z'), dist(p, [0, 0, p[2]]), 1e-9));
    assert.ok(vicino(S.distanzaDaAsse(Q, 'x'), dist(p, [p[0], 0, 0]), 1e-9));
    // Il simmetrico: due volte riporta al punto; il punto medio sta sull'elemento.
    for (const el of ['origine', 'x', 'y', 'z', 'xy', 'xz', 'yz']) {
      const R = S.simmetrico(Q, el);
      assert.deepEqual(arr(S.simmetrico(R, el)).map((x) => x + 0), p.map((x) => x + 0));
      const m = per(0.5, piu(p, arr(R)));
      const sta = el === 'origine' ? lun(m) === 0 : [...'xyz'].every((c, i) => el.includes(c) || m[i] === 0);
      assert.ok(sta, `${el}: ${m}`);
      // Le coordinate dell'elemento di simmetria restano, le altre cambiano segno.
      [...'xyz'].forEach((c, i) => assert.equal(arr(R)[i] + 0, (el.includes(c) ? p[i] : -p[i]) + 0, `${el}, ${c}`));
    }
  }
  // Gli esempi della lezione.
  assert.deepEqual(S.simmetrico(P, 'xy'), V(3, 4, -2));
  assert.deepEqual(S.simmetrico(P, 'z'), V(-3, -4, 2));
  assert.deepEqual(S.simmetrico(P, 'origine'), V(-3, -4, -2));
  assert.equal(S.segniOttante(P), '+++');
  assert.equal(S.segniOttante(V(-1, 2, -3)), '−+−');
  assert.equal(S.segniOttante(V(0, 2, 3)), null);
  // Gli otto ottanti hanno otto segni diversi.
  const segni = new Set();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) segni.add(S.segniOttante(V(sx, 2 * sy, 3 * sz)));
  assert.equal(segni.size, 8);
});

test('angoli e coseni direttori: arcocoseno, 90° esatti, quadrati che sommano 1', () => {
  for (let k = 0; k < 300; k++) {
    const a = terna();
    const b = terna();
    if (lun(a) === 0 || lun(b) === 0) continue;
    const atteso = (Math.acos(Math.max(-1, Math.min(1, sc(a, b) / lun(a) / lun(b)))) * 180) / Math.PI;
    assert.ok(vicino(S.angolo3(V(...a), V(...b)), atteso, 1e-6));
    const c = S.coseniDirettori(V(...a));
    assert.ok(vicino(c.reduce((s, x) => s + x * x, 0), 1, 1e-12));
  }
  assert.equal(S.angolo3(V(1, 2, 2), V(2, 1, -2)), 90);
  assert.equal(S.angolo3(V(1, 2, 3), V(2, 4, 6)), 0);
  assert.equal(S.angolo3(V(1, 1, 0), V(1, 0, 1)), 60);
  assert.deepEqual(S.coseniDirettori(V(2, 3, 6)), [2 / 7, 3 / 7, 6 / 7]);
  // La diagonale del cubo con uno spigolo: cos = 1/√3, circa 54,7°.
  assert.ok(vicino(S.angolo3(V(1, 1, 1), V(1, 0, 0)), (Math.acos(1 / Math.sqrt(3)) * 180) / Math.PI, 1e-9));
  assert.throws(() => S.angolo3(V(0, 0, 0), V(1, 0, 0)));
});

test('prodotto vettoriale: Levi-Civita, perpendicolare, identità di Lagrange, mano destra', () => {
  for (let k = 0; k < 300; k++) {
    const a = terna();
    const b = terna();
    const w = arr(S.prodottoVettoriale(V(...a), V(...b)));
    assert.deepEqual(w.map((x) => x + 0), levi(a, b).map((x) => x + 0));
    assert.equal(sc(w, a), 0);
    assert.equal(sc(w, b), 0);
    // |a × b|² = |a|²|b|² − (a · b)²
    assert.equal(sc(w, w), sc(a, a) * sc(b, b) - sc(a, b) ** 2);
    assert.deepEqual(arr(S.prodottoVettoriale(V(...b), V(...a))).map((x) => x + 0), per(-1, w).map((x) => x + 0));
  }
  assert.deepEqual(S.prodottoVettoriale(V(1, 0, 0), V(0, 1, 0)), V(0, 0, 1));
  assert.deepEqual(S.prodottoVettoriale(V(1, 2, 3), V(4, 5, 6)), V(-3, 6, -3));
  assert.equal(S.areaParallelogramma3(V(2, 0, -1), V(2, 3, 0)), 7);
  assert.equal(S.areaTriangolo3(V(0, 0, 0), V(4, 0, 0), V(0, 3, 0)), 6);
  assert.ok(S.paralleli3(V(1, 2, 3), V(-2, -4, -6)));
  assert.ok(!S.paralleli3(V(1, 2, 3), V(1, 2, 4)));
});

test('determinante e prodotto misto: Sarrus, Leibniz e vettori.ts dicono lo stesso numero', () => {
  for (let k = 0; k < 300; k++) {
    const m = [terna(-6, 6), terna(-6, 6), terna(-6, 6)];
    const sr = S.sarrus(m);
    const det = leibniz(m);
    assert.equal(sr.det, det);
    assert.equal(S.determinanteRighe(m), det);
    // I tre prodotti « più » sono i termini delle permutazioni pari, i « meno » delle dispari.
    const pari = PERM.filter((p) => p[3] === 1).map(([a, b, c]) => m[0][a] * m[1][b] * m[2][c]).sort((x, y) => x - y);
    const dispari = PERM.filter((p) => p[3] === -1).map(([a, b, c]) => m[0][a] * m[1][b] * m[2][c]).sort((x, y) => x - y);
    assert.deepEqual([...sr.piu].sort((x, y) => x - y).map((x) => x + 0), pari.map((x) => x + 0));
    assert.deepEqual([...sr.meno].sort((x, y) => x - y).map((x) => x + 0), dispari.map((x) => x + 0));
    assert.equal(S.prodottoMisto(V(...m[0]), V(...m[1]), V(...m[2])), det);
  }
  assert.deepEqual(S.sarrus([[2, 1, 3], [0, 4, 1], [1, 2, 5]]), { piu: [40, 1, 0], meno: [12, 4, 0], det: 25 });
  assert.equal(S.volumeTetraedro(V(0, 0, 0), V(6, 0, 0), V(0, 6, 0), V(0, 0, 6)), 36);
  assert.equal(S.volumeParallelepipedo(V(2, 1, 3), V(0, 4, 1), V(1, 2, 5)), 25);
  assert.equal(S.prodottoMisto(V(1, 2, 3), V(2, 4, 6), V(5, 1, 0)), 0);
  assert.throws(() => S.sarrus([[1, 2], [3, 4]]));
});

// Il minimo della distanza fra due rette, cercato con le equazioni normali
// dei minimi quadrati (un sistema 2 × 2 risolto a mano).
function minimoFraRette(p, u, q, v) {
  const w = meno(p, q);
  const a = sc(u, u), b = sc(u, v), c = sc(v, v), d = sc(u, w), e = sc(v, w);
  const den = a * c - b * b;
  if (Math.abs(den) < 1e-12) return lun(levi(w, u)) / lun(u);
  const t = (b * e - c * d) / den;
  const s = (a * e - b * d) / den;
  return dist(piu(p, per(t, u)), piu(q, per(s, v)));
}

test('la retta: punti, parametro, tracce; due rette costruite incidenti, parallele, sghembe', () => {
  const r = S.retta3(V(4, 0, 1), V(-2, 2, 1));
  assert.deepEqual(S.puntoDellaRetta(r, 2), V(0, 4, 3));
  assert.equal(S.parametroDi(r, V(-2, 6, 4)), 3);
  assert.equal(S.parametroDi(r, V(0, 4, 2)), null);
  assert.deepEqual(S.tracciaRetta(r, 'yz'), V(0, 4, 3));
  assert.deepEqual(S.tracciaRetta(r, 'xy'), V(6, -2, 0));
  assert.equal(S.tracciaRetta(S.retta3(V(0, 0, 1), V(1, 1, 0)), 'xy'), null);
  assert.throws(() => S.retta3(V(1, 1, 1), V(0, 0, 0)));
  let visti = { incidenti: 0, parallele: 0, coincidenti: 0, sghembe: 0 };
  for (let k = 0; k < 400; k++) {
    const p = terna();
    const u = terna(-4, 4);
    if (lun(u) === 0) continue;
    const tipo = ['incidenti', 'parallele', 'coincidenti', 'sghembe'][k % 4];
    let q, v;
    if (tipo === 'incidenti') {
      const X = piu(p, per(intero(-3, 3), u));
      v = terna(-4, 4);
      if (lun(levi(u, v)) === 0) continue;
      q = piu(X, per(intero(-3, 3), v));
    } else if (tipo === 'parallele' || tipo === 'coincidenti') {
      v = per(intero(1, 3) * (k % 8 < 4 ? 1 : -1), u);
      q = tipo === 'coincidenti' ? piu(p, per(intero(-3, 3), u)) : piu(p, terna(1, 3));
      if (tipo === 'parallele' && lun(levi(meno(q, p), u)) === 0) continue;
    } else {
      v = terna(-4, 4);
      q = terna();
      if (lun(levi(u, v)) === 0 || sc(meno(q, p), levi(u, v)) === 0) continue;
    }
    const R = S.retta3(V(...p), V(...u));
    const Q = S.retta3(V(...q), V(...v));
    const pos = S.posizioneRette(R, Q);
    assert.equal(pos.tipo, tipo, `${p} ${u} | ${q} ${v}`);
    visti[tipo]++;
    if (pos.tipo === 'incidenti') {
      assert.ok(S.parametroDi(R, pos.punto) !== null && S.parametroDi(Q, pos.punto) !== null);
    }
    // La distanza: il minimo trovato con i minimi quadrati.
    const atteso = tipo === 'sghembe' || tipo === 'parallele' ? minimoFraRette(p, u, q, v) : 0;
    assert.ok(vicino(S.distanzaRette(R, Q), atteso, 1e-7), `${tipo}: ${S.distanzaRette(R, Q)} ≠ ${atteso}`);
    if (tipo === 'sghembe') assert.ok(atteso > 0);
  }
  for (const [t, n] of Object.entries(visti)) assert.ok(n > 40, `${t}: ${n}`);
  // Gli spigoli del cubo della lezione.
  const K = FS.CUBO;
  const sp = (a, b) => S.rettaPerDuePunti(K[a], K[b]);
  assert.equal(S.posizioneRette(sp('A', 'B'), sp('E', 'F')).tipo, 'parallele');
  assert.equal(S.posizioneRette(sp('A', 'B'), sp('B', 'C')).tipo, 'incidenti');
  assert.equal(S.posizioneRette(sp('A', 'B'), sp('C', 'G')).tipo, 'sghembe');
  assert.equal(S.distanzaRette(sp('A', 'B'), sp('C', 'G')), 4);
});

test('distanza punto–retta e piede: il minimo fra tanti punti della retta', () => {
  for (let k = 0; k < 100; k++) {
    const p = terna(), u = terna(-3, 3), X = terna();
    if (lun(u) === 0) continue;
    const r = S.retta3(V(...p), V(...u));
    let min = Infinity;
    for (let t = -40; t <= 40; t += 0.001) min = Math.min(min, dist(X, piu(p, per(t, u))));
    assert.ok(Math.abs(S.distanzaPuntoRetta(V(...X), r) - min) < 1e-4);
    const H = arr(S.piedeSullaRetta(V(...X), r));
    assert.ok(Math.abs(sc(meno(X, H), u)) < 1e-9);
  }
  assert.ok(vicino(S.distanzaPuntoRetta(V(0, 0, 0), S.retta3(V(1, 0, 2), V(0, 1, 0))), Math.sqrt(5), 1e-12));
});

test('il piano: per tre punti, normale, intercette, semplificato', () => {
  for (let k = 0; k < 200; k++) {
    const a = terna(), b = terna(), c = terna();
    if (lun(levi(meno(b, a), meno(c, a))) === 0) { assert.throws(() => S.pianoPerTrePunti(V(...a), V(...b), V(...c))); continue; }
    const pi = S.pianoPerTrePunti(V(...a), V(...b), V(...c));
    for (const P of [a, b, c]) assert.equal(S.valoreNelPiano(pi, V(...P)), 0);
    const n = [pi.a, pi.b, pi.c];
    assert.equal(sc(n, meno(b, a)), 0);
    // Coefficienti interi primi fra loro, il primo non nullo positivo.
    const g = [pi.a, pi.b, pi.c, pi.d].reduce((s, x) => { let p = Math.abs(s), q = Math.abs(x); while (q) [p, q] = [q, p % q]; return p; }, 0);
    assert.equal(g, 1);
    assert.ok(n.find((x) => x !== 0) > 0);
  }
  const pi = S.piano3(2, 3, 6, -12);
  assert.deepEqual(S.intercette(pi), { x: 6, y: 4, z: 2 });
  assert.deepEqual(S.intercette(S.piano3(0, 0, 1, -3)), { x: null, y: null, z: 3 });
  assert.deepEqual(S.pianoPerPuntoNormale(V(2, 2, 2), V(2, -2, 1)), S.piano3(2, -2, 1, -2));
  assert.deepEqual(S.semplificaPiano(S.piano3(-4, 8, 8, -32)), S.piano3(1, -2, -2, 8));
  assert.throws(() => S.piano3(0, 0, 0, 1));
});

test('retta e piano, due piani: punti su entrambi, angoli rifatti con l’arcocoseno', () => {
  for (let k = 0; k < 300; k++) {
    const n = terna(-4, 4), p = terna(), u = terna(-4, 4);
    if (lun(n) === 0 || lun(u) === 0) continue;
    const pi = S.piano3(...n, intero(-9, 9));
    const r = S.retta3(V(...p), V(...u));
    const pos = S.rettaPiano(r, pi);
    if (sc(n, u) === 0) assert.ok(pos.tipo === 'parallela' || pos.tipo === 'contenuta');
    else {
      assert.equal(pos.tipo, 'incidente');
      assert.ok(Math.abs(S.valoreNelPiano(pi, pos.punto)) < 1e-9 && S.parametroDi(r, pos.punto) !== null);
      // L'angolo con il piano: fra u e la sua ombra sul piano (u meno la parte lungo n).
      const ombra = meno(u, per(sc(u, n) / sc(n, n), n));
      const atteso = lun(ombra) < 1e-12 ? 90 : (Math.acos(Math.min(1, sc(u, ombra) / lun(u) / lun(ombra))) * 180) / Math.PI;
      assert.ok(vicino(S.angoloRettaPiano(r, pi), atteso, 1e-6));
    }
    // Due piani: la retta comune sta in entrambi.
    const m = terna(-4, 4);
    if (lun(m) === 0) continue;
    const pi2 = S.piano3(...m, intero(-9, 9));
    const pp = S.posizionePiani(pi, pi2);
    if (lun(levi(n, m)) === 0) assert.notEqual(pp.tipo, 'incidenti');
    else {
      assert.equal(pp.tipo, 'incidenti');
      for (const t of [-2, 0, 3]) {
        const X = S.puntoDellaRetta(pp.retta, t);
        assert.ok(Math.abs(S.valoreNelPiano(pi, X)) < 1e-7 && Math.abs(S.valoreNelPiano(pi2, X)) < 1e-7);
      }
      const atteso = (Math.acos(Math.abs(sc(n, m)) / lun(n) / lun(m)) * 180) / Math.PI;
      assert.ok(vicino(S.angoloPiani(pi, pi2), atteso, 1e-6));
    }
  }
  // Gli esempi delle lezioni.
  const buco = S.rettaPiano(S.retta3(V(0, 0, 0), V(1, 2, 2)), S.piano3(2, 2, 1, -8));
  assert.deepEqual(buco, { tipo: 'incidente', t: 1, punto: V(1, 2, 2) });
  assert.ok(vicino(S.angoloRettaPiano(S.retta3(V(0, 0, 0), V(1, 2, 2)), S.piano3(2, 2, 1, -8)), (Math.asin(8 / 9) * 180) / Math.PI, 1e-9));
  assert.equal(S.rettaPiano(S.retta3(V(0, 0, 5), V(1, -1, 0)), S.piano3(2, 2, 1, -8)).tipo, 'parallela');
  assert.equal(S.rettaPiano(S.retta3(V(4, 0, 0), V(1, -1, 0)), S.piano3(2, 2, 1, -8)).tipo, 'contenuta');
  assert.equal(S.posizionePiani(S.piano3(1, 2, 3, 4), S.piano3(-2, -4, -6, -8)).tipo, 'coincidenti');
  assert.equal(S.posizionePiani(S.piano3(1, 2, 3, 4), S.piano3(2, 4, 6, 1)).tipo, 'paralleli');
  assert.equal(S.angoloPiani(S.piano3(1, 0, 0, 0), S.piano3(1, 1, 0, 0)), 45);
});

test('distanze dal piano: il minimo su una griglia di punti del piano, il simmetrico', () => {
  for (let k = 0; k < 60; k++) {
    const n = terna(-3, 3), X = terna();
    if (lun(n) === 0) continue;
    const pi = S.piano3(...n, intero(-6, 6));
    const d = S.distanzaPuntoPiano(V(...X), pi);
    const H = arr(S.piedeSulPiano(V(...X), pi));
    assert.ok(Math.abs(S.valoreNelPiano(pi, V(...H))) < 1e-9);
    assert.ok(vicino(dist(X, H), d, 1e-9));
    // Nessun punto del piano è più vicino di d.
    const e1 = levi(n, Math.abs(n[0]) < 0.9 * lun(n) ? [1, 0, 0] : [0, 1, 0]);
    const e2 = levi(n, e1);
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
      const Y = piu(H, piu(per(i / 3 / lun(e1), e1), per(j / 3 / lun(e2), e2)));
      assert.ok(dist(X, Y) >= d - 1e-9);
    }
    const Q = arr(S.simmetricoRispettoAlPiano(V(...X), pi));
    assert.ok(Math.abs(S.valoreNelPiano(pi, V(...per(0.5, piu(X, Q))))) < 1e-9);
    assert.ok(lun(levi(meno(Q, X), n)) < 1e-9);
  }
  const pi = S.piano3(2, -2, 1, -2);
  assert.equal(S.distanzaPuntoPiano(V(6, -2, 4), pi), 6);
  assert.deepEqual(S.piedeSulPiano(V(6, -2, 4), pi), V(2, 2, 2));
  assert.deepEqual(S.simmetricoRispettoAlPiano(V(6, -2, 4), pi), V(-2, 6, 0));
  assert.equal(S.distanzaPianiParalleli(S.piano3(2, -1, 2, -3), S.piano3(4, -2, 4, 12)), 3);
  assert.throws(() => S.distanzaPianiParalleli(S.piano3(1, 0, 0, 0), S.piano3(0, 1, 0, 0)));
});

// Punti a caso su una sfera, con le coordinate sferiche.
const sullaSfera = (c, r, a, b) => piu(c, [r * Math.cos(a) * Math.cos(b), r * Math.cos(a) * Math.sin(b), r * Math.sin(a)]);

test('la sfera: equazione andata e ritorno, punti dentro e fuori, vicino e lontano', () => {
  for (let k = 0; k < 200; k++) {
    const c = terna(), r = intero(1, 7);
    const s = S.sfera(V(...c), r);
    const e = S.equazioneSfera(s);
    const back = S.daEquazione(e.D, e.E, e.F, e.G);
    assert.equal(back.tipo, 'sfera');
    assert.deepEqual(back.sfera, s);
    // Con un fattore davanti a x², y², z² il centro e il raggio non cambiano.
    const k3 = intero(2, 4);
    assert.deepEqual(S.daEquazione(k3 * e.D, k3 * e.E, k3 * e.F, k3 * e.G, k3).sfera, s);
    for (let j = 0; j < 5; j++) {
      const X = sullaSfera(c, r, caso() * 3 - 1.5, caso() * 6.3);
      assert.ok(Math.abs(X[0] ** 2 + X[1] ** 2 + X[2] ** 2 + e.D * X[0] + e.E * X[1] + e.F * X[2] + e.G) < 1e-9);
    }
    const P = terna(-9, 9);
    const atteso = dist(P, c) < r ? 'interno' : dist(P, c) > r ? 'esterno' : 'sulla';
    assert.equal(S.posizionePuntoSfera(V(...P), s), atteso);
    if (dist(P, c) > 0) {
      const vl = S.vicinoLontano(V(...P), s);
      let min = Infinity, max = 0;
      for (let i = 0; i <= 60; i++) for (let j = 0; j < 120; j++) {
        const d = dist(P, sullaSfera(c, r, -Math.PI / 2 + (Math.PI * i) / 60, (2 * Math.PI * j) / 120));
        min = Math.min(min, d); max = Math.max(max, d);
      }
      assert.ok(vl.dMin <= min + 1e-9 && vl.dMin > min - 0.2 * r, `${vl.dMin} ${min}`);
      assert.ok(vl.dMax >= max - 1e-9 && vl.dMax < max + 0.2 * r);
      assert.ok(vicino(dist(arr(vl.vicino), P), vl.dMin, 1e-9));
    }
  }
  // Gli esempi della lezione: centro (1; −2; 3), r = 3; un punto; nessun punto.
  assert.deepEqual(S.daEquazione(-2, 4, -6, 5), { tipo: 'sfera', sfera: { c: V(1, -2, 3), r: 3 }, r2: 9 });
  assert.deepEqual(S.daEquazione(-2, 4, -6, 14), { tipo: 'punto', c: V(1, -2, 3), r2: 0 });
  assert.deepEqual(S.daEquazione(-2, 4, -6, 18), { tipo: 'vuota', c: V(1, -2, 3), r2: -4 });
  assert.deepEqual(S.sferaPerDiametro(V(1, 2, 3), V(5, 6, 5)), { c: V(3, 4, 4), r: 3 });
  assert.throws(() => S.sfera(V(0, 0, 0), 0));
});

test('sfera e piano, piano tangente: i punti del cerchio stanno su entrambi', () => {
  for (let k = 0; k < 200; k++) {
    const c = terna(), r = intero(2, 7), n = terna(-3, 3);
    if (lun(n) === 0) continue;
    const s = S.sfera(V(...c), r);
    const pi = S.piano3(...n, intero(-12, 12));
    const d = Math.abs(sc(n, c) + pi.d) / lun(n);
    const sez = S.sezionePiano(s, pi);
    assert.equal(sez.tipo, d < r - 1e-9 ? 'cerchio' : d > r + 1e-9 ? 'esterno' : 'tangente');
    if (sez.tipo === 'cerchio') {
      for (const X of S.cerchio3(sez.centro, V(...n), sez.raggio, 12)) {
        assert.ok(Math.abs(dist(arr(X), c) - r) < 1e-9);
        assert.ok(Math.abs(S.valoreNelPiano(pi, X)) < 1e-9);
      }
    }
    // Il piano tangente in un punto della sfera: dista r dal centro e passa per il punto.
    const u = terna(-3, 3);
    if (lun(u) === 0) continue;
    const Pn = piu(c, per(r / lun(u), u));
    if (Pn.some((x) => Math.abs(x - Math.round(x)) > 1e-9)) continue;
    const tg = S.pianoTangente(s, V(...Pn.map(Math.round)));
    assert.ok(vicino(S.distanzaPuntoPiano(V(...c), tg), r, 1e-9));
  }
  assert.deepEqual(S.sezionePiano(S.sfera(V(0, 0, 0), 5), S.piano3(0, 0, 1, -3)), { tipo: 'cerchio', centro: V(0, 0, 3), raggio: 4, d: 3 });
  assert.deepEqual(S.pianoTangente(S.sfera(V(1, 2, 2), 3), V(0, 4, 4)), S.piano3(1, -2, -2, 16));
  assert.throws(() => S.pianoTangente(S.sfera(V(1, 2, 2), 3), V(1, 2, 2)));
});

test('retta e sfera: Δ decide come la distanza dal centro; i punti stanno sulla sfera', () => {
  for (let k = 0; k < 300; k++) {
    const c = terna(), r = intero(1, 6), p = terna(-8, 8), u = terna(-3, 3);
    if (lun(u) === 0) continue;
    const s = S.sfera(V(...c), r);
    const res = S.rettaSfera(S.retta3(V(...p), V(...u)), s);
    const d = lun(levi(meno(c, p), u)) / lun(u);
    assert.equal(res.tipo, d < r - 1e-9 ? 'secante' : d > r + 1e-9 ? 'esterna' : 'tangente', `${d} ${r}`);
    assert.equal(res.punti.length, { secante: 2, tangente: 1, esterna: 0 }[res.tipo]);
    for (const X of res.punti) assert.ok(Math.abs(dist(arr(X), c) - r) < 1e-9);
  }
  const res = S.rettaSfera(S.retta3(V(1, 0, 2), V(0, 1, 0)), S.sfera(V(0, 0, 0), 3));
  assert.deepEqual(res.punti, [V(1, -2, 2), V(1, 2, 2)]);
  assert.deepEqual([res.a, res.b, res.c, res.delta], [1, 0, -4, 16]);
});

test('due sfere, GPS e piano assiale: punti costruiti prima e ritrovati', () => {
  for (let k = 0; k < 200; k++) {
    const c1 = terna(), c2 = terna(), r1 = intero(1, 6), r2 = intero(1, 6);
    const d = dist(c1, c2);
    const ds = S.dueSfere(S.sfera(V(...c1), r1), S.sfera(V(...c2), r2));
    const atteso = d === 0 ? 'concentriche' : d > r1 + r2 ? 'separate' : d < Math.abs(r1 - r2) ? 'una dentro l’altra' : d === r1 + r2 || d === Math.abs(r1 - r2) ? 'tangenti' : 'cerchio';
    assert.equal(ds.tipo, atteso);
    if (ds.tipo === 'cerchio') {
      for (const X of S.cerchio3(ds.centro, S.normale(ds.piano), ds.raggio, 9)) {
        assert.ok(Math.abs(dist(arr(X), c1) - r1) < 1e-9 && Math.abs(dist(arr(X), c2) - r2) < 1e-9);
      }
    }
    if (ds.tipo === 'tangenti') {
      assert.ok(Math.abs(dist(arr(ds.punto), c1) - r1) < 1e-9 && Math.abs(dist(arr(ds.punto), c2) - r2) < 1e-9);
    }
  }
  const ds = S.dueSfere(S.sfera(V(0, 0, 0), 5), S.sfera(V(0, 6, 0), 5));
  assert.deepEqual(ds, { tipo: 'cerchio', piano: S.piano3(0, 1, 0, -3), centro: V(0, 3, 0), raggio: 4 });
  // Il GPS: tre « satelliti » e le loro distanze da un punto X noto: X è fra le soluzioni.
  for (let k = 0; k < 100; k++) {
    const X = terna();
    const C = [terna(-9, 9), terna(-9, 9), terna(-9, 9)];
    if (Math.abs(sc(meno(C[2], C[0]), levi(meno(C[1], C[0]), [0, 0, 1]))) < 1) continue;
    const sf = C.map((c) => S.sfera(V(...c), dist(c, X) || 1));
    if (C.some((c) => dist(c, X) === 0)) continue;
    const sol = S.trilaterazione(...sf);
    if (lun(levi(meno(C[1], C[0]), meno(C[2], C[0]))) === 0) continue;
    assert.ok(sol.some((P) => dist(arr(P), X) < 1e-6), `${X} non trovato fra ${JSON.stringify(sol)}`);
  }
  // Il piano assiale: ogni suo punto è equidistante da A e da B.
  for (let k = 0; k < 100; k++) {
    const a = terna(), b = terna();
    if (dist(a, b) === 0) continue;
    const pi = S.pianoAssiale(V(...a), V(...b));
    const n = [pi.a, pi.b, pi.c];
    const e1 = levi(n, Math.abs(n[0]) < 0.9 * lun(n) ? [1, 0, 0] : [0, 1, 0]);
    const M = per(0.5, piu(a, b));
    for (const t of [-2, 0.5, 3]) {
      const Y = piu(M, per(t, e1));
      assert.ok(Math.abs(S.valoreNelPiano(pi, V(...Y))) < 1e-9);
      assert.ok(Math.abs(dist(Y, a) - dist(Y, b)) < 1e-9);
    }
  }
  assert.deepEqual(S.pianoAssiale(V(2, 0, 1), V(2, 6, 1)), S.piano3(0, 1, 0, -3));
  // La sfera per quattro punti: il centro è alla stessa distanza da tutti.
  const sf = S.sferaPerQuattroPunti(V(0, 0, 0), V(4, 0, 0), V(0, 6, 0), V(0, 0, 2));
  assert.deepEqual(sf.c, V(2, 3, 1));
  assert.ok(vicino(sf.r ** 2, 14, 1e-9));
  assert.equal(S.sferaPerQuattroPunti(V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(1, 1, 0)), null);
});

test('la Terra: coordinate, distanze con la formula dell’emisenoverso, il « tunnel » Lugano–Zurigo', () => {
  const R = S.RAGGIO_TERRA_KM;
  assert.equal(R, 6371);
  assert.deepEqual(S.daGeografiche(90, 0), V(0, 0, R));
  assert.deepEqual(S.daGeografiche(0, 90), V(0, R, 0));
  const hav = (f1, l1, f2, l2) => {
    const g = Math.PI / 180;
    const h = Math.sin(((f2 - f1) * g) / 2) ** 2 + Math.cos(f1 * g) * Math.cos(f2 * g) * Math.sin(((l2 - l1) * g) / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  for (let k = 0; k < 200; k++) {
    const f1 = caso() * 180 - 90, l1 = caso() * 360 - 180, f2 = caso() * 180 - 90, l2 = caso() * 360 - 180;
    assert.ok(Math.abs(S.distanzaArco(f1, l1, f2, l2) - hav(f1, l1, f2, l2)) < 1e-6);
    assert.ok(S.distanzaCorda(f1, l1, f2, l2) <= S.distanzaArco(f1, l1, f2, l2) + 1e-9);
    assert.ok(vicino(lun(arr(S.daGeografiche(f1, l1))), R, 1e-6));
  }
  // swisstopo (api3.geo.admin.ch, comuni): Lugano 46.0294° N 8.9889° E, Zurigo 47.3772° N 8.5273° E.
  const lug = [46.0294303894043, 8.988879203796387];
  const zur = [47.37721252441406, 8.527311325073242];
  const arco = S.distanzaArco(...lug, ...zur);
  const corda = S.distanzaCorda(...lug, ...zur);
  assert.equal(Math.round(arco * 10) / 10, 153.9);
  assert.equal(Math.round((arco - corda) * 1000 * 10) / 10, 3.7);
  assert.equal(Math.round(S.raggioParallelo(lug[0])), 4423);
  assert.equal(Math.round(S.lunghezzaParallelo(lug[0]) / 100) * 100, 27800);
});

test('la vista: assi dello schermo ortonormali, una sfera diventa un cerchio di raggio scala · r', () => {
  const v = S.vista(30, 20, 40, 100, 200);
  const { destra, su, verso } = S.assiSchermo(v);
  for (const [a, b, atteso] of [[destra, destra, 1], [su, su, 1], [verso, verso, 1], [destra, su, 0], [destra, verso, 0], [su, verso, 0]]) {
    assert.ok(vicino(sc(arr(a), arr(b)), atteso, 1e-12));
  }
  // Il contorno: la distanza proiettata dal centro arriva al più a scala · r, e ci arriva.
  const c = [2, 3, 4];
  const C = S.proietta(v, V(...c));
  let max = 0;
  for (let i = 0; i <= 90; i++) for (let j = 0; j < 180; j++) {
    const X = sullaSfera(c, 3, -Math.PI / 2 + (Math.PI * i) / 90, (2 * Math.PI * j) / 180);
    const p = S.proietta(v, V(...X));
    max = Math.max(max, Math.hypot(p.x - C.x, p.y - C.y));
  }
  assert.ok(max <= 120 + 1e-9 && max > 119.9);
  // Chi guarda sta dalla parte positiva dei piani con la normale a componenti positive.
  assert.equal(S.latoDiChiGuarda(v, S.piano3(1, 1, 1, -6)), 1);
  assert.equal(S.latoDiChiGuarda(v, S.piano3(-1, -1, -1, 6)), -1);
});

// ---------------------------------------------------------------------------
// Secondo: le figure, rilette dal disegno
// ---------------------------------------------------------------------------

const testiDi = (nome) => prims(nome).filter((q) => q.t === 'testo');
const scrittaCon = (nome, t) => testiDi(nome).find((q) => q.testo === t);
const puntini = (nome) => prims(nome).filter((q) => q.t === 'cerchio' && q.r <= 5);

// La direzione da cui guarda una figura, letta dagli assi disegnati: l'asse x
// scende a sinistra con tan αx = sin θ cos φ / sin φ, l'asse y scende a destra
// con tan αy = sin θ sin φ / cos φ, l'asse z è verticale.
function vistaDagliAssi(nome) {
  const frecce = grezze(nome).filter((q) => q.t === 'freccia');
  const dir = {};
  for (const n of ['x', 'y', 'z']) {
    const t = testiDi(nome).find((q) => q.testo === n && q.corsivo);
    if (!t) return null;
    const f = frecce.reduce((m, q) => (!m || Math.hypot(q.a.x - t.p.x, q.a.y - t.p.y) < Math.hypot(m.a.x - t.p.x, m.a.y - t.p.y) ? q : m), null);
    dir[n] = { x: f.a.x - f.da.x, y: f.a.y - f.da.y };
  }
  assert.ok(Math.abs(dir.z.x) < 0.2 && dir.z.y < 0, `${nome}: l'asse z non è verticale`);
  const ax = dir.x.y / -dir.x.x;
  const ay = dir.y.y / dir.y.x;
  const theta = (Math.asin(Math.sqrt(ax * ay)) * 180) / Math.PI;
  const phi = (Math.atan(Math.sqrt(ay / ax)) * 180) / Math.PI;
  return { phi, theta };
}

// La proiezione scritta qui da capo, dati φ, θ, la scala e l'origine.
function proiezione(phi, theta) {
  const f = (phi * Math.PI) / 180, t = (theta * Math.PI) / 180;
  const R = [-Math.sin(f), Math.cos(f), 0];
  const U = [-Math.sin(t) * Math.cos(f), -Math.sin(t) * Math.sin(f), Math.cos(t)];
  return (s, ox, oy) => (p) => ({ x: ox + s * sc(R, p), y: oy - s * sc(U, p) });
}
const VISTA = { phi: 30, theta: 20 };

// Scala e origine dai punti segnati, con i minimi quadrati: x = ox + s·X, y = oy − s·Y.
function adatta(coppie) {
  const base = proiezione(VISTA.phi, VISTA.theta)(1, 0, 0);
  const righe = [];
  for (const [p3, p2] of coppie) {
    const q = base(p3);
    righe.push([q.x, 1, 0, p2.x]);
    righe.push([q.y, 0, 1, p2.y]);
  }
  const N = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (const r of righe) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) N[i][j] += r[i] * r[j];
  for (let c = 0; c < 3; c++) {
    let p = c;
    for (let r = c + 1; r < 3; r++) if (Math.abs(N[r][c]) > Math.abs(N[p][c])) p = r;
    [N[c], N[p]] = [N[p], N[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const k = N[r][c] / N[c][c]; for (let j = c; j < 4; j++) N[r][j] -= k * N[c][j]; }
  }
  const [s, ox, oy] = [N[0][3] / N[0][0], N[1][3] / N[1][1], N[2][3] / N[2][2]];
  return { s, ox, oy, pr: proiezione(VISTA.phi, VISTA.theta)(s, ox, oy) };
}

// I punti con un nome nelle lezioni, copiati qui: il puntino più vicino al
// nome dà la posizione disegnata.
const PUNTI = {
  'mat-sp-riferimento': { P: [3, 4, 2], A: [3, 4, 0], B: [3, 0, 2], C: [0, 4, 2] },
  'mat-sp-angoli': { P: [2, 3, 6] },
  'mat-sp-retta': { 't = 0': [4, 0, 1], 't = 1': [2, 2, 2], 't = 2': [0, 4, 3] },
  'mat-sp-piano': { 6: [6, 0, 0], 4: [0, 4, 0], 2: [0, 0, 2] },
  'mat-sp-retta-piano': { Q: [1, 2, 2], 8: [0, 0, 8] },
  'mat-sp-distanze': { P: [6, -2, 4], H: [2, 2, 2], 'P′': [-2, 6, 0] },
  'mat-sp-verifica': { O: [0, 0, 0], A: [6, 0, 0], B: [0, 6, 0], C: [0, 0, 6], H: [2, 2, 2] },
  'mat-sf-equazione': { C: [2, 3, 4], P: [4, 5, 3] },
  'mat-sf-punto': { O: [0, 0, 0], P: [1, 2, 2], Q: [3, 0, 4], R: [-2, 6, 3] },
  'mat-sf-piano': { O: [0, 0, 0], H: [0, 0, 3], M: [0, 4, 3] },
  'mat-sf-tangente': { C: [1, 2, 2], P: [0, 4, 4] },
  'mat-sf-retta': { O: [0, 0, 0], A: [1, -2, 2], B: [1, 2, 2], M: [1, 0, 2] },
  'mat-sf-due-sfere': { 'C₁': [0, 0, 0], 'C₂': [0, 6, 0], H: [0, 3, 0], M: [0, 3, 4] },
  'mat-sf-terra': { O: [0, 0, 0], N: [0, 0, 1] },
  'mat-sf-luoghi': { A: [2, 0, 1], B: [2, 6, 1], M: [2, 3, 1], P: [-1, 3, 4] },
  'mat-sf-verifica': { O: [0, 0, 0], C: [1, -2, 2], H: [1, -2, 0] },
};
// I punti che servono a ricavare la scala quando i nomi non bastano: le code
// degli assi (l'origine) e le punte di frecce note.
function origineAssi(nome) {
  const frecce = grezze(nome).filter((q) => q.t === 'freccia');
  const code = frecce.map((q) => `${q.da.x},${q.da.y}`);
  const conta = {};
  for (const c of code) conta[c] = (conta[c] ?? 0) + 1;
  const [k, n] = Object.entries(conta).sort((a, b) => b[1] - a[1])[0] ?? [];
  if (!k || n < 3) return null;
  const [x, y] = k.split(',').map(Number);
  return { x, y };
}
function letta(nome) {
  const coppie = [];
  const usati = [];
  for (const [n, p3] of Object.entries(PUNTI[nome] ?? {})) {
    const t = scrittaCon(nome, String(n));
    assert.ok(t, `${nome}: manca la scritta « ${n} »`);
    const d = puntini(nome).reduce((m, q) => (!m || Math.hypot(q.c.x - t.p.x, q.c.y - t.p.y) < Math.hypot(m.c.x - t.p.x, m.c.y - t.p.y) ? q : m), null);
    assert.ok(d && Math.hypot(d.c.x - t.p.x, d.c.y - t.p.y) < 34, `${nome}: nessun puntino vicino a « ${n} »`);
    coppie.push([p3, d.c]);
    usati.push(n);
  }
  const o = origineAssi(nome);
  if (o && !usati.includes('O')) coppie.push([[0, 0, 0], o]);
  return { coppie, ...adatta(coppie) };
}
const residuo = (pr, coppie) => Math.max(...coppie.map(([p3, p2]) => { const q = pr(p3); return Math.hypot(q.x - p2.x, q.y - p2.y); }));

test('tutte le figure con gli assi guardano dalla stessa parte: azimut 30°, altezza 20°', () => {
  const conAssi = NOMI.filter((n) => vistaDagliAssi(n));
  assert.ok(conAssi.length >= 7, conAssi.join(', '));
  for (const n of conAssi) {
    const v = vistaDagliAssi(n);
    assert.ok(Math.abs(v.phi - VISTA.phi) < 0.6 && Math.abs(v.theta - VISTA.theta) < 0.6, `${n}: φ = ${v.phi}, θ = ${v.theta}`);
  }
  assert.deepEqual(FS.VISTA, VISTA);
});

test('ogni punto segnato sta dove la lezione dice, a meno di un pixel', () => {
  for (const n of Object.keys(PUNTI)) {
    const { coppie, s, pr } = letta(n);
    assert.ok(coppie.length >= 2, n);
    assert.ok(s > 10, `${n}: scala ${s}`);
    assert.ok(residuo(pr, coppie) < 1, `${n}: scarto ${residuo(pr, coppie).toFixed(2)} px`);
  }
});

// Le sfere disegnate: un cerchio grande con il centro nella proiezione del
// centro e il raggio uguale a scala · r.
function sfere(nome) { return prims(nome).filter((q) => q.t === 'cerchio' && q.r > 20); }

test('le sfere: centro e raggio giusti, e i cerchi sopra stanno sulla sfera', () => {
  const casi = {
    'mat-sf-equazione': [[2, 3, 4], 3], 'mat-sf-punto': [[0, 0, 0], 5], 'mat-sf-piano': [[0, 0, 0], 5], 'mat-sf-tangente': [[1, 2, 2], 3],
    'mat-sf-retta': [[0, 0, 0], 3], 'mat-sf-due-sfere': [[0, 0, 0], 5], 'mat-sf-terra': [[0, 0, 0], 1], 'mat-sf-verifica': [[1, -2, 2], 3],
  };
  for (const [n, [c, r]] of Object.entries(casi)) {
    const { s, pr } = letta(n);
    const q = pr(c);
    const cerchio = sfere(n).find((x) => Math.hypot(x.c.x - q.x, x.c.y - q.y) < 1.5);
    assert.ok(cerchio, `${n}: manca la sfera`);
    assert.ok(Math.abs(cerchio.r - s * r) < 1, `${n}: raggio ${cerchio.r} invece di ${s * r}`);
  }
  // Due sfere: la seconda, di centro (0; 6; 0).
  const ds = letta('mat-sf-due-sfere');
  const q2 = ds.pr([0, 6, 0]);
  assert.ok(sfere('mat-sf-due-sfere').some((x) => Math.hypot(x.c.x - q2.x, x.c.y - q2.y) < 1.5 && Math.abs(x.r - 5 * ds.s) < 1));
});

// I punti di un tracciato disegnato.
const puntiPath = (q) => [...q.d.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
// Ogni punto disegnato sta vicino (1,2 px) alla proiezione di un cerchio dello spazio.
function sulCerchio(pr, c, n, rho, pts) {
  const u = per(1 / lun(n), n);
  const aiuto = Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const e1 = per(1 / lun(levi(u, aiuto)), levi(u, aiuto));
  const e2 = levi(u, e1);
  const giro = Array.from({ length: 720 }, (_, k) => pr(piu(c, piu(per(rho * Math.cos(k * Math.PI / 360), e1), per(rho * Math.sin(k * Math.PI / 360), e2)))));
  return pts.every((p) => giro.some((g) => Math.hypot(g.x - p.x, g.y - p.y) < 1.2));
}

test('i cerchi dello spazio: sezione z = 3 di raggio 4, cerchio comune di raggio 4, sezione √5 della verifica', () => {
  const casi = [
    ['mat-sf-piano', 'rosso', [0, 0, 3], [0, 0, 1], Math.sqrt(25 - 9)],
    ['mat-sf-due-sfere', 'rosso', [0, 3, 0], [0, 1, 0], Math.sqrt(25 - 9)],
    ['mat-sf-verifica', 'rosso', [1, -2, 0], [0, 0, 1], Math.sqrt(9 - 4)],
    ['mat-sf-equazione', 'blu', [2, 3, 4], [0, 0, 1], 3],
  ];
  for (const [n, tinta, c, nn, rho] of casi) {
    const { pr } = letta(n);
    const pezzi = prims(n).filter((q) => q.t === 'path' && q.bordo === tinta);
    assert.ok(pezzi.length >= 2, `${n}: il cerchio ha un pezzo davanti e uno dietro`);
    const tutti = pezzi.flatMap(puntiPath);
    assert.ok(tutti.length > 60);
    assert.ok(sulCerchio(pr, c, nn, rho, tutti), `${n}: il cerchio ${tinta} non è quello della lezione`);
    // Il pezzo pieno è quello verso chi guarda, il tratteggiato quello dietro.
    const pieni = pezzi.filter((q) => !q.tratteggio).flatMap(puntiPath);
    const dietro = pezzi.filter((q) => q.tratteggio).flatMap(puntiPath);
    assert.ok(pieni.length > 10 && dietro.length > 10);
    const yMedio = (l) => l.reduce((s, p) => s + p.y, 0) / l.length;
    if (nn[2] === 1) assert.ok(yMedio(pieni) > yMedio(dietro), `${n}: il mezzo cerchio davanti sta sotto, visto dall'alto`);
  }
});

test('Sarrus: i prodotti scritti sono quelli delle diagonali lette nella griglia, e il determinante è giusto', () => {
  const n = 'mat-sp-misto';
  const { x0, y0, dx, dy } = FS.SARRUS;
  const cella = (r, c) => testiDi(n).find((q) => q.p.x === x0 + c * dx && q.p.y === y0 + r * dy);
  const m = [0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => Number(cella(r, c).testo)));
  for (let r = 0; r < 3; r++) { assert.equal(m[r][3], m[r][0]); assert.equal(m[r][4], m[r][1]); }
  const segno = (t) => (t === '0' ? 0 : Number(t.replace('−', '-').replace('+', '')));
  for (let k = 0; k < 3; k++) {
    const giu = testiDi(n).find((q) => q.p.x === x0 + (k + 2) * dx && q.p.y > y0 + 2 * dy);
    const su = testiDi(n).find((q) => q.p.x === x0 + (k + 2) * dx && q.p.y < y0);
    assert.equal(segno(giu.testo), m[0][k] * m[1][k + 1] * m[2][k + 2]);
    assert.equal(0 - segno(su.testo) + 0, m[2][k] * m[1][k + 1] * m[0][k + 2]);
  }
  const det = leibniz(m.map((r) => r.slice(0, 3)));
  const ultima = testiDi(n).find((q) => q.testo.startsWith('det'));
  assert.equal(Number(ultima.testo.split('=').pop().trim()), det);
  assert.equal(det, 25);
  // Le diagonali: tre verdi che scendono, tre rosse che salgono, a due pezzi.
  const linee = prims(n).filter((q) => q.t === 'linea');
  assert.equal(linee.filter((q) => q.tinta === 'verde' && q.a.y > q.da.y && q.a.x > q.da.x).length, 6);
  assert.equal(linee.filter((q) => q.tinta === 'rosso' && q.a.y < q.da.y && q.a.x > q.da.x).length, 6);
});

// Una freccia disegnata che parte da « da » ed è la proiezione del vettore w.
function frecciaDi(nome, pr, da, w, tinta) {
  const a = pr(da);
  const b = pr(piu(da, w));
  return grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta)).find((q) =>
    Math.hypot(q.da.x - a.x, q.da.y - a.y) < 1 && Math.hypot(q.a.x - b.x, q.a.y - b.y) < 1);
}

test('il riferimento: il segmento verde da P all’asse z è lungo 5, come √(3² + 4²)', () => {
  const n = 'mat-sp-riferimento';
  const { pr } = letta(n);
  const P = [3, 4, 2];
  const K = [0, 0, P[2]];
  const verde = prims(n).find((q) => q.t === 'linea' && q.tinta === 'verde');
  const [a, b] = [pr(P), pr(K)];
  assert.ok(Math.hypot(verde.da.x - a.x, verde.da.y - a.y) < 1 && Math.hypot(verde.a.x - b.x, verde.a.y - b.y) < 1);
  const t = testiDi(n).find((q) => q.tinta === 'verde' && /^\d+$/.test(q.testo));
  assert.equal(Number(t.testo), Math.hypot(P[0], P[1]));
  // I numeri sugli assi sono le coordinate di P, vicino al loro punto.
  for (const [testo, Q] of [['3', [3, 0, 0]], ['4', [0, 4, 0]], ['2', [0, 0, 2]]]) {
    const q = pr(Q);
    const s = scrittaCon(n, testo);
    assert.ok(Math.hypot(s.p.x - q.x, s.p.y - q.y) < 20, testo);
  }
});

test('gli angoli direttori: ogni archetto va dal suo asse a v, e i coseni scritti sono quelli di v', () => {
  const n = 'mat-sp-angoli';
  const v = [2, 3, 6];
  const L = lun(v);
  // La scala: dall'origine degli assi e dal punto P.
  const { pr } = letta(n);
  const O = pr([0, 0, 0]);
  for (const [tinta, asse, lettera, comp] of [['ocra', [1, 0, 0], 'α', 0], ['verde', [0, 1, 0], 'β', 1], ['viola', [0, 0, 1], 'γ', 2]]) {
    const arco = prims(n).find((q) => q.t === 'path' && q.bordo === tinta);
    const pts = puntiPath(arco);
    const primo = pts[0];
    const unoSull = pr(asse);
    const r = Math.hypot(primo.x - O.x, primo.y - O.y) / Math.hypot(unoSull.x - O.x, unoSull.y - O.y);
    const atteso = pr(per(r, asse));
    assert.ok(Math.hypot(primo.x - atteso.x, primo.y - atteso.y) < 1.2, `${lettera}: l'arco non parte dal suo asse`);
    const ultimo = pts[pts.length - 1];
    const finale = pr(per(r / L, v));
    assert.ok(Math.hypot(ultimo.x - finale.x, ultimo.y - finale.y) < 1.2, `${lettera}: l'arco non arriva a v`);
    assert.ok(sulCerchio(pr, [0, 0, 0], levi(asse, v), r, pts), `${lettera}: l'arco non sta nel piano di v e dell'asse`);
    assert.equal(scrittaCon(n, lettera).tinta, tinta);
    const cos = testiDi(n).find((q) => q.testo.startsWith(`cos ${lettera}`));
    assert.equal(cos.tinta, tinta);
    const [num, den] = cos.testo.split('=')[1].trim().split('/').map(Number);
    assert.equal(num / den, v[comp] / L);
  }
  assert.ok(scrittaCon(n, `|v| = ${L}`));
});

test('il prodotto vettoriale: le tre frecce, il parallelogramma, la lunghezza 7', () => {
  const n = 'mat-sp-vettoriale';
  const u = [2, 0, -1], v = [2, 3, 0];
  const w = levi(u, v);
  // Qui la scala si ricava dalle tre frecce che partono dall'origine.
  const frecce = grezze(n).filter((q) => q.t === 'freccia');
  const o = origineAssi(n);
  assert.ok(o);
  const coppie = [[[0, 0, 0], o]];
  for (const [vet, tinta] of [[u, 'blu'], [v, 'blu'], [w, 'rosso']]) {
    const base = proiezione(VISTA.phi, VISTA.theta)(1, 0, 0)(vet);
    const diff = (q) => { const d = Math.atan2(q.a.y - q.da.y, q.a.x - q.da.x) - Math.atan2(base.y, base.x); return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
    const f = frecce.find((q) => q.tinta === tinta && diff(q) < 0.02);
    assert.ok(f, `manca la freccia ${vet}`);
    coppie.push([vet, f.a]);
  }
  const { pr } = adatta(coppie);
  assert.ok(residuo(pr, coppie) < 1);
  for (const [vet, tinta] of [[u, 'blu'], [v, 'blu'], [w, 'rosso']]) assert.ok(frecciaDi(n, pr, [0, 0, 0], vet, tinta));
  assert.equal(lun(w), 7);
  const par = prims(n).find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  [[0, 0, 0], u, piu(u, v), v].forEach((p, i) => { const q = pr(p); assert.ok(Math.hypot(q.x - par.punti[i].x, q.y - par.punti[i].y) < 1); });
  assert.ok(scrittaCon(n, '|u × v| = 7'));
  assert.deepEqual(numeriIt('mat.sp.area7'), [lun(w)]);
});

test('la retta: v dalla A del punto t = 0, e per t = 2 il punto sta sul piano yz', () => {
  const n = 'mat-sp-retta';
  const { pr } = letta(n);
  const A = [4, 0, 1], v = [-2, 2, 1];
  assert.ok(frecciaDi(n, pr, A, v, 'rosso'));
  assert.equal(piu(A, per(2, v))[0], 0);
  assert.ok(vicino(residuo(pr, [[[0, 0, 0], origineAssi(n)]]), 0, 1));
});

test('il cubo: i colori dicono parallele, incidenti, sghembe, e le rette lo sono davvero', () => {
  const n = 'mat-sp-rette';
  const K = { A: [4, 0, 0], B: [4, 4, 0], C: [0, 4, 0], D: [0, 0, 0], E: [4, 0, 4], F: [4, 4, 4], G: [0, 4, 4], H: [0, 0, 4] };
  // La scala dalle lettere dei vertici: ognuna sta vicino al suo vertice.
  const linee = prims(n).filter((q) => q.t === 'linea');
  const estremi = linee.flatMap((q) => [q.da, q.a]);
  const coppie = Object.entries(K).map(([nome, p]) => {
    const t = scrittaCon(n, nome);
    const e = estremi.reduce((m, q) => (!m || Math.hypot(q.x - t.p.x, q.y - t.p.y) < Math.hypot(m.x - t.p.x, m.y - t.p.y) ? q : m), null);
    return [p, e];
  });
  const { pr } = adatta(coppie);
  assert.ok(residuo(pr, coppie) < 1);
  const spigolo = (tinta) => {
    const l = linee.find((q) => q.tinta === tinta && q.spessore >= 3);
    const vert = (pt) => Object.entries(K).find(([, p]) => { const q = pr(p); return Math.hypot(q.x - pt.x, q.y - pt.y) < 1; })[0];
    return [vert(l.da), vert(l.a)];
  };
  const tipo = ([a, b], [c, d]) => {
    const u = meno(K[b], K[a]), v = meno(K[d], K[c]);
    if (lun(levi(u, v)) === 0) return 'parallele';
    return sc(meno(K[c], K[a]), levi(u, v)) === 0 ? 'incidenti' : 'sghembe';
  };
  const rif = spigolo('base');
  assert.deepEqual(rif, ['A', 'B']);
  const chiaveDi = { blu: 'mat.sp.parallele', verde: 'mat.sp.incidenti', rosso: 'mat.sp.sghembe' };
  for (const [tinta, k] of Object.entries(chiaveDi)) {
    assert.equal(`mat.sp.${tipo(rif, spigolo(tinta))}`, k, tinta);
    assert.equal(testiDi(n).find((q) => q.chiave === k).tinta, tinta);
  }
  // Gli spigoli nascosti (quelli che toccano D) sono tratteggiati, gli altri no.
  for (const l of linee) {
    const tocca = [l.da, l.a].some((pt) => { const q = pr(K.D); return Math.hypot(q.x - pt.x, q.y - pt.y) < 1; });
    assert.equal(Boolean(l.tratteggio), tocca);
  }
});

test('i piani: intercette, normale e punto di intersezione rifatti dall’equazione', () => {
  // 2x + 3y + 6z = 12: le intercette sono 12/2, 12/3, 12/6.
  const n1 = 'mat-sp-piano';
  const l1 = letta(n1);
  assert.ok(residuo(l1.pr, l1.coppie) < 1);
  const G = per(1 / 3, [6 + 0 + 0, 0 + 4 + 0, 0 + 0 + 2]);
  const fr = grezze(n1).find((q) => q.t === 'freccia' && q.tinta === 'rosso');
  const g = l1.pr(G);
  assert.ok(Math.hypot(fr.da.x - g.x, fr.da.y - g.y) < 1, 'la normale parte dal baricentro del triangolo');
  const dirN = l1.pr(piu(G, [2, 3, 6]));
  const ang = (a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x);
  assert.ok(Math.abs(ang({ x: fr.a.x - fr.da.x, y: fr.a.y - fr.da.y }, { x: dirN.x - g.x, y: dirN.y - g.y })) < 0.02);
  assert.ok(scrittaCon(n1, '2x + 3y + 6z = 12'));
  // 2x + 2y + z = 8 e la retta t · (1; 2; 2): 2t + 4t + 2t = 8, t = 1.
  const n2 = 'mat-sp-retta-piano';
  const l2 = letta(n2);
  assert.ok(residuo(l2.pr, l2.coppie) < 1);
  const Q = [1, 2, 2];
  const rosse = prims(n2).filter((q) => q.t === 'linea' && q.tinta === 'rosso');
  const o = l2.pr([0, 0, 0]);
  const q = l2.pr(Q);
  assert.ok(rosse.some((x) => x.tratteggio && Math.hypot(x.da.x - o.x, x.da.y - o.y) < 1 && Math.hypot(x.a.x - q.x, x.a.y - q.y) < 1), 'da O a Q la retta è dietro il piano');
  assert.ok(rosse.some((x) => !x.tratteggio && Math.hypot(x.da.x - q.x, x.da.y - q.y) < 1), 'da Q in poi davanti');
  // La distanza: P = (6; −2; 4), piano 2x − 2y + z = 2.
  const val = 2 * 6 - 2 * -2 + 4 - 2;
  assert.equal(val / 3, 6);
  assert.ok(scrittaCon('mat-sp-distanze', 'd = 6'));
  // Il tetraedro: H = (2; 2; 2) sta sul piano x + y + z = 6 ed è il piede da O.
  assert.equal(2 + 2 + 2, 6);
});

test('il piano tangente: il quadrato disegnato è perpendicolare a CP e centrato in P', () => {
  const n = 'mat-sf-tangente';
  const { pr, s } = letta(n);
  const C = [1, 2, 2], P = [0, 4, 4];
  const nn = meno(P, C);
  assert.equal(lun(nn), 3);
  const quad = prims(n).find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  const p = pr(P);
  const cx = quad.punti.reduce((t, q) => t + q.x, 0) / 4, cy = quad.punti.reduce((t, q) => t + q.y, 0) / 4;
  assert.ok(Math.hypot(cx - p.x, cy - p.y) < 1);
  // I due lati: vettori dello spazio perpendicolari a n che hanno quella proiezione.
  const f = (VISTA.phi * Math.PI) / 180, t = (VISTA.theta * Math.PI) / 180;
  const R = [-Math.sin(f), Math.cos(f), 0], U = [-Math.sin(t) * Math.cos(f), -Math.sin(t) * Math.sin(f), Math.cos(t)];
  const solleva = (dxy) => {
    // R·w = dx/s, U·w = −dy/s, n·w = 0: un sistema 3 × 3 (Cramer con Leibniz).
    const m = [R, U, nn];
    const b = [dxy.x / s, -dxy.y / s, 0];
    const D = leibniz(m);
    return [0, 1, 2].map((i) => leibniz(m.map((r, k) => r.map((x, j) => (j === i ? b[k] : x)))) / D);
  };
  const l1 = solleva({ x: quad.punti[1].x - quad.punti[0].x, y: quad.punti[1].y - quad.punti[0].y });
  const l2 = solleva({ x: quad.punti[3].x - quad.punti[0].x, y: quad.punti[3].y - quad.punti[0].y });
  assert.ok(Math.abs(sc(l1, l2)) / lun(l1) / lun(l2) < 0.02, 'i lati sono perpendicolari: è un quadrato nel piano tangente');
  assert.ok(Math.abs(lun(l1) - lun(l2)) / lun(l1) < 0.02);
  // L'equazione scritta: n · X = n · P.
  assert.equal(sc(nn, P), 16);
  assert.ok(scrittaCon(n, '−x + 2y + 2z = 16'));
});

test('la Terra: P alla latitudine 40° e longitudine 50° sulla sfera di raggio 1', () => {
  const n = 'mat-sf-terra';
  const g = Math.PI / 180;
  const sul = (f, l) => [Math.cos(f * g) * Math.cos(l * g), Math.cos(f * g) * Math.sin(l * g), Math.sin(f * g)];
  const { pr, coppie } = letta(n);
  const p = pr(sul(40, 50));
  const t = scrittaCon(n, 'P');
  const d = puntini(n).reduce((m, q) => (!m || Math.hypot(q.c.x - t.p.x, q.c.y - t.p.y) < Math.hypot(m.c.x - t.p.x, m.c.y - t.p.y) ? q : m), null);
  assert.ok(Math.hypot(d.c.x - p.x, d.c.y - p.y) < 1);
  // L'equatore e il meridiano di Greenwich: cerchi massimi nei piani z = 0 e y = 0.
  for (const [tinta, nn] of [['blu', [0, 0, 1]], ['verde', [0, 1, 0]]]) {
    const pts = prims(n).filter((q) => q.t === 'path' && q.bordo === tinta).flatMap(puntiPath);
    assert.ok(pts.length > 60 && sulCerchio(pr, [0, 0, 0], nn, 1, pts), tinta);
  }
  assert.ok(coppie.length >= 2);
  assert.deepEqual(FS.TERRA, { lat: 40, lon: 50 });
});

test('il piano assiale: P è alla stessa distanza da A e da B, M è il punto medio', () => {
  const A = [2, 0, 1], B = [2, 6, 1], P = [-1, 3, 4];
  assert.equal(dist(P, A), dist(P, B));
  assert.deepEqual(per(0.5, piu(A, B)), [2, 3, 1]);
  const n = 'mat-sf-luoghi';
  const { pr, coppie } = letta(n);
  assert.ok(residuo(pr, coppie) < 1);
  // I segni di uguale: uno su AM e MB, due su PA e PB.
  const segni = grezze(n).filter((q) => q.t === 'segni');
  assert.deepEqual(segni.map((q) => q.quanti ?? 1).sort(), [1, 1, 2, 2]);
});

test('le altre sfere: i numeri scritti vengono dai conti', () => {
  // Punto e sfera: |OP| = 3, |OQ| = 5, |OR| = 7 con r = 5.
  assert.deepEqual([[1, 2, 2], [3, 0, 4], [-2, 6, 3]].map((p) => lun(p)), [3, 5, 7]);
  for (const [k, d] of [['mat.sp.interno', 3], ['mat.sp.sulla', 5], ['mat.sp.esterno', 7]]) assert.deepEqual(numeriIt(k), [d, 5]);
  // Sezione: √(25 − 3²) = 4. Due sfere: d = 6, metà 3, √(25 − 9) = 4.
  assert.ok(scrittaCon('mat-sf-piano', 'ρ = 4') && scrittaCon('mat-sf-due-sfere', 'ρ = 4'));
  // La retta secante: (1)² + t² + (2)² = 9, t = ±2; la distanza del centro √(1 + 4).
  const r = S.rettaSfera(S.retta3(V(1, 0, 2), V(0, 1, 0)), S.sfera(V(0, 0, 0), 3));
  assert.deepEqual(r.t, [-2, 2]);
  // La verifica: x² + y² + z² − 2x + 4y − 4z = 0 → centro (1; −2; 2), r² = 1 + 4 + 4 = 9.
  const ver = S.daEquazione(-2, 4, -4, 0);
  assert.deepEqual(ver.sfera, { c: V(1, -2, 2), r: 3 });
  assert.equal(S.distanzaPuntoPiano(V(1, -2, 2), S.piano3(0, 0, 1, 0)), 2);
  assert.equal(9 - 4, 5);
  // Tre casi: r² = 9, 0, −4, come daEquazione con G = 5, 14, 18.
  assert.deepEqual([5, 14, 18].map((G) => S.daEquazione(-2, 4, -6, G).r2), FS.TRE_CASI.r2);
  for (const [i, r2] of FS.TRE_CASI.r2.entries()) assert.ok(scrittaCon('mat-sf-centro', `r² = ${String(r2).replace('-', '−')}`), i);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 33 chiavi, gli stessi numeri nelle quattro lingue, i termini delle scuole', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.sp.'));
  assert.equal(chiavi.length, 33);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang})`);
  }
  assert.equal(DICT.de['mat.sp.sghembe'], 'windschief');
  assert.equal(DICT.fr['mat.sp.sghembe'], 'non coplanaires');
  assert.equal(DICT.en['mat.sp.sghembe'], 'skew');
  assert.match(DICT.de['mat.sp.pianoAssiale'], /Mittelnormalebene/);
  assert.match(DICT.fr['mat.sp.pianoAssiale'], /plan médiateur/);
  // Le chiavi usate dalle figure ci sono tutte, e nessuna è avanzata.
  const usate = new Set(NOMI.flatMap((n) => [...grezze(n).map((q) => q.chiave), F.figura(n).didascaliaChiave]).filter(Boolean));
  assert.deepEqual([...usate].filter((k) => !DICT.it[k]), []);
  assert.deepEqual(chiavi.filter((k) => !usate.has(k)), []);
});

// ---------------------------------------------------------------------------
// Quarto: la posa delle scritte
// ---------------------------------------------------------------------------

// I nomi degli assi stanno di proposito vicino alla punta della freccia; i
// numeri della griglia di Sarrus stanno di proposito fra i pezzi di diagonale.
const nomeAsse = (e) => e.t === 'testo' && e.corsivo === true && ['x', 'y', 'z'].includes(e.testo);
const puntino = (e) => e.t === 'cerchio' && e.r <= 6;
function senza(nome, togli) {
  const out = [];
  for (const q of grezze(nome)) for (const e of F.espandi([q])) out.push(togli(e) ? { t: 'nulla' } : e);
  return out;
}

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, una freccia o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => nomeAsse(e) || puntino(e)), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), FS.DISEGNATE.slice().sort());
  assert.equal(NOMI.length, 20);
});
