// Gli attrezzi dei capitoli « Rette e piani nello spazio » e « La sfera e i
// problemi nello spazio » (liceo, terzo anno): il riferimento cartesiano con i
// piani coordinati, gli ottanti, le proiezioni e i simmetrici; gli angoli fra
// vettori e i coseni direttori; il prodotto vettoriale e il prodotto misto, con
// la regola di Sarrus; la retta in forma parametrica, le sue tracce e la
// posizione di due rette (incidenti, parallele, sghembe); il piano dal vettore
// normale o da tre punti, le intercette, retta e piano, due piani, distanze e
// angoli; la sfera dal centro e dal raggio o dall'equazione sviluppata, punto e
// sfera, sezione con un piano, piano tangente, retta e sfera, due sfere e la
// trilaterazione del GPS, il piano assiale e la sfera per quattro punti; la
// Terra come sfera con latitudine e longitudine. In fondo, la vista: una
// proiezione ortogonale (assonometria) con cui le figure disegnano lo spazio,
// in cui una sfera di raggio r diventa un cerchio di raggio scala · r.
//
// Non rifà quello che l'app sa già fare: le operazioni sui vettori dello
// spazio e il determinante 3 × 3 vengono da vettori.ts, i sistemi di tre
// equazioni da funzioni.ts, il raggio della Terra da scienze.ts.
import { determinante3, modulo3, perNumero3, prodottoScalare3, pulito, somma3, vettore3, type V3 } from './vettori';
import { sistema3 } from './funzioni';
import { RAGGIO_TERRA_KM } from './scienze';

export type { V3 } from './vettori';

const EPS = 1e-9;
const GRADI = Math.PI / 180;
const p3 = (v: V3): V3 => ({ x: pulito(v.x), y: pulito(v.y), z: pulito(v.z) });
const nullo = (v: V3): boolean => Math.abs(v.x) < EPS && Math.abs(v.y) < EPS && Math.abs(v.z) < EPS;

export const punto3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const distanza3 = (A: V3, B: V3): number => modulo3(vettore3(A, B));
export const medio3 = (A: V3, B: V3): V3 => p3({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, z: (A.z + B.z) / 2 });
export const meno3 = (A: V3, B: V3): V3 => p3({ x: A.x - B.x, y: A.y - B.y, z: A.z - B.z });

// ---------------------------------------------------------------------------
// Il riferimento: piani coordinati, assi, ottanti, simmetrici
// ---------------------------------------------------------------------------

export type Asse = 'x' | 'y' | 'z';
export type PianoCoordinato = 'xy' | 'xz' | 'yz';

// La proiezione ortogonale su un piano coordinato: la coordinata che manca
// diventa zero (sul piano xy sparisce z).
export function proiezioneSuPiano(P: V3, pc: PianoCoordinato): V3 {
  return { x: pc === 'yz' ? 0 : P.x, y: pc === 'xz' ? 0 : P.y, z: pc === 'xy' ? 0 : P.z };
}

// La proiezione su un asse: resta solo la sua coordinata.
export function proiezioneSuAsse(P: V3, a: Asse): V3 {
  return { x: a === 'x' ? P.x : 0, y: a === 'y' ? P.y : 0, z: a === 'z' ? P.z : 0 };
}

// La distanza di P da un asse: Pitagora con le due coordinate che non sono
// quella dell'asse (dall'asse z: √(x² + y²)).
export function distanzaDaAsse(P: V3, a: Asse): number {
  const [u, w] = a === 'x' ? [P.y, P.z] : a === 'y' ? [P.x, P.z] : [P.x, P.y];
  return pulito(Math.hypot(u, w));
}

// Il simmetrico di P rispetto all'origine, a un asse o a un piano coordinato:
// cambiano segno le coordinate che NON stanno sull'elemento di simmetria.
export function simmetrico(P: V3, rispetto: 'origine' | Asse | PianoCoordinato): V3 {
  const resta = rispetto === 'origine' ? '' : rispetto;
  const s = (c: Asse, v: number): number => (resta.includes(c) ? v : v === 0 ? 0 : -v);
  return { x: s('x', P.x), y: s('y', P.y), z: s('z', P.z) };
}

// I segni delle tre coordinate, come « +−+ »: dicono in quale degli otto
// ottanti sta il punto. Un punto con una coordinata zero sta su un piano
// coordinato e non è in nessun ottante: null.
export function segniOttante(P: V3): string | null {
  if (P.x === 0 || P.y === 0 || P.z === 0) return null;
  return [P.x, P.y, P.z].map((c) => (c > 0 ? '+' : '−')).join('');
}

// ---------------------------------------------------------------------------
// Angoli: prodotto scalare e coseni direttori
// ---------------------------------------------------------------------------

// L'angolo fra due vettori, in gradi, da 0° a 180°. Con atan2(|u × v|, u · v)
// due vettori perpendicolari danno esattamente 90° e due paralleli 0°.
export function angolo3(u: V3, v: V3): number {
  if (nullo(u) || nullo(v)) throw new Error('il vettore nullo non ha una direzione');
  return pulito(Math.atan2(modulo3(prodottoVettoriale(u, v)), prodottoScalare3(u, v)) / GRADI);
}
export const perpendicolari3 = (u: V3, v: V3): boolean => Math.abs(prodottoScalare3(u, v)) < EPS;

// I coseni degli angoli che v forma con i tre assi: le componenti del versore.
// La somma dei loro quadrati è 1.
export function coseniDirettori(v: V3): [number, number, number] {
  const m = modulo3(v);
  if (m < EPS) throw new Error('il vettore nullo non ha una direzione');
  return [pulito(v.x / m), pulito(v.y / m), pulito(v.z / m)];
}
export const angoliDirettori = (v: V3): [number, number, number] => [
  angolo3(v, { x: 1, y: 0, z: 0 }), angolo3(v, { x: 0, y: 1, z: 0 }), angolo3(v, { x: 0, y: 0, z: 1 }),
];

// ---------------------------------------------------------------------------
// Prodotto vettoriale, prodotto misto, regola di Sarrus
// ---------------------------------------------------------------------------

// u × v = (u₂v₃ − u₃v₂; u₃v₁ − u₁v₃; u₁v₂ − u₂v₁): perpendicolare a u e a v,
// lungo quanto l'area del parallelogramma, orientato con la mano destra.
export function prodottoVettoriale(u: V3, v: V3): V3 {
  return p3({ x: u.y * v.z - u.z * v.y, y: u.z * v.x - u.x * v.z, z: u.x * v.y - u.y * v.x });
}
// Due vettori non nulli sono paralleli (stessa direzione) quando u × v = 0.
export const paralleli3 = (u: V3, v: V3): boolean => !nullo(u) && !nullo(v) && nullo(prodottoVettoriale(u, v));
export const areaParallelogramma3 = (u: V3, v: V3): number => modulo3(prodottoVettoriale(u, v));
export const areaTriangolo3 = (A: V3, B: V3, C: V3): number => pulito(areaParallelogramma3(vettore3(A, B), vettore3(A, C)) / 2);

// (u × v) · w: è il determinante delle tre righe u, v, w. Il suo valore
// assoluto è il volume del parallelepipedo costruito sui tre vettori; vale 0
// esattamente quando i tre vettori sono complanari.
export const prodottoMisto = (u: V3, v: V3, w: V3): number => pulito(prodottoScalare3(prodottoVettoriale(u, v), w));
export const volumeParallelepipedo = (u: V3, v: V3, w: V3): number => Math.abs(prodottoMisto(u, v, w));
export const volumeTetraedro = (A: V3, B: V3, C: V3, D: V3): number =>
  pulito(Math.abs(prodottoMisto(vettore3(A, B), vettore3(A, C), vettore3(A, D))) / 6);

// La regola di Sarrus per una matrice 3 × 3 data per righe: si riscrivono a
// destra le prime due colonne; i tre prodotti sulle diagonali che scendono
// verso destra si sommano, i tre su quelle che salgono si sottraggono.
export function sarrus(m: number[][]): { piu: [number, number, number]; meno: [number, number, number]; det: number } {
  if (m.length !== 3 || m.some((r) => r.length !== 3)) throw new Error('serve una matrice 3 × 3');
  const e = (r: number, c: number): number => m[r][c % 3];
  const piu = [0, 1, 2].map((k) => pulito(e(0, k) * e(1, k + 1) * e(2, k + 2))) as [number, number, number];
  const meno = [0, 1, 2].map((k) => pulito(e(2, k) * e(1, k + 1) * e(0, k + 2))) as [number, number, number];
  const det = pulito(piu[0] + piu[1] + piu[2] - meno[0] - meno[1] - meno[2]);
  return { piu, meno, det };
}
// Lo stesso numero dato da vettori.ts, che sviluppa lungo la prima riga.
export const determinanteRighe = (m: number[][]): number =>
  determinante3({ x: m[0][0], y: m[0][1], z: m[0][2] }, { x: m[1][0], y: m[1][1], z: m[1][2] }, { x: m[2][0], y: m[2][1], z: m[2][2] });

// ---------------------------------------------------------------------------
// La retta: X = p + t · v
// ---------------------------------------------------------------------------

export type Retta3 = { p: V3; v: V3 };

export function retta3(p: V3, v: V3): Retta3 {
  if (nullo(v)) throw new Error('una retta ha bisogno di un vettore direttore non nullo');
  return { p, v };
}
export const rettaPerDuePunti = (A: V3, B: V3): Retta3 => retta3(A, vettore3(A, B));
export const puntoDellaRetta = (r: Retta3, t: number): V3 => p3(somma3(r.p, perNumero3(t, r.v)));

// Il valore di t che dà Q, se Q sta sulla retta; altrimenti null. Il t viene
// dalla componente più lunga del vettore direttore, e le altre due devono
// dare lo stesso punto.
export function parametroDi(r: Retta3, Q: V3): number | null {
  const comp: (keyof V3)[] = ['x', 'y', 'z'];
  const k = comp.reduce((a, b) => (Math.abs(r.v[b]) > Math.abs(r.v[a]) ? b : a));
  const t = pulito((Q[k] - r.p[k]) / r.v[k]);
  const X = puntoDellaRetta(r, t);
  return distanza3(X, Q) < 1e-7 ? t : null;
}

// Dove la retta buca un piano coordinato (la sua « traccia »): null se la
// retta è parallela a quel piano.
export function tracciaRetta(r: Retta3, pc: PianoCoordinato): V3 | null {
  const k: keyof V3 = pc === 'xy' ? 'z' : pc === 'xz' ? 'y' : 'x';
  if (Math.abs(r.v[k]) < EPS) return null;
  return puntoDellaRetta(r, pulito(-r.p[k] / r.v[k]));
}

export type PosizioneRette =
  | { tipo: 'coincidenti' }
  | { tipo: 'parallele' }
  | { tipo: 'incidenti'; punto: V3; t: number; s: number }
  | { tipo: 'sghembe' };

// Due rette: con i vettori direttori paralleli sono parallele o coincidenti;
// altrimenti stanno in un piano solo se il prodotto misto di (B − A), u e v è
// zero, e allora si incontrano; se no sono sghembe.
export function posizioneRette(r: Retta3, s: Retta3): PosizioneRette {
  if (paralleli3(r.v, s.v)) return parametroDi(r, s.p) !== null ? { tipo: 'coincidenti' } : { tipo: 'parallele' };
  const w = vettore3(r.p, s.p);
  const n = prodottoVettoriale(r.v, s.v);
  if (Math.abs(prodottoScalare3(w, n)) > 1e-7) return { tipo: 'sghembe' };
  const n2 = prodottoScalare3(n, n);
  const t = pulito(prodottoScalare3(prodottoVettoriale(w, s.v), n) / n2);
  const u = pulito(prodottoScalare3(prodottoVettoriale(w, r.v), n) / n2);
  return { tipo: 'incidenti', punto: puntoDellaRetta(r, t), t, s: u };
}

// La distanza di un punto da una retta: |AP × v| / |v|, e il piede della
// perpendicolare.
export const distanzaPuntoRetta = (P: V3, r: Retta3): number =>
  pulito(modulo3(prodottoVettoriale(vettore3(r.p, P), r.v)) / modulo3(r.v));
export const piedeSullaRetta = (P: V3, r: Retta3): V3 =>
  puntoDellaRetta(r, prodottoScalare3(vettore3(r.p, P), r.v) / prodottoScalare3(r.v, r.v));

// La distanza fra due rette: per due sghembe |(B − A) · (u × v)| / |u × v|,
// per due parallele la distanza di un punto dell'una dall'altra.
export function distanzaRette(r: Retta3, s: Retta3): number {
  const pos = posizioneRette(r, s);
  if (pos.tipo === 'incidenti' || pos.tipo === 'coincidenti') return 0;
  if (pos.tipo === 'parallele') return distanzaPuntoRetta(s.p, r);
  const n = prodottoVettoriale(r.v, s.v);
  return pulito(Math.abs(prodottoScalare3(vettore3(r.p, s.p), n)) / modulo3(n));
}

// ---------------------------------------------------------------------------
// Il piano: ax + by + cz + d = 0, con il vettore normale n = (a; b; c)
// ---------------------------------------------------------------------------

export type Piano3 = { a: number; b: number; c: number; d: number };

export function piano3(a: number, b: number, c: number, d: number): Piano3 {
  if (Math.abs(a) < EPS && Math.abs(b) < EPS && Math.abs(c) < EPS) throw new Error('a, b e c non possono essere tutti zero');
  return { a, b, c, d };
}
export const normale = (pi: Piano3): V3 => ({ x: pi.a, y: pi.b, z: pi.c });

function mcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

// Lo stesso piano con i coefficienti più semplici: interi primi fra loro se
// lo sono a meno di un fattore, e il primo fra a, b, c che non è zero positivo.
export function semplificaPiano(pi: Piano3): Piano3 {
  piano3(pi.a, pi.b, pi.c, pi.d);
  let { a, b, c, d } = pi;
  const coeff = [a, b, c, d];
  if (coeff.every((k) => Number.isInteger(k))) {
    const g = coeff.reduce((s, k) => mcd(s, k), 0) || 1;
    [a, b, c, d] = coeff.map((k) => k / g);
  }
  const primo = [a, b, c].find((k) => Math.abs(k) > EPS) as number;
  if (primo < 0) [a, b, c, d] = [-a, -b, -c, -d];
  return { a: pulito(a) || 0, b: pulito(b) || 0, c: pulito(c) || 0, d: pulito(d) || 0 };
}

// Il piano per P perpendicolare a n: n · (X − P) = 0, cioè
// n₁x + n₂y + n₃z − n · P = 0 (i coefficienti restano quelli di n).
export function pianoPerPuntoNormale(P: V3, n: V3): Piano3 {
  return piano3(n.x, n.y, n.z, pulito(-prodottoScalare3(n, P)) || 0);
}

// Il piano per tre punti non allineati: la normale è AB × AC.
export function pianoPerTrePunti(A: V3, B: V3, C: V3): Piano3 {
  const n = prodottoVettoriale(vettore3(A, B), vettore3(A, C));
  if (nullo(n)) throw new Error('tre punti allineati non individuano un piano');
  return semplificaPiano(pianoPerPuntoNormale(A, n));
}

export const valoreNelPiano = (pi: Piano3, P: V3): number => pulito(pi.a * P.x + pi.b * P.y + pi.c * P.z + pi.d);
export const appartienePiano = (pi: Piano3, P: V3): boolean => Math.abs(valoreNelPiano(pi, P)) < 1e-7;

// Dove il piano taglia gli assi: x = −d/a e così via; null per un asse
// parallelo al piano (se il piano lo contiene, c'è tutto l'asse: anche null).
export function intercette(pi: Piano3): { x: number | null; y: number | null; z: number | null } {
  const una = (k: number): number | null => (Math.abs(k) < EPS ? null : pulito(-pi.d / k) || 0);
  return { x: una(pi.a), y: una(pi.b), z: una(pi.c) };
}

export type PosizioneRettaPiano = { tipo: 'incidente'; t: number; punto: V3 } | { tipo: 'parallela' } | { tipo: 'contenuta' };

// Retta e piano: sostituendo x, y, z della retta nell'equazione del piano
// resta k · t + q = 0, con k = n · v. Se k ≠ 0 c'è un punto solo; se k = 0 la
// retta è parallela (q ≠ 0) oppure sta nel piano (q = 0).
export function rettaPiano(r: Retta3, pi: Piano3): PosizioneRettaPiano {
  const k = prodottoScalare3(normale(pi), r.v);
  const q = valoreNelPiano(pi, r.p);
  if (Math.abs(k) < EPS) return Math.abs(q) < 1e-7 ? { tipo: 'contenuta' } : { tipo: 'parallela' };
  const t = pulito(-q / k);
  return { tipo: 'incidente', t, punto: puntoDellaRetta(r, t) };
}

// L'angolo fra una retta e un piano: il complementare dell'angolo acuto fra
// il vettore direttore e la normale (sin φ = |v · n| / (|v| |n|)).
export function angoloRettaPiano(r: Retta3, pi: Piano3): number {
  const a = angolo3(r.v, normale(pi));
  return pulito(90 - Math.min(a, 180 - a));
}
export const perpendicolareAlPiano = (r: Retta3, pi: Piano3): boolean => paralleli3(r.v, normale(pi));

export type PosizionePiani = { tipo: 'coincidenti' } | { tipo: 'paralleli' } | { tipo: 'incidenti'; retta: Retta3 };

// Due piani: con le normali parallele sono paralleli o coincidenti; altrimenti
// si tagliano in una retta di direzione n₁ × n₂. Il punto della retta è quello
// che sta anche nel piano per l'origine perpendicolare alla retta.
export function posizionePiani(p1: Piano3, p2: Piano3): PosizionePiani {
  const n1 = normale(p1);
  const n2 = normale(p2);
  if (paralleli3(n1, n2)) {
    const k = modulo3(n2) / modulo3(n1) * Math.sign(prodottoScalare3(n1, n2));
    return Math.abs(p2.d - k * p1.d) < 1e-7 ? { tipo: 'coincidenti' } : { tipo: 'paralleli' };
  }
  const v = prodottoVettoriale(n1, n2);
  const s = sistema3([[p1.a, p1.b, p1.c, -p1.d], [p2.a, p2.b, p2.c, -p2.d], [v.x, v.y, v.z, 0]]);
  if (!s) throw new Error('impossibile: due piani non paralleli si tagliano sempre');
  return { tipo: 'incidenti', retta: retta3(p3({ x: s[0], y: s[1], z: s[2] }), v) };
}

// L'angolo fra due piani: l'angolo acuto fra le loro normali.
export function angoloPiani(p1: Piano3, p2: Piano3): number {
  const a = angolo3(normale(p1), normale(p2));
  return pulito(Math.min(a, 180 - a));
}

// La distanza di un punto da un piano (forma normale di Hesse):
// |a x₀ + b y₀ + c z₀ + d| / √(a² + b² + c²).
export const distanzaPuntoPiano = (P: V3, pi: Piano3): number => pulito(Math.abs(valoreNelPiano(pi, P)) / modulo3(normale(pi)));

// Il piede H della perpendicolare da P al piano: si scende da P lungo la
// normale; il simmetrico di P rispetto al piano è 2H − P.
export function piedeSulPiano(P: V3, pi: Piano3): V3 {
  const n = normale(pi);
  return p3(somma3(P, perNumero3(-valoreNelPiano(pi, P) / prodottoScalare3(n, n), n)));
}
export function simmetricoRispettoAlPiano(P: V3, pi: Piano3): V3 {
  const H = piedeSulPiano(P, pi);
  return p3({ x: 2 * H.x - P.x, y: 2 * H.y - P.y, z: 2 * H.z - P.z });
}

// La distanza fra due piani paralleli: quella di un punto del secondo dal primo.
export function distanzaPianiParalleli(p1: Piano3, p2: Piano3): number {
  const pos = posizionePiani(p1, p2);
  if (pos.tipo === 'incidenti') throw new Error('due piani che si tagliano non hanno una distanza');
  if (pos.tipo === 'coincidenti') return 0;
  const n2 = normale(p2);
  const Q = perNumero3(-p2.d / prodottoScalare3(n2, n2), n2);
  return distanzaPuntoPiano(Q, p1);
}

// ---------------------------------------------------------------------------
// La sfera: (x − a)² + (y − b)² + (z − c)² = r²
// ---------------------------------------------------------------------------

export type Sfera = { c: V3; r: number };

export function sfera(c: V3, r: number): Sfera {
  if (!(r > 0)) throw new Error('il raggio di una sfera è positivo');
  return { c, r };
}

// L'equazione sviluppata x² + y² + z² + Dx + Ey + Fz + G = 0.
export function equazioneSfera(s: Sfera): { D: number; E: number; F: number; G: number } {
  const { x: a, y: b, z: c } = s.c;
  return { D: pulito(-2 * a) || 0, E: pulito(-2 * b) || 0, F: pulito(-2 * c) || 0, G: pulito(a * a + b * b + c * c - s.r * s.r) || 0 };
}

export type DaEquazione =
  | { tipo: 'sfera'; sfera: Sfera; r2: number }
  | { tipo: 'punto'; c: V3; r2: number }
  | { tipo: 'vuota'; c: V3; r2: number };

// Dall'equazione k(x² + y² + z²) + Dx + Ey + Fz + G = 0, completando i
// quadrati: il centro è (−D/2k; −E/2k; −F/2k) e r² = (D² + E² + F²)/(4k²) − G/k.
// Se r² > 0 è una sfera, se r² = 0 un punto solo, se r² < 0 nessun punto.
export function daEquazione(D: number, E: number, F: number, G: number, k = 1): DaEquazione {
  if (Math.abs(k) < EPS) throw new Error('senza x², y² e z² non è una sfera');
  const c = p3({ x: -D / (2 * k), y: -E / (2 * k), z: -F / (2 * k) });
  const r2 = pulito((D * D + E * E + F * F) / (4 * k * k) - G / k);
  if (r2 > EPS) return { tipo: 'sfera', sfera: sfera(c, pulito(Math.sqrt(r2))), r2 };
  if (Math.abs(r2) <= EPS) return { tipo: 'punto', c, r2: 0 };
  return { tipo: 'vuota', c, r2 };
}

// Il numero che si ottiene mettendo P nel primo membro dell'equazione
// (x − a)² + (y − b)² + (z − c)² − r²: negativo dentro, zero sulla sfera,
// positivo fuori.
export const valoreNellaSfera = (s: Sfera, P: V3): number => {
  const w = vettore3(s.c, P);
  return pulito(prodottoScalare3(w, w) - s.r * s.r);
};
export function posizionePuntoSfera(P: V3, s: Sfera): 'interno' | 'sulla' | 'esterno' {
  const k = valoreNellaSfera(s, P);
  return Math.abs(k) < 1e-7 ? 'sulla' : k < 0 ? 'interno' : 'esterno';
}

// La sfera che ha AB come diametro: centro nel punto medio, raggio |AB| / 2.
export const sferaPerDiametro = (A: V3, B: V3): Sfera => sfera(medio3(A, B), pulito(distanza3(A, B) / 2));

// Il punto della sfera più vicino a P e quello più lontano: stanno sulla
// retta CP, alle distanze |CP| − r (in valore assoluto) e |CP| + r.
export function vicinoLontano(P: V3, s: Sfera): { vicino: V3; lontano: V3; dMin: number; dMax: number } {
  const w = vettore3(s.c, P);
  const m = modulo3(w);
  if (m < EPS) throw new Error('dal centro tutti i punti della sfera sono alla stessa distanza');
  const u = perNumero3(s.r / m, w);
  return { vicino: p3(somma3(s.c, u)), lontano: p3(somma3(s.c, perNumero3(-1, u))), dMin: pulito(Math.abs(m - s.r)), dMax: pulito(m + s.r) };
}

export type SezionePiano =
  | { tipo: 'cerchio'; centro: V3; raggio: number; d: number }
  | { tipo: 'tangente'; punto: V3; d: number }
  | { tipo: 'esterno'; d: number };

// Sfera e piano: con d = distanza del centro dal piano, se d < r il piano
// taglia un cerchio di centro H (il piede della perpendicolare) e raggio
// √(r² − d²); se d = r lo tocca in H; se d > r non lo incontra.
export function sezionePiano(s: Sfera, pi: Piano3): SezionePiano {
  const d = distanzaPuntoPiano(s.c, pi);
  const H = piedeSulPiano(s.c, pi);
  if (Math.abs(d - s.r) < 1e-7) return { tipo: 'tangente', punto: H, d };
  if (d > s.r) return { tipo: 'esterno', d };
  return { tipo: 'cerchio', centro: H, raggio: pulito(Math.sqrt(s.r * s.r - d * d)), d };
}

// Il piano tangente alla sfera nel punto P della sfera: è perpendicolare al
// raggio CP, quindi la sua normale è P − C.
export function pianoTangente(s: Sfera, P: V3): Piano3 {
  if (posizionePuntoSfera(P, s) !== 'sulla') throw new Error('il punto deve stare sulla sfera');
  return semplificaPiano(pianoPerPuntoNormale(P, vettore3(s.c, P)));
}

export type RettaSfera = { tipo: 'secante' | 'tangente' | 'esterna'; a: number; b: number; c: number; delta: number; t: number[]; punti: V3[] };

// Retta e sfera: sostituendo X = p + t · v nell'equazione della sfera si
// ottiene a t² + b t + c = 0 con a = v · v, b = 2 v · (p − C), c = |p − C|² − r².
// Il discriminante Δ = b² − 4ac decide: due punti, uno (tangente), nessuno.
export function rettaSfera(r: Retta3, s: Sfera): RettaSfera {
  const w = vettore3(s.c, r.p);
  const a = pulito(prodottoScalare3(r.v, r.v));
  const b = pulito(2 * prodottoScalare3(r.v, w));
  const c = pulito(prodottoScalare3(w, w) - s.r * s.r);
  const delta = pulito(b * b - 4 * a * c);
  if (Math.abs(delta) < 1e-9) {
    const t = pulito(-b / (2 * a));
    return { tipo: 'tangente', a, b, c, delta: 0, t: [t], punti: [puntoDellaRetta(r, t)] };
  }
  if (delta < 0) return { tipo: 'esterna', a, b, c, delta, t: [], punti: [] };
  const t = [(-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a)].map(pulito);
  return { tipo: 'secante', a, b, c, delta, t, punti: t.map((k) => puntoDellaRetta(r, k)) };
}

export type DueSfere =
  | { tipo: 'cerchio'; piano: Piano3; centro: V3; raggio: number }
  | { tipo: 'tangenti'; piano: Piano3; punto: V3 }
  | { tipo: 'separate' }
  | { tipo: 'una dentro l’altra' }
  | { tipo: 'concentriche' };

// Il piano che si ottiene sottraendo le due equazioni sviluppate: i termini
// x², y², z² se ne vanno. Se le sfere si tagliano, il loro cerchio comune sta
// lì (piano radicale).
export function pianoRadicale(s1: Sfera, s2: Sfera): Piano3 {
  const e1 = equazioneSfera(s1);
  const e2 = equazioneSfera(s2);
  return semplificaPiano(piano3(pulito(e1.D - e2.D), pulito(e1.E - e2.E), pulito(e1.F - e2.F), pulito(e1.G - e2.G)));
}

// Due sfere: con d = distanza dei centri, si tagliano in un cerchio quando
// |r₁ − r₂| < d < r₁ + r₂, si toccano quando d è uguale a uno dei due estremi.
export function dueSfere(s1: Sfera, s2: Sfera): DueSfere {
  const d = distanza3(s1.c, s2.c);
  if (d < EPS) return { tipo: 'concentriche' };
  const somma = s1.r + s2.r;
  const diff = Math.abs(s1.r - s2.r);
  if (d > somma + 1e-9) return { tipo: 'separate' };
  if (d < diff - 1e-9) return { tipo: 'una dentro l’altra' };
  const piano = pianoRadicale(s1, s2);
  const sez = sezionePiano(s1, piano);
  if (sez.tipo === 'cerchio') return { tipo: 'cerchio', piano, centro: sez.centro, raggio: sez.raggio };
  return { tipo: 'tangenti', piano, punto: piedeSulPiano(s1.c, piano) };
}

// Il GPS in piccolo: tre sfere (tre satelliti con le loro distanze). I piani
// radicali della prima con la seconda e con la terza si tagliano in una
// retta, che incontra la prima sfera in due punti al massimo.
export function trilaterazione(s1: Sfera, s2: Sfera, s3: Sfera): V3[] {
  const p12 = pianoRadicale(s1, s2);
  const p13 = pianoRadicale(s1, s3);
  const pos = posizionePiani(p12, p13);
  if (pos.tipo !== 'incidenti') return [];
  return rettaSfera(pos.retta, s1).punti;
}

// Il piano assiale del segmento AB: i punti alla stessa distanza da A e da B.
// Passa per il punto medio ed è perpendicolare ad AB:
// 2(B − A) · X = |B|² − |A|².
export function pianoAssiale(A: V3, B: V3): Piano3 {
  const n = vettore3(A, B);
  if (nullo(n)) throw new Error('A e B devono essere diversi');
  const quad = (P: V3): number => prodottoScalare3(P, P);
  return semplificaPiano(piano3(2 * n.x, 2 * n.y, 2 * n.z, pulito(quad(A) - quad(B))));
}

// La sfera per quattro punti non complanari: il centro sta sui piani assiali
// di AB, AC e AD (un sistema di tre equazioni); null se i punti sono complanari.
export function sferaPerQuattroPunti(A: V3, B: V3, C: V3, D: V3): Sfera | null {
  if (Math.abs(prodottoMisto(vettore3(A, B), vettore3(A, C), vettore3(A, D))) < EPS) return null;
  const righe = [B, C, D].map((Q) => {
    const p = pianoAssiale(A, Q);
    return [p.a, p.b, p.c, -p.d];
  });
  const s = sistema3(righe);
  if (!s) return null;
  const c = p3({ x: s[0], y: s[1], z: s[2] });
  return sfera(c, distanza3(c, A));
}

// ---------------------------------------------------------------------------
// La Terra come sfera
// ---------------------------------------------------------------------------

export { RAGGIO_TERRA_KM };

// Dalla latitudine φ e dalla longitudine λ (in gradi, nord ed est positivi)
// alle coordinate: l'origine nel centro della Terra, l'asse x verso il punto
// (0°; 0°) nel golfo di Guinea, l'asse y verso (0°; 90° E), l'asse z verso il
// polo nord: x = R cos φ cos λ, y = R cos φ sin λ, z = R sin φ.
export function daGeografiche(lat: number, lon: number, R = RAGGIO_TERRA_KM): V3 {
  const f = lat * GRADI;
  const l = lon * GRADI;
  return p3({ x: R * Math.cos(f) * Math.cos(l), y: R * Math.cos(f) * Math.sin(l), z: R * Math.sin(f) });
}
// L'angolo al centro della Terra fra due luoghi, in gradi.
export const angoloAlCentro = (lat1: number, lon1: number, lat2: number, lon2: number): number =>
  angolo3(daGeografiche(lat1, lon1, 1), daGeografiche(lat2, lon2, 1));
// La strada più corta sulla superficie (un arco di cerchio massimo) e la
// corda, la linea dritta che passerebbe dentro la Terra.
export const distanzaArco = (lat1: number, lon1: number, lat2: number, lon2: number, R = RAGGIO_TERRA_KM): number =>
  pulito(R * angoloAlCentro(lat1, lon1, lat2, lon2) * GRADI);
export const distanzaCorda = (lat1: number, lon1: number, lat2: number, lon2: number, R = RAGGIO_TERRA_KM): number =>
  distanza3(daGeografiche(lat1, lon1, R), daGeografiche(lat2, lon2, R));
// Il raggio del parallelo alla latitudine φ (la distanza dall'asse
// terrestre) e la sua lunghezza.
export const raggioParallelo = (lat: number, R = RAGGIO_TERRA_KM): number => pulito(R * Math.cos(lat * GRADI));
export const lunghezzaParallelo = (lat: number, R = RAGGIO_TERRA_KM): number => pulito(2 * Math.PI * raggioParallelo(lat, R));

// ---------------------------------------------------------------------------
// La vista: come le figure disegnano lo spazio
// ---------------------------------------------------------------------------

// Una proiezione ortogonale: si guarda la scena da molto lontano, nella
// direzione d = (cos θ cos φ; cos θ sin φ; sin θ) (φ = azimut misurato
// dall'asse x verso l'asse y, θ = altezza sopra il piano xy). Lo schermo ha
// per assi destra = (−sin φ; cos φ; 0) e su = (−sin θ cos φ; −sin θ sin φ;
// cos θ), entrambi perpendicolari a d: per questo una sfera di raggio r si
// vede come un cerchio di raggio scala · r. Le y dello schermo crescono
// verso il basso, come in SVG.
export type Vista = { phi: number; theta: number; scala: number; ox: number; oy: number };

export const vista = (phi: number, theta: number, scala: number, ox: number, oy: number): Vista => ({ phi, theta, scala, ox, oy });

export function assiSchermo(v: Vista): { destra: V3; su: V3; verso: V3 } {
  const f = v.phi * GRADI;
  const t = v.theta * GRADI;
  return {
    destra: { x: -Math.sin(f), y: Math.cos(f), z: 0 },
    su: { x: -Math.sin(t) * Math.cos(f), y: -Math.sin(t) * Math.sin(f), z: Math.cos(t) },
    verso: { x: Math.cos(t) * Math.cos(f), y: Math.cos(t) * Math.sin(f), z: Math.sin(t) },
  };
}

export function proietta(v: Vista, P: V3): { x: number; y: number } {
  const { destra, su } = assiSchermo(v);
  return { x: v.ox + v.scala * prodottoScalare3(P, destra), y: v.oy - v.scala * prodottoScalare3(P, su) };
}

// Un punto della sfera si vede se sta sull'emisfero rivolto verso chi guarda.
export const visibileSullaSfera = (v: Vista, s: Sfera, P: V3): boolean => prodottoScalare3(vettore3(s.c, P), assiSchermo(v).verso) >= -1e-9;

// Da che parte del piano sta chi guarda: +1 o −1 (0 se guarda di taglio).
// Un punto P è dalla stessa parte di chi guarda quando il segno di
// valoreNelPiano(P) è questo.
export const latoDiChiGuarda = (v: Vista, pi: Piano3): number => Math.sign(pulito(prodottoScalare3(normale(pi), assiSchermo(v).verso)));

// I punti di un cerchio dello spazio, di centro c, raggio ρ, nel piano
// perpendicolare a n: n punti equidistanti, il primo ripetuto in fondo.
export function cerchio3(c: V3, n: V3, rho: number, quanti = 72): V3[] {
  const m = modulo3(n);
  if (m < EPS) throw new Error('serve una normale non nulla');
  const u = perNumero3(1 / m, n);
  const aiuto = Math.abs(u.x) < 0.9 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
  const e1v = prodottoVettoriale(u, aiuto);
  const e1 = perNumero3(1 / modulo3(e1v), e1v);
  const e2 = prodottoVettoriale(u, e1);
  const out: V3[] = [];
  for (let k = 0; k <= quanti; k++) {
    const a = (2 * Math.PI * k) / quanti;
    out.push(somma3(c, somma3(perNumero3(rho * Math.cos(a), e1), perNumero3(rho * Math.sin(a), e2))));
  }
  return out;
}
