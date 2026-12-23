// Gli attrezzi dei capitoli « Calcolo combinatorio » e « Probabilità » (liceo,
// secondo anno): contare senza elencare (principio di moltiplicazione,
// fattoriale, permutazioni anche con elementi ripetuti, disposizioni semplici e
// con ripetizione, combinazioni, triangolo di Tartaglia, sviluppo del binomio,
// percorsi su un reticolo), elencare davvero quando serve un disegno, e poi la
// probabilità: spazio campione, Laplace, evento contrario, unione, prove
// ripetute, probabilità condizionata, indipendenza, estrazioni senza
// reimmissione, il lotto svizzero e un generatore di numeri casuali con seme,
// così che la « simulazione » del disegno sia sempre la stessa.
//
// Tutti i conteggi restano numeri interi esatti: un conto che uscirebbe dagli
// interi sicuri di JavaScript (oltre 2^53) viene rifiutato, non arrotondato.
import { frazione, probabilita } from './statistica';

// ---------------------------------------------------------------------------
// Controlli
// ---------------------------------------------------------------------------

function naturale(n: number, cosa: string): void {
  if (!Number.isInteger(n) || n < 0) throw new Error(`${cosa} deve essere un numero naturale, non ${n}`);
}

function sicuro(n: number, cosa: string): number {
  if (!Number.isSafeInteger(n)) throw new Error(`${cosa} è troppo grande per un conto esatto`);
  return n;
}

function traZeroEUno(p: number, cosa: string): void {
  if (!(p >= -1e-12 && p <= 1 + 1e-12)) throw new Error(`${cosa} è una probabilità: sta fra 0 e 1, non ${p}`);
}

// ---------------------------------------------------------------------------
// Contare
// ---------------------------------------------------------------------------

// Il principio di moltiplicazione: scelte fatte una dopo l'altra, ognuna con
// un certo numero di possibilità, si moltiplicano.
export function principioMoltiplicazione(scelte: number[]): number {
  if (scelte.length === 0) throw new Error('senza scelte non c\'è niente da contare');
  let p = 1;
  for (const s of scelte) {
    naturale(s, 'il numero di possibilità');
    p = sicuro(p * s, 'il prodotto');
  }
  return p;
}

// n! = n · (n − 1) · … · 1, e 0! = 1.
export function fattoriale(n: number): number {
  naturale(n, 'n');
  let f = 1;
  for (let i = 2; i <= n; i++) f = sicuro(f * i, `${n}!`);
  return f;
}

// I modi di mettere in fila n oggetti tutti diversi.
export const permutazioni = (n: number): number => fattoriale(n);

// Disposizioni semplici: k oggetti in fila scelti fra n, senza ripetere.
// n · (n − 1) · … · (n − k + 1), k fattori.
export function disposizioni(n: number, k: number): number {
  naturale(n, 'n');
  naturale(k, 'k');
  if (k > n) throw new Error('non si possono mettere in fila più oggetti di quanti ce ne sono');
  let d = 1;
  for (let i = 0; i < k; i++) d = sicuro(d * (n - i), 'la disposizione');
  return d;
}

// Disposizioni con ripetizione: k posti, n possibilità per ognuno.
export function disposizioniConRipetizione(n: number, k: number): number {
  naturale(n, 'n');
  naturale(k, 'k');
  let d = 1;
  for (let i = 0; i < k; i++) d = sicuro(d * n, 'la disposizione con ripetizione');
  return d;
}

// Combinazioni: k oggetti scelti fra n quando l'ordine non conta. Il prodotto
// si fa un fattore alla volta e ogni passo resta intero: dopo i passi il
// risultato è C(n − k + i, i), che è intero.
export function combinazioni(n: number, k: number): number {
  naturale(n, 'n');
  naturale(k, 'k');
  if (k > n) return 0;
  const kk = Math.min(k, n - k);
  let c = 1;
  for (let i = 1; i <= kk; i++) c = sicuro((c * (n - kk + i)) / i, 'il coefficiente binomiale');
  return c;
}

// Permutazioni con elementi ripetuti: gruppi di oggetti uguali fra loro.
// (g₁ + g₂ + …)! : (g₁! · g₂! · …), calcolato come prodotto di combinazioni
// per restare sempre negli interi.
export function permutazioniConRipetizione(gruppi: number[]): number {
  let rimasti = 0;
  for (const g of gruppi) {
    naturale(g, 'la grandezza di un gruppo');
    rimasti += g;
  }
  let p = 1;
  for (const g of gruppi) {
    p = sicuro(p * combinazioni(rimasti, g), 'la permutazione con ripetizione');
    rimasti -= g;
  }
  return p;
}

// Quante volte compare ogni lettera di una parola (maiuscole e minuscole uguali).
export function contaLettere(parola: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of parola.toUpperCase()) {
    if (c === ' ') continue;
    m.set(c, (m.get(c) ?? 0) + 1);
  }
  return m;
}

// Gli anagrammi di una parola, anche senza senso: ANNA ne ha 4! : (2! · 2!) = 6.
export function anagrammi(parola: string): number {
  return permutazioniConRipetizione([...contaLettere(parola).values()]);
}

// I percorsi più corti su un reticolo: « destra » passi verso destra e « su »
// passi verso l'alto, in qualsiasi ordine.
export function percorsiReticolo(destra: number, su: number): number {
  return combinazioni(destra + su, su);
}

// ---------------------------------------------------------------------------
// Il triangolo di Tartaglia e il binomio
// ---------------------------------------------------------------------------

// La riga n del triangolo, costruita sommando: ogni numero è la somma dei due
// che ha sopra. Non usa le combinazioni, così i test possono confrontare le
// due strade.
export function rigaTartaglia(n: number): number[] {
  naturale(n, 'il numero della riga');
  let riga = [1];
  for (let r = 1; r <= n; r++) {
    const nuova = [1];
    for (let k = 1; k < r; k++) nuova.push(sicuro(riga[k - 1] + riga[k], 'un numero del triangolo'));
    nuova.push(1);
    riga = nuova;
  }
  return riga;
}

export function triangoloTartaglia(righe: number): number[][] {
  naturale(righe, 'il numero di righe');
  return Array.from({ length: righe }, (_, n) => rigaTartaglia(n));
}

// (a + b)ⁿ: i coefficienti dei termini a^(n−k) · b^k, per k da 0 a n.
export function coefficientiBinomio(n: number): number[] {
  return rigaTartaglia(n);
}

// Il valore di (a + b)ⁿ ricostruito termine per termine: serve per controllare
// lo sviluppo con dei numeri.
export function sviluppoBinomio(a: number, b: number, n: number): number {
  return coefficientiBinomio(n).reduce((s, c, k) => s + c * a ** (n - k) * b ** k, 0);
}

// ---------------------------------------------------------------------------
// Elencare davvero (per i disegni)
// ---------------------------------------------------------------------------

// Tutte le file di k oggetti scelti fra quelli dati, senza ripetere, nell'ordine
// in cui li scriverebbe uno studente: prima tutte quelle che cominciano con il
// primo oggetto, poi con il secondo, …
export function elencaDisposizioni<T>(oggetti: T[], k: number): T[][] {
  naturale(k, 'k');
  if (k > oggetti.length) return [];
  if (k === 0) return [[]];
  const out: T[][] = [];
  oggetti.forEach((o, i) => {
    const resto = oggetti.filter((_, j) => j !== i);
    for (const coda of elencaDisposizioni(resto, k - 1)) out.push([o, ...coda]);
  });
  return out;
}

export function elencaPermutazioni<T>(oggetti: T[]): T[][] {
  return elencaDisposizioni(oggetti, oggetti.length);
}

// I gruppi di k oggetti senza ordine: ogni gruppo una volta sola, con gli
// oggetti nell'ordine in cui erano dati.
export function elencaCombinazioni<T>(oggetti: T[], k: number): T[][] {
  naturale(k, 'k');
  if (k === 0) return [[]];
  if (k > oggetti.length) return [];
  const out: T[][] = [];
  oggetti.forEach((o, i) => {
    for (const coda of elencaCombinazioni(oggetti.slice(i + 1), k - 1)) out.push([o, ...coda]);
  });
  return out;
}

// Gli anagrammi diversi di una parola, in ordine alfabetico.
export function elencaAnagrammi(parola: string): string[] {
  const tutte = elencaPermutazioni([...parola.toUpperCase()]).map((p) => p.join(''));
  return [...new Set(tutte)].sort();
}

// Le parole di n lettere fatte solo di « a » e « b »: le foglie dell'albero
// delle scelte di (a + b)ⁿ, in ordine alfabetico.
export function paroleAB(n: number): string[] {
  naturale(n, 'n');
  let parole = [''];
  for (let i = 0; i < n; i++) parole = parole.flatMap((p) => [p + 'a', p + 'b']);
  return parole;
}

// ---------------------------------------------------------------------------
// Probabilità
// ---------------------------------------------------------------------------

// Lo spazio campione di due dadi: le 36 coppie (primo, secondo).
export function spazioDueDadi(): [number, number][] {
  const out: [number, number][] = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) out.push([a, b]);
  return out;
}

// Lo spazio campione di n monete: 1 = testa, 0 = croce, nell'ordine dei lanci.
export function spazioMonete(n: number): number[][] {
  naturale(n, 'n');
  let esiti: number[][] = [[]];
  for (let i = 0; i < n; i++) esiti = esiti.flatMap((e) => [[...e, 1], [...e, 0]]);
  return esiti;
}

// La probabilità di Laplace: casi favorevoli su casi possibili, quando tutti
// gli esiti sono ugualmente probabili.
export function laplace<T>(omega: T[], evento: (e: T) => boolean): number {
  return probabilita(omega.filter(evento).length, omega.length);
}

// La stessa probabilità scritta come frazione ridotta, per le scritte.
export function laplaceFrazione<T>(omega: T[], evento: (e: T) => boolean): string {
  return frazione(omega.filter(evento).length, omega.length);
}

export function contrario(p: number): number {
  traZeroEUno(p, 'p');
  return 1 - p;
}

// P(A ∪ B) = P(A) + P(B) − P(A ∩ B).
export function unione(pA: number, pB: number, pAeB: number): number {
  for (const [p, c] of [[pA, 'P(A)'], [pB, 'P(B)'], [pAeB, 'P(A ∩ B)']] as [number, string][]) traZeroEUno(p, c);
  if (pAeB > Math.min(pA, pB) + 1e-12) throw new Error('A ∩ B non può essere più probabile di A o di B');
  const u = pA + pB - pAeB;
  traZeroEUno(u, 'P(A ∪ B)');
  return u;
}

// Almeno un successo in n prove indipendenti, ognuna con probabilità p:
// conviene passare dal contrario, « nessun successo ».
export function almenoUno(p: number, n: number): number {
  traZeroEUno(p, 'p');
  naturale(n, 'n');
  return 1 - (1 - p) ** n;
}

// P(A | B) = P(A ∩ B) : P(B).
export function condizionata(pAeB: number, pB: number): number {
  traZeroEUno(pAeB, 'P(A ∩ B)');
  traZeroEUno(pB, 'P(B)');
  if (pB === 0) throw new Error('non si può sapere niente sapendo che è successo un evento impossibile');
  if (pAeB > pB + 1e-12) throw new Error('A ∩ B non può essere più probabile di B');
  return pAeB / pB;
}

// Due eventi sono indipendenti quando P(A ∩ B) = P(A) · P(B).
export function indipendenti(pA: number, pB: number, pAeB: number): boolean {
  return Math.abs(pAeB - pA * pB) < 1e-12;
}

// Una tabella a doppia entrata: righe A e non A, colonne B e non B.
export type Tabella2x2 = { aB: number; aNonB: number; nonAB: number; nonANonB: number };
export function totaliTabella(t: Tabella2x2): { a: number; nonA: number; b: number; nonB: number; n: number } {
  for (const v of Object.values(t)) naturale(v, 'una casella');
  const a = t.aB + t.aNonB;
  const nonA = t.nonAB + t.nonANonB;
  const b = t.aB + t.nonAB;
  const nonB = t.aNonB + t.nonANonB;
  return { a, nonA, b, nonB, n: a + nonA };
}

// Estrarre k palline tutte di un colore da un'urna, senza rimetterle dentro:
// buone · (buone − 1) · … : (totale · (totale − 1) · …).
export function tuttiSenzaReimmissione(buone: number, totale: number, k: number): number {
  naturale(buone, 'le palline buone');
  naturale(totale, 'le palline');
  if (buone > totale) throw new Error('le palline buone sono al massimo tutte');
  return disposizioni(buone, k) / disposizioni(totale, k);
}

// Il lotto: esattamente « giusti » numeri indovinati su « estratti » estratti
// fra « numeri » (la distribuzione ipergeometrica).
export function lotto(giusti: number, numeri = 42, estratti = 6): number {
  naturale(giusti, 'i numeri giusti');
  if (giusti > estratti) return 0;
  return (combinazioni(estratti, giusti) * combinazioni(numeri - estratti, estratti - giusti)) / combinazioni(numeri, estratti);
}

// I biglietti diversi dello Swiss Lotto: 6 numeri su 42, poi 1 numero
// fortunato su 6 (Swisslos). Il jackpot vuole tutti e sette giusti.
export const SWISS_LOTTO = { numeri: 42, estratti: 6, fortunati: 6 };
export function bigliettiSwissLotto(): number {
  return combinazioni(SWISS_LOTTO.numeri, SWISS_LOTTO.estratti) * SWISS_LOTTO.fortunati;
}

// ---------------------------------------------------------------------------
// Il caso con il seme: sempre la stessa « simulazione »
// ---------------------------------------------------------------------------

// Un generatore di numeri casuali con seme (mulberry32): dà numeri fra 0 e 1,
// sempre gli stessi per lo stesso seme. Non serve per giocare: serve perché il
// disegno della legge dei grandi numeri sia ogni volta identico e controllabile.
export function generatore(seme: number): () => number {
  let s = seme >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lanciDado(n: number, seme: number): number[] {
  naturale(n, 'il numero di lanci');
  const g = generatore(seme);
  return Array.from({ length: n }, () => 1 + Math.floor(g() * 6));
}

// La frequenza relativa di un valore dopo ogni lancio: elemento i = dopo i + 1 lanci.
export function frequenzaCumulata(esiti: number[], valore: number): number[] {
  let visti = 0;
  return esiti.map((e, i) => {
    if (e === valore) visti++;
    return visti / (i + 1);
  });
}
