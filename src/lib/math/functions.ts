// Funzioni per il laboratorio grafici: valori, disegno, zeri, intersezioni, tangenti.
import { fmt, superscript, type Step } from './numbers';

export type FnKind =
  | 'lineare'
  | 'quadratica'
  | 'cubica'
  | 'esponenziale'
  | 'logaritmica'
  | 'seno'
  | 'coseno'
  | 'tangente'
  | 'razionale';

export type FnSpec = { kind: FnKind; a: number; b: number; c: number };
export type Pt = { x: number; y: number };

// Ogni tipo di funzione usa solo alcuni parametri: la schermata mostra solo quelli.
// label e names sono chiavi del dizionario (src/lib/i18n/dict.ts), non testo già
// scritto: qui, fuori da un componente, la lingua scelta non è nota, e la schermata
// le passa a t() quando disegna. La chiave di 'c' resta vuota dove quel parametro
// non è fra i params, perché non viene mai mostrato.
export const FN_KINDS: { kind: FnKind; label: string; params: ('a' | 'b' | 'c')[]; names: Record<'a' | 'b' | 'c', string> }[] = [
  { kind: 'lineare', label: 'fn.lineare', params: ['a', 'b'], names: { a: 'fn.p.slope', b: 'fn.p.intercept', c: '' } },
  { kind: 'quadratica', label: 'fn.quadratica', params: ['a', 'b', 'c'], names: { a: 'fn.p.a', b: 'fn.p.b', c: 'fn.p.c' } },
  { kind: 'cubica', label: 'fn.cubica', params: ['a', 'b', 'c'], names: { a: 'fn.p.aX3', b: 'fn.p.bX', c: 'fn.p.c' } },
  { kind: 'esponenziale', label: 'fn.esponenziale', params: ['a', 'b', 'c'], names: { a: 'fn.p.a', b: 'fn.p.baseB', c: 'fn.p.c' } },
  { kind: 'logaritmica', label: 'fn.logaritmica', params: ['a', 'b', 'c'], names: { a: 'fn.p.a', b: 'fn.p.baseBLog', c: 'fn.p.c' } },
  { kind: 'seno', label: 'fn.seno', params: ['a', 'b', 'c'], names: { a: 'fn.p.amplitude', b: 'fn.p.frequency', c: 'fn.p.c' } },
  { kind: 'coseno', label: 'fn.coseno', params: ['a', 'b', 'c'], names: { a: 'fn.p.amplitude', b: 'fn.p.frequency', c: 'fn.p.c' } },
  { kind: 'tangente', label: 'fn.tangente', params: ['a', 'b', 'c'], names: { a: 'fn.p.a', b: 'fn.p.frequency', c: 'fn.p.c' } },
  { kind: 'razionale', label: 'fn.razionale', params: ['a', 'b', 'c'], names: { a: 'fn.p.a', b: 'fn.p.asymptoteB', c: 'fn.p.c' } },
];

export function defaultSpec(kind: FnKind): FnSpec {
  switch (kind) {
    case 'lineare':
      return { kind, a: 1, b: 0, c: 0 };
    case 'quadratica':
      return { kind, a: 1, b: 0, c: 0 };
    case 'cubica':
      return { kind, a: 1, b: 0, c: 0 };
    case 'esponenziale':
      return { kind, a: 1, b: 2, c: 0 };
    case 'logaritmica':
      return { kind, a: 1, b: 2, c: 0 };
    case 'seno':
    case 'coseno':
    case 'tangente':
      return { kind, a: 1, b: 1, c: 0 };
    case 'razionale':
      return { kind, a: 1, b: 0, c: 0 };
  }
}

// Valore della funzione in x. NaN dove la funzione non è definita.
export function evalFn(f: FnSpec, x: number): number {
  switch (f.kind) {
    case 'lineare':
      return f.a * x + f.b;
    case 'quadratica':
      return f.a * x * x + f.b * x + f.c;
    case 'cubica':
      return f.a * x * x * x + f.b * x + f.c;
    case 'esponenziale':
      return f.b > 0 ? f.a * Math.pow(f.b, x) + f.c : NaN;
    case 'logaritmica':
      return x > 0 && f.b > 0 && f.b !== 1 ? (f.a * Math.log(x)) / Math.log(f.b) + f.c : NaN;
    case 'seno':
      return f.a * Math.sin(f.b * x) + f.c;
    case 'coseno':
      return f.a * Math.cos(f.b * x) + f.c;
    case 'tangente': {
      const cosine = Math.cos(f.b * x);
      return Math.abs(cosine) < 1e-12 ? NaN : f.a * Math.tan(f.b * x) + f.c;
    }
    case 'razionale':
      return x === f.b ? NaN : f.a / (x - f.b) + f.c;
  }
}

// Scrive la funzione come si scrive in classe: f(x) = 2x² − 3x + 1.
function term(coef: number, body: string): string {
  if (coef === 0) return '';
  const sign = coef < 0 ? '−' : '+';
  const abs = Math.abs(coef);
  const number = abs === 1 && body !== '' ? '' : fmt(abs);
  return ` ${sign} ${number}${body}`;
}

export function describeFn(f: FnSpec): string {
  let text: string;
  switch (f.kind) {
    case 'lineare':
      text = `${term(f.a, 'x').replace(/^ \+ /, '') || '0'}${term(f.b, '')}`;
      break;
    case 'quadratica':
      text = `${term(f.a, 'x' + superscript(2)).replace(/^ \+ /, '')}${term(f.b, 'x')}${term(f.c, '')}`;
      break;
    case 'cubica':
      text = `${term(f.a, 'x' + superscript(3)).replace(/^ \+ /, '')}${term(f.b, 'x')}${term(f.c, '')}`;
      break;
    case 'esponenziale':
      text = `${fmt(f.a)}·${fmt(f.b)}ˣ${term(f.c, '')}`;
      break;
    case 'logaritmica':
      text = `${fmt(f.a)}·log_${fmt(f.b)}(x)${term(f.c, '')}`;
      break;
    case 'seno':
      text = `${fmt(f.a)}·sin(${fmt(f.b)}x)${term(f.c, '')}`;
      break;
    case 'coseno':
      text = `${fmt(f.a)}·cos(${fmt(f.b)}x)${term(f.c, '')}`;
      break;
    case 'tangente':
      text = `${fmt(f.a)}·tan(${fmt(f.b)}x)${term(f.c, '')}`;
      break;
    case 'razionale':
      text = `${fmt(f.a)} / (x − ${fmt(f.b)})${term(f.c, '')}`;
      break;
  }
  return `f(x) = ${text.trim()}`;
}

// Dominio in parole semplici, utile per lo studio del grafico. Restituisce la
// chiave della frase e i valori da mettere nei segnaposto, non il testo: così la
// stessa spiegazione esiste nelle quattro lingue.
export function domainStep(f: FnSpec): Step {
  switch (f.kind) {
    case 'logaritmica':
      return { key: 'fn.dom.log' };
    case 'razionale':
      return { key: 'fn.dom.rational', values: { b: fmt(f.b) } };
    case 'tangente':
      return { key: 'fn.dom.tangent', values: { b: fmt(f.b) } };
    case 'esponenziale':
      return { key: f.b > 0 ? 'fn.dom.all' : 'fn.dom.expUndefined' };
    default:
      return { key: 'fn.dom.all' };
  }
}

// Asintoti verticali, dove il grafico "scappa" verso l'infinito.
export function verticalAsymptotes(f: FnSpec): string[] {
  if (f.kind === 'razionale') return [`x = ${fmt(f.b)}`];
  return [];
}

// Punti campionati per il disegno. Dove la funzione non è definita, la linea si spezza.
export function sampleSegments(
  f: FnSpec,
  xmin: number,
  xmax: number,
  ymin: number,
  ymax: number,
  samples = 500,
): Pt[][] {
  const segments: Pt[][] = [];
  let current: Pt[] = [];
  const height = ymax - ymin;
  const step = (xmax - xmin) / samples;
  let prev: Pt | null = null;
  for (let i = 0; i <= samples; i++) {
    const x = xmin + i * step;
    const y = evalFn(f, x);
    const outside = !Number.isFinite(y) || y > ymax * 50 + 1e6 || y < ymin * 50 - 1e6;
    // Un salto più alto dell'intera finestra indica un asintoto: spezzo la linea.
    const jump = prev !== null && Math.abs(y - prev.y) > height;
    if (outside || jump) {
      if (current.length > 1) segments.push(current);
      current = [];
      if (outside) {
        prev = null;
        continue;
      }
    }
    current.push({ x, y });
    prev = { x, y };
  }
  if (current.length > 1) segments.push(current);
  return segments;
}

// Ricerca di zeri: dove la funzione cambia segno, con bisezione.
function bisect(fn: (x: number) => number, a: number, b: number): number | null {
  let lo = a;
  let hi = b;
  let flo = fn(lo);
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    const fmid = fn(mid);
    if (!Number.isFinite(fmid)) return null;
    if (Math.abs(fmid) < 1e-12 || hi - lo < 1e-12) return Math.abs(fmid) < 1e-7 ? mid : null;
    if (flo * fmid < 0) {
      hi = mid;
    } else {
      lo = mid;
      flo = fmid;
    }
  }
  const mid = (lo + hi) / 2;
  return Math.abs(fn(mid)) < 1e-7 ? mid : null;
}

export function findRoots(fn: (x: number) => number, xmin: number, xmax: number, n = 2000): number[] {
  const roots: number[] = [];
  const h = (xmax - xmin) / n;
  let prevX = xmin;
  let prevY = fn(xmin);
  for (let i = 1; i <= n; i++) {
    const x = xmin + i * h;
    const y = fn(x);
    if (Number.isFinite(prevY) && Number.isFinite(y)) {
      if (prevY === 0) roots.push(prevX);
      else if (prevY * y < 0) {
        const r = bisect(fn, prevX, x);
        if (r !== null) roots.push(r);
      }
    }
    prevX = x;
    prevY = y;
  }
  // Elimino i duplicati vicini.
  roots.sort((a, b) => a - b);
  const unique: number[] = [];
  for (const r of roots) {
    if (unique.length === 0 || Math.abs(r - unique[unique.length - 1]) > 1e-6) unique.push(r);
  }
  return unique;
}

// Zeri della funzione nella finestra visibile.
export function zeros(f: FnSpec, xmin: number, xmax: number): number[] {
  return findRoots((x) => evalFn(f, x), xmin, xmax);
}

// Intersezioni tra due funzioni: sono gli zeri della loro differenza.
export function intersections(f: FnSpec, g: FnSpec, xmin: number, xmax: number): Pt[] {
  return findRoots((x) => evalFn(f, x) - evalFn(g, x), xmin, xmax).map((x) => ({ x, y: evalFn(f, x) }));
}

// Pendenza della tangente, con la derivata numerica.
export function slopeAt(f: FnSpec, x0: number, h = 1e-6): number {
  return (evalFn(f, x0 + h) - evalFn(f, x0 - h)) / (2 * h);
}

// Retta tangente nel punto x0: y = m·(x − x0) + y0.
export function tangentAt(f: FnSpec, x0: number): { x0: number; y0: number; m: number; equation: string } | null {
  const y0 = evalFn(f, x0);
  if (!Number.isFinite(y0)) return null;
  const m = slopeAt(f, x0);
  const intercept = y0 - m * x0;
  return {
    x0,
    y0,
    m,
    equation: `y = ${fmt(m)}x ${intercept < 0 ? '−' : '+'} ${fmt(Math.abs(intercept))}`,
  };
}

// Tabella dei valori: una riga per ogni x.
export function valueTable(f: FnSpec, xs: number[]): { x: number; y: number | null }[] {
  return xs.map((x) => {
    const y = evalFn(f, x);
    return { x, y: Number.isFinite(y) ? y : null };
  });
}

// Vertice della parabola: il punto più alto o più basso.
export function quadraticVertex(a: number, b: number, c: number): Pt | null {
  if (a === 0) return null;
  const x = -b / (2 * a);
  return { x, y: a * x * x + b * x + c };
}
