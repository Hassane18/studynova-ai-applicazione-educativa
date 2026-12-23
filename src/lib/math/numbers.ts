// Aritmetica con spiegazioni passo dopo passo. Funzioni pure: nessuna dipendenza da React.

// Un passaggio spiegato. Porta la chiave del dizionario (src/lib/i18n/dict.ts) e i
// valori da mettere nei segnaposto {nome}, non il testo già scritto: così la stessa
// spiegazione esiste nelle quattro lingue. È il criterio già usato dalle costruzioni
// di geometria, che portano una textKey invece della frase.
// I numeri calcolati restano fuori dal dizionario: solo la frase viene tradotta.
// list serve quando la frase elenca più cose ({list}): la congiunzione « e » cambia
// da lingua a lingua, quindi non la scrive il motore ma StepsReveal, che conosce
// la lingua scelta e unisce gli elementi con la parola giusta.
export type Step = {
  key: string;
  values?: Record<string, string | number>;
  list?: (string | number)[];
};

// Un errore che la schermata può tradurre. I motori semplici lanciano
// new Error('chiave'), e message è già la chiave; dove il messaggio deve contenere
// un pezzo di testo scritto dallo studente (« il termine 3y non lo capisco ») serve
// anche portare i valori, e allora si lancia questo.
export class StepError extends Error {
  readonly key: string;
  readonly values: Record<string, string | number>;
  constructor(key: string, values: Record<string, string | number> = {}) {
    super(key);
    this.key = key;
    this.values = values;
  }
}

// Durante il passaggio alle quattro lingue un motore può ancora restituire stringhe
// già scritte in italiano: i due tipi convivono finché tutti i motori sono convertiti,
// e StepsReveal sa mostrare entrambi.
export type Solved<T> = { result: T; steps: (string | Step)[] };
export type Frac = { num: number; den: number };

const SUPERSCRIPT = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

export function superscript(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUPERSCRIPT[Number(d)] ?? d)
    .join('');
}

// Mostra un numero senza rumore decimale: 2 invece di 2.0000000001, 0.3333 invece di 0.33333333333.
// Il separatore dei decimali cambia da lingua a lingua: in italiano e in francese
// si scrive 0,75, nello svizzero tedesco e in inglese 0.75. Chi fa i conti non deve
// sapere in che lingua è l'app, quindi il separatore si tiene qui, in un posto solo,
// e lo imposta LanguageProvider quando la lingua cambia. Il valore di partenza è il
// punto, come prima: così i conti e i test non cambiano finché nessuno lo cambia.
let separatore = '.';

export function setDecimalSeparator(sep: string): void {
  separatore = sep;
}

// Mette il separatore giusto in un numero già scritto (per esempio « 0.50 »).
// Non tocca le barre delle frazioni né le coordinate dei disegni.
export function localizeDecimal(text: string): string {
  return separatore === '.' ? text : text.replace('.', separatore);
}

export function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Number.isInteger(n)) return String(n);
  return localizeDecimal(String(parseFloat(n.toFixed(4))));
}

// errorKey è la chiave della frase intera, una per ogni numero controllato: così la
// traduzione può mettere « il primo » o « il secondo » dove la sua lingua lo richiede.
export function assertPositiveInt(n: number, errorKey = 'num.err.posInt'): void {
  if (!Number.isInteger(n) || n < 1) throw new Error(errorKey);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

// Scomposizione in fattori primi, con ogni divisione spiegata.
export function primeFactorization(n: number): Solved<number[]> {
  assertPositiveInt(n);
  if (n === 1) return { result: [], steps: [{ key: 'num.s.pf.one' }] };
  const steps: Step[] = [{ key: 'num.s.pf.start', values: { n } }];
  const factors: number[] = [];
  let m = n;
  let d = 2;
  while (m > 1) {
    if (d * d > m) {
      factors.push(m);
      steps.push({ key: 'num.s.pf.prime', values: { m } });
      break;
    }
    if (m % d === 0) {
      factors.push(d);
      steps.push({ key: 'num.s.pf.divide', values: { m, d, q: m / d } });
      m /= d;
    } else {
      d++;
    }
  }
  steps.push({ key: 'num.s.pf.result', values: { n, form: powerForm(factors) } });
  return { result: factors, steps };
}

// 2, 2, 2, 3, 3, 5 diventa 2³ × 3² × 5.
export function powerForm(factors: number[]): string {
  if (factors.length === 0) return '1';
  const counts = new Map<number, number>();
  for (const f of factors) counts.set(f, (counts.get(f) ?? 0) + 1);
  return [...counts.entries()]
    .map(([p, k]) => (k === 1 ? `${p}` : `${p}${superscript(k)}`))
    .join(' × ');
}

// Massimo comune divisore con l'algoritmo di Euclide.
export function gcdSteps(a: number, b: number): Solved<number> {
  assertPositiveInt(a, 'num.err.posIntFirst');
  assertPositiveInt(b, 'num.err.posIntSecond');
  const steps: Step[] = [{ key: 'num.s.gcd.start', values: { a, b } }];
  let x = a;
  let y = b;
  while (y !== 0) {
    const q = Math.floor(x / y);
    const r = x % y;
    steps.push({ key: 'num.s.gcd.row', values: { x, y, q, r } });
    x = y;
    y = r;
  }
  steps.push({ key: 'num.s.gcd.result', values: { x, a, b } });
  return { result: x, steps };
}

export function lcmSteps(a: number, b: number): Solved<number> {
  const g = gcdSteps(a, b);
  const result = (a * b) / g.result;
  const steps: (string | Step)[] = [
    ...g.steps,
    { key: 'num.s.lcm.formula', values: { a, b, product: a * b, gcd: g.result, result } },
  ];
  return { result, steps };
}

export function simplifyFrac(f: Frac): Frac {
  if (f.den === 0) throw new Error('num.err.denZero');
  let num = f.num;
  let den = f.den;
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den) || 1;
  return { num: num / g, den: den / g };
}

export function fracToString(f: Frac): string {
  return f.den === 1 ? `${f.num}` : `${f.num}/${f.den}`;
}

export function fracToDecimal(f: Frac): number {
  return f.num / f.den;
}

// Operazioni tra frazioni con il ragionamento spiegato.
export function fracOperation(op: '+' | '−' | '×' | '÷', p: Frac, q: Frac): Solved<Frac> {
  if (p.den === 0 || q.den === 0) throw new Error('num.err.denZero');
  const steps: Step[] = [
    { key: 'num.s.frac.calc', values: { f1: fracToString(p), op, f2: fracToString(q) } },
  ];

  if (op === '+' || op === '−') {
    let a = p.num;
    let b = q.num;
    let den = p.den;
    if (p.den === q.den) {
      steps.push({ key: 'num.s.frac.sameDen', values: { den } });
    } else {
      den = lcm(p.den, q.den);
      steps.push({ key: 'num.s.frac.commonDen', values: { pden: p.den, qden: q.den, den } });
      a = p.num * (den / p.den);
      b = q.num * (den / q.den);
      steps.push({
        key: 'num.s.frac.convert',
        values: { pnum: p.num, pden: p.den, a, den, qnum: q.num, qden: q.den, b },
      });
    }
    const num = op === '+' ? a + b : a - b;
    steps.push({ key: 'num.s.frac.numerators', values: { a, op, b, num, den } });
    const result = simplifyFrac({ num, den });
    steps.push({ key: 'num.s.frac.simplify', values: { result: fracToString(result) } });
    return { result, steps };
  }

  if (op === '×') {
    const raw = { num: p.num * q.num, den: p.den * q.den };
    steps.push({ key: 'num.s.frac.multiply', values: { num: raw.num, den: raw.den } });
    const result = simplifyFrac(raw);
    steps.push({ key: 'num.s.frac.simplify', values: { result: fracToString(result) } });
    return { result, steps };
  }

  // Divisione: si moltiplica per l'inverso.
  if (q.num === 0) throw new Error('num.err.divZero');
  const inverse = simplifyFrac({ num: q.den, den: q.num });
  steps.push({
    key: 'num.s.frac.inverse',
    values: { f2: fracToString(q), inverse: fracToString(inverse) },
  });
  const raw = { num: p.num * inverse.num, den: p.den * inverse.den };
  steps.push({ key: 'num.s.frac.multiplyPlain', values: { num: raw.num, den: raw.den } });
  const result = simplifyFrac(raw);
  steps.push({ key: 'num.s.frac.simplify', values: { result: fracToString(result) } });
  return { result, steps };
}

// Quanto fa il 15% di 80?
export function percentOf(percent: number, whole: number): Solved<number> {
  const result = (percent * whole) / 100;
  const steps: Step[] = [
    { key: 'num.s.pct.of1', values: { percent: fmt(percent), whole: fmt(whole) } },
    { key: 'num.s.pct.of2', values: { percent: fmt(percent) } },
    {
      key: 'num.s.pct.of3',
      values: { percent: fmt(percent), whole: fmt(whole), result: fmt(result) },
    },
  ];
  return { result, steps };
}

// Quale percentuale è 12 di 80?
export function percentFromParts(part: number, whole: number): Solved<number> {
  if (whole === 0) throw new Error('num.err.wholeZero');
  const ratio = part / whole;
  const result = ratio * 100;
  const steps: Step[] = [
    {
      key: 'num.s.pct.which1',
      values: { part: fmt(part), whole: fmt(whole), ratio: fmt(ratio) },
    },
    { key: 'num.s.pct.which2', values: { ratio: fmt(ratio), result: fmt(result) } },
  ];
  return { result, steps };
}

// Proporzione a : b = c : x, quindi x = b × c ÷ a.
export function solveProportion(a: number, b: number, c: number): Solved<number> {
  if (a === 0) throw new Error('num.err.firstZero');
  const result = (b * c) / a;
  const steps: Step[] = [
    { key: 'num.s.prop.1', values: { a: fmt(a), b: fmt(b), c: fmt(c) } },
    { key: 'num.s.prop.2', values: { a: fmt(a), b: fmt(b), c: fmt(c) } },
    { key: 'num.s.prop.3', values: { a: fmt(a), b: fmt(b), c: fmt(c), result: fmt(result) } },
  ];
  return { result, steps };
}
