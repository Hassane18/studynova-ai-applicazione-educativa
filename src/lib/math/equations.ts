// Equazioni e sistemi con i passaggi spiegati e la verifica finale.
import { fmt, fracToDecimal, fracToString, simplifyFrac, superscript, type Frac, type Solved, type Step } from './numbers';

// I passaggi portano la chiave del dizionario (src/lib/i18n/dict.ts) e i valori da
// mettere nei segnaposto, non la frase già scritta: così la stessa spiegazione
// esiste nelle quattro lingue. Le formule (2x + 3 = 11, Δ = b² − 4ac) restano
// scritte qui: sono notazione, uguale in tutte le lingue. Nel dizionario va solo
// la parte in parole. Anche gli errori portano la chiave come messaggio.

// Helper per scrivere i termini come li scriverebbe uno studente: 2x, −x, + 3, − 5.
function term(coef: number, letter: string): string {
  if (coef === 0) return '';
  if (coef === 1) return letter;
  if (coef === -1) return `−${letter}`;
  return `${fmt(coef)}${letter}`;
}

function addend(b: number, letter = ''): string {
  if (b === 0) return '';
  const sign = b < 0 ? '−' : '+';
  // Davanti a una lettera il coefficiente 1 non si scrive: « + y », non « + 1y ».
  // Da solo invece si scrive, perché « + 1 » è un numero: term() segue la stessa regola.
  const size = letter !== '' && Math.abs(b) === 1 ? '' : fmt(Math.abs(b));
  return ` ${sign} ${size}${letter}`;
}

const mark = (ok: boolean): string => (ok ? '✓' : '✗');

// Equazione di primo grado: a·x + b = c.
export function solveLinear(a: number, b: number, c: number): Solved<Frac> {
  if (a === 0) throw new Error('eq.err.aZero');
  const rest = c - b;
  const result = simplifyFrac({ num: rest, den: a });
  const steps: Step[] = [
    { key: 'eq.s.eq', values: { eq: `${term(a, 'x')}${addend(b)} = ${fmt(c)}` } },
  ];
  // Con b = 0 non c'è niente da portare a destra: il passaggio direbbe soltanto
  // « 2x = 4 = 4 », quindi si salta. Succede ogni volta che solveLinearBoth
  // richiama questa funzione, perché passa sempre b = 0.
  if (b !== 0) {
    steps.push({
      key: 'eq.s.lin.move',
      values: { b: fmt(b), expr: `${term(a, 'x')} = ${fmt(c)}${addend(-b)} = ${fmt(rest)}` },
    });
  }
  steps.push({
    key: 'eq.s.lin.divide',
    values: { a: fmt(a), rest: fmt(rest), result: fracToString(result) },
  });
  if (!Number.isInteger(fracToDecimal(result))) {
    steps.push({ key: 'eq.s.lin.decimal', values: { value: fmt(fracToDecimal(result)) } });
  }
  const check = a * result.num + b * result.den === c * result.den;
  steps.push({
    key: 'eq.s.lin.check',
    values: {
      result: fracToString(result),
      expr: `${fmt(a)} × (${fracToString(result)})${addend(b)}`,
      c: fmt(c),
      mark: mark(check),
    },
  });
  return { result, steps };
}

// Equazione con x a entrambi i membri: a·x + b = c·x + d.
export type LinearBothResult = { kind: 'unica'; x: Frac } | { kind: 'infinite' } | { kind: 'nessuna' };

export function solveLinearBoth(a: number, b: number, c: number, d: number): Solved<LinearBothResult> {
  const coef = a - c;
  const rhs = d - b;
  const steps: Step[] = [
    { key: 'eq.s.eq', values: { eq: `${term(a, 'x')}${addend(b)} = ${term(c, 'x')}${addend(d)}` } },
    {
      key: 'eq.s.both.move',
      values: { expr: `(${fmt(a)} − ${fmt(c)})x = ${fmt(d)} − ${fmt(b)}` },
    },
    { key: 'eq.s.both.so', values: { coef: fmt(coef), rhs: fmt(rhs) } },
  ];
  if (coef === 0) {
    if (rhs === 0) {
      steps.push({ key: 'eq.s.both.infinite' });
      return { result: { kind: 'infinite' }, steps };
    }
    steps.push({ key: 'eq.s.both.none' });
    return { result: { kind: 'nessuna' }, steps };
  }
  const single = solveLinear(coef, 0, rhs);
  const all: (string | Step)[] = [...steps, ...single.steps];
  return { result: { kind: 'unica', x: single.result }, steps: all };
}

// Equazione di secondo grado: a·x² + b·x + c = 0.
export type QuadraticResult = {
  kind: 'due' | 'uno' | 'nessuna';
  roots: number[];
  delta: number;
};

export function solveQuadratic(a: number, b: number, c: number): Solved<QuadraticResult> {
  if (a === 0) throw new Error('eq.err.a2Zero');
  const equation = `${term(a, 'x' + superscript(2))}${b === 0 ? '' : addend(b, 'x')}${addend(c)} = 0`;
  const delta = b * b - 4 * a * c;
  const steps: Step[] = [
    { key: 'eq.s.eq', values: { eq: equation } },
    {
      key: 'eq.s.quad.delta',
      values: {
        expr: `(${fmt(b)})² − 4·(${fmt(a)})·(${fmt(c)}) = ${fmt(b * b)} − (${fmt(4 * a * c)})`,
        delta: fmt(delta),
      },
    },
  ];

  if (delta < 0) {
    steps.push({ key: 'eq.s.quad.negative' });
    return { result: { kind: 'nessuna', roots: [], delta }, steps };
  }

  if (delta === 0) {
    const root = -b / (2 * a);
    steps.push({
      key: 'eq.s.quad.zero',
      values: { expr: `−(${fmt(b)}) ÷ (2·${fmt(a)})`, root: fmt(root) },
    });
    const residual = a * root * root + b * root + c;
    const ok = Math.abs(residual) < 1e-9;
    steps.push({ key: 'eq.s.quad.check', values: { value: fmt(ok ? 0 : residual), mark: mark(ok) } });
    return { result: { kind: 'uno', roots: [root], delta }, steps };
  }

  const sqrtDelta = Math.sqrt(delta);
  const exactSqrt = Number.isInteger(sqrtDelta);
  steps.push({
    key: 'eq.s.quad.two',
    values: { sqrt: exactSqrt ? fmt(sqrtDelta) : `√${fmt(delta)} ≈ ${fmt(sqrtDelta)}` },
  });
  const x1 = (-b - sqrtDelta) / (2 * a);
  const x2 = (-b + sqrtDelta) / (2 * a);
  const roots = x1 < x2 ? [x1, x2] : [x2, x1];
  steps.push({
    key: 'eq.s.quad.x1',
    values: { expr: `(−(${fmt(b)}) − ${fmt(sqrtDelta)}) ÷ (2·${fmt(a)})`, x1: fmt(x1) },
  });
  steps.push({
    key: 'eq.s.quad.x2',
    values: { expr: `(−(${fmt(b)}) + ${fmt(sqrtDelta)}) ÷ (2·${fmt(a)})`, x2: fmt(x2) },
  });
  const residual = a * x1 * x1 + b * x1 + c;
  const ok = Math.abs(residual) < 1e-9;
  steps.push({ key: 'eq.s.quad.checkX1', values: { value: fmt(ok ? 0 : residual), mark: mark(ok) } });
  return { result: { kind: 'due', roots, delta }, steps };
}

// Sistema di due equazioni lineari in due incognite, con il metodo di Cramer.
export type SystemResult = { kind: 'unica'; x: Frac; y: Frac } | { kind: 'infinite' } | { kind: 'nessuna' };

export function solveSystem(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number,
): Solved<SystemResult> {
  const eq1 = `${term(a1, 'x')}${addend(b1, 'y')} = ${fmt(c1)}`.replace(/^ \+ /, '');
  const eq2 = `${term(a2, 'x')}${addend(b2, 'y')} = ${fmt(c2)}`.replace(/^ \+ /, '');
  const steps: Step[] = [{ key: 'eq.s.sys.system', values: { eq1, eq2 } }];

  const det = a1 * b2 - a2 * b1;
  const dx = c1 * b2 - c2 * b1;
  const dy = a1 * c2 - a2 * c1;
  steps.push({
    key: 'eq.s.sys.det',
    values: { expr: `${fmt(a1)}·${fmt(b2)} − ${fmt(a2)}·${fmt(b1)}`, det: fmt(det) },
  });

  if (det === 0) {
    if (dx === 0 && dy === 0) {
      steps.push({ key: 'eq.s.sys.infinite' });
      return { result: { kind: 'infinite' }, steps };
    }
    steps.push({ key: 'eq.s.sys.none' });
    return { result: { kind: 'nessuna' }, steps };
  }

  const x = simplifyFrac({ num: dx, den: det });
  const y = simplifyFrac({ num: dy, den: det });
  steps.push({
    key: 'eq.s.sys.dx',
    values: { expr: `${fmt(c1)}·${fmt(b2)} − ${fmt(c2)}·${fmt(b1)}`, dx: fmt(dx) },
  });
  steps.push({
    key: 'eq.s.sys.dy',
    values: { expr: `${fmt(a1)}·${fmt(c2)} − ${fmt(a2)}·${fmt(c1)}`, dy: fmt(dy) },
  });
  steps.push({ key: 'eq.s.sys.x', values: { dx: fmt(dx), det: fmt(det), x: fracToString(x) } });
  steps.push({ key: 'eq.s.sys.y', values: { dy: fmt(dy), det: fmt(det), y: fracToString(y) } });
  // Verifica con numeri interi, per non perdere precisione.
  const ok1 = a1 * x.num * y.den + b1 * y.num * x.den === c1 * x.den * y.den;
  const ok2 = a2 * x.num * y.den + b2 * y.num * x.den === c2 * x.den * y.den;
  steps.push({ key: 'eq.s.sys.check', values: { ok1: mark(ok1), ok2: mark(ok2) } });
  return { result: { kind: 'unica', x, y }, steps };
}
