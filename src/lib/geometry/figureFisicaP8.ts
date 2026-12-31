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
  prims.push(scritta(172, pr.entra.y + 13, '', { chiave: 'fis.p8.luceSole', corpo: 10, peso: 'normale', ancora: 'inizio' }));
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
