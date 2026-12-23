// Le figure della geografia.
//
// Due regole. Primo: i dati sono veri e hanno una fonte, scritta qui sotto
// accanto ai numeri. Secondo: niente carte disegnate a occhio. Un confine
// inventato insegnerebbe una cosa falsa; quando serve la forma di un luogo
// si usa uno schema, e la figura dice che è uno schema. Il globo invece è
// esatto: paralleli e meridiani sono calcolati, non disegnati a mano.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { numero } from './numeri';
import { asseVerticale, barre, scala, somma, torta } from './statistica';
import {
  barraImpilata, barreValori, cartaLocale, climogramma, fasciaGlobo, globo, kmPerCm, migliaia, oraNelFuso, orologino, suGlobo,
} from './geografia';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// I dati, con la loro fonte
// ---------------------------------------------------------------------------

export const DATI = {
  // Lugano, 273 m. MeteoSvizzera, norma climatologica 1991–2020: temperatura
  // media giornaliera (°C) e precipitazioni medie (mm), mese per mese.
  // Somma delle precipitazioni: 1566,6 mm, come il totale annuo della fonte.
  luganoT: [3.8, 5.0, 8.9, 12.3, 16.3, 20.4, 22.6, 22.1, 17.9, 13.2, 8.4, 4.6],
  luganoP: [65.5, 61.3, 75.5, 138.0, 177.6, 171.5, 157.9, 158.2, 164.9, 149.7, 166.6, 79.9],
  luganoPAnno: 1566.6,
  // Superficie dei continenti in km² (tabella dei continenti, Wikipedia).
  continenti: [
    ['gfa.asia', 44614000], ['gfa.africa', 30365000], ['gfa.americaNord', 24230000], ['gfa.americaSud', 17814000],
    ['gfa.antartide', 14200000], ['gfa.europa', 10000000], ['gfa.oceania', 8510926],
  ] as [string, number][],
  // UST 2024, lingue principali della popolazione residente permanente (in
  // %). Ognuno può indicarne più di una: la somma non fa 100.
  lingue: [['gfa.tedesco', 61.1], ['gfa.francese', 22.6], ['gfa.italiano', 7.8], ['gfa.romancio', 0.4]] as [string, number][],
  // UST, statistica delle persone occupate 2024: quota per settore (in %).
  settori: { primario: 2.3, secondario: 19.9, terziario: 77.8 },
  // Le cinque città più popolose, abitanti nel 2020 (UST, città propriamente dette).
  citta: [['gfa.zurigo', 421878], ['gfa.ginevra', 203856], ['gfa.basilea', 178120], ['gfa.losanna', 140202], ['gfa.berna', 134794]] as [string, number][],
  // Le tre regioni naturali, in % della superficie (lezione « Alpi, Altopiano e Giura »).
  regioni: { altopiano: 30, alpi: 60, giura: 10 },
  // Il Ticino per la carta della lezione 15: latitudine e longitudine
  // (gradi decimali, WGS84) dei paesi lungo i fiumi e sulle rive dei laghi,
  // al millesimo di grado (circa 100 m). Le città e i paesi principali sono
  // controllati su Wikipedia e GeoNames (dicembre 2026). Fra un paese e l'altro il fiume e la
  // riva sono tirati dritti: per questo la carta è « semplificata ». Quote
  // dei laghi: Lago Maggiore 193 m, Lago di Lugano 271 m.
  ticino: {
    pxKm: 3.4,
    cornice: { nord: 46.54, sud: 45.895, ovest: 8.58, est: 9.2 },
    bellinzona: [46.195, 9.03] as [number, number],
    locarno: [46.167, 8.8] as [number, number],
    lugano: [46.005, 8.9525] as [number, number],
    quotaMaggiore: 193,
    quotaLugano: 271,
    // Il fiume Ticino: arriva dalla Val Bedretto, scende la Leventina, passa
    // Bellinzona, attraversa il Piano di Magadino e finisce nel Lago Maggiore.
    fiumeTicino: [
      [46.52, 8.58], [46.529, 8.609], [46.511, 8.694], [46.49, 8.739], [46.477, 8.801], [46.443, 8.843],
      [46.401, 8.874], [46.379, 8.91], [46.36, 8.97], [46.311, 9.011], [46.258, 9.026], [46.215, 9.025],
      [46.195, 9.015], [46.172, 8.998], [46.158, 8.945], [46.162, 8.9], [46.164, 8.862],
    ] as [number, number][],
    // La Maggia: dall'alta Val Lavizzara per Fusio, Peccia, Bignasco, Cevio,
    // Someo, Maggia, Gordevio e Ponte Brolla, fino alla foce fra Locarno e Ascona.
    fiumeMaggia: [
      [46.476, 8.63], [46.445, 8.662], [46.406, 8.646], [46.338, 8.608], [46.316, 8.602], [46.287, 8.665],
      [46.248, 8.707], [46.226, 8.743], [46.187, 8.755], [46.157, 8.782],
    ] as [number, number][],
    // La parte nord del Lago Maggiore: riva est da Locarno a Laveno, il taglio
    // della cornice, riva ovest da Ghiffa ad Ascona.
    lagoMaggiore: [
      [46.167, 8.8], [46.172, 8.818], [46.176, 8.848], [46.165, 8.862], [46.15, 8.857], [46.141, 8.838],
      [46.13, 8.803], [46.108, 8.775], [46.095, 8.745], [46.043, 8.738], [46.0, 8.745], [45.962, 8.685],
      [45.908, 8.62], [45.895, 8.611], [45.895, 8.58], [45.939, 8.58], [45.957, 8.611], [45.995, 8.65],
      [46.022, 8.68], [46.062, 8.698], [46.12, 8.71], [46.14, 8.727], [46.153, 8.77], [46.158, 8.785],
    ] as [number, number][],
    // Il Lago di Lugano, semplificato: il braccio est fino a Porlezza, il
    // golfo di Lugano, il braccio sud fino a Capolago, il braccio ovest fino
    // a Ponte Tresa.
    lagoLugano: [
      [46.041, 9.13], [46.026, 9.06], [46.013, 9.0], [46.01, 8.962], [46.002, 8.946], [45.962, 8.946],
      [45.94, 8.925], [45.958, 8.885], [45.972, 8.86], [45.963, 8.855], [45.946, 8.88], [45.925, 8.915],
      [45.912, 8.955], [45.898, 8.975], [45.9, 8.988], [45.93, 8.98], [45.955, 8.972], [45.995, 8.97],
      [46.002, 9.0], [46.016, 9.06], [46.031, 9.13],
    ] as [number, number][],
    // Il Piano di Magadino, fra Bellinzona e il lago: circa 3 km per 12.
    pianoMagadino: [
      [46.182, 8.99], [46.178, 8.94], [46.181, 8.88], [46.176, 8.852], [46.165, 8.862], [46.152, 8.88],
      [46.15, 8.95], [46.163, 9.005],
    ] as [number, number][],
  },
};

// Una parola tradotta che finisce in x, e subito dopo un testo che comincia
// in x: « carta in scala 1:50 000 » resta attaccato in tutte le lingue.
function affianca(x: number, y: number, chiave: string, testo: string, op: { tinta?: Tinta; corpo?: number; peso?: 'forte' | 'normale' } = {}): Prim[] {
  const corpo = op.corpo ?? 12;
  return [
    { t: 'testo', p: P(x - 2, y), chiave, testo: '', corpo, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: 'fine' },
    { t: 'testo', p: P(x + 2, y), testo, corpo, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: 'inizio' },
  ];
}

// Un quadratino colorato con la sua spiegazione accanto: la voce di una
// legenda.
function voceLegenda(x: number, y: number, riempi: Tinta, bordo: Tinta, chiave: string, testo = '', corpo = 10): Prim[] {
  return [
    { t: 'poly', punti: [P(x, y - 6), P(x + 12, y - 6), P(x + 12, y + 6), P(x, y + 6)], riempi, bordo, spessore: 1.2, chiusa: true },
    { t: 'testo', p: P(x + 18, y), testo, chiave, corpo, peso: 'forte', tinta: bordo, ancora: 'inizio' },
  ];
}

// ---------------------------------------------------------------------------
// 1. Carte geografiche e scala
// ---------------------------------------------------------------------------

// L'esempio della lezione: su una carta 1:50 000 due paesi distano 6 cm.
// Il righello della carta e la scala grafica dei chilometri sono disegnati
// con la stessa misura: i 6 cm finiscono proprio sui 3 km.
{
  const n = 50000;
  const cm = 6;
  const km = cm * kmPerCm(n);
  const pxCm = 34;
  const pxKm = pxCm / kmPerCm(n);
  const x0 = 72;
  const xFine = x0 + cm * pxCm;
  // y0 è il bordo alto del righello: la quota « 6 cm » gli sta sopra, sotto il titolo.
  const y0 = 48;
  const prims: Prim[] = [...affianca(190, 14, 'gfa.cartaInScala', `1:${migliaia(n)}`, { corpo: 13 })];
  prims.push({ t: 'poly', punti: [P(x0, y0), P(xFine, y0), P(xFine, y0 + 16), P(x0, y0 + 16)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  for (let i = 0; i <= cm; i++) {
    const x = x0 + i * pxCm;
    prims.push({ t: 'linea', da: P(x, y0 + 16), a: P(x, y0 + 9), tinta: 'ocra', spessore: 1.4 });
    prims.push({ t: 'testo', p: P(x, y0 + 26), testo: String(i), corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  }
  prims.push({ t: 'testo', p: P(xFine + 10, y0 + 26), testo: 'cm', corpo: 9, tinta: 'tenue', ancora: 'inizio' });
  prims.push({ t: 'quota', da: P(x0, y0), a: P(xFine, y0), testo: `${cm} cm`, tinta: 'rosso', scarto: -10, corpo: 11 });
  // Le due righe tratteggiate dicono: questi 6 cm sono questi 3 km.
  const yKm = y0 + 50;
  prims.push({ t: 'linea', da: P(x0, y0 + 32), a: P(x0, yKm), tinta: 'rosso', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'linea', da: P(xFine, y0 + 32), a: P(x0 + km * pxKm, yKm), tinta: 'rosso', spessore: 1.2, tratteggio: true });
  for (let k = 0; k < km; k++) {
    const xa = x0 + k * pxKm;
    prims.push({ t: 'poly', punti: [P(xa, yKm), P(xa + pxKm, yKm), P(xa + pxKm, yKm + 8), P(xa, yKm + 8)], riempi: k % 2 === 0 ? 'base' : 'chiaro', bordo: 'base', spessore: 1.2, chiusa: true });
  }
  for (let k = 0; k <= km; k++) {
    prims.push({ t: 'testo', p: P(x0 + k * pxKm, yKm + 20), testo: k === km ? `${k} km` : String(k), corpo: 10, peso: 'forte', ancora: 'mezzo' });
  }
  const cmVeri = cm * n;
  prims.push({ t: 'testo', p: P(190, 148), testo: `${cm} cm · ${migliaia(n)} = ${migliaia(cmVeri)} cm`, corpo: 13, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 170), testo: `${migliaia(cmVeri)} cm : ${migliaia(100000)} = ${numero(km)} km`, corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 188), a: P(350, 188), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(122, 208), testo: `1:${migliaia(10000)}`, corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(130, 208), chiave: 'gfa.grandeScala', testo: '', corpo: 10, tinta: 'blu', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(122, 230), testo: `1:${migliaia(10000000)}`, corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(130, 230), chiave: 'gfa.piccolaScala', testo: '', corpo: 10, tinta: 'verde', ancora: 'inizio' });
  registra('gfa-scala', fig(380, 246, prims, 'gfa.scalaDid'));
}

// ---------------------------------------------------------------------------
// 2. Latitudine e longitudine
// ---------------------------------------------------------------------------

// Il globo visto di lato, con il meridiano di Greenwich in mezzo. Lugano sta
// a 46° 0′ nord e 8° 57′ est. La latitudine è l'angolo al centro della Terra
// fra l'equatore e il punto: si vede vera sul bordo del disco, dove il
// parallelo di Lugano lo incontra.
{
  const cx = 112;
  const cy = 124;
  const R = 96;
  const lat = 46;
  const lon = 8.95;
  const prims: Prim[] = [...globo(cx, cy, R, { paralleli: [-60, -30, 30, 60], meridiani: [-60, -30, 30, 60] })];
  prims.push({ t: 'linea', da: P(cx - R, cy), a: P(cx + R, cy), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'linea', da: P(cx, cy - R), a: P(cx, cy + R), tinta: 'verde', spessore: 2 });
  prims.push({ t: 'linea', da: suGlobo(cx, cy, R, lat, -90), a: suGlobo(cx, cy, R, lat, 90), tinta: 'blu', spessore: 1.4, tratteggio: true });
  const bordo = suGlobo(cx, cy, R, lat, 90);
  prims.push({ t: 'linea', da: P(cx, cy), a: bordo, tinta: 'blu', spessore: 1.4 });
  prims.push({ t: 'angolo', v: P(cx, cy), a: P(cx + R, cy), b: bordo, r: 30, testo: `${lat}°`, tinta: 'blu' });
  const lugano = suGlobo(cx, cy, R, lat, lon);
  prims.push({ t: 'cerchio', c: lugano, r: 4.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push({ t: 'testo', p: P(cx, cy - R - 10), testo: 'N', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(cx, cy + R + 12), testo: 'S', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  const legenda: [number, Prim, string][] = [
    [54, { t: 'linea', da: P(212, 54), a: P(226, 54), tinta: 'rosso', spessore: 2.4 }, 'gfa.equatore'],
    [86, { t: 'linea', da: P(219, 78), a: P(219, 94), tinta: 'verde', spessore: 2.4 }, 'gfa.greenwich'],
    [118, { t: 'linea', da: P(212, 118), a: P(226, 118), tinta: 'tenue', spessore: 1.4 }, 'gfa.paralleli'],
    [150, { t: 'path', d: 'M 217 141 Q 225 150 217 159', bordo: 'tenue', spessore: 1.4 }, 'gfa.meridiani'],
    [182, { t: 'cerchio', c: P(219, 182), r: 4.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 }, 'gfa.lugano46'],
  ];
  for (const [y, segno, chiave] of legenda) {
    prims.push(segno);
    prims.push({ t: 'testo', p: P(232, y), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'inizio' });
  }
  registra('gfa-coordinate', fig(380, 244, prims, 'gfa.coordinateDid'));
}

// ---------------------------------------------------------------------------
// 3. I fusi orari
// ---------------------------------------------------------------------------

// 24 fusi da 15°, da ovest a est. L'esempio della lezione: a Berna sono le
// 14; New York sta nel fuso −5, Berna nel fuso +1: sei ore di differenza.
{
  const fusoBerna = 1;
  const oraBerna = 14;
  const x0 = 22;
  const w = 14;
  const y = 50;
  const h = 22;
  const centro = (f: number) => x0 + (f + 11) * w + w / 2;
  const evidenza: Record<string, [Tinta, Tinta]> = { '-5': ['pieno', 'blu'], '0': ['pienoVerde', 'verde'], '1': ['pienoRosso', 'rosso'] };
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), testo: '360° : 24 = 15° → 1 h', corpo: 13, peso: 'forte', ancora: 'mezzo' }];
  for (let f = -11; f <= 12; f++) {
    const x = x0 + (f + 11) * w;
    const ev = evidenza[String(f)];
    prims.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi: ev ? ev[0] : 'chiaro', bordo: ev ? ev[1] : 'tenue', spessore: ev ? 2 : 1, chiusa: true });
  }
  for (const [f, testo] of [[-5, '−5'], [0, '0'], [1, '+1']] as [number, string][]) {
    prims.push({ t: 'testo', p: P(centro(f), y + h + 10), testo, corpo: 10, peso: 'forte', tinta: evidenza[String(f)][1], ancora: 'mezzo' });
  }
  // I nomi sopra la striscia, con un trattino fino al loro fuso.
  prims.push({ t: 'testo', p: P(centro(-5), 30), testo: 'New York', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(centro(-5), 35), a: P(centro(-5), y), tinta: 'blu', spessore: 1 });
  prims.push({ t: 'testo', p: P(centro(0) + 3, 40), testo: 'Greenwich', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(centro(1) - 3, 40), chiave: 'gfa.berna', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(176, 100), a: P(36, 100), tinta: 'blu', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(204, 100), a: P(344, 100), tinta: 'rosso', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(106, 112), chiave: 'gfa.versoOvest', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(274, 112), chiave: 'gfa.versoEst', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  // Tre orologi: la stessa ora del mondo, letta in tre fusi.
  const citta: { x: number; fuso: number; tinta: Tinta; testo?: string; chiave?: string }[] = [
    { x: 80, fuso: -5, tinta: 'blu', testo: 'New York' },
    { x: 190, fuso: 0, tinta: 'verde', testo: 'Greenwich' },
    { x: 300, fuso: fusoBerna, tinta: 'rosso', chiave: 'gfa.berna' },
  ];
  for (const c of citta) {
    const ora = oraNelFuso(oraBerna, fusoBerna, c.fuso);
    prims.push({ t: 'testo', p: P(c.x, 134), testo: c.testo ?? '', chiave: c.chiave, corpo: 11, peso: 'forte', tinta: c.tinta, ancora: 'mezzo' });
    prims.push(...orologino(P(c.x, 170), 24, ora, 0));
    prims.push({ t: 'testo', p: P(c.x, 208), testo: `${ora}:00`, corpo: 13, peso: 'forte', tinta: c.tinta, ancora: 'mezzo' });
  }
  const differenza = fusoBerna - -5;
  prims.push({ t: 'testo', p: P(190, 234), testo: `${oraBerna} − ${differenza} = ${oraNelFuso(oraBerna, fusoBerna, -5)}`, corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 254), chiave: 'gfa.seiOre', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  registra('gfa-fusi', fig(380, 268, prims, 'gfa.fusiDid'));
}

// ---------------------------------------------------------------------------
// 4. Tipi di grafici
// ---------------------------------------------------------------------------

// Tre grafici, tre scopi, con dati veri delle altre lezioni: le città più
// popolose (barre), la temperatura di Lugano mese per mese (linea), le
// regioni naturali della Svizzera (areogramma: un totale che fa 100%).
{
  const prims: Prim[] = [];
  const testi = (y: number, titolo: string, scopo: string, dati: string) => {
    prims.push({ t: 'testo', p: P(188, y), chiave: titolo, testo: '', corpo: 12, peso: 'forte', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(188, y + 18), chiave: scopo, testo: '', corpo: 11, tinta: 'blu', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(188, y + 34), chiave: dati, testo: '', corpo: 9, tinta: 'tenue', ancora: 'inizio' });
  };
  prims.push(...barre(40, 80, 120, 60, DATI.citta.map(([, n]) => ({ valore: n / 1000 })), { cima: 450, passo: 150, vuoto: 0.3, etichetteAsse: false }));
  testi(30, 'gfa.istogrammaBarre', 'gfa.confrontare', 'gfa.datiCitta');
  prims.push({ t: 'linea', da: P(20, 98), a: P(360, 98), tinta: 'tenue', spessore: 1 });
  const Xm = scala(1, 12, 48, 154);
  const Yt = scala(0, 25, 180, 118);
  prims.push(...asseVerticale(40, 180, 118, 0, 25, 5, { xFine: 160, etichette: false }));
  prims.push({ t: 'linea', da: P(40, 180), a: P(164, 180), tinta: 'base', spessore: 1.6 });
  prims.push({ t: 'poly', punti: DATI.luganoT.map((t, i) => P(Xm(i + 1), Yt(t))), bordo: 'rosso', spessore: 2.2, chiusa: false });
  testi(128, 'gfa.graficoLinea', 'gfa.andamento', 'gfa.datiLugano');
  prims.push({ t: 'linea', da: P(20, 198), a: P(360, 198), tinta: 'tenue', spessore: 1 });
  const r = DATI.regioni;
  prims.push(...torta(100, 250, 44, [
    { valore: r.alpi, riempi: 'pienoVerde', bordo: 'verde', testo: `${r.alpi}%` },
    { valore: r.altopiano, riempi: 'pienoOcra', bordo: 'ocra', testo: `${r.altopiano}%` },
    { valore: r.giura, riempi: 'pienoViola', bordo: 'viola', testo: `${r.giura}%` },
  ], { totale: 100, corpo: 9 }));
  testi(228, 'gfa.areogramma', 'gfa.totaleParti', 'gfa.datiRegioni');
  registra('gfa-carte-grafici', fig(380, 304, prims, 'gfa.graficiDid'));
}

// ---------------------------------------------------------------------------
// 5. I sette continenti
// ---------------------------------------------------------------------------

{
  const voci = DATI.continenti.map(([chiave, km2]) => {
    const asia = chiave === 'gfa.asia';
    const ghiaccio = chiave === 'gfa.antartide';
    const valore = Math.round(km2 / 100000) / 10;
    return { chiave, valore, scritta: numero(valore, 1).includes(',') ? numero(valore, 1) : `${numero(valore, 1)},0`, riempi: (asia ? 'pienoOcra' : ghiaccio ? 'chiaro' : 'pieno') as Tinta, bordo: (asia ? 'ocra' : ghiaccio ? 'celeste' : 'blu') as Tinta };
  });
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), chiave: 'gfa.continentiTitolo', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' }];
  prims.push(...barreValori(124, 34, 206, voci, { massimo: 50, passo: 10, alto: 18, distanza: 8, decimali: 1, corpo: 10 }));
  prims.push(...voceLegenda(40, 248, 'pienoOcra', 'ocra', 'gfa.asiaGrande'));
  prims.push(...voceLegenda(40, 268, 'chiaro', 'celeste', 'gfa.antartideFredda'));
  registra('gfa-continenti', fig(380, 282, prims, 'gfa.continentiDid'));
}

// ---------------------------------------------------------------------------
// 6. Le fasce climatiche
// ---------------------------------------------------------------------------

// Il globo il giorno dell'equinozio, con il Sole a sinistra. I tropici a
// 23,4° e i circoli polari a 66,6° delimitano le fasce. Due fasci di raggi
// uguali: all'equatore colpiscono un arco corto (calore concentrato), verso
// il polo un arco molto più lungo (lo stesso calore sparso): la torcia della
// lezione.
{
  const cx = 200;
  const cy = 128;
  const R = 100;
  const tropico = 23.44;
  const circolo = 66.56;
  const prims: Prim[] = [
    fasciaGlobo(cx, cy, R, circolo, 90, 'pieno'),
    fasciaGlobo(cx, cy, R, tropico, circolo, 'pienoVerde'),
    fasciaGlobo(cx, cy, R, -tropico, tropico, 'pienoRosso'),
    fasciaGlobo(cx, cy, R, -circolo, -tropico, 'pienoVerde'),
    fasciaGlobo(cx, cy, R, -90, -circolo, 'pieno'),
    { t: 'cerchio', c: P(cx, cy), r: R, bordo: 'blu', spessore: 1.8 },
  ];
  for (const lat of [circolo, tropico, -tropico, -circolo]) {
    const a = suGlobo(cx, cy, R, lat, -90);
    const b = suGlobo(cx, cy, R, lat, 90);
    prims.push({ t: 'linea', da: a, a: b, tinta: 'base', spessore: 1, tratteggio: true });
    prims.push({ t: 'testo', p: P(b.x + 6, b.y), testo: `${numero(Math.abs(lat), 1)}° ${lat > 0 ? 'N' : 'S'}`, corpo: 9, peso: 'forte', ancora: 'inizio' });
  }
  prims.push({ t: 'linea', da: P(cx - R, cy), a: P(cx + R, cy), tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(cx + R + 6, cy), testo: '0°', corpo: 9, peso: 'forte', ancora: 'inizio' });
  // I raggi del Sole, orizzontali, e l'arco di superficie che scaldano.
  const fascio = (yc: number, tinta: Tinta) => {
    const ys = [yc - 10, yc, yc + 10];
    for (const y of ys) {
      const xi = cx - Math.sqrt(R * R - (y - cy) * (y - cy));
      prims.push({ t: 'freccia', da: P(14, y), a: P(Math.round((xi - 2) * 100) / 100, y), tinta: 'ocra', spessore: 1.4 });
    }
    const alto = P(Math.round((cx - Math.sqrt(R * R - (ys[0] - cy) ** 2)) * 100) / 100, ys[0]);
    const basso = P(Math.round((cx - Math.sqrt(R * R - (ys[2] - cy) ** 2)) * 100) / 100, ys[2]);
    prims.push({ t: 'path', d: `M ${alto.x} ${alto.y} A ${R} ${R} 0 0 0 ${basso.x} ${basso.y}`, bordo: tinta, spessore: 4.5 });
  };
  fascio(cy, 'rosso');
  fascio(Math.round((cy - R * Math.sin(60 * Math.PI / 180)) * 100) / 100, 'blu');
  prims.push({ t: 'testo', p: P(52, 86), chiave: 'gfa.raggiSole', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push(...voceLegenda(18, 252, 'pienoRosso', 'rosso', 'gfa.fasciaTropicale'));
  prims.push(...voceLegenda(140, 252, 'pienoVerde', 'verde', 'gfa.fasciaTemperata'));
  prims.push(...voceLegenda(262, 252, 'pieno', 'blu', 'gfa.fasciaPolare'));
  registra('gfa-fasce', fig(380, 268, prims, 'gfa.fasceDid'));
}

// ---------------------------------------------------------------------------
// 7. Tempo e clima: il climogramma di Lugano
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), chiave: 'gfa.climaLugano', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' }];
  prims.push(...climogramma(56, 206, 268, 160, DATI.luganoT, DATI.luganoP, { tMin: 0, tMax: 25, tPasso: 5, pMax: 200, pPasso: 50 }));
  prims.push({ t: 'testo', p: P(190, 232), chiave: 'gfa.mesi', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(40, 254), a: P(58, 254), tinta: 'rosso', spessore: 2.4 });
  prims.push({ t: 'testo', p: P(64, 254), chiave: 'gfa.temperaturaMedia', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push(...voceLegenda(206, 254, 'pieno', 'blu', 'gfa.precipitazioni'));
  prims.push({ t: 'testo', p: P(190, 274), chiave: 'gfa.fonteMeteo', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('gfa-climogramma', fig(380, 286, prims, 'gfa.climaDid'));
}

// ---------------------------------------------------------------------------
// 8. Fiumi, bacini e spartiacque
// ---------------------------------------------------------------------------

// Sopra uno schema visto dall'alto: sorgente, affluenti, foce, e il bacino
// che raccoglie tutte le acque. Sotto una cresta vista di fianco: lo
// spartiacque manda le gocce in due bacini diversi.
{
  const prims: Prim[] = [];
  // Il mare, poi il bacino tratteggiato, poi i fiumi.
  prims.push({ t: 'poly', punti: [P(330, 104), P(380, 104), P(380, 166), P(330, 166)], riempi: 'pieno', bordo: 'blu', spessore: 1, chiusa: true });
  prims.push({ t: 'path', d: 'M 32 44 Q 120 6 226 28 Q 306 46 324 112 Q 304 162 222 154 Q 120 146 60 124 Q 14 92 32 44 Z', bordo: 'ocra', spessore: 1.6, tratteggio: true });
  prims.push({ t: 'poly', punti: [P(48, 56), P(90, 72), P(140, 78), P(190, 98), P(240, 110), P(290, 124), P(330, 132)], bordo: 'blu', spessore: 3, chiusa: false });
  prims.push({ t: 'poly', punti: [P(104, 28), P(122, 52), P(140, 78)], bordo: 'blu', spessore: 1.6, chiusa: false });
  prims.push({ t: 'poly', punti: [P(226, 40), P(236, 76), P(240, 110)], bordo: 'blu', spessore: 1.6, chiusa: false });
  prims.push({ t: 'poly', punti: [P(160, 142), P(178, 120), P(190, 98)], bordo: 'blu', spessore: 1.6, chiusa: false });
  prims.push({ t: 'cerchio', c: P(48, 56), r: 4, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push({ t: 'testo', p: P(52, 76), chiave: 'gfa.sorgente', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(128, 36), chiave: 'gfa.affluente', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(310, 104), chiave: 'gfa.foce', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(355, 124), chiave: 'gfa.mare', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(96, 112), chiave: 'gfa.bacino', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(20, 178), a: P(360, 178), tinta: 'tenue', spessore: 1 });
  // La cresta, vista di fianco.
  prims.push({ t: 'poly', punti: [P(20, 310), P(20, 296), P(110, 262), P(190, 206), P(270, 262), P(360, 296), P(360, 310)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  prims.push({ t: 'linea', da: P(190, 200), a: P(190, 230), tinta: 'rosso', spessore: 2, tratteggio: true });
  prims.push({ t: 'testo', p: P(190, 192), chiave: 'gfa.spartiacque', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'cerchio', c: P(176, 214), r: 4, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push({ t: 'cerchio', c: P(204, 214), r: 4, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push({ t: 'freccia', da: P(170, 222), a: P(108, 270), tinta: 'blu', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(210, 222), a: P(272, 270), tinta: 'blu', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(100, 298), chiave: 'gfa.unBacino', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(280, 298), chiave: 'gfa.altroBacino', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  registra('gfa-fiume', fig(380, 318, prims, 'gfa.fiumeDid'));
}

// ---------------------------------------------------------------------------
// 9. Alpi, Altopiano e Giura: superficie e popolazione
// ---------------------------------------------------------------------------

// La superficie: Alpi 60%, Altopiano 30%, Giura 10%. La popolazione: circa
// due terzi sull'Altopiano. L'Altopiano sta per primo in tutte e due le
// barre, così si vede subito quanto cresce.
{
  const r = DATI.regioni;
  const prims: Prim[] = [...affianca(190, 14, 'gfa.svizzera', '41 285 km²', { corpo: 12 })];
  prims.push({ t: 'testo', p: P(102, 56), chiave: 'gfa.superficie', testo: '', corpo: 11, peso: 'forte', ancora: 'fine' });
  prims.push(...barraImpilata(110, 40, 250, 32, [
    { valore: r.altopiano, riempi: 'pienoOcra', bordo: 'ocra', testo: `${r.altopiano}%` },
    { valore: r.alpi, riempi: 'pienoVerde', bordo: 'verde', testo: `${r.alpi}%` },
    { valore: r.giura, riempi: 'pienoViola', bordo: 'viola', testo: `${r.giura}%` },
  ], { corpo: 11 }));
  prims.push({ t: 'testo', p: P(102, 112), chiave: 'gfa.popolazione', testo: '', corpo: 11, peso: 'forte', ancora: 'fine' });
  prims.push(...barraImpilata(110, 96, 250, 32, [
    { valore: 200 / 3, riempi: 'pienoOcra', bordo: 'ocra', testo: '≈ 2/3' },
    { valore: 100 / 3, riempi: 'pieno', bordo: 'blu', testo: '≈ 1/3' },
  ]));
  prims.push(...voceLegenda(40, 152, 'pienoOcra', 'ocra', 'gfa.altopiano'));
  prims.push(...voceLegenda(200, 152, 'pienoVerde', 'verde', 'gfa.alpi'));
  prims.push(...voceLegenda(40, 174, 'pienoViola', 'viola', 'gfa.giura'));
  prims.push(...voceLegenda(200, 174, 'pieno', 'blu', 'gfa.alpiGiura'));
  prims.push({ t: 'testo', p: P(190, 204), chiave: 'gfa.estesaMenoAbitata', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('gfa-regioni', fig(380, 218, prims, 'gfa.regioniDid'));
}

// ---------------------------------------------------------------------------
// 10. La Svizzera da sud a nord: una sezione schematica
// ---------------------------------------------------------------------------

// Uno schema, non una misura: le altezze non sono in scala, ma l'ordine sì.
// Da sud a nord: Alpi, Altopiano, Giura. Il treno dal Ticino a Zurigo passa
// sotto le Alpi, nella galleria di base del San Gottardo.
{
  const profilo = [
    P(24, 194), P(52, 184), P(76, 128), P(96, 146), P(118, 86), P(138, 112), P(160, 60), P(182, 104), P(200, 88),
    P(216, 132), P(232, 176), P(252, 184), P(272, 176), P(292, 186), P(306, 160), P(316, 176), P(328, 150), P(340, 174), P(356, 194),
  ];
  const prims: Prim[] = [{ t: 'poly', punti: [P(24, 204), ...profilo, P(356, 204)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true }];
  prims.push({ t: 'linea', da: P(64, 190), a: P(224, 190), tinta: 'rosso', spessore: 2, tratteggio: true });
  prims.push({ t: 'testo', p: P(144, 176), chiave: 'gfa.galleria', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(30, 174), testo: 'Lugano', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(160, 46), chiave: 'gfa.gottardo', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(262, 164), chiave: 'gfa.zurigo', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(352, 210), chiave: 'gfa.basilea', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  // Le tre fasce, con lo stesso colore della figura delle regioni.
  const fasce: [number, number, Tinta, string][] = [[56, 230, 'verde', 'gfa.alpi'], [234, 296, 'ocra', 'gfa.altopiano'], [298, 346, 'viola', 'gfa.giura']];
  for (const [a, b, tinta, chiave] of fasce) {
    prims.push({ t: 'linea', da: P(a, 222), a: P(b, 222), tinta, spessore: 3 });
    prims.push({ t: 'testo', p: P((a + b) / 2, 236), chiave, testo: '', corpo: 10, peso: 'forte', tinta, ancora: 'mezzo' });
  }
  prims.push({ t: 'freccia', da: P(120, 258), a: P(260, 258), tinta: 'base', spessore: 1.6 });
  prims.push({ t: 'testo', p: P(112, 258), chiave: 'gfa.sud', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(268, 258), chiave: 'gfa.nord', testo: '', corpo: 10, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(190, 280), chiave: 'gfa.schemaNonScala', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('gfa-sezione', fig(380, 292, prims, 'gfa.sezioneDid'));
}

// ---------------------------------------------------------------------------
// 11. Le lingue principali
// ---------------------------------------------------------------------------

// UST 2024. Barre, perché qui si confrontano quantità: le quattro lingue
// nazionali non fanno un intero (mancano le altre lingue, e ognuno può
// indicarne più di una).
{
  const tinte: [Tinta, Tinta][] = [['pieno', 'blu'], ['pienoVerde', 'verde'], ['pienoRosso', 'rosso'], ['pienoViola', 'viola']];
  const voci = DATI.lingue.map(([chiave, p], i) => ({ chiave, valore: p, riempi: tinte[i][0], bordo: tinte[i][1], scritta: `${numero(p, 1)}%` }));
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), chiave: 'gfa.lingueTitolo', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' }];
  prims.push(...barreValori(108, 36, 228, voci, { massimo: 70, passo: 10, alto: 22, distanza: 10, corpo: 11 }));
  // La somma delle barre fa 91,9, non 100: mancano le altre lingue, e ognuno
  // può indicarne più di una (con tutte le lingue il totale supera 100).
  prims.push({ t: 'testo', p: P(190, 194), chiave: 'gfa.altreLingue', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 210), chiave: 'gfa.piuLingue', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('gfa-lingue', fig(380, 224, prims, 'gfa.lingueDid'));
}

// ---------------------------------------------------------------------------
// 12. L'economia: gli occupati nei tre settori
// ---------------------------------------------------------------------------

{
  const s = DATI.settori;
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), chiave: 'gfa.occupatiTitolo', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' }];
  const x0 = 30;
  const larghezza = 320;
  prims.push(...barraImpilata(x0, 56, larghezza, 34, [
    { valore: s.primario, riempi: 'pienoVerde', bordo: 'verde' },
    { valore: s.secondario, riempi: 'pienoOcra', bordo: 'ocra', testo: `${numero(s.secondario, 1)}%` },
    { valore: s.terziario, riempi: 'pieno', bordo: 'blu', testo: `${numero(s.terziario, 1)}%` },
  ]));
  // Il primario è troppo stretto per la sua scritta: la riceve sopra.
  const xPrimario = x0 + (larghezza * s.primario) / 200;
  prims.push({ t: 'linea', da: P(xPrimario, 44), a: P(xPrimario, 56), tinta: 'verde', spessore: 1.2 });
  prims.push({ t: 'testo', p: P(xPrimario - 4, 38), testo: `${numero(s.primario, 1)}%`, corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push(...voceLegenda(40, 118, 'pienoVerde', 'verde', 'gfa.primario'));
  prims.push(...voceLegenda(40, 140, 'pienoOcra', 'ocra', 'gfa.secondario'));
  prims.push(...voceLegenda(40, 162, 'pieno', 'blu', 'gfa.terziario'));
  prims.push({ t: 'testo', p: P(190, 194), chiave: 'gfa.treQuarti', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('gfa-settori', fig(380, 208, prims, 'gfa.settoriDid'));
}

// ---------------------------------------------------------------------------
// 13. I 26 cantoni e le loro lingue ufficiali
// ---------------------------------------------------------------------------

// I cantoni nell'ordine della Costituzione federale. 17 di lingua tedesca,
// 4 di lingua francese, il Ticino di lingua italiana, 3 bilingui (Berna,
// Friburgo, Vallese) e i Grigioni trilingui.
export const CANTONI: [string, string[]][] = [
  ['ZH', ['de']], ['BE', ['de', 'fr']], ['LU', ['de']], ['UR', ['de']], ['SZ', ['de']], ['OW', ['de']], ['NW', ['de']],
  ['GL', ['de']], ['ZG', ['de']], ['FR', ['de', 'fr']], ['SO', ['de']], ['BS', ['de']], ['BL', ['de']], ['SH', ['de']],
  ['AR', ['de']], ['AI', ['de']], ['SG', ['de']], ['GR', ['de', 'rm', 'it']], ['AG', ['de']], ['TG', ['de']],
  ['TI', ['it']], ['VD', ['fr']], ['VS', ['de', 'fr']], ['NE', ['fr']], ['GE', ['fr']], ['JU', ['fr']],
];
{
  const colore: Record<string, Tinta> = { de: 'pieno', fr: 'pienoVerde', it: 'pienoRosso', rm: 'pienoViola' };
  const prims: Prim[] = [];
  const scritte: Prim[] = [];
  const lato = 36;
  const passo = 40;
  CANTONI.forEach(([sigla, lingue], i) => {
    const x = 12 + (i % 9) * passo;
    const y = 30 + Math.floor(i / 9) * 38;
    // Le parti colorate dei cantoni con più lingue non hanno bordo: il
    // contorno si disegna dopo, una volta sola, così nessuna riga passa sopra
    // la sigla.
    if (lingue.length === 1) {
      prims.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + 30), P(x, y + 30)], riempi: colore[lingue[0]], bordo: 'base', spessore: 1.2, chiusa: true });
      return void scritte.push({ t: 'testo', p: P(x + lato / 2, y + 15), testo: sigla, corpo: 11, peso: 'forte', ancora: 'mezzo' });
    }
    if (lingue.length === 2) {
      // Bilingue: due triangoli, una lingua per parte.
      prims.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x, y + 30)], riempi: colore[lingue[0]], chiusa: true });
      prims.push({ t: 'poly', punti: [P(x + lato, y), P(x + lato, y + 30), P(x, y + 30)], riempi: colore[lingue[1]], chiusa: true });
    } else {
      // Trilingue: tre strisce.
      lingue.forEach((l, k) => {
        const xa = x + (k * lato) / 3;
        prims.push({ t: 'poly', punti: [P(xa, y), P(xa + lato / 3, y), P(xa + lato / 3, y + 30), P(xa, y + 30)], riempi: colore[l], chiusa: true });
      });
    }
    prims.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + 30), P(x, y + 30)], bordo: 'base', spessore: 1.2, chiusa: true });
    scritte.push({ t: 'testo', p: P(x + lato / 2, y + 15), testo: sigla, corpo: 11, peso: 'forte', ancora: 'mezzo' });
  });
  prims.push(...scritte);
  const conta = (f: (l: string[]) => boolean) => CANTONI.filter(([, l]) => f(l)).length;
  const legenda: [Tinta, Tinta, string, number][] = [
    ['pieno', 'blu', 'gfa.cTedesco', conta((l) => l.length === 1 && l[0] === 'de')],
    ['pienoVerde', 'verde', 'gfa.cFrancese', conta((l) => l.length === 1 && l[0] === 'fr')],
    ['pienoRosso', 'rosso', 'gfa.cItaliano', conta((l) => l.length === 1 && l[0] === 'it')],
    ['pienoOcra', 'ocra', 'gfa.cBilingui', conta((l) => l.length === 2)],
    ['pienoViola', 'viola', 'gfa.cTrilingue', conta((l) => l.length === 3)],
  ];
  if (somma(legenda.map((v) => v[3])) !== 26) throw new Error('i cantoni sono 26');
  legenda.forEach(([riempi, bordo, chiave, n], k) => {
    const y = 152 + k * 18;
    prims.push(...voceLegenda(24, y, riempi, bordo, chiave, String(n)));
    // Il quadratino dei bilingui e del trilingue ha gli stessi colori divisi
    // delle loro caselle: lo si ridisegna sopra.
    if (k === 3) {
      prims.push({ t: 'poly', punti: [P(24, y - 6), P(36, y - 6), P(24, y + 6)], riempi: 'pieno', chiusa: true });
      prims.push({ t: 'poly', punti: [P(36, y - 6), P(36, y + 6), P(24, y + 6)], riempi: 'pienoVerde', chiusa: true });
    }
    if (k === 4) {
      (['pieno', 'pienoViola', 'pienoRosso'] as Tinta[]).forEach((t, j) => {
        prims.push({ t: 'poly', punti: [P(24 + j * 4, y - 6), P(28 + j * 4, y - 6), P(28 + j * 4, y + 6), P(24 + j * 4, y + 6)], riempi: t, chiusa: true });
      });
    }
    if (k >= 3) prims.push({ t: 'poly', punti: [P(24, y - 6), P(36, y - 6), P(36, y + 6), P(24, y + 6)], bordo: 'base', spessore: 1, chiusa: true });
  });
  prims.push({ t: 'testo', p: P(190, 14), chiave: 'gfa.cantoniTitolo', testo: '26', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  registra('gfa-cantoni', fig(380, 246, prims, 'gfa.cantoniDid'));
}

// ---------------------------------------------------------------------------
// 14. Il Ticino: i suoi vicini
// ---------------------------------------------------------------------------

// Uno schema dei vicini, non una carta: ogni vicino sta dalla parte della
// rosa dei venti in cui si trova davvero. A nord Uri, a nord-ovest il
// Vallese, a nord-est e a est i Grigioni; a sud l'Italia: il Piemonte a
// ovest, la Lombardia a sud e a est.
{
  const prims: Prim[] = [];
  const centro = P(190, 124);
  const vicini: [Punto, string, Tinta, Tinta, string?][] = [
    [P(190, 34), 'Uri', 'pieno', 'blu'],
    [P(72, 60), '', 'pieno', 'blu', 'gfa.vallese'],
    [P(308, 60), '', 'pieno', 'blu', 'gfa.grigioni'],
    [P(72, 206), '', 'pienoVerde', 'verde', 'gfa.piemonte'],
    [P(300, 206), '', 'pienoVerde', 'verde', 'gfa.lombardia'],
  ];
  for (const [p] of vicini) prims.push({ t: 'linea', da: centro, a: p, tinta: 'tenue', spessore: 1.2 });
  // Il confine di Stato: fra il Ticino e l'Italia.
  prims.push({ t: 'linea', da: P(30, 170), a: P(350, 170), tinta: 'rosso', spessore: 2, tratteggio: true });
  prims.push({ t: 'testo', p: P(350, 160), chiave: 'gfa.confineStato', testo: '', corpo: 9, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  for (const [p, testo, riempi, bordo, chiave] of vicini) {
    prims.push({ t: 'poly', punti: [P(p.x - 46, p.y - 13), P(p.x + 46, p.y - 13), P(p.x + 46, p.y + 13), P(p.x - 46, p.y + 13)], riempi, bordo, spessore: 1.6, chiusa: true });
    prims.push({ t: 'testo', p, testo, chiave, corpo: 11, peso: 'forte', tinta: bordo, ancora: 'mezzo' });
  }
  prims.push({ t: 'poly', punti: [P(130, 104), P(250, 104), P(250, 144), P(130, 144)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 2.2, chiusa: true });
  prims.push({ t: 'testo', p: P(190, 116), chiave: 'gfa.ticino', testo: '', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 134), chiave: 'gfa.capoluogo', testo: '', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 240), chiave: 'gfa.italia', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // La rosa dei venti, ridotta al nord.
  prims.push({ t: 'freccia', da: P(358, 132), a: P(358, 100), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(358, 90), testo: 'N', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 262), chiave: 'gfa.luganoPiuGrande', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('gfa-ticino-confini', fig(380, 276, prims, 'gfa.ticinoConfiniDid'));
}

// ---------------------------------------------------------------------------
// 15. Il Ticino: valli, fiumi e laghi
// ---------------------------------------------------------------------------

// Una carta semplificata ma in scala: i paesi e i fiumi stanno dove stanno
// davvero (coordinate in DATI.ticino), le rive dei laghi sono semplificate.
// Lugano sta a sud di Bellinzona e un poco a ovest; Locarno a ovest, alla
// foce della Maggia. La cornice taglia il Lago Maggiore, che continua in
// Italia per altri 50 km. Le quote dei laghi sono quelle vere.
{
  const T = DATI.ticino;
  const C = cartaLocale({ nord: T.cornice.nord, ovest: T.cornice.ovest, latMedia: 46.22, x0: 108, y0: 24, pxKm: T.pxKm });
  const pt = (q: [number, number]) => C(q[0], q[1]);
  const no = C(T.cornice.nord, T.cornice.ovest);
  const se = C(T.cornice.sud, T.cornice.est);
  const prims: Prim[] = [
    { t: 'poly', punti: T.pianoMagadino.map(pt), riempi: 'pienoVerde', bordo: 'verde', spessore: 1, chiusa: true },
    { t: 'poly', punti: T.lagoMaggiore.map(pt), riempi: 'pieno', bordo: 'blu', spessore: 1.2, chiusa: true },
    { t: 'poly', punti: T.lagoLugano.map(pt), riempi: 'pieno', bordo: 'blu', spessore: 1.2, chiusa: true },
    { t: 'poly', punti: T.fiumeTicino.map(pt), bordo: 'blu', spessore: 2.2, chiusa: false },
    { t: 'poly', punti: T.fiumeMaggia.map(pt), bordo: 'blu', spessore: 1.8, chiusa: false },
    // La cornice, disegnata sopra: dove taglia il lago si vede che la carta
    // finisce, non il lago.
    { t: 'poly', punti: [no, P(se.x, no.y), se, P(no.x, se.y)], bordo: 'tenue', spessore: 1.6, chiusa: true },
  ];
  const b = pt(T.bellinzona);
  const l = pt(T.locarno);
  const u = pt(T.lugano);
  for (const c of [b, l, u]) prims.push({ t: 'cerchio', c, r: 4, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push({ t: 'linea', da: P(b.x + 5, b.y), a: P(se.x + 3, b.y), tinta: 'rosso', spessore: 0.8 });
  prims.push({ t: 'testo', p: P(se.x + 6, b.y), chiave: 'gfa.bellinzona', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(l.x + 6, l.y - 11), testo: 'Locarno', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(u.x - 7, u.y - 8), testo: 'Lugano', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  // Le valli e la pianura.
  const lav = pt([46.443, 8.843]);
  prims.push({ t: 'testo', p: P(lav.x + 10, lav.y - 2), chiave: 'gfa.leventina', testo: '', corpo: 10, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(no.x - 5, pt([46.338, 8.608]).y), chiave: 'gfa.valleMaggia', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  const piano = pt([46.150, 8.950]);
  prims.push({ t: 'testo', p: P(piano.x + 14, piano.y + 12), chiave: 'gfa.pianoMagadino', testo: '', corpo: 9, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // I fiumi, in blu.
  const osogna = pt([46.311, 9.011]);
  prims.push({ t: 'testo', p: P(osogna.x + 8, osogna.y + 4), chiave: 'gfa.ticino', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  const someo = pt([46.287, 8.665]);
  prims.push({ t: 'testo', p: P(someo.x + 8, someo.y - 4), testo: 'Maggia', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  // I laghi, con la loro quota, fuori dalla cornice: una linea sottile li
  // collega al loro lago.
  const luino = pt([46.000, 8.745]);
  const sinistra = no.x - 5;
  prims.push({ t: 'linea', da: P(sinistra + 2, luino.y + 6), a: P(luino.x - 16, luino.y + 6), tinta: 'blu', spessore: 0.8 });
  prims.push({ t: 'testo', p: P(sinistra, luino.y - 2), chiave: 'gfa.lagoMaggiore', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(sinistra, luino.y + 13), testo: `${T.quotaMaggiore} m`, corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  const porlezza = pt([46.036, 9.130]);
  const destra = se.x + 5;
  prims.push({ t: 'linea', da: P(porlezza.x + 2, porlezza.y), a: P(destra - 2, porlezza.y), tinta: 'blu', spessore: 0.8 });
  prims.push({ t: 'testo', p: P(destra, porlezza.y - 8), chiave: 'gfa.lagoLugano', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(destra, porlezza.y + 7), testo: `${T.quotaLugano} m`, corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  // Il nord e la scala grafica: 10 km, in due tratti da 5.
  prims.push({ t: 'freccia', da: P(330, 70), a: P(330, 40), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(330, 30), testo: 'N', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  const cinque = 5 * T.pxKm;
  const xs = 296;
  const ys = se.y - 8;
  prims.push({ t: 'poly', punti: [P(xs, ys - 3), P(xs + cinque, ys - 3), P(xs + cinque, ys + 3), P(xs, ys + 3)], riempi: 'base', bordo: 'base', spessore: 1, chiusa: true });
  prims.push({ t: 'poly', punti: [P(xs + cinque, ys - 3), P(xs + 2 * cinque, ys - 3), P(xs + 2 * cinque, ys + 3), P(xs + cinque, ys + 3)], riempi: 'chiaro', bordo: 'base', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(xs, ys - 12), testo: '0', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(xs + 2 * cinque, ys - 12), testo: '10 km', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, se.y + 18), chiave: 'gfa.cartaSemplificata', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('gfa-ticino-territorio', fig(380, Math.round(se.y + 32), prims, 'gfa.ticinoTerritorioDid'));
}

// ---------------------------------------------------------------------------
// 16. La periurbanizzazione
// ---------------------------------------------------------------------------

// La città in mezzo, con il lavoro e la scuola; intorno i comuni dove si va
// ad abitare, con le case e il giardino. Ogni mattina si entra in città,
// ogni sera se ne esce: sono i pendolari.
{
  const c = P(190, 132);
  const prims: Prim[] = [
    { t: 'cerchio', c, r: 104, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, tratteggio: true },
    { t: 'cerchio', c, r: 46, riempi: 'pienoRosso', bordo: 'rosso', spessore: 2 },
  ];
  // Le case: un quadrato e un tetto, sparse nell'anello.
  const case_: number[] = [20, 65, 110, 155, 200, 245, 290, 335];
  for (const g of case_) {
    const a = (g * Math.PI) / 180;
    const x = Math.round((c.x + 78 * Math.cos(a)) * 10) / 10;
    const y = Math.round((c.y + 78 * Math.sin(a)) * 10) / 10;
    prims.push({ t: 'poly', punti: [P(x - 7, y - 2), P(x + 7, y - 2), P(x + 7, y + 9), P(x - 7, y + 9)], riempi: 'chiaro', bordo: 'ocra', spessore: 1.2, chiusa: true });
    prims.push({ t: 'poly', punti: [P(x - 9, y - 2), P(x, y - 10), P(x + 9, y - 2)], riempi: 'ocra', bordo: 'ocra', spessore: 1, chiusa: true });
  }
  // I pendolari: frecce verso la città.
  for (const g of [42, 132, 222, 312]) {
    const a = (g * Math.PI) / 180;
    prims.push({ t: 'freccia', da: P(c.x + 92 * Math.cos(a), c.y + 92 * Math.sin(a)), a: P(c.x + 53 * Math.cos(a), c.y + 53 * Math.sin(a)), tinta: 'blu', spessore: 2 });
  }
  prims.push({ t: 'testo', p: P(c.x, c.y - 8), chiave: 'gfa.citta', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(c.x, c.y + 10), chiave: 'gfa.lavoroScuola', testo: '', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(c.x, 18), chiave: 'gfa.comuniVicini', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(c.x, 252), chiave: 'gfa.pendolari', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(c.x, 274), chiave: 'gfa.conseguenze', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('gfa-periurbano', fig(380, 286, prims, 'gfa.periurbanoDid'));
}

// ---------------------------------------------------------------------------
// 17. La densità di popolazione
// ---------------------------------------------------------------------------

// Tre quadrati di un chilometro per lato. Un pallino = 10 abitanti. I numeri
// della lezione: sull'Altopiano oltre 450 abitanti per km², la media
// svizzera circa 215, in alcune valli alpine meno di 20.
{
  // Ogni quadrato ha tanti pallini quanti ne servono perché la scritta sia
  // vera contandoli: 46 pallini sono 460 abitanti, davvero « oltre 450 »; un
  // pallino solo sono 10 abitanti, davvero « sotto i 20 ».
  const casi: { pallini: number; chiave: string; scritta: string; vero: (ab: number) => boolean }[] = [
    { pallini: 46, chiave: 'gfa.altopiano', scritta: '> 450', vero: (ab) => ab > 450 },
    { pallini: 22, chiave: 'gfa.mediaSvizzera', scritta: '≈ 215', vero: (ab) => Math.abs(ab - 215) <= 5 },
    { pallini: 1, chiave: 'gfa.valleAlpina', scritta: '< 20', vero: (ab) => ab < 20 },
  ];
  for (const c of casi) if (!c.vero(c.pallini * 10)) throw new Error(`${c.pallini} pallini non fanno « ${c.scritta} »`);
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), chiave: 'gfa.unKm2', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' }];
  casi.forEach(({ pallini, chiave, scritta }, i) => {
    const x0 = 22 + i * 124;
    const y0 = 30;
    prims.push({ t: 'poly', punti: [P(x0, y0), P(x0 + 96, y0), P(x0 + 96, y0 + 96), P(x0, y0 + 96)], riempi: 'chiaro', bordo: 'base', spessore: 1.4, chiusa: true });
    for (let k = 0; k < pallini; k++) {
      const col = k % 9;
      const riga = Math.floor(k / 9);
      prims.push({ t: 'cerchio', c: P(x0 + 8 + col * 10, y0 + 8 + riga * 10), r: 3, riempi: 'rosso', bordo: 'rosso', spessore: 0.8 });
    }
    prims.push({ t: 'testo', p: P(x0 + 48, y0 + 112), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x0 + 48, y0 + 130), testo: scritta, corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  });
  prims.push({ t: 'cerchio', c: P(132, 186), r: 3, riempi: 'rosso', bordo: 'rosso', spessore: 0.8 });
  prims.push({ t: 'testo', p: P(140, 186), testo: '= 10', chiave: 'gfa.abitanti', corpo: 10, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(30, 202), a: P(350, 202), tinta: 'tenue', spessore: 1 });
  const ab = 60000;
  const km2 = 300;
  prims.push({ t: 'testo', p: P(190, 222), testo: `${migliaia(ab)} : ${km2} = ${ab / km2}`, chiave: 'gfa.abKm2', corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('gfa-densita', fig(380, 236, prims, 'gfa.densitaDid'));
}

// ---------------------------------------------------------------------------
// 18. I tre settori: prende, trasforma, serve
// ---------------------------------------------------------------------------

// L'esempio della lezione: il legno. Chi taglia l'albero sta nel primario,
// il falegname che fa il mobile nel secondario, chi lo vende nel terziario.
{
  const prims: Prim[] = [];
  const pannelli: [number, Tinta, Tinta, string, string, string][] = [
    [20, 'pienoVerde', 'verde', 'gfa.primarioBreve', 'gfa.prende', 'gfa.boscaiolo'],
    [140, 'pienoOcra', 'ocra', 'gfa.secondarioBreve', 'gfa.trasforma', 'gfa.falegname'],
    [260, 'pieno', 'blu', 'gfa.terziarioBreve', 'gfa.serve', 'gfa.negozio'],
  ];
  for (const [x, riempi, bordo, titolo, verbo, esempio] of pannelli) {
    prims.push({ t: 'poly', punti: [P(x, 34), P(x + 100, 34), P(x + 100, 124), P(x, 124)], riempi, bordo, spessore: 1.8, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 50, 18), chiave: titolo, testo: '', corpo: 11, peso: 'forte', tinta: bordo, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 50, 140), chiave: verbo, testo: '', corpo: 13, peso: 'forte', tinta: bordo, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 50, 160), chiave: esempio, testo: '', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  }
  // L'albero.
  prims.push({ t: 'poly', punti: [P(66, 98), P(74, 98), P(74, 114), P(66, 114)], riempi: 'ocra', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push({ t: 'poly', punti: [P(70, 46), P(92, 100), P(48, 100)], riempi: 'verde', bordo: 'verde', spessore: 1, chiusa: true });
  // Il mobile: un tavolo.
  prims.push({ t: 'poly', punti: [P(160, 74), P(220, 74), P(220, 82), P(160, 82)], riempi: 'ocra', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push({ t: 'linea', da: P(166, 82), a: P(166, 112), tinta: 'ocra', spessore: 4 });
  prims.push({ t: 'linea', da: P(214, 82), a: P(214, 112), tinta: 'ocra', spessore: 4 });
  // Il negozio: la casa con la tenda a strisce.
  prims.push({ t: 'poly', punti: [P(284, 72), P(336, 72), P(336, 114), P(284, 114)], riempi: 'chiaro', bordo: 'blu', spessore: 1.4, chiusa: true });
  for (let k = 0; k < 4; k++) {
    prims.push({ t: 'poly', punti: [P(282 + k * 14, 60), P(296 + k * 14, 60), P(296 + k * 14, 72), P(282 + k * 14, 72)], riempi: k % 2 === 0 ? 'rosso' : 'chiaro', bordo: 'rosso', spessore: 1, chiusa: true });
  }
  prims.push({ t: 'poly', punti: [P(302, 90), P(318, 90), P(318, 114), P(302, 114)], riempi: 'pieno', bordo: 'blu', spessore: 1.2, chiusa: true });
  prims.push({ t: 'freccia', da: P(122, 79), a: P(138, 79), tinta: 'base', spessore: 2 });
  prims.push({ t: 'freccia', da: P(242, 79), a: P(258, 79), tinta: 'base', spessore: 2 });
  registra('gfa-tre-settori', fig(380, 174, prims, 'gfa.treSettoriDid'));
}

// ---------------------------------------------------------------------------
// 19. Città e urbanizzazione: le cinque città più popolose
// ---------------------------------------------------------------------------

{
  const voci = DATI.citta.map(([chiave, n], i) => ({ chiave, valore: n, riempi: (i === 0 ? 'pienoRosso' : 'pieno') as Tinta, bordo: (i === 0 ? 'rosso' : 'blu') as Tinta }));
  const prims: Prim[] = [{ t: 'testo', p: P(190, 14), chiave: 'gfa.cittaTitolo', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' }];
  prims.push(...barreValori(96, 36, 218, voci, { massimo: 500000, passo: 100000, alto: 20, distanza: 8, corpo: 10, formato: migliaia }));
  prims.push({ t: 'testo', p: P(190, 210), chiave: 'gfa.cittaMedie', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('gfa-citta', fig(380, 224, prims, 'gfa.cittaDid'));
}
