// Polinomi con coefficienti esatti (frazioni): derivate, integrali, radici, studio, area, con i passaggi.
// p[i] è il coefficiente di x^i. Funzioni pure: si verificano con i test.
import {
  fmt,
  fracToDecimal,
  fracToString,
  simplifyFrac,
  StepError,
  superscript,
  type Frac,
  type Solved,
  type Step,
} from '../math/numbers';

// I passaggi portano la chiave del dizionario (src/lib/i18n/dict.ts) e i valori da
// mettere nei segnaposto, non la frase già scritta: così la stessa spiegazione
// esiste nelle quattro lingue. I polinomi scritti (3x² − x + 1) restano fuori dal
// dizionario: sono notazione. Anche gli errori portano la chiave come messaggio.


export type Poly = Frac[];

export const ZERO: Frac = { num: 0, den: 1 };
export const frac = (num: number, den = 1): Frac => simplifyFrac({ num, den });
export const fAdd = (a: Frac, b: Frac): Frac => simplifyFrac({ num: a.num * b.den + b.num * a.den, den: a.den * b.den });
export const fSub = (a: Frac, b: Frac): Frac => simplifyFrac({ num: a.num * b.den - b.num * a.den, den: a.den * b.den });
export const fMul = (a: Frac, b: Frac): Frac => simplifyFrac({ num: a.num * b.num, den: a.den * b.den });
export const fIsZero = (a: Frac): boolean => a.num === 0;

export function isZeroPoly(p: Poly): boolean {
  return p.every(fIsZero);
}

// Grado del polinomio: -1 per il polinomio nullo.
export function degree(p: Poly): number {
  for (let i = p.length - 1; i >= 0; i--) if (!fIsZero(p[i])) return i;
  return -1;
}

export function leading(p: Poly): Frac {
  return p[degree(p)] ?? ZERO;
}

// Numero scritto come frazione esatta: "3", "0,5", "2.5", "1/2".
export function parseFrac(text: string): Frac {
  const t = text.trim().replace(',', '.');
  const m = /^(\d+)(?:\.(\d+))?(?:\/(\d+))?$/.exec(t);
  if (!m) throw new StepError('poly.err.badNumber', { text });
  const decimals = m[2] ?? '';
  let num = Number(m[1] + decimals);
  let den = Math.pow(10, decimals.length);
  if (m[3] !== undefined) {
    if (Number(m[3]) === 0) throw new Error('num.err.denZero');
    den *= Number(m[3]);
  }
  return simplifyFrac({ num, den });
}

// Legge un polinomio come lo scrive uno studente: 3x^2 - x + 1, -x, 5, 0,5x^3.
export function parsePoly(text: string): Poly {
  const src = text.replace(/\s+/g, '').replace(/−/g, '-');
  if (src === '') throw new Error('poly.err.empty');
  if (/[()]/.test(src)) throw new Error('poly.err.brackets');
  const normalized = src[0] === '+' || src[0] === '-' ? src : `+${src}`;
  const terms = normalized.match(/[+-][^+-]+/g) ?? [];
  const acc = new Map<number, Frac>();
  for (const raw of terms) {
    const sign = raw[0] === '-' ? -1 : 1;
    const body = raw.slice(1);
    const m = /^(\d+(?:[.,]\d+)?(?:\/\d+)?)?(\*?)(x(?:\^(\d+))?)?$/.exec(body);
    if (!m || (m[1] === undefined && m[3] === undefined)) {
      throw new StepError('poly.err.badTerm', { body });
    }
    const coef = m[1] !== undefined ? parseFrac(m[1]) : frac(1);
    const exp = m[3] !== undefined ? (m[4] !== undefined ? Number(m[4]) : 1) : 0;
    const signed = sign < 0 ? frac(-coef.num, coef.den) : coef;
    acc.set(exp, fAdd(acc.get(exp) ?? ZERO, signed));
  }
  const maxExp = Math.max(...acc.keys());
  if (maxExp > 6) throw new Error('poly.err.maxDegree');
  return Array.from({ length: maxExp + 1 }, (_, i) => acc.get(i) ?? ZERO);
}

// Un solo termine: c·x^i, scritto in modo leggibile (senza 1 davanti a x).
function monomial(c: Frac, i: number): string {
  const sign = c.num < 0 ? '−' : '';
  const absNum = Math.abs(c.num);
  const coefText = c.den === 1 ? `${absNum}` : `${absNum}/${c.den}`;
  if (i === 0) return `${sign}${coefText}`;
  const xText = i === 1 ? 'x' : `x${superscript(i)}`;
  const number = absNum === 1 && c.den === 1 ? '' : coefText;
  return `${sign}${number}${xText}`;
}

export function polyToString(p: Poly): string {
  if (isZeroPoly(p)) return '0';
  let out = '';
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i];
    if (fIsZero(c)) continue;
    const text = monomial(c, i);
    if (out === '') out = text;
    else out += c.num < 0 ? ` − ${text.slice(1)}` : ` + ${text}`;
  }
  return out;
}

export function evalPolyFrac(p: Poly, x: Frac): Frac {
  let r = ZERO;
  for (let i = p.length - 1; i >= 0; i--) r = fAdd(fMul(r, x), p[i]);
  return r;
}

export function evalPolyNum(p: Poly, x: number): number {
  let r = 0;
  for (let i = p.length - 1; i >= 0; i--) r = r * x + fracToDecimal(p[i]);
  return r;
}

// Derivata: la potenza x^i diventa i·x^(i−1); la costante sparisce.
export function derivative(p: Poly): Solved<Poly> {
  const steps: Step[] = [{ key: 'calc.s.fx', values: { poly: polyToString(p) } }];
  const out: Poly = Array.from({ length: Math.max(1, p.length - 1) }, () => ZERO);
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (fIsZero(c)) continue;
    if (i === 0) {
      steps.push({ key: 'calc.s.der.const', values: { c: fracToString(c) } });
      continue;
    }
    const nc = fMul(c, frac(i));
    out[i - 1] = nc;
    if (i === 1) {
      steps.push({
        key: 'calc.s.der.x',
        values: { term: monomial(c, 1), c: fracToString(c), result: monomial(nc, 0) },
      });
    } else {
      steps.push({
        key: 'calc.s.der.power',
        values: {
          term: monomial(c, i),
          c: fracToString(c),
          i,
          nc: fracToString(nc),
          exp: superscript(i - 1),
        },
      });
    }
  }
  const result = out.length === 1 && isZeroPoly(out) ? [ZERO] : out;
  steps.push({ key: 'calc.s.der.result', values: { poly: polyToString(result) } });
  return { result, steps };
}

// Primitiva: x^i diventa x^(i+1)/(i+1). Si aggiunge sempre +C.
export function antiderivative(p: Poly): Solved<Poly> {
  const steps: Step[] = [{ key: 'calc.s.fx', values: { poly: polyToString(p) } }];
  const out: Poly = Array.from({ length: p.length + 1 }, () => ZERO);
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (fIsZero(c)) continue;
    const nc = simplifyFrac({ num: c.num, den: c.den * (i + 1) });
    out[i + 1] = nc;
    steps.push({
      key: 'calc.s.anti.term',
      values: {
        term: monomial(c, i),
        next: i + 1,
        c: fracToString(c),
        nc: fracToString(nc),
        exp: superscript(i + 1),
      },
    });
  }
  const result = out.slice(0, degree(out) + 1);
  steps.push({ key: 'calc.s.anti.result', values: { poly: polyToString(result) } });
  return { result, steps };
}

// Integrale definito tra a e b (teorema fondamentale): F(b) − F(a), con i valori esatti.
export function definiteIntegral(p: Poly, a: Frac, b: Frac): Solved<Frac> {
  const F = antiderivative(p);
  const Fb = evalPolyFrac(F.result, b);
  const Fa = evalPolyFrac(F.result, a);
  const value = fSub(Fb, Fa);
  const steps: (string | Step)[] = [
    ...F.steps,
    { key: 'calc.s.def.at', values: { at: fracToString(b), value: fracToString(Fb) } },
    { key: 'calc.s.def.at', values: { at: fracToString(a), value: fracToString(Fa) } },
    {
      key: 'calc.s.def.result',
      values: {
        b: fracToString(b),
        a: fracToString(a),
        fb: fracToString(Fb),
        fa: fracToString(Fa),
        value: fracToString(value),
      },
    },
  ];
  return { result: value, steps };
}

// Retta tangente nel punto x0: y = m·x + q, con m = f'(x0).
export function tangentAt(p: Poly, x0: Frac): Solved<{ m: Frac; y0: Frac; q: Frac; equation: string }> {
  const d = derivative(p);
  const m = evalPolyFrac(d.result, x0);
  const y0 = evalPolyFrac(p, x0);
  const q = fSub(y0, fMul(m, x0));
  const sign = q.num < 0 ? '−' : '+';
  const qAbs = { num: Math.abs(q.num), den: q.den };
  const qText = fIsZero(qAbs as Frac) ? '' : ` ${sign} ${fracToString(qAbs)}`;
  const equation = `y = ${fracToString(m)}·x${qText}`;
  return {
    result: { m, y0, q, equation },
    steps: [
      ...d.steps,
      { key: 'calc.s.tan.slope', values: { x0: fracToString(x0), m: fracToString(m) } },
      { key: 'calc.s.tan.point', values: { x0: fracToString(x0), y0: fracToString(y0) } },
      {
        key: 'calc.s.tan.line',
        values: { y0: fracToString(y0), m: fracToString(m), x0: fracToString(x0), eq: equation },
      },
    ],
  };
}

// Divisione per (x − a) con lo schema di Ruffini: p(x) = (x − a)·q(x) + r.
export function divideByXminus(p: Poly, a: Frac): { q: Poly; r: Frac } {
  const n = degree(p);
  if (n < 1) return { q: [ZERO], r: evalPolyFrac(p, a) };
  const b: Frac[] = Array.from({ length: n }, () => ZERO);
  b[n - 1] = p[n];
  for (let k = n - 1; k >= 1; k--) b[k - 1] = fAdd(p[k], fMul(a, b[k]));
  const r = fAdd(p[0], fMul(a, b[0]));
  return { q: b, r };
}

// Radici reali di un polinomio, in un intervallo che le contiene tutte (limite di Cauchy).
export function polyRoots(p: Poly): number[] {
  const n = degree(p);
  if (n < 1) return [];
  const lead = fracToDecimal(p[n]);
  let bound = 1;
  for (let i = 0; i < n; i++) bound = Math.max(bound, Math.abs(fracToDecimal(p[i]) / lead));
  const R = 1 + bound;
  const f = (x: number) => evalPolyNum(p, x);
  const N = 4000;
  const xs = Array.from({ length: N + 1 }, (_, i) => -R + (2 * R * i) / N);
  const ys = xs.map(f);
  const roots: number[] = [];

  // 1. Cambi di segno: radici semplici, trovate con la bisezione.
  for (let i = 0; i < N; i++) {
    if (ys[i] === 0) roots.push(xs[i]);
    else if (ys[i] * ys[i + 1] < 0) {
      let lo = xs[i];
      let hi = xs[i + 1];
      let flo = ys[i];
      for (let k = 0; k < 120; k++) {
        const mid = (lo + hi) / 2;
        const fm = f(mid);
        if (fm === 0) {
          lo = hi = mid;
          break;
        }
        if (flo * fm < 0) hi = mid;
        else {
          lo = mid;
          flo = fm;
        }
      }
      roots.push((lo + hi) / 2);
    }
  }

  // 2. Radici doppie (la curva tocca l'asse senza attraversarlo): minimi locali di |f| vicini a zero.
  for (let i = 1; i < N; i++) {
    const a = Math.abs(ys[i]);
    if (a < 1e-3 && a <= Math.abs(ys[i - 1]) && a <= Math.abs(ys[i + 1])) {
      let lo = xs[i - 1];
      let hi = xs[i + 1];
      for (let k = 0; k < 100; k++) {
        const m1 = lo + (hi - lo) / 3;
        const m2 = hi - (hi - lo) / 3;
        if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2;
        else lo = m1;
      }
      const x = (lo + hi) / 2;
      if (Math.abs(f(x)) < 1e-9) roots.push(x);
    }
  }

  roots.sort((a, b) => a - b);
  const unique: number[] = [];
  for (const r of roots) {
    if (unique.length === 0 || Math.abs(r - unique[unique.length - 1]) > 1e-6) unique.push(r);
  }
  return unique;
}

// kind e trend non sono testo da mostrare ma identificatori: la parola che vede
// lo studente («massimo», «maximum», «Maximum») sta nel dizionario, sotto
// calc.kind.* e calc.trend.*.
export type Critical = { x: number; y: number; kind: 'max' | 'min' | 'flex' };
export type Monotone = { from: number | null; to: number | null; trend: 'up' | 'down' };

// Studio della funzione: zeri, intercetta, punti critici e intervalli di crescenza.
export function studyPoly(p: Poly): Solved<{
  zeros: number[];
  intercept: number;
  critical: Critical[];
  monotone: Monotone[];
}> {
  const d = derivative(p);
  const zeros = polyRoots(p);
  const intercept = fracToDecimal(p[0] ?? ZERO);
  const dp = d.result;
  const dValue = (x: number) => evalPolyNum(dp, x);
  const crit = polyRoots(dp);
  const h = 1e-4;

  const critical: Critical[] = crit.map((x) => {
    const before = Math.sign(dValue(x - h));
    const after = Math.sign(dValue(x + h));
    const kind: Critical['kind'] = before > 0 && after < 0 ? 'max' : before < 0 && after > 0 ? 'min' : 'flex';
    return { x, y: evalPolyNum(p, x), kind };
  });

  const monotone: Monotone[] = [];
  const bounds = [null, ...crit, null] as (number | null)[];
  for (let i = 0; i < bounds.length - 1; i++) {
    const from = bounds[i];
    const to = bounds[i + 1];
    const test = from === null && to === null ? 0 : from === null ? (to as number) - 1 : to === null ? from + 1 : (from + to) / 2;
    const sign = Math.sign(dValue(test));
    if (sign === 0) continue;
    monotone.push({ from, to, trend: sign > 0 ? 'up' : 'down' });
  }

  // Un elenco vuoto usa una chiave a parte (…None), invece di infilare la parola
  // « nessuno » fra i valori: i valori non vengono tradotti, le frasi sì.
  const list = (xs: number[]): string => xs.map((x) => fmt(round3(x))).join('; ');
  const steps: (string | Step)[] = [
    ...d.steps,
    zeros.length
      ? { key: 'calc.s.study.zeros', values: { list: list(zeros) } }
      : { key: 'calc.s.study.zerosNone' },
    { key: 'calc.s.study.yIntercept', values: { value: fmt(round3(intercept)) } },
    crit.length
      ? { key: 'calc.s.study.critPoints', values: { list: list(crit) } }
      : { key: 'calc.s.study.critPointsNone' },
    ...critical.map((c) => ({
      key: `calc.s.study.${c.kind}`,
      values: { x: fmt(round3(c.x)), y: fmt(round3(c.y)) },
    })),
    ...monotone.map((m) => ({
      key: `calc.s.study.${m.trend}`,
      values: {
        from: m.from === null ? '−∞' : fmt(round3(m.from)),
        to: m.to === null ? '+∞' : fmt(round3(m.to)),
      },
    })),
  ];
  return { result: { zeros, intercept, critical, monotone }, steps };
}

const round3 = (x: number): number => Math.round(x * 1000) / 1000;

// Area tra il grafico e l'asse x tra a e b. Il grafico viene spezzato dove attraversa l'asse.
export function areaBetween(p: Poly, a: number, b: number): Solved<number> {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const F = antiderivative(p).result;
  const Fn = (x: number) => evalPolyNum(F, x);
  const cuts = [lo, ...polyRoots(p).filter((r) => r > lo && r < hi), hi];
  let area = 0;
  const steps: Step[] = [{ key: 'calc.s.area.split', values: { lo: fmt(lo), hi: fmt(hi) } }];
  for (let i = 0; i < cuts.length - 1; i++) {
    const s = cuts[i];
    const e = cuts[i + 1];
    const part = Fn(e) - Fn(s);
    const mid = evalPolyNum(p, (s + e) / 2);
    const piece = Math.abs(part);
    area += piece;
    steps.push({
      key: mid >= 0 ? 'calc.s.area.above' : 'calc.s.area.below',
      values: { s: fmt(round3(s)), e: fmt(round3(e)), piece: fmt(round3(piece)) },
    });
  }
  steps.push({ key: 'calc.s.area.total', values: { value: fmt(round3(area)) } });
  return { result: area, steps };
}
