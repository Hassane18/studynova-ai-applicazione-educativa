// Gli attrezzi del capitolo « Potenze, radicali e frazioni algebriche »
// (liceo, 1º anno): potenze con esponente intero e razionale, radicali
// (portare fuori un fattore, razionalizzare), scomposizioni e frazioni
// algebriche.
//
// Si riusa il calcolo esatto che l'app ha già: MCD e frazioni ridotte
// (math/numbers), polinomi a coefficienti frazionari, divisione di Ruffini e
// radici (calculus/poly). Le figure prendono i numeri da qui; i test li
// rifanno sostituendo numeri al posto della x.
import { gcd, simplifyFrac, type Frac } from '../math/numbers';
import { divideByXminus, frac, type Poly } from '../calculus/poly';

// ---------------------------------------------------------------------------
// Potenze
// ---------------------------------------------------------------------------

// aⁿ con n intero, anche negativo o nullo, in forma di frazione esatta:
// a⁻ⁿ = 1 / aⁿ. 0⁰ e le potenze negative di 0 non esistono.
export function potenza(base: Frac, n: number): Frac {
  if (!Number.isInteger(n)) throw new Error('esponente intero');
  if (base.num === 0 && n <= 0) throw new Error('0 con esponente ≤ 0 non è definito');
  const b = n >= 0 ? simplifyFrac(base) : simplifyFrac({ num: base.den, den: base.num });
  const k = Math.abs(n);
  return simplifyFrac({ num: b.num ** k, den: b.den ** k });
}

// Gli esponenti in apice, per scrivere 2⁻³.
const APICI: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
export const apice = (n: number): string => String(n).split('').map((c) => APICI[c]).join('');

// ---------------------------------------------------------------------------
// Radicali
// ---------------------------------------------------------------------------

// La radice k-esima esatta di un intero n ≥ 0, se esiste.
export function radiceEsatta(n: number, k = 2): number | null {
  if (!Number.isInteger(n) || n < 0 || !Number.isInteger(k) || k < 2) throw new Error('n intero ≥ 0, k ≥ 2');
  const r = Math.round(n ** (1 / k));
  for (const c of [r - 1, r, r + 1]) if (c >= 0 && c ** k === n) return c;
  return null;
}

// ᵏ√n = fuori · ᵏ√dentro, con dentro senza fattori k-esimi: √12 = 2√3.
export function portaFuori(n: number, k = 2): { fuori: number; dentro: number } {
  if (!Number.isInteger(n) || n < 1) throw new Error('n intero ≥ 1');
  let fuori = 1;
  let dentro = n;
  for (let p = 2; p ** k <= dentro; p++) {
    while (dentro % p ** k === 0) {
      dentro /= p ** k;
      fuori *= p;
    }
  }
  return { fuori, dentro };
}

// a^(m/k) = (ᵏ√a)^m: il valore, e il valore esatto se la radice è intera.
export function esponenteRazionale(a: number, m: number, k: number): { valore: number; esatto: number | null } {
  if (a < 0) throw new Error('base negativa');
  const r = Number.isInteger(a) ? radiceEsatta(a, k) : null;
  return { valore: a ** (m / k), esatto: r === null ? null : r ** m };
}

// a / √b = a√b / b, ridotto: il risultato è (coeff · √radicando) / den.
export function razionalizza(a: number, b: number): { coeff: number; radicando: number; den: number } {
  if (!Number.isInteger(a) || !Number.isInteger(b) || b < 1) throw new Error('a intero, b intero ≥ 1');
  const { fuori, dentro } = portaFuori(b);
  // a / (fuori · √dentro) = a · √dentro / (fuori · dentro)
  const den = fuori * dentro;
  const g = gcd(Math.abs(a), den);
  return { coeff: a / g, radicando: dentro, den: den / g };
}

// ---------------------------------------------------------------------------
// Polinomi a coefficienti interi, scritti dal grado più alto: [1, 5, 6] è x² + 5x + 6
// ---------------------------------------------------------------------------

export const valore = (p: number[], x: number): number => p.reduce((acc, c) => acc * x + c, 0);

export function moltiplica(p: number[], q: number[]): number[] {
  const out = new Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => { out[i + j] += a * b; }));
  return out;
}
export const espandi = (...fattori: number[][]): number[] => fattori.reduce((acc, f) => moltiplica(acc, f), [1]);

// x² + s·x + p = (x + a)(x + b) con a e b interi: a + b = s e a · b = p.
export function trinomioFattori(s: number, p: number): [number, number] | null {
  const M = Math.abs(p) + Math.abs(s) + 1;
  for (let a = -M; a <= M; a++) {
    const b = s - a;
    if (a * b === p && a <= b) return [a, b];
  }
  return null;
}

// Dal formato del calcolo con i polinomi (frazioni, grado più basso prima).
function poly(p: number[]): Poly {
  return [...p].reverse().map((k) => frac(k));
}
function intero(p: Poly): number[] {
  if (p.some((f) => f.den !== 1)) throw new Error('coefficienti non interi');
  return p.map((f) => f.num).reverse();
}

// Le radici intere di un polinomio a coefficienti interi (fra i divisori del
// termine noto, e 0), contate con la loro molteplicità.
function radiciIntere(p: number[]): number[] {
  const out: number[] = [];
  let q = [...p];
  for (;;) {
    let k = q.length - 1;
    if (k < 1) return out;
    if (q[k] === 0) { out.push(0); q = q.slice(0, -1); continue; }
    const noto = Math.abs(q[k]);
    let trovata = false;
    for (let d = 1; d <= noto && !trovata; d++) {
      if (noto % d) continue;
      for (const r of [d, -d]) {
        if (valore(q, r) === 0) { out.push(r); q = intero(divideByXminus(poly(q), frac(r)).q); trovata = true; break; }
      }
    }
    if (!trovata) return out;
  }
}

// Una frazione algebrica N(x)/D(x): i valori esclusi (dove D = 0, fra le
// radici intere), e la frazione semplificata togliendo i fattori (x − r)
// comuni. I valori esclusi restano quelli di PRIMA della semplificazione.
export function semplifica(N: number[], D: number[]): { num: number[]; den: number[]; esclusi: number[] } {
  const esclusi = [...new Set(radiciIntere(D))].sort((a, b) => a - b);
  let num = [...N];
  let den = [...D];
  for (const r of radiciIntere(D)) {
    if (num.length > 1 && valore(num, r) === 0 && valore(den, r) === 0) {
      num = intero(divideByXminus(poly(num), frac(r)).q);
      den = intero(divideByXminus(poly(den), frac(r)).q);
    }
  }
  return { num, den, esclusi };
}
