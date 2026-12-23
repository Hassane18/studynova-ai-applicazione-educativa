// Costruzioni con riga (senza numeri) e compasso, passo dopo passo.
// Ogni passo mostra tutto ciò che è stato disegnato fino a quel momento.
import { COLORS, type Prim } from './prims';
import {
  add,
  angleBisector,
  circleCircle,
  circleLine,
  dist,
  distPointLine,
  dot,
  lineThrough,
  midpoint,
  sub,
  unit,
  type Line,
  type P,
} from './vec';

export type ConstructionKind = 'mediatrice' | 'bisettrice' | 'perpendicolare' | 'equilatero';
export type BaseName = 'A' | 'B' | 'C' | 'P';
export type Base = Record<BaseName, P>;

export const CONSTRUCTIONS: { kind: ConstructionKind; titleKey: string; uses: BaseName[]; introKey: string }[] = [
  { kind: 'mediatrice', titleKey: 'geo.c.mediatrice.title', uses: ['A', 'B'], introKey: 'geo.c.mediatrice.intro' },
  { kind: 'bisettrice', titleKey: 'geo.c.bisettrice.title', uses: ['A', 'B', 'C'], introKey: 'geo.c.bisettrice.intro' },
  { kind: 'perpendicolare', titleKey: 'geo.c.perpendicolare.title', uses: ['A', 'B', 'P'], introKey: 'geo.c.perpendicolare.intro' },
  { kind: 'equilatero', titleKey: 'geo.c.equilatero.title', uses: ['A', 'B'], introKey: 'geo.c.equilatero.intro' },
];

// textKey è una chiave del dizionario (src/lib/i18n/dict.ts): il testo del passo
// viene tradotto a schermo, così la costruzione si legge in tutte e quattro le lingue.
export type Stage = { textKey: string; prims: Prim[] };

export type ConstructionResult = {
  stages: Stage[];
  // Il risultato finale, per verificarlo nei test e per evidenziarlo a schermo.
  result: { kind: 'line'; line: Line } | { kind: 'polygon'; pts: P[] };
};

function basePoint(name: BaseName, p: P, draggable: boolean): Prim {
  return { kind: 'point', p, label: name, id: draggable ? name : undefined, draggable, color: COLORS.point };
}

function markPoint(label: string, p: P): Prim {
  return { kind: 'point', p, label, color: COLORS.center };
}

export function buildConstruction(kind: ConstructionKind, base: Base): ConstructionResult {
  switch (kind) {
    case 'mediatrice':
      return mediatrice(base);
    case 'bisettrice':
      return bisettrice(base);
    case 'perpendicolare':
      return perpendicolare(base);
    case 'equilatero':
      return equilatero(base);
  }
}

// Mediatrice: due cerchi di uguale raggio, centrati in A e in B, si tagliano in P e Q. La retta PQ è la mediatrice.
function mediatrice(base: Base): ConstructionResult {
  const { A, B } = base;
  const d = dist(A, B);
  const R = 0.65 * d; // più di metà di AB, ma non così grande da uscire dal disegno
  const shown: Prim[] = [basePoint('A', A, true), basePoint('B', B, true)];
  const stages: Stage[] = [];

  shown.push({ kind: 'circle', c: A, r: R, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.mediatrice.s1', prims: [...shown] });

  shown.push({ kind: 'circle', c: B, r: R, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.mediatrice.s2', prims: [...shown] });

  const [P1, P2] = circleCircle(A, R, B, R);
  shown.push(markPoint('P', P1), markPoint('Q', P2));
  stages.push({ textKey: 'geo.c.mediatrice.s3', prims: [...shown] });

  const line = lineThrough(P1, P2);
  const M = midpoint(A, B);
  shown.push({ kind: 'line', p: line.p, d: line.d, color: COLORS.line }, markPoint('M', M));
  stages.push({
    textKey: 'geo.c.mediatrice.s4',
    prims: [...shown],
  });

  return { stages, result: { kind: 'line', line } };
}

// Bisettrice: un cerchio con centro B taglia i lati in D ed E. Due cerchi con centro D ed E e raggio DE si tagliano in F, dentro l'angolo.
function bisettrice(base: Base): ConstructionResult {
  const { A, B, C } = base;
  const R = 0.6 * Math.min(dist(B, A), dist(B, C));
  const shown: Prim[] = [basePoint('A', A, true), basePoint('B', B, true), basePoint('C', C, true)];
  const stages: Stage[] = [];

  shown.push({ kind: 'segment', a: B, b: A, color: COLORS.guide }, { kind: 'segment', a: B, b: C, color: COLORS.guide });
  shown.push({ kind: 'circle', c: B, r: R, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.bisettrice.s1', prims: [...shown] });

  const onRay = (origin: P, through: P, pts: P[]): P => {
    const ok = pts.filter((q) => dot(sub(q, origin), sub(through, origin)) > 0);
    if (ok.length === 0) throw new Error('geo.c.err.noCutSide');
    return ok[0];
  };
  const D = onRay(B, A, circleLine(B, R, lineThrough(B, A)));
  const E = onRay(B, C, circleLine(B, R, lineThrough(B, C)));
  shown.push(markPoint('D', D), markPoint('E', E));
  stages.push({ textKey: 'geo.c.bisettrice.s2', prims: [...shown] });

  const rr = dist(D, E);
  shown.push({ kind: 'circle', c: D, r: rr, color: COLORS.guide, dashed: true });
  shown.push({ kind: 'circle', c: E, r: rr, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.bisettrice.s3', prims: [...shown] });

  const inside = add(unit(sub(A, B)), unit(sub(C, B)));
  const crossing = circleCircle(D, rr, E, rr).filter((q) => dot(sub(q, B), inside) > 0);
  if (crossing.length === 0) throw new Error('geo.c.err.noMeetInside');
  const F = crossing[0];
  shown.push(markPoint('F', F));
  stages.push({ textKey: 'geo.c.bisettrice.s4', prims: [...shown] });

  const line = angleBisector(A, B, C);
  shown.push({ kind: 'line', p: B, d: line.d, color: COLORS.line });
  stages.push({ textKey: 'geo.c.bisettrice.s5', prims: [...shown] });

  return { stages, result: { kind: 'line', line } };
}

// Perpendicolare: un cerchio con centro P taglia la retta AB in X e Y. Due cerchi con centro X e Y e raggio XY si tagliano in Q1 e Q2. La retta Q1Q2 passa per P ed è perpendicolare ad AB.
function perpendicolare(base: Base): ConstructionResult {
  const { A, B, P } = base;
  const lineAB = lineThrough(A, B);
  const h = distPointLine(P, lineAB);
  if (h < 1e-6) throw new Error('geo.c.err.pOnLine');
  const r = 1.25 * h; // più grande della distanza di P dalla retta: il cerchio la taglia
  const shown: Prim[] = [basePoint('A', A, true), basePoint('B', B, true), basePoint('P', P, true)];
  const stages: Stage[] = [];

  shown.push({ kind: 'line', p: lineAB.p, d: lineAB.d, color: COLORS.guide });
  shown.push({ kind: 'circle', c: P, r, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.perpendicolare.s1', prims: [...shown] });

  const cut = circleLine(P, r, lineAB);
  if (cut.length < 2) throw new Error('geo.c.err.noTwoCuts');
  const [X, Y] = cut;
  shown.push(markPoint('X', X), markPoint('Y', Y));
  stages.push({ textKey: 'geo.c.perpendicolare.s2', prims: [...shown] });

  const rr = dist(X, Y);
  shown.push({ kind: 'circle', c: X, r: rr, color: COLORS.guide, dashed: true });
  shown.push({ kind: 'circle', c: Y, r: rr, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.perpendicolare.s3', prims: [...shown] });

  const [Q1, Q2] = circleCircle(X, rr, Y, rr);
  shown.push(markPoint('Q', Q1), markPoint('R', Q2));
  stages.push({ textKey: 'geo.c.perpendicolare.s4', prims: [...shown] });

  const line = lineThrough(Q1, Q2);
  shown.push({ kind: 'line', p: line.p, d: line.d, color: COLORS.line });
  stages.push({ textKey: 'geo.c.perpendicolare.s5', prims: [...shown] });

  return { stages, result: { kind: 'line', line } };
}

// Equilatero: due cerchi con centro in A e in B e raggio AB si tagliano in C (da una parte della retta AB). ABC ha tre lati uguali.
function equilatero(base: Base): ConstructionResult {
  const { A, B } = base;
  const d = dist(A, B);
  const shown: Prim[] = [basePoint('A', A, true), basePoint('B', B, true)];
  const stages: Stage[] = [];

  shown.push({ kind: 'segment', a: A, b: B, color: COLORS.segment });
  shown.push({ kind: 'circle', c: A, r: d, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.equilatero.s1', prims: [...shown] });

  shown.push({ kind: 'circle', c: B, r: d, color: COLORS.guide, dashed: true });
  stages.push({ textKey: 'geo.c.equilatero.s2', prims: [...shown] });

  const side = circleCircle(A, d, B, d).filter((q) => (B.x - A.x) * (q.y - A.y) - (B.y - A.y) * (q.x - A.x) > 0);
  if (side.length === 0) throw new Error('geo.c.err.noMeet');
  const C = side[0];
  shown.push(markPoint('C', C));
  stages.push({ textKey: 'geo.c.equilatero.s3', prims: [...shown] });

  shown.push({ kind: 'polygon', pts: [A, B, C], color: COLORS.polygon, fill: 'rgba(37,99,235,0.10)' });
  stages.push({ textKey: 'geo.c.equilatero.s4', prims: [...shown] });

  return { stages, result: { kind: 'polygon', pts: [A, B, C] } };
}
