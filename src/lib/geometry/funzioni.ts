// Gli attrezzi del 1º anno di liceo dopo il secondo grado: equazioni fratte,
// irrazionali e di grado superiore, sistemi lineari, sistemi di disequazioni
// e funzioni reali (zeri, segno, crescenza, simmetrie, composizione, inversa).
//
// Come per il secondo grado, le figure prendono i numeri da qui: un disegno
// che mette una soluzione estranea fra quelle accettate, o un tratto verde
// dove la funzione è negativa, non è nemmeno esprimibile. I test rifanno gli
// stessi conti per un'altra strada.

import { soluzioni, type Intervallo, type Trinomio } from './secondoGrado';
// Gli attrezzi che il progetto ha già si riusano: la ricerca degli zeri dello
// strumento « Funzioni », la divisione di Ruffini del calcolo con i polinomi e
// il metodo di Cramer del risolutore di sistemi.
import { findRoots } from '../math/functions';
import { divideByXminus, evalPolyNum, frac, type Poly } from '../calculus/poly';
import { solveSystem } from '../math/equations';
import { fracToDecimal } from '../math/numbers';

export type Funzione = (x: number) => number;

// 2.9999999999999996 diventa 3.
export function pulisci(v: number): number {
  const r = Math.round(v * 1e9) / 1e9;
  return Object.is(r, -0) ? 0 : r;
}

// ---------------------------------------------------------------------------
// Equazioni
// ---------------------------------------------------------------------------

// Le candidate di un'equazione fratta e quelle che restano dopo le
// condizioni di esistenza: una candidata che annulla un denominatore si
// scarta, anche se viene fuori dai conti.
export function filtraCondizioni(candidate: number[], esclusi: number[]): { accettate: number[]; scartate: number[] } {
  const fuori = (x: number) => esclusi.some((e) => Math.abs(e - x) < 1e-9);
  return { accettate: candidate.filter((x) => !fuori(x)), scartate: candidate.filter(fuori) };
}

// √(ax + b) = cx + d. Si eleva al quadrato: ax + b = (cx + d)², cioè
// c²x² + (2cd − a)x + d² − b = 0. Le candidate di questa equazione vanno
// controllate nell'equazione di partenza: una radice quadrata non è mai
// negativa, quindi serve cx + d ≥ 0 (e ax + b ≥ 0, che allora vale da sé).
export function risolviIrrazionale(a: number, b: number, c: number, d: number): { candidate: number[]; accettate: number[]; estranee: number[] } {
  if (c === 0) throw new Error('con c = 0 non serve elevare al quadrato');
  const candidate = soluzioni({ a: c * c, b: 2 * c * d - a, c: d * d - b });
  const vale = (x: number) => a * x + b >= -1e-9 && Math.abs(Math.sqrt(Math.max(0, a * x + b)) - (c * x + d)) < 1e-9;
  return { candidate, accettate: candidate.filter(vale), estranee: candidate.filter((x) => !vale(x)) };
}

// ax⁴ + bx² + c = 0 con t = x²: le soluzioni in t, poi x = ±√t per le t ≥ 0.
export function risolviBiquadratica(a: number, b: number, c: number): { t: number[]; x: number[] } {
  const t = soluzioni({ a, b, c });
  const x: number[] = [];
  for (const v of t) {
    if (v > 1e-12) x.push(pulisci(-Math.sqrt(v)), pulisci(Math.sqrt(v)));
    else if (Math.abs(v) <= 1e-12) x.push(0);
  }
  return { t, x: [...new Set(x)].sort((p, q) => p - q) };
}

// Un polinomio scritto come a scuola, coefficienti interi dal grado più alto
// ([1, −2, −5, 6] è x³ − 2x² − 5x + 6), nel formato del calcolo con i
// polinomi (coefficienti esatti, dal grado più basso).
function polinomio(coeff: number[]): Poly {
  if (!coeff.every(Number.isInteger)) throw new Error('servono coefficienti interi');
  return [...coeff].reverse().map((k) => frac(k));
}

// Il valore di un polinomio, coefficienti dal grado più alto.
export function valorePolinomio(coeff: number[], x: number): number {
  return evalPolyNum(polinomio(coeff), x);
}

// La divisione di Ruffini per (x − r), con r intero: i coefficienti del
// quoziente (dal grado più alto) e il resto, che è il valore del polinomio in
// r (teorema del resto).
export function ruffini(coeff: number[], r: number): { quoziente: number[]; resto: number } {
  if (coeff.length < 2) throw new Error('serve un polinomio di grado almeno 1');
  const { q, r: resto } = divideByXminus(polinomio(coeff), frac(r));
  return { quoziente: q.map(fracToDecimal).reverse(), resto: pulisci(fracToDecimal(resto)) };
}

// Le soluzioni intere di un polinomio a coefficienti interi: stanno fra i
// divisori del termine noto (e 0, se il termine noto è 0).
export function radiciIntere(coeff: number[]): number[] {
  if (!coeff.every(Number.isInteger)) throw new Error('servono coefficienti interi');
  let k = coeff.length - 1;
  while (k > 0 && coeff[k] === 0) k--;
  const out = k < coeff.length - 1 ? [0] : [];
  const noto = Math.abs(coeff[k]);
  for (let d = 1; d <= noto; d++) {
    if (noto % d) continue;
    for (const s of [d, -d]) if (valorePolinomio(coeff, s) === 0) out.push(s);
  }
  return out.sort((p, q) => p - q);
}

// ---------------------------------------------------------------------------
// Sistemi lineari
// ---------------------------------------------------------------------------

// a1·x + b1·y = c1, a2·x + b2·y = c2: una soluzione, nessuna (rette
// parallele) o infinite (la stessa retta).
export type Sistema2 = { tipo: 'una'; x: number; y: number } | { tipo: 'nessuna' } | { tipo: 'infinite' };
export function sistema2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): Sistema2 {
  const r = solveSystem(a1, b1, c1, a2, b2, c2).result;
  if (r.kind === 'unica') return { tipo: 'una', x: pulisci(fracToDecimal(r.x)), y: pulisci(fracToDecimal(r.y)) };
  return { tipo: r.kind };
}

// Tre equazioni in x, y, z, per eliminazione (metodo di Gauss). Restituisce
// null se il sistema non ha una soluzione sola.
export function sistema3(m: number[][]): [number, number, number] | null {
  const a = m.map((r) => [...r]);
  for (let col = 0; col < 3; col++) {
    let p = col;
    for (let r = col + 1; r < 3; r++) if (Math.abs(a[r][col]) > Math.abs(a[p][col])) p = r;
    if (Math.abs(a[p][col]) < 1e-12) return null;
    [a[col], a[p]] = [a[p], a[col]];
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const k = a[r][col] / a[col][col];
      for (let c = col; c < 4; c++) a[r][c] -= k * a[col][c];
    }
  }
  return [pulisci(a[0][3] / a[0][0]), pulisci(a[1][3] / a[1][1]), pulisci(a[2][3] / a[2][2])];
}

// ---------------------------------------------------------------------------
// Sistemi di disequazioni: l'intersezione degli insiemi
// ---------------------------------------------------------------------------

// I numeri che stanno in TUTTI gli insiemi. Gli estremi restano compresi
// solo se lo sono in ogni insieme.
export function intersezione(...insiemi: Intervallo[][]): Intervallo[] {
  let out = insiemi[0] ?? [];
  for (const altro of insiemi.slice(1)) {
    const nuovo: Intervallo[] = [];
    for (const p of out) {
      for (const q of altro) {
        let da: number; let daIncluso: boolean;
        if (p.da > q.da) { da = p.da; daIncluso = p.daIncluso; } else if (q.da > p.da) { da = q.da; daIncluso = q.daIncluso; } else { da = p.da; daIncluso = p.daIncluso && q.daIncluso; }
        let a: number; let aIncluso: boolean;
        if (p.a < q.a) { a = p.a; aIncluso = p.aIncluso; } else if (q.a < p.a) { a = q.a; aIncluso = q.aIncluso; } else { a = p.a; aIncluso = p.aIncluso && q.aIncluso; }
        if (da < a || (da === a && daIncluso && aIncluso)) nuovo.push({ da, a, daIncluso, aIncluso });
      }
    }
    out = nuovo.sort((x, y) => x.da - y.da);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Funzioni reali
// ---------------------------------------------------------------------------

// Gli zeri di f fra da e a, con la ricerca dello strumento « Funzioni »:
// bisezione dove f cambia segno, e un salto (un asintoto) non conta come zero.
// Arrotondati al milionesimo: 0,99999999 è 1.
export function zeri(f: Funzione, da: number, a: number): number[] {
  return [...new Set(findRoots(f, da, a).map((v) => pulisci(Math.round(v * 1e6) / 1e6)))];
}

// La funzione è definita in x? (un numero finito)
export const definita = (f: Funzione, x: number): boolean => Number.isFinite(f(x));

// Pari: f(−x) = f(x); dispari: f(−x) = −f(x), su tutti i campioni dove f esiste.
export function simmetria(f: Funzione, fino = 5, campioni = 200): 'pari' | 'dispari' | 'nessuna' {
  let pari = true;
  let dispari = true;
  for (let i = 1; i <= campioni; i++) {
    const x = (fino * i) / campioni;
    const a = f(x);
    const b = f(-x);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (Math.abs(a - b) > 1e-9) pari = false;
    if (Math.abs(a + b) > 1e-9) dispari = false;
  }
  return pari ? 'pari' : dispari ? 'dispari' : 'nessuna';
}

// Strettamente crescente (o decrescente) fra da e a, sui campioni.
export function monotona(f: Funzione, da: number, a: number, campioni = 400): 'crescente' | 'decrescente' | 'nessuna' {
  let cresce = true;
  let cala = true;
  let prima = f(da);
  for (let i = 1; i <= campioni; i++) {
    const y = f(da + ((a - da) * i) / campioni);
    if (!(y > prima)) cresce = false;
    if (!(y < prima)) cala = false;
    prima = y;
  }
  return cresce ? 'crescente' : cala ? 'decrescente' : 'nessuna';
}

// Iniettiva fra da e a: due x diverse non danno mai la stessa y. Per una
// funzione continua su un intervallo vuol dire monotona.
export const iniettiva = (f: Funzione, da: number, a: number): boolean => monotona(f, da, a) !== 'nessuna';

// La composta: prima g, poi f. (f ∘ g)(x) = f(g(x)).
export const componi = (f: Funzione, g: Funzione): Funzione => (x) => f(g(x));

// L'inversa di una funzione affine y = mx + q: x = (y − q)/m, cioè
// y = x/m − q/m. Con m = 0 non c'è inversa (la funzione non è iniettiva).
export function inversaAffine(m: number, q: number): { m: number; q: number } {
  if (m === 0) throw new Error('una funzione costante non ha inversa');
  return { m: pulisci(1 / m), q: pulisci(-q / m) };
}

// Le trasformazioni del grafico: y = k · f(h · (x − p)) + s.
export function trasforma(f: Funzione, op: { p?: number; s?: number; k?: number; h?: number }): Funzione {
  const { p = 0, s = 0, k = 1, h = 1 } = op;
  return (x) => k * f(h * (x - p)) + s;
}

// Il trinomio come funzione, per non riscrivere la formula.
export const trinomio = (t: Trinomio): Funzione => (x) => t.a * x * x + t.b * x + t.c;
