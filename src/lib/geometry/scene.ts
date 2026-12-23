// La lavagna: punti con un nome, e figure che usano quei punti.
// Spostando un punto, le figure collegate si aggiornano da sole.
import { PX_PER_CM, COLORS, type Prim } from './prims';
import {
  angleAt,
  distPointLine,
  distPointSegment,
  dist,
  lineThrough,
  polygonArea,
  polygonPerimeter,
  sub,
  type P,
} from './vec';

export type ScenePoint = { id: string; label: string; p: P };

export type ObjBody =
  | { kind: 'segment'; a: string; b: string }
  | { kind: 'line'; a: string; b: string }
  | { kind: 'circle'; c: string; through: string }
  | { kind: 'polygon'; ids: string[] }
  | { kind: 'angle'; a: string; v: string; b: string };

export type SceneObj = ObjBody & { id: string };

export type Scene = {
  points: Record<string, ScenePoint>;
  objects: SceneObj[];
  nextId: number;
  nextLabel: number;
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// 0 → A, 25 → Z, 26 → A1, 27 → B1, ...
export function labelFor(n: number): string {
  const letter = ALPHABET[n % 26];
  const round = Math.floor(n / 26);
  return round === 0 ? letter : `${letter}${round}`;
}

export function emptyScene(): Scene {
  return { points: {}, objects: [], nextId: 1, nextLabel: 0 };
}

export function addPoint(scene: Scene, p: P): { scene: Scene; id: string } {
  const id = `p${scene.nextId}`;
  const point: ScenePoint = { id, label: labelFor(scene.nextLabel), p };
  return {
    id,
    scene: {
      ...scene,
      points: { ...scene.points, [id]: point },
      nextId: scene.nextId + 1,
      nextLabel: scene.nextLabel + 1,
    },
  };
}

export function addObject(scene: Scene, body: ObjBody): Scene {
  const id = `o${scene.nextId}`;
  return { ...scene, objects: [...scene.objects, { ...body, id } as SceneObj], nextId: scene.nextId + 1 };
}

export function movePoint(scene: Scene, id: string, p: P): Scene {
  const point = scene.points[id];
  if (!point) return scene;
  return { ...scene, points: { ...scene.points, [id]: { ...point, p } } };
}

export function objectPoints(obj: SceneObj): string[] {
  switch (obj.kind) {
    case 'segment':
    case 'line':
      return [obj.a, obj.b];
    case 'circle':
      return [obj.c, obj.through];
    case 'polygon':
      return obj.ids;
    case 'angle':
      return [obj.a, obj.v, obj.b];
  }
}

export function deleteObject(scene: Scene, id: string): Scene {
  return { ...scene, objects: scene.objects.filter((o) => o.id !== id) };
}

// Cancella un punto e tutte le figure che lo usano.
export function deletePoint(scene: Scene, id: string): Scene {
  const points = { ...scene.points };
  delete points[id];
  return {
    ...scene,
    points,
    objects: scene.objects.filter((o) => !objectPoints(o).includes(id)),
  };
}

export type Hit = { kind: 'point'; id: string } | { kind: 'object'; id: string };

// Che cosa c'è sotto il dito: prima i punti, poi le figure. Null se non c'è niente entro la tolleranza (in cm).
export function hitTest(scene: Scene, p: P, tolCm: number): Hit | null {
  let best: { hit: Hit; d: number } | null = null;
  for (const point of Object.values(scene.points)) {
    const d = dist(p, point.p);
    if (d <= tolCm && (!best || d < best.d)) best = { hit: { kind: 'point', id: point.id }, d };
  }
  if (best) return best.hit;
  for (const obj of scene.objects) {
    const d = objectDistance(scene, obj, p);
    if (d !== null && d <= tolCm && (!best || d < best.d)) best = { hit: { kind: 'object', id: obj.id }, d };
  }
  return best ? best.hit : null;
}

function objectDistance(scene: Scene, obj: SceneObj, p: P): number | null {
  const pt = (id: string) => scene.points[id]?.p;
  switch (obj.kind) {
    case 'segment': {
      const a = pt(obj.a);
      const b = pt(obj.b);
      return a && b ? distPointSegment(p, a, b) : null;
    }
    case 'line': {
      const a = pt(obj.a);
      const b = pt(obj.b);
      return a && b && dist(a, b) > 1e-9 ? distPointLine(p, lineThrough(a, b)) : null;
    }
    case 'circle': {
      const c = pt(obj.c);
      const through = pt(obj.through);
      return c && through ? Math.abs(dist(p, c) - dist(c, through)) : null;
    }
    case 'polygon': {
      const pts = obj.ids.map(pt).filter((q): q is P => !!q);
      if (pts.length < 2) return null;
      let best = Infinity;
      for (let i = 0; i < pts.length; i++) {
        best = Math.min(best, distPointSegment(p, pts[i], pts[(i + 1) % pts.length]));
      }
      return best;
    }
    case 'angle': {
      const v = pt(obj.v);
      return v ? dist(p, v) : null;
    }
  }
}

// Le figure e i punti della lavagna come primitive da disegnare.
// I punti spostabili hanno l'id del punto della lavagna.
export function scenePrims(scene: Scene): Prim[] {
  const prims: Prim[] = [];
  const pt = (id: string) => scene.points[id]?.p;
  for (const obj of scene.objects) {
    switch (obj.kind) {
      case 'segment': {
        const a = pt(obj.a);
        const b = pt(obj.b);
        if (a && b) prims.push({ kind: 'segment', a, b, color: COLORS.segment });
        break;
      }
      case 'line': {
        const a = pt(obj.a);
        const b = pt(obj.b);
        if (a && b && dist(a, b) > 1e-9) prims.push({ kind: 'line', p: a, d: sub(b, a), color: COLORS.line });
        break;
      }
      case 'circle': {
        const c = pt(obj.c);
        const through = pt(obj.through);
        if (c && through) prims.push({ kind: 'circle', c, r: dist(c, through), color: COLORS.circle });
        break;
      }
      case 'polygon': {
        const pts = obj.ids.map(pt).filter((q): q is P => !!q);
        if (pts.length >= 3) prims.push({ kind: 'polygon', pts, color: COLORS.polygon, fill: 'rgba(37,99,235,0.10)' });
        break;
      }
      case 'angle': {
        const a = pt(obj.a);
        const v = pt(obj.v);
        const b = pt(obj.b);
        if (a && v && b && dist(a, v) > 1e-9 && dist(b, v) > 1e-9) {
          const deg = angleAt(a, v, b);
          prims.push({ kind: 'angle', a, v, b, label: `${Math.round(deg * 10) / 10}°`, color: COLORS.angle });
        }
        break;
      }
    }
  }
  for (const point of Object.values(scene.points)) {
    prims.push({ kind: 'point', p: point.p, label: point.label, id: point.id, draggable: true, color: COLORS.point });
  }
  return prims;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

// Le misure delle figure, scritte come le leggerebbe uno studente.
export function sceneMeasurements(scene: Scene): string[] {
  const out: string[] = [];
  const label = (id: string) => scene.points[id]?.label ?? '?';
  const pt = (id: string) => scene.points[id]?.p;
  for (const obj of scene.objects) {
    switch (obj.kind) {
      case 'segment': {
        const a = pt(obj.a);
        const b = pt(obj.b);
        if (a && b) out.push(`${label(obj.a)}${label(obj.b)} = ${r2(dist(a, b))} cm`);
        break;
      }
      case 'circle': {
        const c = pt(obj.c);
        const through = pt(obj.through);
        if (c && through) out.push(`Cerchio ${label(obj.c)}: raggio ${r2(dist(c, through))} cm`);
        break;
      }
      case 'polygon': {
        const pts = obj.ids.map(pt).filter((q): q is P => !!q);
        if (pts.length >= 3) {
          const names = obj.ids.map(label).join('');
          out.push(
            `Poligono ${names}: perimetro ${r2(polygonPerimeter(pts))} cm, area ${r2(polygonArea(pts))} cm²`,
          );
        }
        break;
      }
      case 'angle': {
        const a = pt(obj.a);
        const v = pt(obj.v);
        const b = pt(obj.b);
        if (a && v && b && dist(a, v) > 1e-9 && dist(b, v) > 1e-9) {
          out.push(`Angolo ${label(obj.a)}${label(obj.v)}${label(obj.b)} = ${r2(angleAt(a, v, b))}°`);
        }
        break;
      }
    }
  }
  return out;
}

export { PX_PER_CM };
