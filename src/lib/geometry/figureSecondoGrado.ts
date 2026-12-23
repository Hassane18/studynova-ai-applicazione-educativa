// Le figure del secondo grado (liceo, primo anno): equazioni, parabole,
// disequazioni e tabella dei segni.
//
// Ogni numero viene da secondoGrado.ts: le soluzioni segnate sull'asse x sono
// quelle calcolate, il vertice è −b/(2a), il verde e il rosso delle
// disequazioni seguono il segno vero del trinomio. Le parabole non sono
// spezzate in tanti segmenti: un arco di parabola È una curva di Bézier
// quadratica, con il punto di controllo dove si incontrano le due tangenti
// agli estremi. Così la curva è esatta e il disegno pesa poco.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { numero, piano, type OpzPiano, type Piano } from './piano';
import { retta } from './numeri';
import {
  discriminante,
  risolviDisequazione,
  soluzioni,
  tabellaSegni,
  valore,
  vertice,
  type Fattore,
  type Intervallo,
  type Trinomio,
} from './secondoGrado';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// I trinomi delle lezioni, scritti una volta sola: le figure li disegnano e i
// test controllano che lezioni e figure parlino degli stessi numeri.
export const ESEMPI = {
  equazione: { a: 1, b: -5, c: 6 },
  pura: { a: 1, b: 0, c: -4 },
  spuria: { a: 1, b: -3, c: 0 },
  formula: { a: 1, b: -2, c: -3 },
  dueSoluzioni: { a: 1, b: -4, c: 3 },
  unaSoluzione: { a: 1, b: -4, c: 4 },
  nessunaSoluzione: { a: 1, b: -4, c: 5 },
  parabola: { a: 1, b: -4, c: 3 },
  palla: { a: -5, b: 20, c: 0 },
  disequazione: { a: 1, b: -5, c: 6 },
  segnoPiu: { a: 1, b: -2, c: -3 },
  segnoMeno: { a: -1, b: 2, c: 3 },
  deltaZero: { a: 1, b: -4, c: 4 },
  deltaNegativo: { a: 1, b: -2, c: 3 },
  profitto: { a: -1, b: 10, c: -16 },
  esRadici: { a: 1, b: -1, c: -6 },
  esNessuna: { a: 1, b: 2, c: 3 },
  esSegno: { a: -1, b: 0, c: 4 },
} as const satisfies Record<string, Trinomio>;

// I due fattori della tabella dei segni: (x + 3)(x − 1).
export const FATTORI_TABELLA: Fattore[] = [
  { m: 1, q: 3, nome: 'x + 3' },
  { m: 1, q: -1, nome: 'x − 1' },
];

// ---------------------------------------------------------------------------
// Attrezzi
// ---------------------------------------------------------------------------

// Un arco della parabola y = ax² + bx + c fra x0 e x1, fatto di curve di
// Bézier quadratiche esatte: in ogni pezzo il punto di controllo sta a metà
// fra i due estremi, all'altezza della tangente nel primo. La trasformazione
// da coordinate a punti è affine, e una curva di Bézier resta la stessa curva
// sotto una trasformazione affine. I pezzi sono abbastanza corti che il punto
// di controllo stia a meno di 1,5 punti dalla curva (la distanza è
// |a| · h² / 4 unità, con h la larghezza del pezzo): così anche chi misura il
// disegno dai punti di controllo lo trova dentro il riquadro.
export function arco(p: Piano, t: Trinomio, x0: number, x1: number, op: { tinta?: Tinta; spessore?: number; tratteggio?: boolean } = {}): Prim {
  const unitaY = Math.abs(p.Y(1) - p.Y(0));
  const hMax = Math.sqrt(6 / (Math.abs(t.a) * unitaY));
  const n = Math.max(1, Math.ceil((x1 - x0) / hMax - 1e-9));
  let d = `M${d1(p.X(x0))} ${d1(p.Y(valore(t, x0)))}`;
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n;
    const b = x0 + ((x1 - x0) * (i + 1)) / n;
    const xc = (a + b) / 2;
    const yc = valore(t, a) + (2 * t.a * a + t.b) * (xc - a);
    d += `Q${d1(p.X(xc))} ${d1(p.Y(yc))} ${d1(p.X(b))} ${d1(p.Y(valore(t, b)))}`;
  }
  return { t: 'path', d, bordo: op.tinta ?? 'blu', spessore: op.spessore ?? 2.6, tratteggio: op.tratteggio };
}

// Il tratto di x in cui la parabola sta dentro la finestra [ymin; ymax], dentro
// [xmin; xmax]: fuori finestra la curva non si disegna.
export function trattoVisibile(t: Trinomio, o: { xmin: number; xmax: number; ymin: number; ymax: number }): [number, number] {
  // Per a > 0 la parabola esce dall'alto, per a < 0 dal basso.
  const bordo = t.a > 0 ? o.ymax : o.ymin;
  const r = soluzioni({ a: t.a, b: t.b, c: t.c - bordo });
  let lo = o.xmin;
  let hi = o.xmax;
  if (r.length === 2) {
    lo = Math.max(lo, r[0]);
    hi = Math.min(hi, r[1]);
  }
  return [lo, hi];
}

// La parabola intera dentro la finestra, divisa in archi nei punti « tagli »
// (di solito le soluzioni), con una tinta per arco scelta in base al segno.
function parabola(p: Piano, t: Trinomio, o: { xmin: number; xmax: number; ymin: number; ymax: number }, op: { tagli?: number[]; tinta?: (segnoMedio: number) => Tinta; spessore?: number } = {}): Prim[] {
  const [lo, hi] = trattoVisibile(t, o);
  const punti = [lo, ...(op.tagli ?? []).filter((v) => v > lo && v < hi), hi].sort((a, b) => a - b);
  const out: Prim[] = [];
  for (let i = 0; i + 1 < punti.length; i++) {
    const medio = valore(t, (punti[i] + punti[i + 1]) / 2);
    out.push(arco(p, t, punti[i], punti[i + 1], { tinta: op.tinta ? op.tinta(medio) : 'blu', spessore: op.spessore }));
  }
  return out;
}

const verdeRosso = (s: number): Tinta => (s > 0 ? 'verde' : 'rosso');

// Un piano dentro una parte del riquadro: per mettere due o tre grafici uno
// accanto all'altro nella stessa figura, ognuno con i suoi assi.
function pannello(wTot: number, h: number, x: number, larghezza: number, op: OpzPiano): Piano {
  return piano(wTot, h, { ...op, margine: { su: 30, giu: 26, ...(op.margine ?? {}), sx: x + 26, dx: wTot - x - larghezza + 20 } });
}

// Una scritta centrata.
function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso, ancora: op.ancora ?? 'mezzo' };
}

// I numeri delle soluzioni sotto l'asse x, dal lato dove la curva non passa.
// Sotto l'asse una parabola con a > 0 sta fra le due soluzioni e una con
// a < 0 sta fuori: con a > 0 la prima soluzione si scrive a sinistra della
// sua tacca e la seconda a destra, con a < 0 al contrario. Una soluzione sola
// (Δ = 0) resta al centro. Lo zero non si scrive: lì passa l'asse y.
function numeriSoluzioni(p: Piano, t: Trinomio): Prim[] {
  const r = soluzioni(t);
  const y = d1(p.Y(0) + 16);
  return r.flatMap((v, i): Prim[] => {
    if (v === 0) return [];
    if (r.length === 1) return [{ t: 'testo', p: P(d1(p.X(v)), y), testo: numero(v), corpo: 11, ancora: 'mezzo' }];
    const sinistra = (i === 0) === (t.a > 0);
    return [{ t: 'testo', p: P(d1(p.X(v) + (sinistra ? -2 : 2)), y), testo: numero(v), corpo: 11, ancora: sinistra ? 'fine' : 'inizio' }];
  });
}

// I numeri interi della finestra sull'asse x, tranne lo zero e quelli in
// « via » (che si scrivono a parte o che coprirebbero una linea).
function interiTranne(o: { xmin: number; xmax: number }, via: number[]): number[] {
  const out: number[] = [];
  for (let x = Math.ceil(o.xmin); x <= Math.floor(o.xmax); x++) if (x !== 0 && !via.some((v) => Math.abs(v - x) < 1e-9)) out.push(x);
  return out;
}

// ---------------------------------------------------------------------------
// 98. L'equazione di secondo grado e le sue soluzioni
// ---------------------------------------------------------------------------

{
  const t = ESEMPI.equazione;
  const o = { xmin: -1, xmax: 7, ymin: -1, ymax: 7 };
  const p = piano(400, 300, { ...o, numeriY: [2, 4, 6] });
  p.grezza(...parabola(p, t, o));
  for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'rosso', r: 5 });
  // Il nome della curva a destra del ramo destro, dove non passa niente.
  p.grezza(scritta(p.X(4.4), p.Y(1.6), 'y = x² − 5x + 6', { tinta: 'blu', peso: 'forte', ancora: 'inizio' }));
  // « soluzioni » a destra di una linea, i numeri a sinistra: così la parola
  // può essere lunga quanto vuole in ogni lingua senza toccare i numeri.
  const [x1, x2] = soluzioni(t);
  // Dentro la parabola, in alto, c'è spazio libero fra i due rami.
  p.grezza(scritta(p.X(2.4), p.Y(5.5), '', { chiave: 'mat.sg.soluzioni', tinta: 'rosso', peso: 'forte', ancora: 'fine' }));
  p.grezza(scritta(p.X(2.6), p.Y(5.5), `x₁ = ${numero(x1)}, x₂ = ${numero(x2)}`, { tinta: 'rosso', peso: 'forte', ancora: 'inizio' }));
  p.freccia(2.9, 4.9, x1 + 0.05, 0.3, { tinta: 'rosso', spessore: 1.4 });
  p.freccia(3.6, 4.9, x2 + 0.02, 0.3, { tinta: 'rosso', spessore: 1.4 });
  registra('mat-sg-equazione', p.fine({ chiave: 'mat.sg.equazioneDid' }));
}

// ---------------------------------------------------------------------------
// 99. Le equazioni incomplete: pura e spuria
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const casi: [Trinomio, { xmin: number; xmax: number; ymin: number; ymax: number }, number, string, string][] = [
    [ESEMPI.pura, { xmin: -3, xmax: 3, ymin: -5, ymax: 5 }, 0, 'x² − 4 = 0', 'mat.sg.pura'],
    [ESEMPI.spuria, { xmin: -1, xmax: 4, ymin: -3, ymax: 5 }, 230, 'x² − 3x = 0', 'mat.sg.spuria'],
  ];
  for (const [t, o, x, formula, chiave] of casi) {
    const p = pannello(460, 290, x, 230, { ...o, numeriY: false, numeriX: false, margine: { su: 64 } });
    p.grezza(...parabola(p, t, o));
    for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'rosso', r: 5 });
    p.grezza(...numeriSoluzioni(p, t));
    prims.push(...p.prims);
    prims.push(scritta(x + 125, 16, '', { chiave, corpo: 12, peso: 'forte', tinta: 'viola' }));
    prims.push(scritta(x + 125, 36, formula, { corpo: 13, peso: 'forte', tinta: 'blu' }));
  }
  registra('mat-sg-incomplete', fig(460, 290, prims, 'mat.sg.incompleteDid'));
}

// ---------------------------------------------------------------------------
// 100. Il completamento del quadrato
// ---------------------------------------------------------------------------

// x² + 6x: un quadrato di lato x e due rettangoli 3 × x. Per fare un quadrato
// intero manca l'angolo 3 × 3 = 9: aggiungendolo, x² + 6x + 9 = (x + 3)².
{
  const prims: Prim[] = [];
  const X0 = 60;
  const Y0 = 44;
  const L = 130; // il lato x
  const K = 48; // il lato 3
  const quad = (x: number, y: number, w: number, h: number, riempi: Tinta | undefined, bordo: Tinta, tratteggio = false): Prim => ({
    t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore: 2, chiusa: true, tratteggio,
  });
  prims.push(quad(X0, Y0, L, L, 'pieno', 'blu'));
  prims.push(quad(X0 + L, Y0, K, L, 'pienoVerde', 'verde'));
  prims.push(quad(X0, Y0 + L, L, K, 'pienoVerde', 'verde'));
  prims.push(quad(X0 + L, Y0 + L, K, K, 'pienoRosso', 'rosso', true));
  prims.push(scritta(X0 + L / 2, Y0 + L / 2, 'x²', { corpo: 22, peso: 'forte', tinta: 'blu' }));
  prims.push(scritta(X0 + L + K / 2, Y0 + L / 2, '3x', { corpo: 15, peso: 'forte', tinta: 'verde' }));
  prims.push(scritta(X0 + L / 2, Y0 + L + K / 2, '3x', { corpo: 15, peso: 'forte', tinta: 'verde' }));
  prims.push(scritta(X0 + L + K / 2, Y0 + L + K / 2, '9', { corpo: 16, peso: 'forte', tinta: 'rosso' }));
  // I lati, fuori dal quadrato: x e 3 sopra, x e 3 a sinistra.
  prims.push(scritta(X0 + L / 2, Y0 - 14, 'x', { corpo: 14, peso: 'forte' }));
  prims.push(scritta(X0 + L + K / 2, Y0 - 14, '3', { corpo: 14, peso: 'forte' }));
  prims.push(scritta(X0 - 14, Y0 + L / 2, 'x', { corpo: 14, peso: 'forte' }));
  prims.push(scritta(X0 - 14, Y0 + L + K / 2, '3', { corpo: 14, peso: 'forte' }));
  // A destra, le uguaglianze: il quadrato grande ha lato x + 3.
  const xs = X0 + L + K + 34;
  prims.push(scritta(xs, 84, 'x² + 6x', { corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(xs, 116, '+ 9', { corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(xs, 160, '= (x + 3)²', { corpo: 15, peso: 'forte', ancora: 'inizio' }));
  registra('mat-sg-completamento', fig(420, 240, prims, 'mat.sg.completamentoDid'));
}

// ---------------------------------------------------------------------------
// 101. La formula risolutiva, vista sul grafico
// ---------------------------------------------------------------------------

// x² − 2x − 3: le soluzioni −1 e 3 stanno alla stessa distanza da −b/(2a) = 1.
// La formula dice proprio questo: centro −b/(2a), distanza √Δ/(2a).
{
  const t = ESEMPI.formula;
  const o = { xmin: -3, xmax: 5, ymin: -5, ymax: 6 };
  // Niente « 1 » sotto l'asse (ci passa la linea tratteggiata e lo dice già
  // −b/(2a) = 1) e niente « −2 » sull'asse y (ci passa la parabola).
  const p = piano(380, 320, { ...o, numeriY: [-4, 4], numeriX: interiTranne(o, [...soluzioni(t), vertice(t).x]) });
  const v = vertice(t);
  const [x1, x2] = soluzioni(t);
  const meta = Math.sqrt(discriminante(t)) / (2 * t.a);
  p.segmento(v.x, o.ymin, v.x, o.ymax, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  p.grezza(...parabola(p, t, o));
  for (const r of [x1, x2]) p.punto(r, 0, { tinta: 'rosso', r: 5 });
  p.grezza(...numeriSoluzioni(p, t));
  // Le due distanze uguali, sopra l'asse.
  const yq = 2.2;
  p.freccia(v.x, yq, x1, yq, { tinta: 'verde', spessore: 1.6 });
  p.freccia(v.x, yq, x2, yq, { tinta: 'verde', spessore: 1.6 });
  p.grezza(scritta(p.X(v.x) + 6, p.Y(yq) - 14, `√Δ/(2a) = ${numero(meta)}`, { corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(v.x) + 8, p.Y(-4.4), `−b/(2a) = ${numero(v.x)}`, { corpo: 12, peso: 'forte', tinta: 'viola', ancora: 'inizio' }));
  // Sotto l'asse, a destra della soluzione 3, la parabola non passa: è sopra.
  p.grezza(scritta(p.X(3.1), p.Y(-2.5), 'y = x² − 2x − 3', { corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sg-formula', p.fine({ chiave: 'mat.sg.formulaDid' }));
}

// ---------------------------------------------------------------------------
// 102. Il discriminante: due, una o nessuna soluzione
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const o = { xmin: -0.5, xmax: 4.5, ymin: -2, ymax: 4 };
  const casi: [Trinomio, string, string][] = [
    [ESEMPI.dueSoluzioni, 'Δ > 0', 'mat.sg.due'],
    [ESEMPI.unaSoluzione, 'Δ = 0', 'mat.sg.una'],
    [ESEMPI.nessunaSoluzione, 'Δ < 0', 'mat.sg.nessuna'],
  ];
  casi.forEach(([t, delta, chiave], i) => {
    const x = i * 160;
    const p = pannello(480, 250, x, 160, { ...o, numeriY: false, numeriX: false, griglia: false, margine: { su: 48, giu: 52 } });
    p.grezza(...parabola(p, t, o));
    for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'rosso', r: 5 });
    p.grezza(...numeriSoluzioni(p, t));
    prims.push(...p.prims);
    prims.push(scritta(x + 84, 18, delta, { corpo: 15, peso: 'forte', tinta: 'viola' }));
    prims.push(scritta(x + 84, 236, '', { chiave, corpo: 10.5, peso: 'forte', tinta: soluzioni(t).length ? 'rosso' : 'tenue' }));
  });
  registra('mat-sg-discriminante', fig(480, 250, prims, 'mat.sg.discriminanteDid'));
}

// ---------------------------------------------------------------------------
// 103. Somma e prodotto: le coppie di numeri
// ---------------------------------------------------------------------------

// x² − 7x + 12: le soluzioni hanno prodotto 12 e somma 7. Si provano le
// coppie con prodotto 12, e quella con somma 7 è la risposta: 3 e 4.
export const COPPIE: [number, number][] = [[1, 12], [2, 6], [3, 4]];
export const TRINOMIO_COPPIE: Trinomio = { a: 1, b: -7, c: 12 };
{
  const prims: Prim[] = [];
  const x0 = 40;
  const col = [0, 120, 220, 320];
  const y0 = 46;
  const riga = 34;
  const { b, c } = TRINOMIO_COPPIE;
  const giusta = COPPIE.findIndex(([u, w]) => u + w === -b && u * w === c);
  // La riga giusta, colorata, prima delle scritte.
  prims.push({ t: 'poly', punti: [P(x0, y0 + riga * (giusta + 1)), P(x0 + col[3], y0 + riga * (giusta + 1)), P(x0 + col[3], y0 + riga * (giusta + 2)), P(x0, y0 + riga * (giusta + 2))], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6, chiusa: true });
  const intestazioni: [number, string][] = [[0, 'mat.sg.coppia'], [1, 'mat.sg.prodotto'], [2, 'mat.sg.somma']];
  for (const [k, chiave] of intestazioni) prims.push(scritta(x0 + (col[k] + col[k + 1]) / 2, y0 + riga / 2, '', { chiave, corpo: 12, peso: 'forte' }));
  COPPIE.forEach(([u, w], i) => {
    const y = y0 + riga * (i + 1) + riga / 2;
    const tinta: Tinta | undefined = i === giusta ? 'verde' : undefined;
    prims.push(scritta(x0 + (col[0] + col[1]) / 2, y, `(${u}; ${w})`, { corpo: 13, tinta, peso: i === giusta ? 'forte' : 'normale' }));
    prims.push(scritta(x0 + (col[1] + col[2]) / 2, y, `${u} · ${w} = ${u * w}`, { corpo: 13, tinta, peso: i === giusta ? 'forte' : 'normale' }));
    prims.push(scritta(x0 + (col[2] + col[3]) / 2, y, `${u} + ${w} = ${u + w}`, { corpo: 13, tinta, peso: i === giusta ? 'forte' : 'normale' }));
  });
  // Le righe della tabella.
  for (let i = 0; i <= COPPIE.length + 1; i++) prims.push({ t: 'linea', da: P(x0, y0 + riga * i), a: P(x0 + col[3], y0 + riga * i), tinta: 'base', spessore: i === 1 ? 1.6 : 1 });
  for (const k of [0, 1, 2, 3]) prims.push({ t: 'linea', da: P(x0 + col[k], y0), a: P(x0 + col[k], y0 + riga * (COPPIE.length + 1)), tinta: 'base', spessore: 1 });
  prims.push(scritta(x0 + col[3] / 2, 20, 'x² − 7x + 12 = 0', { corpo: 15, peso: 'forte', tinta: 'blu' }));
  const [u, w] = COPPIE[giusta];
  prims.push(scritta(x0 + col[3] / 2, y0 + riga * (COPPIE.length + 1) + 28, `x² − 7x + 12 = (x − ${u})(x − ${w})`, { corpo: 14, peso: 'forte', tinta: 'verde' }));
  registra('mat-sg-somma-prodotto', fig(400, 238, prims, 'mat.sg.sommaProdottoDid'));
}

// ---------------------------------------------------------------------------
// 104. La parabola y = ax² + bx + c
// ---------------------------------------------------------------------------

{
  const t = ESEMPI.parabola;
  const o = { xmin: -1, xmax: 5, ymin: -2, ymax: 8 };
  // Il 2 sotto l'asse lo copre la linea tratteggiata (e lo dice già x = 2),
  // il 4 sull'asse y lo attraversa la parabola.
  const p = piano(360, 340, { ...o, numeriY: [2, 6, 8], numeriX: interiTranne(o, [vertice(t).x]) });
  const v = vertice(t);
  p.segmento(v.x, o.ymin, v.x, o.ymax, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  p.grezza(...parabola(p, t, o));
  for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'rosso', r: 5 });
  p.punto(0, t.c, { tinta: 'verde', r: 5, etichetta: `(0; ${numero(t.c)})`, dove: 'destra' });
  p.punto(v.x, v.y, { tinta: 'viola', r: 5.5, etichetta: `V(${numero(v.x)}; ${numero(v.y)})`, dove: 'sottoDestra' });
  p.grezza(scritta(p.X(v.x) + 8, p.Y(7.3), '', { chiave: 'mat.sg.asse', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(v.x) + 8, p.Y(6.5), `x = ${numero(v.x)}`, { corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'inizio' }));
  registra('mat-sg-parabola', p.fine({ chiave: 'mat.sg.parabolaDid' }));
}

// ---------------------------------------------------------------------------
// 105. Un problema: la palla lanciata in alto
// ---------------------------------------------------------------------------

// h = 20t − 5t²: quando la palla è a 15 m? Due volte, a t = 1 s salendo e a
// t = 3 s scendendo: sono le soluzioni di 20t − 5t² = 15.
export const QUOTA_PALLA = 15;
{
  const t = ESEMPI.palla;
  // La finestra va oltre t = 4, così il nome dell'asse non sta sulla fine della curva.
  const o = { xmin: 0, xmax: 4.5, ymin: 0, ymax: 22 };
  // Margine destro largo: « t (s) » ci sta intero dopo la punta dell'asse.
  const p = piano(370, 300, { ...o, passoY: 5, numeriY: [5, 10, 15, 20], nomeX: 't (s)', nomeY: 'h (m)', margine: { dx: 66 } });
  p.grezza(...parabola(p, t, o));
  p.segmento(o.xmin, QUOTA_PALLA, o.xmax, QUOTA_PALLA, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  const quando = soluzioni({ a: t.a, b: t.b, c: t.c - QUOTA_PALLA });
  for (const s of quando) p.punto(s, QUOTA_PALLA, { tinta: 'rosso', r: 5, guide: true, etichetta: `t = ${numero(s)}`, dove: s < 2 ? 'sopraSinistra' : 'sopraDestra' });
  p.grezza(scritta(p.X(2), p.Y(21.2), 'h = 20t − 5t²', { corpo: 12, peso: 'forte', tinta: 'blu' }));
  registra('mat-sg-problemi', p.fine({ chiave: 'mat.sg.problemiDid' }));
}

// ---------------------------------------------------------------------------
// 106. Gli intervalli sulla retta dei numeri
// ---------------------------------------------------------------------------

export const INTERVALLI_FIGURA: { insieme: Intervallo[]; scritte: string[]; chiave: string }[] = [
  { insieme: [{ da: -Infinity, a: 2, daIncluso: false, aIncluso: false }], scritte: ['x < 2'], chiave: 'mat.sg.int1' },
  { insieme: [{ da: -1, a: 3, daIncluso: true, aIncluso: true }], scritte: ['−1 ≤ x ≤ 3'], chiave: 'mat.sg.int2' },
  { insieme: [{ da: -Infinity, a: -1, daIncluso: false, aIncluso: false }, { da: 2, a: Infinity, daIncluso: false, aIncluso: false }], scritte: ['x < −1', 'x > 2'], chiave: 'mat.sg.int3' },
];
{
  const prims: Prim[] = [];
  INTERVALLI_FIGURA.forEach((caso, i) => {
    const y = 58 + i * 96;
    const r = retta({ x0: 36, x1: 300, y, da: -3, a: 4 });
    prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
    for (const q of caso.insieme) {
      const da = Number.isFinite(q.da) ? q.da : r.da;
      const a = Number.isFinite(q.a) ? q.a : r.a;
      const x0 = r.X(da) - (Number.isFinite(q.da) ? 0 : 12);
      const x1 = r.X(a) + (Number.isFinite(q.a) ? 0 : 12);
      prims.push({ t: 'linea', da: P(d1(x0), y), a: P(d1(x1), y), tinta: 'verde', spessore: 5 });
      if (!Number.isFinite(q.da)) prims.push({ t: 'freccia', da: P(d1(x0 + 12), y), a: P(d1(x0 - 4), y), tinta: 'verde', spessore: 3 });
      if (!Number.isFinite(q.a)) prims.push({ t: 'freccia', da: P(d1(x1 - 12), y), a: P(d1(x1 + 4), y), tinta: 'verde', spessore: 3 });
      if (Number.isFinite(q.da)) prims.push(...r.punto(q.da, { tinta: 'verde', piena: q.daIncluso }));
      if (Number.isFinite(q.a)) prims.push(...r.punto(q.a, { tinta: 'verde', piena: q.aIncluso }));
    }
    // La disuguaglianza sopra la retta, la notazione a destra.
    caso.insieme.forEach((q, k) => {
      const da = Number.isFinite(q.da) ? q.da : -3;
      const a = Number.isFinite(q.a) ? q.a : 4;
      prims.push(scritta(r.X((da + a) / 2), y - 22, caso.scritte[k], { corpo: 13, peso: 'forte', tinta: 'verde' }));
    });
    prims.push(scritta(338, y, '', { chiave: caso.chiave, corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'inizio' }));
  });
  registra('mat-sg-intervalli', fig(500, 300, prims, 'mat.sg.intervalliDid'));
}

// ---------------------------------------------------------------------------
// 107. La disequazione vista sulla parabola
// ---------------------------------------------------------------------------

// x² − 5x + 6: sopra l'asse (verde) è > 0, sotto (rosso) è < 0. I tratti
// colorati sull'asse x sono le soluzioni: vengono da risolviDisequazione.
function tratti(p: Piano, insieme: Intervallo[], o: { xmin: number; xmax: number }, tinta: Tinta): void {
  for (const q of insieme) {
    const da = Math.max(q.da, o.xmin);
    const a = Math.min(q.a, o.xmax);
    if (a > da) p.segmento(da, 0, a, 0, { tinta, spessore: 5 });
  }
}

{
  const t = ESEMPI.disequazione;
  const o = { xmin: -1, xmax: 6, ymin: -2, ymax: 7 };
  const p = piano(380, 320, { ...o, numeriY: [2, 4, 6] });
  const r = soluzioni(t);
  tratti(p, risolviDisequazione(t, '>'), o, 'verde');
  tratti(p, risolviDisequazione(t, '<'), o, 'rosso');
  p.grezza(...parabola(p, t, o, { tagli: r, tinta: verdeRosso }));
  for (const x of r) p.punto(x, 0, { tinta: 'base', r: 4.5, vuoto: true });
  // I due « > 0 » sopra le parti verdi dell'asse, fuori dai rami: a sinistra
  // fra l'asse y e il ramo sinistro, a destra oltre il ramo destro.
  // Tutte e tre a metà fra due righe del reticolo.
  p.grezza(scritta(p.X(0.6), p.Y(1.5), '> 0', { corpo: 15, peso: 'forte', tinta: 'verde' }));
  p.grezza(scritta(p.X(4.4), p.Y(1.5), '> 0', { corpo: 15, peso: 'forte', tinta: 'verde' }));
  p.grezza(scritta(p.X(2.5), p.Y(-1.5), '< 0', { corpo: 15, peso: 'forte', tinta: 'rosso' }));
  p.grezza(scritta(p.X(2.6), p.Y(6.4), 'y = x² − 5x + 6', { corpo: 12, peso: 'forte', tinta: 'base' }));
  registra('mat-sg-disequazioni', p.fine({ chiave: 'mat.sg.disequazioniDid' }));
}

// ---------------------------------------------------------------------------
// 108. Il segno del trinomio quando Δ > 0: dipende da a
// ---------------------------------------------------------------------------

// Una fascia dei segni sotto il grafico: + e − fra le soluzioni, 0 nelle soluzioni.
function fasciaSegni(p: Piano, t: Trinomio, o: { xmin: number; xmax: number; ymin: number }, y: number): Prim[] {
  const out: Prim[] = [];
  const r = soluzioni(t);
  const bordi = [o.xmin, ...r, o.xmax];
  for (let i = 0; i + 1 < bordi.length; i++) {
    const medio = (bordi[i] + bordi[i + 1]) / 2;
    const s = valore(t, medio) > 0 ? '+' : '−';
    out.push(scritta(p.X(medio), y, s, { corpo: 18, peso: 'forte', tinta: s === '+' ? 'verde' : 'rosso' }));
  }
  for (const x of r) out.push(scritta(p.X(x), y, '0', { corpo: 13, peso: 'forte', tinta: 'base' }));
  return out;
}

{
  const prims: Prim[] = [];
  const casi: [Trinomio, { xmin: number; xmax: number; ymin: number; ymax: number }, number, string][] = [
    [ESEMPI.segnoPiu, { xmin: -2, xmax: 4, ymin: -5, ymax: 5 }, 0, 'a > 0'],
    [ESEMPI.segnoMeno, { xmin: -2, xmax: 4, ymin: -5, ymax: 5 }, 240, 'a < 0'],
  ];
  for (const [t, o, x, nome] of casi) {
    const p = pannello(480, 320, x, 240, { ...o, numeriY: false, numeriX: false, griglia: false, margine: { su: 44, giu: 70 } });
    p.grezza(...parabola(p, t, o, { tagli: soluzioni(t), tinta: verdeRosso }));
    for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'base', r: 4.5, vuoto: true });
    p.grezza(...numeriSoluzioni(p, t));
    prims.push(...p.prims);
    prims.push(...fasciaSegni(p, t, o, 296));
    prims.push(scritta(x + 132, 18, nome, { corpo: 15, peso: 'forte', tinta: 'viola' }));
  }
  // La riga su cui stanno i segni.
  prims.push({ t: 'linea', da: P(16, 280), a: P(464, 280), tinta: 'tenue', spessore: 1 });
  registra('mat-sg-segno-trinomio', fig(480, 320, prims, 'mat.sg.segnoDid'));
}

// ---------------------------------------------------------------------------
// 109. Quando Δ = 0 e quando Δ < 0
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const casi: [Trinomio, { xmin: number; xmax: number; ymin: number; ymax: number }, number, string][] = [
    [ESEMPI.deltaZero, { xmin: -1, xmax: 5, ymin: -2, ymax: 6 }, 0, 'Δ = 0'],
    [ESEMPI.deltaNegativo, { xmin: -2, xmax: 4, ymin: -2, ymax: 6 }, 240, 'Δ < 0'],
  ];
  for (const [t, o, x, nome] of casi) {
    const p = pannello(480, 320, x, 240, { ...o, numeriY: false, numeriX: false, griglia: false, margine: { su: 44, giu: 70 } });
    p.grezza(...parabola(p, t, o, { tagli: soluzioni(t), tinta: verdeRosso }));
    for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'base', r: 4.5, vuoto: true });
    p.grezza(...numeriSoluzioni(p, t));
    prims.push(...p.prims);
    prims.push(...fasciaSegni(p, t, o, 296));
    prims.push(scritta(x + 132, 18, nome, { corpo: 15, peso: 'forte', tinta: 'viola' }));
  }
  prims.push({ t: 'linea', da: P(16, 280), a: P(464, 280), tinta: 'tenue', spessore: 1 });
  registra('mat-sg-delta-zero-negativo', fig(480, 320, prims, 'mat.sg.deltaZeroDid'));
}

// ---------------------------------------------------------------------------
// 110. La tabella dei segni
// ---------------------------------------------------------------------------

// (x + 3)(x − 1) > 0. Una colonna per ogni tratto fra i punti critici, una riga
// per fattore, l'ultima per il prodotto. I segni vengono da tabellaSegni.
export const TABELLA = tabellaSegni(FATTORI_TABELLA);
{
  const prims: Prim[] = [];
  const t = TABELLA;
  const xL = 150; // dove finisce la colonna dei nomi
  const xR = 470;
  const yTop = 40;
  const riga = 40;
  const n = t.punti.length;
  // Le x dei punti critici, distribuite in modo uniforme fra xL e xR.
  const xPunto = (k: number) => xL + ((k + 1) * (xR - xL)) / (n + 1);
  const xTratto = (k: number) => (k === 0 ? (xL + xPunto(0)) / 2 : k === n ? (xPunto(n - 1) + xR) / 2 : (xPunto(k - 1) + xPunto(k)) / 2);
  const righe = [...t.righe.map((r) => ({ nome: r.nome, segni: r.segni as number[], zero: r.zero })), { nome: '(x + 3)(x − 1)', segni: t.risultato as number[], zero: NaN }];
  // La prima riga comincia subito sotto l'asse dei numeri, che fa da bordo.
  const yRiga = (i: number) => yTop + riga * i;
  // Le colonne delle soluzioni (prodotto > 0), colorate sotto a tutto.
  const ultima = righe.length - 1;
  t.risultato.forEach((s, k) => {
    if (s <= 0) return;
    const a = k === 0 ? xL : xPunto(k - 1);
    const b = k === n ? xR : xPunto(k);
    prims.push({ t: 'poly', punti: [P(d1(a), yRiga(ultima)), P(d1(b), yRiga(ultima)), P(d1(b), yRiga(ultima) + riga), P(d1(a), yRiga(ultima) + riga)], riempi: 'pienoVerde', chiusa: true, spessore: 0 });
  });
  // L'asse dei numeri in alto, con i punti critici.
  prims.push({ t: 'freccia', da: P(xL, yTop), a: P(xR + 10, yTop), tinta: 'base', spessore: 1.6 });
  prims.push(scritta(xR + 16, yTop, 'x', { corpo: 13, peso: 'forte', ancora: 'inizio' }));
  // Le linee tratteggiate dei punti critici, riga per riga, interrotte dove
  // c'è uno zero: lo zero si legge senza una linea che lo attraversa.
  t.punti.forEach((v, k) => {
    prims.push(scritta(xPunto(k), yTop - 16, numero(v), { corpo: 13, peso: 'forte' }));
    righe.forEach((r, i) => {
      const x = d1(xPunto(k));
      const y0 = yRiga(i);
      const y1 = yRiga(i) + riga;
      const zero = i === righe.length - 1 || v === r.zero;
      if (!zero) prims.push({ t: 'linea', da: P(x, y0), a: P(x, y1), tinta: 'tenue', spessore: 1, tratteggio: true });
      else {
        const c = y0 + riga / 2;
        prims.push({ t: 'linea', da: P(x, y0), a: P(x, c - 10), tinta: 'tenue', spessore: 1, tratteggio: true });
        prims.push({ t: 'linea', da: P(x, c + 10), a: P(x, y1), tinta: 'tenue', spessore: 1, tratteggio: true });
      }
    });
  });
  righe.forEach((r, i) => {
    const y = yRiga(i) + riga / 2;
    prims.push(scritta(xL - 12, y, r.nome, { corpo: 13, peso: 'forte', tinta: i === ultima ? 'blu' : 'base', ancora: 'fine' }));
    r.segni.forEach((s, k) => prims.push(scritta(xTratto(k), y, s > 0 ? '+' : '−', { corpo: 18, peso: 'forte', tinta: s > 0 ? 'verde' : 'rosso' })));
    // Lo zero sta nel punto critico del fattore; nel prodotto in tutti i punti critici.
    t.punti.forEach((v, k) => {
      if (i === ultima || v === r.zero) prims.push(scritta(xPunto(k), y, '0', { corpo: 13, peso: 'forte' }));
    });
    if (i > 0) prims.push({ t: 'linea', da: P(16, yRiga(i)), a: P(xR, yRiga(i)), tinta: i === ultima ? 'base' : 'tenue', spessore: i === ultima ? 1.6 : 1 });
  });
  prims.push({ t: 'linea', da: P(xL, yTop), a: P(xL, yRiga(ultima) + riga), tinta: 'base', spessore: 1.6 });
  prims.push(scritta(xL - 12, yRiga(ultima) + riga + 26, '> 0:', { corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'fine' }));
  prims.push(scritta(xL, yRiga(ultima) + riga + 26, '', { chiave: 'mat.sg.tabSoluzione', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'inizio' }));
  registra('mat-sg-tabella-segni', fig(500, 222, prims, 'mat.sg.tabellaDid'));
}

// ---------------------------------------------------------------------------
// 111. Un problema: quando un'attività guadagna
// ---------------------------------------------------------------------------

// Guadagno G(x) = −x² + 10x − 16 (in migliaia di franchi, x = pezzi in
// centinaia): positivo fra 2 e 8.
{
  const t = ESEMPI.profitto;
  const o = { xmin: 0, xmax: 10, ymin: -17, ymax: 11 };
  const p = piano(400, 320, { ...o, passoY: 4, numeriY: [-16, -8, 8], numeriX: [2, 8], nomeY: 'G' });
  const r = soluzioni(t);
  tratti(p, risolviDisequazione(t, '>'), o, 'verde');
  p.grezza(...parabola(p, t, o, { tagli: r, tinta: verdeRosso }));
  for (const x of r) p.punto(x, 0, { tinta: 'base', r: 4.5, vuoto: true });
  p.grezza(scritta(p.X(5), p.Y(3.5), '', { chiave: 'mat.sg.guadagno', corpo: 12, peso: 'forte', tinta: 'verde' }));
  p.grezza(scritta(p.X(1.6), p.Y(-11.5), '', { chiave: 'mat.sg.perdita', corpo: 12, peso: 'forte', tinta: 'rosso' }));
  p.grezza(scritta(p.X(8.6), p.Y(-11.5), '', { chiave: 'mat.sg.perdita', corpo: 12, peso: 'forte', tinta: 'rosso' }));
  p.grezza(scritta(p.X(5), p.Y(-2.4), '2 < x < 8', { corpo: 13, peso: 'forte', tinta: 'verde' }));
  registra('mat-sg-problemi-disequazioni', p.fine({ chiave: 'mat.sg.guadagnoDid' }));
}

// ---------------------------------------------------------------------------
// 112. I sei casi, per la verifica finale
// ---------------------------------------------------------------------------

export const SEI_CASI: Trinomio[] = [
  { a: 1, b: 0, c: -1 }, { a: 1, b: 0, c: 0 }, { a: 1, b: 0, c: 1 },
  { a: -1, b: 0, c: 1 }, { a: -1, b: 0, c: 0 }, { a: -1, b: 0, c: -1 },
];
{
  const prims: Prim[] = [];
  const o = { xmin: -2, xmax: 2, ymin: -2.5, ymax: 2.5 };
  SEI_CASI.forEach((t, i) => {
    const col = i % 3;
    const rig = Math.floor(i / 3);
    const x = 70 + col * 140;
    // Ogni pannello è largo 104 punti: la freccia dell'asse sporge di 12, e
    // resta aria prima dell'asse del pannello accanto.
    const p = piano(500, 360, { ...o, griglia: false, numeriX: false, numeriY: false, nomeX: ' ', nomeY: ' ', margine: { sx: x + 18, dx: 500 - x - 122, su: 46 + rig * 160, giu: 360 - (46 + rig * 160) - 120 } });
    p.grezza(...parabola(p, t, o, { tagli: soluzioni(t), tinta: verdeRosso, spessore: 2.4 }));
    for (const r of soluzioni(t)) p.punto(r, 0, { tinta: 'base', r: 4, vuoto: true });
    prims.push(...p.prims.filter((q) => !(q.t === 'testo' && !q.testo.trim() && !q.chiave)));
  });
  ['Δ > 0', 'Δ = 0', 'Δ < 0'].forEach((s, k) => prims.push(scritta(70 + k * 140 + 70, 22, s, { corpo: 14, peso: 'forte', tinta: 'viola' })));
  ['a > 0', 'a < 0'].forEach((s, k) => prims.push(scritta(34, 106 + k * 160, s, { corpo: 14, peso: 'forte', tinta: 'blu' })));
  registra('mat-sg-sei-casi', fig(500, 360, prims, 'mat.sg.seiCasiDid'));
}

// ---------------------------------------------------------------------------
// Le figure degli esercizi
// ---------------------------------------------------------------------------

// Un grafico da leggere: la parabola con griglia e numeri, senza scritte che
// diano la risposta.
// Tutti gli interi sono scritti; quelli delle soluzioni stanno di lato, dove
// la curva non li copre, come nelle figure delle lezioni.
function daLeggere(nome: string, t: Trinomio, o: { xmin: number; xmax: number; ymin: number; ymax: number }, numeriY: number[]): void {
  const p = piano(340, 300, { ...o, numeriY, numeriX: interiTranne(o, soluzioni(t)) });
  p.grezza(...parabola(p, t, o));
  p.grezza(...numeriSoluzioni(p, t));
  registra(nome, p.fine());
}
daLeggere('es-mat-sg-radici', ESEMPI.esRadici, { xmin: -4, xmax: 5, ymin: -7, ymax: 6 }, [-6, -4, -2, 2, 4, 6]);
daLeggere('es-mat-sg-nessuna', ESEMPI.esNessuna, { xmin: -4, xmax: 2, ymin: -2, ymax: 8 }, [2, 4, 6, 8]);
// Il 4 sull'asse y non si scrive: ci passa il vertice (0; 4).
daLeggere('es-mat-sg-segno', ESEMPI.esSegno, { xmin: -4, xmax: 4, ymin: -5, ymax: 5 }, [-4, -2, 2]);

// La retta con un intervallo da tradurre in disuguaglianza: −1 < x < 4.
export const INTERVALLO_ESERCIZIO: Intervallo = { da: -1, a: 4, daIncluso: false, aIncluso: false };
{
  const prims: Prim[] = [];
  const y = 56;
  const r = retta({ x0: 30, x1: 330, y, da: -3, a: 6 });
  const q = INTERVALLO_ESERCIZIO;
  prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  prims.push({ t: 'linea', da: P(d1(r.X(q.da)), y), a: P(d1(r.X(q.a)), y), tinta: 'verde', spessore: 5 });
  prims.push(...r.punto(q.da, { tinta: 'verde', piena: q.daIncluso }), ...r.punto(q.a, { tinta: 'verde', piena: q.aIncluso }));
  registra('es-mat-sg-intervallo', fig(360, 116, prims));
}
