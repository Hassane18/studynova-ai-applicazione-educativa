// Gli attrezzi del capitolo « Statistica descrittiva » (liceo, 1º anno):
// gli scarti dalla media, la varianza e la deviazione standard (della
// popolazione, divisa per n, e del campione, divisa per n − 1), le stesse
// misure calcolate da una tabella di frequenze, e che cosa succede agli
// indici quando tutti i dati si spostano o si allungano.
//
// Media e mediana sono quelle delle medie (statistica.ts): qui non si
// riscrivono. Se i dati non hanno senso (nessun dato, frequenze negative o non
// intere, una tabella con le colonne di lunghezza diversa) l'attrezzo si
// rifiuta di calcolare.
import { media, mediana, somma } from './statistica';

// ---------------------------------------------------------------------------
// Scarti, varianza, deviazione standard
// ---------------------------------------------------------------------------

// Lo scarto di un dato è quanto dista dalla media, con il segno: negativo
// sotto la media, positivo sopra. La loro somma è sempre zero.
export function scarti(valori: number[]): number[] {
  const m = media(valori);
  return valori.map((v) => v - m);
}

// La varianza della popolazione: la media dei quadrati degli scarti
// (si divide per n, il numero dei dati).
export function varianza(valori: number[]): number {
  return somma(scarti(valori).map((s) => s * s)) / valori.length;
}

// La deviazione standard (scarto quadratico medio): la radice della varianza.
// Si misura nella stessa unità dei dati.
export function deviazioneStandard(valori: number[]): number {
  return Math.sqrt(varianza(valori));
}

// La varianza del campione: la stessa somma divisa per n − 1. Serve quando i
// dati sono un campione di una popolazione più grande; con un dato solo non
// esiste.
export function varianzaCampione(valori: number[]): number {
  if (valori.length < 2) throw new Error('la varianza del campione vuole almeno due dati');
  return somma(scarti(valori).map((s) => s * s)) / (valori.length - 1);
}

// La scorciatoia: media dei quadrati meno il quadrato della media. Dà la
// stessa varianza della popolazione per un'altra strada.
export function varianzaScorciatoia(valori: number[]): number {
  const m = media(valori);
  return media(valori.map((v) => v * v)) - m * m;
}

// ---------------------------------------------------------------------------
// Tabelle di frequenze
// ---------------------------------------------------------------------------

// I dati di una tabella « valore | frequenza » scritti uno per uno: 0 con
// frequenza 2 diventa 0, 0. Le frequenze sono conteggi: interi e non negativi.
export function espandi(x: number[], f: number[]): number[] {
  if (x.length !== f.length || !x.length) throw new Error('ogni valore vuole la sua frequenza');
  if (f.some((k) => !Number.isInteger(k) || k < 0)) throw new Error('una frequenza è un numero intero non negativo');
  if (new Set(x).size !== x.length) throw new Error('un valore compare due volte nella tabella');
  const out: number[] = [];
  x.forEach((v, i) => { for (let k = 0; k < f[i]; k++) out.push(v); });
  if (!out.length) throw new Error('la tabella non contiene dati');
  return out;
}

// La media dalla tabella: Σ x · f diviso Σ f (il numero dei dati).
export function mediaFrequenze(x: number[], f: number[]): number {
  const n = espandi(x, f).length;
  return somma(x.map((v, i) => v * f[i])) / n;
}

// La varianza dalla tabella: Σ (x − media)² · f diviso Σ f.
export function varianzaFrequenze(x: number[], f: number[]): number {
  const n = espandi(x, f).length;
  const m = mediaFrequenze(x, f);
  return somma(x.map((v, i) => (v - m) * (v - m) * f[i])) / n;
}

// La mediana dalla tabella: quella dei dati scritti uno per uno.
export function medianaFrequenze(x: number[], f: number[]): number {
  return mediana(espandi(x, f));
}

// ---------------------------------------------------------------------------
// Spostare e allungare i dati
// ---------------------------------------------------------------------------

// Ogni dato diventa a · dato + b (per esempio un aumento di b franchi a tutti,
// o un cambio di unità con a). La media diventa a · media + b; la deviazione
// standard diventa |a| · deviazione: lo spostamento b non la cambia.
export function trasforma(valori: number[], a: number, b: number): number[] {
  return valori.map((v) => a * v + b);
}
