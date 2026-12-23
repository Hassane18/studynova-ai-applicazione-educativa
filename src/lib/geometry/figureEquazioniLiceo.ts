// Le figure del capitolo «altre equazioni e sistemi» (liceo, primo anno):
// equazioni fratte e irrazionali, equazioni di grado superiore, sistemi
// lineari e sistemi di disequazioni.
//
// Ogni numero viene dagli attrezzi (funzioni.ts, secondoGrado.ts): la
// candidata scartata di un'equazione fratta è quella che annulla un
// denominatore, la soluzione estranea di un'equazione irrazionale è quella
// che non soddisfa l'equazione di partenza, il punto d'incontro di due rette
// è la soluzione del sistema. I test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { numero, piano, type Piano } from './piano';
import { retta } from './numeri';
import { risolviDisequazione, soluzioni, type Intervallo } from './secondoGrado';
import { filtraCondizioni, intersezione, risolviBiquadratica, risolviIrrazionale, sistema2, valorePolinomio, type Funzione } from './funzioni';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso, ancora: op.ancora ?? 'mezzo' };
}

// Una crocetta: due tratti incrociati attorno a un punto.
function croce(x: number, y: number, r: number, tinta: Tinta): Prim[] {
  return [
    { t: 'linea', da: P(d1(x - r), d1(y - r)), a: P(d1(x + r), d1(y + r)), tinta, spessore: 2.4 },
    { t: 'linea', da: P(d1(x - r), d1(y + r)), a: P(d1(x + r), d1(y - r)), tinta, spessore: 2.4 },
  ];
}

// Il numero di uno zero sotto l'asse x, dal lato in cui la curva sta sopra
// l'asse (lì, sotto l'asse, non passa niente).
export function numeroZero(p: Piano, f: Funzione, r: number): Prim {
  const e = 1e-3;
  const sinistra = f(r - e) > 0;
  return { t: 'testo', p: P(d1(p.X(r) + (sinistra ? -3 : 3)), d1(p.Y(0) + 16)), testo: numero(r), corpo: 11, ancora: sinistra ? 'fine' : 'inizio' };
}

// I numeri delle lezioni, scritti una volta sola.
export const FRATTA = {
  // x/(x − 2) − 1/x = 2/(x(x − 2)): con il m.c.d. x(x − 2) diventa x² − x = 0.
  trinomio: { a: 1, b: -1, c: 0 },
  esclusi: [0, 2],
};
export const IRRAZIONALE = { a: 1, b: 2, c: 1, d: 0 }; // √(x + 2) = x
export const BIQUADRATICA = { a: 1, b: -5, c: 4 }; // x⁴ − 5x² + 4 = 0
export const SISTEMI: { righe: [number, number, number][]; scritte: string[]; chiave: string }[] = [
  { righe: [[1, 1, 5], [1, -1, 1]], scritte: ['x + y = 5', 'x − y = 1'], chiave: 'mat.eq.una' },
  { righe: [[1, 1, 5], [1, 1, 2]], scritte: ['x + y = 5', 'x + y = 2'], chiave: 'mat.eq.nessuna' },
  { righe: [[1, 1, 5], [2, 2, 10]], scritte: ['x + y = 5', '2x + 2y = 10'], chiave: 'mat.eq.infinite' },
];
// x² − 4 < 0 e x − 1 ≥ 0.
export const SISTEMA_DISEQUAZIONI: { insieme: Intervallo[]; scritta: string }[] = [
  { insieme: risolviDisequazione({ a: 1, b: 0, c: -4 }, '<'), scritta: 'x² − 4 < 0' },
  { insieme: [{ da: 1, a: Infinity, daIncluso: true, aIncluso: false }], scritta: 'x − 1 ≥ 0' },
];
export const RETTE_ESERCIZIO: [number, number][] = [[-1, 4], [2, -2]]; // y = −x + 4 e y = 2x − 2

// ---------------------------------------------------------------------------
// 113. Equazioni fratte: le condizioni di esistenza scartano una candidata
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const righe = [70, 170];
  const rette = righe.map((y) => retta({ x0: 40, x1: 380, y, da: -2, a: 3 }));
  for (const r of rette) prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  prims.push(scritta(24, righe[0] - 34, '', { chiave: 'mat.eq.ceFratta', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'inizio' }));
  // A destra del filo tratteggiato che scende dallo 0, per non toccarlo.
  prims.push(scritta(196, righe[1] - 34, '', { chiave: 'mat.eq.candidate', corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  // Prima riga: i numeri esclusi, con una crocetta rossa.
  for (const e of FRATTA.esclusi) prims.push(...croce(rette[0].X(e), righe[0], 7, 'rosso'));
  // Seconda riga: le candidate, accettate o scartate.
  const { accettate, scartate } = filtraCondizioni(soluzioni(FRATTA.trinomio), FRATTA.esclusi);
  for (const x of scartate) {
    // Il filo che lega la candidata scartata al suo divieto, sopra.
    // Comincia sotto il numero della prima retta, per non barrarlo.
    prims.push({ t: 'linea', da: P(d1(rette[0].X(x)), righe[0] + 32), a: P(d1(rette[1].X(x)), righe[1] - 9), tinta: 'rosso', spessore: 1.4, tratteggio: true });
    prims.push({ t: 'cerchio', c: P(d1(rette[1].X(x)), righe[1]), r: 5, riempi: 'chiaro', bordo: 'rosso', spessore: 2 });
    prims.push(...croce(rette[1].X(x), righe[1], 7, 'rosso'));
    prims.push(scritta(rette[1].X(x), righe[1] + 42, '', { chiave: 'mat.eq.scartata', corpo: 12, peso: 'forte', tinta: 'rosso' }));
  }
  for (const x of accettate) {
    prims.push({ t: 'cerchio', c: P(d1(rette[1].X(x)), righe[1]), r: 5.5, riempi: 'verde', bordo: 'verde', spessore: 2 });
    prims.push(scritta(rette[1].X(x), righe[1] + 42, '', { chiave: 'mat.eq.accettata', corpo: 12, peso: 'forte', tinta: 'verde' }));
  }
  registra('mat-eq-fratte', fig(420, 230, prims, 'mat.eq.fratteDid'));
}

// ---------------------------------------------------------------------------
// 114. Equazioni irrazionali: elevando al quadrato nasce una soluzione estranea
// ---------------------------------------------------------------------------

{
  const { a, b, c, d } = IRRAZIONALE;
  const o = { xmin: -3, xmax: 4, ymin: -3.5, ymax: 4 };
  // Niente « −2 » sull'asse x: da lì parte la curva.
  const p = piano(380, 350, { ...o, numeriX: [-1, 1, 2, 3], numeriY: [-2, 2, 3] });
  const radice: Funzione = (x) => (a * x + b >= 0 ? Math.sqrt(a * x + b) : NaN);
  // Il ramo «−√» che l'elevamento al quadrato aggiunge di nascosto.
  p.curva((x) => -radice(x), { tinta: 'grigio', spessore: 2, tratteggio: true, da: -b / a, campioni: 100 });
  p.curva(radice, { tinta: 'blu', spessore: 2.6, da: -b / a, campioni: 100 });
  p.retta(c, d, { tinta: 'verde', spessore: 2.2 });
  const { accettate, estranee } = risolviIrrazionale(a, b, c, d);
  for (const x of estranee) p.punto(x, c * x + d, { tinta: 'rosso', vuoto: true, r: 5.5 });
  for (const x of accettate) p.punto(x, c * x + d, { tinta: 'verde', r: 5.5 });
  // La scritta dell'estranea sta in basso, sotto il ramo tratteggiato, dove
  // non passa niente; una freccia la collega al suo punto.
  for (const x of estranee) {
    p.grezza(scritta(p.X(0.1), p.Y(-2.5), '', { chiave: 'mat.eq.estranea', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'inizio' }));
    p.freccia(0.9, -2.15, x + 0.12, c * x + d - 0.14, { tinta: 'rosso', spessore: 1.4 });
  }
  for (const x of accettate) p.grezza(scritta(p.X(x) + 10, p.Y(c * x + d) + 10, '', { chiave: 'mat.eq.soluzione', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-2.9), p.Y(2.4), 'y = √(x + 2)', { corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.2), p.Y(3.6), 'y = x', { corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(1.9), p.Y(-3.15), 'y = −√(x + 2)', { corpo: 12, peso: 'forte', tinta: 'grigio', ancora: 'inizio' }));
  registra('mat-eq-irrazionali', p.fine({ chiave: 'mat.eq.irrazionaliDid' }));
}

// ---------------------------------------------------------------------------
// 115. Equazioni di grado superiore: la biquadratica ha quattro soluzioni
// ---------------------------------------------------------------------------

{
  const { a, b, c } = BIQUADRATICA;
  const f: Funzione = (x) => valorePolinomio([a, 0, b, 0, c], x);
  const o = { xmin: -3, xmax: 3, ymin: -3, ymax: 6 };
  const p = piano(380, 330, { ...o, numeriX: false, numeriY: [-2, 2, 6] });
  p.curva(f, { tinta: 'blu', spessore: 2.6, campioni: 160 });
  const { x } = risolviBiquadratica(a, b, c);
  for (const r of x) p.punto(r, 0, { tinta: 'rosso', r: 5 });
  p.grezza(...x.map((r) => numeroZero(p, f, r)));
  p.grezza(scritta(p.X(0.25), p.Y(5.3), 'y = x⁴ − 5x² + 4', { corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  registra('mat-eq-grado-superiore', p.fine({ chiave: 'mat.eq.gradoSuperioreDid' }));
}

// ---------------------------------------------------------------------------
// 116. Sistemi lineari: una, nessuna o infinite soluzioni
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const o = { xmin: -1, xmax: 6, ymin: -1, ymax: 6 };
  SISTEMI.forEach((s, i) => {
    const x = i * 160;
    const p = piano(480, 270, { ...o, griglia: false, numeriX: false, numeriY: false, margine: { sx: x + 26, dx: 480 - x - 140, su: 40, giu: 64 } });
    const [[a1, b1, c1], [a2, b2, c2]] = s.righe;
    // a·x + b·y = c, cioè y = (c − a·x) / b.
    p.retta(-a1 / b1, c1 / b1, { tinta: 'blu', spessore: 3.4 });
    p.retta(-a2 / b2, c2 / b2, { tinta: 'rosso', spessore: 2, tratteggio: s.chiave === 'mat.eq.infinite' });
    const sol = sistema2(a1, b1, c1, a2, b2, c2);
    if (sol.tipo === 'una') {
      p.punto(sol.x, sol.y, { tinta: 'base', r: 5 });
      p.grezza(scritta(p.X(sol.x) + 10, p.Y(sol.y) - 4, `(${numero(sol.x)}; ${numero(sol.y)})`, { corpo: 12, peso: 'forte', ancora: 'inizio' }));
    }
    prims.push(...p.prims);
    prims.push(scritta(x + 80, 16, '', { chiave: s.chiave, corpo: 11, peso: 'forte', tinta: 'viola' }));
    prims.push(scritta(x + 80, 228, s.scritte[0], { corpo: 12, peso: 'forte', tinta: 'blu' }));
    prims.push(scritta(x + 80, 250, s.scritte[1], { corpo: 12, peso: 'forte', tinta: 'rosso' }));
  });
  registra('mat-sis-lineari', fig(480, 270, prims, 'mat.eq.sistemiDid'));
}

// ---------------------------------------------------------------------------
// 117. Sistemi di disequazioni: si tengono i numeri che valgono per tutte
// ---------------------------------------------------------------------------

// Un insieme disegnato su una retta dei numeri: tratti verdi, pallini pieni
// per gli estremi compresi e vuoti per quelli esclusi, frecce verso l'infinito.
function insiemeSullaRetta(r: ReturnType<typeof retta>, insieme: Intervallo[], tinta: Tinta): Prim[] {
  const out: Prim[] = [];
  const y = r.y;
  for (const q of insieme) {
    const da = Number.isFinite(q.da) ? q.da : r.da;
    const a = Number.isFinite(q.a) ? q.a : r.a;
    const x0 = r.X(da) - (Number.isFinite(q.da) ? 0 : 12);
    const x1 = r.X(a) + (Number.isFinite(q.a) ? 0 : 12);
    out.push({ t: 'linea', da: P(d1(x0), y), a: P(d1(x1), y), tinta, spessore: 5 });
    if (!Number.isFinite(q.da)) out.push({ t: 'freccia', da: P(d1(x0 + 12), y), a: P(d1(x0 - 4), y), tinta, spessore: 3 });
    if (!Number.isFinite(q.a)) out.push({ t: 'freccia', da: P(d1(x1 - 12), y), a: P(d1(x1 + 4), y), tinta, spessore: 3 });
    if (Number.isFinite(q.da)) out.push(...r.punto(q.da, { tinta, piena: q.daIncluso }));
    if (Number.isFinite(q.a)) out.push(...r.punto(q.a, { tinta, piena: q.aIncluso }));
  }
  return out;
}

{
  const prims: Prim[] = [];
  const righe = [56, 136, 226];
  const rette = righe.map((y) => retta({ x0: 40, x1: 380, y, da: -3, a: 4 }));
  const tutte = intersezione(...SISTEMA_DISEQUAZIONI.map((q) => q.insieme));
  // Le linee tratteggiate degli estremi della soluzione, dietro a tutto.
  const estremi = tutte.flatMap((q) => [q.da, q.a]).filter(Number.isFinite);
  // Fra una retta e la successiva, saltando i numeri sotto le tacche.
  for (const v of estremi) {
    for (let i = 0; i < 2; i++) prims.push({ t: 'linea', da: P(d1(rette[i].X(v)), righe[i] + 32), a: P(d1(rette[i + 1].X(v)), righe[i + 1] - 9), tinta: 'grigio', spessore: 1.2, tratteggio: true });
  }
  for (const r of rette) prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  SISTEMA_DISEQUAZIONI.forEach((q, i) => {
    prims.push(...insiemeSullaRetta(rette[i], q.insieme, 'blu'));
    prims.push(scritta(24, righe[i] - 30, q.scritta, { corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  });
  prims.push(...insiemeSullaRetta(rette[2], tutte, 'verde'));
  prims.push(scritta(24, righe[2] - 30, '', { chiave: 'mat.eq.sistema', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'inizio' }));
  // Una riga che separa le due disequazioni dal risultato.
  prims.push({ t: 'linea', da: P(20, 178), a: P(400, 178), tinta: 'tenue', spessore: 1 });
  registra('mat-sis-disequazioni', fig(420, 266, prims, 'mat.eq.sisDisDid'));
}

// ---------------------------------------------------------------------------
// Le figure degli esercizi
// ---------------------------------------------------------------------------

// Due rette da leggere: il punto d'incontro è la soluzione del sistema.
{
  const o = { xmin: -1, xmax: 5, ymin: -3, ymax: 5 };
  // Niente « −2 » sull'asse y: lì passa la retta rossa.
  const p = piano(320, 320, { ...o, numeriY: [2, 4] });
  const [[m1, q1], [m2, q2]] = RETTE_ESERCIZIO;
  p.retta(m1, q1, { tinta: 'blu', spessore: 2.6 });
  p.retta(m2, q2, { tinta: 'rosso', spessore: 2.6 });
  registra('es-mat-sis-rette', p.fine());
}
