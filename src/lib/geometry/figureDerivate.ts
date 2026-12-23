// Le figure del 4º anno di liceo: la derivata (capitolo 32, mat-de-*) e lo
// studio di funzione con le sue applicazioni (capitolo 33, mat-sd-*).
//
// Quasi tutte sono grafici su un piano cartesiano senza reticolo (`piano`
// con griglia: false); i numeri vengono dagli attrezzi di derivate.ts, così
// la figura e la lezione dicono la stessa cosa. Le figure a due riquadri
// mettono un secondo piano sotto (o accanto) al primo con `sposta`. Le parole
// stanno nel dizionario (chiavi mat.de.*); le formule sono testo fisso.

import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano } from './piano';
import { valore, type Polinomio } from './analisi';
import {
  derivaPolinomio, flessi, funzione, newton, scatolaMigliore, secante, stazionari, tangente, valorMedio, volumeScatola,
} from './derivate';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

function rett(x0: number, y0: number, x1: number, y1: number, op: { riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean } = {}): Prim {
  return { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], chiusa: true, riempi: op.riempi, bordo: op.bordo, spessore: op.spessore, tratteggio: op.tratteggio };
}

// Sposta tutto un riquadro: serve a mettere due piani nella stessa figura.
function sposta(prims: readonly Prim[], dx: number, dy: number): Prim[] {
  const s = (p: Punto): Punto => P(d1(p.x + dx), d1(p.y + dy));
  return prims.map((q): Prim => {
    switch (q.t) {
      case 'poly': return { ...q, punti: q.punti.map(s) };
      case 'linea': return { ...q, da: s(q.da), a: s(q.a) };
      case 'freccia': return { ...q, da: s(q.da), a: s(q.a) };
      case 'cerchio': return { ...q, c: s(q.c) };
      case 'testo': return { ...q, p: s(q.p) };
      default: throw new Error(`sposta: primitiva ${q.t} non prevista`);
    }
  });
}

// ===========================================================================
// Capitolo 32: la derivata
// ===========================================================================

// ---------------------------------------------------------------------------
// 304. Dalla secante alla tangente: y = x² nel punto P(1; 1)
// ---------------------------------------------------------------------------

export const TANGENTE = { f: [1, 0, 0] as Polinomio, a: 1, q: [3, 2.5] };
{
  const { f, a, q } = TANGENTE;
  const F = funzione(f);
  const p = piano(440, 300, { xmin: -0.7, xmax: 3.6, ymin: -2.4, ymax: 10.4, passoY: 2, numeriX: [1, 2, 3], numeriY: [2, 4, 6, 8], griglia: false });
  for (const b of q) {
    const s = secante(F, a, b);
    p.retta(s.m, s.q, { tinta: 'verde', spessore: 1.8 });
  }
  const t = tangente(f, a);
  p.retta(t.m, t.q, { tinta: 'rosso', spessore: 2.4 });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  q.forEach((b, i) => p.punto(b, F(b), { tinta: 'verde' }).grezza(i === 0 ? scritta(p.X(b) - 9, p.Y(F(b)) - 10, 'Q₁', { tinta: 'verde', ancora: 'fine' }) : scritta(p.X(b) + 8, p.Y(F(b)) + 12, 'Q₂', { tinta: 'verde', ancora: 'inizio' })));
  p.punto(a, F(a), { tinta: 'rosso' });
  p.grezza(scritta(p.X(a) + 10, p.Y(F(a)) + 6, 'P', { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.2), p.Y(9.6), '', { chiave: 'mat.de.pq1', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.2), p.Y(8.6), '', { chiave: 'mat.de.pq2', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.2), p.Y(7.6), '', { chiave: 'mat.de.tangenteP', tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-0.62), p.Y(1.05), 'y = x²', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-de-tangente', p.fine({ chiave: 'mat.de.tangenteDid' }));
}

// ---------------------------------------------------------------------------
// 305. Velocità media e istantanea: un sasso che cade, s(t) = 5t²
// ---------------------------------------------------------------------------

export const VELOCITA = { s: [5, 0, 0] as Polinomio, t1: 1, t2: 3, t: 2 };
{
  const { s, t1, t2, t } = VELOCITA;
  const S = funzione(s);
  const p = piano(440, 300, { xmin: -0.3, xmax: 3.5, ymin: -4, ymax: 58, passoY: 10, numeriX: [1, 2, 3], numeriY: [10, 20, 30, 40, 50], nomeX: 't (s)', nomeY: 's (m)', griglia: false });
  const sec = secante(S, t1, t2);
  p.segmento(t1 - 0.3, sec.m * (t1 - 0.3) + sec.q, t2 + 0.3, sec.m * (t2 + 0.3) + sec.q, { tinta: 'verde', spessore: 2.2 });
  const tg = tangente(s, t);
  p.segmento(t - 0.8, tg.m * (t - 0.8) + tg.q, t + 0.9, tg.m * (t + 0.9) + tg.q, { tinta: 'rosso', spessore: 2.2 });
  p.curva(S, { tinta: 'blu', spessore: 2.6, da: 0 });
  p.punto(t1, S(t1), { tinta: 'verde' });
  p.punto(t2, S(t2), { tinta: 'verde' });
  p.punto(t, S(t), { tinta: 'rosso' });
  p.grezza(scritta(p.X(t1) - 9, p.Y(S(t1)) - 10, 'A', { tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(t2) - 10, p.Y(S(t2)) - 10, 'B', { tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(t) + 10, p.Y(S(t)) + 12, 'P', { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.1), p.Y(53), '', { chiave: 'mat.de.vMedia', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.1), p.Y(47), '', { chiave: 'mat.de.vIstante', tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(3.35), p.Y(30), 's = 5t²', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-de-velocita', p.fine({ chiave: 'mat.de.velocitaDid' }));
}

// ---------------------------------------------------------------------------
// 306. La derivata in un punto: il triangolo del rapporto incrementale
// ---------------------------------------------------------------------------

export const DEFINIZIONE = { f: [0.5, 0, 1] as Polinomio, a: 1, h: 2 };
{
  const { f, a, h } = DEFINIZIONE;
  const F = funzione(f);
  const p = piano(440, 300, { xmin: -0.4, xmax: 3.8, ymin: -0.7, ymax: 7.4, passoX: 10, passoY: 10, numeriX: false, numeriY: false, griglia: false, margine: { sx: 72 } });
  const [ya, yb] = [F(a), F(a + h)];
  p.segmento(a, 0, a, ya, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(a + h, 0, a + h, ya, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(0, ya, a, ya, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(0, yb, a + h, yb, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(a, ya, a + h, ya, { tinta: 'base', spessore: 1.8 });
  p.segmento(a + h, ya, a + h, yb, { tinta: 'base', spessore: 1.8 });
  const sec = secante(F, a, a + h);
  p.segmento(a - 0.45, sec.m * (a - 0.45) + sec.q, a + h + 0.35, sec.m * (a + h + 0.35) + sec.q, { tinta: 'verde', spessore: 2.2 });
  const tg = tangente(f, a);
  p.segmento(-0.2, tg.m * -0.2 + tg.q, 2.3, tg.m * 2.3 + tg.q, { tinta: 'rosso', spessore: 2.2 });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(a, ya, { tinta: 'rosso' });
  p.punto(a + h, yb, { tinta: 'verde' });
  p.grezza(scritta(p.X(a) - 8, p.Y(ya) - 12, 'P', { tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(a + h) + 10, p.Y(yb) + 13, 'Q', { tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(a), p.Y(0) + 16, 'a', { corsivo: true }));
  p.grezza(scritta(p.X(a + h), p.Y(0) + 16, 'a + h', { corsivo: true }));
  p.grezza(scritta(p.X(0) - 7, p.Y(ya), 'f(a)', { ancora: 'fine', corsivo: true }));
  p.grezza(scritta(p.X(0) - 7, p.Y(yb), 'f(a + h)', { ancora: 'fine', corsivo: true }));
  p.grezza(scritta(p.X(a + h / 2), p.Y(ya) + 14, 'h', { corsivo: true }));
  p.grezza(scritta(p.X(a + h) + 8, p.Y((ya + yb) / 2) + 18, 'Δy', { ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.15), p.Y(6.9), 'm = (f(a + h) − f(a)) / h', { tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.15), p.Y(6.15), '', { chiave: 'mat.de.limite', tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-de-definizione', p.fine({ chiave: 'mat.de.definizioneDid' }));
}

// ---------------------------------------------------------------------------
// 307. Derivabile o no: y = |x² − 1| ha due punti angolosi
// ---------------------------------------------------------------------------

export const ANGOLOSO = { angoli: [-1, 1], lungo: 0.6 };
{
  const f = (x: number): number => Math.abs(x * x - 1);
  const p = piano(440, 300, { xmin: -2.3, xmax: 2.3, ymin: -0.75, ymax: 3.8, numeriX: [-2, -1, 1, 2], numeriY: [2, 3], griglia: false });
  for (const c of ANGOLOSO.angoli) {
    // Da una parte la pendenza è −2, dall'altra 2: due semitangenti che salgono dall'angolo.
    const L = ANGOLOSO.lungo;
    p.segmento(c - L, 2 * L, c, 0, { tinta: 'rosso', spessore: 2.2 });
    p.segmento(c, 0, c + L, 2 * L, { tinta: 'rosso', spessore: 2.2 });
  }
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: -2.3, a: -1 });
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: -1, a: 1 });
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: 1, a: 2.3 });
  for (const c of ANGOLOSO.angoli) {
    p.punto(c, 0, { tinta: 'rosso' });
    p.grezza(scritta(p.X(c), p.Y(0) + 33, '', { chiave: 'mat.de.angoloso', tinta: 'rosso', corpo: 11 }));
  }
  p.grezza(scritta(p.X(0.42), p.Y(0.3), 'm = −2', { tinta: 'rosso', corpo: 11 }));
  p.grezza(scritta(p.X(1.56), p.Y(0.3), 'm = 2', { tinta: 'rosso', corpo: 11 }));
  p.grezza(scritta(p.X(0.3), p.Y(3.35), 'y = |x² − 1|', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-de-derivabile', p.fine({ chiave: 'mat.de.derivabileDid' }));
}

// ---------------------------------------------------------------------------
// 308. La funzione derivata: le pendenze di y = x² finiscono sulla retta y = 2x
// ---------------------------------------------------------------------------

export const FUNZIONE = { f: [1, 0, 0] as Polinomio, xs: [-2, -1, 0, 1, 2], mezzo: 0.4, alto: 192 };
{
  const { f, xs, mezzo, alto } = FUNZIONE;
  const F = funzione(f);
  const df = derivaPolinomio(f);
  const sopra = piano(440, alto, { xmin: -2.7, xmax: 2.7, ymin: -0.7, ymax: 5.8, numeriX: [-2, -1, 1, 2], numeriY: [2, 4], griglia: false, margine: { giu: 22 } });
  sopra.curva(F, { tinta: 'blu', spessore: 2.6 });
  for (const x of xs) {
    const t = tangente(f, x);
    sopra.segmento(x - mezzo, t.m * (x - mezzo) + t.q, x + mezzo, t.m * (x + mezzo) + t.q, { tinta: 'rosso', spessore: 2 });
  }
  for (const x of xs) sopra.punto(x, F(x), { tinta: 'rosso', r: 3.5 });
  sopra.grezza(scritta(sopra.X(-0.95), sopra.Y(5.0), 'f(x) = x²', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  const sotto = piano(440, 196, { xmin: -2.7, xmax: 2.7, ymin: -4.8, ymax: 5.4, passoY: 2, numeriX: [-2, -1, 1, 2], numeriY: [-4, -2, 2, 4], griglia: false });
  sotto.retta(df[0], df[1], { tinta: 'verde', spessore: 2.4 });
  for (const x of xs) sotto.punto(x, valore(df, x), { tinta: 'rosso', r: 3.5 });
  sotto.grezza(scritta(sotto.X(-0.55), sotto.Y(3.1), 'f′(x) = 2x', { corpo: 13, tinta: 'verde', ancora: 'fine' }));
  const prims = [...sopra.fine().prims, ...sposta(sotto.fine().prims, 0, alto)];
  registra('mat-de-funzione', fig(440, alto + 196, prims, 'mat.de.funzioneDid'));
}

// ---------------------------------------------------------------------------
// 309. La regola del prodotto: il rettangolo u · v che cresce
// ---------------------------------------------------------------------------

export const PRODOTTO = { x0: 70, y0: 280, u: 210, v: 140, du: 64, dv: 44 };
{
  const { x0, y0, u, v, du, dv } = PRODOTTO;
  const prims: Prim[] = [];
  prims.push(rett(x0, y0 - v, x0 + u, y0, { riempi: 'pieno', bordo: 'base', spessore: 1.6 }));
  prims.push(rett(x0 + u, y0 - v, x0 + u + du, y0, { riempi: 'pienoVerde', bordo: 'base', spessore: 1.6 }));
  prims.push(rett(x0, y0 - v - dv, x0 + u, y0 - v, { riempi: 'pienoRosso', bordo: 'base', spessore: 1.6 }));
  prims.push(rett(x0 + u, y0 - v - dv, x0 + u + du, y0 - v, { riempi: 'pienoOcra', bordo: 'base', spessore: 1.6 }));
  prims.push(scritta(x0 + u / 2, y0 - v / 2, 'u · v', { corpo: 14 }));
  prims.push(scritta(x0 + u + du / 2, y0 - v / 2, 'Δu · v', { corpo: 12 }));
  prims.push(scritta(x0 + u / 2, y0 - v - dv / 2, 'u · Δv', { corpo: 12 }));
  prims.push(scritta(x0 + u + du / 2, y0 - v - dv / 2, 'Δu·Δv', { corpo: 11 }));
  prims.push(scritta(x0 + u / 2, y0 + 16, 'u', { corsivo: true, corpo: 13 }));
  prims.push(scritta(x0 + u + du / 2, y0 + 16, 'Δu', { corpo: 13 }));
  prims.push(scritta(x0 - 10, y0 - v / 2, 'v', { corsivo: true, corpo: 13, ancora: 'fine' }));
  prims.push(scritta(x0 - 10, y0 - v - dv / 2, 'Δv', { corpo: 13, ancora: 'fine' }));
  prims.push(scritta(220, 28, '(u · v)′ = u′ · v + u · v′', { corpo: 14 }));
  registra('mat-de-regole', fig(440, 310, prims, 'mat.de.regoleDid'));
}

// ---------------------------------------------------------------------------
// 310. La regola della catena: y = (3x + 1)² in x = 1
// ---------------------------------------------------------------------------

export const CATENA = { g: [3, 1] as Polinomio, f: [1, 0, 0] as Polinomio, x: 1 };
{
  const { g, f, x } = CATENA;
  const u = valore(g, x);
  const y = valore(f, u);
  const du = valore(derivaPolinomio(g), x);
  const dy = valore(derivaPolinomio(f), u);
  const prims: Prim[] = [];
  const scatole = [
    { x0: 14, x1: 104, testo: `x = ${x}`, tinta: 'blu' as Tinta },
    { x0: 166, x1: 296, testo: `u = 3x + 1 = ${u}`, tinta: 'verde' as Tinta },
    { x0: 346, x1: 434, testo: `y = u² = ${y}`, tinta: 'rosso' as Tinta },
  ];
  const [ya, yb] = [52, 92];
  prims.push(scritta(224, 22, 'y = (3x + 1)²', { corpo: 14 }));
  for (const s of scatole) {
    prims.push(rett(s.x0, ya, s.x1, yb, { bordo: s.tinta, spessore: 2 }));
    prims.push(scritta((s.x0 + s.x1) / 2, (ya + yb) / 2, s.testo, { corpo: 13, tinta: s.tinta }));
  }
  prims.push({ t: 'freccia', da: P(106, 72), a: P(164, 72), spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(298, 72), a: P(344, 72), spessore: 1.8 });
  prims.push(scritta(135, 60, `· ${du}`, { corpo: 12 }));
  prims.push(scritta(321, 60, `· ${dy}`, { corpo: 12 }));
  prims.push(scritta(135, 114, `du/dx = ${du}`, { corpo: 12, tinta: 'verde' }));
  prims.push(scritta(321, 114, `dy/du = 2u = ${dy}`, { corpo: 12, tinta: 'rosso' }));
  prims.push({ t: 'poly', punti: [P(59, yb + 2), P(59, 150), P(390, 150)], chiusa: false, bordo: 'base', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(390, 150), a: P(390, yb + 4), spessore: 1.8 });
  prims.push(scritta(224, 138, `· ${du * dy}`, { corpo: 12 }));
  prims.push(scritta(224, 168, `dy/dx = ${du} · ${dy} = ${du * dy}`, { corpo: 13 }));
  registra('mat-de-catena', fig(440, 186, prims, 'mat.de.catenaDid'));
}

// ---------------------------------------------------------------------------
// 311. Le derivate elementari: la pendenza di sin x è cos x
// ---------------------------------------------------------------------------

export const ELEMENTARI = { xs: [0, Math.PI / 2, Math.PI], mezzo: 0.75 };
{
  const { xs, mezzo } = ELEMENTARI;
  const p = piano(460, 250, { xmin: -0.7, xmax: 6.75, ymin: -1.5, ymax: 1.6, passoX: Math.PI / 2, numeriX: false, numeriY: [-1], griglia: false });
  p.curva(Math.cos, { tinta: 'verde', spessore: 2.2 });
  p.curva(Math.sin, { tinta: 'blu', spessore: 2.6 });
  for (const x of xs) {
    const m = Math.cos(x);
    p.segmento(x - mezzo, Math.sin(x) - m * mezzo, x + mezzo, Math.sin(x) + m * mezzo, { tinta: 'rosso', spessore: 2 });
  }
  // Il numero 1 dell'asse y sta sopra la tacca: a sinistra la curva del coseno ci passerebbe sopra.
  p.grezza(scritta(p.X(0) - 7, p.Y(1) - 12, '1', { corpo: 11, peso: 'normale', ancora: 'fine' }));
  for (const x of xs) {
    p.punto(x, Math.sin(x), { tinta: 'rosso', r: 4 });
    p.punto(x, Math.cos(x), { tinta: 'verde', r: 4 });
  }
  const nomi: [number, string][] = [[Math.PI / 2, 'π/2'], [Math.PI, 'π'], [(3 * Math.PI) / 2, '3π/2'], [2 * Math.PI, '2π']];
  for (const [x, t] of nomi) p.grezza(scritta(p.X(x), p.Y(0) + 28, t, { corpo: 11, peso: 'normale' }));
  p.grezza(scritta(p.X(4.05), p.Y(1.35), 'y = sin x', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(4.05), p.Y(1.0), 'y = cos x', { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.25), p.Y(-1.3), '(sin x)′ = cos x', { corpo: 13, ancora: 'inizio' }));
  registra('mat-de-elementari', p.fine({ chiave: 'mat.de.elementariDid' }));
}

// ---------------------------------------------------------------------------
// 312. L'equazione della retta tangente: y = x² − 4x + 5 in P(3; 2)
// ---------------------------------------------------------------------------

export const RETTA_TANGENTE = { f: [1, -4, 5] as Polinomio, a: 3 };
{
  const { f, a } = RETTA_TANGENTE;
  const F = funzione(f);
  const t = tangente(f, a);
  const [v] = stazionari(f);
  const p = piano(440, 300, { xmin: -0.5, xmax: 5.2, ymin: -0.9, ymax: 6.4, numeriX: [1, 2, 3, 4, 5], numeriY: [1, 2, 3, 4], griglia: false });
  p.segmento(v.x - 1.2, v.y, v.x + 1.2, v.y, { tinta: 'verde', spessore: 2, tratteggio: true });
  p.retta(t.m, t.q, { tinta: 'rosso', spessore: 2.4 });
  p.segmento(a, F(a), a + 1, F(a), { tinta: 'ocra', spessore: 2.2 });
  p.segmento(a + 1, F(a), a + 1, F(a) + t.m, { tinta: 'ocra', spessore: 2.2 });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(a, F(a), { tinta: 'rosso' });
  p.punto(v.x, v.y, { tinta: 'verde' });
  p.grezza(scritta(p.X(a) - 9, p.Y(F(a)) - 12, 'P', { tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(v.x), p.Y(v.y) + 18, 'V', { tinta: 'verde' }));
  p.grezza(scritta(p.X(a + 0.5), p.Y(F(a)) + 13, '1', { tinta: 'ocra' }));
  p.grezza(scritta(p.X(a + 1) + 8, p.Y(F(a) + t.m / 2), String(t.m), { tinta: 'ocra', ancora: 'inizio' }));
  p.grezza(scritta(p.X(v.x + 1.25) + 4, p.Y(v.y), `y = ${v.y}`, { tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.2), p.Y(5.8), `y = ${t.m}x − ${-t.q}`, { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.2), p.Y(5.0), 'y = x² − 4x + 5', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-de-retta-tangente', p.fine({ chiave: 'mat.de.rettaTangenteDid' }));
}

// ---------------------------------------------------------------------------
// 313. Verifica: y = x³ − 2x, la tangente in A(1; −1) e il punto C(−2; −4)
// ---------------------------------------------------------------------------

export const VERIFICA_DE = { f: [1, 0, -2, 0] as Polinomio, a: 1, c: -2 };
{
  const { f, a, c } = VERIFICA_DE;
  const F = funzione(f);
  const t = tangente(f, a);
  const p = piano(440, 300, { xmin: -2.6, xmax: 2.3, ymin: -4.9, ymax: 4.9, passoY: 2, numeriX: [-2, -1, 1, 2], numeriY: [-4, 2, 4], griglia: false });
  p.retta(t.m, t.q, { tinta: 'rosso', spessore: 2.4 });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(a, F(a), { tinta: 'rosso' });
  p.punto(c, F(c), { tinta: 'verde' });
  p.grezza(scritta(p.X(a) + 10, p.Y(F(a)) + 12, 'A', { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(c) - 9, p.Y(F(c)) - 12, 'C', { tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(2.2), p.Y(-1.3), `y = x − ${-t.q}`, { corpo: 13, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(-1.0), p.Y(3.6), 'y = x³ − 2x', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-de-verifica', p.fine({ chiave: 'mat.de.verificaDeDid' }));
}

// ===========================================================================
// Capitolo 33: lo studio di funzione e le applicazioni
// ===========================================================================

// ---------------------------------------------------------------------------
// 314. Crescente o decrescente: y = x³ − 3x e il segno di f′
// ---------------------------------------------------------------------------

export const MONOTONIA = { f: [1, 0, -3, 0] as Polinomio, righe: [250, 282, 314] };
{
  const { f, righe } = MONOTONIA;
  const F = funzione(f);
  const st = stazionari(f);
  const p = piano(440, 336, { xmin: -2.6, xmax: 2.6, ymin: -3.2, ymax: 3.2, numeriX: [-2, 2], numeriY: [-2, 2], griglia: false, margine: { giu: 112 } });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  for (const s of st) p.punto(s.x, s.y, { tinta: s.tipo === 'massimo' ? 'rosso' : 'verde' });
  p.grezza(scritta(p.X(1.55), p.Y(2.6), 'y = x³ − 3x', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  // La tabella dei segni, sotto il grafico, con le colonne sotto i punti stazionari.
  const [rx, rd, rf] = righe;
  const prims: Prim[] = [];
  prims.push({ t: 'linea', da: P(10, rx + 14), a: P(430, rx + 14), tinta: 'tenue', spessore: 1.2 });
  prims.push({ t: 'linea', da: P(10, rd + 14), a: P(430, rd + 14), tinta: 'tenue', spessore: 1.2 });
  prims.push(scritta(16, rx, 'x', { corsivo: true, ancora: 'inizio' }));
  prims.push(scritta(16, rd, 'f′(x)', { corsivo: true, ancora: 'inizio' }));
  prims.push(scritta(16, rf, 'f(x)', { corsivo: true, ancora: 'inizio' }));
  for (const s of st) {
    // La linea della colonna si interrompe attorno allo 0, che sta proprio su di essa.
    prims.push({ t: 'linea', da: P(p.X(s.x), rx + 14), a: P(p.X(s.x), rd - 10), tinta: 'tenue', spessore: 1.2, tratteggio: true });
    prims.push({ t: 'linea', da: P(p.X(s.x), rd + 10), a: P(p.X(s.x), rf + 16), tinta: 'tenue', spessore: 1.2, tratteggio: true });
    prims.push(scritta(p.X(s.x), rx, String(s.x).replace('-', '−')));
    prims.push(scritta(p.X(s.x), rd, '0'));
  }
  const centri = [-2, 0, 2];
  centri.forEach((c, i) => {
    const su = i !== 1;
    prims.push(scritta(p.X(c), rd, su ? '+' : '−', { corpo: 15, tinta: su ? 'verde' : 'rosso' }));
    const [x1, x2] = [p.X(c) - 28, p.X(c) + 28];
    prims.push({ t: 'freccia', da: P(x1, su ? rf + 9 : rf - 9), a: P(x2, su ? rf - 9 : rf + 9), tinta: su ? 'verde' : 'rosso', spessore: 2 });
  });
  p.grezza(...prims);
  registra('mat-sd-monotonia', p.fine({ chiave: 'mat.de.monotoniaDid' }));
}

// ---------------------------------------------------------------------------
// 315. Massimi e minimi: y = x³ − 6x² + 9x + 1 sull'intervallo [0; 4]
// ---------------------------------------------------------------------------

export const ESTREMI = { f: [1, -6, 9, 1] as Polinomio, a: 0, b: 4 };
{
  const { f, a, b } = ESTREMI;
  const F = funzione(f);
  const st = stazionari(f);
  const p = piano(440, 300, { xmin: -0.5, xmax: 4.6, ymin: -0.8, ymax: 6.6, numeriX: [1, 2, 3, 4], numeriY: [1, 2, 3, 4, 5, 6], griglia: false });
  const M = st.find((s) => s.tipo === 'massimo')!;
  const m = st.find((s) => s.tipo === 'minimo')!;
  p.segmento(M.x, M.y, b, F(b), { tinta: 'rosso', spessore: 1.4, tratteggio: true });
  p.segmento(b, 0, b, F(b), { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(M.x - 0.5, M.y, M.x + 0.5, M.y, { tinta: 'rosso', spessore: 2.2 });
  p.segmento(m.x - 0.5, m.y, m.x + 0.5, m.y, { tinta: 'verde', spessore: 2.2 });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(M.x, M.y, { tinta: 'rosso' });
  p.punto(m.x, m.y, { tinta: 'verde' });
  p.punto(a, F(a), { tinta: 'blu', vuoto: true });
  p.punto(b, F(b), { tinta: 'blu', vuoto: true });
  p.grezza(scritta(p.X(M.x), p.Y(M.y) - 16, '', { chiave: 'mat.de.massimo', tinta: 'rosso' }));
  p.grezza(scritta(p.X(m.x), p.Y(m.y) + 20, '', { chiave: 'mat.de.minimo', tinta: 'verde' }));
  p.grezza(scritta(p.X(a) + 10, p.Y(F(a)) + 13, 'A', { tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(b) + 10, p.Y(F(b)) + 4, 'B', { tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(2.05), p.Y(6.15), 'y = x³ − 6x² + 9x + 1', { corpo: 13, tinta: 'blu' }));
  registra('mat-sd-estremi', p.fine({ chiave: 'mat.de.estremiDid' }));
}

// ---------------------------------------------------------------------------
// 316. I teoremi di Rolle e di Lagrange: y = x³ su [−1; 2]
// ---------------------------------------------------------------------------

export const TEOREMI = { f: [1, 0, 0, 0] as Polinomio, a: -1, b: 2 };
{
  const { f, a, b } = TEOREMI;
  const F = funzione(f);
  const { m, c: [c] } = valorMedio(f, a, b);
  const sec = secante(F, a, b);
  const t = tangente(f, c);
  const p = piano(440, 300, { xmin: -1.6, xmax: 2.5, ymin: -2.6, ymax: 9.4, passoY: 2, numeriX: [1, 2], numeriY: [4, 6, 8], griglia: false });
  p.segmento(a - 0.3, sec.m * (a - 0.3) + sec.q, b + 0.25, sec.m * (b + 0.25) + sec.q, { tinta: 'verde', spessore: 2.2 });
  p.retta(t.m, t.q, { tinta: 'rosso', spessore: 2.2 });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(a, F(a), { tinta: 'verde' });
  p.punto(b, F(b), { tinta: 'verde' });
  p.punto(c, F(c), { tinta: 'rosso' });
  p.grezza(scritta(p.X(a) - 10, p.Y(F(a)) - 8, 'A', { tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(b) - 10, p.Y(F(b)) - 6, 'B', { tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(c) + 10, p.Y(F(c)) + 12, 'C', { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-1.35), p.Y(6.8), '', { chiave: 'mat.de.mAB', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-1.35), p.Y(5.8), `f′(${c}) = ${t.m}`, { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.25), p.Y(-1.6), 'y = x³', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sd-teoremi', p.fine({ chiave: 'mat.de.teoremiDid' }));
}

// ---------------------------------------------------------------------------
// 317. Concavità e flessi: y = x⁴ − 6x²
// ---------------------------------------------------------------------------

export const CONCAVITA = { f: [1, 0, -6, 0, 0] as Polinomio, mezzo: 0.6 };
{
  const { f, mezzo } = CONCAVITA;
  const F = funzione(f);
  const fl = flessi(f);
  const p = piano(440, 300, { xmin: -3, xmax: 3, ymin: -10.5, ymax: 4.6, passoY: 2, numeriX: [-2, 2], numeriY: [-8, -4, 2, 4], griglia: false });
  p.curva(F, { tinta: 'verde', spessore: 2.6, a: fl[0].x });
  p.curva(F, { tinta: 'rosso', spessore: 2.6, da: fl[0].x, a: fl[1].x });
  p.curva(F, { tinta: 'verde', spessore: 2.6, da: fl[1].x });
  for (const q of fl) p.segmento(q.x - mezzo, q.y - q.pendenza * mezzo, q.x + mezzo, q.y + q.pendenza * mezzo, { tinta: 'ocra', spessore: 2, tratteggio: true });
  fl.forEach((q, i) => {
    p.punto(q.x, q.y, { tinta: 'ocra' });
    p.grezza(scritta(p.X(q.x) + (i === 0 ? -12 : 12), p.Y(q.y) - 8, `F${'₁₂'[i]}`, { tinta: 'ocra', ancora: i === 0 ? 'fine' : 'inizio' }));
  });
  p.grezza(scritta(p.X(2.6), p.Y(-6.6), 'f″ > 0', { tinta: 'verde' }));
  p.grezza(scritta(p.X(-2.6), p.Y(-6.6), 'f″ > 0', { tinta: 'verde' }));
  p.grezza(scritta(p.X(0) + 12, p.Y(1.7), 'f″ < 0', { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.9), p.Y(3.8), 'y = x⁴ − 6x²', { corpo: 13, ancora: 'inizio' }));
  registra('mat-sd-concavita', p.fine({ chiave: 'mat.de.concavitaDid' }));
}

// ---------------------------------------------------------------------------
// 318. Lo studio completo di un polinomio: y = x³ − 3x²
// ---------------------------------------------------------------------------

export const STUDIO = { f: [1, -3, 0, 0] as Polinomio };
{
  const { f } = STUDIO;
  const F = funzione(f);
  const st = stazionari(f);
  const [fl] = flessi(f);
  const p = piano(440, 300, { xmin: -1.3, xmax: 3.6, ymin: -5.3, ymax: 2.3, numeriX: [-1, 1, 2], numeriY: [-4, -2, 2], griglia: false });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  for (const s of st) {
    p.punto(s.x, s.y, { tinta: s.tipo === 'massimo' ? 'rosso' : 'verde' });
    const sopra = s.tipo === 'massimo';
    p.grezza(scritta(p.X(s.x) + (sopra ? 10 : 0), p.Y(s.y) + (sopra ? -13 : 18), '', { chiave: sopra ? 'mat.de.massimo' : 'mat.de.minimo', tinta: sopra ? 'rosso' : 'verde', ancora: sopra ? 'inizio' : 'mezzo' }));
  }
  p.punto(fl.x, fl.y, { tinta: 'ocra' });
  p.grezza(scritta(p.X(fl.x) + 12, p.Y(fl.y) - 2, '', { chiave: 'mat.de.flesso', tinta: 'ocra', ancora: 'inizio' }));
  p.punto(3, 0, { tinta: 'blu' });
  p.grezza(scritta(p.X(-0.18), p.Y(1.5), 'y = x³ − 3x²', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-sd-studio', p.fine({ chiave: 'mat.de.studioDid' }));
}

// ---------------------------------------------------------------------------
// 319. Lo studio di una funzione razionale: y = x² / (x − 1)
// ---------------------------------------------------------------------------

export const RAZIONALE = { num: [1, 0, 0] as Polinomio, den: [1, -1] as Polinomio, massimo: [0, 0], minimo: [2, 4] };
{
  const f = (x: number): number => valore(RAZIONALE.num, x) / valore(RAZIONALE.den, x);
  const p = piano(440, 300, { xmin: -3.2, xmax: 4.9, ymin: -5.6, ymax: 8.8, passoY: 2, numeriX: [-3, 2, 3, 4], numeriY: [-4, -2, 2, 4, 6, 8], griglia: false });
  p.rettaVerticale(1, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.retta(1, 1, { tinta: 'verde', spessore: 1.6, tratteggio: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6, a: 0.999, campioni: 200 });
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: 1.001, campioni: 300 });
  const [mx, my] = RAZIONALE.massimo;
  const [nx, ny] = RAZIONALE.minimo;
  p.punto(mx, my, { tinta: 'rosso' });
  p.punto(nx, ny, { tinta: 'verde' });
  p.grezza(scritta(p.X(-0.5), p.Y(1.25), '', { chiave: 'mat.de.massimo', tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(nx + 0.2), p.Y(5.0), '', { chiave: 'mat.de.minimo', tinta: 'verde' }));
  p.grezza(scritta(p.X(1) - 6, p.Y(8.1), 'x = 1', { tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(4.75), p.Y(3.3), 'y = x + 1', { tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(-0.5), p.Y(-3.6), 'y = x² / (x − 1)', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-sd-razionale', p.fine({ chiave: 'mat.de.razionaleDid' }));
}

// ---------------------------------------------------------------------------
// 320. Ottimizzazione: la scatola senza coperchio da un foglio di 12 cm
// ---------------------------------------------------------------------------

export const SCATOLA = { L: 12, foglio: { x0: 22, y0: 62, lato: 156 }, destra: 196 };
{
  const { L, foglio, destra } = SCATOLA;
  const { x0, y0, lato } = foglio;
  const k = lato / L;
  const best = scatolaMigliore(L);
  const c = best.x * k;
  const prims: Prim[] = [];
  prims.push(rett(x0, y0, x0 + lato, y0 + lato, { riempi: 'pieno', bordo: 'base', spessore: 1.6 }));
  for (const [cx, cy] of [[x0, y0], [x0 + lato - c, y0], [x0, y0 + lato - c], [x0 + lato - c, y0 + lato - c]]) {
    prims.push(rett(cx, cy, cx + c, cy + c, { riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6 }));
  }
  prims.push(rett(x0 + c, y0 + c, x0 + lato - c, y0 + lato - c, { bordo: 'base', spessore: 1.2, tratteggio: true }));
  prims.push(scritta(x0 + c / 2, y0 - 12, 'x', { corsivo: true, tinta: 'rosso' }));
  prims.push(scritta(x0 + lato / 2, y0 - 12, '12 − 2x', { corsivo: true }));
  prims.push(scritta(x0 + lato / 2, y0 + lato + 16, '12 cm'));
  prims.push(scritta(x0 + lato / 2, y0 + lato + 40, 'V = x · (12 − 2x)²', { tinta: 'blu' }));
  const p = piano(274, 270, { xmin: -0.3, xmax: 6.4, ymin: -12, ymax: 150, passoY: 25, numeriX: [1, 2, 3, 4, 5, 6], numeriY: [50, 100], nomeY: 'V', griglia: false });
  const V = volumeScatola(L);
  p.curva(V, { tinta: 'blu', spessore: 2.6, da: 0, a: L / 2 });
  p.punto(best.x, best.V, { tinta: 'rosso', guide: true });
  p.grezza(scritta(p.X(best.x) + 10, p.Y(best.V) - 10, `V(${best.x}) = ${best.V}`, { tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-sd-ottimizzazione', fig(destra + 274, 270, [...prims, ...sposta(p.fine().prims, destra, 0)], 'mat.de.ottimizzazioneDid'));
}

// ---------------------------------------------------------------------------
// 321. La regola di de l'Hôpital: ln x e x² − 1 vicino a x = 1
// ---------------------------------------------------------------------------

export const HOPITAL = { x0: 1, df: 1, dg: 2 };
{
  const { x0, df, dg } = HOPITAL;
  const p = piano(440, 300, { xmin: -0.25, xmax: 2.3, ymin: -1.9, ymax: 3.2, numeriX: [1, 2], numeriY: [1, 2, 3], griglia: false });
  p.segmento(0.15, df * (0.15 - x0), 2.25, df * (2.25 - x0), { tinta: 'blu', spessore: 1.6, tratteggio: true });
  p.segmento(0.2, dg * (0.2 - x0), 2.1, dg * (2.1 - x0), { tinta: 'verde', spessore: 1.6, tratteggio: true });
  p.curva(Math.log, { tinta: 'blu', spessore: 2.6, da: 0.15 });
  p.curva((x) => x * x - 1, { tinta: 'verde', spessore: 2.6 });
  p.punto(x0, 0, { tinta: 'rosso' });
  p.grezza(scritta(p.X(2.25), p.Y(0.28), 'f(x) = ln x', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(1.15), p.Y(2.9), 'g(x) = x² − 1', { corpo: 13, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(1.45), p.Y(-0.9), `f′(1) = ${df}`, { tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.45), p.Y(-1.45), `g′(1) = ${dg}`, { tinta: 'verde', ancora: 'inizio' }));
  registra('mat-sd-hopital', p.fine({ chiave: 'mat.de.hopitalDid' }));
}

// ---------------------------------------------------------------------------
// 322. Il metodo di Newton: √2 come zero di x² − 2, partendo da 2
// ---------------------------------------------------------------------------

export const NEWTON = { f: [1, 0, -2] as Polinomio, x0: 2, passi: 2 };
{
  const { f, x0, passi } = NEWTON;
  const F = funzione(f);
  const xs = newton(F, funzione(derivaPolinomio(f)), x0, passi);
  const p = piano(440, 300, { xmin: -0.3, xmax: 2.45, ymin: -2.4, ymax: 3.4, numeriX: [1], numeriY: [-1, 1, 2, 3], griglia: false });
  for (let i = 0; i < passi; i++) {
    p.segmento(xs[i], 0, xs[i], F(xs[i]), { tinta: 'base', spessore: 1.4, tratteggio: true });
    p.segmento(xs[i], F(xs[i]), xs[i + 1], 0, { tinta: 'rosso', spessore: 2.2 });
  }
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  for (let i = 0; i < passi; i++) p.punto(xs[i], F(xs[i]), { tinta: 'rosso', r: 4 });
  p.grezza(scritta(p.X(xs[0]), p.Y(0) + 16, 'x₀', { corsivo: true }));
  p.grezza(scritta(p.X(xs[1]), p.Y(0) + 16, 'x₁', { corsivo: true }));
  p.grezza(scritta(p.X(xs[2]) - 7, p.Y(0) - 12, 'x₂', { corsivo: true, ancora: 'fine' }));
  p.grezza(scritta(p.X(0.15), p.Y(2.9), 'y = x² − 2', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.0), p.Y(-1.9), '', { chiave: 'mat.de.radice2', ancora: 'inizio' }));
  registra('mat-sd-newton', p.fine({ chiave: 'mat.de.newtonDid' }));
}

// ---------------------------------------------------------------------------
// 323. Verifica: y = x³ − 3x + 2 = (x − 1)² · (x + 2)
// ---------------------------------------------------------------------------

export const VERIFICA_SD = { f: [1, 0, -3, 2] as Polinomio, zeri: [-2, 1] };
{
  const { f, zeri } = VERIFICA_SD;
  const F = funzione(f);
  const st = stazionari(f);
  const [fl] = flessi(f);
  const p = piano(440, 300, { xmin: -2.6, xmax: 2.3, ymin: -1.5, ymax: 5.4, numeriX: [-1, 1, 2], numeriY: [1, 2, 3, 4, 5], griglia: false });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(zeri[0], 0, { tinta: 'blu' });
  for (const s of st) {
    p.punto(s.x, s.y, { tinta: s.tipo === 'massimo' ? 'rosso' : 'verde' });
    const max = s.tipo === 'massimo';
    p.grezza(scritta(p.X(s.x), p.Y(s.y) + (max ? -16 : -32), '', { chiave: max ? 'mat.de.massimo' : 'mat.de.minimo', tinta: max ? 'rosso' : 'verde' }));
  }
  p.punto(fl.x, fl.y, { tinta: 'ocra' });
  p.grezza(scritta(p.X(fl.x) + 12, p.Y(fl.y) - 2, '', { chiave: 'mat.de.flesso', tinta: 'ocra', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-2.5), p.Y(5.0), 'y = x³ − 3x + 2', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sd-verifica', p.fine({ chiave: 'mat.de.verificaSdDid' }));
}
