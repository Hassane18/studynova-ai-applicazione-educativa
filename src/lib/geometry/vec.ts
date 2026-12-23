// Geometria del piano. Coordinate in centimetri: l'asse x va a destra, l'asse y va in alto (come in classe).
// Gli errori portano la chiave del dizionario (geo.err.*) come messaggio, non la
// frase già scritta: la schermata la passa a t(), così esiste nelle quattro lingue.
// Funzioni pure, senza React: si possono verificare con i test.

export type P = { x: number; y: number };
export type Line = { p: P; d: P }; // retta: un punto p e una direzione d (d non nulla)
export type Box = { xmin: number; xmax: number; ymin: number; ymax: number };

const EPS = 1e-9;

export const pt = (x: number, y: number): P => ({ x, y });
export const add = (a: P, b: P): P => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: P, k: number): P => ({ x: a.x * k, y: a.y * k });
export const dot = (a: P, b: P): number => a.x * b.x + a.y * b.y;
export const cross = (a: P, b: P): number => a.x * b.y - a.y * b.x;
export const norm = (a: P): number => Math.hypot(a.x, a.y);
export const dist = (a: P, b: P): number => norm(sub(a, b));
export const midpoint = (a: P, b: P): P => scale(add(a, b), 0.5);
// Ruota un vettore di 90° in senso antiorario.
export const perp = (v: P): P => ({ x: -v.y, y: v.x });

export function unit(v: P): P {
  const n = norm(v);
  if (n < EPS) throw new Error('geo.err.zeroDirection');
  return scale(v, 1 / n);
}

// Ampiezza dell'angolo con vertice v tra i punti a e b, in gradi (0°–180°).
export function angleAt(a: P, v: P, b: P): number {
  const u = sub(a, v);
  const w = sub(b, v);
  const nu = norm(u);
  const nw = norm(w);
  if (nu < EPS || nw < EPS) throw new Error('geo.err.samePointAngle');
  const cosine = Math.max(-1, Math.min(1, dot(u, w) / (nu * nw)));
  return (Math.acos(cosine) * 180) / Math.PI;
}

export function lineThrough(a: P, b: P): Line {
  if (dist(a, b) < EPS) throw new Error('geo.err.twoPointsLine');
  return { p: a, d: sub(b, a) };
}

// Punto in comune tra due rette, oppure null se sono parallele.
export function intersectLines(l1: Line, l2: Line): P | null {
  const den = cross(l1.d, l2.d);
  if (Math.abs(den) < EPS) return null;
  const t = cross(sub(l2.p, l1.p), l2.d) / den;
  return add(l1.p, scale(l1.d, t));
}

// Piede della perpendicolare da q alla retta l: il punto della retta più vicino a q.
export function footOnLine(q: P, l: Line): P {
  const t = dot(sub(q, l.p), l.d) / dot(l.d, l.d);
  return add(l.p, scale(l.d, t));
}

export function distPointLine(q: P, l: Line): number {
  return Math.abs(cross(l.d, sub(q, l.p))) / norm(l.d);
}

export function distPointSegment(q: P, a: P, b: P): number {
  const ab = sub(b, a);
  const len2 = dot(ab, ab);
  if (len2 < EPS) return dist(q, a);
  const t = Math.max(0, Math.min(1, dot(sub(q, a), ab) / len2));
  return dist(q, add(a, scale(ab, t)));
}

// Asse del segmento ab: passa per il punto medio ed è perpendicolare ad ab.
export function perpendicularBisector(a: P, b: P): Line {
  return { p: midpoint(a, b), d: perp(sub(b, a)) };
}

// Bisettrice dell'angolo avab: la somma dei due versori punta lungo la bisettrice.
export function angleBisector(a: P, v: P, b: P): Line {
  const s = add(unit(sub(a, v)), unit(sub(b, v)));
  if (norm(s) < 1e-9) return { p: v, d: perp(unit(sub(a, v))) }; // angolo piatto
  return { p: v, d: s };
}

// Retta per q perpendicolare a l.
export function perpendicularThrough(q: P, l: Line): Line {
  return { p: q, d: perp(l.d) };
}

// Altezza uscente dal vertice: perpendicolare al lato opposto (opp1 opp2).
export function altitudeLine(vertex: P, opp1: P, opp2: P): Line {
  return { p: vertex, d: perp(sub(opp2, opp1)) };
}

// Circocentro: intersezione degli assi dei lati. Null se i punti sono allineati.
export function circumcenter(a: P, b: P, c: P): P | null {
  return intersectLines(perpendicularBisector(a, b), perpendicularBisector(b, c));
}

// Incentro: media dei vertici pesata con i lati opposti.
export function incenter(a: P, b: P, c: P): P {
  const la = dist(b, c);
  const lb = dist(c, a);
  const lc = dist(a, b);
  const s = la + lb + lc;
  if (s < EPS) throw new Error('geo.err.samePointTriangle');
  return scale(add(add(scale(a, la), scale(b, lb)), scale(c, lc)), 1 / s);
}

// Baricentro: media dei tre vertici.
export function centroid(a: P, b: P, c: P): P {
  return scale(add(add(a, b), c), 1 / 3);
}

// Ortocentro: intersezione di due altezze.
export function orthocenter(a: P, b: P, c: P): P | null {
  return intersectLines(altitudeLine(a, b, c), altitudeLine(b, c, a));
}

export function triangleArea(a: P, b: P, c: P): number {
  return Math.abs(cross(sub(b, a), sub(c, a))) / 2;
}

// Formula dei lacci (shoelace): area di un poligono semplice.
export function polygonArea(pts: P[]): number {
  let twice = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    twice += p.x * q.y - q.x * p.y;
  }
  return Math.abs(twice) / 2;
}

export function polygonPerimeter(pts: P[]): number {
  let total = 0;
  for (let i = 0; i < pts.length; i++) total += dist(pts[i], pts[(i + 1) % pts.length]);
  return total;
}

export type TriangleInfo = {
  sides: [number, number, number]; // a = BC, b = CA, c = AB
  angles: [number, number, number]; // angoli in A, B, C
  sizeKind: 'equilatero' | 'isoscele' | 'scaleno';
  angleKind: 'acutangolo' | 'rettangolo' | 'ottusangolo';
  area: number;
  perimeter: number;
  circumradius: number;
  inradius: number;
};

// Classifica il triangolo. Con piccole differenze (lati entro l'1%, angolo entro 0,5°) lo considera uguale.
export function triangleInfo(a: P, b: P, c: P): TriangleInfo {
  const area = triangleArea(a, b, c);
  if (area < 1e-9) throw new Error('geo.err.collinear');
  const la = dist(b, c);
  const lb = dist(c, a);
  const lc = dist(a, b);
  const angA = angleAt(b, a, c);
  const angB = angleAt(c, b, a);
  const angC = angleAt(a, c, b);
  const same = (x: number, y: number) => Math.abs(x - y) <= 0.01 * Math.max(x, y);
  const sizeKind =
    same(la, lb) && same(lb, lc) ? 'equilatero' : same(la, lb) || same(lb, lc) || same(la, lc) ? 'isoscele' : 'scaleno';
  const maxAng = Math.max(angA, angB, angC);
  const angleKind = Math.abs(maxAng - 90) <= 0.5 ? 'rettangolo' : maxAng > 90 ? 'ottusangolo' : 'acutangolo';
  const perimeter = la + lb + lc;
  return {
    sides: [la, lb, lc],
    angles: [angA, angB, angC],
    sizeKind,
    angleKind,
    area,
    perimeter,
    circumradius: (la * lb * lc) / (4 * area),
    inradius: (2 * area) / perimeter,
  };
}

// Punti in comune tra due cerchi. Vuoto se non si incontrano.
export function circleCircle(c1: P, r1: number, c2: P, r2: number): P[] {
  const d = dist(c1, c2);
  if (d < EPS) return [];
  if (d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const u = scale(sub(c2, c1), 1 / d);
  const base = add(c1, scale(u, a));
  if (h < 1e-9) return [base];
  const off = scale(perp(u), h);
  return [add(base, off), sub(base, off)];
}

// Punti in comune tra un cerchio e una retta (0, 1 o 2 punti).
export function circleLine(c: P, r: number, l: Line): P[] {
  const a = dot(l.d, l.d);
  const f = sub(l.p, c);
  const b = 2 * dot(f, l.d);
  const k = dot(f, f) - r * r;
  const disc = b * b - 4 * a * k;
  if (disc < -1e-12) return [];
  if (disc < 1e-12) return [add(l.p, scale(l.d, -b / (2 * a)))];
  const s = Math.sqrt(disc);
  return [add(l.p, scale(l.d, (-b - s) / (2 * a))), add(l.p, scale(l.d, (-b + s) / (2 * a)))];
}

// Trasformazioni del piano.
export const translatePt = (p: P, v: P): P => add(p, v);

// Rotazione attorno a c, in senso antiorario (come nel piano matematico).
export function rotatePt(p: P, c: P, degrees: number): P {
  const t = (degrees * Math.PI) / 180;
  const cs = Math.cos(t);
  const sn = Math.sin(t);
  const q = sub(p, c);
  return add(c, { x: q.x * cs - q.y * sn, y: q.x * sn + q.y * cs });
}

// Simmetria rispetto a una retta: il punto p' sta dall'altra parte, alla stessa distanza.
export function reflectPtLine(p: P, l: Line): P {
  return sub(scale(footOnLine(p, l), 2), p);
}

// Omotetia di centro c e rapporto k: p' = c + k·(p − c).
export function homothetyPt(p: P, c: P, k: number): P {
  return add(c, scale(sub(p, c), k));
}

// Parte della retta che sta dentro il rettangolo (algoritmo di Liang–Barsky). Null se non lo attraversa.
export function clipLine(l: Line, box: Box): [P, P] | null {
  let t0 = -Infinity;
  let t1 = Infinity;
  const checks: [number, number][] = [
    [-l.d.x, l.p.x - box.xmin],
    [l.d.x, box.xmax - l.p.x],
    [-l.d.y, l.p.y - box.ymin],
    [l.d.y, box.ymax - l.p.y],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < EPS) {
      if (q < 0) return null;
      continue;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return null;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return null;
      if (r < t1) t1 = r;
    }
  }
  return [add(l.p, scale(l.d, t0)), add(l.p, scale(l.d, t1))];
}
