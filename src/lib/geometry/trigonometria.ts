// Gli attrezzi del 2º anno di liceo: trigonometria e goniometria.
//
// Gradi e radianti, archi e settori, il triangolo rettangolo, le pendenze, i
// valori esatti, la circonferenza goniometrica (quadranti, segni, angoli
// associati), le sinusoidi a · sin(b · x), le equazioni elementari, le formule
// di addizione e duplicazione, i teoremi dei seni e del coseno.
//
// Il triangolo rettangolo non ha un risolutore nuovo: è quello che l'app usa
// già nel laboratorio di trigonometria (math/trig.ts). I test rifanno ogni
// conto per un'altra strada (coordinate, triangoli costruiti nel piano).
import { solveRightTriangle, type RightTriangle } from '../math/trig';

// Un numero ripulito dagli errori di arrotondamento della macchina: asin(0,5)
// dà 30,000000000000004 gradi, e un'equazione deve dire 30.
function pulito(v: number): number {
  const r = Math.round(v * 1e9) / 1e9;
  return Object.is(r, -0) ? 0 : r;
}

function mcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

// ---------------------------------------------------------------------------
// Gradi e radianti
// ---------------------------------------------------------------------------

export function radianti(gradi: number): number {
  return (gradi * Math.PI) / 180;
}

export function gradi(rad: number): number {
  return (rad * 180) / Math.PI;
}

// Un angolo in gradi interi scritto come frazione di π: 60° = π/3 dà [1, 3],
// 270° = 3π/2 dà [3, 2], 0° dà [0, 1]. Così le lezioni e le figure scrivono
// π/6 e non 0,5236.
export function frazioneDiPi(g: number): [number, number] {
  if (!Number.isInteger(g)) throw new Error('frazioneDiPi: servono gradi interi');
  if (g === 0) return [0, 1];
  const m = mcd(g, 180);
  return [g / m, 180 / m];
}

// La stessa frazione scritta come la scrive la lavagna: π/3, 3π/2, π, 2π, −π/6.
export function scriviPi(g: number): string {
  const [n, d] = frazioneDiPi(g);
  if (n === 0) return '0';
  const segno = n < 0 ? '−' : '';
  const k = Math.abs(n);
  const num = k === 1 ? 'π' : `${k}π`;
  return d === 1 ? `${segno}${num}` : `${segno}${num}/${d}`;
}

// La lunghezza di un arco e l'area di un settore: con l'angolo in radianti
// le formule non hanno più bisogno di 360°.
export function arco(r: number, rad: number): number {
  if (!(r > 0)) throw new Error('arco: il raggio deve essere positivo');
  return r * rad;
}

export function settore(r: number, rad: number): number {
  if (!(r > 0)) throw new Error('settore: il raggio deve essere positivo');
  return (r * r * rad) / 2;
}

// ---------------------------------------------------------------------------
// Il triangolo rettangolo (dal risolutore del laboratorio)
// ---------------------------------------------------------------------------

// a = cateto opposto ad α, b = cateto adiacente, c = ipotenusa; angoli in gradi.
export type Rettangolo = RightTriangle;

export function rettangoloDaCateti(a: number, b: number): Rettangolo {
  return solveRightTriangle('cateti', { a, b }).result;
}

export function rettangoloDaIpotenusa(c: number, alfa: number): Rettangolo {
  return solveRightTriangle('ipotenusa-angolo', { c, alpha: alfa }).result;
}

export function rettangoloDaCateto(a: number, alfa: number): Rettangolo {
  return solveRightTriangle('cateto-angolo', { a, alpha: alfa }).result;
}

// Seno, coseno e tangente letti nel triangolo rettangolo: dipendono solo
// dall'angolo, perché triangoli con gli stessi angoli sono simili.
export function rapporti(t: Rettangolo): { sin: number; cos: number; tan: number } {
  return { sin: t.a / t.c, cos: t.b / t.c, tan: t.a / t.b };
}

// Una pendenza stradale in percento è la tangente dell'angolo, per 100.
export function angoloDaPendenza(percento: number): number {
  if (!(percento >= 0)) throw new Error('angoloDaPendenza: pendenza negativa');
  return gradi(Math.atan(percento / 100));
}

export function pendenzaDaAngolo(g: number): number {
  if (!(g >= 0 && g < 90)) throw new Error('pendenzaDaAngolo: angolo fuori da [0°, 90°)');
  return 100 * Math.tan(radianti(g));
}

// ---------------------------------------------------------------------------
// I valori esatti
// ---------------------------------------------------------------------------

// Seno, coseno e tangente degli angoli che si ricavano dal quadrato e dal
// triangolo equilatero. La tangente di 90° non esiste: null.
export const VALORI_ESATTI: Record<number, { sin: string; cos: string; tan: string | null }> = {
  0: { sin: '0', cos: '1', tan: '0' },
  30: { sin: '1/2', cos: '√3/2', tan: '√3/3' },
  45: { sin: '√2/2', cos: '√2/2', tan: '1' },
  60: { sin: '√3/2', cos: '1/2', tan: '√3' },
  90: { sin: '1', cos: '0', tan: null },
};

// Il valore numerico di una scrittura come « √3/2 », « 1/2 » o « √3 ».
export function valoreDi(scrittura: string): number {
  const m = /^(?:(\d*)√(\d+)|(\d+))(?:\/(\d+))?$/.exec(scrittura);
  if (!m) throw new Error(`valoreDi: scrittura sconosciuta « ${scrittura} »`);
  const num = m[2] !== undefined ? (m[1] ? Number(m[1]) : 1) * Math.sqrt(Number(m[2])) : Number(m[3]);
  return num / (m[4] ? Number(m[4]) : 1);
}

// ---------------------------------------------------------------------------
// La circonferenza goniometrica
// ---------------------------------------------------------------------------

// Un angolo riportato fra 0° (compreso) e 360° (escluso).
export function riduci(g: number): number {
  // Prima si ripulisce, poi si toglie il giro: 359,9999999999 diventa 360 e
  // quindi 0, invece di restare un 360 che non è fra 0° e 360°.
  const r = pulito(((pulito(g) % 360) + 360) % 360);
  return r === 360 ? 0 : r;
}

// Il punto della circonferenza di raggio 1: (cos α, sin α).
export function puntoGoniometrico(g: number): { x: number; y: number } {
  const r = radianti(g);
  return { x: pulito(Math.cos(r)), y: pulito(Math.sin(r)) };
}

// Il quadrante: 1, 2, 3 o 4; 0 se il punto sta su un asse.
export function quadrante(g: number): 0 | 1 | 2 | 3 | 4 {
  const r = riduci(g);
  if (r % 90 === 0) return 0;
  return (Math.floor(r / 90) + 1) as 1 | 2 | 3 | 4;
}

// I segni di seno, coseno e tangente; la tangente è null dove il coseno è 0.
export function segni(g: number): { sin: -1 | 0 | 1; cos: -1 | 0 | 1; tan: -1 | 0 | 1 | null } {
  const { x, y } = puntoGoniometrico(g);
  const s = (v: number): -1 | 0 | 1 => (v > 0 ? 1 : v < 0 ? -1 : 0);
  return { sin: s(y), cos: s(x), tan: x === 0 ? null : s(y / x) };
}

// Gli angoli associati ad α, quelli che hanno seno e coseno uguali o opposti.
export function associati(alfa: number): { opposto: number; supplementare: number; complementare: number; piuPiatto: number; piuGiro: number } {
  return { opposto: -alfa, supplementare: 180 - alfa, complementare: 90 - alfa, piuPiatto: 180 + alfa, piuGiro: alfa + 360 };
}

// Dal seno (e dal quadrante) agli altri due, con sin² + cos² = 1.
export function dalSeno(s: number, quad: 1 | 2 | 3 | 4): { cos: number; tan: number } {
  if (!(s >= -1 && s <= 1)) throw new Error('dalSeno: un seno sta fra −1 e 1');
  if ((quad <= 2 && s < 0) || (quad >= 3 && s > 0)) throw new Error('dalSeno: il segno del seno non va con il quadrante');
  const c = Math.sqrt(1 - s * s) * (quad === 1 || quad === 4 ? 1 : -1);
  if (c === 0) throw new Error('dalSeno: con il coseno nullo la tangente non esiste');
  return { cos: c, tan: s / c };
}

// ---------------------------------------------------------------------------
// Le funzioni goniometriche
// ---------------------------------------------------------------------------

// y = a · sin(b · x): l'ampiezza è |a|, il periodo 2π/|b| (in gradi 360°/|b|).
export function sinusoide(a: number, b: number): { ampiezza: number; periodo: number; periodoGradi: number } {
  if (a === 0 || b === 0) throw new Error('sinusoide: a e b devono essere diversi da 0');
  return { ampiezza: Math.abs(a), periodo: (2 * Math.PI) / Math.abs(b), periodoGradi: 360 / Math.abs(b) };
}

// Le soluzioni fra 0° e 360° (escluso) delle equazioni elementari, ordinate.
function ordinate(v: number[]): number[] {
  return [...new Set(v.map(riduci))].sort((p, q) => p - q);
}

export function soluzioniSeno(k: number): number[] {
  if (k < -1 || k > 1) return [];
  const a = gradi(Math.asin(k));
  return ordinate([a, 180 - a]);
}

export function soluzioniCoseno(k: number): number[] {
  if (k < -1 || k > 1) return [];
  const a = gradi(Math.acos(k));
  return ordinate([a, 360 - a]);
}

export function soluzioniTangente(k: number): number[] {
  const a = gradi(Math.atan(k));
  return ordinate([a, a + 180]);
}

// Le funzioni inverse, in gradi, con i loro codomini: arcsin e arctan in
// [−90°, 90°], arccos in [0°, 180°].
export function arcoseno(k: number): number {
  if (k < -1 || k > 1) throw new Error('arcoseno: fuori da [−1, 1]');
  return pulito(gradi(Math.asin(k)));
}

export function arcocoseno(k: number): number {
  if (k < -1 || k > 1) throw new Error('arcocoseno: fuori da [−1, 1]');
  return pulito(gradi(Math.acos(k)));
}

export function arcotangente(k: number): number {
  return pulito(gradi(Math.atan(k)));
}

// Le formule di addizione e di duplicazione, scritte come si scrivono alla
// lavagna (angoli in gradi).
export function sinSomma(a: number, b: number): number {
  const [x, y] = [radianti(a), radianti(b)];
  return Math.sin(x) * Math.cos(y) + Math.cos(x) * Math.sin(y);
}

export function cosSomma(a: number, b: number): number {
  const [x, y] = [radianti(a), radianti(b)];
  return Math.cos(x) * Math.cos(y) - Math.sin(x) * Math.sin(y);
}

export function sinDoppio(a: number): number {
  const x = radianti(a);
  return 2 * Math.sin(x) * Math.cos(x);
}

export function cosDoppio(a: number): number {
  const x = radianti(a);
  return Math.cos(x) ** 2 - Math.sin(x) ** 2;
}

// ---------------------------------------------------------------------------
// I triangoli qualsiasi
// ---------------------------------------------------------------------------

// Teorema del coseno: il lato opposto all'angolo γ compreso fra a e b.
export function latoCoseno(a: number, b: number, gamma: number): number {
  if (!(a > 0 && b > 0)) throw new Error('latoCoseno: lati positivi');
  if (!(gamma > 0 && gamma < 180)) throw new Error('latoCoseno: angolo fra 0° e 180°');
  return Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(radianti(gamma)));
}

// Teorema del coseno al contrario: l'angolo opposto al lato c.
export function angoloCoseno(a: number, b: number, c: number): number {
  if (!(a > 0 && b > 0 && c > 0)) throw new Error('angoloCoseno: lati positivi');
  if (!(a + b > c && a + c > b && b + c > a)) throw new Error('angoloCoseno: il triangolo non esiste');
  return pulito(gradi(Math.acos((a * a + b * b - c * c) / (2 * a * b))));
}

// Teorema dei seni: il lato opposto a β, conoscendo a e il suo angolo α.
export function latoSeni(a: number, alfa: number, beta: number): number {
  if (!(a > 0)) throw new Error('latoSeni: lato positivo');
  if (!(alfa > 0 && beta > 0 && alfa + beta < 180)) throw new Error('latoSeni: angoli impossibili');
  return (a * Math.sin(radianti(beta))) / Math.sin(radianti(alfa));
}

// Il caso « due lati e l'angolo opposto a uno dei due »: dati a, α (opposto ad
// a) e b, possono esserci 0, 1 o 2 triangoli. Per ognuno: β, γ e il terzo lato c.
export function triangoliSSA(a: number, alfa: number, b: number): { beta: number; gamma: number; c: number }[] {
  if (!(a > 0 && b > 0)) throw new Error('triangoliSSA: lati positivi');
  if (!(alfa > 0 && alfa < 180)) throw new Error('triangoliSSA: angolo fra 0° e 180°');
  const s = (b * Math.sin(radianti(alfa))) / a;
  if (s > 1 + 1e-12) return [];
  // Vicino a 1 l'arcoseno è delicatissimo: sin β = 0,9999999999999999 darebbe
  // β = 89,9999988° e due triangoli quasi uguali invece del triangolo
  // rettangolo unico. Un seno che differisce da 1 solo per l'arrotondamento è 1.
  const b1 = s > 1 - 1e-12 ? 90 : pulito(gradi(Math.asin(s)));
  const candidati = b1 === 90 ? [90] : [b1, pulito(180 - b1)];
  return candidati
    .filter((beta) => alfa + beta < 180 - 1e-9)
    .map((beta) => {
      const gamma = pulito(180 - alfa - beta);
      return { beta, gamma, c: latoSeni(a, alfa, gamma) };
    });
}

// Il diametro della circonferenza circoscritta: a / sin α = 2R.
export function raggioCircoscritto(a: number, alfa: number): number {
  if (!(a > 0 && alfa > 0 && alfa < 180)) throw new Error('raggioCircoscritto: dati impossibili');
  return a / (2 * Math.sin(radianti(alfa)));
}

// L'area con due lati e l'angolo compreso: ½ · a · b · sin γ.
export function areaLAL(a: number, b: number, gamma: number): number {
  if (!(a > 0 && b > 0 && gamma > 0 && gamma < 180)) throw new Error('areaLAL: dati impossibili');
  return (a * b * Math.sin(radianti(gamma))) / 2;
}
