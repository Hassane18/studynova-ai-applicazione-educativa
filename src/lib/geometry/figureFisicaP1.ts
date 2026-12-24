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
