// Test del motore di matematica. Si eseguono dopo la compilazione in .math-build (vedi npm run test:math).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const N = require(path.join(dir, 'math', 'numbers.js'));
const E = require(path.join(dir, 'math', 'equations.js'));
const F = require(path.join(dir, 'math', 'functions.js'));
const S = require(path.join(dir, 'math', 'stats.js'));
const T = require(path.join(dir, 'math', 'trig.js'));

const close = (actual, expected, eps = 1e-6) => assert.ok(Math.abs(actual - expected) < eps, `${actual} ≠ ${expected}`);

// ---------- Numeri e frazioni ----------
test('MCD e mcm con l’algoritmo di Euclide', () => {
  assert.equal(N.gcdSteps(48, 18).result, 6);
  assert.equal(N.lcmSteps(4, 6).result, 12);
  assert.ok(N.gcdSteps(48, 18).steps.length >= 3, 'i passaggi devono essere spiegati');
});

test('numeri primi e scomposizione', () => {
  assert.equal(N.isPrime(1), false);
  assert.equal(N.isPrime(2), true);
  assert.equal(N.isPrime(91), false);
  assert.equal(N.isPrime(97), true);
  assert.deepEqual(N.primeFactorization(360).result, [2, 2, 2, 3, 3, 5]);
  assert.deepEqual(N.primeFactorization(97).result, [97]);
  assert.equal(N.powerForm([2, 2, 2, 3, 3, 5]), '2³ × 3² × 5');
});

test('operazioni tra frazioni', () => {
  assert.deepEqual(N.fracOperation('+', { num: 1, den: 2 }, { num: 1, den: 3 }).result, { num: 5, den: 6 });
  assert.deepEqual(N.fracOperation('−', { num: 3, den: 4 }, { num: 1, den: 4 }).result, { num: 1, den: 2 });
  assert.deepEqual(N.fracOperation('×', { num: 2, den: 3 }, { num: 3, den: 4 }).result, { num: 1, den: 2 });
  assert.deepEqual(N.fracOperation('÷', { num: 1, den: 2 }, { num: 1, den: 4 }).result, { num: 2, den: 1 });
  assert.throws(() => N.fracOperation('÷', { num: 1, den: 2 }, { num: 0, den: 3 }));
});

test('percentuali e proporzioni', () => {
  assert.equal(N.percentOf(15, 80).result, 12);
  assert.equal(N.percentFromParts(12, 80).result, 15);
  assert.equal(N.solveProportion(2, 5, 6).result, 15); // 2 : 5 = 6 : 15
});

// ---------- Equazioni ----------
test('equazione di primo grado', () => {
  assert.deepEqual(E.solveLinear(2, 3, 11).result, { num: 4, den: 1 });
  assert.deepEqual(E.solveLinear(2, 1, 4).result, { num: 3, den: 2 });
});

test('equazione con x da entrambi i lati', () => {
  const r = E.solveLinearBoth(3, 1, 1, 5).result; // 3x + 1 = x + 5 → x = 2
  assert.equal(r.kind, 'unica');
  assert.deepEqual(r.x, { num: 2, den: 1 });
  assert.equal(E.solveLinearBoth(2, 0, 2, 0).result.kind, 'infinite');
  assert.equal(E.solveLinearBoth(1, 0, 1, 3).result.kind, 'nessuna');
});

test('equazione di secondo grado: due, una e nessuna soluzione', () => {
  const two = E.solveQuadratic(1, -5, 6).result;
  assert.equal(two.kind, 'due');
  assert.deepEqual(two.roots.map((x) => Math.round(x * 1e9) / 1e9), [2, 3]);

  const sym = E.solveQuadratic(1, 0, -4).result;
  assert.deepEqual(sym.roots.map((x) => Math.round(x * 1e9) / 1e9), [-2, 2]);

  const one = E.solveQuadratic(1, 2, 1).result;
  assert.equal(one.kind, 'uno');
  assert.deepEqual(one.roots, [-1]);

  const none = E.solveQuadratic(1, 0, 1).result;
  assert.equal(none.kind, 'nessuna');
  assert.equal(none.delta, -4);
});

test('sistema 2×2 con il metodo di Cramer', () => {
  const r = E.solveSystem(1, 1, 3, 1, -1, 1).result; // x + y = 3 ; x − y = 1
  assert.equal(r.kind, 'unica');
  assert.deepEqual(r.x, { num: 2, den: 1 });
  assert.deepEqual(r.y, { num: 1, den: 1 });
  assert.equal(E.solveSystem(1, 1, 2, 2, 2, 4).result.kind, 'infinite');
  assert.equal(E.solveSystem(1, 1, 2, 1, 1, 3).result.kind, 'nessuna');
});

// ---------- Funzioni e grafici ----------
test('valori, descrizione e tabella', () => {
  assert.equal(F.evalFn({ kind: 'quadratica', a: 1, b: -5, c: 6 }, 2), 0);
  assert.equal(F.evalFn({ kind: 'lineare', a: 2, b: 1, c: 0 }, 1), 3);
  assert.equal(F.describeFn({ kind: 'quadratica', a: 2, b: -3, c: 1 }), 'f(x) = 2x² − 3x + 1');
  assert.equal(F.describeFn({ kind: 'lineare', a: 1, b: 0, c: 0 }), 'f(x) = x');
  assert.deepEqual(F.valueTable({ kind: 'lineare', a: 2, b: 1, c: 0 }, [1]), [{ x: 1, y: 3 }]);
});

test('zeri di una parabola', () => {
  const roots = F.zeros({ kind: 'quadratica', a: 1, b: 0, c: -4 }, -10, 10);
  assert.equal(roots.length, 2);
  close(roots[0], -2);
  close(roots[1], 2);
});

test('zeri della tangente sono multipli di π', () => {
  const roots = F.zeros({ kind: 'tangente', a: 1, b: 1, c: 0 }, -10, 10);
  assert.equal(roots.length, 7);
  close(roots[3], 0, 1e-5);
});

test('intersezione tra due rette', () => {
  const pts = F.intersections({ kind: 'lineare', a: 1, b: 0, c: 0 }, { kind: 'lineare', a: 2, b: -3, c: 0 }, -10, 10);
  assert.equal(pts.length, 1);
  close(pts[0].x, 3);
  close(pts[0].y, 3);
});

test('pendenza e tangente di x² nel punto 3', () => {
  const f = { kind: 'quadratica', a: 1, b: 0, c: 0 };
  close(F.slopeAt(f, 3), 6, 1e-4);
  const t = F.tangentAt(f, 3);
  assert.equal(t.y0, 9);
  assert.equal(t.equation, 'y = 6x − 9');
});

test('l’asintoto non è uno zero', () => {
  assert.deepEqual(F.zeros({ kind: 'razionale', a: 1, b: 0, c: 0 }, -10, 10), []);
});

test('la tangente disegnata si spezza agli asintoti', () => {
  const segments = F.sampleSegments({ kind: 'tangente', a: 1, b: 1, c: 0 }, -10, 10, -10, 10);
  assert.ok(segments.length > 1);
});

test('vertice della parabola', () => {
  assert.deepEqual(F.quadraticVertex(1, -4, 3), { x: 2, y: -1 });
});

// ---------- Statistica e probabilità ----------
test('media, mediana e moda', () => {
  assert.equal(S.mean([2, 4, 6]).result, 4);
  assert.equal(S.median([5, 1, 3]).result, 3);
  assert.equal(S.median([1, 2, 3, 4]).result, 2.5);
  assert.deepEqual(S.mode([1, 2, 2, 3]).result, [2]);
  assert.deepEqual(S.mode([1, 2, 3]).result, []);
  assert.deepEqual(S.mode([1, 1, 2, 2]).result, [1, 2]);
});

test('lettura dei dati con virgola decimale', () => {
  assert.deepEqual(S.parseNumbers('2,5 3.5; 4'), [2.5, 3.5, 4]);
  assert.deepEqual(S.parseNumbers('1, 2, 3'), [1, 2, 3]);
  assert.throws(() => S.parseNumbers('1 abc'));
});

test('probabilità classica', () => {
  const r = S.classicalProbability(3, 6).result;
  assert.deepEqual({ num: r.num, den: r.den }, { num: 1, den: 2 });
  assert.equal(r.percent, 50);
  assert.throws(() => S.classicalProbability(7, 6));
});

// ---------- Trigonometria ----------
test('triangolo rettangolo: ipotenusa e angolo', () => {
  const r = T.solveRightTriangle('ipotenusa-angolo', { c: 10, alpha: 30 }).result;
  close(r.a, 5, 1e-9);
  close(r.b, 8.660254, 1e-6);
  assert.equal(r.beta, 60);
});

test('triangolo rettangolo: due cateti', () => {
  const r = T.solveRightTriangle('cateti', { a: 3, b: 4 }).result;
  close(r.c, 5, 1e-9);
  close(r.alpha, 36.8699, 1e-3);
});

test('triangolo rettangolo: cateto e angolo', () => {
  const r = T.solveRightTriangle('cateto-angolo', { a: 5, alpha: 30 }).result;
  close(r.b, 8.660254, 1e-6);
  close(r.c, 10, 1e-9);
});

test('angoli non validi sono rifiutati', () => {
  assert.throws(() => T.solveRightTriangle('ipotenusa-angolo', { c: 10, alpha: 90 }));
  assert.throws(() => T.solveRightTriangle('cateto-angolo', { a: 5, alpha: 0 }));
});

// ---------- Separatore dei decimali ----------
// In italiano e in francese i decimali si scrivono con la virgola, nello svizzero
// tedesco e in inglese con il punto. Il separatore vale per tutti i numeri calcolati.

test('il separatore di partenza è il punto', () => {
  assert.equal(N.fmt(0.75), '0.75');
  assert.equal(N.localizeDecimal('0.50'), '0.50');
});

test('con la virgola i numeri calcolati si scrivono alla italiana', () => {
  N.setDecimalSeparator(',');
  try {
    assert.equal(N.fmt(0.75), '0,75');
    assert.equal(N.fmt(0.8333), '0,8333');
    assert.equal(N.localizeDecimal('0.50'), '0,50');
    // Gli interi non prendono separatore, e quello che numero non è resta intatto.
    assert.equal(N.fmt(4), '4');
    assert.equal(N.fmt(-12), '-12');
    assert.equal(N.fracToString({ num: 3, den: 4 }), '3/4');
  } finally {
    N.setDecimalSeparator('.');
  }
});

test('tornando al punto i numeri tornano come prima', () => {
  assert.equal(N.fmt(0.75), '0.75');
});
