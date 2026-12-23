// Gli attrezzi per disegnare i numeri: la retta, le frazioni, le potenze,
// gli insiemi numerici.
//
// La regola che li governa è la stessa del piano cartesiano: chi li usa parla
// in NUMERI, non in pixel. Si scrive `barraFrazione(3, 4)` e la barra esce
// divisa in quattro parti con tre colorate; si scrive `retta.punto(-3)` e il
// punto cade sulla tacca del −3. Così un disegno che contraddice il numero
// non è esprimibile: non c'è modo di colorare mezza barra e chiamarla 3/4.
import { type Prim, type Punto, type Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

// I numeri si scrivono come li scrive la scuola in italiano e francese:
// virgola decimale e il segno meno vero (−), non il trattino.
export function numero(v: number, decimali = 2): string {
  const f = Math.pow(10, decimali);
  const r = Math.round(v * f) / f;
  return String(r).replace('.', ',').replace('-', '−');
}

// Il massimo comun divisore, per ridurre una frazione ai minimi termini.
export function mcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) { const t = b; b = a % b; a = t; }
  return a || 1;
}

// ---------------------------------------------------------------------------
// La retta dei numeri
// ---------------------------------------------------------------------------

export type OpzRetta = {
  x0: number;
  x1: number;
  y: number;
  da: number;
  a: number;
};

export class Retta {
  readonly x0: number;
  readonly x1: number;
  readonly y: number;
  readonly da: number;
  readonly a: number;

  constructor(op: OpzRetta) {
    if (op.a <= op.da) throw new Error('la retta deve andare da un numero minore a uno maggiore');
    this.x0 = op.x0; this.x1 = op.x1; this.y = op.y; this.da = op.da; this.a = op.a;
  }

  // Da numero a pixel. È l'unico punto in cui si passa dall'uno all'altro.
  X(v: number): number {
    return this.x0 + ((v - this.da) / (this.a - this.da)) * (this.x1 - this.x0);
  }

  // L'asse con le due punte: la retta dei numeri non finisce mai.
  asse(): Prim[] {
    const margine = 14;
    return [
      { t: 'freccia', da: P(this.x1 - margine, this.y), a: P(this.x1 + margine, this.y), tinta: 'base', spessore: 1.8 },
      { t: 'freccia', da: P(this.x0 + margine, this.y), a: P(this.x0 - margine, this.y), tinta: 'base', spessore: 1.8 },
      { t: 'linea', da: P(this.x0 - margine, this.y), a: P(this.x1 + margine, this.y), tinta: 'base', spessore: 1.8 },
    ];
  }

  // Le tacche, con il loro numero sotto. `ogni` è il passo fra una e l'altra.
  tacche(ogni = 1, op: { etichette?: boolean; decimali?: number; corpo?: number; salta?: (v: number) => boolean } = {}): Prim[] {
    const out: Prim[] = [];
    const n = Math.round((this.a - this.da) / ogni);
    for (let i = 0; i <= n; i++) {
      const v = this.da + i * ogni;
      if (op.salta && op.salta(v)) continue;
      const x = this.X(v);
      const grossa = Math.abs(v % 1) < 1e-9;
      out.push({ t: 'linea', da: P(x, this.y - (grossa ? 6 : 4)), a: P(x, this.y + (grossa ? 6 : 4)), tinta: 'base', spessore: grossa ? 1.6 : 1.1 });
      if (op.etichette === false) continue;
      out.push({
        t: 'testo', p: P(x, this.y + 22), testo: numero(v, op.decimali ?? 2),
        corpo: op.corpo ?? 11, tinta: 'tenue', ancora: 'mezzo',
      });
    }
    return out;
  }

  // Un punto sulla retta, pieno o vuoto, con l'etichetta sotto.
  punto(v: number, op: { tinta?: Tinta; etichetta?: string; chiave?: string; piena?: boolean; sopra?: boolean; corpo?: number } = {}): Prim[] {
    const tinta = op.tinta ?? 'rosso';
    const x = this.X(v);
    const pieno = op.piena !== false;
    const out: Prim[] = [{
      t: 'cerchio', c: P(x, this.y), r: 5,
      // Pieno vuol dire pieno davvero, del colore del punto: un riempimento
      // chiaro accanto al pallino vuoto non si distingueva, e nelle
      // disequazioni la differenza fra i due è proprio ciò che si insegna.
      riempi: pieno ? tinta : 'chiaro',
      bordo: tinta, spessore: 2,
    }];
    if (op.etichetta || op.chiave) {
      out.push({
        t: 'testo', p: P(x, op.sopra ? this.y - 14 : this.y + 26),
        testo: op.etichetta ?? '', chiave: op.chiave,
        corpo: op.corpo ?? 12, peso: 'forte', tinta, ancora: 'mezzo',
      });
    }
    return out;
  }

  // Il numero scritto sotto una tacca.
  scritta(v: number, testo: string, op: { tinta?: Tinta; corpo?: number; sopra?: boolean } = {}): Prim {
    return {
      t: 'testo', p: P(this.X(v), op.sopra ? this.y - 14 : this.y + 22),
      testo, corpo: op.corpo ?? 11, tinta: op.tinta, ancora: 'mezzo',
    };
  }

  // Un tratto di retta evidenziato, per le disequazioni e per il campo di
  // variazione: da un numero all'altro, o fino all'infinito.
  zona(dav: number, av: number, op: { tinta?: Tinta; sopra?: boolean; spessore?: number } = {}): Prim[] {
    const dy = op.sopra ? -10 : 10;
    return [{
      t: 'linea', da: P(this.X(dav), this.y + dy), a: P(this.X(av), this.y + dy),
      tinta: op.tinta ?? 'verde', spessore: op.spessore ?? 4,
    }];
  }

  // L'arco con la freccia che dice « da qui a lì »: serve per le somme e le
  // sottrazioni viste come spostamenti.
  salto(dav: number, av: number, op: { tinta?: Tinta; etichetta?: string; chiave?: string; alto?: number } = {}): Prim[] {
    const xa = this.X(dav);
    const xb = this.X(av);
    const alto = op.alto ?? 30;
    const cima = this.y - alto;
    const tinta = op.tinta ?? 'blu';
    const out: Prim[] = [
      { t: 'path', d: `M ${xa} ${this.y - 6} Q ${(xa + xb) / 2} ${cima} ${xb} ${this.y - 6}`, bordo: tinta, spessore: 1.8 },
    ];
    // La punta della freccia, orientata secondo il verso dello spostamento.
    const verso = xb >= xa ? 1 : -1;
    out.push({ t: 'freccia', da: P(xb - verso * 8, this.y - 12), a: P(xb, this.y - 6), tinta, spessore: 1.8 });
    if (op.etichetta || op.chiave) {
      out.push({
        t: 'testo', p: P((xa + xb) / 2, cima - 6), testo: op.etichetta ?? '', chiave: op.chiave,
        corpo: 11, peso: 'forte', tinta, ancora: 'mezzo',
      });
    }
    return out;
  }
}

export function retta(op: OpzRetta): Retta {
  return new Retta(op);
}

// ---------------------------------------------------------------------------
// Le frazioni
// ---------------------------------------------------------------------------

// Una barra divisa in `den` parti uguali, con le prime `num` colorate.
// Il disegno è calcolato dalla frazione: non si può colorare una quantità
// che non corrisponde al numeratore.
export function barraFrazione(
  x: number, y: number, w: number, h: number,
  num: number, den: number,
  op: { riempi?: Tinta; bordo?: Tinta; etichetta?: string; corpo?: number; numeriDentro?: boolean } = {},
): Prim[] {
  if (den < 1 || !Number.isInteger(den)) throw new Error('il denominatore deve essere un intero positivo');
  if (num < 0 || num > den || !Number.isInteger(num)) throw new Error('il numeratore deve stare fra 0 e il denominatore');
  const out: Prim[] = [];
  const passo = w / den;
  // Prima la parte colorata, come un blocco solo: meno disegno, stesso effetto.
  if (num > 0) {
    out.push({
      t: 'poly',
      punti: [P(x, y), P(x + passo * num, y), P(x + passo * num, y + h), P(x, y + h)],
      riempi: op.riempi ?? 'pienoVerde', bordo: op.bordo ?? 'base', spessore: 0, chiusa: true,
    });
  }
  // Poi il contorno e le divisioni interne.
  out.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], bordo: op.bordo ?? 'base', spessore: 1.8, chiusa: true });
  for (let i = 1; i < den; i++) {
    out.push({ t: 'linea', da: P(x + passo * i, y), a: P(x + passo * i, y + h), tinta: op.bordo ?? 'base', spessore: 1.1 });
  }
  if (op.etichetta) {
    out.push({ t: 'testo', p: P(x + w + 12, y + h / 2), testo: op.etichetta, corpo: op.corpo ?? 14, peso: 'forte', ancora: 'inizio' });
  }
  return out;
}

// La stessa frazione come fetta di torta. Utile quando la lezione parla di
// una pizza o di un orologio; la barra resta la scelta migliore per sommare.
export function cerchioFrazione(
  c: Punto, r: number, num: number, den: number,
  op: { riempi?: Tinta; bordo?: Tinta } = {},
): Prim[] {
  if (den < 1 || !Number.isInteger(den)) throw new Error('il denominatore deve essere un intero positivo');
  if (num < 0 || num > den || !Number.isInteger(num)) throw new Error('il numeratore deve stare fra 0 e il denominatore');
  const out: Prim[] = [];
  const spicchio = 360 / den;
  const punta = (g: number): Punto => P(c.x + r * Math.cos((g - 90) * Math.PI / 180), c.y + r * Math.sin((g - 90) * Math.PI / 180));
  for (let i = 0; i < num; i++) {
    const a = i * spicchio;
    const b = (i + 1) * spicchio;
    const grande = spicchio > 180 ? 1 : 0;
    const A = punta(a);
    const B = punta(b);
    out.push({ t: 'path', d: `M ${c.x} ${c.y} L ${A.x} ${A.y} A ${r} ${r} 0 ${grande} 1 ${B.x} ${B.y} Z`, riempi: op.riempi ?? 'pienoVerde', spessore: 0 });
  }
  out.push({ t: 'cerchio', c, r, bordo: op.bordo ?? 'base', spessore: 1.8 });
  for (let i = 0; i < den; i++) {
    const A = punta(i * spicchio);
    out.push({ t: 'linea', da: c, a: A, tinta: op.bordo ?? 'base', spessore: 1.1 });
  }
  return out;
}

// Il modello ad area della moltiplicazione fra frazioni: un rettangolo diviso
// in d1 colonne e d2 righe, con n1 colonne e n2 righe evidenziate. La parte
// in comune, n1·n2 caselle su d1·d2, È il prodotto — calcolato, non disegnato
// a occhio.
export function grigliaFrazioni(
  x: number, y: number, w: number, h: number,
  n1: number, d1: number, n2: number, d2: number,
  op: { tinta1?: Tinta; tinta2?: Tinta; comune?: Tinta } = {},
): Prim[] {
  const out: Prim[] = [];
  const cw = w / d1;
  const ch = h / d2;
  // Le colonne della prima frazione.
  out.push({ t: 'poly', punti: [P(x, y), P(x + cw * n1, y), P(x + cw * n1, y + h), P(x, y + h)], riempi: op.tinta1 ?? 'pieno', bordo: 'base', spessore: 0, chiusa: true });
  // Le righe della seconda.
  out.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + ch * n2), P(x, y + ch * n2)], riempi: op.tinta2 ?? 'pienoOcra', bordo: 'base', spessore: 0, chiusa: true });
  // La parte comune: è il prodotto.
  out.push({ t: 'poly', punti: [P(x, y), P(x + cw * n1, y), P(x + cw * n1, y + ch * n2), P(x, y + ch * n2)], riempi: op.comune ?? 'pienoVerde', bordo: 'base', spessore: 0, chiusa: true });
  // La griglia sopra a tutto.
  out.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], bordo: 'base', spessore: 1.8, chiusa: true });
  for (let i = 1; i < d1; i++) out.push({ t: 'linea', da: P(x + cw * i, y), a: P(x + cw * i, y + h), tinta: 'base', spessore: 1 });
  for (let j = 1; j < d2; j++) out.push({ t: 'linea', da: P(x, y + ch * j), a: P(x + w, y + ch * j), tinta: 'base', spessore: 1 });
  return out;
}

// ---------------------------------------------------------------------------
// Quadrati, potenze e radici
// ---------------------------------------------------------------------------

// Un quadrato di n × n caselline: l'immagine di n², e insieme quella di √(n²).
export function quadratoUnita(
  x: number, y: number, lato: number, n: number,
  op: { riempi?: Tinta; quota?: boolean; etichettaLato?: string; etichettaArea?: string } = {},
): Prim[] {
  if (n < 1 || !Number.isInteger(n)) throw new Error('il lato va contato in caselle intere');
  const out: Prim[] = [];
  const c = lato / n;
  out.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + lato), P(x, y + lato)], riempi: op.riempi ?? 'pieno', bordo: 'base', spessore: 1.8, chiusa: true });
  for (let i = 1; i < n; i++) {
    out.push({ t: 'linea', da: P(x + c * i, y), a: P(x + c * i, y + lato), tinta: 'base', spessore: 1 });
    out.push({ t: 'linea', da: P(x, y + c * i), a: P(x + lato, y + c * i), tinta: 'base', spessore: 1 });
  }
  if (op.etichettaArea) {
    out.push({ t: 'testo', p: P(x + lato / 2, y + lato / 2), testo: op.etichettaArea, corpo: 16, peso: 'forte', ancora: 'mezzo' });
  }
  if (op.quota !== false && op.etichettaLato) {
    out.push({ t: 'quota', da: P(x, y + lato), a: P(x + lato, y + lato), testo: op.etichettaLato, tinta: 'blu', scarto: 16, corpo: 12 });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Gli insiemi numerici, uno dentro l'altro
// ---------------------------------------------------------------------------

// Rettangoli arrotondati annidati: il primo della lista è il più esterno.
// Ogni insieme contiene tutti quelli che vengono dopo, che è esattamente il
// rapporto fra N, Z, Q e R.
export function insiemiAnnidati(
  cx: number, cy: number, w: number, h: number,
  nomi: { sigla: string; tinta: Tinta }[],
  op: { scartoX?: number; scartoY?: number } = {},
): Prim[] {
  // Ogni insieme rientra di una quantità FISSA rispetto a quello che lo
  // contiene, così la fascia fra un bordo e l'altro è sempre larga uguale e
  // c'è posto per scriverci dentro un esempio.
  const out: Prim[] = [];
  const sx = op.scartoX ?? 38;
  const sy = op.scartoY ?? 26;
  // L'insieme più interno deve restare leggibile: se gli scarti lo
  // schiacciano, meglio fermarsi che disegnare una fessura.
  const dentro = h - (nomi.length - 1) * 2 * sy;
  if (dentro < 34) throw new Error(`l insieme più interno resterebbe alto ${dentro}px: alza h o abbassa scartoY`);
  nomi.forEach((n, i) => {
    const ww = w - i * 2 * sx;
    const hh = h - i * 2 * sy;
    const x = cx - ww / 2;
    const y = cy - hh / 2;
    const r = 14;
    out.push({
      t: 'path',
      d: `M ${x + r} ${y} H ${x + ww - r} A ${r} ${r} 0 0 1 ${x + ww} ${y + r} V ${y + hh - r} A ${r} ${r} 0 0 1 ${x + ww - r} ${y + hh} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + hh - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`,
      bordo: n.tinta, spessore: 2,
    });
    out.push({ t: 'testo', p: P(x + 12, y + 13), testo: n.sigla, corpo: 15, peso: 'forte', tinta: n.tinta, ancora: 'inizio' });
  });
  return out;
}

// Dove scrivere l'esempio dell'insieme numero `i`: in mezzo alla fascia fra
// il suo bordo e quello dell'insieme che contiene, o al centro se è l'ultimo.
export function fasciaInsieme(
  cy: number, h: number, i: number, quanti: number,
  op: { scartoY?: number } = {},
): number {
  const sy = op.scartoY ?? 26;
  const bordo = cy + (h - i * 2 * sy) / 2;
  // L insieme più interno ha la sigla in alto a sinistra: l esempio va nella
  // metà bassa, o le due scritte finiscono sulla stessa riga.
  // Il valore è il CENTRO della scritta, come per ogni scritta delle figure.
  return i === quanti - 1 ? cy + 9 : bordo - sy / 2;
}

// ---------------------------------------------------------------------------
// La bilancia: il modello dell'equazione
// ---------------------------------------------------------------------------

// Due piatti appesi a un giogo. Se i due membri valgono uguale il giogo sta
// dritto; se no pende dalla parte del più pesante. L'inclinazione è calcolata
// dal confronto fra i due valori, non scelta a mano: una bilancia che pende
// dalla parte sbagliata non è esprimibile.
export function bilancia(
  cx: number, cy: number, larghezza: number,
  sinistra: number, destra: number,
  op: { braccio?: number; piatto?: number; corda?: number } = {},
): Prim[] {
  const out: Prim[] = [];
  const b = op.braccio ?? larghezza / 2;
  // Mezza larghezza del piatto e lunghezza della corda. I valori predefiniti
  // sono quelli di sempre; i pesi posati sui piatti chiedono una corda più
  // lunga, altrimenti arriverebbero a toccare il giogo.
  const m = op.piatto ?? 30;
  const corda = op.corda ?? 20;
  const diff = sinistra - destra;
  const gradi = Math.max(-9, Math.min(9, diff * 3));
  const r = (gradi * Math.PI) / 180;
  const sx = P(cx - b * Math.cos(r), cy + b * Math.sin(r));
  const dx = P(cx + b * Math.cos(r), cy - b * Math.sin(r));
  // La colonna e la base.
  out.push({ t: 'linea', da: P(cx, cy), a: P(cx, cy + 54), tinta: 'base', spessore: 3 });
  out.push({ t: 'poly', punti: [P(cx - 26, cy + 54), P(cx + 26, cy + 54), P(cx + 20, cy + 62), P(cx - 20, cy + 62)], riempi: 'grigio', bordo: 'base', spessore: 1.6, chiusa: true });
  // Il giogo.
  out.push({ t: 'linea', da: sx, a: dx, tinta: 'base', spessore: 3 });
  out.push({ t: 'cerchio', c: P(cx, cy), r: 4, riempi: 'base', bordo: 'base', spessore: 1 });
  // I due piatti, appesi.
  for (const p of [sx, dx]) {
    out.push({ t: 'linea', da: p, a: P(p.x, p.y + corda), tinta: 'tenue', spessore: 1.2 });
    out.push({ t: 'poly', punti: [P(p.x - m, p.y + corda), P(p.x + m, p.y + corda), P(p.x + m - 6, p.y + corda + 8), P(p.x - m + 6, p.y + corda + 8)], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true });
  }
  return out;
}

// Dove finisce un piatto della bilancia, per poterci posare sopra i pesi.
export function piattiBilancia(
  cx: number, cy: number, larghezza: number,
  sinistra: number, destra: number,
  op: { braccio?: number; corda?: number } = {},
): { sx: Punto; dx: Punto } {
  const b = op.braccio ?? larghezza / 2;
  const corda = op.corda ?? 20;
  const gradi = Math.max(-9, Math.min(9, (sinistra - destra) * 3));
  const r = (gradi * Math.PI) / 180;
  return {
    sx: P(cx - b * Math.cos(r), cy + b * Math.sin(r) + corda),
    dx: P(cx + b * Math.cos(r), cy - b * Math.sin(r) + corda),
  };
}
