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
