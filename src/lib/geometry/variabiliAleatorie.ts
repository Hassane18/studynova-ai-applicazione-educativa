// Gli attrezzi dei capitoli « Variabili aleatorie » e « La distribuzione
// binomiale e altre distribuzioni » (liceo, terzo anno): una variabile
// aleatoria discreta come elenco di valori con le loro probabilità, la sua
// distribuzione ricavata da uno spazio campione, la funzione di ripartizione,
// il valore atteso, la varianza e la deviazione standard, i cambi di unità
// aX + b, la somma di due variabili indipendenti, i giochi e la roulette; poi
// le distribuzioni con un nome: binomiale, uniforme, geometrica,
// ipergeometrica e di Poisson, con i dati di Bortkiewicz sui calci di cavallo.
//
// Riusa le combinazioni, gli spazi campione e il dado simulato di
// probabilita.ts. Le varianze sono quelle « della popolazione », divise per n,
// come nella lezione di statistica del primo anno.
import { almenoUno, combinazioni, lanciDado, rigaTartaglia, spazioDueDadi, spazioMonete } from './probabilita';

// Una variabile aleatoria discreta: i valori in ordine crescente, ognuno con la
// sua probabilità.
export type Distribuzione = { valori: number[]; prob: number[] };

const EPS = 1e-9;

function probabilitaValida(p: number, cosa: string): void {
  if (!Number.isFinite(p) || p < -EPS || p > 1 + EPS) throw new Error(`${cosa} deve stare fra 0 e 1`);
}
function naturale(n: number, cosa: string): void {
  if (!Number.isInteger(n) || n < 0) throw new Error(`${cosa} deve essere un numero naturale`);
}

// Una distribuzione controllata: stessa lunghezza, probabilità fra 0 e 1 che
// sommano 1, valori diversi. I valori vengono messi in ordine; due valori
// uguali si fondono.
export function distribuzione(valori: number[], prob: number[]): Distribuzione {
  if (valori.length !== prob.length || valori.length === 0) throw new Error('servono tanti valori quante probabilità');
  prob.forEach((p, i) => probabilitaValida(p, `la probabilità del valore ${valori[i]}`));
  const somma = prob.reduce((s, p) => s + p, 0);
  if (Math.abs(somma - 1) > 1e-9) throw new Error(`le probabilità sommano ${somma}, non 1`);
  const mappa = new Map<number, number>();
  valori.forEach((v, i) => {
    if (!Number.isFinite(v)) throw new Error('un valore non è un numero');
    mappa.set(v, (mappa.get(v) ?? 0) + prob[i]);
  });
  const ordinati = [...mappa.keys()].sort((a, b) => a - b);
  return { valori: ordinati, prob: ordinati.map((v) => mappa.get(v) as number) };
}

// La distribuzione di X contata su uno spazio campione di esiti ugualmente
// probabili: per ogni valore, quanti esiti lo danno.
export type Conteggio = { valori: number[]; casi: number[]; totale: number };
export function contaEsiti<T>(omega: T[], X: (e: T) => number): Conteggio {
  if (omega.length === 0) throw new Error('lo spazio campione è vuoto');
  const mappa = new Map<number, number>();
  for (const e of omega) {
    const v = X(e);
    mappa.set(v, (mappa.get(v) ?? 0) + 1);
  }
  const valori = [...mappa.keys()].sort((a, b) => a - b);
  return { valori, casi: valori.map((v) => mappa.get(v) as number), totale: omega.length };
}
export const daConteggio = (c: Conteggio): Distribuzione => distribuzione(c.valori, c.casi.map((k) => k / c.totale));

// Due esempi che tornano in tutto il capitolo: la somma di due dadi e il
// numero di teste in n monete (1 = testa).
export const sommaDueDadi = (): Conteggio => contaEsiti(spazioDueDadi(), ([a, b]) => a + b);
export const testeInMonete = (n: number): Conteggio => contaEsiti(spazioMonete(n), (e) => e.reduce((s, x) => s + x, 0));

export function probabilitaDi(d: Distribuzione, x: number): number {
  const i = d.valori.indexOf(x);
  return i < 0 ? 0 : d.prob[i];
}

// La funzione di ripartizione: F(x) = P(X ≤ x), per ogni x reale.
export function ripartizione(d: Distribuzione, x: number): number {
  let s = 0;
  d.valori.forEach((v, i) => {
    if (v <= x + 1e-12) s += d.prob[i];
  });
  return Math.min(1, s);
}

// Il valore atteso: la media dei valori, ognuno pesato con la sua probabilità.
export const valoreAtteso = (d: Distribuzione): number => d.valori.reduce((s, v, i) => s + v * d.prob[i], 0);

// La varianza: il valore atteso del quadrato dello scarto dal valore atteso.
export function varianza(d: Distribuzione): number {
  const m = valoreAtteso(d);
  return d.valori.reduce((s, v, i) => s + (v - m) ** 2 * d.prob[i], 0);
}
export const deviazioneStandard = (d: Distribuzione): number => Math.sqrt(varianza(d));

// La moda: i valori più probabili (più di uno se sono alla pari).
export function moda(d: Distribuzione): number[] {
  const max = Math.max(...d.prob);
  return d.valori.filter((_, i) => Math.abs(d.prob[i] - max) < 1e-12);
}

// Y = aX + b: ogni valore cambia, le probabilità restano.
export function trasforma(d: Distribuzione, a: number, b: number): Distribuzione {
  if (a === 0) return distribuzione([b], [1]);
  return distribuzione(d.valori.map((v) => a * v + b), d.prob.slice());
}

// La somma di due variabili indipendenti: ogni coppia di valori, con il
// prodotto delle probabilità.
export function sommaIndipendenti(x: Distribuzione, y: Distribuzione): Distribuzione {
  const valori: number[] = [];
  const prob: number[] = [];
  x.valori.forEach((a, i) => y.valori.forEach((b, j) => {
    valori.push(a + b);
    prob.push(x.prob[i] * y.prob[j]);
  }));
  return distribuzione(valori, prob);
}

// Un gioco: si paga un costo e si vince uno dei premi con la sua probabilità.
// Il guadagno è premio − costo; il gioco è equo se il guadagno atteso è 0.
export function guadagno(premi: number[], prob: number[], costo: number): Distribuzione {
  return distribuzione(premi.map((v) => v - costo), prob);
}
export const equo = (d: Distribuzione): boolean => Math.abs(valoreAtteso(d)) < 1e-12;

// La roulette europea: 37 caselle (da 0 a 36). Puntando 1 franco su un numero
// pieno si vincono 35 franchi (e si riprende la posta) con probabilità 1/37;
// altrimenti si perde la posta.
export const ROULETTE = { caselle: 37, paga: 35 };
export function roulettePieno(caselle = ROULETTE.caselle, paga = ROULETTE.paga): Distribuzione {
  naturale(caselle, 'il numero di caselle');
  if (caselle < 2) throw new Error('servono almeno due caselle');
  return distribuzione([-1, paga], [(caselle - 1) / caselle, 1 / caselle]);
}

// ---------------------------------------------------------------------------
// La distribuzione binomiale: il numero di successi in n prove indipendenti,
// ognuna con la stessa probabilità p
// ---------------------------------------------------------------------------

export function binomiale(n: number, p: number, k: number): number {
  naturale(n, 'n');
  probabilitaValida(p, 'p');
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  return combinazioni(n, k) * p ** k * (1 - p) ** (n - k);
}
export function distribuzioneBinomiale(n: number, p: number): Distribuzione {
  const valori = Array.from({ length: n + 1 }, (_, k) => k);
  const prob = valori.map((k) => binomiale(n, p, k));
  // Gli errori di arrotondamento non devono far fallire il controllo della somma.
  const s = prob.reduce((a, b) => a + b, 0);
  return distribuzione(valori, prob.map((q) => q / s));
}
export const mediaBinomiale = (n: number, p: number): number => n * p;
export const varianzaBinomiale = (n: number, p: number): number => n * p * (1 - p);

// « Al massimo k » e « almeno k » successi.
export function alMassimo(n: number, p: number, k: number): number {
  let s = 0;
  for (let i = 0; i <= Math.min(k, n); i++) s += binomiale(n, p, i);
  return Math.min(1, s);
}
export const almeno = (n: number, p: number, k: number): number => (k <= 0 ? 1 : Math.max(0, 1 - alMassimo(n, p, k - 1)));

// I valori più probabili della binomiale: l'intero (o i due interi) vicino a (n + 1) · p.
export function modaBinomiale(n: number, p: number): number[] {
  const m = (n + 1) * p;
  if (Math.abs(m - Math.round(m)) < 1e-9 && m > 0 && m <= n) return [Math.round(m) - 1, Math.round(m)];
  return [Math.min(n, Math.floor(m))];
}

// La tavola di Galton: ogni pallina incontra « righe » chiodi e a ognuno va a
// destra o a sinistra con probabilità 1/2. In quante strade si arriva in ogni
// casella: la riga del triangolo di Tartaglia.
export const stradeGalton = (righe: number): number[] => rigaTartaglia(righe);

// ---------------------------------------------------------------------------
// Altre distribuzioni
// ---------------------------------------------------------------------------

// Uniforme sui numeri da 1 a n: ognuno con probabilità 1/n.
export function distribuzioneUniforme(n: number): Distribuzione {
  naturale(n, 'n');
  if (n < 1) throw new Error('serve almeno un valore');
  return distribuzione(Array.from({ length: n }, (_, i) => i + 1), new Array(n).fill(1 / n));
}
export const mediaUniforme = (n: number): number => (n + 1) / 2;
export const varianzaUniforme = (n: number): number => (n * n - 1) / 12;

// Geometrica: il numero della prova in cui arriva il primo successo (1, 2, 3, …).
export function geometrica(p: number, k: number): number {
  probabilitaValida(p, 'p');
  if (p === 0) throw new Error('con p = 0 il successo non arriva mai');
  if (!Number.isInteger(k) || k < 1) return 0;
  return (1 - p) ** (k - 1) * p;
}
export const mediaGeometrica = (p: number): number => 1 / p;
export const varianzaGeometrica = (p: number): number => (1 - p) / (p * p);
// Il primo successo arriva entro la prova k: è « almeno un successo in k prove ».
export const entroLaProva = (p: number, k: number): number => almenoUno(p, k);

// Ipergeometrica: k pezzi « buoni » estraendo n pezzi senza rimetterli da N, di
// cui K buoni.
export function ipergeometrica(N: number, K: number, n: number, k: number): number {
  naturale(N, 'N');
  naturale(K, 'K');
  naturale(n, 'n');
  if (K > N || n > N) throw new Error('non si possono avere più buoni, o estrarre più pezzi, di quanti ce ne sono');
  if (!Number.isInteger(k) || k < 0 || k > n || k > K || n - k > N - K) return 0;
  return (combinazioni(K, k) * combinazioni(N - K, n - k)) / combinazioni(N, n);
}
export function distribuzioneIpergeometrica(N: number, K: number, n: number): Distribuzione {
  const valori = Array.from({ length: n + 1 }, (_, k) => k).filter((k) => ipergeometrica(N, K, n, k) > 0);
  return distribuzione(valori, valori.map((k) => ipergeometrica(N, K, n, k)));
}
export const mediaIpergeometrica = (N: number, K: number, n: number): number => (n * K) / N;
export const varianzaIpergeometrica = (N: number, K: number, n: number): number =>
  N === 1 ? 0 : n * (K / N) * (1 - K / N) * ((N - n) / (N - 1));

// Poisson: il numero di eventi rari in un intervallo, con media λ.
export function poisson(lambda: number, k: number): number {
  if (!Number.isFinite(lambda) || lambda <= 0) throw new Error('λ deve essere positivo');
  if (!Number.isInteger(k) || k < 0) return 0;
  // λᵏ / k! un fattore alla volta, per non passare da numeri enormi.
  let t = Math.exp(-lambda);
  for (let i = 1; i <= k; i++) t *= lambda / i;
  return t;
}
// Quante volte ci si aspetta ogni valore 0, 1, …, kmax in « casi » osservazioni.
export const attesiPoisson = (casi: number, lambda: number, kmax: number): number[] =>
  Array.from({ length: kmax + 1 }, (_, k) => casi * poisson(lambda, k));

// Bortkiewicz, « Das Gesetz der kleinen Zahlen » (1898): i soldati morti per un
// calcio di cavallo in un anno, in un corpo d'armata prussiano. I 10 corpi
// usati da Fisher (1925) per 20 anni (1875–1894): 200 anni-corpo. Tabella
// originale nel file di Friendly (vonbort.sas), ricontata.
export const BORTKIEWICZ = { corpi: 10, anni: 20, osservati: [109, 65, 22, 3, 1] };
export const casiBortkiewicz = (): number => BORTKIEWICZ.osservati.reduce((s, x) => s + x, 0);
export const mortiBortkiewicz = (): number => BORTKIEWICZ.osservati.reduce((s, x, k) => s + k * x, 0);
export const mediaBortkiewicz = (): number => mortiBortkiewicz() / casiBortkiewicz();

// ---------------------------------------------------------------------------
// Dalla statistica alla probabilità: un dado simulato
// ---------------------------------------------------------------------------

// Le frequenze relative dei valori scelti in una lista di esiti.
export function frequenzeRelative(esiti: number[], valori: number[]): number[] {
  if (esiti.length === 0) throw new Error('non ci sono esiti');
  return valori.map((v) => esiti.filter((e) => e === v).length / esiti.length);
}
export const mediaEsiti = (esiti: number[]): number => esiti.reduce((s, e) => s + e, 0) / esiti.length;
export const facceDado = (n: number, seme: number): number[] => frequenzeRelative(lanciDado(n, seme), [1, 2, 3, 4, 5, 6]);
