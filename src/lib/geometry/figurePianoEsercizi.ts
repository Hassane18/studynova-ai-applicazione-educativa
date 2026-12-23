// Le figure degli esercizi del capitolo « Piano cartesiano e funzioni ».
//
// Ogni figura nasce dai numeri veri della sua domanda. Non sono disegni
// generici messi lì per decorare: se l'esercizio dice « y = 3x e y = x + 4 »,
// la figura traccia quelle due rette e il punto d'incontro viene calcolato, non
// scelto a occhio. Quello che lo studente deve trovare è in rosso con un « ? »,
// come nelle figure degli esercizi di geometria.
import { registra, type Prim } from './figure';
import { numero, piano } from './piano';

// Margine utile sopra e sotto perché le etichette non tocchino il bordo.
function finestraPer(ys: number[], passo: number): { ymin: number; ymax: number } {
  const alto = Math.max(...ys, 0);
  const basso = Math.min(...ys, 0);
  return { ymin: basso - passo * 0.6, ymax: alto + passo * 0.9 };
}

// ---------------------------------------------------------------------------
// Due rette che si incontrano
// ---------------------------------------------------------------------------

function dueRette(
  nome: string,
  a: { m: number; q: number; nome: string },
  b: { m: number; q: number; nome: string },
  op: { xmin: number; xmax: number; passoX?: number; passoY: number; numeriY?: number[] },
): void {
  // Il punto d'incontro si calcola: una figura che lo mettesse a occhio
  // insegnerebbe a leggere male il grafico.
  const x = (b.q - a.q) / (a.m - b.m);
  const y = a.m * x + a.q;
  const estremi = [a.m * op.xmin + a.q, a.m * op.xmax + a.q, b.m * op.xmin + b.q, b.m * op.xmax + b.q];
  const { ymin, ymax } = finestraPer(estremi, op.passoY);
  const p = piano(370, 310, { xmin: op.xmin, xmax: op.xmax, ymin, ymax, passoX: op.passoX ?? 1, passoY: op.passoY, numeriY: op.numeriY });
  p.retta(a.m, a.q, { tinta: 'blu', etichetta: a.nome, dovEtichetta: 0.86 });
  p.retta(b.m, b.q, { tinta: 'verde', etichetta: b.nome, dovEtichetta: 0.93 });
  p.punto(x, y, { tinta: 'rosso', guide: true, r: 5.5, etichetta: '?', dove: 'sopraSinistra' });
  registra(nome, p.fine());
}

dueRette('es-rette-2x-x3', { m: 2, q: 0, nome: 'y = 2x' }, { m: 1, q: 3, nome: 'y = x + 3' }, { xmin: -1, xmax: 5, passoY: 2, numeriY: [2, 4, 6, 8] });
dueRette('es-rette-3x-x4', { m: 3, q: 0, nome: 'y = 3x' }, { m: 1, q: 4, nome: 'y = x + 4' }, { xmin: -1, xmax: 4, passoY: 2, numeriY: [2, 4, 6, 8, 10] });
dueRette('es-rette-x1-y5', { m: 1, q: 1, nome: 'y = x + 1' }, { m: 0, q: 5, nome: 'y = 5' }, { xmin: -1, xmax: 6, passoY: 1, numeriY: [2, 4, 6] });

// Due rette parallele: non c'è nessun punto da trovare, ed è questo il punto.
{
  const p = piano(360, 300, { xmin: -1, xmax: 4, ymin: -2, ymax: 9, passoX: 1, passoY: 2, numeriY: [2, 4, 6, 8] });
  p.retta(2, 1, { tinta: 'verde', etichetta: 'y = 2x + 1', dovEtichetta: 0.5 });
  p.retta(2, 0, { tinta: 'blu', etichetta: 'y = 2x', dovEtichetta: 0.8 });
  registra('es-rette-parallele', p.fine());
}

// Il cinema: due offerte, il pareggio è l'incognita.
{
  const p = piano(380, 310, { xmin: -0.8, xmax: 12, ymin: -20, ymax: 220, passoX: 2, passoY: 40, nomeX: 'film', nomeY: 'fr.' });
  p.retta(18, 0, { tinta: 'blu', etichetta: 'y = 18x', dovEtichetta: 0.93 });
  p.retta(10, 60, { tinta: 'verde', etichetta: 'y = 10x + 60', dovEtichetta: 0.84 });
  p.punto(7.5, 135, { tinta: 'rosso', guide: true, r: 5.5 });
  p.etichetta(7.5, -20, '?', { dove: 'sotto', tinta: 'rosso', corpo: 15 });
  registra('es-cinema', p.fine());
}

// ---------------------------------------------------------------------------
// Un punto su una retta
// ---------------------------------------------------------------------------

function puntoSuRetta(nome: string, m: number, q: number, x: number, op: { xmin: number; xmax: number; passoY: number; numeriY?: number[]; formula: string }): void {
  const y = m * x + q;
  const { ymin, ymax } = finestraPer([m * op.xmin + q, m * op.xmax + q], op.passoY);
  const p = piano(360, 310, { xmin: op.xmin, xmax: op.xmax, ymin, ymax, passoX: 1, passoY: op.passoY, numeriY: op.numeriY });
  p.retta(m, q, { tinta: 'blu', etichetta: op.formula, dovEtichetta: 0.5, sottoEtichetta: true });
  p.punto(x, y, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraSinistra' });
  p.etichetta(x, ymin, numero(x), { dove: 'sotto', tinta: 'blu' });
  registra(nome, p.fine());
}

puntoSuRetta('es-retta-2x-a-3', 2, 0, 3, { xmin: -1, xmax: 5, passoY: 2, numeriY: [2, 4, 6, 8, 10], formula: 'y = 2x' });
puntoSuRetta('es-retta-2x1-a-2', 2, 1, 2, { xmin: -1, xmax: 4, passoY: 1, numeriY: [2, 4, 6], formula: 'y = 2x + 1' });
puntoSuRetta('es-retta-2x-1-a-3', 2, -1, 3, { xmin: -1, xmax: 4, passoY: 1, numeriY: [2, 4, 6], formula: 'y = 2x − 1' });

// q è l'altezza alla quale la retta taglia l'asse y: qui l'incognita è quella.
{
  const p = piano(350, 300, { xmin: -1, xmax: 4, ymin: -3, ymax: 8, passoX: 1, passoY: 1, numeriY: [-2, 2, 4, 6] });
  p.retta(2, -1, { tinta: 'blu', etichetta: 'y = 2x − 1', dovEtichetta: 0.55 });
  p.punto(0, -1, { tinta: 'rosso', r: 5.5, etichetta: 'q = ?', dove: 'sopraSinistra' });
  registra('es-retta-q', p.fine());
}

// ---------------------------------------------------------------------------
// Parabole
// ---------------------------------------------------------------------------

function parabolaPunto(nome: string, a: number, x: number): void {
  const y = a * x * x;
  const ymax = Math.max(a * 2.6 * 2.6, y * 1.25);
  const p = piano(360, 310, { xmin: -3, xmax: 3, ymin: -ymax * 0.12, ymax, passoX: 1, passoY: Math.max(2, Math.round(ymax / 5)), numeriX: [-3, -2, -1, 1, 2, 3] });
  p.curva((t) => a * t * t, { tinta: 'verde', campioni: 220 });
  p.punto(x, y, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: x >= 0 ? 'sopraDestra' : 'sopraSinistra' });
  p.etichetta(0, ymax * 0.82, `y = ${a}x²`, { dove: 'destra', tinta: 'verde', corpo: 13 });
  registra(nome, p.fine());
}

parabolaPunto('es-parabola-3-a-2', 3, 2);
parabolaPunto('es-parabola-3-a-meno1', 3, -1);

// ---------------------------------------------------------------------------
// Proporzionalità
// ---------------------------------------------------------------------------

// Le mele: la retta passa per l'origine, un punto è noto, l'altro si cerca.
{
  const p = piano(360, 300, { xmin: -0.6, xmax: 8, ymin: -2, ymax: 20, passoX: 1, passoY: 5, nomeX: 'kg', nomeY: 'fr.' });
  p.retta(2.5, 0, { tinta: 'blu' });
  p.punto(2, 5, { tinta: 'verde', guide: true, r: 4.5, etichetta: '5', dove: 'sopraSinistra' });
  p.punto(6, 15, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraSinistra' });
  registra('es-prop-mele', p.fine());
}

// Gli operai: più sono, meno ore servono. Il prodotto resta 120.
{
  const p = piano(370, 300, { xmin: -0.8, xmax: 13, ymin: -6, ymax: 72, passoX: 2, passoY: 10, numeriY: [20, 40, 60], nomeY: 'h' });
  p.curva((x) => 120 / x, { tinta: 'blu', da: 1.75, a: 13 });
  p.punto(4, 30, { tinta: 'verde', guide: true, r: 4.5, etichetta: '30', dove: 'sopraDestra' });
  p.punto(8, 15, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraDestra' });
  registra('es-prop-operai', p.fine());
}

// ---------------------------------------------------------------------------
// Situazioni con parte fissa
// ---------------------------------------------------------------------------

{
  const p = piano(360, 300, { xmin: -0.6, xmax: 11, ymin: -2, ymax: 30, passoX: 2, passoY: 5, nomeX: 'km', nomeY: 'fr.' });
  p.retta(2, 6, { tinta: 'blu', etichetta: 'y = 2x + 6', dovEtichetta: 0.5 });
  p.punto(0, 6, { tinta: 'verde', r: 4 });
  p.punto(10, 26, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraSinistra' });
  registra('es-taxi-10km', p.fine());
}

// Lo stesso taxi al rovescio: so quanto spendo, cerco i chilometri.
{
  const p = piano(360, 300, { xmin: -0.6, xmax: 11, ymin: -2, ymax: 30, passoX: 2, passoY: 5, nomeX: 'km', nomeY: 'fr.' });
  p.retta(2, 6, { tinta: 'blu', etichetta: 'y = 2x + 6', dovEtichetta: 0.5 });
  p.punto(7, 20, { tinta: 'rosso', guide: true, r: 5 });
  p.etichetta(0, 20, '20', { dove: 'sinistra', tinta: 'verde' });
  p.etichetta(7, -2, '?', { dove: 'sotto', tinta: 'rosso', corpo: 15 });
  registra('es-taxi-20fr', p.fine());
}

{
  const p = piano(360, 300, { xmin: -1, xmax: 16, ymin: -30, ymax: 330, passoX: 5, passoY: 50, numeriY: [100, 200, 300], nomeX: 'min', nomeY: 'l' });
  p.retta(-20, 300, { tinta: 'blu', etichetta: 'y = 300 − 20x', dovEtichetta: 0.42 });
  p.punto(0, 300, { tinta: 'verde', r: 4 });
  p.punto(5, 200, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraDestra' });
  registra('es-piscina-5', p.fine());
}

// I quaderni: 3 fr. l'uno, e si cerca il costo di sette.
{
  const p = piano(360, 300, { xmin: -0.6, xmax: 9, ymin: -3, ymax: 27, passoX: 1, passoY: 3, numeriY: [6, 12, 18, 24], nomeY: 'fr.' });
  p.retta(3, 0, { tinta: 'blu', etichetta: 'y = 3x', dovEtichetta: 0.62 });
  for (const x of [1, 2, 3]) p.punto(x, 3 * x, { tinta: 'verde', r: 3.8 });
  p.punto(7, 21, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraSinistra' });
  registra('es-quaderni-7', p.fine());
}

// ---------------------------------------------------------------------------
// Tabelle da riconoscere
// ---------------------------------------------------------------------------

function tabellaPunti(nome: string, coppie: [number, number][], tinta: 'blu' | 'verde' | 'rosso', passoY: number): void {
  const ys = coppie.map(([, y]) => y);
  const p = piano(330, 280, { xmin: -0.4, xmax: 4, ymin: -passoY * 0.7, ymax: Math.max(...ys) + passoY, passoX: 1, passoY });
  for (const [x, y] of coppie) p.punto(x, y, { tinta, r: 4.5, etichetta: numero(y), dove: 'sopraSinistra' });
  registra(nome, p.fine());
}

tabellaPunti('es-legame-diretta', [[1, 4], [2, 8], [3, 12]], 'verde', 4);
tabellaPunti('es-legame-inversa', [[1, 12], [2, 6], [3, 4]], 'rosso', 4);
tabellaPunti('es-legame-nessuna', [[1, 3], [2, 5], [3, 7]], 'blu', 2);

// ---------------------------------------------------------------------------
// Successioni
// ---------------------------------------------------------------------------

// Il termine che manca è un « ? » in rosso: la domanda è disegnata, non solo
// scritta.
function successioneEs(nome: string, termini: number[]): void {
  const prims: Prim[] = [];
  const x0 = 34;
  const quanti = termini.length + 1;
  const passo = (360 - 2 * x0) / (quanti - 1);
  for (let i = 0; i < quanti; i++) {
    const x = x0 + i * passo;
    const ultimo = i === quanti - 1;
    prims.push({
      t: 'testo',
      p: { x, y: 86 },
      testo: ultimo ? '?' : numero(termini[i]),
      corpo: ultimo ? 22 : 19,
      peso: 'forte',
      tinta: ultimo ? 'rosso' : 'base',
      ancora: 'mezzo',
    });
    if (i < quanti - 1) {
      prims.push({ t: 'freccia', da: { x: x + 18, y: 54 }, a: { x: x + passo - 18, y: 54 }, tinta: ultimo ? 'rosso' : 'tenue', spessore: 1.4 });
    }
  }
  registra(nome, { w: 360, h: 125, prims });
}

successioneEs('es-succ-3-7-11-15', [3, 7, 11, 15]);
successioneEs('es-succ-2-6-18-54', [2, 6, 18, 54]);
successioneEs('es-succ-20-17-14-11', [20, 17, 14, 11]);
successioneEs('es-succ-1-4-9-16', [1, 4, 9, 16]);

// ---------------------------------------------------------------------------
// Funzione sì o no
// ---------------------------------------------------------------------------

// Lo stesso ingresso con due uscite diverse: la riga verticale ne incontra due.
{
  const p = piano(330, 280, { xmin: -0.4, xmax: 4, ymin: -1, ymax: 11, passoX: 1, passoY: 2, numeriY: [2, 4, 6, 8, 10] });
  p.rettaVerticale(2, { tinta: 'rosso', tratteggio: true, spessore: 1.8 });
  p.punto(2, 5, { tinta: 'rosso', r: 5, etichetta: '5', dove: 'destra' });
  p.punto(2, 9, { tinta: 'rosso', r: 5, etichetta: '9', dove: 'destra' });
  registra('es-fz-due-uscite', p.fine());
}

// Due ingressi diversi con la stessa uscita: è permesso, e la riga verticale
// ne incontra sempre uno solo.
{
  const p = piano(330, 280, { xmin: -0.4, xmax: 5, ymin: -1, ymax: 10, passoX: 1, passoY: 2, numeriY: [2, 4, 6, 8] });
  p.punto(1, 7, { tinta: 'verde', r: 5, etichetta: '7', dove: 'sopraSinistra' });
  p.punto(4, 7, { tinta: 'verde', r: 5, etichetta: '7', dove: 'sopraDestra' });
  p.segmento(1, 7, 4, 7, { tinta: 'tenue', tratteggio: true, spessore: 1.2 });
  registra('es-fz-stessa-uscita', p.fine());
}

// ---------------------------------------------------------------------------
// f(x)
// ---------------------------------------------------------------------------

function fDiX(nome: string, m: number, q: number, x: number, formula: string, passoY: number, numeriY?: number[]): void {
  const y = m * x + q;
  const { ymin, ymax } = finestraPer([q, y + passoY * 0.4], passoY);
  const p = piano(350, 300, { xmin: -0.8, xmax: x + 1.4, ymin, ymax, passoX: 1, passoY, numeriY });
  p.retta(m, q, { tinta: 'blu', etichetta: formula, dovEtichetta: 0.5, sottoEtichetta: true });
  p.punto(x, y, { tinta: 'rosso', guide: true, r: 5, etichetta: '?', dove: 'sopraSinistra' });
  p.etichetta(x, ymin, numero(x), { dove: 'sotto', tinta: 'blu' });
  registra(nome, p.fine());
}

fDiX('es-fdix-2x1-a-3', 2, 1, 3, 'f(x) = 2x + 1', 2, [2, 4, 6]);
fDiX('es-fdix-3x2-a-4', 3, -2, 4, 'f(x) = 3x − 2', 2, [2, 4, 6, 8, 10]);

// ---------------------------------------------------------------------------
// Il triangolo nel piano: A(−3; −3), B(5; −3), C(1; 3)
// ---------------------------------------------------------------------------

function triangoloPiano(nome: string, evidenzia: 'base' | 'altezza' | 'area'): void {
  const A: [number, number] = [-3, -3];
  const B: [number, number] = [5, -3];
  const C: [number, number] = [1, 3];
  const p = piano(390, 320, { xmin: -5, xmax: 7, ymin: -5, ymax: 5, scalaUguale: true, numeriX: [-4, -2, 2, 4, 6], numeriY: [-4, -2, 2, 4] });
  p.spezzata([A, B, C], { chiusa: true, riempi: evidenzia === 'area' ? 'pieno' : undefined, tinta: 'base', spessore: 2.2 });
  p.punto(A[0], A[1], { tinta: 'base', r: 3.5, etichetta: 'A', dove: 'sottoSinistra' });
  p.punto(B[0], B[1], { tinta: 'base', r: 3.5, etichetta: 'B', dove: 'sottoDestra' });
  p.punto(C[0], C[1], { tinta: 'base', r: 3.5, etichetta: 'C', dove: 'sopraDestra' });
  if (evidenzia === 'base') {
    p.segmento(A[0], A[1], B[0], B[1], { tinta: 'rosso', spessore: 3.4 });
    p.etichetta(1, -3, '?', { dove: 'sotto', tinta: 'rosso', corpo: 15 });
  } else if (evidenzia === 'altezza') {
    p.segmento(C[0], C[1], 1, -3, { tinta: 'rosso', spessore: 3, tratteggio: true });
    p.etichetta(1, 0, '?', { dove: 'destra', tinta: 'rosso', corpo: 15 });
  } else {
    p.etichetta(1, -1, '?', { dove: 'centro', tinta: 'rosso', corpo: 17 });
  }
  registra(nome, p.fine());
}

triangoloPiano('es-pc-triangolo-base', 'base');
triangoloPiano('es-pc-triangolo-altezza', 'altezza');
triangoloPiano('es-pc-triangolo-area', 'area');

// ---------------------------------------------------------------------------
// Il ciclista
// ---------------------------------------------------------------------------

{
  const p = piano(360, 300, { xmin: -0.25, xmax: 4, ymin: -5, ymax: 42, passoX: 1, passoY: 10, nomeX: 'h', nomeY: 'km' });
  p.spezzata([[0, 0], [2, 30], [3, 30]], { tinta: 'blu', spessore: 2.8 });
  p.punto(0, 0, { tinta: 'blu', r: 4 });
  p.punto(2, 30, { tinta: 'blu', guide: true, r: 4.5, etichetta: '30', dove: 'sopraSinistra' });
  p.punto(3, 30, { tinta: 'blu', r: 4 });
  registra('es-ciclista-30-2', p.fine());
}

export {};
