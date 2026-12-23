// Le figure dei capitoli « Vettori » e « Geometria analitica » (liceo, secondo
// anno): frecce uguali e opposte, la regola del parallelogramma, il prodotto
// per un numero, le componenti, la distanza Lugano–Bellinzona sulle coordinate
// svizzere, una base obliqua, vettori collineari e no, un vettore nello
// spazio, il prodotto scalare; poi il determinante come area, la retta in
// forma parametrica e cartesiana, due rette, la distanza di un punto da una
// retta, la circonferenza, la circonferenza per tre punti, le tre posizioni di
// una retta e la tangente, con le due figure delle verifiche.
//
// I numeri vengono da vettori.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano, type Piano } from './piano';
import { clipLine } from './vec';
import {
  angolo, areaParallelogramma, circonferenzaPerTrePunti, combinazione, determinante, distanza, distanzaPuntoRetta,
  parametricaDaCartesiana, perNumero, piedePerpendicolare, posizioneRette, posizioneRettaCirconferenza, puntoDellaRetta,
  somma, tangenteNelPunto, vettore, type Circ, type Retta, type V, type V3,
} from './vettori';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

// Il nome di un vettore con la freccia sopra, scritto a pezzi: « →a », « + »,
// « →b » diventa a⃗ + b⃗. La freccia è disegnata (una linea e una punta), non
// affidata a un carattere che non tutti i caratteri tipografici hanno.
// (x; y) è il centro della scritta, in coordinate del piano.
export function nomeVettore(p: Piano, x: number, y: number, pezzi: string[], tinta: Tinta = 'base', corpo = 14): void {
  const larg = (s: string): number => (s.startsWith('→') ? s.length - 1 : s.length) * corpo * 0.55;
  const gap = 3;
  const tot = pezzi.reduce((s, q) => s + larg(q), 0) + gap * (pezzi.length - 1);
  let cx = p.X(x) - tot / 2;
  const cy = p.Y(y);
  for (const q of pezzi) {
    const w = larg(q);
    const vett = q.startsWith('→');
    const mx = cx + w / 2;
    p.grezza(scritta(mx, cy, vett ? q.slice(1) : q, { corpo, tinta, corsivo: vett }));
    if (vett) {
      const ya = d1(cy - corpo * 0.8);
      const x0 = d1(mx - w / 2 + 1);
      const x1 = d1(mx + w / 2 + 1.5);
      p.grezza(
        { t: 'linea', da: P(x0, ya), a: P(d1(x1 - 2.5), ya), tinta, spessore: 1.2 },
        { t: 'poly', punti: [P(d1(x1 + 1), ya), P(d1(x1 - 3), d1(ya - 2.5)), P(d1(x1 - 3), d1(ya + 2.5))], riempi: tinta },
      );
    }
    cx += w + gap;
  }
}

// Una freccia da A a B in coordinate del piano: è così che si disegna un vettore.
function frecciaV(p: Piano, A: V, B: V, tinta: Tinta, spessore = 2.6): void {
  p.freccia(A.x, A.y, B.x, B.y, { tinta, spessore });
}

// Una retta ax + by + c = 0 disegnata da bordo a bordo della finestra.
function disegnaRetta(p: Piano, r: Retta, box: { xmin: number; xmax: number; ymin: number; ymax: number }, op: { tinta?: Tinta; spessore?: number; tratteggio?: boolean } = {}): [V, V] {
  const par = parametricaDaCartesiana(r);
  const s = clipLine({ p: par.p, d: par.v }, box);
  if (!s) throw new Error('la retta non attraversa la finestra');
  p.segmento(s[0].x, s[0].y, s[1].x, s[1].y, { tinta: op.tinta ?? 'blu', spessore: op.spessore ?? 2.4, tratteggio: op.tratteggio });
  return s;
}

// Una circonferenza in coordinate del piano (il piano ha la scala uguale).
function disegnaCirc(p: Piano, c: Circ, tinta: Tinta, spessore = 2.4): void {
  const k = p.X(1) - p.X(0);
  p.grezza({ t: 'cerchio', c: p.P(c.m.x, c.m.y), r: d1(c.r * k), bordo: tinta, spessore });
}

// ---------------------------------------------------------------------------
// 204. Che cos'è un vettore: tre frecce uguali e una opposta
// ---------------------------------------------------------------------------

export const VETTORI_UGUALI = { v: { x: 3, y: 2 }, code: [{ x: 0, y: 1 }, { x: 4, y: 0 }, { x: 1, y: 4 }], opposto: { x: 8, y: 5 } };
{
  const { v, code, opposto } = VETTORI_UGUALI;
  const p = piano(400, 330, { xmin: -1, xmax: 9, ymin: -1, ymax: 7, scalaUguale: true, numeriX: [2, 4, 6, 8], numeriY: [2, 4, 6] });
  for (const c of code) {
    const t = somma(c, v);
    frecciaV(p, c, t, 'blu');
    nomeVettore(p, (c.x + t.x) / 2 - 0.55, (c.y + t.y) / 2 + 0.6, ['→v'], 'blu');
  }
  const fine = somma(opposto, perNumero(-1, v));
  frecciaV(p, opposto, fine, 'rosso');
  nomeVettore(p, (opposto.x + fine.x) / 2 + 0.7, (opposto.y + fine.y) / 2 - 0.55, ['−', '→v'], 'rosso');
  registra('mat-ve-vettori', p.fine({ chiave: 'mat.ve.vettoriDid' }));
}

// ---------------------------------------------------------------------------
// 205. Somma di vettori: la regola del parallelogramma
// ---------------------------------------------------------------------------

export const SOMMA = { coda: { x: 1, y: 1 }, a: { x: 4, y: 1 }, b: { x: 1, y: 3 } };
{
  const { coda, a, b } = SOMMA;
  const p = piano(400, 320, { xmin: -1, xmax: 8, ymin: -1, ymax: 6, scalaUguale: true, numeriX: [2, 4, 6], numeriY: [2, 4] });
  const A = somma(coda, a);
  const B = somma(coda, b);
  const S = somma(coda, a, b);
  p.segmento(A.x, A.y, S.x, S.y, { tinta: 'verde', spessore: 1.6, tratteggio: true });
  p.segmento(B.x, B.y, S.x, S.y, { tinta: 'blu', spessore: 1.6, tratteggio: true });
  frecciaV(p, coda, A, 'blu');
  frecciaV(p, coda, B, 'verde');
  frecciaV(p, coda, S, 'rosso', 2.8);
  nomeVettore(p, (coda.x + A.x) / 2 + 0.2, (coda.y + A.y) / 2 - 0.6, ['→a'], 'blu');
  nomeVettore(p, (coda.x + B.x) / 2 - 0.65, (coda.y + B.y) / 2 + 0.1, ['→b'], 'verde');
  nomeVettore(p, S.x - 0.3, S.y + 0.65, ['→a', '+', '→b'], 'rosso');
  registra('mat-ve-somma', p.fine({ chiave: 'mat.ve.sommaDid' }));
}

// ---------------------------------------------------------------------------
// 206. Il prodotto per un numero: v, 3v e −2v
// ---------------------------------------------------------------------------

export const MULTIPLI = { v: { x: 2, y: 1 }, frecce: [{ k: 1, coda: { x: 1, y: 4 } }, { k: 3, coda: { x: 1, y: 1 } }, { k: -2, coda: { x: 9, y: 7 } }] };
{
  const { v, frecce } = MULTIPLI;
  const p = piano(420, 330, { xmin: -1, xmax: 10, ymin: -1, ymax: 8, scalaUguale: true, numeriX: [2, 4, 6, 8], numeriY: [2, 4, 6] });
  const tinte: Tinta[] = ['blu', 'verde', 'rosso'];
  frecce.forEach(({ k, coda }, i) => {
    const t = somma(coda, perNumero(k, v));
    frecciaV(p, coda, t, tinte[i]);
    const mx = (coda.x + t.x) / 2;
    const my = (coda.y + t.y) / 2;
    const nome = k === 1 ? ['→v'] : [String(k).replace('-', '−'), '→v'];
    nomeVettore(p, mx - 0.45, my + 0.75, nome, tinte[i]);
  });
  registra('mat-ve-scalare', p.fine({ chiave: 'mat.ve.scalareDid' }));
}

// ---------------------------------------------------------------------------
// 207. Le componenti: AB = B − A
// ---------------------------------------------------------------------------

export const COMPONENTI = { A: { x: 1, y: 1 }, B: { x: 6, y: 4 } };
{
  const { A, B } = COMPONENTI;
  const v = vettore(A, B);
  const p = piano(400, 300, { xmin: -1, xmax: 8, ymin: -1, ymax: 6, scalaUguale: true, numeriX: [2, 4, 6], numeriY: [2, 4] });
  p.segmento(A.x, A.y, B.x, A.y, { tinta: 'rosso', spessore: 1.8, tratteggio: true });
  p.segmento(B.x, A.y, B.x, B.y, { tinta: 'verde', spessore: 1.8, tratteggio: true });
  frecciaV(p, A, B, 'blu');
  p.punto(A.x, A.y, { tinta: 'blu', etichetta: 'A', dove: 'sinistra' });
  p.punto(B.x, B.y, { tinta: 'blu', etichetta: 'B', dove: 'sopra' });
  p.grezza(scritta(p.X((A.x + B.x) / 2), p.Y(A.y) + 15, String(v.x), { corpo: 13, tinta: 'rosso' }));
  p.grezza(scritta(p.X(B.x) + 12, p.Y((A.y + B.y) / 2), String(v.y), { corpo: 13, tinta: 'verde' }));
  nomeVettore(p, (A.x + B.x) / 2 - 0.6, (A.y + B.y) / 2 + 0.65, ['→AB'], 'blu');
  registra('mat-ve-componenti', p.fine({ chiave: 'mat.ve.componentiDid' }));
}

// ---------------------------------------------------------------------------
// 208. La distanza fra due punti: Lugano e Bellinzona sulle coordinate
// svizzere (LV95, in km; i punti dei nomi di swisstopo, arrotondati al km)
// ---------------------------------------------------------------------------

export const LV95 = { Lugano: { x: 2717, y: 1096 }, Bellinzona: { x: 2722, y: 1117 }, Locarno: { x: 2705, y: 1114 } };
{
  const { Lugano: L, Bellinzona: B, Locarno: Lo } = LV95;
  const p = piano(400, 340, { xmin: 2698, xmax: 2730, ymin: 1090, ymax: 1122, passoX: 5, passoY: 5, scalaUguale: true, numeriX: [2700, 2710, 2720, 2730], numeriY: [1100, 1110, 1120], nomeX: 'E', nomeY: 'N', margine: { sx: 50, dx: 26 } });
  p.segmento(L.x, L.y, B.x, L.y, { tinta: 'rosso', spessore: 1.8, tratteggio: true });
  p.segmento(B.x, L.y, B.x, B.y, { tinta: 'verde', spessore: 1.8, tratteggio: true });
  frecciaV(p, L, B, 'blu');
  p.punto(L.x, L.y, { tinta: 'blu', etichetta: 'Lugano', dove: 'sinistra' });
  p.punto(B.x, B.y, { tinta: 'blu', etichetta: 'Bellinzona', dove: 'sopra' });
  p.punto(Lo.x, Lo.y, { tinta: 'grigio', etichetta: 'Locarno', dove: 'sopra' });
  p.grezza(scritta(p.X((L.x + B.x) / 2), p.Y(L.y) + 15, String(B.x - L.x), { corpo: 13, tinta: 'rosso' }));
  p.grezza(scritta(p.X(B.x) + 8, p.Y((L.y + B.y) / 2), String(B.y - L.y), { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X((L.x + B.x) / 2) - 10, p.Y((L.y + B.y) / 2), '', { chiave: 'mat.ve.km216', corpo: 12, tinta: 'blu', ancora: 'fine' }));
  registra('mat-ve-modulo', p.fine({ chiave: 'mat.ve.moduloDid' }));
}

// ---------------------------------------------------------------------------
// 209. Una base obliqua: w = 2a + b
// ---------------------------------------------------------------------------

export const BASE = { a: { x: 2, y: 1 }, b: { x: 1, y: 2 }, coeff: [2, 1] as [number, number] };
{
  const { a, b, coeff } = BASE;
  const box = { xmin: -1, xmax: 7, ymin: -1, ymax: 6 };
  const p = piano(400, 330, { ...box, scalaUguale: true, griglia: false, numeriX: [2, 4, 6], numeriY: [2, 4] });
  // Il reticolo della base: rette parallele ad a e a b.
  for (let k = -3; k <= 6; k++) {
    for (const [pt, d] of [[perNumero(k, b), a], [perNumero(k, a), b]] as [V, V][]) {
      const s = clipLine({ p: pt, d }, box);
      if (s) p.segmento(s[0].x, s[0].y, s[1].x, s[1].y, { tinta: 'tenue', spessore: 1, tratteggio: true });
    }
  }
  const O = { x: 0, y: 0 };
  const due = perNumero(coeff[0], a);
  const w = combinazione(coeff, [a, b]);
  frecciaV(p, O, a, 'blu');
  frecciaV(p, a, due, 'blu');
  frecciaV(p, due, w, 'verde');
  frecciaV(p, O, w, 'rosso', 2.8);
  frecciaV(p, O, b, 'verde');
  nomeVettore(p, 1.6, 0.25, ['→a'], 'blu');
  nomeVettore(p, b.x / 2 + 0.6, b.y / 2 + 0.55, ['→b'], 'verde');
  nomeVettore(p, w.x + 0.15, w.y + 0.6, ['→w'], 'rosso');
  registra('mat-ve-combinazioni', p.fine({ chiave: 'mat.ve.combinazioniDid' }));
}

// ---------------------------------------------------------------------------
// 210. Dipendenza lineare: collineari a sinistra, una base a destra
// ---------------------------------------------------------------------------

export const DIPENDENZA = { a: { x: 2, y: 1 }, b: { x: -4, y: -2 }, c: { x: 1, y: 3 } };
{
  const { a, b, c } = DIPENDENZA;
  const w = 480;
  const h = 270;
  const prims: Prim[] = [];
  const box = { xmin: -4.5, xmax: 3.5, ymin: -2.5, ymax: 3.8 };
  [0, 1].forEach((i) => {
    const x0 = i * (w / 2);
    const p = piano(w, h, { ...box, scalaUguale: true, numeriX: [2], numeriY: [2], margine: { sx: x0 + 30, dx: w - x0 - w / 2 + 22, su: 44, giu: 22 } });
    const O = { x: 0, y: 0 };
    if (i === 0) {
      const s = clipLine({ p: O, d: a }, box);
      if (s) p.segmento(s[0].x, s[0].y, s[1].x, s[1].y, { tinta: 'grigio', spessore: 1.4, tratteggio: true });
      frecciaV(p, O, a, 'blu');
      frecciaV(p, O, b, 'rosso');
      nomeVettore(p, a.x / 2 + 0.4, a.y / 2 + 0.85, ['→a'], 'blu');
      nomeVettore(p, b.x / 2 + 0.2, b.y / 2 - 0.85, ['→b'], 'rosso');
      p.grezza(scritta(x0 + 12, 18, '', { chiave: 'mat.ve.collineari', corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
    } else {
      const S = somma(a, c);
      p.spezzata([[0, 0], [a.x, a.y], [S.x, S.y], [c.x, c.y]], { chiusa: true, riempi: 'pieno', tinta: 'tenue', spessore: 1 });
      frecciaV(p, O, a, 'blu');
      frecciaV(p, O, c, 'verde');
      nomeVettore(p, a.x + 0.55, a.y - 0.45, ['→a'], 'blu');
      nomeVettore(p, 1.35, 2.35, ['→c'], 'verde');
      p.grezza(scritta(x0 + 12, 18, '', { chiave: 'mat.ve.nonCollineari', corpo: 13, tinta: 'verde', ancora: 'inizio' }));
    }
    prims.push(...p.prims);
  });
  registra('mat-ve-dipendenza', fig(w, h, prims, 'mat.ve.dipendenzaDid'));
}

// ---------------------------------------------------------------------------
// 211. Un vettore nello spazio: v = (2; 6; 3), lungo 7
// ---------------------------------------------------------------------------

// Proiezione obliqua: y verso destra, z verso l'alto, x verso chi guarda, in
// diagonale e accorciato della metà.
export const SPAZIO = { O: { x: 80, y: 230 }, u: 32, v: { x: 2, y: 6, z: 3 } as V3 };
export function nelloSpazio(q: V3): Punto {
  const { O, u } = SPAZIO;
  const k = u * 0.5 * Math.SQRT1_2;
  return P(d1(O.x + q.y * u - q.x * k), d1(O.y - q.z * u + q.x * k));
}
{
  const { v, u } = SPAZIO;
  const prims: Prim[] = [];
  const O3 = { x: 0, y: 0, z: 0 };
  // Gli assi: un po' oltre la scatola.
  const assi: [V3, string][] = [[{ x: 4.2, y: 0, z: 0 }, 'x'], [{ x: 0, y: 8.6, z: 0 }, 'y'], [{ x: 0, y: 0, z: 4.6 }, 'z']];
  for (const [q, nome] of assi) {
    const fine = nelloSpazio(q);
    prims.push({ t: 'freccia', da: nelloSpazio(O3), a: fine, spessore: 2 });
    const dx = nome === 'x' ? -10 : nome === 'y' ? 12 : 0;
    const dy = nome === 'z' ? -12 : nome === 'x' ? 8 : 0;
    prims.push(scritta(fine.x + dx, fine.y + dy, nome, { corpo: 13, corsivo: true }));
  }
  // Le tacche e i numeri 2, 6 e 3 sugli assi.
  for (let i = 1; i <= v.y; i++) { const q = nelloSpazio({ x: 0, y: i, z: 0 }); prims.push({ t: 'linea', da: P(q.x, q.y - 4), a: P(q.x, q.y + 4), spessore: 1.6 }); }
  for (let i = 1; i <= v.z; i++) { const q = nelloSpazio({ x: 0, y: 0, z: i }); prims.push({ t: 'linea', da: P(q.x - 4, q.y), a: P(q.x + 4, q.y), spessore: 1.6 }); }
  for (let i = 1; i <= v.x; i++) { const q = nelloSpazio({ x: i, y: 0, z: 0 }); prims.push({ t: 'linea', da: P(q.x - 4, q.y), a: P(q.x + 4, q.y), spessore: 1.6 }); }
  const qy = nelloSpazio({ x: 0, y: v.y, z: 0 });
  const qz = nelloSpazio({ x: 0, y: 0, z: v.z });
  const qx = nelloSpazio({ x: v.x, y: 0, z: 0 });
  prims.push(scritta(qy.x, qy.y + 16, String(v.y), { corpo: 11 }));
  prims.push(scritta(qz.x - 10, qz.y, String(v.z), { corpo: 11, ancora: 'fine' }));
  prims.push(scritta(qx.x + 8, qx.y + 11, String(v.x), { corpo: 11, ancora: 'inizio' }));
  // La scatola 2 × 6 × 3: gli spigoli che non stanno sugli assi, tratteggiati.
  const vert = (i: number, j: number, k: number): V3 => ({ x: i * v.x, y: j * v.y, z: k * v.z });
  const spigoli: [V3, V3][] = [];
  for (const [i, j, k] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]) {
    if (i === 0) spigoli.push([vert(i, j, k), vert(1, j, k)]);
    if (j === 0) spigoli.push([vert(i, j, k), vert(i, 1, k)]);
    if (k === 0) spigoli.push([vert(i, j, k), vert(i, j, 1)]);
  }
  for (const [s, t] of spigoli) {
    const sugliAssi = [s, t].every((q) => [q.x, q.y, q.z].filter((c) => c !== 0).length <= 1) && (s.x + s.y + s.z === 0 || t.x + t.y + t.z === 0);
    if (!sugliAssi) prims.push({ t: 'linea', da: nelloSpazio(s), a: nelloSpazio(t), tinta: 'grigio', spessore: 1.2, tratteggio: true });
  }
  // La diagonale del fondo, poi il vettore.
  prims.push({ t: 'linea', da: nelloSpazio(O3), a: nelloSpazio({ x: v.x, y: v.y, z: 0 }), tinta: 'verde', spessore: 1.6, tratteggio: true });
  const fine = nelloSpazio(v);
  prims.push({ t: 'freccia', da: nelloSpazio(O3), a: fine, tinta: 'rosso', spessore: 2.8 });
  prims.push(scritta(fine.x + 10, fine.y + 9, 'P', { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  // Il nome del vettore, a metà, sopra la freccia.
  const m = nelloSpazio({ x: v.x / 2, y: v.y / 2, z: v.z / 2 });
  const w = 7.7;
  prims.push(scritta(m.x - 6, m.y - 12, 'v', { corpo: 14, tinta: 'rosso', corsivo: true }));
  const ya = d1(m.y - 12 - 11.2);
  prims.push({ t: 'linea', da: P(d1(m.x - 6 - w / 2 + 1), ya), a: P(d1(m.x - 6 + w / 2 - 1), ya), tinta: 'rosso', spessore: 1.2 });
  prims.push({ t: 'poly', punti: [P(d1(m.x - 6 + w / 2 + 2.5), ya), P(d1(m.x - 6 + w / 2 - 1.5), d1(ya - 2.5)), P(d1(m.x - 6 + w / 2 - 1.5), d1(ya + 2.5))], riempi: 'rosso' });
  void u;
  registra('mat-ve-spazio', fig(420, 300, prims, 'mat.ve.spazioDid'));
}

// ---------------------------------------------------------------------------
// 212. Il prodotto scalare e l'angolo: a = (4; 2), b = (1; 3), 45°
// ---------------------------------------------------------------------------

export const SCALARE = { a: { x: 4, y: 2 }, b: { x: 1, y: 3 } };
{
  const { a, b } = SCALARE;
  const O = { x: 0, y: 0 };
  const p = piano(400, 320, { xmin: -1, xmax: 6, ymin: -1, ymax: 4.6, scalaUguale: true, numeriX: [2, 4], numeriY: [2, 4] });
  const k = (a.x * b.x + a.y * b.y) / (a.x * a.x + a.y * a.y);
  const H = perNumero(k, a);
  p.segmento(b.x, b.y, H.x, H.y, { tinta: 'grigio', spessore: 1.4, tratteggio: true });
  p.grezza({ t: 'angoloRetto', v: p.P(H.x, H.y), a: p.P(b.x, b.y), b: p.P(a.x, a.y), lato: 7, tinta: 'grigio' });
  frecciaV(p, O, a, 'blu');
  frecciaV(p, O, b, 'verde');
  p.grezza({ t: 'angolo', v: p.P(0, 0), a: p.P(a.x, a.y), b: p.P(b.x, b.y), r: 30, tinta: 'ocra' });
  const bis = Math.atan2(a.y / Math.hypot(a.x, a.y) + b.y / Math.hypot(b.x, b.y), a.x / Math.hypot(a.x, a.y) + b.x / Math.hypot(b.x, b.y));
  p.grezza(scritta(p.X(0) + 50 * Math.cos(bis), p.Y(0) - 50 * Math.sin(bis), `${angolo(a, b)}°`, { corpo: 12, tinta: 'ocra' }));
  nomeVettore(p, a.x * 0.8 + 0.2, a.y * 0.8 - 0.7, ['→a'], 'blu');
  nomeVettore(p, b.x * 0.75 - 0.6, b.y * 0.75 + 0.2, ['→b'], 'verde');
  nomeVettore(p, 4, 4.05, ['→a', '·', '→b', '=', String(a.x * b.x + a.y * b.y)], 'rosso');
  registra('mat-ve-prodotto-scalare', p.fine({ chiave: 'mat.ve.prodottoScalareDid' }));
}

// ---------------------------------------------------------------------------
// 213. Verifica del capitolo 22: due vettori da leggere
// ---------------------------------------------------------------------------

export const VERIFICA_VE = { coda: { x: 1, y: 1 }, a: { x: 3, y: 1 }, b: { x: -1, y: 2 } };
{
  const { coda, a, b } = VERIFICA_VE;
  const p = piano(380, 300, { xmin: -1, xmax: 6, ymin: -1, ymax: 5, scalaUguale: true, numeriX: [2, 4], numeriY: [2, 4] });
  const A = somma(coda, a);
  const B = somma(coda, b);
  frecciaV(p, coda, A, 'blu');
  frecciaV(p, coda, B, 'verde');
  p.punto(coda.x, coda.y, { r: 3.5 });
  nomeVettore(p, (coda.x + A.x) / 2 + 0.25, (coda.y + A.y) / 2 - 0.65, ['→a'], 'blu');
  nomeVettore(p, (coda.x + B.x) / 2 + 0.5, (coda.y + B.y) / 2 + 0.3, ['→b'], 'verde');
  registra('mat-ve-verifica', p.fine({ chiave: 'mat.ve.verificaDid' }));
}

// ---------------------------------------------------------------------------
// 214. Il determinante è un'area: a = (4; 1), b = (1; 3), area 11
// ---------------------------------------------------------------------------

export const DETERMINANTE = { a: { x: 4, y: 1 }, b: { x: 1, y: 3 } };
{
  const { a, b } = DETERMINANTE;
  const O = { x: 0, y: 0 };
  const S = somma(a, b);
  const p = piano(380, 300, { xmin: -1, xmax: 6, ymin: -1, ymax: 5, scalaUguale: true, numeriX: [2, 4], numeriY: [2, 4] });
  p.spezzata([[0, 0], [a.x, a.y], [S.x, S.y], [b.x, b.y]], { chiusa: true, riempi: 'pieno', tinta: 'tenue', spessore: 1 });
  frecciaV(p, O, a, 'blu');
  frecciaV(p, O, b, 'verde');
  nomeVettore(p, 3, 0.35, ['→a'], 'blu');
  nomeVettore(p, 1.05, 1.9, ['→b'], 'verde');
  p.grezza(scritta(p.X(S.x / 2), p.Y(S.y / 2), '', { chiave: 'mat.ve.area11', corpo: 13, tinta: 'rosso' }));
  void determinante; void areaParallelogramma;
  registra('mat-ga-determinante', p.fine({ chiave: 'mat.ve.determinanteDid' }));
}

// ---------------------------------------------------------------------------
// 215. La retta in forma parametrica: X = A + t · v
// ---------------------------------------------------------------------------

export const PARAMETRICA = { A: { x: 1, y: 1 }, v: { x: 2, y: 1 }, t: [-1, 0, 1, 2] };
const FINESTRA_RETTA = { xmin: -2, xmax: 7, ymin: -2, ymax: 5 };
{
  const { A, v, t } = PARAMETRICA;
  const p = piano(400, 320, { ...FINESTRA_RETTA, scalaUguale: true, numeriX: [2, 4, 6], numeriY: [2, 4] });
  const s = clipLine({ p: A, d: v }, FINESTRA_RETTA);
  if (s) p.segmento(s[0].x, s[0].y, s[1].x, s[1].y, { tinta: 'blu', spessore: 2 });
  frecciaV(p, A, somma(A, v), 'rosso', 3);
  for (const k of t) {
    const Q = puntoDellaRetta({ p: A, v }, k);
    p.punto(Q.x, Q.y, { tinta: 'blu', r: 4.5 });
    const sopra = k < 0;
    p.grezza(scritta(p.X(Q.x) + (sopra ? -6 : 6), p.Y(Q.y) + (sopra ? -14 : 18), `t = ${String(k).replace('-', '−')}`, { corpo: 11, tinta: 'blu', ancora: sopra ? 'fine' : 'inizio' }));
  }
  nomeVettore(p, A.x + v.x / 2 - 0.4, A.y + v.y / 2 + 0.7, ['→v'], 'rosso');
  p.grezza(scritta(p.X(A.x) - 9, p.Y(A.y) - 10, 'A', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-ga-retta-parametrica', p.fine({ chiave: 'mat.ve.parametricaDid' }));
}

// ---------------------------------------------------------------------------
// 216. La retta in forma cartesiana: x − 2y + 1 = 0 e il vettore normale
// ---------------------------------------------------------------------------

export const CARTESIANA = { r: { a: 1, b: -2, c: 1 } as Retta, P: { x: 3, y: 2 } };
{
  const { r, P: Q } = CARTESIANA;
  const p = piano(400, 320, { ...FINESTRA_RETTA, scalaUguale: true, numeriX: [2, 4, 6], numeriY: [2, 4] });
  disegnaRetta(p, r, FINESTRA_RETTA, { tinta: 'blu', spessore: 2.4 });
  const n = { x: r.a, y: r.b };
  const N = somma(Q, n);
  p.grezza({ t: 'angoloRetto', v: p.P(Q.x, Q.y), a: p.P(N.x, N.y), b: p.P(Q.x + 2, Q.y + 1), lato: 8, tinta: 'verde' });
  frecciaV(p, Q, N, 'verde');
  p.punto(Q.x, Q.y, { tinta: 'blu', r: 4 });
  nomeVettore(p, Q.x + n.x / 2 + 0.55, Q.y + n.y / 2 + 0.15, ['→n'], 'verde');
  p.grezza(scritta(p.X(6.8), p.Y(4.6), 'x − 2y + 1 = 0', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-ga-retta-cartesiana', p.fine({ chiave: 'mat.ve.cartesianaDid' }));
}

// ---------------------------------------------------------------------------
// 217. Due rette: r e s incidenti (e perpendicolari) in P, t parallela a r
// ---------------------------------------------------------------------------

export const DUE_RETTE = { r: { a: 1, b: -2, c: 1 } as Retta, s: { a: 2, b: 1, c: -8 } as Retta, t: { a: 1, b: -2, c: -4 } as Retta };
{
  const { r, s, t } = DUE_RETTE;
  const p = piano(400, 320, { ...FINESTRA_RETTA, scalaUguale: true, numeriX: [2, 6], numeriY: [2, 4] });
  const alto = (q: [V, V]): V => (q[0].y > q[1].y ? q[0] : q[1]);
  const basso = (q: [V, V]): V => (q[0].y > q[1].y ? q[1] : q[0]);
  const r1 = alto(disegnaRetta(p, r, FINESTRA_RETTA, { tinta: 'blu' }));
  const s0 = basso(disegnaRetta(p, s, FINESTRA_RETTA, { tinta: 'rosso' }));
  const t1 = alto(disegnaRetta(p, t, FINESTRA_RETTA, { tinta: 'verde' }));
  const pos = posizioneRette(r, s);
  if (pos.tipo !== 'incidenti') throw new Error('r e s devono incontrarsi');
  const X = pos.punto;
  p.grezza({ t: 'angoloRetto', v: p.P(X.x, X.y), a: p.P(X.x + 2, X.y + 1), b: p.P(X.x - 1, X.y + 2), lato: 8, tinta: 'grigio' });
  p.punto(X.x, X.y, { tinta: 'rosso', r: 4.5, etichetta: 'P', dove: 'destra' });
  const lettera = (q: V, testo: string, tinta: Tinta, dx: number, dy: number): void => { p.grezza(scritta(p.X(q.x) + dx, p.Y(q.y) + dy, testo, { corpo: 14, tinta, corsivo: true })); };
  lettera(r1, 'r', 'blu', -14, -14);
  lettera(s0, 's', 'rosso', 12, 10);
  lettera(t1, 't', 'verde', -14, -14);
  registra('mat-ga-rette', p.fine({ chiave: 'mat.ve.retteDid' }));
}

// ---------------------------------------------------------------------------
// 218. La distanza di un punto da una retta: Q(7; 7) e 3x + 4y − 24 = 0
// ---------------------------------------------------------------------------

export const DISTANZA = { r: { a: 3, b: 4, c: -24 } as Retta, Q: { x: 7, y: 7 } };
{
  const { r, Q } = DISTANZA;
  const box = { xmin: -1, xmax: 9, ymin: -1, ymax: 8 };
  const p = piano(400, 340, { ...box, scalaUguale: true, numeriX: [2, 4, 6, 8], numeriY: [2, 4, 6] });
  disegnaRetta(p, r, box, { tinta: 'blu' });
  const F = piedePerpendicolare(Q, r);
  p.segmento(Q.x, Q.y, F.x, F.y, { tinta: 'rosso', spessore: 1.8, tratteggio: true });
  p.grezza({ t: 'angoloRetto', v: p.P(F.x, F.y), a: p.P(Q.x, Q.y), b: p.P(F.x + 4, F.y - 3), lato: 8, tinta: 'rosso' });
  p.punto(Q.x, Q.y, { tinta: 'rosso', r: 4.5, etichetta: 'Q', dove: 'destra' });
  p.punto(F.x, F.y, { tinta: 'blu', r: 4, etichetta: 'H', dove: 'sinistra' });
  p.grezza(scritta(p.X((Q.x + F.x) / 2) + 10, p.Y((Q.y + F.y) / 2) + 12, `d = ${distanzaPuntoRetta(Q, r)}`, { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.3), p.Y(7.4), '3x + 4y − 24 = 0', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-ga-distanza', p.fine({ chiave: 'mat.ve.distanzaDid' }));
}

// ---------------------------------------------------------------------------
// 219. La circonferenza: centro M(3; 2), raggio 5, il punto P(6; 6)
// ---------------------------------------------------------------------------

export const CIRCONFERENZA = { c: { m: { x: 3, y: 2 }, r: 5 } as Circ, P: { x: 6, y: 6 } };
{
  const { c, P: Q } = CIRCONFERENZA;
  const p = piano(360, 340, { xmin: -3, xmax: 9, ymin: -4, ymax: 8, scalaUguale: true, numeriX: [-2, 2, 4, 6, 8], numeriY: [-2, 2, 4] });
  disegnaCirc(p, c, 'blu');
  p.segmento(c.m.x, c.m.y, Q.x, c.m.y, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.segmento(Q.x, c.m.y, Q.x, Q.y, { tinta: 'verde', spessore: 1.6, tratteggio: true });
  p.segmento(c.m.x, c.m.y, Q.x, Q.y, { tinta: 'ocra', spessore: 2.4 });
  p.punto(c.m.x, c.m.y, { tinta: 'base', r: 4, etichetta: 'M', dove: 'sinistra' });
  p.punto(Q.x, Q.y, { tinta: 'ocra', r: 4.5, etichetta: 'P', dove: 'sopraDestra' });
  p.grezza(scritta(p.X((c.m.x + Q.x) / 2), p.Y(c.m.y) + 14, String(Q.x - c.m.x), { corpo: 12, tinta: 'rosso' }));
  p.grezza(scritta(p.X(Q.x) + 10, p.Y((c.m.y + Q.y) / 2), String(Q.y - c.m.y), { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X((c.m.x + Q.x) / 2) - 12, p.Y((c.m.y + Q.y) / 2) - 8, `r = ${distanza(c.m, Q)}`, { corpo: 12, tinta: 'ocra', ancora: 'fine' }));
  registra('mat-ga-circonferenza', p.fine({ chiave: 'mat.ve.circonferenzaDid' }));
}

// ---------------------------------------------------------------------------
// 220. La circonferenza per tre punti: gli assi di due lati si incontrano nel centro
// ---------------------------------------------------------------------------

export const TRE_PUNTI = { A: { x: 0, y: -2 }, B: { x: 8, y: 2 }, C: { x: -1, y: 5 } };
{
  const { A, B, C } = TRE_PUNTI;
  const c = circonferenzaPerTrePunti(A, B, C);
  const box = { xmin: -3, xmax: 9, ymin: -4, ymax: 8 };
  const p = piano(360, 340, { ...box, scalaUguale: true, numeriX: [-2, 4, 6, 8], numeriY: [-2, 4] });
  for (const [U, W] of [[A, B], [B, C]] as [V, V][]) {
    const m = { x: (U.x + W.x) / 2, y: (U.y + W.y) / 2 };
    const s = clipLine({ p: m, d: { x: -(W.y - U.y), y: W.x - U.x } }, box);
    if (s) p.segmento(s[0].x, s[0].y, s[1].x, s[1].y, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  }
  disegnaCirc(p, c, 'verde', 2.2);
  p.spezzata([[A.x, A.y], [B.x, B.y], [C.x, C.y]], { chiusa: true, tinta: 'blu', spessore: 2 });
  p.punto(A.x, A.y, { tinta: 'blu', r: 4, etichetta: 'A', dove: 'sottoSinistra' });
  p.punto(B.x, B.y, { tinta: 'blu', r: 4, etichetta: 'B', dove: 'destra' });
  p.punto(C.x, C.y, { tinta: 'blu', r: 4, etichetta: 'C', dove: 'sopraSinistra' });
  p.punto(c.m.x, c.m.y, { tinta: 'rosso', r: 4.5, etichetta: 'M', dove: 'destra' });
  registra('mat-ga-tre-punti', p.fine({ chiave: 'mat.ve.trePuntiDid' }));
}

// ---------------------------------------------------------------------------
// 221. Retta e circonferenza: secante, tangente, esterna
// ---------------------------------------------------------------------------

export const TRE_RETTE = { c: { m: { x: 0, y: 0 }, r: 5 } as Circ, quote: [3, 5, 7] };
{
  const { c, quote } = TRE_RETTE;
  const box = { xmin: -7, xmax: 10, ymin: -6, ymax: 8 };
  const p = piano(420, 340, { ...box, scalaUguale: true, numeriX: [-4, 4], numeriY: [-4], margine: { dx: 24 } });
  disegnaCirc(p, c, 'blu');
  const tinte: Tinta[] = ['rosso', 'verde', 'grigio'];
  const chiavi = ['mat.ve.secante', 'mat.ve.tangente', 'mat.ve.esterna'];
  quote.forEach((q, i) => {
    const r = { a: 0, b: 1, c: -q };
    p.segmento(box.xmin, q, 6, q, { tinta: tinte[i], spessore: 2.2 });
    for (const X of posizioneRettaCirconferenza(r, c).punti) p.punto(X.x, X.y, { tinta: tinte[i], r: 4.5 });
    p.grezza(scritta(p.X(6) + 6, p.Y(q), '', { chiave: chiavi[i], corpo: 12, tinta: tinte[i], ancora: 'inizio' }));
    p.grezza(scritta(p.X(-6.5), p.Y(q) - 10, `y = ${q}`, { corpo: 11, tinta: tinte[i], ancora: 'inizio' }));
  });
  p.punto(0, 0, { r: 3.5 });
  registra('mat-ga-retta-circonferenza', p.fine({ chiave: 'mat.ve.rettaCirconferenzaDid' }));
}

// ---------------------------------------------------------------------------
// 222. La tangente in un punto: perpendicolare al raggio
// ---------------------------------------------------------------------------

export const TANGENTE = { c: { m: { x: 0, y: 0 }, r: 5 } as Circ, P: { x: 3, y: 4 } };
{
  const { c, P: Q } = TANGENTE;
  const box = { xmin: -6, xmax: 9, ymin: -6, ymax: 9 };
  const p = piano(360, 360, { ...box, scalaUguale: true, numeriX: [-4, 4, 8], numeriY: [-4, 4, 8] });
  disegnaCirc(p, c, 'blu');
  const t = tangenteNelPunto(c, Q);
  const tt = disegnaRetta(p, t, box, { tinta: 'rosso' });
  const t0 = tt[0].y > tt[1].y ? tt[0] : tt[1];
  p.segmento(c.m.x, c.m.y, Q.x, Q.y, { tinta: 'verde', spessore: 2.2 });
  p.grezza({ t: 'angoloRetto', v: p.P(Q.x, Q.y), a: p.P(0, 0), b: p.P(Q.x + 4, Q.y - 3), lato: 8, tinta: 'grigio' });
  p.punto(Q.x, Q.y, { tinta: 'rosso', r: 4.5, etichetta: 'P', dove: 'sopraDestra' });
  p.punto(0, 0, { r: 3.5, etichetta: 'M', dove: 'sottoSinistra' });
  p.grezza(scritta(p.X(t0.x) - 8, p.Y(t0.y) + 4, 't', { corpo: 14, tinta: 'rosso', corsivo: true, ancora: 'fine' }));
  registra('mat-ga-tangenti', p.fine({ chiave: 'mat.ve.tangentiDid' }));
}

// ---------------------------------------------------------------------------
// 223. Verifica del capitolo 23: una circonferenza e una retta da leggere
// ---------------------------------------------------------------------------

export const VERIFICA_GA = { c: { m: { x: 2, y: 1 }, r: 3 } as Circ, r: { a: 1, b: -1, c: 2 } as Retta };
{
  const { c, r } = VERIFICA_GA;
  const box = { xmin: -3, xmax: 7, ymin: -3, ymax: 6 };
  const p = piano(380, 340, { ...box, scalaUguale: true, numeriX: [-2, 2, 4, 6], numeriY: [-2, 4] });
  disegnaCirc(p, c, 'blu');
  disegnaRetta(p, r, box, { tinta: 'rosso' });
  for (const X of posizioneRettaCirconferenza(r, c).punti) p.punto(X.x, X.y, { tinta: 'rosso', r: 4.5 });
  p.punto(c.m.x, c.m.y, { r: 4, etichetta: 'M', dove: 'sotto' });
  registra('mat-ga-verifica', p.fine({ chiave: 'mat.ve.verificaGaDid' }));
}
