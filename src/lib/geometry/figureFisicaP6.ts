// Le figure del corso completo di fisica, parte 6 « Termologia e termodinamica »
// (fis-p6-* nelle lezioni, es-fis-p6-* negli esercizi).
//
// Stesse regole delle parti 1–5:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p6.*); numeri interi e simboli restano testo,
//    i numeri con la virgola stanno nelle chiavi;
//  · le misure disegnate sono vere: le frecce delle velocità sono lunghe in proporzione a √T, le
//    scale dei termometri e dei grafici sono lineari, le barre in proporzione ai millimetri;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P6A, così i test li rileggono.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';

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
const rettangolo = (x: number, y: number, w: number, h: number, riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6, tratteggio = false): Prim =>
  ({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore, chiusa: true, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 601–605)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 13.4 (l'energia cinetica media di una molecola è (3/2) · k · T: dipende solo dalla
// temperatura assoluta; la velocità tipica cresce con √T), 13.1 (scale Celsius, Fahrenheit e Kelvin; 0 °C = 32 °F, 100 °C =
// 212 °F; la temperatura ambiente, 25 °C = 77 °F; il corpo umano, 37,0 °C = 98,6 °F; il principio zero) e 13.2 (Δl = α · l ·
// ΔT, tabella 13.2 dei coefficienti a 20 °C; il serbatoio d'acciaio di 60,0 L pieno di benzina scaldato da 15 a 35 °C perde
// 1,10 L; l'acqua è più densa a 4 °C, e sotto il ghiaccio di uno stagno i pesci vivono nell'acqua a 4 °C). Le sbarre di 1 m
// scaldate di 100 °C e le due tazze d'acqua a 80 e a 20 °C sono conti nostri.
export const DATI_P6A = {
  particelle: { temperature: [300, 600, 300], quante: [6, 6, 12], pxBase: 20 },
  termometro: { base: 230, pxGrado: 1.8, segni: [0, 25, 37, 100], liquido: 25 },
  equilibrio: { calda: 80, fredda: 20, tau: 2, minuti: 10, pxMinuto: 30, pxGrado: 1.8 },
  dilatazione: {
    lunghezza: 1,
    salto: 100,
    pxMm: 80,
    materiali: [
      { chiave: 'fis.p6.alluminio', alfa: 25e-6, mm: 'fis.p6.mm25' },
      { chiave: 'fis.p6.rame', alfa: 17e-6, mm: 'fis.p6.mm17' },
      { chiave: 'fis.p6.acciaio', alfa: 12e-6, mm: 'fis.p6.mm12' },
      { chiave: 'fis.p6.vetro', alfa: 9e-6, mm: 'fis.p6.mm09' },
      { chiave: 'fis.p6.pyrex', alfa: 3e-6, mm: 'fis.p6.mm03' },
      { chiave: 'fis.p6.invar', alfa: 0.9e-6, mm: 'fis.p6.mm009' },
    ],
  },
  serbatoio: { litri: 60, da: 15, a: 35, betaBenzina: 950e-6, betaAcciaio: 35e-6 },
};

// L'energia interna: tre scatole di gas. La seconda ha la temperatura doppia (in kelvin): l'energia cinetica media
// raddoppia e le frecce delle velocità sono √2 volte più lunghe. La terza ha la stessa temperatura della prima ma il
// doppio delle particelle: stesse frecce, energia interna doppia.
export const PARTICELLE = { x: [10, 142, 274], y: 32, largo: 116, alto: 104, r: 5, righe: [150, 168] };
const POSTI: [number, number][] = [
  [0.2, 0.26], [0.56, 0.2], [0.84, 0.46], [0.24, 0.72], [0.62, 0.76], [0.48, 0.48],
  [0.82, 0.18], [0.14, 0.5], [0.4, 0.86], [0.86, 0.82], [0.36, 0.14], [0.7, 0.52],
];
const DIREZIONI = [20, 140, 250, 330, 75, 200, 110, 300, 40, 170, 260, 10];
{
  const { temperature, quante, pxBase } = DATI_P6A.particelle;
  const { x, y, largo, alto, r, righe } = PARTICELLE;
  const prims: Prim[] = [];
  const sotto: [string, string | null][] = [['fis.p6.partenza', null], ['fis.p6.ecDoppia', 'fis.p6.eiDoppia'], ['fis.p6.ecStessa', 'fis.p6.eiDoppia']];
  temperature.forEach((T, i) => {
    const x0 = x[i];
    const caldo = T > temperature[0];
    prims.push(scritta(x0 + largo / 2, y - 14, `${T} K`, { corpo: 12 }));
    prims.push(rettangolo(x0, y, largo, alto, undefined, 'base', 1.6));
    const lungo = pxBase * Math.sqrt(T / temperature[0]);
    for (let k = 0; k < quante[i]; k++) {
      const [fx, fy] = POSTI[k];
      const c = P(d1(x0 + 14 + fx * (largo - 28)), d1(y + 14 + fy * (alto - 28)));
      const a = (DIREZIONI[k] * Math.PI) / 180;
      prims.push(freccia(c, P(c.x + lungo * Math.cos(a), c.y - lungo * Math.sin(a)), 'verde', 1.6));
      prims.push({ t: 'cerchio', c, r, riempi: caldo ? 'pienoRosso' : 'pieno', bordo: caldo ? 'rosso' : 'blu', spessore: 1.2 });
    }
    const [k1, k2] = sotto[i];
    prims.push(scritta(x0 + largo / 2, righe[0], '', { chiave: k1, corpo: 10 }));
    if (k2) prims.push(scritta(x0 + largo / 2, righe[1], '', { chiave: k2, corpo: 10, peso: 'normale' }));
  });
  registra('fis-p6-particelle', fig(400, 184, prims, 'fis.p6.particelleDid'));
}

// Il termometro con le due scale: 1,8 punti per grado Celsius, cioè 1 punto per grado Fahrenheit. A sinistra i gradi
// Celsius con che cosa succede a quella temperatura, a destra gli stessi punti in gradi Fahrenheit.
export const TERMOMETRO = { x: 200, tubo: 8, cima: 36, bulbo: { y: 262, r: 13 }, tacca: 10, sinistra: 182, destra: 218, nomi: 14 };
export const yCelsius = (t: number): number => d1(DATI_P6A.termometro.base - t * DATI_P6A.termometro.pxGrado);
export const fahrenheit = (t: number): number => (9 / 5) * t + 32;
{
  const { segni, liquido } = DATI_P6A.termometro;
  const { x, tubo, cima, bulbo, tacca, sinistra, destra, nomi } = TERMOMETRO;
  const prims: Prim[] = [];
  const nome: Record<number, string> = { 0: 'fis.p6.ghiaccioFonde', 25: 'fis.p6.ambiente', 37: 'fis.p6.corpo', 100: 'fis.p6.acquaBolle' };
  const gradiF: Record<number, string> = { 0: '32 °F', 25: '77 °F', 100: '212 °F' };
  prims.push(scritta(sinistra - 22, 16, 'Celsius', { corpo: 11, ancora: 'fine' }));
  prims.push(scritta(destra + 22, 16, 'Fahrenheit', { corpo: 11, ancora: 'inizio' }));
  prims.push({ t: 'poly', punti: [P(x - tubo, bulbo.y - bulbo.r + 2), P(x - tubo, cima), P(x + tubo, cima), P(x + tubo, bulbo.y - bulbo.r + 2)], bordo: 'base', spessore: 1.6, chiusa: false });
  prims.push(rettangolo(x - tubo / 2, yCelsius(liquido), tubo, d1(bulbo.y - yCelsius(liquido)), 'pienoRosso', 'rosso', 1));
  prims.push({ t: 'cerchio', c: P(x, bulbo.y), r: bulbo.r, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.4 });
  for (const t of segni) {
    const y = yCelsius(t);
    prims.push(segmento(P(x - tubo - tacca, y), P(x - tubo, y), 'base', 1.4));
    prims.push(segmento(P(x + tubo, y), P(x + tubo + tacca, y), 'base', 1.4));
    prims.push(scritta(sinistra - 4, y, `${t} °C`, { corpo: 11, ancora: 'fine' }));
    if (gradiF[t]) prims.push(scritta(destra + 4, y, gradiF[t], { corpo: 11, ancora: 'inizio' }));
    else prims.push(scritta(destra + 4, y, '', { chiave: 'fis.p6.f986', corpo: 11, ancora: 'inizio' }));
    prims.push(scritta(nomi, y, '', { chiave: nome[t], corpo: 10, peso: 'normale', ancora: 'inizio' }));
  }
  registra('fis-p6-termometro', fig(400, 286, prims, 'fis.p6.termometroDid'));
}

// L'equilibrio termico: due quantità uguali d'acqua, a 80 e a 20 °C, in un recipiente isolato. La calda scende, la fredda
// sale, e in ogni istante la loro media è 50 °C: quello che una perde, l'altra guadagna.
export const EQUILIBRIO = { o: { x: 52, y: 222 } };
export const tempCalda = (min: number): number => {
  const { calda, fredda, tau } = DATI_P6A.equilibrio;
  return (calda + fredda) / 2 + ((calda - fredda) / 2) * Math.exp(-min / tau);
};
export const tempFredda = (min: number): number => {
  const { calda, fredda, tau } = DATI_P6A.equilibrio;
  return (calda + fredda) / 2 - ((calda - fredda) / 2) * Math.exp(-min / tau);
};
{
  const { calda, fredda, minuti, pxMinuto, pxGrado } = DATI_P6A.equilibrio;
  const { o } = EQUILIBRIO;
  const X = (m: number): number => d1(o.x + m * pxMinuto);
  const Y = (t: number): number => d1(o.y - t * pxGrado);
  const prims: Prim[] = [];
  prims.push(freccia(o, P(X(minuti) + 14, o.y), 'base', 1.4));
  prims.push(freccia(o, P(o.x, Y(100) - 14), 'base', 1.4));
  for (let m = 0; m <= minuti; m += 2) {
    prims.push(segmento(P(X(m), o.y), P(X(m), o.y + 4), 'base', 1.2));
    prims.push(scritta(X(m), o.y + 14, String(m), { corpo: 10, peso: 'normale' }));
  }
  for (let t = 0; t <= 100; t += 20) {
    prims.push(segmento(P(o.x - 4, Y(t)), P(o.x, Y(t)), 'base', 1.2));
    prims.push(scritta(o.x - 8, Y(t), String(t), { corpo: 10, peso: 'normale', ancora: 'fine' }));
  }
  prims.push(scritta(X(minuti) + 14, o.y + 30, '', { chiave: 'fis.p6.tempoMin', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(o.x + 8, Y(100) - 14, '', { chiave: 'fis.p6.temperaturaC', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  const media = (calda + fredda) / 2;
  prims.push(segmento(P(o.x, Y(media)), P(X(minuti), Y(media)), 'tenue', 1.2, true));
  prims.push(scritta(X(minuti), Y(media) - 16, '', { chiave: 'fis.p6.equilibrio50', corpo: 10, ancora: 'fine' }));
  const passi = minuti * 4;
  const curva = (f: (m: number) => number): Punto[] => Array.from({ length: passi + 1 }, (_, i) => P(X(i / 4), Y(f(i / 4))));
  prims.push({ t: 'poly', punti: curva(tempCalda), bordo: 'rosso', spessore: 2.4, chiusa: false });
  prims.push({ t: 'poly', punti: curva(tempFredda), bordo: 'blu', spessore: 2.4, chiusa: false });
  prims.push(scritta(o.x + 14, Y(calda) - 14, '', { chiave: 'fis.p6.acquaCalda', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(o.x + 14, Y(fredda) + 16, '', { chiave: 'fis.p6.acquaFredda', corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  registra('fis-p6-equilibrio', fig(400, 262, prims, 'fis.p6.equilibrioDid'));
}

// La dilatazione dei solidi: sbarre di 1 m scaldate di 100 °C. Ogni barra è lunga quanto il suo allungamento
// Δl = α · l · ΔT, ingrandito: 80 punti per millimetro.
export const DILATAZIONE = { nomi: 12, x0: 128, righe: [48, 78, 108, 138, 168, 198], alto: 14 };
export const allungamentoMm = (alfa: number): number => alfa * DATI_P6A.dilatazione.lunghezza * DATI_P6A.dilatazione.salto * 1000;
{
  const { materiali, pxMm } = DATI_P6A.dilatazione;
  const { nomi, x0, righe, alto } = DILATAZIONE;
  const prims: Prim[] = [];
  prims.push(scritta(200, 16, '', { chiave: 'fis.p6.dilatazioneDati', corpo: 11 }));
  prims.push(segmento(P(x0, righe[0] - 16), P(x0, righe[righe.length - 1] + 16), 'base', 1.6));
  materiali.forEach((m, i) => {
    const y = righe[i];
    const lungo = d1(allungamentoMm(m.alfa) * pxMm);
    prims.push(scritta(nomi, y, '', { chiave: m.chiave, corpo: 11, ancora: 'inizio' }));
    prims.push(rettangolo(x0, y - alto / 2, lungo, alto, 'pienoOcra', 'ocra', 1.2));
    prims.push(scritta(x0 + lungo + 8, y, '', { chiave: m.mm, corpo: 10, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p6-dilatazione', fig(400, 218, prims, 'fis.p6.dilatazioneDid'));
}

// I liquidi e l'acqua: a sinistra il serbatoio d'acciaio di 60 L pieno di benzina, scaldato da 15 a 35 °C, che perde
// 1,1 L (la benzina si dilata molto più dell'acciaio); a destra uno stagno d'inverno: il ghiaccio galleggia in alto a
// 0 °C, sul fondo resta l'acqua più densa, a 4 °C, dove vivono i pesci.
export const ACQUA = {
  serbatoio: { x: 34, y: 84, largo: 112, alto: 120 },
  stagno: { sopra: 92, fondo: 214, x: [222, 382, 352, 252], ghiaccio: 14 },
  righe: { titolo: 22, trabocca: 56, sotto: 228, zero: 122, quattro: 190 },
};
export const trabocco = (): number => {
  const { litri, da, a, betaBenzina, betaAcciaio } = DATI_P6A.serbatoio;
  return (betaBenzina - betaAcciaio) * litri * (a - da);
};
{
  const { da, a } = DATI_P6A.serbatoio;
  const { serbatoio: s, stagno: g, righe } = ACQUA;
  const prims: Prim[] = [];
  // Il serbatoio: pieno fino all'orlo, con la benzina che esce dal tappo e cola lungo il fianco.
  prims.push(scritta(s.x + s.largo / 2, righe.titolo, `${da} °C → ${a} °C`, { corpo: 11 }));
  prims.push(rettangolo(s.x, s.y, s.largo, s.alto, 'pienoOcra', 'base', 1.8));
  prims.push(rettangolo(s.x + s.largo - 30, s.y - 12, 16, 12, 'pienoOcra', 'base', 1.4));
  prims.push({ t: 'poly', punti: [P(s.x + s.largo - 14, s.y - 12), P(s.x + s.largo - 6, s.y - 10), P(s.x + s.largo + 4, s.y), P(s.x + s.largo + 6, s.y + 40), P(s.x + s.largo + 1, s.y + 40), P(s.x + s.largo, s.y + 4), P(s.x + s.largo - 14, s.y - 4)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push(freccia(P(s.x + s.largo + 18, righe.trabocca + 8), P(s.x + s.largo + 8, s.y + 14), 'rosso', 1.6));
  prims.push(scritta(s.x + s.largo / 2 + 10, righe.trabocca, '', { chiave: 'fis.p6.trabocca', corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(s.x + s.largo / 2, righe.sotto, '', { chiave: 'fis.p6.serbatoio', corpo: 10, peso: 'normale' }));
  // Lo stagno: il bordo, il ghiaccio in alto, le due temperature e un pesce sul fondo.
  const [x1, x2, x3, x4] = g.x;
  prims.push(scritta((x1 + x2) / 2, righe.titolo, '', { chiave: 'fis.p6.stagno', corpo: 11 }));
  prims.push({ t: 'poly', punti: [P(x1, g.sopra), P(x4, g.fondo), P(x3, g.fondo), P(x2, g.sopra)], bordo: 'base', spessore: 1.8, chiusa: false });
  prims.push(rettangolo(x1, g.sopra, x2 - x1, g.ghiaccio, 'pieno', 'blu', 1.2));
  prims.push(scritta((x1 + x2) / 2, g.sopra - 14, '', { chiave: 'fis.p6.ghiaccio', corpo: 10 }));
  prims.push(scritta((x1 + x2) / 2, righe.zero, '0 °C', { corpo: 11, tinta: 'blu' }));
  prims.push(scritta((x1 + x2) / 2, righe.quattro, '4 °C', { corpo: 11, tinta: 'blu' }));
  prims.push(freccia(P((x1 + x2) / 2 + 38, righe.zero + 6), P((x1 + x2) / 2 + 38, righe.quattro - 6), 'celeste', 1.6));
  prims.push(scritta((x1 + x2) / 2 + 30, (righe.zero + righe.quattro) / 2, '', { chiave: 'fis.p6.piuDensa', corpo: 9, peso: 'normale', ancora: 'fine' }));
  const pesce = P(x3 - 20, g.fondo - 10);
  prims.push({ t: 'ellisse', c: pesce, rx: 9, ry: 4.5, riempi: 'pienoVerde', bordo: 'verde', spessore: 1 });
  prims.push({ t: 'poly', punti: [P(pesce.x + 8, pesce.y), P(pesce.x + 15, pesce.y - 4), P(pesce.x + 15, pesce.y + 4)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1, chiusa: true });
  registra('fis-p6-acqua', fig(400, 240, prims, 'fis.p6.acquaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 606–610)
// ---------------------------------------------------------------------------

// La convezione in una stanza: il termosifone scalda l'aria vicina, che diventa meno densa e sale; arrivata al soffitto
// si sposta verso la parete opposta, si raffredda, diventa più densa e scende; lungo il pavimento torna al termosifone.
// Le frecce rosse sono l'aria calda, le blu l'aria fredda: insieme fanno un giro chiuso.
export const CONVEZIONE = { stanza: { x: 20, y: 20, largo: 290, alto: 196 }, termosifone: { x: 250, largo: 36, alto: 42 }, giro: { sx: 52, dx: 270, su: 44, giu: 198 } };
{
  const { stanza: s, termosifone: t, giro: g } = CONVEZIONE;
  const prims: Prim[] = [];
  const pavimento = s.y + s.alto;
  prims.push({ t: 'poly', punti: [P(s.x, pavimento), P(s.x, s.y), P(s.x + s.largo, s.y), P(s.x + s.largo, pavimento)], bordo: 'base', spessore: 2, chiusa: false });
  prims.push(segmento(P(s.x - 8, pavimento), P(s.x + s.largo + 8, pavimento), 'base', 2.4));
  const ty = pavimento - 6 - t.alto;
  prims.push(rettangolo(t.x, ty, t.largo, t.alto, 'pienoRosso', 'rosso', 1.4));
  for (let k = 1; k < 6; k++) prims.push(segmento(P(t.x + (k * t.largo) / 6, ty + 4), P(t.x + (k * t.largo) / 6, ty + t.alto - 4), 'rosso', 1));
  // Il giro dell'aria: su (rossa), a sinistra lungo il soffitto (rossa), giù (blu), a destra lungo il pavimento (blu).
  prims.push(freccia(P(g.dx, ty - 8), P(g.dx, g.su + 10), 'rosso', 2.4));
  prims.push(freccia(P(g.dx - 12, g.su), P(g.sx + 12, g.su), 'rosso', 2.4));
  prims.push(freccia(P(g.sx, g.su + 10), P(g.sx, g.giu - 10), 'blu', 2.4));
  prims.push(freccia(P(g.sx + 12, g.giu), P(t.x - 12, g.giu), 'blu', 2.4));
  prims.push(scritta(g.dx - 14, (g.su + ty) / 2 - 10, '', { chiave: 'fis.p6.ariaCalda', corpo: 10, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta(g.dx - 14, (g.su + ty) / 2 + 8, '', { chiave: 'fis.p6.menoDensa', corpo: 9, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(g.sx + 14, (g.su + g.giu) / 2 - 10, '', { chiave: 'fis.p6.ariaFredda', corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(g.sx + 14, (g.su + g.giu) / 2 + 8, '', { chiave: 'fis.p6.piuDensaScende', corpo: 9, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(t.x + t.largo / 2, pavimento + 14, '', { chiave: 'fis.p6.termosifone', corpo: 10 }));
  registra('fis-p6-convezione', fig(330, pavimento + 24, prims, 'fis.p6.convezioneDid'));
}

// L'irraggiamento: dal Sole alla Terra l'energia attraversa il vuoto, dove non ci sono né conduzione né convezione.
// Sotto, la legge di Stefan-Boltzmann: la potenza irradiata è proporzionale a T⁴ (T in kelvin); a temperatura doppia,
// 600 K contro 300 K, la potenza è 2⁴ = 16 volte più grande. Barre in scala: 10 punti per la potenza a 300 K.
export const IRRAGGIAMENTO = { sole: { x: 52, y: 64, r: 28 }, terra: { x: 352, y: 64, r: 12 }, barre: { x: 96, righe: [168, 198], alto: 14, px: 10 }, temperature: [300, 600] };
{
  const { sole, terra, barre, temperature } = IRRAGGIAMENTO;
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c: P(sole.x, sole.y), r: sole.r, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 });
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + Math.PI / 8;
    prims.push(segmento(P(sole.x + (sole.r + 4) * Math.cos(a), sole.y + (sole.r + 4) * Math.sin(a)), P(sole.x + (sole.r + 11) * Math.cos(a), sole.y + (sole.r + 11) * Math.sin(a)), 'ocra', 1.6));
  }
  prims.push({ t: 'cerchio', c: P(terra.x, terra.y), r: terra.r, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  for (const dy of [-12, 0, 12]) prims.push(freccia(P(sole.x + sole.r + 18, sole.y + dy), P(terra.x - terra.r - 8, terra.y + dy * 0.6), 'arancio', 1.8));
  prims.push(scritta(sole.x, sole.y + sole.r + 24, '', { chiave: 'fis.p6.sole', corpo: 10 }));
  prims.push(scritta(terra.x, terra.y + terra.r + 24, '', { chiave: 'fis.p6.terra', corpo: 10 }));
  prims.push(scritta(200, 30, '', { chiave: 'fis.p6.vuoto', corpo: 10 }));
  prims.push(scritta(200, 136, '', { chiave: 'fis.p6.stefan', corpo: 11 }));
  temperature.forEach((T, i) => {
    const y = barre.righe[i];
    const quante = (T / temperature[0]) ** 4;
    prims.push(scritta(barre.x - 8, y, `${T} K`, { corpo: 11, ancora: 'fine' }));
    prims.push(rettangolo(barre.x, y - barre.alto / 2, d1(quante * barre.px), barre.alto, 'pienoRosso', 'rosso', 1.2));
    prims.push(scritta(barre.x + d1(quante * barre.px) + 8, y, `× ${quante}`, { corpo: 11, ancora: 'inizio' }));
  });
  registra('fis-p6-irraggiamento', fig(400, 216, prims, 'fis.p6.irraggiamentoDid'));
}

// Fonti delle figure 606–608: OpenStax, College Physics 2e, 14.2 (Q = m · c · ΔT; tabella 14.1 dei calori specifici:
// acqua 4186, alluminio 900, vetro 840, ferro e acciaio 452, rame 387, piombo 128 J/(kg · °C); esempio 14.3: una pentola
// d'alluminio di 0,500 kg a 150 °C con 0,250 kg d'acqua a 20,0 °C arriva a 59,1 °C) e 14.5 (tabella 14.3 delle
// conducibilità termiche vicino a 0 °C, in J/(s · m · °C) = W/(m · °C)). Il kilogrammo che riceve 4186 J è un conto nostro.
export const DATI_P6B = {
  calore: {
    joule: 4186,
    massa: 1,
    pxGrado: 6.5,
    materiali: [
      { chiave: 'fis.p6.acqua', c: 4186, gradi: 'fis.p6.g10' },
      { chiave: 'fis.p6.alluminio', c: 900, gradi: 'fis.p6.g47' },
      { chiave: 'fis.p6.vetroC', c: 840, gradi: 'fis.p6.g50' },
      { chiave: 'fis.p6.ferro', c: 452, gradi: 'fis.p6.g93' },
      { chiave: 'fis.p6.rame', c: 387, gradi: 'fis.p6.g108' },
      { chiave: 'fis.p6.piombo', c: 128, gradi: 'fis.p6.g327' },
    ],
  },
  pentola: { mAl: 0.5, cAl: 900, tAl: 150, mAcqua: 0.25, cAcqua: 4186, tAcqua: 20, pxGrado: 1.2, pxKJ: 2.4 },
  conduttori: {
    min: -2,
    max: 3,
    pxDecade: 46,
    materiali: [
      { chiave: 'fis.p6.kRame', k: 390 },
      { chiave: 'fis.p6.kAlluminio', k: 220 },
      { chiave: 'fis.p6.kFerro', k: 80 },
      { chiave: 'fis.p6.kInox', k: 14 },
      { chiave: 'fis.p6.kGhiaccio', k: 2.2 },
      { chiave: 'fis.p6.kVetro', k: 0.84 },
      { chiave: 'fis.p6.kAcqua', k: 0.6 },
      { chiave: 'fis.p6.kLana', k: 0.04 },
      { chiave: 'fis.p6.kAria', k: 0.023 },
      { chiave: 'fis.p6.kPolistirolo', k: 0.01 },
    ],
  },
};

// Il calore specifico: ogni materiale, 1 kg, riceve 4186 J (1 kcal). Ogni barra è lunga quanto il suo ΔT = Q : (m · c):
// l'acqua sale di 1 °C, il piombo di quasi 33 °C.
export const CALORE = { nomi: 12, x0: 118, righe: [48, 76, 104, 132, 160, 188], alto: 14 };
export const salitaGradi = (c: number): number => DATI_P6B.calore.joule / (DATI_P6B.calore.massa * c);
{
  const { materiali, pxGrado } = DATI_P6B.calore;
  const { nomi, x0, righe, alto } = CALORE;
  const prims: Prim[] = [];
  prims.push(scritta(200, 16, '', { chiave: 'fis.p6.caloreDati', corpo: 11 }));
  prims.push(segmento(P(x0, righe[0] - 16), P(x0, righe[righe.length - 1] + 16), 'base', 1.6));
  materiali.forEach((m, i) => {
    const y = righe[i];
    const lungo = d1(salitaGradi(m.c) * pxGrado);
    prims.push(scritta(nomi, y, '', { chiave: m.chiave, corpo: 11, ancora: 'inizio' }));
    prims.push(rettangolo(x0, y - alto / 2, lungo, alto, i === 0 ? 'pieno' : 'pienoRosso', i === 0 ? 'blu' : 'rosso', 1.2));
    prims.push(scritta(x0 + lungo + 8, y, '', { chiave: m.gradi, corpo: 10, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p6-calorespecifico', fig(400, 210, prims, 'fis.p6.caloreDid'));
}

// Il calorimetro: l'esempio 14.3 di OpenStax. La pentola d'alluminio scende da 150 °C, l'acqua sale da 20 °C, e si
// incontrano a tf = (mAl · cAl · 150 + mA · cA · 20) : (mAl · cAl + mA · cA) ≈ 59,1 °C. A destra il calore ceduto e
// quello ricevuto: due barre lunghe uguali, circa 40,9 kJ.
export const CALORIMETRO = { asse: 60, base: 214, frecce: [112, 160], barre: { x: 236, righe: [80, 112], alto: 14 } };
export const temperaturaFinale = (): number => {
  const { mAl, cAl, tAl, mAcqua, cAcqua, tAcqua } = DATI_P6B.pentola;
  return (mAl * cAl * tAl + mAcqua * cAcqua * tAcqua) / (mAl * cAl + mAcqua * cAcqua);
};
{
  const { mAl, cAl, tAl, mAcqua, cAcqua, tAcqua, pxGrado, pxKJ } = DATI_P6B.pentola;
  const { asse, base, frecce, barre } = CALORIMETRO;
  const Y = (t: number): number => d1(base - t * pxGrado);
  const tf = temperaturaFinale();
  const prims: Prim[] = [];
  prims.push(freccia(P(asse, base + 4), P(asse, Y(165)), 'base', 1.4));
  for (const t of [0, 50, 100, 150]) {
    prims.push(segmento(P(asse - 4, Y(t)), P(asse, Y(t)), 'base', 1.2));
    prims.push(scritta(asse - 8, Y(t), String(t), { corpo: 10, peso: 'normale', ancora: 'fine' }));
  }
  prims.push(scritta(asse - 8, Y(165) - 4, '°C', { corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(asse, Y(tf)), P(388, Y(tf)), 'tenue', 1.2, true));
  prims.push(scritta(388, Y(tf) - 12, '', { chiave: 'fis.p6.tFinale', corpo: 10, ancora: 'fine' }));
  prims.push(freccia(P(frecce[0], Y(tAl)), P(frecce[0], Y(tf) - 3), 'rosso', 2.4));
  prims.push(freccia(P(frecce[1], Y(tAcqua)), P(frecce[1], Y(tf) + 3), 'blu', 2.4));
  prims.push({ t: 'cerchio', c: P(frecce[0], Y(tAl)), r: 4, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push({ t: 'cerchio', c: P(frecce[1], Y(tAcqua)), r: 4, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push(scritta(frecce[0] + 12, Y(tAl), '', { chiave: 'fis.p6.pentola', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(frecce[1] + 12, Y(tAcqua), '', { chiave: 'fis.p6.acquaPentola', corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  const ceduto = (mAl * cAl * (tAl - tf)) / 1000;
  const ricevuto = (mAcqua * cAcqua * (tf - tAcqua)) / 1000;
  [ceduto, ricevuto].forEach((kj, i) => {
    const y = barre.righe[i];
    prims.push(scritta(barre.x - 8, y, '', { chiave: i === 0 ? 'fis.p6.ceduto' : 'fis.p6.ricevuto', corpo: 10, peso: 'normale', ancora: 'fine' }));
    prims.push(rettangolo(barre.x, y - barre.alto / 2, d1(kj * pxKJ), barre.alto, i === 0 ? 'pienoRosso' : 'pieno', i === 0 ? 'rosso' : 'blu', 1.2));
    prims.push(scritta(barre.x + d1(kj * pxKJ) + 6, y, '', { chiave: 'fis.p6.kj409', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p6-calorimetro', fig(400, 232, prims, 'fis.p6.calorimetroDid'));
}

// La conducibilità termica di dieci materiali, su una scala per potenze di dieci (46 punti per ogni potenza): dal rame,
// 390 W/(m · °C), al polistirolo espanso, 0,010. In rosso i buoni conduttori (k ≥ 10), in blu gli isolanti e i cattivi
// conduttori.
export const CONDUTTORI = { nomi: 12, x0: 152, alto: 36, righe0: 58, passo: 18 };
export const xConduttore = (k: number): number => d1(CONDUTTORI.x0 + (Math.log10(k) - DATI_P6B.conduttori.min) * DATI_P6B.conduttori.pxDecade);
{
  const { min, max, materiali } = DATI_P6B.conduttori;
  const { nomi, x0, alto, righe0, passo } = CONDUTTORI;
  const prims: Prim[] = [];
  const fondo = righe0 + passo * (materiali.length - 1) + 10;
  prims.push(scritta(200, 14, '', { chiave: 'fis.p6.conduttoriDati', corpo: 11 }));
  const decimali: Record<number, string> = { [-2]: 'fis.p6.k001', [-1]: 'fis.p6.k01' };
  for (let e = min; e <= max; e++) {
    const x = xConduttore(10 ** e);
    prims.push(segmento(P(x, alto + 8), P(x, fondo), 'tenue', 1, true));
    prims.push(scritta(x, alto, e < 0 ? '' : String(10 ** e), { chiave: decimali[e], corpo: 10, peso: 'normale' }));
  }
  materiali.forEach((m, i) => {
    const y = righe0 + passo * i;
    const x = xConduttore(m.k);
    const buono = m.k >= 10;
    prims.push(scritta(nomi, y, '', { chiave: m.chiave, corpo: 10, peso: 'normale', ancora: 'inizio' }));
    if (x - x0 > 6) prims.push(segmento(P(x0, y), P(x - 4.5, y), buono ? 'rosso' : 'blu', 2));
    prims.push({ t: 'cerchio', c: P(x, y), r: 4.5, riempi: buono ? 'rosso' : 'blu', bordo: buono ? 'rosso' : 'blu', spessore: 1 });
  });
  registra('fis-p6-conduttori', fig(400, fondo + 8, prims, 'fis.p6.conduttoriDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 11–15 (posizioni 611–615)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 14.3 (Q = m · Lf e Q = m · Lv; per l'acqua Lf = 334 kJ/kg e Lv = 2256 kJ/kg; la
// figura 14.8, temperatura contro energia data, con i lunghi tratti fermi a 0 °C e a 100 °C) e 14.2 (tabella 14.1: ghiaccio
// 2090, acqua 4186, vapore a 100 °C 2020 J/(kg · °C) a pressione costante); 15.1 (esempio 15.1: in tutto entrano 15,00 J di
// calore ed escono 6,00 J di lavoro, quindi ΔU = 9,00 J); 15.3 (esempio 15.3: una centrale a carbone in un giorno prende
// 2,50 · 10¹⁴ J, ne cede 1,48 · 10¹⁴ J all'ambiente e fa 1,02 · 10¹⁴ J di lavoro, rendimento 40,8 %); 15.5 (Q₁ = Q₂ + L; i COP
// delle pompe di calore vanno da circa 2 a 4). La siringa della legge di Boyle e la pompa con COP = 3 sono esempi nostri.
export const DATI_P6C = {
  latente: { da: -20, a: 120, cGhiaccio: 2090, lf: 334, cAcqua: 4186, lv: 2256, cVapore: 2020, pxKJ: 0.1, pxGrado: 1.2 },
  gas: { pV: 4000, punti: [10, 20, 40], vMax: 50, pxML: 6, pxKPa: 0.4 },
  primo: { q: 15, l: 6, pxJ: 14 },
  macchina: { q1: 2.5, l: 1.02, q2: 1.48, px: 4 },
  pompa: { l: 1, q2: 2, q1: 3, px: 5 },
};

// Una freccia larga (una « banda »), con la larghezza in proporzione all'energia: un poligono con la punta.
export function banda(da: Punto, a: Punto, largo: number, riempi: Tinta, bordo: Tinta): Prim {
  const L = Math.hypot(a.x - da.x, a.y - da.y);
  const ux = (a.x - da.x) / L, uy = (a.y - da.y) / L;
  const nx = -uy, ny = ux;
  const punta = Math.min(14, L / 2);
  const m = largo / 2, t = largo / 2 + 6;
  const q = (s: number, n: number): Punto => P(d1(da.x + ux * s + nx * n), d1(da.y + uy * s + ny * n));
  return { t: 'poly', punti: [q(0, -m), q(L - punta, -m), q(L - punta, -t), q(L, 0), q(L - punta, t), q(L - punta, m), q(0, m)], riempi, bordo, spessore: 1.2, chiusa: true };
}

// Il calore latente: 1 kg di ghiaccio a −20 °C riceve calore fino a diventare vapore a 120 °C. Sull'asse orizzontale il
// calore dato, in scala (0,1 punti per kJ); sull'asse verticale la temperatura (1,2 punti per grado). I due tratti fermi
// sono la fusione (334 kJ) e l'ebollizione (2256 kJ): quasi tre quarti di tutto il calore servono a far bollire l'acqua.
export const LATENTE = { x0: 60, yBase: 196, asse: 204 };
export function puntiLatente(): { q: number; t: number }[] {
  const { da, a, cGhiaccio, lf, cAcqua, lv, cVapore } = DATI_P6C.latente;
  const q1 = (cGhiaccio * (0 - da)) / 1000;
  const q2 = q1 + lf;
  const q3 = q2 + (cAcqua * 100) / 1000;
  const q4 = q3 + lv;
  const q5 = q4 + (cVapore * (a - 100)) / 1000;
  return [{ q: 0, t: da }, { q: q1, t: 0 }, { q: q2, t: 0 }, { q: q3, t: 100 }, { q: q4, t: 100 }, { q: q5, t: a }];
}
{
  const { da, pxKJ, pxGrado } = DATI_P6C.latente;
  const { x0, yBase, asse } = LATENTE;
  const X = (q: number): number => d1(x0 + q * pxKJ);
  const Y = (t: number): number => d1(yBase - (t - da) * pxGrado);
  const pt = puntiLatente();
  const prims: Prim[] = [];
  prims.push(freccia(P(x0, asse), P(384, asse), 'base', 1.4));
  prims.push(freccia(P(x0, asse), P(x0, 16), 'base', 1.4));
  for (const t of [-20, 0, 50, 100]) {
    prims.push(segmento(P(x0 - 4, Y(t)), P(x0, Y(t)), 'base', 1.2));
    prims.push(scritta(x0 - 8, Y(t), t < 0 ? `−${-t}` : String(t), { corpo: 10, peso: 'normale', ancora: 'fine' }));
  }
  for (const q of [0, 1000, 2000, 3000]) {
    prims.push(segmento(P(X(q), asse), P(X(q), asse + 4), 'base', 1.2));
    prims.push(scritta(X(q), asse + 13, String(q), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(x0 + 6, 12, '', { chiave: 'fis.p6.temperaturaC', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(384, asse + 28, '', { chiave: 'fis.p6.caloreKJ', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(x0, Y(100)), P(X(pt[3].q), Y(100)), 'tenue', 1, true));
  prims.push({ t: 'poly', punti: pt.map((p) => P(X(p.q), Y(p.t))), bordo: 'rosso', spessore: 2.4, chiusa: false });
  prims.push(scritta(X(pt[2].q) + 3, Y(0) + 14, '', { chiave: 'fis.p6.fonde334', corpo: 10, ancora: 'inizio' }));
  prims.push(scritta(X(pt[2].q) + 30, Y(55), '', { chiave: 'fis.p6.acqua', corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta((X(pt[3].q) + X(pt[4].q)) / 2, Y(100) + 14, '', { chiave: 'fis.p6.bolle2256', corpo: 10 }));
  prims.push(scritta(X(pt[4].q) - 8, Y(118), '', { chiave: 'fis.p6.vapore', corpo: 10, ancora: 'fine' }));
  registra('fis-p6-latente', fig(400, 240, prims, 'fis.p6.latenteDid'));
}

// La legge di Boyle: una siringa chiusa, a temperatura costante. Con 40 mL la pressione è 100 kPa, con 20 mL 200 kPa, con
// 10 mL 400 kPa: p · V resta 4000 kPa · mL. La curva è p = 4000 : V; i due rettangoli tratteggiati hanno la stessa area.
export const GAS = { x0: 64, y0: 206 };
{
  const { pV, punti, vMax, pxML, pxKPa } = DATI_P6C.gas;
  const { x0, y0 } = GAS;
  const X = (v: number): number => d1(x0 + v * pxML);
  const Y = (p: number): number => d1(y0 - p * pxKPa);
  const prims: Prim[] = [];
  prims.push(freccia(P(x0, y0), P(384, y0), 'base', 1.4));
  prims.push(freccia(P(x0, y0), P(x0, 18), 'base', 1.4));
  for (let v = 10; v <= vMax; v += 10) {
    prims.push(segmento(P(X(v), y0), P(X(v), y0 + 4), 'base', 1.2));
    prims.push(scritta(X(v), y0 + 13, String(v), { corpo: 10, peso: 'normale' }));
  }
  for (const p of [100, 200, 300, 400]) {
    prims.push(segmento(P(x0 - 4, Y(p)), P(x0, Y(p)), 'base', 1.2));
    prims.push(scritta(x0 - 8, Y(p), String(p), { corpo: 10, peso: 'normale', ancora: 'fine' }));
  }
  prims.push(scritta(x0 + 6, 10, '', { chiave: 'fis.p6.pressioneKPa', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(384, y0 + 28, '', { chiave: 'fis.p6.volumeML', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(384, 28, '', { chiave: 'fis.p6.boyle', corpo: 10, ancora: 'fine' }));
  const curva: Punto[] = [];
  for (let v = punti[0]; v <= vMax + 1e-9; v += 1) curva.push(P(X(v), Y(pV / v)));
  prims.push({ t: 'poly', punti: curva, bordo: 'rosso', spessore: 2.2, chiusa: false });
  const [, v2, v3] = punti;
  prims.push(rettangolo(x0, Y(pV / v2), d1(v2 * pxML), d1((pV / v2) * pxKPa), undefined, 'verde', 1.4, true));
  prims.push(rettangolo(x0, Y(pV / v3), d1(v3 * pxML), d1((pV / v3) * pxKPa), undefined, 'ocra', 1.4, true));
  prims.push(scritta((x0 + X(v2)) / 2, (Y(pV / v2) + Y(pV / v3)) / 2, `${v2} · ${pV / v2} = ${pV}`, { corpo: 10, tinta: 'verde' }));
  prims.push(scritta((X(v2) + X(v3)) / 2, (Y(pV / v3) + y0) / 2, `${v3} · ${pV / v3} = ${pV}`, { corpo: 10, tinta: 'ocra' }));
  for (const v of punti) {
    prims.push({ t: 'cerchio', c: P(X(v), Y(pV / v)), r: 4, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
    prims.push(scritta(X(v) + 10, Y(pV / v) - (v === punti[0] ? 0 : 8), `p = ${pV / v} kPa`, { corpo: 10, peso: 'normale', ancora: 'inizio' }));
  }
  registra('fis-p6-gas', fig(400, 240, prims, 'fis.p6.gasDid'));
}

// Il primo principio: nell'esempio di OpenStax entrano in tutto 15 J di calore ed escono 6 J di lavoro, quindi l'energia
// interna aumenta di 9 J. Sotto, la barra del calore è lunga quanto quella del lavoro più quella di ΔU (14 punti per joule).
export const PRIMO = { scatola: { x: 140, y: 40, largo: 110, alto: 70 }, barre: { x: 110, righe: [150, 180], alto: 14 } };
{
  const { q, l, pxJ } = DATI_P6C.primo;
  const { scatola: s, barre: b } = PRIMO;
  const du = q - l;
  const mezzo = s.y + s.alto / 2;
  const prims: Prim[] = [];
  prims.push(scritta(s.x + s.largo / 2, 16, '', { chiave: 'fis.p6.primoFormula', corpo: 12 }));
  prims.push(rettangolo(s.x, s.y, s.largo, s.alto, 'pienoOcra', 'ocra', 1.6));
  prims.push(scritta(s.x + s.largo / 2, s.y + 22, '', { chiave: 'fis.p6.sistema', corpo: 10, peso: 'normale' }));
  prims.push(scritta(s.x + s.largo / 2, s.y + 48, `ΔU = +${du} J`, { corpo: 11 }));
  prims.push(freccia(P(30, mezzo), P(s.x - 4, mezzo), 'rosso', 2.4));
  prims.push(scritta((30 + s.x) / 2, mezzo - 12, `Q = ${q} J`, { corpo: 10, tinta: 'rosso' }));
  prims.push(freccia(P(s.x + s.largo + 4, mezzo), P(366, mezzo), 'blu', 2.4));
  prims.push(scritta((s.x + s.largo + 366) / 2, mezzo - 12, '', { chiave: 'fis.p6.lavoro6', corpo: 10, tinta: 'blu' }));
  const [y1, y2] = b.righe;
  prims.push(scritta(b.x - 8, y1, '', { chiave: 'fis.p6.rigaQ', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(rettangolo(b.x, y1 - b.alto / 2, q * pxJ, b.alto, 'pienoRosso', 'rosso', 1.2));
  prims.push(scritta(b.x + q * pxJ + 8, y1, `${q} J`, { corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(b.x - 8, y2, '', { chiave: 'fis.p6.rigaLdu', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(rettangolo(b.x, y2 - b.alto / 2, l * pxJ, b.alto, 'pieno', 'blu', 1.2));
  prims.push(rettangolo(b.x + l * pxJ, y2 - b.alto / 2, du * pxJ, b.alto, 'pienoOcra', 'ocra', 1.2));
  prims.push(scritta(b.x + q * pxJ + 8, y2, `${l} J + ${du} J`, { corpo: 10, peso: 'normale', ancora: 'inizio' }));
  registra('fis-p6-primo', fig(400, 200, prims, 'fis.p6.primoDid'));
}

// La macchina termica e la pompa di calore, disegnate allo stesso modo: in alto la sorgente calda, in basso quella fredda,
// in mezzo la macchina; ogni banda è larga in proporzione all'energia che porta.
export const SCHEMA = { cx: 140, alto: { y: 12, h: 30 }, basso: { y: 172, h: 30 }, largo: 170, r: 24, cy: 104, lavoro: 246 };
function cornice(prims: Prim[], chiaveAlto: string, chiaveBasso: string, chiaveMacchina: string): void {
  const { cx, alto, basso, largo, r, cy } = SCHEMA;
  prims.push(rettangolo(cx - largo / 2, alto.y, largo, alto.h, 'pienoRosso', 'rosso', 1.4));
  prims.push(scritta(cx, alto.y + alto.h / 2, '', { chiave: chiaveAlto, corpo: 10 }));
  prims.push(rettangolo(cx - largo / 2, basso.y, largo, basso.h, 'pieno', 'blu', 1.4));
  prims.push(scritta(cx, basso.y + basso.h / 2, '', { chiave: chiaveBasso, corpo: 10 }));
  prims.push({ t: 'cerchio', c: P(cx, cy), r, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 });
  prims.push(scritta(cx - r - 8, cy, '', { chiave: chiaveMacchina, corpo: 10, ancora: 'fine' }));
}
{
  const { q1, l, q2, px } = DATI_P6C.macchina;
  const { cx, alto, basso, r, cy, lavoro } = SCHEMA;
  const prims: Prim[] = [];
  cornice(prims, 'fis.p6.sorgenteCalda', 'fis.p6.sorgenteFredda', 'fis.p6.macchinaTermica');
  prims.push(banda(P(cx, alto.y + alto.h + 2), P(cx, cy - r - 2), q1 * px, 'pienoRosso', 'rosso'));
  prims.push(banda(P(cx, cy + r + 2), P(cx, basso.y - 2), q2 * px, 'pieno', 'blu'));
  prims.push(banda(P(cx + r + 2, cy), P(lavoro, cy), l * px, 'pienoVerde', 'verde'));
  prims.push(scritta(cx + 16, (alto.y + alto.h + cy - r) / 2, '', { chiave: 'fis.p6.q1Carbone', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(cx + 16, (cy + r + basso.y) / 2, '', { chiave: 'fis.p6.q2Carbone', corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(lavoro + 6, cy, '', { chiave: 'fis.p6.lCarbone', corpo: 10, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(lavoro + 6, cy + 22, '', { chiave: 'fis.p6.eta408', corpo: 11, ancora: 'inizio' }));
  registra('fis-p6-macchina', fig(400, 210, prims, 'fis.p6.macchinaDid'));
}
{
  const { q1, l, q2, px } = DATI_P6C.pompa;
  const { cx, alto, basso, r, cy, lavoro } = SCHEMA;
  const prims: Prim[] = [];
  cornice(prims, 'fis.p6.dentroCasa', 'fis.p6.ariaEsterna', 'fis.p6.pompaCalore');
  prims.push(banda(P(cx, cy - r - 2), P(cx, alto.y + alto.h + 2), q1 * px, 'pienoRosso', 'rosso'));
  prims.push(banda(P(cx, basso.y - 2), P(cx, cy + r + 2), q2 * px, 'pieno', 'blu'));
  prims.push(banda(P(lavoro, cy), P(cx + r + 2, cy), l * px, 'pienoVerde', 'verde'));
  prims.push(scritta(cx + 20, (alto.y + alto.h + cy - r) / 2 + 4, '', { chiave: 'fis.p6.q1Pompa', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(cx + 20, (cy + r + basso.y) / 2 + 4, '', { chiave: 'fis.p6.q2Pompa', corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(lavoro + 6, cy, '', { chiave: 'fis.p6.lPompa', corpo: 10, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(lavoro + 6, cy + 22, `COP = ${q1 / l}`, { corpo: 11, ancora: 'inizio' }));
  registra('fis-p6-pompa', fig(400, 210, prims, 'fis.p6.pompaDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 6 (lezione 690): la mappa dei sei blocchi
// ---------------------------------------------------------------------------

export const MAPPA_P6 = {
  blocchi: [
    { chiave: 'fis.p6.bTemperatura', lezioni: 'fis.p6.lezTemperatura', numeri: [1, 2, 3], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p6.bDilatazione', lezioni: 'fis.p6.lezDilatazione', numeri: [4, 5], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p6.bCalorimetria', lezioni: 'fis.p6.lezCalorimetria', numeri: [6, 7], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p6.bTrasmissione', lezioni: 'fis.p6.lezTrasmissione', numeri: [8, 9, 10], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p6.bStati', lezioni: 'fis.p6.lezStati', numeri: [11, 12], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p6.bTermodinamica', lezioni: 'fis.p6.lezTermodinamica', numeri: [13, 14, 15], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P6;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p6.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p6-mappa', fig(400, 340, prims, 'fis.p6.mappaDid'));
}
