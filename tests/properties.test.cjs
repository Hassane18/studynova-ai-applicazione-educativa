// Prove con casi casuali (deterministici): ogni proprietà deve valere per tutti i casi generati.
// Se una proprietà fallisce, il messaggio mostra il caso che l'ha fatta fallire.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const B = path.join(__dirname, '..', '.math-build');
const N = require(path.join(B, 'math', 'numbers.js'));
const E = require(path.join(B, 'math', 'equations.js'));
const F = require(path.join(B, 'math', 'functions.js'));
const S = require(path.join(B, 'math', 'stats.js'));
const T = require(path.join(B, 'math', 'trig.js'));
const PO = require(path.join(B, 'calculus', 'poly.js'));
const LI = require(path.join(B, 'calculus', 'limits.js'));
const V = require(path.join(B, 'geometry', 'vec.js'));
const G = require(path.join(B, 'geometry', 'constructions.js'));
const Q = require(path.join(B, 'study', 'quiz.js'));
const A = require(path.join(B, 'study', 'answers.js'));
const PR = require(path.join(B, 'study', 'progress.js'));

// Generatore casuale deterministico (stesso risultato a ogni esecuzione).
let state = 20260101;
const rnd = () => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const real = (lo, hi) => lo + rnd() * (hi - lo);
const CASES = 300;
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const frac = (num, den = 1) => N.simplifyFrac({ num, den });
const fromInts = (cs) => cs.map((c) => frac(c, 1));
const numeric = (p, x) => PO.evalPolyNum(p, x);

// ---------- Equazioni ----------
test('equazioni di primo grado: la soluzione verifica l’equazione (aritmetica esatta)', () => {
  for (let i = 0; i < CASES; i++) {
    let a = int(-9, 9);
    if (a === 0) a = 1;
    const b = int(-20, 20);
    const c = int(-20, 20);
    const r = E.solveLinear(a, b, c).result;
    assert.ok(r.den > 0, `denominatore: ${a},${b},${c}`);
    assert.equal(a * r.num + b * r.den, c * r.den, `equazione ${a}x + ${b} = ${c}`);
  }
});

test('equazioni con x da entrambi i lati: classificazione e soluzione', () => {
  for (let i = 0; i < CASES; i++) {
    const a = int(-6, 6);
    const b = int(-6, 6);
    const c = int(-6, 6);
    const d = int(-6, 6);
    const r = E.solveLinearBoth(a, b, c, d).result;
    if (a === c) {
      assert.equal(r.kind, b === d ? 'infinite' : 'nessuna', `${a}x+${b}=${c}x+${d}`);
    } else {
      assert.equal(r.kind, 'unica');
      assert.equal((a - c) * r.x.num, (d - b) * r.x.den, `${a}x+${b}=${c}x+${d}`);
    }
  }
});

test('equazioni di secondo grado: radici che verificano l’equazione, numero di radici corretto', () => {
  for (let i = 0; i < CASES; i++) {
    let a = int(-5, 5);
    if (a === 0) a = 2;
    const b = int(-10, 10);
    const c = int(-10, 10);
    const r = E.solveQuadratic(a, b, c).result;
    const delta = b * b - 4 * a * c;
    if (delta < 0) {
      assert.equal(r.kind, 'nessuna', `${a},${b},${c}`);
      assert.equal(r.roots.length, 0);
      continue;
    }
    assert.equal(r.roots.length, delta === 0 ? 1 : 2, `numero di radici ${a},${b},${c}`);
    assert.equal(r.kind, delta === 0 ? 'uno' : 'due');
    for (const x of r.roots) {
      const residual = a * x * x + b * x + c;
      assert.ok(Math.abs(residual) < 1e-7 * (1 + Math.abs(a * x * x) + Math.abs(b * x) + Math.abs(c)), `radice ${x} per ${a},${b},${c}`);
    }
    if (r.roots.length === 2) assert.ok(r.roots[0] <= r.roots[1], 'radici in ordine');
  }
});

test('sistemi 2×2: soluzione che verifica entrambe le equazioni', () => {
  for (let i = 0; i < CASES; i++) {
    const [a1, b1, c1, a2, b2, c2] = [int(-6, 6), int(-6, 6), int(-6, 6), int(-6, 6), int(-6, 6), int(-6, 6)];
    const det = a1 * b2 - a2 * b1;
    const r = E.solveSystem(a1, b1, c1, a2, b2, c2).result;
    if (det !== 0) {
      assert.equal(r.kind, 'unica', `${a1},${b1},${c1} / ${a2},${b2},${c2}`);
      const { x, y } = r;
      assert.equal(a1 * x.num * y.den + b1 * y.num * x.den, c1 * x.den * y.den, 'prima equazione');
      assert.equal(a2 * x.num * y.den + b2 * y.num * x.den, c2 * x.den * y.den, 'seconda equazione');
    } else {
      const dx = c1 * b2 - c2 * b1;
      const dy = a1 * c2 - a2 * c1;
      assert.equal(r.kind, dx === 0 && dy === 0 ? 'infinite' : 'nessuna');
    }
  }
});

// ---------- Numeri e frazioni ----------
test('frazioni: il risultato coincide con il calcolo decimale e resta ridotto ai minimi termini', () => {
  const ops = ['+', '−', '×', '÷'];
  for (let i = 0; i < CASES; i++) {
    const p = { num: int(-12, 12), den: int(1, 12) };
    const q = { num: int(-12, 12), den: int(1, 12) };
    const op = ops[int(0, 3)];
    if (op === '÷' && q.num === 0) {
      assert.throws(() => N.fracOperation(op, p, q));
      continue;
    }
    const r = N.fracOperation(op, p, q).result;
    const pv = p.num / p.den;
    const qv = q.num / q.den;
    const expected = { '+': pv + qv, '−': pv - qv, '×': pv * qv, '÷': pv / qv }[op];
    assert.ok(close(N.fracToDecimal(r), expected, 1e-12), `${JSON.stringify(p)} ${op} ${JSON.stringify(q)}`);
    assert.ok(r.den > 0);
    assert.ok(r.num === 0 ? r.den === 1 : gcd(r.num, r.den) === 1, `ridotta: ${r.num}/${r.den}`);
  }
});

test('MCD ed mcm: divisori corretti e prodotto MCD·mcm = a·b', () => {
  for (let i = 0; i < CASES; i++) {
    const a = int(1, 500);
    const b = int(1, 500);
    const g = N.gcdSteps(a, b).result;
    assert.equal(g, gcd(a, b), `MCD(${a},${b})`);
    assert.equal(a % g, 0);
    assert.equal(b % g, 0);
    const l = N.lcmSteps(a, b).result;
    assert.equal(l * g, a * b, `mcm(${a},${b})`);
  }
});

test('numeri primi: la scomposizione moltiplicata dà il numero e i fattori sono primi', () => {
  for (let i = 0; i < CASES; i++) {
    const n = int(2, 3000);
    const f = N.primeFactorization(n).result;
    assert.equal(f.reduce((p, x) => p * x, 1), n, `scomposizione di ${n}`);
    for (const x of f) assert.ok(N.isPrime(x), `${x} non è primo (da ${n})`);
    for (let k = 1; k < f.length; k++) assert.ok(f[k - 1] <= f[k], 'fattori in ordine');
  }
});

test('percentuali: percentuale di un totale e calcolo inverso', () => {
  for (let i = 0; i < CASES; i++) {
    const p = int(0, 100);
    const w = int(1, 500);
    assert.ok(close(N.percentOf(p, w).result, (p * w) / 100, 1e-12));
    const part = int(0, w);
    const pct = N.percentFromParts(part, w).result;
    assert.ok(close(N.percentOf(pct, w).result, part, 1e-9), `inverso di ${part} su ${w}`);
  }
});

test('proporzioni: a : b = c : x con a·x = b·c', () => {
  for (let i = 0; i < CASES; i++) {
    let a = int(1, 20);
    const b = int(1, 20);
    const c = int(1, 20);
    if (rnd() < 0.5) a = -a;
    const x = N.solveProportion(a, b, c).result;
    assert.ok(close(a * x, b * c, 1e-9), `${a}:${b}=${c}:x`);
  }
});

// ---------- Statistica ----------
test('statistica: media, mediana dentro i limiti dei dati, moda con frequenza massima', () => {
  for (let i = 0; i < CASES; i++) {
    const n = int(1, 12);
    const values = Array.from({ length: n }, () => int(-10, 10));
    const m = S.mean(values).result;
    assert.ok(close(m, values.reduce((s, v) => s + v, 0) / n, 1e-12));
    const med = S.median(values).result;
    assert.ok(med >= Math.min(...values) && med <= Math.max(...values), `mediana ${med} di ${values}`);
    const mo = S.mode(values).result;
    const counts = S.frequencyTable(values).map((r) => r.count);
    const max = Math.max(...counts);
    if (max === 1) assert.equal(mo.length, 0);
    else {
      assert.ok(mo.length >= 1);
      for (const v of mo) assert.equal(values.filter((x) => x === v).length, max);
    }
  }
});

// ---------- Trigonometria ----------
test('triangoli rettangoli: Pitagora, seno, coseno, tangente e somma degli angoli', () => {
  for (let i = 0; i < CASES; i++) {
    const c = real(1, 50);
    const alpha = real(1, 89);
    const t = T.solveRightTriangle('ipotenusa-angolo', { c, alpha }).result;
    assert.ok(close(t.a * t.a + t.b * t.b, c * c, 1e-9), 'Pitagora (ipotenusa)');
    assert.ok(close(t.a / c, Math.sin((alpha * Math.PI) / 180), 1e-9));
    assert.ok(close(t.alpha + t.beta, 90, 1e-9));

    const a = real(0.5, 30);
    const b = real(0.5, 30);
    const u = T.solveRightTriangle('cateti', { a, b }).result;
    assert.ok(close(u.c * u.c, a * a + b * b, 1e-9), 'Pitagora (cateti)');
    assert.ok(close(Math.tan((u.alpha * Math.PI) / 180), a / b, 1e-9), 'tangente');

    const v = T.solveRightTriangle('cateto-angolo', { a, alpha }).result;
    assert.ok(close(v.b * Math.tan((alpha * Math.PI) / 180), a, 1e-9), 'cateto e tangente');
    assert.ok(close(v.c * Math.sin((alpha * Math.PI) / 180), a, 1e-9), 'cateto e seno');
  }
});

// ---------- Grafici ----------
test('zeri di una parabola con radici intere: trovati tutti e solo quelli giusti', () => {
  for (let i = 0; i < 120; i++) {
    const r1 = int(-4, 4);
    let r2 = int(-4, 4);
    if (r2 === r1) r2 = r1 + 1;
    const f = { kind: 'quadratica', a: 1, b: -(r1 + r2), c: r1 * r2 };
    const zs = F.zeros(f, -10, 10).map((x) => Math.round(x * 1e6) / 1e6);
    assert.deepEqual(zs, [Math.min(r1, r2), Math.max(r1, r2)].sort((p, q) => p - q), `radici ${r1}, ${r2}`);
  }
});

test('intersezioni tra due rette: il punto appartiene a entrambe', () => {
  for (let i = 0; i < CASES; i++) {
    const m1 = int(-5, 5);
    let m2 = int(-5, 5);
    if (m2 === m1) m2 = m1 + 1;
    const q1 = int(-5, 5);
    const q2 = int(-5, 5);
    const pts = F.intersections({ kind: 'lineare', a: m1, b: q1, c: 0 }, { kind: 'lineare', a: m2, b: q2, c: 0 }, -1000, 1000);
    assert.equal(pts.length, 1, `rette ${m1}x+${q1} e ${m2}x+${q2}`);
    assert.ok(close(m1 * pts[0].x + q1, pts[0].y, 1e-7));
    assert.ok(close(m2 * pts[0].x + q2, pts[0].y, 1e-7));
    assert.ok(close(pts[0].x, (q2 - q1) / (m1 - m2), 1e-6));
  }
});

test('pendenza della tangente: formula esatta per una parabola', () => {
  for (let i = 0; i < CASES; i++) {
    const a = int(-4, 4) || 1;
    const b = int(-6, 6);
    const x0 = real(-5, 5);
    const f = { kind: 'quadratica', a, b, c: 0 };
    assert.ok(close(F.slopeAt(f, x0), 2 * a * x0 + b, 1e-4), `derivata in ${x0}`);
  }
});

// ---------- Calcolo ----------
const randomPoly = (maxDeg) => {
  const deg = int(0, maxDeg);
  const cs = Array.from({ length: deg + 1 }, () => int(-5, 5));
  if (cs[deg] === 0) cs[deg] = int(1, 5);
  return fromInts(cs);
};

test('derivata polinomiale: coincide con la derivata numerica', () => {
  for (let i = 0; i < CASES; i++) {
    const p = randomPoly(4);
    const d = PO.derivative(p).result;
    const x = real(-3, 3);
    const h = 1e-5;
    const numericD = (numeric(p, x + h) - numeric(p, x - h)) / (2 * h);
    assert.ok(close(numeric(d, x), numericD, 1e-4), `derivata di grado ${p.length - 1} in ${x}`);
  }
});

test('primitiva: derivandola si ottiene di nuovo il polinomio di partenza', () => {
  for (let i = 0; i < CASES; i++) {
    const p = randomPoly(4);
    const back = PO.derivative(PO.antiderivative(p).result).result;
    const len = Math.max(p.length, back.length);
    for (let k = 0; k < len; k++) {
      const x = p[k] ?? frac(0);
      const y = back[k] ?? frac(0);
      assert.ok(N.fracToDecimal(x) === N.fracToDecimal(y), `coefficiente x^${k}`);
    }
  }
});

test('integrale definito: coincide con la regola di Simpson', () => {
  for (let i = 0; i < 150; i++) {
    const p = randomPoly(4);
    const lo = int(-2, 1);
    const hi = lo + int(1, 3);
    const exact = PO.definiteIntegral(p, frac(lo), frac(hi)).result;
    const n = 2000;
    const h = (hi - lo) / n;
    let s = numeric(p, lo) + numeric(p, hi);
    for (let k = 1; k < n; k++) s += numeric(p, lo + k * h) * (k % 2 === 1 ? 4 : 2);
    const simpson = (s * h) / 3;
    assert.ok(close(N.fracToDecimal(exact), simpson, 1e-6), `integrale su [${lo};${hi}]`);
  }
});

test('radici di un polinomio: ciascuna annulla il polinomio, non ce ne sono più del grado', () => {
  for (let i = 0; i < CASES; i++) {
    const p = randomPoly(4);
    const roots = PO.polyRoots(p);
    assert.ok(roots.length <= Math.max(0, PO.degree(p)), `troppe radici per grado ${PO.degree(p)}`);
    for (const r of roots) {
      const scale = 1 + p.reduce((s, c) => s + Math.abs(N.fracToDecimal(c)) * Math.pow(Math.abs(r) + 1, 4), 0);
      assert.ok(Math.abs(numeric(p, r)) < 1e-6 * scale, `radice ${r} di ${PO.polyToString(p)}`);
    }
    for (let k = 1; k < roots.length; k++) assert.ok(roots[k] - roots[k - 1] > 1e-6, 'radici distinte');
  }
});

test('studio: nei punti critici la derivata è zero, e l’intercetta è il termine noto', () => {
  for (let i = 0; i < CASES; i++) {
    const p = randomPoly(4);
    const s = PO.studyPoly(p).result;
    assert.ok(close(s.intercept, N.fracToDecimal(p[0] ?? frac(0)), 1e-12));
    const d = PO.derivative(p).result;
    for (const c of s.critical) {
      const scale = 1 + Math.abs(numeric(d, c.x));
      assert.ok(Math.abs(numeric(d, c.x)) < 1e-6 * scale, `derivata in punto critico ${c.x}`);
    }
  }
});

test('area: coincide con l’integrale della parte positiva del valore assoluto', () => {
  for (let i = 0; i < 120; i++) {
    const p = randomPoly(3);
    const lo = int(-2, 0);
    const hi = lo + int(1, 3);
    const area = PO.areaBetween(p, lo, hi).result;
    const n = 4000;
    const h = (hi - lo) / n;
    let s = Math.abs(numeric(p, lo)) + Math.abs(numeric(p, hi));
    for (let k = 1; k < n; k++) s += Math.abs(numeric(p, lo + k * h)) * (k % 2 === 1 ? 4 : 2);
    const simpson = (s * h) / 3;
    assert.ok(Math.abs(area - simpson) < 1e-3 * Math.max(1, simpson), `area ${area} contro ${simpson}`);
  }
});

test('limiti all’infinito: il valore coincide con il comportamento numerico per x = ±10⁶', () => {
  for (let i = 0; i < CASES; i++) {
    const Np = randomPoly(3);
    const Dp = randomPoly(3);
    for (const dir of ['+∞', '−∞']) {
      const x = dir === '+∞' ? 1e6 : -1e6;
      const f = numeric(Np, x) / numeric(Dp, x);
      const r = LI.limitAtInfinity(Np, Dp, dir).result;
      if (r.kind === 'valore') {
        assert.ok(Math.abs(f - N.fracToDecimal(r.value)) < 1e-3 * Math.max(1, Math.abs(N.fracToDecimal(r.value))), `${dir}: ${f} ≠ ${N.fracToDecimal(r.value)}`);
      } else {
        assert.equal(Math.sign(f), r.sign, `segno a ${dir}`);
        assert.ok(Math.abs(f) > 1e3, `a ${dir} il valore deve essere grande: ${f}`);
      }
    }
  }
});

test('limiti in un punto: sostituzione dove il denominatore non si annulla, lati coerenti dove si annulla', () => {
  for (let i = 0; i < CASES; i++) {
    const Np = randomPoly(3);
    const Dp = randomPoly(3);
    const a = int(-2, 2);
    const dv = numeric(Dp, a);
    const nv = numeric(Np, a);
    const r = LI.limitAtPoint(Np, Dp, frac(a)).result;
    if (Math.abs(dv) > 1e-9) {
      assert.equal(r.kind, 'valore');
      assert.ok(close(N.fracToDecimal(r.value), nv / dv, 1e-9), `sostituzione in ${a}`);
    } else if (Math.abs(nv) > 1e-9) {
      const h = 1e-6;
      const left = Math.sign(numeric(Np, a - h) / numeric(Dp, a - h));
      const right = Math.sign(numeric(Np, a + h) / numeric(Dp, a + h));
      if (r.kind === 'infinito') {
        assert.equal(left, r.sign);
        assert.equal(right, r.sign);
      } else {
        assert.equal(r.kind, 'bilaterale', `${a}: ${JSON.stringify(r)}`);
        assert.equal(r.left, left);
        assert.equal(r.right, right);
      }
    }
  }
});

// ---------- Geometria ----------
const randomTriangle = () => {
  for (;;) {
    const A = V.pt(int(-6, 6), int(-6, 6));
    const B = V.pt(int(-6, 6), int(-6, 6));
    const C = V.pt(int(-6, 6), int(-6, 6));
    if (V.triangleArea(A, B, C) >= 1) return [A, B, C];
  }
};

test('triangoli: circocentro, incentro, baricentro, ortocentro e relazione di Eulero', () => {
  for (let i = 0; i < CASES; i++) {
    const [A, B, C] = randomTriangle();
    const O = V.circumcenter(A, B, C);
    const R = V.dist(O, A);
    assert.ok(close(V.dist(O, B), R, 1e-9) && close(V.dist(O, C), R, 1e-9), 'circocentro equidistante');
    const info = V.triangleInfo(A, B, C);
    assert.ok(close(info.circumradius, R, 1e-7), 'raggio circoscritto');
    const I = V.incenter(A, B, C);
    const distToLine = (P, X, Y) => Math.abs(V.cross(V.sub(Y, X), V.sub(P, X))) / V.dist(X, Y);
    assert.ok(close(distToLine(I, A, B), info.inradius, 1e-7), 'incentro a distanza r da AB');
    assert.ok(close(distToLine(I, B, C), info.inradius, 1e-7), 'incentro a distanza r da BC');
    assert.ok(close(distToLine(I, C, A), info.inradius, 1e-7), 'incentro a distanza r da CA');
    const H = V.orthocenter(A, B, C);
    assert.ok(Math.abs(V.dot(V.sub(H, A), V.sub(C, B))) < 1e-6, 'altezza da A perpendicolare a BC');
    assert.ok(Math.abs(V.dot(V.sub(H, B), V.sub(C, A))) < 1e-6, 'altezza da B perpendicolare a CA');
    const sum = V.add(V.add(A, B), C);
    assert.ok(close(H.x, sum.x - 2 * O.x, 1e-7) && close(H.y, sum.y - 2 * O.y, 1e-7), 'Eulero: H = A+B+C−2O');
    const G = V.centroid(A, B, C);
    assert.ok(close(G.x, sum.x / 3, 1e-12) && close(G.y, sum.y / 3, 1e-12));
    assert.ok(close(info.angles[0] + info.angles[1] + info.angles[2], 180, 1e-7), 'somma degli angoli');
    assert.ok(close(info.area, V.polygonArea([A, B, C]), 1e-9), 'area');
  }
});

test('costruzioni con riga e compasso: il risultato verifica la proprietà della figura', () => {
  let built = 0;
  for (let i = 0; i < CASES; i++) {
    const A = V.pt(int(-5, 5), int(-5, 5));
    const B = V.pt(int(-5, 5), int(-5, 5));
    if (V.dist(A, B) < 1) continue;
    const C = V.pt(int(-5, 5), int(-5, 5));
    const P = V.pt(int(-5, 5), int(-5, 5));
    const base = { A, B, C, P };
    // Mediatrice
    const med = G.buildConstruction('mediatrice', base).result.line;
    const M = V.midpoint(A, B);
    assert.ok(Math.abs(V.cross(med.d, V.sub(M, med.p))) < 1e-6 * V.norm(med.d), 'la mediatrice passa per il punto medio');
    assert.ok(Math.abs(V.dot(med.d, V.sub(B, A))) < 1e-6 * V.norm(med.d) * V.dist(A, B), 'la mediatrice è perpendicolare');
    // Equilatero
    const eq = G.buildConstruction('equilatero', base).result.pts[2];
    assert.ok(close(V.dist(A, eq), V.dist(A, B), 1e-9) && close(V.dist(B, eq), V.dist(A, B), 1e-9), 'equilatero');
    // Perpendicolare per P (solo se P non sta sulla retta AB)
    if (V.distPointLine(P, V.lineThrough(A, B)) > 0.2) {
      const pe = G.buildConstruction('perpendicolare', base).result.line;
      assert.ok(Math.abs(V.cross(pe.d, V.sub(P, pe.p))) < 1e-6 * V.norm(pe.d), 'la perpendicolare passa per P');
      assert.ok(Math.abs(V.dot(pe.d, V.sub(B, A))) < 1e-6 * V.norm(pe.d) * V.dist(A, B), 'la perpendicolare è perpendicolare ad AB');
    }
    // Bisettrice (angolo ABC con vertice B; C non allineato con A e B)
    if (V.triangleArea(A, B, C) > 0.5) {
      const bis = G.buildConstruction('bisettrice', { A, B, C, P }).result.line;
      const F2 = V.add(bis.p, bis.d);
      const angle1 = V.angleAt(A, B, F2);
      const angle2 = V.angleAt(F2, B, C);
      assert.ok(Math.abs(angle1 - angle2) < 1e-6, `bisettrice: ${angle1} ≠ ${angle2}`);
    }
    built += 1;
  }
  assert.ok(built > 150, `troppi casi scartati: ${built}`);
});

// ---------- Studio e quiz ----------
test('quiz: quattro opzioni diverse, la risposta giusta è nella posizione indicata', () => {
  for (let i = 0; i < 150; i++) {
    const n = int(4, 10);
    const pool = Array.from({ length: n }, (_, k) => ({ question: `Domanda ${k}`, answer: `risposta${k}` }));
    const quiz = Q.makeQuiz(pool, 5, rnd);
    for (const q of quiz) {
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.equal(q.options[q.correct], q.answer);
      assert.ok(q.correct >= 0 && q.correct < 4);
    }
  }
});

test('risposte: confronto ignora maiuscole e spazi, la normalizzazione è stabile', () => {
  const words = ['Hallo', 'viele Grüße', 'Ich bin', 'sein', 'Hast du Lust?', 'x = 4'];
  for (const w of words) {
    assert.ok(A.isCorrect(w.toUpperCase(), w), w);
    assert.ok(A.isCorrect(`  ${w}  `, w), w);
    const once = A.normalizeAnswer(w);
    assert.equal(A.normalizeAnswer(once), once, 'normalizzazione idempotente');
  }
  assert.equal(A.isCorrect('viele Grusse', 'viele Grüße'), false, 'gli accenti contano');
});

test('progressi: i totali per materia sommano al totale generale', () => {
  for (let i = 0; i < 100; i++) {
    const subjects = ['a', 'b', 'c'];
    const lessons = Array.from({ length: int(0, 30) }, (_, k) => ({
      id: `l${k}`,
      subjectId: subjects[int(0, 2)],
      topic: `T${int(0, 3)}`,
    }));
    const done = new Set(lessons.filter(() => rnd() < 0.4).map((l) => l.id));
    const s = PR.summarizeProgress(lessons, done);
    const sumDone = Object.values(s.bySubject).reduce((t, x) => t + x.done, 0);
    const sumTotal = Object.values(s.bySubject).reduce((t, x) => t + x.total, 0);
    assert.equal(sumDone, s.overall.done);
    assert.equal(sumTotal, s.overall.total);
    for (const sub of Object.values(s.bySubject)) {
      assert.equal(sub.topics.reduce((t, x) => t + x.total, 0), sub.total);
      assert.equal(sub.topics.reduce((t, x) => t + x.done, 0), sub.done);
    }
  }
});
