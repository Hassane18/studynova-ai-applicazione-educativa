// Le figure del capitolo « Disegno geometrico » (scuola media, mat-dg-*): gli
// strumenti, le parallele e le perpendicolari con riga e squadra, il trasporto
// di un angolo, la bisettrice, l'asse di un segmento, il triangolo dai tre lati,
// l'esagono inscritto, la divisione di un segmento con Talete, le tangenti da un
// punto, il disegno in scala, le proiezioni ortogonali e gli sviluppi.
//
// Ogni punto di costruzione viene da disegno.ts (intersezioni di cerchi e rette,
// come le trova il compasso); qui si decide solo dove mettere la figura. Gli archi
// del compasso sono pezzi di circonferenza centrati nel punto dove si punta.
// I test rileggono i disegni e rifanno le costruzioni per un'altra strada.
import { arcoPath, registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { add, dist, scale, sub, unit } from './vec';
import {
  asse,
  bisettrice,
  dividiSegmento,
  esagonoInscritto,
  facceVisibili,
  fianco,
  ordinePittore,
  parallelaPer,
  perpendicolarePer,
  pianta,
  prospetto,
  sulDisegno,
  tangentiDaPunto,
  trasportaAngolo,
  triangoloDaiLati,
  type Cella,
  type Cubo,
} from './disegno';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const t1 = (p: Punto): Punto => P(d1(p.x), d1(p.y));

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: t1(a), a: t1(b), tinta, spessore, tratteggio: tratteggio || undefined });
const poligono = (punti: Punto[], riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6, tratteggio = false): Prim =>
  ({ t: 'poly', punti: punti.map(t1), riempi, bordo, spessore, chiusa: true, tratteggio: tratteggio || undefined });
const puntino = (p: Punto, tinta: Tinta = 'base', r = 3): Prim => ({ t: 'cerchio', c: t1(p), r, riempi: tinta, bordo: tinta, spessore: 1 });

// L'angolo (in gradi, antiorario sullo schermo) sotto cui il centro c vede il punto p.
function direzione(c: Punto, p: Punto): number {
  return (Math.atan2(c.y - p.y, p.x - c.x) * 180) / Math.PI;
}
// L'archetto del compasso puntato in c che passa per p, largo « ampiezza » gradi da ogni parte.
function archetto(c: Punto, p: Punto, ampiezza: number, tinta: Tinta, spessore = 1.4): Prim {
  const g = direzione(c, p);
  return { t: 'path', d: arcoPath(c, dist(c, p), g - ampiezza, g + ampiezza), bordo: tinta, spessore };
}
// Un arco di centro c e raggio r fra due angoli (gradi, antiorari sullo schermo).
function arco(c: Punto, r: number, da: number, a: number, tinta: Tinta, spessore = 1.4, tratteggio = false): Prim {
  return { t: 'path', d: arcoPath(c, r, da, a), bordo: tinta, spessore, tratteggio: tratteggio || undefined };
}
// Il punto a distanza l da p nella direzione di « gradi » (antiorario sullo schermo).
const verso = (p: Punto, gradi: number, l: number): Punto => P(p.x + l * Math.cos((gradi * Math.PI) / 180), p.y - l * Math.sin((gradi * Math.PI) / 180));
// L'archetto di un angolo e la sua scritta, messa sulla bisettrice a « distanza » dal vertice
// (più lontano dell'archetto, così che la scritta non lo tocchi).
function segnoAngolo(v: Punto, a: Punto, b: Punto, r: number, testo: string, tinta: Tinta = 'ocra', distanza = r + 15): Prim[] {
  const ga = direzione(v, a);
  const ampio = (((direzione(v, b) - ga) % 360) + 360) % 360;
  const mezzo = ampio <= 180 ? ga + ampio / 2 : ga - (360 - ampio) / 2;
  const p = verso(v, mezzo, distanza);
  return [{ t: 'angolo', v: t1(v), a: t1(a), b: t1(b), r, tinta }, scritta(p.x, p.y, testo, { corpo: 11, tinta })];
}

// ---------------------------------------------------------------------------
// I dati delle figure, scritti una volta sola (i test li leggono da qui)
// ---------------------------------------------------------------------------

// 1. Gli strumenti: un centimetro della riga vale 25 px.
export const STRUMENTI = { riga: { x: 20, y: 16, l: 290, h: 36, zero: 30, cm: 25, fino: 11 }, sq45: P(22, 206), lato45: 90, sq30: P(138, 206), corto: 60, compasso: { N: P(240, 206), Q: P(306, 206), H: P(273, 108) }, gonio: { C: P(400, 206), r: 58, misura: 60 } };
// 2. Parallela e perpendicolare con riga e squadra: r inclinata di 15°.
export const PARALLELE = { gradi: 15, sinistra: { R0: P(16, 196), lungo: 205, V1: 40, scorre: 75, P: 40 }, destra: { R0: P(245, 196), lungo: 215, H: 95, P: 120 } };
// 3. Trasporto di un angolo di 50° con apertura 80.
export const ANGOLO = { V: P(30, 170), V2: P(250, 170), gradi: 50, r: 80, lato: 200 };
// 4. Bisettrice di un angolo di 70°, archi di raggio 95 (rombo VDFE).
export const BISETTRICE = { V: P(30, 205), gradi: 70, r: 95, braccio: 250, lato2: 200 };
// 5. Asse di AB = 210 con raggio 130.
export const ASSE = { A: P(55, 130), B: P(265, 130), r: 130 };
// 6. Triangolo di lati 6, 5 e 4 cm, 1 cm = 40 px.
export const TRIANGOLO = { A: P(40, 190), cm: 40, c: 6, b: 5, a: 4 };
// 7. Esagono inscritto: raggio 95.
export const ESAGONO = { O: P(150, 125), r: 95 };
// 8. AB diviso in 5 parti: semiretta a 32°, tacche di 54 px.
export const TALETE = { A: P(30, 180), B: P(370, 180), n: 5, gradi: 32, passo: 54 };
// 9. Tangenti: r = 3 cm, OP = 10 cm, 1 cm = 20 px.
export const TANGENTE = { O: P(100, 120), cm: 20, r: 3, d: 10 };
// 10. La stessa stanza di 8 m × 6 m in scala 1:200 e 1:100; 1 cm del disegno = 18 px.
export const SCALA = { cm: 18, stanza: [800, 600], scale: [{ disegno: 1, realta: 200, x: 40, y: 66 }, { disegno: 1, realta: 100, x: 200, y: 36 }] };
// 11. Il solido di 9 cubetti, disegnato in prospettiva cavaliera e nelle tre viste. Manca il cubetto in fondo a
// destra, così la pianta è una « L » e non si può capovolgere senza che si veda.
export const CUBETTI: Cubo[] = [
  [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0],
  [0, 0, 1], [0, 1, 1], [1, 1, 1],
  [0, 1, 2],
];
export const PROIEZIONI = { cavaliera: { O: P(62, 206), lato: 40, fuga: 0.5 }, viste: { u: 22, prospetto: P(250, 112), fianco: P(340, 112), pianta: P(250, 140) } };
// 12. Gli sviluppi: cubo (croce), prisma a base triangolare, piramide a base quadrata.
export const SVILUPPI = {
  cubo: { O: P(20, 55), u: 30, celle: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] as Cella[] },
  prisma: { x: 170, y: 70, lato: 36, altezza: 64 },
  piramide: { C: P(380, 100), lato: 50, apotema: 44 },
};

// ---------------------------------------------------------------------------
// 1. Gli strumenti del disegno
// ---------------------------------------------------------------------------

{
  const { riga: g, sq45, lato45, sq30, corto, compasso: k, gonio } = STRUMENTI;
  const prims: Prim[] = [];
  prims.push(poligono([P(g.x, g.y), P(g.x + g.l, g.y), P(g.x + g.l, g.y + g.h), P(g.x, g.y + g.h)], 'pieno'));
  let tacche = '';
  for (let mm = 0; mm <= g.fino * 10; mm += 5) {
    const x = d1(g.zero + (mm / 10) * g.cm);
    tacche += `M ${x} ${g.y} L ${x} ${g.y + (mm % 10 === 0 ? 11 : 7)} `;
  }
  prims.push({ t: 'path', d: tacche.trim(), bordo: 'base', spessore: 1 });
  // I numeri stanno a metà altezza della riga, sotto le tacche.
  for (let c = 0; c <= 10; c++) prims.push(scritta(g.zero + c * g.cm, g.y + g.h / 2, String(c), { corpo: 9, peso: 'normale' }));
  prims.push(scritta(g.zero + 11 * g.cm - 6, g.y + g.h / 2, 'cm', { corpo: 9, peso: 'normale' }));
  prims.push(scritta(g.x + g.l + 12, g.y + g.h / 2, '', { chiave: 'mat.dg.riga', ancora: 'inizio' }));
  // La squadra di 45°: due cateti uguali.
  const a1 = sq45; const b1 = P(sq45.x + lato45, sq45.y); const c1 = P(sq45.x, sq45.y - lato45);
  prims.push(poligono([a1, b1, c1], 'pieno'));
  prims.push({ t: 'angoloRetto', v: a1, a: b1, b: c1, lato: 9 });
  prims.push(...segnoAngolo(b1, a1, c1, 20, '45°', 'ocra', 40));
  prims.push(...segnoAngolo(c1, a1, b1, 20, '45°', 'ocra', 40));
  // La squadra di 30° e 60°: il cateto lungo è √3 volte quello corto.
  const a2 = sq30; const b2 = P(sq30.x + corto, sq30.y); const c2 = P(sq30.x, d1(sq30.y - corto * Math.sqrt(3)));
  prims.push(poligono([a2, b2, c2], 'pieno'));
  prims.push({ t: 'angoloRetto', v: a2, a: b2, b: c2, lato: 9 });
  prims.push(...segnoAngolo(b2, a2, c2, 18, '60°', 'ocra', 34));
  prims.push(...segnoAngolo(c2, a2, b2, 22, '30°', 'ocra', 52));
  prims.push(scritta((sq45.x + sq30.x + corto) / 2, 224, '', { chiave: 'mat.dg.squadre' }));
  // Il compasso: la punta in N, la matita in Q, e l'arco che la matita sta tracciando.
  prims.push(arco(k.N, dist(k.N, k.Q), 0, 50, 'blu', 1.6, true));
  prims.push(segmento(k.N, k.H, 'base', 3));
  prims.push(segmento(k.Q, k.H, 'base', 3));
  prims.push(segmento(k.H, P(k.H.x, k.H.y - 16), 'base', 4));
  prims.push({ t: 'cerchio', c: k.H, r: 4, riempi: 'sfondo', bordo: 'base', spessore: 1.6 });
  prims.push(scritta(k.H.x, 224, '', { chiave: 'mat.dg.compasso' }));
  // Il goniometro, che misura un angolo di 60°.
  const { C, r } = gonio;
  prims.push({ t: 'path', d: `M ${C.x - r} ${C.y} A ${r} ${r} 0 0 1 ${C.x + r} ${C.y} Z`, riempi: 'pieno', bordo: 'base', spessore: 1.6 });
  let gradi = '';
  for (let a = 0; a <= 180; a += 10) {
    const fuori = verso(C, a, r);
    const dentro = verso(C, a, a % 30 === 0 ? r - 10 : r - 6);
    gradi += `M ${d1(fuori.x)} ${d1(fuori.y)} L ${d1(dentro.x)} ${d1(dentro.y)} `;
  }
  prims.push({ t: 'path', d: gradi.trim(), bordo: 'base', spessore: 1 });
  const zero = verso(C, 10, 44); const cento = verso(C, 168, 42); const nov = verso(C, 90, 40);
  prims.push(scritta(zero.x, zero.y, '0', { corpo: 9, peso: 'normale' }));
  prims.push(scritta(nov.x, nov.y, '90', { corpo: 9, peso: 'normale' }));
  prims.push(scritta(cento.x, cento.y, '180', { corpo: 9, peso: 'normale' }));
  const lato = verso(C, gonio.misura, r + 14);
  prims.push(segmento(C, P(C.x + r, C.y), 'rosso', 2.4));
  prims.push(segmento(C, lato, 'rosso', 2.4));
  prims.push(...segnoAngolo(C, P(C.x + r, C.y), lato, 16, `${gonio.misura}°`, 'rosso', 32));
  prims.push(puntino(C));
  prims.push(scritta(C.x, 224, '', { chiave: 'mat.dg.goniometro' }));
  registra('mat-dg-strumenti', fig(470, 236, prims, 'mat.dg.strumentiDid'));
}

// ---------------------------------------------------------------------------
// 2. Parallela e perpendicolare con riga e squadra
// ---------------------------------------------------------------------------

{
  const g = (PARALLELE.gradi * Math.PI) / 180;
  const d = P(Math.cos(g), -Math.sin(g));
  const n = P(-Math.sin(g), -Math.cos(g)); // perpendicolare a r, verso l'alto
  const prims: Prim[] = [];
  // A sinistra: la squadra appoggiata su r scorre lungo la riga fino a P.
  {
    const { R0, lungo, V1: tV1, scorre, P: tP } = PARALLELE.sinistra;
    const r = { p: R0, d };
    const V1 = add(R0, scale(d, tV1));
    const V2 = add(V1, scale(n, scorre));
    const Pp = add(V2, scale(d, tP));
    const s = parallelaPer(Pp, r);
    const riga = [add(V1, scale(n, -12)), add(V1, scale(n, 130)), add(add(V1, scale(n, 130)), scale(d, -14)), add(add(V1, scale(n, -12)), scale(d, -14))];
    prims.push(poligono(riga, 'pienoOcra'));
    prims.push(poligono([V1, add(V1, scale(d, 70)), add(V1, scale(n, 45))], undefined, 'tenue', 1.4, true));
    prims.push(poligono([V2, add(V2, scale(d, 70)), add(V2, scale(n, 45))], 'pieno'));
    prims.push(segmento(R0, add(R0, scale(d, lungo)), 'base', 2));
    prims.push(segmento(add(s.p, scale(s.d, -50)), add(s.p, scale(s.d, 150)), 'rosso', 2.4));
    const baricentro = add(V1, add(scale(d, 70 / 3), scale(n, 15)));
    prims.push({ t: 'freccia', da: t1(baricentro), a: t1(add(baricentro, scale(n, 52))), tinta: 'viola', spessore: 1.8 });
    prims.push(puntino(Pp, 'rosso'));
    prims.push(scritta(Pp.x + 6, Pp.y + 13, 'P', { corsivo: true }));
    prims.push(scritta(205, 158, 'r', { corsivo: true }));
    prims.push(scritta(205, 82, 's', { corsivo: true, tinta: 'rosso' }));
    prims.push(scritta(118, 222, '', { chiave: 'mat.dg.parallela', tinta: 'rosso' }));
  }
  // A destra: un cateto della squadra su r, l'altro passa per P.
  {
    const { R0, lungo, H: tH, P: tP } = PARALLELE.destra;
    const r = { p: R0, d };
    const H = add(R0, scale(d, tH));
    const Pp = add(H, scale(n, tP));
    const q = perpendicolarePer(Pp, r);
    const riga = [add(R0, scale(d, 10)), add(R0, scale(d, 200)), add(add(R0, scale(d, 200)), scale(n, -14)), add(add(R0, scale(d, 10)), scale(n, -14))];
    prims.push(poligono(riga, 'pienoOcra'));
    prims.push(poligono([H, add(H, scale(d, -60)), add(H, scale(n, 80))], 'pieno'));
    prims.push(segmento(R0, add(R0, scale(d, lungo)), 'base', 2));
    const u = unit(q.d);
    // q.d punta in basso o in alto a seconda del verso: la retta si disegna da sotto H fino oltre P.
    const su = u.y < 0 ? u : scale(u, -1);
    prims.push(segmento(add(H, scale(su, -15)), add(Pp, scale(su, 25)), 'rosso', 2.4));
    prims.push({ t: 'angoloRetto', v: t1(H), a: t1(add(H, scale(d, 20))), b: t1(add(H, scale(n, 20))), lato: 9, tinta: 'rosso' });
    prims.push(puntino(Pp, 'rosso'));
    prims.push(scritta(Pp.x + 12, Pp.y, 'P', { corsivo: true }));
    prims.push(scritta(449, 155, 'r', { corsivo: true }));
    prims.push(scritta(352, 222, '', { chiave: 'mat.dg.perpendicolare', tinta: 'rosso' }));
  }
  registra('mat-dg-parallele', fig(470, 232, prims, 'mat.dg.paralleleDid'));
}

// ---------------------------------------------------------------------------
// 3. Trasportare un angolo
// ---------------------------------------------------------------------------

{
  const { V, V2, gradi, r, lato } = ANGOLO;
  const A = P(V.x + lato, V.y);
  const B = verso(V, gradi, 180);
  const A2 = P(V2.x + 190, V2.y);
  const k = trasportaAngolo(V, A, B, V2, A2, r, -1);
  const prims: Prim[] = [
    segmento(V, A), segmento(V, B),
    arco(V, r, -3, gradi + 3, 'blu'),
    segmento(k.P, k.Q, 'verde', 1.4, true),
    ...segnoAngolo(V, A, B, 24, 'α'),
    puntino(V), puntino(k.P, 'blu'), puntino(k.Q, 'blu'),
    scritta(V.x - 10, V.y + 12, 'V', { corsivo: true }),
    scritta(k.P.x, k.P.y + 15, 'P', { corsivo: true, tinta: 'blu' }),
    scritta(k.Q.x - 16, k.Q.y - 14, 'Q', { corsivo: true, tinta: 'blu' }),
    // La copia: stessa apertura r da V2, poi apertura PQ da P2.
    segmento(V2, A2),
    arco(V2, r, -3, gradi + 3, 'blu'),
    archetto(k.P2, k.Q2, 20, 'verde', 1.6),
    segmento(V2, add(V2, scale(unit(sub(k.Q2, V2)), 180)), 'rosso', 2.4),
    ...segnoAngolo(V2, A2, k.Q2, 24, 'α', 'rosso'),
    puntino(V2), puntino(k.P2, 'blu'), puntino(k.Q2, 'rosso'),
    scritta(V2.x - 10, V2.y + 12, 'V′', { corsivo: true }),
    scritta(k.P2.x, k.P2.y + 15, 'P′', { corsivo: true, tinta: 'blu' }),
    scritta(k.Q2.x - 16, k.Q2.y - 14, 'Q′', { corsivo: true, tinta: 'rosso' }),
  ];
  registra('mat-dg-angolo', fig(460, 200, prims, 'mat.dg.angoloDid'));
}

// ---------------------------------------------------------------------------
// 4. La bisettrice
// ---------------------------------------------------------------------------

{
  const { V, gradi, r, braccio, lato2 } = BISETTRICE;
  const A = P(V.x + braccio, V.y);
  const B = verso(V, gradi, lato2);
  const { D, E, F } = bisettrice(V, A, B, r, r);
  const fine = add(V, scale(unit(sub(F, V)), braccio));
  const prims: Prim[] = [
    segmento(V, A), segmento(V, B),
    arco(V, r, -6, gradi + 6, 'blu'),
    archetto(D, F, 15, 'verde', 1.6),
    archetto(E, F, 15, 'verde', 1.6),
    segmento(D, F, 'tenue', 1.2, true), segmento(E, F, 'tenue', 1.2, true),
    segmento(V, fine, 'rosso', 2.4),
    ...segnoAngolo(V, A, F, 40, `${gradi / 2}°`, 'ocra', 58),
    ...segnoAngolo(V, F, B, 40, `${gradi / 2}°`, 'ocra', 58),
    puntino(V), puntino(D, 'blu'), puntino(E, 'blu'), puntino(F, 'rosso'),
    scritta(V.x - 10, V.y + 10, 'V', { corsivo: true }),
    scritta(D.x + 1, D.y + 17, 'D', { corsivo: true, tinta: 'blu' }),
    scritta(E.x - 15, E.y + 1, 'E', { corsivo: true, tinta: 'blu' }),
    scritta(F.x + 6, F.y + 20, 'F', { corsivo: true, tinta: 'rosso' }),
    scritta(290, 48, '', { chiave: 'mat.dg.bisettrice', tinta: 'rosso', ancora: 'fine' }),
  ];
  registra('mat-dg-bisettrice', fig(300, 230, prims, 'mat.dg.bisettriceDid'));
}

// ---------------------------------------------------------------------------
// 5. L'asse di un segmento
// ---------------------------------------------------------------------------

{
  const { A, B, r } = ASSE;
  // Nel riquadro la y va in basso: con il segmento preso da B verso A, P cade sopra AB.
  const { P: Pp, Q, M } = asse(B, A, r);
  const prims: Prim[] = [
    archetto(A, Pp, 12, 'blu', 1.6), archetto(A, Q, 12, 'blu', 1.6),
    archetto(B, Pp, 12, 'verde', 1.6), archetto(B, Q, 12, 'verde', 1.6),
    segmento(A, B, 'base', 2.4),
    segmento(P(M.x, 12), P(M.x, 228), 'rosso', 2.4),
    { t: 'segni', da: t1(A), a: t1(M), quanti: 1 },
    { t: 'segni', da: t1(M), a: t1(B), quanti: 1 },
    { t: 'angoloRetto', v: t1(M), a: t1(B), b: t1(Pp), lato: 9, tinta: 'rosso' },
    puntino(A), puntino(B), puntino(M, 'rosso'), puntino(Pp, 'rosso'), puntino(Q, 'rosso'),
    scritta(A.x - 12, A.y + 12, 'A', { corsivo: true }),
    scritta(B.x + 12, B.y + 12, 'B', { corsivo: true }),
    scritta(M.x - 12, M.y + 14, 'M', { corsivo: true, tinta: 'rosso' }),
    scritta(Pp.x + 14, Pp.y - 3, 'P', { corsivo: true, tinta: 'rosso' }),
    scritta(Q.x + 17, Q.y + 6, 'Q', { corsivo: true, tinta: 'rosso' }),
    scritta(152, 20, '', { chiave: 'mat.dg.asse', tinta: 'rosso', ancora: 'fine' }),
  ];
  registra('mat-dg-asse', fig(320, 240, prims, 'mat.dg.asseDid'));
}

// ---------------------------------------------------------------------------
// 6. Il triangolo dai tre lati
// ---------------------------------------------------------------------------

{
  const { A, cm, c, b, a } = TRIANGOLO;
  const B = P(A.x + c * cm, A.y);
  const C = triangoloDaiLati(A, B, b * cm, a * cm, -1);
  const fuori = (p: Punto, q: Punto, l: number): Punto => {
    // Il punto medio di pq spostato di l verso l'esterno del triangolo (dalla parte opposta al terzo vertice).
    const m = P((p.x + q.x) / 2, (p.y + q.y) / 2);
    const u = unit(sub(q, p));
    const nn = P(-u.y, u.x);
    const terzo = [A, B, C].find((v) => v !== p && v !== q) as Punto;
    const s = (terzo.x - m.x) * nn.x + (terzo.y - m.y) * nn.y > 0 ? -1 : 1;
    return add(m, scale(nn, s * l));
  };
  const lb = fuori(A, C, 18); const la = fuori(B, C, 18);
  const prims: Prim[] = [
    archetto(A, C, 7, 'blu', 1.6),
    archetto(B, C, 8, 'verde', 1.6),
    segmento(A, B, 'base', 2.4), segmento(A, C, 'blu', 2.4), segmento(B, C, 'verde', 2.4),
    puntino(A), puntino(B), puntino(C, 'rosso'),
    scritta(A.x - 12, A.y + 10, 'A', { corsivo: true }),
    scritta(B.x + 12, B.y + 10, 'B', { corsivo: true }),
    scritta(C.x, C.y - 16, 'C', { corsivo: true, tinta: 'rosso' }),
    scritta((A.x + B.x) / 2, A.y + 16, `${c} cm`),
    scritta(lb.x, lb.y, `${b} cm`, { tinta: 'blu' }),
    scritta(la.x, la.y, `${a} cm`, { tinta: 'verde' }),
  ];
  registra('mat-dg-triangolo', fig(340, 220, prims, 'mat.dg.triangoloDid'));
}

// ---------------------------------------------------------------------------
// 7. L'esagono regolare inscritto
// ---------------------------------------------------------------------------

{
  const { O, r } = ESAGONO;
  const inizio = P(O.x + r, O.y);
  const tacche = esagonoInscritto(O, r, inizio, -1);
  const prims: Prim[] = [{ t: 'cerchio', c: O, r, bordo: 'blu', spessore: 1.4 }];
  for (let k = 0; k < 6; k++) prims.push(archetto(tacche[k], tacche[(k + 1) % 6], 14, 'verde', 1.6));
  prims.push(poligono(tacche, undefined, 'rosso', 2.4));
  prims.push(segmento(O, inizio, 'base', 1.4, true));
  prims.push(scritta((O.x + inizio.x) / 2, O.y - 10, 'r', { corsivo: true }));
  const m = P((tacche[0].x + tacche[1].x) / 2, (tacche[0].y + tacche[1].y) / 2);
  const fuori = add(m, scale(unit(sub(m, O)), 24));
  prims.push(scritta(fuori.x, fuori.y, 'r', { corsivo: true, tinta: 'rosso' }));
  'ABCDEF'.split('').forEach((nome, k) => {
    const q = add(O, scale(unit(sub(tacche[k], O)), r + 18));
    prims.push(puntino(tacche[k], 'rosso'));
    prims.push(scritta(q.x, q.y, nome, { corsivo: true }));
  });
  prims.push(puntino(O));
  prims.push(scritta(O.x - 10, O.y + 12, 'O', { corsivo: true }));
  prims.push(scritta(292, 238, '', { chiave: 'mat.dg.latoR', tinta: 'rosso', ancora: 'fine' }));
  registra('mat-dg-esagono', fig(300, 250, prims, 'mat.dg.esagonoDid'));
}

// ---------------------------------------------------------------------------
// 8. Dividere un segmento in parti uguali (Talete)
// ---------------------------------------------------------------------------

{
  const { A, B, n, gradi, passo } = TALETE;
  const T1 = verso(A, gradi, passo);
  const { tacche, punti } = dividiSegmento(A, B, n, T1);
  const prims: Prim[] = [segmento(A, verso(A, gradi, passo * n + 30), 'base', 1.4)];
  [A, ...tacche].slice(0, n).forEach((q, k) => prims.push(archetto(q, tacche[k], 12, 'verde', 1.4)));
  tacche.slice(0, n - 1).forEach((q, k) => prims.push(segmento(q, punti[k], 'verde', 1.4, true)));
  prims.push(segmento(tacche[n - 1], B, 'blu', 2));
  prims.push(segmento(A, B, 'base', 2.4));
  tacche.forEach((q, k) => {
    prims.push(puntino(q, 'verde'));
    prims.push(scritta(q.x - 17, q.y, String(k + 1), { corpo: 11, tinta: 'verde' }));
  });
  punti.forEach((q) => prims.push(puntino(q, 'rosso')));
  prims.push(puntino(A), puntino(B));
  prims.push(scritta(A.x - 12, A.y + 10, 'A', { corsivo: true }));
  prims.push(scritta(B.x + 12, B.y + 10, 'B', { corsivo: true }));
  registra('mat-dg-talete', fig(400, 210, prims, 'mat.dg.taleteDid'));
}

// ---------------------------------------------------------------------------
// 9. Le tangenti da un punto esterno
// ---------------------------------------------------------------------------

{
  const { O, cm, r, d } = TANGENTE;
  const Pp = P(O.x + d * cm, O.y);
  const { M, T } = tangentiDaPunto(O, r * cm, Pp);
  const sopra = T[0].y < T[1].y ? T[0] : T[1];
  const sotto = sopra === T[0] ? T[1] : T[0];
  const prims: Prim[] = [
    { t: 'cerchio', c: O, r: r * cm, bordo: 'blu', spessore: 1.6 },
    { t: 'cerchio', c: t1(M), r: d1(dist(O, Pp) / 2), bordo: 'verde', spessore: 1.4, tratteggio: true },
    segmento(O, Pp, 'base', 1.2, true),
  ];
  for (const q of [sopra, sotto]) {
    prims.push(segmento(Pp, add(q, scale(unit(sub(q, Pp)), 45)), 'rosso', 2.4));
    prims.push(segmento(O, q, 'blu', 1.8));
    prims.push({ t: 'angoloRetto', v: t1(q), a: t1(O), b: t1(Pp), lato: 8, tinta: 'rosso' });
    prims.push(puntino(q, 'rosso'));
  }
  prims.push(puntino(O), puntino(M, 'verde'), puntino(Pp));
  prims.push(scritta(O.x - 10, O.y + 14, 'O', { corsivo: true }));
  prims.push(scritta(M.x, M.y + 14, 'M', { corsivo: true, tinta: 'verde' }));
  prims.push(scritta(Pp.x + 12, Pp.y, 'P', { corsivo: true }));
  prims.push(scritta(sopra.x - 18, sopra.y - 21, 'T₁', { corsivo: true, tinta: 'rosso' }));
  prims.push(scritta(sotto.x - 18, sotto.y + 21, 'T₂', { corsivo: true, tinta: 'rosso' }));
  prims.push(scritta(215, 70, '', { chiave: 'mat.dg.tangente', tinta: 'rosso' }));
  registra('mat-dg-tangente', fig(380, 240, prims, 'mat.dg.tangenteDid'));
}

// ---------------------------------------------------------------------------
// 10. Disegnare in scala
// ---------------------------------------------------------------------------

{
  const { cm, stanza, scale: sc } = SCALA;
  const prims: Prim[] = [];
  for (const s of sc) {
    const w = sulDisegno(stanza[0], s); // centimetri sul foglio
    const h = sulDisegno(stanza[1], s);
    const W = w * cm; const H = h * cm;
    prims.push(poligono([P(s.x, s.y), P(s.x + W, s.y), P(s.x + W, s.y + H), P(s.x, s.y + H)], 'pieno', 'base', 2));
    prims.push(scritta(s.x + W / 2, s.y - 14, `${s.disegno}:${s.realta}`, { corpo: 13 }));
    prims.push(scritta(s.x + W / 2, s.y + H + 14, `${w} cm`, { corpo: 11 }));
    prims.push(scritta(s.x + W + 6, s.y + H / 2, `${h} cm`, { corpo: 11, ancora: 'inizio' }));
    prims.push(scritta(s.x + W / 2, s.y + H / 2, `${w * h} cm²`, { corpo: 11, tinta: 'blu' }));
  }
  prims.push(scritta(200, 186, '', { chiave: 'mat.dg.realta' }));
  registra('mat-dg-scala', fig(400, 200, prims, 'mat.dg.scalaDid'));
}

// ---------------------------------------------------------------------------
// 11. Le proiezioni ortogonali
// ---------------------------------------------------------------------------

{
  const { cavaliera: cv, viste: v } = PROIEZIONI;
  const fx = cv.lato * cv.fuga * Math.SQRT1_2;
  // Prospettiva cavaliera che sale verso sinistra: si vedono il davanti, il sopra e il fianco sinistro.
  const Q = (x: number, y: number, z: number): Punto => P(d1(cv.O.x + cv.lato * x - fx * y), d1(cv.O.y - cv.lato * z - fx * y));
  const prims: Prim[] = [];
  for (const c of ordinePittore(CUBETTI)) {
    const [x, y, z] = c;
    const f = facceVisibili(CUBETTI, c);
    if (f.sinistra) prims.push(poligono([Q(x, y, z), Q(x, y + 1, z), Q(x, y + 1, z + 1), Q(x, y, z + 1)], 'pienoOcra', 'base', 1.4));
    if (f.davanti) prims.push(poligono([Q(x, y, z), Q(x + 1, y, z), Q(x + 1, y, z + 1), Q(x, y, z + 1)], 'pieno', 'base', 1.4));
    if (f.sopra) prims.push(poligono([Q(x, y, z + 1), Q(x + 1, y, z + 1), Q(x + 1, y + 1, z + 1), Q(x, y + 1, z + 1)], 'pienoVerde', 'base', 1.4));
  }
  // Le tre viste, nel metodo europeo: la pianta sotto il prospetto, il fianco sinistro a destra.
  const u = v.u;
  const profondo = Math.max(...CUBETTI.map((c) => c[1]));
  for (const [x, z] of prospetto(CUBETTI)) prims.push(poligono([P(v.prospetto.x + u * x, v.prospetto.y - u * (z + 1)), P(v.prospetto.x + u * (x + 1), v.prospetto.y - u * (z + 1)), P(v.prospetto.x + u * (x + 1), v.prospetto.y - u * z), P(v.prospetto.x + u * x, v.prospetto.y - u * z)], 'pieno', 'base', 1.4));
  for (const [y, z] of fianco(CUBETTI)) {
    const c = profondo - y; // il fondo del solido sta vicino al prospetto, il davanti lontano
    prims.push(poligono([P(v.fianco.x + u * c, v.fianco.y - u * (z + 1)), P(v.fianco.x + u * (c + 1), v.fianco.y - u * (z + 1)), P(v.fianco.x + u * (c + 1), v.fianco.y - u * z), P(v.fianco.x + u * c, v.fianco.y - u * z)], 'pienoOcra', 'base', 1.4));
  }
  for (const [x, y] of pianta(CUBETTI)) {
    const riga = profondo - y; // il fondo in alto, vicino al prospetto; il davanti in basso
    prims.push(poligono([P(v.pianta.x + u * x, v.pianta.y + u * riga), P(v.pianta.x + u * (x + 1), v.pianta.y + u * riga), P(v.pianta.x + u * (x + 1), v.pianta.y + u * (riga + 1)), P(v.pianta.x + u * x, v.pianta.y + u * (riga + 1))], 'pienoVerde', 'base', 1.4));
  }
  const largo = Math.max(...CUBETTI.map((c) => c[0])) + 1;
  const alto = Math.max(...CUBETTI.map((c) => c[2])) + 1;
  // Le linee di richiamo, sottili e tratteggiate.
  for (const x of [v.prospetto.x, v.prospetto.x + u * largo]) prims.push(segmento(P(x, v.prospetto.y + 4), P(x, v.pianta.y - 4), 'tenue', 1, true));
  for (const y of [v.prospetto.y - u * alto, v.prospetto.y]) prims.push(segmento(P(v.prospetto.x + u * largo + 4, y), P(v.fianco.x - 4, y), 'tenue', 1, true));
  prims.push(scritta(v.prospetto.x + (u * largo) / 2, v.prospetto.y - u * alto - 14, '', { chiave: 'mat.dg.prospetto' }));
  prims.push(scritta(v.fianco.x + u * (profondo + 1) + 8, v.fianco.y - (u * alto) / 2, '', { chiave: 'mat.dg.fianco', ancora: 'inizio' }));
  prims.push(scritta(v.prospetto.x + u * largo + 10, v.pianta.y + (u * (profondo + 1)) / 2, '', { chiave: 'mat.dg.pianta', ancora: 'inizio' }));
  registra('mat-dg-proiezioni', fig(480, 230, prims, 'mat.dg.proiezioniDid'));
}

// ---------------------------------------------------------------------------
// 12. Gli sviluppi
// ---------------------------------------------------------------------------

// Disegna uno sviluppo dato come elenco di facce: i lati in comune fra due facce
// sono pieghe (tratteggiate), quelli di una faccia sola sono il contorno da tagliare.
function sviluppo(facce: Punto[][], riempi: Tinta): Prim[] {
  const k = (a: Punto, b: Punto): string => {
    const s = [`${d1(a.x)},${d1(a.y)}`, `${d1(b.x)},${d1(b.y)}`].sort();
    return s.join(' ');
  };
  const conta = new Map<string, { a: Punto; b: Punto; n: number }>();
  for (const f of facce) f.forEach((a, i) => {
    const b = f[(i + 1) % f.length];
    const c = conta.get(k(a, b));
    if (c) c.n += 1; else conta.set(k(a, b), { a, b, n: 1 });
  });
  const prims: Prim[] = facce.map((f): Prim => ({ t: 'poly', punti: f.map(t1), riempi, chiusa: true }));
  for (const { a, b, n } of conta.values()) prims.push(n > 1 ? segmento(a, b, 'base', 1.2, true) : segmento(a, b, 'base', 2));
  return prims;
}

{
  const { cubo, prisma: pr, piramide: pi } = SVILUPPI;
  const quadrato = (x: number, y: number, l: number): Punto[] => [P(x, y), P(x + l, y), P(x + l, y + l), P(x, y + l)];
  const prims: Prim[] = [];
  prims.push(...sviluppo(cubo.celle.map(([c, r]) => quadrato(cubo.O.x + cubo.u * c, cubo.O.y + cubo.u * r, cubo.u)), 'pieno'));
  // Il prisma: tre rettangoli in fila e i due triangoli equilateri attaccati a quello di mezzo.
  const hT = d1((pr.lato * Math.sqrt(3)) / 2);
  const facceP: Punto[][] = [0, 1, 2].map((i) => [P(pr.x + i * pr.lato, pr.y), P(pr.x + (i + 1) * pr.lato, pr.y), P(pr.x + (i + 1) * pr.lato, pr.y + pr.altezza), P(pr.x + i * pr.lato, pr.y + pr.altezza)]);
  const xm = pr.x + pr.lato;
  facceP.push([P(xm, pr.y), P(xm + pr.lato / 2, pr.y - hT), P(xm + pr.lato, pr.y)]);
  facceP.push([P(xm, pr.y + pr.altezza), P(xm + pr.lato, pr.y + pr.altezza), P(xm + pr.lato / 2, pr.y + pr.altezza + hT)]);
  prims.push(...sviluppo(facceP, 'pienoVerde'));
  // La piramide: la base quadrata e quattro triangoli isosceli di altezza « apotema ».
  const m = pi.lato / 2;
  const { C } = pi;
  const v = [P(C.x - m, C.y - m), P(C.x + m, C.y - m), P(C.x + m, C.y + m), P(C.x - m, C.y + m)];
  const apici = [P(C.x, C.y - m - pi.apotema), P(C.x + m + pi.apotema, C.y), P(C.x, C.y + m + pi.apotema), P(C.x - m - pi.apotema, C.y)];
  const facceQ: Punto[][] = [v, ...v.map((a, i) => [a, apici[i], v[(i + 1) % 4]])];
  prims.push(...sviluppo(facceQ, 'pienoOcra'));
  prims.push(scritta(cubo.O.x + cubo.u * 2, 192, '', { chiave: 'mat.dg.cubo' }));
  prims.push(scritta(pr.x + 1.5 * pr.lato, 192, '', { chiave: 'mat.dg.prisma' }));
  prims.push(scritta(C.x, 192, '', { chiave: 'mat.dg.piramide' }));
  registra('mat-dg-sviluppi', fig(470, 206, prims, 'mat.dg.sviluppiDid'));
}
