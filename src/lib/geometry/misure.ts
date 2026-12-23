// Gli attrezzi per disegnare le misure: le scale delle unità, i cubi che
// spiegano perché i salti valgono 10, 100 o 1000, il goniometro, l'orologio
// e il righello.
//
// Come sempre, chi li usa parla nel linguaggio dell'argomento, non in pixel:
// si scrive `orologio(c, r, 1, 30)` e le lancette finiscono dove devono, si
// scrive `scalaUnita([...], 10)` e le frecce dei salti sono scritte dal
// fattore. Un orologio che segna l'ora sbagliata non è esprimibile.
import { type Prim, type Punto, type Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const RAD = Math.PI / 180;

// ---------------------------------------------------------------------------
// La scala delle unità
// ---------------------------------------------------------------------------

export type OpzScala = {
  // Il fattore fra un gradino e il successivo: 10 per le lunghezze, 100 per
  // le superfici, 1000 per i volumi.
  fattore: number;
  // L'unità di base, scritta più in grande delle altre.
  base?: string;
  // Due unità da collegare con un salto evidenziato, per mostrare una
  // conversione: ['km', 'm'] disegna la freccia da una all'altra.
  salto?: [string, string];
  // Un gradino che nella scala non esiste (fra tonnellata e chilogrammo).
  vuoto?: number;
  corpo?: number;
};

// Le unità in fila, con le frecce del salto sopra e sotto. Il testo della
// freccia (× 10, × 100, ...) è calcolato dal fattore, non scritto a mano.
export function scalaUnita(x: number, y: number, larghezza: number, unita: string[], op: OpzScala): Prim[] {
  if (unita.length < 2) throw new Error('una scala ha almeno due unità');
  if (op.fattore < 2) throw new Error('il fattore di una scala è almeno 2');
  const out: Prim[] = [];
  const passo = larghezza / (unita.length - 1);
  const posizione = (u: string) => x + unita.indexOf(u) * passo;
  const corpo = op.corpo ?? 13;

  unita.forEach((u, i) => {
    const cx = x + i * passo;
    const vuota = op.vuoto === i;
    const base = u === op.base;
    if (vuota) {
      // Il gradino che non esiste: si disegna, ma vuoto, perché il salto
      // vada contato lo stesso.
      out.push({ t: 'linea', da: P(cx - 8, y), a: P(cx + 8, y), tinta: 'tenue', spessore: 1.6, tratteggio: true });
      return;
    }
    out.push({
      t: 'testo', p: P(cx, y + 5), testo: u,
      corpo: base ? corpo + 3 : corpo, peso: 'forte',
      tinta: base ? 'rosso' : 'base', ancora: 'mezzo',
    });
  });

  // Le frecce fra un gradino e l'altro: in giù si moltiplica, in su si divide.
  const etichetta = `× ${op.fattore}`;
  const etichettaSu = `: ${op.fattore}`;
  for (let i = 0; i < unita.length - 1; i++) {
    const a = x + i * passo;
    const b = x + (i + 1) * passo;
    out.push({ t: 'freccia', da: P(a + 12, y - 22), a: P(b - 12, y - 22), tinta: 'verde', spessore: 1.5 });
    out.push({ t: 'freccia', da: P(b - 12, y + 24), a: P(a + 12, y + 24), tinta: 'viola', spessore: 1.5 });
  }
  out.push({ t: 'testo', p: P(x + larghezza / 2, y - 30), testo: etichetta, corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  out.push({ t: 'testo', p: P(x + larghezza / 2, y + 44), testo: etichettaSu, corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });

  // Il salto evidenziato di una conversione, con quanti gradini vale.
  if (op.salto) {
    const [da, a] = op.salto;
    const ia = unita.indexOf(da);
    const ib = unita.indexOf(a);
    if (ia < 0 || ib < 0) throw new Error(`il salto nomina unità che non sono nella scala: ${da}, ${a}`);
    const gradini = Math.abs(ib - ia);
    const quanto = Math.pow(op.fattore, gradini);
    const verso = ib > ia ? '×' : ':';
    out.push({
      t: 'freccia', da: P(posizione(da), y + 62), a: P(posizione(a), y + 62),
      tinta: 'rosso', spessore: 2.4,
    });
    out.push({
      t: 'testo', p: P((posizione(da) + posizione(a)) / 2, y + 80),
      testo: `${gradini} ${gradini === 1 ? 'gradino' : 'gradini'}: ${verso} ${quanto}`,
      corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo',
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Quadrati e cubi divisi in unità
// ---------------------------------------------------------------------------

// Un quadrato diviso in n × n parti: è l'immagine del perché le superfici
// saltano di n², non di n.
export function quadratoDiviso(x: number, y: number, lato: number, n: number, op: { riempi?: Tinta } = {}): Prim[] {
  if (n < 1 || !Number.isInteger(n)) throw new Error('le divisioni si contano in numeri interi');
  const out: Prim[] = [];
  const c = lato / n;
  out.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + lato), P(x, y + lato)], riempi: op.riempi ?? 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  for (let i = 1; i < n; i++) {
    out.push({ t: 'linea', da: P(x + c * i, y), a: P(x + c * i, y + lato), tinta: 'tenue', spessore: 0.9 });
    out.push({ t: 'linea', da: P(x, y + c * i), a: P(x + lato, y + c * i), tinta: 'tenue', spessore: 0.9 });
  }
  return out;
}

// Un cubo in proiezione obliqua, con le tre facce visibili divise in n parti
// per lato: l'immagine del perché i volumi saltano di n³.
export function cuboDiviso(
  x: number, y: number, lato: number, n: number,
  op: { riempi?: Tinta; sfalso?: number } = {},
): Prim[] {
  if (n < 1 || !Number.isInteger(n)) throw new Error('le divisioni si contano in numeri interi');
  const out: Prim[] = [];
  const s = op.sfalso ?? lato * 0.34;
  const c = lato / n;
  // La faccia davanti.
  out.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + lato), P(x, y + lato)], riempi: op.riempi ?? 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  // La faccia di sopra.
  out.push({ t: 'poly', punti: [P(x, y), P(x + s, y - s), P(x + lato + s, y - s), P(x + lato, y)], riempi: 'chiaro', bordo: 'base', spessore: 2, chiusa: true });
  // La faccia di destra.
  out.push({ t: 'poly', punti: [P(x + lato, y), P(x + lato + s, y - s), P(x + lato + s, y + lato - s), P(x + lato, y + lato)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  // Le divisioni, sulle tre facce.
  for (let i = 1; i < n; i++) {
    const d = c * i;
    // davanti
    out.push({ t: 'linea', da: P(x + d, y), a: P(x + d, y + lato), tinta: 'tenue', spessore: 0.8 });
    out.push({ t: 'linea', da: P(x, y + d), a: P(x + lato, y + d), tinta: 'tenue', spessore: 0.8 });
    // sopra
    const k = (s / lato) * d;
    out.push({ t: 'linea', da: P(x + d, y), a: P(x + d + s, y - s), tinta: 'inchiostroTenue', spessore: 0.8 });
    out.push({ t: 'linea', da: P(x + k, y - k), a: P(x + lato + k, y - k), tinta: 'inchiostroTenue', spessore: 0.8 });
    // destra
    out.push({ t: 'linea', da: P(x + lato + k, y - k), a: P(x + lato + k, y + lato - k), tinta: 'tenue', spessore: 0.8 });
    out.push({ t: 'linea', da: P(x + lato, y + d), a: P(x + lato + s, y + d - s), tinta: 'tenue', spessore: 0.8 });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Il goniometro
// ---------------------------------------------------------------------------

// Un semicerchio graduato, con le tacche ogni 10° e i numeri ogni 30°.
// L'angolo da mostrare è disegnato dai suoi gradi, non a occhio.
export function goniometro(
  c: Punto, r: number,
  op: { angolo?: number; passo?: number; numeriOgni?: number } = {},
): Prim[] {
  const out: Prim[] = [];
  const passo = op.passo ?? 10;
  const numeriOgni = op.numeriOgni ?? 30;
  const punto = (g: number, raggio: number): Punto => P(c.x + raggio * Math.cos(g * RAD), c.y - raggio * Math.sin(g * RAD));
  // Il corpo del goniometro.
  const A = punto(0, r);
  const B = punto(180, r);
  out.push({ t: 'path', d: `M ${B.x} ${B.y} A ${r} ${r} 0 0 1 ${A.x} ${A.y} Z`, riempi: 'pieno', bordo: 'base', spessore: 1.8 });
  // Le tacche.
  for (let g = 0; g <= 180; g += passo) {
    const grossa = g % numeriOgni === 0;
    const da = punto(g, r - (grossa ? 13 : 7));
    const a = punto(g, r);
    out.push({ t: 'linea', da, a, tinta: 'base', spessore: grossa ? 1.4 : 0.9 });
    if (grossa) {
      const e = punto(g, r - 24);
      // Lo 0 e il 180 stanno sulla riga di base, dove passa il raggio: come
      // su un goniometro vero, si stampano poco più in alto.
      const suBordo = g === 0 || g === 180;
      out.push({ t: 'testo', p: P(e.x, e.y + (suBordo ? -6 : 4)), testo: String(g), corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
    }
  }
  // Il centro, da appoggiare sul vertice.
  out.push({ t: 'cerchio', c, r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
  // L'angolo misurato, se richiesto.
  if (op.angolo !== undefined) {
    const g = op.angolo;
    if (g < 0 || g > 180) throw new Error('il goniometro misura da 0 a 180 gradi');
    out.push({ t: 'linea', da: c, a: punto(0, r + 16), tinta: 'rosso', spessore: 2.2 });
    out.push({ t: 'linea', da: c, a: punto(g, r + 16), tinta: 'rosso', spessore: 2.2 });
    out.push({ t: 'angolo', v: c, a: punto(0, 1), b: punto(g, 1), r: Math.min(20, r * 0.3), tinta: 'rosso' });
    // La scritta va FUORI, oltre la punta del raggio: sulla bisettrice di un
    // angolo stretto finirebbe sopra il raggio stesso.
    const scritto = String(Math.round(g * 10) / 10).replace('.', ',');
    const e = punto(g, r + 32);
    out.push({ t: 'testo', p: P(e.x, e.y + 4), testo: `${scritto}°`, corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  }
  return out;
}

// ---------------------------------------------------------------------------
// L'orologio
// ---------------------------------------------------------------------------

// Le lancette sono calcolate dall'ora: quella delle ore avanza anche con i
// minuti, come in un orologio vero. Un orologio che segna un'ora diversa da
// quella chiesta non è esprimibile.
export function orologio(c: Punto, r: number, ore: number, minuti: number): Prim[] {
  if (minuti < 0 || minuti >= 60) throw new Error('i minuti vanno da 0 a 59');
  if (ore < 0 || ore > 23) throw new Error('le ore vanno da 0 a 23');
  const out: Prim[] = [];
  out.push({ t: 'cerchio', c, r, riempi: 'chiaro', bordo: 'base', spessore: 2.2 });
  // Le dodici tacche e i quattro numeri.
  for (let i = 0; i < 60; i++) {
    const g = 90 - i * 6;
    const grossa = i % 5 === 0;
    const da = P(c.x + (r - (grossa ? 9 : 4)) * Math.cos(g * RAD), c.y - (r - (grossa ? 9 : 4)) * Math.sin(g * RAD));
    const a = P(c.x + r * Math.cos(g * RAD), c.y - r * Math.sin(g * RAD));
    out.push({ t: 'linea', da, a, tinta: grossa ? 'inchiostro' : 'inchiostroTenue', spessore: grossa ? 1.6 : 0.8 });
  }
  for (const [n, g] of [[12, 90], [3, 0], [6, -90], [9, 180]] as [number, number][]) {
    const p = P(c.x + (r - 20) * Math.cos(g * RAD), c.y - (r - 20) * Math.sin(g * RAD));
    out.push({ t: 'testo', p: P(p.x, p.y + 5), testo: String(n), corpo: 12, peso: 'forte', tinta: 'inchiostro', ancora: 'mezzo' });
  }
  // La lancetta dei minuti: 6 gradi al minuto.
  const gm = 90 - minuti * 6;
  out.push({ t: 'linea', da: c, a: P(c.x + (r - 16) * Math.cos(gm * RAD), c.y - (r - 16) * Math.sin(gm * RAD)), tinta: 'blu', spessore: 2.4 });
  // La lancetta delle ore: 30 gradi all'ora, più mezzo grado al minuto.
  const go = 90 - ((ore % 12) * 30 + minuti * 0.5);
  out.push({ t: 'linea', da: c, a: P(c.x + (r - 34) * Math.cos(go * RAD), c.y - (r - 34) * Math.sin(go * RAD)), tinta: 'rosso', spessore: 3.4 });
  out.push({ t: 'cerchio', c, r: 3.5, riempi: 'inchiostro', bordo: 'inchiostro', spessore: 1 });
  return out;
}

// ---------------------------------------------------------------------------
// Il righello
// ---------------------------------------------------------------------------

// Un righello con le sue tacche. `sensibilita` è la distanza fra due tacche
// contigue, espressa nell'unità della scala: cambiarla cambia davvero quante
// tacche compaiono, perché è questo che la lezione vuole far vedere.
export function righello(
  x: number, y: number, larghezza: number, altezza: number,
  da: number, a: number, sensibilita: number,
  op: { numeriOgni?: number; unita?: string } = {},
): Prim[] {
  if (sensibilita <= 0) throw new Error('la sensibilità è una distanza positiva');
  if (a <= da) throw new Error('il righello va da un numero minore a uno maggiore');
  const out: Prim[] = [];
  const X = (v: number) => x + ((v - da) / (a - da)) * larghezza;
  out.push({ t: 'poly', punti: [P(x, y), P(x + larghezza, y), P(x + larghezza, y + altezza), P(x, y + altezza)], riempi: 'pienoOcra', bordo: 'base', spessore: 1.8, chiusa: true });
  const numeriOgni = op.numeriOgni ?? 1;
  const n = Math.round((a - da) / sensibilita);
  // Le tacche piccole possono essere centinaia: messe in un tracciato solo
  // pesano un decimo di quanto peserebbero come linee separate.
  let minute = '';
  for (let i = 0; i <= n; i++) {
    const v = da + i * sensibilita;
    const numerata = Math.abs(v / numeriOgni - Math.round(v / numeriOgni)) < 1e-9;
    if (numerata) {
      out.push({ t: 'linea', da: P(X(v), y), a: P(X(v), y + 14), tinta: 'base', spessore: 1.4 });
      out.push({ t: 'testo', p: P(X(v), y + 27), testo: String(Math.round(v)), corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
    } else {
      minute += `M ${X(v).toFixed(1)} ${y} L ${X(v).toFixed(1)} ${y + 8} `;
    }
  }
  if (minute) out.push({ t: 'path', d: minute.trim(), bordo: 'base', spessore: 0.8 });
  if (op.unita) {
    out.push({ t: 'testo', p: P(x + larghezza + 8, y + altezza / 2), testo: op.unita, corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  }
  return out;
}
