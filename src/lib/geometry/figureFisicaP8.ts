// Le figure del corso completo di fisica, parte 8 « Ottica » (fis-p8-*, es-fis-p8-*).
// Disegnate con la regola del centro: il punto p di una scritta è il suo centro visivo.
// Fonti: OpenStax, College Physics 2e, 25.1 (raggi, la luce va in linea retta), 25.2 (angolo di riflessione = angolo di
// incidenza, misurati dalla perpendicolare; l'immagine dello specchio piano sta dietro, alla stessa distanza), 25.3 (c, n = c : v,
// tabella 25.1: acqua 1,333; legge di Snell), 25.7 (specchio concavo e convesso, f = R : 2, le regole dei raggi); Astronomy 2e, 4.7
// (ombra e penombra, eclissi di Sole); NASA Earth e Moon Fact Sheet (149,598 e 0,3844 milioni di km).
import { arcoPath, registra, type Figura, type Prim, type Punto, type Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });
const doppia = (a: Punto, b: Punto, tinta: Tinta, spessore = 1.4): Prim[] => {
  const m = P((a.x + b.x) / 2, (a.y + b.y) / 2);
  return [freccia(m, a, tinta, spessore), freccia(m, b, tinta, spessore)];
};
const pallino = (c: Punto, r: number, riempi: Tinta, bordo: Tinta): Prim =>
  ({ t: 'cerchio', c: P(d1(c.x), d1(c.y)), r, riempi, bordo, spessore: 1.2 });
const rettangolo = (x0: number, y0: number, x1: number, y1: number, riempi?: Tinta, bordo?: Tinta, spessore = 1.2): Prim =>
  ({ t: 'poly', punti: [P(d1(x0), d1(y0)), P(d1(x1), d1(y0)), P(d1(x1), d1(y1)), P(d1(x0), d1(y1))], riempi, bordo, spessore, chiusa: true });
const arco = (c: Punto, r: number, da: number, a: number, tinta: Tinta = 'ocra', spessore = 1.6): Prim =>
  ({ t: 'path', d: arcoPath(c, r, da, a), bordo: tinta, spessore });
// Il punto della retta per a e b che sta all'ascissa x.
const allaX = (a: Punto, b: Punto, x: number): Punto => P(x, a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x));
const occhio = (c: Punto): Prim[] => [
  { t: 'ellisse', c, rx: 12, ry: 8, bordo: 'base', spessore: 1.4 },
  pallino(P(c.x - 4, c.y), 3.5, 'base', 'base'),
];

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 801–805)
// ---------------------------------------------------------------------------

export const DATI_P8A = {
  // 801: tre cartoncini con un foro alla stessa altezza; la luce della lampada arriva all'occhio solo se i fori sono allineati.
  // Sotto, i tempi della luce: 149 598 000 km : 299 792,458 km/s ≈ 499 s ≈ 8 min 20 s; 384 400 km : 299 792,458 km/s ≈ 1,3 s.
  raggi: {
    lampada: { x: 44, y: 80, r: 13 }, cartoncini: [130, 210, 290], alto: 34, basso: 126, foro: 6, largo: 8, occhio: { x: 360, y: 80 },
    yCorpi: 212, sole: { x: 40, r: 18 }, terra: { x: 236, r: 9 }, luna: { x: 346, r: 5 },
    distanzaSoleKm: 149.598e6, distanzaLunaKm: 384400, cKmS: 299792.458,
  },
  // 802: una sorgente estesa, un corpo opaco e uno schermo; i quattro raggi dai bordi della sorgente ai bordi del corpo
  // separano ombra e penombra. Sotto, un'eclissi di Sole non in scala.
  ombra: { xSorgente: 44, sorgente: [80, 110] as [number, number], xCorpo: 170, corpo: [65, 125] as [number, number], xSchermo: 300 },
  eclissi: { y: 272, sole: { x: 50, r: 38 }, luna: { x: 205, r: 9 }, terra: { x: 345, r: 34 } },
  // 802: la camera oscura (esempio nostro): l'oggetto alto 100 a 160 dal foro, la parete di fondo a 132 dietro il foro;
  // i raggi dalla cima e dal piede dell'oggetto passano per il foro e si incrociano: l'immagine è capovolta e alta 100 · 132 : 160 = 82,5.
  camera: { xOggetto: 60, cima: 70, piede: 170, foro: { x: 220, y: 120 }, xFondo: 352, alto: 60, basso: 180, xScatola: 360 },
  // 803: specchio piano; l'oggetto è a 90 a sinistra, l'immagine a 90 a destra; il raggio arriva con 20° e riparte con 20°.
  specchio: { x: 200, alto: 24, basso: 232, xOggetto: 110, base: 200, cima: 130, angolo: 20, xOcchio: 40 },
  // 804: specchio concavo e convesso con R = 160, quindi f = 80; i raggi paralleli all'asse vicini all'asse.
  concavo: { C: { x: 60, y: 86 }, R: 160, altezze: [-36, -20, 20, 36], apertura: 17, x0: 16 },
  convesso: { C: { x: 360, y: 226 }, R: 160, altezze: [-36, -20, 20, 36], apertura: 17, x0: 16 },
  // 805: dall'aria (n = 1,00) all'acqua (n = 1,333, tabella 25.1); 50° nell'aria, sin θ₂ = sin 50° : 1,333, θ₂ ≈ 35,1°.
  rifrazione: { O: { x: 200, y: 140 }, theta1: 50, n1: 1.0, n2: 1.333, alto: 100, sinistra: 16, destra: 384, fondo: 256 },
};

// La luce viaggia in linea retta: i fori allineati e i tempi della luce.
{
  const { lampada, cartoncini, alto, basso, foro, largo, occhio: oc, yCorpi, sole, terra, luna } = DATI_P8A.raggi;
  const prims: Prim[] = [];
  const y = lampada.y;
  for (const x of cartoncini) {
    prims.push(rettangolo(x - largo / 2, alto, x + largo / 2, y - foro, 'pienoOcra', 'ocra'));
    prims.push(rettangolo(x - largo / 2, y + foro, x + largo / 2, basso, 'pienoOcra', 'ocra'));
  }
  prims.push(pallino(P(lampada.x, y), lampada.r, 'giallo', 'ocra'));
  prims.push(freccia(P(lampada.x + lampada.r, y), P(oc.x - 14, y), 'rosso', 2.2));
  prims.push(...occhio(P(oc.x, oc.y)));
  prims.push(scritta(lampada.x, 108, '', { chiave: 'fis.p8.lampada', corpo: 11, peso: 'normale' }));
  prims.push(scritta(oc.x, 104, '', { chiave: 'fis.p8.occhio', corpo: 11, peso: 'normale' }));
  prims.push(scritta(cartoncini[1], 20, '', { chiave: 'fis.p8.cartoncini', corpo: 11, peso: 'normale' }));
  prims.push(scritta(cartoncini[1], 142, '', { chiave: 'fis.p8.allineati', corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(200, 170, '', { chiave: 'fis.p8.velocitaLuce', corpo: 12 }));
  prims.push(pallino(P(sole.x, yCorpi), sole.r, 'giallo', 'ocra'));
  prims.push(pallino(P(terra.x, yCorpi), terra.r, 'pieno', 'blu'));
  prims.push(pallino(P(luna.x, yCorpi), luna.r, 'grigio', 'base'));
  prims.push(freccia(P(sole.x + sole.r + 2, yCorpi), P(terra.x - terra.r - 2, yCorpi), 'arancio', 2));
  prims.push(freccia(P(terra.x + terra.r + 2, yCorpi), P(luna.x - luna.r - 2, yCorpi), 'arancio', 2));
  prims.push(scritta((sole.x + terra.x) / 2, yCorpi - 14, '', { chiave: 'fis.p8.tempoSole', corpo: 11 }));
  prims.push(scritta((terra.x + luna.x) / 2, yCorpi - 14, '', { chiave: 'fis.p8.tempoLuna', corpo: 11 }));
  prims.push(scritta(sole.x, yCorpi + 28, '', { chiave: 'fis.p8.sole', corpo: 11, peso: 'normale' }));
  prims.push(scritta(terra.x, yCorpi + 28, '', { chiave: 'fis.p8.terra', corpo: 11, peso: 'normale' }));
  prims.push(scritta(luna.x, yCorpi + 28, '', { chiave: 'fis.p8.luna', corpo: 11, peso: 'normale' }));
  prims.push(scritta(396, 170, '', { chiave: 'fis.p8.nonInScala', corpo: 10, peso: 'normale', ancora: 'fine' }));
  registra('fis-p8-raggi', fig(400, 252, prims, 'fis.p8.raggiDid'));
}

// Ombra e penombra, ed eclissi di Sole.
{
  const { xSorgente, sorgente, xCorpo, corpo, xSchermo } = DATI_P8A.ombra;
  const prims: Prim[] = [];
  const S1 = P(xSorgente, sorgente[0]);
  const S2 = P(xSorgente, sorgente[1]);
  const T = P(xCorpo, corpo[0]);
  const B = P(xCorpo, corpo[1]);
  const ombraSu = allaX(S1, T, xSchermo);
  const ombraGiu = allaX(S2, B, xSchermo);
  const penSu = allaX(S2, T, xSchermo);
  const penGiu = allaX(S1, B, xSchermo);
  prims.push(rettangolo(xSchermo, penSu.y, xSchermo + 8, ombraSu.y, 'pienoViola'));
  prims.push(rettangolo(xSchermo, ombraGiu.y, xSchermo + 8, penGiu.y, 'pienoViola'));
  prims.push(rettangolo(xSchermo, ombraSu.y, xSchermo + 8, ombraGiu.y, 'grigio'));
  prims.push(segmento(S1, ombraSu, 'arancio', 1.2));
  prims.push(segmento(S2, ombraGiu, 'arancio', 1.2));
  prims.push(segmento(S2, penSu, 'arancio', 1.2, true));
  prims.push(segmento(S1, penGiu, 'arancio', 1.2, true));
  prims.push(rettangolo(xSorgente - 8, sorgente[0], xSorgente, sorgente[1], 'giallo', 'ocra'));
  prims.push(rettangolo(xCorpo - 4, corpo[0], xCorpo + 4, corpo[1], 'grigio', 'base'));
  prims.push(segmento(P(xSchermo, 10), P(xSchermo, 182), 'base', 2));
  prims.push(scritta(316, (ombraSu.y + ombraGiu.y) / 2, '', { chiave: 'fis.p8.ombra', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(316, (penSu.y + ombraSu.y) / 2, '', { chiave: 'fis.p8.penombra', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(316, (ombraGiu.y + penGiu.y) / 2, '', { chiave: 'fis.p8.penombra', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(10, 130, '', { chiave: 'fis.p8.sorgenteEstesa', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(xCorpo, 164, '', { chiave: 'fis.p8.corpoOpaco', corpo: 11, peso: 'normale' }));
  prims.push(scritta(xSchermo - 8, 192, '', { chiave: 'fis.p8.schermo', corpo: 11, peso: 'normale', ancora: 'fine' }));
  // L'eclissi di Sole: Sole, Luna e Terra in fila; l'ombra della Luna tocca la Terra (non in scala).
  const { y, sole, luna, terra } = DATI_P8A.eclissi;
  prims.push(scritta(200, 210, '', { chiave: 'fis.p8.eclissiSole', corpo: 12 }));
  const sulCerchio = (x: number, segno: number): Punto => P(x, y + segno * Math.sqrt(terra.r ** 2 - (x - terra.x) ** 2));
  prims.push(segmento(P(luna.x, y - luna.r), sulCerchio(322, -1), 'tenue', 1.2, true));
  prims.push(segmento(P(luna.x, y + luna.r), sulCerchio(322, 1), 'tenue', 1.2, true));
  prims.push(pallino(P(sole.x, y), sole.r, 'giallo', 'ocra'));
  prims.push(pallino(P(terra.x, y), terra.r, 'pieno', 'blu'));
  prims.push({ t: 'poly', punti: [P(luna.x, y - luna.r), P(luna.x, y + luna.r), P(terra.x - terra.r + 1, y)], riempi: 'grigio', chiusa: true });
  prims.push(pallino(P(luna.x, y), luna.r, 'grigio', 'base'));
  prims.push(scritta(230, 231, '', { chiave: 'fis.p8.ombraLuna', corpo: 11 }));
  prims.push(scritta(190, 324, '', { chiave: 'fis.p8.penombraLuna', corpo: 11, peso: 'normale' }));
  prims.push(scritta(sole.x, 324, '', { chiave: 'fis.p8.sole', corpo: 11, peso: 'normale' }));
  prims.push(scritta(luna.x, y + 28, '', { chiave: 'fis.p8.luna', corpo: 11, peso: 'normale' }));
  prims.push(scritta(terra.x, 324, '', { chiave: 'fis.p8.terra', corpo: 11, peso: 'normale' }));
  registra('fis-p8-ombra', fig(400, 338, prims, 'fis.p8.ombraDid'));
}

// Lo specchio piano: angoli uguali e immagine dietro lo specchio alla stessa distanza.
export function puntoSpecchio(): { M: Punto; E: Punto; I: Punto } {
  const { x, xOggetto, cima, angolo, xOcchio } = DATI_P8A.specchio;
  const t = Math.tan((angolo * Math.PI) / 180);
  const M = P(x, cima - (x - xOggetto) * t);
  const E = P(xOcchio, M.y - (x - xOcchio) * t);
  const I = P(2 * x - xOggetto, cima);
  return { M, E, I };
}
{
  const { x, alto, basso, xOggetto, base, cima, angolo } = DATI_P8A.specchio;
  const { M, E, I } = puntoSpecchio();
  const prims: Prim[] = [];
  prims.push(segmento(P(x - 70, M.y), M, 'tenue', 1.2, true));
  prims.push(segmento(M, I, 'tenue', 1.2, true));
  prims.push(segmento(P(I.x, base), P(I.x, cima + 8), 'rosso', 3, true));
  prims.push({ t: 'poly', punti: [P(I.x, cima), P(I.x - 5, cima + 10), P(I.x + 5, cima + 10)], riempi: 'rosso', chiusa: true });
  prims.push(segmento(P(x, alto), P(x, basso), 'blu', 4));
  prims.push(freccia(P(xOggetto, base), P(xOggetto, cima), 'rosso', 3));
  prims.push(freccia(P(xOggetto, cima), M, 'arancio', 2));
  const fine = P(E.x + 12 * Math.cos((angolo * Math.PI) / 180), E.y + 12 * Math.sin((angolo * Math.PI) / 180));
  prims.push(freccia(M, fine, 'arancio', 2));
  prims.push(...occhio(E));
  prims.push(arco(M, 26, 180, 180 + angolo));
  prims.push(arco(M, 26, 180 - angolo, 180));
  const r = 60;
  const lab = (g: number): Punto => P(M.x + r * Math.cos((g * Math.PI) / 180), M.y - r * Math.sin((g * Math.PI) / 180));
  const pi = lab(180 + angolo / 2);
  const pr = lab(180 - angolo / 2);
  prims.push(scritta(pi.x, pi.y, `${angolo}°`, { corpo: 10, tinta: 'ocra' }));
  prims.push(scritta(pr.x, pr.y, `${angolo}°`, { corpo: 10, tinta: 'ocra' }));
  prims.push(...doppia(P(xOggetto, 244), P(x, 244), 'tenue'));
  prims.push(...doppia(P(x, 244), P(I.x, 244), 'tenue'));
  prims.push(scritta((xOggetto + x) / 2, 256, 'd', { corpo: 11 }));
  prims.push(scritta((x + I.x) / 2, 256, 'd', { corpo: 11 }));
  prims.push(scritta(x, 12, '', { chiave: 'fis.p8.specchio', corpo: 11 }));
  prims.push(scritta(xOggetto, 214, '', { chiave: 'fis.p8.oggetto', corpo: 11, peso: 'normale' }));
  prims.push(scritta(I.x, 214, '', { chiave: 'fis.p8.immagine', corpo: 11, peso: 'normale' }));
  prims.push(scritta(E.x, E.y + 21, '', { chiave: 'fis.p8.occhio', corpo: 11, peso: 'normale' }));
  prims.push(scritta(x - 74, M.y, '', { chiave: 'fis.p8.perpendicolare', corpo: 10, peso: 'normale', tinta: 'tenue', ancora: 'fine' }));
  registra('fis-p8-specchio', fig(400, 266, prims, 'fis.p8.specchioDid'));
}

// Specchio concavo e convesso: f = R : 2, i raggi paralleli all'asse passano per il fuoco (o sembrano venire dal fuoco).
export function puntoSullArco(C: Punto, R: number, h: number, lato: 1 | -1): Punto {
  return P(C.x + lato * Math.sqrt(R * R - h * h), C.y + h);
}
{
  const prims: Prim[] = [];
  const cc = DATI_P8A.concavo;
  const Fc = P(cc.C.x + cc.R / 2, cc.C.y);
  const Vc = P(cc.C.x + cc.R, cc.C.y);
  prims.push(segmento(P(cc.x0, cc.C.y), P(Vc.x + 12, cc.C.y), 'tenue', 1.2));
  for (const h of cc.altezze) {
    const H = puntoSullArco(cc.C, cc.R, h, 1);
    prims.push(freccia(P(cc.x0, H.y), H, 'arancio', 1.8));
    const oltre = P(Fc.x + (Fc.x - H.x) * 0.45, Fc.y + (Fc.y - H.y) * 0.45);
    prims.push(segmento(H, oltre, 'arancio', 1.6));
  }
  prims.push(arco(cc.C, cc.R, -cc.apertura, cc.apertura, 'blu', 3.5));
  prims.push(pallino(Fc, 3.2, 'rosso', 'rosso'));
  prims.push(pallino(cc.C, 3.2, 'base', 'base'));
  prims.push(scritta(Fc.x, Fc.y + 10, 'F', { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(cc.C.x, cc.C.y + 10, 'C', { corpo: 11 }));
  prims.push(scritta(Vc.x + 16, cc.C.y - 8, '', { chiave: 'fis.p8.asse', corpo: 10, peso: 'normale', tinta: 'tenue', ancora: 'inizio' }));
  prims.push(scritta(316, 40, '', { chiave: 'fis.p8.concavo', corpo: 12 }));
  prims.push(scritta(316, 64, '', { chiave: 'fis.p8.fR', corpo: 11, peso: 'normale' }));
  const cv = DATI_P8A.convesso;
  const Fv = P(cv.C.x - cv.R / 2, cv.C.y);
  const Vv = P(cv.C.x - cv.R, cv.C.y);
  prims.push(segmento(P(cv.x0, cv.C.y), P(cv.C.x + 12, cv.C.y), 'tenue', 1.2));
  for (const h of cv.altezze) {
    const H = puntoSullArco(cv.C, cv.R, h, -1);
    prims.push(freccia(P(cv.x0, H.y), H, 'arancio', 1.8));
    const u = P(H.x - Fv.x, H.y - Fv.y);
    const l = Math.hypot(u.x, u.y);
    prims.push(freccia(H, P(H.x + (u.x / l) * 70, H.y + (u.y / l) * 70), 'arancio', 1.6));
    prims.push(segmento(H, Fv, 'tenue', 1, true));
  }
  prims.push(arco(cv.C, cv.R, 180 - cv.apertura, 180 + cv.apertura, 'blu', 3.5));
  prims.push(pallino(Fv, 3.2, 'rosso', 'rosso'));
  prims.push(pallino(cv.C, 3.2, 'base', 'base'));
  prims.push(scritta(Fv.x, Fv.y + 10, 'F', { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(cv.C.x, cv.C.y + 10, 'C', { corpo: 11 }));
  prims.push(scritta(300, 290, '', { chiave: 'fis.p8.convesso', corpo: 12 }));
  registra('fis-p8-specchi-curvi', fig(400, 304, prims, 'fis.p8.curviDid'));
}

// La rifrazione: dall'aria all'acqua il raggio rallenta e si avvicina alla perpendicolare.
export function angoloRifratto(): number {
  const { theta1, n1, n2 } = DATI_P8A.rifrazione;
  return (Math.asin((n1 * Math.sin((theta1 * Math.PI) / 180)) / n2) * 180) / Math.PI;
}
{
  const { O, theta1, alto, sinistra, destra, fondo } = DATI_P8A.rifrazione;
  const theta2 = angoloRifratto();
  const tg = (g: number): number => Math.tan((g * Math.PI) / 180);
  const A = P(O.x - alto * tg(theta1), O.y - alto);
  const Bp = P(O.x + alto * tg(theta2), O.y + alto);
  const Rf = P(O.x + alto * tg(theta1), O.y - alto);
  const prims: Prim[] = [];
  prims.push(rettangolo(sinistra, O.y, destra, fondo, 'pieno'));
  prims.push(segmento(P(sinistra, O.y), P(destra, O.y), 'base', 1.6));
  prims.push(segmento(P(O.x, 32), P(O.x, fondo - 6), 'tenue', 1.2, true));
  prims.push(freccia(O, Rf, 'tenue', 1.2));
  prims.push(freccia(A, O, 'arancio', 2.4));
  prims.push(freccia(O, Bp, 'arancio', 2.4));
  prims.push(arco(O, 34, 90, 90 + theta1));
  prims.push(arco(O, 34, 270, 270 + theta2));
  prims.push(scritta(167, 78, `θ₁ = ${theta1}°`, { corpo: 11, tinta: 'ocra' }));
  prims.push(scritta(262, 178, `θ₂ ≈ ${Math.round(theta2)}°`, { corpo: 11, tinta: 'ocra', ancora: 'inizio' }));
  prims.push(scritta(24, 120, '', { chiave: 'fis.p8.ariaN', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(24, 160, '', { chiave: 'fis.p8.acquaN', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(O.x, 22, '', { chiave: 'fis.p8.perpendicolare', corpo: 10, peso: 'normale', tinta: 'tenue' }));
  prims.push(scritta(396, 100, '', { chiave: 'fis.p8.luceRiflessa', corpo: 10, peso: 'normale', tinta: 'tenue', ancora: 'fine' }));
  registra('fis-p8-rifrazione', fig(400, 262, prims, 'fis.p8.rifrazioneDid'));
}

// La camera oscura: i raggi passano dal foro in linea retta e si incrociano, l'immagine sulla parete di fondo è capovolta.
{
  const { xOggetto, cima, piede, foro, xFondo, alto, basso, xScatola } = DATI_P8A.camera;
  const T = P(xOggetto, cima);
  const B = P(xOggetto, piede);
  const iCima = allaX(T, foro, xFondo);
  const iPiede = allaX(B, foro, xFondo);
  const prims: Prim[] = [];
  prims.push(rettangolo(foro.x, alto, xScatola, basso, 'pienoViola'));
  prims.push(segmento(P(foro.x, alto), P(foro.x, foro.y - 3), 'base', 3));
  prims.push(segmento(P(foro.x, foro.y + 3), P(foro.x, basso), 'base', 3));
  prims.push(segmento(P(foro.x, alto), P(xScatola, alto), 'base', 2));
  prims.push(segmento(P(foro.x, basso), P(xScatola, basso), 'base', 2));
  prims.push(segmento(P(xScatola, alto), P(xScatola, basso), 'base', 3));
  prims.push(segmento(T, iCima, 'arancio', 1.6));
  prims.push(segmento(B, iPiede, 'arancio', 1.6));
  prims.push(freccia(B, T, 'rosso', 3));
  prims.push(freccia(iPiede, iCima, 'rosso', 3));
  prims.push(scritta((foro.x + xScatola) / 2, alto - 14, '', { chiave: 'fis.p8.cameraOscura', corpo: 12 }));
  prims.push(scritta(196, 90, '', { chiave: 'fis.p8.foro', corpo: 11, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(199, 97), P(214, 113), 'tenue', 1));
  prims.push(scritta(xOggetto, piede + 16, '', { chiave: 'fis.p8.oggetto', corpo: 11, peso: 'normale' }));
  prims.push(scritta((foro.x + xScatola) / 2, basso + 16, '', { chiave: 'fis.p8.capovolta', corpo: 11, peso: 'normale' }));
  registra('fis-p8-camera', fig(400, 206, prims, 'fis.p8.cameraDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 806–810)
// ---------------------------------------------------------------------------
// Fonti: OpenStax, College Physics 2e, 25.4 (angolo limite sin θc = n₂ : n₁; acqua-aria 48,6°; polistirene n = 1,49 e 42,2°;
// fibre ottiche), 25.5 (tabella 25.2: indici per colore; il violetto si piega più del rosso; arcobaleno da rifrazione e riflessione
// nella goccia), 25.6 (lenti convergenti e divergenti, P = 1 : f, regole dei raggi, 1 : d₀ + 1 : dᵢ = 1 : f), 26.1 (cornea e
// cristallino come una lente sola, immagine reale e capovolta sulla retina); SRF Meteo (arcobaleno a circa 42°).

export const DATI_P8B = {
  // 806: una lampada nell'acqua (n = 1,333) manda tre raggi verso l'aria: 25° (esce), l'angolo limite (radente), 62° (torna giù).
  totale: { lampada: { x: 40, y: 210 }, superficie: 110, n1: 1.333, n2: 1.0, angoli: [25, 0, 62], fondo: 230 },
  // La fibra: un raggio che rimbalza sulle pareti con 70° dalla perpendicolare (più dei 42,2° del polistirene).
  fibra: { x0: 20, x1: 380, alto: 252, basso: 282, angolo: 70, nFibra: 1.49 },
  // 807: un prisma di vetro crown con 60° al vertice; gli indici della tabella 25.2 (rosso 660 nm … violetto 410 nm) e quelli
  // disegnati, con le differenze moltiplicate per 8 perché i colori si vedano separati (la figura lo scrive).
  prisma: {
    vertice: { x: 190, y: 26 }, lato: 150, incidenza: 50, esagera: 8,
    crown: [1.512, 1.514, 1.518, 1.519, 1.524, 1.53],
    tinte: ['rosso', 'arancio', 'giallo', 'verde', 'blu', 'viola'] as Tinta[],
  },
  // La goccia: luce del Sole orizzontale; indici veri dell'acqua per il rosso (1,331) e il violetto (1,342); il raggio entra
  // all'altezza che per il rosso dà la deviazione minima, cos² i = (n² − 1) : 3.
  goccia: { c: { x: 300, y: 226 }, r: 40, nRosso: 1.331, nViola: 1.342, lunghezza: 84 },
  // 808: lenti sottili con f = 80 (come la figura degli specchi curvi).
  lenti: { x: 200, conv: 78, div: 226, f: 80, altezze: [-40, -22, 22, 40], x0: 16 },
  // 809: lente convergente con f = 60, oggetto a d₀ = 150 alto 60: 1 : dᵢ = 1 : 60 − 1 : 150, dᵢ = 100, immagine alta 40, capovolta.
  immagine: { x: 200, asse: 150, f: 60, d0: 150, h0: 60 },
  // 810: l'occhio come una lente sola (cornea e cristallino) a x = 166; la retina sul bulbo (cerchio di raggio 92).
  occhio: { bulbo: { x: 240, y: 130, r: 88 }, lente: 160, oggetto: { x: 40, cima: 96 } },
};

type V = { x: number; y: number };
const somma = (a: V, b: V, k = 1): V => ({ x: a.x + k * b.x, y: a.y + k * b.y });
const unita = (a: V): V => { const l = Math.hypot(a.x, a.y); return { x: a.x / l, y: a.y / l }; };
const scal = (a: V, b: V): number => a.x * b.x + a.y * b.y;
// Rifrazione con la legge di Snell in forma di vettori: d direzione del raggio, nrm normale verso il mezzo da cui arriva,
// eta = n₁ : n₂. Restituisce null se c'è riflessione totale.
export function rifrangi(d: V, nrm: V, eta: number): V | null {
  const cosi = -scal(d, nrm);
  const k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  return unita(somma({ x: eta * d.x, y: eta * d.y }, nrm, eta * cosi - Math.sqrt(k)));
}
export function rifletti(d: V, nrm: V): V {
  return somma(d, nrm, -2 * scal(d, nrm));
}
// Dove la semiretta p + s · d (s > 0) incontra il segmento ab.
function suSegmento(p: V, d: V, a: V, b: V): V {
  const e = { x: b.x - a.x, y: b.y - a.y };
  const den = d.x * e.y - d.y * e.x;
  const s = ((a.x - p.x) * e.y - (a.y - p.y) * e.x) / den;
  return somma(p, d, s);
}
// Dove la semiretta p + s · d, partita dentro il cerchio, esce dal cerchio.
function esceDalCerchio(p: V, d: V, c: V, r: number): V {
  const q = { x: p.x - c.x, y: p.y - c.y };
  const b = scal(q, d);
  const s = -b + Math.sqrt(b * b - (scal(q, q) - r * r));
  return somma(p, d, s);
}
const gradi = (a: number): number => (a * Math.PI) / 180;
const dirGradi = (a: number): V => ({ x: Math.cos(gradi(a)), y: Math.sin(gradi(a)) });

// Gli angoli dei tre raggi della figura della riflessione totale (il secondo è l'angolo limite).
export function angoliTotale(): number[] {
  const { n1, n2, angoli } = DATI_P8B.totale;
  const limite = (Math.asin(n2 / n1) * 180) / Math.PI;
  return angoli.map((a) => (a === 0 ? limite : a));
}

// La riflessione totale e la fibra ottica.
{
  const { lampada, superficie, n1, n2, fondo } = DATI_P8B.totale;
  const L = P(lampada.x, lampada.y);
  const h = lampada.y - superficie;
  const [a1, ac, a3] = angoliTotale();
  const colpo = (a: number): Punto => P(lampada.x + h * Math.tan(gradi(a)), superficie);
  const prims: Prim[] = [];
  prims.push(rettangolo(10, superficie, 390, fondo, 'pieno'));
  prims.push(segmento(P(10, superficie), P(390, superficie), 'base', 1.6));
  const A = colpo(a1);
  const B = colpo(ac);
  const C = colpo(a3);
  for (const X of [A, B, C]) prims.push(segmento(P(X.x, superficie - 30), P(X.x, superficie + 30), 'tenue', 1, true));
  // Raggio 1: esce nell'aria, più lontano dalla perpendicolare; una parte debole torna giù.
  prims.push(freccia(L, A, 'arancio', 2));
  const t1 = (Math.asin((n1 * Math.sin(gradi(a1))) / n2) * 180) / Math.PI;
  prims.push(freccia(A, P(A.x + 70 * Math.tan(gradi(t1)), superficie - 70), 'arancio', 2));
  prims.push(freccia(A, P(A.x + 50 * Math.tan(gradi(a1)), superficie + 50), 'arancio', 1, ));
  // Raggio 2: all'angolo limite esce radente alla superficie.
  prims.push(freccia(L, B, 'arancio', 2));
  prims.push(freccia(B, P(B.x + 44, superficie - 2), 'arancio', 2));
  // Raggio 3: oltre l'angolo limite torna tutto nell'acqua.
  prims.push(freccia(L, C, 'rosso', 2));
  prims.push(freccia(C, P(C.x + 80 * Math.tan(gradi(a3)), superficie + 80), 'rosso', 2));
  prims.push(arco(B, 24, 270 - ac, 270));
  prims.push(pallino(L, 7, 'giallo', 'ocra'));
  prims.push(scritta(20, 70, '', { chiave: 'fis.p8.ariaN', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(386, 214, '', { chiave: 'fis.p8.acquaN', corpo: 11, ancora: 'fine' }));
  prims.push(scritta(B.x - 6, 160, '', { chiave: 'fis.p8.angoloLimite', corpo: 10, tinta: 'ocra', ancora: 'inizio' }));
  prims.push(scritta(390, 94, '', { chiave: 'fis.p8.totale', corpo: 11, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta(A.x + 48, 34, '', { chiave: 'fis.p8.esce', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  // La fibra ottica.
  const { x0, x1, alto, basso, angolo } = DATI_P8B.fibra;
  prims.push(rettangolo(x0, alto, x1, basso, 'pienoOcra', 'ocra'));
  const passo = (basso - alto) * Math.tan(gradi(angolo));
  const punti: Punto[] = [P(x0, (alto + basso) / 2)];
  let x = x0 + (passo / 2);
  let giu = false;
  while (x < x1) { punti.push(P(d1(x), giu ? basso : alto)); giu = !giu; x += passo; }
  const ultimo = punti[punti.length - 1];
  const fine = allaX(ultimo, P(ultimo.x + passo, giu ? basso : alto), x1 - 4);
  for (let i = 0; i + 1 < punti.length; i++) prims.push(segmento(punti[i], punti[i + 1], 'rosso', 1.8));
  prims.push(freccia(ultimo, fine, 'rosso', 1.8));
  prims.push(scritta(200, 296, '', { chiave: 'fis.p8.fibra', corpo: 11 }));
  registra('fis-p8-riflessione-totale', fig(400, 306, prims, 'fis.p8.totaleDid'));
}

// I percorsi dei colori nel prisma: entrata, punto di uscita e direzione d'uscita, con gli indici disegnati.
export function percorsiPrisma(): { n: number; entra: V; esce: V; dir: V; dentro: V }[] {
  const { vertice, lato, incidenza, esagera, crown } = DATI_P8B.prisma;
  const h = (lato * Math.sqrt(3)) / 2;
  const S = P(vertice.x - lato / 2, vertice.y + h);
  const D = P(vertice.x + lato / 2, vertice.y + h);
  const entra = P((S.x + vertice.x) / 2, (S.y + vertice.y) / 2);
  const nSx = { x: -Math.sqrt(3) / 2, y: -0.5 }; // normale verso l'esterno della faccia sinistra
  const nDx = { x: Math.sqrt(3) / 2, y: -0.5 }; // normale verso l'esterno della faccia destra
  const d = dirGradi(30 - incidenza);
  return crown.map((nv) => {
    const n = 1.512 + esagera * (nv - 1.512);
    const dentro = rifrangi(d, nSx, 1 / n) as V;
    const esce = suSegmento(entra, dentro, vertice, D);
    const dir = rifrangi(dentro, { x: -nDx.x, y: -nDx.y }, n) as V;
    return { n, entra, esce, dir, dentro };
  });
}

// La dispersione: il prisma e la goccia di pioggia.
{
  const { vertice, lato, incidenza, tinte } = DATI_P8B.prisma;
  const h = (lato * Math.sqrt(3)) / 2;
  const S = P(vertice.x - lato / 2, vertice.y + h);
  const D = P(vertice.x + lato / 2, vertice.y + h);
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(vertice.x, vertice.y), P(d1(D.x), d1(D.y)), P(d1(S.x), d1(S.y))], riempi: 'pieno', bordo: 'blu', spessore: 1.6, chiusa: true });
  const percorsi = percorsiPrisma();
  const E = percorsi[0].entra;
  const d = dirGradi(30 - incidenza);
  prims.push(freccia(somma(E, d, -130), E, 'base', 2.6));
  percorsi.forEach((p, i) => {
    prims.push(segmento(p.entra, p.esce, tinte[i], 1.2));
    prims.push(freccia(p.esce, somma(p.esce, p.dir, 80), tinte[i], 2));
  });
  const fineR = somma(percorsi[0].esce, percorsi[0].dir, 80);
  const fineV = somma(percorsi[5].esce, percorsi[5].dir, 80);
  prims.push(scritta(fineR.x + 6, fineR.y, '', { chiave: 'fis.p8.rosso', corpo: 10, ancora: 'inizio', tinta: 'rosso' }));
  prims.push(scritta(fineV.x + 6, fineV.y + 4, '', { chiave: 'fis.p8.violetto', corpo: 10, ancora: 'inizio', tinta: 'viola' }));
  prims.push(scritta(70, 162, '', { chiave: 'fis.p8.luceBianca', corpo: 11, ancora: 'mezzo' }));
  prims.push(scritta(vertice.x, S.y + 14, '', { chiave: 'fis.p8.prisma', corpo: 11, peso: 'normale' }));
  prims.push(scritta(396, 14, '', { chiave: 'fis.p8.esagerato', corpo: 9, peso: 'normale', tinta: 'tenue', ancora: 'fine' }));
  // La goccia: entra, si riflette sul retro, esce; rosso e violetto con gli indici veri.
  const g = DATI_P8B.goccia;
  for (const [n, tinta] of [[g.nRosso, 'rosso'], [g.nViola, 'viola']] as [number, Tinta][]) {
    const p = percorsoGoccia(n);
    prims.push(segmento(p.entra, p.retro, tinta, 1.2));
    prims.push(segmento(p.retro, p.esce, tinta, 1.2));
    prims.push(freccia(p.esce, somma(p.esce, p.dir, g.lunghezza), tinta, 2));
  }
  const pr = percorsoGoccia(g.nRosso);
  prims.push(freccia(P(170, pr.entra.y), pr.entra, 'base', 2.6));
  prims.push({ t: 'cerchio', c: P(g.c.x, g.c.y), r: g.r, bordo: 'blu', spessore: 1.6 });
  // L'angolo fra la luce del Sole e il raggio rosso che esce: circa 42° (SRF Meteo).
  const vRosso = somma(pr.esce, pr.dir, g.lunghezza);
  prims.push(segmento(pr.esce, P(pr.esce.x - 116, pr.esce.y), 'tenue', 1, true));
  const aR = (Math.atan2(-pr.dir.y, pr.dir.x) * 180) / Math.PI;
  prims.push(arco(pr.esce, 62, 180, aR + 360));
  prims.push(scritta(pr.esce.x - 92, pr.esce.y + 14, '≈ 42°', { corpo: 10, tinta: 'ocra' }));
  prims.push(scritta(vRosso.x, vRosso.y + 12, '', { chiave: 'fis.p8.rosso', corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(150, pr.entra.y + 13, '', { chiave: 'fis.p8.luceSole', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(g.c.x + 16, g.c.y - g.r - 12, '', { chiave: 'fis.p8.goccia', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  registra('fis-p8-dispersione', fig(400, 352, prims, 'fis.p8.dispersioneDid'));
}

// Il percorso di un colore nella goccia: la luce arriva orizzontale da sinistra all'altezza della deviazione minima del rosso.
export function percorsoGoccia(n: number): { entra: V; retro: V; esce: V; dir: V } {
  const { c, r, nRosso } = DATI_P8B.goccia;
  const cosI = Math.sqrt((nRosso * nRosso - 1) / 3);
  const b = r * Math.sqrt(1 - cosI * cosI);
  const entra = P(c.x - Math.sqrt(r * r - b * b), c.y - b);
  const d = { x: 1, y: 0 };
  const nE = unita({ x: entra.x - c.x, y: entra.y - c.y });
  const dentro = rifrangi(d, nE, 1 / n) as V;
  const retro = esceDalCerchio(entra, dentro, c, r);
  const nR = unita({ x: c.x - retro.x, y: c.y - retro.y });
  const dopo = rifletti(dentro, nR);
  const esce = esceDalCerchio(retro, dopo, c, r);
  const nU = unita({ x: c.x - esce.x, y: c.y - esce.y });
  const dir = rifrangi(dopo, nU, n) as V;
  return { entra, retro, esce, dir };
}

// Le lenti: convergente e divergente, con f = 80.
{
  const { x, conv, div, f, altezze, x0 } = DATI_P8B.lenti;
  const prims: Prim[] = [];
  // Lente convergente: più spessa al centro.
  prims.push(segmento(P(x0, conv), P(384, conv), 'tenue', 1.2));
  prims.push({ t: 'ellisse', c: P(x, conv), rx: 9, ry: 54, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  for (const hh of altezze) {
    const H = P(x, conv + hh);
    prims.push(freccia(P(x0, conv + hh), H, 'arancio', 1.8));
    const F2 = P(x + f, conv);
    prims.push(freccia(H, allaX(H, F2, x + 1.7 * f), 'arancio', 1.6));
  }
  // Lente divergente: più sottile al centro.
  prims.push(segmento(P(x0, div), P(384, div), 'tenue', 1.2));
  const t = div - 54;
  const b = div + 54;
  prims.push({ t: 'path', d: `M ${x - 11} ${t} L ${x + 11} ${t} Q ${x + 1} ${div} ${x + 11} ${b} L ${x - 11} ${b} Q ${x - 1} ${div} ${x - 11} ${t} Z`, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  for (const hh of altezze) {
    const H = P(x, div + hh);
    prims.push(freccia(P(x0, div + hh), H, 'arancio', 1.8));
    const Fd = P(x - f, div);
    const u = unita({ x: H.x - Fd.x, y: H.y - Fd.y });
    prims.push(freccia(H, somma(H, u, 0.9 * f), 'arancio', 1.6));
    prims.push(segmento(Fd, H, 'tenue', 1, true));
  }
  for (const [yy, segni] of [[conv, [1, -1]], [div, [-1, 1]]] as [number, number[]][]) {
    for (const s of segni) {
      prims.push(pallino(P(x + s * f, yy), 3.2, 'rosso', 'rosso'));
    }
  }
  prims.push(scritta(x + f, conv + 11, "F′", { corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(x - f, conv + 11, 'F', { corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(x - f - 8, div + 11, 'F', { corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(x + f, div + 11, "F′", { corpo: 10, tinta: 'rosso' }));
  prims.push(...doppia(P(x, conv + 66), P(x + f, conv + 66), 'tenue'));
  prims.push(scritta(x + f / 2, conv + 78, 'f', { corpo: 11 }));
  prims.push(scritta(16, 12, '', { chiave: 'fis.p8.convergente', corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(16, 158, '', { chiave: 'fis.p8.divergente', corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(384, 12, '', { chiave: 'fis.p8.potenza', corpo: 11, peso: 'normale', ancora: 'fine' }));
  registra('fis-p8-lenti', fig(400, 306, prims, 'fis.p8.lentiDid'));
}

// Dove si forma l'immagine della lente convergente (equazione delle lenti sottili).
export function immagineLente(): { di: number; hi: number } {
  const { f, d0, h0 } = DATI_P8B.immagine;
  const di = 1 / (1 / f - 1 / d0);
  return { di, hi: (-h0 * di) / d0 };
}
// Come una lente forma un'immagine: tre raggi dalla cima dell'oggetto.
{
  const { x, asse, f, d0, h0 } = DATI_P8B.immagine;
  const { di, hi } = immagineLente();
  const T = P(x - d0, asse - h0);
  const I = P(x + di, asse - hi);
  const prims: Prim[] = [];
  prims.push(segmento(P(12, asse), P(388, asse), 'tenue', 1.2));
  prims.push({ t: 'ellisse', c: P(x, asse), rx: 8, ry: 72, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  // Raggio 1: parallelo all'asse, poi per F′.
  const H1 = P(x, T.y);
  prims.push(segmento(T, H1, 'arancio', 1.8));
  prims.push(freccia(H1, allaX(H1, I, x + di + 36), 'arancio', 1.8));
  // Raggio 2: per il centro, dritto.
  prims.push(freccia(T, allaX(T, I, x + di + 36), 'verde', 1.8));
  // Raggio 3: per F, poi parallelo all'asse.
  const H3 = allaX(T, P(x - f, asse), x);
  prims.push(segmento(T, H3, 'viola', 1.8));
  prims.push(freccia(H3, P(x + di + 36, H3.y), 'viola', 1.8));
  prims.push(freccia(P(T.x, asse), T, 'rosso', 3));
  prims.push(freccia(P(I.x, asse), I, 'rosso', 3));
  for (const s of [-1, 1]) prims.push(pallino(P(x + s * f, asse), 3.2, 'rosso', 'rosso'));
  prims.push(scritta(x - f, asse - 12, 'F', { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(x + f + 12, asse - 11, "F′", { corpo: 11, tinta: 'rosso' }));
  prims.push(...doppia(P(T.x, 236), P(x, 236), 'tenue'));
  prims.push(...doppia(P(x, 236), P(I.x, 236), 'tenue'));
  prims.push(scritta((T.x + x) / 2, 248, 'd₀', { corpo: 11 }));
  prims.push(scritta((x + I.x) / 2, 248, 'dᵢ', { corpo: 11 }));
  prims.push(scritta(T.x, T.y - 12, '', { chiave: 'fis.p8.oggetto', corpo: 11, peso: 'normale' }));
  prims.push(scritta(322, 112, '', { chiave: 'fis.p8.immagineReale', corpo: 11, peso: 'normale', ancora: 'mezzo' }));
  prims.push(segmento(P(318, 120), P(I.x + 4, asse + 12), 'tenue', 1));
  registra('fis-p8-immagine-lente', fig(400, 258, prims, 'fis.p8.immagineDid'));
}

// L'occhio: cornea e cristallino lavorano come una sola lente e formano sulla retina un'immagine reale e capovolta.
export function puntoRetina(): { Q: V; asse: V } {
  const { bulbo, lente, oggetto } = DATI_P8B.occhio;
  const Cc = P(lente, bulbo.y);
  const T = P(oggetto.x, oggetto.cima);
  const Q = esceDalCerchio(Cc, unita({ x: Cc.x - T.x, y: Cc.y - T.y }), bulbo, bulbo.r);
  return { Q, asse: P(bulbo.x + bulbo.r, bulbo.y) };
}
{
  const { bulbo, lente, oggetto } = DATI_P8B.occhio;
  const { Q, asse: R0 } = puntoRetina();
  const T = P(oggetto.x, oggetto.cima);
  const Cc = P(lente, bulbo.y);
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c: P(bulbo.x, bulbo.y), r: bulbo.r, riempi: 'pienoViola', bordo: 'base', spessore: 1.6 });
  prims.push(arco(P(bulbo.x, bulbo.y), bulbo.r, -58, 58, 'rosso', 4));
  prims.push(arco(P(lente + 22, bulbo.y), 36, 130, 230, 'blu', 2.4));
  prims.push({ t: 'ellisse', c: Cc, rx: 10, ry: 26, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  prims.push(segmento(P(lente - 4, bulbo.y - 46), P(lente - 4, bulbo.y - 30), 'inchiostroTenue', 4));
  prims.push(segmento(P(lente - 4, bulbo.y + 30), P(lente - 4, bulbo.y + 46), 'inchiostroTenue', 4));
  prims.push(rettangolo(bulbo.x + bulbo.r - 2, bulbo.y + 8, 394, bulbo.y + 22, 'ocra'));
  // Due raggi dalla cima dell'oggetto: uno per il centro della lente, uno per il bordo; si incontrano sulla retina.
  const H = P(lente, bulbo.y - 20);
  prims.push(segmento(T, Cc, 'arancio', 1.6));
  prims.push(segmento(Cc, Q, 'arancio', 1.6));
  prims.push(segmento(T, H, 'arancio', 1.6));
  prims.push(segmento(H, Q, 'arancio', 1.6));
  prims.push(freccia(P(T.x, bulbo.y), T, 'verde', 3));
  prims.push(freccia(R0, Q, 'verde', 3));
  prims.push(scritta(T.x, bulbo.y + 14, '', { chiave: 'fis.p8.oggetto', corpo: 11, peso: 'normale' }));
  prims.push(scritta(lente - 30, 40, '', { chiave: 'fis.p8.cornea', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(lente - 28, 46), P(lente - 15, 98), 'tenue', 1));
  prims.push(scritta(lente + 14, 24, '', { chiave: 'fis.p8.iride', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  prims.push(segmento(P(lente + 6, 30), P(lente - 3, 82), 'tenue', 1));
  prims.push(scritta(lente - 20, 222, '', { chiave: 'fis.p8.cristallino', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  prims.push(segmento(P(lente - 16, 214), P(lente - 2, 157), 'tenue', 1));
  prims.push(scritta(bulbo.x + 64, 28, '', { chiave: 'fis.p8.retina', corpo: 10, peso: 'normale', tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(394, bulbo.y + 36, '', { chiave: 'fis.p8.nervoOttico', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(bulbo.x + 20, 240, '', { chiave: 'fis.p8.capovolta', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  registra('fis-p8-occhio', fig(400, 252, prims, 'fis.p8.occhioDid'));
}

// ---------------------------------------------------------------------------
// Blocco C (lezioni 811–814)
// ---------------------------------------------------------------------------
// Fonti: OpenStax, College Physics 2e, 26.2 (l'occhio miope fa incrociare i raggi di un oggetto lontano davanti alla retina e si
// corregge con una lente divergente; l'occhio ipermetrope non fa incontrare sulla retina i raggi di un oggetto vicino e si corregge
// con una lente convergente; gli occhiali stanno poco davanti all'occhio), 26.3 (un oggetto blu sotto luce rossa pura sembra nero;
// rosso e verde danno il giallo, tutti e tre il bianco), 26.4 (microscopio: l'obiettivo dà un'immagine reale, capovolta e più
// grande, l'oculare fa da lente d'ingrandimento), 26.5 (telescopio: M = −f_ob : f_oc), 27.3 (doppia fenditura: chiaro dove i due
// cammini differiscono di un numero intero di lunghezze d'onda, scuro a metà), 27.8 (due filtri perpendicolari non lasciano passare
// la luce).
export const DATI_P8C = {
  // 811: occhi schematici: bulbo di raggio 40, lente 32 prima del centro, quindi 72 dalla lente alla retina; occhiali 14 prima della
  // lente. Miopia: anche rilassato l'occhio ha f = 50, troppo poco; ipermetropia: anche con tutto l'accomodamento f = 62, e l'oggetto
  // vicino sta a 100 dalla lente.
  difetti: { r: 40, lente: 32, occhiali: 14, alto: 18, colonne: [150, 350], righe: [80, 212], fMiope: 50, fIper: 62, vicino: 100 },
  // 812: luce bianca (rosso, verde, blu) su un oggetto blu, poi luce rossa sullo stesso oggetto; sotto, luci colorate sommate.
  colori: { oggetti: [100, 300], cima: 130, largo: 54, alto: 30, file: 228 },
  // 813: microscopio con obiettivo f = 30 e oggetto a 40 (immagine a 120, alta tre volte tanto), oculare f = 50 a 40 dall'immagine;
  // telescopio con obiettivo f = 150 e oculare f = 30: M = 150 : 30 = 5.
  microscopio: { asse: 72, oggetto: 70, h0: 8, obiettivo: 110, fOb: 30, oculare: 270, fOc: 50, fine: 338 },
  telescopio: { asse: 222, obiettivo: 60, fOb: 150, fOc: 30, pendenza: 0.12, altezze: [-20, 0, 20], fine: 278 },
  // 814: doppia fenditura con λ = 12, fenditure a d = 40, schermo a 200 dalle fenditure; sotto, due filtri incrociati.
  onda: { lambda: 12, d: 40, barriera: 120, centro: 110, schermo: 320, archi: 8, mezzo: 95 },
  filtri: { asse: 290, primo: 116, secondo: 226 },
};

// Una lente sottile cambia la pendenza m di un raggio che la attraversa a distanza s dall'asse: m' = m − s : f.
export const lenteSottile = (s: number, m: number, f: number): number => m - s / f;

// 811: i due occhi del disegno e le lenti degli occhiali che li correggono.
export function occhialiDifetti(): { retina: number; remoto: number; fDiv: number; prossimo: number; fConv: number } {
  const { lente, occhiali, fMiope, fIper, vicino, r } = DATI_P8C.difetti;
  const retina = lente + r;
  const remoto = 1 / (1 / fMiope - 1 / retina);
  const prossimo = 1 / (1 / fIper - 1 / retina);
  const fDiv = -(remoto - occhiali);
  const fConv = 1 / (1 / (vicino - occhiali) - 1 / (prossimo - occhiali));
  return { retina, remoto, fDiv, prossimo, fConv };
}
// I punti di un raggio (sopra o sotto l'asse) dall'inizio alla retina.
export function raggioOcchio(cx: number, cy: number, miope: boolean, conOcchiali: boolean, segno: 1 | -1): V[] {
  const { r, lente, occhiali, alto, fMiope, fIper, vicino } = DATI_P8C.difetti;
  const { fDiv, fConv } = occhialiDifetti();
  const L = cx - lente;
  const G = L - occhiali;
  const punti: V[] = [];
  let s: number;
  let m: number;
  if (miope) {
    punti.push(P(cx - 140, cy + segno * alto));
    s = segno * alto;
    m = 0;
    if (conOcchiali) {
      punti.push(P(G, cy + s));
      m = lenteSottile(s, m, fDiv);
      s += m * occhiali;
    }
  } else {
    const S = P(L - vicino, cy);
    punti.push(S);
    if (conOcchiali) {
      s = segno * alto;
      m = s / (vicino - occhiali);
      punti.push(P(G, cy + s));
      m = lenteSottile(s, m, fConv);
      s += m * occhiali;
    } else {
      s = segno * alto;
      m = s / vicino;
    }
  }
  punti.push(P(L, cy + s));
  m = lenteSottile(s, m, miope ? fMiope : fIper);
  punti.push(esceDalCerchio(P(L, cy + s), unita({ x: 1, y: m }), P(cx, cy), r));
  return punti;
}
// Miopia e ipermetropia, senza e con gli occhiali.
{
  const { r, lente, occhiali, colonne, righe } = DATI_P8C.difetti;
  const prims: Prim[] = [];
  righe.forEach((cy, riga) => {
    const miope = riga === 0;
    colonne.forEach((cx, colonna) => {
      const con = colonna === 1;
      const L = cx - lente;
      const G = L - occhiali;
      prims.push({ t: 'cerchio', c: P(cx, cy), r, riempi: 'pienoViola', bordo: 'base', spessore: 1.4 });
      prims.push(arco(P(cx, cy), r, -50, 50, 'rosso', 3.5));
      prims.push({ t: 'ellisse', c: P(L, cy), rx: 5, ry: 20, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
      if (con) {
        const t = cy - 26;
        const b = cy + 26;
        if (miope) prims.push({ t: 'path', d: `M ${G - 6} ${t} L ${G + 6} ${t} Q ${G + 1} ${cy} ${G + 6} ${b} L ${G - 6} ${b} Q ${G - 1} ${cy} ${G - 6} ${t} Z`, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
        else prims.push({ t: 'ellisse', c: P(G, cy), rx: 6, ry: 26, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
        prims.push(scritta(G, cy - 48, '', { chiave: miope ? 'fis.p8.divergente' : 'fis.p8.convergente', corpo: 10, peso: 'normale' }));
      }
      for (const segno of [-1, 1] as const) {
        const punti = raggioOcchio(cx, cy, miope, con, segno);
        for (let i = 0; i + 1 < punti.length; i++) prims.push(segmento(punti[i], punti[i + 1], 'arancio', 1.6));
      }
      if (!miope) prims.push(pallino(P(L - DATI_P8C.difetti.vicino, cy), 3.2, 'rosso', 'rosso'));
    });
    prims.push(scritta(200, cy + 56, '', { chiave: miope ? 'fis.p8.miopia' : 'fis.p8.ipermetropia', corpo: 11 }));
  });
  prims.push(scritta(100, 12, '', { chiave: 'fis.p8.senzaOcchiali', corpo: 11 }));
  prims.push(scritta(300, 12, '', { chiave: 'fis.p8.conOcchiali', corpo: 11 }));
  registra('fis-p8-difetti', fig(400, 280, prims, 'fis.p8.difettiDid'));
}

// 812: il colore di un oggetto dipende da quello che riflette e dalla luce che lo illumina.
{
  const { oggetti, cima, largo, alto, file } = DATI_P8C.colori;
  const prims: Prim[] = [];
  const dir = unita({ x: 1, y: 2.2 });
  oggetti.forEach((ox, i) => {
    const bianca = i === 0;
    const lampada = P(ox - 66, 50);
    prims.push(pallino(lampada, 12, bianca ? 'giallo' : 'rosso', bianca ? 'ocra' : 'rosso'));
    prims.push(scritta(ox - 50, 24, '', { chiave: bianca ? 'fis.p8.luceBianca' : 'fis.p8.luceRossa', corpo: 10, peso: 'normale' }));
    const tinte: Tinta[] = bianca ? ['rosso', 'verde', 'blu'] : ['rosso'];
    tinte.forEach((tinta, k) => {
      const arrivo = P(ox - 20 + 12 * k, cima - 2);
      prims.push(freccia(somma(arrivo, dir, -70), arrivo, tinta, 2));
    });
    prims.push(rettangolo(ox - largo / 2, cima, ox + largo / 2, cima + alto, bianca ? 'blu' : 'inchiostro', 'base', 1.4));
    prims.push(...occhio(P(ox + 76, 70)));
    if (bianca) prims.push(freccia(P(ox + 14, cima - 2), P(ox + 62, 80), 'blu', 2));
    prims.push(scritta(ox, cima + alto + 16, '', { chiave: bianca ? 'fis.p8.sembraBlu' : 'fis.p8.sembraNero', corpo: 10 }));
  });
  prims.push(scritta(200, file - 28, '', { chiave: 'fis.p8.mescolare', corpo: 11 }));
  const gruppi: [number, Tinta[]][] = [[40, ['rosso', 'verde', 'giallo']], [190, ['rosso', 'verde', 'blu', 'chiaro']]];
  for (const [x0, tinte] of gruppi) {
    tinte.forEach((tinta, k) => {
      const x = x0 + 48 * k;
      prims.push(pallino(P(x, file), 11, tinta, tinta === 'chiaro' ? 'inchiostroTenue' : tinta));
      if (k > 0) prims.push(scritta(x - 24, file, k === tinte.length - 1 ? '=' : '+', { corpo: 16 }));
    });
  }
  registra('fis-p8-colori', fig(400, 250, prims, 'fis.p8.coloriDid'));
}

// 813: il microscopio (obiettivo e oculare) e il telescopio (M = f_ob : f_oc).
export function microscopio(): { di: number; hi: number; d0e: number; die: number; mo: number; me: number } {
  const { oggetto, h0, obiettivo, fOb, oculare, fOc } = DATI_P8C.microscopio;
  const d0 = obiettivo - oggetto;
  const di = 1 / (1 / fOb - 1 / d0);
  const hi = (-h0 * di) / d0;
  const d0e = oculare - (obiettivo + di);
  const die = 1 / (1 / fOc - 1 / d0e);
  return { di, hi, d0e, die, mo: -di / d0, me: -die / d0e };
}
export function raggiTelescopio(): { punti: V[]; uscita: number }[] {
  const { asse, obiettivo, fOb, fOc, pendenza, altezze, fine } = DATI_P8C.telescopio;
  const oculare = obiettivo + fOb + fOc;
  return altezze.map((h) => {
    const H = P(obiettivo, asse + h);
    const inizio = P(10, asse + h - pendenza * (obiettivo - 10));
    const m1 = lenteSottile(h, pendenza, fOb);
    const E = P(oculare, H.y + m1 * (oculare - obiettivo));
    const m2 = lenteSottile(E.y - asse, m1, fOc);
    return { punti: [inizio, H, E, P(fine, E.y + m2 * (fine - oculare))], uscita: m2 };
  });
}
{
  const M = DATI_P8C.microscopio;
  const { di, hi, d0e, die, me } = microscopio();
  const prims: Prim[] = [];
  const a = M.asse;
  prims.push(segmento(P(20, a), P(330, a), 'tenue', 1.2));
  prims.push({ t: 'ellisse', c: P(M.obiettivo, a), rx: 6, ry: 22, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  prims.push({ t: 'ellisse', c: P(M.oculare, a), rx: 6, ry: 40, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  const T = P(M.oggetto, a - M.h0);
  const I = P(M.obiettivo + di, a - hi);
  const V0 = P(M.oculare + die, a - hi * me);
  const H1 = P(M.obiettivo, T.y);
  for (const [primo, dopo] of [[H1, I], [T, I]] as [V, V][]) {
    if (primo !== T) prims.push(segmento(T, primo, 'arancio', 1.6));
    const E = allaX(primo, dopo, M.oculare);
    prims.push(segmento(primo, E, 'arancio', 1.6));
    prims.push(freccia(E, allaX(V0, E, M.fine), 'arancio', 1.6));
  }
  void d0e;
  prims.push(freccia(P(T.x, a), T, 'rosso', 2.6));
  prims.push(freccia(P(I.x, a), I, 'rosso', 2.6));
  prims.push(...occhio(P(M.fine + 12, 76)));
  prims.push(scritta(12, 14, '', { chiave: 'fis.p8.microscopio', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(M.obiettivo, 40, '', { chiave: 'fis.p8.obiettivo', corpo: 10, peso: 'normale' }));
  prims.push(scritta(M.oculare, 22, '', { chiave: 'fis.p8.oculare', corpo: 10, peso: 'normale' }));
  prims.push(scritta(T.x, a + 14, '', { chiave: 'fis.p8.oggetto', corpo: 10, peso: 'normale' }));
  prims.push(scritta(I.x, a + 52, '', { chiave: 'fis.p8.immagineReale', corpo: 10, peso: 'normale' }));
  // Il telescopio.
  const Tl = DATI_P8C.telescopio;
  const oculare = Tl.obiettivo + Tl.fOb + Tl.fOc;
  const b = Tl.asse;
  prims.push(segmento(P(20, b), P(Tl.fine - 4, b), 'tenue', 1.2));
  prims.push({ t: 'ellisse', c: P(Tl.obiettivo, b), rx: 6, ry: 30, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  prims.push({ t: 'ellisse', c: P(oculare, b), rx: 5, ry: 30, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  for (const { punti } of raggiTelescopio()) {
    prims.push(segmento(punti[0], punti[1], 'giallo', 1.6));
    prims.push(segmento(punti[1], punti[2], 'giallo', 1.6));
    prims.push(freccia(punti[2], punti[3], 'giallo', 1.6));
  }
  prims.push(...occhio(P(Tl.fine + 12, b)));
  prims.push(scritta(12, 158, '', { chiave: 'fis.p8.telescopio', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(Tl.obiettivo, 182, '', { chiave: 'fis.p8.obiettivo', corpo: 10, peso: 'normale' }));
  prims.push(scritta(oculare, 182, '', { chiave: 'fis.p8.oculare', corpo: 10, peso: 'normale' }));
  prims.push(scritta(12, 268, '', { chiave: 'fis.p8.stellaLontana', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  const fuoco = Tl.obiettivo + Tl.fOb;
  prims.push(...doppia(P(Tl.obiettivo, 284), P(fuoco, 284), 'tenue'));
  prims.push(...doppia(P(fuoco, 284), P(oculare, 284), 'tenue'));
  prims.push(scritta((Tl.obiettivo + fuoco) / 2, 296, String(Tl.fOb), { corpo: 11 }));
  prims.push(scritta((fuoco + oculare) / 2, 296, String(Tl.fOc), { corpo: 11 }));
  prims.push(scritta(330, 296, '', { chiave: 'fis.p8.ingrandTel', corpo: 11 }));
  registra('fis-p8-strumenti', fig(400, 306, prims, 'fis.p8.strumentiDid'));
}

// 814: dove i due cammini dalle fenditure differiscono di k lunghezze d'onda (k intero: chiaro; k e mezzo: scuro). Calcolo esatto,
// senza l'approssimazione d · sin θ = m · λ: restituisce l'altezza del punto dello schermo sopra il centro.
export function frangia(k: number): number {
  const { lambda, d, barriera, centro, schermo } = DATI_P8C.onda;
  const L = schermo - barriera;
  const diff = (y: number) => Math.hypot(L, y - (centro + d / 2)) - Math.hypot(L, y - (centro - d / 2));
  let alto = centro - 400;
  let basso = centro;
  for (let i = 0; i < 80; i++) {
    const m = (alto + basso) / 2;
    if (diff(m) > k * lambda) alto = m;
    else basso = m;
  }
  return (alto + basso) / 2;
}
{
  const { lambda, d, barriera, centro, schermo, archi, mezzo } = DATI_P8C.onda;
  const prims: Prim[] = [];
  const s1 = P(barriera, centro - d / 2);
  const s2 = P(barriera, centro + d / 2);
  for (let j = 1; j <= 6; j++) prims.push(segmento(P(barriera - lambda * j, centro - 40), P(barriera - lambda * j, centro + 40), 'rosso', 1.2));
  prims.push(segmento(P(barriera, 30), P(barriera, s1.y - 4), 'base', 3));
  prims.push(segmento(P(barriera, s1.y + 4), P(barriera, s2.y - 4), 'base', 3));
  prims.push(segmento(P(barriera, s2.y + 4), P(barriera, 190), 'base', 3));
  for (const s of [s1, s2]) for (let k = 1; k <= archi; k++) prims.push(arco(s, lambda * k, -55, 55, 'rosso', 1));
  prims.push(rettangolo(schermo, centro - mezzo, schermo + 10, centro + mezzo, 'inchiostro', 'base', 1));
  const chiaro1 = frangia(1);
  const scuro = frangia(0.5);
  for (const y of [chiaro1, centro, 2 * centro - chiaro1]) prims.push(rettangolo(schermo, y - 9, schermo + 10, y + 9, 'rosso', 'rosso', 1));
  prims.push(segmento(s1, P(schermo, chiaro1), 'tenue', 1, true));
  prims.push(segmento(s2, P(schermo, chiaro1), 'tenue', 1, true));
  prims.push(scritta(8, 20, '', { chiave: 'fis.p8.unColore', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(barriera, 204, '', { chiave: 'fis.p8.fenditure', corpo: 10, peso: 'normale' }));
  prims.push(scritta(schermo + 5, centro + mezzo + 12, '', { chiave: 'fis.p8.schermo', corpo: 10, peso: 'normale' }));
  prims.push(scritta(schermo + 16, chiaro1, '', { chiave: 'fis.p8.chiaro', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(schermo + 16, scuro, '', { chiave: 'fis.p8.scuro', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  // Due filtri incrociati.
  const { asse, primo, secondo } = DATI_P8C.filtri;
  const stella = P(40, asse);
  for (const ang of [0, 45, 90, 135]) {
    const v = dirGradi(ang);
    prims.push(...doppia(somma(stella, v, -15), somma(stella, v, 15), 'arancio', 1.6));
  }
  prims.push(freccia(P(62, asse), P(primo - 8, asse), 'arancio', 1.6));
  prims.push(freccia(P(primo + 8, asse), P(secondo - 8, asse), 'arancio', 1.6));
  prims.push(...doppia(P(170, asse - 16), P(170, asse + 16), 'arancio', 1.6));
  for (const [x, verticale] of [[primo, true], [secondo, false]] as [number, boolean][]) {
    prims.push(rettangolo(x - 6, asse - 28, x + 6, asse + 28, 'pienoOcra', 'ocra', 1.2));
    for (const k of [-1, 0, 1]) {
      if (verticale) prims.push(segmento(P(x + 3 * k, asse - 24), P(x + 3 * k, asse + 24), 'ocra', 1));
      else prims.push(segmento(P(x - 3, asse + 12 * k), P(x + 3, asse + 12 * k), 'ocra', 1));
    }
    prims.push(scritta(x, asse + 42, '', { chiave: verticale ? 'fis.p8.filtroV' : 'fis.p8.filtroO', corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(8, asse - 40, '', { chiave: 'fis.p8.nonPolarizzata', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(170, asse - 28, '', { chiave: 'fis.p8.polarizzata', corpo: 10, peso: 'normale' }));
  prims.push(scritta(300, asse, '', { chiave: 'fis.p8.nessunaLuce', corpo: 10, peso: 'normale' }));
  registra('fis-p8-onda-luce', fig(400, 344, prims, 'fis.p8.ondaDid'));
}

// ---------------------------------------------------------------------------
// Ripasso 890: sei riquadri attorno all'ellisse « Parte 8 », come fis-p7-mappa: ogni blocco ha il suo nome e le sue lezioni.
export const MAPPA_P8 = {
  blocchi: [
    { chiave: 'fis.p8.bLuce', lezioni: 'fis.p8.lezLuce', numeri: [1, 2], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p8.bSpecchi', lezioni: 'fis.p8.lezSpecchi', numeri: [3, 4], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p8.bRifrazione', lezioni: 'fis.p8.lezRifrazione', numeri: [5, 6, 7], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p8.bLenti', lezioni: 'fis.p8.lezLenti', numeri: [8, 9], riempi: 'pieno', bordo: 'celeste' },
    { chiave: 'fis.p8.bVista', lezioni: 'fis.p8.lezVista', numeri: [10, 11, 12], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p8.bStrumenti', lezioni: 'fis.p8.lezStrumenti', numeri: [13, 14], riempi: 'pienoRosso', bordo: 'rosso' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P8;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p8.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, x + largo / 2, y + alto / 2, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p8-mappa', fig(400, 340, prims, 'fis.p8.mappaDid'));
}
