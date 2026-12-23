// Le figure del 4º anno di liceo: la distribuzione normale (capitolo 36, mat-no-*).
//
// Grafici su `piano` senza reticolo. Le densità hanno valori piccoli (0,1; 0,4…): i numeri decimali dell'asse y
// non sono testo fisso ma chiavi del dizionario (mat.no.d01 …), perché la virgola diventa un punto in tedesco e
// in inglese. Le regioni colorate sono poligoni chiusi senza bordo, costruiti campionando la curva: il test ne
// misura l'area con la formula dell'agrimensore e la confronta con la probabilità calcolata da normale.ts.

import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano } from './piano';
import { binomiale } from './variabiliAleatorie';
import { densitaNormale, flessiNormale, Phi, quantile } from './normale';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
type Piano = ReturnType<typeof piano>;
type Fn = (x: number) => number;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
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

// La regione fra il grafico di f e l'asse x, per x fra a e b: un poligono chiuso senza bordo.
function regione(p: Piano, f: Fn, a: number, b: number, riempi: Tinta, n = 80): void {
  const sopra: Punto[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    sopra.push(p.P(x, f(x)));
  }
  p.grezza({ t: 'poly', punti: [...sopra, p.P(b, 0), p.P(a, 0)], chiusa: true, riempi });
}

// I riempimenti chiari vanno per primi, sotto gli assi e i numeri.
const fondo = (q: Prim): boolean => q.t === 'poly' && q.chiusa === true && typeof q.riempi === 'string' && q.riempi.startsWith('pieno');
function ordina(prims: readonly Prim[]): Prim[] {
  return [...prims.filter(fondo), ...prims.filter((q) => !fondo(q))];
}
function finale(p: Piano, chiave: string): Figura {
  const f = p.fine({ chiave });
  return { ...f, prims: ordina(f.prims) };
}

// I numeri decimali dell'asse y, scritti come li scrive ogni lingua: stessa posizione dei numeri di piano
// (7 px a sinistra dell'asse, centro 4 px più in basso della tacca).
function numeriYChiave(p: Piano, coppie: [number, string][], xa = 0): void {
  for (const [y, chiave] of coppie) p.grezza(scritta(p.X(xa) - 7, p.Y(y) + 4, '', { chiave, corpo: 11, peso: 'normale', ancora: 'fine' }));
}

// Una quota: un segmento orizzontale con due stanghette, « sotto » px sotto l'asse x, e la sua scritta sopra.
function quota(p: Piano, a: number, b: number, sotto: number, chiave: string, tinta: Tinta): void {
  const y = p.Y(0) + sotto;
  p.grezza({ t: 'linea', da: P(p.X(a), y), a: P(p.X(b), y), tinta, spessore: 1.6 });
  for (const x of [a, b]) p.grezza({ t: 'linea', da: P(p.X(x), y - 5), a: P(p.X(x), y + 5), tinta, spessore: 1.6 });
  p.grezza(scritta((p.X(a) + p.X(b)) / 2, y - 10, '', { chiave, tinta, corpo: 11 }));
}

const phi: Fn = (x) => densitaNormale(x);

// ---------------------------------------------------------------------------
// 344. Le variabili aleatorie continue: l'attesa del bus, uniforme su [0; 10]
// ---------------------------------------------------------------------------

export const CONTINUA = { a: 0, b: 10, da: 2, fino: 5 };
{
  const { a, b, da, fino } = CONTINUA;
  const h = 1 / (b - a);
  const p = piano(440, 260, { xmin: -0.6, xmax: 11.2, ymin: -0.03, ymax: 0.16, passoY: 0.05, numeriX: [2, 4, 6, 8, 10], numeriY: false, nomeX: 't (min)', nomeY: 'f', griglia: false, margine: { dx: 72 } });
  p.grezza({ t: 'poly', punti: [p.P(da, 0), p.P(fino, 0), p.P(fino, h), p.P(da, h)], chiusa: true, riempi: 'pieno' });
  p.segmento(a, h, b, h, { tinta: 'blu', spessore: 2.6 });
  p.segmento(b, 0, b, h, { tinta: 'blu', spessore: 1.4, tratteggio: true });
  numeriYChiave(p, [[0.05, 'mat.no.d005'], [0.1, 'mat.no.d01']]);
  p.grezza(scritta(p.X(7.5), p.Y(h) - 14, 'f(t) = 1/10', { tinta: 'blu', corpo: 13 }));
  p.grezza(scritta(p.X((da + fino) / 2), p.Y(h / 2), '', { chiave: 'mat.no.pUniforme', tinta: 'rosso', corpo: 12 }));
  registra('mat-no-continua', finale(p, 'mat.no.continuaDid'));
}

// ---------------------------------------------------------------------------
// 345. Densità e funzione di ripartizione: f(x) = x/2 su [0; 2] e F(x) = x²/4
// ---------------------------------------------------------------------------

export const DENSITA = { b: 2, x: 1, alto: 180 };
{
  const { b, x, alto } = DENSITA;
  const f: Fn = (t) => (t >= 0 && t <= b ? t / 2 : 0);
  const F: Fn = (t) => (t <= 0 ? 0 : t >= b ? 1 : (t * t) / 4);
  const sopra = piano(440, alto, { xmin: -0.5, xmax: 2.8, ymin: -0.15, ymax: 1.25, passoY: 0.5, numeriX: [1, 2], numeriY: [1], nomeY: 'f', griglia: false, margine: { giu: 22 } });
  regione(sopra, f, 0, x, 'pieno');
  sopra.segmento(0, 0, b, 1, { tinta: 'blu', spessore: 2.6 });
  sopra.segmento(b, 0, b, 1, { tinta: 'blu', spessore: 1.4, tratteggio: true });
  sopra.grezza(scritta(sopra.X(0) + 12, sopra.Y(0.95), 'f(x) = x / 2', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  sopra.grezza(scritta(sopra.X(1.06), sopra.Y(0.18), '', { chiave: 'mat.no.pTriangolo', tinta: 'rosso', ancora: 'inizio' }));
  const sotto = piano(440, 200, { xmin: -0.5, xmax: 2.8, ymin: -0.15, ymax: 1.25, passoY: 0.5, numeriX: [1, 2], numeriY: [1], nomeY: 'F', griglia: false });
  numeriYChiave(sotto, [[0.5, 'mat.no.d05']]);
  sotto.curva(F, { tinta: 'verde', spessore: 2.6, da: 0, a: b });
  sotto.segmento(b, 1, 2.7, 1, { tinta: 'verde', spessore: 2.6 });
  sotto.punto(x, F(x), { tinta: 'rosso', guide: true });
  sotto.grezza(scritta(sotto.X(x) + 10, sotto.Y(F(x)) + 16, '', { chiave: 'mat.no.F1', tinta: 'rosso', ancora: 'inizio' }));
  sotto.grezza(scritta(sotto.X(0.15), sotto.Y(0.9), 'F(x) = x² / 4', { tinta: 'verde', corpo: 13, ancora: 'inizio' }));
  registra('mat-no-densita', fig(440, alto + 200, [...ordina(sopra.fine().prims), ...sposta(ordina(sotto.fine().prims), 0, alto)], 'mat.no.densitaDid'));
}

// ---------------------------------------------------------------------------
// 346. Valore atteso e varianza di una variabile continua: il baricentro del triangolo
// ---------------------------------------------------------------------------

export const MEDIA = { b: 2, mu: 4 / 3 };
{
  const { b, mu } = MEDIA;
  const f: Fn = (t) => (t >= 0 && t <= b ? t / 2 : 0);
  const p = piano(440, 280, { xmin: -0.5, xmax: 2.8, ymin: -0.3, ymax: 1.25, passoY: 0.5, numeriX: [1, 2], numeriY: [1], nomeY: 'f', griglia: false });
  numeriYChiave(p, [[0.5, 'mat.no.d05']]);
  regione(p, f, 0, b, 'pieno');
  p.segmento(0, 0, b, 1, { tinta: 'blu', spessore: 2.6 });
  p.segmento(b, 0, b, 1, { tinta: 'blu', spessore: 1.4, tratteggio: true });
  p.segmento(mu, 0, mu, f(mu), { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  // Il fulcro: un triangolino rosso sotto l'asse, con la punta proprio in x = μ.
  const xf = p.X(mu);
  const yf = p.Y(0) + 2;
  p.grezza({ t: 'poly', punti: [P(xf, yf), P(d1(xf - 9), yf + 15), P(d1(xf + 9), yf + 15)], chiusa: true, riempi: 'rosso' });
  p.grezza(scritta(xf, yf + 30, 'μ = 4/3', { tinta: 'rosso', corpo: 13 }));
  p.grezza(scritta(p.X(0) + 12, p.Y(0.95), 'f(x) = x / 2', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-no-media', finale(p, 'mat.no.mediaDid'));
}

// ---------------------------------------------------------------------------
// 347. La curva normale: tre campane, μ e σ, i flessi a μ ± σ
// ---------------------------------------------------------------------------

export const CAMPANE = [
  { mu: 0, sigma: 1, tinta: 'blu' as Tinta },
  { mu: 0, sigma: 2, tinta: 'verde' as Tinta },
  { mu: 3, sigma: 1, tinta: 'rosso' as Tinta },
];
{
  const p = piano(440, 280, { xmin: -5.5, xmax: 6.6, ymin: -0.04, ymax: 0.47, passoY: 0.1, numeriX: [-4, -2, 2, 4, 6], numeriY: false, griglia: false });
  // Solo 0,1: sull'asse y il picco blu è a 0,4 e quello verde a 0,2, e coprirebbero i numeri.
  numeriYChiave(p, [[0.1, 'mat.no.d01']]);
  for (const c of CAMPANE) p.curva((x) => densitaNormale(x, c.mu, c.sigma), { tinta: c.tinta, spessore: 2.4, campioni: 120 });
  const [f1, f2] = flessiNormale(0, 1);
  for (const x of [f1, f2]) p.punto(x, phi(x), { tinta: 'blu', r: 4 });
  p.grezza(scritta(p.X(-5.2), p.Y(0.42), 'μ = 0, σ = 1', { tinta: 'blu', corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(-5.2), p.Y(0.36), 'μ = 0, σ = 2', { tinta: 'verde', corpo: 12, ancora: 'inizio' }));
  p.grezza(scritta(p.X(6.4), p.Y(0.42), 'μ = 3, σ = 1', { tinta: 'rosso', corpo: 12, ancora: 'fine' }));
  registra('mat-no-campana', finale(p, 'mat.no.campanaDid'));
}

// ---------------------------------------------------------------------------
// 348. La normale standard: x = 185 in N(170; 10) diventa z = 1,5
// ---------------------------------------------------------------------------

export const STANDARD = { mu: 170, sigma: 10, x: 185, alto: 190 };
{
  const { mu, sigma, x, alto } = STANDARD;
  const z = (x - mu) / sigma;
  const g: Fn = (t) => densitaNormale(t, mu, sigma);
  const sopra = piano(440, alto, { xmin: 128, xmax: 214, ymin: -0.004, ymax: 0.047, passoX: 10, passoY: 0.02, numeriX: [140, 150, 160, 170, 180, 190, 200], numeriY: false, nomeX: 'x', nomeY: 'f', griglia: false, margine: { giu: 22, sx: 40 } });
  numeriYChiave(sopra, [[0.02, 'mat.no.d002'], [0.04, 'mat.no.d004']], 128);
  regione(sopra, g, 130, x, 'pieno');
  sopra.curva(g, { tinta: 'blu', spessore: 2.4, da: 130, a: 212, campioni: 120 });
  sopra.segmento(x, 0, x, g(x), { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  sopra.grezza(scritta(sopra.X(x) + 6, sopra.Y(g(x)) - 10, 'x = 185', { tinta: 'rosso', ancora: 'inizio' }));
  const sotto = piano(440, 200, { xmin: -4.3, xmax: 4.3, ymin: -0.04, ymax: 0.47, passoY: 0.1, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: false, nomeX: 'z', nomeY: 'φ', griglia: false });
  numeriYChiave(sotto, [[0.2, 'mat.no.d02']]);
  regione(sotto, phi, -4.2, z, 'pieno');
  sotto.curva(phi, { tinta: 'blu', spessore: 2.4, da: -4.2, a: 4.2, campioni: 120 });
  sotto.segmento(z, 0, z, phi(z), { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  // A destra della linea il conto non ci sta: va in alto a sinistra, dove la campana è ancora bassa.
  sotto.grezza(scritta(sotto.X(-4.1) - 10, sotto.Y(0.37) - 6, '', { chiave: 'mat.no.z15', tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-no-standard', fig(440, alto + 200, [...ordina(sopra.fine().prims), ...sposta(ordina(sotto.fine().prims), 0, alto)], 'mat.no.standardDid'));
}

// ---------------------------------------------------------------------------
// 349. La funzione di ripartizione Φ: l'area a sinistra di z = 1 è Φ(1) ≈ 0,8413
// ---------------------------------------------------------------------------

export const TABELLA = { z: 1, alto: 180 };
{
  const { z, alto } = TABELLA;
  const sopra = piano(440, alto, { xmin: -4.3, xmax: 4.3, ymin: -0.04, ymax: 0.47, passoY: 0.1, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: false, nomeX: 'z', nomeY: 'φ', griglia: false, margine: { giu: 22 } });
  numeriYChiave(sopra, [[0.2, 'mat.no.d02']]);
  regione(sopra, phi, -4.2, z, 'pieno');
  sopra.curva(phi, { tinta: 'blu', spessore: 2.4, da: -4.2, a: 4.2, campioni: 120 });
  sopra.segmento(z, 0, z, phi(z), { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  // Fra l'asse y e la linea in z = 1 la scritta non ci sta: va fuori dalla campana, con una freccia verso l'area.
  sopra.grezza(scritta(sopra.X(-2.5), sopra.Y(0.33), '', { chiave: 'mat.no.area8413', tinta: 'rosso', corpo: 12 }));
  sopra.freccia(-2.1, 0.28, -0.75, 0.13, { tinta: 'rosso', spessore: 1.4 });
  const sotto = piano(440, 200, { xmin: -4.3, xmax: 4.3, ymin: -0.1, ymax: 1.18, passoY: 0.5, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: [1], nomeX: 'z', nomeY: 'Φ', griglia: false });
  // Niente 0,5 sull'asse: la curva Φ passa proprio per (0; 0,5) e lo coprirebbe.
  sotto.curva(Phi, { tinta: 'verde', spessore: 2.4, da: -4.2, a: 4.2, campioni: 120 });
  sotto.punto(z, Phi(z), { tinta: 'rosso', guide: true });
  sotto.grezza(scritta(sotto.X(z) + 10, sotto.Y(Phi(z)) + 16, '', { chiave: 'mat.no.phi1', tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-no-tabella', fig(440, alto + 200, [...ordina(sopra.fine().prims), ...sposta(ordina(sotto.fine().prims), 0, alto)], 'mat.no.tabellaDid'));
}

// ---------------------------------------------------------------------------
// 350. La regola 68–95–99,7
// ---------------------------------------------------------------------------

// Le quote stanno sotto i numeri dell'asse x, a 46, 70 e 94 px dall'asse: il margine di sotto è alto 110 px
// e l'asse y finisce poco sotto l'asse x, così le scritte delle quote non lo toccano.
export const REGOLA = { k: [1, 2, 3], quote: [46, 70, 94] };
{
  const p = piano(440, 320, { xmin: -4.3, xmax: 4.3, ymin: -0.02, ymax: 0.47, passoY: 0.1, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: false, griglia: false, margine: { giu: 110 } });
  numeriYChiave(p, [[0.2, 'mat.no.d02']]);
  const riempi: Tinta[] = ['pieno', 'pienoVerde', 'pienoOcra'];
  // Prima la fascia più larga, poi le altre sopra: si vedono tre colori.
  for (let i = 2; i >= 0; i--) regione(p, phi, -REGOLA.k[i], REGOLA.k[i], riempi[i]);
  p.curva(phi, { tinta: 'blu', spessore: 2.4, da: -4.2, a: 4.2, campioni: 120 });
  const tinte: Tinta[] = ['blu', 'verde', 'ocra'];
  const chiavi = ['mat.no.p68', 'mat.no.p95', 'mat.no.p997'];
  for (let i = 0; i < 3; i++) quota(p, -REGOLA.k[i], REGOLA.k[i], REGOLA.quote[i], chiavi[i], tinte[i]);
  registra('mat-no-regola', finale(p, 'mat.no.regolaDid'));
}

// ---------------------------------------------------------------------------
// 351. I quantili: il 95 % sta a sinistra di z ≈ 1,645
// ---------------------------------------------------------------------------

export const QUANTILI = { p: 0.95 };
{
  const zq = quantile(QUANTILI.p);
  const p = piano(440, 280, { xmin: -4.3, xmax: 4.3, ymin: -0.04, ymax: 0.47, passoY: 0.1, numeriX: [-3, -2, -1, 1, 3], numeriY: false, nomeX: 'z', nomeY: 'φ', griglia: false });
  numeriYChiave(p, [[0.2, 'mat.no.d02']]);
  regione(p, phi, -4.2, zq, 'pieno');
  regione(p, phi, zq, 4.2, 'pienoRosso');
  p.curva(phi, { tinta: 'blu', spessore: 2.4, da: -4.2, a: 4.2, campioni: 120 });
  p.segmento(zq, 0, zq, 0.3, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.grezza(scritta(p.X(zq) + 6, p.Y(0.33), '', { chiave: 'mat.no.z1645', tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.6), p.Y(0.15), '', { chiave: 'mat.no.q95', tinta: 'blu', corpo: 14 }));
  p.grezza(scritta(p.X(3), p.Y(0.1), '', { chiave: 'mat.no.q5', tinta: 'rosso', corpo: 13 }));
  p.freccia(2.75, 0.085, 2.15, 0.02, { tinta: 'rosso', spessore: 1.4 });
  registra('mat-no-quantili', finale(p, 'mat.no.quantiliDid'));
}

// ---------------------------------------------------------------------------
// 352. La normale approssima la binomiale B(36; 0,5): μ = 18, σ = 3
// ---------------------------------------------------------------------------

export const BINOMIALE = { n: 36, p: 0.5, da: 9, a: 27 };
{
  const { n, p: q, da, a } = BINOMIALE;
  const mu = n * q;
  const sigma = Math.sqrt(n * q * (1 - q));
  const p = piano(440, 280, { xmin: 7.3, xmax: 29.2, ymin: -0.012, ymax: 0.16, passoX: 3, passoY: 0.05, numeriX: [9, 12, 15, 18, 21, 24, 27], numeriY: false, nomeX: 'k', nomeY: 'P', griglia: false, margine: { sx: 40 } });
  numeriYChiave(p, [[0.05, 'mat.no.d005'], [0.1, 'mat.no.d01']], 7.3);
  for (let k = da; k <= a; k++) {
    const h = binomiale(n, q, k);
    p.grezza({ t: 'poly', punti: [p.P(k - 0.5, 0), p.P(k + 0.5, 0), p.P(k + 0.5, h), p.P(k - 0.5, h)], chiusa: true, riempi: 'pieno', bordo: 'blu', spessore: 1 });
  }
  p.curva((x) => densitaNormale(x, mu, sigma), { tinta: 'rosso', spessore: 2.4, da: 7.5, a: 28.8, campioni: 120 });
  p.grezza(scritta(p.X(7.8), p.Y(0.145), '', { chiave: 'mat.no.b36', tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(28.8), p.Y(0.145), 'μ = 18, σ = 3', { tinta: 'rosso', corpo: 13, ancora: 'fine' }));
  registra('mat-no-binomiale', finale(p, 'mat.no.binomialeDid'));
}

// ---------------------------------------------------------------------------
// 353. Verifica: bottiglie riempite con μ = 500 ml e σ = 4 ml; meno di 492 ml nel 2,28 % dei casi
// ---------------------------------------------------------------------------

export const VERIFICA_NO = { mu: 500, sigma: 4, x: 492 };
{
  const { mu, sigma, x } = VERIFICA_NO;
  const g: Fn = (t) => densitaNormale(t, mu, sigma);
  const p = piano(440, 280, { xmin: 483, xmax: 517.5, ymin: -0.008, ymax: 0.118, passoX: 4, passoY: 0.05, numeriX: [488, 492, 496, 500, 504, 508, 512], numeriY: false, nomeX: 'x (ml)', nomeY: 'f', griglia: false, margine: { sx: 40, dx: 66 } });
  numeriYChiave(p, [[0.05, 'mat.no.d005'], [0.1, 'mat.no.d01']], 483);
  regione(p, g, 484, x, 'pienoRosso');
  p.curva(g, { tinta: 'blu', spessore: 2.4, da: 484, a: 516, campioni: 120 });
  p.segmento(x, 0, x, 0.082, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  p.grezza(scritta(p.X(491), p.Y(0.095), '', { chiave: 'mat.no.p492', tinta: 'rosso', ancora: 'mezzo' }));
  p.grezza(scritta(p.X(509), p.Y(0.09), 'μ = 500, σ = 4', { tinta: 'blu', corpo: 13, ancora: 'mezzo' }));
  registra('mat-no-verifica', finale(p, 'mat.no.verificaDid'));
}

// Esportati per i controlli: i numeri che le scritte riportano.
export const NUMERI = { phi1: Phi(1), z95: quantile(0.95), coda492: Phi(-2) };
