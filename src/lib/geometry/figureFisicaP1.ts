// Le figure del corso completo di fisica, parte 1 « Le fondamenta della fisica »
// (fis-p1-* nelle lezioni, es-fis-p1-* negli esercizi).
//
// Regole di questo file, come nelle figure di matematica più recenti:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea
//    di base a p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p1.*, oppure le chiavi fis.*
//    che le figure vecchie usavano già); numeri e simboli restano testo;
//  · le misure disegnate sono vere: sul righello ogni centimetro ha la stessa
//    larghezza, e la matita lunga 12 cm finisce proprio sulla tacca del 12.
// I dati che le lezioni citano stanno in DATI_P1, così i test li rileggono.
// Le figure sono larghe al massimo 400 punti: sul telefono l'app le stringe alla larghezza della
// scheda (circa 330 punti), e in una figura più larga le scritte diventerebbero troppo piccole.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { onda } from './fisica';
import { piano } from './piano';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore, tratteggio: tratteggio || undefined });
const rettangolo = (x: number, y: number, w: number, h: number, riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6): Prim =>
  ({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore, chiusa: true });
const puntino = (p: Punto, tinta: Tinta = 'base', r = 3): Prim => ({ t: 'cerchio', c: p, r, riempi: tinta, bordo: tinta, spessore: 1 });

// I dati delle figure, riletti dai test.
export const DATI_P1 = {
  // Il suono nell'aria fa circa 340 m al secondo (a 15 °C circa 340, a 20 °C circa 343):
  // le lezioni usano 340, come fanno i libri di scuola.
  velocitaSuono: 340,
  // Il righello della lezione sulle grandezze: 26 px per centimetro, matita di 12 cm.
  misura: { x0: 30, y: 64, pxCm: 26, cm: 13, matita: 12 },
  // Il righello dell'esercizio: 34 px per centimetro, gomma da 2 cm a 7,5 cm.
  righello: { x0: 30, y: 62, pxCm: 34, cm: 10, da: 2, a: 7.5 },
  // I rami della fisica disegnati attorno alla parola « fisica », nell'ordine delle parti del corso.
  rami: ['meccanica', 'termologia', 'acustica', 'ottica', 'elettromagnetismo', 'moderna', 'astrofisica'] as const,
};

// Un righello di legno: tacche dei millimetri, dei mezzi centimetri e dei centimetri
// in UN solo path (sono tante e la figura stampata deve restare sotto i 12000 caratteri),
// e i numeri dei centimetri sotto.
function righello(x0: number, y: number, pxCm: number, cm: number, alto = 40): Prim[] {
  const out: Prim[] = [rettangolo(x0 - 12, y, cm * pxCm + 24, alto, 'pienoOcra', 'ocra', 1.4)];
  let d = '';
  for (let mm = 0; mm <= cm * 10; mm++) {
    const x = d1(x0 + (mm * pxCm) / 10);
    const l = mm % 10 === 0 ? 13 : mm % 5 === 0 ? 9 : 5;
    d += `M${x} ${y}V${d1(y + l)}`;
  }
  out.push({ t: 'path', d, bordo: 'base', spessore: 1 });
  // I numeri a metà altezza del righello: una scritta in un riquadro ne sta al centro.
  for (let c = 0; c <= cm; c++) out.push(scritta(x0 + c * pxCm, y + alto / 2, String(c), { corpo: 10, peso: 'normale' }));
  return out;
}

// ---------------------------------------------------------------------------
// Lezione 1: i rami della fisica
// ---------------------------------------------------------------------------
{
  const prims: Prim[] = [];
  const C = P(200, 152);
  const RC = 42;
  const R = 22;
  // Sette nodi: tre in alto (scritta sopra), due ai lati e due in basso (scritta sotto).
  const nodi: [string, Punto, 'sopra' | 'sotto'][] = [
    ['fis.p1.meccanica', P(70, 68), 'sopra'],
    ['fis.p1.termologia', P(200, 62), 'sopra'],
    ['fis.p1.acustica', P(330, 68), 'sopra'],
    ['fis.p1.ottica', P(68, 162), 'sotto'],
    ['fis.p1.elettromagnetismo', P(332, 162), 'sotto'],
    ['fis.p1.moderna', P(128, 250), 'sotto'],
    ['fis.p1.astrofisica', P(272, 250), 'sotto'],
  ];
  for (const [, c] of nodi) {
    // Il collegamento parte dal bordo del cerchio centrale e arriva al bordo del nodo.
    const dx = c.x - C.x;
    const dy = c.y - C.y;
    const l = Math.hypot(dx, dy);
    prims.push(segmento(P(C.x + (dx / l) * RC, C.y + (dy / l) * RC), P(c.x - (dx / l) * R, c.y - (dy / l) * R), 'tenue', 1.6));
  }
  prims.push({ t: 'cerchio', c: C, r: RC, riempi: 'pieno', bordo: 'blu', spessore: 2.4 });
  prims.push(scritta(C.x, C.y, '', { chiave: 'fis.p1.fisica', corpo: 14, tinta: 'blu' }));
  for (const [chiave, c, dove] of nodi) {
    prims.push({ t: 'cerchio', c, r: R, riempi: 'sfondo', bordo: 'blu', spessore: 1.8 });
    prims.push(scritta(c.x, dove === 'sopra' ? c.y - R - 12 : c.y + R + 12, '', { chiave, corpo: 12 }));
  }
  // Le icone, piccole, dentro i nodi.
  const [mec, ter, acu, ott, ele, mod, ast] = nodi.map((n) => n[1]);
  // meccanica: una palla con la freccia del movimento
  prims.push({ t: 'cerchio', c: P(mec.x - 7, mec.y + 4), r: 6, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push({ t: 'freccia', da: P(mec.x - 1, mec.y - 3), a: P(mec.x + 13, mec.y - 10), tinta: 'rosso', spessore: 1.8 });
  // termologia: un termometro
  prims.push(rettangolo(ter.x - 3, ter.y - 15, 6, 22, 'sfondo', 'base', 1.4));
  prims.push(rettangolo(ter.x - 1, ter.y - 6, 2, 13, 'rosso', 'rosso', 0.5));
  prims.push({ t: 'cerchio', c: P(ter.x, ter.y + 11), r: 5, riempi: 'rosso', bordo: 'base', spessore: 1.2 });
  // acustica: un'onda
  prims.push(onda(acu.x - 15, acu.y, 30, 7, 2, { tinta: 'blu', spessore: 2 }));
  // ottica: una lente sottile e due raggi paralleli che si incontrano nel fuoco
  prims.push(segmento(P(ott.x - 17, ott.y - 7), P(ott.x - 3, ott.y - 7), 'ocra', 1.8));
  prims.push(segmento(P(ott.x - 17, ott.y + 7), P(ott.x - 3, ott.y + 7), 'ocra', 1.8));
  prims.push(segmento(P(ott.x - 3, ott.y - 7), P(ott.x + 14, ott.y), 'ocra', 1.8));
  prims.push(segmento(P(ott.x - 3, ott.y + 7), P(ott.x + 14, ott.y), 'ocra', 1.8));
  prims.push({ t: 'ellisse', c: P(ott.x - 3, ott.y), rx: 3.5, ry: 15, riempi: 'pieno', bordo: 'celeste', spessore: 1.6 });
  // elettromagnetismo: una calamita rossa e blu
  prims.push(rettangolo(ele.x - 15, ele.y - 6, 15, 12, 'rosso', 'base', 1.2));
  prims.push(rettangolo(ele.x, ele.y - 6, 15, 12, 'blu', 'base', 1.2));
  // fisica moderna: un atomo
  prims.push({ t: 'ellisse', c: mod, rx: 16, ry: 6, bordo: 'viola', spessore: 1.4 });
  prims.push({ t: 'ellisse', c: mod, rx: 6, ry: 16, bordo: 'viola', spessore: 1.4 });
  prims.push({ t: 'cerchio', c: mod, r: 3.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  // astrofisica: una stella e un pianeta
  const stella: Punto[] = [];
  for (let k = 0; k < 10; k++) {
    const r = k % 2 === 0 ? 11 : 4.5;
    const a = (-90 + k * 36) * (Math.PI / 180);
    stella.push(P(d1(ast.x - 4 + r * Math.cos(a)), d1(ast.y - 2 + r * Math.sin(a))));
  }
  prims.push({ t: 'poly', punti: stella, riempi: 'giallo', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push({ t: 'cerchio', c: P(ast.x + 11, ast.y + 9), r: 4, riempi: 'celeste', bordo: 'celeste', spessore: 1 });
  registra('fis-p1-rami', fig(400, 300, prims, 'fis.p1.ramiDid'));
}

// ---------------------------------------------------------------------------
// Lezione 2: la fisica in una bicicletta
// ---------------------------------------------------------------------------
// Ogni etichetta ha due righe: la parte della bicicletta (in grassetto) e il fenomeno
// fisico che ci sta dietro. La linea sottile parte da un puntino rosso sulla parte e
// arriva appena sotto (o appena sopra) le due righe.
export const BICI = {
  A: P(92, 196), // ruota dietro
  B: P(278, 196), // ruota davanti
  R: 44,
  M: P(176, 196), // il movimento centrale, dove girano i pedali
  S: P(158, 128), // sotto la sella
  T: P(262, 132), // il canotto dello sterzo
  // [parte, fenomeno, centro dell'etichetta, l'etichetta sta sopra o sotto la parte]
  etichette: [
    ['fis.p1.bDinamo', 'fis.p1.bElettricita', P(62, 40), 'sopra'],
    ['fis.p1.bFanale', 'fis.p1.bLuce', P(330, 40), 'sopra'],
    ['fis.p1.bFreno', 'fis.p1.bAttrito', P(352, 112), 'sopra'],
    ['fis.p1.bPedale', 'fis.p1.bLeva', P(196, 270), 'sotto'],
    ['fis.p1.bGomma', 'fis.p1.bPressione', P(352, 270), 'sotto'],
  ] as [string, string, Punto, 'sopra' | 'sotto'][],
};
{
  const { A, B, R, M, S, T } = BICI;
  const prims: Prim[] = [];
  for (const c of [A, B]) {
    prims.push({ t: 'cerchio', c, r: R, bordo: 'base', spessore: 3.4 });
    prims.push({ t: 'cerchio', c, r: R - 6, bordo: 'tenue', spessore: 1 });
    prims.push(puntino(c, 'base', 3));
  }
  // Il telaio: triangolo dietro e triangolo davanti.
  for (const [a, b] of [[A, M], [M, S], [S, A], [S, T], [M, T], [T, B]] as [Punto, Punto][]) prims.push(segmento(a, b, 'blu', 3.2));
  // Sella e manubrio.
  prims.push(segmento(S, P(S.x - 3, S.y - 11), 'base', 2.6));
  prims.push({ t: 'poly', punti: [P(S.x - 19, S.y - 15), P(S.x + 11, S.y - 15), P(S.x + 6, S.y - 9), P(S.x - 15, S.y - 9)], riempi: 'base', bordo: 'base', spessore: 1, chiusa: true });
  prims.push(segmento(T, P(T.x - 5, T.y - 24), 'base', 2.6));
  prims.push(segmento(P(T.x - 5, T.y - 24), P(T.x + 13, T.y - 28), 'base', 2.6));
  // La pedivella con il pedale.
  const Q = P(M.x + 14, M.y + 20);
  prims.push(segmento(M, Q, 'base', 3));
  prims.push(rettangolo(Q.x - 8, Q.y - 3, 16, 6, 'base', 'base', 1));
  prims.push({ t: 'cerchio', c: M, r: 8, riempi: 'sfondo', bordo: 'base', spessore: 1.6 });
  // Il fanale con la sua luce.
  const F = P(T.x + 9, T.y - 6);
  prims.push({ t: 'cerchio', c: F, r: 5, riempi: 'giallo', bordo: 'base', spessore: 1.2 });
  for (const dy of [-7, 0, 7]) prims.push(segmento(P(F.x + 8, F.y + dy / 2), P(F.x + 24, F.y + dy * 1.4), 'giallo', 1.6));
  // Il freno sulla ruota davanti, il pattino contro il cerchione.
  const Fr = P(B.x - 2, B.y - R + 4);
  prims.push(rettangolo(Fr.x - 7, Fr.y - 4, 14, 8, 'rosso', 'base', 1));
  // La dinamo appoggiata alla gomma dietro.
  const Dn = P(A.x + 27, A.y - 34);
  prims.push(rettangolo(Dn.x - 4, Dn.y - 9, 8, 18, 'verde', 'base', 1));
  // Il punto di ogni parte da cui parte la sua linea, nell'ordine di BICI.etichette.
  const parti = [P(Dn.x - 3, Dn.y - 7), P(F.x + 1, F.y - 5), P(Fr.x + 6, Fr.y - 3), P(Q.x, Q.y + 4), P(B.x + R * 0.7, B.y + R * 0.7)];
  BICI.etichette.forEach(([parte, fenomeno, c, dove], i) => {
    const fine = dove === 'sopra' ? P(c.x, c.y + 26) : P(c.x, c.y - 10);
    prims.push(segmento(parti[i], fine, 'tenue', 1.2));
    prims.push(puntino(parti[i], 'rosso', 2.6));
    prims.push(scritta(c.x, c.y, '', { chiave: parte, corpo: 13 }));
    prims.push(scritta(c.x, c.y + 16, '', { chiave: fenomeno, corpo: 12, peso: 'normale' }));
  });
  registra('fis-p1-bicicletta', fig(400, 300, prims, 'fis.p1.biciclettaDid'));
}

// ---------------------------------------------------------------------------
// Lezione 3: fenomeno fisico e fenomeno chimico
// ---------------------------------------------------------------------------
{
  const prims: Prim[] = [];
  prims.push(segmento(P(200, 14), P(200, 218), 'tenue', 1.2, true));
  // A sinistra: il ghiaccio fonde e resta acqua.
  prims.push(scritta(100, 22, '', { chiave: 'fis.p1.fenFisico', corpo: 14, tinta: 'blu' }));
  prims.push(rettangolo(14, 78, 44, 44, 'pieno', 'celeste', 2.2));
  prims.push(segmento(P(21, 87), P(35, 87), 'chiaro', 2.4));
  prims.push(scritta(36, 146, '', { chiave: 'fis.p1.ghiaccio', corpo: 12, peso: 'normale' }));
  prims.push({ t: 'freccia', da: P(66, 100), a: P(104, 100), tinta: 'base', spessore: 2 });
  prims.push({ t: 'cerchio', c: P(85, 80), r: 7, riempi: 'giallo', bordo: 'ocra', spessore: 1.2 });
  prims.push({ t: 'ellisse', c: P(150, 112), rx: 32, ry: 11, riempi: 'pieno', bordo: 'celeste', spessore: 2 });
  prims.push(scritta(150, 146, '', { chiave: 'fis.p1.acqua', corpo: 12, peso: 'normale' }));
  prims.push(scritta(100, 192, '', { chiave: 'fis.p1.stessaSostanza', corpo: 12, tinta: 'blu' }));
  // A destra: la carta brucia e diventa cenere e fumo.
  prims.push(scritta(300, 22, '', { chiave: 'fis.p1.fenChimico', corpo: 14, tinta: 'rosso' }));
  prims.push(rettangolo(216, 72, 40, 56, 'chiaro', 'base', 1.6));
  for (const y of [84, 96, 108, 120]) prims.push(segmento(P(222, y), P(250, y), 'inchiostroTenue', 1));
  prims.push(scritta(236, 146, '', { chiave: 'fis.p1.carta', corpo: 12, peso: 'normale' }));
  prims.push({ t: 'freccia', da: P(264, 100), a: P(298, 100), tinta: 'base', spessore: 2 });
  prims.push({ t: 'path', d: 'M281 86C275 80 277 72 281 66C283 72 289 74 287 82C286 85 284 86 281 86Z', riempi: 'arancio', bordo: 'rosso', spessore: 1.2 });
  prims.push({ t: 'poly', punti: [P(308, 124), P(318, 112), P(332, 116), P(344, 108), P(356, 118), P(362, 124)], riempi: 'grigio', bordo: 'base', spessore: 1.4, chiusa: true });
  prims.push({ t: 'path', d: 'M335 104C327 96 343 90 335 82C327 74 343 68 335 60', bordo: 'tenue', spessore: 2.4 });
  prims.push(scritta(340, 146, '', { chiave: 'fis.p1.cenereFumo', corpo: 12, peso: 'normale' }));
  prims.push(scritta(300, 192, '', { chiave: 'fis.p1.nuoveSostanze', corpo: 12, tinta: 'rosso' }));
  registra('fis-p1-fenomeni', fig(400, 226, prims, 'fis.p1.fenomeniDid'));
}

// ---------------------------------------------------------------------------
// Lezione 4: una misura è un numero più un'unità
// ---------------------------------------------------------------------------
{
  const { x0, y, pxCm, cm, matita } = DATI_P1.misura;
  const prims: Prim[] = [...righello(x0, y, pxCm, cm)];
  // La matita: comincia sullo zero e finisce con la punta sulla tacca del 12.
  const fine = x0 + matita * pxCm;
  const ym = y - 15;
  prims.push(rettangolo(x0, ym - 7, fine - x0 - 22, 14, 'giallo', 'ocra', 1.4));
  prims.push({ t: 'poly', punti: [P(fine - 22, ym - 7), P(fine, ym), P(fine - 22, ym + 7)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
  prims.push({ t: 'poly', punti: [P(fine - 7, ym - 2.2), P(fine, ym), P(fine - 7, ym + 2.2)], riempi: 'base', bordo: 'base', spessore: 0.8, chiusa: true });
  prims.push(segmento(P(fine, ym + 8), P(fine, y + 14), 'rosso', 1.4, true));
  // « 12 cm »: il numero e l'unità, ciascuno con il suo nome.
  prims.push(scritta(178, 148, '12', { corpo: 30, tinta: 'blu' }));
  prims.push(scritta(230, 148, 'cm', { corpo: 30, tinta: 'verde' }));
  prims.push({ t: 'freccia', da: P(168, 170), a: P(116, 196), tinta: 'blu', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(240, 170), a: P(292, 196), tinta: 'verde', spessore: 1.6 });
  prims.push(scritta(100, 212, '', { chiave: 'fis.p1.valoreNumerico', corpo: 13, tinta: 'blu' }));
  prims.push(scritta(300, 212, '', { chiave: 'fis.p1.unitaMisura', corpo: 13, tinta: 'verde' }));
  registra('fis-p1-misura', fig(400, 232, prims, 'fis.p1.misuraDid'));
}

// Esercizio: quanto è lunga la gomma? Comincia sul 2, non sullo zero.
{
  const { x0, y, pxCm, cm, da, a } = DATI_P1.righello;
  const prims: Prim[] = [...righello(x0, y, pxCm, cm)];
  const xa = x0 + da * pxCm;
  const xb = x0 + a * pxCm;
  prims.push(rettangolo(xa, y - 30, xb - xa, 26, 'pienoRosso', 'rosso', 1.8));
  prims.push(segmento(P(xa, y - 4), P(xa, y + 14), 'rosso', 1.4, true));
  prims.push(segmento(P(xb, y - 4), P(xb, y + 14), 'rosso', 1.4, true));
  registra('es-fis-p1-righello', fig(400, 130, prims));
}

// ---------------------------------------------------------------------------
// Lezione 5: le grandezze derivate nascono dalle fondamentali
// ---------------------------------------------------------------------------
// Una frazione disegnata davvero: numeratore sopra, linea, denominatore sotto.
function frazione(x: number, y: number, num: string, den: string, tinta: Tinta = 'base', largo = 22): Prim[] {
  return [
    scritta(x, y - 12, num, { corpo: 15, tinta, corsivo: true }),
    segmento(P(x - largo / 2, y), P(x + largo / 2, y), tinta, 1.6),
    scritta(x, y + 13, den, { corpo: 15, tinta, corsivo: true }),
  ];
}
{
  const prims: Prim[] = [];
  const righe = [52, 120, 188];
  for (const y of righe) prims.push(segmento(P(10, y + 33), P(390, y + 33), 'tenue', 1));
  // area = lato · lato  →  m · m = m²
  prims.push(scritta(60, righe[0], '', { chiave: 'fis.p1.area', corpo: 12 }));
  prims.push(scritta(168, righe[0], 'A = l · l', { corpo: 15, corsivo: true }));
  prims.push(scritta(248, righe[0], 'm · m', { corpo: 14, tinta: 'blu' }));
  prims.push({ t: 'freccia', da: P(282, righe[0]), a: P(316, righe[0]), tinta: 'base', spessore: 1.6 });
  prims.push(scritta(354, righe[0], 'm²', { corpo: 16, tinta: 'rosso' }));
  // velocità = distanza / tempo  →  m / s
  prims.push(scritta(60, righe[1], '', { chiave: 'fis.p1.velocita', corpo: 12 }));
  prims.push(scritta(150, righe[1], 'v =', { corpo: 15, corsivo: true }));
  prims.push(...frazione(184, righe[1], 'd', 't'));
  prims.push(...frazione(248, righe[1], 'm', 's', 'blu'));
  prims.push({ t: 'freccia', da: P(282, righe[1]), a: P(316, righe[1]), tinta: 'base', spessore: 1.6 });
  prims.push(scritta(354, righe[1], 'm/s', { corpo: 16, tinta: 'rosso' }));
  // densità = massa / volume  →  kg / m³
  prims.push(scritta(60, righe[2], '', { chiave: 'fis.p1.densita', corpo: 12 }));
  prims.push(scritta(150, righe[2], 'ρ =', { corpo: 15, corsivo: true }));
  prims.push(...frazione(184, righe[2], 'm', 'V'));
  prims.push(...frazione(248, righe[2], 'kg', 'm³', 'blu', 30));
  prims.push({ t: 'freccia', da: P(282, righe[2]), a: P(316, righe[2]), tinta: 'base', spessore: 1.6 });
  prims.push(scritta(354, righe[2], 'kg/m³', { corpo: 16, tinta: 'rosso' }));
  registra('fis-p1-derivate', fig(400, 228, prims, 'fis.p1.derivateDid'));
}

// ===========================================================================
// Lezioni 6–10 della parte 1 (24 dicembre 2026, seconda tappa)
// ===========================================================================

// I dati delle figure 6–10, riletti dai test.
export const DATI_P1B = {
  // La storia del SI, in ordine: anno e le due righe che lo spiegano. I punti sono equidistanti:
  // la figura dice « non in scala », perché fra il 1960 e il 1983 passano solo 23 anni.
  storia: [
    [1791, 'fis.p1.s1791a', 'fis.p1.s1791b'],
    [1875, 'fis.p1.s1875a', 'fis.p1.s1875b'],
    [1960, 'fis.p1.s1960a', 'fis.p1.s1960b'],
    [1983, 'fis.p1.s1983a', 'fis.p1.s1983b'],
    [2019, 'fis.p1.s2019a', 'fis.p1.s2019b'],
  ] as [number, string, string][],
  // I due cubi del litro: 12 px per centimetro, lato 10 cm e lato 1 cm.
  litro: { pxCm: 12, grande: 10, piccolo: 1 },
  // La scala delle lunghezze, dal km al mm.
  scala: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
  // Il decimetro quadrato diviso in 100 centimetri quadrati: 15 px per centimetro.
  quadrato: { x0: 28, y0: 26, pxCm: 15, lato: 10 },
  // Le potenze di 10 della tabella, da 10³ a 10⁻³, con la chiave del numero e del prefisso.
  potenze: [
    [3, '1000', 'fis.p1.pKilo'],
    [2, '100', 'fis.p1.pEtto'],
    [1, '10', 'fis.p1.pDeca'],
    [0, '1', ''],
    [-1, 'fis.p1.n01', 'fis.p1.pDeci'],
    [-2, 'fis.p1.n001', 'fis.p1.pCenti'],
    [-3, 'fis.p1.n0001', 'fis.p1.pMilli'],
  ] as [number, string, string][],
  // Gli ordini di grandezza della lezione 10 (lunghezze in metri, esponente della potenza di 10):
  // atomo di idrogeno circa 1 · 10⁻¹⁰ m (raggio di Bohr 0,53 · 10⁻¹⁰ m), globulo rosso circa 7,5 µm,
  // granello di sabbia circa 1 mm (la sabbia va da 0,0625 a 2 mm), una persona circa 1,7 m,
  // diametro della Terra 12 742 km (NASA, raggio medio 6371 km), Terra–Sole 149 597 870 700 m (IAU 2012).
  ordini: [
    [-10, 'fis.p1.oAtomo'],
    [-5, 'fis.p1.oGlobulo'],
    [-3, 'fis.p1.oSabbia'],
    [0, 'fis.p1.oPersona'],
    [7, 'fis.p1.oTerra'],
    [11, 'fis.p1.oSole'],
  ] as [number, string][],
  // La scala verticale degli ordini: 15 punti per ogni potenza di 10, 10⁻¹⁰ in basso.
  scalaOrdini: { x: 140, yMin: 352, pxPotenza: 15, da: -10, a: 11 },
  // Il cilindro graduato dell'esercizio: da 0 a 50 mL, una tacca ogni 2 mL, acqua a 34 mL.
  cilindro: { x: 124, larghezza: 64, y0: 330, pxMl: 6, max: 50, passo: 2, acqua: 34 },
};

// Lezione 6: la storia del Sistema Internazionale, su una linea del tempo.
{
  const prims: Prim[] = [];
  const y = 110;
  prims.push({ t: 'freccia', da: P(20, y), a: P(390, y), tinta: 'base', spessore: 2 });
  DATI_P1B.storia.forEach(([anno, a, b], i) => {
    const x = 60 + i * 70;
    const sopra = i % 2 === 0;
    prims.push(segmento(P(x, y - 6), P(x, y + 6), 'base', 2));
    prims.push({ t: 'cerchio', c: P(x, y), r: 6, riempi: i === 4 ? 'rosso' : 'blu', bordo: 'base', spessore: 1.2 });
    if (sopra) {
      prims.push(scritta(x, y - 22, String(anno), { corpo: 14, tinta: 'blu' }));
      prims.push(scritta(x, y - 62, '', { chiave: a, corpo: 11, peso: 'normale' }));
      prims.push(scritta(x, y - 47, '', { chiave: b, corpo: 11, peso: 'normale' }));
    } else {
      prims.push(scritta(x, y + 22, String(anno), { corpo: 14, tinta: 'blu' }));
      prims.push(scritta(x, y + 47, '', { chiave: a, corpo: 11, peso: 'normale' }));
      prims.push(scritta(x, y + 62, '', { chiave: b, corpo: 11, peso: 'normale' }));
    }
  });
  prims.push(scritta(390, 204, '', { chiave: 'fis.p1.nonInScala', corpo: 10, peso: 'normale', corsivo: true, ancora: 'fine', tinta: 'tenue' }));
  registra('fis-p1-storia-si', fig(400, 214, prims, 'fis.p1.storiaDid'));
}

// Un cubo in prospettiva cavaliera: faccia davanti quadrata, profondità a 45° dimezzata.
function cubo(x: number, y: number, lato: number, riempi: Tinta, bordo: Tinta): Prim[] {
  const f = lato * 0.5 * Math.SQRT1_2;
  const d = (p: Punto): Punto => P(d1(p.x + f), d1(p.y - f));
  const A = P(x, y + lato), B = P(x + lato, y + lato), C = P(x + lato, y), D = P(x, y);
  return [
    { t: 'poly', punti: [D, C, d(C), d(D)], riempi: 'pienoVerde', bordo, spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [B, C, d(C), d(B)], riempi: 'pienoOcra', bordo, spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [A, B, C, D], riempi, bordo, spessore: 1.8, chiusa: true },
  ];
}

// Lezione 7: un litro è un decimetro cubo, un millilitro è un centimetro cubo.
{
  const { pxCm, grande, piccolo } = DATI_P1B.litro;
  const prims: Prim[] = [];
  const L = grande * pxCm;
  const l = piccolo * pxCm;
  prims.push(...cubo(30, 60, L, 'pieno', 'blu'));
  prims.push(segmento(P(30, 60 + L + 12), P(30 + L, 60 + L + 12), 'base', 1.2));
  prims.push(segmento(P(30, 60 + L + 7), P(30, 60 + L + 17), 'base', 1.2));
  prims.push(segmento(P(30 + L, 60 + L + 7), P(30 + L, 60 + L + 17), 'base', 1.2));
  prims.push(scritta(30 + L / 2, 60 + L + 26, '10 cm = 1 dm', { corpo: 12, peso: 'normale' }));
  prims.push(scritta(290, 96, '1 dm³ = 1 L', { corpo: 16, tinta: 'blu' }));
  prims.push(...cubo(232, 162, l, 'pienoVerde', 'verde'));
  prims.push(scritta(312, 168, '1 cm³ = 1 mL', { corpo: 14, tinta: 'verde' }));
  registra('fis-p1-litro', fig(400, 236, prims, 'fis.p1.litroDid'));
}

// Lezione 8: le unità di lunghezza in fila, dal km al mm: verso destra × 10 a ogni passo, verso sinistra : 10.
{
  const prims: Prim[] = [];
  const passo = 54;
  const x0 = 38;
  const y = 112;
  DATI_P1B.scala.forEach((s, i) => {
    const x = x0 + passo * i;
    const base = s === 'm';
    prims.push(rettangolo(x - 22, y - 16, 44, 32, base ? 'pieno' : 'sfondo', base ? 'blu' : 'base', base ? 2.2 : 1.4));
    prims.push(scritta(x, y, s, { corpo: 15, tinta: base ? 'blu' : 'base' }));
  });
  const ultimo = x0 + passo * (DATI_P1B.scala.length - 1);
  // Sopra: verso le unità più piccole si moltiplica per 10 a ogni passo.
  prims.push({ t: 'freccia', da: P(x0 - 16, 70), a: P(ultimo + 16, 70), tinta: 'verde', spessore: 2.2 });
  prims.push(scritta(200, 46, '', { chiave: 'fis.p1.perDieci', corpo: 13, tinta: 'verde' }));
  // Sotto: verso le unità più grandi si divide per 10 a ogni passo.
  prims.push({ t: 'freccia', da: P(ultimo + 16, 154), a: P(x0 - 16, 154), tinta: 'rosso', spessore: 2.2 });
  prims.push(scritta(200, 178, '', { chiave: 'fis.p1.divisoDieci', corpo: 13, tinta: 'rosso' }));
  registra('fis-p1-scala', fig(400, 200, prims, 'fis.p1.scalaDid'));
}

// Lezione 9: un decimetro quadrato contiene 10 · 10 = 100 centimetri quadrati.
{
  const { x0, y0, pxCm, lato } = DATI_P1B.quadrato;
  const prims: Prim[] = [];
  const L = pxCm * lato;
  prims.push(rettangolo(x0, y0, L, L, 'pieno', 'blu', 2.2));
  // Un quadretto di 1 cm² colorato, in alto a destra.
  prims.push(rettangolo(x0 + L - pxCm, y0, pxCm, pxCm, 'pienoVerde', 'verde', 1.2));
  let d = '';
  for (let k = 1; k < lato; k++) {
    const t = d1(k * pxCm);
    d += `M${d1(x0 + t)} ${y0}V${d1(y0 + L)}M${x0} ${d1(y0 + t)}H${d1(x0 + L)}`;
  }
  prims.push({ t: 'path', d, bordo: 'tenue', spessore: 1 });
  prims.push(segmento(P(x0, y0 + L + 12), P(x0 + L, y0 + L + 12), 'base', 1.2));
  prims.push(segmento(P(x0, y0 + L + 7), P(x0, y0 + L + 17), 'base', 1.2));
  prims.push(segmento(P(x0 + L, y0 + L + 7), P(x0 + L, y0 + L + 17), 'base', 1.2));
  prims.push(scritta(x0 + L / 2, y0 + L + 26, '1 dm = 10 cm', { corpo: 12, peso: 'normale' }));
  prims.push({ t: 'freccia', da: P(236, y0 + pxCm / 2), a: P(x0 + L + 5, y0 + pxCm / 2), tinta: 'verde', spessore: 1.4 });
  prims.push(scritta(262, y0 + pxCm / 2, '1 cm²', { corpo: 13, tinta: 'verde' }));
  prims.push(scritta(290, 90, '1 dm² =', { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(290, 116, '10 · 10 cm² =', { corpo: 15, tinta: 'base' }));
  prims.push(scritta(290, 142, '100 cm²', { corpo: 17, tinta: 'rosso' }));
  registra('fis-p1-quadrato', fig(400, 214, prims, 'fis.p1.quadratoDid'));
}

// Lezione 10: le potenze di 10, il numero che scrivono e il prefisso che le dice.
{
  const prims: Prim[] = [];
  const colonne = [70, 200, 320];
  const y0 = 30;
  const alt = 28;
  prims.push(rettangolo(14, y0 - 14, 372, 28, 'pieno', 'tenue', 1));
  prims.push(scritta(colonne[0], y0, '', { chiave: 'fis.p1.cPotenza', corpo: 12 }));
  prims.push(scritta(colonne[1], y0, '', { chiave: 'fis.p1.cNumero', corpo: 12 }));
  prims.push(scritta(colonne[2], y0, '', { chiave: 'fis.p1.cPrefisso', corpo: 12 }));
  DATI_P1B.potenze.forEach(([e, numero, prefisso], i) => {
    const y = y0 + alt * (i + 1);
    if (e === 0) prims.push(rettangolo(14, y - 14, 372, 28, 'pienoVerde', 'pienoVerde', 0.5));
    // « 10 » e, a destra in alto, l'esponente più piccolo (il segno meno è quello vero, −).
    const tinta: Tinta = e >= 0 ? 'blu' : 'rosso';
    prims.push(scritta(colonne[0] - 6, y + 2, '10', { corpo: 15, tinta }));
    prims.push(scritta(colonne[0] + 3, y - 6, String(e).replace('-', '−'), { corpo: 11, tinta, ancora: 'inizio' }));
    prims.push(scritta(colonne[1], y, numero.startsWith('fis.') ? '' : numero, { chiave: numero.startsWith('fis.') ? numero : undefined, corpo: 14, peso: 'normale' }));
    if (prefisso) prims.push(scritta(colonne[2], y, '', { chiave: prefisso, corpo: 13, peso: 'normale' }));
    else prims.push(scritta(colonne[2], y, '—', { corpo: 13, peso: 'normale' }));
  });
  prims.push(segmento(P(14, y0 + alt * 7 + 14), P(386, y0 + alt * 7 + 14), 'tenue', 1));
  registra('fis-p1-potenze', fig(400, 254, prims, 'fis.p1.potenzeDid'));
}

// Esercizio della lezione 7: quanti millilitri d'acqua ci sono nel cilindro graduato?
{
  const { x, larghezza, y0, pxMl, max, passo, acqua } = DATI_P1B.cilindro;
  const prims: Prim[] = [];
  const cima = y0 - max * pxMl;
  // L'acqua, fino al livello giusto (il fondo del menisco).
  const ya = y0 - acqua * pxMl;
  prims.push({ t: 'path', d: `M${x} ${ya - 4}Q${x + larghezza / 2} ${ya + 4} ${x + larghezza} ${ya - 4}V${y0}H${x}Z`, riempi: 'pieno', bordo: 'celeste', spessore: 1.4 });
  // Il cilindro: due lati, il fondo e il piede.
  prims.push(segmento(P(x, cima - 10), P(x, y0), 'base', 2));
  prims.push(segmento(P(x + larghezza, cima - 10), P(x + larghezza, y0), 'base', 2));
  prims.push(segmento(P(x - 16, y0 + 2), P(x + larghezza + 16, y0 + 2), 'base', 3));
  let d = '';
  for (let ml = passo; ml <= max; ml += passo) {
    const yy = d1(y0 - ml * pxMl);
    d += `M${x} ${yy}H${d1(x + (ml % 10 === 0 ? 18 : 9))}`;
  }
  prims.push({ t: 'path', d, bordo: 'base', spessore: 1 });
  for (let ml = 10; ml <= max; ml += 10) prims.push(scritta(x - 12, y0 - ml * pxMl, String(ml), { corpo: 14, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(x + larghezza + 30, cima, 'mL', { corpo: 15 }));
  registra('es-fis-p1-cilindro', fig(300, 356, prims));
}

// Lezione 10: dall'atomo alla distanza Terra–Sole, ogni tacca è una potenza di 10.
{
  const { x, yMin, pxPotenza, da, a } = DATI_P1B.scalaOrdini;
  const y = (e: number): number => yMin - (e - da) * pxPotenza;
  const prims: Prim[] = [];
  prims.push({ t: 'freccia', da: P(x, yMin + 14), a: P(x, y(a) - 18), tinta: 'base', spessore: 2 });
  let d = '';
  for (let e = da; e <= a; e++) d += `M${x - 5} ${y(e)}H${x + 5}`;
  prims.push({ t: 'path', d, bordo: 'base', spessore: 1.4 });
  prims.push(scritta(x, y(a) - 30, '', { chiave: 'fis.p1.lunghezzaM', corpo: 12, tinta: 'blu' }));
  for (const [e, chiave] of DATI_P1B.ordini) {
    const tinta: Tinta = e < 0 ? 'rosso' : 'blu';
    prims.push(puntino(P(x, y(e)), tinta, 4.5));
    // « 10 » e l'esponente, a sinistra dell'asse.
    prims.push(scritta(x - 46, y(e) + 2, '10', { corpo: 14, tinta }));
    prims.push(scritta(x - 37, y(e) - 5, String(e).replace('-', '−'), { corpo: 10, tinta, ancora: 'inizio' }));
    prims.push(scritta(x + 18, y(e), '', { chiave, corpo: 12, peso: 'normale', ancora: 'inizio' }));
  }
  prims.push(scritta(390, 384, '', { chiave: 'fis.p1.ognaTacca', corpo: 11, peso: 'normale', corsivo: true, ancora: 'fine', tinta: 'tenue' }));
  registra('fis-p1-ordini', fig(400, 396, prims, 'fis.p1.ordiniDid'));
}

// ===========================================================================
// Lezioni 11–15 della parte 1 (24 dicembre 2026, terza tappa)
// ===========================================================================
export const DATI_P1C = {
  // 340 000 = 3,4 · 10⁵: la virgola, che sta in fondo al numero, salta di 5 posti verso sinistra.
  notazione: { cifre: '340000', x0: 120, passo: 34, y: 84, salti: 5 },
  // Il righello della lezione sugli strumenti: portata 20 cm, sensibilità 1 mm.
  portata: { x0: 30, y: 104, pxCm: 17, cm: 20, zoomCm: 15 },
  // Il termometro dell'esercizio: da 0 °C a 50 °C, una tacca per grado, il liquido a 23 °C.
  termometro: { x: 120, y0: 300, pxGrado: 5, max: 50, valore: 23 },
  // Cinque misure dello stesso tempo, in secondi: media 2,4 s, errore assoluto (2,6 − 2,2) : 2 = 0,2 s.
  misure: [2.3, 2.5, 2.4, 2.6, 2.2],
  asse: { x0: 40, y: 112, da: 2.0, a: 2.8, pxDecimo: 40 },
  // I quattro bersagli: centro, scostamento della media dal centro e dispersione dei colpi.
  bersagli: [
    { c: P(100, 74), chiave: 'fis.p1.tPA', media: P(0, 0), raggio: 8 },
    { c: P(300, 74), chiave: 'fis.p1.tPnA', media: P(20, -14), raggio: 8 },
    { c: P(100, 214), chiave: 'fis.p1.tAnP', media: P(0, 0), raggio: 26 },
    { c: P(300, 214), chiave: 'fis.p1.tNN', media: P(16, 14), raggio: 22 },
  ],
};

// Lezione 11: 340 000 = 3,4 · 10⁵.
{
  const { cifre, x0, passo, y, salti } = DATI_P1C.notazione;
  const prims: Prim[] = [];
  [...cifre].forEach((c, i) => prims.push(scritta(x0 + passo * i, y, c, { corpo: 28, tinta: i < 2 ? 'blu' : 'base' })));
  // I posti della virgola: fra una cifra e l'altra, e in fondo al numero.
  const posto = (k: number): number => x0 + passo * k - passo / 2;
  const fine = cifre.length;
  prims.push(puntino(P(posto(fine), y + 12), 'rosso', 3));
  let d = '';
  for (let k = fine; k > fine - salti; k--) d += `M${posto(k)} ${y - 20}Q${posto(k) - passo / 2} ${y - 38} ${posto(k - 1)} ${y - 20}`;
  prims.push({ t: 'path', d, bordo: 'rosso', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(posto(fine), 34), a: P(posto(fine - salti), 34), tinta: 'rosso', spessore: 1.8 });
  prims.push(scritta((posto(fine) + posto(fine - salti)) / 2, 14, '', { chiave: 'fis.p1.salti5', corpo: 12, tinta: 'rosso' }));
  // Il segno dei decimali della lingua: virgola in italiano e francese, punto in tedesco e inglese.
  prims.push(scritta(posto(fine - salti), y + 4, '', { chiave: 'fis.p1.virgola', corpo: 28, tinta: 'rosso' }));
  // Sotto: 3,4 · 10⁵, con i nomi delle due parti.
  const yr = 156;
  prims.push(scritta(140, yr, '', { chiave: 'fis.p1.n34', corpo: 28, tinta: 'blu' }));
  prims.push(scritta(190, yr, '·', { corpo: 28 }));
  prims.push(scritta(232, yr + 2, '10', { corpo: 28 }));
  prims.push(scritta(252, yr - 12, String(salti), { corpo: 17, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(segmento(P(140, yr + 20), P(118, 196), 'tenue', 1.2));
  prims.push(segmento(P(240, yr + 20), P(290, 196), 'tenue', 1.2));
  prims.push(scritta(114, 208, '', { chiave: 'fis.p1.fra1e10', corpo: 12, tinta: 'blu' }));
  prims.push(scritta(300, 208, '', { chiave: 'fis.p1.potenza10', corpo: 12 }));
  registra('fis-p1-notazione', fig(400, 224, prims, 'fis.p1.notazioneDid'));
}

// Lezione 12: com'è fatta una formula, v = d : t, e come si controllano le unità.
{
  const prims: Prim[] = [];
  const y = 80;
  prims.push(scritta(110, y, 'v', { corpo: 34, tinta: 'blu', corsivo: true }));
  prims.push(scritta(150, y, '=', { corpo: 30 }));
  prims.push(scritta(200, y - 22, 'd', { corpo: 30, tinta: 'verde', corsivo: true }));
  prims.push(segmento(P(180, y), P(220, y), 'base', 2.2));
  prims.push(scritta(200, y + 24, 't', { corpo: 30, tinta: 'rosso', corsivo: true }));
  // I nomi delle tre lettere.
  prims.push(scritta(110, y + 44, '', { chiave: 'fis.p1.velocita', corpo: 12, tinta: 'blu' }));
  prims.push({ t: 'freccia', da: P(262, y - 22), a: P(218, y - 22), tinta: 'verde', spessore: 1.4 });
  prims.push(scritta(268, y - 22, '', { chiave: 'fis.p1.distanza', corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  prims.push({ t: 'freccia', da: P(262, y + 24), a: P(218, y + 24), tinta: 'rosso', spessore: 1.4 });
  prims.push(scritta(268, y + 24, '', { chiave: 'fis.p1.tempo', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(segmento(P(20, 152), P(380, 152), 'tenue', 1, true));
  // Le unità seguono la stessa formula: m/s = m : s.
  const yu = 200;
  prims.push(scritta(110, yu, 'm/s', { corpo: 22, tinta: 'blu' }));
  prims.push(scritta(150, yu, '=', { corpo: 22 }));
  prims.push(scritta(200, yu - 16, 'm', { corpo: 22, tinta: 'verde' }));
  prims.push(segmento(P(184, yu), P(216, yu), 'base', 1.8));
  prims.push(scritta(200, yu + 17, 's', { corpo: 22, tinta: 'rosso' }));
  prims.push(scritta(200, yu + 46, '', { chiave: 'fis.p1.unitaCalcolo', corpo: 12 }));
  registra('fis-p1-formula', fig(400, 262, prims, 'fis.p1.formulaDid'));
}

// Lezione 13: il triangolo di d = v · t e le tre formule che se ne leggono.
{
  const prims: Prim[] = [];
  const A = P(110, 24), B = P(20, 196), C = P(200, 196);
  prims.push({ t: 'poly', punti: [A, B, C], riempi: 'pieno', bordo: 'blu', spessore: 2.2, chiusa: true });
  prims.push(segmento(P(56, 128), P(164, 128), 'blu', 2));
  prims.push(segmento(P(110, 128), P(110, 196), 'blu', 2));
  prims.push(scritta(110, 88, 'd', { corpo: 30, tinta: 'verde', corsivo: true }));
  prims.push(scritta(78, 166, 'v', { corpo: 30, tinta: 'blu', corsivo: true }));
  prims.push(scritta(142, 166, 't', { corpo: 30, tinta: 'rosso', corsivo: true }));
  // A destra le tre formule: le frazioni sono disegnate impilate.
  prims.push(scritta(268, 50, 'd = v · t', { corpo: 18, corsivo: true }));
  prims.push(scritta(258, 112, 'v =', { corpo: 18, corsivo: true }));
  prims.push(...frazione(300, 112, 'd', 't'));
  prims.push(scritta(258, 180, 't =', { corpo: 18, corsivo: true }));
  prims.push(...frazione(300, 180, 'd', 'v'));
  prims.push(scritta(200, 226, '', { chiave: 'fis.p1.copri', corpo: 12, peso: 'normale', corsivo: true }));
  registra('fis-p1-triangolo', fig(400, 240, prims, 'fis.p1.triangoloDid'));
}

// Lezione 13: la bilancia in equilibrio di x + 3 = 7. I piatti stanno sopra il giogo, sorretti da due aste.
export const BILANCIA = { giogo: 150, piatti: 130, centri: [90, 310], lato: 16 };
{
  const { giogo, piatti, centri, lato } = BILANCIA;
  const prims: Prim[] = [];
  const fulcro = P(200, giogo);
  prims.push({ t: 'poly', punti: [fulcro, P(174, 204), P(226, 204)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  prims.push(segmento(P(centri[0], giogo), P(centri[1], giogo), 'base', 3));
  prims.push({ t: 'cerchio', c: fulcro, r: 4, riempi: 'base', bordo: 'base', spessore: 1 });
  for (const cx of centri) {
    prims.push(segmento(P(cx, piatti), P(cx, giogo), 'base', 2.4));
    prims.push(segmento(P(cx - 60, piatti), P(cx + 60, piatti), 'base', 3));
  }
  // A sinistra la scatola x e 3 pesetti da 1; a destra 7 pesetti da 1, su due file.
  const pesetto = (x: number, yb: number): Prim[] => [rettangolo(x - lato / 2, yb - lato, lato, lato, 'pienoVerde', 'verde', 1.2), scritta(x, yb - lato / 2, '1', { corpo: 10, peso: 'normale' })];
  const base = piatti - 2;
  prims.push(rettangolo(46, base - 32, 32, 32, 'pieno', 'blu', 1.6));
  prims.push(scritta(62, base - 16, 'x', { corpo: 16, tinta: 'blu', corsivo: true }));
  for (const x of [94, 114, 134]) prims.push(...pesetto(x, base));
  for (let i = 0; i < 4; i++) prims.push(...pesetto(280 + i * 20, base));
  for (let i = 0; i < 3; i++) prims.push(...pesetto(290 + i * 20, base - lato - 2));
  prims.push(scritta(centri[0], 70, 'x + 3', { corpo: 18, tinta: 'blu', corsivo: true }));
  prims.push(scritta(200, 70, '=', { corpo: 18 }));
  prims.push(scritta(centri[1], 70, '7', { corpo: 18 }));
  prims.push(scritta(200, 18, '', { chiave: 'fis.p1.togliTre', corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(200, 42, 'x = 7 − 3 = 4', { corpo: 16, tinta: 'rosso', corsivo: true }));
  registra('fis-p1-bilancia', fig(400, 214, prims, 'fis.p1.bilanciaDid'));
}

// Lezione 14: portata e sensibilità di un righello.
{
  const { x0, y, pxCm, cm, zoomCm } = DATI_P1C.portata;
  const prims: Prim[] = [...righello(x0, y, pxCm, cm)];
  // La portata: una quota sopra il righello, da 0 a 20 cm.
  const xf = x0 + cm * pxCm;
  prims.push(segmento(P(x0, 80), P(xf, 80), 'blu', 1.6));
  prims.push(segmento(P(x0, 73), P(x0, 87), 'blu', 1.6));
  prims.push(segmento(P(xf, 73), P(xf, 87), 'blu', 1.6));
  prims.push(scritta((x0 + xf) / 2, 62, '', { chiave: 'fis.p1.portata20', corpo: 13, tinta: 'blu' }));
  // La sensibilità: una lente che ingrandisce due millimetri vicino al 15.
  const zx = x0 + zoomCm * pxCm;
  const L = P(300, 222);
  prims.push(segmento(P(zx, y + 40), P(L.x - 10, L.y - 38), 'tenue', 1.2, true));
  prims.push({ t: 'cerchio', c: L, r: 40, riempi: 'sfondo', bordo: 'rosso', spessore: 2 });
  let d = '';
  for (const dx of [-24, 0, 24]) d += `M${L.x + dx} ${L.y - 24}V${L.y - (dx === 0 ? 4 : 10)}`;
  prims.push({ t: 'path', d, bordo: 'base', spessore: 1.6 });
  prims.push(segmento(P(L.x, L.y + 8), P(L.x + 24, L.y + 8), 'rosso', 1.6));
  prims.push(segmento(P(L.x, L.y + 3), P(L.x, L.y + 13), 'rosso', 1.4));
  prims.push(segmento(P(L.x + 24, L.y + 3), P(L.x + 24, L.y + 13), 'rosso', 1.4));
  prims.push(scritta(L.x + 12, L.y + 24, '1 mm', { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(150, 222, '', { chiave: 'fis.p1.sensib1mm', corpo: 13, tinta: 'rosso' }));
  registra('fis-p1-portata', fig(400, 272, prims, 'fis.p1.portataDid'));
}

// Esercizio della lezione 14: che temperatura segna il termometro?
{
  const { x, y0, pxGrado, max, valore } = DATI_P1C.termometro;
  const prims: Prim[] = [];
  const cima = y0 - max * pxGrado;
  prims.push(rettangolo(x - 9, cima - 14, 18, y0 - cima + 14, 'sfondo', 'base', 1.8));
  prims.push({ t: 'cerchio', c: P(x, y0 + 16), r: 16, riempi: 'rosso', bordo: 'base', spessore: 1.8 });
  prims.push(rettangolo(x - 4, y0 - valore * pxGrado, 8, valore * pxGrado + 4, 'rosso', 'rosso', 0.5));
  let d = '';
  for (let g = 0; g <= max; g++) {
    const yy = y0 - g * pxGrado;
    d += `M${x + 9} ${yy}H${x + 9 + (g % 10 === 0 ? 18 : g % 5 === 0 ? 12 : 6)}`;
  }
  prims.push({ t: 'path', d, bordo: 'base', spessore: 1 });
  for (let g = 0; g <= max; g += 10) prims.push(scritta(x + 46, y0 - g * pxGrado, String(g), { corpo: 13, peso: 'normale' }));
  prims.push(scritta(x + 46, cima - 26, '°C', { corpo: 14 }));
  registra('es-fis-p1-termometro', fig(280, 340, prims));
}

// Lezione 15: precisione e accuratezza, quattro bersagli.
{
  const prims: Prim[] = [];
  for (const { c, chiave, media, raggio } of DATI_P1C.bersagli) {
    for (const [r, f] of [[44, 'sfondo'], [30, 'pieno'], [16, 'sfondo']] as [number, Tinta][]) prims.push({ t: 'cerchio', c, r, riempi: f, bordo: 'tenue', spessore: 1.4 });
    prims.push({ t: 'cerchio', c, r: 4, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
    // Cinque colpi attorno alla loro media, a distanza « raggio » (uno proprio sulla media).
    const m = P(c.x + media.x, c.y + media.y);
    const colpi = [P(0, 0), P(raggio, 0), P(-raggio, 0), P(0, raggio), P(0, -raggio)];
    for (const k of colpi) prims.push(puntino(P(m.x + k.x, m.y + k.y), 'blu', 3));
    prims.push(scritta(c.x, c.y + 58, '', { chiave, corpo: 12 }));
  }
  registra('fis-p1-bersagli', fig(400, 290, prims, 'fis.p1.bersagliDid'));
}

// Lezione 15: cinque misure su una retta, la media e l'errore assoluto.
{
  const { x0, y, da, a, pxDecimo } = DATI_P1C.asse;
  const misure = DATI_P1C.misure;
  const X = (v: number): number => d1(x0 + ((v - da) * 10) * pxDecimo);
  const prims: Prim[] = [];
  prims.push({ t: 'freccia', da: P(x0 - 16, y), a: P(X(a) + 22, y), tinta: 'base', spessore: 1.8 });
  let d = '';
  for (let k = 0; k <= Math.round((a - da) * 10); k++) d += `M${x0 + k * pxDecimo} ${y - 5}V${y + 5}`;
  prims.push({ t: 'path', d, bordo: 'base', spessore: 1.4 });
  for (const [v, chiave] of [[2.0, 'fis.p1.d20'], [2.2, 'fis.p1.d22'], [2.4, 'fis.p1.d24'], [2.6, 'fis.p1.d26'], [2.8, 'fis.p1.d28']] as [number, string][]) prims.push(scritta(X(v), y + 18, '', { chiave, corpo: 12, peso: 'normale' }));
  prims.push(scritta(X(a) + 22, y + 18, 's', { corpo: 12, ancora: 'mezzo' }));
  for (const v of misure) prims.push(puntino(P(X(v), y - 16), 'blu', 5));
  // La media, in rosso, tratteggiata.
  const media = misure.reduce((s, v) => s + v, 0) / misure.length;
  prims.push(segmento(P(X(media), y - 46), P(X(media), y + 6), 'rosso', 1.6, true));
  prims.push(scritta(X(media), y - 56, '', { chiave: 'fis.p1.valoreMedio', corpo: 12, tinta: 'rosso' }));
  // Sotto: la dispersione (massimo − minimo) e la sua metà.
  const lo = Math.min(...misure), hi = Math.max(...misure);
  const yq = y + 46;
  prims.push(segmento(P(X(lo), yq), P(X(hi), yq), 'verde', 1.6));
  prims.push(segmento(P(X(lo), yq - 6), P(X(lo), yq + 6), 'verde', 1.6));
  prims.push(segmento(P(X(hi), yq - 6), P(X(hi), yq + 6), 'verde', 1.6));
  prims.push(scritta(X(media), yq + 18, '', { chiave: 'fis.p1.dispMaxMin', corpo: 12, tinta: 'verde' }));
  prims.push(scritta(200, yq + 46, '', { chiave: 'fis.p1.errAss', corpo: 12 }));
  prims.push(scritta(200, yq + 72, '', { chiave: 'fis.p1.risultatoT', corpo: 16, tinta: 'blu' }));
  registra('fis-p1-dispersione', fig(400, 250, prims, 'fis.p1.dispersioneDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 16–20: cifre significative, proporzionalità, tabelle e grafici,
// leggere un grafico, il metodo scientifico.
// I grafici usano lo stesso piano dei grafici di matematica (piano.ts), senza
// reticolo quando dentro ci sono scritte (le righe del reticolo le taglierebbero)
// e con numeri interi sugli assi (i numeri del piano non seguono la lingua).
// ---------------------------------------------------------------------------

// Le cifre significative di un numero scritto con la virgola: contano tutte
// le cifre tranne gli zeri che stanno davanti alla prima cifra diversa da zero.
// (Con la virgola gli zeri in fondo contano: dicono che lo strumento li ha misurati.)
export function cifreSignificative(numero: string): boolean[] {
  const out: boolean[] = [];
  let iniziato = false;
  for (const c of numero) {
    if (!/\d/.test(c)) continue;
    if (c !== '0') iniziato = true;
    out.push(iniziato);
  }
  return out;
}

export const DATI_P1D = {
  // Tre misure scritte con la virgola: le cifre, l'unità e quante sono significative.
  cifre: [
    { numero: '12,7', unita: 'cm' },
    { numero: '1,005', unita: 'kg' },
    { numero: '0,0450', unita: 'm' },
  ],
  // La molla: allungamento (cm) per forza (N), Δl = 2 · F.
  molla: { k: 2, forze: [1, 2, 3, 4, 5] },
  // Il viaggio di 12 km: t = 12 : v.
  viaggio: { d: 12, velocita: [2, 3, 4, 6, 12] },
  // L'acqua scaldata: T = 20 + 10 · t, con il punto evidenziato a t = 3.
  acqua: { t0: 20, aumento: 10, minuti: [0, 1, 2, 3, 4, 5], evidenziato: 3 },
  // La passeggiata: (minuti, km).
  moto: [[0, 0], [10, 1], [15, 1], [25, 3]] as [number, number][],
  // Il tè che si raffredda: (minuti, °C).
  te: [[0, 80], [5, 60], [10, 45], [15, 35], [20, 30], [30, 25]] as [number, number][],
  // I tre pendoli: lunghezza in cm, massa in g; 2 px per cm.
  pendoli: [{ x: 80, l: 25, m: 50 }, { x: 190, l: 25, m: 100 }, { x: 310, l: 100, m: 50 }],
  pxCmPendolo: 2,
  g: 9.81,
};

// Il periodo di un pendolo semplice per piccole oscillazioni: T = 2π · √(l : g).
export const periodoPendolo = (lMetri: number, g = DATI_P1D.g): number => 2 * Math.PI * Math.sqrt(lMetri / g);

// Lezione 16: le cifre significative di tre misure.
{
  const prims: Prim[] = [];
  // Una cifra occupa 20 punti, il segno dei decimali altri 10.
  const passo = 20;
  const x0 = 64;
  const righe = [58, 116, 174];
  prims.push(scritta(396, 22, '', { chiave: 'fis.p1.cifreSign', corpo: 11, ancora: 'fine' }));
  DATI_P1D.cifre.forEach((c, i) => {
    const y = righe[i];
    const sig = cifreSignificative(c.numero);
    let k = 0;
    let primo = -1;
    let ultimo = -1;
    let x = x0;
    [...c.numero].forEach((ch) => {
      if (ch === ',') {
        // Il segno dei decimali della lingua: virgola in italiano e francese, punto in tedesco e inglese.
        prims.push(scritta(x - 5, y, '', { chiave: 'fis.p1.virgola', corpo: 26 }));
        x += 10;
        return;
      }
      const conta = sig[k++];
      if (conta && primo < 0) primo = x;
      if (conta) ultimo = x;
      prims.push(scritta(x, y, ch, { corpo: 26, tinta: conta ? 'verde' : 'tenue' }));
      x += passo;
    });
    // Le cifre che contano hanno anche la riga verde sotto: non solo il colore.
    prims.push(segmento(P(primo - 8, y + 18), P(ultimo + 8, y + 18), 'verde', 2.4));
    prims.push(scritta(x + 2, y, c.unita, { corpo: 18, ancora: 'inizio', peso: 'normale' }));
    prims.push({ t: 'cerchio', c: P(345, y), r: 16, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 });
    prims.push(scritta(345, y, String(sig.filter(Boolean).length), { corpo: 16, tinta: 'verde' }));
  });
  // La legenda.
  prims.push(scritta(70, 218, '7', { corpo: 16, tinta: 'verde' }));
  prims.push(segmento(P(62, 230), P(78, 230), 'verde', 2.4));
  prims.push(scritta(94, 218, '', { chiave: 'fis.p1.contano', corpo: 12, ancora: 'inizio', tinta: 'verde' }));
  prims.push(scritta(250, 218, '0', { corpo: 16, tinta: 'tenue' }));
  prims.push(scritta(266, 218, '', { chiave: 'fis.p1.nonContano', corpo: 12, ancora: 'inizio', tinta: 'tenue' }));
  registra('fis-p1-cifre', fig(400, 244, prims, 'fis.p1.cifreDid'));
}

// Una tabella a due colonne: intestazioni (simboli con l'unità) e righe di numeri interi.
function tabella(x: number, y: number, larghe: [number, number], alta: number, testa: [string, string], righe: [number, number][], evidenzia?: number): Prim[] {
  const out: Prim[] = [];
  const w = larghe[0] + larghe[1];
  const n = righe.length + 1;
  out.push(rettangolo(x, y, w, alta, 'pieno', 'blu', 1.4));
  righe.forEach((r, i) => {
    const yy = y + alta * (i + 1);
    out.push(rettangolo(x, yy, w, alta, i === evidenzia ? 'pienoRosso' : 'sfondo', i === evidenzia ? 'rosso' : 'tenue', i === evidenzia ? 1.6 : 1));
    out.push(scritta(x + larghe[0] / 2, yy + alta / 2, String(r[0]), { corpo: 12, peso: 'normale', tinta: i === evidenzia ? 'rosso' : undefined }));
    out.push(scritta(x + larghe[0] + larghe[1] / 2, yy + alta / 2, String(r[1]), { corpo: 12, peso: 'normale', tinta: i === evidenzia ? 'rosso' : undefined }));
  });
  out.push(segmento(P(x + larghe[0], y), P(x + larghe[0], y + alta * n), 'tenue', 1));
  out.push(scritta(x + larghe[0] / 2, y + alta / 2, testa[0], { corpo: 12, tinta: 'blu' }));
  out.push(scritta(x + larghe[0] + larghe[1] / 2, y + alta / 2, testa[1], { corpo: 12, tinta: 'blu' }));
  return out;
}

// Lezione 17: proporzionalità diretta, la molla (Δl = 2 · F).
{
  const { k, forze } = DATI_P1D.molla;
  const g = piano(262, 262, { xmin: 0, xmax: 5, ymin: 0, ymax: 10, passoX: 1, passoY: 2, nomeX: 'F (N)', nomeY: 'Δl (cm)', griglia: false, margine: { sx: 66, dx: 56 } });
  g.retta(k, 0, { tinta: 'blu', spessore: 2 });
  for (const f of forze) g.punto(f, k * f, { tinta: 'blu' });
  const prims: Prim[] = [...g.prims];
  prims.push(...tabella(276, 34, [56, 64], 24, ['F (N)', 'Δl (cm)'], forze.map((f) => [f, k * f])));
  prims.push(scritta(336, 196, 'Δl : F = ' + k, { corpo: 14, tinta: 'blu', corsivo: true }));
  prims.push(scritta(200, 284, '', { chiave: 'fis.p1.propDiretta', corpo: 13 }));
  registra('fis-p1-grafico-diretta', fig(400, 298, prims, 'fis.p1.direttaDid'));
}

// Lezione 17: proporzionalità inversa, il viaggio di 12 km (t = 12 : v).
{
  const { d, velocita } = DATI_P1D.viaggio;
  const g = piano(262, 262, { xmin: 0, xmax: 12, ymin: 0, ymax: 6, passoX: 2, passoY: 1, nomeX: 'v (km/h)', nomeY: 't (h)', griglia: false, margine: { sx: 50, dx: 78 } });
  g.curva((v) => d / v, { da: 2, a: 12, tinta: 'rosso', spessore: 2 });
  for (const v of velocita) g.punto(v, d / v, { tinta: 'rosso' });
  const prims: Prim[] = [...g.prims];
  prims.push(...tabella(276, 34, [60, 60], 24, ['v (km/h)', 't (h)'], velocita.map((v) => [v, d / v])));
  prims.push(scritta(336, 196, 'v · t = ' + d, { corpo: 14, tinta: 'rosso', corsivo: true }));
  prims.push(scritta(200, 284, '', { chiave: 'fis.p1.propInversa', corpo: 13 }));
  registra('fis-p1-grafico-inversa', fig(400, 298, prims, 'fis.p1.inversaDid'));
}

// Lezione 18: dalla tabella al grafico, l'acqua che si scalda (T = 20 + 10 · t).
{
  const { t0, aumento, minuti, evidenziato } = DATI_P1D.acqua;
  const T = (t: number): number => t0 + aumento * t;
  const g = piano(262, 280, { xmin: 0, xmax: 5, ymin: 0, ymax: 80, passoX: 1, passoY: 10, nomeX: 't (min)', nomeY: 'T (°C)', griglia: false, margine: { sx: 62, dx: 70 } });
  g.spezzata(minuti.map((t) => [t, T(t)] as [number, number]), { tinta: 'blu', spessore: 1.6 });
  for (const t of minuti) if (t !== evidenziato) g.punto(t, T(t), { tinta: 'blu' });
  g.punto(evidenziato, T(evidenziato), { tinta: 'rosso', guide: true, r: 5.5 });
  const prims: Prim[] = [...g.prims];
  prims.push(scritta(336, 24, '', { chiave: 'fis.p1.tabella', corpo: 12 }));
  prims.push(...tabella(280, 40, [56, 56], 24, ['t (min)', 'T (°C)'], minuti.map((t) => [t, T(t)]), minuti.indexOf(evidenziato)));
  registra('fis-p1-grafico-tabella', fig(400, 280, prims, 'fis.p1.tabellaDid'));
}

// Lezione 19: leggere un grafico distanza–tempo. La pendenza è la velocità.
export const TRATTI_MOTO = [
  { da: 0, chiave: 'fis.p1.motoA', tinta: 'blu' as Tinta, scritta: [5.4, 1.75] as [number, number] },
  { da: 1, chiave: 'fis.p1.motoB', tinta: 'ocra' as Tinta, scritta: [12.5, 0.55] as [number, number] },
  { da: 2, chiave: 'fis.p1.motoC', tinta: 'verde' as Tinta, scritta: [17.2, 2.75] as [number, number] },
];
{
  const m = DATI_P1D.moto;
  const g = piano(400, 262, { xmin: 0, xmax: 25, ymin: 0, ymax: 3, passoX: 5, passoY: 1, nomeX: 't (min)', nomeY: 'd (km)', griglia: false, margine: { sx: 62, dx: 74 } });
  // Il triangolo della pendenza sull'ultimo tratto: 2 km in 10 min.
  g.segmento(m[2][0], m[2][1], m[3][0], m[2][1], { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  g.segmento(m[3][0], m[2][1], m[3][0], m[3][1], { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  for (const tr of TRATTI_MOTO) {
    g.segmento(m[tr.da][0], m[tr.da][1], m[tr.da + 1][0], m[tr.da + 1][1], { tinta: tr.tinta, spessore: 3 });
  }
  for (const pt of m) g.punto(pt[0], pt[1], { tinta: 'base', r: 3.5 });
  const prims: Prim[] = [...g.prims];
  for (const tr of TRATTI_MOTO) {
    const p = g.P(tr.scritta[0], tr.scritta[1]);
    prims.push(scritta(p.x, p.y, '', { chiave: tr.chiave, corpo: 12, tinta: tr.tinta }));
  }
  const base = g.P((m[2][0] + m[3][0]) / 2, m[2][1]);
  prims.push(scritta(base.x, base.y + 13, (m[3][0] - m[2][0]) + ' min', { corpo: 11, tinta: 'tenue', peso: 'normale' }));
  const lato = g.P(m[3][0], (m[2][1] + m[3][1]) / 2);
  prims.push(scritta(lato.x + 8, lato.y, (m[3][1] - m[2][1]) + ' km', { corpo: 11, tinta: 'tenue', peso: 'normale', ancora: 'inizio' }));
  registra('fis-p1-grafico-moto', fig(400, 262, prims, 'fis.p1.motoDid'));
}

// Esercizio della lezione 19: il tè che si raffredda, con il reticolo per leggere i valori.
{
  const g = piano(400, 300, { xmin: 0, xmax: 30, ymin: 0, ymax: 80, passoX: 5, passoY: 10, nomeX: 't (min)', nomeY: 'T (°C)', margine: { sx: 62, dx: 74 } });
  g.spezzata(DATI_P1D.te, { tinta: 'rosso', spessore: 2 });
  for (const [t, T] of DATI_P1D.te) g.punto(t, T, { tinta: 'rosso' });
  registra('es-fis-p1-grafico-te', g.fine({ chiave: 'fis.p1.teDid' }));
}

// Lezione 20: il ciclo del metodo scientifico. Ogni passo è un riquadro con il suo
// numero; le frecce vanno da un riquadro al successivo, e dall'ultimo di nuovo al primo.
export const METODO = {
  passi: ['fis.p1.mOsservazione', 'fis.p1.mDomanda', 'fis.p1.mIpotesi', 'fis.p1.mEsperimento', 'fis.p1.mAnalisi', 'fis.p1.mConclusione'],
  centri: [[200, 36], [320, 104], [320, 196], [200, 264], [80, 196], [80, 104]] as [number, number][],
  largo: 152,
  alto: 32,
};
{
  const { passi, centri, largo, alto } = METODO;
  const prims: Prim[] = [];
  // Dove la retta fra due centri esce dal riquadro (largo × alto) centrato in c.
  const bordo = (c: Punto, verso: Punto): Punto => {
    const t = Math.min(largo / 2 / Math.abs(verso.x || 1e-9), alto / 2 / Math.abs(verso.y || 1e-9));
    return P(c.x + verso.x * t, c.y + verso.y * t);
  };
  centri.forEach((c, i) => {
    const a = P(c[0], c[1]);
    const n = centri[(i + 1) % centri.length];
    const b = P(n[0], n[1]);
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const v = P((b.x - a.x) / l, (b.y - a.y) / l);
    const da = bordo(a, v);
    const al = bordo(b, P(-v.x, -v.y));
    prims.push({ t: 'freccia', da: P(d1(da.x + v.x * 4), d1(da.y + v.y * 4)), a: P(d1(al.x - v.x * 4), d1(al.y - v.y * 4)), tinta: i === centri.length - 1 ? 'viola' : 'base', spessore: 1.8 });
  });
  centri.forEach((c, i) => {
    prims.push(rettangolo(c[0] - largo / 2, c[1] - alto / 2, largo, alto, i === 0 ? 'pienoVerde' : 'pieno', i === 0 ? 'verde' : 'blu', 1.6));
    prims.push(scritta(c[0], c[1], String(i + 1), { chiave: passi[i], corpo: 12 }));
  });
  prims.push(scritta(200, 150, '', { chiave: 'fis.p1.metodoCentro', corpo: 14, tinta: 'viola' }));
  registra('fis-p1-metodo', fig(400, 300, prims, 'fis.p1.metodoDid'));
}

// Lezione 20: tre pendoli. A e B cambiano solo la massa, A e C solo la lunghezza
// (disegnata in scala, 2 px per cm). Il periodo dipende dalla lunghezza, non dalla massa.
{
  const { pendoli, pxCmPendolo } = DATI_P1D;
  const prims: Prim[] = [];
  const y0 = 24;
  prims.push(rettangolo(30, y0 - 8, 340, 8, 'pienoOcra', 'ocra', 1.4));
  pendoli.forEach((p, i) => {
    const yb = y0 + p.l * pxCmPendolo;
    const r = p.m === 100 ? 11 : 8;
    // L'oscillazione: un arco tratteggiato all'altezza della pallina, ±15°.
    const a = (15 * Math.PI) / 180;
    const L = p.l * pxCmPendolo;
    const s = P(d1(p.x - L * Math.sin(a)), d1(y0 + L * Math.cos(a)));
    const e = P(d1(p.x + L * Math.sin(a)), d1(y0 + L * Math.cos(a)));
    prims.push({ t: 'path', d: `M${s.x} ${s.y}A${L} ${L} 0 0 0 ${e.x} ${e.y}`, bordo: 'tenue', spessore: 1.2, tratteggio: true });
    prims.push(segmento(P(p.x, y0), P(p.x, yb - r), 'base', 1.6));
    prims.push({ t: 'cerchio', c: P(p.x, yb), r, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 });
    prims.push(scritta(p.x - 7, y0 + L / 2, p.l + ' cm', { corpo: 11, ancora: 'fine', peso: 'normale', tinta: 'blu' }));
    prims.push(scritta(p.x, yb + r + 12, p.m + ' g', { corpo: 11, peso: 'normale', tinta: 'ocra' }));
    const T = Math.round(periodoPendolo(p.l / 100));
    prims.push(scritta(p.x, 282, String.fromCharCode(65 + i) + ': T ≈ ' + T + ' s', { corpo: 13, tinta: T > 1 ? 'rosso' : 'verde' }));
  });
  registra('fis-p1-pendolo', fig(400, 300, prims, 'fis.p1.pendoloDid'));
}

// Ripasso della parte 1: la mappa. Sei blocchi intorno alla parte, ognuno con il suo
// nome e le lezioni che contiene; un raggio va dal centro a ogni blocco.
export const MAPPA = {
  blocchi: [
    { chiave: 'fis.p1.bFisica', lezioni: 'fis.p1.lezFisica', numeri: [1, 2, 3], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p1.bGrandezze', lezioni: 'fis.p1.lezGrandezze', numeri: [4, 5, 6, 7, 8, 9], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p1.bNumeri', lezioni: 'fis.p1.lezNumeri', numeri: [10, 11, 16], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p1.bFormule', lezioni: 'fis.p1.lezFormule', numeri: [12, 13, 17], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p1.bMisure', lezioni: 'fis.p1.lezMisure', numeri: [14, 15], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p1.bGrafici', lezioni: 'fis.p1.lezGrafici', numeri: [18, 19, 20], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [316, 110], [316, 230], [200, 308], [84, 230], [84, 110]] as [number, number][],
  largo: 164,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA;
  const prims: Prim[] = [];
  centri.forEach((c) => {
    const l = Math.hypot(c[0] - centro.x, c[1] - centro.y);
    const v = P((c[0] - centro.x) / l, (c[1] - centro.y) / l);
    // Dal bordo dell'ellisse al bordo del riquadro.
    const te = 1 / Math.hypot(v.x / centro.rx, v.y / centro.ry);
    const tr = Math.min(largo / 2 / Math.abs(v.x || 1e-9), alto / 2 / Math.abs(v.y || 1e-9));
    prims.push(segmento(P(centro.x + v.x * te, centro.y + v.y * te), P(c[0] - v.x * tr, c[1] - v.y * tr), 'tenue', 1.6));
  });
  prims.push({ t: 'ellisse', c: P(centro.x, centro.y), rx: centro.rx, ry: centro.ry, riempi: 'pieno', bordo: 'base', spessore: 1.8 });
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p1.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p1-mappa', fig(400, 340, prims, 'fis.p1.mappaDid'));
}
