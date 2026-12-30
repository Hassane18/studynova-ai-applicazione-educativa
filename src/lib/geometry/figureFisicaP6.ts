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
