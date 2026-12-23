// Le figure del capitolo sulle funzioni (liceo, primo anno).
//
// Ogni curva è disegnata dalla sua formula, ogni punto speciale (zero,
// massimo, punto d'incontro, punto simmetrico) viene da un conto di
// funzioni.ts. I test rileggono il disegno con mezzi propri: le tacche degli
// assi danno la scala, e i punti delle curve devono soddisfare le formule
// scritte nel test.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { numero, piano, type OpzPiano, type Piano } from './piano';
import { componi, inversaAffine, trasforma, zeri, type Funzione } from './funzioni';
import { numeroZero } from './figureEquazioniLiceo';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}

type Finestra = { xmin: number; xmax: number; ymin: number; ymax: number };

// Un piano dentro una parte del riquadro, per affiancare due grafici.
function pannello(wTot: number, h: number, x: number, larghezza: number, op: OpzPiano): Piano {
  return piano(wTot, h, { ...op, margine: { su: 40, giu: 26, ...(op.margine ?? {}), sx: x + 26, dx: wTot - x - larghezza + 20 } });
}

// Due pannelli affiancati in una figura sola, ciascuno con il suo titolo.
function coppia(w: number, h: number, disegna: ((p: Piano, x: number) => void)[], o: Finestra[], op: Omit<OpzPiano, keyof Finestra>[] = []): Prim[] {
  const prims: Prim[] = [];
  const largo = w / disegna.length;
  disegna.forEach((f, i) => {
    const x = i * largo;
    const p = pannello(w, h, x, largo, { ...o[i], numeriY: false, ...(op[i] ?? {}) });
    f(p, x);
    prims.push(...p.prims);
  });
  return prims;
}

// Una curva colorata secondo il segno: verde dove sta sopra l'asse x, rosso
// dove sta sotto. I pezzi si tagliano negli zeri calcolati.
function curvaSegni(p: Piano, f: Funzione, o: Finestra): number[] {
  const z = zeri(f, o.xmin, o.xmax);
  const tagli = [o.xmin, ...z, o.xmax];
  for (let i = 0; i + 1 < tagli.length; i++) {
    const m = (tagli[i] + tagli[i + 1]) / 2;
    p.curva(f, { da: tagli[i], a: tagli[i + 1], tinta: f(m) > 0 ? 'verde' : 'rosso', spessore: 2.6, campioni: 60 });
  }
  return z;
}

// ---------------------------------------------------------------------------
// I numeri delle lezioni, scritti una volta sola
// ---------------------------------------------------------------------------

export const DIAGRAMMA = { A: [-2, -1, 0, 1, 2], B: [0, 1, 2, 3, 4], f: (x: number) => x * x };
export const DIAGRAMMA_ESERCIZIO = { A: ['a', 'b', 'c'], B: ['1', '2', '3'], frecce: [[0, 0], [0, 1], [1, 2]] as [number, number][] };
export const ZERI_SEGNO: Funzione = (x) => ((x + 2) * (x - 1) * (x - 3)) / 2;
export const CUBICA: Funzione = (x) => x * x * x - 3 * x;
export const ESERCIZIO_ZERI: Funzione = (x) => (x * x * x - 4 * x) / 2;
export const AFFINE = { m: 2, q: 1 };
export const COMPOSIZIONE = { x: 2, g: (x: number) => x + 1, f: (x: number) => x * x };
export const VERIFICA: Funzione = (x) => (x >= -3 ? Math.sqrt(x + 3) - 1 : NaN);

// ---------------------------------------------------------------------------
// 119. Che cos'è una funzione: dominio, codominio, immagine
// ---------------------------------------------------------------------------

// Un diagramma a frecce: due ovali, gli elementi, una freccia da ogni x alla
// sua immagine. Gli elementi raggiunti sono in verde, gli altri in grigio.
function diagramma(A: string[], B: string[], frecce: [number, number][], op: { raggiunti?: boolean } = {}): Prim[] {
  const out: Prim[] = [];
  const cx = [100, 320];
  const cy = 150;
  for (const x of cx) out.push({ t: 'ellisse', c: P(x, cy), rx: 56, ry: 100, riempi: 'pieno', bordo: 'blu', spessore: 1.8 });
  const yDi = (n: number, i: number) => d1(cy - 72 + (144 * i) / Math.max(1, n - 1));
  const presi = new Set(frecce.map(([, j]) => j));
  A.forEach((t, i) => out.push(scritta(cx[0], yDi(A.length, i), t, { corpo: 14 })));
  B.forEach((t, j) => out.push(scritta(cx[1], yDi(B.length, j), t, { corpo: 14, tinta: op.raggiunti && !presi.has(j) ? 'tenue' : op.raggiunti ? 'verde' : undefined })));
  for (const [i, j] of frecce) {
    out.push({ t: 'freccia', da: P(cx[0] + 18, yDi(A.length, i)), a: P(cx[1] - 18, yDi(B.length, j)), tinta: 'blu', spessore: 1.6 });
  }
  return out;
}

{
  const { A, B, f } = DIAGRAMMA;
  const frecce = A.map((x, i) => [i, B.indexOf(f(x))] as [number, number]);
  if (frecce.some(([, j]) => j < 0)) throw new Error('un’immagine fuori dal codominio');
  const prims = diagramma(A.map(numero), B.map(numero), frecce, { raggiunti: true });
  prims.push(scritta(210, 22, 'f(x) = x²', { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(100, 274, 'A', { corpo: 14 }));
  prims.push(scritta(100, 294, '', { chiave: 'mat.fl.dominio', corpo: 12, tinta: 'blu' }));
  prims.push(scritta(320, 274, 'B', { corpo: 14 }));
  prims.push(scritta(320, 294, '', { chiave: 'mat.fl.codominio', corpo: 12, tinta: 'blu' }));
  const immagine = [...new Set(A.map(f))].sort((a, b) => a - b);
  prims.push(scritta(392, 120, '', { chiave: 'mat.fl.immagine', corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(392, 142, `{${immagine.map(numero).join('; ')}}`, { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  registra('mat-fl-definizione', fig(480, 310, prims, 'mat.fl.definizioneDid'));
}

// ---------------------------------------------------------------------------
// 120. Il dominio di una funzione reale
// ---------------------------------------------------------------------------

{
  const o: Finestra[] = [{ xmin: -2, xmax: 4, ymin: -1, ymax: 3 }, { xmin: -1, xmax: 5, ymin: -3, ymax: 3 }];
  const prims = coppia(480, 260, [
    (p, x) => {
      p.segmento(-1, 0, 4, 0, { tinta: 'verde', spessore: 5 });
      p.curva((t) => Math.sqrt(t + 1), { da: -1, tinta: 'blu', spessore: 2.6, campioni: 80 });
      p.punto(-1, 0, { tinta: 'verde', r: 5 });
      p.grezza(scritta(x + 120, 16, 'f(x) = √(x + 1)', { corpo: 13, tinta: 'blu' }));
      p.grezza(scritta(x + 120, 248, '', { chiave: 'mat.fl.domF', corpo: 12, tinta: 'verde' }));
    },
    (p, x) => {
      p.segmento(-1, 0, 2, 0, { tinta: 'verde', spessore: 5 });
      p.segmento(2, 0, 5, 0, { tinta: 'verde', spessore: 5 });
      p.rettaVerticale(2, { tinta: 'grigio', spessore: 1.4, tratteggio: true });
      p.curva((t) => 1 / (t - 2), { tinta: 'blu', spessore: 2.6, campioni: 160 });
      p.punto(2, 0, { tinta: 'rosso', r: 5, vuoto: true });
      p.grezza(scritta(x + 120, 16, 'g(x) = 1 / (x − 2)', { corpo: 13, tinta: 'blu' }));
      p.grezza(scritta(x + 120, 248, '', { chiave: 'mat.fl.domG', corpo: 12, tinta: 'verde' }));
    },
  ], o, [{ numeriX: [-1, 1, 2, 3], margine: { giu: 46 } }, { numeriX: [1, 3, 4], margine: { giu: 46 } }]);
  registra('mat-fl-dominio', fig(480, 260, prims, 'mat.fl.dominioDid'));
}

// ---------------------------------------------------------------------------
// 121. Il grafico di una funzione: la prova della retta verticale
// ---------------------------------------------------------------------------

{
  const o: Finestra[] = [{ xmin: -3, xmax: 3, ymin: -3, ymax: 3 }, { xmin: -3, xmax: 3, ymin: -3, ymax: 3 }];
  const prims = coppia(480, 280, [
    (p, x) => {
      p.curva((t) => t * t - 2, { tinta: 'blu', spessore: 2.6, campioni: 100 });
      p.rettaVerticale(1, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
      p.punto(1, -1, { tinta: 'rosso', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.funzione', corpo: 12, tinta: 'verde' }));
    },
    (p, x) => {
      // Una circonferenza di raggio 2: a x = 1 corrispondono due y, ±√3.
      const r = 2;
      p.grezza({ t: 'ellisse', c: p.P(0, 0), rx: d1(Math.abs(p.X(r) - p.X(0))), ry: d1(Math.abs(p.Y(r) - p.Y(0))), bordo: 'blu', spessore: 2.6 });
      p.rettaVerticale(1, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
      p.punto(1, Math.sqrt(r * r - 1), { tinta: 'rosso', r: 5 });
      p.punto(1, -Math.sqrt(r * r - 1), { tinta: 'rosso', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.nonFunzione', corpo: 12, tinta: 'rosso' }));
    },
  ], o, [{ numeriX: [-2, 2], scalaUguale: true }, { numeriX: [-1], scalaUguale: true }]);
  registra('mat-fl-grafico', fig(480, 280, prims, 'mat.fl.graficoDid'));
}

// ---------------------------------------------------------------------------
// 122. Zeri e segno di una funzione
// ---------------------------------------------------------------------------

{
  const o: Finestra = { xmin: -3, xmax: 4, ymin: -4, ymax: 5 };
  const p = piano(440, 340, { ...o, numeriX: false, numeriY: [-2, 2], margine: { giu: 70 } });
  const z = curvaSegni(p, ZERI_SEGNO, o);
  for (const r of z) p.punto(r, 0, { tinta: 'base', r: 4.5, vuoto: true });
  p.grezza(...z.map((r) => numeroZero(p, ZERI_SEGNO, r)));
  // La fascia dei segni, sotto il grafico.
  const tagli = [o.xmin, ...z, o.xmax];
  const yF = 318;
  for (let i = 0; i + 1 < tagli.length; i++) {
    const m = (tagli[i] + tagli[i + 1]) / 2;
    const s = ZERI_SEGNO(m) > 0 ? '+' : '−';
    p.grezza(scritta(p.X(m), yF, s, { corpo: 18, tinta: s === '+' ? 'verde' : 'rosso' }));
  }
  for (const r of z) p.grezza(scritta(p.X(r), yF, '0', { corpo: 13, tinta: 'base' }));
  p.grezza({ t: 'linea', da: P(16, 296), a: P(424, 296), tinta: 'tenue', spessore: 1 });
  // In alto a destra dell'asse y, sopra il massimo e prima del ramo destro.
  p.grezza(scritta(p.X(0.12), p.Y(4.65), 'f(x) = (x + 2)(x − 1)(x − 3) / 2', { corpo: 10, tinta: 'base', ancora: 'inizio' }));
  registra('mat-fl-zeri-segno', p.fine({ chiave: 'mat.fl.zeriSegnoDid' }));
}

// ---------------------------------------------------------------------------
// 123. Crescente e decrescente, massimi e minimi
// ---------------------------------------------------------------------------

{
  const o: Finestra = { xmin: -2.5, xmax: 2.5, ymin: -3, ymax: 3 };
  const p = piano(400, 330, { ...o, passoX: 1, numeriX: [-2, 2], numeriY: [-2, 2], margine: { giu: 64 } });
  p.curva(CUBICA, { tinta: 'blu', spessore: 2.6, campioni: 100 });
  p.punto(-1, CUBICA(-1), { tinta: 'viola', r: 5.5 });
  p.punto(1, CUBICA(1), { tinta: 'viola', r: 5.5 });
  // Sopra il massimo non passa niente; sotto il minimo scende la linea
  // tratteggiata, quindi le sue scritte stanno a sinistra, sotto la curva.
  p.grezza(scritta(p.X(-1), p.Y(CUBICA(-1)) - 30, '', { chiave: 'mat.fl.massimo', corpo: 12, tinta: 'viola' }));
  p.grezza(scritta(p.X(-1), p.Y(CUBICA(-1)) - 14, `(−1; ${numero(CUBICA(-1))})`, { corpo: 11, tinta: 'viola' }));
  p.grezza(scritta(p.X(0.9), p.Y(-2.4), `(1; ${numero(CUBICA(1))})`, { corpo: 11, tinta: 'viola', ancora: 'fine' }));
  p.grezza(scritta(p.X(0.9), p.Y(-2.75), '', { chiave: 'mat.fl.minimo', corpo: 12, tinta: 'viola', ancora: 'fine' }));
  // La fascia sotto: cresce, decresce, cresce, con una freccia per tratto.
  const yF = 300;
  const tratti: [number, number, string, Tinta][] = [[-2.5, -1, 'mat.fl.cresce', 'verde'], [-1, 1, 'mat.fl.decresce', 'rosso'], [1, 2.5, 'mat.fl.cresce', 'verde']];
  for (const [a, b, chiave, tinta] of tratti) {
    const su = chiave === 'mat.fl.cresce';
    p.grezza({ t: 'freccia', da: P(d1(p.X(a) + 10), su ? yF + 8 : yF - 8), a: P(d1(p.X(b) - 10), su ? yF - 8 : yF + 8), tinta, spessore: 2 });
    p.grezza(scritta((p.X(a) + p.X(b)) / 2, yF + 22, '', { chiave, corpo: 11, tinta }));
  }
  for (const v of [-1, 1]) p.grezza({ t: 'linea', da: P(d1(p.X(v)), d1(p.Y(CUBICA(v)) + (v < 0 ? 6 : -6))), a: P(d1(p.X(v)), 286), tinta: 'viola', spessore: 1.2, tratteggio: true });
  p.grezza(scritta(p.X(1.15), p.Y(-2.75), 'f(x) = x³ − 3x', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-fl-crescenza', p.fine({ chiave: 'mat.fl.crescenzaDid' }));
}

// ---------------------------------------------------------------------------
// 124. Iniettiva, suriettiva, biiettiva: la prova della retta orizzontale
// ---------------------------------------------------------------------------

{
  const o: Finestra[] = [{ xmin: -3, xmax: 3, ymin: -2, ymax: 4 }, { xmin: -3, xmax: 3, ymin: -2, ymax: 4 }];
  const quota = 2;
  const prims = coppia(480, 270, [
    (p, x) => {
      const f: Funzione = (t) => t * t - 1;
      p.curva(f, { tinta: 'blu', spessore: 2.6, campioni: 100 });
      p.segmento(-3, quota, 3, quota, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
      for (const r of zeri((t) => f(t) - quota, -3, 3)) p.punto(r, quota, { tinta: 'rosso', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.nonIniettiva', corpo: 12, tinta: 'rosso' }));
      p.grezza(scritta(x + 120, 258, 'f(x) = x² − 1', { corpo: 12, tinta: 'blu' }));
    },
    (p, x) => {
      const f: Funzione = (t) => (t * t * t) / 4;
      p.curva(f, { tinta: 'blu', spessore: 2.6, campioni: 100 });
      p.segmento(-3, quota, 3, quota, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
      for (const r of zeri((t) => f(t) - quota, -3, 3)) p.punto(r, quota, { tinta: 'rosso', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.iniettiva', corpo: 12, tinta: 'verde' }));
      p.grezza(scritta(x + 120, 258, 'g(x) = x³ / 4', { corpo: 12, tinta: 'blu' }));
    },
  ], o, [{ numeriX: [-2, 2], margine: { giu: 46 } }, { numeriX: [-2, 2], margine: { giu: 46 } }]);
  registra('mat-fl-iniettiva', fig(480, 270, prims, 'mat.fl.iniettivaDid'));
}

// ---------------------------------------------------------------------------
// 125. Funzioni pari e dispari
// ---------------------------------------------------------------------------

{
  const o: Finestra[] = [{ xmin: -3, xmax: 3, ymin: -2, ymax: 5 }, { xmin: -3, xmax: 3, ymin: -3.5, ymax: 3.5 }];
  const prims = coppia(480, 280, [
    (p, x) => {
      const f: Funzione = (t) => 4 - t * t;
      p.curva(f, { tinta: 'blu', spessore: 2.6, campioni: 100 });
      const a = 1.5;
      p.segmento(-a, f(a), a, f(a), { tinta: 'viola', spessore: 1.4, tratteggio: true });
      p.punto(-a, f(-a), { tinta: 'viola', r: 5 });
      p.punto(a, f(a), { tinta: 'viola', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.pari', corpo: 12, tinta: 'viola' }));
      p.grezza(scritta(x + 120, 268, 'f(x) = 4 − x²', { corpo: 12, tinta: 'blu' }));
    },
    (p, x) => {
      const f: Funzione = (t) => (t * t * t) / 2;
      p.curva(f, { tinta: 'blu', spessore: 2.6, campioni: 100 });
      const a = 1.5;
      p.segmento(-a, f(-a), a, f(a), { tinta: 'viola', spessore: 1.4, tratteggio: true });
      p.punto(-a, f(-a), { tinta: 'viola', r: 5 });
      p.punto(a, f(a), { tinta: 'viola', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.dispari', corpo: 12, tinta: 'viola' }));
      p.grezza(scritta(x + 120, 268, 'g(x) = x³ / 2', { corpo: 12, tinta: 'blu' }));
    },
  ], o, [{ numeriX: [-1, 1], margine: { giu: 46 } }, { numeriX: [-2, 2], margine: { giu: 46 } }]);
  registra('mat-fl-pari-dispari', fig(480, 280, prims, 'mat.fl.pariDispariDid'));
}

// ---------------------------------------------------------------------------
// 126. Le funzioni elementari: lineare, affine, quadratica
// ---------------------------------------------------------------------------

{
  const o: Finestra = { xmin: -3, xmax: 4, ymin: -3, ymax: 5 };
  const p = piano(400, 330, { ...o, numeriX: [-2, 1, 2, 3], numeriY: [2, 4] });
  p.retta(0.5, 0, { tinta: 'blu', spessore: 2.6 });
  p.retta(-1, 3, { tinta: 'verde', spessore: 2.6 });
  p.curva((t) => t * t - 2, { tinta: 'viola', spessore: 2.6, campioni: 100 });
  // Ogni nome dove la sua linea esce a destra, lontano dalle altre.
  p.grezza(scritta(p.X(3.9), p.Y(3.05), 'y = x / 2', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(3.9), p.Y(2.6), '', { chiave: 'mat.fl.lineare', corpo: 11, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(3.9), p.Y(-1.5), 'y = −x + 3', { corpo: 12, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(3.9), p.Y(-1.95), '', { chiave: 'mat.fl.affine', corpo: 11, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(0.3), p.Y(-2.35), 'y = x² − 2', { corpo: 12, tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.3), p.Y(-2.8), '', { chiave: 'mat.fl.quadratica', corpo: 11, tinta: 'viola', ancora: 'inizio' }));
  registra('mat-fl-elementari', p.fine({ chiave: 'mat.fl.elementariDid' }));
}

// ---------------------------------------------------------------------------
// 127. Funzioni razionali e irrazionali: l'iperbole y = 1/x e la radice
// ---------------------------------------------------------------------------

{
  const o: Finestra[] = [{ xmin: -4, xmax: 4, ymin: -4, ymax: 4 }, { xmin: -1, xmax: 7, ymin: -1, ymax: 4 }];
  const prims = coppia(480, 260, [
    (p, x) => {
      p.curva((t) => 1 / t, { tinta: 'blu', spessore: 2.6, campioni: 100 });
      p.grezza(scritta(x + 120, 16, 'y = 1 / x', { corpo: 13, tinta: 'blu' }));
      p.grezza(scritta(x + 120, 250, '', { chiave: 'mat.fl.iperbole', corpo: 12, tinta: 'blu' }));
    },
    (p, x) => {
      p.curva((t) => Math.sqrt(t), { da: 0, tinta: 'verde', spessore: 2.6, campioni: 100 });
      p.punto(0, 0, { tinta: 'verde', r: 4.5 });
      p.punto(4, 2, { tinta: 'verde', r: 4.5 });
      p.grezza(scritta(p.X(4) + 6, p.Y(2) - 12, '(4; 2)', { corpo: 11, tinta: 'verde', ancora: 'fine' }));
      p.grezza(scritta(x + 120, 16, 'y = √x', { corpo: 13, tinta: 'verde' }));
      p.grezza(scritta(x + 120, 250, '', { chiave: 'mat.fl.radice', corpo: 12, tinta: 'verde' }));
    },
  ], o, [{ numeriX: [1, 2, 3], margine: { giu: 44 } }, { numeriX: [1, 4], margine: { giu: 44 } }]);
  registra('mat-fl-razionali-irrazionali', fig(480, 260, prims, 'mat.fl.razionaliDid'));
}

// ---------------------------------------------------------------------------
// 128. Il valore assoluto e le funzioni definite a tratti
// ---------------------------------------------------------------------------

export const A_TRATTI = { taglio: 1, sinistra: (x: number) => -x, destra: (x: number) => x + 1 };
{
  const o: Finestra[] = [{ xmin: -2, xmax: 4, ymin: -1, ymax: 4 }, { xmin: -2, xmax: 4, ymin: -2, ymax: 4 }];
  const prims = coppia(480, 270, [
    (p, x) => {
      // |x − 1| è fatta di due pezzi di retta: bastano tre punti.
      p.spezzata([[-2, 3], [1, 0], [4, 3]], { tinta: 'blu', spessore: 2.6 });
      p.punto(1, 0, { tinta: 'blu', r: 4.5 });
      p.grezza(scritta(x + 120, 16, 'y = |x − 1|', { corpo: 13, tinta: 'blu' }));
      p.grezza(scritta(x + 120, 258, '', { chiave: 'mat.fl.valoreAssoluto', corpo: 12, tinta: 'blu' }));
    },
    (p, x) => {
      const { taglio, sinistra, destra } = A_TRATTI;
      // Due pezzi di retta, ciascuno fino al bordo della finestra.
      p.spezzata([[-2, sinistra(-2)], [taglio, sinistra(taglio)]], { tinta: 'blu', spessore: 2.6 });
      p.spezzata([[taglio, destra(taglio)], [3, destra(3)]], { tinta: 'verde', spessore: 2.6 });
      // A sinistra il pallino è vuoto (x = 1 non sta in quel pezzo), a destra pieno.
      p.punto(taglio, sinistra(taglio), { tinta: 'blu', r: 5, vuoto: true });
      p.punto(taglio, destra(taglio), { tinta: 'verde', r: 5 });
      p.grezza(scritta(x + 120, 16, '', { chiave: 'mat.fl.aTratti', corpo: 12, tinta: 'base' }));
      p.grezza(scritta(x + 26, 240, '', { chiave: 'mat.fl.trattoSin', corpo: 11, tinta: 'blu', ancora: 'inizio' }));
      p.grezza(scritta(x + 26, 258, '', { chiave: 'mat.fl.trattoDes', corpo: 11, tinta: 'verde', ancora: 'inizio' }));
    },
  ], o, [{ numeriX: [-1, 1, 2, 3], margine: { giu: 46 } }, { numeriX: [-1, 1, 2, 3], margine: { giu: 46 } }]);
  registra('mat-fl-valore-assoluto', fig(480, 270, prims, 'mat.fl.valoreAssolutoDid'));
}

// ---------------------------------------------------------------------------
// 129. Traslazioni: f(x − p) + s
// ---------------------------------------------------------------------------

export const TRASLAZIONE = { p: 2, s: 1 };
{
  const base: Funzione = (x) => x * x;
  const g = trasforma(base, TRASLAZIONE);
  const o: Finestra = { xmin: -3, xmax: 5, ymin: -1, ymax: 6 };
  const p = piano(400, 320, { ...o, numeriX: [-2, -1, 1, 2, 3, 4], numeriY: [2, 4] });
  p.curva(base, { tinta: 'grigio', spessore: 2, tratteggio: true, campioni: 100 });
  p.curva(g, { tinta: 'blu', spessore: 2.6, campioni: 100 });
  const { p: dx, s: dy } = TRASLAZIONE;
  p.punto(0, 0, { tinta: 'grigio', r: 4.5 });
  p.punto(dx, dy, { tinta: 'blu', r: 4.5 });
  p.freccia(0.2, 0, dx - 0.15, 0, { tinta: 'rosso', spessore: 2 });
  p.freccia(dx, 0.05, dx, dy - 0.2, { tinta: 'rosso', spessore: 2 });
  p.grezza(scritta(p.X(1.6), p.Y(0) + 34, '', { chiave: 'mat.fl.destra', corpo: 11, tinta: 'rosso' }));
  p.grezza(scritta(p.X(dx) + 8, p.Y(dy / 2), '', { chiave: 'mat.fl.alto', corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-2.9), p.Y(2.2), 'y = x²', { corpo: 12, tinta: 'grigio', ancora: 'inizio' }));
  p.grezza(scritta(p.X(4.95), p.Y(1), 'y = (x − 2)² + 1', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  registra('mat-fl-traslazioni', p.fine({ chiave: 'mat.fl.traslazioniDid' }));
}

// ---------------------------------------------------------------------------
// 130. Dilatazioni e simmetrie: k · f(x), −f(x), f(−x)
// ---------------------------------------------------------------------------

{
  const base: Funzione = (x) => (x >= 0 ? Math.sqrt(x) : NaN);
  const o: Finestra = { xmin: -5, xmax: 5, ymin: -3, ymax: 5 };
  const p = piano(420, 330, { ...o, numeriX: [-4, -2, 2, 4], numeriY: [-2, 2, 4] });
  const curve: [Funzione, Tinta, string, number, number, 'inizio' | 'fine'][] = [
    [base, 'grigio', 'y = √x', 4.9, 1.55, 'fine'],
    [trasforma(base, { k: 2 }), 'blu', 'y = 2√x', 1.3, 3.6, 'inizio'],
    [trasforma(base, { k: -1 }), 'rosso', 'y = −√x', 4.9, -2.6, 'fine'],
    [trasforma(base, { h: -1 }), 'verde', 'y = √(−x)', -4.9, 2.6, 'inizio'],
  ];
  for (const [f, tinta, testo, lx, ly, ancora] of curve) {
    // Si campiona solo il dominio (x ≥ 0, o x ≤ 0 per √(−x)): punti
    // risparmiati, perché la figura stampata deve restare sotto i 12000 caratteri.
    const dominio = tinta === 'verde' ? { da: o.xmin, a: 0 } : { da: 0, a: o.xmax };
    p.curva(f, { ...dominio, tinta, spessore: tinta === 'grigio' ? 2 : 2.6, tratteggio: tinta === 'grigio', campioni: 80 });
    p.grezza(scritta(p.X(lx), p.Y(ly), testo, { corpo: 12, tinta, ancora }));
  }
  registra('mat-fl-dilatazioni', p.fine({ chiave: 'mat.fl.dilatazioniDid' }));
}

// ---------------------------------------------------------------------------
// 131. La composizione: prima g, poi f (e l'ordine conta)
// ---------------------------------------------------------------------------

function macchina(x: number, y: number, testo: string, tinta: Tinta): Prim[] {
  return [
    { t: 'poly', punti: [P(x - 52, y - 20), P(x + 52, y - 20), P(x + 52, y + 20), P(x - 52, y + 20)], riempi: tinta === 'blu' ? 'pieno' : 'pienoVerde', bordo: tinta, spessore: 2, chiusa: true },
    scritta(x, y, testo, { corpo: 13, tinta }),
  ];
}
{
  const { x, g, f } = COMPOSIZIONE;
  const prims: Prim[] = [];
  const righe: { y: number; prima: [Funzione, string, Tinta]; poi: [Funzione, string, Tinta]; titolo: string }[] = [
    { y: 70, prima: [g, 'g(x) = x + 1', 'blu'], poi: [f, 'f(x) = x²', 'verde'], titolo: `f(g(${x})) = ${componi(f, g)(x)}` },
    { y: 190, prima: [f, 'f(x) = x²', 'verde'], poi: [g, 'g(x) = x + 1', 'blu'], titolo: `g(f(${x})) = ${componi(g, f)(x)}` },
  ];
  for (const r of righe) {
    const y1 = r.prima[0](x);
    const y2 = r.poi[0](y1);
    prims.push(scritta(20, r.y - 44, r.titolo, { corpo: 14, ancora: 'inizio' }));
    prims.push(scritta(34, r.y, numero(x), { corpo: 16 }));
    prims.push({ t: 'freccia', da: P(48, r.y), a: P(84, r.y), tinta: 'base', spessore: 1.8 });
    prims.push(...macchina(140, r.y, r.prima[1], r.prima[2]));
    prims.push({ t: 'freccia', da: P(196, r.y), a: P(232, r.y), tinta: 'base', spessore: 1.8 });
    prims.push(scritta(250, r.y, numero(y1), { corpo: 16 }));
    prims.push({ t: 'freccia', da: P(266, r.y), a: P(302, r.y), tinta: 'base', spessore: 1.8 });
    prims.push(...macchina(358, r.y, r.poi[1], r.poi[2]));
    prims.push({ t: 'freccia', da: P(414, r.y), a: P(444, r.y), tinta: 'base', spessore: 1.8 });
    prims.push(scritta(462, r.y, numero(y2), { corpo: 16, tinta: 'rosso' }));
  }
  registra('mat-fl-composizione', fig(480, 240, prims, 'mat.fl.composizioneDid'));
}

// ---------------------------------------------------------------------------
// 132. La funzione inversa: il grafico allo specchio della retta y = x
// ---------------------------------------------------------------------------

{
  const { m, q } = AFFINE;
  const inv = inversaAffine(m, q);
  const o: Finestra = { xmin: -2, xmax: 5, ymin: -2, ymax: 5 };
  // Niente « 1 » sull'asse y: lì lo attraversa la retta blu.
  const p = piano(340, 340, { ...o, scalaUguale: true, numeriX: [-1, 1, 2, 3, 4], numeriY: [-1, 2, 3, 4] });
  p.retta(1, 0, { tinta: 'grigio', spessore: 1.6, tratteggio: true });
  p.retta(m, q, { tinta: 'blu', spessore: 2.6 });
  p.retta(inv.m, inv.q, { tinta: 'verde', spessore: 2.6 });
  const a = 1;
  const b = m * a + q;
  p.segmento(a, b, b, a, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  p.punto(a, b, { tinta: 'blu', r: 5 });
  p.punto(b, a, { tinta: 'verde', r: 5 });
  p.grezza(scritta(p.X(a) + 10, p.Y(b) - 4, `(${a}; ${b})`, { corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(b) + 8, p.Y(a) + 12, `(${b}; ${a})`, { corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-1.9), p.Y(4.6), 'y = 2x + 1', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(4.9), p.Y(0.35), 'y = (x − 1) / 2', { corpo: 12, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(4.9), p.Y(3.6), 'y = x', { corpo: 12, tinta: 'grigio', ancora: 'fine' }));
  registra('mat-fl-inversa', p.fine({ chiave: 'mat.fl.inversaDid' }));
}

// ---------------------------------------------------------------------------
// 133. Verifica: la carta d'identità di una funzione, letta dal grafico
// ---------------------------------------------------------------------------

{
  const o: Finestra = { xmin: -4, xmax: 5, ymin: -2, ymax: 3 };
  const p = piano(400, 260, { ...o, numeriX: [-1, 1, 3], numeriY: [-1, 1, 2] });
  p.curva(VERIFICA, { da: -3, tinta: 'blu', spessore: 2.6, campioni: 100 });
  p.punto(-3, VERIFICA(-3), { tinta: 'blu', r: 4.5 });
  // Il −3, dove comincia la curva, a sinistra della sua tacca.
  p.grezza({ t: 'testo', p: P(d1(p.X(-3) - 4), d1(p.Y(0) + 16)), testo: '−3', corpo: 11, ancora: 'fine' });
  registra('mat-fl-verifica', p.fine({ chiave: 'mat.fl.verificaDid' }));
}

// ---------------------------------------------------------------------------
// Le figure degli esercizi
// ---------------------------------------------------------------------------

// Un diagramma a frecce da giudicare: a ha due frecce, c nessuna.
{
  const { A, B, frecce } = DIAGRAMMA_ESERCIZIO;
  const prims = diagramma(A, B, frecce);
  prims.push(scritta(100, 274, 'A', { corpo: 14 }));
  prims.push(scritta(320, 274, 'B', { corpo: 14 }));
  registra('es-mat-fl-diagramma', fig(420, 290, prims));
}

// Un grafico da leggere: quanti zeri, dove è positiva.
{
  const o: Finestra = { xmin: -3, xmax: 3, ymin: -3, ymax: 3 };
  const z = zeri(ESERCIZIO_ZERI, o.xmin, o.xmax);
  const p = piano(320, 300, { ...o, numeriY: [-2, 2], numeriX: [-3, -1, 1, 3] });
  p.curva(ESERCIZIO_ZERI, { tinta: 'blu', spessore: 2.6, campioni: 100 });
  p.grezza(...z.filter((r) => r !== 0).map((r) => numeroZero(p, ESERCIZIO_ZERI, r)));
  registra('es-mat-fl-grafico', p.fine());
}
