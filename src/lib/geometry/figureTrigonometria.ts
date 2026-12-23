// Le figure dei capitoli « Trigonometria » e « Funzioni goniometriche »
// (liceo, secondo anno): il radiante, seno, coseno e tangente nel triangolo
// rettangolo, il triangolo da risolvere, le pendenze del Pilatus e dello
// Stoos, i valori esatti, la circonferenza goniometrica, i teoremi dei seni
// e del coseno, il parallelepipedo, la tangente, sin² + cos² = 1, gli angoli
// associati, i grafici di seno, coseno e tangente, ampiezza e periodo, le
// funzioni inverse, un'equazione elementare, la formula di addizione e le due
// figure delle verifiche.
//
// I numeri vengono da trigonometria.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { piano, type Piano } from './piano';
import {
  angoloDaPendenza,
  gradi,
  latoCoseno,
  puntoGoniometrico,
  radianti,
  rettangoloDaIpotenusa,
  scriviPi,
} from './trigonometria';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const d3 = (v: number): number => Math.round(v * 1000) / 1000;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: a, a: b, tinta, spessore, tratteggio: tratteggio || undefined });
const poligono = (punti: Punto[], riempi?: Tinta, bordo: Tinta = 'base', spessore = 2): Prim =>
  ({ t: 'poly', punti, riempi, bordo, spessore, chiusa: true });

// Un punto a distanza r da c, all'angolo dato in gradi, contato in senso
// antiorario a partire da destra: lo schermo ha la y verso il basso, per
// questo il seno cambia segno.
export function sulCerchio(c: Punto, r: number, g: number): Punto {
  const a = radianti(g);
  return P(d3(c.x + r * Math.cos(a)), d3(c.y - r * Math.sin(a)));
}
const meno = (a: Punto, b: Punto): Punto => P(a.x - b.x, a.y - b.y);
const lungo = (v: Punto): number => Math.hypot(v.x, v.y);
const medio = (a: Punto, b: Punto): Punto => P((a.x + b.x) / 2, (a.y + b.y) / 2);
const sposta = (p: Punto, v: Punto, d: number): Punto => { const l = lungo(v); return P(d3(p.x + (v.x / l) * d), d3(p.y + (v.y / l) * d)); };
// La perpendicolare a v ruotata di 90°: chi chiama sceglie il verso.
const normale = (v: Punto): Punto => P(v.y, -v.x);
// La scritta di un lato: a metà del lato, spostata di d dalla parte opposta al punto « dentro ».
function nomeLato(a: Punto, b: Punto, dentro: Punto, testo: string, d = 14, op: { tinta?: Tinta; corpo?: number; chiave?: string } = {}): Prim {
  const m = medio(a, b);
  let n = normale(meno(b, a));
  const versoDentro = (dentro.x - m.x) * n.x + (dentro.y - m.y) * n.y;
  if (versoDentro > 0) n = P(-n.x, -n.y);
  const q = sposta(m, n, d);
  // Su un lato obliquo la scritta parte dal punto e va verso l'esterno: centrata,
  // la sua metà verso il lato finirebbe sopra la linea.
  const l = lungo(n);
  const ancora = n.x / l < -0.3 ? 'fine' : n.x / l > 0.3 ? 'inizio' : 'mezzo';
  return scritta(q.x, q.y, testo, { corpo: op.corpo ?? 13, tinta: op.tinta, chiave: op.chiave, ancora });
}

// I numeri dell'asse x scritti come multipli di π (in gradi gli angoli, in
// radianti la posizione): π/2, π, 3π/2, 2π. Proprio sotto le tacche le curve
// tagliano l'asse: per ogni numero si prova prima sotto la tacca, poi un poco a
// sinistra o a destra, poi più in basso, e si tiene il primo posto dove nessun
// punto delle curve entra nel riquadro della scritta (con 3 punti d'aria).
// Dove passa un asintoto (accanto), il numero va a destra della linea.
type Funzione = (x: number) => number;
function numeriPi(p: Piano, angoli: number[], curve: Funzione[], op: { tinta?: Tinta; accanto?: number[] } = {}): void {
  const kx = p.X(1) - p.X(0);
  const ky = p.Y(0) - p.Y(1);
  const corpo = 11;
  for (const g of angoli) {
    const testo = scriviPi(g);
    const X = p.X(radianti(g));
    const w = testo.length * corpo * 0.55;
    if (op.accanto?.includes(g)) {
      p.grezza(scritta(X + 5, p.Y(0) + 16, testo, { corpo, peso: 'normale', tinta: op.tinta, ancora: 'inizio' }));
      continue;
    }
    const punti: Punto[] = [];
    for (let px = X - 60; px <= X + 60; px += 0.5) {
      const x = radianti(g) + (px - X) / kx;
      for (const f of curve) {
        const y = f(x);
        if (Number.isFinite(y)) punti.push(P(px, p.Y(0) - y * ky));
      }
    }
    const libero = (x0: number, yc: number): boolean =>
      punti.every((q) => q.x < x0 - 3 || q.x > x0 + w + 3 || q.y < yc - corpo * 0.5 - 3 || q.y > yc + corpo * 0.5 + 3);
    let scelto: { x: number; y: number; ancora: 'inizio' | 'mezzo' | 'fine' } | null = null;
    for (const giu of [16, 22, 28, 34]) {
      for (const [ancora, x0, x] of [['mezzo', X - w / 2, X], ['fine', X - 3 - w, X - 3], ['inizio', X + 3, X + 3]] as const) {
        if (libero(x0, p.Y(0) + giu)) { scelto = { x, y: p.Y(0) + giu, ancora }; break; }
      }
      if (scelto) break;
    }
    if (!scelto) throw new Error(`numeriPi: nessun posto libero per ${testo}`);
    p.grezza(scritta(scelto.x, scelto.y, testo, { corpo, peso: 'normale', tinta: op.tinta, ancora: scelto.ancora }));
  }
}

// I numeri −1 e 1 della circonferenza goniometrica: il cerchio passa proprio
// sulle tacche, quindi i numeri stanno fuori dal cerchio, accanto alla tacca.
function numeriCerchio(p: Piano, soloX = false): void {
  const op = { corpo: 11, peso: 'normale' as const };
  p.grezza(scritta(p.X(1) + 7, p.Y(0) + 14, '1', { ...op, ancora: 'inizio' }));
  p.grezza(scritta(p.X(-1) - 7, p.Y(0) + 14, '−1', { ...op, ancora: 'fine' }));
  if (soloX) return;
  p.grezza(scritta(p.X(0) - 7, p.Y(1) - 10, '1', { ...op, ancora: 'fine' }));
  p.grezza(scritta(p.X(0) - 7, p.Y(-1) + 14, '−1', { ...op, ancora: 'fine' }));
}

// Un angolo con un'ampiezza scritta (« 35° »): la scritta è più larga di una
// lettera greca, quindi va più lontana dall'arco, sulla bisettrice.
function angoloScritto(v: Punto, a: Punto, b: Punto, r: number, testo: string, tinta: Tinta = 'ocra'): Prim[] {
  let da = Math.atan2(v.y - a.y, a.x - v.x) * 180 / Math.PI;
  let fino = Math.atan2(v.y - b.y, b.x - v.x) * 180 / Math.PI;
  if (Math.abs(fino - da) > 180) {
    if (fino > da) fino -= 360;
    else da -= 360;
  }
  const corpo = 11;
  const w = testo.length * corpo * 0.55;
  const q = sulCerchio(v, r + 5 + w / 2, (da + fino) / 2);
  return [{ t: 'angolo', v, a, b, r, tinta }, scritta(q.x, q.y, testo, { corpo, tinta })];
}

// La circonferenza goniometrica dentro un piano a scala uguale.
function cerchioUnitario(p: Piano): number {
  const k = p.X(1) - p.X(0);
  p.grezza({ t: 'cerchio', c: p.P(0, 0), r: k, bordo: 'base', spessore: 1.8 });
  return k;
}

// ---------------------------------------------------------------------------
// I dati delle figure, scritti una volta sola
// ---------------------------------------------------------------------------

// 164. Il radiante: l'arco lungo quanto il raggio.
export const RADIANTE = { O: P(140, 135), r: 95 };
// 165. Il triangolo con i nomi dei lati: cateti nel rapporto 3 : 4.
export const RAPPORTI = { A: P(40, 190), cateti: [165, 220] as [number, number] };
// 166. Il triangolo da risolvere: ipotenusa 10, angolo 35°.
export const RISOLVERE = { A: P(40, 200), c: 10, alfa: 35, unita: 23 };
// 167. Le due pendenze: la cremagliera del Pilatus (48 %) e la funicolare dello Stoos (110 %).
export const PENDENZE = { unita: 1.6, prove: [{ A: P(30, 210), nome: 'Pilatus', p: 48 }, { A: P(250, 210), nome: 'Stoos', p: 110 }] };
// 168. Mezzo quadrato di lato 1 e mezzo triangolo equilatero di lato 2.
export const ESATTI = { quadrato: { A: P(30, 190), unita: 140 }, equilatero: { A: P(250, 190), unita: 75 } };
// 169. Il punto P sulla circonferenza goniometrica, nel secondo quadrante.
export const CIRCONFERENZA = { alfa: 140 };
// 170. Il triangolo del teorema dei seni.
export const SENI = { A: P(50, 205), B: P(330, 205), C: P(240, 50) };
// 171. Il triangolo del teorema del coseno: γ in C fra a (CB) e b (CA).
export const COSENO = { C: P(50, 200), a: 9, b: 6, gamma: 55, unita: 30 };
// 172. Il parallelepipedo di spigoli 12, 9 e 8: diagonale di base 15, diagonale 17.
export const PARALLELEPIPEDO = { O: P(40, 235), x: 12, z: 9, y: 8, unita: 14, fuga: P(0.6, -0.4) };
// 173. La verifica: due lati 5 e 8 e l'angolo compreso di 60°.
export const VERIFICA_TR = { C: P(60, 200), a: 8, b: 5, gamma: 60, unita: 30 };
// 174–176. Gli angoli sulla circonferenza goniometrica.
export const TANGENTE = { alfa: 40 };
export const FONDAMENTALE = { alfa: 35 };
export const ASSOCIATI = { alfa: 30 };
// 182. La formula di addizione: α = 25°, β = 35°.
export const ADDIZIONE = { O: P(40, 262), unita: 230, alfa: 25, beta: 35 };
// 181. L'equazione sin x = 1/2.
export const EQUAZIONE = { k: 0.5, soluzioni: [30, 150] };
// 183. La verifica: y = 3 · sin(2x).
export const VERIFICA_GN = { a: 3, b: 2 };

// ---------------------------------------------------------------------------
// 164. Gradi e radianti
// ---------------------------------------------------------------------------

{
  const { O, r } = RADIANTE;
  const A = sulCerchio(O, r, 0);
  const B = sulCerchio(O, r, gradi(1));
  // L'arco da A a B, lungo quanto il raggio: un pezzo di circonferenza in rosso.
  const arco = `M ${A.x} ${A.y} A ${r} ${r} 0 0 0 ${B.x} ${B.y}`;
  const meta = sulCerchio(O, r + 16, gradi(0.5));
  const prims: Prim[] = [
    { t: 'cerchio', c: O, r, bordo: 'tenue', spessore: 1.6 },
    { t: 'path', d: arco, bordo: 'rosso', spessore: 4 },
    segmento(O, A, 'blu', 2.6),
    segmento(O, B, 'blu', 2.6),
    { t: 'angolo', v: O, a: A, b: B, r: 30, testo: '', tinta: 'ocra' },
    { t: 'cerchio', c: O, r: 3.5, riempi: 'base', bordo: 'base', spessore: 1 },
    scritta(O.x - 12, O.y + 4, 'O', { corpo: 13 }),
    nomeLato(O, A, B, 'r', 12, { tinta: 'blu' }),
    nomeLato(O, B, A, 'r', 12, { tinta: 'blu' }),
    scritta(meta.x + 6, meta.y, 'r', { corpo: 14, tinta: 'rosso', ancora: 'inizio' }),
    scritta(O.x + 46, O.y - 13, '1 rad', { corpo: 11, tinta: 'ocra', ancora: 'inizio' }),
    scritta(300, 95, '', { chiave: 'mat.tr.unRadiante', corpo: 13, tinta: 'ocra', ancora: 'inizio' }),
    scritta(300, 125, '180° = π rad', { corpo: 13, ancora: 'inizio' }),
    scritta(300, 155, '360° = 2π rad', { corpo: 13, ancora: 'inizio' }),
  ];
  registra('mat-tr-radianti', fig(430, 260, prims, 'mat.tr.radiantiDid'));
}

// ---------------------------------------------------------------------------
// 165. Seno, coseno e tangente nel triangolo rettangolo
// ---------------------------------------------------------------------------

{
  const { A, cateti } = RAPPORTI;
  const [opp, adi] = cateti;
  const B = P(A.x + adi, A.y);
  const C = P(B.x, A.y - opp);
  const prims: Prim[] = [
    poligono([A, B, C], 'pieno'),
    segmento(A, C, 'blu', 3),
    segmento(B, C, 'rosso', 3),
    segmento(A, B, 'verde', 3),
    { t: 'angoloRetto', v: B, a: A, b: C },
    { t: 'angolo', v: A, a: B, b: C, r: 34, testo: 'α', tinta: 'ocra' },
    scritta(A.x - 10, A.y + 10, 'A', { corpo: 13 }),
    scritta(B.x + 10, B.y + 10, 'B', { corpo: 13 }),
    scritta(C.x + 10, C.y - 6, 'C', { corpo: 13 }),
    nomeLato(A, C, B, '', 16, { tinta: 'blu', corpo: 12, chiave: 'mat.tr.ipotenusa' }),
    scritta(medio(A, B).x, A.y + 18, '', { chiave: 'mat.tr.adiacente', corpo: 12, tinta: 'verde' }),
    scritta(B.x + 12, medio(B, C).y, '', { chiave: 'mat.tr.opposto', corpo: 12, tinta: 'rosso', ancora: 'inizio' }),
    scritta(A.x, 236, '', { chiave: 'mat.tr.sinDef', corpo: 12, tinta: 'rosso', ancora: 'inizio' }),
    scritta(A.x, 256, '', { chiave: 'mat.tr.cosDef', corpo: 12, tinta: 'verde', ancora: 'inizio' }),
    scritta(A.x, 276, '', { chiave: 'mat.tr.tanDef', corpo: 12, tinta: 'base', ancora: 'inizio' }),
  ];
  registra('mat-tr-rapporti', fig(440, 292, prims, 'mat.tr.rapportiDid'));
}

// ---------------------------------------------------------------------------
// 166. Risolvere un triangolo rettangolo
// ---------------------------------------------------------------------------

{
  const { A, c, alfa, unita: u } = RISOLVERE;
  const t = rettangoloDaIpotenusa(c, alfa);
  const B = P(d3(A.x + t.b * u), A.y);
  const C = P(B.x, d3(A.y - t.a * u));
  const prims: Prim[] = [
    poligono([A, B, C], 'pieno'),
    { t: 'angoloRetto', v: B, a: A, b: C },
    ...angoloScritto(A, B, C, 40, `${alfa}°`),
    nomeLato(A, C, B, String(c), 14, { tinta: 'blu' }),
    scritta(medio(A, B).x, A.y + 18, 'b = ?', { corpo: 13, tinta: 'rosso' }),
    scritta(B.x + 12, medio(B, C).y, 'a = ?', { corpo: 13, tinta: 'rosso', ancora: 'inizio' }),
    scritta(B.x + 12, C.y + 2, 'β = ?', { corpo: 13, tinta: 'rosso', ancora: 'inizio' }),
    scritta(A.x - 10, A.y + 10, 'A', { corpo: 13 }),
    scritta(B.x + 4, B.y + 16, 'B', { corpo: 13 }),
    scritta(C.x - 12, C.y - 6, 'C', { corpo: 13 }),
  ];
  registra('mat-tr-risolvere', fig(380, 236, prims, 'mat.tr.risolvereDid'));
}

// ---------------------------------------------------------------------------
// 167. Pendenze, salite e angoli di elevazione
// ---------------------------------------------------------------------------

{
  const { unita: u, prove } = PENDENZE;
  const prims: Prim[] = [];
  prove.forEach(({ A, nome, p }, i) => {
    const B = P(A.x + 100 * u, A.y);
    const C = P(B.x, d3(A.y - p * u));
    const g = angoloDaPendenza(p);
    prims.push(poligono([A, B, C], i === 0 ? 'pienoVerde' : 'pienoOcra'));
    prims.push({ t: 'angoloRetto', v: B, a: A, b: C });
    prims.push({ t: 'angolo', v: A, a: B, b: C, r: 30, testo: '', tinta: 'ocra' });
    prims.push(scritta(medio(A, B).x, A.y + 17, '100', { corpo: 13 }));
    prims.push(scritta(B.x + 9, medio(B, C).y, String(p), { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
    // Il valore dell'angolo, fra la base e la salita: poco oltre l'arco.
    const q = sulCerchio(A, 52, g / 2);
    prims.push(scritta(q.x, q.y, '', { chiave: i === 0 ? 'mat.tr.angPilatus' : 'mat.tr.angStoos', corpo: 11, tinta: 'ocra', ancora: 'inizio' }));
    prims.push(scritta(i === 0 ? A.x + 40 : A.x + 30, i === 0 ? C.y - 34 : 26, `${nome} ${p} %`, { corpo: 13, ancora: 'inizio' }));
  });
  registra('mat-tr-pendenze', fig(450, 236, prims, 'mat.tr.pendenzeDid'));
}

// ---------------------------------------------------------------------------
// 168. I valori esatti per 30°, 45° e 60°
// ---------------------------------------------------------------------------

{
  const { quadrato: q, equilatero: e } = ESATTI;
  const A = q.A;
  const B = P(A.x + q.unita, A.y);
  const C = P(B.x, A.y - q.unita);
  const P1 = e.A;
  const M = P(P1.x + e.unita, P1.y);
  const Q = P(P1.x + 2 * e.unita, P1.y);
  const R = P(M.x, d3(P1.y - Math.sqrt(3) * e.unita));
  const prims: Prim[] = [
    poligono([A, B, C], 'pieno'),
    { t: 'angoloRetto', v: B, a: A, b: C },
    ...angoloScritto(A, B, C, 34, '45°'),
    ...angoloScritto(C, A, B, 30, '45°'),
    scritta(medio(A, B).x, A.y + 17, '1', { corpo: 14 }),
    scritta(B.x + 12, medio(B, C).y, '1', { corpo: 14 }),
    nomeLato(A, C, B, '√2', 15, { tinta: 'blu', corpo: 14 }),
    poligono([P1, Q, R], undefined, 'tenue', 1.6),
    poligono([P1, M, R], 'pienoVerde'),
    { t: 'angoloRetto', v: M, a: P1, b: R },
    ...angoloScritto(P1, M, R, 30, '60°'),
    ...angoloScritto(R, P1, M, 40, '30°'),
    scritta(medio(P1, M).x, P1.y + 17, '1', { corpo: 14 }),
    nomeLato(P1, R, M, '2', 14, { tinta: 'blu', corpo: 14 }),
    scritta(M.x + 9, medio(M, R).y + 14, '√3', { corpo: 14, tinta: 'rosso', ancora: 'inizio' }),
  ];
  registra('mat-tr-valori-esatti', fig(430, 220, prims, 'mat.tr.esattiDid'));
}

// ---------------------------------------------------------------------------
// 169. La circonferenza goniometrica: seno e coseno di ogni angolo
// ---------------------------------------------------------------------------

{
  const { alfa } = CIRCONFERENZA;
  const p = piano(360, 300, { xmin: -1.4, xmax: 1.4, ymin: -1.25, ymax: 1.25, scalaUguale: true, griglia: false, numeriX: false, numeriY: false });
  cerchioUnitario(p);
  numeriCerchio(p);
  const { x, y } = puntoGoniometrico(alfa);
  p.segmento(x, 0, x, y, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(0, y, x, y, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(0, 0, x, 0, { tinta: 'rosso', spessore: 4 });
  p.segmento(0, 0, 0, y, { tinta: 'verde', spessore: 4 });
  p.segmento(0, 0, x, y, { tinta: 'blu', spessore: 2.6 });
  p.grezza({ t: 'angolo', v: p.P(0, 0), a: p.P(1, 0), b: p.P(x, y), r: 20, testo: 'α', tinta: 'ocra' });
  p.punto(x, y, { tinta: 'blu', r: 5 });
  p.grezza(scritta(p.X(x) - 10, p.Y(y) - 12, 'P', { corpo: 13, tinta: 'blu' }));
  p.grezza(scritta(p.X(x / 2), p.Y(0) + 16, 'cos α', { corpo: 12, tinta: 'rosso' }));
  p.grezza(scritta(p.X(0) + 7, p.Y(y * 0.72), 'sin α', { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.05), p.Y(1.08), 'I', { corpo: 13, tinta: 'viola' }));
  p.grezza(scritta(p.X(-1.05), p.Y(1.08), 'II', { corpo: 13, tinta: 'viola' }));
  p.grezza(scritta(p.X(-1.05), p.Y(-1.08), 'III', { corpo: 13, tinta: 'viola' }));
  p.grezza(scritta(p.X(1.05), p.Y(-1.08), 'IV', { corpo: 13, tinta: 'viola' }));
  registra('mat-tr-circonferenza', p.fine({ chiave: 'mat.tr.circonferenzaDid' }));
}

// ---------------------------------------------------------------------------
// 170. Il teorema dei seni
// ---------------------------------------------------------------------------

{
  const { A, B, C } = SENI;
  const G = P((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3);
  const prims: Prim[] = [
    poligono([A, B, C], 'pieno'),
    { t: 'angolo', v: A, a: B, b: C, r: 30, testo: 'α', tinta: 'ocra' },
    { t: 'angolo', v: B, a: C, b: A, r: 30, testo: 'β', tinta: 'ocra' },
    { t: 'angolo', v: C, a: A, b: B, r: 26, testo: 'γ', tinta: 'ocra' },
    nomeLato(B, C, G, 'a', 13, { tinta: 'rosso', corpo: 14 }),
    nomeLato(A, C, G, 'b', 13, { tinta: 'verde', corpo: 14 }),
    nomeLato(A, B, G, 'c', 13, { tinta: 'blu', corpo: 14 }),
    scritta(A.x - 10, A.y + 10, 'A', { corpo: 13 }),
    scritta(B.x + 10, B.y + 10, 'B', { corpo: 13 }),
    scritta(C.x, C.y - 14, 'C', { corpo: 13 }),
    scritta(190, 252, 'a : sin α = b : sin β = c : sin γ', { corpo: 13 }),
  ];
  registra('mat-tr-seni', fig(380, 268, prims, 'mat.tr.seniDid'));
}

// ---------------------------------------------------------------------------
// 171. Il teorema del coseno
// ---------------------------------------------------------------------------

{
  const { C, a, b, gamma, unita: u } = COSENO;
  const B = P(C.x + a * u, C.y);
  const A = sulCerchio(C, b * u, gamma);
  const H = P(A.x, C.y);
  const G = P((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3);
  const prims: Prim[] = [
    poligono([A, B, C], 'pieno'),
    segmento(A, H, 'viola', 1.6, true),
    { t: 'angoloRetto', v: H, a: B, b: A, tinta: 'viola' },
    segmento(C, H, 'viola', 4),
    { t: 'angolo', v: C, a: B, b: A, r: 30, testo: 'γ', tinta: 'ocra' },
    scritta(medio(C, B).x + 40, C.y + 18, 'a', { corpo: 14, tinta: 'rosso' }),
    nomeLato(C, A, G, 'b', 13, { tinta: 'verde', corpo: 14 }),
    nomeLato(A, B, G, 'c', 13, { tinta: 'blu', corpo: 14 }),
    scritta(medio(C, H).x, C.y + 18, 'b · cos γ', { corpo: 12, tinta: 'viola' }),
    scritta(A.x + 8, medio(A, H).y, 'b · sin γ', { corpo: 12, tinta: 'viola', ancora: 'inizio' }),
    scritta(C.x - 10, C.y + 10, 'C', { corpo: 13 }),
    scritta(B.x + 10, B.y + 10, 'B', { corpo: 13 }),
    scritta(A.x, A.y - 14, 'A', { corpo: 13 }),
    scritta(185, 252, 'c² = a² + b² − 2ab · cos γ', { corpo: 13 }),
  ];
  registra('mat-tr-coseno', fig(370, 268, prims, 'mat.tr.cosenoDid'));
}

// ---------------------------------------------------------------------------
// 172. Problemi nello spazio: il parallelepipedo
// ---------------------------------------------------------------------------

// Il punto (x, y, z) del parallelepipedo in proiezione obliqua: x a destra,
// y in alto, z in profondità (verso l'alto a destra, accorciata). Gli angoli
// veri non si vedono nel disegno: i test controllano le lunghezze scritte con
// il modello a tre dimensioni.
export function proietta(x: number, y: number, z: number): Punto {
  const { O, unita: u, fuga } = PARALLELEPIPEDO;
  return P(d3(O.x + (x + z * fuga.x) * u), d3(O.y - (y - z * fuga.y) * u));
}

{
  const { x: X, y: Y, z: Z } = PARALLELEPIPEDO;
  const v = (x: number, y: number, z: number) => proietta(x, y, z);
  const O = v(0, 0, 0);
  const Xb = v(X, 0, 0);
  const XZ = v(X, 0, Z);
  const D = v(0, 0, Z);
  const Ot = v(0, Y, 0);
  const Xt = v(X, Y, 0);
  const XZt = v(X, Y, Z);
  const Dt = v(0, Y, Z);
  const prims: Prim[] = [
    // Gli spigoli nascosti (quelli che toccano D, dietro in basso a sinistra), tratteggiati.
    segmento(O, D, 'tenue', 1.4, true),
    segmento(D, XZ, 'tenue', 1.4, true),
    segmento(D, Dt, 'tenue', 1.4, true),
    poligono([O, Xb, Xt, Ot], undefined, 'base', 2),
    poligono([Xb, XZ, XZt, Xt], undefined, 'base', 2),
    poligono([Ot, Xt, XZt, Dt], undefined, 'base', 2),
    segmento(O, XZ, 'rosso', 2.6),
    segmento(XZ, XZt, 'verde', 3),
    segmento(O, XZt, 'blu', 2.6),
    { t: 'angolo', v: O, a: XZ, b: XZt, r: 46, testo: 'α', tinta: 'ocra' },
    scritta(medio(O, Xb).x, O.y + 17, String(X), { corpo: 13 }),
    scritta(medio(Xb, XZ).x + 12, medio(Xb, XZ).y + 8, String(Z), { corpo: 13, ancora: 'inizio' }),
    scritta(O.x - 9, medio(O, Ot).y, String(Y), { corpo: 13, ancora: 'fine' }),
    scritta(XZ.x + 9, medio(XZ, XZt).y, String(Y), { corpo: 13, tinta: 'verde', ancora: 'inizio' }),
    scritta(medio(O, XZ).x + 6, medio(O, XZ).y + 13, String(Math.hypot(X, Z)), { corpo: 13, tinta: 'rosso' }),
    scritta(medio(O, XZt).x - 8, medio(O, XZt).y - 12, String(Math.hypot(X, Y, Z)), { corpo: 13, tinta: 'blu' }),
  ];
  registra('mat-tr-problemi', fig(330, 262, prims, 'mat.tr.problemiDid'));
}

// ---------------------------------------------------------------------------
// 173. Verifica del capitolo 18: il lato opposto all'angolo di 60°
// ---------------------------------------------------------------------------

{
  const { C, a, b, gamma, unita: u } = VERIFICA_TR;
  const B = P(C.x + a * u, C.y);
  const A = sulCerchio(C, b * u, gamma);
  const G = P((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3);
  if (Math.abs(latoCoseno(a, b, gamma) - 7) > 1e-9) throw new Error('la verifica deve dare 7');
  const prims: Prim[] = [
    poligono([A, B, C], 'pieno'),
    ...angoloScritto(C, B, A, 30, `${gamma}°`),
    scritta(medio(C, B).x, C.y + 18, String(a), { corpo: 14 }),
    nomeLato(C, A, G, String(b), 13, { corpo: 14 }),
    nomeLato(A, B, G, '?', 13, { tinta: 'rosso', corpo: 15 }),
    scritta(C.x - 10, C.y + 10, 'C', { corpo: 13 }),
    scritta(B.x + 10, B.y + 10, 'B', { corpo: 13 }),
    scritta(A.x, A.y - 14, 'A', { corpo: 13 }),
  ];
  registra('mat-tr-verifica', fig(360, 226, prims, 'mat.tr.verificaDid'));
}

// ---------------------------------------------------------------------------
// 174. La tangente sulla circonferenza goniometrica
// ---------------------------------------------------------------------------

{
  const { alfa } = TANGENTE;
  const p = piano(400, 340, { xmin: -1.15, xmax: 1.55, ymin: -1.1, ymax: 1.25, scalaUguale: true, griglia: false, numeriX: false, numeriY: false, margine: { giu: 46 } });
  cerchioUnitario(p);
  numeriCerchio(p);
  const { x, y } = puntoGoniometrico(alfa);
  const t = Math.tan(radianti(alfa));
  p.segmento(1, -1.05, 1, 1.2, { tinta: 'tenue', spessore: 1.4 });
  p.segmento(0, 0, 1, t, { tinta: 'blu', spessore: 2.2 });
  p.segmento(0, 0, x, 0, { tinta: 'verde', spessore: 4 });
  p.segmento(x, 0, x, y, { tinta: 'rosso', spessore: 4 });
  p.segmento(1, 0, 1, t, { tinta: 'viola', spessore: 4 });
  p.grezza({ t: 'angolo', v: p.P(0, 0), a: p.P(1, 0), b: p.P(x, y), r: 18, testo: 'α', tinta: 'ocra' });
  p.punto(x, y, { tinta: 'blu', r: 4.5 });
  p.punto(1, t, { tinta: 'viola', r: 4.5 });
  // P fuori dal cerchio e di lato rispetto al raggio: lungo il raggio c'è la retta OT,
  // accanto al punto la circonferenza.
  p.grezza(scritta(p.X(x) - 14 * y + 10 * x, p.Y(y) - 14 * x - 10 * y, 'P', { corpo: 13, tinta: 'blu' }));
  p.grezza(scritta(p.X(1) + 9, p.Y(t) - 8, 'T', { corpo: 13, tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(x / 2), p.Y(0) + 16, 'cos α', { corpo: 12, tinta: 'verde' }));
  p.grezza(scritta(p.X(x) - 6, p.Y(y * 0.3), 'sin α', { corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(1) + 9, p.Y(t * 0.45), 'tan α', { corpo: 12, tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(0.2), p.Y(-1.1) + 36, 'tan α = sin α : cos α', { corpo: 13 }));
  registra('mat-gn-tangente', p.fine({ chiave: 'mat.tr.tangenteDid' }));
}

// ---------------------------------------------------------------------------
// 175. La relazione fondamentale sin² α + cos² α = 1
// ---------------------------------------------------------------------------

{
  const { alfa } = FONDAMENTALE;
  const p = piano(360, 310, { xmin: -1.3, xmax: 1.4, ymin: -1.25, ymax: 1.25, scalaUguale: true, griglia: false, numeriX: false, numeriY: false, margine: { giu: 46 } });
  cerchioUnitario(p);
  numeriCerchio(p);
  const { x, y } = puntoGoniometrico(alfa);
  p.spezzata([[0, 0], [x, 0], [x, y]], { tinta: 'base', spessore: 0.1, chiusa: true, riempi: 'pieno' });
  p.segmento(0, 0, x, 0, { tinta: 'rosso', spessore: 4 });
  p.segmento(x, 0, x, y, { tinta: 'verde', spessore: 4 });
  p.segmento(0, 0, x, y, { tinta: 'blu', spessore: 2.6 });
  p.grezza({ t: 'angoloRetto', v: p.P(x, 0), a: p.P(0, 0), b: p.P(x, y) });
  p.grezza({ t: 'angolo', v: p.P(0, 0), a: p.P(1, 0), b: p.P(x, y), r: 18, testo: 'α', tinta: 'ocra' });
  p.punto(x, y, { tinta: 'blu', r: 4.5 });
  p.grezza(scritta(p.X(x) + 6, p.Y(y) - 12, 'P', { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(x * 0.42) - 6, p.Y(y * 0.42) - 12, '1', { corpo: 14, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(x / 2), p.Y(0) + 16, 'cos α', { corpo: 12, tinta: 'rosso' }));
  p.grezza(scritta(p.X(x) - 6, p.Y(y * 0.3), 'sin α', { corpo: 12, tinta: 'verde', ancora: 'fine' }));
  p.grezza(scritta(p.X(0.05), p.Y(-1.25) + 36, 'sin² α + cos² α = 1', { corpo: 13 }));
  registra('mat-gn-fondamentale', p.fine({ chiave: 'mat.tr.fondamentaleDid' }));
}

// ---------------------------------------------------------------------------
// 176. Gli angoli associati
// ---------------------------------------------------------------------------

{
  const { alfa } = ASSOCIATI;
  const p = piano(420, 300, { xmin: -1.75, xmax: 1.75, ymin: -1.25, ymax: 1.25, scalaUguale: true, griglia: false, numeriX: false, numeriY: false });
  cerchioUnitario(p);
  numeriCerchio(p, true);
  const angoli: [number, string, Tinta][] = [
    [alfa, 'α', 'blu'],
    [180 - alfa, '180° − α', 'verde'],
    [180 + alfa, '180° + α', 'rosso'],
    [-alfa, '−α', 'viola'],
  ];
  const [Pa, Pb, Pc, Pd] = angoli.map(([g]) => puntoGoniometrico(g));
  // Stesso seno: la corda orizzontale. Stesso coseno: la corda verticale.
  // Seno e coseno opposti: il diametro.
  p.segmento(Pa.x, Pa.y, Pb.x, Pb.y, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(Pa.x, Pa.y, Pd.x, Pd.y, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  p.segmento(Pa.x, Pa.y, Pc.x, Pc.y, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  for (const [g, nome, tinta] of angoli) {
    const q = puntoGoniometrico(g);
    p.segmento(0, 0, q.x, q.y, { tinta, spessore: 2 });
    p.punto(q.x, q.y, { tinta, r: 4.5 });
    const destra = q.x > 0;
    p.grezza(scritta(p.X(q.x) + (destra ? 9 : -9), p.Y(q.y) + (q.y > 0 ? -10 : 12), nome, { corpo: 13, tinta, ancora: destra ? 'inizio' : 'fine' }));
  }
  p.grezza({ t: 'angolo', v: p.P(0, 0), a: p.P(1, 0), b: p.P(Pa.x, Pa.y), r: 30, testo: '', tinta: 'ocra' });
  registra('mat-gn-associati', p.fine({ chiave: 'mat.tr.associatiDid' }));
}

// ---------------------------------------------------------------------------
// 177. I grafici di seno e coseno
// ---------------------------------------------------------------------------

{
  const p = piano(460, 250, { xmin: 0, xmax: 2 * Math.PI, ymin: -1.4, ymax: 1.4, passoX: Math.PI / 2, numeriX: false, numeriY: [-1, 1], griglia: false, margine: { sx: 34, dx: 30 } });
  p.segmento(0, 1, 2 * Math.PI, 1, { tinta: 'tenue', spessore: 1, tratteggio: true });
  p.segmento(0, -1, 2 * Math.PI, -1, { tinta: 'tenue', spessore: 1, tratteggio: true });
  p.curva(Math.sin, { tinta: 'blu', spessore: 2.6 });
  p.curva(Math.cos, { tinta: 'rosso', spessore: 2.6 });
  numeriPi(p, [90, 180, 270, 360], [Math.sin, Math.cos]);
  p.grezza(scritta(p.X(Math.PI / 2), p.Y(1) - 14, 'y = sin x', { corpo: 12, tinta: 'blu' }));
  p.grezza(scritta(p.X(Math.PI) + 8, p.Y(-1) + 16, 'y = cos x', { corpo: 12, tinta: 'rosso' }));
  registra('mat-gn-grafici', p.fine({ chiave: 'mat.tr.graficiDid' }));
}

// ---------------------------------------------------------------------------
// 178. Il grafico della tangente
// ---------------------------------------------------------------------------

{
  const p = piano(430, 290, { xmin: -2.1, xmax: 5.3, ymin: -3.3, ymax: 3.3, passoX: Math.PI / 2, numeriX: false, numeriY: [-2, 2], griglia: false });
  for (const g of [-90, 90, 270]) p.segmento(radianti(g), -3.3, radianti(g), 3.3, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  p.curva(Math.tan, { tinta: 'blu', spessore: 2.6, campioni: 600 });
  numeriPi(p, [-90, 90, 180, 270], [Math.tan], { accanto: [-90, 90, 270] });
  p.punto(Math.PI / 4, 1, { tinta: 'rosso', r: 4.5 });
  p.punto(Math.PI + Math.PI / 4, 1, { tinta: 'rosso', r: 4.5 });
  p.segmento(Math.PI / 4, 1, Math.PI + Math.PI / 4, 1, { tinta: 'rosso', spessore: 1.4, tratteggio: true });
  p.grezza(scritta(p.X(Math.PI * 0.75), p.Y(1) - 12, 'π', { corpo: 13, tinta: 'rosso' }));
  p.grezza(scritta(p.X(Math.PI / 2) + 6, p.Y(3.0), 'x = π/2', { corpo: 11, tinta: 'viola', ancora: 'inizio' }));
  p.grezza(scritta(p.X(2.5), p.Y(-2.6), 'y = tan x', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-gn-grafico-tangente', p.fine({ chiave: 'mat.tr.graficoTangenteDid' }));
}

// ---------------------------------------------------------------------------
// 179. Ampiezza e periodo
// ---------------------------------------------------------------------------

export const AMPIEZZA_PERIODO: { a: number; b: number; titolo: string; nota: string }[] = [
  { a: 2, b: 1, titolo: 'y = 2 · sin x', nota: 'mat.tr.ampiezza2' },
  { a: 1, b: 2, titolo: 'y = sin(2x)', nota: 'mat.tr.periodoPi' },
];

{
  const w = 480;
  const h = 260;
  const prims: Prim[] = [];
  AMPIEZZA_PERIODO.forEach(({ a, b, titolo, nota }, i) => {
    const x0 = i * (w / 2);
    const p = piano(w, h, { xmin: 0, xmax: 2 * Math.PI, ymin: -2.3, ymax: 2.3, passoX: Math.PI / 2, numeriX: false, numeriY: [-2, 2], griglia: false, margine: { sx: x0 + 30, dx: w - x0 - w / 2 + 24, su: 40, giu: 40 } });
    p.curva(Math.sin, { tinta: 'grigio', spessore: 1.8, tratteggio: true });
    p.curva((t) => a * Math.sin(b * t), { tinta: 'blu', spessore: 2.6 });
    numeriPi(p, [180, 360], [Math.sin, (t) => a * Math.sin(b * t)]);
    p.grezza(scritta(x0 + w / 4, 16, titolo, { corpo: 13, tinta: 'blu' }));
    p.grezza(scritta(x0 + w / 4, h - 12, '', { chiave: nota, corpo: 12, tinta: 'rosso' }));
    prims.push(...p.prims);
  });
  registra('mat-gn-ampiezza-periodo', fig(w, h, prims, 'mat.tr.ampiezzaPeriodoDid'));
}

// ---------------------------------------------------------------------------
// 180. Le funzioni inverse: l'arcoseno
// ---------------------------------------------------------------------------

{
  const m = Math.PI / 2;
  const p = piano(340, 330, { xmin: -1.9, xmax: 1.9, ymin: -1.9, ymax: 1.9, scalaUguale: true, griglia: false, numeriX: [-1, 1], numeriY: [-1, 1] });
  p.segmento(-1.8, -1.8, 1.8, 1.8, { tinta: 'grigio', spessore: 1.4, tratteggio: true });
  p.curva(Math.sin, { tinta: 'blu', spessore: 2.6, da: -m, a: m });
  p.curva(Math.asin, { tinta: 'rosso', spessore: 2.6, da: -1, a: 1, campioni: 400 });
  p.punto(m, 1, { tinta: 'blu', r: 4 });
  p.punto(-m, -1, { tinta: 'blu', r: 4 });
  p.punto(1, m, { tinta: 'rosso', r: 4 });
  p.punto(-1, -m, { tinta: 'rosso', r: 4 });
  p.grezza(scritta(p.X(m), p.Y(0) + 16, 'π/2', { corpo: 11, peso: 'normale' }));
  p.grezza(scritta(p.X(0) - 7, p.Y(m) + 4, 'π/2', { corpo: 11, peso: 'normale', ancora: 'fine' }));
  p.grezza(scritta(p.X(1.25), p.Y(0.55), 'y = sin x', { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  p.grezza(scritta(p.X(-1.8), p.Y(1.6), 'y = arcsin x', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  p.grezza(scritta(p.X(1.5), p.Y(1.75) + 4, 'y = x', { corpo: 11, tinta: 'grigio', ancora: 'fine' }));
  registra('mat-gn-inverse', p.fine({ chiave: 'mat.tr.inverseDid' }));
}

// ---------------------------------------------------------------------------
// 181. Un'equazione elementare: sin x = 1/2
// ---------------------------------------------------------------------------

{
  const { k, soluzioni } = EQUAZIONE;
  const p = piano(460, 250, { xmin: 0, xmax: 2 * Math.PI, ymin: -1.4, ymax: 1.4, passoX: Math.PI / 2, numeriX: false, numeriY: [-1, 1], griglia: false, margine: { sx: 34, dx: 30, giu: 40 } });
  p.curva(Math.sin, { tinta: 'blu', spessore: 2.6 });
  p.segmento(0, k, 2 * Math.PI, k, { tinta: 'rosso', spessore: 2 });
  numeriPi(p, [180, 270, 360], [Math.sin]);
  for (const g of soluzioni) {
    const x = radianti(g);
    p.segmento(x, 0, x, k, { tinta: 'rosso', spessore: 1.2, tratteggio: true });
    p.punto(x, k, { tinta: 'rosso', r: 5 });
    p.grezza(scritta(p.X(x), p.Y(0) + 16, scriviPi(g), { corpo: 12, tinta: 'rosso' }));
  }
  p.grezza(scritta(p.X(2 * Math.PI), p.Y(k) - 12, 'y = 1/2', { corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  p.grezza(scritta(p.X(3 * Math.PI / 2), p.Y(-1) + 16, 'y = sin x', { corpo: 12, tinta: 'blu' }));
  registra('mat-gn-equazioni', p.fine({ chiave: 'mat.tr.equazioniDid' }));
}

// ---------------------------------------------------------------------------
// 182. La formula di addizione del seno
// ---------------------------------------------------------------------------

// I punti della figura, ricavati solo da α e β: Q sta sul lato di angolo α a
// distanza cos β da O, P si trova salendo da Q di sin β ad angolo retto.
export function puntiAddizione(): { O: Punto; Q: Punto; Pt: Punto; H: Punto; F: Punto; X: Punto } {
  const { O, unita: u, alfa, beta } = ADDIZIONE;
  const a = radianti(alfa);
  const b = radianti(beta);
  const q = { x: Math.cos(b) * Math.cos(a), y: Math.cos(b) * Math.sin(a) };
  const pt = { x: q.x - Math.sin(b) * Math.sin(a), y: q.y + Math.sin(b) * Math.cos(a) };
  const px = (v: { x: number; y: number }): Punto => P(d3(O.x + v.x * u), d3(O.y - v.y * u));
  return { O, Q: px(q), Pt: px(pt), H: px({ x: pt.x, y: q.y }), F: px({ x: pt.x, y: 0 }), X: px({ x: 1.05, y: 0 }) };
}

{
  const { O, Q, Pt, H, F, X } = puntiAddizione();
  const prims: Prim[] = [
    segmento(O, X, 'base', 2),
    segmento(F, H, 'rosso', 4),
    segmento(H, Pt, 'verde', 4),
    segmento(Q, H, 'tenue', 1.4, true),
    segmento(O, Q, 'blu', 2.4),
    segmento(Q, Pt, 'blu', 2.4),
    segmento(O, Pt, 'base', 2.4),
    { t: 'angoloRetto', v: Q, a: O, b: Pt },
    { t: 'angoloRetto', v: F, a: X, b: Pt },
    { t: 'angolo', v: O, a: X, b: Q, r: 64, testo: 'α', tinta: 'ocra' },
    { t: 'angolo', v: O, a: Q, b: Pt, r: 44, testo: 'β', tinta: 'ocra' },
    nomeLato(O, Pt, Q, '1', 12, { corpo: 14 }),
    nomeLato(O, Q, F, 'cos β', 13, { tinta: 'blu', corpo: 12 }),
    nomeLato(Q, Pt, O, 'sin β', 13, { tinta: 'blu', corpo: 12 }),
    scritta(F.x + 8, medio(F, H).y, 'sin α · cos β', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }),
    scritta(Q.x - 12, Pt.y + 26, 'cos α · sin β', { corpo: 12, tinta: 'verde', ancora: 'inizio' }),
    scritta(O.x - 8, O.y + 4, 'O', { corpo: 13, ancora: 'fine' }),
    scritta(Pt.x, Pt.y - 14, 'P', { corpo: 13 }),
    scritta(Q.x + 10, Q.y + 4, 'Q', { corpo: 13, ancora: 'inizio' }),
    scritta(200, 288, 'sin(α + β) = sin α · cos β + cos α · sin β', { corpo: 13 }),
  ];
  registra('mat-gn-addizione', fig(400, 300, prims, 'mat.tr.addizioneDid'));
}

// ---------------------------------------------------------------------------
// 183. Verifica del capitolo 19: una sinusoide da leggere
// ---------------------------------------------------------------------------

{
  const { a, b } = VERIFICA_GN;
  const p = piano(460, 260, { xmin: 0, xmax: 2 * Math.PI, ymin: -3.6, ymax: 3.6, passoX: Math.PI / 2, numeriX: false, numeriY: [-3, -2, -1, 1, 2, 3], griglia: false, margine: { sx: 34, dx: 30 } });
  p.curva((t) => a * Math.sin(b * t), { tinta: 'blu', spessore: 2.6 });
  numeriPi(p, [90, 180, 270, 360], [(t) => a * Math.sin(b * t)]);
  registra('mat-gn-verifica', p.fine({ chiave: 'mat.tr.verificaGnDid' }));
}
