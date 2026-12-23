// Gli attrezzi dei capitoli « Vettori » e « Geometria analitica » (liceo,
// secondo anno): vettori nel piano e nello spazio, combinazioni lineari e
// basi, dipendenza lineare, prodotto scalare e angoli, determinante 2 × 2 e
// aree, la retta in forma parametrica e cartesiana, posizione reciproca di due
// rette, distanza di un punto da una retta, la circonferenza (dal centro e dal
// raggio, dall'equazione, per tre punti), la posizione di una retta rispetto a
// una circonferenza e le tangenti.
//
// Non rifà quello che l'app sa già fare: le operazioni di base sui vettori, il
// baricentro, il centro della circonferenza circoscritta e le intersezioni con
// le circonferenze vengono da vec.ts; i sistemi di due equazioni da funzioni.ts
// (che usa la regola di Cramer di math/equations).
import { add, centroid, circleCircle, circleLine, circumcenter, cross, dist, dot, midpoint, norm, scale, sub, type P } from './vec';
import { sistema2 } from './funzioni';

export type V = P;
export type V3 = { x: number; y: number; z: number };
// La retta ax + by + c = 0 (a e b non entrambi nulli).
export type Retta = { a: number; b: number; c: number };
// La retta per il punto p con il vettore direttore v: X = p + t · v.
export type RettaParam = { p: V; v: V };
// La circonferenza di centro m e raggio r.
export type Circ = { m: V; r: number };

const EPS = 1e-9;

// Un risultato che è un intero « sporcato » dal calcolo (2,9999999999999996)
// torna intero; gli altri restano come sono.
export function pulito(v: number): number {
  const r = Math.round(v);
  if (Math.abs(v - r) < EPS) return r === 0 ? 0 : r;
  return v;
}
const pv = (v: V): V => ({ x: pulito(v.x), y: pulito(v.y) });

// ---------------------------------------------------------------------------
// Vettori nel piano
// ---------------------------------------------------------------------------

// Il vettore che va da A a B: « punta meno coda », B − A.
export const vettore = (A: V, B: V): V => pv(sub(B, A));

export function somma(...vs: V[]): V {
  return pv(vs.reduce((s, v) => add(s, v), { x: 0, y: 0 }));
}

export const differenza = (a: V, b: V): V => pv(sub(a, b));

export const perNumero = (k: number, v: V): V => pv(scale(v, k));

// k₁ · v₁ + k₂ · v₂ + …: una combinazione lineare.
export function combinazione(coeff: number[], vs: V[]): V {
  if (coeff.length !== vs.length) throw new Error('servono tanti coefficienti quanti vettori');
  return somma(...vs.map((v, i) => scale(v, coeff[i])));
}

export const modulo = (v: V): number => pulito(norm(v));
export const distanza = (A: V, B: V): number => pulito(dist(A, B));
export const puntoMedio = (A: V, B: V): V => pv(midpoint(A, B));
export const baricentro = (A: V, B: V, C: V): V => pv(centroid(A, B, C));

// Il versore: il vettore di lunghezza 1 con la stessa direzione e lo stesso verso.
export function versore(v: V): V {
  const n = norm(v);
  if (n < EPS) throw new Error('il vettore nullo non ha un versore');
  return pv(scale(v, 1 / n));
}

// Il determinante della matrice che ha a e b come colonne: a.x · b.y − a.y · b.x.
export const determinante = (a: V, b: V): number => pulito(cross(a, b));

// Due vettori del piano sono collineari (linearmente dipendenti) quando il
// loro determinante è zero: uno è un multiplo dell'altro.
export const collineari = (a: V, b: V): boolean => Math.abs(cross(a, b)) < EPS;

// Tre punti sono allineati quando AB e AC sono collineari.
export const allineati = (A: V, B: V, C: V): boolean => collineari(sub(B, A), sub(C, A));

// Le coordinate di w rispetto alla base (a; b): i numeri λ e μ con
// λ · a + μ · b = w. Con a e b collineari non sono una base.
export function coordinateInBase(w: V, a: V, b: V): [number, number] {
  const d = cross(a, b);
  if (Math.abs(d) < EPS) throw new Error('due vettori collineari non formano una base');
  return [pulito(cross(w, b) / d), pulito(cross(a, w) / d)];
}

export const prodottoScalare = (a: V, b: V): number => pulito(dot(a, b));

export const perpendicolari = (a: V, b: V): boolean => Math.abs(dot(a, b)) < EPS;

// L'angolo fra due vettori, in gradi da 0 a 180: cos φ = a · b : (|a| · |b|).
// Si calcola con atan2(|det|, a · b), che è la stessa cosa ma esatto anche
// quando i vettori sono quasi paralleli (l'arcocoseno lì perde cifre).
export function angolo(a: V, b: V): number {
  if (norm(a) < EPS || norm(b) < EPS) throw new Error('il vettore nullo non ha una direzione');
  return pulito(Math.atan2(Math.abs(cross(a, b)), dot(a, b)) * 180 / Math.PI);
}

// La proiezione di b sulla direzione di a, con il segno: b · a : |a|.
export function proiezione(b: V, a: V): number {
  const na = norm(a);
  if (na < EPS) throw new Error('il vettore nullo non ha una direzione');
  return pulito(dot(a, b) / na);
}

// L'area del parallelogramma costruito su a e b è il valore assoluto del determinante.
export const areaParallelogramma = (a: V, b: V): number => pulito(Math.abs(cross(a, b)));
export const areaTriangolo = (A: V, B: V, C: V): number => pulito(Math.abs(cross(sub(B, A), sub(C, A))) / 2);

// ---------------------------------------------------------------------------
// Vettori nello spazio
// ---------------------------------------------------------------------------

export const vettore3 = (A: V3, B: V3): V3 => ({ x: pulito(B.x - A.x), y: pulito(B.y - A.y), z: pulito(B.z - A.z) });
export const somma3 = (a: V3, b: V3): V3 => ({ x: pulito(a.x + b.x), y: pulito(a.y + b.y), z: pulito(a.z + b.z) });
export const perNumero3 = (k: number, v: V3): V3 => ({ x: pulito(k * v.x), y: pulito(k * v.y), z: pulito(k * v.z) });
export const modulo3 = (v: V3): number => pulito(Math.hypot(v.x, v.y, v.z));
export const prodottoScalare3 = (a: V3, b: V3): number => pulito(a.x * b.x + a.y * b.y + a.z * b.z);

// Il determinante 3 × 3 delle colonne a, b, c: è zero esattamente quando i
// tre vettori sono complanari (linearmente dipendenti).
export function determinante3(a: V3, b: V3, c: V3): number {
  return pulito(a.x * (b.y * c.z - b.z * c.y) - b.x * (a.y * c.z - a.z * c.y) + c.x * (a.y * b.z - a.z * b.y));
}
export const complanari = (a: V3, b: V3, c: V3): boolean => Math.abs(determinante3(a, b, c)) < EPS;

// ---------------------------------------------------------------------------
// La retta
// ---------------------------------------------------------------------------

function mcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

// La stessa retta con i coefficienti più semplici: interi primi fra loro quando
// lo sono già a meno di un fattore, e il primo coefficiente non nullo positivo.
export function semplifica(r: Retta): Retta {
  if (Math.abs(r.a) < EPS && Math.abs(r.b) < EPS) throw new Error('a e b non possono essere entrambi zero');
  let { a, b, c } = { a: pulito(r.a), b: pulito(r.b), c: pulito(r.c) };
  if ([a, b, c].every(Number.isInteger)) {
    const g = mcd(mcd(a, b), c) || 1;
    a /= g; b /= g; c /= g;
  }
  if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; }
  return { a: pulito(a) || 0, b: pulito(b) || 0, c: pulito(c) || 0 };
}

export const puntoDellaRetta = (r: RettaParam, t: number): V => pv(add(r.p, scale(r.v, t)));

// Da X = p + t · v alla forma ax + by + c = 0: il vettore normale (a; b) è
// perpendicolare a v, e c si trova imponendo il passaggio per p.
export function cartesianaDaParametrica(r: RettaParam): Retta {
  if (norm(r.v) < EPS) throw new Error('il vettore direttore non può essere nullo');
  const a = r.v.y;
  const b = -r.v.x;
  return semplifica({ a, b, c: -(a * r.p.x + b * r.p.y) });
}

// Dalla forma cartesiana a quella parametrica: il vettore direttore è (−b; a)
// e il punto è quello in cui la retta taglia un asse.
export function parametricaDaCartesiana(r: Retta): RettaParam {
  const s = semplifica(r);
  const p = Math.abs(s.b) > EPS ? { x: 0, y: pulito(-s.c / s.b) } : { x: pulito(-s.c / s.a), y: 0 };
  return { p, v: pv({ x: -s.b, y: s.a }) };
}

export const rettaPerDuePunti = (A: V, B: V): Retta => cartesianaDaParametrica({ p: A, v: sub(B, A) });

export const normale = (r: Retta): V => pv({ x: r.a, y: r.b });
export const direzione = (r: Retta): V => pv({ x: -r.b, y: r.a });

// La pendenza m della forma y = mx + q; null per una retta verticale.
export function pendenza(r: Retta): number | null {
  return Math.abs(r.b) < EPS ? null : pulito(-r.a / r.b);
}

export const sullaRetta = (r: Retta, Q: V): boolean => Math.abs(r.a * Q.x + r.b * Q.y + r.c) < 1e-7;

export type PosizioneRette = { tipo: 'incidenti'; punto: V } | { tipo: 'parallele' } | { tipo: 'coincidenti' };

// Due rette: il sistema delle loro equazioni ha una soluzione (incidenti),
// nessuna (parallele) o infinite (coincidenti).
export function posizioneRette(r1: Retta, r2: Retta): PosizioneRette {
  const s = sistema2(r1.a, r1.b, -r1.c, r2.a, r2.b, -r2.c);
  if (s.tipo === 'una') return { tipo: 'incidenti', punto: pv({ x: s.x, y: s.y }) };
  return s.tipo === 'infinite' ? { tipo: 'coincidenti' } : { tipo: 'parallele' };
}

// L'angolo acuto (o retto) fra due rette, in gradi da 0 a 90, dai vettori normali.
export function angoloFraRette(r1: Retta, r2: Retta): number {
  const n1 = normale(r1);
  const n2 = normale(r2);
  return pulito(Math.atan2(Math.abs(cross(n1, n2)), Math.abs(dot(n1, n2))) * 180 / Math.PI);
}

// La distanza del punto Q dalla retta: |a · x₀ + b · y₀ + c| : √(a² + b²).
export function distanzaPuntoRetta(Q: V, r: Retta): number {
  return pulito(Math.abs(r.a * Q.x + r.b * Q.y + r.c) / Math.hypot(r.a, r.b));
}

// Il piede della perpendicolare da Q alla retta.
export function piedePerpendicolare(Q: V, r: Retta): V {
  const k = (r.a * Q.x + r.b * Q.y + r.c) / (r.a * r.a + r.b * r.b);
  return pv({ x: Q.x - k * r.a, y: Q.y - k * r.b });
}

// ---------------------------------------------------------------------------
// La circonferenza
// ---------------------------------------------------------------------------

// L'equazione sviluppata x² + y² + Dx + Ey + F = 0.
export type Sviluppata = { D: number; E: number; F: number };

export function equazioneCirconferenza(c: Circ): Sviluppata {
  if (!(c.r > 0)) throw new Error('il raggio deve essere positivo');
  return { D: pulito(-2 * c.m.x), E: pulito(-2 * c.m.y), F: pulito(c.m.x ** 2 + c.m.y ** 2 - c.r ** 2) };
}

// Dall'equazione sviluppata al centro e al raggio, completando i quadrati:
// (x + D/2)² + (y + E/2)² = D²/4 + E²/4 − F. Se il secondo membro non è
// positivo, l'equazione non descrive una circonferenza.
export function circonferenzaDaEquazione(e: Sviluppata): Circ {
  const r2 = (e.D / 2) ** 2 + (e.E / 2) ** 2 - e.F;
  if (r2 <= EPS) throw new Error('questa equazione non descrive una circonferenza');
  return { m: pv({ x: -e.D / 2, y: -e.E / 2 }), r: pulito(Math.sqrt(r2)) };
}

export function circonferenzaPerTrePunti(A: V, B: V, C: V): Circ {
  if (allineati(A, B, C)) throw new Error('per tre punti allineati non passa nessuna circonferenza');
  const m = circumcenter(A, B, C);
  if (!m) throw new Error('per tre punti allineati non passa nessuna circonferenza');
  return { m: pv(m), r: pulito(dist(m, A)) };
}

export const sullaCirconferenza = (c: Circ, Q: V): boolean => Math.abs(dist(c.m, Q) - c.r) < 1e-7;

export type PosizioneRettaCirc = { tipo: 'secante' | 'tangente' | 'esterna'; punti: V[]; distanza: number };

// La posizione di una retta rispetto a una circonferenza: si confronta la
// distanza del centro dalla retta con il raggio.
export function posizioneRettaCirconferenza(r: Retta, c: Circ): PosizioneRettaCirc {
  const d = distanzaPuntoRetta(c.m, r);
  const tipo = Math.abs(d - c.r) < 1e-7 ? 'tangente' : d < c.r ? 'secante' : 'esterna';
  const par = parametricaDaCartesiana(r);
  const punti = tipo === 'esterna' ? [] : circleLine(c.m, c.r, { p: par.p, d: par.v }).map(pv);
  return { tipo, punti: tipo === 'tangente' ? [piedePerpendicolare(c.m, r)] : punti.sort((u, w) => u.x - w.x || u.y - w.y), distanza: d };
}

// Il metodo del discriminante: si sostituisce la retta nella circonferenza e
// si guarda il Δ dell'equazione di secondo grado che ne viene (in x, oppure
// in y per una retta verticale). Δ > 0 secante, Δ = 0 tangente, Δ < 0 esterna.
export function discriminanteRettaCirconferenza(r: Retta, c: Circ): number {
  const { D, E, F } = equazioneCirconferenza(c);
  if (Math.abs(r.b) > EPS) {
    // y = m x + q
    const m = -r.a / r.b;
    const q = -r.c / r.b;
    const A = 1 + m * m;
    const B = 2 * m * q + D + E * m;
    const C = q * q + E * q + F;
    return pulito(B * B - 4 * A * C);
  }
  const x = -r.c / r.a;
  return pulito(E * E - 4 * (x * x + D * x + F));
}

// La tangente nel punto P della circonferenza: è perpendicolare al raggio MP.
export function tangenteNelPunto(c: Circ, Q: V): Retta {
  if (!sullaCirconferenza(c, Q)) throw new Error('il punto non sta sulla circonferenza');
  const n = sub(Q, c.m);
  return semplifica({ a: n.x, b: n.y, c: -(n.x * Q.x + n.y * Q.y) });
}

// I punti di contatto delle tangenti condotte da un punto esterno Q: stanno
// sulla circonferenza di diametro MQ (un angolo inscritto in una semicirconferenza
// è retto: in tedesco « Thaleskreis »; in italiano il « teorema di Talete » è un altro).
export function puntiDiContatto(c: Circ, Q: V): V[] {
  const d = dist(c.m, Q);
  if (d < c.r - 1e-7) return [];
  if (Math.abs(d - c.r) < 1e-7) return [pv(Q)];
  return circleCircle(c.m, c.r, midpoint(c.m, Q), d / 2).map(pv).sort((u, w) => u.x - w.x || u.y - w.y);
}

export type PosizioneCirconferenze = { tipo: 'secanti' | 'tangenti' | 'separate'; punti: V[] };

// Due circonferenze: due punti in comune, uno solo (tangenti) o nessuno.
export function posizioneCirconferenze(c1: Circ, c2: Circ): PosizioneCirconferenze {
  const d = dist(c1.m, c2.m);
  const tangenti = Math.abs(d - (c1.r + c2.r)) < 1e-7 || (d > EPS && Math.abs(d - Math.abs(c1.r - c2.r)) < 1e-7);
  const punti = circleCircle(c1.m, c1.r, c2.m, c2.r).map(pv).sort((u, w) => u.x - w.x || u.y - w.y);
  if (tangenti) return { tipo: 'tangenti', punti: punti.slice(0, 1) };
  return punti.length === 2 ? { tipo: 'secanti', punti } : { tipo: 'separate', punti: [] };
}
