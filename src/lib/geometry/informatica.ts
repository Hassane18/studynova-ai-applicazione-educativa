// Gli attrezzi dell'informatica.
//
// In informatica un disegno sbagliato insegna un errore che poi si ripete:
// una cifra binaria che vale 2, un resto della divisione per due che vale 3,
// un rombo da cui esce una freccia sola. Questi attrezzi prendono i numeri e
// le regole e calcolano da sé cifre, resti, pesi e tempi; si rifiutano di
// disegnare ciò che non può esistere.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const arrotonda = (v: number): number => Math.round(v * 100) / 100;

// ---------------------------------------------------------------------------
// Numeri binari
// ---------------------------------------------------------------------------

// Un intero scritto in binario; con « cifre » si mettono gli zeri davanti.
export function binario(n: number, cifre = 0): string {
  if (!Number.isInteger(n) || n < 0) throw new Error('in binario si scrivono gli interi da 0 in su');
  const s = n.toString(2);
  if (cifre > 0 && s.length > cifre) throw new Error(`${n} non sta in ${cifre} bit`);
  return cifre > 0 ? s.padStart(cifre, '0') : s;
}

// Il valore decimale di una scritta binaria.
export function decimale(bin: string): number {
  if (!/^[01]+$/.test(bin)) throw new Error('un numero binario ha soltanto le cifre 0 e 1');
  let v = 0;
  for (const c of bin) v = v * 2 + (c === '1' ? 1 : 0);
  return v;
}

// Quanto vale ogni posizione, da sinistra a destra: con 7 cifre 64, 32, … 1.
export function pesi(cifre: number): number[] {
  if (!Number.isInteger(cifre) || cifre < 1) throw new Error('serve almeno una cifra');
  return Array.from({ length: cifre }, (_, i) => 2 ** (cifre - 1 - i));
}

// Le divisioni successive per 2: a ogni passo il quoziente e il resto.
export type Divisione = { dividendo: number; quoziente: number; resto: 0 | 1 };
export function divisioniSuccessive(n: number): Divisione[] {
  if (!Number.isInteger(n) || n < 1) throw new Error('si divide per 2 un intero positivo');
  const passi: Divisione[] = [];
  for (let d = n; d > 0; d = Math.floor(d / 2)) passi.push({ dividendo: d, quoziente: Math.floor(d / 2), resto: (d % 2) as 0 | 1 });
  return passi;
}

// Quante combinazioni diverse danno « bit » cifre binarie.
export function combinazioni(bit: number): number {
  if (!Number.isInteger(bit) || bit < 0) throw new Error('i bit si contano con gli interi');
  return 2 ** bit;
}

// Il numero ASCII di un carattere: da 0 a 127, oltre non è ASCII.
export function codiceAscii(c: string): number {
  if ([...c].length !== 1) throw new Error('un codice per un carattere solo');
  const n = c.codePointAt(0) as number;
  if (n > 127) throw new Error(`« ${c} » non è un carattere ASCII`);
  return n;
}

// Quanti secondi servono a provare tutte le password lunghe « lunghezza »,
// fatte con « simboli » caratteri diversi, a « alSecondo » tentativi al secondo.
export function secondiPerProvarle(lunghezza: number, simboli: number, alSecondo: number): number {
  if (!Number.isInteger(lunghezza) || lunghezza < 1 || !(simboli > 1) || !(alSecondo > 0)) throw new Error('lunghezza, simboli e velocità devono essere positivi');
  return simboli ** lunghezza / alSecondo;
}

// Il massimo di una lista, con il registro dei confronti del diagramma di
// flusso: si parte dal primo numero e si confronta ciascuno dei successivi.
export type Confronto = { numero: number; prima: number; piuGrande: boolean; dopo: number };
export function massimoPassoPasso(numeri: number[]): { confronti: Confronto[]; massimo: number } {
  if (numeri.length === 0) throw new Error('il massimo di una lista vuota non esiste');
  let massimo = numeri[0];
  const confronti: Confronto[] = [];
  for (const n of numeri.slice(1)) {
    const piuGrande = n > massimo;
    const prima = massimo;
    if (piuGrande) massimo = n;
    confronti.push({ numero: n, prima, piuGrande, dopo: massimo });
  }
  return { confronti, massimo };
}

// Quante volte gira un ciclo che parte da « da », aggiunge 1 a ogni giro e
// continua finché la condizione è vera. Il ciclo viene eseguito davvero: il
// numero di giri non si indovina, si conta. Un ciclo che non finisce viene
// fermato e rifiutato.
export function contaGiri(da: number, condizione: (i: number) => boolean, limite = 10000): number {
  let giri = 0;
  for (let i = da; condizione(i); i++) {
    giri++;
    if (giri > limite) throw new Error('questo ciclo non finisce mai');
  }
  return giri;
}

// ---------------------------------------------------------------------------
// Le forme dei diagrammi di flusso, con la scritta al centro
// ---------------------------------------------------------------------------

// « vuoto » toglie il riempimento: la forma resta solo un contorno.
export type OpForma = {
  chiave?: string; testo?: string; riempi?: Tinta; bordo?: Tinta; corpo?: number; tinta?: Tinta;
  peso?: 'forte' | 'normale'; spessore?: number; tratteggio?: boolean; vuoto?: boolean;
};
export type Forma = 'ovale' | 'parallelogramma' | 'rettangolo' | 'rombo';

// Ogni simbolo ha i suoi colori, gli stessi in tutte le figure, così il
// colore ripete quello che dice la forma: l'ovale verde (la fine lo chiede
// rosso), il parallelogramma ocra, il rettangolo blu, il rombo viola. Lo
// sfondo è sempre un riempimento che cambia con il tema.
export const COLORI_FORME: Record<Forma, [Tinta, Tinta]> = {
  ovale: ['pienoVerde', 'verde'],
  parallelogramma: ['pienoOcra', 'ocra'],
  rettangolo: ['pieno', 'blu'],
  rombo: ['pienoViola', 'viola'],
};

const scritta = (c: Punto, op: OpForma): Prim[] => (op.chiave || op.testo
  ? [{ t: 'testo', p: c, testo: op.testo ?? '', chiave: op.chiave, corpo: op.corpo ?? 9, peso: op.peso ?? 'forte', tinta: op.tinta ?? 'base', ancora: 'mezzo' }]
  : []);
// Il bianco fisso resta bianco anche nel tema scuro, dove le scritte
// diventano chiare: una scritta sopra sparirebbe. Meglio rifiutarla subito.
const fondo = (forma: Forma, op: OpForma): Tinta | undefined => {
  if (op.vuoto) return undefined;
  const r = op.riempi ?? COLORI_FORME[forma][0];
  if (r === 'chiaro' && (op.chiave || op.testo)) throw new Error('una scritta sul bianco fisso sparisce nel tema scuro');
  return r;
};
const contorno = (forma: Forma, op: OpForma): Tinta => op.bordo ?? COLORI_FORME[forma][1];
const controllaForma = (w: number, h: number) => {
  if (!(w > 0) || !(h > 0)) throw new Error('una forma ha larghezza e altezza positive');
};

// L'ovale: inizio e fine.
export function ovale(c: Punto, w: number, h: number, op: OpForma = {}): Prim[] {
  controllaForma(w, h);
  return [
    { t: 'ellisse', c, rx: w / 2, ry: h / 2, riempi: fondo('ovale', op), bordo: contorno('ovale', op), spessore: op.spessore ?? 1.6, tratteggio: op.tratteggio },
    ...scritta(c, op),
  ];
}

// Il rettangolo: un'operazione da eseguire.
export function rettangolo(c: Punto, w: number, h: number, op: OpForma = {}): Prim[] {
  controllaForma(w, h);
  const x0 = arrotonda(c.x - w / 2);
  const x1 = arrotonda(c.x + w / 2);
  const y0 = arrotonda(c.y - h / 2);
  const y1 = arrotonda(c.y + h / 2);
  return [
    { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], riempi: fondo('rettangolo', op), bordo: contorno('rettangolo', op), spessore: op.spessore ?? 1.6, chiusa: true, tratteggio: op.tratteggio },
    ...scritta(c, op),
  ];
}

// Il parallelogramma: leggere un dato o scrivere un risultato. Lo smusso è
// il tratto di cui i lati obliqui sono spostati.
export function parallelogramma(c: Punto, w: number, h: number, op: OpForma = {}, smusso = 10): Prim[] {
  controllaForma(w, h);
  if (smusso * 2 >= w) throw new Error('un parallelogramma troppo storto non lascia posto alla scritta');
  const x0 = arrotonda(c.x - w / 2);
  const x1 = arrotonda(c.x + w / 2);
  const y0 = arrotonda(c.y - h / 2);
  const y1 = arrotonda(c.y + h / 2);
  return [
    { t: 'poly', punti: [P(x0 + smusso, y0), P(x1, y0), P(x1 - smusso, y1), P(x0, y1)], riempi: fondo('parallelogramma', op), bordo: contorno('parallelogramma', op), spessore: op.spessore ?? 1.6, chiusa: true, tratteggio: op.tratteggio },
    ...scritta(c, op),
  ];
}

// Il rombo: una domanda che ha per risposta sì o no.
export function rombo(c: Punto, w: number, h: number, op: OpForma = {}): Prim[] {
  controllaForma(w, h);
  return [
    { t: 'poly', punti: [P(c.x, arrotonda(c.y - h / 2)), P(arrotonda(c.x + w / 2), c.y), P(c.x, arrotonda(c.y + h / 2)), P(arrotonda(c.x - w / 2), c.y)], riempi: fondo('rombo', op), bordo: contorno('rombo', op), spessore: op.spessore ?? 1.6, chiusa: true, tratteggio: op.tratteggio },
    ...scritta(c, op),
  ];
}

// Un percorso a gomiti: tratti dritti e la freccia sull'ultimo.
export function percorso(punti: Punto[], tinta: Tinta = 'base', spessore = 1.4): Prim[] {
  if (punti.length < 2) throw new Error('un percorso ha almeno due punti');
  const out: Prim[] = [];
  for (let i = 0; i < punti.length - 2; i++) out.push({ t: 'linea', da: punti[i], a: punti[i + 1], tinta, spessore });
  out.push({ t: 'freccia', da: punti[punti.length - 2], a: punti[punti.length - 1], tinta, spessore });
  return out;
}

// ---------------------------------------------------------------------------
// Piccoli disegni
// ---------------------------------------------------------------------------

// Una lampadina: accesa vale 1 (gialla, con i raggi), spenta vale 0 (vuota).
export function lampadina(c: Punto, r: number, accesa: boolean): Prim[] {
  if (!(r >= 5)) throw new Error('una lampadina così piccola non si vede');
  const out: Prim[] = [
    { t: 'cerchio', c, r, riempi: accesa ? 'giallo' : undefined, bordo: accesa ? 'ocra' : 'grigio', spessore: 1.4 },
    { t: 'poly', punti: [P(arrotonda(c.x - r * 0.45), arrotonda(c.y + r * 0.92)), P(arrotonda(c.x + r * 0.45), arrotonda(c.y + r * 0.92)), P(arrotonda(c.x + r * 0.45), arrotonda(c.y + r * 1.4)), P(arrotonda(c.x - r * 0.45), arrotonda(c.y + r * 1.4))], riempi: 'grigio', bordo: 'grigio', spessore: 1, chiusa: true },
  ];
  if (accesa) {
    // I raggi solo in alto: sotto ci sono le cifre. Una lampadina piccola ne
    // ha tre, che bastano a vederla accesa e pesano meno nel disegno.
    const decimo = (v: number) => Math.round(v * 10) / 10;
    for (const g of r >= 8 ? [-150, -120, -90, -60, -30] : [-135, -90, -45]) {
      const a = (g * Math.PI) / 180;
      out.push({ t: 'linea', da: P(decimo(c.x + r * 1.3 * Math.cos(a)), decimo(c.y + r * 1.3 * Math.sin(a))), a: P(decimo(c.x + r * 1.75 * Math.cos(a)), decimo(c.y + r * 1.75 * Math.sin(a))), tinta: 'giallo', spessore: 1.6 });
    }
  }
  return out;
}

// Un foglio con l'angolo piegato: l'icona di un file.
export function foglio(x: number, y: number, w: number, h: number, op: { riempi?: Tinta; bordo?: Tinta } = {}): Prim[] {
  if (!(w > 8) || !(h > 8)) throw new Error('un foglio troppo piccolo');
  const p = arrotonda(Math.min(w, h) * 0.28);
  return [
    { t: 'poly', punti: [P(x, y), P(arrotonda(x + w - p), y), P(x + w, arrotonda(y + p)), P(x + w, y + h), P(x, y + h)], riempi: op.riempi ?? 'chiaro', bordo: op.bordo ?? 'base', spessore: 1.4, chiusa: true },
    { t: 'poly', punti: [P(arrotonda(x + w - p), y), P(arrotonda(x + w - p), arrotonda(y + p)), P(x + w, arrotonda(y + p))], bordo: op.bordo ?? ((op.riempi ?? 'chiaro') === 'chiaro' ? 'inchiostro' : 'base'), spessore: 1.2, chiusa: false },
  ];
}

// Una griglia di pixel da una mappa: ogni lettera è il colore di un pixel,
// il punto è un pixel vuoto (bianco). I pixel vicini dello stesso colore
// diventano un solo rettangolo, poi la griglia li divide di nuovo: il
// disegno pesa poco e si vedono lo stesso tutti i quadratini.
export function pixel(x0: number, y0: number, lato: number, mappa: string[], colori: Record<string, Tinta>): Prim[] {
  const righe = mappa.length;
  const colonne = mappa[0]?.length ?? 0;
  if (!righe || mappa.some((r) => r.length !== colonne)) throw new Error('le righe della mappa devono essere lunghe uguali');
  const out: Prim[] = [{ t: 'poly', punti: [P(x0, y0), P(x0 + colonne * lato, y0), P(x0 + colonne * lato, y0 + righe * lato), P(x0, y0 + righe * lato)], riempi: 'chiaro', chiusa: true }];
  mappa.forEach((riga, i) => {
    let j = 0;
    while (j < colonne) {
      const ch = riga[j];
      let k = j;
      while (k < colonne && riga[k] === ch) k++;
      if (ch !== '.') {
        const tinta = colori[ch];
        if (!tinta) throw new Error(`il colore « ${ch} » non è nella legenda`);
        const y = y0 + i * lato;
        out.push({ t: 'poly', punti: [P(x0 + j * lato, y), P(x0 + k * lato, y), P(x0 + k * lato, y + lato), P(x0 + j * lato, y + lato)], riempi: tinta, chiusa: true });
      }
      j = k;
    }
  });
  for (let i = 0; i <= righe; i++) out.push({ t: 'linea', da: P(x0, y0 + i * lato), a: P(x0 + colonne * lato, y0 + i * lato), tinta: 'grigio', spessore: 0.6 });
  for (let j = 0; j <= colonne; j++) out.push({ t: 'linea', da: P(x0 + j * lato, y0), a: P(x0 + j * lato, y0 + righe * lato), tinta: 'grigio', spessore: 0.6 });
  return out;
}

// Quanti pixel di un certo colore ha una mappa.
export function contaPixel(mappa: string[], colore: string): number {
  return mappa.reduce((s, r) => s + [...r].filter((c) => c === colore).length, 0);
}
