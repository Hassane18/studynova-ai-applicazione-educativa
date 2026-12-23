// Le figure del capitolo « Geometria euclidea » (liceo, primo anno): la
// parallela che dimostra la somma degli angoli del triangolo, le due prove
// con il compasso (il triangolo che non si chiude e quello che si chiude),
// angoli al centro e alla circonferenza, settore e segmento circolare, la
// similitudine con rapporto 2, il teorema di Talete, i teoremi di Euclide, la
// dimostrazione di Pitagora con i rettangoli di Euclide, i volumi di cono,
// sfera e cilindro di Archimede, e le figure degli esercizi.
//
// I numeri vengono da geometriaEuclidea.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { angoloAllaCirconferenza, areaSegmento, euclide, triangoloEsiste, volumeCilindro, volumeCono, volumeSfera } from './geometriaEuclidea';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const d3 = (v: number): number => Math.round(v * 1000) / 1000;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: a, a: b, tinta, spessore, tratteggio: tratteggio || undefined });
const poligono = (punti: Punto[], riempi?: Tinta, bordo: Tinta = 'base', spessore = 2): Prim =>
  ({ t: 'poly', punti, riempi, bordo, spessore, chiusa: true });

// Un punto della circonferenza di centro c e raggio r, all'angolo dato in
// gradi, contato in senso antiorario a partire da destra (come a scuola: lo
// schermo ha la y verso il basso, per questo il seno cambia segno).
export function sulCerchio(c: Punto, r: number, gradi: number): Punto {
  const a = (gradi * Math.PI) / 180;
  return P(d3(c.x + r * Math.cos(a)), d3(c.y - r * Math.sin(a)));
}
const meno = (a: Punto, b: Punto): Punto => P(a.x - b.x, a.y - b.y);
const lungo = (v: Punto): number => Math.hypot(v.x, v.y);
const medio = (a: Punto, b: Punto): Punto => P((a.x + b.x) / 2, (a.y + b.y) / 2);
// Lo stesso punto spostato di d lungo la direzione v (normalizzata).
const sposta = (p: Punto, v: Punto, d: number): Punto => { const l = lungo(v); return P(d3(p.x + (v.x / l) * d), d3(p.y + (v.y / l) * d)); };
// La perpendicolare a v ruotata di 90° « verso l'esterno » scelto da chi chiama.
const normale = (v: Punto): Punto => P(v.y, -v.x);

// ---------------------------------------------------------------------------
// I dati delle lezioni, scritti una volta sola
// ---------------------------------------------------------------------------

// 154. Il triangolo e la parallela r al lato AB passante per C.
export const PARALLELA = { A: P(60, 190), B: P(300, 190), C: P(200, 40), sinistra: 40, destra: 400 };
// 155. Le due prove con il compasso: lati 3, 4 e 8 (non si chiude), 3, 4 e 5.
export const ESISTENZA = { unita: 16, prove: [{ A: P(60, 120), base: 8 }, { A: P(310, 120), base: 5 }], r1: 3, r2: 4 };
// 156. Angolo al centro di 140° e due angoli alla circonferenza; a destra
// l'angolo nella semicirconferenza.
export const CIRCONFERENZA = { O: P(130, 125), r: 95, gA: 200, gB: 340, gP: 70, gQ: 110, O2: P(360, 125), r2: 80, gR: 115 };
// 157. Settore di 90° in un cerchio di raggio 6.
export const SETTORE = { O: P(120, 125), raggio: 6, unita: 16, gA: 20, gradi: 90 };
// 158. Triangolo 3, 4, 5 e il suo ingrandimento con rapporto 2.
export const SIMILI = { unita: 20, piccolo: P(40, 180), grande: P(180, 180), cateti: [4, 3], k: 2 };
// 159. Talete: OA = 4, AB = 2 sulla prima retta; OA' = 6, A'B' = 3 sulla seconda.
export const TALETE = { O: P(40, 200), unita: 28, gradi: 35, prima: [4, 2], seconda: [6, 3] };
// 160. Il triangolo rettangolo di Euclide: proiezioni 9 e 16, altezza 12.
export const EUCLIDE = { A: P(30, 190), unita: 11, p: 9, q: 16 };
// 161. Pitagora con i quadrati e i rettangoli di Euclide: cateti 3 e 4.
export const PITAGORA = { A: P(110, 180), unita: 30, a: 3, b: 4 };
// 162. Cono, sfera e cilindro di raggio 3 e altezza 6 (Archimede).
export const ARCHIMEDE = { raggio: 3, unita: 15, centri: [80, 230, 380], yCima: 45, yBase: 135 };
// Le figure degli esercizi.
export const ES_TALETE = { O: P(30, 170), unita: 16, gradi: 30, prima: [3, 5], seconda: [6] };
export const ES_EUCLIDE = { A: P(20, 150), unita: 14, p: 4, q: 9 };
export const ES_ANGOLO = { O: P(120, 112), r: 85, gA: 220, gB: 320, gP: 90 };

// ---------------------------------------------------------------------------
// 154. Parallele e somma degli angoli del triangolo
// ---------------------------------------------------------------------------

{
  const { A, B, C, sinistra, destra } = PARALLELA;
  if (A.y !== B.y) throw new Error('AB deve essere orizzontale: la parallela per C è orizzontale');
  const L = P(sinistra, C.y);
  const R = P(destra, C.y);
  const prims: Prim[] = [
    poligono([A, B, C]),
    segmento(L, R, 'viola', 2),
    { t: 'angolo', v: A, a: B, b: C, r: 26, testo: 'α', tinta: 'blu' },
    { t: 'angolo', v: B, a: A, b: C, r: 26, testo: 'β', tinta: 'verde' },
    { t: 'angolo', v: C, a: A, b: B, r: 24, testo: 'γ', tinta: 'rosso' },
    { t: 'angolo', v: C, a: L, b: A, r: 30, testo: 'α', tinta: 'blu' },
    { t: 'angolo', v: C, a: R, b: B, r: 30, testo: 'β', tinta: 'verde' },
    scritta(A.x - 12, A.y + 12, 'A', { corpo: 14 }),
    scritta(B.x + 12, B.y + 12, 'B', { corpo: 14 }),
    scritta(C.x, C.y - 14, 'C', { corpo: 14 }),
    scritta(destra + 8, C.y, 'r', { corpo: 14, tinta: 'viola', ancora: 'inizio', corsivo: true }),
    scritta(430, 112, 'r ∥ AB', { corpo: 13, tinta: 'viola', ancora: 'fine' }),
    scritta(430, 140, 'α + β + γ = 180°', { corpo: 13, tinta: 'rosso', ancora: 'fine' }),
  ];
  registra('mat-geo-parallele', fig(440, 215, prims, 'mat.geo.paralleleDid'));
}

// ---------------------------------------------------------------------------
// 155. Condizioni di esistenza: il triangolo che non si chiude e quello che si chiude
// ---------------------------------------------------------------------------

{
  const { unita: u, prove, r1, r2 } = ESISTENZA;
  const prims: Prim[] = [];
  prove.forEach(({ A, base }, i) => {
    const B = P(A.x + base * u, A.y);
    const esiste = triangoloEsiste(r1, r2, base);
    prims.push({ t: 'cerchio', c: A, r: r1 * u, bordo: 'blu', spessore: 1.4, tratteggio: true });
    prims.push({ t: 'cerchio', c: B, r: r2 * u, bordo: 'verde', spessore: 1.4, tratteggio: true });
    prims.push(segmento(A, B, 'base', 2));
    // Il numero della base sta vicino a B, dentro il cerchio verde: a metà
    // della base passano le due circonferenze.
    prims.push(scritta(B.x - 20, A.y + 16, String(base), { corpo: 14 }));
    const x = (A.x + B.x) / 2;
    if (!esiste) {
      // I due bastoncini, stesi sulla base, uno verso l'altro: non si toccano.
      prims.push(segmento(A, P(A.x + r1 * u, A.y), 'blu', 4));
      prims.push(segmento(B, P(B.x - r2 * u, B.y), 'verde', 4));
      prims.push(scritta(A.x + (r1 * u) / 2, A.y - 12, String(r1), { corpo: 14, tinta: 'blu' }));
      prims.push(scritta(B.x - (r2 * u) / 2, B.y - 12, String(r2), { corpo: 14, tinta: 'verde' }));
      prims.push(scritta(x, 204, `${r1} + ${r2} < ${base}`, { corpo: 14, tinta: 'rosso' }));
      prims.push(scritta(x, 224, '', { chiave: 'mat.geo.nonSiChiude', corpo: 12, tinta: 'rosso' }));
    } else {
      // Il terzo vertice: dove le due circonferenze si incontrano, sopra la base.
      const d = base * u;
      const a = r1 * u;
      const b = r2 * u;
      const xC = (d * d + a * a - b * b) / (2 * d);
      const C = P(d3(A.x + xC), d3(A.y - Math.sqrt(a * a - xC * xC)));
      prims.push(segmento(A, C, 'blu', 3), segmento(B, C, 'verde', 3));
      prims.push({ t: 'cerchio', c: C, r: 3.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
      const mA = medio(A, C);
      const mB = medio(B, C);
      const fA = sposta(mA, normale(meno(C, A)), 12);
      const fB = sposta(mB, normale(meno(B, C)), 12);
      prims.push(scritta(fA.x, fA.y, String(r1), { corpo: 14, tinta: 'blu' }));
      prims.push(scritta(fB.x, fB.y, String(r2), { corpo: 14, tinta: 'verde' }));
      prims.push(scritta(C.x, C.y - 15, 'C', { corpo: 14 }));
      prims.push(scritta(x, 204, `${r1} + ${r2} > ${base}`, { corpo: 14, tinta: 'verde' }));
      prims.push(scritta(x, 224, '', { chiave: 'mat.geo.siChiude', corpo: 12, tinta: 'verde' }));
    }
    void i;
  });
  registra('mat-geo-triangolo-esistenza', fig(480, 236, prims, 'mat.geo.esistenzaDid'));
}

// ---------------------------------------------------------------------------
// 156. Angoli al centro e alla circonferenza
// ---------------------------------------------------------------------------

// La scritta di un angolo nel suo vertice, lungo la bisettrice, a distanza d.
function sullaBisettrice(v: Punto, a: Punto, b: Punto, d: number): Punto {
  const ua = meno(a, v); const ub = meno(b, v);
  const la = lungo(ua); const lb = lungo(ub);
  return sposta(v, P(ua.x / la + ub.x / lb, ua.y / la + ub.y / lb), d);
}
{
  const { O, r, gA, gB, gP, gQ, O2, r2, gR } = CIRCONFERENZA;
  const A = sulCerchio(O, r, gA);
  const B = sulCerchio(O, r, gB);
  const Pp = sulCerchio(O, r, gP);
  const Q = sulCerchio(O, r, gQ);
  const alCentro = gB - gA;
  const allaCirc = angoloAllaCirconferenza(alCentro);
  const prims: Prim[] = [
    { t: 'cerchio', c: O, r, bordo: 'base', spessore: 1.8 },
    segmento(O, A, 'blu', 2), segmento(O, B, 'blu', 2),
    segmento(Pp, A, 'verde', 2), segmento(Pp, B, 'verde', 2),
    segmento(Q, A, 'verde', 2), segmento(Q, B, 'verde', 2),
    { t: 'angolo', v: O, a: A, b: B, r: 20, testo: `${alCentro}°`, tinta: 'blu' },
    { t: 'angolo', v: Pp, a: A, b: B, r: 26, testo: `${allaCirc}°`, tinta: 'verde' },
    { t: 'angolo', v: Q, a: A, b: B, r: 26, testo: `${allaCirc}°`, tinta: 'verde' },
    { t: 'cerchio', c: O, r: 3, riempi: 'base', bordo: 'base', spessore: 1 },
  ];
  const nome = (p: Punto, t: string) => { const f = sposta(p, meno(p, O), 13); prims.push(scritta(f.x, f.y, t, { corpo: 14 })); };
  nome(A, 'A'); nome(B, 'B'); nome(Pp, 'P'); nome(Q, 'Q');
  prims.push(scritta(O.x, O.y - 14, 'O', { corpo: 13 }));
  // A destra: l'angolo che « vede » un diametro è retto.
  const D1 = P(O2.x - r2, O2.y);
  const D2 = P(O2.x + r2, O2.y);
  const R = sulCerchio(O2, r2, gR);
  prims.push({ t: 'cerchio', c: O2, r: r2, bordo: 'base', spessore: 1.8 });
  prims.push(segmento(D1, D2, 'blu', 2), segmento(R, D1, 'rosso', 2), segmento(R, D2, 'rosso', 2));
  prims.push({ t: 'angoloRetto', v: R, a: D1, b: D2, lato: 9, tinta: 'rosso' });
  prims.push({ t: 'cerchio', c: O2, r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
  const e = sullaBisettrice(R, D1, D2, 34);
  prims.push(scritta(e.x, e.y, '90°', { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(O2.x, O2.y + 14, 'O', { corpo: 13 }));
  registra('mat-geo-angoli-circonferenza', fig(460, 240, prims, 'mat.geo.circonferenzaDid'));
}

// ---------------------------------------------------------------------------
// 157. Settore e segmento circolare
// ---------------------------------------------------------------------------

{
  const { O, raggio, unita, gA, gradi } = SETTORE;
  const r = raggio * unita;
  const A = sulCerchio(O, r, gA);
  const B = sulCerchio(O, r, gA + gradi);
  if (gradi >= 180) throw new Error('il disegno vuole un settore minore di mezzo cerchio');
  if (Math.abs(areaSegmento(raggio, gradi) - 10.27) > 0.005) throw new Error('il segmento non vale 10,27 come scrivono le parole');
  const prims: Prim[] = [
    // Il settore (ocra) e sopra il triangolo (azzurro): resta ocra il segmento.
    { t: 'path', d: `M ${O.x} ${O.y} L ${A.x} ${A.y} A ${r} ${r} 0 0 0 ${B.x} ${B.y} Z`, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 },
    poligono([O, A, B], 'pieno', 'blu', 2),
    { t: 'cerchio', c: O, r, bordo: 'base', spessore: 1.8 },
    { t: 'angoloRetto', v: O, a: A, b: B, lato: 10, tinta: 'blu' },
  ];
  const m = medio(O, A);
  const f = sposta(m, normale(meno(A, O)), -20);
  prims.push(scritta(f.x, f.y, `r = ${raggio}`, { corpo: 13 }));
  prims.push(scritta(O.x - 10, O.y + 12, 'O', { corpo: 13 }));
  prims.push(scritta(250, 84, '', { chiave: 'mat.geo.settore', corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(250, 112, '', { chiave: 'mat.geo.triangolo', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(250, 140, '', { chiave: 'mat.geo.segmento', corpo: 12, tinta: 'ocra', ancora: 'inizio' }));
  registra('mat-geo-segmento-circolare', fig(480, 236, prims, 'mat.geo.segmentoDid'));
}

// ---------------------------------------------------------------------------
// 158. Similitudine: lati × k, area × k²
// ---------------------------------------------------------------------------

// Il triangolo rettangolo con l'angolo retto in v, cateto orizzontale b e
// verticale a (in unità).
function rettangolo(v: Punto, b: number, a: number, u: number): Punto[] {
  return [v, P(v.x + b * u, v.y), P(v.x, v.y - a * u)];
}
{
  const { unita: u, piccolo, grande, cateti: [b, a], k } = SIMILI;
  const c = Math.hypot(a, b);
  const s = rettangolo(piccolo, b, a, u);
  const g = rettangolo(grande, k * b, k * a, u);
  const [G0, G1, G2] = g;
  const M01 = medio(G0, G1); const M02 = medio(G0, G2); const M12 = medio(G1, G2);
  const prims: Prim[] = [
    poligono(s, 'pieno', 'blu', 2),
    poligono([G0, M01, M02], 'pieno', 'blu', 1.2),
    poligono([M01, G1, M12], 'pieno', 'blu', 1.2),
    poligono([M02, M12, G2], 'pieno', 'blu', 1.2),
    poligono([M01, M12, M02], 'pieno', 'blu', 1.2),
    poligono(g, undefined, 'blu', 2.4),
    { t: 'angoloRetto', v: s[0], a: s[1], b: s[2], lato: 8, tinta: 'blu' },
    { t: 'angoloRetto', v: G0, a: G1, b: G2, lato: 8, tinta: 'blu' },
  ];
  const etichette = (t: Punto[], f: number) => {
    const [v0, v1, v2] = t;
    prims.push(scritta((v0.x + v1.x) / 2, v0.y + 16, String(b * f), { corpo: 14 }));
    prims.push(scritta(v0.x - 12, (v0.y + v2.y) / 2, String(a * f), { corpo: 14, ancora: 'fine' }));
    const m = medio(v1, v2);
    const e = sposta(m, normale(meno(v2, v1)), -14);
    prims.push(scritta(e.x, e.y, String(c * f), { corpo: 14, ancora: 'inizio' }));
  };
  etichette(s, 1);
  etichette(g, k);
  prims.push(scritta(372, 84, `k = ${k}`, { corpo: 14, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(372, 110, `k² = ${k * k}`, { corpo: 14, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(372, 136, '', { chiave: 'mat.geo.areaK', corpo: 13, ancora: 'inizio' }));
  registra('mat-geo-similitudine', fig(450, 210, prims, 'mat.geo.similitudineDid'));
}

// ---------------------------------------------------------------------------
// 159. Talete: le parallele tagliano segmenti proporzionali
// ---------------------------------------------------------------------------

// Due rette uscenti da O (la prima orizzontale, la seconda inclinata di
// « gradi ») tagliate da parallele. `prima` e `seconda` sono le lunghezze dei
// segmenti consecutivi, in unità, a partire da O. Restituisce i punti.
function duePunteggiate(O: Punto, u: number, gradi: number, prima: number[], seconda: number[]) {
  const a = (gradi * Math.PI) / 180;
  const d2 = P(Math.cos(a), -Math.sin(a));
  let s1 = 0; let s2 = 0;
  const p1 = prima.map((l) => { s1 += l; return P(d3(O.x + s1 * u), O.y); });
  const p2 = seconda.map((l) => { s2 += l; return P(d3(O.x + s2 * u * d2.x), d3(O.y + s2 * u * d2.y)); });
  return { p1, p2, d2 };
}
{
  const { O, unita: u, gradi, prima, seconda } = TALETE;
  const { p1: [A, B], p2: [A1, B1], d2 } = duePunteggiate(O, u, gradi, prima, seconda);
  const fine1 = P(O.x + 10 * u, O.y);
  const fine2 = P(d3(O.x + 11 * u * d2.x), d3(O.y + 11 * u * d2.y));
  const prims: Prim[] = [segmento(O, fine1, 'base', 2), segmento(O, fine2, 'base', 2)];
  // Le parallele, un po' più lunghe dei punti che uniscono.
  for (const [X, Y] of [[A, A1], [B, B1]] as [Punto, Punto][]) {
    const w = meno(Y, X);
    prims.push(segmento(sposta(X, w, -18), sposta(Y, w, 18), 'viola', 2));
  }
  for (const p of [O, A, B, A1, B1]) prims.push({ t: 'cerchio', c: p, r: 3.5, riempi: 'base', bordo: 'base', spessore: 1 });
  prims.push(scritta((O.x + A.x) / 2, O.y + 16, String(prima[0]), { corpo: 14, tinta: 'blu' }));
  prims.push(scritta((A.x + B.x) / 2, O.y + 16, String(prima[1]), { corpo: 14, tinta: 'blu' }));
  const n = P(-Math.sin((gradi * Math.PI) / 180), -Math.cos((gradi * Math.PI) / 180));
  const s1 = sposta(medio(O, A1), n, 14);
  const s2 = sposta(medio(A1, B1), n, 14);
  prims.push(scritta(s1.x, s1.y, String(seconda[0]), { corpo: 14, tinta: 'verde' }));
  prims.push(scritta(s2.x, s2.y, String(seconda[1]), { corpo: 14, tinta: 'verde' }));
  prims.push(scritta(O.x - 6, O.y + 14, 'O', { corpo: 14 }));
  prims.push(scritta(A.x + 10, A.y + 16, 'A', { corpo: 13 }));
  prims.push(scritta(B.x + 10, B.y + 16, 'B', { corpo: 13 }));
  prims.push(scritta(A1.x + 16, A1.y + 6, 'A′', { corpo: 13 }));
  prims.push(scritta(B1.x + 16, B1.y + 6, 'B′', { corpo: 13 }));
  prims.push(scritta(430, 140, 'OA : AB = OA′ : A′B′', { corpo: 13, ancora: 'fine' }));
  prims.push(scritta(430, 166, `${prima[0]} : ${prima[1]} = ${seconda[0]} : ${seconda[1]}`, { corpo: 14, tinta: 'rosso', ancora: 'fine' }));
  registra('mat-geo-talete', fig(440, 232, prims, 'mat.geo.taleteDid'));
}

// ---------------------------------------------------------------------------
// 160. I teoremi di Euclide
// ---------------------------------------------------------------------------

// Il triangolo rettangolo con l'ipotenusa AB orizzontale, divisa dal piede H
// dell'altezza in p (vicino ad A) e q.
function triangoloEuclide(A: Punto, u: number, p: number, q: number) {
  const { h } = euclide(p, q);
  const B = P(A.x + (p + q) * u, A.y);
  const H = P(A.x + p * u, A.y);
  const C = P(H.x, d3(A.y - h * u));
  return { B, H, C, h };
}
{
  const { A, unita: u, p, q } = EUCLIDE;
  const { B, H, C, h } = triangoloEuclide(A, u, p, q);
  const { c, a, b } = euclide(p, q);
  if (![a, b, h].every(Number.isInteger)) throw new Error('cateti e altezza devono essere interi');
  const prims: Prim[] = [
    poligono([A, B, C]),
    segmento(C, H, 'rosso', 2, true),
    { t: 'angoloRetto', v: C, a: A, b: B, lato: 9 },
    { t: 'angoloRetto', v: H, a: B, b: C, lato: 8, tinta: 'rosso' },
  ];
  const fA = sposta(medio(A, C), normale(meno(C, A)), 14);
  const fB = sposta(medio(C, B), normale(meno(B, C)), 14);
  prims.push(scritta(fA.x, fA.y, String(a), { corpo: 14, tinta: 'blu' }));
  prims.push(scritta(fB.x, fB.y, String(b), { corpo: 14, tinta: 'verde' }));
  prims.push(scritta((A.x + H.x) / 2, A.y + 16, String(p), { corpo: 14, tinta: 'blu' }));
  prims.push(scritta((H.x + B.x) / 2, A.y + 16, String(q), { corpo: 14, tinta: 'verde' }));
  prims.push(scritta(H.x + 8, (H.y + C.y) / 2, `h = ${h}`, { corpo: 14, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(A.x - 10, A.y + 4, 'A', { corpo: 13, ancora: 'fine' }));
  prims.push(scritta(B.x + 10, B.y + 4, 'B', { corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(C.x, C.y - 14, 'C', { corpo: 13 }));
  prims.push(scritta(H.x, H.y + 16, 'H', { corpo: 13 }));
  prims.push(scritta(322, 84, `${a}² = ${c} · ${p}`, { corpo: 14, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(322, 112, `${b}² = ${c} · ${q}`, { corpo: 14, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(322, 140, `${h}² = ${p} · ${q}`, { corpo: 14, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-geo-euclide', fig(440, 216, prims, 'mat.geo.euclideDid'));
}

// ---------------------------------------------------------------------------
// 161. Pitagora: i quadrati dei cateti riempiono il quadrato dell'ipotenusa
// ---------------------------------------------------------------------------

{
  const { A, unita: u, a, b } = PITAGORA;
  const c = Math.hypot(a, b);
  if (!Number.isInteger(c)) throw new Error("l'ipotenusa deve essere intera");
  const p = (a * a) / c;
  const h = (a * b) / c;
  const B = P(A.x + c * u, A.y);
  const H = P(d3(A.x + p * u), A.y);
  const C = P(H.x, d3(A.y - h * u));
  // I quadrati sui cateti, all'esterno del triangolo.
  const vAC = meno(C, A);
  const nAC = P(vAC.y, -vAC.x); // verso sinistra, lontano da B
  const vCB = meno(B, C);
  const nCB = P(vCB.y, -vCB.x); // verso destra in alto, lontano da A
  const qa = [A, C, P(d3(C.x + nAC.x), d3(C.y + nAC.y)), P(d3(A.x + nAC.x), d3(A.y + nAC.y))];
  const qb = [C, B, P(d3(B.x + nCB.x), d3(B.y + nCB.y)), P(d3(C.x + nCB.x), d3(C.y + nCB.y))];
  const fondo = A.y + c * u;
  const prims: Prim[] = [
    poligono(qa, 'pienoVerde', 'verde', 2),
    poligono(qb, 'pieno', 'blu', 2),
    poligono([A, H, P(H.x, fondo), P(A.x, fondo)], 'pienoVerde', 'verde', 2),
    poligono([H, B, P(B.x, fondo), P(H.x, fondo)], 'pieno', 'blu', 2),
    poligono([A, B, C], undefined, 'base', 2.4),
    segmento(C, P(H.x, fondo), 'rosso', 1.6, true),
    { t: 'angoloRetto', v: C, a: A, b: B, lato: 9 },
  ];
  const centro = (q: Punto[]) => P(q.reduce((s, t) => s + t.x, 0) / q.length, q.reduce((s, t) => s + t.y, 0) / q.length);
  const ca = centro(qa); const cb = centro(qb);
  prims.push(scritta(ca.x, ca.y, String(a * a), { corpo: 20, tinta: 'verde' }));
  prims.push(scritta(cb.x, cb.y, String(b * b), { corpo: 20, tinta: 'blu' }));
  prims.push(scritta((A.x + H.x) / 2, (A.y + fondo) / 2, String(a * a), { corpo: 20, tinta: 'verde' }));
  prims.push(scritta((H.x + B.x) / 2, (A.y + fondo) / 2, String(b * b), { corpo: 20, tinta: 'blu' }));
  prims.push(scritta((A.x + B.x) / 2, fondo + 18, `${a * a} + ${b * b} = ${c * c}`, { corpo: 15, tinta: 'rosso' }));
  registra('mat-geo-pitagora', fig(370, 362, prims, 'mat.geo.pitagoraDid'));
}

// ---------------------------------------------------------------------------
// 162. Cono, sfera, cilindro: 1 : 2 : 3
// ---------------------------------------------------------------------------

{
  const { raggio, unita: u, centri: [xc, xs, xz], yCima, yBase } = ARCHIMEDE;
  const r = raggio * u;
  const alto = yBase - yCima;
  if (alto !== 2 * r) throw new Error('cono e cilindro alti quanto la sfera: 2r');
  const yS = (yCima + yBase) / 2;
  const prims: Prim[] = [
    // Il cono.
    { t: 'ellisse', c: P(xc, yBase), rx: r, ry: 10, bordo: 'verde', spessore: 2 },
    segmento(P(xc - r, yBase), P(xc, yCima), 'verde', 2), segmento(P(xc + r, yBase), P(xc, yCima), 'verde', 2),
    // La sfera, con l'equatore e un raggio.
    { t: 'cerchio', c: P(xs, yS), r, bordo: 'blu', spessore: 2 },
    { t: 'ellisse', c: P(xs, yS), rx: r, ry: 10, bordo: 'blu', spessore: 1.2, tratteggio: true },
    segmento(P(xs, yS), P(xs + r, yS), 'blu', 1.6),
    // Il cilindro.
    { t: 'ellisse', c: P(xz, yCima), rx: r, ry: 10, bordo: 'ocra', spessore: 2 },
    { t: 'ellisse', c: P(xz, yBase), rx: r, ry: 10, bordo: 'ocra', spessore: 2 },
    segmento(P(xz - r, yCima), P(xz - r, yBase), 'ocra', 2), segmento(P(xz + r, yCima), P(xz + r, yBase), 'ocra', 2),
  ];
  prims.push(scritta(xs + 10, yS - 26, `r = ${raggio}`, { corpo: 12, tinta: 'blu' }));
  const volumi = [volumeCono(raggio, 2 * raggio), volumeSfera(raggio), volumeCilindro(raggio, 2 * raggio)];
  const tinte: Tinta[] = ['verde', 'blu', 'ocra'];
  [xc, xs, xz].forEach((x, i) => {
    const k = Math.round(volumi[i] / Math.PI);
    if (Math.abs(volumi[i] - k * Math.PI) > 1e-9) throw new Error('un volume non è un multiplo intero di π');
    prims.push(scritta(x, 166, `${k}π`, { corpo: 15, tinta: tinte[i] }));
    prims.push(scritta(x, 192, String(Math.round(volumi[i] / volumi[0])), { corpo: 15, tinta: 'rosso' }));
  });
  prims.push(scritta((xc + xs) / 2, 192, ':', { corpo: 15, tinta: 'rosso' }));
  prims.push(scritta((xs + xz) / 2, 192, ':', { corpo: 15, tinta: 'rosso' }));
  registra('mat-geo-volumi-sfera', fig(460, 206, prims, 'mat.geo.sferaDid'));
}

// ---------------------------------------------------------------------------
// Le figure degli esercizi
// ---------------------------------------------------------------------------

{
  const { O, unita: u, gradi, prima, seconda } = ES_TALETE;
  const x = (prima[1] * seconda[0]) / prima[0];
  const { p1: [A, B], p2: [A1, B1], d2 } = duePunteggiate(O, u, gradi, prima, [seconda[0], x]);
  const prims: Prim[] = [segmento(O, P(B.x + 2 * u, O.y), 'base', 2), segmento(O, P(d3(B1.x + 2 * u * d2.x), d3(B1.y + 2 * u * d2.y)), 'base', 2)];
  for (const [X, Y] of [[A, A1], [B, B1]] as [Punto, Punto][]) {
    const w = meno(Y, X);
    prims.push(segmento(sposta(X, w, -14), sposta(Y, w, 14), 'viola', 2));
  }
  prims.push(scritta((O.x + A.x) / 2, O.y + 16, String(prima[0]), { corpo: 14, tinta: 'blu' }));
  prims.push(scritta((A.x + B.x) / 2, O.y + 16, String(prima[1]), { corpo: 14, tinta: 'blu' }));
  const n = P(-Math.sin((gradi * Math.PI) / 180), -Math.cos((gradi * Math.PI) / 180));
  const s1 = sposta(medio(O, A1), n, 14);
  const s2 = sposta(medio(A1, B1), n, 14);
  prims.push(scritta(s1.x, s1.y, String(seconda[0]), { corpo: 14, tinta: 'verde' }));
  prims.push(scritta(s2.x, s2.y, 'x', { corpo: 15, tinta: 'rosso', corsivo: true }));
  registra('es-mat-geo-talete', fig(330, 204, prims));
}
{
  const { A, unita: u, p, q } = ES_EUCLIDE;
  const { B, H, C } = triangoloEuclide(A, u, p, q);
  const prims: Prim[] = [
    poligono([A, B, C]),
    segmento(C, H, 'rosso', 2, true),
    { t: 'angoloRetto', v: C, a: A, b: B, lato: 8 },
    { t: 'angoloRetto', v: H, a: B, b: C, lato: 7, tinta: 'rosso' },
    scritta((A.x + H.x) / 2, A.y + 16, String(p), { corpo: 14, tinta: 'blu' }),
    scritta((H.x + B.x) / 2, A.y + 16, String(q), { corpo: 14, tinta: 'verde' }),
    scritta(H.x + 8, (H.y + C.y) / 2, 'h = ?', { corpo: 14, tinta: 'rosso', ancora: 'inizio' }),
  ];
  registra('es-mat-geo-euclide', fig(240, 176, prims));
}
{
  const { O, r, gA, gB, gP } = ES_ANGOLO;
  const A = sulCerchio(O, r, gA);
  const B = sulCerchio(O, r, gB);
  const Pp = sulCerchio(O, r, gP);
  const prims: Prim[] = [
    { t: 'cerchio', c: O, r, bordo: 'base', spessore: 1.8 },
    segmento(O, A, 'blu', 2), segmento(O, B, 'blu', 2),
    segmento(Pp, A, 'verde', 2), segmento(Pp, B, 'verde', 2),
    { t: 'angolo', v: O, a: A, b: B, r: 18, testo: `${gB - gA}°`, tinta: 'blu' },
    { t: 'angolo', v: Pp, a: A, b: B, r: 26, testo: 'x', tinta: 'rosso' },
    { t: 'cerchio', c: O, r: 3, riempi: 'base', bordo: 'base', spessore: 1 },
  ];
  registra('es-mat-geo-angolo', fig(240, 214, prims));
}
