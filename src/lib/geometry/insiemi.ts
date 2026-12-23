// Gli attrezzi del capitolo « Insiemi e logica » (liceo, 1º anno): gli insiemi
// finiti e le loro operazioni, i conteggi con i diagrammi di Venn, i
// connettivi logici e le tavole di verità.
//
// Le figure prendono da qui ogni elemento e ogni numero: un elemento scritto
// nella regione sbagliata di un diagramma, o un « V » dove la tavola dice
// « F », non è nemmeno esprimibile. I test rifanno gli stessi conti per
// un'altra strada (contando, provando tutti i casi).

export type Elemento = number | string;
export type Insieme = Elemento[];

// Un insieme non ha doppioni e non ha ordine: lo si tiene ordinato, numeri
// prima delle parole, così due scritture dello stesso insieme coincidono.
export function insieme(...elementi: Elemento[]): Insieme {
  const unici = [...new Set(elementi)];
  return unici.sort((a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'number') return -1;
    if (typeof b === 'number') return 1;
    return a < b ? -1 : a > b ? 1 : 0;
  });
}

export const appartiene = (x: Elemento, A: Insieme): boolean => A.includes(x);
export const cardinalita = (A: Insieme): number => insieme(...A).length;

// A ⊆ B: ogni elemento di A sta anche in B.
export const sottoinsieme = (A: Insieme, B: Insieme): boolean => A.every((x) => B.includes(x));
// A ⊂ B: sottoinsieme, ma non uguale (in B c'è almeno un elemento in più).
export const sottoinsiemeProprio = (A: Insieme, B: Insieme): boolean => sottoinsieme(A, B) && !sottoinsieme(B, A);
export const uguali = (A: Insieme, B: Insieme): boolean => sottoinsieme(A, B) && sottoinsieme(B, A);

export const unione = (A: Insieme, B: Insieme): Insieme => insieme(...A, ...B);
export const intersezione = (A: Insieme, B: Insieme): Insieme => insieme(...A.filter((x) => B.includes(x)));
export const differenza = (A: Insieme, B: Insieme): Insieme => insieme(...A.filter((x) => !B.includes(x)));
// Il complementare di A rispetto all'insieme universo U (A deve stare in U).
export function complementare(A: Insieme, U: Insieme): Insieme {
  if (!sottoinsieme(A, U)) throw new Error('A non sta nell’universo');
  return differenza(U, A);
}

// Tutti i sottoinsiemi di A: sono 2^n, perché ogni elemento può esserci o no.
export function sottoinsiemi(A: Insieme): Insieme[] {
  const a = insieme(...A);
  const out: Insieme[] = [];
  for (let m = 0; m < 2 ** a.length; m++) out.push(a.filter((_, i) => (m >> i) & 1));
  return out;
}

// Le quattro regioni di un diagramma di Venn con due insiemi dentro U.
export type Regioni = { soloA: Insieme; entrambi: Insieme; soloB: Insieme; fuori: Insieme };
export function regioniVenn(A: Insieme, B: Insieme, U: Insieme): Regioni {
  if (!sottoinsieme(A, U) || !sottoinsieme(B, U)) throw new Error('A e B devono stare in U');
  return {
    soloA: differenza(A, B),
    entrambi: intersezione(A, B),
    soloB: differenza(B, A),
    fuori: differenza(U, unione(A, B)),
  };
}

// I problemi con i conteggi: quanti in tutto (n), quanti in A, quanti in B,
// quanti in entrambi. Restituisce quante persone stanno in ogni regione e
// rifiuta i dati impossibili (una regione con un numero negativo).
export type Conteggi = { soloA: number; entrambi: number; soloB: number; fuori: number };
export function contaRegioni(n: number, nA: number, nB: number, nAB: number): Conteggi {
  const r = { soloA: nA - nAB, entrambi: nAB, soloB: nB - nAB, fuori: n - (nA + nB - nAB) };
  if (Object.values(r).some((v) => v < 0 || !Number.isInteger(v))) throw new Error('dati impossibili');
  return r;
}

// |A ∪ B| = |A| + |B| − |A ∩ B|: chi sta in entrambi sarebbe contato due volte.
export const contaUnione = (nA: number, nB: number, nAB: number): number => nA + nB - nAB;
// La formula girata: chi sta in entrambi, conoscendo il totale e quelli fuori.
export function contaEntrambi(n: number, nA: number, nB: number, fuori: number): number {
  const v = nA + nB - (n - fuori);
  contaRegioni(n, nA, nB, v); // controlla che i dati siano possibili
  return v;
}

// ---------------------------------------------------------------------------
// Logica
// ---------------------------------------------------------------------------

export const non = (p: boolean): boolean => !p;
export const e = (p: boolean, q: boolean): boolean => p && q;
export const o = (p: boolean, q: boolean): boolean => p || q;
// « Se p allora q » è falsa solo quando p è vera e q è falsa.
export const implica = (p: boolean, q: boolean): boolean => !p || q;
export const equivale = (p: boolean, q: boolean): boolean => p === q;

// Le righe di una tavola di verità con due proposizioni, nell'ordine dei libri:
// VV, VF, FV, FF.
export const RIGHE: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
export function tavola(f: (p: boolean, q: boolean) => boolean): boolean[] {
  return RIGHE.map(([p, q]) => f(p, q));
}

// Due formule sono equivalenti se hanno la stessa tavola.
export const equivalenti = (f: (p: boolean, q: boolean) => boolean, g: (p: boolean, q: boolean) => boolean): boolean =>
  tavola(f).every((v, i) => v === tavola(g)[i]);

// « Per ogni x di A vale P » e « esiste un x di A per cui vale P ».
export const perOgni = (A: Insieme, P: (x: Elemento) => boolean): boolean => A.every(P);
export const esiste = (A: Insieme, P: (x: Elemento) => boolean): boolean => A.some(P);
