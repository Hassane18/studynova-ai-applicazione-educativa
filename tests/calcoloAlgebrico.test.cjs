// I controlli del capitolo « Potenze, radicali e frazioni algebriche »
// (liceo, 1º anno).
//
// Primo: gli attrezzi (calcoloAlgebrico.ts), rifatti per un'altra strada:
// con Math.pow, provando tutti i numeri, sostituendo valori al posto della x.
// Secondo: ogni figura, riletta dal disegno (lati dei quadrati, posizione dei
// punti sulla retta, piastrelle del rettangolo, la retta con il suo buco).
// Terzo e quarto: le parole e le scritte nelle quattro lingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const C = require(path.join(dir, 'geometry', 'calcoloAlgebrico.js'));
const FC = require(path.join(dir, 'geometry', 'figureCalcoloAlgebrico.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-alg-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const quadrati = (n) => { for (let p = 2; p * p <= n; p++) if (n % (p * p) === 0) return true; return false; };
const lati = (q) => {
  const xs = q.punti.map((r) => r.x);
  const ys = q.punti.map((r) => r.y);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
const lung = (l) => Math.hypot(l.a.x - l.da.x, l.a.y - l.da.y);

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('potenze con esponente intero: coincidono con Math.pow, anche con esponenti nulli e negativi', () => {
  const basi = [{ num: 2, den: 1 }, { num: 3, den: 1 }, { num: 1, den: 2 }, { num: -2, den: 1 }, { num: 5, den: 3 }];
  for (const b of basi) {
    for (let n = -4; n <= 4; n++) {
      const r = C.potenza(b, n);
      assert.ok(vicino(r.num / r.den, (b.num / b.den) ** n, 1e-12), `${b.num}/${b.den} alla ${n}`);
      assert.ok(r.den > 0);
      // aᵐ · aⁿ = aᵐ⁺ⁿ, in modo esatto.
      for (let m = -3; m <= 3; m++) {
        const p = C.potenza(b, m);
        const q = C.potenza(b, m + n);
        assert.equal(p.num * r.num * q.den, q.num * p.den * r.den);
      }
    }
  }
  assert.deepEqual(C.potenza({ num: 2, den: 1 }, 0), { num: 1, den: 1 });
  assert.deepEqual(C.potenza({ num: 2, den: 1 }, -3), { num: 1, den: 8 });
  assert.throws(() => C.potenza({ num: 0, den: 1 }, 0));
  assert.throws(() => C.potenza({ num: 0, den: 1 }, -1));
  assert.equal(C.apice(-3), '⁻³');
  assert.equal(C.apice(10), '¹⁰');
});

test('radicali: radici esatte e fattori portati fuori, per tutti i numeri fino a 500', () => {
  for (let n = 0; n <= 1000; n++) {
    const q = Math.round(Math.sqrt(n));
    assert.equal(C.radiceEsatta(n), q * q === n ? q : null);
    const c = Math.round(Math.cbrt(n));
    assert.equal(C.radiceEsatta(n, 3), c * c * c === n ? c : null);
  }
  for (let n = 1; n <= 500; n++) {
    const { fuori, dentro } = C.portaFuori(n);
    assert.equal(fuori * fuori * dentro, n);
    assert.ok(!quadrati(dentro), `${n}: dentro ${dentro} ha ancora un quadrato`);
    const t = C.portaFuori(n, 3);
    assert.equal(t.fuori ** 3 * t.dentro, n);
  }
  assert.deepEqual(C.portaFuori(12), { fuori: 2, dentro: 3 });
  assert.deepEqual(C.portaFuori(72), { fuori: 6, dentro: 2 });
  assert.deepEqual(C.portaFuori(54, 3), { fuori: 3, dentro: 2 });
});

test('esponente razionale e razionalizzazione: lo stesso numero scritto in altro modo', () => {
  assert.deepEqual(C.esponenteRazionale(8, 1, 3), { valore: 8 ** (1 / 3), esatto: 2 });
  assert.equal(C.esponenteRazionale(8, 2, 3).esatto, 4);
  assert.equal(C.esponenteRazionale(27, 2, 3).esatto, 9);
  assert.equal(C.esponenteRazionale(16, 3, 4).esatto, 8);
  assert.equal(C.esponenteRazionale(2, 1, 2).esatto, null);
  for (let a = 1; a <= 30; a++) {
    for (let k = 2; k <= 4; k++) for (let m = 1; m <= 4; m++) assert.ok(vicino(C.esponenteRazionale(a, m, k).valore, Math.pow(a, m / k), 1e-9));
  }
  for (let a = 1; a <= 12; a++) {
    for (let b = 1; b <= 40; b++) {
      const r = C.razionalizza(a, b);
      assert.ok(vicino((r.coeff * Math.sqrt(r.radicando)) / r.den, a / Math.sqrt(b), 1e-12), `${a}/√${b}`);
      assert.ok(!quadrati(r.radicando) && r.den > 0);
    }
  }
  assert.deepEqual(C.razionalizza(1, 2), { coeff: 1, radicando: 2, den: 2 });
  assert.deepEqual(C.razionalizza(6, 3), { coeff: 2, radicando: 3, den: 1 });
  assert.deepEqual(C.razionalizza(10, 8), { coeff: 5, radicando: 2, den: 2 }); // 10/(2√2) = 5√2/2
});

test('polinomi: il prodotto si controlla sostituendo, e il trinomio si scompone solo se ci sono due interi giusti', () => {
  const f = [2, -3, 1];
  const g = [1, 4];
  for (let x = -5; x <= 5; x += 0.5) {
    assert.ok(vicino(C.valore(C.moltiplica(f, g), x), C.valore(f, x) * C.valore(g, x), 1e-9));
    assert.ok(vicino(C.valore(C.espandi([1, 2], [1, 3], [1, -1]), x), (x + 2) * (x + 3) * (x - 1), 1e-9));
  }
  for (let s = -12; s <= 12; s++) {
    for (let p = -30; p <= 30; p++) {
      const r = C.trinomioFattori(s, p);
      let esiste = false;
      for (let a = -40; a <= 40; a++) if (a * (s - a) === p) esiste = true;
      assert.equal(r !== null, esiste, `x² + ${s}x + ${p}`);
      if (r) assert.ok(r[0] + r[1] === s && r[0] * r[1] === p);
    }
  }
  assert.deepEqual(C.trinomioFattori(5, 6), [2, 3]);
  assert.deepEqual(C.trinomioFattori(-1, -6), [-3, 2]);
});

test('frazioni algebriche: semplificata vale come prima, ma i valori esclusi restano quelli di partenza', () => {
  const casi = [
    { N: [1, 0, -4], D: [1, -2], num: [1, 2], den: [1], esclusi: [2] },
    { N: [1, 0, -1], D: [1, -2, 1], num: [1, 1], den: [1, -1], esclusi: [1] },
    { N: [1, 1, 0], D: [1, 0], num: [1, 1], den: [1], esclusi: [0] },
    { N: [1, 5, 6], D: [1, 0, -9], num: [1, 2], den: [1, -3], esclusi: [-3, 3] },
    { N: [2, 1], D: [1, -5], num: [2, 1], den: [1, -5], esclusi: [5] },
  ];
  for (const k of casi) {
    const r = C.semplifica(k.N, k.D);
    assert.deepEqual(r, { num: k.num, den: k.den, esclusi: k.esclusi });
    for (let x = -6; x <= 6; x += 0.25) {
      if (vicino(C.valore(k.D, x), 0, 1e-12)) continue;
      assert.ok(vicino(C.valore(r.num, x) / C.valore(r.den, x), C.valore(k.N, x) / C.valore(k.D, x), 1e-9));
    }
    for (const e of r.esclusi) assert.equal(C.valore(k.D, e), 0);
  }
});

// ---------------------------------------------------------------------------
// Secondo: le figure
// ---------------------------------------------------------------------------

const frazione = (t) => (t.includes('/') ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : Number(t));
const esponente = (t) => {
  const mappa = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  return { base: Number(t[0]), e: Number([...t.slice(1)].map((c) => mappa[c]).join('')) };
};

test('scala delle potenze: in ogni casella c’è la potenza scritta sopra, e ogni freccia divide per 2', () => {
  const p = grezze('mat-alg-potenze-negative');
  const caselle = p.filter((q) => q.t === 'poly').map((q) => ({ q, ...lati(q) })).sort((a, b) => a.x0 - b.x0);
  assert.equal(caselle.length, 7);
  const ts = testi('mat-alg-potenze-negative');
  const tinte = { 1: 'blu', 0: 'verde', '-1': 'ocra' };
  let prima = null;
  for (const c of caselle) {
    const dentro = ts.find((t) => t.testo && t.p.x > c.x0 && t.p.x < c.x1 && t.p.y > c.y0 && t.p.y < c.y1);
    const sopra = ts.find((t) => t.testo && t.p.x > c.x0 && t.p.x < c.x1 && t.p.y < c.y0);
    const { base, e } = esponente(sopra.testo);
    assert.equal(base, 2);
    assert.ok(vicino(frazione(dentro.testo), 2 ** e), `${sopra.testo} = ${dentro.testo}`);
    assert.equal(c.q.bordo, tinte[Math.sign(e)]);
    if (prima !== null) assert.ok(vicino(prima / frazione(dentro.testo), 2), 'da una casella alla successiva si divide per 2');
    prima = frazione(dentro.testo);
  }
  const frecce = p.filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 6);
  for (const f of frecce) assert.ok(f.a.x > f.da.x);
  assert.equal(ts.filter((t) => t.chiave === 'mat.alg.diviso2').length, 6);
  assert.deepEqual(A.numeriIn(DICT.en['mat.alg.diviso2'], 'en'), [2]);
});

test('radicali: la diagonale verde è lunga il doppio della blu, e i quadrati hanno lato 1 e 2', () => {
  const p = grezze('mat-alg-radicali');
  const blu = lati(p.find((q) => q.t === 'poly' && q.bordo === 'blu'));
  const verde = lati(p.find((q) => q.t === 'poly' && q.bordo === 'verde'));
  assert.equal(blu.w, blu.h);
  assert.equal(verde.w, verde.h);
  assert.equal(verde.w, 2 * blu.w);
  const db = p.find((q) => q.t === 'linea' && q.tinta === 'blu');
  const dv = p.find((q) => q.t === 'linea' && q.tinta === 'verde');
  assert.ok(vicino(lung(db), blu.w * Math.SQRT2, 0.01));
  assert.ok(vicino(lung(dv), 2 * lung(db), 0.01));
  // Due trattini sulla verde (due diagonali √2), uno sulla blu.
  assert.equal(p.filter((q) => q.t === 'segni' && q.tinta === 'verde').length, 2);
  assert.equal(p.filter((q) => q.t === 'segni' && q.tinta === 'blu').length, 1);
  const { fuori, dentro } = C.portaFuori(FC.RADICALE.n);
  assert.deepEqual([fuori, dentro], [2, 2]);
  const t = testi('mat-alg-radicali').map((q) => q.testo);
  assert.ok(t.includes('√8 = 2√2') && t.includes('= 2√2') && t.includes('√2'));
});

test('cubo: facce quadrate, spigolo 2 e faccia 4, come dicono le potenze di 8', () => {
  const p = grezze('mat-alg-esponente-razionale');
  const davanti = lati(p.find((q) => q.t === 'poly' && q.bordo === 'blu'));
  assert.equal(davanti.w, davanti.h);
  assert.equal(davanti.w, FC.CUBO.lato);
  const ts = testi('mat-alg-esponente-razionale');
  const sotto = ts.find((q) => q.p.y > davanti.y1 && q.testo);
  const dentro = ts.find((q) => q.testo && q.p.x > davanti.x0 && q.p.x < davanti.x1 && q.p.y > davanti.y0 && q.p.y < davanti.y1);
  assert.equal(Number(sotto.testo) ** 3, FC.CUBO.volume);
  assert.equal(Number(dentro.testo), Number(sotto.testo) ** 2);
  assert.ok(ts.some((q) => q.testo === `V = ${FC.CUBO.volume}`));
  // Le scritte con le potenze dicono 2 e 4 in tutte le lingue.
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.alg.spigolo'], lang).slice(-1), [2]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.alg.faccia'], lang).slice(-1), [4]);
  }
});

test('razionalizzare: il punto rosso sta a metà di √2, e i due tratti sono uguali', () => {
  const p = grezze('mat-alg-razionalizzare');
  const tacche = testi('mat-alg-razionalizzare').filter((q) => /^\d$/.test(q.testo)).sort((a, b) => a.p.x - b.p.x);
  assert.deepEqual(tacche.map((q) => q.testo), ['0', '1', '2']);
  const x0 = tacche[0].p.x;
  const u = (tacche[2].p.x - x0) / 2;
  const v = (x) => (x - x0) / u;
  const rosso = p.find((q) => q.t === 'cerchio' && q.bordo === 'rosso');
  const blu = p.find((q) => q.t === 'cerchio' && q.bordo === 'blu');
  assert.ok(vicino(v(blu.c.x), Math.SQRT2, 0.003));
  assert.ok(vicino(v(rosso.c.x), Math.SQRT2 / 2, 0.003));
  assert.ok(vicino(v(rosso.c.x), 1 / Math.SQRT2, 0.003));
  const tratti = p.filter((q) => q.t === 'linea' && q.spessore === 5);
  assert.equal(tratti.length, 2);
  assert.ok(vicino(lung(tratti[0]), lung(tratti[1]), 0.2));
  assert.ok(testi('mat-alg-razionalizzare').some((q) => q.testo === '1/√2 = √2/2'));
});

function piastrelle(nome) {
  const p = grezze(nome).filter((q) => q.t === 'poly');
  return {
    x2: lati(p.find((q) => q.riempi === 'pieno')),
    strisce: p.filter((q) => q.riempi === 'pienoVerde').map(lati),
    unita: lati(p.find((q) => q.riempi === 'pienoOcra')),
    griglia: grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'ocra'),
  };
}

test('scomposizione: le piastrelle sono x², 3x, 2x e 6 quadretti, e insieme fanno (x + 2)(x + 3)', () => {
  const { s, p, x, unita } = FC.TRINOMIO;
  const t = piastrelle('mat-alg-scomposizione');
  assert.equal(t.x2.w, x);
  assert.equal(t.x2.h, x);
  const larga = t.strisce.find((q) => q.h === x);
  const bassa = t.strisce.find((q) => q.w === x);
  assert.equal(larga.w / unita, 3);
  assert.equal(bassa.h / unita, 2);
  assert.equal((t.unita.w / unita) * (t.unita.h / unita), p);
  assert.equal(t.griglia.length, 3); // 2 righe verticali + 1 orizzontale: 6 quadretti
  assert.equal(larga.w / unita + bassa.h / unita, s);
  assert.deepEqual(C.espandi([1, 2], [1, 3]), [1, s, p]);
  assert.ok(testi('mat-alg-scomposizione').some((q) => q.testo === '= (x + 2)(x + 3)'));
});

test('esercizio: il lato nascosto è lungo 4 quadretti, e 3 + 4 = 7, 3 · 4 = 12', () => {
  const { s, p, lato, unita } = FC.ESERCIZIO_AREA;
  const t = piastrelle('es-mat-alg-area');
  const ignoto = t.unita.w / unita;
  assert.equal(t.unita.h / unita, lato);
  assert.equal(ignoto * lato, p);
  assert.equal(ignoto + lato, s);
  assert.ok(testi('es-mat-alg-area').some((q) => q.testo === '?'));
  assert.ok(!testi('es-mat-alg-area').some((q) => q.testo === `${ignoto}x`), 'il lato nascosto non si legge nelle piastrelle');
});

test('frazione algebrica: la retta blu è y = x + 2, con il buco vuoto in (2; 4)', () => {
  const ts = testi('mat-alg-frazioni-algebriche');
  const asseX = ts.filter((q) => /^−?\d$/.test(q.testo) && q.ancora === 'mezzo');
  const asseY = ts.filter((q) => /^−?\d$/.test(q.testo) && q.ancora === 'fine');
  const num = (q) => Number(q.testo.replace('−', '-'));
  const [a1, a2] = asseX.sort((a, b) => a.p.x - b.p.x);
  const ux = (a2.p.x - a1.p.x) / (num(a2) - num(a1));
  const X = (px) => num(a1) + (px - a1.p.x) / ux;
  const [b1, b2] = asseY.sort((a, b) => a.p.y - b.p.y);
  const uy = (b2.p.y - b1.p.y) / (num(b2) - num(b1));
  // I numeri dell'asse y stanno 4 unità sotto la loro tacca.
  const Y = (py) => num(b1) + (py - (b1.p.y - 4)) / uy;
  const p = grezze('mat-alg-frazioni-algebriche');
  const retta = p.find((q) => q.t === 'poly' && q.bordo === 'blu');
  assert.ok(retta.punti.length >= 2);
  for (const e of retta.punti) assert.ok(vicino(Y(e.y), X(e.x) + 2, 0.05), `(${X(e.x)}; ${Y(e.y)})`);
  const buco = p.find((q) => q.t === 'cerchio' && q.bordo === 'rosso');
  assert.ok(vicino(X(buco.c.x), 2, 0.02) && vicino(Y(buco.c.y), 4, 0.05));
  assert.notEqual(buco.riempi, 'rosso', 'il buco è un pallino vuoto');
  assert.ok(ts.some((q) => q.testo === 'x ≠ 2'));
});

test('somma di frazioni: ogni riquadro dice la formula del suo passo, e i passi valgono lo stesso', () => {
  const ts = testi('mat-alg-frazioni-operazioni');
  const riquadri = grezze('mat-alg-frazioni-operazioni').filter((q) => q.t === 'poly').map(lati).sort((a, b) => a.y0 - b.y0);
  assert.equal(riquadri.length, FC.PASSI.length);
  FC.PASSI.forEach((s, i) => {
    const r = riquadri[i];
    const t = ts.find((q) => q.p.y > r.y0 && q.p.y < r.y1 && q.p.x > r.x0 && q.p.x < r.x1);
    assert.equal(t.testo, s.testo);
    assert.equal(t.chiave, s.chiave);
  });
  for (let x = -5; x <= 5; x += 0.25) {
    if (vicino(Math.abs(x), 1, 1e-9)) continue;
    const [a, mcm, b, c] = FC.PASSI.map((s) => s.f(x));
    assert.ok(vicino(a, b, 1e-9) && vicino(b, c, 1e-9), `x = ${x}`);
    assert.ok(vicino(mcm, x * x - 1, 1e-9));
  }
  for (const f of grezze('mat-alg-frazioni-operazioni').filter((q) => q.t === 'freccia')) assert.ok(f.a.y > f.da.y, 'le frecce scendono');
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole delle figure esistono in tutte e quattro le lingue, con gli stessi numeri', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of grezze(nome)) if (q.chiave) chiavi.add(q.chiave);
    const d = F.figura(nome).didascaliaChiave;
    if (d) chiavi.add(d);
  }
  assert.ok(chiavi.size >= 11, `solo ${chiavi.size} chiavi`);
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k], `${k} (${lang})`);
  for (const k of Object.keys(DICT.it).filter((x) => x.startsWith('mat.alg.'))) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang})`);
  }
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

const reticolo = (q) => q.t === 'linea' && q.tinta === 'tenue' && (q.spessore ?? 1) <= 1 && !q.tratteggio;
const nomeAsse = (q) => q.t === 'testo' && q.corsivo === true;
// Come per le funzioni: il reticolo del piano non conta; i nomi degli assi si
// controllano a parte, contro tutto tranne gli assi su cui stanno.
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

test('nessuna scritta tocca un contorno, in nessuna lingua (il reticolo del piano escluso)', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => reticolo(e) || nomeAsse(e)), scritta), []);
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e, asse) => reticolo(e) || asse || (e.t === 'testo' && !nomeAsse(e))), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'es-mat-alg-area', 'mat-alg-esponente-razionale', 'mat-alg-frazioni-algebriche', 'mat-alg-frazioni-operazioni',
    'mat-alg-potenze-negative', 'mat-alg-radicali', 'mat-alg-razionalizzare', 'mat-alg-scomposizione',
  ]);
});
