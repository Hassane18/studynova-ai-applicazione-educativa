// Il generatore di piani cartesiani.
//
// Un grafico didattico non si disegna in pixel: si disegna in coordinate
// matematiche. Qui si dice « metti un punto in (2; 3) » oppure « traccia la
// retta y = 2x + 1 », e questo modulo calcola i pixel. Il vantaggio non è la
// comodità: è che il punto (2; 3) cade per costruzione sull'incrocio delle due
// graduazioni giuste, quindi un grafico sbagliato non è nemmeno esprimibile.
//
// Emette le stesse primitive della geometria, quindi lo schermo e il PDF
// disegnano lo stesso grafico senza sapere che viene da qui.
import type { Ancora, Figura, Prim, Punto, Tinta } from './figure';

export type Dove = 'sopra' | 'sotto' | 'destra' | 'sinistra' | 'centro' | 'sopraDestra' | 'sopraSinistra' | 'sottoDestra' | 'sottoSinistra';

export type OpzPiano = {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  // Ogni quanto una graduazione. Di norma 1, ma per y = 18x serve 20.
  passoX?: number;
  passoY?: number;
  // Quali numeri scrivere: tutti (true), nessuno (false), o solo quelli scelti.
  numeriX?: boolean | number[];
  numeriY?: boolean | number[];
  nomeX?: string;
  nomeY?: string;
  griglia?: boolean;
  // Unità uguali sui due assi: indispensabile quando la figura parla di
  // lunghezze o di aree, inutile quando gli assi misurano cose diverse
  // (franchi e chilometri non hanno la stessa unità).
  scalaUguale?: boolean;
  margine?: { sx?: number; dx?: number; su?: number; giu?: number };
};

export type OpzLinea = {
  tinta?: Tinta;
  spessore?: number;
  tratteggio?: boolean;
  etichetta?: string;
  chiave?: string;
  dovEtichetta?: number;
  // L'etichetta sotto la linea invece che sopra. Su una retta che sale, sopra
  // vuol dire verso sinistra, dove ci sono i numeri dell'asse y; sotto vuol
  // dire verso destra, dove di solito non c'è niente.
  sottoEtichetta?: boolean;
};
export type OpzPunto = {
  etichetta?: string;
  chiave?: string;
  tinta?: Tinta;
  // Le linee tratteggiate che scendono sugli assi: è così che si insegna a
  // leggere le coordinate di un punto.
  guide?: boolean;
  dove?: Dove;
  r?: number;
  vuoto?: boolean;
};

const ARR = 7;

// Quanto spazio occupa una scritta, all'incirca: serve a non farla uscire dal
// riquadro. È la stessa stima che usa il test, così i due sono d'accordo.
function larghezza(testo: string, corpo: number): number {
  return testo.length * corpo * 0.55;
}

function arrotonda(v: number): number {
  return Math.round(v * 10) / 10;
}

// Scrive un numero come lo scrive la scuola: niente 2.5, ma 2,5. Il separatore
// vero dipende dalla lingua, ma qui dentro resta la virgola italiana perché
// questi numeri sono parte del disegno e non passano dal dizionario; le cifre
// usate nelle figure sono scelte apposta per essere intere quasi sempre.
export function numero(v: number): string {
  const r = Math.round(v * 100) / 100;
  return String(r).replace('.', ',').replace('-', '−');
}

export class Piano {
  readonly w: number;
  readonly h: number;
  readonly prims: Prim[] = [];
  private readonly o: Required<Pick<OpzPiano, 'xmin' | 'xmax' | 'ymin' | 'ymax'>>;
  private readonly kx: number;
  private readonly ky: number;
  private readonly x0: number; // pixel di xmin
  private readonly y0: number; // pixel di ymin

  constructor(w: number, h: number, op: OpzPiano) {
    this.w = w;
    this.h = h;
    this.o = { xmin: op.xmin, xmax: op.xmax, ymin: op.ymin, ymax: op.ymax };
    // Il margine si adatta ai nomi degli assi: « fr. » o « film » occupano più
    // spazio di « x », e un margine fisso li lascerebbe fuori dal riquadro.
    const nomeX = op.nomeX ?? 'x';
    const nomeY = op.nomeY ?? 'y';
    const m = {
      sx: Math.max(30, 12 + larghezza(nomeY, 13)),
      dx: Math.max(22, 18 + larghezza(nomeX, 13)),
      su: 26,
      giu: 26,
      ...(op.margine ?? {}),
    };
    const sx = m.sx ?? 30;
    const dx = m.dx ?? 22;
    const su = m.su ?? 26;
    const giu = m.giu ?? 26;
    const largo = w - sx - dx;
    const alto = h - su - giu;
    let kx = largo / (op.xmax - op.xmin);
    let ky = alto / (op.ymax - op.ymin);
    if (op.scalaUguale) {
      const k = Math.min(kx, ky);
      kx = k;
      ky = k;
    }
    this.kx = kx;
    this.ky = ky;
    // Il disegno viene centrato nello spazio disponibile: con la scala uguale
    // avanza spazio da una parte, e lasciarlo tutto a destra sbilancerebbe.
    this.x0 = sx + (largo - kx * (op.xmax - op.xmin)) / 2;
    this.y0 = su + alto - (alto - ky * (op.ymax - op.ymin)) / 2;
    this.assi(op);
  }

  X(x: number): number {
    return arrotonda(this.x0 + (x - this.o.xmin) * this.kx);
  }

  Y(y: number): number {
    return arrotonda(this.y0 - (y - this.o.ymin) * this.ky);
  }

  P(x: number, y: number): Punto {
    return { x: this.X(x), y: this.Y(y) };
  }

  // Il valore dell'asse dentro la finestra: se lo zero è fuori, l'asse si
  // appoggia al bordo invece di sparire.
  private get xAsse(): number {
    return Math.min(Math.max(0, this.o.xmin), this.o.xmax);
  }

  private get yAsse(): number {
    return Math.min(Math.max(0, this.o.ymin), this.o.ymax);
  }

  dentro(x: number, y: number): boolean {
    const e = 1e-9;
    return x >= this.o.xmin - e && x <= this.o.xmax + e && y >= this.o.ymin - e && y <= this.o.ymax + e;
  }

  // -------------------------------------------------------------------------
  // Assi, griglia, graduazioni
  // -------------------------------------------------------------------------

  private assi(op: OpzPiano): void {
    const px = op.passoX ?? 1;
    const py = op.passoY ?? 1;
    const { xmin, xmax, ymin, ymax } = this.o;
    const xs = tacche(xmin, xmax, px);
    const ys = tacche(ymin, ymax, py);

    if (op.griglia !== false) {
      for (const x of xs) this.prims.push({ t: 'linea', da: this.P(x, ymin), a: this.P(x, ymax), tinta: 'tenue', spessore: 1 });
      for (const y of ys) this.prims.push({ t: 'linea', da: this.P(xmin, y), a: this.P(xmax, y), tinta: 'tenue', spessore: 1 });
    }

    const ya = this.yAsse;
    const xa = this.xAsse;
    // Gli assi sporgono un poco oltre la griglia: la punta della freccia deve
    // stare fuori dai quadretti, altrimenti sembra un pezzo del reticolo.
    this.prims.push({ t: 'freccia', da: { x: this.X(xmin) - 6, y: this.Y(ya) }, a: { x: this.X(xmax) + 12, y: this.Y(ya) }, spessore: 2 });
    this.prims.push({ t: 'freccia', da: { x: this.X(xa), y: this.Y(ymin) + 6 }, a: { x: this.X(xa), y: this.Y(ymax) - 12 }, spessore: 2 });

    for (const x of xs) {
      if (Math.abs(x - xa) < 1e-9) continue;
      this.prims.push({ t: 'linea', da: { x: this.X(x), y: this.Y(ya) - 4 }, a: { x: this.X(x), y: this.Y(ya) + 4 }, spessore: 1.6 });
    }
    for (const y of ys) {
      if (Math.abs(y - ya) < 1e-9) continue;
      this.prims.push({ t: 'linea', da: { x: this.X(xa) - 4, y: this.Y(y) }, a: { x: this.X(xa) + 4, y: this.Y(y) }, spessore: 1.6 });
    }

    for (const x of quali(xs, op.numeriX, xa)) {
      this.prims.push({ t: 'testo', p: { x: this.X(x), y: this.Y(ya) + 16 }, testo: numero(x), corpo: 11, ancora: 'mezzo' });
    }
    for (const y of quali(ys, op.numeriY, ya)) {
      this.prims.push({ t: 'testo', p: { x: this.X(xa) - 7, y: this.Y(y) + 4 }, testo: numero(y), corpo: 11, ancora: 'fine' });
    }

    this.prims.push(this.scritta(this.X(xmax) + 16, this.Y(ya) + 5, op.nomeX ?? 'x', 'inizio', 13, 'base', undefined, 'forte', true));
    this.prims.push(this.scritta(this.X(xa) - 10, this.Y(ymax) - 12, op.nomeY ?? 'y', 'fine', 13, 'base', undefined, 'forte', true));
  }

  // -------------------------------------------------------------------------
  // Che cosa si mette nel piano
  // -------------------------------------------------------------------------

  punto(x: number, y: number, op: OpzPunto = {}): this {
    const tinta = op.tinta ?? 'blu';
    if (op.guide) {
      const ya = this.yAsse;
      const xa = this.xAsse;
      if (Math.abs(y - ya) > 1e-9) this.prims.push({ t: 'linea', da: this.P(x, ya), a: this.P(x, y), tinta, spessore: 1.4, tratteggio: true });
      if (Math.abs(x - xa) > 1e-9) this.prims.push({ t: 'linea', da: this.P(xa, y), a: this.P(x, y), tinta, spessore: 1.4, tratteggio: true });
    }
    this.prims.push({
      t: 'cerchio',
      c: this.P(x, y),
      r: op.r ?? 4.5,
      riempi: op.vuoto ? undefined : tinta,
      bordo: tinta,
      spessore: op.vuoto ? 1.8 : 0,
    });
    if (op.etichetta || op.chiave) this.etichetta(x, y, op.etichetta ?? '', { chiave: op.chiave, tinta, dove: op.dove ?? 'sopraDestra' });
    return this;
  }

  etichetta(x: number, y: number, testo: string, op: { chiave?: string; tinta?: Tinta; dove?: Dove; corpo?: number; peso?: 'normale' | 'forte' } = {}): this {
    const d = op.dove ?? 'sopraDestra';
    const p = this.P(x, y);
    const sp = 9;
    const corpo = op.corpo ?? 12;
    const dx = d.includes('Destra') || d === 'destra' ? sp : d.includes('Sinistra') || d === 'sinistra' ? -sp : 0;
    const dy = d.startsWith('sopra') ? -sp : d.startsWith('sotto') ? sp + 7 : 4;
    this.prims.push(this.scritta(p.x + dx, p.y + dy, testo, dx > 0 ? 'inizio' : dx < 0 ? 'fine' : 'mezzo', corpo, op.tinta ?? 'base', op.chiave, op.peso ?? 'forte'));
    return this;
  }

  // Una scritta che non esce dal riquadro. Se dal lato scelto non ci sta, si
  // ancora dal lato opposto: meglio un'etichetta spostata che un'etichetta
  // tagliata a metà dal bordo.
  private scritta(x: number, y: number, testo: string, ancora: Ancora, corpo: number, tinta: Tinta, chiave?: string, peso: 'normale' | 'forte' = 'forte', corsivo = false): Prim {
    const largo = larghezza(testo, corpo);
    let ax = x;
    let an = ancora;
    const sx = an === 'inizio' ? ax : an === 'fine' ? ax - largo : ax - largo / 2;
    if (sx + largo > this.w - 2) {
      an = 'fine';
      ax = Math.min(x, this.w - 3);
    } else if (sx < 2) {
      an = 'inizio';
      ax = Math.max(x, 3);
    }
    const ay = Math.max(corpo * 0.8 + 1, Math.min(y, this.h - 3));
    return { t: 'testo', p: { x: arrotonda(ax), y: arrotonda(ay) }, testo, chiave, tinta, corpo, peso, corsivo, ancora: an };
  }

  // La retta y = m·x + q, tagliata sui bordi della finestra.
  retta(m: number, q: number, op: OpzLinea = {}): this {
    return this.curva((x) => m * x + q, { ...op, retta: true });
  }

  rettaVerticale(x: number, op: OpzLinea = {}): this {
    this.prims.push({
      t: 'linea',
      da: this.P(x, this.o.ymin),
      a: this.P(x, this.o.ymax),
      tinta: op.tinta ?? 'base',
      spessore: op.spessore ?? 2.2,
      tratteggio: op.tratteggio,
    });
    return this;
  }

  // Una curva qualsiasi, campionata e spezzata dove esce dalla finestra: così
  // l'iperbole non viene attraversata dal salto fra i suoi due rami.
  curva(f: (x: number) => number, op: OpzLinea & { da?: number; a?: number; campioni?: number; retta?: boolean } = {}): this {
    const da = op.da ?? this.o.xmin;
    const a = op.a ?? this.o.xmax;
    const n = op.retta ? 2 : (op.campioni ?? 160);
    const pezzi: Punto[][] = [];
    let corrente: Punto[] = [];
    for (let i = 0; i <= n; i++) {
      const x = da + ((a - da) * i) / n;
      const y = f(x);
      if (!Number.isFinite(y) || !this.dentro(x, y)) {
        if (corrente.length > 1) pezzi.push(corrente);
        corrente = [];
        continue;
      }
      corrente.push(this.P(x, y));
    }
    if (corrente.length > 1) pezzi.push(corrente);
    // Una retta non si campiona: si taglia esattamente sui bordi della
    // finestra. Campionandola, un pezzo fuori finestra la farebbe sparire o
    // la lascerebbe mozza a metà quadretto.
    if (op.retta) {
      pezzi.length = 0;
      const seg = tagliaRetta(f, this.o, da, a);
      if (seg) pezzi.push([this.P(seg[0], f(seg[0])), this.P(seg[1], f(seg[1]))]);
    }
    for (const p of pezzi) {
      this.prims.push({ t: 'poly', punti: p, bordo: op.tinta ?? 'blu', spessore: op.spessore ?? 2.4, chiusa: false, tratteggio: op.tratteggio });
    }
    if ((op.etichetta || op.chiave) && pezzi.length > 0) {
      // L'etichetta si mette a una frazione della lunghezza della linea, non su
      // uno dei suoi vertici: una retta ha due soli vertici, e scegliere fra
      // quelli porterebbe tutte le etichette nello stesso angolo, una sopra
      // l'altra. È proprio quello che succedeva alle due rette parallele.
      const linea = pezzi[pezzi.length - 1];
      const f = op.dovEtichetta ?? 0.72;
      const q = lungoLa(linea, f);
      // Lo scostamento è perpendicolare alla linea, non in diagonale fissa:
      // così l'etichetta sta sempre accanto alla sua retta e non ci finisce
      // sopra, qualunque sia la pendenza.
      const dir = direzioneA(linea, f);
      let nx = -dir.y;
      let ny = dir.x;
      const verso = op.sottoEtichetta ? 1 : -1;
      if (ny * verso < 0) {
        nx = -nx;
        ny = -ny;
      }
      const via = 12;
      this.prims.push(this.scritta(q.x + nx * via, q.y + ny * via + 4, op.etichetta ?? '', nx >= 0 ? 'inizio' : 'fine', 12, op.tinta ?? 'blu', op.chiave));
    }
    return this;
  }

  segmento(x1: number, y1: number, x2: number, y2: number, op: OpzLinea = {}): this {
    this.prims.push({
      t: 'linea',
      da: this.P(x1, y1),
      a: this.P(x2, y2),
      tinta: op.tinta ?? 'base',
      spessore: op.spessore ?? 2.2,
      tratteggio: op.tratteggio,
    });
    return this;
  }

  // Una spezzata di punti: il grafico spazio-tempo, o i punti di una tabella
  // uniti fra loro.
  spezzata(pts: [number, number][], op: OpzLinea & { chiusa?: boolean; riempi?: Tinta } = {}): this {
    this.prims.push({
      t: 'poly',
      punti: pts.map(([x, y]) => this.P(x, y)),
      bordo: op.tinta ?? 'blu',
      riempi: op.riempi,
      spessore: op.spessore ?? 2.4,
      chiusa: op.chiusa ?? false,
      tratteggio: op.tratteggio,
    });
    return this;
  }

  freccia(x1: number, y1: number, x2: number, y2: number, op: { tinta?: Tinta; spessore?: number } = {}): this {
    this.prims.push({ t: 'freccia', da: this.P(x1, y1), a: this.P(x2, y2), tinta: op.tinta ?? 'base', spessore: op.spessore ?? 1.6 });
    return this;
  }

  // Aggiunge una primitiva già pronta, in pixel: serve per le poche cose che
  // non vivono nel piano, come un riquadro con una formula.
  grezza(...p: Prim[]): this {
    this.prims.push(...p);
    return this;
  }

  fine(didascalia?: { testo?: string; chiave?: string }): Figura {
    return { w: this.w, h: this.h, prims: this.prims, didascalia: didascalia?.testo, didascaliaChiave: didascalia?.chiave };
  }
}

// Il punto che sta a una certa frazione della lunghezza di una spezzata.
function lungoLa(punti: Punto[], frazione: number): Punto {
  const tratti: number[] = [];
  let totale = 0;
  for (let i = 1; i < punti.length; i++) {
    const d = Math.hypot(punti[i].x - punti[i - 1].x, punti[i].y - punti[i - 1].y);
    tratti.push(d);
    totale += d;
  }
  if (totale === 0) return punti[0];
  let resto = Math.max(0, Math.min(1, frazione)) * totale;
  for (let i = 0; i < tratti.length; i++) {
    if (resto <= tratti[i] || i === tratti.length - 1) {
      const t = tratti[i] === 0 ? 0 : Math.min(1, resto / tratti[i]);
      return { x: punti[i].x + (punti[i + 1].x - punti[i].x) * t, y: punti[i].y + (punti[i + 1].y - punti[i].y) * t };
    }
    resto -= tratti[i];
  }
  return punti[punti.length - 1];
}

// La direzione della spezzata nel punto che sta a quella frazione.
function direzioneA(punti: Punto[], frazione: number): Punto {
  const a = lungoLa(punti, Math.max(0, frazione - 0.02));
  const b = lungoLa(punti, Math.min(1, frazione + 0.02));
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
}

// Le graduazioni da min a max, passando per lo zero quando ci sta: partire da
// min e sommare il passo farebbe cadere le tacche a 0,5 se min è −2,5.
function tacche(min: number, max: number, passo: number): number[] {
  const out: number[] = [];
  const primo = Math.ceil(min / passo - 1e-9) * passo;
  for (let v = primo; v <= max + 1e-9; v += passo) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

function quali(tutte: number[], scelta: boolean | number[] | undefined, asse: number): number[] {
  if (scelta === false) return [];
  // Lo zero non si scrive: sull'incrocio dei due assi i due zeri si
  // sovrapporrebbero, ed è per questo che sui libri non c'è.
  if (Array.isArray(scelta)) return scelta;
  return tutte.filter((v) => Math.abs(v - asse) > 1e-9);
}

// Dove una retta entra ed esce dalla finestra.
function tagliaRetta(
  f: (x: number) => number,
  o: { xmin: number; xmax: number; ymin: number; ymax: number },
  da: number,
  a: number,
): [number, number] | null {
  const m = f(1) - f(0);
  const q = f(0);
  let lo = Math.max(o.xmin, da);
  let hi = Math.min(o.xmax, a);
  if (Math.abs(m) > 1e-12) {
    const xA = (o.ymin - q) / m;
    const xB = (o.ymax - q) / m;
    lo = Math.max(lo, Math.min(xA, xB));
    hi = Math.min(hi, Math.max(xA, xB));
  } else if (q < o.ymin - 1e-9 || q > o.ymax + 1e-9) {
    return null;
  }
  if (hi - lo < 1e-9) return null;
  return [lo, hi];
}

export function piano(w: number, h: number, op: OpzPiano): Piano {
  return new Piano(w, h, op);
}
