// Attrezzi del capitolo « La distribuzione normale » (liceo, 4º anno).
//
// Il Piano degli studi liceali (classe quarta) chiede di approssimare la binomiale con la normale e, nel corso
// approfondito, la variabile aleatoria continua, la normale standard e la « curva degli errori » come funzione
// integrale. Per questo la funzione di ripartizione Φ non viene da una tabella né da una formula approssimata:
// è proprio un integrale, Φ(z) = 1/2 + ∫₀ᶻ φ(t) dt, calcolato con la regola di Simpson del capitolo 34.
// I test la confrontano con una strada diversa (la serie di Taylor della funzione degli errori).
import { simpson } from './integrali';
import { binomiale } from './variabiliAleatorie';

export type Fn = (x: number) => number;

const RADICE_2PI = Math.sqrt(2 * Math.PI);

function sigmaPositiva(sigma: number): void {
  if (!(sigma > 0)) throw new Error('la deviazione standard deve essere positiva');
}

// La densità della normale N(μ; σ): la curva a campana.
export function densitaNormale(x: number, mu = 0, sigma = 1): number {
  sigmaPositiva(sigma);
  const z = (x - mu) / sigma;
  return Math.exp(-(z * z) / 2) / (sigma * RADICE_2PI);
}

// L'altezza massima della campana, in x = μ: 1 / (σ · √(2π)).
export function altezzaMassima(sigma = 1): number {
  sigmaPositiva(sigma);
  return 1 / (sigma * RADICE_2PI);
}

// I punti di flesso della campana stanno a una deviazione standard dalla media.
export function flessiNormale(mu = 0, sigma = 1): [number, number] {
  sigmaPositiva(sigma);
  return [mu - sigma, mu + sigma];
}

// La variabile standardizzata z = (x − μ) / σ e il ritorno x = μ + z · σ.
export function standardizza(x: number, mu: number, sigma: number): number {
  sigmaPositiva(sigma);
  return (x - mu) / sigma;
}
export function destandardizza(z: number, mu: number, sigma: number): number {
  sigmaPositiva(sigma);
  return mu + z * sigma;
}

// Φ(z): la probabilità che la normale standard non superi z, come integrale della densità.
// Vicino al centro si integra da 0 a |z|; nelle code si integra la coda stessa, da |z| fino a |z| + 10 (oltre,
// la densità è sotto 1e-23): così anche Φ(−8) resta preciso e Φ cresce sempre, senza i salti di arrotondamento
// di 0,5 − 0,4999999999999999. Oltre |z| = 9 la differenza da 0 o da 1 è sotto 1e-18: non serve integrare.
const coda = (t: number): number => simpson((x) => densitaNormale(x), t, t + 10, 2000);
export function Phi(z: number): number {
  if (Number.isNaN(z)) throw new Error('z non è un numero');
  if (z >= 9) return 1;
  if (z <= -9) return 0;
  if (z <= -1) return coda(-z);
  if (z >= 1) return 1 - coda(z);
  const meta = simpson((t) => densitaNormale(t), 0, Math.abs(z), 2000);
  return z >= 0 ? 0.5 + meta : 0.5 - meta;
}

// La funzione di ripartizione della normale N(μ; σ).
export const ripartizioneNormale = (x: number, mu = 0, sigma = 1): number => Phi(standardizza(x, mu, sigma));

// P(a ≤ X ≤ b) per X normale: Φ dell'estremo destro meno Φ dell'estremo sinistro.
export function probabilitaFra(a: number, b: number, mu = 0, sigma = 1): number {
  if (!(a <= b)) throw new Error('serve a ≤ b');
  return ripartizioneNormale(b, mu, sigma) - ripartizioneNormale(a, mu, sigma);
}

// La probabilità di cadere entro k deviazioni standard dalla media: 2 · Φ(k) − 1 (la regola 68–95–99,7).
export function entroKSigma(k: number): number {
  if (!(k >= 0)) throw new Error('serve k ≥ 0');
  return 2 * Phi(k) - 1;
}

// Il quantile: il valore z con Φ(z) = p, trovato dimezzando l'intervallo (Φ è crescente).
export function quantile(p: number): number {
  if (!(p > 0 && p < 1)) throw new Error('la probabilità deve stare fra 0 e 1, esclusi');
  let a = -9;
  let b = 9;
  for (let i = 0; i < 80; i++) {
    const c = (a + b) / 2;
    if (Phi(c) < p) a = c;
    else b = c;
  }
  return (a + b) / 2;
}
export const quantileNormale = (p: number, mu = 0, sigma = 1): number => destandardizza(quantile(p), mu, sigma);

// ---------------------------------------------------------------------------
// Variabili aleatorie continue in generale
// ---------------------------------------------------------------------------

// Con una densità f su [a; b], la probabilità di un intervallo è un'area: un integrale.
export const probabilitaContinua = (f: Fn, a: number, b: number): number => simpson(f, a, b, 2000);
export const mediaContinua = (f: Fn, a: number, b: number): number => simpson((x) => x * f(x), a, b, 2000);
export function varianzaContinua(f: Fn, a: number, b: number): number {
  const m = mediaContinua(f, a, b);
  return simpson((x) => (x - m) ** 2 * f(x), a, b, 2000);
}
// Una densità non è mai negativa e la sua area totale vale 1.
export function eDensita(f: Fn, a: number, b: number): boolean {
  for (let i = 0; i <= 400; i++) if (f(a + ((b - a) * i) / 400) < -1e-12) return false;
  return Math.abs(probabilitaContinua(f, a, b) - 1) < 1e-6;
}

// La distribuzione uniforme continua su [a; b]: densità costante 1 / (b − a).
export function uniformeContinua(a: number, b: number): { f: Fn; media: number; varianza: number } {
  if (!(a < b)) throw new Error('serve a < b');
  return { f: (x) => (x >= a && x <= b ? 1 / (b - a) : 0), media: (a + b) / 2, varianza: (b - a) ** 2 / 12 };
}

// ---------------------------------------------------------------------------
// La normale come approssimazione della binomiale (de Moivre 1733, Laplace)
// ---------------------------------------------------------------------------

// La regola pratica: l'approssimazione è buona quando n · p · (1 − p) ≥ 9, cioè σ ≥ 3.
export const regolaPratica = (n: number, p: number): boolean => n * p * (1 - p) >= 9;

// P(k₁ ≤ X ≤ k₂) esatta, per X binomiale B(n; p).
export function binomialeFra(n: number, p: number, k1: number, k2: number): number {
  let s = 0;
  for (let k = Math.max(0, k1); k <= Math.min(n, k2); k++) s += binomiale(n, p, k);
  return s;
}

// La stessa probabilità con la normale di media n · p e varianza n · p · (1 − p). Con la correzione di
// continuità ogni colonna k diventa l'intervallo [k − 0,5; k + 0,5].
export function approssimaBinomiale(n: number, p: number, k1: number, k2: number, correzione = true): number {
  const mu = n * p;
  const sigma = Math.sqrt(n * p * (1 - p));
  const c = correzione ? 0.5 : 0;
  return probabilitaFra(k1 - c, k2 + c, mu, sigma);
}

// Arrotonda a k decimali, per le scritte e per le risposte.
export const arrotonda = (x: number, k: number): number => Math.round(x * 10 ** k) / 10 ** k;
