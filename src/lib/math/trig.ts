// Triangoli rettangoli con seno, coseno e tangente (SOH-CAH-TOA), con i passaggi spiegati.
import { localizeDecimal, type Solved, type Step } from './numbers';

// I passaggi portano la chiave del dizionario, non la frase: la stessa spiegazione
// esiste così nelle quattro lingue. Gli errori portano la chiave come messaggio, e la
// schermata la passa a t(): se mancasse, t() mostra la chiave invece di sparire.

// a = cateto opposto ad alpha, b = cateto adiacente ad alpha, c = ipotenusa, angoli in gradi.
export type RightTriangle = { a: number; b: number; c: number; alpha: number; beta: number };

export type TriangleMode = 'ipotenusa-angolo' | 'cateti' | 'cateto-angolo';

const toRad = (deg: number): number => (deg * Math.PI) / 180;
const toDeg = (rad: number): number => (rad * 180) / Math.PI;
const two = (x: number): string => localizeDecimal((Math.round(x * 100) / 100).toString());

function checkAngle(alpha: number): void {
  if (!(alpha > 0 && alpha < 90)) throw new Error('trig.err.angle');
}

// errorKey è la chiave della frase intera, una per ogni lato: così la traduzione può
// mettere il nome del lato dove la sua lingua lo richiede.
function checkLength(x: number, errorKey: string): void {
  if (!(x > 0)) throw new Error(errorKey);
}

export function solveRightTriangle(
  mode: TriangleMode,
  values: { c?: number; a?: number; b?: number; alpha?: number },
): Solved<RightTriangle> {
  if (mode === 'ipotenusa-angolo') {
    const c = values.c ?? NaN;
    const alpha = values.alpha ?? NaN;
    checkLength(c, 'trig.err.hyp');
    checkAngle(alpha);
    const a = c * Math.sin(toRad(alpha));
    const b = c * Math.cos(toRad(alpha));
    const beta = 90 - alpha;
    const steps: Step[] = [
      { key: 'trig.s.hyp.given', values: { c: two(c), alpha: two(alpha) } },
      { key: 'trig.s.hyp.sin', values: { c: two(c), alpha: two(alpha), a: two(a) } },
      { key: 'trig.s.hyp.cos', values: { c: two(c), alpha: two(alpha), b: two(b) } },
      { key: 'trig.s.beta', values: { alpha: two(alpha), beta: two(beta) } },
      { key: 'trig.s.pythCheck', values: { sum: two(a * a + b * b), c2: two(c * c) } },
    ];
    return { result: { a, b, c, alpha, beta }, steps };
  }

  if (mode === 'cateti') {
    const a = values.a ?? NaN;
    const b = values.b ?? NaN;
    checkLength(a, 'trig.err.legA');
    checkLength(b, 'trig.err.legB');
    const c = Math.sqrt(a * a + b * b);
    const alpha = toDeg(Math.atan(a / b));
    const beta = 90 - alpha;
    const steps: Step[] = [
      { key: 'trig.s.legs.given', values: { a: two(a), b: two(b) } },
      { key: 'trig.s.legs.pyth', values: { a: two(a), b: two(b), sum: two(a * a + b * b) } },
      { key: 'trig.s.legs.c', values: { sum: two(a * a + b * b), c: two(c) } },
      { key: 'trig.s.legs.tan', values: { a: two(a), b: two(b), ratio: two(a / b) } },
      { key: 'trig.s.legs.alpha', values: { ratio: two(a / b), alpha: two(alpha), beta: two(beta) } },
    ];
    return { result: { a, b, c, alpha, beta }, steps };
  }

  // Cateto opposto a alpha e angolo alpha.
  const a = values.a ?? NaN;
  const alpha = values.alpha ?? NaN;
  checkLength(a, 'trig.err.legA');
  checkAngle(alpha);
  const b = a / Math.tan(toRad(alpha));
  const c = a / Math.sin(toRad(alpha));
  const beta = 90 - alpha;
  const steps: Step[] = [
    { key: 'trig.s.leg.given', values: { a: two(a), alpha: two(alpha) } },
    { key: 'trig.s.leg.tan', values: { a: two(a), alpha: two(alpha), b: two(b) } },
    { key: 'trig.s.leg.sin', values: { a: two(a), alpha: two(alpha), c: two(c) } },
    { key: 'trig.s.leg.beta', values: { beta: two(beta) } },
    { key: 'trig.s.pythCheck', values: { sum: two(a * a + b * b), c2: two(c * c) } },
  ];
  return { result: { a, b, c, alpha, beta }, steps };
}
