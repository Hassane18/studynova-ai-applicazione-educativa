// Gli attrezzi dei capitoli « Funzioni esponenziali » e « Logaritmi » (liceo,
// secondo anno): potenze con esponente reale, logaritmi in ogni base, crescita
// e decrescita esponenziale, il numero e, equazioni e disequazioni
// esponenziali e logaritmiche con le loro condizioni di esistenza, e le scale
// logaritmiche delle scienze (pH, magnitudo, decibel).
//
// Non rifà quello che l'app sa già fare: l'interesse composto viene da
// economia.ts, le equazioni di secondo grado e le disequazioni da
// secondoGrado.ts, l'intersezione di insiemi da funzioni.ts.
import { capitaliComposti } from './economia';
import { intersezione } from './funzioni';
import { risolviDisequazione, soluzioni, type Intervallo, type Trinomio, type Verso } from './secondoGrado';

export type { Intervallo, Verso };

// Un risultato che è un intero « sporcato » dal calcolo in virgola mobile
// (log₂ 8 = 2,9999999999999996) torna intero; gli altri restano come sono.
export function pulito(v: number): number {
  const r = Math.round(v);
  return Math.abs(v - r) < 1e-9 ? r : v;
}

function controllaBase(a: number): void {
  if (!(a > 0) || a === 1) throw new Error('la base deve essere positiva e diversa da 1');
}

// ---------------------------------------------------------------------------
// Potenze e logaritmi
// ---------------------------------------------------------------------------

// a elevato a x per una base positiva: è il solo caso in cui l'esponente può
// essere un numero reale qualsiasi.
export function potenza(a: number, x: number): number {
  if (!(a > 0)) throw new Error('con un esponente reale la base deve essere positiva');
  return a ** x;
}

// Il logaritmo in base a di x: l'esponente da dare ad a per ottenere x.
export function log(a: number, x: number): number {
  controllaBase(a);
  if (!(x > 0)) throw new Error('il logaritmo esiste solo per i numeri positivi');
  return pulito(Math.log(x) / Math.log(a));
}

// Il logaritmo in base 10 (log sulla calcolatrice, lg nei libri tedeschi) e
// quello in base e (ln).
export const lg = (x: number): number => log(10, x);
export function ln(x: number): number {
  if (!(x > 0)) throw new Error('il logaritmo esiste solo per i numeri positivi');
  return Math.log(x);
}

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a));

// Il logaritmo scritto come frazione, quando lo è con un denominatore piccolo:
// log₄ 8 = 3/2 dà [3, 2], log₂ 8 dà [3, 1]; log₂ 10 non lo è, e dà null.
export function logEsatto(a: number, x: number): [number, number] | null {
  const v = log(a, x);
  for (let d = 1; d <= 6; d++) {
    const n = Math.round(v * d);
    if (Math.abs(v * d - n) < 1e-9) {
      const g = mcd(n, d) || 1;
      return [n / g, d / g];
    }
  }
  return null;
}

// Il cambio di base: log_a x = log_b x : log_b a, per una base b qualsiasi.
export function cambioBase(a: number, x: number, b: number): number {
  return pulito(log(b, x) / log(b, a));
}

// ---------------------------------------------------------------------------
// Crescita e decrescita
// ---------------------------------------------------------------------------

// N(t) = N₀ · q elevato a (t : periodo): q è il fattore di ogni periodo, per
// esempio 1,05 per il 5 % all'anno, oppure 1/2 per un dimezzamento.
export function crescita(n0: number, q: number, t: number, periodo = 1): number {
  if (!(q > 0)) throw new Error('il fattore di crescita deve essere positivo');
  if (!(periodo > 0)) throw new Error('il periodo deve essere positivo');
  return n0 * q ** (t / periodo);
}

// Quello che resta dopo un tempo t, se ne va via la metà ogni T.
export const dimezzamento = (n0: number, tDimezzamento: number, t: number): number => crescita(n0, 0.5, t, tDimezzamento);

// Quanto tempo ci vuole perché una grandezza che si moltiplica per q a ogni
// periodo si moltiplichi in tutto per « fattore »: è un logaritmo.
export function tempoPerFattore(q: number, fattore: number, periodo = 1): number {
  return periodo * log(q, fattore);
}

// Il tempo di raddoppio con un tasso costante (0,05 per il 5 %).
export const tempoDiRaddoppio = (tasso: number): number => tempoPerFattore(1 + tasso, 2);

// Il capitale dopo un numero intero di anni con l'interesse composto: lo
// stesso conto della lezione di economia.
export function capitaleComposto(capitale: number, tasso: number, anni: number): number {
  return capitaliComposti(capitale, tasso, anni)[anni];
}

// (1 + 1/n) elevato a n: l'interesse del 100 % diviso in n rate. Quando n
// cresce si avvicina sempre di più al numero e.
export function eulero(n: number): number {
  if (!(n > 0)) throw new Error('n deve essere positivo');
  return (1 + 1 / n) ** n;
}

// ---------------------------------------------------------------------------
// Equazioni
// ---------------------------------------------------------------------------

// a elevato a (m·x + q) = a elevato a k, con la stessa base: basta che gli
// esponenti siano uguali.
export function stessaBase(m: number, q: number, k: number): number {
  if (m === 0) throw new Error('senza x all’esponente non è un’equazione esponenziale');
  return pulito((k - q) / m);
}

// a elevato a x = b: x = log_a b, che esiste solo se b > 0.
export function esponenzialeSemplice(a: number, b: number): number | null {
  controllaBase(a);
  return b > 0 ? log(a, b) : null;
}

// a elevato a 2x + p · a elevato a x + q = 0, con la sostituzione t = a elevato
// a x: un'equazione di secondo grado in t, di cui servono solo le soluzioni
// positive, perché una potenza di base positiva non è mai negativa né zero.
export function esponenzialeQuadratica(a: number, p: number, q: number): { t: number[]; x: number[] } {
  controllaBase(a);
  const t = soluzioni({ a: 1, b: p, c: q });
  return { t, x: t.filter((v) => v > 0).map((v) => log(a, v)).sort((u, v) => u - v) };
}

// log_a (m·x + q) = k: m·x + q = a elevato a k. L'argomento vale allora a
// elevato a k, che è sempre positivo, quindi la soluzione si accetta sempre.
export function logaritmicaSemplice(a: number, m: number, q: number, k: number): number {
  controllaBase(a);
  if (m === 0) throw new Error('senza x non è un’equazione');
  return pulito((a ** k - q) / m);
}

// log_a (x + p) + log_a (x + r) = k diventa (x + p)(x + r) = a elevato a k;
// poi si tengono solo le soluzioni per cui ESISTONO tutti e due i logaritmi
// di partenza. Le altre sono soluzioni « in più », nate dal calcolo.
export function logaritmicaSomma(a: number, p: number, r: number, k: number): { candidate: number[]; accettate: number[]; scartate: number[] } {
  controllaBase(a);
  const candidate = soluzioni({ a: 1, b: p + r, c: p * r - a ** k }).map(pulito);
  const esiste = (x: number): boolean => x + p > 0 && x + r > 0;
  return { candidate, accettate: candidate.filter(esiste), scartate: candidate.filter((x) => !esiste(x)) };
}

// ---------------------------------------------------------------------------
// Disequazioni e domini
// ---------------------------------------------------------------------------

const TUTTI: Intervallo = { da: -Infinity, a: Infinity, daIncluso: false, aIncluso: false };
const POSITIVI: Intervallo = { da: 0, a: Infinity, daIncluso: false, aIncluso: false };

// Da una parte o dall'altra di s, a seconda del verso e del fatto che la
// funzione salga (base > 1) o scenda (base fra 0 e 1).
function oltre(s: number, verso: Verso, sale: boolean): Intervallo {
  const incluso = verso.length === 2;
  const maggiore = verso[0] === '>' ? sale : !sale;
  return maggiore ? { da: s, a: Infinity, daIncluso: incluso, aIncluso: false } : { da: -Infinity, a: s, daIncluso: false, aIncluso: incluso };
}

// a elevato a x confrontato con b. Con una base maggiore di 1 il verso resta;
// con una base fra 0 e 1 si capovolge. Se b ≤ 0, a elevato a x è sempre più
// grande: tutto ℝ oppure nessun numero.
export function disequazioneEsponenziale(a: number, verso: Verso, b: number): Intervallo[] {
  controllaBase(a);
  if (b <= 0) return verso[0] === '>' ? [TUTTI] : [];
  return [oltre(log(a, b), verso, a > 1)];
}

// log_a x confrontato con k: prima il dominio (x > 0), poi lo stesso
// ragionamento sul verso; la soluzione è l'intersezione delle due cose.
export function disequazioneLogaritmica(a: number, verso: Verso, k: number): Intervallo[] {
  controllaBase(a);
  return intersezione([oltre(pulito(a ** k), verso, a > 1)], [POSITIVI]);
}

// Il dominio di log_a (f(x)) con f di secondo grado: i numeri per cui
// l'argomento è positivo.
export function dominioLogTrinomio(t: Trinomio): Intervallo[] {
  return risolviDisequazione(t, '>');
}

// ---------------------------------------------------------------------------
// Le scale logaritmiche delle scienze
// ---------------------------------------------------------------------------

// pH = −lg della concentrazione degli ioni H⁺ in mol/L (la definizione della
// IUPAC usa l'attività; a scuola si usa la concentrazione).
export const pH = (concentrazione: number): number => pulito(-lg(concentrazione));
export const concentrazioneH = (ph: number): number => 10 ** -ph;

// Magnitudo dei terremoti: un punto in più vuol dire un'ampiezza 10 volte più
// grande e un'energia circa 32 volte più grande (10 elevato a 1,5).
export const rapportoAmpiezze = (dM: number): number => 10 ** dM;
export const rapportoEnergie = (dM: number): number => 10 ** (1.5 * dM);

// Il livello sonoro in decibel: L = 10 · lg(I : I₀). Due sorgenti uguali
// insieme danno circa 3 dB in più, dieci sorgenti 10 dB in più.
export const decibel = (rapportoIntensita: number): number => pulito(10 * lg(rapportoIntensita));
export const decibelInsieme = (livello: number, quante: number): number => pulito(livello + 10 * lg(quante));

// Le magnitudini delle stelle: 5 magnitudini di differenza sono un fattore
// 100 di luminosità, e il numero più piccolo è la stella più luminosa.
export const rapportoLuminosita = (dm: number): number => 100 ** (dm / 5);
