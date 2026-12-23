// Le figure del capitolo « Potenze, radicali e frazioni algebriche » (liceo,
// primo anno): la scala delle potenze di 2, √8 = 2√2 sulla quadrettatura, il
// cubo di volume 8, 1/√2 = √2/2 sulla retta dei numeri, il rettangolo che
// scompone x² + 5x + 6, il grafico di una frazione algebrica con il suo
// buco e i passi della somma di due frazioni.
//
// I numeri vengono da calcoloAlgebrico.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { numero, piano } from './piano';
import { retta } from './numeri';
import { apice, espandi, esponenteRazionale, portaFuori, potenza, razionalizza, semplifica, trinomioFattori, valore } from './calcoloAlgebrico';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}

const rett = (x0: number, y0: number, x1: number, y1: number, riempi?: Tinta, bordo?: Tinta, spessore = 2): Prim =>
  ({ t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], riempi, bordo, spessore, chiusa: true });

// ---------------------------------------------------------------------------
// I dati delle lezioni, scritti una volta sola
// ---------------------------------------------------------------------------

export const SCALA = { base: 2, esponenti: [3, 2, 1, 0, -1, -2, -3] };
export const RADICALE = { n: 8, unita: 50 };
export const CUBO = { volume: 8, lato: 110 };
export const RAZIONALE = { n: 2 };
export const TRINOMIO = { s: 5, p: 6, x: 120, unita: 20 };
export const FRAZIONE = { num: [1, 0, -4], den: [1, -2] };
export const ESERCIZIO_AREA = { s: 7, p: 12, lato: 3, x: 120, unita: 20 };

// La somma 1/(x − 1) + 2/(x + 1), un passo per riquadro: la formula scritta e
// la funzione che la calcola, perché il test controlli che ogni passo sia
// uguale al precedente.
export const PASSI: { testo: string; chiave?: string; f: (x: number) => number }[] = [
  { testo: '1/(x − 1) + 2/(x + 1)', f: (x) => 1 / (x - 1) + 2 / (x + 1) },
  { testo: '', chiave: 'mat.alg.mcm', f: (x) => (x - 1) * (x + 1) },
  { testo: '[(x + 1) + 2(x − 1)] / [(x − 1)(x + 1)]', f: (x) => ((x + 1) + 2 * (x - 1)) / ((x - 1) * (x + 1)) },
  { testo: '(3x − 1) / (x² − 1)', f: (x) => (3 * x - 1) / (x * x - 1) },
];

// ---------------------------------------------------------------------------
// 142. Potenze con esponente zero e negativo: la scala delle potenze di 2
// ---------------------------------------------------------------------------

export const X_SCALINI = SCALA.esponenti.map((_, i) => 12 + i * 66);
{
  const prims: Prim[] = [];
  SCALA.esponenti.forEach((e, i) => {
    const x = X_SCALINI[i];
    const v = potenza({ num: SCALA.base, den: 1 }, e);
    const [riempi, bordo]: [Tinta, Tinta] = e > 0 ? ['pieno', 'blu'] : e === 0 ? ['pienoVerde', 'verde'] : ['pienoOcra', 'ocra'];
    prims.push(rett(x, 58, x + 58, 108, riempi, bordo));
    prims.push(scritta(x + 29, 36, `${SCALA.base}${apice(e)}`, { corpo: 16, tinta: bordo }));
    prims.push(scritta(x + 29, 83, v.den === 1 ? String(v.num) : `${v.num}/${v.den}`, { corpo: 16 }));
    if (i + 1 < SCALA.esponenti.length) {
      prims.push({ t: 'freccia', da: P(x + 37, 128), a: P(x + 87, 128), tinta: 'rosso', spessore: 1.6 });
      prims.push(scritta(x + 62, 146, '', { chiave: 'mat.alg.diviso2', corpo: 11, tinta: 'rosso' }));
    }
  });
  registra('mat-alg-potenze-negative', fig(480, 160, prims, 'mat.alg.potenzeDid'));
}

// ---------------------------------------------------------------------------
// 143. Radicali: √8 = 2√2 sulla quadrettatura
// ---------------------------------------------------------------------------

{
  const u = RADICALE.unita;
  const { fuori, dentro } = portaFuori(RADICALE.n);
  const prims: Prim[] = [];
  // Il quadrato di lato 1 e la sua diagonale √2.
  const a0 = P(40, 210);
  prims.push(rett(a0.x, a0.y - u, a0.x + u, a0.y, 'pieno', 'blu'));
  prims.push({ t: 'linea', da: a0, a: P(a0.x + u, a0.y - u), tinta: 'blu', spessore: 3 });
  prims.push({ t: 'segni', da: a0, a: P(a0.x + u, a0.y - u), quanti: 1, tinta: 'blu' });
  // Il quadrato di lato 2, diviso in quattro, e la sua diagonale √8: due diagonali √2.
  const b0 = P(160, 210);
  prims.push(rett(b0.x, b0.y - 2 * u, b0.x + 2 * u, b0.y, 'pienoVerde', 'verde'));
  prims.push({ t: 'linea', da: P(b0.x + u, b0.y - 2 * u), a: P(b0.x + u, b0.y), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'linea', da: P(b0.x, b0.y - u), a: P(b0.x + 2 * u, b0.y - u), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'linea', da: b0, a: P(b0.x + 2 * u, b0.y - 2 * u), tinta: 'verde', spessore: 3 });
  prims.push({ t: 'segni', da: b0, a: P(b0.x + u, b0.y - u), quanti: 1, tinta: 'verde' });
  prims.push({ t: 'segni', da: P(b0.x + u, b0.y - u), a: P(b0.x + 2 * u, b0.y - 2 * u), quanti: 1, tinta: 'verde' });
  prims.push(scritta(a0.x + u / 2, a0.y + 15, '1', { corpo: 12, peso: 'normale' }));
  prims.push(scritta(b0.x + u, b0.y + 15, '2', { corpo: 12, peso: 'normale' }));
  prims.push(scritta(a0.x + u / 2, a0.y - u - 16, '√2', { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(b0.x + u, b0.y - 2 * u - 16, `√${RADICALE.n} = ${fuori}√${dentro}`, { corpo: 15, tinta: 'verde' }));
  prims.push(scritta(300, 132, `√${RADICALE.n} = √(${fuori * fuori} · ${dentro})`, { corpo: 14, ancora: 'inizio' }));
  prims.push(scritta(300, 160, `= √${fuori * fuori} · √${dentro}`, { corpo: 14, ancora: 'inizio' }));
  prims.push(scritta(300, 188, `= ${fuori}√${dentro}`, { corpo: 14, tinta: 'verde', ancora: 'inizio' }));
  registra('mat-alg-radicali', fig(440, 236, prims, 'mat.alg.radicaliDid'));
}

// ---------------------------------------------------------------------------
// 144. Esponente razionale: il cubo di volume 8
// ---------------------------------------------------------------------------

export const SPOSTA_CUBO = 45;
{
  const L = CUBO.lato;
  const o = SPOSTA_CUBO;
  const f0 = P(40, 200); // spigolo in basso a sinistra della faccia davanti
  const prims: Prim[] = [];
  const davanti = [P(f0.x, f0.y), P(f0.x + L, f0.y), P(f0.x + L, f0.y - L), P(f0.x, f0.y - L)];
  const dietro = davanti.map((q) => P(q.x + o, q.y - o));
  // Le facce che si vedono: sopra e a destra (chiare), davanti (azzurra).
  prims.push({ t: 'poly', punti: [davanti[3], davanti[2], dietro[2], dietro[3]], riempi: 'pienoVerde', bordo: 'verde', spessore: 2, chiusa: true });
  prims.push({ t: 'poly', punti: [davanti[1], dietro[1], dietro[2], davanti[2]], riempi: 'pienoVerde', bordo: 'verde', spessore: 2, chiusa: true });
  prims.push({ t: 'poly', punti: davanti, riempi: 'pieno', bordo: 'blu', spessore: 2.4, chiusa: true });
  // Gli spigoli nascosti, tratteggiati.
  prims.push({ t: 'linea', da: dietro[0], a: dietro[1], tinta: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'linea', da: dietro[0], a: dietro[3], tinta: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'linea', da: dietro[0], a: davanti[0], tinta: 'tenue', spessore: 1.2, tratteggio: true });
  const spigolo = esponenteRazionale(CUBO.volume, 1, 3).esatto;
  const faccia = esponenteRazionale(CUBO.volume, 2, 3).esatto;
  if (spigolo === null || faccia === null) throw new Error('il volume deve essere un cubo perfetto');
  prims.push(scritta(f0.x + L / 2, f0.y + 16, String(spigolo), { corpo: 14, tinta: 'rosso' }));
  // Nell'angolo della faccia davanti dove non passano gli spigoli nascosti.
  prims.push(scritta(f0.x + o + (L - o) / 2, f0.y - o / 2, String(faccia), { corpo: 20, tinta: 'blu' }));
  prims.push(scritta(236, 70, `V = ${CUBO.volume}`, { corpo: 15, ancora: 'inizio' }));
  prims.push(scritta(236, 110, '', { chiave: 'mat.alg.spigolo', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(236, 145, '', { chiave: 'mat.alg.faccia', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-alg-esponente-razionale', fig(460, 230, prims, 'mat.alg.esponenteDid'));
}

// ---------------------------------------------------------------------------
// 145. Razionalizzare: 1/√2 e √2/2 sono lo stesso punto
// ---------------------------------------------------------------------------

{
  const r = retta({ x0: 40, x1: 400, y: 96, da: 0, a: 2 });
  const n = RAZIONALE.n;
  const raz = razionalizza(1, n); // 1/√2 = √2/2
  const meta = Math.sqrt(n) / 2;
  const prims: Prim[] = [...r.asse(), ...r.tacche(1, { decimali: 0, corpo: 12 })];
  prims.push({ t: 'linea', da: P(d1(r.X(0)), 96), a: P(d1(r.X(meta)), 96), tinta: 'verde', spessore: 5 });
  prims.push({ t: 'linea', da: P(d1(r.X(meta)), 96), a: P(d1(r.X(Math.sqrt(n))), 96), tinta: 'blu', spessore: 5 });
  prims.push({ t: 'segni', da: P(d1(r.X(0)), 96), a: P(d1(r.X(meta)), 96), quanti: 1, tinta: 'verde' });
  prims.push({ t: 'segni', da: P(d1(r.X(meta)), 96), a: P(d1(r.X(Math.sqrt(n))), 96), quanti: 1, tinta: 'blu' });
  prims.push({ t: 'cerchio', c: P(d1(r.X(meta)), 96), r: 5, riempi: 'rosso', bordo: 'rosso', spessore: 2 });
  prims.push({ t: 'cerchio', c: P(d1(r.X(Math.sqrt(n))), 96), r: 5, riempi: 'blu', bordo: 'blu', spessore: 2 });
  prims.push(scritta(r.X(meta), 58, `1/√${n} = ${raz.coeff === 1 ? '' : raz.coeff}√${raz.radicando}/${raz.den}`, { corpo: 15, tinta: 'rosso' }));
  prims.push(scritta(r.X(Math.sqrt(n)), 58, `√${n}`, { corpo: 15, tinta: 'blu' }));
  registra('mat-alg-razionalizzare', fig(440, 140, prims, 'mat.alg.razionalizzareDid'));
}

// ---------------------------------------------------------------------------
// 146. Scomposizione: x² + 5x + 6 è l'area di un rettangolo (x + 2)(x + 3)
// ---------------------------------------------------------------------------

// Il rettangolo dell'area: un quadrato x², due strisce e un rettangolino di
// quadretti. `alto` e `largo` sono i due numeri dei fattori (x + alto)(x + largo).
function rettangoloArea(x0: number, y0: number, X: number, u: number, alto: number, largo: number, op: { scritte: boolean; latoIgnoto?: boolean }): Prim[] {
  const out: Prim[] = [];
  const xa = x0 + X;
  const xb = xa + largo * u;
  const ya = y0 + X;
  const yb = ya + alto * u;
  out.push(rett(x0, y0, xa, ya, 'pieno', 'blu'));
  out.push(rett(xa, y0, xb, ya, 'pienoVerde', 'verde'));
  out.push(rett(x0, ya, xa, yb, 'pienoVerde', 'verde'));
  out.push(rett(xa, ya, xb, yb, 'pienoOcra', 'ocra'));
  for (let i = 1; i < largo; i++) out.push({ t: 'linea', da: P(xa + i * u, ya), a: P(xa + i * u, yb), tinta: 'ocra', spessore: 1 });
  for (let j = 1; j < alto; j++) out.push({ t: 'linea', da: P(xa, ya + j * u), a: P(xb, ya + j * u), tinta: 'ocra', spessore: 1 });
  out.push(scritta((x0 + xa) / 2, y0 + X / 2, 'x²', { corpo: 18, tinta: 'blu' }));
  if (op.scritte) out.push(scritta((xa + xb) / 2, y0 + X / 2, `${largo}x`, { corpo: 15, tinta: 'verde' }));
  out.push(scritta((x0 + xa) / 2, (ya + yb) / 2, `${alto}x`, { corpo: 15, tinta: 'verde' }));
  out.push(scritta(xb + 8, (ya + yb) / 2, String(alto * largo), { corpo: 15, tinta: 'ocra', ancora: 'inizio' }));
  // I lati.
  out.push(scritta((x0 + xa) / 2, y0 - 12, 'x', { corpo: 14 }));
  out.push(scritta((xa + xb) / 2, y0 - 12, op.latoIgnoto ? '?' : String(largo), { corpo: 14, tinta: op.latoIgnoto ? 'rosso' : undefined }));
  out.push(scritta(x0 - 12, y0 + X / 2, 'x', { corpo: 14 }));
  out.push(scritta(x0 - 12, (ya + yb) / 2, String(alto), { corpo: 14 }));
  return out;
}
{
  const { s, p, x: X, unita } = TRINOMIO;
  const f = trinomioFattori(s, p);
  if (!f) throw new Error('il trinomio non si scompone');
  const [a, b] = f;
  const prims = rettangoloArea(40, 40, X, unita, a, b, { scritte: true });
  prims.push(scritta(262, 80, `x² + ${b}x + ${a}x + ${a * b}`, { corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(262, 108, `= x² + ${s}x + ${p}`, { corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(262, 136, `= (x + ${a})(x + ${b})`, { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-alg-scomposizione', fig(440, 214, prims, 'mat.alg.scomposizioneDid'));
}

// ---------------------------------------------------------------------------
// 147. Frazioni algebriche: (x² − 4)/(x − 2) è x + 2, ma non in x = 2
// ---------------------------------------------------------------------------

{
  const { num, den, esclusi } = semplifica(FRAZIONE.num, FRAZIONE.den);
  if (den.length !== 1 || den[0] !== 1 || num.length !== 2) throw new Error('la frazione deve diventare un polinomio di primo grado');
  const o = { xmin: -4, xmax: 4, ymin: -3, ymax: 7 };
  // Niente « −3 » sull'asse x: lì sotto passa la retta.
  const p = piano(360, 330, { ...o, numeriX: [-1, 1, 3], numeriY: [-2, 4, 6] });
  p.retta(num[0], num[1], { tinta: 'blu', spessore: 2.6 });
  for (const e of esclusi) {
    const y = valore(num, e);
    p.punto(e, y, { tinta: 'rosso', r: 5.5, vuoto: true });
    p.grezza(scritta(p.X(e) + 12, p.Y(y) + 14, `x ≠ ${numero(e)}`, { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  }
  // In basso a destra: la retta sale da sinistra, lì non passa niente.
  p.grezza(scritta(p.X(3.9), p.Y(-1.3), 'y = (x² − 4) / (x − 2)', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  p.grezza(scritta(p.X(3.9), p.Y(-2.2), `= x + ${num[1]}`, { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  registra('mat-alg-frazioni-algebriche', p.fine({ chiave: 'mat.alg.frazioniDid' }));
}

// ---------------------------------------------------------------------------
// 148. Somma di frazioni algebriche: i quattro passi
// ---------------------------------------------------------------------------

export const Y_PASSI = [16, 86, 156, 226];
{
  const prims: Prim[] = [];
  PASSI.forEach((s, i) => {
    const y = Y_PASSI[i];
    prims.push(rett(50, y, 450, y + 46, i === PASSI.length - 1 ? 'pienoVerde' : 'pieno', i === PASSI.length - 1 ? 'verde' : 'blu'));
    prims.push({ t: 'cerchio', c: P(24, y + 23), r: 13, bordo: 'viola', spessore: 2 });
    prims.push(scritta(24, y + 23, String(i + 1), { corpo: 13, tinta: 'viola' }));
    prims.push(scritta(250, y + 23, s.testo, { chiave: s.chiave, corpo: 14 }));
    if (i + 1 < PASSI.length) prims.push({ t: 'freccia', da: P(250, y + 50), a: P(250, y + 66), tinta: 'base', spessore: 2 });
  });
  registra('mat-alg-frazioni-operazioni', fig(470, 288, prims, 'mat.alg.passiDid'));
}

// ---------------------------------------------------------------------------
// La figura dell'esercizio: un lato da trovare
// ---------------------------------------------------------------------------

{
  const { s, p, lato, x: X, unita } = ESERCIZIO_AREA;
  const altro = p / lato;
  if (!Number.isInteger(altro) || lato + altro !== s) throw new Error('i dati dell’esercizio non tornano');
  if (valore(espandi([1, lato], [1, altro]), 1) !== valore([1, s, p], 1)) throw new Error('scomposizione sbagliata');
  const prims = rettangoloArea(40, 40, X, unita, lato, altro, { scritte: false, latoIgnoto: true });
  registra('es-mat-alg-area', fig(300, 240, prims));
}
