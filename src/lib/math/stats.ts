// Statistica di base e probabilità classica, con i passaggi spiegati.
import { fmt, fracToString, simplifyFrac, type Frac, type Solved, type Step } from './numbers';

// I passaggi portano la chiave del dizionario (src/lib/i18n/dict.ts) e i valori da
// mettere nei segnaposto, non la frase già scritta: così la stessa spiegazione
// esiste nelle quattro lingue. Anche gli errori portano la chiave come messaggio,
// e la schermata la passa a t().

// Legge una lista di numeri separati da spazi o punti e virgola. Accetta sia 2,5 sia 2.5 come decimali.
export function parseNumbers(text: string): number[] {
  const tokens = text
    .split(/[\s;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  const values = tokens.map((t) => Number(t.replace(',', '.')));
  if (values.some((v) => !Number.isFinite(v))) throw new Error('stats.err.notNumber');
  return values;
}

function requireData(values: number[]): void {
  if (values.length === 0) throw new Error('stats.err.empty');
}

export function mean(values: number[]): Solved<number> {
  requireData(values);
  const sum = values.reduce((s, v) => s + v, 0);
  const result = sum / values.length;
  const steps: Step[] = [
    { key: 'stats.s.mean.data', values: { data: values.map(fmt).join(', ') } },
    { key: 'stats.s.mean.sum', values: { terms: values.map(fmt).join(' + '), sum: fmt(sum) } },
    { key: 'stats.s.mean.count', values: { n: values.length } },
    { key: 'stats.s.mean.result', values: { sum: fmt(sum), n: values.length, result: fmt(result) } },
  ];
  return { result, steps };
}

export function median(values: number[]): Solved<number> {
  requireData(values);
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const steps: Step[] = [{ key: 'stats.s.median.sorted', values: { data: sorted.map(fmt).join(', ') } }];
  let result: number;
  if (n % 2 === 1) {
    const middle = (n - 1) / 2;
    result = sorted[middle];
    steps.push({ key: 'stats.s.median.odd', values: { n, result: fmt(result) } });
  } else {
    const hi = n / 2;
    result = (sorted[hi - 1] + sorted[hi]) / 2;
    steps.push({
      key: 'stats.s.median.even',
      values: { n, lo: fmt(sorted[hi - 1]), hi: fmt(sorted[hi]), result: fmt(result) },
    });
  }
  return { result, steps };
}

// Moda: il valore più frequente. Se tutti compaiono una volta sola, non c'è moda.
export function mode(values: number[]): Solved<number[]> {
  requireData(values);
  const table = frequencyTable(values);
  const max = Math.max(...table.map((r) => r.count));
  // Una frequenza non è mai zero, quindi singolare vuol dire count === 1 in tutte e
  // quattro le lingue: due chiavi bastano, senza passare dalla regola di isSingular.
  const steps: Step[] = table.map((r) => ({
    key: r.count === 1 ? 'stats.s.mode.countOne' : 'stats.s.mode.countMany',
    values: { value: fmt(r.value), count: r.count },
  }));
  if (max === 1) {
    steps.push({ key: 'stats.s.mode.none' });
    return { result: [], steps };
  }
  const result = table.filter((r) => r.count === max).map((r) => r.value);
  // La congiunzione fra i valori la mette StepsReveal: qui passo solo l'elenco.
  steps.push({ key: 'stats.s.mode.result', values: { max }, list: result.map(fmt) });
  return { result, steps };
}

export function frequencyTable(values: number[]): { value: number; count: number; relative: number }[] {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const n = values.length;
  return [...counts.entries()]
    .sort(([a], [b]) => a - b)
    .map(([value, count]) => ({ value, count, relative: n === 0 ? 0 : count / n }));
}

// Probabilità classica: casi favorevoli ÷ casi possibili, tutti ugualmente probabili.
export function classicalProbability(favorable: number, total: number): Solved<Frac & { percent: number }> {
  if (!Number.isInteger(favorable) || !Number.isInteger(total) || total <= 0 || favorable < 0) {
    throw new Error('stats.err.probInts');
  }
  if (favorable > total) throw new Error('stats.err.probTooMany');
  const fraction = simplifyFrac({ num: favorable, den: total });
  const percent = (favorable / total) * 100;
  const steps: Step[] = [
    { key: 'stats.s.prob.cases', values: { favorable, total } },
    { key: 'stats.s.prob.ratio', values: { favorable, total } },
    { key: 'stats.s.prob.simplified', values: { fraction: fracToString(fraction) } },
    { key: 'stats.s.prob.percent', values: { percent: fmt(percent) } },
    { key: 'stats.s.prob.range' },
  ];
  return { result: { ...fraction, percent }, steps };
}
