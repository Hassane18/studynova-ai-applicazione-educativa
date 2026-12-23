// Gli attrezzi dei capitoli « Successioni e serie » e « Limiti e asintoti »
// (liceo, terzo anno): termini di una successione data con una formula o per
// ricorrenza, progressioni aritmetiche e geometriche con le loro somme,
// monotonia, l'indice da cui in poi i termini restano vicini al limite, la
// serie geometrica, le somme parziali della serie armonica e di quella di
// Basilea, gli intervalli annidati che stringono √2, i decimali periodici come
// somme di una serie; poi i limiti delle funzioni razionali: all'infinito
// (confronto dei gradi), nei punti dove il denominatore si annulla (asintoto
// verticale o buco), l'asintoto obliquo con la divisione dei polinomi, e la
// classificazione di una discontinuità dai limiti destro e sinistro.
//
// I polinomi sono liste di coefficienti dal grado più alto al termine noto,
// come in funzioni.ts: [1, 0, -4] è x² − 4. Ruffini e le radici intere
// vengono da lì, non sono riscritti.
import { radiciIntere, ruffini } from './funzioni';

export type Successione = (n: number) => number;
export type Polinomio = number[];

// Toglie il rumore delle virgole mobili: 0.30000000000000004 diventa 0.3.
export function pulito(v: number): number {
  if (!Number.isFinite(v)) return v;
  const r = Math.round(v * 1e9) / 1e9;
  return Object.is(r, -0) ? 0 : r;
}

function intero(n: number, cosa: string, minimo = 1): void {
  if (!Number.isInteger(n) || n < minimo) throw new Error(`${cosa} deve essere un intero ≥ ${minimo}, non ${n}`);
}

// ---------------------------------------------------------------------------
// Successioni
// ---------------------------------------------------------------------------

// I termini a₁, a₂, …, aₖ di una successione data dal termine generale.
export function primiTermini(a: Successione, k: number, da = 1): number[] {
  intero(k, 'il numero di termini');
  return Array.from({ length: k }, (_, i) => pulito(a(da + i)));
}

// Una successione per ricorrenza: il primo termine e la regola che dà il
// successivo dal precedente (e dal suo indice). Restituisce a₁ … aₖ.
export function ricorrenza(a1: number, passo: (precedente: number, n: number) => number, k: number): number[] {
  intero(k, 'il numero di termini');
  const out = [a1];
  for (let n = 1; n < k; n++) out.push(pulito(passo(out[n - 1], n)));
  return out;
}

// Fibonacci (Liber abaci, 1202): 1, 1, 2, 3, 5, 8, … ogni termine è la somma
// dei due precedenti. Restituisce i primi k termini.
export function fibonacci(k: number): number[] {
  intero(k, 'il numero di termini');
  const out = [1, 1].slice(0, k);
  while (out.length < k) out.push(out[out.length - 1] + out[out.length - 2]);
  return out;
}

// Progressione aritmetica: aₙ = a₁ + (n − 1)·d.
export const aritmetica = (a1: number, d: number, n: number): number => {
  intero(n, "l'indice");
  return pulito(a1 + (n - 1) * d);
};

// La somma dei primi n termini: n · (a₁ + aₙ) : 2, l'idea delle coppie di Gauss.
export function sommaAritmetica(a1: number, d: number, n: number): number {
  intero(n, 'il numero di termini');
  return pulito((n * (a1 + aritmetica(a1, d, n))) / 2);
}

// Progressione geometrica: aₙ = a₁ · qⁿ⁻¹.
export const geometrica = (a1: number, q: number, n: number): number => {
  intero(n, "l'indice");
  return pulito(a1 * q ** (n - 1));
};

// La somma dei primi n termini: a₁ · (1 − qⁿ) : (1 − q); con q = 1 è n · a₁.
export function sommaGeometrica(a1: number, q: number, n: number): number {
  intero(n, 'il numero di termini');
  if (q === 1) return pulito(n * a1);
  return pulito((a1 * (1 - q ** n)) / (1 - q));
}

// La differenza costante di una lista di numeri, se c'è (altrimenti null).
export function ragioneAritmetica(termini: number[]): number | null {
  if (termini.length < 2) return null;
  const d = pulito(termini[1] - termini[0]);
  for (let i = 2; i < termini.length; i++) if (pulito(termini[i] - termini[i - 1]) !== d) return null;
  return d;
}

// Il quoziente costante di una lista di numeri, se c'è (altrimenti null).
export function ragioneGeometrica(termini: number[]): number | null {
  if (termini.length < 2 || termini.some((t) => t === 0)) return null;
  const q = pulito(termini[1] / termini[0]);
  for (let i = 2; i < termini.length; i++) if (pulito(termini[i] / termini[i - 1]) !== q) return null;
  return q;
}

export type Monotonia = 'crescente' | 'decrescente' | 'costante' | 'nessuna';

// Come va una lista di termini: sempre in salita, sempre in discesa, ferma o
// a zigzag. Basta un passo nell'altro verso per dire « nessuna ».
export function monotonia(termini: number[]): Monotonia {
  let su = false;
  let giu = false;
  for (let i = 1; i < termini.length; i++) {
    const d = pulito(termini[i] - termini[i - 1]);
    if (d > 0) su = true;
    if (d < 0) giu = true;
  }
  if (su && giu) return 'nessuna';
  if (su) return 'crescente';
  if (giu) return 'decrescente';
  return 'costante';
}

// Il più piccolo indice N tale che da N in poi (fino a « fino ») ogni termine
// dista dal limite L meno di ε. Si cerca dall'ultimo termine all'indietro il
// primo che esce dalla striscia: N è quello dopo.
export function indiceDaCui(a: Successione, L: number, eps: number, fino = 100000): number {
  if (!(eps > 0)) throw new Error('ε deve essere positivo');
  for (let n = fino; n >= 1; n--) {
    if (!(Math.abs(a(n) - L) < eps)) {
      if (n === fino) throw new Error(`fino a n = ${fino} i termini non restano vicini a ${L}`);
      return n + 1;
    }
  }
  return 1;
}

// ---------------------------------------------------------------------------
// Serie
// ---------------------------------------------------------------------------

// Le somme parziali s₁, s₂, … di una lista di termini.
export function sommeParziali(termini: number[]): number[] {
  const out: number[] = [];
  let s = 0;
  for (const t of termini) {
    s += t;
    out.push(pulito(s));
  }
  return out;
}

// La serie geometrica a + a·q + a·q² + …: converge a a : (1 − q) se |q| < 1,
// altrimenti (con a ≠ 0) non ha una somma: restituisce null.
export function serieGeometrica(a: number, q: number): number | null {
  if (a === 0) return 0;
  if (!(Math.abs(q) < 1)) return null;
  return pulito(a / (1 - q));
}

// La somma parziale Hₙ = 1 + 1/2 + … + 1/n della serie armonica.
export function armonica(n: number): number {
  intero(n, 'n');
  let s = 0;
  for (let k = n; k >= 1; k--) s += 1 / k;
  return s;
}

// Il più piccolo n per cui Hₙ supera K: la serie armonica cresce senza limite,
// ma lentissima (H₄ > 2, H₁₁ > 3, H₃₁ > 4, H₈₃ > 5).
export function armonicaSupera(K: number): number {
  let s = 0;
  for (let n = 1; n < 1e8; n++) {
    s += 1 / n;
    if (s > K) return n;
  }
  throw new Error('troppo lontano');
}

// La somma parziale 1 + 1/4 + 1/9 + … + 1/n² del problema di Basilea.
export function basilea(n: number): number {
  intero(n, 'n');
  let s = 0;
  for (let k = n; k >= 1; k--) s += 1 / (k * k);
  return s;
}

// La somma trovata da Eulero intorno al 1735.
export const SOMMA_BASILEA = Math.PI ** 2 / 6;

function mcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

// Un decimale periodico puro 0,(periodo) come frazione: è la serie geometrica
// p/10ᵏ + p/10²ᵏ + … = p : (10ᵏ − 1). '3' → [1, 3], '9' → [1, 1], '27' → [3, 11].
export function periodoInFrazione(periodo: string): [number, number] {
  if (!/^\d+$/.test(periodo)) throw new Error('il periodo è fatto di cifre');
  const p = Number(periodo);
  const q = 10 ** periodo.length - 1;
  const m = mcd(p, q) || 1;
  return [p / m, q / m];
}

// Gli intervalli annidati con k cifre decimali che contengono x: [⌊x·10ᵏ⌋/10ᵏ,
// (⌊x·10ᵏ⌋ + 1)/10ᵏ]. Per √2: [1; 2], [1,4; 1,5], [1,41; 1,42], …
export function intervalliAnnidati(x: number, cifre: number): [number, number][] {
  intero(cifre + 1, 'il numero di cifre');
  const out: [number, number][] = [];
  for (let k = 0; k <= cifre; k++) {
    const s = 10 ** k;
    const basso = Math.floor(x * s);
    out.push([pulito(basso / s), pulito((basso + 1) / s)]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Polinomi e funzioni razionali
// ---------------------------------------------------------------------------

// Toglie gli zeri in testa: [0, 0, 2, 1] è 2x + 1.
function normale(p: Polinomio): Polinomio {
  let i = 0;
  while (i < p.length - 1 && p[i] === 0) i++;
  return p.slice(i);
}

export const grado = (p: Polinomio): number => normale(p).length - 1;

// Il valore del polinomio in x, con lo schema di Horner.
export function valore(p: Polinomio, x: number): number {
  let v = 0;
  for (const c of p) v = v * x + c;
  return v;
}

// La divisione con resto di due polinomi: num = den · quoziente + resto.
export function dividi(num: Polinomio, den: Polinomio): { quoziente: Polinomio; resto: Polinomio } {
  const a = normale(num);
  const b = normale(den);
  if (b.length === 1 && b[0] === 0) throw new Error('non si divide per il polinomio nullo');
  if (a.length < b.length) return { quoziente: [0], resto: a };
  const resto = [...a];
  const quoziente: number[] = [];
  for (let i = 0; i <= a.length - b.length; i++) {
    const c = resto[i] / b[0];
    quoziente.push(pulito(c));
    for (let j = 0; j < b.length; j++) resto[i + j] = pulito(resto[i + j] - c * b[j]);
  }
  return { quoziente, resto: normale(resto.slice(a.length - b.length + 1)) };
}

export const razionale = (num: Polinomio, den: Polinomio) => (x: number): number => valore(num, x) / valore(den, x);

// Il limite per x → +∞ (verso 1) o x → −∞ (verso −1) di num/den, confrontando
// i gradi: grado del numeratore minore → 0; uguale → rapporto dei coefficienti
// direttivi; maggiore → ±∞ con il segno giusto.
export function limiteAllInfinito(num: Polinomio, den: Polinomio, verso: 1 | -1): number {
  const a = normale(num);
  const b = normale(den);
  const gn = a.length - 1;
  const gd = b.length - 1;
  if (gn < gd) return 0;
  if (gn === gd) return pulito(a[0] / b[0]);
  const segno = Math.sign(a[0] / b[0]) * (verso === -1 && (gn - gd) % 2 === 1 ? -1 : 1);
  return segno * Infinity;
}

// L'asintoto orizzontale y = L, se c'è (lo stesso dai due lati per le razionali).
export function asintotoOrizzontale(num: Polinomio, den: Polinomio): number | null {
  const L = limiteAllInfinito(num, den, 1);
  return Number.isFinite(L) ? L : null;
}

// L'asintoto obliquo y = m·x + q: c'è quando il numeratore ha esattamente un
// grado in più del denominatore, ed è il quoziente della divisione.
export function asintotoObliquo(num: Polinomio, den: Polinomio): { m: number; q: number } | null {
  if (grado(num) !== grado(den) + 1) return null;
  const { quoziente } = dividi(num, den);
  return { m: quoziente[0], q: quoziente[1] ?? 0 };
}

export type PuntoCritico =
  | { x: number; tipo: 'asintoto'; sinistra: number; destra: number }
  | { x: number; tipo: 'buco'; limite: number };

// Che cosa succede dove il denominatore si annulla (radici intere, coefficienti
// interi). Se anche il numeratore si annulla si semplifica il fattore (x − x₀)
// con Ruffini e si guarda di nuovo: se il denominatore semplificato non è più
// zero, c'è un buco con quel limite; altrimenti un asintoto verticale. Per un
// asintoto si danno i segni dei due infiniti: −∞ o +∞ a sinistra e a destra.
export function puntiCritici(num: Polinomio, den: Polinomio): PuntoCritico[] {
  const out: PuntoCritico[] = [];
  for (const x0 of radiciIntere(normale(den))) {
    let a = normale(num);
    let b = normale(den);
    while (b.length > 1 && valore(b, x0) === 0 && a.length > 1 && valore(a, x0) === 0) {
      a = ruffini(a, x0).quoziente;
      b = ruffini(b, x0).quoziente;
    }
    if (valore(b, x0) !== 0) {
      out.push({ x: x0, tipo: 'buco', limite: pulito(valore(a, x0) / valore(b, x0)) });
      continue;
    }
    const f = razionale(a, b);
    const h = 1e-6;
    out.push({ x: x0, tipo: 'asintoto', sinistra: Math.sign(f(x0 - h)) * Infinity, destra: Math.sign(f(x0 + h)) * Infinity });
  }
  return out.sort((p, q) => p.x - q.x);
}

// ---------------------------------------------------------------------------
// Limiti numerici e continuità
// ---------------------------------------------------------------------------

// I valori di f avvicinandosi a x₀ da un lato: x₀ ± 0,1, ± 0,01, ± 0,001, …
export function avvicinati(f: (x: number) => number, x0: number, lato: 1 | -1, passi = 4): { x: number; y: number }[] {
  return Array.from({ length: passi }, (_, i) => {
    const x = pulito(x0 + lato * 10 ** -(i + 1));
    return { x, y: f(x) };
  });
}

export type Discontinuita = 'continua' | 'eliminabile' | 'salto' | 'infinita';

// La classificazione di un punto dai due limiti e dal valore (null se f non è
// definita lì): un limite infinito → seconda specie (« infinita »); limiti
// diversi → salto (prima specie); limiti uguali ma diversi dal valore, o
// valore assente → eliminabile (terza specie); altrimenti continua.
export function classifica(sinistra: number, destra: number, valoreInX0: number | null): Discontinuita {
  if (!Number.isFinite(sinistra) || !Number.isFinite(destra)) return 'infinita';
  if (pulito(sinistra) !== pulito(destra)) return 'salto';
  if (valoreInX0 === null || pulito(valoreInX0) !== pulito(sinistra)) return 'eliminabile';
  return 'continua';
}

// sin(x) : x per x in radianti, il limite notevole che vale 1 per x → 0.
export const senoSuX = (x: number): number => (x === 0 ? NaN : Math.sin(x) / x);
