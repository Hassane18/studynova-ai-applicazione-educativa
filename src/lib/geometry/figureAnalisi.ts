// Le figure dei capitoli « Successioni e serie » e « Limiti e asintoti » (liceo,
// terzo anno): i punti di aₙ = n², i quadrati di Fibonacci, le colonne di Gauss
// di una progressione aritmetica, le colonne che si dimezzano di una
// progressione geometrica, una successione crescente che non supera 2, la
// striscia ε intorno al limite, il quadrato riempito da 1/2 + 1/4 + …, le somme
// parziali della serie armonica e di quella di Basilea, il taglio di Dedekind
// in √2, la palla che rimbalza; poi il buco di (x² − 1)/(x − 1), gli asintoti
// orizzontale, verticale e obliquo, la tabella dei conti con l'infinito, il
// confronto dei gradi, una forma 0/0, i tre tipi di discontinuità, il cerchio
// di sin x < x < tan x e il grafico della verifica.
//
// I numeri vengono da analisi.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano } from './piano';
import {
  armonica, asintotoObliquo, basilea, fibonacci, geometrica, indiceDaCui, limiteAllInfinito, primiTermini, puntiCritici,
  razionale, SOMMA_BASILEA, sommaAritmetica, aritmetica,
} from './analisi';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

function rett(x0: number, y0: number, x1: number, y1: number, op: { riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean } = {}): Prim {
  return { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], chiusa: true, riempi: op.riempi, bordo: op.bordo, spessore: op.spessore, tratteggio: op.tratteggio };
}

// Un buco nel grafico: un cerchietto con il fondo della figura dentro, così la
// curva che ci passa sotto sparisce proprio lì.
const buco = (c: Punto, tinta: Tinta = 'blu'): Prim => ({ t: 'cerchio', c, r: 5, riempi: 'sfondo', bordo: tinta, spessore: 1.8 });

// Un piccolo grafico dentro un riquadro: assi grigi, la curva (spezzata dove
// esce dal riquadro o dove la funzione non esiste) e le linee tratteggiate
// degli asintoti. Serve a mettere tre casi uno accanto all'altro.
export type Riquadro = { x0: number; y0: number; w: number; h: number; xmin: number; xmax: number; ymin: number; ymax: number };
export const inRiquadro = (r: Riquadro, x: number, y: number): Punto =>
  P(d1(r.x0 + ((x - r.xmin) / (r.xmax - r.xmin)) * r.w), d1(r.y0 + ((r.ymax - y) / (r.ymax - r.ymin)) * r.h));
function miniGrafico(r: Riquadro, prims: Prim[], curve: { f: (x: number) => number; tinta: Tinta; da?: number; a?: number }[]): void {
  const o = inRiquadro(r, 0, 0);
  prims.push({ t: 'path', d: `M ${r.x0} ${o.y} L ${r.x0 + r.w} ${o.y} M ${o.x} ${r.y0} L ${o.x} ${r.y0 + r.h}`, bordo: 'grigio', spessore: 1.2 });
  for (const c of curve) {
    const da = c.da ?? r.xmin;
    const a = c.a ?? r.xmax;
    let pezzo: Punto[] = [];
    const chiudi = (): void => {
      if (pezzo.length > 1) prims.push({ t: 'poly', punti: pezzo, bordo: c.tinta, spessore: 2.2, chiusa: false });
      pezzo = [];
    };
    const n = 80;
    for (let i = 0; i <= n; i++) {
      const x = da + ((a - da) * i) / n;
      const y = c.f(x);
      if (!Number.isFinite(y) || y < r.ymin || y > r.ymax) chiudi();
      else pezzo.push(inRiquadro(r, x, y));
    }
    chiudi();
  }
}

// ===========================================================================
// Capitolo 26: successioni e serie
// ===========================================================================

// ---------------------------------------------------------------------------
// 244. Che cos'è una successione: i punti di aₙ = n²
// ---------------------------------------------------------------------------

export const QUADRATI = { termini: 6, evidenziato: 4 };
{
  const { termini, evidenziato } = QUADRATI;
  const a = primiTermini((n) => n * n, termini);
  const p = piano(420, 290, { xmin: 0, xmax: 7.2, ymin: 0, ymax: 42, passoY: 10, numeriX: [1, 2, 3, 4, 5, 6], numeriY: [10, 20, 30, 40], nomeX: 'n', nomeY: 'aₙ', griglia: false });
  a.forEach((v, i) => {
    const n = i + 1;
    p.punto(n, v, { tinta: n === evidenziato ? 'rosso' : 'blu', r: 5, guide: n === evidenziato });
  });
  const v = a[evidenziato - 1];
  p.grezza(scritta(p.X(evidenziato) - 12, p.Y(v) - 14, `a₄ = ${v}`, { corpo: 13, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(1.1), p.Y(34), 'aₙ = n²', { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-su-successioni', p.fine({ chiave: 'mat.an.successioniDid' }));
}

// ---------------------------------------------------------------------------
// 245. Per ricorrenza: i quadrati di Fibonacci 1, 1, 2, 3, 5, 8
// ---------------------------------------------------------------------------

// Ogni quadrato ha per lato un termine e si appoggia ai precedenti: sotto, a
// destra, sopra, a sinistra (in quadretti, l'origine nell'angolo del primo).
export const FIBONACCI = {
  u: 16, ox: 150, oy: 96,
  posti: [[0, 0], [1, 0], [0, 1], [2, 0], [0, -5], [-8, -5]] as [number, number][],
  riempi: ['pieno', 'pienoVerde', 'pienoOcra', 'pienoViola', 'pieno', 'pienoVerde'] as Tinta[],
};
{
  const f = FIBONACCI;
  const lati = fibonacci(f.posti.length);
  const prims: Prim[] = [];
  lati.forEach((l, i) => {
    const [qx, qy] = f.posti[i];
    const x0 = f.ox + qx * f.u;
    const y0 = f.oy + qy * f.u;
    prims.push(rett(x0, y0, x0 + l * f.u, y0 + l * f.u, { riempi: f.riempi[i], bordo: 'base', spessore: 1.4 }));
    prims.push(scritta(x0 + (l * f.u) / 2, y0 + (l * f.u) / 2, String(l), { corpo: l < 2 ? 10 : 14 }));
  });
  const termini = fibonacci(8);
  prims.push(scritta(330, 60, `${termini.join(', ')}, …`, { corpo: 13, tinta: 'blu' }));
  prims.push(scritta(330, 100, 'a₁ = a₂ = 1', { corpo: 13 }));
  prims.push(scritta(330, 130, 'aₙ₊₂ = aₙ₊₁ + aₙ', { corpo: 13, tinta: 'rosso' }));
  registra('mat-su-ricorsive', fig(440, 190, prims, 'mat.an.ricorsiveDid'));
}

// ---------------------------------------------------------------------------
// 246. Progressione aritmetica: le colonne di Gauss (2, 5, 8, 11, 14)
// ---------------------------------------------------------------------------

export const GAUSS = { a1: 2, d: 3, n: 5, x0: 26, largo: 44, passo: 54, base: 226, unita: 9 };
{
  const g = GAUSS;
  const prims: Prim[] = [];
  const an = aritmetica(g.a1, g.d, g.n);
  const altezza = g.a1 + an;
  for (let k = 1; k <= g.n; k++) {
    const v = aritmetica(g.a1, g.d, k);
    const w = aritmetica(g.a1, g.d, g.n + 1 - k);
    const x = g.x0 + (k - 1) * g.passo;
    const yv = g.base - v * g.unita;
    const yw = yv - w * g.unita;
    prims.push(rett(x, yv, x + g.largo, g.base, { riempi: 'pieno', bordo: 'blu', spessore: 1.6 }));
    prims.push(rett(x, yw, x + g.largo, yv, { riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 }));
    prims.push(scritta(x + g.largo / 2, (yv + g.base) / 2, String(v), { corpo: 13, tinta: 'blu' }));
    prims.push(scritta(x + g.largo / 2, (yw + yv) / 2, String(w), { corpo: 13, tinta: 'verde' }));
    prims.push(scritta(x + g.largo / 2, g.base + 16, `a${'₁₂₃₄₅'[k - 1]}`, { corpo: 12, tinta: 'grigio' }));
  }
  const xt = g.x0 + g.n * g.passo + 14;
  // La ragione si chiama d in italiano, tedesco e inglese, r in francese: la scritta passa dal dizionario.
  prims.push(scritta(xt, 70, '', { chiave: 'mat.an.ragioneD', corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(xt, 110, `${g.n} · ${altezza} = ${g.n * altezza}`, { corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(xt, 150, `S${'₅'} = ${g.n * altezza} : 2 = ${sommaAritmetica(g.a1, g.d, g.n)}`, { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-su-aritmetiche', fig(440, 250, prims, 'mat.an.aritmeticheDid'));
}

// ---------------------------------------------------------------------------
// 247. Progressione geometrica: 48, 24, 12, 6, 3 (ogni colonna è metà della precedente)
// ---------------------------------------------------------------------------

export const META = { a1: 48, q: 0.5, n: 5, x0: 40, largo: 40, passo: 64, base: 220, unita: 3.4 };
{
  const m = META;
  const prims: Prim[] = [];
  const tops: Punto[] = [];
  for (let k = 1; k <= m.n; k++) {
    const v = geometrica(m.a1, m.q, k);
    const x = m.x0 + (k - 1) * m.passo;
    const y = m.base - v * m.unita;
    prims.push(rett(x, y, x + m.largo, m.base, { riempi: 'pieno', bordo: 'blu', spessore: 1.6 }));
    prims.push(scritta(x + m.largo / 2, m.base + 16, String(v), { corpo: 13, tinta: 'blu' }));
    tops.push(P(x + m.largo / 2, y));
  }
  for (let k = 0; k + 1 < tops.length; k++) {
    const a = tops[k];
    const b = tops[k + 1];
    const ya = Math.min(a.y, b.y) - 16;
    prims.push({ t: 'freccia', da: P(a.x + 12, ya), a: P(b.x - 8, b.y - 8), tinta: 'rosso', spessore: 1.6 });
    prims.push(scritta((a.x + b.x) / 2 + 6, ya - 12, '· 1/2', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  }
  prims.push(scritta(392, 120, 'q = 1/2', { corpo: 13, ancora: 'mezzo' }));
  registra('mat-su-geometriche', fig(440, 250, prims, 'mat.an.geometricheDid'));
}

// ---------------------------------------------------------------------------
// 248. Monotonia e limitatezza: aₙ = 2 − 1/n sale sempre ma non supera 2
// ---------------------------------------------------------------------------

export const SALE = { termini: 10, tetto: 2 };
{
  const a = primiTermini((n) => SALE.tetto - 1 / n, SALE.termini);
  const p = piano(420, 280, { xmin: 0, xmax: 11, ymin: 0, ymax: 2.6, passoY: 0.5, numeriX: [1, 5, 10], numeriY: [1, 2], nomeX: 'n', nomeY: 'aₙ', griglia: false });
  p.segmento(0, SALE.tetto, 11, SALE.tetto, { tinta: 'verde', spessore: 1.6, tratteggio: true });
  a.forEach((v, i) => p.punto(i + 1, v, { tinta: 'blu', r: 4.5 }));
  p.grezza(scritta(p.X(10.6), p.Y(SALE.tetto) - 14, `y = ${SALE.tetto}`, { corpo: 13, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(4.6), p.Y(0.9), 'aₙ = 2 − 1/n', { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-su-monotonia', p.fine({ chiave: 'mat.an.monotoniaDid' }));
}

// ---------------------------------------------------------------------------
// 249. Il limite di una successione: aₙ = 1 + (−1)ⁿ/n e la striscia larga ε
// ---------------------------------------------------------------------------

export const STRISCIA = { L: 1, eps: 0.3, termini: 12 };
export const aStriscia = (n: number): number => 1 + (-1) ** n / n;
{
  const { L, eps, termini } = STRISCIA;
  const N = indiceDaCui(aStriscia, L, eps);
  const p = piano(440, 290, { xmin: 0, xmax: 13, ymin: -0.2, ymax: 1.8, passoY: 0.5, numeriX: [1, 5, 10], numeriY: [1], nomeX: 'n', nomeY: 'aₙ', griglia: false });
  p.grezza(rett(p.X(0), p.Y(L + eps), p.X(13), p.Y(L - eps), { riempi: 'pieno' }));
  p.segmento(0, L + eps, 13, L + eps, { tinta: 'verde', spessore: 1.4, tratteggio: true });
  p.segmento(0, L - eps, 13, L - eps, { tinta: 'verde', spessore: 1.4, tratteggio: true });
  p.segmento(N, -0.2, N, 1.8, { tinta: 'grigio', spessore: 1.2, tratteggio: true });
  for (let n = 1; n <= termini; n++) p.punto(n, aStriscia(n), { tinta: n < N ? 'rosso' : 'blu', r: 4.5 });
  p.grezza(scritta(p.X(N) + 6, p.Y(1.7), `N = ${N}`, { corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(12.7), p.Y(L + eps) - 13, '', { chiave: 'mat.an.eps', corpo: 12, tinta: 'verde', ancora: 'fine' }));
  registra('mat-su-limite', p.fine({ chiave: 'mat.an.limiteDid' }));
}

// ---------------------------------------------------------------------------
// 250. La serie geometrica: 1/2 + 1/4 + 1/8 + … riempie il quadrato
// ---------------------------------------------------------------------------

export const QUADRATO = { x0: 24, y0: 22, lato: 200 };
// I pezzi in frazioni del lato: [x, y, larghezza, altezza], ognuno metà del resto.
export const PEZZI: [number, number, number, number][] = [
  [0, 0, 1 / 2, 1], [1 / 2, 0, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 1 / 4, 1 / 2], [3 / 4, 1 / 2, 1 / 4, 1 / 4],
  [3 / 4, 3 / 4, 1 / 8, 1 / 4], [7 / 8, 3 / 4, 1 / 8, 1 / 8],
];
{
  const q = QUADRATO;
  const prims: Prim[] = [];
  const tinte: Tinta[] = ['pieno', 'pienoVerde', 'pienoOcra', 'pienoViola', 'pieno', 'pienoVerde'];
  const nomi = ['1/2', '1/4', '1/8', '1/16'];
  PEZZI.forEach(([x, y, w, h], i) => {
    const X = q.x0 + x * q.lato;
    const Y = q.y0 + y * q.lato;
    prims.push(rett(X, Y, X + w * q.lato, Y + h * q.lato, { riempi: tinte[i] }));
    if (i < nomi.length) prims.push(scritta(X + (w * q.lato) / 2, Y + (h * q.lato) / 2, nomi[i], { corpo: i < 2 ? 15 : 12 }));
  });
  prims.push(rett(q.x0, q.y0, q.x0 + q.lato, q.y0 + q.lato, { bordo: 'base', spessore: 2 }));
  const xt = q.x0 + q.lato + 24;
  const somme = ['s₁ = 1/2', 's₂ = 3/4', 's₃ = 7/8', 's₄ = 15/16'];
  somme.forEach((s, i) => prims.push(scritta(xt, 50 + i * 32, s, { corpo: 13, ancora: 'inizio' })));
  prims.push(scritta(xt, 196, '1/2 + 1/4 + 1/8 + … = 1', { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-su-serie-geometrica', fig(440, 244, prims, 'mat.an.serieGeometricaDid'));
}

// ---------------------------------------------------------------------------
// 251. Serie che crescono senza fine e serie che si fermano: armonica e Basilea
// ---------------------------------------------------------------------------

export const DUE_SERIE = { termini: 20 };
{
  const n = DUE_SERIE.termini;
  const p = piano(440, 290, { xmin: 0, xmax: 21.5, ymin: 0, ymax: 4.2, passoY: 1, numeriX: [1, 5, 10, 15, 20], numeriY: [1, 2, 3, 4], nomeX: 'n', nomeY: 'sₙ', griglia: false });
  p.segmento(0, SOMMA_BASILEA, 21.5, SOMMA_BASILEA, { tinta: 'blu', spessore: 1.4, tratteggio: true });
  for (let k = 1; k <= n; k++) {
    p.punto(k, armonica(k), { tinta: 'rosso', r: 3.8 });
    p.punto(k, basilea(k), { tinta: 'blu', r: 3.8 });
  }
  p.grezza(scritta(p.X(9), p.Y(3.75), '1 + 1/2 + 1/3 + …', { corpo: 13, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(20.6), p.Y(1.2), '1 + 1/4 + 1/9 + …', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(20.8), p.Y(SOMMA_BASILEA) - 13, 'π²/6', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-su-serie', p.fine({ chiave: 'mat.an.serieDid' }));
}

// ---------------------------------------------------------------------------
// 252. La completezza di R: √2 sulla retta e il taglio di Dedekind
// ---------------------------------------------------------------------------

export const RETTA = { o: 60, unita: 140, y: 178 };
export const suRetta = (x: number): number => d1(RETTA.o + RETTA.unita * x);
{
  const r = RETTA;
  const prims: Prim[] = [];
  const s2 = Math.SQRT2;
  const top = r.y - r.unita;
  prims.push(rett(suRetta(0), top, suRetta(1), r.y, { bordo: 'grigio', spessore: 1.4 }));
  prims.push({ t: 'linea', da: P(suRetta(0), r.y), a: P(suRetta(1), top), tinta: 'rosso', spessore: 2.2 });
  // L'arco del compasso: centro nello 0, raggio la diagonale, dalla punta della diagonale alla retta.
  const R = d1(r.unita * s2);
  prims.push({ t: 'path', d: `M ${suRetta(1)} ${top} A ${R} ${R} 0 0 1 ${suRetta(s2)} ${r.y}`, bordo: 'rosso', spessore: 1.4, tratteggio: true });
  prims.push({ t: 'freccia', da: P(14, r.y), a: P(430, r.y), spessore: 1.6 });
  for (const k of [0, 1, 2]) {
    prims.push({ t: 'linea', da: P(suRetta(k), r.y - 6), a: P(suRetta(k), r.y + 6), tinta: 'base', spessore: 1.6 });
    prims.push(scritta(suRetta(k), r.y + 18, String(k), { corpo: 12 }));
  }
  prims.push({ t: 'cerchio', c: P(suRetta(s2), r.y), r: 5, riempi: 'rosso' });
  prims.push(scritta(suRetta(s2), r.y + 18, '√2', { corpo: 13, tinta: 'rosso' }));
  prims.push(scritta(suRetta(0) - 10, r.y - r.unita / 2, '1', { corpo: 12, tinta: 'grigio', ancora: 'fine' }));
  prims.push(scritta(suRetta(0.38), top + 58, '√2', { corpo: 13, tinta: 'rosso' }));
  // Il taglio: a sinistra i razionali con x < 0 o x² < 2 (A), a destra quelli con x² > 2 (B).
  const yt = r.y + 38;
  prims.push({ t: 'linea', da: P(14, yt), a: P(suRetta(s2) - 7, yt), tinta: 'blu', spessore: 4 });
  prims.push({ t: 'linea', da: P(suRetta(s2) + 7, yt), a: P(430, yt), tinta: 'verde', spessore: 4 });
  prims.push(scritta(40, yt + 16, 'A', { corpo: 14, tinta: 'blu' }));
  prims.push(scritta(410, yt + 16, 'B', { corpo: 14, tinta: 'verde' }));
  registra('mat-su-reali', fig(440, 250, prims, 'mat.an.realiDid'));
}

// ---------------------------------------------------------------------------
// 253. Verifica: la palla che rimbalza (4 m, poi ogni volta metà altezza)
// ---------------------------------------------------------------------------

export const PALLA = { h0: 4, q: 0.5, rimbalzi: 5, suolo: 232, x0: 50, metro: 44, passo: 80 };
{
  const b = PALLA;
  const prims: Prim[] = [];
  const yh = (h: number): number => d1(b.suolo - h * b.metro);
  prims.push({ t: 'linea', da: P(20, b.suolo), a: P(300, b.suolo), tinta: 'base', spessore: 2 });
  prims.push({ t: 'linea', da: P(b.x0, yh(b.h0)), a: P(b.x0, b.suolo), tinta: 'ocra', spessore: 1.8, tratteggio: true });
  prims.push({ t: 'cerchio', c: P(b.x0, yh(b.h0) - 7), r: 7, riempi: 'ocra' });
  prims.push(scritta(b.x0 + 12, yh(b.h0) + 4, `${b.h0} m`, { corpo: 12, ancora: 'inizio' }));
  let x = b.x0;
  for (let k = 1; k <= b.rimbalzi; k++) {
    const h = geometrica(b.h0 * b.q, b.q, k);
    const w = d1(b.passo * Math.sqrt(h / 2));
    // Una parabola con il vertice alto h: il punto di controllo sta a 2h.
    prims.push({ t: 'path', d: `M ${d1(x)} ${b.suolo} Q ${d1(x + w / 2)} ${d1(b.suolo - 2 * h * b.metro)} ${d1(x + w)} ${b.suolo}`, bordo: 'ocra', spessore: 1.8 });
    if (k <= 2) prims.push(scritta(x + w / 2, yh(h) - 11, `${h} m`, { corpo: 12 }));
    x += w;
  }
  prims.push(scritta(318, 80, '4 + 2 · (2 + 1 + 1/2 + …)', { corpo: 12, ancora: 'mezzo' }));
  prims.push(scritta(318, 112, '= 4 + 2 · 4 = 12', { corpo: 13, tinta: 'rosso', ancora: 'mezzo' }));
  registra('mat-su-verifica', fig(440, 250, prims, 'mat.an.verificaSuDid'));
}

// ===========================================================================
// Capitolo 27: limiti e asintoti
// ===========================================================================

// ---------------------------------------------------------------------------
// 254. L'idea di limite: (x² − 1)/(x − 1) ha un buco in (1; 2)
// ---------------------------------------------------------------------------

export const IDEA = { num: [1, 0, -1], den: [1, -1] };
{
  const f = razionale(IDEA.num, IDEA.den);
  const [critico] = puntiCritici(IDEA.num, IDEA.den);
  const x0 = critico.x;
  const L = critico.tipo === 'buco' ? critico.limite : NaN;
  const p = piano(420, 290, { xmin: -1.6, xmax: 3.6, ymin: -0.6, ymax: 4.6, numeriX: [-1, 2, 3], numeriY: [3, 4], griglia: false });
  p.segmento(x0, 0, x0, L, { tinta: 'grigio', spessore: 1.2, tratteggio: true });
  p.segmento(0, L, x0, L, { tinta: 'grigio', spessore: 1.2, tratteggio: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6 });
  p.freccia(0.05, f(0.05) - 0.45, 0.72, f(0.72) - 0.45, { tinta: 'rosso', spessore: 1.8 });
  p.freccia(1.95, f(1.95) - 0.45, 1.28, f(1.28) - 0.45, { tinta: 'verde', spessore: 1.8 });
  p.grezza(buco(p.P(x0, L)));
  p.grezza(scritta(p.X(x0), p.Y(0) + 16, String(x0), { corpo: 12 }));
  p.grezza(scritta(p.X(0) - 10, p.Y(L), String(L), { corpo: 12, ancora: 'fine' }));
  p.grezza(scritta(p.X(3.5), p.Y(1.2), 'y = (x² − 1)/(x − 1)', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(3.55), p.Y(0.6), '', { chiave: 'mat.an.buco', corpo: 11, tinta: 'blu', ancora: 'fine' }));
  registra('mat-li-idea', p.fine({ chiave: 'mat.an.ideaDid' }));
}

// ---------------------------------------------------------------------------
// 255. Limiti all'infinito: 2x²/(x² + 1) si avvicina a 2
// ---------------------------------------------------------------------------

export const ORIZZONTALE = { num: [2, 0, 0], den: [1, 0, 1], L: 2 };
{
  const f = razionale(ORIZZONTALE.num, ORIZZONTALE.den);
  const L = ORIZZONTALE.L;
  const p = piano(440, 250, { xmin: -7.2, xmax: 7.2, ymin: -0.4, ymax: 2.9, numeriX: [-6, -4, -2, 2, 4, 6], numeriY: [1], griglia: false });
  p.segmento(-7.2, L, 7.2, L, { tinta: 'verde', spessore: 1.6, tratteggio: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(-7), p.Y(L) - 14, `y = ${L}`, { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(7), p.Y(L) - 14, '', { chiave: 'mat.an.asOrizzontale', corpo: 12, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(2.6), p.Y(0.8), 'y = 2x²/(x² + 1)', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-li-infinito', p.fine({ chiave: 'mat.an.infinitoDid' }));
}

// ---------------------------------------------------------------------------
// 256. Limiti infiniti: 1/(x − 2), da sinistra −∞, da destra +∞
// ---------------------------------------------------------------------------

export const VERTICALE = { num: [1], den: [1, -2] };
{
  const f = razionale(VERTICALE.num, VERTICALE.den);
  const [a] = puntiCritici(VERTICALE.num, VERTICALE.den);
  const p = piano(420, 300, { xmin: -2.2, xmax: 6.2, ymin: -5.2, ymax: 5.2, numeriX: [-2, -1, 3, 4, 5, 6], numeriY: [-4, -2, 2, 4], griglia: false });
  p.segmento(a.x, -5.2, a.x, 5.2, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(a.x) + 8, p.Y(0) + 16, String(a.x), { corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(a.x - 0.6), p.Y(-4.6), a.tipo === 'asintoto' && a.sinistra < 0 ? '−∞' : '+∞', { corpo: 14, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(a.x + 0.6), p.Y(4.6), a.tipo === 'asintoto' && a.destra > 0 ? '+∞' : '−∞', { corpo: 14, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.25), p.Y(-3.4), 'x → 2⁻', { corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(3.6), p.Y(2.6), 'x → 2⁺', { corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(a.x) + 8, p.Y(-4.6), '', { chiave: 'mat.an.asVerticale', corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(6), p.Y(-2.4), 'y = 1/(x − 2)', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-li-infiniti', p.fine({ chiave: 'mat.an.infinitiDid' }));
}

// ---------------------------------------------------------------------------
// 257. Le regole: i conti con l'infinito che si fanno e le forme indeterminate
// ---------------------------------------------------------------------------

export const CONTI = {
  si: ['+∞ + 5 = +∞', '+∞ + (+∞) = +∞', '−3 · (+∞) = −∞', '5 : (+∞) = 0', '5 : 0⁺ = +∞'],
  no: ['+∞ − (+∞)', '0 · ∞', '∞ : ∞', '0 : 0'],
  xs: [20, 220, 420], y0: 22, alto: 36,
};
{
  const c = CONTI;
  const prims: Prim[] = [];
  const righe = Math.max(c.si.length, c.no.length) + 1;
  const ys = Array.from({ length: righe + 1 }, (_, i) => c.y0 + i * c.alto);
  prims.push(rett(c.xs[0], ys[0], c.xs[1], ys[1], { riempi: 'pienoVerde' }));
  prims.push(rett(c.xs[1], ys[0], c.xs[2], ys[1], { riempi: 'pienoRosso' }));
  const pezzi: string[] = [];
  for (const y of ys) pezzi.push(`M ${c.xs[0]} ${y} L ${c.xs[2]} ${y}`);
  for (const x of c.xs) pezzi.push(`M ${x} ${ys[0]} L ${x} ${ys[righe]}`);
  prims.push({ t: 'path', d: pezzi.join(' '), bordo: 'tenue', spessore: 1 });
  const mezzo = (i: number): number => (ys[i] + ys[i + 1]) / 2;
  prims.push(scritta((c.xs[0] + c.xs[1]) / 2, mezzo(0), '', { chiave: 'mat.an.calcolabili', corpo: 13, tinta: 'verde' }));
  prims.push(scritta((c.xs[1] + c.xs[2]) / 2, mezzo(0), '', { chiave: 'mat.an.indeterminate', corpo: 13, tinta: 'rosso' }));
  c.si.forEach((s, i) => prims.push(scritta((c.xs[0] + c.xs[1]) / 2, mezzo(i + 1), s, { corpo: 13 })));
  c.no.forEach((s, i) => prims.push(scritta((c.xs[1] + c.xs[2]) / 2, mezzo(i + 1), s, { corpo: 13, tinta: 'rosso' })));
  registra('mat-li-regole', fig(440, c.y0 * 2 + righe * c.alto, prims, 'mat.an.regoleDid'));
}

// ---------------------------------------------------------------------------
// 258. Funzioni razionali all'infinito: il grado di sopra contro quello di sotto
// ---------------------------------------------------------------------------

export const GRADI = [
  { testa: 'n < m', formula: '4x/(x² + 1)', num: [4, 0], den: [1, 0, 1], esito: '→ 0', ymin: -2.4, ymax: 2.4 },
  { testa: 'n = m', formula: '3x²/(x² + 1)', num: [3, 0, 0], den: [1, 0, 1], esito: '→ 3', ymin: -0.8, ymax: 4 },
  { testa: 'n > m', formula: 'x³/(x² + 1)', num: [1, 0, 0, 0], den: [1, 0, 1], esito: '→ ±∞', ymin: -5, ymax: 5 },
];
export const PANNELLI = { x0: 16, largo: 128, passo: 140, y0: 50, alto: 140, xmin: -5, xmax: 5 };
{
  const q = PANNELLI;
  const prims: Prim[] = [];
  GRADI.forEach((g, i) => {
    const r: Riquadro = { x0: q.x0 + i * q.passo, y0: q.y0, w: q.largo, h: q.alto, xmin: q.xmin, xmax: q.xmax, ymin: g.ymin, ymax: g.ymax };
    const f = razionale(g.num, g.den);
    const L = limiteAllInfinito(g.num, g.den, 1);
    if (Number.isFinite(L) && L !== 0) {
      const a = inRiquadro(r, q.xmin, L);
      const b = inRiquadro(r, q.xmax, L);
      prims.push({ t: 'path', d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`, bordo: 'verde', spessore: 1.4, tratteggio: true });
    }
    miniGrafico(r, prims, [{ f, tinta: 'blu' }]);
    const cx = r.x0 + r.w / 2;
    prims.push(scritta(cx, 18, g.testa, { corpo: 14, tinta: 'rosso' }));
    prims.push(scritta(cx, 38, g.formula, { corpo: 11 }));
    prims.push(scritta(cx, q.y0 + q.alto + 20, g.esito, { corpo: 14, tinta: 'verde' }));
  });
  registra('mat-li-razionali', fig(440, 230, prims, 'mat.an.razionaliDid'));
}

// ---------------------------------------------------------------------------
// 259. La forma 0/0: (√x − 1)/(x − 1) si avvicina a 1/2
// ---------------------------------------------------------------------------

export const ZERO_SU_ZERO = { x0: 1, L: 0.5 };
export const radiceFratto = (x: number): number => (x === 1 ? NaN : (Math.sqrt(x) - 1) / (x - 1));
{
  const { x0, L } = ZERO_SU_ZERO;
  const p = piano(420, 280, { xmin: -0.6, xmax: 6.6, ymin: -0.16, ymax: 1.3, passoY: 0.5, numeriX: [2, 3, 4, 5, 6], numeriY: [1], griglia: false });
  p.segmento(x0, 0, x0, L, { tinta: 'grigio', spessore: 1.2, tratteggio: true });
  p.segmento(0, L, x0, L, { tinta: 'grigio', spessore: 1.2, tratteggio: true });
  p.curva((x) => 1 / (Math.sqrt(x) + 1), { tinta: 'blu', spessore: 2.6, da: 0, a: 6.6 });
  p.punto(0, 1, { tinta: 'blu', r: 4.5 });
  p.grezza(buco(p.P(x0, L)));
  p.grezza(scritta(p.X(x0), p.Y(0) + 16, String(x0), { corpo: 12 }));
  p.grezza(scritta(p.X(0) - 10, p.Y(L), '1/2', { corpo: 12, ancora: 'fine' }));
  p.grezza(scritta(p.X(2.2), p.Y(1.05), 'y = (√x − 1)/(x − 1)', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-li-indeterminate', p.fine({ chiave: 'mat.an.indeterminateDid' }));
}

// ---------------------------------------------------------------------------
// 260. La continuità: salto, punto eliminabile, discontinuità infinita
// ---------------------------------------------------------------------------

export const SALTO = { x0: 1, sinistra: 1, destra: 2.5 };
export const ELIMINABILE = { x0: 1, limite: 2, valore: 3.5 };
{
  const q = { x0: 16, largo: 128, passo: 140, y0: 22, alto: 150, xmin: -2, xmax: 3, ymin: -1, ymax: 4.5 };
  const prims: Prim[] = [];
  const r = (i: number): Riquadro => ({ x0: q.x0 + i * q.passo, y0: q.y0, w: q.largo, h: q.alto, xmin: q.xmin, xmax: q.xmax, ymin: q.ymin, ymax: q.ymax });
  // Salto: x a sinistra di 1 (1 compreso), x + 1,5 a destra.
  const r0 = r(0);
  miniGrafico(r0, prims, [{ f: (x) => x, tinta: 'blu', a: SALTO.x0 }, { f: (x) => x + SALTO.destra - SALTO.x0, tinta: 'blu', da: SALTO.x0 }]);
  prims.push({ t: 'cerchio', c: inRiquadro(r0, SALTO.x0, SALTO.sinistra), r: 4.5, riempi: 'blu' });
  prims.push(buco(inRiquadro(r0, SALTO.x0, SALTO.destra)));
  // Eliminabile: la retta x + 1 con un buco in (1; 2) e il punto isolato (1; 3,5).
  const r1 = r(1);
  miniGrafico(r1, prims, [{ f: (x) => x + 1, tinta: 'blu' }]);
  prims.push(buco(inRiquadro(r1, ELIMINABILE.x0, ELIMINABILE.limite)));
  prims.push({ t: 'cerchio', c: inRiquadro(r1, ELIMINABILE.x0, ELIMINABILE.valore), r: 4.5, riempi: 'blu' });
  // Infinita: 1/(x − 1)², asintoto verticale in 1.
  const r2 = r(2);
  const a = inRiquadro(r2, 1, q.ymin);
  const b = inRiquadro(r2, 1, q.ymax);
  prims.push({ t: 'path', d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`, bordo: 'rosso', spessore: 1.4, tratteggio: true });
  miniGrafico(r2, prims, [{ f: (x) => 1 / (x - 1) ** 2, tinta: 'blu' }]);
  const chiavi = ['mat.an.salto', 'mat.an.eliminabile', 'mat.an.infinita'];
  chiavi.forEach((k, i) => prims.push(scritta(q.x0 + i * q.passo + q.largo / 2, q.y0 + q.alto + 22, '', { chiave: k, corpo: 13, tinta: 'rosso' })));
  registra('mat-li-continuita', fig(440, 210, prims, 'mat.an.continuitaDid'));
}

// ---------------------------------------------------------------------------
// 261. L'asintoto obliquo: (x² − 2x + 2)/(x − 1) = x − 1 + 1/(x − 1)
// ---------------------------------------------------------------------------

export const OBLIQUO = { num: [1, -2, 2], den: [1, -1] };
{
  const f = razionale(OBLIQUO.num, OBLIQUO.den);
  const as = asintotoObliquo(OBLIQUO.num, OBLIQUO.den);
  const [v] = puntiCritici(OBLIQUO.num, OBLIQUO.den);
  const m = as?.m ?? NaN;
  const q = as?.q ?? NaN;
  const p = piano(420, 300, { xmin: -3.2, xmax: 5.2, ymin: -5.2, ymax: 5.2, numeriX: [-3, -2, -1, 2, 3, 4, 5], numeriY: [-4, 2, 4], griglia: false });
  p.segmento(v.x, -5.2, v.x, 5.2, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.curva((x) => m * x + q, { tinta: 'verde', spessore: 1.6, tratteggio: true, retta: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(v.x) + 8, p.Y(0) + 16, String(v.x), { corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(5), p.Y(1.7), `y = x − ${-q}`, { corpo: 13, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(5), p.Y(1.05), '', { chiave: 'mat.an.asObliquo', corpo: 11, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(v.x) + 8, p.Y(-4.6), '', { chiave: 'mat.an.asVerticale', corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(5), p.Y(-2.6), 'y = (x² − 2x + 2)/(x − 1)', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  registra('mat-li-obliqui', p.fine({ chiave: 'mat.an.obliquiDid' }));
}

// ---------------------------------------------------------------------------
// 262. Il limite notevole sin x / x: sul cerchio, sin x < x < tan x
// ---------------------------------------------------------------------------

export const CERCHIO = { o: P(60, 236), R: 180, x: 0.7 };
{
  const { o, R, x } = CERCHIO;
  const prims: Prim[] = [];
  const A = P(o.x + R, o.y);
  const Pt = P(d1(o.x + R * Math.cos(x)), d1(o.y - R * Math.sin(x)));
  const T = P(A.x, d1(o.y - R * Math.tan(x)));
  const H = P(Pt.x, o.y);
  prims.push({ t: 'path', d: `M ${A.x} ${A.y} A ${R} ${R} 0 0 0 ${o.x} ${o.y - R}`, bordo: 'grigio', spessore: 1.2 });
  prims.push({ t: 'path', d: `M ${o.x} ${o.y} L ${A.x + 12} ${o.y} M ${o.x} ${o.y} L ${o.x} ${o.y - R - 12}`, bordo: 'grigio', spessore: 1.2 });
  prims.push({ t: 'linea', da: o, a: T, tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'path', d: `M ${A.x} ${A.y} A ${R} ${R} 0 0 0 ${Pt.x} ${Pt.y}`, bordo: 'blu', spessore: 3 });
  prims.push({ t: 'linea', da: H, a: Pt, tinta: 'rosso', spessore: 3 });
  prims.push({ t: 'linea', da: A, a: T, tinta: 'verde', spessore: 3 });
  prims.push({ t: 'angolo', v: o, a: A, b: Pt, r: 28 });
  prims.push(scritta(o.x - 10, o.y + 12, 'O', { corpo: 12 }));
  prims.push(scritta(A.x + 8, A.y + 14, 'A', { corpo: 12 }));
  prims.push(scritta(Pt.x + 4, Pt.y - 20, 'P', { corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(T.x + 10, T.y, 'T', { corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(o.x + 44, o.y - 14, 'x', { corpo: 12, corsivo: true }));
  prims.push(scritta((o.x + A.x) / 2, o.y + 16, '1', { corpo: 12 }));
  prims.push(scritta(H.x - 8, (H.y + Pt.y) / 2, 'sin x', { corpo: 13, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta(A.x + 10, (A.y + T.y) / 2, 'tan x', { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  // Il nome dell'arco sta fra l'arco, il raggio OT e la tangente, vicino a P.
  const fuori = P(o.x + (R + 12) * Math.cos(x * 0.88), o.y - (R + 12) * Math.sin(x * 0.88));
  prims.push(scritta(fuori.x + 4, fuori.y + 4, 'x', { corpo: 13, tinta: 'blu', corsivo: true }));
  prims.push(scritta(318, 40, 'sin x < x < tan x', { corpo: 13, ancora: 'mezzo' }));
  registra('mat-li-notevoli', fig(400, 270, prims, 'mat.an.notevoliDid'));
}

// ---------------------------------------------------------------------------
// 263. Verifica: (x² − x − 2)/(x − 1), con zeri, asintoto verticale e obliquo
// ---------------------------------------------------------------------------

export const VERIFICA_LI = { num: [1, -1, -2], den: [1, -1], zeri: [-1, 2] };
{
  const v = VERIFICA_LI;
  const f = razionale(v.num, v.den);
  const as = asintotoObliquo(v.num, v.den);
  const [vert] = puntiCritici(v.num, v.den);
  const p = piano(440, 300, { xmin: -4.2, xmax: 5.2, ymin: -6.2, ymax: 6.2, numeriX: [-4, -3, 3, 4, 5], numeriY: [-4, -2, 4], griglia: false });
  p.segmento(vert.x, -6.2, vert.x, 6.2, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.curva((x) => (as?.m ?? NaN) * x + (as?.q ?? NaN), { tinta: 'verde', spessore: 1.6, tratteggio: true, retta: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6 });
  for (const z of v.zeri) p.punto(z, 0, { tinta: 'rosso', r: 5 });
  p.grezza(scritta(p.X(-1) - 8, p.Y(0) - 12, '−1', { corpo: 12, ancora: 'fine' }));
  p.grezza(scritta(p.X(2) + 6, p.Y(0) + 16, '2', { corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(vert.x) + 8, p.Y(0) - 14, String(vert.x), { corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(-2.4), p.Y(-4.3), 'y = x', { corpo: 13, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(-4), p.Y(5.6), 'y = (x² − x − 2)/(x − 1)', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-li-verifica', p.fine({ chiave: 'mat.an.verificaLiDid' }));
}
