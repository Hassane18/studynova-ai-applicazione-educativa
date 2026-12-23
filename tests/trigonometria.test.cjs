// I controlli del 2º anno di liceo: trigonometria e funzioni goniometriche.
//
// Primo: gli attrezzi (trigonometria.ts), rifatti per un'altra strada:
// triangoli costruiti con le coordinate e misurati, archi misurati con una
// spezzata, aree contate con la formula di Gauss, equazioni risolte
// scorrendo l'angolo grado per grado, periodi cercati spostando la curva.
// Secondo: ogni figura, riletta dal disegno (angoli misurati sui vertici,
// lunghezze divise per l'unità, curve confrontate con le formule scritte qui).
// Terzo: le parole delle quattro lingue dicono gli stessi numeri.
// Quarto: nessuna scritta tocca un'altra scritta, una linea o un colore pieno.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const T = require(path.join(dir, 'geometry', 'trigonometria.js'));
const FT = require(path.join(dir, 'geometry', 'figureTrigonometria.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-(tr|gn)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const rad = (g) => (g * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
// L'angolo in v fra le direzioni verso a e verso b, in gradi (fra 0 e 180).
const angolo = (v, a, b) => {
  const u = { x: a.x - v.x, y: a.y - v.y };
  const w = { x: b.x - v.x, y: b.y - v.y };
  const c = (u.x * w.x + u.y * w.y) / (Math.hypot(u.x, u.y) * Math.hypot(w.x, w.y));
  return deg(Math.acos(Math.max(-1, Math.min(1, c))));
};
// L'area di un poligono con la formula di Gauss (dei lacci).
const area = (pt) => Math.abs(pt.reduce((s, p, i) => { const q = pt[(i + 1) % pt.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
// Un punto ruotato attorno all'origine con la matrice di rotazione costruita
// passo per passo: 1° alla volta (o quel che resta), senza chiedere a
// Math.sin l'angolo intero.
function ruota(p, g) {
  const passi = Math.ceil(Math.abs(g));
  const d = rad(g / (passi || 1));
  const c = Math.cos(d); const s = Math.sin(d);
  let q = { ...p };
  for (let i = 0; i < passi; i++) q = { x: c * q.x - s * q.y, y: s * q.x + c * q.y };
  return q;
}

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('gradi e radianti: andata e ritorno, e le frazioni di π ridotte ai minimi termini', () => {
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  for (let g = -720; g <= 720; g += 15) {
    assert.ok(vicino(T.gradi(T.radianti(g)), g, 1e-9));
    const [n, d] = T.frazioneDiPi(g);
    assert.ok(d > 0 && (n === 0 ? d === 1 : mcd(Math.abs(n), d) === 1), `${g}°: ${n}/${d}`);
    assert.ok(vicino((n * Math.PI) / d, T.radianti(g), 1e-12), `${g}°`);
  }
  assert.equal(T.scriviPi(30), 'π/6');
  assert.equal(T.scriviPi(90), 'π/2');
  assert.equal(T.scriviPi(150), '5π/6');
  assert.equal(T.scriviPi(180), 'π');
  assert.equal(T.scriviPi(270), '3π/2');
  assert.equal(T.scriviPi(360), '2π');
  assert.equal(T.scriviPi(-90), '−π/2');
  assert.equal(T.scriviPi(0), '0');
  assert.throws(() => T.frazioneDiPi(22.5));
});

test('archi e settori: la lunghezza misurata con una spezzata, l’area con la formula di Gauss', () => {
  for (const [r, g] of [[1, 57.29577951308232], [5, 90], [6, 60], [10, 72], [3, 200]]) {
    const n = 20000;
    const pt = Array.from({ length: n + 1 }, (_, i) => ({ x: r * Math.cos((rad(g) * i) / n), y: r * Math.sin((rad(g) * i) / n) }));
    let l = 0;
    for (let i = 0; i < n; i++) l += dist(pt[i], pt[i + 1]);
    assert.ok(vicino(T.arco(r, T.radianti(g)), l, 1e-6), `arco ${r}, ${g}°`);
    assert.ok(vicino(T.settore(r, T.radianti(g)), area([{ x: 0, y: 0 }, ...pt]), 1e-6), `settore ${r}, ${g}°`);
  }
  // Un arco lungo quanto il raggio è un radiante, cioè circa 57,3°.
  assert.ok(vicino(T.gradi(T.arco(4, 1) / 4), 57.29577951308232, 1e-12));
  assert.throws(() => T.arco(0, 1));
  assert.throws(() => T.settore(-2, 1));
});

test('triangolo rettangolo: i risultati del risolutore, controllati su un triangolo costruito nel piano', () => {
  const r = casuale(3);
  for (let prova = 0; prova < 200; prova++) {
    const a = 0.5 + r() * 20;
    const b = 0.5 + r() * 20;
    // A nell'origine, B sull'asse x, C sopra B: l'angolo retto è in B.
    const P = { A: { x: 0, y: 0 }, B: { x: b, y: 0 }, C: { x: b, y: a } };
    const t = T.rettangoloDaCateti(a, b);
    assert.ok(vicino(t.c, dist(P.A, P.C), 1e-9));
    assert.ok(vicino(t.alpha, angolo(P.A, P.B, P.C), 1e-9));
    assert.ok(vicino(t.beta, angolo(P.C, P.A, P.B), 1e-9));
    const s = T.rettangoloDaIpotenusa(t.c, t.alpha);
    assert.ok(vicino(s.a, a, 1e-9) && vicino(s.b, b, 1e-9));
    const u = T.rettangoloDaCateto(a, t.alpha);
    assert.ok(vicino(u.b, b, 1e-9) && vicino(u.c, t.c, 1e-9));
    const q = T.rapporti(t);
    assert.ok(vicino(q.sin ** 2 + q.cos ** 2, 1, 1e-12));
    assert.ok(vicino(q.tan, a / b, 1e-12));
    // Seno = cateto opposto ad A (il lato BC) / ipotenusa; coseno = cateto adiacente (AB) / ipotenusa.
    assert.ok(vicino(q.sin, dist(P.B, P.C) / dist(P.A, P.C), 1e-12));
    assert.ok(vicino(q.cos, dist(P.A, P.B) / dist(P.A, P.C), 1e-12));
  }
  // Triangoli simili (lati moltiplicati per k) hanno gli stessi rapporti.
  for (const k of [2, 3.5, 10]) assert.deepEqual(T.rapporti(T.rettangoloDaCateti(3 * k, 4 * k)), T.rapporti(T.rettangoloDaCateti(3, 4)));
  assert.throws(() => T.rettangoloDaIpotenusa(10, 90));
});

test('pendenze: l’angolo di una rampa misurato sui suoi vertici', () => {
  for (const p of [0, 5, 12, 25, 48, 100, 110, 250]) {
    const g = angolo({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: p });
    assert.ok(vicino(T.angoloDaPendenza(p), g, 1e-9), `${p} %`);
    if (p > 0) assert.ok(vicino(T.pendenzaDaAngolo(g), p, 1e-9));
  }
  // Il 100 % è l'angolo di 45°, non un muro verticale.
  assert.ok(vicino(T.angoloDaPendenza(100), 45, 1e-12));
  assert.equal(Math.round(T.angoloDaPendenza(48) * 10) / 10, 25.6);
  assert.equal(Math.round(T.angoloDaPendenza(110) * 10) / 10, 47.7);
  assert.throws(() => T.angoloDaPendenza(-3));
  assert.throws(() => T.pendenzaDaAngolo(90));
});

test('valori esatti: misurati sul mezzo quadrato e sul mezzo triangolo equilatero', () => {
  // Mezzo quadrato di lato 1: cateti 1 e 1, angolo di 45°.
  const q = { O: { x: 0, y: 0 }, B: { x: 1, y: 0 }, C: { x: 1, y: 1 } };
  assert.ok(vicino(angolo(q.O, q.B, q.C), 45, 1e-12));
  const ip = dist(q.O, q.C);
  const mq = { sin: 1 / ip, cos: 1 / ip, tan: 1 };
  // Mezzo triangolo equilatero di lato 2: vertici (0, 0), (2, 0), (1, √3); il mezzo va da (0, 0) a M = (1, 0).
  const E = { O: { x: 0, y: 0 }, M: { x: 1, y: 0 }, R: { x: 1, y: Math.sqrt(3) } };
  assert.ok(vicino(dist(E.O, E.R), 2, 1e-12), 'il lato obliquo è lungo 2 come la base intera');
  assert.ok(vicino(angolo(E.O, E.M, E.R), 60, 1e-9));
  assert.ok(vicino(angolo(E.R, E.O, E.M), 30, 1e-9));
  const h = dist(E.M, E.R);
  const misure = {
    0: { sin: 0, cos: 1, tan: 0 },
    30: { sin: 1 / 2, cos: h / 2, tan: 1 / h },
    45: mq,
    60: { sin: h / 2, cos: 1 / 2, tan: h / 1 },
    90: { sin: 1, cos: 0, tan: null },
  };
  for (const g of [0, 30, 45, 60, 90]) {
    const v = T.VALORI_ESATTI[g];
    for (const f of ['sin', 'cos', 'tan']) {
      if (misure[g][f] === null) { assert.equal(v[f], null); continue; }
      assert.ok(vicino(T.valoreDi(v[f]), misure[g][f], 1e-12), `${f} ${g}°: ${v[f]}`);
    }
  }
  assert.throws(() => T.valoreDi('π'));
});

test('circonferenza goniometrica: punto, quadrante e segni, con il punto (1, 0) ruotato', () => {
  for (let g = -720; g <= 720; g += 7.5) {
    const p = T.puntoGoniometrico(g);
    const q = ruota({ x: 1, y: 0 }, g);
    assert.ok(vicino(p.x, q.x, 1e-9) && vicino(p.y, q.y, 1e-9), `${g}°`);
    // Le coordinate sono ripulite al miliardesimo: sulla circonferenza a meno di quello.
    assert.ok(vicino(p.x * p.x + p.y * p.y, 1, 1e-8), 'il punto sta sulla circonferenza');
    const r = T.riduci(g);
    assert.ok(r >= 0 && r < 360 && vicino(((r - g) / 360) % 1, 0, 1e-9));
    const quad = T.quadrante(g);
    const atteso = Math.abs(p.x) < 1e-12 || Math.abs(p.y) < 1e-12 ? 0 : p.y > 0 ? (p.x > 0 ? 1 : 2) : p.x < 0 ? 3 : 4;
    assert.equal(quad, atteso, `${g}°`);
    const s = T.segni(g);
    assert.equal(s.sin, Math.sign(Math.abs(p.y) < 1e-12 ? 0 : p.y));
    assert.equal(s.cos, Math.sign(Math.abs(p.x) < 1e-12 ? 0 : p.x));
    if (Math.abs(p.x) < 1e-12) assert.equal(s.tan, null);
    else assert.equal(s.tan, Math.sign(Math.abs(p.y) < 1e-12 ? 0 : p.y / p.x));
  }
  assert.equal(T.riduci(359.99999999999994), 0);
});

test('angoli associati: le simmetrie della circonferenza', () => {
  const r = casuale(11);
  for (let prova = 0; prova < 300; prova++) {
    const a = -400 + r() * 800;
    const p = T.puntoGoniometrico(a);
    const s = T.associati(a);
    const q = (g) => T.puntoGoniometrico(g);
    // −α: simmetrico rispetto all'asse x; 180° − α: rispetto all'asse y;
    // 180° + α: rispetto al centro; 90° − α: rispetto alla bisettrice y = x.
    assert.ok(vicino(q(s.opposto).x, p.x, 1e-9) && vicino(q(s.opposto).y, -p.y, 1e-9));
    assert.ok(vicino(q(s.supplementare).x, -p.x, 1e-9) && vicino(q(s.supplementare).y, p.y, 1e-9));
    assert.ok(vicino(q(s.piuPiatto).x, -p.x, 1e-9) && vicino(q(s.piuPiatto).y, -p.y, 1e-9));
    assert.ok(vicino(q(s.complementare).x, p.y, 1e-9) && vicino(q(s.complementare).y, p.x, 1e-9));
    assert.ok(vicino(q(s.piuGiro).x, p.x, 1e-9) && vicino(q(s.piuGiro).y, p.y, 1e-9));
  }
});

test('dal seno agli altri due: il punto della circonferenza ritrovato', () => {
  for (const [s, quad] of [[0.6, 1], [0.6, 2], [-0.6, 3], [-0.6, 4], [0.28, 2], [1 / 3, 1]]) {
    const { cos, tan } = T.dalSeno(s, quad);
    // Il punto (cos, s) sta sulla circonferenza e nel quadrante giusto.
    assert.ok(vicino(cos * cos + s * s, 1, 1e-12));
    const g = (deg(Math.atan2(s, cos)) + 360) % 360;
    assert.equal(T.quadrante(g), quad);
    assert.ok(vicino(tan, s / cos, 1e-12));
  }
  assert.throws(() => T.dalSeno(0.5, 3), 'nel terzo quadrante il seno è negativo');
  assert.throws(() => T.dalSeno(1.2, 1));
  assert.throws(() => T.dalSeno(1, 1), 'con cos = 0 la tangente non esiste');
});

test('sinusoidi: ampiezza e periodo trovati spostando la curva', () => {
  for (const [a, b] of [[1, 1], [2, 1], [1, 2], [3, 2], [-2, 0.5], [0.5, -3]]) {
    const f = (x) => a * Math.sin(b * x);
    const s = T.sinusoide(a, b);
    // L'ampiezza: il valore più grande di |f| su una griglia fine.
    let m = 0;
    for (let i = 0; i <= 20000; i++) m = Math.max(m, Math.abs(f((i / 20000) * 8 * Math.PI)));
    assert.ok(vicino(m, s.ampiezza, 1e-6));
    // Il periodo: il primo spostamento (a passi di 0,0001) che rimette la curva su se stessa.
    const xs = Array.from({ length: 50 }, (_, i) => 0.37 + i * 0.29);
    // Si parte da 0,5: uno spostamento piccolissimo rimette quasi a posto qualsiasi curva.
    let p = 0;
    for (let k = 5000; k < 200000; k++) {
      const d = k * 1e-4;
      if (xs.every((x) => Math.abs(f(x + d) - f(x)) < 1e-3 * Math.abs(a))) { p = d; break; }
    }
    assert.ok(vicino(p, s.periodo, 2e-3), `${a}, ${b}: ${p} invece di ${s.periodo}`);
    assert.ok(vicino(s.periodoGradi, T.gradi(s.periodo), 1e-9));
  }
  assert.throws(() => T.sinusoide(0, 1));
});

test('equazioni elementari: le soluzioni trovate scorrendo l’angolo a piccoli passi', () => {
  const cerca = (f, k) => {
    const out = [];
    const n = 360000;
    for (let i = 0; i < n; i++) {
      const g = (i * 360) / n;
      // Uno zero di f − k: un cambio di segno, oppure un minimo che tocca 0 (tangenza).
      const d0 = f(g) - k; const d1 = f(g + 360 / n) - k;
      if (d0 === 0 || d0 * d1 < 0 || (Math.abs(d0) < 1e-9 && Math.abs(d0) <= Math.abs(d1) && Math.abs(d0) <= Math.abs(f(g - 360 / n) - k))) out.push(Math.round(g * 100) / 100);
    }
    return [...new Set(out)];
  };
  const sin = (g) => Math.sin(rad(g));
  const cos = (g) => Math.cos(rad(g));
  const tan = (g) => (Math.abs(cos(g)) < 1e-12 ? NaN : Math.tan(rad(g)));
  const confronta = (veri, calcolati, nome) => {
    assert.equal(calcolati.length, veri.length, `${nome}: ${calcolati} / ${veri}`);
    calcolati.forEach((c, i) => assert.ok(Math.abs(c - veri[i]) < 0.011, `${nome}: ${c} / ${veri[i]}`));
  };
  for (const k of [0.5, -0.5, 0.8, 0.2, 0]) {
    confronta(cerca(sin, k), T.soluzioniSeno(k), `sin = ${k}`);
    confronta(cerca(cos, k), T.soluzioniCoseno(k), `cos = ${k}`);
  }
  for (const k of [1, -1, 0.5, 3, 0]) confronta(cerca(tan, k).filter((g) => Math.abs(cos(g)) > 1e-3), T.soluzioniTangente(k), `tan = ${k}`);
  assert.deepEqual(T.soluzioniSeno(0.5), [30, 150]);
  assert.deepEqual(T.soluzioniSeno(1), [90]);
  assert.deepEqual(T.soluzioniCoseno(-1), [180]);
  assert.deepEqual(T.soluzioniCoseno(0.5), [60, 300]);
  assert.deepEqual(T.soluzioniTangente(1), [45, 225]);
  assert.deepEqual(T.soluzioniSeno(1.2), []);
});

test('funzioni inverse: l’unico angolo dell’intervallo giusto, trovato per bisezione', () => {
  const bisezione = (f, k, lo, hi) => {
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((f(m) - k) * (f(lo) - k) <= 0) hi = m; else lo = m; }
    return (lo + hi) / 2;
  };
  for (const k of [-1, -0.7, -0.5, 0, 0.3, 0.5, 0.9, 1]) {
    // Agli estremi (±1) la funzione è piatta e la bisezione si ferma a qualche milionesimo di grado.
    assert.ok(vicino(T.arcoseno(k), bisezione((g) => Math.sin(rad(g)), k, -90, 90), 1e-5), `arcsin ${k}`);
    assert.ok(vicino(T.arcocoseno(k), bisezione((g) => Math.cos(rad(g)), k, 0, 180), 1e-5), `arccos ${k}`);
  }
  for (const k of [-50, -1, 0, 0.5, 1, 7]) assert.ok(vicino(T.arcotangente(k), bisezione((g) => Math.tan(rad(g)), k, -89.9999999, 89.9999999), 1e-6), `arctan ${k}`);
  assert.equal(T.arcoseno(0.5), 30);
  assert.equal(T.arcocoseno(-0.5), 120);
  assert.throws(() => T.arcoseno(2));
});

test('formule di addizione e duplicazione: il punto ruotato due volte', () => {
  const r = casuale(17);
  for (let prova = 0; prova < 200; prova++) {
    const a = -180 + r() * 360;
    const b = -180 + r() * 360;
    const q = ruota(ruota({ x: 1, y: 0 }, a), b);
    assert.ok(vicino(T.sinSomma(a, b), q.y, 1e-9));
    assert.ok(vicino(T.cosSomma(a, b), q.x, 1e-9));
    const d = ruota({ x: 1, y: 0 }, 2 * a);
    assert.ok(vicino(T.sinDoppio(a), d.y, 1e-9));
    assert.ok(vicino(T.cosDoppio(a), d.x, 1e-9));
  }
  // sin non è lineare: sin(30° + 60°) = 1, mentre sin 30° + sin 60° ≈ 1,37.
  assert.ok(vicino(T.sinSomma(30, 60), 1, 1e-12));
  assert.ok(Math.sin(rad(30)) + Math.sin(rad(60)) > 1.36);
});

test('teorema del coseno: il lato misurato sul triangolo costruito, e l’angolo misurato sui tre lati', () => {
  const r = casuale(23);
  for (let prova = 0; prova < 300; prova++) {
    const a = 0.5 + r() * 15; const b = 0.5 + r() * 15; const g = 1 + r() * 178;
    // C nell'origine, B sull'asse x a distanza a, A a distanza b con l'angolo γ.
    const C = { x: 0, y: 0 }; const B = { x: a, y: 0 }; const A2 = { x: b * Math.cos(rad(g)), y: b * Math.sin(rad(g)) };
    const c = dist(A2, B);
    assert.ok(vicino(T.latoCoseno(a, b, g), c, 1e-9));
    assert.ok(vicino(T.angoloCoseno(a, b, c), angolo(C, B, A2), 1e-6));
    assert.ok(vicino(T.areaLAL(a, b, g), area([A2, B, C]), 1e-9));
  }
  // La verifica del capitolo: 5, 8 e 60° danno 7.
  assert.ok(vicino(T.latoCoseno(8, 5, 60), 7, 1e-12));
  // Con 90° il teorema del coseno è Pitagora.
  assert.ok(vicino(T.latoCoseno(3, 4, 90), 5, 1e-12));
  assert.throws(() => T.angoloCoseno(1, 2, 3));
  assert.throws(() => T.latoCoseno(3, 4, 180));
});

test('teorema dei seni e caso ambiguo: i triangoli contati costruendoli', () => {
  const r = casuale(29);
  for (let prova = 0; prova < 400; prova++) {
    const a = 0.5 + r() * 12; const b = 0.5 + r() * 12; const al = 1 + r() * 178;
    // A nell'origine, C a distanza b con l'angolo α sull'asse x; B sull'asse x
    // (x > 0) a distanza a da C: (x − xC)² + yC² = a².
    const xC = b * Math.cos(rad(al)); const yC = b * Math.sin(rad(al));
    const delta = a * a - yC * yC;
    const xs = delta < -1e-12 ? [] : delta < 1e-12 ? [xC] : [xC - Math.sqrt(delta), xC + Math.sqrt(delta)];
    const veri = xs.filter((x) => x > 1e-9).sort((p, q) => p - q);
    const calcolati = T.triangoliSSA(a, al, b).map((t) => t.c).sort((p, q) => p - q);
    assert.equal(calcolati.length, veri.length, `a = ${a}, α = ${al}, b = ${b}`);
    calcolati.forEach((c, i) => assert.ok(vicino(c, veri[i], 1e-6)));
    for (const t of T.triangoliSSA(a, al, b)) {
      const Bp = { x: t.c, y: 0 }; const Cp = { x: xC, y: yC };
      assert.ok(vicino(angolo(Bp, { x: 0, y: 0 }, Cp), t.beta, 1e-6));
      assert.ok(vicino(t.beta + t.gamma + al, 180, 1e-6));
      // Lati proporzionali ai seni e circonferenza circoscritta di diametro a / sin α.
      assert.ok(vicino(a / Math.sin(rad(al)), b / Math.sin(rad(t.beta)), 1e-6));
      const R = T.raggioCircoscritto(a, al);
      // Il centro: punto equidistante da A, B e C, sulla retta x = c/2.
      const xO = t.c / 2;
      const yO = (xC * xC + yC * yC - 2 * xO * xC) / (2 * yC);
      assert.ok(vicino(Math.hypot(xO, yO), R, 1e-6));
    }
  }
  // Il caso limite dà un solo triangolo, rettangolo.
  const uno = T.triangoliSSA(5, 30, 10);
  assert.equal(uno.length, 1);
  assert.equal(uno[0].beta, 90);
  assert.equal(T.triangoliSSA(6, 30, 10).length, 2);
  assert.equal(T.triangoliSSA(4, 30, 10).length, 0);
  assert.equal(T.triangoliSSA(12, 30, 10).length, 1);
  assert.ok(vicino(T.latoSeni(7, 60, 60), 7, 1e-12));
});

// ---------------------------------------------------------------------------
// Secondo: le figure, rilette dal disegno
// ---------------------------------------------------------------------------

const poligoni = (nome, riempi) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && (riempi === undefined || q.riempi === riempi));
const linee = (nome, tinta) => grezze(nome).filter((q) => q.t === 'linea' && q.tinta === tinta);
const testo = (nome, s) => testi(nome).find((q) => q.testo === s);
const conChiave = (nome, k) => testi(nome).find((q) => q.chiave === k);
// La distanza di un punto da un segmento.
function daSegmento(p, a, b) {
  const vx = b.x - a.x; const vy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(p.x - a.x - t * vx, p.y - a.y - t * vy);
}
// Il lato più vicino a una scritta: deve essere quello che la scritta nomina.
function latoPiuVicino(p, lati) {
  return Object.entries(lati).sort((u, v) => daSegmento(p, ...u[1]) - daSegmento(p, ...v[1]))[0][0];
}

test('il radiante: l’arco rosso è lungo quanto il raggio e sottende 1 rad', () => {
  const { O, r } = FT.RADIANTE;
  const arco = grezze('mat-tr-radianti').find((q) => q.t === 'path' && q.bordo === 'rosso');
  const m = /^M ([\d.]+) ([\d.]+) A ([\d.]+) ([\d.]+) 0 0 0 ([\d.]+) ([\d.]+)$/.exec(arco.d);
  assert.ok(m, arco.d);
  const [, x1, y1, rx, ry, x2, y2] = m.map(Number);
  assert.equal(rx, r); assert.equal(ry, r);
  const P1 = { x: x1, y: y1 }; const P2 = { x: x2, y: y2 };
  assert.ok(vicino(dist(O, P1), r, 0.01) && vicino(dist(O, P2), r, 0.01));
  assert.ok(vicino(angolo(O, P1, P2), deg(1), 0.01), 'l’angolo al centro è 1 rad');
  // La lunghezza dell'arco, misurata con i punti della norma SVG, è il raggio.
  const pt = A.puntiArco(P1, P2, rx, ry, 0, 0);
  let l = 0;
  for (let i = 1; i < pt.length; i++) l += dist(pt[i - 1], pt[i]);
  assert.ok(vicino(l, r, 0.05), `arco lungo ${l}`);
  for (const s of linee('mat-tr-radianti', 'blu')) assert.ok(vicino(dist(s.da, s.a), r, 0.01));
  assert.ok(testo('mat-tr-radianti', '180° = π rad') && testo('mat-tr-radianti', '360° = 2π rad'));
});

test('seno, coseno e tangente: i lati colorati sono quelli che le scritte nominano', () => {
  const [tri] = poligoni('mat-tr-rapporti', 'pieno');
  const [A2, B, C] = tri.punti;
  assert.ok(vicino(angolo(B, A2, C), 90, 1e-6));
  assert.ok(vicino(dist(B, C) / dist(A2, B), 3 / 4, 1e-9));
  const lati = { ipotenusa: [A2, C], opposto: [B, C], adiacente: [A2, B] };
  const [ip] = linee('mat-tr-rapporti', 'blu');
  assert.ok(vicino(dist(ip.da, ip.a), dist(A2, C), 0.01), 'il lato blu è l’ipotenusa');
  for (const [k, lato] of [['mat.tr.ipotenusa', 'ipotenusa'], ['mat.tr.opposto', 'opposto'], ['mat.tr.adiacente', 'adiacente']]) {
    assert.equal(latoPiuVicino(conChiave('mat-tr-rapporti', k).p, lati), lato, k);
  }
  // L'angolo α è in A, dove arrivano l'ipotenusa e il cateto adiacente.
  const a = grezze('mat-tr-rapporti').find((q) => q.t === 'angolo' && q.testo === 'α');
  assert.deepEqual(a.v, A2);
});

test('il triangolo da risolvere: ipotenusa 10 e angolo di 35°, misurati', () => {
  const { unita: u } = FT.RISOLVERE;
  const [tri] = poligoni('mat-tr-risolvere', 'pieno');
  const [A2, B, C] = tri.punti;
  assert.ok(vicino(angolo(B, A2, C), 90, 1e-3));
  assert.ok(vicino(angolo(A2, B, C), 35, 1e-3));
  assert.ok(vicino(dist(A2, C) / u, 10, 1e-3));
  assert.ok(testo('mat-tr-risolvere', '10') && testo('mat-tr-risolvere', 'a = ?') && testo('mat-tr-risolvere', 'b = ?'));
});

test('le pendenze: salita su 100 di orizzontale, e l’angolo scritto in ogni lingua', () => {
  const tri = poligoni('mat-tr-pendenze');
  assert.equal(tri.length, 2);
  const chiavi = ['mat.tr.angPilatus', 'mat.tr.angStoos'];
  tri.forEach((t, i) => {
    const [A2, B, C] = t.punti;
    const p = Math.round((dist(B, C) / dist(A2, B)) * 100 * 1000) / 1000;
    assert.equal(p, FT.PENDENZE.prove[i].p);
    assert.ok(testo('mat-tr-pendenze', String(p)), `manca il ${p}`);
    const g = angolo(A2, B, C);
    for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang][chiavi[i]], lang), [Math.round(g * 10) / 10], `${chiavi[i]} (${lang})`);
  });
});

test('i valori esatti: mezzo quadrato e mezzo triangolo equilatero, misurati', () => {
  const [q] = poligoni('mat-tr-valori-esatti', 'pieno');
  const [A2, B, C] = q.punti;
  assert.ok(vicino(dist(A2, B), dist(B, C), 1e-6) && vicino(angolo(B, A2, C), 90, 1e-6));
  assert.ok(vicino(dist(A2, C) / dist(A2, B), Math.SQRT2, 1e-4));
  const [e] = poligoni('mat-tr-valori-esatti', 'pienoVerde');
  const [P1, M, R] = e.punti;
  assert.ok(vicino(angolo(P1, M, R), 60, 1e-3) && vicino(angolo(R, P1, M), 30, 1e-3) && vicino(angolo(M, P1, R), 90, 1e-3));
  assert.ok(vicino(dist(P1, R) / dist(P1, M), 2, 1e-4));
  assert.ok(vicino(dist(M, R) / dist(P1, M), Math.sqrt(3), 1e-4));
  for (const s of ['√2', '√3', '2', '1', '45°', '30°', '60°']) assert.ok(testi('mat-tr-valori-esatti').some((t) => t.testo === s), s);
});

// La circonferenza goniometrica di una figura: il cerchio nero di spessore 1,8.
function unitario(nome) {
  const c = grezze(nome).find((q) => q.t === 'cerchio' && q.bordo === 'base' && q.spessore === 1.8 && !q.riempi);
  assert.ok(c, `${nome}: niente circonferenza`);
  // Il centro è l'incrocio degli assi.
  const ff = grezze(nome).filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const oriz = ff.find((q) => q.da.y === q.a.y); const vert = ff.find((q) => q.da.x === q.a.x);
  assert.ok(vicino(c.c.x, vert.da.x, 0.01) && vicino(c.c.y, oriz.da.y, 0.01), `${nome}: il centro non è nell'origine`);
  return { O: c.c, k: c.r, P: (x, y) => ({ x: c.c.x + c.r * x, y: c.c.y - c.r * y }) };
}
// I pallini di una figura (cerchi pieni piccoli), con la loro tinta.
const pallini = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi && q.r < 6 && (tinta === undefined || q.riempi === tinta));
const inPunto = (pal, p, t = 0.1) => pal.some((q) => dist(q.c, p) <= t);

test('la circonferenza goniometrica: P a 140°, coseno e seno sono le sue coordinate', () => {
  const u = unitario('mat-tr-circonferenza');
  const g = FT.CIRCONFERENZA.alfa;
  const p = { x: Math.cos(rad(g)), y: Math.sin(rad(g)) };
  assert.ok(inPunto(pallini('mat-tr-circonferenza', 'blu'), u.P(p.x, p.y)));
  const [cos] = linee('mat-tr-circonferenza', 'rosso');
  const [sin] = linee('mat-tr-circonferenza', 'verde');
  assert.ok(vicino((cos.a.x - cos.da.x) / u.k, p.x, 0.002) && cos.da.y === cos.a.y, 'il coseno è il segmento orizzontale, negativo');
  assert.ok(vicino((sin.da.y - sin.a.y) / u.k, p.y, 0.002) && sin.da.x === sin.a.x, 'il seno è il segmento verticale');
  for (const s of ['I', 'II', 'III', 'IV']) {
    const t = testo('mat-tr-circonferenza', s);
    const x = (t.p.x - u.O.x) / u.k; const y = (u.O.y - t.p.y) / u.k;
    const quad = y > 0 ? (x > 0 ? 'I' : 'II') : x < 0 ? 'III' : 'IV';
    assert.equal(quad, s, `il numero ${s} sta nel quadrante sbagliato`);
  }
});

test('teorema dei seni: ogni lato porta il nome dell’angolo opposto', () => {
  const [tri] = poligoni('mat-tr-seni', 'pieno');
  const [A2, B, C] = tri.punti;
  const lati = { a: [B, C], b: [A2, C], c: [A2, B] };
  for (const n of ['a', 'b', 'c']) assert.equal(latoPiuVicino(testo('mat-tr-seni', n).p, lati), n);
  const ang = grezze('mat-tr-seni').filter((q) => q.t === 'angolo');
  assert.deepEqual(ang.find((q) => q.testo === 'α').v, A2);
  assert.deepEqual(ang.find((q) => q.testo === 'β').v, B);
  assert.deepEqual(ang.find((q) => q.testo === 'γ').v, C);
});

test('teorema del coseno: γ di 55°, lati 9 e 6, e la proiezione b · cos γ', () => {
  const { a, b, gamma, unita: u } = FT.COSENO;
  const [tri] = poligoni('mat-tr-coseno', 'pieno');
  const [A2, B, C] = tri.punti;
  assert.ok(vicino(angolo(C, B, A2), gamma, 1e-3));
  assert.ok(vicino(dist(C, B) / u, a, 1e-3) && vicino(dist(C, A2) / u, b, 1e-3));
  const proiezione = linee('mat-tr-coseno', 'viola').find((q) => !q.tratteggio);
  assert.ok(vicino(dist(proiezione.da, proiezione.a) / u, b * Math.cos(rad(gamma)), 1e-3));
  const altezza = linee('mat-tr-coseno', 'viola').find((q) => q.tratteggio);
  assert.ok(vicino(dist(altezza.da, altezza.a) / u, b * Math.sin(rad(gamma)), 1e-3));
  // c misurato sul disegno = teorema del coseno.
  assert.ok(vicino(dist(A2, B) / u, T.latoCoseno(a, b, gamma), 1e-3));
});

test('il parallelepipedo: gli spigoli e le diagonali vengono dal modello a tre dimensioni', () => {
  const { x, y, z } = FT.PARALLELEPIPEDO;
  const O = FT.proietta(0, 0, 0);
  const [base] = linee('mat-tr-problemi', 'rosso');
  const [spigolo] = linee('mat-tr-problemi', 'verde');
  const [diag] = linee('mat-tr-problemi', 'blu');
  assert.deepEqual([base.da, base.a], [O, FT.proietta(x, 0, z)]);
  assert.deepEqual([spigolo.da, spigolo.a], [FT.proietta(x, 0, z), FT.proietta(x, y, z)]);
  assert.deepEqual([diag.da, diag.a], [O, FT.proietta(x, y, z)]);
  assert.equal(x * x + z * z, 15 * 15);
  assert.equal(15 * 15 + y * y, 17 * 17);
  for (const s of [String(x), String(y), String(z), '15', '17']) assert.ok(testo('mat-tr-problemi', s), s);
  // Gli spigoli nascosti sono proprio quelli che partono dal vertice di dietro in basso a sinistra.
  const D = FT.proietta(0, 0, z);
  const nascosti = grezze('mat-tr-problemi').filter((q) => q.t === 'linea' && q.tratteggio);
  assert.equal(nascosti.length, 3);
  for (const s of nascosti) assert.ok(vicino(dist(s.da, D), 0, 0.01) || vicino(dist(s.a, D), 0, 0.01));
});

test('la verifica del capitolo 18: 5, 8 e 60° sul disegno danno 7', () => {
  const { unita: u } = FT.VERIFICA_TR;
  const [tri] = poligoni('mat-tr-verifica', 'pieno');
  const [A2, B, C] = tri.punti;
  assert.ok(vicino(angolo(C, B, A2), 60, 1e-3));
  assert.ok(vicino(dist(C, B) / u, 8, 1e-3) && vicino(dist(C, A2) / u, 5, 1e-3));
  assert.ok(vicino(dist(A2, B) / u, 7, 1e-3));
});

test('la tangente: T sta sulla retta x = 1, allineato con O e P', () => {
  const u = unitario('mat-gn-tangente');
  const g = FT.TANGENTE.alfa;
  const P = u.P(Math.cos(rad(g)), Math.sin(rad(g)));
  const Tt = u.P(1, Math.tan(rad(g)));
  assert.ok(inPunto(pallini('mat-gn-tangente', 'blu'), P));
  assert.ok(inPunto(pallini('mat-gn-tangente', 'viola'), Tt));
  // O, P e T allineati: l'angolo in O fra P e T è zero.
  assert.ok(angolo(u.O, P, Tt) < 0.05);
  const [tan] = linee('mat-gn-tangente', 'viola');
  assert.ok(vicino((tan.da.y - tan.a.y) / u.k, Math.tan(rad(g)), 0.002));
});

test('sin² + cos² = 1: il triangolo con ipotenusa 1 sulla circonferenza', () => {
  const u = unitario('mat-gn-fondamentale');
  const g = FT.FONDAMENTALE.alfa;
  const P = u.P(Math.cos(rad(g)), Math.sin(rad(g)));
  assert.ok(inPunto(pallini('mat-gn-fondamentale', 'blu'), P));
  const [c] = linee('mat-gn-fondamentale', 'rosso');
  const [s] = linee('mat-gn-fondamentale', 'verde');
  const lc = dist(c.da, c.a) / u.k; const ls = dist(s.da, s.a) / u.k;
  assert.ok(vicino(lc * lc + ls * ls, 1, 0.005));
});

test('gli angoli associati: i quattro punti e le loro simmetrie', () => {
  const u = unitario('mat-gn-associati');
  const a = FT.ASSOCIATI.alfa;
  for (const [g, tinta, nome] of [[a, 'blu', 'α'], [180 - a, 'verde', '180° − α'], [180 + a, 'rosso', '180° + α'], [-a, 'viola', '−α']]) {
    const p = u.P(Math.cos(rad(g)), Math.sin(rad(g)));
    assert.ok(inPunto(pallini('mat-gn-associati', tinta), p), `${nome} non è a ${g}°`);
    const t = testo('mat-gn-associati', nome);
    assert.ok(dist(t.p, p) < 30, `${nome}: scritta lontana dal suo punto`);
  }
});

// I grafici: la scala viene dalle tacche degli assi (lineette di spessore 1,6
// senza tinta), una ogni π/2 in x e ogni unità in y.
function pannelli(nome) {
  const pr = grezze(nome);
  const ff = pr.filter((q) => q.t === 'freccia' && !q.tinta && q.spessore === 2);
  const oriz = ff.filter((q) => q.da.y === q.a.y);
  const vert = ff.filter((q) => q.da.x === q.a.x);
  const tacche = pr.filter((q) => q.t === 'linea' && !q.tinta && q.spessore === 1.6);
  return oriz.map((h) => {
    const x0 = Math.min(h.da.x, h.a.x); const x1 = Math.max(h.da.x, h.a.x);
    const v = vert.find((q) => q.da.x >= x0 && q.da.x <= x1);
    const X0 = v.da.x; const Y0 = h.da.y;
    const tx = tacche.filter((q) => q.da.x === q.a.x && vicino((q.da.y + q.a.y) / 2, Y0, 0.01) && q.da.x >= x0 && q.da.x <= x1).map((q) => q.da.x - X0);
    const ty = tacche.filter((q) => q.da.y === q.a.y && vicino((q.da.x + q.a.x) / 2, X0, 0.01)).map((q) => Y0 - q.da.y);
    const unita = (ds) => {
      const u0 = Math.min(...ds.map(Math.abs).filter((d) => d > 1));
      const ks = ds.map((d) => Math.round(d / u0));
      return ds.reduce((t, d, i) => t + d * ks[i], 0) / ks.reduce((t, k) => t + k * k, 0);
    };
    const ux = unita(tx); const uy = unita(ty);
    return { x0, x1, X0, Y0, ux, uy };
  }).sort((p, q) => p.x0 - q.x0);
}
// Le curve di ogni figura, per tinta, scritte qui per esteso. passo: quanto vale una tacca in x.
const CURVE = {
  'mat-gn-grafici': { passo: Math.PI / 2, pannelli: [{ blu: Math.sin, rosso: Math.cos }] },
  'mat-gn-grafico-tangente': { passo: Math.PI / 2, pannelli: [{ blu: Math.tan }] },
  'mat-gn-ampiezza-periodo': { passo: Math.PI / 2, pannelli: [{ blu: (x) => 2 * Math.sin(x), grigio: Math.sin }, { blu: (x) => Math.sin(2 * x), grigio: Math.sin }] },
  // L'arcoseno è verticale agli estremi: si controlla al contrario, x = sin y.
  'mat-gn-inverse': { passo: 1, pannelli: [{ blu: Math.sin, rosso: { inversa: Math.sin } }] },
  'mat-gn-equazioni': { passo: Math.PI / 2, pannelli: [{ blu: Math.sin }] },
  'mat-gn-verifica': { passo: Math.PI / 2, pannelli: [{ blu: (x) => 3 * Math.sin(2 * x) }] },
};

test('i grafici: ogni punto di ogni curva soddisfa la sua formula (scala letta dalle tacche)', () => {
  for (const [nome, { passo, pannelli: forme }] of Object.entries(CURVE)) {
    const pn = pannelli(nome);
    assert.equal(pn.length, forme.length, nome);
    pn.forEach((p, i) => {
      for (const [tinta, f] of Object.entries(forme[i])) {
        const curve = grezze(nome).filter((q) => q.t === 'poly' && !q.chiusa && q.bordo === tinta && q.punti.every((pt) => pt.x >= p.x0 - 1 && pt.x <= p.x1 + 1));
        assert.ok(curve.length > 0, `${nome}: manca la curva ${tinta}`);
        let n = 0;
        for (const c of curve) for (const pt of c.punti) {
          const x = ((pt.x - p.X0) / p.ux) * passo;
          const y = (p.Y0 - pt.y) / p.uy;
          // Distanza verticale dalla curva vera, in punti; vicino a un asintoto conta quella orizzontale.
          const dy = typeof f === 'function' ? Math.abs(f(x) - y) * p.uy : Math.abs(f.inversa(y) - x) * (p.ux / passo);
          const ok = dy < 1 || (nome === 'mat-gn-grafico-tangente' && Math.abs(Math.tan(Math.atan(y)) - y) < 1e-9 && Math.abs(((Math.atan(y) - x) / Math.PI) % 1) * Math.PI * p.ux / passo < 1);
          assert.ok(ok, `${nome} (${tinta}): punto (${x.toFixed(3)}, ${y.toFixed(3)}) fuori dalla curva`);
          n++;
        }
        assert.ok(n > 20, `${nome} (${tinta}): troppi pochi punti`);
      }
    });
  }
});

test('i numeri dell’asse x: π/2, π, 3π/2 e 2π stanno sotto le loro tacche', () => {
  for (const nome of ['mat-gn-grafici', 'mat-gn-ampiezza-periodo', 'mat-gn-equazioni', 'mat-gn-verifica', 'mat-gn-grafico-tangente']) {
    const pn = pannelli(nome);
    // Sotto l'asse: a 16 punti, o più in basso (fino a 34) se lì passa una curva.
    const asse = pannelli(nome).map((q) => q.Y0);
    for (const t of testi(nome).filter((q) => /^−?\d*π(\/\d+)?$/.test(q.testo) && asse.some((y) => q.p.y - y >= 15.9 && q.p.y - y <= 34.1))) {
      const m = /^(−?)(\d*)π(?:\/(\d+))?$/.exec(t.testo);
      const v = (m[1] ? -1 : 1) * (m[2] ? Number(m[2]) : 1) * Math.PI / (m[3] ? Number(m[3]) : 1);
      const p = pn.find((q) => t.p.x >= q.x0 - 20 && t.p.x <= q.x1 + 20);
      const atteso = p.X0 + (v / (Math.PI / 2)) * p.ux;
      // Centrato sotto la tacca, oppure spostato di 3 punti (5 accanto a un asintoto) e allineato alla tacca.
      const scarti = t.ancora === 'inizio' ? [3, 5] : t.ancora === 'fine' ? [-3] : [0];
      assert.ok(scarti.some((d) => Math.abs(t.p.x - d - atteso) < 0.2), `${nome}: « ${t.testo} » a ${t.p.x} invece di ${atteso}`);
    }
  }
});

test('l’equazione sin x = 1/2: i due pallini rossi sono le soluzioni fra 0 e 2π', () => {
  const [p] = pannelli('mat-gn-equazioni');
  const pal = pallini('mat-gn-equazioni', 'rosso').map((q) => ({ x: ((q.c.x - p.X0) / p.ux) * (Math.PI / 2), y: (p.Y0 - q.c.y) / p.uy })).sort((u, v) => u.x - v.x);
  const sol = T.soluzioniSeno(0.5).map(rad);
  assert.equal(pal.length, sol.length);
  pal.forEach((q, i) => assert.ok(vicino(q.x, sol[i], 0.01) && vicino(q.y, 0.5, 0.01)));
  assert.ok(testo('mat-gn-equazioni', 'π/6') && testo('mat-gn-equazioni', '5π/6'));
});

test('la formula di addizione: le due parti dell’altezza di P sono sin α · cos β e cos α · sin β', () => {
  const { O, unita: u, alfa, beta } = FT.ADDIZIONE;
  const { Q, Pt, H, F: Fp } = FT.puntiAddizione();
  assert.ok(vicino(dist(O, Pt) / u, 1, 1e-4), 'OP è lungo 1');
  assert.ok(vicino(dist(O, Q) / u, Math.cos(rad(beta)), 1e-4));
  assert.ok(vicino(dist(Q, Pt) / u, Math.sin(rad(beta)), 1e-4));
  assert.ok(vicino(angolo(Q, O, Pt), 90, 1e-3));
  assert.ok(vicino(angolo(O, { x: O.x + 100, y: O.y }, Q), alfa, 1e-3));
  assert.ok(vicino(angolo(O, { x: O.x + 100, y: O.y }, Pt), alfa + beta, 1e-3));
  const [rosso] = linee('mat-gn-addizione', 'rosso');
  const [verde] = linee('mat-gn-addizione', 'verde');
  assert.deepEqual([rosso.da, rosso.a], [Fp, H]);
  assert.deepEqual([verde.da, verde.a], [H, Pt]);
  assert.ok(vicino(dist(Fp, H) / u, Math.sin(rad(alfa)) * Math.cos(rad(beta)), 1e-4));
  assert.ok(vicino(dist(H, Pt) / u, Math.cos(rad(alfa)) * Math.sin(rad(beta)), 1e-4));
  assert.ok(vicino(dist(Fp, Pt) / u, Math.sin(rad(alfa + beta)), 1e-4));
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: 1 rad ≈ 57,3° e gli stessi numeri nelle quattro lingue', () => {
  for (const lang of LINGUE) assert.deepEqual(A.numeriIn(DICT[lang]['mat.tr.unRadiante'], lang), [1, Math.round(T.gradi(1) * 10) / 10]);
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.tr.'));
  assert.ok(chiavi.length >= 31);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.deepEqual(A.numeriIn(DICT.it['mat.tr.pendenzeDid'], 'it'), [48, 48, 100, 110]);
  assert.deepEqual(A.numeriIn(DICT.it['mat.tr.problemiDid'], 'it'), [15, 8, 17]);
  // In francese e in tedesco i nomi della Svizzera: Ankathete e Gegenkathete, hypoténuse.
  assert.match(DICT.de['mat.tr.opposto'], /Gegenkathete/);
  assert.match(DICT.de['mat.tr.adiacente'], /Ankathete/);
  assert.match(DICT.fr['mat.tr.ipotenusa'], /hypoténuse/);
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

const nomeAsse = (q) => q.t === 'testo' && q.corsivo === true;
function senza(nome, togli) {
  const out = [];
  for (const q of grezze(nome)) {
    const asse = q.t === 'freccia' && !q.tinta && q.spessore === 2;
    for (const e of F.espandi([q])) out.push(togli(e, asse) ? { t: 'nulla' } : e);
  }
  return out;
}

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, una curva o un asse, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => nomeAsse(e)), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'mat-gn-addizione', 'mat-gn-ampiezza-periodo', 'mat-gn-associati', 'mat-gn-equazioni', 'mat-gn-fondamentale',
    'mat-gn-grafici', 'mat-gn-grafico-tangente', 'mat-gn-inverse', 'mat-gn-tangente', 'mat-gn-verifica',
    'mat-tr-circonferenza', 'mat-tr-coseno', 'mat-tr-pendenze', 'mat-tr-problemi', 'mat-tr-radianti',
    'mat-tr-rapporti', 'mat-tr-risolvere', 'mat-tr-seni', 'mat-tr-valori-esatti', 'mat-tr-verifica',
  ]);
});
