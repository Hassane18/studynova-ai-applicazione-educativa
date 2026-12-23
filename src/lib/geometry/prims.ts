// Ciò che si disegna sulla lavagna: una lista di "primitive" in centimetri.
// La stessa lista serve per lo schermo e per il PDF.
import type { P } from './vec';

// Quanti pixel valgono 1 cm sul disegno (1 cm ≈ 40 pixel).
export const PX_PER_CM = 40;

export type Prim =
  | { kind: 'point'; p: P; label?: string; id?: string; color?: string; draggable?: boolean }
  | { kind: 'segment'; a: P; b: P; color?: string; dashed?: boolean }
  | { kind: 'line'; p: P; d: P; color?: string; dashed?: boolean }
  | { kind: 'circle'; c: P; r: number; color?: string; dashed?: boolean }
  | { kind: 'polygon'; pts: P[]; color?: string; fill?: string; dashed?: boolean }
  | { kind: 'angle'; a: P; v: P; b: P; label?: string; color?: string }
  | { kind: 'text'; p: P; text: string; color?: string };

export const COLORS = {
  ink: '#17171C',
  segment: '#17171C',
  line: '#4F46E5',
  circle: '#0D9488',
  guide: '#9CA3AF',
  polygon: '#2563EB',
  image: '#DB2777',
  angle: '#B45309',
  point: '#17171C',
  center: '#DC2626',
};
