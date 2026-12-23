// Limiti di funzioni razionali (rapporto di polinomi), con i passaggi.
import { fracToDecimal, fracToString, simplifyFrac, type Frac, type Solved, type Step } from '../math/numbers';

// I passaggi portano la chiave del dizionario (src/lib/i18n/dict.ts) e i valori da
// mettere nei segnaposto, non la frase già scritta: così la stessa spiegazione
// esiste nelle quattro lingue. I polinomi e i simboli (+∞, −∞) restano fuori dal
// dizionario: sono notazione.
import {
  degree,
  divideByXminus,
  evalPolyFrac,
  evalPolyNum,
  fIsZero,
  fMul,
  leading,
  polyToString,
  type Poly,
  ZERO,
} from './poly';

export type LimitResult =
  | { kind: 'valore'; value: Frac }
  | { kind: 'infinito'; sign: 1 | -1 }
  | { kind: 'bilaterale'; left: 1 | -1; right: 1 | -1 };

const signOf = (x: number): 1 | -1 => (x >= 0 ? 1 : -1);

// Limite per x → +∞ oppure x → −∞ del rapporto N(x)/D(x).
export function limitAtInfinity(N: Poly, D: Poly, direction: '+∞' | '−∞'): Solved<LimitResult> {
  const dn = degree(N);
  const dd = degree(D);
  if (dd < 0) throw new Error('num.err.denZero');
  const ln = leading(N);
  const ld = leading(D);
  const steps: Step[] = [
    { key: 'lim.s.fx', values: { n: polyToString(N), d: polyToString(D) } },
    { key: 'lim.s.inf.degrees', values: { dn, dd } },
    {
      key: 'lim.s.inf.topTerm',
      values: {
        direction,
        top: `${fracToString(ln)}x${dn > 0 ? `^${dn}` : ''}`,
        bottom: `${fracToString(ld)}x${dd > 0 ? `^${dd}` : ''}`,
      },
    },
  ];
  if (dn < 0) {
    steps.push({ key: 'lim.s.inf.numZero' });
    return { result: { kind: 'valore', value: ZERO }, steps };
  }
  if (dn < dd) {
    steps.push({ key: 'lim.s.inf.denHigher' });
    return { result: { kind: 'valore', value: ZERO }, steps };
  }
  if (dn === dd) {
    const simple = simplifyFrac({ num: ln.num * ld.den, den: ln.den * ld.num });
    steps.push({
      key: 'lim.s.inf.sameDegree',
      values: { ln: fracToString(ln), ld: fracToString(ld), value: fracToString(simple) },
    });
    return { result: { kind: 'valore', value: simple }, steps };
  }
  // Numeratore di grado più alto: il limite è infinito, con il segno del rapporto dei coefficienti.
  let sign = signOf(fracToDecimal(ln) / fracToDecimal(ld));
  if (direction === '−∞' && (dn - dd) % 2 === 1) sign = (sign * -1) as 1 | -1;
  // Due frasi diverse, non una frase più un pezzo aggiunto: così ogni lingua può
  // mettere la spiegazione del cambio di segno dove le serve.
  const flipped = direction === '−∞' && (dn - dd) % 2 === 1;
  steps.push({
    key: flipped ? 'lim.s.inf.numHigherFlip' : 'lim.s.inf.numHigher',
    values: { limit: sign > 0 ? '+∞' : '−∞' },
  });
  return { result: { kind: 'infinito', sign }, steps };
}

// Limite per x → a. Se si ottiene 0/0, semplifico il fattore (x − a) e riprovo.
export function limitAtPoint(N: Poly, D: Poly, a: Frac): Solved<LimitResult> {
  if (degree(D) < 0) throw new Error('num.err.denZero');
  const steps: Step[] = [
    { key: 'lim.s.point.fx', values: { n: polyToString(N), d: polyToString(D), a: fracToString(a) } },
  ];
  let n = N;
  let d = D;
  let nv = evalPolyFrac(n, a);
  let dv = evalPolyFrac(d, a);
  steps.push({
    key: 'lim.s.point.substitute',
    values: { a: fracToString(a), nv: fracToString(nv), dv: fracToString(dv) },
  });

  // Forma 0/0: divido per (x − a) finché non si annulla più il denominatore.
  let guard = 0;
  while (fIsZero(nv) && fIsZero(dv) && guard < 6) {
    guard += 1;
    const dn = divideByXminus(n, a);
    const dd = divideByXminus(d, a);
    if (!fIsZero(dn.r) || !fIsZero(dd.r)) break;
    steps.push({
      key: 'lim.s.point.zeroOverZero',
      values: {
        a: fracToString(a),
        n: polyToString(n),
        nq: polyToString(dn.q),
        d: polyToString(d),
        dq: polyToString(dd.q),
      },
    });
    n = dn.q;
    d = dd.q;
    nv = evalPolyFrac(n, a);
    dv = evalPolyFrac(d, a);
    steps.push({
      key: 'lim.s.point.again',
      values: { nv: fracToString(nv), dv: fracToString(dv) },
    });
  }

  if (!fIsZero(dv)) {
    const value = fMul(nv, { num: dv.den, den: dv.num });
    steps.push({
      key: 'lim.s.point.denNotZero',
      values: { nv: fracToString(nv), dv: fracToString(dv), value: fracToString(value) },
    });
    return { result: { kind: 'valore', value }, steps };
  }

  if (fIsZero(nv)) {
    steps.push({ key: 'lim.s.point.stuck' });
    return { result: { kind: 'valore', value: ZERO }, steps };
  }

  // Il denominatore va a zero e il numeratore no: il limite è infinito. Guardo i due lati.
  const h = 1e-6;
  const sideSign = (x: number) => signOf(evalPolyNum(n, x) / evalPolyNum(d, x));
  const left = sideSign(fracToDecimal(a) - h);
  const right = sideSign(fracToDecimal(a) + h);
  steps.push({
    key: 'lim.s.point.infinite',
    values: { left: left > 0 ? '+∞' : '−∞', right: right > 0 ? '+∞' : '−∞' },
  });
  if (left === right) return { result: { kind: 'infinito', sign: left }, steps };
  return { result: { kind: 'bilaterale', left, right }, steps };
}

// Il risultato scritto per lo studente. Un valore e un infinito sono notazione e
// non hanno bisogno del dizionario; il caso a due lati è una frase, quindi porta
// la chiave e i valori, come i passaggi.
export function describeLimit(r: LimitResult): Step {
  if (r.kind === 'valore') return { key: 'lim.plain', values: { value: fracToString(r.value) } };
  if (r.kind === 'infinito') return { key: 'lim.plain', values: { value: r.sign > 0 ? '+∞' : '−∞' } };
  return {
    key: 'lim.twoSided',
    values: { left: r.left > 0 ? '+∞' : '−∞', right: r.right > 0 ? '+∞' : '−∞' },
  };
}

