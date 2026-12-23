// Le figure del 4º anno di liceo: l'integrale (capitolo 34, mat-in-*) e le sue
// applicazioni (capitolo 35, mat-ap-*).
//
// Quasi tutte sono grafici su `piano` senza reticolo. Le regioni colorate sono
// poligoni chiusi senza bordo, costruiti campionando la curva: il test ne
// ricalcola l'area con la formula dell'agrimensore e la confronta con
// l'integrale esatto. I numeri vengono dagli attrezzi di integrali.ts; le
// parole e i decimali stanno nel dizionario (chiavi mat.in.*).

import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano } from './piano';
import { valore, type Polinomio } from './analisi';
import { funzione } from './derivate';
import { funzioneIntegrale, integralePolinomio, lunghezzaSpezzata, sommeDarboux, trapezi, valoreMedio } from './integrali';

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

// La regione fra il grafico di f e quello di g (di solito l'asse x) per x fra a
// e b: un poligono chiuso senza bordo, sotto le curve che si disegnano dopo.
function regione(p: Piano, f: Fn, a: number, b: number, riempi: Tinta, g: Fn = () => 0, n = 80): void {
  const sopra: Punto[] = [];
  const sotto: Punto[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    sopra.push(p.P(x, f(x)));
    sotto.push(p.P(x, g(x)));
  }
  p.grezza({ t: 'poly', punti: [...sopra, ...sotto.reverse()], chiusa: true, riempi });
}

// I riempimenti chiari vanno per primi, sotto gli assi e i numeri: disegnati
// dopo, coprirebbero un pezzo dell'asse y e i numeri che ci stanno dentro.
const fondo = (q: Prim): boolean => q.t === 'poly' && q.chiusa === true && typeof q.riempi === 'string' && q.riempi.startsWith('pieno');
function ordina(prims: readonly Prim[]): Prim[] {
  return [...prims.filter(fondo), ...prims.filter((q) => !fondo(q))];
}
function finale(p: Piano, chiave: string): Figura {
  const f = p.fine({ chiave });
  return { ...f, prims: ordina(f.prims) };
}

function rettangolo(p: Piano, x0: number, x1: number, y: number, riempi: Tinta, bordo: Tinta): void {
  p.grezza({ t: 'poly', punti: [p.P(x0, 0), p.P(x1, 0), p.P(x1, y), p.P(x0, y)], chiusa: true, riempi, bordo, spessore: 1.2 });
}

// Il « 1 » dell'asse y sopra la tacca e i multipli di π sotto l'asse x, come
// nella figura del seno del capitolo 32.
function assePi(p: Piano): void {
  const nomi: [number, string][] = [[Math.PI / 2, 'π/2'], [Math.PI, 'π'], [(3 * Math.PI) / 2, '3π/2'], [2 * Math.PI, '2π']];
  for (const [x, t] of nomi) p.grezza(scritta(p.X(x), p.Y(0) + 28, t, { corpo: 11, peso: 'normale' }));
  p.grezza(scritta(p.X(0) - 7, p.Y(1) - 12, '1', { corpo: 11, peso: 'normale', ancora: 'fine' }));
}

// ===========================================================================
// Capitolo 34: l'integrale
// ===========================================================================

// ---------------------------------------------------------------------------
// 324. Il problema dell'area: y = x² su [0; 2] con quattro rettangoli
// ---------------------------------------------------------------------------

export const AREA = { f: [1, 0, 0] as Polinomio, a: 0, b: 2, n: 4 };
{
  const { f, a, b, n } = AREA;
  const F = funzione(f);
  const h = (b - a) / n;
  const p = piano(440, 300, { xmin: -0.3, xmax: 2.4, ymin: -0.5, ymax: 4.6, passoX: 0.5, numeriX: [1, 2], numeriY: [1, 2, 3, 4], griglia: false });
  for (let k = 0; k < n; k++) rettangolo(p, a + k * h, a + (k + 1) * h, F(a + (k + 1) * h), 'pienoRosso', 'rosso');
  for (let k = 0; k < n; k++) if (F(a + k * h) > 0) rettangolo(p, a + k * h, a + (k + 1) * h, F(a + k * h), 'pienoVerde', 'verde');
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(0.08), p.Y(4.35), '', { chiave: 'mat.in.sSup', tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.08), p.Y(3.8), '', { chiave: 'mat.in.vero', tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.08), p.Y(3.25), '', { chiave: 'mat.in.sInf', tinta: 'verde', ancora: 'inizio' }));
  registra('mat-in-area', finale(p, 'mat.in.areaDid'));
}

// ---------------------------------------------------------------------------
// 325. L'integrale definito: le somme inferiori e superiori si stringono su 8/3
// ---------------------------------------------------------------------------

export const DEFINITO = { f: [1, 0, 0] as Polinomio, a: 0, b: 2, nMax: 10 };
{
  const { f, a, b, nMax } = DEFINITO;
  const vero = integralePolinomio(f, a, b);
  const p = piano(440, 300, { xmin: -0.4, xmax: 10.8, ymin: -0.6, ymax: 8.8, passoY: 2, numeriX: [2, 4, 6, 8, 10], numeriY: [2, 4, 6, 8], nomeX: 'n', griglia: false });
  p.segmento(0, vero, 10.6, vero, { tinta: 'blu', spessore: 1.6, tratteggio: true });
  for (let n = 1; n <= nMax; n++) {
    const s = sommeDarboux(f, a, b, n);
    p.punto(n, s.inf, { tinta: 'verde', r: 3.8 });
    p.punto(n, s.sup, { tinta: 'rosso', r: 3.8 });
  }
  p.grezza(scritta(p.X(0.5), p.Y(vero) - 13, '8/3', { tinta: 'blu', corpo: 13 }));
  p.grezza(scritta(p.X(4), p.Y(7.6), '', { chiave: 'mat.in.somSup', tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(4), p.Y(6.8), '', { chiave: 'mat.in.somInf', tinta: 'verde', ancora: 'inizio' }));
  registra('mat-in-definito', finale(p, 'mat.in.definitoDid'));
}

// ---------------------------------------------------------------------------
// 326. L'area con il segno: ∫ di x da −1 a 2
// ---------------------------------------------------------------------------

export const SEGNO = { f: [1, 0] as Polinomio, a: -1, b: 2 };
{
  const { f, a, b } = SEGNO;
  const F = funzione(f);
  const p = piano(440, 280, { xmin: -1.6, xmax: 2.6, ymin: -1.6, ymax: 2.6, numeriX: [1, 2], numeriY: [-1, 1, 2], griglia: false, scalaUguale: true });
  regione(p, F, a, 0, 'pienoRosso');
  regione(p, F, 0, b, 'pienoVerde');
  p.segmento(b, 0, b, F(b), { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(a, 0, a, F(a), { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.retta(1, 0, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(1.38), p.Y(0.62), '+2', { tinta: 'verde', corpo: 14 }));
  p.grezza(scritta(p.X(-0.62) - 5, p.Y(-0.3) - 3, '', { chiave: 'mat.in.meno05', tinta: 'rosso', corpo: 12 }));
  p.grezza(scritta(p.X(2.5) + 32, p.Y(-1.25), '', { chiave: 'mat.in.somma15', ancora: 'fine' }));
  p.grezza(scritta(p.X(-1.5), p.Y(2.3), 'y = x', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-in-segno', finale(p, 'mat.in.segnoDid'));
}

// ---------------------------------------------------------------------------
// 327. Le primitive: x² + C, tutte con la stessa pendenza in x = 1
// ---------------------------------------------------------------------------

export const PRIMITIVA = { costanti: [-2, -1, 0, 1, 2], x: 1, mezzo: 0.35 };
{
  const { costanti, x, mezzo } = PRIMITIVA;
  const p = piano(440, 300, { xmin: -2.2, xmax: 2.2, ymin: -2.6, ymax: 6, passoY: 2, numeriX: [-2, -1, 2], numeriY: [4], griglia: false });
  p.segmento(x, -1.5, x, 4.2, { tinta: 'tenue', spessore: 1.2, tratteggio: true });
  p.grezza(scritta(p.X(x), p.Y(-1.95), `x = ${x}`, { corpo: 11, peso: 'normale' }));
  // 70 punti per parabola invece di 160: con cinque curve il disegno per la carta restava sopra i 12000 caratteri.
  for (const C of costanti) p.curva((t) => t * t + C, { tinta: C === 0 ? 'blu' : 'grigio', spessore: C === 0 ? 2.6 : 1.6, campioni: 70 });
  for (const C of costanti) {
    const y = x * x + C;
    p.segmento(x - mezzo, y - 2 * x * mezzo, x + mezzo, y + 2 * x * mezzo, { tinta: 'rosso', spessore: 2 });
  }
  p.grezza(scritta(p.X(0.15), p.Y(5.5), 'F(x) = x² + C', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.15), p.Y(4.75), 'F′(1) = 2', { tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-in-primitiva', finale(p, 'mat.in.primitivaDid'));
}

// ---------------------------------------------------------------------------
// 328. Il teorema fondamentale: l'area sotto f(t) = t + 1 da 0 a x è F(x)
// ---------------------------------------------------------------------------

export const FONDAMENTALE = { f: [1, 1] as Polinomio, a: 0, x: 2, alto: 196 };
{
  const { f, a, x, alto } = FONDAMENTALE;
  const fx = funzione(f);
  const Fi = funzioneIntegrale(f, a);
  const sopra = piano(440, alto, { xmin: -0.3, xmax: 3.4, ymin: -0.6, ymax: 4.8, numeriX: [1, 2, 3], numeriY: [2, 4], nomeX: 't', griglia: false, margine: { giu: 22 } });
  regione(sopra, fx, a, x, 'pieno');
  sopra.segmento(x, 0, x, fx(x), { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  sopra.curva(fx, { tinta: 'blu', spessore: 2.6, da: -0.3 });
  sopra.grezza(scritta(sopra.X(1.05), sopra.Y(1.0), `${valore(Fi, x)}`, { tinta: 'rosso', corpo: 15 }));
  sopra.grezza(scritta(sopra.X(2.6), sopra.Y(4.3), 'f(t) = t + 1', { tinta: 'blu', corpo: 13, ancora: 'fine' }));
  const sotto = piano(440, 196, { xmin: -0.3, xmax: 3.4, ymin: -0.8, ymax: 8.6, passoY: 2, numeriX: [1, 2, 3], numeriY: [2, 4, 6, 8], nomeY: 'F', griglia: false });
  sotto.curva(funzione(Fi), { tinta: 'verde', spessore: 2.6, da: 0 });
  sotto.punto(x, valore(Fi, x), { tinta: 'rosso', guide: true });
  sotto.grezza(scritta(sotto.X(x) + 10, sotto.Y(valore(Fi, x)) + 12, `F(${x}) = ${valore(Fi, x)}`, { tinta: 'rosso', ancora: 'inizio' }));
  sotto.grezza(scritta(sotto.X(0.15), sotto.Y(7.6), 'F(x) = x²/2 + x', { tinta: 'verde', corpo: 13, ancora: 'inizio' }));
  registra('mat-in-fondamentale', fig(440, alto + 196, [...ordina(sopra.fine().prims), ...sposta(ordina(sotto.fine().prims), 0, alto)], 'mat.in.fondamentaleDid'));
}

// ---------------------------------------------------------------------------
// 329. Calcolare con le primitive: ∫ di 3x² da 1 a 2 = 8 − 1 = 7
// ---------------------------------------------------------------------------

export const CALCOLO = { f: [3, 0, 0] as Polinomio, a: 1, b: 2 };
{
  const { f, a, b } = CALCOLO;
  const F = funzione(f);
  const p = piano(440, 300, { xmin: -0.2, xmax: 2.3, ymin: -0.8, ymax: 13.5, passoY: 2, numeriX: [1, 2], numeriY: [4, 8, 12], griglia: false });
  regione(p, F, a, b, 'pieno');
  p.segmento(a, 0, a, F(a), { tinta: 'tenue', spessore: 1.2, tratteggio: true });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(1.62), p.Y(2.6), String(integralePolinomio(f, a, b)), { tinta: 'rosso', corpo: 16 }));
  p.grezza(scritta(p.X(0.1), p.Y(12.3), '∫₁² 3x² dx = 8 − 1 = 7', { corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.1), p.Y(10.9), 'F(x) = x³', { tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.1), p.Y(9.5), 'y = 3x²', { tinta: 'blu', ancora: 'inizio' }));
  registra('mat-in-calcolo', finale(p, 'mat.in.calcoloDid'));
}

// ---------------------------------------------------------------------------
// 330. Gli integrali immediati: l'area sotto 1/x da 1 a e vale 1
// ---------------------------------------------------------------------------

export const IMMEDIATI = { a: 1, b: Math.E };
{
  const { a, b } = IMMEDIATI;
  const f = (x: number): number => 1 / x;
  const p = piano(440, 280, { xmin: -0.2, xmax: 4.3, ymin: -0.4, ymax: 3.2, numeriX: [1, 2, 3, 4], numeriY: [1, 2, 3], griglia: false });
  regione(p, f, a, b, 'pieno');
  p.grezza({ t: 'linea', da: P(p.X(b), p.Y(0) - 4), a: P(p.X(b), p.Y(0) + 4), spessore: 1.6 });
  p.grezza(scritta(p.X(b), p.Y(0) + 16, 'e', { corpo: 11, peso: 'normale', corsivo: true }));
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: 0.31 });
  p.grezza(scritta(p.X(1.8), p.Y(0.27), '1', { tinta: 'rosso', corpo: 15 }));
  p.grezza(scritta(p.X(1.2), p.Y(2.4), 'y = 1/x', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(4.2), p.Y(1.25), '', { chiave: 'mat.in.areaLn', ancora: 'fine' }));
  registra('mat-in-immediati', finale(p, 'mat.in.immediatiDid'));
}

// ---------------------------------------------------------------------------
// 331. La sostituzione: ∫ di x² · 2x da 0 a 1 diventa ∫ di u da 0 a 1
// ---------------------------------------------------------------------------

export const SOSTITUZIONE = { largo: 230, destra: 240, alto: 270 };
{
  const { largo, destra, alto } = SOSTITUZIONE;
  const g = (x: number): number => 2 * x ** 3;
  const sx = piano(largo, alto, { xmin: -0.15, xmax: 1.3, ymin: -0.2, ymax: 2.5, passoX: 0.5, passoY: 0.5, numeriX: [1], numeriY: [1, 2], griglia: false });
  regione(sx, g, 0, 1, 'pieno');
  sx.curva(g, { tinta: 'blu', spessore: 2.6, da: 0 });
  sx.grezza(scritta(sx.X(0.8), sx.Y(0.35), '1/2', { tinta: 'rosso', corpo: 13 }));
  sx.grezza(scritta(sx.X(0.05), sx.Y(2.2), 'y = x² · 2x', { tinta: 'blu', ancora: 'inizio' }));
  const dx = piano(largo, alto, { xmin: -0.15, xmax: 1.3, ymin: -0.2, ymax: 2.5, passoX: 0.5, passoY: 0.5, numeriX: [1], numeriY: [1, 2], nomeX: 'u', griglia: false });
  regione(dx, (u) => u, 0, 1, 'pieno');
  dx.curva((u) => u, { tinta: 'verde', spessore: 2.6, da: 0, retta: true });
  dx.grezza(scritta(dx.X(0.72), dx.Y(0.24), '1/2', { tinta: 'rosso', corpo: 13 }));
  dx.grezza(scritta(dx.X(0.05), dx.Y(2.2), 'y = u', { tinta: 'verde', ancora: 'inizio' }));
  registra('mat-in-sostituzione', fig(destra + largo, alto, [...ordina(sx.fine().prims), ...sposta(ordina(dx.fine().prims), destra, 0)], 'mat.in.sostituzioneDid'));
}

// ---------------------------------------------------------------------------
// 332. Il metodo dei trapezi: 1/(1 + x²) su [0; 1] con 4 trapezi, quasi π/4
// ---------------------------------------------------------------------------

export const TRAPEZI = { a: 0, b: 1, n: 4 };
{
  const { a, b, n } = TRAPEZI;
  const f = (x: number): number => 1 / (1 + x * x);
  const h = (b - a) / n;
  const p = piano(440, 280, { xmin: -0.15, xmax: 2.25, ymin: -0.12, ymax: 1.25, passoX: 0.25, passoY: 0.25, numeriX: [1, 2], numeriY: [1], griglia: false });
  for (let k = 0; k < n; k++) {
    const x0 = a + k * h;
    const x1 = x0 + h;
    p.grezza({ t: 'poly', punti: [p.P(x0, 0), p.P(x1, 0), p.P(x1, f(x1)), p.P(x0, f(x0))], chiusa: true, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2 });
  }
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: 0 });
  p.grezza(scritta(p.X(1.25), p.Y(1.05), '', { chiave: 'mat.in.t4', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.25), p.Y(0.9), '', { chiave: 'mat.in.pi4', tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.45), p.Y(0.5), 'y = 1/(1 + x²)', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-in-trapezi', finale(p, 'mat.in.trapeziDid'));
}

// ---------------------------------------------------------------------------
// 333. Verifica: l'area sotto y = 4 − x² è 32/3, i 2/3 del rettangolo 4 × 4
// ---------------------------------------------------------------------------

export const VERIFICA_IN = { f: [-1, 0, 4] as Polinomio, a: -2, b: 2 };
{
  const { f, a, b } = VERIFICA_IN;
  const F = funzione(f);
  const p = piano(440, 280, { xmin: -2.6, xmax: 2.6, ymin: -0.6, ymax: 4.9, numeriX: [-1, 1], numeriY: [1, 2, 3], griglia: false });
  regione(p, F, a, b, 'pieno');
  p.grezza({ t: 'poly', punti: [p.P(a, 0), p.P(b, 0), p.P(b, 4), p.P(a, 4)], chiusa: true, bordo: 'rosso', spessore: 1.6, tratteggio: true });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.grezza(scritta(p.X(0.95), p.Y(1.25), '32/3', { tinta: 'blu', corpo: 14 }));
  p.grezza(scritta(p.X(2), p.Y(4.45), '4 · 4 = 16', { tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(-2.5), p.Y(4.45), 'y = 4 − x²', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-in-verifica', finale(p, 'mat.in.verificaInDid'));
}

// ===========================================================================
// Capitolo 35: le applicazioni dell'integrale
// ===========================================================================

// ---------------------------------------------------------------------------
// 334. Area e integrale non sono la stessa cosa: sin x su [0; 2π]
// ---------------------------------------------------------------------------

export const SENO = { a: 0, b: 2 * Math.PI };
{
  const p = piano(460, 250, { xmin: -0.6, xmax: 6.9, ymin: -1.5, ymax: 1.6, passoX: Math.PI / 2, numeriX: false, numeriY: [-1], griglia: false });
  regione(p, Math.sin, 0, Math.PI, 'pienoVerde');
  regione(p, Math.sin, Math.PI, 2 * Math.PI, 'pienoRosso');
  p.curva(Math.sin, { tinta: 'blu', spessore: 2.6 });
  assePi(p);
  p.grezza(scritta(p.X(Math.PI / 2), p.Y(0.55), '+2', { tinta: 'verde', corpo: 14 }));
  p.grezza(scritta(p.X((3 * Math.PI) / 2), p.Y(-0.75), '−2', { tinta: 'rosso', corpo: 14 }));
  p.grezza(scritta(p.X(3.75), p.Y(1.35), '', { chiave: 'mat.in.integrale0', ancora: 'inizio' }));
  p.grezza(scritta(p.X(3.75), p.Y(1.05), '', { chiave: 'mat.in.area4', ancora: 'inizio' }));
  registra('mat-ap-segno', finale(p, 'mat.in.senoDid'));
}

// ---------------------------------------------------------------------------
// 335. L'area fra due curve: y = x + 2 e y = x², area 9/2
// ---------------------------------------------------------------------------

export const FRA_CURVE = { sopra: [1, 2] as Polinomio, sotto: [1, 0, 0] as Polinomio };
{
  const { sopra, sotto } = FRA_CURVE;
  const S = funzione(sopra);
  const T = funzione(sotto);
  const p = piano(440, 300, { xmin: -1.8, xmax: 2.8, ymin: -0.6, ymax: 5.4, numeriX: [-1, 1, 2], numeriY: [1, 3, 4], griglia: false });
  regione(p, S, -1, 2, 'pieno', T);
  p.retta(1, 2, { tinta: 'verde', spessore: 2.4 });
  p.curva(T, { tinta: 'blu', spessore: 2.6 });
  p.punto(-1, 1, { tinta: 'rosso' });
  p.punto(2, 4, { tinta: 'rosso' });
  p.grezza(scritta(p.X(0.5), p.Y(1.6), '9/2', { tinta: 'rosso', corpo: 14 }));
  p.grezza(scritta(p.X(-1.7), p.Y(4.6), 'y = x + 2', { tinta: 'verde', corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(-1.7), p.Y(3.6), 'y = x²', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-ap-fra-curve', finale(p, 'mat.in.fraCurveDid'));
}

// ---------------------------------------------------------------------------
// 336. I solidi di rotazione: y = √x fra 0 e 4 ruota attorno all'asse x
// ---------------------------------------------------------------------------

export const VOLUMI = { b: 4, dischi: [0.5, 1.5, 2.5, 3.5, 4], spessoreDisco: 7 };
{
  const { b, dischi, spessoreDisco } = VOLUMI;
  const p = piano(440, 280, { xmin: -0.4, xmax: 4.8, ymin: -2.6, ymax: 2.6, numeriX: [1, 2, 3], numeriY: [-2, 2], griglia: false });
  regione(p, Math.sqrt, 0, b, 'pieno', (x) => -Math.sqrt(x));
  for (const x of dischi) {
    const ry = d1(p.Y(0) - p.Y(Math.sqrt(x)));
    p.grezza({ t: 'ellisse', c: p.P(x, 0), rx: spessoreDisco, ry, bordo: 'rosso', spessore: 1.4, tratteggio: x !== b });
  }
  p.curva(Math.sqrt, { tinta: 'blu', spessore: 2.6, da: 0, a: 4.6 });
  p.curva((x) => -Math.sqrt(x), { tinta: 'blu', spessore: 2.6, da: 0, a: 4.6 });
  p.grezza(scritta(p.X(1.2), p.Y(2.1), 'y = √x', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  p.grezza(scritta(p.X(2.2), p.Y(-2.25), 'V = 8π', { tinta: 'rosso', corpo: 14 }));
  registra('mat-ap-volumi', finale(p, 'mat.in.volumiDid'));
}

// ---------------------------------------------------------------------------
// 337. Il volume della sfera: il disco in x ha raggio √(r² − x²)
// ---------------------------------------------------------------------------

export const SFERA = { r: 3, x: 1, spessoreDisco: 9 };
{
  const { r, x, spessoreDisco } = SFERA;
  const semi = (t: number): number => Math.sqrt(Math.max(0, r * r - t * t));
  const p = piano(440, 300, { xmin: -3.6, xmax: 3.9, ymin: -3.5, ymax: 3.5, numeriX: false, numeriY: false, griglia: false, scalaUguale: true });
  regione(p, semi, -r, r, 'pieno', (t) => -semi(t), 120);
  const ry = d1(p.Y(0) - p.Y(semi(x)));
  p.grezza({ t: 'ellisse', c: p.P(x, 0), rx: spessoreDisco, ry, bordo: 'rosso', spessore: 1.6 });
  p.curva(semi, { tinta: 'blu', spessore: 2.6, da: -r, a: r, campioni: 120 });
  p.curva((t) => -semi(t), { tinta: 'blu', spessore: 2.6, da: -r, a: r, campioni: 120 });
  p.segmento(0, 0, x, semi(x), { tinta: 'verde', spessore: 2 });
  p.segmento(x, 0, x, semi(x), { tinta: 'rosso', spessore: 2 });
  p.grezza(scritta(p.X(0.35), p.Y(1.8), 'r', { tinta: 'verde', corpo: 13, corsivo: true }));
  // Dentro il cerchio non c'è posto: la scritta va appena fuori, dove il segmento rosso tocca la circonferenza.
  p.grezza(scritta(p.X(x) + 6, p.Y(semi(x)) - 14, '√(r² − x²)', { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-3.5) - 8, p.Y(-3.2) + 2, 'V = (4/3) · π · r³', { corpo: 13, ancora: 'inizio' }));
  registra('mat-ap-sfera', finale(p, 'mat.in.sferaDid'));
}

// ---------------------------------------------------------------------------
// 338. Il valor medio: x² su [0; 3] ha media 3, raggiunta in c = √3
// ---------------------------------------------------------------------------

export const MEDIA = { f: [1, 0, 0] as Polinomio, a: 0, b: 3 };
{
  const { f, a, b } = MEDIA;
  const F = funzione(f);
  const { m, c: [c] } = valoreMedio(f, a, b);
  const p = piano(440, 300, { xmin: -0.3, xmax: 3.6, ymin: -0.8, ymax: 10, passoY: 2, numeriX: [1, 2, 3], numeriY: [2, 4, 6, 8], griglia: false });
  regione(p, F, a, b, 'pieno');
  p.grezza({ t: 'poly', punti: [p.P(a, 0), p.P(b, 0), p.P(b, m), p.P(a, m)], chiusa: true, bordo: 'rosso', spessore: 1.8, tratteggio: true });
  p.curva(F, { tinta: 'blu', spessore: 2.6 });
  p.punto(c, m, { tinta: 'rosso' });
  p.grezza(scritta(p.X(c), p.Y(0) + 16, '√3', { corpo: 11, peso: 'normale', tinta: 'rosso' }));
  p.grezza(scritta(p.X(b) + 8, p.Y(m), `m = ${m}`, { tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(2.45), p.Y(1.5), String(integralePolinomio(f, a, b)), { tinta: 'blu', corpo: 15 }));
  p.grezza(scritta(p.X(2.3), p.Y(8.6), 'y = x²', { tinta: 'blu', corpo: 13, ancora: 'fine' }));
  registra('mat-ap-media', finale(p, 'mat.in.mediaDid'));
}

// ---------------------------------------------------------------------------
// 339. Dalla velocità allo spazio: v = 10t, in 3 s il sasso cade di 45 m
// ---------------------------------------------------------------------------

// Il margine destro è dato a mano, 4 px più largo di quello di piano: con il suo, il nome
// dell'asse arrivava a 2 px dal bordo e, per un arrotondamento, finiva sopra la freccia.
export const MOTO = { v: [10, 0] as Polinomio, T: 3 };
{
  const { v, T } = MOTO;
  const V = funzione(v);
  const p = piano(440, 300, { xmin: -0.2, xmax: 3.6, ymin: -3, ymax: 38, passoY: 10, numeriX: [1, 2, 3], numeriY: [10, 20, 30], nomeX: 't (s)', nomeY: 'v (m/s)', griglia: false, margine: { dx: 58 } });
  regione(p, V, 0, T, 'pieno');
  p.segmento(T, 0, T, V(T), { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.curva(V, { tinta: 'blu', spessore: 2.6, da: 0, a: 3.5, retta: true });
  p.grezza(scritta(p.X(2.1), p.Y(7), `s = ${integralePolinomio(v, 0, T)} m`, { tinta: 'rosso', corpo: 14 }));
  p.grezza(scritta(p.X(2.35), p.Y(31), 'v = 10t', { tinta: 'blu', corpo: 13, ancora: 'fine' }));
  registra('mat-ap-moto', finale(p, 'mat.in.motoDid'));
}

// ---------------------------------------------------------------------------
// 340. Il lavoro di una forza variabile: una molla, F = 3x (N, cm), fino a 20 cm
// ---------------------------------------------------------------------------

export const LAVORO = { k: 3, x: 20 };
{
  const { k, x } = LAVORO;
  const p = piano(440, 300, { xmin: -1, xmax: 23.5, ymin: -5, ymax: 70, passoX: 5, passoY: 20, numeriX: [5, 10, 15, 20], numeriY: [20, 40, 60], nomeX: 'x (cm)', nomeY: 'F (N)', griglia: false });
  regione(p, (t) => k * t, 0, x, 'pieno');
  p.segmento(x, 0, x, k * x, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.curva((t) => k * t, { tinta: 'blu', spessore: 2.6, da: 0, a: 22.5, retta: true });
  p.grezza(scritta(p.X(14), p.Y(13), 'W = 6 J', { tinta: 'rosso', corpo: 14 }));
  p.grezza(scritta(p.X(14), p.Y(55), 'F = 3x', { tinta: 'blu', corpo: 13, ancora: 'fine' }));
  registra('mat-ap-lavoro', finale(p, 'mat.in.lavoroDid'));
}

// ---------------------------------------------------------------------------
// 341. La lunghezza di un arco: y = (2/3) · x^(3/2) fra 0 e 3, lunga 14/3
// ---------------------------------------------------------------------------

export const ARCO = { a: 0, b: 3, n: 3 };
{
  const { a, b, n } = ARCO;
  const f = (x: number): number => (2 / 3) * Math.max(0, x) ** 1.5;
  const h = (b - a) / n;
  const p = piano(440, 300, { xmin: -0.2, xmax: 3.4, ymin: -0.4, ymax: 4.2, numeriX: [1, 2, 3], numeriY: [1, 2, 3, 4], griglia: false, scalaUguale: true });
  p.curva(f, { tinta: 'blu', spessore: 2.6, da: 0, a: 3.3 });
  for (let k = 0; k < n; k++) p.segmento(a + k * h, f(a + k * h), a + (k + 1) * h, f(a + (k + 1) * h), { tinta: 'rosso', spessore: 1.8, tratteggio: true });
  for (let k = 0; k <= n; k++) p.punto(a + k * h, f(a + k * h), { tinta: 'rosso', r: 3.8 });
  p.grezza(scritta(p.X(0) + 6, p.Y(3.85), '', { chiave: 'mat.in.arcoL', tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0) + 6, p.Y(3.35) - 1, '', { chiave: 'mat.in.spezzata', tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-ap-arco', finale(p, 'mat.in.arcoDid'));
}

// ---------------------------------------------------------------------------
// 342. Dalla portata al volume: Q(t) = 12 − t²/3 litri al minuto per 6 minuti
// ---------------------------------------------------------------------------

export const FLUSSO = { Q: [-1 / 3, 0, 12] as Polinomio, T: 6 };
{
  const { Q, T } = FLUSSO;
  const F = funzione(Q);
  const p = piano(440, 300, { xmin: -0.3, xmax: 6.6, ymin: -1.2, ymax: 14, passoY: 4, numeriX: [1, 2, 3, 4, 5, 6], numeriY: [4, 8, 12], nomeX: 't (min)', nomeY: 'Q (L/min)', griglia: false, margine: { dx: 72 } });
  regione(p, F, 0, T, 'pieno');
  p.curva(F, { tinta: 'blu', spessore: 2.6, da: 0, a: T });
  p.grezza(scritta(p.X(2.2), p.Y(4.5), `V = ${integralePolinomio(Q, 0, T)} L`, { tinta: 'rosso', corpo: 14 }));
  p.grezza(scritta(p.X(1.6), p.Y(13.2), 'Q = 12 − t²/3', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-ap-flusso', finale(p, 'mat.in.flussoDid'));
}

// ---------------------------------------------------------------------------
// 343. Verifica: l'area fra y = 2x e y = x² è 4/3
// ---------------------------------------------------------------------------

export const VERIFICA_AP = { sopra: [2, 0] as Polinomio, sotto: [1, 0, 0] as Polinomio };
{
  const { sopra, sotto } = VERIFICA_AP;
  const S = funzione(sopra);
  const T = funzione(sotto);
  const p = piano(440, 300, { xmin: -0.6, xmax: 2.7, ymin: -0.6, ymax: 5.4, numeriX: [1, 2], numeriY: [1, 2, 3, 4], griglia: false });
  regione(p, S, 0, 2, 'pieno', T);
  p.retta(2, 0, { tinta: 'verde', spessore: 2.4 });
  p.curva(T, { tinta: 'blu', spessore: 2.6 });
  p.punto(0, 0, { tinta: 'rosso' });
  p.punto(2, 4, { tinta: 'rosso' });
  p.grezza(scritta(p.X(1.0) - 2, p.Y(1.42), '4/3', { tinta: 'rosso', corpo: 14 }));
  p.grezza(scritta(p.X(0.85), p.Y(4.6), 'y = 2x', { tinta: 'verde', corpo: 13, ancora: 'fine' }));
  p.grezza(scritta(p.X(2.25), p.Y(2.3), 'y = x²', { tinta: 'blu', corpo: 13, ancora: 'inizio' }));
  registra('mat-ap-verifica', finale(p, 'mat.in.verificaApDid'));
}

// Esportati per i controlli: le stesse somme che la lezione cita.
export const SOMME_LEZIONE = { trapezi: trapezi((x) => 1 / (1 + x * x), 0, 1, 4), spezzata: lunghezzaSpezzata((x) => (2 / 3) * x ** 1.5, 0, 3, 3) };
