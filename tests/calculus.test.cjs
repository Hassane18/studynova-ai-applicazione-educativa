// Test del calcolo: polinomi, derivate, integrali, radici, studio, limiti, area. Dopo la compilazione in .math-build.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build', 'calculus');
const P = require(path.join(dir, 'poly.js'));
const L = require(path.join(dir, 'limits.js'));
const N = require(path.join(__dirname, '..', '.math-build', 'math', 'numbers.js'));

const f = (num, den = 1) => N.simplifyFrac({ num, den });
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

// ---------- Lettura e scrittura dei polinomi ----------
test('lettura di polinomi scritti a mano', () => {
  assert.deepEqual(P.parsePoly('x^3 - 3x'), [f(0), f(-3), f(0), f(1)]);
  assert.deepEqual(P.parsePoly('3x^2 + 2x - 1'), [f(-1), f(2), f(3)]);
  assert.deepEqual(P.parsePoly('0,5x'), [f(0), f(1, 2)]);
  assert.deepEqual(P.parsePoly('-x'), [f(0), f(-1)]);
  assert.deepEqual(P.parsePoly('5'), [f(5)]);
  assert.throws(() => P.parsePoly('x^2/2'));
  assert.throws(() => P.parsePoly('(x+1)'));
  assert.throws(() => P.parsePoly(''));
});

test('scrittura leggibile dei polinomi', () => {
  assert.equal(P.polyToString(P.parsePoly('3x^2 + 2x - 1')), '3x² + 2x − 1');
  assert.equal(P.polyToString(P.parsePoly('-x^3 + x')), '−x³ + x');
  assert.equal(P.polyToString([]), '0');
});

// ---------- Derivate e integrali ----------
test('derivata: regola della potenza e costanti', () => {
  const d = P.derivative(P.parsePoly('x^3 - 3x'));
  assert.equal(P.polyToString(d.result), '3x² − 3');
  assert.equal(P.polyToString(P.derivative(P.parsePoly('5')).result), '0');
  assert.ok(d.steps.length >= 3, 'i passaggi devono essere spiegati');
});

test('primitiva e integrale definito', () => {
  const F = P.antiderivative(P.parsePoly('3x^2 + 2x'));
  assert.equal(P.polyToString(F.result), 'x³ + x²');
  // ∫_0^2 (3x² + 2x) dx = (8 + 4) − 0 = 12
  assert.deepEqual(P.definiteIntegral(P.parsePoly('3x^2 + 2x'), f(0), f(2)).result, f(12));
});

test('area tra il grafico e l’asse x, anche quando il grafico lo attraversa', () => {
  near(P.areaBetween(P.parsePoly('x^2'), -1, 1).result, 2 / 3);
  near(P.areaBetween(P.parsePoly('x'), -1, 1).result, 1);
});

test('retta tangente: pendenza e punto di tangenza esatti', () => {
  const t = P.tangentAt(P.parsePoly('x^3 - 2x + 5'), f(2));
  assert.deepEqual(t.result.m, f(10));
  assert.deepEqual(t.result.y0, f(9));
  assert.equal(t.result.equation, 'y = 10·x − 11');
});

// ---------- Radici e studio ----------
test('divisione per (x − a): schema di Ruffini', () => {
  const r = P.divideByXminus(P.parsePoly('x^2 - 4'), f(2));
  assert.deepEqual(r.q, [f(2), f(1)]); // quoziente x + 2
  assert.deepEqual(r.r, f(0));
});

test('radici reali, comprese le doppie', () => {
  const a = P.polyRoots(P.parsePoly('x^2 - 4'));
  near(a[0], -2);
  near(a[1], 2);
  const b = P.polyRoots(P.parsePoly('x^2 - 2x + 1'));
  assert.equal(b.length, 1);
  near(b[0], 1, 1e-4);
  const c = P.polyRoots(P.parsePoly('x^3 - 3x'));
  assert.equal(c.length, 3);
  near(c[0], -Math.sqrt(3), 1e-6);
  near(c[1], 0, 1e-6);
  near(c[2], Math.sqrt(3), 1e-6);
});

test('studio di x³ − 3x: massimo, minimo e intervalli di crescenza', () => {
  const s = P.studyPoly(P.parsePoly('x^3 - 3x')).result;
  const max = s.critical.find((c) => c.kind === 'max');
  const min = s.critical.find((c) => c.kind === 'min');
  near(max.x, -1, 1e-4);
  near(max.y, 2, 1e-4);
  near(min.x, 1, 1e-4);
  near(min.y, -2, 1e-4);
  assert.deepEqual(
    s.monotone.map((m) => m.trend),
    ['up', 'down', 'up'],
  );
  assert.equal(s.zeros.length, 3);
});

// ---------- Limiti ----------
test('limite per x → ±∞ confrontando i gradi', () => {
  const a = L.limitAtInfinity(P.parsePoly('3x^2 + 1'), P.parsePoly('x^2 - 5'), '+∞').result;
  assert.deepEqual(a, { kind: 'valore', value: f(3) });
  const b = L.limitAtInfinity(P.parsePoly('x'), P.parsePoly('x^2'), '+∞').result;
  assert.deepEqual(b, { kind: 'valore', value: f(0) });
  const c = L.limitAtInfinity(P.parsePoly('x^3'), P.parsePoly('x^2'), '+∞').result;
  assert.deepEqual(c, { kind: 'infinito', sign: 1 });
  // x³/x² = x: per x → −∞ tende a −∞
  const d = L.limitAtInfinity(P.parsePoly('x^3'), P.parsePoly('x^2'), '−∞').result;
  assert.deepEqual(d, { kind: 'infinito', sign: -1 });
});

test('limite in un punto: sostituzione, forma 0/0, infinito', () => {
  // lim x→2 (x² − 4)/(x − 2) = 4, si semplifica il fattore (x − 2)
  assert.deepEqual(L.limitAtPoint(P.parsePoly('x^2 - 4'), P.parsePoly('x - 2'), f(2)).result, { kind: 'valore', value: f(4) });
  // lim x→−1 (x² − 1)/(x + 1) = −2
  assert.deepEqual(L.limitAtPoint(P.parsePoly('x^2 - 1'), P.parsePoly('x + 1'), f(-1)).result, { kind: 'valore', value: f(-2) });
  // lim x→0 3x/x = 3
  assert.deepEqual(L.limitAtPoint(P.parsePoly('3x'), P.parsePoly('x'), f(0)).result, { kind: 'valore', value: f(3) });
  // lim x→1 x/(x − 1): da sinistra −∞, da destra +∞
  assert.deepEqual(L.limitAtPoint(P.parsePoly('x'), P.parsePoly('x - 1'), f(1)).result, { kind: 'bilaterale', left: -1, right: 1 });
});
