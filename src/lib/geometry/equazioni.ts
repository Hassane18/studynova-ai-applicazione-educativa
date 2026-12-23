// Gli attrezzi per le equazioni, le disequazioni e i problemi.
//
// La bilancia con i pesi è il cuore di questo modulo. I pesi portano il loro
// VALORE, non solo un'etichetta: la bilancia somma i due piatti e si inclina
// da sola. Così una figura che mostra in equilibrio un'equazione sbagliata
// non è esprimibile: se i conti non tornano, la bilancia pende.
import { type Prim, type Punto, type Tinta } from './figure';
import { bilancia, mcd, piattiBilancia } from './numeri';

const P = (x: number, y: number): Punto => ({ x, y });

// ---------------------------------------------------------------------------
// La bilancia con i pesi
// ---------------------------------------------------------------------------

export type Peso = {
  // Quello che c'è scritto sul peso: « x », « 5 », « 17 ».
  testo: string;
  // Quanto pesa davvero, con l'incognita già sostituita dalla soluzione.
  valore: number;
  // I pesi che contengono l'incognita hanno un altro colore.
  incognita?: boolean;
};

export function sommaPesi(pesi: Peso[]): number {
  return pesi.reduce((s, p) => s + p.valore, 0);
}

export function inEquilibrio(sinistra: Peso[], destra: Peso[]): boolean {
  return Math.abs(sommaPesi(sinistra) - sommaPesi(destra)) < 1e-9;
}

export type OpzBilanciaPesi = {
  // Mezza larghezza di un piatto.
  piatto?: number;
  // Lunghezza della corda che regge il piatto.
  corda?: number;
  // Larghezza e altezza di un peso.
  lato?: number;
  alto?: number;
};

export function bilanciaPesi(
  cx: number, cy: number, larghezza: number,
  sinistra: Peso[], destra: Peso[],
  op: OpzBilanciaPesi = {},
): Prim[] {
  const piatto = op.piatto ?? 26;
  const corda = op.corda ?? 32;
  const lato = op.lato ?? 16;
  const alto = op.alto ?? 18;
  const tS = sommaPesi(sinistra);
  const tD = sommaPesi(destra);
  const out: Prim[] = [...bilancia(cx, cy, larghezza, tS, tD, { piatto, corda })];
  const { sx, dx } = piattiBilancia(cx, cy, larghezza, tS, tD, { corda });
  const posa = (pesi: Peso[], c: Punto) => {
    // I pesi stanno in fila, centrati sul piatto. Se sono troppi per il
    // piatto, la figura è sbagliata: meglio fermarsi che farli cadere fuori.
    const larghi = pesi.map((p) => Math.max(lato, p.testo.length * 7 + 6));
    const totale = larghi.reduce((s, w) => s + w, 0) + (pesi.length - 1) * 2;
    if (totale > piatto * 2 + 2) {
      throw new Error(`i pesi ${pesi.map((p) => p.testo).join(', ')} non stanno su un piatto largo ${piatto * 2}`);
    }
    let x = c.x - totale / 2;
    pesi.forEach((p, i) => {
      const w = larghi[i];
      const tinta: Tinta = p.incognita ? 'blu' : 'ocra';
      out.push({
        t: 'poly',
        punti: [P(x + 2, c.y - alto), P(x + w - 2, c.y - alto), P(x + w, c.y), P(x, c.y)],
        riempi: p.incognita ? 'pieno' : 'pienoOcra', bordo: tinta, spessore: 1.6, chiusa: true,
      });
      out.push({ t: 'testo', p: P(x + w / 2, c.y - alto / 2), testo: p.testo, corpo: 11, peso: 'forte', tinta, ancora: 'mezzo' });
      x += w + 2;
    });
  };
  posa(sinistra, sx);
  posa(destra, dx);
  return out;
}

// ---------------------------------------------------------------------------
// Le equazioni a · x = b
// ---------------------------------------------------------------------------

export type EsitoLineare =
  | { tipo: 'determinata'; x: number }
  | { tipo: 'impossibile' }
  | { tipo: 'indeterminata' };

// Ogni equazione di primo grado si riduce a a · x = b. Il suo destino dipende
// solo da a e da b: una soluzione, nessuna, o tutte.
export function classificaLineare(a: number, b: number): EsitoLineare {
  if (Math.abs(a) > 1e-12) return { tipo: 'determinata', x: b / a };
  if (Math.abs(b) > 1e-12) return { tipo: 'impossibile' };
  return { tipo: 'indeterminata' };
}

// ---------------------------------------------------------------------------
// Multipli e minimo comune multiplo
// ---------------------------------------------------------------------------

export function mcm(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a <= 0 || b <= 0) {
    throw new Error('il minimo comune multiplo si cerca fra interi positivi');
  }
  return (a * b) / mcd(a, b);
}

// I multipli di a fino a un certo limite, zero escluso.
export function multipli(a: number, fino: number): number[] {
  if (a <= 0) throw new Error('il passo dei multipli deve essere positivo');
  const out: number[] = [];
  for (let m = a; m <= fino + 1e-9; m += a) out.push(m);
  return out;
}

// ---------------------------------------------------------------------------
// Equazioni scritte e risolte dai loro numeri
// ---------------------------------------------------------------------------

// Un'equazione a · x + b = c, scritta come la scrive la scuola: « 2x − 3 = 11 ».
// Il segno meno è quello vero (−), non il trattino.
export function scriviLineare(a: number, b: number, c: number): string {
  const segno = (v: number) => String(Math.abs(v)).replace('.', ',');
  const coeff = a === 1 ? 'x' : a === -1 ? '−x' : `${String(a).replace('-', '−').replace('.', ',')}x`;
  const resto = b === 0 ? '' : b > 0 ? ` + ${segno(b)}` : ` − ${segno(b)}`;
  return `${coeff}${resto} = ${String(c).replace('-', '−').replace('.', ',')}`;
}

// La soluzione di a · x + b = c. Si rifiuta quando l'equazione non ne ha una
// sola: chi la chiama si aspetta un numero, e un numero inventato è peggio di
// un errore.
export function risolviLineare(a: number, b: number, c: number): number {
  const esito = classificaLineare(a, c - b);
  if (esito.tipo !== 'determinata') throw new Error(`l equazione ${scriviLineare(a, b, c)} è ${esito.tipo}`);
  return esito.x;
}
