// Le figure dei capitoli « Variabili aleatorie » e « La distribuzione
// binomiale e altre distribuzioni » (liceo, terzo anno): le otto uscite di tre
// monete portate sui numeri 0, 1, 2, 3; le colonne della somma di due dadi; la
// scala della funzione di ripartizione; il valore atteso come punto
// d'equilibrio; la roulette; due giochi con la stessa media e dispersione
// diversa; Y = 2X + 5; un dado e la somma di due dadi; 60 e 6000 lanci simulati;
// la ruota della fortuna della verifica. Poi l'albero di tre prove di
// Bernoulli, la binomiale delle crocette a caso, la tavola di Galton, la
// binomiale con μ e σ, « al massimo » e « almeno », la distribuzione uniforme,
// l'attesa del primo 6, l'urna senza e con reinserimento, i calci di cavallo
// di Bortkiewicz e i quattro ritratti della verifica.
//
// I numeri vengono da variabiliAleatorie.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano } from './piano';
import { combinazioni, spazioMonete } from './probabilita';
import {
  BORTKIEWICZ, attesiPoisson, binomiale, deviazioneStandard, distribuzione, distribuzioneBinomiale, distribuzioneIpergeometrica,
  distribuzioneUniforme, facceDado, geometrica, mediaBortkiewicz, poisson, ripartizione, sommaDueDadi, stradeGalton, testeInMonete,
  trasforma, valoreAtteso, daConteggio, type Distribuzione,
} from './variabiliAleatorie';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

function rett(x0: number, y0: number, x1: number, y1: number, op: { riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean } = {}): Prim {
  return { t: 'poly', punti: [P(d1(x0), d1(y0)), P(d1(x1), d1(y0)), P(d1(x1), d1(y1)), P(d1(x0), d1(y1))], chiusa: true, riempi: op.riempi, bordo: op.bordo, spessore: op.spessore, tratteggio: op.tratteggio };
}

// ---------------------------------------------------------------------------
// Un diagramma a colonne: i valori interi da vmin a vmax, ognuno al centro
// della sua « fetta » di asse; l'altezza di una colonna è proporzionale alla
// probabilità, con pMax in cima all'asse verticale.
// ---------------------------------------------------------------------------

export type Barre = { x0: number; x1: number; yBase: number; yTop: number; vmin: number; vmax: number; pMax: number };
export const fetta = (g: Barre): number => (g.x1 - g.x0) / (g.vmax - g.vmin + 1);
export const xBarra = (g: Barre, v: number): number => d1(g.x0 + (v - g.vmin + 0.5) * fetta(g));
export const yBarra = (g: Barre, p: number): number => d1(g.yBase - (p / g.pMax) * (g.yBase - g.yTop));

type Tacca = { p: number; testo?: string; chiave?: string; tinta?: Tinta };
function assi(prims: Prim[], g: Barre, op: { tacche?: Tacca[]; numeri?: number[]; corpo?: number; nomeX?: string; nomeY?: string; chiaveY?: string } = {}): void {
  prims.push({ t: 'freccia', da: P(g.x0, g.yBase), a: P(g.x1 + 10, g.yBase), tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'freccia', da: P(g.x0, g.yBase), a: P(g.x0, g.yTop - 12), tinta: 'base', spessore: 1.4 });
  for (const t of op.tacche ?? []) {
    const y = yBarra(g, t.p);
    prims.push({ t: 'path', d: `M ${g.x0 - 4} ${y} L ${g.x0 + 4} ${y}`, bordo: 'base', spessore: 1.2 });
    prims.push(scritta(g.x0 - 8, y, t.testo ?? '', { chiave: t.chiave, corpo: 11, peso: 'normale', ancora: 'fine', tinta: t.tinta }));
  }
  const numeri = op.numeri ?? Array.from({ length: g.vmax - g.vmin + 1 }, (_, i) => g.vmin + i);
  for (const v of numeri) prims.push(scritta(xBarra(g, v), g.yBase + 14, String(v).replace('-', '−'), { corpo: op.corpo ?? 11, peso: 'normale' }));
  if (op.nomeX) prims.push(scritta(g.x1 + 12, g.yBase - 12, op.nomeX, { corpo: 12, corsivo: true }));
  if (op.nomeY || op.chiaveY) prims.push(scritta(g.x0 + 8, g.yTop - 12, op.nomeY ?? '', { chiave: op.chiaveY, corpo: 12, ancora: 'inizio' }));
}

// Una colonna. « quota » è la parte della fetta che occupa, « scarto » la
// sposta di lato (per due colonne affiancate). Le colonne più basse di un
// pixel non si vedono e non si disegnano.
function colonna(g: Barre, v: number, p: number, op: { riempi?: Tinta; bordo?: Tinta; quota?: number; scarto?: number; tratteggio?: boolean; spessore?: number } = {}): Prim | null {
  const w = fetta(g) * (op.quota ?? 0.7);
  const x = xBarra(g, v) + (op.scarto ?? 0);
  if (g.yBase - yBarra(g, p) < 1) return null;
  return rett(x - w / 2, yBarra(g, p), x + w / 2, g.yBase, { riempi: op.riempi ?? 'pieno', bordo: op.bordo ?? 'blu', spessore: op.spessore ?? 1.5, tratteggio: op.tratteggio });
}
function colonne(prims: Prim[], g: Barre, d: Distribuzione, tinta: (v: number) => [Tinta, Tinta] = () => ['pieno', 'blu'], op: { quota?: number; scarto?: number; tratteggio?: boolean } = {}): void {
  d.valori.forEach((v, i) => {
    const [riempi, bordo] = tinta(v);
    const c = colonna(g, v, d.prob[i], { riempi, bordo, ...op });
    if (c) prims.push(c);
  });
}

// Il triangolo d'appoggio sotto il valore atteso: la distribuzione sta in
// equilibrio proprio lì.
const fulcro = (x: number, y: number): Prim => ({ t: 'poly', punti: [P(d1(x), y), P(d1(x - 14), y + 24), P(d1(x + 14), y + 24)], chiusa: true, riempi: 'rosso', bordo: 'rosso', spessore: 1 });

// Le monete come nel capitolo 25: piena = testa, vuota = croce.
const moneta = (x: number, y: number, testa: boolean, r = 8): Prim => ({ t: 'cerchio', c: P(x, y), r, riempi: testa ? 'ocra' : 'sfondo', bordo: 'ocra', spessore: 1.8 });

// Uno spicchio di cerchio fra due angoli (in gradi, da mezzogiorno in senso orario).
function spicchio(c: Punto, rFuori: number, rDentro: number, a1: number, a2: number): string {
  const pt = (r: number, a: number): string => `${d1(c.x + r * Math.sin((a * Math.PI) / 180))} ${d1(c.y - r * Math.cos((a * Math.PI) / 180))}`;
  const grande = a2 - a1 > 180 ? 1 : 0;
  if (rDentro <= 0) return `M ${c.x} ${c.y} L ${pt(rFuori, a1)} A ${rFuori} ${rFuori} 0 ${grande} 1 ${pt(rFuori, a2)} Z`;
  return `M ${pt(rDentro, a1)} L ${pt(rFuori, a1)} A ${rFuori} ${rFuori} 0 ${grande} 1 ${pt(rFuori, a2)} L ${pt(rDentro, a2)} A ${rDentro} ${rDentro} 0 ${grande} 0 ${pt(rDentro, a1)} Z`;
}
export const suCerchio = (c: Punto, r: number, a: number): Punto => P(d1(c.x + r * Math.sin((a * Math.PI) / 180)), d1(c.y - r * Math.cos((a * Math.PI) / 180)));

// ===========================================================================
// Capitolo 28: variabili aleatorie
// ===========================================================================

// ---------------------------------------------------------------------------
// 264. Che cos'è una variabile aleatoria: X = numero di teste in tre monete
// ---------------------------------------------------------------------------

export const TRE_MONETE = { x: [46, 68, 90], y0: 40, dy: 27, xPartenza: 108, xNumeri: 340, yValore: (v: number): number => 226 - v * 58, xArrivo: 330, omega: { x0: 26, y0: 22, x1: 122, y1: 246 } };
export const TINTE_VALORI: Tinta[] = ['grigio', 'blu', 'verde', 'rosso'];
export const esitiOrdinati = (): number[][] => spazioMonete(3).map((e) => e).sort((a, b) => b.reduce((s, x) => s + x, 0) - a.reduce((s, x) => s + x, 0));
{
  const m = TRE_MONETE;
  const prims: Prim[] = [];
  prims.push(rett(m.omega.x0, m.omega.y0, m.omega.x1, m.omega.y1, { bordo: 'base', spessore: 1.4 }));
  prims.push(scritta((m.omega.x0 + m.omega.x1) / 2, 260, 'Ω', { corpo: 15 }));
  prims.push({ t: 'freccia', da: P(m.xNumeri, 250), a: P(m.xNumeri, 22), tinta: 'base', spessore: 1.4 });
  esitiOrdinati().forEach((e, i) => {
    const y = m.y0 + i * m.dy;
    e.forEach((t, k) => prims.push(moneta(m.x[k], y, t === 1)));
    const v = e.reduce((s, x) => s + x, 0);
    prims.push({ t: 'freccia', da: P(m.xPartenza, y), a: P(m.xArrivo, m.yValore(v)), tinta: TINTE_VALORI[v], spessore: 1.4 });
  });
  for (let v = 0; v <= 3; v++) {
    prims.push({ t: 'cerchio', c: P(m.xNumeri, m.yValore(v)), r: 5, riempi: TINTE_VALORI[v], bordo: TINTE_VALORI[v], spessore: 1 });
    prims.push(scritta(m.xNumeri + 16, m.yValore(v), String(v), { corpo: 14, tinta: TINTE_VALORI[v] }));
  }
  prims.push(scritta(225, 12, '', { chiave: 'mat.va.xTeste', corpo: 12 }));
  prims.push(moneta(386, 196, true));
  prims.push(scritta(400, 196, '', { chiave: 'mat.pr.testa', corpo: 12, ancora: 'inizio' }));
  prims.push(moneta(386, 222, false));
  prims.push(scritta(400, 222, '', { chiave: 'mat.pr.croce', corpo: 12, ancora: 'inizio' }));
  registra('mat-va-variabile', fig(440, 272, prims, 'mat.va.variabileDid'));
}

// ---------------------------------------------------------------------------
// 265. La distribuzione di probabilità: la somma di due dadi
// ---------------------------------------------------------------------------

export const DUE_DADI: Barre = { x0: 64, x1: 412, yBase: 232, yTop: 42, vmin: 2, vmax: 12, pMax: 6 / 36 };
export const SOMMA_EVIDENZIATA = 7;
{
  const g = DUE_DADI;
  const prims: Prim[] = [];
  const d = daConteggio(sommaDueDadi());
  colonne(prims, g, d, (v) => (v === SOMMA_EVIDENZIATA ? ['pienoRosso', 'rosso'] : ['pieno', 'blu']));
  assi(prims, g, { tacche: [1, 2, 3, 4, 5, 6].map((k) => ({ p: k / 36, testo: `${k}/36` })), nomeX: 'x', nomeY: 'P(X = x)' });
  registra('mat-va-distribuzione', fig(440, 262, prims, 'mat.va.distribuzioneDid'));
}

// ---------------------------------------------------------------------------
// 266. La funzione di ripartizione: la scala di F(x) per tre monete
// ---------------------------------------------------------------------------

export const SCALA_F = { xmin: -1.2, xmax: 4.6, ymin: 0, ymax: 1.12, livelli: [[1, '1/8'], [4, '4/8'], [7, '7/8'], [8, '1']] as [number, string][] };
export const salti = (): Distribuzione => daConteggio(testeInMonete(3));
{
  const s = SCALA_F;
  const d = salti();
  const p = piano(440, 290, { xmin: s.xmin, xmax: s.xmax, ymin: s.ymin, ymax: s.ymax, passoX: 1, passoY: 1 / 8, numeriX: [-1, 1, 2, 3, 4], numeriY: false, nomeX: 'x', nomeY: 'F(x)', griglia: false });
  for (const [k, testo] of s.livelli) p.grezza(scritta(p.X(0) - 9, p.Y(k / 8), testo, { corpo: 11, peso: 'normale', ancora: 'fine' }));
  // I gradini: pieni a sinistra (il valore è compreso), vuoti a destra.
  const bordi = [s.xmin, ...d.valori, s.xmax];
  for (let i = 0; i < bordi.length - 1; i++) {
    const a = bordi[i];
    const b = bordi[i + 1];
    const F = ripartizione(d, a);
    p.segmento(a, F, b, F, { tinta: 'blu', spessore: 2.6 });
    if (i > 0) p.punto(a, F, { tinta: 'blu' });
    if (i < bordi.length - 2) p.punto(b, F, { tinta: 'blu', vuoto: true });
  }
  // Il salto in ogni valore è proprio P(X = k).
  d.valori.forEach((v, i) => {
    const sotto = ripartizione(d, v - 0.5);
    const sopra = ripartizione(d, v);
    p.segmento(v, sotto + 0.03, v, sopra - 0.03, { tinta: 'rosso', spessore: 1.2, tratteggio: true });
    p.grezza(scritta(p.X(v) + 8, p.Y((sotto + sopra) / 2), `+${Math.round(d.prob[i] * 8)}/8`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  });
  registra('mat-va-ripartizione', p.fine({ chiave: 'mat.va.ripartizioneDid' }));
}

// ---------------------------------------------------------------------------
// 267. Il valore atteso: le colonne in equilibrio su un'asse
// ---------------------------------------------------------------------------

export const GOL = { valori: [0, 1, 2, 3, 4], prob: [0.1, 0.3, 0.3, 0.2, 0.1], x0: 80, passo: 70, asse: 196, alto: 400, largo: 36, chiavi: ['mat.va.d01', 'mat.va.d03', 'mat.va.d03', 'mat.va.d02', 'mat.va.d01'] };
export const xGol = (v: number): number => GOL.x0 + v * GOL.passo;
{
  const g = GOL;
  const prims: Prim[] = [];
  const d = distribuzione(g.valori, g.prob);
  prims.push(rett(xGol(0) - 34, g.asse, xGol(4) + 34, g.asse + 8, { riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 }));
  d.valori.forEach((v, i) => {
    const h = d.prob[i] * g.alto;
    prims.push(rett(xGol(v) - g.largo / 2, g.asse - h, xGol(v) + g.largo / 2, g.asse, { riempi: 'pieno', bordo: 'blu', spessore: 1.5 }));
    prims.push(scritta(xGol(v), g.asse - h - 11, '', { chiave: g.chiavi[i], corpo: 11, peso: 'normale' }));
    prims.push(scritta(xGol(v), g.asse - h / 2, String(v), { corpo: 12 }));
  });
  const e = valoreAtteso(d);
  prims.push(fulcro(xGol(e), g.asse + 8));
  prims.push(scritta(xGol(e) + 22, g.asse + 46, '', { chiave: 'mat.va.eGol', corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-va-valore-atteso', fig(440, 262, prims, 'mat.va.valoreAttesoDid'));
}

// ---------------------------------------------------------------------------
// 268. Giochi e gioco d'azzardo: la roulette europea
// ---------------------------------------------------------------------------

export const ROULETTE_DISEGNO = { c: P(122, 138), R: 104, r: 58, nostra: 8, xTesto: 252 };
export const tintaCasella = (i: number): Tinta => (i === 0 ? 'verde' : i % 2 === 1 ? 'rosso' : 'inchiostro');
{
  const w = ROULETTE_DISEGNO;
  const prims: Prim[] = [];
  const th = 360 / 37;
  for (let i = 0; i < 37; i++) {
    const a1 = i * th - th / 2;
    prims.push({ t: 'path', d: spicchio(w.c, w.R, w.r, a1, a1 + th), riempi: tintaCasella(i), bordo: 'sfondo', spessore: 0.8 });
  }
  prims.push({ t: 'cerchio', c: w.c, r: w.r, riempi: 'sfondo', bordo: 'grigio', spessore: 1.4 });
  prims.push(scritta(w.c.x, w.c.y, '', { chiave: 'mat.va.caselle37', corpo: 12 }));
  // La nostra casella, contornata, con un filo fino alla scritta.
  const a = w.nostra * th;
  prims.push({ t: 'path', d: spicchio(w.c, w.R + 4, w.r - 4, a - th / 2, a + th / 2), bordo: 'giallo', spessore: 2.6 });
  const fuori = suCerchio(w.c, w.R + 6, a);
  prims.push({ t: 'linea', da: fuori, a: P(w.xTesto - 6, 70), tinta: 'giallo', spessore: 1.4 });
  prims.push(scritta(w.xTesto, 70, '', { chiave: 'mat.va.unaCasella', corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(w.xTesto, 98, '', { chiave: 'mat.va.altreCaselle', corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(w.xTesto, 160, 'E(G) = 35 · 1/37 − 36/37', { corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(w.xTesto + 31, 188, '', { chiave: 'mat.va.rouletteE', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-va-giochi', fig(440, 262, prims, 'mat.va.giochiDid'));
}

// ---------------------------------------------------------------------------
// 269. Varianza e deviazione standard: stessa media, dispersione diversa
// ---------------------------------------------------------------------------

export const DUE_GIOCHI = { x0: 50, passo: 34, basi: [118, 258], alto: 160, largo: 24, A: { valori: [4, 5, 6], prob: [0.25, 0.5, 0.25] }, B: { valori: [2, 5, 8], prob: [0.25, 0.5, 0.25] }, chiavi: ['mat.va.sigmaA', 'mat.va.sigmaB'] };
export const xGioco = (v: number): number => DUE_GIOCHI.x0 + v * DUE_GIOCHI.passo;
{
  const g = DUE_GIOCHI;
  const prims: Prim[] = [];
  [g.A, g.B].forEach((gioco, r) => {
    const base = g.basi[r];
    const d = distribuzione(gioco.valori, gioco.prob);
    prims.push({ t: 'freccia', da: P(xGioco(0) - 8, base), a: P(xGioco(10) + 14, base), tinta: 'base', spessore: 1.4 });
    for (let v = 0; v <= 10; v++) prims.push({ t: 'path', d: `M ${xGioco(v)} ${base} L ${xGioco(v)} ${base + 4}`, bordo: 'base', spessore: 1.2 });
    d.valori.forEach((v, i) => {
      prims.push(rett(xGioco(v) - g.largo / 2, base - d.prob[i] * g.alto, xGioco(v) + g.largo / 2, base, { riempi: 'pieno', bordo: 'blu', spessore: 1.5 }));
      prims.push(scritta(xGioco(v), base + 15, String(v), { corpo: 11, peso: 'normale' }));
    });
    const m = valoreAtteso(d);
    const s = deviazioneStandard(d);
    const ySig = base - 0.5 * g.alto - 14;
    prims.push({ t: 'freccia', da: P(xGioco(m), ySig), a: P(d1(xGioco(m + s)), ySig), tinta: 'rosso', spessore: 1.6 });
    prims.push({ t: 'cerchio', c: P(xGioco(m), ySig), r: 3, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
    prims.push(scritta(d1(xGioco(m + s)) + 10, ySig, '', { chiave: g.chiavi[r], corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
    prims.push(scritta(22, base - 40, r === 0 ? 'A' : 'B', { corpo: 16 }));
  });
  registra('mat-va-varianza', fig(440, 282, prims, 'mat.va.varianzaDid'));
}

// ---------------------------------------------------------------------------
// 270. Y = 2X + 5: le colonne si spostano e si allargano
// ---------------------------------------------------------------------------

export const CAMBIO = { a: 2, b: 5, x0: 40, passo: 30, basi: [110, 252], alto: 160, largo: 20 };
export const xCambio = (v: number): number => CAMBIO.x0 + v * CAMBIO.passo;
{
  const c = CAMBIO;
  const prims: Prim[] = [];
  const X = salti();
  const Y = trasforma(X, c.a, c.b);
  [X, Y].forEach((d, r) => {
    const base = c.basi[r];
    prims.push({ t: 'freccia', da: P(xCambio(0) - 10, base), a: P(xCambio(12) + 14, base), tinta: 'base', spessore: 1.4 });
    for (let v = 0; v <= 12; v++) prims.push({ t: 'path', d: `M ${xCambio(v)} ${base} L ${xCambio(v)} ${base + 4}`, bordo: 'base', spessore: 1.2 });
    d.valori.forEach((v, i) => {
      prims.push(rett(xCambio(v) - c.largo / 2, base - d.prob[i] * c.alto, xCambio(v) + c.largo / 2, base, { riempi: r === 0 ? 'pieno' : 'pienoVerde', bordo: r === 0 ? 'blu' : 'verde', spessore: 1.5 }));
      prims.push(scritta(xCambio(v), base + 15, String(v), { corpo: 11, peso: 'normale' }));
    });
    prims.push(scritta(xCambio(12) + 22, base - 12, r === 0 ? 'X' : 'Y', { corpo: 14, corsivo: true }));
  });
  // Ogni valore di X va nel suo valore di Y.
  X.valori.forEach((v) => {
    prims.push({ t: 'freccia', da: P(xCambio(v), c.basi[0] + 26), a: P(xCambio(c.a * v + c.b), d1(c.basi[1] - Math.max(...X.prob) * c.alto - 8)), tinta: 'grigio', spessore: 1.2 });
  });
  prims.push(scritta(16, 186, `Y = ${c.a}X + ${c.b}`, { corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(250, 52, '', { chiave: 'mat.va.eX', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(16, 224, '', { chiave: 'mat.va.eY', corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  registra('mat-va-trasformazioni', fig(440, 282, prims, 'mat.va.trasformazioniDid'));
}

// ---------------------------------------------------------------------------
// 271. La somma di due variabili: un dado e due dadi
// ---------------------------------------------------------------------------

export const UN_DADO: Barre = { x0: 44, x1: 170, yBase: 220, yTop: 76, vmin: 1, vmax: 6, pMax: 1 / 6 };
export const SOMMA_DADI: Barre = { x0: 230, x1: 418, yBase: 220, yTop: 76, vmin: 2, vmax: 12, pMax: 1 / 6 };
{
  const prims: Prim[] = [];
  assi(prims, UN_DADO, { tacche: [{ p: 1 / 6, testo: '1/6' }], corpo: 10 });
  colonne(prims, UN_DADO, distribuzioneUniforme(6));
  assi(prims, SOMMA_DADI, { tacche: [{ p: 1 / 6, testo: '1/6' }], corpo: 10 });
  colonne(prims, SOMMA_DADI, daConteggio(sommaDueDadi()), () => ['pienoVerde', 'verde']);
  prims.push(scritta(UN_DADO.x0 + 4, 20, '', { chiave: 'mat.va.eDado', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(UN_DADO.x0 + 4, 42, 'Var(X) = 35/12', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(SOMMA_DADI.x0 + 4, 20, 'E(X + Y) = 7', { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(SOMMA_DADI.x0 + 4, 42, 'Var(X + Y) = 35/6', { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  registra('mat-va-somma', fig(440, 252, prims, 'mat.va.sommaDid'));
}

// ---------------------------------------------------------------------------
// 272. Dalla frequenza alla probabilità: 60 e 6000 lanci simulati
// ---------------------------------------------------------------------------

export const LANCI = { seme: 3, quanti: [60, 6000], chiavi: ['mat.va.lanci60', 'mat.va.lanci6000'] };
export const PANNELLI_LANCI: Barre[] = [
  { x0: 44, x1: 204, yBase: 226, yTop: 70, vmin: 1, vmax: 6, pMax: 0.3 },
  { x0: 252, x1: 428, yBase: 226, yTop: 70, vmin: 1, vmax: 6, pMax: 0.3 },
];
{
  const prims: Prim[] = [];
  LANCI.quanti.forEach((n, j) => {
    const g = PANNELLI_LANCI[j];
    const f = facceDado(n, LANCI.seme);
    const y6 = yBarra(g, 1 / 6);
    assi(prims, g, { tacche: [{ p: 1 / 6, testo: '1/6', tinta: 'rosso' }] });
    f.forEach((q, i) => {
      const c = colonna(g, i + 1, q, { quota: 0.86 });
      if (c) prims.push(c);
      prims.push(scritta(xBarra(g, i + 1), d1((yBarra(g, q) + g.yBase) / 2), String(Math.round(q * n)), { corpo: n >= 1000 ? 9 : 11, peso: 'normale' }));
    });
    prims.push({ t: 'linea', da: P(g.x0, y6), a: P(g.x1, y6), tinta: 'rosso', spessore: 1.4, tratteggio: true });
    prims.push(scritta((g.x0 + g.x1) / 2, 22, '', { chiave: LANCI.chiavi[j], corpo: 12 }));
  });
  registra('mat-va-statistica', fig(440, 256, prims, 'mat.va.statisticaDid'));
}

// ---------------------------------------------------------------------------
// 273. Verifica: la ruota della fortuna della festa di scuola
// ---------------------------------------------------------------------------

export const RUOTA = { c: P(140, 146), R: 104, costo: 3, settori: [
  { premio: 0, da: 180, a: 360, tinta: 'pieno' as Tinta, bordo: 'blu' as Tinta, prob: '1/2' },
  { premio: 2, da: 0, a: 90, tinta: 'pienoVerde' as Tinta, bordo: 'verde' as Tinta, prob: '1/4' },
  { premio: 5, da: 90, a: 135, tinta: 'pienoOcra' as Tinta, bordo: 'ocra' as Tinta, prob: '1/8' },
  { premio: 10, da: 135, a: 180, tinta: 'pienoRosso' as Tinta, bordo: 'rosso' as Tinta, prob: '1/8' },
] };
export const premiRuota = (): Distribuzione => distribuzione(RUOTA.settori.map((s) => s.premio), RUOTA.settori.map((s) => (s.a - s.da) / 360));
{
  const r = RUOTA;
  const prims: Prim[] = [];
  for (const s of r.settori) prims.push({ t: 'path', d: spicchio(r.c, r.R, 0, s.da, s.a), riempi: s.tinta, bordo: s.bordo, spessore: 1.6 });
  prims.push({ t: 'cerchio', c: r.c, r: 5, riempi: 'base', bordo: 'base', spessore: 1 });
  // La lancetta in alto.
  prims.push({ t: 'poly', punti: [P(r.c.x - 9, r.c.y - r.R - 16), P(r.c.x + 9, r.c.y - r.R - 16), P(r.c.x, r.c.y - r.R + 4)], chiusa: true, riempi: 'base', bordo: 'base', spessore: 1 });
  for (const s of r.settori) {
    const testo = `${s.premio} CHF (${s.prob})`;
    if (s.a - s.da >= 180) {
      prims.push(scritta(r.c.x - r.R / 2, r.c.y + 2, testo, { corpo: 12, tinta: s.bordo }));
      continue;
    }
    const m = (s.da + s.a) / 2;
    const q = suCerchio(r.c, r.R + 16, m);
    prims.push(scritta(q.x + 4, q.y, testo, { corpo: 12, tinta: s.bordo, ancora: 'inizio' }));
  }
  prims.push(scritta(300, 80, '', { chiave: 'mat.va.biglietto', corpo: 13, ancora: 'inizio' }));
  registra('mat-va-verifica', fig(440, 272, prims, 'mat.va.verificaVaDid'));
}

// ===========================================================================
// Capitolo 29: la distribuzione binomiale e altre distribuzioni
// ===========================================================================

// ---------------------------------------------------------------------------
// 274. Lo schema di Bernoulli: l'albero di tre prove
// ---------------------------------------------------------------------------

export const ALBERO = { x: [28, 120, 212, 304], yFoglie: (i: number): number => 26 + i * 31, xProdotto: 344, xK: 418 };
export const nodoY = (livello: number, i: number): number => {
  const foglie = 2 ** (3 - livello);
  let s = 0;
  for (let j = 0; j < foglie; j++) s += ALBERO.yFoglie(i * foglie + j);
  return s / foglie;
};
export const prodottoFoglia = (successi: number): string => {
  const f = 3 - successi;
  const pot = (l: string, e: number): string => (e === 0 ? '' : e === 1 ? l : `${l}${e === 2 ? '²' : '³'}`);
  return `${pot('p', successi)}${pot('q', f)}`;
};
{
  const a = ALBERO;
  const prims: Prim[] = [];
  const tinte: Tinta[] = ['grigio', 'blu', 'verde', 'rosso'];
  prims.push({ t: 'cerchio', c: P(a.x[0], nodoY(0, 0)), r: 4, riempi: 'base', bordo: 'base', spessore: 1 });
  for (let l = 1; l <= 3; l++) {
    for (let i = 0; i < 2 ** l; i++) {
      const succ = i % 2 === 0;
      const padre = P(a.x[l - 1], nodoY(l - 1, Math.floor(i / 2)));
      const figlio = P(a.x[l], nodoY(l, i));
      const dx = figlio.x - padre.x;
      const dy = figlio.y - padre.y;
      const lun = Math.hypot(dx, dy);
      const da = l === 1 ? 6 : 12;
      prims.push({ t: 'linea', da: P(d1(padre.x + (dx / lun) * da), d1(padre.y + (dy / lun) * da)), a: P(d1(figlio.x - (dx / lun) * 12), d1(figlio.y - (dy / lun) * 12)), tinta: succ ? 'verde' : 'grigio', spessore: 1.5 });
      prims.push(scritta(figlio.x, figlio.y, '', { chiave: succ ? 'mat.va.S' : 'mat.va.F', corpo: 13, tinta: succ ? 'verde' : 'grigio' }));
      if (l === 1) prims.push(scritta((padre.x + figlio.x) / 2 + (succ ? -10 : -10), (padre.y + figlio.y) / 2 + (succ ? -10 : 10), succ ? 'p' : 'q', { corpo: 13, corsivo: true, tinta: succ ? 'verde' : 'grigio' }));
    }
  }
  // Le foglie: il prodotto lungo il cammino e il numero di successi k.
  for (let i = 0; i < 8; i++) {
    const k = 3 - [...i.toString(2).padStart(3, '0')].filter((b) => b === '1').length;
    prims.push(scritta(a.xProdotto, a.yFoglie(i), prodottoFoglia(k), { corpo: 13, tinta: tinte[k], ancora: 'inizio' }));
    prims.push(scritta(a.xK, a.yFoglie(i), String(k), { corpo: 13, tinta: tinte[k] }));
  }
  prims.push(scritta(a.xK, 8, 'k', { corpo: 12, corsivo: true }));
  registra('mat-bi-bernoulli', fig(440, 266, prims, 'mat.va.bernoulliDid'));
}

// ---------------------------------------------------------------------------
// 275. La distribuzione binomiale: 10 domande a crocette, risposte a caso
// ---------------------------------------------------------------------------

export const CROCETTE = { n: 10, p: 0.25, evidenziato: 5 };
export const GRAFICO_CROCETTE: Barre = { x0: 64, x1: 412, yBase: 232, yTop: 44, vmin: 0, vmax: 10, pMax: 0.3 };
{
  const prims: Prim[] = [];
  const c = CROCETTE;
  colonne(prims, GRAFICO_CROCETTE, distribuzioneBinomiale(c.n, c.p), (v) => (v === c.evidenziato ? ['pienoRosso', 'rosso'] : ['pieno', 'blu']));
  assi(prims, GRAFICO_CROCETTE, { tacche: [['mat.va.d01', 0.1], ['mat.va.d02', 0.2], ['mat.va.d03', 0.3]].map(([chiave, p]) => ({ p: p as number, chiave: chiave as string })), nomeX: 'k', nomeY: 'P(X = k)' });
  registra('mat-bi-binomiale', fig(440, 262, prims, 'mat.va.binomialeDid'));
}

// ---------------------------------------------------------------------------
// 276. La forma della binomiale: la tavola di Galton
// ---------------------------------------------------------------------------

export const GALTON = { righe: 6, cx: 140, dx: 34, y0: 44, dy: 25, base: 262, cima: 196, palla: 3.4, cammino: [1, 0, 1, 1, 0, 1] };
export const chiodo = (r: number, j: number): Punto => P(d1(GALTON.cx + (j - r / 2) * GALTON.dx), GALTON.y0 + r * GALTON.dy);
export const centroCasella = (k: number): number => d1(GALTON.cx + (k - GALTON.righe / 2) * GALTON.dx);
{
  const g = GALTON;
  const prims: Prim[] = [];
  const strade = stradeGalton(g.righe);
  // Le pareti delle caselle.
  const pareti: string[] = [];
  for (let k = 0; k <= g.righe + 1; k++) {
    const x = d1(g.cx + (k - 0.5 - g.righe / 2) * g.dx);
    pareti.push(`M ${x} ${g.cima} L ${x} ${g.base}`);
  }
  pareti.push(`M ${d1(g.cx - (g.righe / 2 + 0.5) * g.dx)} ${g.base} L ${d1(g.cx + (g.righe / 2 + 0.5) * g.dx)} ${g.base}`);
  prims.push({ t: 'path', d: pareti.join(' '), bordo: 'base', spessore: 1.4 });
  // Le pile di palline: una colonna per casella, alta quanto le strade.
  strade.forEach((s, k) => {
    const x = centroCasella(k);
    prims.push(rett(x - 11, g.base - s * g.palla, x + 11, g.base, { riempi: k === 4 ? 'pienoRosso' : 'pieno', bordo: k === 4 ? 'rosso' : 'blu', spessore: 1.4 }));
    prims.push(scritta(x, g.base - s * g.palla - 9, String(s), { corpo: 11, peso: 'normale' }));
    prims.push(scritta(x, g.base + 14, String(k), { corpo: 12 }));
  });
  // I chiodi.
  for (let r = 0; r < g.righe; r++) for (let j = 0; j <= r; j++) prims.push({ t: 'cerchio', c: chiodo(r, j), r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
  // Il cammino di una pallina: destra, sinistra, destra, destra, sinistra, destra.
  const cammino: Punto[] = [P(g.cx, g.y0 - 26)];
  let j = 0;
  for (let r = 0; r < g.righe; r++) {
    const c = chiodo(r, j);
    cammino.push(P(c.x, c.y - 7));
    j += g.cammino[r];
  }
  cammino.push(P(centroCasella(j), g.cima - 10));
  prims.push({ t: 'poly', punti: cammino, bordo: 'rosso', spessore: 2, chiusa: false });
  prims.push({ t: 'cerchio', c: P(g.cx, g.y0 - 30), r: 6, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(scritta(262, 120, '', { chiave: 'mat.va.galtonPalline', corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(262, 146, '', { chiave: 'mat.va.galtonStrade', corpo: 12, ancora: 'inizio' }));
  registra('mat-bi-forma', fig(440, 286, prims, 'mat.va.formaDid'));
}

// ---------------------------------------------------------------------------
// 277. Valore atteso e varianza della binomiale: B(20; 0,3)
// ---------------------------------------------------------------------------

export const VENTI = { n: 20, p: 0.3 };
export const GRAFICO_VENTI: Barre = { x0: 56, x1: 420, yBase: 232, yTop: 60, vmin: 0, vmax: 20, pMax: 0.2 };
{
  const g = GRAFICO_VENTI;
  const v = VENTI;
  const prims: Prim[] = [];
  const mu = v.n * v.p;
  const sigma = Math.sqrt(v.n * v.p * (1 - v.p));
  const xa = d1(xBarra(g, mu - sigma));
  const xb = d1(xBarra(g, mu + sigma));
  prims.push(rett(xa, g.yTop - 6, xb, g.yBase, { riempi: 'pienoOcra' }));
  colonne(prims, g, distribuzioneBinomiale(v.n, v.p));
  assi(prims, g, { tacche: [{ p: 0.1, chiave: 'mat.va.d01' }, { p: 0.2, chiave: 'mat.va.d02' }], numeri: [0, 5, 10, 15, 20], nomeX: 'k' });
  const xm = xBarra(g, mu);
  prims.push({ t: 'linea', da: P(xm, g.yBase), a: P(xm, g.yTop - 6), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push(scritta(xm, g.yTop - 18, 'μ = 6', { corpo: 12, tinta: 'rosso' }));
  prims.push({ t: 'freccia', da: P(xm, 20), a: P(xb, 20), tinta: 'ocra', spessore: 1.6 });
  prims.push(scritta(xb + 8, 20, '', { chiave: 'mat.va.sigmaBin', corpo: 12, tinta: 'ocra', ancora: 'inizio' }));
  registra('mat-bi-media', fig(440, 262, prims, 'mat.va.mediaDid'));
}

// ---------------------------------------------------------------------------
// 278. Al massimo, almeno: 20 pezzi, 5 % difettosi
// ---------------------------------------------------------------------------

export const PEZZI = { n: 20, p: 0.05, soglia: 1, mostrati: 6 };
export const GRAFICO_PEZZI: Barre = { x0: 56, x1: 360, yBase: 232, yTop: 52, vmin: 0, vmax: 6, pMax: 0.4 };
{
  const g = GRAFICO_PEZZI;
  const c = PEZZI;
  const prims: Prim[] = [];
  const d = distribuzioneBinomiale(c.n, c.p);
  const mostrata: Distribuzione = { valori: d.valori.slice(0, c.mostrati + 1), prob: d.prob.slice(0, c.mostrati + 1) };
  colonne(prims, g, mostrata, (v) => (v <= c.soglia ? ['pienoVerde', 'verde'] : ['pienoRosso', 'rosso']));
  assi(prims, g, { tacche: [0.1, 0.2, 0.3, 0.4].map((p, i) => ({ p, chiave: `mat.va.d0${i + 1}` })), nomeX: 'k' });
  prims.push(scritta(g.x1 + 30, g.yBase + 14, '…', { corpo: 12, peso: 'normale' }));
  prims.push(scritta(xBarra(g, 0) - 10, 26, '', { chiave: 'mat.va.alMassimo1', corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(xBarra(g, 3) - 8, 112, '', { chiave: 'mat.va.almeno2', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-bi-cumulata', fig(440, 262, prims, 'mat.va.cumulataDid'));
}

// ---------------------------------------------------------------------------
// 279. La distribuzione uniforme: i numeri da 1 a 10
// ---------------------------------------------------------------------------

export const DIECI = { n: 10, x0: 52, passo: 34, asse: 190, alto: 900, largo: 22 };
export const xDieci = (v: number): number => DIECI.x0 + (v - 1) * DIECI.passo;
{
  const u = DIECI;
  const prims: Prim[] = [];
  const d = distribuzioneUniforme(u.n);
  prims.push(rett(xDieci(1) - 26, u.asse, xDieci(u.n) + 26, u.asse + 8, { riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 }));
  d.valori.forEach((v, i) => {
    prims.push(rett(xDieci(v) - u.largo / 2, u.asse - d.prob[i] * u.alto, xDieci(v) + u.largo / 2, u.asse, { riempi: 'pieno', bordo: 'blu', spessore: 1.5 }));
    prims.push(scritta(xDieci(v), u.asse - (d.prob[i] * u.alto) / 2, String(v), { corpo: 12 }));
  });
  prims.push(scritta(xDieci(1) - 22, u.asse - 0.1 * u.alto - 16, '', { chiave: 'mat.va.ogniValore', corpo: 12, ancora: 'inizio' }));
  const e = valoreAtteso(d);
  prims.push(fulcro(d1(xDieci(e)), u.asse + 8));
  prims.push(scritta(d1(xDieci(e)) + 22, u.asse + 44, '', { chiave: 'mat.va.eUniforme', corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-bi-uniforme', fig(440, 250, prims, 'mat.va.uniformeDid'));
}

// ---------------------------------------------------------------------------
// 280. La distribuzione geometrica: aspettare il primo 6
// ---------------------------------------------------------------------------

export const PRIMO_SEI = { p: 1 / 6, ultimo: 12 };
export const GRAFICO_SEI: Barre = { x0: 56, x1: 392, yBase: 232, yTop: 64, vmin: 1, vmax: 12, pMax: 0.2 };
{
  const g = GRAFICO_SEI;
  const s = PRIMO_SEI;
  const prims: Prim[] = [];
  const valori = Array.from({ length: s.ultimo }, (_, i) => i + 1);
  valori.forEach((k) => {
    const c = colonna(g, k, geometrica(s.p, k));
    if (c) prims.push(c);
  });
  assi(prims, g, { tacche: [{ p: 1 / 6, testo: '1/6' }, { p: 0.1, chiave: 'mat.va.d01' }], nomeX: 'k', nomeY: 'P(X = k)' });
  prims.push(scritta(g.x1 + 30, g.yBase + 14, '…', { corpo: 12, peso: 'normale' }));
  const xm = xBarra(g, 1 / s.p);
  prims.push({ t: 'linea', da: P(xm, g.yBase), a: P(xm, 112), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push(scritta(xm, 100, 'E(X) = 1/p = 6', { corpo: 12, tinta: 'rosso' }));
  registra('mat-bi-geometrica', fig(440, 262, prims, 'mat.va.geometricaDid'));
}

// ---------------------------------------------------------------------------
// 281. La distribuzione ipergeometrica: l'urna senza e con reinserimento
// ---------------------------------------------------------------------------

export const URNA = { N: 10, K: 4, n: 3, palline: [P(52, 182), P(76, 182), P(100, 182), P(124, 182), P(64, 160), P(88, 160), P(112, 160), P(76, 138), P(100, 138), P(88, 116)], rosse: [0, 5, 7, 9] };
export const GRAFICO_URNA: Barre = { x0: 214, x1: 414, yBase: 216, yTop: 66, vmin: 0, vmax: 3, pMax: 0.5 };
{
  const u = URNA;
  const g = GRAFICO_URNA;
  const prims: Prim[] = [];
  // L'urna: un vaso aperto in alto.
  prims.push({ t: 'path', d: 'M 34 96 L 34 186 Q 34 204 52 204 L 124 204 Q 142 204 142 186 L 142 96', bordo: 'base', spessore: 2 });
  u.palline.forEach((c, i) => prims.push({ t: 'cerchio', c, r: 10, riempi: u.rosse.includes(i) ? 'rosso' : 'blu', bordo: u.rosse.includes(i) ? 'rosso' : 'blu', spessore: 1 }));
  prims.push(scritta(88, 226, '', { chiave: 'mat.va.estrai3', corpo: 12 }));
  const iper = distribuzioneIpergeometrica(u.N, u.K, u.n);
  const bin = distribuzioneBinomiale(u.n, u.K / u.N);
  colonne(prims, g, iper, () => ['pieno', 'blu'], { quota: 0.36, scarto: -9 });
  colonne(prims, g, bin, () => ['sfondo', 'rosso'], { quota: 0.36, scarto: 9, tratteggio: true });
  assi(prims, g, { tacche: [{ p: 0.2, chiave: 'mat.va.d02' }, { p: 0.4, chiave: 'mat.va.d04' }], nomeX: 'k' });
  prims.push(rett(214, 18, 228, 30, { riempi: 'pieno', bordo: 'blu', spessore: 1.5 }));
  prims.push(scritta(236, 24, '', { chiave: 'mat.va.senza', corpo: 12, ancora: 'inizio' }));
  prims.push(rett(214, 40, 228, 52, { riempi: 'sfondo', bordo: 'rosso', spessore: 1.5, tratteggio: true }));
  prims.push(scritta(236, 46, '', { chiave: 'mat.va.con', corpo: 12, ancora: 'inizio' }));
  registra('mat-bi-ipergeometrica', fig(440, 246, prims, 'mat.va.ipergeometricaDid'));
}

// ---------------------------------------------------------------------------
// 282. Eventi rari: i calci di cavallo di Bortkiewicz e la previsione di Poisson
// ---------------------------------------------------------------------------

export const GRAFICO_CAVALLI: Barre = { x0: 60, x1: 400, yBase: 220, yTop: 60, vmin: 0, vmax: 4, pMax: 120 };
{
  const g = GRAFICO_CAVALLI;
  const prims: Prim[] = [];
  const lambda = mediaBortkiewicz();
  const attesi = attesiPoisson(BORTKIEWICZ.osservati.reduce((s, x) => s + x, 0), lambda, 4);
  BORTKIEWICZ.osservati.forEach((n, k) => {
    const c = colonna(g, k, n, { quota: 0.32, scarto: -14 });
    if (c) prims.push(c);
    prims.push(scritta(xBarra(g, k) - 14, yBarra(g, n) - 9, String(n), { corpo: 10, peso: 'normale', tinta: 'blu' }));
    const a = colonna(g, k, attesi[k], { riempi: 'sfondo', bordo: 'rosso', quota: 0.32, scarto: 14, tratteggio: true });
    if (a) prims.push(a);
  });
  assi(prims, g, { tacche: [20, 40, 60, 80, 100, 120].map((n) => ({ p: n, testo: String(n) })), chiaveY: 'mat.va.anniCorpo' });
  prims.push(scritta((g.x0 + g.x1) / 2, g.yBase + 34, '', { chiave: 'mat.va.morti', corpo: 12 }));
  prims.push(rett(250, 70, 264, 82, { riempi: 'pieno', bordo: 'blu', spessore: 1.5 }));
  prims.push(scritta(272, 76, '', { chiave: 'mat.va.osservati', corpo: 12, ancora: 'inizio' }));
  prims.push(rett(250, 94, 264, 106, { riempi: 'sfondo', bordo: 'rosso', spessore: 1.5, tratteggio: true }));
  prims.push(scritta(272, 100, '', { chiave: 'mat.va.attesiPoisson', corpo: 12, ancora: 'inizio' }));
  registra('mat-bi-poisson', fig(440, 268, prims, 'mat.va.poissonDid'));
}

// ---------------------------------------------------------------------------
// 283. Verifica: quattro distribuzioni con un nome
// ---------------------------------------------------------------------------

export const RITRATTI: { chiave: string; formula: string; g: Barre; d: () => Distribuzione; tinta: [Tinta, Tinta] }[] = [
  { chiave: 'mat.va.nBinomiale', formula: 'E = n · p', g: { x0: 26, x1: 206, yBase: 126, yTop: 52, vmin: 0, vmax: 6, pMax: 0.4 }, d: () => distribuzioneBinomiale(6, 0.5), tinta: ['pieno', 'blu'] },
  { chiave: 'mat.va.nGeometrica', formula: 'E = 1/p', g: { x0: 246, x1: 426, yBase: 126, yTop: 52, vmin: 1, vmax: 8, pMax: 0.4 }, d: () => distribuzione([1, 2, 3, 4, 5, 6, 7, 8, 9], [...Array.from({ length: 8 }, (_, i) => geometrica(1 / 3, i + 1)), (2 / 3) ** 8]), tinta: ['pienoVerde', 'verde'] },
  { chiave: 'mat.va.nIper', formula: 'E = n · K/N', g: { x0: 26, x1: 206, yBase: 270, yTop: 196, vmin: 0, vmax: 3, pMax: 0.6 }, d: () => distribuzioneIpergeometrica(10, 4, 3), tinta: ['pienoOcra', 'ocra'] },
  { chiave: 'mat.va.nPoisson', formula: 'E = λ', g: { x0: 246, x1: 426, yBase: 270, yTop: 196, vmin: 0, vmax: 7, pMax: 0.4 }, d: () => distribuzione([0, 1, 2, 3, 4, 5, 6, 7, 8], [...Array.from({ length: 8 }, (_, k) => poisson(2, k)), 1 - Array.from({ length: 8 }, (_, k) => poisson(2, k)).reduce((s, x) => s + x, 0)]), tinta: ['pienoRosso', 'rosso'] },
];
{
  const prims: Prim[] = [];
  for (const r of RITRATTI) {
    const g = r.g;
    prims.push({ t: 'linea', da: P(g.x0, g.yBase), a: P(g.x1, g.yBase), tinta: 'base', spessore: 1.4 });
    const d = r.d();
    const visibili: Distribuzione = { valori: d.valori.filter((v) => v <= g.vmax), prob: d.prob.filter((_, i) => d.valori[i] <= g.vmax) };
    colonne(prims, g, visibili, () => r.tinta);
    for (let v = g.vmin; v <= g.vmax; v++) prims.push(scritta(xBarra(g, v), g.yBase + 13, String(v), { corpo: 10, peso: 'normale' }));
    prims.push(scritta(g.x0, g.yTop - 26, '', { chiave: r.chiave, corpo: 13, tinta: r.tinta[1], ancora: 'inizio' }));
    prims.push(scritta(g.x0, g.yTop - 8, r.formula, { corpo: 12, ancora: 'inizio' }));
  }
  registra('mat-bi-verifica', fig(440, 292, prims, 'mat.va.verificaBiDid'));
}

// Per i test: le distribuzioni disegnate nelle figure a colonne.
export const DISEGNATE = {
  'mat-va-distribuzione': () => daConteggio(sommaDueDadi()),
  'mat-bi-binomiale': () => distribuzioneBinomiale(CROCETTE.n, CROCETTE.p),
  'mat-bi-media': () => distribuzioneBinomiale(VENTI.n, VENTI.p),
};
export const binomialeIn = (n: number, p: number, k: number): number => binomiale(n, p, k);
export const coefficiente = (n: number, k: number): number => combinazioni(n, k);
