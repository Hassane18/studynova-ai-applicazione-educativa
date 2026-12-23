// Gli attrezzi del 4º anno di liceo: l'integrale e le sue applicazioni.
//
// I polinomi sono liste di coefficienti dal grado più alto, come in analisi.ts e
// derivate.ts: per loro la primitiva si fa coefficiente per coefficiente e gli
// integrali sono esatti. Per le altre funzioni ci sono le somme di Riemann, i
// trapezi e la regola di Simpson, che servono anche ai test per controllare i
// risultati esatti per un'altra strada.

import { pulito, valore, type Polinomio } from './analisi';
import { derivaPolinomio, estremiAssoluti, menoPolinomi, perPolinomi, zeriPolinomio, type Fn } from './derivate';

function passi(n: number): void {
  if (!Number.isInteger(n) || n < 1) throw new Error('servono uno o più intervallini');
}

// ---------------------------------------------------------------------------
// Somme di rettangoli
// ---------------------------------------------------------------------------

export type Punto = 'sinistra' | 'destra' | 'medio';

// La somma di n rettangoli larghi (b − a)/n, alti quanto f in un punto di ogni
// intervallino: a sinistra, a destra o nel mezzo.
export function sommaRiemann(f: Fn, a: number, b: number, n: number, dove: Punto = 'sinistra'): number {
  passi(n);
  const h = (b - a) / n;
  const spost = dove === 'sinistra' ? 0 : dove === 'destra' ? 1 : 0.5;
  let s = 0;
  for (let k = 0; k < n; k++) s += f(a + (k + spost) * h);
  return pulito(s * h);
}

// Le somme inferiore e superiore di un polinomio: in ogni intervallino il
// rettangolo è alto quanto il minimo (o il massimo) del polinomio lì, trovato
// in modo esatto confrontando gli estremi e i punti stazionari interni.
export function sommeDarboux(p: Polinomio, a: number, b: number, n: number): { inf: number; sup: number } {
  passi(n);
  if (!(a < b)) throw new Error('serve a < b');
  const h = (b - a) / n;
  let inf = 0;
  let sup = 0;
  for (let k = 0; k < n; k++) {
    const e = estremiAssoluti(p, a + k * h, a + (k + 1) * h);
    inf += e.min;
    sup += e.max;
  }
  return { inf: pulito(inf * h), sup: pulito(sup * h) };
}

// La regola dei trapezi con n intervallini.
export function trapezi(f: Fn, a: number, b: number, n: number): number {
  passi(n);
  const h = (b - a) / n;
  let s = (f(a) + f(b)) / 2;
  for (let k = 1; k < n; k++) s += f(a + k * h);
  return s * h;
}

// La regola di Simpson (n pari): molto precisa, serve da controllo.
export function simpson(f: Fn, a: number, b: number, n = 1000): number {
  passi(n);
  if (n % 2 !== 0) throw new Error('per Simpson n deve essere pari');
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let k = 1; k < n; k++) s += (k % 2 === 1 ? 4 : 2) * f(a + k * h);
  return (s * h) / 3;
}

// ---------------------------------------------------------------------------
// Primitive e integrali esatti dei polinomi
// ---------------------------------------------------------------------------

// Una primitiva: aₙxⁿ⁺¹/(n + 1) + … + a₀x + C.
export function primitivaPolinomio(p: Polinomio, C = 0): Polinomio {
  const n = p.length - 1;
  // I coefficienti restano esatti (1/3 non diventa 0,333333333): si arrotonda solo il risultato finale.
  return [...p.map((c, i) => c / (n - i + 1)), C];
}

// ∫ da a a b, con il teorema fondamentale: F(b) − F(a).
export function integralePolinomio(p: Polinomio, a: number, b: number): number {
  const F = primitivaPolinomio(p);
  return pulito(valore(F, b) - valore(F, a));
}

// La funzione integrale F(x) = ∫ da a a x di p: la primitiva che vale 0 in a.
export function funzioneIntegrale(p: Polinomio, a: number): Polinomio {
  const F = primitivaPolinomio(p);
  return primitivaPolinomio(p, pulito(-valore(F, a)));
}

// L'area vera fra il grafico e l'asse x (sempre positiva): si spezza
// l'intervallo negli zeri e si sommano i valori assoluti.
export function areaFraCurvaEAsse(p: Polinomio, a: number, b: number): number {
  if (!(a < b)) throw new Error('serve a < b');
  const nullo = p.every((c) => c === 0);
  const tagli = [a, ...(nullo ? [] : zeriPolinomio(p).filter((x) => x > a && x < b)), b];
  let s = 0;
  for (let i = 0; i < tagli.length - 1; i++) s += Math.abs(integralePolinomio(p, tagli[i], tagli[i + 1]));
  return pulito(s);
}

// L'area fra due polinomi: i punti dove si incontrano e l'area racchiusa fra il
// primo e l'ultimo, spezzata in ogni punto d'incontro.
export function areaFraCurve(p: Polinomio, q: Polinomio): { punti: number[]; area: number } {
  const d = menoPolinomi(p, q);
  const punti = zeriPolinomio(d);
  if (punti.length < 2) throw new Error('le curve devono incontrarsi almeno due volte');
  return { punti, area: areaFraCurvaEAsse(d, punti[0], punti[punti.length - 1]) };
}

// Il valor medio di p su [a; b] e i punti dove p lo raggiunge (teorema della media).
export function valoreMedio(p: Polinomio, a: number, b: number): { m: number; c: number[] } {
  if (!(a < b)) throw new Error('serve a < b');
  const m = pulito(integralePolinomio(p, a, b) / (b - a));
  const d = menoPolinomi(p, [m]);
  const c = d.every((k) => k === 0) ? [pulito((a + b) / 2)] : zeriPolinomio(d).filter((x) => x >= a && x <= b);
  return { m, c };
}

// Il volume del solido che si ottiene facendo ruotare attorno all'asse x il
// grafico di p fra a e b: V = π · ∫ p². Si restituisce anche V / π, che per i
// polinomi a coefficienti interi è spesso un numero semplice.
export function volumeRotazione(p: Polinomio, a: number, b: number): { suPi: number; V: number } {
  return volumeDaRaggioQuadro(perPolinomi(p, p), a, b);
}

// Lo stesso volume quando si conosce il quadrato del raggio r(x)² come polinomio,
// anche se r non lo è: per y = √x è x, per la sfera di raggio R è R² − x².
export function volumeDaRaggioQuadro(r2: Polinomio, a: number, b: number): { suPi: number; V: number } {
  const suPi = integralePolinomio(r2, a, b);
  return { suPi, V: pulito(Math.PI * suPi) };
}

// La lunghezza di un arco: ∫ √(1 + f′²), calcolata con Simpson.
export function lunghezzaArco(df: Fn, a: number, b: number, n = 2000): number {
  return simpson((x) => Math.sqrt(1 + df(x) ** 2), a, b, n);
}

// La lunghezza della spezzata che unisce n + 1 punti del grafico.
export function lunghezzaSpezzata(f: Fn, a: number, b: number, n: number): number {
  passi(n);
  const h = (b - a) / n;
  let s = 0;
  for (let k = 0; k < n; k++) s += Math.hypot(h, f(a + (k + 1) * h) - f(a + k * h));
  return s;
}

// F è una primitiva di p se la derivata di F è p: è il controllo che la lezione insegna
// (« si deriva il risultato »). La costante di F non conta, perché derivando sparisce.
// derivaPolinomio arrotonda i coefficienti a 9 decimali (2/3 diventa 0,666666667,
// che per 3 fa 2,000000001): per questo il confronto lascia un margine di 1e-6.
export const controllaPrimitiva = (F: Polinomio, p: Polinomio): boolean => {
  const d = derivaPolinomio(F);
  const n = Math.max(d.length, p.length);
  const A = [...new Array(n - d.length).fill(0), ...d];
  const B = [...new Array(n - p.length).fill(0), ...p];
  return A.every((x, i) => Math.abs(x - B[i]) < 1e-6 * (1 + Math.abs(B[i])));
};
