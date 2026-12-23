// Le figure dei capitoli « Funzioni esponenziali » e « Logaritmi » (liceo,
// secondo anno): la potenza 2 elevato a √2, i grafici di 2ˣ, 3ˣ e (1/2)ˣ, una
// traslazione, l'interesse composto, il dimezzamento del cesio-137, il numero
// e, un'equazione e due disequazioni esponenziali; poi il logaritmo come
// esponente, il regolo calcolatore, tre basi a confronto, la funzione inversa,
// un dominio, equazioni e disequazioni logaritmiche, la carta logaritmica e le
// due figure delle verifiche.
//
// I numeri vengono da esponenziali.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano, type Piano } from './piano';
import { capitaleComposto, crescita, dimezzamento, eulero, log, logaritmicaSomma, tempoDiRaddoppio } from './esponenziali';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const d3 = (v: number): number => Math.round(v * 1000) / 1000;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

// Una curva logaritmica y = log_b(x): i punti sono presi a passi che crescono
// come una progressione geometrica, fitti vicino all'asintoto x = 0 dove la
// curva è quasi verticale e radi dove è quasi piatta. Parte esattamente dal
// bordo basso della finestra (x = b elevato a ymin) e finisce in xmax.
export function curvaLog(p: Piano, b: number, ymin: number, xmax: number, tinta: Tinta, n = 90): void {
  const xs = b ** ymin;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = xs * (xmax / xs) ** (i / n);
    pts.push([x, Math.log(x) / Math.log(b)]);
  }
  p.spezzata(pts, { tinta, spessore: 2.4 });
}

// Un tratto spesso sull'asse x, da a a b: l'insieme delle soluzioni o il dominio.
function suAsse(p: Piano, a: number, b: number, tinta: Tinta = 'verde'): void {
  p.segmento(a, 0, b, 0, { tinta, spessore: 5 });
}

// ---------------------------------------------------------------------------
// 184. Potenze con esponente reale: 2 elevato a √2
// ---------------------------------------------------------------------------

export const POTENZE_REALI = { base: 2, interi: [-2, -1, 0, 1, 2, 3], x: Math.SQRT2 };
{
  const { base, interi, x } = POTENZE_REALI;
  const p = piano(420, 300, { xmin: -2.4, xmax: 3.4, ymin: -0.8, ymax: 9.2, numeriX: [-2, -1, 1, 2, 3], numeriY: [2, 4, 8], griglia: false });
  p.curva((t) => base ** t, { tinta: 'blu', spessore: 2.6 });
  for (const k of interi) p.punto(k, base ** k, { tinta: 'blu', r: 4 });
  const y = base ** x;
  p.punto(x, y, { tinta: 'rosso', r: 5, guide: true });
  p.grezza(scritta(p.X(x), p.Y(0) + 16, '√2', { corpo: 12, tinta: 'rosso' }));
  p.grezza(scritta(p.X(0.62), p.Y(y) - 11, '', { chiave: 'mat.ex.dueRadice', corpo: 12, tinta: 'rosso' }));
  p.grezza(scritta(p.X(2.45), p.Y(6.6), 'y = 2ˣ', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-ex-potenze-reali', p.fine({ chiave: 'mat.ex.potenzeRealiDid' }));
}

// ---------------------------------------------------------------------------
// 185. La funzione esponenziale: 2ˣ e 3ˣ
// ---------------------------------------------------------------------------

{
  const p = piano(420, 300, { xmin: -3.2, xmax: 3.2, ymin: -0.8, ymax: 9.6, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: [2, 3, 9], griglia: false });
  p.segmento(1, 0, 1, 3, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.curva((t) => 2 ** t, { tinta: 'blu', spessore: 2.6 });
  p.curva((t) => 3 ** t, { tinta: 'rosso', spessore: 2.6 });
  p.punto(1, 2, { tinta: 'blu', r: 4.5 });
  p.punto(1, 3, { tinta: 'rosso', r: 4.5 });
  p.punto(0, 1, { tinta: 'viola', r: 4.5 });
  p.grezza(scritta(p.X(2.75), p.Y(5.4), 'y = 2ˣ', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.55), p.Y(7.2), 'y = 3ˣ', { corpo: 13, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(-3.1), p.Y(0.95), '', { chiave: 'mat.ex.asintoto', corpo: 11, tinta: 'viola', ancora: 'inizio' }));
  registra('mat-ex-funzione', p.fine({ chiave: 'mat.ex.funzioneDid' }));
}

// ---------------------------------------------------------------------------
// 186. Il ruolo della base: 2ˣ e (1/2)ˣ, simmetriche rispetto all'asse y
// ---------------------------------------------------------------------------

{
  const p = piano(420, 300, { xmin: -3.3, xmax: 3.3, ymin: -0.8, ymax: 9.6, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: [4, 8], griglia: false });
  p.segmento(-1, 2, 1, 2, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.curva((t) => 2 ** t, { tinta: 'blu', spessore: 2.6 });
  p.curva((t) => 0.5 ** t, { tinta: 'rosso', spessore: 2.6 });
  p.punto(1, 2, { tinta: 'blu', r: 4.5 });
  p.punto(-1, 2, { tinta: 'rosso', r: 4.5 });
  p.grezza(scritta(p.X(2.6), p.Y(7.3), '', { chiave: 'mat.ex.base2', corpo: 11, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(-2.6), p.Y(7.3), '', { chiave: 'mat.ex.baseMezzo', corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-ex-base', p.fine({ chiave: 'mat.ex.baseDid' }));
}

// ---------------------------------------------------------------------------
// 187. Trasformazioni: da 2ˣ a 2ˣ⁻¹ + 2
// ---------------------------------------------------------------------------

export const TRASLAZIONE = { destra: 1, su: 2 };
{
  const { destra, su } = TRASLAZIONE;
  const p = piano(420, 300, { xmin: -3.2, xmax: 4.3, ymin: -0.8, ymax: 10, numeriX: [-3, -2, -1, 1, 2, 3, 4], numeriY: [3, 5, 9], griglia: false });
  p.segmento(-3.2, su, 4.3, su, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  p.curva((t) => 2 ** t, { tinta: 'grigio', spessore: 2, tratteggio: true });
  p.curva((t) => 2 ** (t - destra) + su, { tinta: 'blu', spessore: 2.6 });
  p.punto(0, 1, { tinta: 'grigio', r: 4 });
  p.punto(destra, 1 + su, { tinta: 'blu', r: 4.5 });
  p.freccia(0.12, 1.24, destra - 0.12, 1 + su - 0.24, { tinta: 'ocra', spessore: 1.8 });
  p.grezza(scritta(p.X(2.7), p.Y(8.8), 'y = 2ˣ', { corpo: 12, tinta: 'grigio', ancora: 'fine' }));
  p.grezza(scritta(p.X(2.2), p.Y(3.2), 'y = 2ˣ⁻¹ + 2', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-3.1), p.Y(su) - 11, 'y = 2', { corpo: 12, tinta: 'viola', ancora: 'inizio' }));
  registra('mat-ex-trasformazioni', p.fine({ chiave: 'mat.ex.trasformazioniDid' }));
}

// ---------------------------------------------------------------------------
// 188. L'interesse composto: 1000 franchi al 5 %
// ---------------------------------------------------------------------------

export const INTERESSE = { capitale: 1000, tasso: 0.05, anni: 20 };
{
  const { capitale, tasso, anni } = INTERESSE;
  const t2 = tempoDiRaddoppio(tasso);
  const p = piano(440, 290, { xmin: 0, xmax: 21.5, ymin: 0, ymax: 2900, passoX: 5, passoY: 500, numeriX: [5, 10, 20], numeriY: [1000, 2000], nomeX: 't', nomeY: 'C', griglia: false, margine: { sx: 40 } });
  p.segmento(0, 2 * capitale, t2, 2 * capitale, { tinta: 'verde', spessore: 1.4, tratteggio: true });
  p.segmento(t2, 0, t2, 2 * capitale, { tinta: 'verde', spessore: 1.4, tratteggio: true });
  p.curva((t) => capitale * (1 + tasso * t), { tinta: 'rosso', spessore: 2.6, da: 0, a: anni });
  p.curva((t) => crescita(capitale, 1 + tasso, t), { tinta: 'blu', spessore: 2.6, da: 0, a: anni });
  p.punto(anni, capitaleComposto(capitale, tasso, anni), { tinta: 'blu', r: 4.5 });
  p.punto(anni, capitale * (1 + tasso * anni), { tinta: 'rosso', r: 4.5 });
  p.punto(t2, 2 * capitale, { tinta: 'verde', r: 4.5 });
  p.grezza(scritta(p.X(t2), p.Y(0) + 16, '', { chiave: 'mat.ex.t142', corpo: 11, tinta: 'verde' }));
  p.grezza(scritta(p.X(19), p.Y(crescita(capitale, 1 + tasso, 19)) - 16, '', { chiave: 'mat.ex.composto', corpo: 12, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(2), p.Y(capitale * (1 + tasso * 2)) + 16, '', { chiave: 'mat.ex.semplice', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-ex-interesse', p.fine({ chiave: 'mat.ex.interesseDid' }));
}

// ---------------------------------------------------------------------------
// 189. Il dimezzamento: il cesio-137 (30 anni)
// ---------------------------------------------------------------------------

export const DIMEZZAMENTO = { nuclide: 'Cs-137', tDimezzamento: 30, fine: 120 };
{
  const { nuclide, tDimezzamento: T, fine } = DIMEZZAMENTO;
  const p = piano(440, 290, { xmin: 0, xmax: 128, ymin: 0, ymax: 112, passoX: 30, passoY: 25, numeriX: [30, 60, 90, 120], numeriY: [25, 50, 100], nomeX: 't', nomeY: '%', griglia: false });
  p.curva((t) => dimezzamento(100, T, t), { tinta: 'blu', spessore: 2.6, da: 0, a: fine });
  for (let k = 0; k * T <= fine; k++) {
    const t = k * T;
    p.punto(t, dimezzamento(100, T, t), { tinta: 'rosso', r: 4.5, guide: k === 1 || k === 2 });
  }
  p.grezza(scritta(p.X(40), p.Y(98), nuclide, { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(40), p.Y(82), '', { chiave: 'mat.ex.ogni30', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-ex-dimezzamento', p.fine({ chiave: 'mat.ex.dimezzamentoDid' }));
}

// ---------------------------------------------------------------------------
// 190. Il numero e: (1 + 1/n) elevato a n
// ---------------------------------------------------------------------------

export const EULERO = [1, 2, 4, 12, 365];
{
  const p = piano(420, 260, { xmin: 0, xmax: 5.6, ymin: 1.8, ymax: 2.95, passoY: 0.25, numeriX: false, numeriY: [2], nomeX: 'n', griglia: false });
  EULERO.forEach((n, i) => {
    const x = i + 1;
    const v = eulero(n);
    p.spezzata([[x - 0.25, 1.8], [x + 0.25, 1.8], [x + 0.25, v], [x - 0.25, v]], { tinta: 'blu', spessore: 1.6, chiusa: true, riempi: 'pieno' });
    p.grezza(scritta(p.X(x), p.Y(1.8) + 16, String(n), { corpo: 12 }));
  });
  p.segmento(0, Math.E, 5.6, Math.E, { tinta: 'rosso', spessore: 1.8, tratteggio: true });
  p.grezza(scritta(p.X(5.6), p.Y(Math.E) - 12, '', { chiave: 'mat.ex.e', corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  registra('mat-ex-numero-e', p.fine({ chiave: 'mat.ex.numeroEDid' }));
}

// ---------------------------------------------------------------------------
// 191. Un'equazione esponenziale: 2ˣ = 8
// ---------------------------------------------------------------------------

export const EQUAZIONE_EX = { base: 2, valore: 8 };
{
  const { base, valore } = EQUAZIONE_EX;
  const x = log(base, valore);
  const p = piano(400, 300, { xmin: -2.2, xmax: 4.2, ymin: -0.8, ymax: 11, numeriX: [-2, -1, 1, 2, 3, 4], numeriY: [2, 4, 6, 10], griglia: false });
  p.segmento(-2.2, valore, 4.2, valore, { tinta: 'rosso', spessore: 2 });
  p.curva((t) => base ** t, { tinta: 'blu', spessore: 2.6 });
  p.punto(x, valore, { tinta: 'rosso', r: 5, guide: true });
  p.grezza(scritta(p.X(-2), p.Y(valore) - 11, '2ˣ = 8', { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(x) + 9, p.Y(valore) + 14, 'x = 3', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-ex-equazioni', p.fine({ chiave: 'mat.ex.equazioniDid' }));
}

// ---------------------------------------------------------------------------
// 192. Disequazioni esponenziali: con la base 1/2 il verso si capovolge
// ---------------------------------------------------------------------------

export const DISEQUAZIONI_EX = [
  { base: 2, titolo: '2ˣ > 4', soluzione: 'x > 2' },
  { base: 0.5, titolo: '(1/2)ˣ > 4', soluzione: 'x < −2' },
];
{
  const w = 480;
  const h = 280;
  const prims: Prim[] = [];
  DISEQUAZIONI_EX.forEach(({ base, titolo, soluzione }, i) => {
    const x0 = i * (w / 2);
    const p = piano(w, h, { xmin: -3.3, xmax: 3.3, ymin: -1.2, ymax: 9.5, numeriX: [-2, 2], numeriY: false, griglia: false, margine: { sx: x0 + 30, dx: w - x0 - w / 2 + 24, su: 40, giu: 26 } });
    const s = log(base, 4);
    p.segmento(-3.3, 4, 3.3, 4, { tinta: 'rosso', spessore: 1.8 });
    p.curva((t) => base ** t, { tinta: 'blu', spessore: 2.6 });
    if (base > 1) suAsse(p, s, 3.3); else suAsse(p, -3.3, s);
    p.punto(s, 0, { tinta: 'verde', r: 4.5, vuoto: true });
    p.punto(s, 4, { tinta: 'rosso', r: 4 });
    p.segmento(s, 0.3, s, 4, { tinta: 'verde', spessore: 1.2, tratteggio: true });
    p.grezza(scritta(x0 + 10, 16, titolo, { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
    p.grezza(scritta(base > 1 ? p.X(2.1) : p.X(-2.1), p.Y(1.4), soluzione, { corpo: 13, tinta: 'verde', ancora: base > 1 ? 'inizio' : 'fine' }));
    prims.push(...p.prims);
  });
  registra('mat-ex-disequazioni', fig(w, h, prims, 'mat.ex.disequazioniDid'));
}

// ---------------------------------------------------------------------------
// 193. Verifica del capitolo 20: un dimezzamento da leggere
// ---------------------------------------------------------------------------

export const VERIFICA_EX = { n0: 80, tDimezzamento: 3, fine: 12 };
{
  const { n0, tDimezzamento: T, fine } = VERIFICA_EX;
  const p = piano(420, 280, { xmin: 0, xmax: 13.2, ymin: 0, ymax: 92, passoX: 3, passoY: 10, numeriX: [3, 6, 9, 12], numeriY: [20, 40, 60, 80], nomeX: 't', nomeY: 'N', griglia: false, margine: { sx: 36 } });
  p.curva((t) => dimezzamento(n0, T, t), { tinta: 'blu', spessore: 2.6, da: 0, a: fine });
  for (let t = 0; t <= fine; t += T) p.punto(t, dimezzamento(n0, T, t), { tinta: 'blu', r: 4.5, guide: t === T || t === 2 * T });
  registra('mat-ex-verifica', p.fine({ chiave: 'mat.ex.verificaDid' }));
}

// ---------------------------------------------------------------------------
// 194. Che cos'è un logaritmo: due righe, gli esponenti e le potenze
// ---------------------------------------------------------------------------

export const RIGHELLO = { x0: 70, passo: 64, y: 95, esponenti: [-1, 0, 1, 2, 3, 4], scelto: 3 };
{
  const { x0, passo, y, esponenti, scelto } = RIGHELLO;
  const X = (k: number): number => x0 + (k - esponenti[0]) * passo;
  const potenze = ['1/2', '1', '2', '4', '8', '16'];
  const prims: Prim[] = [
    { t: 'linea', da: P(40, y), a: P(420, y), spessore: 2 },
  ];
  esponenti.forEach((k, i) => {
    const rosso = k === scelto;
    prims.push({ t: 'linea', da: P(X(k), y - 8), a: P(X(k), y + 8), spessore: 2, tinta: rosso ? 'rosso' : undefined });
    prims.push(scritta(X(k), y - 24, potenze[i], { corpo: rosso ? 15 : 13, tinta: rosso ? 'rosso' : 'blu' }));
    prims.push(scritta(X(k), y + 24, String(k).replace('-', '−'), { corpo: rosso ? 15 : 13, tinta: rosso ? 'rosso' : 'viola' }));
  });
  prims.push(scritta(20, y - 24, '2ˣ', { corpo: 13, tinta: 'blu' }));
  prims.push(scritta(20, y + 24, 'x', { corpo: 13, tinta: 'viola', corsivo: true }));
  prims.push({ t: 'freccia', da: P(X(scelto) + 16, y - 20), a: P(X(scelto) + 16, y + 20), tinta: 'rosso', spessore: 1.8 });
  prims.push(scritta(X(scelto), y + 56, 'log₂ 8 = 3', { corpo: 14, tinta: 'rosso' }));
  prims.push(scritta(220, 30, '', { chiave: 'mat.ex.domanda', corpo: 12 }));
  registra('mat-lg-definizione', fig(440, 180, prims, 'mat.ex.definizioneDid'));
}

// ---------------------------------------------------------------------------
// 195. Le proprietà: il regolo calcolatore, 2 · 4 = 8
// ---------------------------------------------------------------------------

export const REGOLO = { x0: 40, lungo: 260, sopra: [52, 86] as [number, number], sotto: [96, 130] as [number, number], a: 2, b: 4 };
export function suRegolo(v: number, inizio = REGOLO.x0): number {
  return d3(inizio + REGOLO.lungo * Math.log10(v));
}
{
  const { x0, lungo, sopra, sotto, a, b } = REGOLO;
  const x1 = suRegolo(a);
  const scritti = [1, 2, 3, 4, 5, 6, 8, 10];
  const prims: Prim[] = [
    { t: 'poly', punti: [P(x0 - 10, sopra[0]), P(x0 + lungo + 10, sopra[0]), P(x0 + lungo + 10, sopra[1]), P(x0 - 10, sopra[1])], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [P(x1 - 10, sotto[0]), P(x1 + lungo + 10, sotto[0]), P(x1 + lungo + 10, sotto[1]), P(x1 - 10, sotto[1])], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
  ];
  for (let v = 1; v <= 10; v++) {
    const xs = suRegolo(v);
    const xi = suRegolo(v, x1);
    prims.push({ t: 'linea', da: P(xs, sopra[1] - 9), a: P(xs, sopra[1]), spessore: 1.4 });
    prims.push({ t: 'linea', da: P(xi, sotto[0]), a: P(xi, sotto[0] + 9), spessore: 1.4 });
    if (scritti.includes(v)) {
      prims.push(scritta(xs, (sopra[0] + sopra[1]) / 2, String(v), { corpo: 11, peso: 'normale' }));
      prims.push(scritta(xi, (sotto[0] + sotto[1]) / 2, String(v), { corpo: 11, peso: 'normale' }));
    }
  }
  const x8 = suRegolo(a * b);
  // Fra i due regoli, dove si vede che i segni combaciano: il 2 di sopra sul
  // 1 di sotto, l'8 di sopra sul 4 di sotto.
  prims.push({ t: 'linea', da: P(x1, sopra[1]), a: P(x1, sotto[0]), tinta: 'ocra', spessore: 2.4 });
  prims.push({ t: 'linea', da: P(x8, sopra[1]), a: P(x8, sotto[0]), tinta: 'rosso', spessore: 2.4 });
  prims.push({ t: 'freccia', da: P(x0, 40), a: P(x8, 40), tinta: 'rosso', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(x0, 146), a: P(x1, 146), tinta: 'verde', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(x1, 146), a: P(x8, 146), tinta: 'blu', spessore: 1.8 });
  prims.push(scritta((x0 + x8) / 2, 26, '', { chiave: 'mat.ex.log8', corpo: 12, tinta: 'rosso' }));
  prims.push(scritta((x0 + x1) / 2, 162, '', { chiave: 'mat.ex.log2', corpo: 12, tinta: 'verde' }));
  prims.push(scritta((x1 + x8) / 2, 162, '', { chiave: 'mat.ex.log4', corpo: 12, tinta: 'blu' }));
  prims.push(scritta(220, 192, '', { chiave: 'mat.ex.somma', corpo: 13 }));
  registra('mat-lg-proprieta', fig(440, 210, prims, 'mat.ex.proprietaDid'));
}

// ---------------------------------------------------------------------------
// 196. Tre basi a confronto: log₂ x, ln x e log x
// ---------------------------------------------------------------------------

export const TRE_BASI: [number, Tinta][] = [[2, 'blu'], [Math.E, 'verde'], [10, 'rosso']];
{
  const p = piano(440, 300, { xmin: 0, xmax: 10.8, ymin: -3.2, ymax: 3.6, numeriX: [1, 2, 10], numeriY: [-2, -1, 1, 2, 3], griglia: false });
  p.segmento(0, 1, 10, 1, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  for (const [b, tinta] of TRE_BASI) {
    curvaLog(p, b, -3.2, 10.8, tinta);
    p.punto(b, 1, { tinta, r: 4.5 });
  }
  p.grezza(scritta(p.X(Math.E), p.Y(0) + 16, 'e', { corpo: 12, tinta: 'verde', corsivo: true }));
  p.grezza(scritta(p.X(7), p.Y(Math.log2(7)) - 16, 'y = log₂ x', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(8), p.Y(2.55), 'y = ln x', { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(6.3), p.Y(0.45), '', { chiave: 'mat.ex.ylg', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-lg-cambio-base', p.fine({ chiave: 'mat.ex.cambioBaseDid' }));
}

// ---------------------------------------------------------------------------
// 197. La funzione logaritmica, inversa dell'esponenziale
// ---------------------------------------------------------------------------

{
  const p = piano(360, 340, { xmin: -3.2, xmax: 5.2, ymin: -3.2, ymax: 5.2, scalaUguale: true, numeriX: [-2, 2, 4], numeriY: [-2, 2, 4], griglia: false });
  p.segmento(-3, -3, 5, 5, { tinta: 'grigio', spessore: 1.4, tratteggio: true });
  p.segmento(1, 2, 2, 1, { tinta: 'tenue', spessore: 1.2, tratteggio: true });
  p.curva((t) => 2 ** t, { tinta: 'blu', spessore: 2.6 });
  p.curva((t) => (t > 0 ? Math.log2(t) : NaN), { tinta: 'rosso', spessore: 2.6, da: 0.0005, a: 5.2, campioni: 400 });
  p.punto(1, 2, { tinta: 'blu', r: 4.5 });
  p.punto(0, 1, { tinta: 'blu', r: 4 });
  p.punto(2, 1, { tinta: 'rosso', r: 4.5 });
  p.punto(1, 0, { tinta: 'rosso', r: 4 });
  p.grezza(scritta(p.X(1.9), p.Y(4.4), 'y = 2ˣ', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(5.1), p.Y(0.9), 'y = log₂ x', { corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(4.3), p.Y(3.7), 'y = x', { corpo: 11, tinta: 'grigio', ancora: 'inizio' }));
  registra('mat-lg-funzione', p.fine({ chiave: 'mat.ex.funzioneLogDid' }));
}

// ---------------------------------------------------------------------------
// 198. Il dominio di una funzione composta: log₂(4 − x²)
// ---------------------------------------------------------------------------

export const DOMINIO = { k: 4 };
{
  const { k } = DOMINIO;
  const r = Math.sqrt(k);
  const p = piano(380, 300, { xmin: -3.2, xmax: 3.2, ymin: -3.4, ymax: 3, numeriX: [-3, -1, 1, 3], numeriY: [-2, -1, 1], griglia: false });
  for (const s of [-r, r]) p.rettaVerticale(s, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  suAsse(p, -r, r);
  p.curva((t) => (k - t * t > 0 ? Math.log2(k - t * t) : NaN), { tinta: 'blu', spessore: 2.6, da: -r + 1e-6, a: r - 1e-6, campioni: 600 });
  for (const s of [-r, r]) p.punto(s, 0, { tinta: 'verde', r: 4.5, vuoto: true });
  for (const s of [-Math.sqrt(k - 1), Math.sqrt(k - 1)]) p.punto(s, 0, { tinta: 'rosso', r: 4 });
  p.punto(0, Math.log2(k), { tinta: 'blu', r: 4 });
  p.grezza(scritta(p.X(r) + 6, p.Y(2.6), 'x = 2', { corpo: 12, tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-r) - 6, p.Y(2.6), 'x = −2', { corpo: 12, tinta: 'viola', ancora: 'fine' }));
  p.grezza(scritta(p.X(-1), p.Y(-2.8), '', { chiave: 'mat.ex.dominio', corpo: 12, tinta: 'verde' }));
  registra('mat-lg-dominio', p.fine({ chiave: 'mat.ex.dominioDid' }));
}

// ---------------------------------------------------------------------------
// 199. Un'equazione esponenziale risolta con i logaritmi: 2ˣ = 10
// ---------------------------------------------------------------------------

export const EQUAZIONE_LG = { base: 2, valore: 10 };
{
  const { base, valore } = EQUAZIONE_LG;
  const x = log(base, valore);
  const p = piano(400, 300, { xmin: -1.6, xmax: 4.4, ymin: -0.8, ymax: 13, passoY: 2, numeriX: [-1, 1, 2, 3, 4], numeriY: [2, 4, 6, 8], griglia: false });
  p.segmento(-1.6, valore, 4.4, valore, { tinta: 'rosso', spessore: 2 });
  p.curva((t) => base ** t, { tinta: 'blu', spessore: 2.6 });
  p.punto(x, valore, { tinta: 'rosso', r: 5, guide: true });
  p.grezza(scritta(p.X(-1.4), p.Y(valore) - 11, '2ˣ = 10', { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(x) + 8, p.Y(valore) + 15, '', { chiave: 'mat.ex.x332', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-lg-equazioni-esp', p.fine({ chiave: 'mat.ex.equazioniEspDid' }));
}

// ---------------------------------------------------------------------------
// 200. Un'equazione logaritmica: log₂ x + log₂(x − 2) = 3
// ---------------------------------------------------------------------------

export const EQUAZIONE_LOG = { base: 2, p: 0, r: -2, k: 3 };
{
  const { base, p: pp, r, k } = EQUAZIONE_LOG;
  const sol = logaritmicaSomma(base, pp, r, k);
  const inizio = Math.max(-pp, -r);
  const p = piano(420, 300, { xmin: -3.4, xmax: 7.4, ymin: -3.4, ymax: 4.6, numeriX: [-3, -1, 1, 4, 6], numeriY: [-2, -1, 1, 2], griglia: false });
  p.rettaVerticale(inizio, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  suAsse(p, inizio, 7.4);
  p.segmento(-3.4, k, 7.4, k, { tinta: 'rosso', spessore: 1.8 });
  p.curva((t) => (t + pp > 0 && t + r > 0 ? log(base, t + pp) + log(base, t + r) : NaN), { tinta: 'blu', spessore: 2.6, da: inizio + 1e-6, a: 7.4, campioni: 600 });
  p.punto(inizio, 0, { tinta: 'verde', r: 4.5, vuoto: true });
  for (const x of sol.accettate) p.punto(x, k, { tinta: 'rosso', r: 5, guide: true });
  for (const x of sol.scartate) {
    p.segmento(x - 0.14, -0.3, x + 0.14, 0.3, { tinta: 'rosso', spessore: 2.4 });
    p.segmento(x - 0.14, 0.3, x + 0.14, -0.3, { tinta: 'rosso', spessore: 2.4 });
    p.grezza(scritta(p.X(x), p.Y(0.95), '', { chiave: 'mat.ex.scartata', corpo: 12, tinta: 'rosso' }));
  }
  p.grezza(scritta(p.X(inizio) + 6, p.Y(4.2), 'x = 2', { corpo: 12, tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(7.3), p.Y(k) - 11, 'y = 3', { corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(3), p.Y(-1.6), 'y = log₂ x + log₂(x − 2)', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-lg-equazioni', p.fine({ chiave: 'mat.ex.equazioniLogDid' }));
}

// ---------------------------------------------------------------------------
// 201. Una disequazione logaritmica: log₂ x < 3
// ---------------------------------------------------------------------------

export const DISEQUAZIONE_LG = { base: 2, k: 3 };
{
  const { base, k } = DISEQUAZIONE_LG;
  const s = base ** k;
  const p = piano(420, 300, { xmin: -1.2, xmax: 11.4, ymin: -3.2, ymax: 4.6, numeriX: [2, 4, 6, 8, 10], numeriY: [-2, -1, 1, 2], griglia: false });
  suAsse(p, 0, s);
  p.segmento(-1.2, k, 11.4, k, { tinta: 'rosso', spessore: 1.8 });
  p.curva((t) => (t > 0 ? log(base, t) : NaN), { tinta: 'blu', spessore: 2.6, da: 0.0005, a: 11.4, campioni: 400 });
  p.punto(0, 0, { tinta: 'verde', r: 4.5, vuoto: true });
  p.punto(s, 0, { tinta: 'verde', r: 4.5, vuoto: true });
  p.punto(s, k, { tinta: 'rosso', r: 4.5 });
  p.segmento(s, 0.25, s, k, { tinta: 'rosso', spessore: 1.2, tratteggio: true });
  p.grezza(scritta(p.X(0.3), p.Y(k) - 11, 'y = 3', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(11.2), p.Y(log(base, 11.2)) - 14, 'y = log₂ x', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(4.5), p.Y(-1.6), '', { chiave: 'mat.ex.sol08', corpo: 13, tinta: 'verde' }));
  registra('mat-lg-disequazioni', p.fine({ chiave: 'mat.ex.disequazioniLogDid' }));
}

// ---------------------------------------------------------------------------
// 202. La carta logaritmica: 2ˣ diventa una retta
// ---------------------------------------------------------------------------

// L'asse y va da 1 a 1000 su tre decadi uguali: ogni decade 220/3 punti.
export const CARTA = { x0: 50, kx: 34, y0: 260, decade: 220 / 3, punti: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
export const suCarta = (x: number, y: number): Punto => P(d3(CARTA.x0 + CARTA.kx * x), d3(CARTA.y0 - CARTA.decade * Math.log10(y)));
{
  const { x0, kx, y0, decade, punti } = CARTA;
  const prims: Prim[] = [
    { t: 'freccia', da: P(x0 - 6, y0), a: P(x0 + kx * 10 + 12, y0), spessore: 2 },
    { t: 'freccia', da: P(x0, y0 + 6), a: P(x0, d3(y0 - 3 * decade - 14)), spessore: 2 },
    scritta(x0 + kx * 10 + 18, y0 + 5, 'x', { corpo: 13, ancora: 'inizio', corsivo: true }),
    scritta(x0 - 10, d3(y0 - 3 * decade - 26), 'y', { corpo: 13, ancora: 'fine', corsivo: true }),
  ];
  for (let e = 0; e < 3; e++) {
    for (let c = 1; c <= 9; c++) {
      if (e === 0 && c === 1) continue;
      const y = suCarta(0, c * 10 ** e).y;
      prims.push({ t: 'linea', da: P(x0 - (c === 1 ? 6 : 3), y), a: P(x0 + (c === 1 ? 6 : 3), y), spessore: 1.6 });
    }
  }
  const cima = suCarta(0, 1000).y;
  prims.push({ t: 'linea', da: P(x0 - 6, cima), a: P(x0 + 6, cima), spessore: 1.6 });
  for (const [v, testo] of [[1, '1'], [10, '10'], [100, '100'], [1000, '1000']] as [number, string][]) {
    prims.push(scritta(x0 - 9, suCarta(0, v).y, testo, { corpo: 11, ancora: 'fine', peso: 'normale' }));
  }
  for (let x = 1; x <= 10; x++) {
    prims.push({ t: 'linea', da: P(x0 + kx * x, y0 - 4), a: P(x0 + kx * x, y0 + 4), spessore: 1.6 });
    if (x % 2 === 0) prims.push(scritta(x0 + kx * x, y0 + 16, String(x), { corpo: 11, peso: 'normale' }));
  }
  const fineX = Math.log2(1000);
  prims.push({ t: 'linea', da: suCarta(0, 1), a: suCarta(fineX, 1000), tinta: 'blu', spessore: 2.2 });
  for (const x of punti) prims.push({ t: 'cerchio', c: suCarta(x, 2 ** x), r: 4.5, riempi: 'rosso', bordo: 'rosso', spessore: 0 });
  prims.push(scritta(suCarta(7, 2 ** 7).x + 4, suCarta(7, 2 ** 7).y + 18, 'y = 2ˣ', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(x0 + 14, 36, '', { chiave: 'mat.ex.retta', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-lg-scale', fig(420, 290, prims, 'mat.ex.scaleDid'));
}

// ---------------------------------------------------------------------------
// 203. Verifica del capitolo 21: quale base?
// ---------------------------------------------------------------------------

export const VERIFICA_LG = { base: 3, punti: [1 / 3, 1, 3, 9] };
{
  const { base, punti } = VERIFICA_LG;
  const p = piano(420, 300, { xmin: -0.6, xmax: 10.6, ymin: -2.4, ymax: 2.8, numeriX: [1, 3, 9], numeriY: [-2, -1, 1, 2], griglia: false });
  p.curva((t) => (t > 0 ? log(base, t) : NaN), { tinta: 'blu', spessore: 2.6, da: 0.0005, a: 10.6, campioni: 400 });
  for (const x of punti) p.punto(x, log(base, x), { tinta: 'blu', r: 4.5, guide: x === 3 || x === 9 });
  registra('mat-lg-verifica', p.fine({ chiave: 'mat.ex.verificaLogDid' }));
}
