// Le figure dei capitoli « Rette e piani nello spazio » e « La sfera e i
// problemi nello spazio » (liceo, terzo anno): i tre piani coordinati con un
// punto e le sue proiezioni; un vettore con i suoi angoli direttori; il
// prodotto vettoriale e l'area del parallelogramma; lo schema di Sarrus; una
// retta con i punti di t = 0, 1, 2; parallele, incidenti e sghembe su un cubo;
// un piano con le sue intercette e la normale; una retta che buca un piano; la
// distanza di un punto da un piano; il tetraedro della verifica. Poi la sfera
// con centro e raggio; i tre casi di r²; punti dentro, sulla e fuori; il
// cerchio di sezione; il piano tangente; una retta secante; due sfere; la
// Terra con latitudine e longitudine; il piano assiale; la sfera della verifica.
//
// Tutte le figure guardano lo spazio dalla stessa parte (VISTA): una
// proiezione ortogonale, così una sfera è un cerchio. I numeri vengono da
// spazio.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import {
  assiSchermo, cerchio3, prodottoVettoriale, proietta, sarrus, visibileSullaSfera, vista, type Sfera, type V3, type Vista,
} from './spazio';
import { modulo3, perNumero3, prodottoScalare3, somma3, vettore3 } from './vettori';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
const O3 = v3(0, 0, 0);
const unit = (v: V3): V3 => perNumero3(1 / modulo3(v), v);
const lungo = (A: V3, dir: V3, k: number): V3 => somma3(A, perNumero3(k, unit(dir)));

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

// La direzione da cui guardano tutte le figure: azimut 30° dall'asse x verso
// l'asse y, 20° sopra il piano xy. L'asse x viene verso chi guarda (in basso a
// sinistra), l'asse y va a destra, l'asse z in alto.
export const VISTA = { phi: 30, theta: 20 };

// Il nome di un vettore: le lettere sono testo, la freccia sopra è una linea
// disegnata con una piccola punta piena. « pezzi » sono le lettere; '×' resta
// senza freccia.
function nomeVettore(prims: Prim[], x: number, y: number, pezzi: string[], tinta: Tinta, corpo = 14): void {
  const w = 0.55 * corpo;
  const passo = w + 6;
  const x0 = x - ((pezzi.length - 1) * passo) / 2;
  pezzi.forEach((pz, i) => {
    const cx = x0 + i * passo;
    prims.push(scritta(cx, y, pz, { corpo, tinta, corsivo: pz !== '×' }));
    if (pz === '×') return;
    const ya = d1(y - 0.8 * corpo);
    prims.push({ t: 'linea', da: P(d1(cx - w / 2 + 1), ya), a: P(d1(cx + w / 2 - 1), ya), tinta, spessore: 1.2 });
    prims.push({ t: 'poly', punti: [P(d1(cx + w / 2 + 2.5), ya), P(d1(cx + w / 2 - 1.5), d1(ya - 2.5)), P(d1(cx + w / 2 - 1.5), d1(ya + 2.5))], chiusa: true, riempi: tinta });
  });
}

// Una polilinea divisa nei pezzi che si vedono e in quelli nascosti: ogni
// segmento prende il verdetto del suo punto di mezzo. Per un cerchio chiuso
// si comincia da un cambio, così il pezzo che passa dall'inizio non si spezza.
export function spezza(pts: V3[], vis: (X: V3) => boolean): { vis: boolean; pts: V3[] }[] {
  const n = pts.length - 1;
  const seg = Array.from({ length: n }, (_, k) => vis(perNumero3(0.5, somma3(pts[k], pts[k + 1]))));
  const chiuso = modulo3(vettore3(pts[0], pts[n])) < 1e-9;
  let start = 0;
  if (chiuso) {
    const i = seg.findIndex((f, k) => f !== seg[(k - 1 + n) % n]);
    if (i > 0) start = i;
  }
  const runs: { vis: boolean; pts: V3[] }[] = [];
  for (let j = 0; j < n; j++) {
    const k = (start + j) % n;
    const ultimo = runs[runs.length - 1];
    if (ultimo && ultimo.vis === seg[k]) ultimo.pts.push(pts[k + 1]);
    else runs.push({ vis: seg[k], pts: [pts[k], pts[k + 1]] });
  }
  return runs;
}

export class Scena {
  readonly prims: Prim[] = [];
  readonly v: Vista;
  constructor(scala: number, ox: number, oy: number) {
    this.v = vista(VISTA.phi, VISTA.theta, scala, ox, oy);
  }
  q(A: V3): Punto {
    const p = proietta(this.v, A);
    return P(d1(p.x), d1(p.y));
  }
  linea(A: V3, B: V3, op: { tinta?: Tinta; spessore?: number; tratteggio?: boolean } = {}): void {
    this.prims.push({ t: 'linea', da: this.q(A), a: this.q(B), tinta: op.tinta ?? 'base', spessore: op.spessore ?? 1.6, tratteggio: op.tratteggio });
  }
  freccia(A: V3, B: V3, tinta: Tinta = 'base', spessore = 2): void {
    this.prims.push({ t: 'freccia', da: this.q(A), a: this.q(B), tinta, spessore });
  }
  punto(A: V3, tinta: Tinta = 'base', r = 3.5): void {
    this.prims.push({ t: 'cerchio', c: this.q(A), r, riempi: tinta });
  }
  vuoto(A: V3, tinta: Tinta = 'base', r = 3.5): void {
    this.prims.push({ t: 'cerchio', c: this.q(A), r, riempi: 'sfondo', bordo: tinta, spessore: 1.6 });
  }
  testo(A: V3, dx: number, dy: number, testo: string, op: Parameters<typeof scritta>[3] = {}): void {
    const q = this.q(A);
    this.prims.push(scritta(q.x + dx, q.y + dy, testo, op));
  }
  vettoreNome(A: V3, dx: number, dy: number, pezzi: string[], tinta: Tinta, corpo = 14): void {
    const q = this.q(A);
    nomeVettore(this.prims, q.x + dx, q.y + dy, pezzi, tinta, corpo);
  }
  poly(pts: V3[], op: { riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean; chiusa?: boolean } = {}): void {
    this.prims.push({ t: 'poly', punti: pts.map((p) => this.q(p)), chiusa: op.chiusa ?? true, riempi: op.riempi, bordo: op.bordo, spessore: op.spessore, tratteggio: op.tratteggio });
  }
  tracciato(pts: V3[], op: { tinta?: Tinta; spessore?: number; tratteggio?: boolean } = {}): void {
    const d = pts.map((p, i) => { const q = this.q(p); return `${i === 0 ? 'M' : 'L'} ${q.x} ${q.y}`; }).join(' ');
    this.prims.push({ t: 'path', d, bordo: op.tinta ?? 'base', spessore: op.spessore ?? 1.6, tratteggio: op.tratteggio });
  }
  // Una polilinea con i pezzi nascosti tratteggiati e più sottili.
  aPezzi(pts: V3[], vis: (X: V3) => boolean, tinta: Tinta, spessore = 1.8): void {
    for (const r of spezza(pts, vis)) this.tracciato(r.pts, { tinta, spessore: r.vis ? spessore : 1.2, tratteggio: !r.vis });
  }
  // Gli assi dal punto « da » (di solito l'origine) fino alle lunghezze L, con
  // il nome oltre la punta.
  assi(L: [number, number, number], op: { tinta?: Tinta; nomi?: boolean } = {}): void {
    const fini = [v3(L[0], 0, 0), v3(0, L[1], 0), v3(0, 0, L[2])];
    const spost: [number, number][] = [[-8, 10], [12, 4], [0, -12]];
    fini.forEach((f, i) => {
      this.freccia(O3, f, op.tinta ?? 'base', 1.4);
      if (op.nomi !== false) this.testo(f, spost[i][0], spost[i][1], 'xyz'[i], { corpo: 13, corsivo: true });
    });
  }
  sfera(s: Sfera, op: { riempi?: Tinta; bordo?: Tinta; spessore?: number } = {}): void {
    this.prims.push({ t: 'cerchio', c: this.q(s.c), r: d1(this.v.scala * s.r), riempi: op.riempi, bordo: op.bordo ?? 'blu', spessore: op.spessore ?? 1.8 });
  }
  // Un cerchio dello spazio che sta su una sfera: davanti pieno, dietro
  // tratteggiato.
  cerchioSu(s: Sfera, c: V3, n: V3, rho: number, tinta: Tinta, spessore = 1.8): void {
    this.aPezzi(cerchio3(c, n, rho, 72), (X) => visibileSullaSfera(this.v, s, X), tinta, spessore);
  }
  // Un cerchio di una figura « di fil di ferro » (la sfera senza riempimento):
  // pieno il mezzo cerchio verso chi guarda, tratteggiato l'altro.
  cerchioDavanti(c: V3, n: V3, rho: number, tinta: Tinta, spessore = 1.8): void {
    this.aPezzi(cerchio3(c, n, rho, 72), (X) => visibileSullaSfera(this.v, { c, r: rho }, X), tinta, spessore);
  }
  // Il quadratino dell'angolo retto in V fra le direzioni a e b, in 3D.
  angoloRetto(V: V3, a: V3, b: V3, lato: number, tinta: Tinta = 'base'): void {
    const A = lungo(V, a, lato);
    const B = lungo(V, b, lato);
    this.poly([A, somma3(A, vettore3(V, B)), B], { bordo: tinta, spessore: 1.2, chiusa: false });
  }
  // L'archetto di un angolo in V, dalla direzione a alla direzione b, nel
  // piano che le contiene.
  arco(V: V3, a: V3, b: V3, r: number, tinta: Tinta): V3 {
    const ua = unit(a);
    const ub = unit(b);
    const c = prodottoScalare3(ua, ub);
    const e = unit(somma3(ub, perNumero3(-c, ua)));
    const ang = Math.acos(Math.max(-1, Math.min(1, c)));
    const pts: V3[] = [];
    for (let k = 0; k <= 20; k++) {
      const t = (ang * k) / 20;
      pts.push(somma3(V, somma3(perNumero3(r * Math.cos(t), ua), perNumero3(r * Math.sin(t), e))));
    }
    this.tracciato(pts, { tinta, spessore: 1.6 });
    return pts[10];
  }
}

// ---------------------------------------------------------------------------
// 284. Il riferimento cartesiano: P = (3; 4; 2) e le sue tre proiezioni
// ---------------------------------------------------------------------------

export const RIFERIMENTO = { P: v3(3, 4, 2), A: v3(3, 4, 0), B: v3(3, 0, 2), C: v3(0, 4, 2), K: v3(0, 0, 2) };
{
  const s = new Scena(40, 168, 196);
  const { P: Pp, A, B, C, K } = RIFERIMENTO;
  s.poly([O3, v3(5, 0, 0), v3(5, 6, 0), v3(0, 6, 0)], { riempi: 'pieno' });
  s.poly([O3, v3(5, 0, 0), v3(5, 0, 3.6), v3(0, 0, 3.6)], { riempi: 'pienoVerde' });
  s.poly([O3, v3(0, 6, 0), v3(0, 6, 3.6), v3(0, 0, 3.6)], { riempi: 'pienoOcra' });
  s.testo(v3(4.6, 5.2, 0), 0, 0, 'xy', { corpo: 13, corsivo: true, tinta: 'blu' });
  s.testo(v3(4.6, 0, 3), 0, 0, 'xz', { corpo: 13, corsivo: true, tinta: 'verde' });
  s.testo(v3(0, 5.4, 3), 0, 0, 'yz', { corpo: 13, corsivo: true, tinta: 'ocra' });
  s.assi([6.2, 7.2, 4.4]);
  // Gli spigoli della scatola che non stanno sugli assi.
  const grigio = { tinta: 'grigio' as Tinta, spessore: 1.1, tratteggio: true };
  s.linea(A, v3(3, 0, 0), grigio);
  s.linea(A, v3(0, 4, 0), grigio);
  s.linea(B, v3(3, 0, 0), grigio);
  s.linea(B, K, grigio);
  s.linea(C, v3(0, 4, 0), grigio);
  s.linea(C, K, grigio);
  // Da P alle tre proiezioni.
  for (const Q of [A, B, C]) s.linea(Pp, Q, { tinta: 'blu', spessore: 1.4, tratteggio: true });
  // La distanza di P dall'asse z: da P a (0; 0; 2).
  s.linea(Pp, K, { tinta: 'verde', spessore: 2.4 });
  s.testo(v3(1.5, 2, 2), 0, -14, '5', { corpo: 13, tinta: 'verde' });
  s.testo(v3(3, 0, 0), -4, 12, '3', { corpo: 11, peso: 'normale' });
  s.testo(v3(0, 4, 0), 2, 13, '4', { corpo: 11, peso: 'normale' });
  s.testo(K, -15, -1, '2', { corpo: 11, peso: 'normale' });
  for (const Q of [A, B, C]) s.punto(Q, 'blu', 3.2);
  s.punto(Pp, 'rosso', 4);
  s.testo(Pp, 5, -15, 'P', { corpo: 14, tinta: 'rosso' });
  s.testo(A, 2, 14, 'A', { corpo: 13, tinta: 'blu' });
  s.testo(B, -13, -2, 'B', { corpo: 13, tinta: 'blu' });
  s.testo(C, 4, -12, 'C', { corpo: 13, tinta: 'blu' });
  s.testo(O3, 4, 14, 'O', { corpo: 12 });
  registra('mat-sp-riferimento', fig(440, 300, s.prims, 'mat.sp.riferimentoDid'));
}

// ---------------------------------------------------------------------------
// 285. Gli angoli direttori di v = (2; 3; 6), lungo 7
// ---------------------------------------------------------------------------

export const DIRETTORI = { v: v3(2, 3, 6) };
{
  const s = new Scena(29, 150, 240);
  const { v } = DIRETTORI;
  s.assi([4.4, 5.6, 7.8]);
  const piede = v3(v.x, v.y, 0);
  const grigio = { tinta: 'grigio' as Tinta, spessore: 1.1, tratteggio: true };
  s.linea(v, piede, grigio);
  s.linea(piede, v3(v.x, 0, 0), grigio);
  s.linea(piede, v3(0, v.y, 0), grigio);
  s.freccia(O3, v, 'rosso', 2.6);
  const mA = s.arco(O3, v3(1, 0, 0), v, 1.5, 'ocra');
  const mB = s.arco(O3, v3(0, 1, 0), v, 2.1, 'verde');
  const mC = s.arco(O3, v3(0, 0, 1), v, 2.7, 'viola');
  s.testo(mA, -14, 3, 'α', { corpo: 14, tinta: 'ocra' });
  s.testo(mB, -3, 14, 'β', { corpo: 14, tinta: 'verde' });
  s.testo(mC, -2, -16, 'γ', { corpo: 14, tinta: 'viola' });
  s.punto(v, 'rosso', 3.5);
  s.testo(v, 12, -6, 'P', { corpo: 13, tinta: 'rosso' });
  s.vettoreNome(perNumero3(0.62, v), 11, 5, ['v'], 'rosso');
  const x0 = 330;
  ([['cos α = 2/7', 'ocra'], ['cos β = 3/7', 'verde'], ['cos γ = 6/7', 'viola']] as [string, Tinta][]).forEach(([t, c], i) => {
    s.prims.push(scritta(x0, 60 + 26 * i, t, { corpo: 13, tinta: c }));
  });
  s.prims.push(scritta(x0, 150, '|v| = 7', { corpo: 13, tinta: 'rosso' }));
  registra('mat-sp-angoli', fig(420, 300, s.prims, 'mat.sp.angoliDid'));
}

// ---------------------------------------------------------------------------
// 286. Il prodotto vettoriale: u = (2; 0; −1), v = (2; 3; 0), u × v = (3; −2; 6), lungo 7
// ---------------------------------------------------------------------------

export const VETTORIALE = { u: v3(2, 0, -1), v: v3(2, 3, 0) };
{
  const s = new Scena(32, 250, 196);
  const { u, v } = VETTORIALE;
  const w = prodottoVettoriale(u, v);
  const uv = somma3(u, v);
  s.poly([O3, u, uv, v], { riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2 });
  s.testo(perNumero3(0.5, uv), 0, 50, '', { chiave: 'mat.sp.area7', corpo: 12, tinta: 'verde' });
  s.angoloRetto(O3, w, u, 0.5);
  s.angoloRetto(O3, w, v, 0.5);
  s.freccia(O3, u, 'blu', 2.6);
  s.freccia(O3, v, 'blu', 2.6);
  s.freccia(O3, w, 'rosso', 2.8);
  s.vettoreNome(u, -14, 6, ['u'], 'blu');
  s.vettoreNome(v, 14, 6, ['v'], 'blu');
  s.vettoreNome(w, 36, 6, ['u', '×', 'v'], 'rosso');
  s.testo(O3, -19, 10, 'O', { corpo: 12 });
  s.prims.push(scritta(360, 70, '|u × v| = 7', { corpo: 13, tinta: 'rosso' }));
  registra('mat-sp-vettoriale', fig(440, 300, s.prims, 'mat.sp.vettorialeDid'));
}

// ---------------------------------------------------------------------------
// 287. La regola di Sarrus per il determinante 3 × 3
// ---------------------------------------------------------------------------

export const SARRUS = { m: [[2, 1, 3], [0, 4, 1], [1, 2, 5]], x0: 60, y0: 74, dx: 50, dy: 40 };
export const cellaSarrus = (r: number, c: number): Punto => P(SARRUS.x0 + c * SARRUS.dx, SARRUS.y0 + r * SARRUS.dy);
{
  const { m, dx, dy } = SARRUS;
  const prims: Prim[] = [];
  const sr = sarrus(m);
  // Le due sbarre del determinante attorno alle tre colonne vere.
  const a = cellaSarrus(0, 0);
  const b = cellaSarrus(2, 2);
  for (const x of [a.x - 22, b.x + 22]) prims.push({ t: 'linea', da: P(x, a.y - 18), a: P(x, b.y + 18), tinta: 'base', spessore: 1.8 });
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const p = cellaSarrus(r, c);
      prims.push(scritta(p.x, p.y, String(m[r][c % 3]), { corpo: 16, tinta: c < 3 ? 'base' : 'grigio', peso: c < 3 ? 'forte' : 'normale' }));
    }
  }
  // Le diagonali, interrotte attorno ai numeri: verdi quelle che scendono
  // (si sommano), rosse quelle che salgono (si sottraggono).
  const tratto = (A: Punto, B: Punto, tinta: Tinta): void => {
    const lx = B.x - A.x;
    const ly = B.y - A.y;
    const l = Math.hypot(lx, ly);
    const k = 12 / l;
    prims.push({ t: 'linea', da: P(d1(A.x + lx * k), d1(A.y + ly * k)), a: P(d1(B.x - lx * k), d1(B.y - ly * k)), tinta, spessore: 1.8 });
  };
  for (let k = 0; k < 3; k++) {
    for (let r = 0; r < 2; r++) {
      tratto(cellaSarrus(r, k + r), cellaSarrus(r + 1, k + r + 1), 'verde');
      tratto(cellaSarrus(2 - r, k + r), cellaSarrus(1 - r, k + r + 1), 'rosso');
    }
    const giu = cellaSarrus(2, k + 2);
    const su = cellaSarrus(0, k + 2);
    prims.push(scritta(giu.x, giu.y + 30, sr.piu[k] === 0 ? '0' : `+${sr.piu[k]}`, { corpo: 13, tinta: 'verde' }));
    prims.push(scritta(su.x, su.y - 30, sr.meno[k] === 0 ? '0' : `−${sr.meno[k]}`, { corpo: 13, tinta: 'rosso' }));
  }
  const piu = sr.piu.reduce((s, x) => s + x, 0);
  const meno = sr.meno.reduce((s, x) => s + x, 0);
  const xr = cellaSarrus(0, 4).x + 46;
  prims.push(scritta(xr, 74, `+ ${sr.piu.join(' + ')} = ${piu}`, { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(xr, 114, `− (${sr.meno.join(' + ')}) = −${meno}`, { corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(xr, 162, `det = ${piu} − ${meno} = ${sr.det}`, { corpo: 15, ancora: 'inizio' }));
  void dx; void dy;
  registra('mat-sp-misto', fig(460, 210, prims, 'mat.sp.mistoDid'));
}

// ---------------------------------------------------------------------------
// 288. La retta X = A + t · v con A = (4; 0; 1) e v = (−2; 2; 1)
// ---------------------------------------------------------------------------

export const RETTA = { A: v3(4, 0, 1), v: v3(-2, 2, 1), t: [-0.7, 2.6] };
const suRetta = (t: number): V3 => somma3(RETTA.A, perNumero3(t, RETTA.v));
{
  const s = new Scena(34, 176, 196);
  const { A, v, t } = RETTA;
  s.poly([O3, v3(0, 6.4, 0), v3(0, 6.4, 4.2), v3(0, 0, 4.2)], { riempi: 'pienoOcra' });
  s.testo(v3(0, 6, 3.7), -2, 0, 'yz', { corpo: 13, corsivo: true, tinta: 'ocra' });
  s.assi([6.8, 7.4, 4.8]);
  const ombra = (k: number): V3 => ({ ...suRetta(k), z: 0 });
  s.linea(ombra(t[0]), ombra(t[1]), { tinta: 'grigio', spessore: 1.1, tratteggio: true });
  for (const k of [0, 1, 2]) s.linea(suRetta(k), ombra(k), { tinta: 'grigio', spessore: 1.1, tratteggio: true });
  s.linea(suRetta(t[0]), suRetta(t[1]), { tinta: 'blu', spessore: 2.2 });
  s.freccia(A, somma3(A, v), 'rosso', 2.8);
  s.vettoreNome(suRetta(0.5), -4, -16, ['v'], 'rosso');
  s.testo(suRetta(t[1]), 6, -10, 'r', { corpo: 14, corsivo: true, tinta: 'blu' });
  for (const k of [0, 1, 2]) s.punto(suRetta(k), k === 2 ? 'ocra' : 'blu', 3.6);
  s.testo(suRetta(0), -19, 24, 't = 0', { corpo: 12, tinta: 'blu' });
  s.testo(suRetta(1), 30, 6, 't = 1', { corpo: 12, tinta: 'blu' });
  s.testo(suRetta(2), 30, 6, 't = 2', { corpo: 12, tinta: 'ocra' });
  s.testo(O3, -4, 14, 'O', { corpo: 12 });
  registra('mat-sp-retta', fig(440, 300, s.prims, 'mat.sp.rettaDid'));
}

// ---------------------------------------------------------------------------
// 289. Due rette nello spazio, sugli spigoli di un cubo di lato 4
// ---------------------------------------------------------------------------

export const CUBO: Record<string, V3> = {
  A: v3(4, 0, 0), B: v3(4, 4, 0), C: v3(0, 4, 0), D: v3(0, 0, 0), E: v3(4, 0, 4), F: v3(4, 4, 4), G: v3(0, 4, 4), H: v3(0, 0, 4),
};
export const COPPIE_CUBO = { riferimento: ['A', 'B'], parallela: ['E', 'F'], incidente: ['B', 'C'], sghemba: ['C', 'G'] };
{
  const s = new Scena(44, 150, 191);
  const K = CUBO;
  const spigoli: [string, string][] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E'], ['A', 'E'], ['B', 'F'], ['C', 'G'], ['D', 'H']];
  const colorati = new Map<string, [Tinta, number]>([['A-B', ['base', 3.2]], ['E-F', ['blu', 3.2]], ['B-C', ['verde', 3.2]], ['C-G', ['rosso', 3.2]]]);
  for (const [a, b] of spigoli) {
    if (colorati.has(`${a}-${b}`)) continue;
    const nascosto = a === 'D' || b === 'D';
    s.linea(K[a], K[b], nascosto ? { tinta: 'tenue', spessore: 1.2, tratteggio: true } : { tinta: 'grigio', spessore: 1.4 });
  }
  for (const [k, [t, sp]] of colorati) { const [a, b] = k.split('-'); s.linea(K[a], K[b], { tinta: t, spessore: sp }); }
  const posti: Record<string, [number, number]> = { A: [-10, 12], B: [2, 15], C: [10, 4], D: [-12, -4], E: [-12, -4], F: [3, -12], G: [6, -12], H: [-6, -12] };
  for (const [n, [dx, dy]] of Object.entries(posti)) s.testo(K[n], dx, dy, n, { corpo: 13 });
  s.testo(perNumero3(0.5, somma3(K.E, K.F)), -25, 10, '', { chiave: 'mat.sp.parallele', corpo: 12, tinta: 'blu' });
  s.testo(perNumero3(0.5, somma3(K.B, K.C)), 16, 24, '', { chiave: 'mat.sp.incidenti', corpo: 12, tinta: 'verde' });
  s.testo(perNumero3(0.5, somma3(K.C, K.G)), 12, 0, '', { chiave: 'mat.sp.sghembe', corpo: 12, tinta: 'rosso', ancora: 'inizio' });
  registra('mat-sp-rette', fig(420, 300, s.prims, 'mat.sp.retteDid'));
}

// ---------------------------------------------------------------------------
// 290. Il piano 2x + 3y + 6z = 12: intercette 6, 4, 2 e normale (2; 3; 6)
// ---------------------------------------------------------------------------

export const PIANO = { n: v3(2, 3, 6), k: 12, X: v3(6, 0, 0), Y: v3(0, 4, 0), Z: v3(0, 0, 2) };
{
  const s = new Scena(36, 206, 184);
  const { n, X, Y, Z } = PIANO;
  s.assi([7.8, 5.8, 3.6]);
  s.poly([X, Y, Z], { riempi: 'pieno', bordo: 'blu', spessore: 1.8 });
  for (const Q of [X, Y, Z]) s.linea(O3, Q, { tinta: 'tenue', spessore: 1.1, tratteggio: true });
  const G = perNumero3(1 / 3, somma3(X, somma3(Y, Z)));
  const fine = lungo(G, n, 2.4);
  s.angoloRetto(G, n, vettore3(G, X), 0.35, 'rosso');
  s.freccia(G, fine, 'rosso', 2.6);
  s.vettoreNome(fine, 20, 2, ['n'], 'rosso');
  for (const Q of [X, Y, Z]) s.punto(Q, 'blu', 3.4);
  s.testo(X, -1, -14, '6', { corpo: 13, tinta: 'blu' });
  s.testo(Y, 0, 15, '4', { corpo: 13, tinta: 'blu' });
  s.testo(Z, -11, -6, '2', { corpo: 13, tinta: 'blu' });
  s.testo(O3, 4, 15, 'O', { corpo: 12 });
  s.prims.push(scritta(20, 40, '2x + 3y + 6z = 12', { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sp-piano', fig(440, 300, s.prims, 'mat.sp.pianoDid'));
}

// ---------------------------------------------------------------------------
// 291. La retta X = t · (1; 2; 2) buca il piano 2x + 2y + z = 8 in Q = (1; 2; 2)
// ---------------------------------------------------------------------------

export const BUCO = { v: v3(1, 2, 2), n: v3(2, 2, 1), k: 8, X: v3(4, 0, 0), Y: v3(0, 4, 0), Z: v3(0, 0, 8), tMax: 2.3 };
{
  const s = new Scena(26, 192, 256);
  const { v, n, X, Y, Z, tMax } = BUCO;
  s.assi([5.4, 5.8, 9.2]);
  s.poly([X, Y, Z], { riempi: 'pieno', bordo: 'blu', spessore: 1.8 });
  for (const Q of [X, Y, Z]) s.linea(O3, Q, { tinta: 'tenue', spessore: 1.1, tratteggio: true });
  const Q = v;
  s.linea(O3, Q, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  s.linea(Q, perNumero3(tMax, v), { tinta: 'rosso', spessore: 2.4 });
  s.freccia(Q, lungo(Q, n, 1.8), 'viola', 2);
  s.vettoreNome(lungo(Q, n, 1.8), 2, 18, ['n'], 'viola');
  s.punto(Q, 'rosso', 4);
  s.testo(Q, -14, -4, 'Q', { corpo: 14, tinta: 'rosso' });
  s.testo(perNumero3(tMax, v), 10, -4, 'r', { corpo: 14, corsivo: true, tinta: 'rosso' });
  s.testo(v3(0.6, 0.8, 5.4), 0, 0, 'π', { corpo: 15, corsivo: true, tinta: 'blu' });
  for (const P0 of [X, Y, Z]) s.punto(P0, 'blu', 3.2);
  s.testo(X, -6, -10, '4', { corpo: 13, tinta: 'blu' });
  s.testo(Y, 0, 15, '4', { corpo: 13, tinta: 'blu' });
  s.testo(Z, -11, -4, '8', { corpo: 13, tinta: 'blu' });
  s.testo(O3, 4, 14, 'O', { corpo: 12 });
  s.prims.push(scritta(276, 40, '2x + 2y + z = 8', { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sp-retta-piano', fig(440, 320, s.prims, 'mat.sp.rettaPianoDid'));
}

// ---------------------------------------------------------------------------
// 292. La distanza di P = (6; −2; 4) dal piano 2x − 2y + z = 2: d = 6, H = (2; 2; 2)
// ---------------------------------------------------------------------------

export const DISTANZA = { n: v3(2, -2, 1), k: 2, P: v3(6, -2, 4), H: v3(2, 2, 2), Q: v3(-2, 6, 0) };
{
  const s = new Scena(24, 214, 176);
  const { n, P: Pp, H, Q } = DISTANZA;
  const a = unit(prodottoVettoriale(n, assiSchermo(s.v).verso));
  const b = unit(prodottoVettoriale(n, a));
  const angolo = (i: number, j: number): V3 => somma3(H, somma3(perNumero3(5.2 * i, a), perNumero3(7 * j, b)));
  // Il simmetrico sta dall'altra parte: il suo tratto è nascosto dal piano.
  s.poly([angolo(-1, -1), angolo(1, -1), angolo(1, 1), angolo(-1, 1)], { riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  s.linea(H, Q, { tinta: 'viola', spessore: 1.4, tratteggio: true });
  s.vuoto(Q, 'viola', 3.6);
  s.testo(Q, 12, 6, 'P′', { corpo: 13, tinta: 'viola' });
  s.angoloRetto(H, n, a, 0.6, 'rosso');
  s.linea(H, Pp, { tinta: 'rosso', spessore: 2.4 });
  s.punto(H, 'blu', 3.6);
  s.punto(Pp, 'rosso', 4);
  s.testo(H, 13, 12, 'H', { corpo: 13, tinta: 'blu' });
  s.testo(Pp, 11, -7, 'P', { corpo: 14, tinta: 'rosso' });
  s.testo(perNumero3(0.5, somma3(H, Pp)), 55, -9, 'd = 6', { corpo: 13, tinta: 'rosso' });
  s.testo(angolo(-1, 1), 25, 16, 'π', { corpo: 15, corsivo: true, tinta: 'blu' });
  s.prims.push(scritta(20, 286, '2x − 2y + z = 2', { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sp-distanze', fig(420, 300, s.prims, 'mat.sp.distanzeDid'));
}

// ---------------------------------------------------------------------------
// 293. La verifica: il tetraedro O, A = (6; 0; 0), B = (0; 6; 0), C = (0; 0; 6)
// ---------------------------------------------------------------------------

export const TETRAEDRO = { A: v3(6, 0, 0), B: v3(0, 6, 0), C: v3(0, 0, 6), H: v3(2, 2, 2) };
{
  const s = new Scena(28, 190, 212);
  const { A, B, C, H } = TETRAEDRO;
  for (const [Q, f, nome, dx, dy] of [[A, v3(8.2, 0, 0), 'x', -8, 10], [B, v3(0, 7.6, 0), 'y', 12, 4], [C, v3(0, 0, 7.2), 'z', 0, -12]] as [V3, V3, string, number, number][]) {
    s.freccia(Q, f, 'base', 1.4);
    s.testo(f, dx, dy, nome, { corpo: 13, corsivo: true });
  }
  s.poly([A, B, C], { riempi: 'pieno', bordo: 'blu', spessore: 2 });
  for (const Q of [A, B, C]) s.linea(O3, Q, { tinta: 'base', spessore: 1.2, tratteggio: true });
  s.linea(O3, H, { tinta: 'rosso', spessore: 1.8, tratteggio: true });
  s.punto(O3, 'base', 3.4);
  s.punto(H, 'rosso', 3.6);
  for (const Q of [A, B, C]) s.punto(Q, 'blu', 3.6);
  s.testo(O3, -7, 15, 'O', { corpo: 13 });
  s.testo(H, 12, -6, 'H', { corpo: 13, tinta: 'rosso' });
  s.testo(A, 4, 16, 'A', { corpo: 13, tinta: 'blu' });
  s.testo(B, 4, 16, 'B', { corpo: 13, tinta: 'blu' });
  s.testo(C, -14, 0, 'C', { corpo: 13, tinta: 'blu' });
  s.prims.push(scritta(300, 50, 'x + y + z = 6', { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-sp-verifica', fig(440, 300, s.prims, 'mat.sp.verificaSpDid'));
}

// ---------------------------------------------------------------------------
// 294. La sfera di centro C = (2; 3; 4) e raggio 3, con P = (4; 5; 3)
// ---------------------------------------------------------------------------

export const SFERA = { C: v3(2, 3, 4), r: 3, P: v3(4, 5, 3) };
{
  const s = new Scena(26, 150, 262);
  const { C, r, P: Pp } = SFERA;
  const sf: Sfera = { c: C, r };
  s.assi([5, 8.4, 8.6]);
  const piede = v3(C.x, C.y, 0);
  const grigio = { tinta: 'grigio' as Tinta, spessore: 1.1, tratteggio: true };
  s.linea(piede, v3(C.x, 0, 0), grigio);
  s.linea(piede, v3(0, C.y, 0), grigio);
  s.sfera(sf, { riempi: 'pieno', bordo: 'blu' });
  s.cerchioSu(sf, C, v3(0, 0, 1), r, 'blu', 1.4);
  s.linea(C, piede, grigio);
  s.linea(C, Pp, { tinta: 'rosso', spessore: 2.4 });
  s.punto(C, 'base', 3.6);
  s.punto(Pp, 'rosso', 4);
  s.testo(C, -12, -6, 'C', { corpo: 14 });
  s.testo(Pp, 12, 6, 'P', { corpo: 14, tinta: 'rosso' });
  s.testo(perNumero3(0.5, somma3(C, Pp)), 18, -19, 'r = 3', { corpo: 13, tinta: 'rosso' });
  s.testo(v3(C.x, 0, 0), -4, 12, '2', { corpo: 11, peso: 'normale' });
  s.testo(v3(0, C.y, 0), 0, 14, '3', { corpo: 11, peso: 'normale' });
  s.testo(O3, 1, 13, 'O', { corpo: 12 });
  s.prims.push(scritta(420, 40, '(x − 2)² + (y − 3)² + (z − 4)² = 9', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-sf-equazione', fig(440, 320, s.prims, 'mat.sp.equazioneDid'));
}

// ---------------------------------------------------------------------------
// 295. Tre equazioni, tre risposte: r² = 9, r² = 0, r² = −4
// ---------------------------------------------------------------------------

export const TRE_CASI = { r2: [9, 0, -4], centri: [80, 230, 380] };
{
  const prims: Prim[] = [];
  const [x1, x2, x3] = TRE_CASI.centri;
  const s = new Scena(16, x1, 96);
  const sf: Sfera = { c: O3, r: 3 };
  s.sfera(sf, { riempi: 'pieno', bordo: 'blu' });
  s.cerchioSu(sf, O3, v3(0, 0, 1), 3, 'blu', 1.4);
  s.punto(O3, 'base', 3.4);
  s.testo(O3, 10, -8, 'C', { corpo: 13 });
  prims.push(...s.prims);
  prims.push({ t: 'cerchio', c: P(x2, 96), r: 4, riempi: 'rosso' });
  prims.push(scritta(x2 + 12, 88, 'C', { corpo: 13, tinta: 'rosso' }));
  prims.push(scritta(x3, 96, '∅', { corpo: 30, tinta: 'grigio', peso: 'normale' }));
  const chiavi = ['mat.sp.unaSfera', 'mat.sp.unPunto', 'mat.sp.nessunPunto'];
  TRE_CASI.centri.forEach((x, i) => {
    const r2 = TRE_CASI.r2[i];
    prims.push(scritta(x, 172, `r² = ${String(r2).replace('-', '−')}`, { corpo: 14, tinta: i === 0 ? 'blu' : i === 1 ? 'rosso' : 'grigio' }));
    prims.push(scritta(x, 196, '', { chiave: chiavi[i], corpo: 12 }));
  });
  for (const x of [155, 305]) prims.push({ t: 'linea', da: P(x, 30), a: P(x, 200), tinta: 'tenue', spessore: 1 });
  registra('mat-sf-centro', fig(460, 216, prims, 'mat.sp.centroDid'));
}

// ---------------------------------------------------------------------------
// 296. Punti e sfera x² + y² + z² = 25: P dentro, Q sulla sfera, R fuori
// ---------------------------------------------------------------------------

export const TRE_PUNTI = { r: 5, P: v3(1, 2, 2), Q: v3(3, 0, 4), R: v3(-2, 6, 3) };
{
  const s = new Scena(22, 170, 166);
  const { r, P: Pp, Q, R } = TRE_PUNTI;
  const sf: Sfera = { c: O3, r };
  s.sfera(sf, { riempi: 'pieno', bordo: 'blu' });
  s.cerchioSu(sf, O3, v3(0, 0, 1), r, 'blu', 1.4);
  s.linea(O3, Pp, { tinta: 'verde', spessore: 2 });
  s.linea(O3, Q, { tinta: 'blu', spessore: 2 });
  s.linea(O3, R, { tinta: 'rosso', spessore: 2 });
  s.punto(O3, 'base', 3.6);
  s.punto(Pp, 'verde', 4);
  s.punto(Q, 'blu', 4);
  s.punto(R, 'rosso', 4);
  s.testo(O3, -4, 16, 'O', { corpo: 13 });
  s.testo(Pp, -9, -18, 'P', { corpo: 14, tinta: 'verde' });
  s.testo(Q, -14, -6, 'Q', { corpo: 14, tinta: 'blu' });
  s.testo(R, 12, -6, 'R', { corpo: 14, tinta: 'rosso' });
  s.testo(perNumero3(0.5, Pp), 15, 12, '3', { corpo: 12, tinta: 'verde' });
  s.testo(perNumero3(0.55, Q), -11, 6, '5', { corpo: 12, tinta: 'blu' });
  s.testo(perNumero3(0.78, R), 8, 14, '7', { corpo: 12, tinta: 'rosso' });
  const x0 = 300;
  ([['P', 'mat.sp.interno', 'verde'], ['Q', 'mat.sp.sulla', 'blu'], ['R', 'mat.sp.esterno', 'rosso']] as [string, string, Tinta][]).forEach(([n, k, c], i) => {
    s.prims.push(scritta(x0, 226 + 22 * i, `${n}:`, { corpo: 13, tinta: c, ancora: 'inizio' }));
    s.prims.push(scritta(x0 + 22, 226 + 22 * i, '', { chiave: k, corpo: 12, tinta: c, ancora: 'inizio' }));
  });
  registra('mat-sf-punto', fig(470, 300, s.prims, 'mat.sp.puntoDid'));
}

// ---------------------------------------------------------------------------
// 297. La sfera x² + y² + z² = 25 tagliata dal piano z = 3: un cerchio di raggio 4
// ---------------------------------------------------------------------------

export const SEZIONE = { r: 5, z: 3, M: v3(0, 4, 3) };
{
  const s = new Scena(22, 206, 182);
  const { r, z, M } = SEZIONE;
  const sf: Sfera = { c: O3, r };
  const H = v3(0, 0, z);
  const L = 5.8;
  s.poly([v3(L, -L, z), v3(L, L, z), v3(-L, L, z), v3(-L, -L, z)], { riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2 });
  s.sfera(sf, { bordo: 'blu' });
  s.cerchioDavanti(H, v3(0, 0, 1), Math.sqrt(r * r - z * z), 'rosso', 2.2);
  s.linea(O3, H, { tinta: 'base', spessore: 1.8 });
  s.linea(H, M, { tinta: 'rosso', spessore: 2 });
  s.linea(O3, M, { tinta: 'blu', spessore: 1.8 });
  s.angoloRetto(H, v3(0, 0, -1), v3(0, 1, 0), 0.5);
  s.punto(O3, 'base', 3.6);
  s.punto(H, 'base', 3.4);
  s.punto(M, 'rosso', 3.6);
  s.testo(O3, -12, 8, 'O', { corpo: 13 });
  s.testo(H, -12, -8, 'H', { corpo: 13 });
  s.testo(M, 15, 4, 'M', { corpo: 13, tinta: 'rosso' });
  s.testo(perNumero3(0.5, H), -28, -13, 'd = 3', { corpo: 12 });
  s.testo(perNumero3(0.5, somma3(H, M)), 0, -12, 'ρ = 4', { corpo: 12, tinta: 'rosso' });
  s.testo(perNumero3(0.5, M), 22, 28, 'r = 5', { corpo: 12, tinta: 'blu' });
  s.testo(v3(-L, L, z), -38, 4, 'z = 3', { corpo: 12, tinta: 'verde' });
  registra('mat-sf-piano', fig(420, 320, s.prims, 'mat.sp.sezioneDid'));
}

// ---------------------------------------------------------------------------
// 298. Il piano tangente nel punto P = (0; 4; 4) alla sfera di centro (1; 2; 2) e raggio 3
// ---------------------------------------------------------------------------

export const TANGENTE = { C: v3(1, 2, 2), r: 3, P: v3(0, 4, 4) };
{
  const s = new Scena(30, 160, 210);
  const { C, r, P: Pp } = TANGENTE;
  const sf: Sfera = { c: C, r };
  const n = vettore3(C, Pp);
  const e1 = unit(prodottoVettoriale(n, v3(0, 0, 1)));
  const e2 = unit(prodottoVettoriale(n, e1));
  const a = 2.6;
  const ang = (i: number, j: number): V3 => somma3(Pp, somma3(perNumero3(a * i, e1), perNumero3(a * j, e2)));
  s.sfera(sf, { riempi: 'pieno', bordo: 'blu' });
  s.cerchioSu(sf, C, v3(0, 0, 1), r, 'blu', 1.2);
  s.poly([ang(-1, -1), ang(1, -1), ang(1, 1), ang(-1, 1)], { riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 });
  s.linea(C, Pp, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  s.angoloRetto(Pp, perNumero3(-1, n), e1, 0.45, 'rosso');
  s.freccia(Pp, lungo(Pp, n, 1.8), 'rosso', 2.6);
  s.vettoreNome(lungo(Pp, n, 1.8), 14, 2, ['n'], 'rosso');
  s.punto(C, 'base', 3.6);
  s.punto(Pp, 'rosso', 4);
  s.testo(C, -12, 8, 'C', { corpo: 14 });
  s.testo(Pp, -17, -1, 'P', { corpo: 14, tinta: 'rosso' });
  s.testo(ang(1, 1), 10, -10, 'π', { corpo: 15, corsivo: true, tinta: 'verde' });
  s.prims.push(scritta(20, 296, '−x + 2y + 2z = 16', { corpo: 14, tinta: 'verde', ancora: 'inizio' }));
  registra('mat-sf-tangente', fig(420, 320, s.prims, 'mat.sp.tangenteDid'));
}

// ---------------------------------------------------------------------------
// 299. La retta X = (1; 0; 2) + t · (0; 1; 0) taglia la sfera x² + y² + z² = 9 in A e B
// ---------------------------------------------------------------------------

export const SECANTE = { r: 3, M: v3(1, 0, 2), v: v3(0, 1, 0), A: v3(1, -2, 2), B: v3(1, 2, 2), t: 4.6 };
{
  const s = new Scena(30, 210, 170);
  const { r, M, v, A, B, t } = SECANTE;
  const sf: Sfera = { c: O3, r };
  s.sfera(sf, { riempi: 'pieno', bordo: 'blu' });
  s.cerchioSu(sf, O3, v3(0, 0, 1), r, 'blu', 1.2);
  s.linea(somma3(M, perNumero3(-t, v)), A, { tinta: 'rosso', spessore: 2.4 });
  s.linea(A, B, { tinta: 'rosso', spessore: 1.6, tratteggio: true });
  s.linea(B, somma3(M, perNumero3(t, v)), { tinta: 'rosso', spessore: 2.4 });
  s.linea(O3, M, { tinta: 'base', spessore: 1.4, tratteggio: true });
  s.angoloRetto(M, perNumero3(-1, M), v, 0.4);
  s.punto(O3, 'base', 3.6);
  s.punto(M, 'base', 3.2);
  s.punto(A, 'rosso', 4);
  s.punto(B, 'rosso', 4);
  s.testo(O3, -4, 16, 'O', { corpo: 13 });
  s.testo(M, 2, -12, 'M', { corpo: 13 });
  s.testo(A, -4, -14, 'A', { corpo: 14, tinta: 'rosso' });
  s.testo(B, 4, -14, 'B', { corpo: 14, tinta: 'rosso' });
  s.testo(somma3(M, perNumero3(t, v)), 8, -10, 'r', { corpo: 14, corsivo: true, tinta: 'rosso' });
  registra('mat-sf-retta', fig(420, 290, s.prims, 'mat.sp.rettaSferaDid'));
}

// ---------------------------------------------------------------------------
// 300. Due sfere di raggio 5 con i centri a distanza 6: il cerchio comune ha raggio 4
// ---------------------------------------------------------------------------

export const DUE_SFERE = { r: 5, C2: v3(0, 6, 0), H: v3(0, 3, 0), M: v3(0, 3, 4) };
{
  const s = new Scena(20, 160, 166);
  const { r, C2, H, M } = DUE_SFERE;
  const s1: Sfera = { c: O3, r };
  const s2: Sfera = { c: C2, r };
  s.sfera(s1, { bordo: 'blu' });
  s.sfera(s2, { bordo: 'verde' });
  s.cerchioDavanti(O3, v3(0, 0, 1), r, 'blu', 1.1);
  s.cerchioDavanti(C2, v3(0, 0, 1), r, 'verde', 1.1);
  s.cerchioDavanti(H, v3(0, 1, 0), 4, 'rosso', 2.4);
  s.linea(O3, C2, { tinta: 'base', spessore: 1.4 });
  s.linea(H, M, { tinta: 'rosso', spessore: 2 });
  s.linea(O3, M, { tinta: 'blu', spessore: 1.8 });
  s.angoloRetto(H, v3(0, -1, 0), v3(0, 0, 1), 0.5);
  for (const Q of [O3, C2, H]) s.punto(Q, 'base', 3.4);
  s.punto(M, 'rosso', 3.6);
  s.testo(O3, -8, 16, 'C₁', { corpo: 13, tinta: 'blu' });
  s.testo(C2, 8, 16, 'C₂', { corpo: 13, tinta: 'verde' });
  s.testo(H, -2, 10, 'H', { corpo: 13 });
  s.testo(M, 16, -22, 'M', { corpo: 13, tinta: 'rosso' });
  s.testo(perNumero3(0.5, somma3(H, M)), 58, -21, 'ρ = 4', { corpo: 12, tinta: 'rosso' });
  s.testo(perNumero3(0.5, M), -29, -9, 'r = 5', { corpo: 12, tinta: 'blu' });
  s.prims.push(scritta(420, 280, 'y = 3', { corpo: 13, tinta: 'rosso', ancora: 'fine' }));
  registra('mat-sf-due-sfere', fig(440, 300, s.prims, 'mat.sp.dueSfereDid'));
}

// ---------------------------------------------------------------------------
// 301. La Terra: il punto P di latitudine 40° N e longitudine 50° E
// ---------------------------------------------------------------------------

export const TERRA = { lat: 40, lon: 50 };
const sulGlobo = (lat: number, lon: number): V3 => {
  const f = (lat * Math.PI) / 180;
  const l = (lon * Math.PI) / 180;
  return v3(Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f));
};
{
  const s = new Scena(118, 200, 168);
  const { lat, lon } = TERRA;
  const sf: Sfera = { c: O3, r: 1 };
  const N = v3(0, 0, 1);
  const G = sulGlobo(0, 0);
  const E = sulGlobo(0, lon);
  const Pp = sulGlobo(lat, lon);
  s.sfera(sf, { riempi: 'pieno', bordo: 'blu', spessore: 2 });
  s.cerchioSu(sf, O3, v3(0, 0, 1), 1, 'blu', 1.6);
  s.cerchioSu(sf, O3, v3(0, 1, 0), 1, 'verde', 1.6);
  const meridiano: V3[] = [];
  for (let k = 0; k <= 30; k++) meridiano.push(sulGlobo((90 * k) / 30, lon));
  s.tracciato(meridiano, { tinta: 'grigio', spessore: 1.2 });
  s.linea(v3(0, 0, -1), O3, { tinta: 'base', spessore: 1.1, tratteggio: true });
  s.linea(O3, N, { tinta: 'base', spessore: 1.1, tratteggio: true });
  s.freccia(N, v3(0, 0, 1.32), 'base', 1.4);
  for (const Q of [G, E, Pp]) s.linea(O3, Q, { tinta: 'base', spessore: 1.2 });
  const mL = s.arco(O3, G, E, 0.32, 'ocra');
  const mF = s.arco(O3, E, Pp, 0.44, 'rosso');
  s.testo(mL, -3, 15, 'λ', { corpo: 14, tinta: 'ocra' });
  s.testo(mF, 12, 0, 'φ', { corpo: 14, tinta: 'rosso' });
  for (const Q of [O3, G, E, N]) s.punto(Q, 'base', 3.2);
  s.punto(Pp, 'rosso', 4.2);
  s.testo(N, -19, -15, 'N', { corpo: 13 });
  s.testo(O3, -12, -4, 'O', { corpo: 13 });
  s.testo(Pp, 12, -8, 'P', { corpo: 14, tinta: 'rosso' });
  s.testo(sulGlobo(0, -40), -29, 33, '', { chiave: 'mat.sp.equatore', corpo: 12, tinta: 'blu' });
  s.testo(sulGlobo(55, 0), -18, -58, '', { chiave: 'mat.sp.greenwich', corpo: 12, tinta: 'verde', ancora: 'fine' });
  registra('mat-sf-terra', fig(420, 320, s.prims, 'mat.sp.terraDid'));
}

// ---------------------------------------------------------------------------
// 302. Il piano assiale del segmento AB, A = (2; 0; 1), B = (2; 6; 1): y = 3
// ---------------------------------------------------------------------------

export const ASSIALE = { A: v3(2, 0, 1), B: v3(2, 6, 1), M: v3(2, 3, 1), P: v3(-1, 3, 4) };
{
  const s = new Scena(30, 140, 176);
  const { A, B, M, P: Pp } = ASSIALE;
  s.linea(A, M, { tinta: 'base', spessore: 1.6, tratteggio: true });
  s.poly([v3(5, 3, -1.6), v3(5, 3, 5.2), v3(-3.4, 3, 5.2), v3(-3.4, 3, -1.6)], { riempi: 'pienoViola', bordo: 'viola', spessore: 1.4 });
  s.linea(Pp, A, { tinta: 'ocra', spessore: 1.6, tratteggio: true });
  s.linea(M, B, { tinta: 'base', spessore: 2 });
  s.linea(Pp, B, { tinta: 'ocra', spessore: 2 });
  s.linea(M, Pp, { tinta: 'viola', spessore: 1.2 });
  s.angoloRetto(M, v3(0, 1, 0), vettore3(M, Pp), 0.45);
  s.prims.push({ t: 'segni', da: s.q(A), a: s.q(M), quanti: 1 });
  s.prims.push({ t: 'segni', da: s.q(M), a: s.q(B), quanti: 1 });
  s.prims.push({ t: 'segni', da: s.q(Pp), a: s.q(A), quanti: 2, tinta: 'ocra' });
  s.prims.push({ t: 'segni', da: s.q(Pp), a: s.q(B), quanti: 2, tinta: 'ocra' });
  for (const Q of [A, B]) s.punto(Q, 'base', 3.8);
  s.punto(M, 'viola', 3.6);
  s.punto(Pp, 'ocra', 3.8);
  s.testo(A, -14, 4, 'A', { corpo: 14 });
  s.testo(B, 12, 4, 'B', { corpo: 14 });
  s.testo(M, 6, 16, 'M', { corpo: 13, tinta: 'viola' });
  s.testo(Pp, -12, -8, 'P', { corpo: 14, tinta: 'ocra' });
  s.testo(v3(5, 3, 5.2), 12, -82, '', { chiave: 'mat.sp.pianoAssiale', corpo: 12, tinta: 'viola', ancora: 'inizio' });
  registra('mat-sf-luoghi', fig(420, 300, s.prims, 'mat.sp.luoghiDid'));
}

// ---------------------------------------------------------------------------
// 303. La verifica: la sfera x² + y² + z² − 2x + 4y − 4z = 0, centro (1; −2; 2),
// raggio 3, passa per l'origine; il piano xy la taglia in un cerchio di raggio √5
// ---------------------------------------------------------------------------

export const VERIFICA_SFERA = { C: v3(1, -2, 2), r: 3, H: v3(1, -2, 0) };
{
  const s = new Scena(30, 250, 200);
  const { C, r, H } = VERIFICA_SFERA;
  const sf: Sfera = { c: C, r };
  const L = 3.2;
  s.poly([v3(H.x + L, H.y - L, 0), v3(H.x + L, H.y + L, 0), v3(H.x - L, H.y + L, 0), v3(H.x - L, H.y - L, 0)], { riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2 });
  s.sfera(sf, { bordo: 'blu' });
  s.cerchioDavanti(H, v3(0, 0, 1), Math.sqrt(5), 'rosso', 2.2);
  s.linea(C, H, { tinta: 'base', spessore: 1.6 });
  s.linea(H, O3, { tinta: 'rosso', spessore: 2 });
  s.linea(C, O3, { tinta: 'blu', spessore: 1.8 });
  s.angoloRetto(H, v3(0, 0, 1), vettore3(H, O3), 0.4);
  s.punto(O3, 'base', 3.6);
  s.punto(C, 'base', 3.6);
  s.punto(H, 'rosso', 3.4);
  s.testo(O3, 10, 8, 'O', { corpo: 13 });
  s.testo(C, -4, -14, 'C', { corpo: 14 });
  s.testo(H, -14, 8, 'H', { corpo: 13, tinta: 'rosso' });
  s.testo(perNumero3(0.5, somma3(C, H)), -31, -1, 'd = 2', { corpo: 12 });
  s.testo(perNumero3(0.5, somma3(H, O3)), -10, 8, 'ρ = √5', { corpo: 12, tinta: 'rosso' });
  s.testo(perNumero3(0.5, somma3(C, O3)), 22, -10, 'r = 3', { corpo: 12, tinta: 'blu' });
  s.testo(v3(H.x + L, H.y + L, 0), -11, 6, 'z = 0', { corpo: 12, tinta: 'verde', ancora: 'fine' });
  s.prims.push(scritta(430, 30, 'x² + y² + z² − 2x + 4y − 4z = 0', { corpo: 13, tinta: 'blu', ancora: 'fine' }));
  registra('mat-sf-verifica', fig(440, 320, s.prims, 'mat.sp.verificaSfDid'));
}

export const DISEGNATE = [
  'mat-sp-riferimento', 'mat-sp-angoli', 'mat-sp-vettoriale', 'mat-sp-misto', 'mat-sp-retta', 'mat-sp-rette', 'mat-sp-piano',
  'mat-sp-retta-piano', 'mat-sp-distanze', 'mat-sp-verifica', 'mat-sf-equazione', 'mat-sf-centro', 'mat-sf-punto', 'mat-sf-piano',
  'mat-sf-tangente', 'mat-sf-retta', 'mat-sf-due-sfere', 'mat-sf-terra', 'mat-sf-luoghi', 'mat-sf-verifica',
];
