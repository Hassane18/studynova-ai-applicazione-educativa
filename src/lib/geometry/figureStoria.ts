// Le figure della storia.
//
// Tre regole. Primo: il tempo è in scala. Ogni linea del tempo dà lo stesso
// spazio a ogni anno, così la storia antica appare lunga quanto è stata e il
// Novecento breve quanto è stato. Secondo: ogni numero ha una fonte, scritta
// qui accanto al dato (MeteoSvizzera e UST per la geografia, qui swissvotes,
// NOAA, IPCC, Britannica e Wikipedia). Terzo: dove la storia non è certa, la
// figura lo dice: un racconto non si disegna come un documento.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import {
  asseTempo, cartaMondo, croce, durata, etichettaAnno, fascia, omino, scalaTempo, scatola, secolo, spezzaRotta, spunta,
} from './storia';

const P = (x: number, y: number): Punto => ({ x, y });
const arrotonda = (v: number): number => Math.round(v * 100) / 100;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// Una parola del dizionario, con un eventuale testo davanti (« 1291 Patto federale »).
function S(x: number, y: number, chiave: string, op: { testo?: string; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora } = {}): Prim {
  return { t: 'testo', p: P(x, y), chiave, testo: op.testo ?? '', corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
// Un testo che non si traduce: numeri, date, formule.
function L(x: number, y: number, testo: string, op: { corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora } = {}): Prim {
  return { t: 'testo', p: P(x, y), testo, corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
const F = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'base', spessore = 1.6): Prim => ({ t: 'freccia', da: P(x1, y1), a: P(x2, y2), tinta, spessore });
const R = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'tenue', spessore = 1, tratteggio = false): Prim => ({ t: 'linea', da: P(x1, y1), a: P(x2, y2), tinta, spessore, tratteggio });
// Una parentesi graffa piatta sotto (o sopra) un tratto: segna quanto dura.
function parentesi(xa: number, xb: number, y: number, verso: 1 | -1, tinta: Tinta): Prim[] {
  return [R(xa, y, xb, y, tinta, 1.4), R(xa, y, xa, y - 5 * verso, tinta, 1.4), R(xb, y, xb, y - 5 * verso, tinta, 1.4)];
}

// ---------------------------------------------------------------------------
// I dati, con la loro fonte
// ---------------------------------------------------------------------------

export const DATI = {
  // Lezione 2: le cesure tradizionali della storia europea.
  periodi: { scrittura: -3200, roma: 476, colombo: 1492, rivoluzione: 1789, oggi: 2026 },
  // Lezione 5: la nostra specie ha circa 300 000 anni (fossili di Jebel Irhoud,
  // Hublin e altri, Nature 2017; Smithsonian); l'agricoltura circa 10 000.
  specie: 300000,
  agricoltura: 10000,
  // Lezione 7: Atene nel IV secolo a.C., stima: circa 30 000 cittadini maschi
  // adulti su 250 000–300 000 abitanti dell'Attica (Wikipedia, Athenian democracy).
  atene: { votanti: 30000, abitantiMin: 250000, abitantiMax: 300000 },
  // Lezione 11: Patto federale 1291; Libro bianco di Sarnen scritto verso il
  // 1470 dal cancelliere obvaldese Hans Schriber (Museo nazionale svizzero);
  // festa nazionale del 1° agosto dal 1891.
  tell: { patto: 1291, sarnen: 1470, stato: 1848, festa: 1891 },
  // Lezione 13: i 13 cantoni nel Cinquecento. Riformati Zurigo, Berna, Basilea
  // e Sciaffusa; misti Glarona e Appenzello (diviso nel 1597); gli altri
  // cattolici (Wikipedia, Reformation in Switzerland).
  tredici: [
    ['ZH', 'r'], ['BE', 'r'], ['LU', 'c'], ['UR', 'c'], ['SZ', 'c'], ['UW', 'c'], ['ZG', 'c'],
    ['GL', 'm'], ['FR', 'c'], ['SO', 'c'], ['BS', 'r'], ['SH', 'r'], ['AP', 'm'],
  ] as [string, 'r' | 'c' | 'm'][],
  // Lezione 14: deputati agli Stati generali del 1789 (Wikipedia francese:
  // 291 clero, 270 nobiltà, 578 terzo stato). Popolazione circa 28 milioni, di
  // cui circa mezzo milione fra nobili ed ecclesiastici (Assemblée nationale).
  stati1789: { clero: 291, nobilta: 270, terzo: 578, popolazione: 28, privilegiati: 0.5 },
  // Lezione 24: paesi africani diventati indipendenti, anno per anno, dal 1945
  // al 1980 (Britannica, List of African countries' independence dates).
  africa: {
    1951: 1, 1956: 3, 1957: 1, 1958: 1, 1960: 17, 1961: 2, 1962: 4, 1963: 1, 1964: 2, 1965: 1,
    1966: 2, 1968: 3, 1973: 1, 1975: 5, 1976: 1, 1977: 1, 1980: 1,
  } as Record<number, number>,
  // Lezione 26: l'anno in cui le donne ottengono il voto alle stesse
  // condizioni degli uomini (Wikipedia, Timeline of women's suffrage; nzhistory).
  suffragio: [
    ['sto.nuovaZelanda', 1893], ['sto.finlandia', 1906], ['sto.norvegia', 1913], ['sto.germania', 1918],
    ['sto.statiUniti', 1920], ['sto.regnoUnito', 1928], ['sto.francia', 1944], ['sto.italia', 1945],
    ['sto.svizzera', 1971], ['sto.liechtenstein', 1984],
  ] as [string, number][],
  // Lezione 22: circa 21 000 rifugiati ebrei accolti, su circa 51 000 profughi
  // civili (Dizionario storico della Svizzera, « Weltkrieg, Zweiter »; Museo
  // nazionale svizzero). Nel disegno ogni omino vale 1000 persone.
  asilo: { accolti: 21000, perOmino: 1000 },
  // Lezioni 27 e 28: votazioni federali (swissvotes.ch, Archivio federale).
  voti: { femminile1959No: 67, femminile1971Si: 65.7, onu1986No: 75.7, onu2002Si: 54.6, cantoniSi: 12, cantoniNo: 11, romancio1938Si: 91.6 },
  // Lezione 29: CO2 nell'atmosfera, in ppm. 1750 e 1850 dalle carote di
  // ghiaccio (IPCC AR6, cap. 2: 278,3 e 285,5); 1900 circa 296 (IPCC AR6,
  // 294,8–298,0); dal 1959 le medie annue misurate a Mauna Loa (NOAA).
  co2Ghiaccio: [[1750, 278.3], [1850, 285.5], [1900, 296.4]] as [number, number][],
  co2MaunaLoa: [[1959, 315.98], [1970, 325.68], [1980, 338.76], [1990, 354.45], [2000, 369.71], [2010, 390.1], [2020, 414.21], [2024, 424.61]] as [number, number][],
};

// ---------------------------------------------------------------------------
// 1. Fonti primarie e secondarie
// ---------------------------------------------------------------------------

// L'esempio della lezione: una fotografia del 1950 è una fonte primaria; un
// articolo del 2020 che la commenta è una fonte secondaria.
{
  const X = scalaTempo(30, 340, 1900, 2030);
  const xf = X(1950);
  const xa = X(2020);
  const prims: Prim[] = [];
  // La fotografia: una cornice con le montagne e il sole.
  prims.push({ t: 'poly', punti: [P(xf - 26, 36), P(xf + 26, 36), P(xf + 26, 76), P(xf - 26, 76)], riempi: 'chiaro', bordo: 'base', spessore: 1.6, chiusa: true });
  prims.push({ t: 'poly', punti: [P(xf - 22, 72), P(xf - 8, 52), P(xf + 2, 64), P(xf + 10, 56), P(xf + 22, 72)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2, chiusa: true });
  prims.push({ t: 'cerchio', c: P(xf + 15, 45), r: 4, riempi: 'giallo', bordo: 'ocra', spessore: 1 });
  // L'articolo: una pagina con il titolo e le righe.
  prims.push({ t: 'poly', punti: [P(xa - 18, 34), P(xa + 18, 34), P(xa + 18, 78), P(xa - 18, 78)], riempi: 'chiaro', bordo: 'base', spessore: 1.6, chiusa: true });
  prims.push({ t: 'poly', punti: [P(xa - 13, 40), P(xa + 13, 40), P(xa + 13, 46), P(xa - 13, 46)], riempi: 'pieno', bordo: 'blu', spessore: 1, chiusa: true });
  for (const y of [53, 59, 65, 71]) prims.push(R(xa - 13, y, xa + 13, y, 'inchiostroTenue', 1.2));
  prims.push(S(xf, 88, 'sto.foto1950'));
  prims.push(S(xf, 103, 'sto.fontePrimaria', { corpo: 11, tinta: 'verde' }));
  prims.push(S(xa, 88, 'sto.articolo2020'));
  prims.push(S(xa, 103, 'sto.fonteSecondaria', { corpo: 11, tinta: 'blu' }));
  // L'articolo racconta il passato: la freccia torna indietro nel tempo.
  prims.push(F(xa - 26, 124, X(1960) + 6, 124, 'blu', 1.6));
  prims.push(S((xa - 26 + X(1960) + 6) / 2, 116, 'sto.raccontaInterpreta', { corpo: 9, tinta: 'blu' }));
  prims.push(R(xf, 110, xf, 134, 'verde', 1.2, true));
  prims.push(R(xa, 110, xa, 134, 'blu', 1.2, true));
  prims.push(fascia(X, 142, 8, 1940, 1960, 'pienoVerde', 'verde'));
  prims.push(...asseTempo(X, 142, 1900, 2030, [1900, 1920, 1940, 1960, 1980, 2000, 2020]));
  prims.push(S(xf, 170, 'sto.periodoStudiato', { corpo: 9, tinta: 'verde' }));
  prims.push(S(190, 190, 'sto.primariaDef', { corpo: 10, tinta: 'verde' }));
  prims.push(S(190, 206, 'sto.secondariaDef', { corpo: 10, tinta: 'blu' }));
  registra('sto-fonti', fig(380, 218, prims, 'sto.fontiDid'));
}

// ---------------------------------------------------------------------------
// 2. Periodizzare: le cesure e il conto dei secoli
// ---------------------------------------------------------------------------

// In alto tutta la storia scritta, in scala: la storia antica occupa quasi
// tutto. Sotto, ingrandito, il tratto dal 476 a oggi. In fondo l'esempio
// svolto: il 1848 sta nel XIX secolo, e anche il 1900 ci sta ancora.
{
  const d = DATI.periodi;
  const prims: Prim[] = [];
  const X1 = scalaTempo(40, 350, d.scrittura, d.oggi);
  const bande: [number, number, Tinta, Tinta][] = [
    [d.scrittura, d.roma, 'pienoOcra', 'ocra'], [d.roma, d.colombo, 'pienoVerde', 'verde'],
    [d.colombo, d.rivoluzione, 'pieno', 'blu'], [d.rivoluzione, d.oggi, 'pienoRosso', 'rosso'],
  ];
  for (const [a, b, riempi, bordo] of bande) prims.push(fascia(X1, 34, 14, a, b, riempi, bordo));
  prims.push({ t: 'path', d: 'M 12 34 L 18 28 L 24 40 L 30 28 L 36 40 L 40 34', bordo: 'tenue', spessore: 1.4 });
  prims.push(S(4, 16, 'sto.preistoria', { corpo: 9, tinta: 'tenue', ancora: 'inizio' }));
  prims.push(S((X1(d.scrittura) + X1(d.roma)) / 2, 16, 'sto.storiaAntica', { corpo: 9, tinta: 'ocra' }));
  prims.push(S((X1(d.roma) + X1(d.colombo)) / 2, 16, 'sto.medioevo', { corpo: 9, tinta: 'verde' }));
  prims.push({ t: 'testo', p: P(X1(d.scrittura), 52), ...etichettaAnno(d.scrittura), corpo: 9, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push(L(X1(d.roma), 52, String(d.roma), { corpo: 9, tinta: 'verde' }));
  // L'ingrandimento: due righe tratteggiate dal tratto 476–oggi alla linea sotto.
  prims.push(R(X1(d.roma), 60, 40, 94, 'tenue', 1, true));
  prims.push(R(350, 42, 350, 94, 'tenue', 1, true));
  const X2 = scalaTempo(40, 350, d.roma, d.oggi);
  for (const [a, b, riempi, bordo] of bande.slice(1)) prims.push(fascia(X2, 104, 14, a, b, riempi, bordo));
  prims.push(S((X2(d.roma) + X2(d.colombo)) / 2, 88, 'sto.medioevo', { corpo: 9, tinta: 'verde' }));
  prims.push(S((X2(d.colombo) + X2(d.rivoluzione)) / 2, 88, 'sto.etaModerna', { corpo: 9, tinta: 'blu' }));
  prims.push(S(346, 72, 'sto.etaContemporanea', { corpo: 9, tinta: 'rosso', ancora: 'fine' }));
  prims.push(R(326, 78, 326, 96, 'rosso', 1));
  for (const a of [d.roma, d.colombo, d.rivoluzione]) prims.push(L(X2(a), 124, String(a), { corpo: 9, tinta: 'base' }));
  prims.push(S(350, 124, 'sto.oggi', { corpo: 9, tinta: 'base' }));
  // Il conto dei secoli: dal 1801 al 1900 è il XIX secolo.
  prims.push(R(20, 140, 360, 140, 'tenue', 1));
  const xSec = (a: number) => arrotonda(40 + ((a - 1801) / (1900 - 1801)) * 310);
  prims.push({ t: 'poly', punti: [P(40, 184), P(350, 184), P(350, 200), P(40, 200)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.4, chiusa: true });
  prims.push(S(195, 192, 'sto.secoloXIX', { corpo: 10, tinta: 'rosso' }));
  prims.push(L(40, 212, '1801', { corpo: 9, tinta: 'base' }));
  prims.push(L(350, 212, '1900', { corpo: 9, tinta: 'base' }));
  const n = 1848;
  const s = secolo(n);
  prims.push({ t: 'poly', punti: [P(xSec(n), 183), P(xSec(n) - 5, 175), P(xSec(n) + 5, 175)], riempi: 'rosso', bordo: 'rosso', spessore: 1, chiusa: true });
  prims.push(L(xSec(n), 162, `${n} → ${Math.floor(n / 100)} + 1 = ${s}`, { corpo: 12, tinta: 'rosso' }));
  prims.push(S(190, 232, 'sto.eccezione00', { corpo: 9, tinta: 'tenue' }));
  registra('sto-periodi', fig(380, 244, prims, 'sto.periodiDid'));
}

// ---------------------------------------------------------------------------
// 3. Cause, conseguenze e durata
// ---------------------------------------------------------------------------

// L'esempio svolto della lezione: la polvere (le cause profonde) e la
// scintilla (l'attentato di Sarajevo). Sotto, le tre durate.
{
  const prims: Prim[] = [S(90, 14, 'sto.causeProfonde', { corpo: 10, tinta: 'ocra' })];
  const cause = ['sto.rivalita', 'sto.armamenti', 'sto.alleanze', 'sto.balcani'];
  cause.forEach((k, i) => {
    const y = 26 + i * 30;
    prims.push(...scatola(10, y, 160, 24, { chiave: k, riempi: 'pienoOcra', bordo: 'ocra', corpo: 10, tinta: 'base' }));
    prims.push(F(172, y + 12, 247, 82 + (i - 1.5) * 8, 'ocra', 1.4));
  });
  // La scintilla, in alto: la causa immediata.
  prims.push({ t: 'poly', punti: [P(188, 8), P(374, 8), P(374, 44), P(188, 44)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.4, chiusa: true });
  prims.push(S(281, 19, 'sto.causaImmediata', { corpo: 10, tinta: 'rosso' }));
  prims.push(S(281, 34, 'sto.attentatoSarajevo', { testo: '1914', corpo: 9, tinta: 'base' }));
  prims.push({ t: 'path', d: 'M 281 45 L 275 50 L 285 54 L 277 59', bordo: 'rosso', spessore: 2 });
  // La polveriera.
  prims.push({ t: 'path', d: 'M 255 60 Q 248 84 255 108 L 307 108 Q 314 84 307 60 Z', riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.8 });
  prims.push(R(251, 70, 311, 70, 'ocra', 1.4));
  prims.push(R(251, 98, 311, 98, 'ocra', 1.4));
  prims.push(S(281, 84, 'sto.polveriera', { corpo: 9, tinta: 'base' }));
  // L'esplosione: la guerra.
  prims.push(F(281, 110, 281, 128, 'rosso', 2));
  prims.push(...scatola(188, 130, 186, 26, { chiave: 'sto.primaGuerra', testo: '1914–1918', riempi: 'pienoRosso', bordo: 'rosso', corpo: 9, tinta: 'rosso' }));
  // Le tre durate, in scala: un giorno, quattro anni, più di un secolo.
  prims.push(R(20, 170, 360, 170, 'tenue', 1));
  prims.push(S(190, 184, 'sto.quantoDura', { corpo: 10 }));
  const xA = (anni: number) => arrotonda(124 + anni * 2.2);
  const righe: [string, string, number, Tinta, Tinta][] = [
    ['sto.evento', 'sto.esEvento', 0, 'pienoRosso', 'rosso'],
    ['sto.congiuntura', 'sto.esCongiuntura', 4, 'pienoOcra', 'ocra'],
    ['sto.processo', 'sto.esProcesso', 100, 'pieno', 'blu'],
  ];
  righe.forEach(([nome, esempio, anni, riempi, bordo], i) => {
    const y = 204 + i * 22;
    prims.push(S(116, y, nome, { corpo: 10, tinta: bordo, ancora: 'fine' }));
    if (anni === 0) prims.push({ t: 'cerchio', c: P(xA(0), y), r: 3.5, riempi: bordo, bordo, spessore: 1 });
    else prims.push({ t: 'poly', punti: [P(xA(0), y - 7), P(xA(anni), y - 7), P(xA(anni), y + 7), P(xA(0), y + 7)], riempi, bordo, spessore: 1.4, chiusa: true });
    if (anni < 100) prims.push(S(xA(anni) + 8, y, esempio, { corpo: 9, tinta: bordo, ancora: 'inizio' }));
    else prims.push(S((xA(0) + xA(anni)) / 2, y, esempio, { corpo: 9, tinta: 'base' }));
  });
  prims.push(F(xA(100), 248, xA(100) + 12, 248, 'blu', 1.6));
  prims.push(R(xA(0), 266, xA(100), 266, 'base', 1.4));
  for (const a of [0, 25, 50, 75, 100]) {
    prims.push(R(xA(a), 263, xA(a), 269, 'base', 1.2));
    // L ultima tacca porta anche l unità: « 100 anni », « 100 Jahre ».
    if (a < 100) prims.push(L(xA(a), 279, String(a), { corpo: 9, tinta: 'tenue', peso: 'normale' }));
    else prims.push(S(xA(a), 279, 'sto.anni', { testo: String(a), corpo: 9, tinta: 'tenue', peso: 'normale' }));
  }
  registra('sto-cause', fig(380, 290, prims, 'sto.causeDid'));
}

// ---------------------------------------------------------------------------
// 4. Valutare l'attendibilità di una fonte
// ---------------------------------------------------------------------------

// L'esempio svolto: la cronaca di corte e quella della parte avversa. Il
// fatto che dicono tutte e due è solido; il giudizio che dice una sola è di parte.
{
  const prims: Prim[] = [];
  const colonne: [number, string, Tinta, Tinta][] = [[232, 'sto.cronacaCorte', 'pienoOcra', 'ocra'], [324, 'sto.cronacaAvversa', 'pienoViola', 'viola']];
  for (const [x, chiave, riempi, bordo] of colonne) {
    // Un rotolo: il foglio e i due bordi arrotolati.
    prims.push({ t: 'poly', punti: [P(x - 18, 14), P(x + 18, 14), P(x + 18, 42), P(x - 18, 42)], riempi, bordo, spessore: 1.4, chiusa: true });
    prims.push({ t: 'ellisse', c: P(x, 14), rx: 20, ry: 3, riempi, bordo, spessore: 1.4 });
    prims.push({ t: 'ellisse', c: P(x, 42), rx: 20, ry: 3, riempi, bordo, spessore: 1.4 });
    for (const y of [22, 28, 34]) prims.push(R(x - 12, y, x + 12, y, bordo, 1));
    prims.push(S(x, 58, chiave, { corpo: 9, tinta: bordo }));
  }
  const righe: [string, boolean, boolean][] = [['sto.ciFuBattaglia', true, true], ['sto.reCoraggioso', true, false]];
  righe.forEach(([chiave, a, b], i) => {
    const y = 84 + i * 34;
    prims.push({ t: 'poly', punti: [P(8, y - 14), P(372, y - 14), P(372, y + 14), P(8, y + 14)], riempi: i === 0 ? 'pienoVerde' : 'pienoRosso', bordo: 'tenue', spessore: 1, chiusa: true });
    prims.push(S(14, y, chiave, { corpo: 10, ancora: 'inizio' }));
    if (a) prims.push(spunta(P(232, y), 6));
    else prims.push(...croce(P(232, y), 5));
    if (b) prims.push(spunta(P(324, y), 6));
    else prims.push(...croce(P(324, y), 5));
  });
  prims.push(S(190, 140, 'sto.fattoSolido', { corpo: 10, tinta: 'verde' }));
  prims.push(S(190, 156, 'sto.giudizioParte', { corpo: 10, tinta: 'rosso' }));
  prims.push(R(20, 170, 360, 170, 'tenue', 1));
  prims.push(S(190, 184, 'sto.domandeFonte', { corpo: 10 }));
  const domande = ['sto.dChi', 'sto.dQuando', 'sto.dPerChi', 'sto.dInteresse', 'sto.dSilenzi'];
  domande.forEach((k, i) => {
    const x = i < 3 ? 14 : 200;
    const y = 202 + (i % 3) * 16;
    prims.push(S(x, y, k, { testo: `${i + 1}.`, corpo: 10, tinta: 'blu', ancora: 'inizio' }));
  });
  registra('sto-attendibilita', fig(380, 246, prims, 'sto.attendibilitaDid'));
}

// ---------------------------------------------------------------------------
// 5. La rivoluzione neolitica
// ---------------------------------------------------------------------------

// In alto, in scala: 300 000 anni di storia della nostra specie, di cui solo
// gli ultimi 10 000 con l'agricoltura. Sotto, la catena delle conseguenze.
{
  // 300 000 in italiano, francese e tedesco; 300,000 in inglese: il numero sta
  // nella frase del dizionario, e il test controlla che sia quello dei dati.
  const prims: Prim[] = [S(190, 12, 'sto.storiaSpecie', { corpo: 10 })];
  const x0 = 20;
  const x1 = 360;
  const xAgr = arrotonda(x0 + ((DATI.specie - DATI.agricoltura) / DATI.specie) * (x1 - x0));
  prims.push({ t: 'poly', punti: [P(x0, 24), P(xAgr, 24), P(xAgr, 44), P(x0, 44)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.4, chiusa: true });
  prims.push({ t: 'poly', punti: [P(xAgr, 24), P(x1, 24), P(x1, 44), P(xAgr, 44)], riempi: 'ocra', bordo: 'ocra', spessore: 1.4, chiusa: true });
  const quota = Math.round(((DATI.specie - DATI.agricoltura) / DATI.specie) * 100);
  prims.push(S((x0 + xAgr) / 2, 34, 'sto.cacciaRaccolta', { testo: `${quota}%`, corpo: 10, tinta: 'base' }));
  prims.push(S(x0, 56, 'sto.anniFa', { corpo: 9, tinta: 'tenue', ancora: 'inizio' }));
  prims.push(S(x1, 56, 'sto.agricolturaUltimi', { corpo: 9, tinta: 'ocra', ancora: 'fine' }));
  prims.push(R(20, 68, 360, 68, 'tenue', 1));
  // La catena.
  prims.push(...scatola(60, 82, 190, 26, { chiave: 'sto.agricolturaAllevamento', riempi: 'pienoOcra', bordo: 'ocra' }));
  prims.push(F(250, 95, 272, 95, 'ocra', 1.6));
  prims.push(...scatola(274, 82, 100, 26, { chiave: 'sto.piuPopolazione', riempi: 'chiaro', bordo: 'ocra', corpo: 9 }));
  prims.push(F(155, 108, 155, 122, 'ocra', 1.6));
  prims.push(...scatola(60, 124, 190, 26, { chiave: 'sto.villaggi', riempi: 'chiaro', bordo: 'ocra', corpo: 9 }));
  prims.push(F(155, 150, 155, 164, 'ocra', 1.6));
  prims.push(...scatola(60, 166, 190, 26, { chiave: 'sto.surplus', riempi: 'chiaro', bordo: 'ocra', corpo: 9 }));
  const fondo: [number, string][] = [[6, 'sto.magazziniMura'], [130, 'sto.ricchiPoveri'], [254, 'sto.divisioneLavoro']];
  for (const [x, k] of fondo) {
    prims.push(F(155, 192, x + 60, 216, 'ocra', 1.4));
    prims.push(...scatola(x, 218, 120, 26, { chiave: k, riempi: 'pienoOcra', bordo: 'ocra', corpo: 9 }));
  }
  registra('sto-neolitico', fig(380, 254, prims, 'sto.neoliticoDid'));
}

// ---------------------------------------------------------------------------
// 6. Le prime civiltà e la scrittura
// ---------------------------------------------------------------------------

// A sinistra il perché dei fiumi: acqua per irrigare, limo fertile, via di
// trasporto. A destra la tavoletta d'argilla: i primi testi sono conti.
{
  const prims: Prim[] = [S(95, 12, 'sto.percheFiumi', { corpo: 10, tinta: 'blu' }), S(285, 12, 'sto.primiTesti', { corpo: 10, tinta: 'ocra' })];
  // I campi verdi, poi il fiume che li attraversa, poi i canali.
  prims.push({ t: 'poly', punti: [P(8, 26), P(182, 26), P(182, 150), P(8, 150)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2, chiusa: true });
  prims.push({ t: 'path', d: 'M 8 66 Q 60 56 95 82 Q 130 108 182 100 L 182 124 Q 130 132 95 106 Q 60 80 8 90 Z', riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  for (const [x1, y1, x2, y2] of [[40, 64, 40, 34], [120, 96, 124, 36], [64, 86, 62, 142], [150, 124, 150, 146]]) prims.push(R(x1, y1, x2, y2, 'blu', 1.4));
  // La barca sul fiume: lo scafo e la vela.
  prims.push({ t: 'path', d: 'M 130 108 L 158 108 L 152 116 L 136 116 Z', riempi: 'ocra', bordo: 'ocra', spessore: 1 });
  prims.push({ t: 'poly', punti: [P(144, 107), P(144, 90), P(156, 106)], riempi: 'chiaro', bordo: 'base', spessore: 1, chiusa: true });
  // I tre numeri sul disegno e le tre spiegazioni sotto.
  const numeri: [number, number, string][] = [[40, 30, 'sto.acquaIrrigare'], [86, 128, 'sto.limoFertile'], [168, 88, 'sto.viaTrasporto']];
  numeri.forEach(([x, y, k], i) => {
    prims.push({ t: 'cerchio', c: P(x, y), r: 7, riempi: 'chiaro', bordo: 'blu', spessore: 1.4 });
    prims.push(L(x, y, String(i + 1), { corpo: 9, tinta: 'blu' }));
    prims.push(S(10, 166 + i * 15, k, { testo: `${i + 1}.`, corpo: 9, tinta: 'blu', ancora: 'inizio' }));
  });
  // La tavoletta: righe di conti, ogni segno tondo dieci sacchi, ogni tacca uno.
  prims.push({ t: 'poly', punti: [P(214, 26), P(356, 26), P(356, 138), P(214, 138)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 2, chiusa: true });
  for (let r = 0; r < 3; r++) {
    const y = 44 + r * 32;
    if (r > 0) prims.push(R(220, y - 16, 350, y - 16, 'ocra', 1));
    // Il sacco di grano.
    prims.push({ t: 'path', d: `M 226 ${y + 8} L 230 ${y - 6} L 238 ${y - 6} L 242 ${y + 8} Z`, riempi: 'chiaro', bordo: 'ocra', spessore: 1.2 });
    const dieci = [3, 2, 4][r];
    const uno = [4, 7, 1][r];
    for (let k = 0; k < dieci; k++) prims.push({ t: 'cerchio', c: P(258 + k * 12, y), r: 4.5, riempi: 'chiaro', bordo: 'ocra', spessore: 1.2 });
    for (let k = 0; k < uno; k++) prims.push(R(306 + k * 6, y - 6, 306 + k * 6, y + 6, 'ocra', 2));
  }
  prims.push(S(285, 152, 'sto.tavolettaSchema', { corpo: 9, tinta: 'ocra' }));
  prims.push(S(285, 168, 'sto.scrittura3200', { testo: '3200', corpo: 10, tinta: 'rosso' }));
  prims.push(R(20, 216, 360, 216, 'tenue', 1));
  const fiumi = ['sto.tigriEufrate', 'sto.nilo', 'sto.indo', 'sto.fiumeGiallo'];
  fiumi.forEach((k, i) => prims.push(S(i < 2 ? 14 : 200, 230 + (i % 2) * 15, k, { corpo: 9, tinta: 'blu', ancora: 'inizio' })));
  registra('sto-civilta', fig(380, 256, prims, 'sto.civiltaDid'));
}

// ---------------------------------------------------------------------------
// 7. La Grecia: chi votava ad Atene
// ---------------------------------------------------------------------------

// Dieci abitanti di Atene: uno solo, il cittadino maschio adulto, vota
// nell'assemblea. Stima: circa 30 000 su 250 000–300 000, meno di 1 su 5.
{
  const a = DATI.atene;
  const prims: Prim[] = [S(190, 12, 'sto.chiVotaAtene', { corpo: 11 })];
  for (let i = 0; i < 10; i++) {
    const x = 26 + i * 36;
    prims.push(...omino(x, 96, 54, i === 0 ? { riempi: 'pieno', bordo: 'blu' } : { riempi: 'chiaro', bordo: 'grigio' }));
  }
  prims.push(S(26, 110, 'sto.vota', { corpo: 10, tinta: 'blu' }));
  prims.push(...parentesi(52, 362, 106, 1, 'grigio'));
  prims.push(S(207, 120, 'sto.nonVotano', { corpo: 9, tinta: 'base' }));
  // Il conto: 30 000 su 300 000 è 1 su 10; su 250 000 è circa 1 su 8. In
  // tutti e due i casi meno di 1 su 5, come dice la lezione.
  if (!(a.votanti / a.abitantiMin < 1 / 5)) throw new Error('la stima deve stare sotto 1 su 5');
  prims.push(S(190, 146, 'sto.menoDiUnoSuCinque', { corpo: 11, tinta: 'blu' }));
  prims.push(S(190, 166, 'sto.stimaAtene', { corpo: 9, tinta: 'tenue' }));
  registra('sto-atene', fig(380, 180, prims, 'sto.ateneDid'));
}

// ---------------------------------------------------------------------------
// 8. Repubblica e Impero romano
// ---------------------------------------------------------------------------

// In scala dal 509 a.C. al 476 d.C. L'esempio svolto: 509 − 27 = 482 anni di
// Repubblica, due consoli e il Senato; poi un solo imperatore.
{
  const X = scalaTempo(40, 340, -509, 476);
  const xr = X(-27);
  const prims: Prim[] = [];
  // Due consoli (verdi) e un imperatore (blu) con la corona d'alloro.
  prims.push(...omino((X(-509) + xr) / 2 - 16, 74, 40, { riempi: 'pienoVerde', bordo: 'verde' }));
  prims.push(...omino((X(-509) + xr) / 2 + 16, 74, 40, { riempi: 'pienoVerde', bordo: 'verde' }));
  const xi = (xr + X(476)) / 2;
  prims.push(...omino(xi, 74, 46, { riempi: 'pieno', bordo: 'blu' }));
  prims.push({ t: 'path', d: `M ${xi - 9} 34 Q ${xi} 24 ${xi + 9} 34`, bordo: 'verde', spessore: 2.4 });
  prims.push(S((X(-509) + xr) / 2, 16, 'sto.consoliSenato', { corpo: 9, tinta: 'verde' }));
  prims.push(S(xi, 16, 'sto.unImperatore', { corpo: 9, tinta: 'blu' }));
  prims.push(fascia(X, 96, 18, -509, -27, 'pienoVerde', 'verde'));
  prims.push(fascia(X, 96, 18, -27, 476, 'pieno', 'blu'));
  prims.push(S((X(-509) + xr) / 2, 96, 'sto.repubblica', { corpo: 10, tinta: 'verde' }));
  prims.push(S(xi, 96, 'sto.impero', { corpo: 10, tinta: 'blu' }));
  prims.push(...asseTempo(X, 118, -509, 476, [-509, -27, 476], { dc: true }));
  const anniR = durata(-509, -27);
  prims.push(...parentesi(X(-509), xr, 142, 1, 'verde'));
  prims.push(S((X(-509) + xr) / 2, 154, 'sto.anni', { testo: `509 − 27 = ${anniR}`, corpo: 11, tinta: 'verde' }));
  // L'era sta nella parola del dizionario: « 509 » + « a.C.: … », « av. J.-C. : … ».
  prims.push(S(30, 176, 'sto.ultimoRe', { testo: '509', corpo: 9, tinta: 'base', ancora: 'inizio' }));
  prims.push(S(30, 192, 'sto.augusto', { testo: '27', corpo: 9, tinta: 'base', ancora: 'inizio' }));
  registra('sto-roma', fig(380, 204, prims, 'sto.romaDid'));
}

// ---------------------------------------------------------------------------
// 9. Il feudalesimo
// ---------------------------------------------------------------------------

// La piramide dei rapporti personali: dall'alto scende il feudo, dal basso
// sale la fedeltà con i soldati. È un modello: la realtà cambiava da regione
// a regione.
{
  const apice = P(190, 26);
  const base = 236;
  const meta = 150;
  const lato = (y: number) => arrotonda((meta * (y - apice.y)) / (base - apice.y));
  const livelli: [number, number, string, Tinta, Tinta][] = [
    [26, 74, 'sto.re', 'pienoViola', 'viola'],
    [74, 124, 'sto.grandiSignori', 'pienoRosso', 'rosso'],
    [124, 176, 'sto.signoriMinori', 'pienoOcra', 'ocra'],
    [176, 236, 'sto.contadiniServi', 'pienoVerde', 'verde'],
  ];
  const prims: Prim[] = [];
  for (const [ya, yb, , riempi, bordo] of livelli) {
    const punti = ya === apice.y
      ? [apice, P(apice.x + lato(yb), yb), P(apice.x - lato(yb), yb)]
      : [P(apice.x - lato(ya), ya), P(apice.x + lato(ya), ya), P(apice.x + lato(yb), yb), P(apice.x - lato(yb), yb)];
    prims.push({ t: 'poly', punti, riempi, bordo, spessore: 1.6, chiusa: true });
  }
  livelli.forEach(([ya, yb, k, , bordo], i) => {
    const y = i === 0 ? 60 : (ya + yb) / 2;
    prims.push(S(apice.x, y, k, { corpo: 10, tinta: bordo }));
  });
  prims.push(F(22, 40, 22, 222, 'ocra', 2));
  prims.push(F(358, 222, 358, 40, 'blu', 2));
  prims.push(S(8, 22, 'sto.scendeFeudo', { corpo: 9, tinta: 'ocra', ancora: 'inizio' }));
  prims.push(S(372, 22, 'sto.saleFedelta', { corpo: 9, tinta: 'blu', ancora: 'fine' }));
  prims.push(S(190, 254, 'sto.treOrdini', { corpo: 10 }));
  prims.push(S(190, 272, 'sto.modelloFeudale', { corpo: 9, tinta: 'tenue' }));
  registra('sto-feudalesimo', fig(380, 284, prims, 'sto.feudalesimoDid'));
}

// ---------------------------------------------------------------------------
// 10. I comuni e la rinascita delle città
// ---------------------------------------------------------------------------

// La catena della lezione, dall'aratro al comune, e la vittoria di Legnano.
{
  const passi: [string, Tinta, Tinta][] = [
    ['sto.nuoveTecniche', 'pienoVerde', 'verde'], ['sto.piuRaccolti', 'pienoVerde', 'verde'],
    ['sto.piuGenteCitta', 'pienoOcra', 'ocra'], ['sto.mercantiArtigiani', 'pienoOcra', 'ocra'],
    ['sto.giuramento', 'pieno', 'blu'], ['sto.comuneLeggi', 'pieno', 'blu'],
  ];
  const prims: Prim[] = [];
  passi.forEach(([k, riempi, bordo], i) => {
    const y = 8 + i * 40;
    prims.push(...scatola(40, y, 300, 28, { chiave: k, riempi, bordo, corpo: 10, tinta: 'base' }));
    if (i < passi.length - 1) prims.push(F(190, y + 28, 190, y + 40, 'base', 1.6));
  });
  prims.push(...scatola(40, 256, 300, 28, { chiave: 'sto.legnano', testo: '1176', riempi: 'pienoRosso', bordo: 'rosso', corpo: 10, tinta: 'rosso' }));
  prims.push(R(190, 236, 190, 256, 'rosso', 1.4, true));
  registra('sto-comuni', fig(380, 294, prims, 'sto.comuniDid'));
}

// ---------------------------------------------------------------------------
// 11. Mito e storia: il 1291 e Guglielmo Tell
// ---------------------------------------------------------------------------

// In scala dal 1250 al 1950: il Patto federale è un documento del 1291; Tell
// compare per la prima volta nel Libro bianco di Sarnen, verso il 1470; la
// festa del 1° agosto nasce nel 1891. Fra il documento e il racconto passano
// quasi due secoli.
{
  const d = DATI.tell;
  const X = scalaTempo(30, 350, 1250, 1950);
  const prims: Prim[] = [];
  const carte: [number, number, string, string, string, Tinta, Tinta][] = [
    [7, d.patto, String(d.patto), 'sto.pattoFederale', 'sto.documento', 'pienoVerde', 'verde'],
    [131, d.sarnen, `~${d.sarnen}`, 'sto.libroBianco', 'sto.racconto', 'pienoOcra', 'ocra'],
    [255, d.festa, String(d.festa), 'sto.festaNazionale', 'sto.ricordo', 'pieno', 'blu'],
  ];
  for (const [x, a, scritta, nome, tipo, riempi, bordo] of carte) {
    prims.push({ t: 'poly', punti: [P(x, 8), P(x + 118, 8), P(x + 118, 76), P(x, 76)], riempi, bordo, spessore: 1.6, chiusa: true });
    prims.push(L(x + 59, 24, scritta, { corpo: 14, tinta: bordo }));
    prims.push(S(x + 59, 44, nome, { corpo: 9, tinta: 'base' }));
    prims.push(S(x + 59, 62, tipo, { corpo: 10, tinta: bordo }));
    prims.push(R(x + 59, 76, X(a), 132, bordo, 1.2));
    prims.push({ t: 'cerchio', c: P(X(a), 140), r: 5, riempi: bordo, bordo, spessore: 1 });
  }
  prims.push(...asseTempo(X, 140, 1250, 1950, [1300, 1400, 1500, 1600, 1700, 1800, 1900], { scritte: true }));
  prims.push(...parentesi(X(d.patto), X(d.sarnen), 170, 1, 'ocra'));
  prims.push(S((X(d.patto) + X(d.sarnen)) / 2, 182, 'sto.anni', { testo: String(durata(d.patto, d.sarnen)), corpo: 10, tinta: 'ocra' }));
  prims.push(S((X(d.patto) + X(d.sarnen)) / 2, 196, 'sto.senzaTell', { corpo: 9, tinta: 'ocra' }));
  prims.push({ t: 'cerchio', c: P(X(d.stato), 140), r: 3.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(S(X(d.stato), 182, 'sto.statoFederale1848', { testo: String(d.stato), corpo: 9, tinta: 'rosso' }));
  prims.push(R(X(d.stato), 146, X(d.stato), 174, 'rosso', 1, true));
  registra('sto-tell', fig(380, 208, prims, 'sto.tellDid'));
}

// ---------------------------------------------------------------------------
// 12. Le scoperte geografiche: la carta del mondo con le tre rotte
// ---------------------------------------------------------------------------

// Una carta del mondo semplificata: ogni punto delle coste e delle rotte è una
// coppia vera di latitudine e longitudine (gradi; sud e ovest negativi),
// proiettata con un grado = un'unità. Le coste sono semplificate, ma ogni
// terra e ogni porto stanno al loro posto. Le rotte seguono i porti toccati:
// Colombo (1492) da Palos alle Canarie, a San Salvador, a Cuba e a Hispaniola;
// Vasco da Gama (1497–1498) da Lisbona attorno al Capo di Buona Speranza fino
// a Calicut; Magellano ed Elcano (1519–1522) da Sanlúcar per Rio de Janeiro,
// lo stretto di Magellano, Guam, le Filippine e le Molucche, e ritorno.
export const MONDO = {
  nord: 75,
  sud: -60,
  terre: [
    // America del Nord
    [[65.6, -168], [68.9, -166.2], [70.6, -160], [71.3, -156.8], [70.2, -148], [69.6, -141], [69.5, -133], [69.8, -125], [68.5, -115], [68, -108], [68.8, -98], [68.5, -95], [65, -88.5], [63.3, -90.7], [58.8, -94.2], [57, -92.5], [55.2, -82.3], [51.3, -80.5], [54.5, -79.3], [58.5, -77.6], [62.4, -78], [61.5, -71], [59, -68.5], [60.5, -64.7], [57, -61.5], [54.5, -57.5], [52.3, -55.7], [50.2, -60], [48.8, -64.4], [47, -65], [46.2, -60], [43.5, -65.7], [44.5, -67.5], [43.7, -70.2], [41.7, -70], [40.6, -74], [38.9, -74.9], [36.9, -76], [35.2, -75.5], [33.9, -78], [32, -80.9], [30.3, -81.4], [27, -80.1], [25.2, -80.4], [25.1, -81.1], [26.5, -82.1], [27.8, -82.7], [29, -83.2], [30.1, -84.3], [30.4, -86.5], [30.3, -88.5], [29.2, -89.3], [29.5, -91.5], [29.7, -93.8], [29.3, -94.8], [27.8, -97.2], [25.9, -97.2], [22.3, -97.8], [19.2, -96.1], [18.4, -94.3], [18.6, -91.8], [19.8, -90.5], [21.3, -89.6], [21.5, -87.1], [18.5, -87.8], [17.5, -88.2], [15.9, -88.6], [15.9, -84.5], [15, -83.2], [12, -83.7], [10, -83], [9.3, -79.9], [8.6, -77.4], [7.2, -77.9], [8.9, -79.5], [7.5, -80.4], [8.2, -82.3], [9.8, -85.5], [11, -85.8], [12.5, -87.5], [13.5, -89.8], [14.5, -92.3], [16.2, -95.2], [16.8, -99.9], [18, -102.1], [19.1, -104.3], [20.6, -105.3], [23.2, -106.4], [25, -108], [27.9, -110.9], [31.3, -113.5], [28, -112.8], [24.2, -110.3], [22.9, -109.9], [24.6, -112.1], [27.7, -114.8], [30.3, -115.8], [32.5, -117.1], [34, -118.5], [34.5, -120.5], [36.6, -121.9], [37.8, -122.5], [40.4, -124.4], [43.4, -124.3], [46.2, -124], [48.4, -124.7], [49.5, -126.5], [54.5, -130.4], [58.3, -136.5], [59.5, -139.7], [60.3, -145], [59.2, -151], [57.5, -154.5], [55.9, -159.5], [54.8, -163.5], [58.7, -157], [59, -161.8], [60.9, -165], [62.5, -164.8], [63.9, -160.8], [64.5, -165]],
    // Isole artiche del Canada e Groenlandia (tagliate dal bordo della carta)
    [[73.5, -90], [73.5, -80], [72.7, -77.9], [70.5, -68.5], [67.5, -63.8], [66, -61.8], [64.5, -64.5], [62.5, -64.8], [62.3, -70], [64.5, -77.5], [66, -73.5], [68.5, -77], [70, -84], [72, -86]],
    [[73, -110], [71.5, -102], [69, -101], [68.5, -106], [69.3, -112], [70.5, -117.5], [72, -118.5], [73, -114]],
    [[75, -58], [75, -20], [72, -22], [70, -23], [68, -31], [65.5, -38], [62, -42], [60, -43.5], [61, -48], [64, -51.5], [67, -53.5], [70, -54.5], [72.5, -56]],
    // America del Sud
    [[8.6, -77.4], [10.4, -75.5], [11.2, -74.2], [12.4, -71.7], [11.9, -70.2], [10.5, -68], [10.6, -66], [10.7, -62.5], [8.6, -60.5], [6.8, -58.2], [5.9, -55.2], [4.9, -52.3], [2, -50], [0, -49.5], [-1.3, -48.5], [-2.5, -44.3], [-3.7, -38.5], [-5.2, -35.5], [-8.1, -34.9], [-10.9, -37], [-13, -38.5], [-16, -38.9], [-19, -39.7], [-22, -41], [-22.9, -43.2], [-23.9, -46.3], [-25.5, -48.5], [-28, -48.6], [-30, -50.2], [-32.2, -52.1], [-34.9, -54.9], [-34.9, -56.2], [-34.6, -58.4], [-36.3, -56.8], [-38, -57.5], [-38.9, -62], [-41, -62.8], [-42.5, -64], [-45.9, -67.5], [-47.8, -65.9], [-49.3, -67.7], [-50.5, -69], [-52.4, -68.4], [-54.7, -65.2], [-55.9, -67.3], [-54.9, -71], [-52.5, -74.8], [-50, -75.5], [-47, -75.5], [-44, -74.5], [-42.5, -74.2], [-39.8, -73.3], [-36.8, -73.1], [-33, -71.7], [-29.9, -71.3], [-27.1, -70.9], [-23.6, -70.4], [-18.5, -70.3], [-15.4, -75.2], [-13.7, -76.2], [-12, -77.1], [-9, -78.6], [-5.1, -81.1], [-2.2, -80.9], [-0.9, -80.7], [1, -79.7], [2.6, -78.4], [3.9, -77.1], [5.5, -77.4], [7.2, -77.9]],
    [[23.1, -82.4], [23.2, -80], [22.5, -78], [21, -75.6], [20.2, -74.1], [19.9, -75.8], [20.6, -78], [21.6, -81], [21.9, -84.9]],
    [[19.9, -72.8], [19.7, -69.9], [18.5, -68.3], [18.2, -71], [18.4, -74.4]],
    // Eurasia
    [[36.1, -5.4], [36.5, -6.3], [37, -9], [38.7, -9.5], [41.2, -8.7], [43, -9.3], [43.6, -5.7], [43.4, -3], [43.5, -1.6], [45.5, -1.2], [46.2, -1.2], [47.3, -2.5], [48.4, -4.8], [48.7, -2], [49.7, -1.6], [49.5, 0.1], [51, 1.9], [51.3, 3], [52.5, 4.6], [53.4, 6.9], [53.6, 8], [55.5, 8.1], [57.7, 10.6], [55.5, 12.5], [54.4, 10.9], [54.1, 12.1], [54.4, 18.6], [55.7, 21.1], [57, 24.1], [59.4, 24.7], [59.9, 30.3], [60.2, 25], [60.5, 22.3], [63.1, 21.5], [65, 25.5], [65.6, 22.2], [63.8, 20.3], [62.4, 17.3], [59.3, 18.1], [56.7, 16.4], [55.6, 13], [57.7, 11.9], [59.9, 10.7], [58, 7.5], [58.9, 5.6], [60.4, 5.3], [62.5, 6.2], [64.5, 10.5], [67.3, 14.4], [69.6, 18.9], [71.1, 25.8], [70.4, 31], [69.3, 33], [66.5, 41], [68.5, 53], [69.5, 58], [68.5, 65], [73, 70], [73.5, 80], [75, 88], [75, 112], [73.5, 118], [72.8, 126], [72, 135], [72.5, 145], [71, 152], [69.6, 160], [70, 170], [68.9, 180], [65, 180], [64.7, 177.5], [61, 172], [59.9, 166], [56, 163], [54, 160.2], [51, 156.7], [54, 155.6], [57.8, 156], [59.6, 150.8], [59.3, 143], [54, 137.5], [53, 141.4], [50, 140.5], [47, 138.5], [43.1, 131.9], [41, 129.7], [38, 128.6], [35.1, 129], [34.7, 126.4], [37.5, 126.6], [39.8, 124.3], [38.9, 121.6], [40.5, 122], [39.2, 118], [37.4, 122.5], [36, 120.3], [34, 120.3], [31.2, 121.9], [26, 119.6], [24.5, 118.1], [22.3, 114.2], [20.3, 110], [21.5, 108], [20.6, 106.7], [16, 108.2], [12.3, 109.2], [8.6, 104.8], [10.6, 103.5], [13.5, 100.5], [11, 99.5], [8.5, 100.2], [6.1, 102.2], [3.8, 103.3], [1.3, 103.8], [2.2, 102.2], [5.4, 100.3], [7.9, 98.3], [10, 98.5], [16.2, 97.6], [15.9, 94.5], [20.1, 92.9], [22.3, 91.8], [21.8, 89], [20.3, 86.8], [17.7, 83.3], [15.9, 81], [13.1, 80.3], [10.3, 79.9], [8.1, 77.5], [10, 76.2], [11.25, 75.8], [12.9, 74.8], [15.5, 73.8], [19, 72.8], [21.2, 72.8], [20.8, 70.9], [22.4, 69], [23.5, 68.4], [24.8, 67], [25.1, 62.3], [25.6, 57.8], [27.2, 56.3], [29, 50.8], [30, 48.5], [29.4, 48], [26.6, 50], [25.5, 51.5], [24.2, 52], [25.3, 55.3], [26.3, 56.3], [23.6, 58.6], [22.5, 59.8], [20, 58], [17, 54], [15, 49.5], [12.8, 45], [12.6, 43.4], [15.5, 42.6], [21.5, 39.2], [24, 37.5], [28, 35], [29.5, 35], [27.8, 34.3], [29.9, 32.6], [31.1, 32.3], [31.5, 34.4], [32.8, 35], [33.9, 35.5], [35.5, 35.8], [36.6, 36.2], [36.8, 34.6], [36.2, 32.5], [36.9, 30.7], [36.6, 28], [37.8, 27.2], [39.5, 26.2], [40.2, 26.4], [40.9, 26], [40.6, 22.9], [37.9, 23.7], [36.4, 22.5], [38.3, 21], [39.6, 20], [41, 19.5], [42.6, 18.1], [43.5, 16.4], [45, 13.6], [45.6, 13.8], [45.4, 12.3], [44, 12.6], [43.6, 13.5], [41.9, 16.2], [41.1, 16.9], [40.1, 18.5], [40.5, 17.2], [39, 17.1], [38, 15.6], [40, 15.5], [40.8, 14.2], [41.3, 13], [41.8, 12.2], [42.4, 11.2], [43.5, 10.3], [44.4, 8.9], [43.7, 7.3], [43.3, 5.4], [42.5, 3.1], [41.4, 2.2], [39.5, -0.3], [38.7, 0.2], [37.6, -1], [36.8, -2.5], [36.7, -4.4]],
    [[68.9, -180], [69.5, -175], [66.1, -169.7], [64.4, -173.2], [65, -180]],
    // Africa
    [[35.8, -5.8], [35.2, -2.9], [36.8, 3], [37.2, 9.9], [36.8, 11], [33.9, 10.1], [32.9, 13.2], [30.3, 19.5], [32.1, 20.1], [32.9, 22.5], [31.6, 25.1], [31.2, 29.9], [31.5, 31.5], [31.1, 32.3], [29.9, 32.6], [27.2, 33.8], [24, 35.5], [19.6, 37.2], [15.6, 39.5], [12.5, 43.3], [11.6, 43.1], [11.3, 44], [11.8, 51.3], [8, 50], [4, 48], [2, 45.3], [-1.7, 41.7], [-4, 39.7], [-6.8, 39.3], [-10.5, 40.4], [-15, 40.7], [-17.9, 36.9], [-19.8, 34.8], [-23.9, 35.4], [-25.9, 32.6], [-28.8, 32.1], [-29.9, 31], [-33, 27.9], [-34, 25.6], [-34.8, 20], [-34.4, 18.5], [-33.9, 18.4], [-32, 18.3], [-29, 16.9], [-26.6, 15.1], [-22.9, 14.5], [-17, 11.8], [-12.6, 13.4], [-8.8, 13.2], [-6, 12.3], [-4.8, 11.8], [-0.6, 8.7], [0.4, 9.4], [2.9, 9.9], [4, 9.2], [4.3, 6], [6.4, 3.4], [6.1, 1.2], [5.6, -0.2], [4.7, -2.1], [5.3, -4], [4.4, -7.5], [6.3, -10.8], [8.5, -13.2], [10.5, -14.7], [11.9, -15.6], [14.7, -17.4], [16, -16.5], [20.9, -17.1], [23.7, -15.9], [27.9, -13], [30.4, -9.6], [31.6, -9.8], [33.6, -7.6]],
    [[-12, 49.3], [-15.5, 50.4], [-20, 48.9], [-25, 47.1], [-25.5, 45.2], [-23.5, 43.7], [-17.5, 44], [-15, 47], [-13, 48.3]],
    // Isole britanniche e Islanda
    [[58.6, -3], [57.5, -1.8], [55, -1.4], [53.6, 0.2], [52.9, 1.6], [51.4, 1.4], [50.7, -1.3], [50.1, -5.7], [51.6, -5.1], [52.4, -4.1], [53.3, -4.6], [54.8, -5.1], [56.5, -6.2], [58.6, -5]],
    [[55.3, -7.3], [54.6, -5.6], [53.3, -6], [52.2, -6.4], [51.5, -9.8], [53.4, -10.1], [55.2, -8.2]],
    [[66.5, -23], [66.4, -16], [65.5, -13.6], [63.4, -18], [63.8, -22.6], [64.8, -24]],
    // Asia orientale e sud-orientale, Oceania
    [[41.5, 140.9], [40.5, 141.8], [38.3, 141.5], [35.7, 140.9], [34.6, 138.2], [33.5, 135.8], [33, 132.5], [31, 131], [32, 129.8], [33.6, 130.4], [35.5, 133], [37.5, 137.3], [38.5, 139.5], [40, 140]],
    [[45.5, 141.9], [43.3, 145.6], [42, 143.3], [41.8, 140.3], [43.2, 140.4], [44.5, 141.7]],
    [[54.3, 142.7], [51.5, 143.2], [46, 143.5], [46.1, 141.9], [51, 142]],
    [[25.3, 121.6], [22, 120.8], [23.5, 120.1]],
    [[9.8, 80.2], [8, 81.9], [6, 80.2], [7.5, 79.8]],
    [[18.5, 120.6], [18.4, 122.2], [16, 122], [14, 124], [12.5, 124], [13.5, 121], [14.6, 120.6], [16.5, 120.3]],
    [[9.8, 125.5], [7, 126.6], [5.6, 125.4], [6.9, 122.1], [9, 124]],
    [[5.6, 95.3], [3, 99.5], [0.5, 103.5], [-3, 106], [-5.9, 105.8], [-4, 102.3], [-1, 100.3], [2, 98]],
    [[-6, 106], [-6.9, 110.4], [-7, 112.7], [-7.7, 114.4], [-8.7, 114.4], [-8.2, 110], [-7, 106.5]],
    [[7, 116.8], [5.9, 118.1], [4.2, 117.9], [1, 119], [-2.9, 116.3], [-4, 114.6], [-3, 110.5], [-1, 109], [1.6, 109.6], [4, 113], [5, 115]],
    [[1.5, 124.8], [0.5, 120.5], [-1, 123], [-5.5, 120.4], [-3.5, 119.4], [0.8, 120]],
    [[-0.8, 131], [-1.5, 137], [-2.5, 141], [-4, 145.5], [-6, 147.6], [-8, 147], [-10.7, 150.4], [-9, 143], [-8.5, 140.5], [-7, 138], [-4, 134], [-2.5, 132]],
    [[-10.7, 142.5], [-14.5, 144], [-16.9, 145.8], [-19.3, 146.8], [-23, 150.7], [-24.9, 152.4], [-27.5, 153.1], [-30.3, 153.1], [-33.9, 151.2], [-35.9, 150.1], [-37.5, 149.9], [-39.1, 146.4], [-38.3, 144.5], [-38.4, 141.6], [-35.6, 138.1], [-32, 133], [-31.7, 128.9], [-33.8, 123.6], [-35, 117.9], [-34.3, 115.1], [-31.9, 115.8], [-26, 113.3], [-22, 113.9], [-20.3, 118.6], [-18, 122.2], [-15, 125], [-14, 127], [-15, 129], [-12.4, 130.8], [-11.2, 132.5], [-12, 136.7], [-15, 135.5], [-17.5, 140.8], [-12.6, 141.9]],
    [[-34.4, 172.7], [-36.8, 174.8], [-37.6, 178.5], [-39.5, 177], [-41.3, 174.8], [-39, 173.8], [-37, 174.5]],
    [[-40.5, 172.7], [-41.5, 174.3], [-43.8, 173], [-46.6, 168.4], [-45.5, 166.5], [-43, 170.5], [-41, 172]],
  ] as [number, number][][],
  // Mari chiusi, disegnati sopra la terra: Mar Nero e Mar Caspio.
  mari: [
    [[41.1, 29], [42.5, 27.6], [43.2, 27.9], [44.2, 28.7], [45.2, 29.7], [46.5, 30.7], [45.5, 32.5], [44.4, 33.5], [45, 35.4], [45.3, 36.5], [44.7, 37.8], [43.6, 39.7], [41.6, 41.6], [41, 39.7], [41.3, 36.3], [42, 35.1], [41.5, 32]],
    [[46.8, 48.5], [46.8, 53], [44.3, 50.3], [42.5, 52.6], [40, 53], [37.3, 53.9], [36.8, 52], [37.4, 49.4], [40.4, 50.2], [41.9, 48.6], [43.5, 47.5]],
  ] as [number, number][][],
  rotte: {
    colombo: [[37.2, -6.9], [28.1, -17.2], [27.5, -40], [25.5, -60], [24.1, -74.5], [21.1, -75.8], [19.8, -73.4]] as [number, number][],
    gama: [[38.7, -9.1], [28, -16.5], [14.9, -23.5], [0, -25], [-20, -20], [-32.7, 18], [-34.6, 18.5], [-34.2, 22.1], [-30, 32], [-25, 36], [-15, 40.7], [-4, 39.7], [-3.2, 40.1], [5, 58], [11.25, 75.8]] as [number, number][],
    magellano: [[36.8, -6.4], [28.3, -16.3], [8, -15], [-8, -33], [-22.9, -43.2], [-30, -48], [-35, -56], [-49.3, -67.7], [-52.5, -68.4], [-53.6, -70.9], [-52.7, -74.5], [-40, -80], [-20, -100], [-5, -140], [10, -175], [13.4, 144.8], [10.3, 124], [7.5, 117.5], [6.5, 115.5], [4.9, 114.9], [7.5, 117.5], [5.5, 120.5], [2.5, 124.5], [0.7, 127.4], [-9, 125], [-20, 100], [-35, 50], [-36, 20], [-20, 0], [0, -10], [15, -23.5], [28, -18], [36.8, -6.4]] as [number, number][],
  },
};
{
  const k = 1;
  const x0 = 10;
  const y0 = 24;
  const C = cartaMondo(x0, y0, k, MONDO.nord);
  // Le coste, già semplificate, si arrotondano al pixel (mezzo grado al
  // massimo): la carta resta leggera. Le rotte e i porti tengono il decimo.
  const tondo = (q: Punto) => P(Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10);
  const punto = ([la, lo]: [number, number]) => tondo(C(la, lo));
  const costa = ([la, lo]: [number, number]) => { const q = C(la, lo); return P(Math.round(q.x), Math.round(q.y)); };
  const basso = C(MONDO.sud, 180).y;
  const prims: Prim[] = [S(190, 10, 'sto.treViaggi', { corpo: 10 })];
  prims.push({ t: 'poly', punti: [P(x0, y0), P(x0 + 360 * k, y0), P(x0 + 360 * k, basso), P(x0, basso)], riempi: 'pieno', bordo: 'blu', spessore: 1, chiusa: true });
  for (const terra of MONDO.terre) prims.push({ t: 'poly', punti: terra.map(costa), riempi: 'chiaro', bordo: 'tenue', spessore: 0.8, chiusa: true });
  for (const mare of MONDO.mari) prims.push({ t: 'poly', punti: mare.map(costa), riempi: 'pieno', bordo: 'tenue', spessore: 0.6, chiusa: true });
  const rotte: [keyof typeof MONDO.rotte, Tinta][] = [['magellano', 'blu'], ['gama', 'verde'], ['colombo', 'rosso']];
  for (const [nome, tinta] of rotte) {
    for (const pezzo of spezzaRotta(MONDO.rotte[nome])) {
      prims.push({ t: 'poly', punti: pezzo.map(punto), bordo: tinta, spessore: 1.8, chiusa: false });
    }
  }
  // Le mete: San Salvador, Calicut e il porto di partenza e di arrivo.
  prims.push({ t: 'cerchio', c: punto([24.1, -74.5]), r: 2.6, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push({ t: 'cerchio', c: punto([11.25, 75.8]), r: 2.6, riempi: 'verde', bordo: 'verde', spessore: 1 });
  prims.push({ t: 'cerchio', c: punto([36.8, -6.4]), r: 2.6, riempi: 'inchiostro', bordo: 'inchiostro', spessore: 1 });
  const voci: [number, string, Tinta][] = [[0, 'sto.rottaColombo', 'rosso'], [1, 'sto.rottaGama', 'verde'], [2, 'sto.rottaMagellano', 'blu']];
  for (const [i, chiave, tinta] of voci) {
    const y = basso + 16 + i * 15;
    prims.push(R(14, y, 32, y, tinta, 2.4));
    prims.push(S(38, y, chiave, { corpo: 9, tinta, ancora: 'inizio' }));
  }
  prims.push(S(190, basso + 64, 'sto.cartaMondoNota', { corpo: 8.5, tinta: 'tenue', peso: 'normale' }));
  registra('sto-scoperte', fig(380, Math.round(basso + 74), prims, 'sto.scoperteDid'));
}

// ---------------------------------------------------------------------------
// 13. Riforma e Controriforma in Svizzera
// ---------------------------------------------------------------------------

// Le date della lezione su una linea in scala, e i 13 cantoni del Cinquecento:
// quattro riformati, sette cattolici, due misti.
{
  const X = scalaTempo(30, 350, 1510, 1570);
  const prims: Prim[] = [];
  const eventi: [number, string, number, Tinta][] = [
    [1517, 'sto.lutero', 16, 'viola'], [1519, 'sto.zwingli', 32, 'blu'], [1531, 'sto.kappel', 48, 'rosso'], [1536, 'sto.calvino', 64, 'blu'],
  ];
  for (const [a, chiave, y, tinta] of eventi) {
    prims.push(S(X(a), y, chiave, { testo: String(a), corpo: 10, tinta, ancora: 'inizio' }));
    prims.push(R(X(a), y + 7, X(a), 104, tinta, 1.2, true));
    prims.push({ t: 'cerchio', c: P(X(a), 110), r: 3.5, riempi: tinta, bordo: tinta, spessore: 1 });
  }
  prims.push(fascia(X, 92, 14, 1545, 1563, 'pienoRosso', 'rosso'));
  prims.push(S((X(1545) + X(1563)) / 2, 92, 'sto.trento', { corpo: 9, tinta: 'rosso' }));
  prims.push(...asseTempo(X, 110, 1510, 1570, [1510, 1520, 1530, 1540, 1550, 1560, 1570]));
  prims.push(R(20, 136, 360, 136, 'tenue', 1));
  prims.push(S(190, 150, 'sto.tredici', { corpo: 10 }));
  const tinte: Record<'r' | 'c' | 'm', [Tinta, Tinta]> = { r: ['pieno', 'blu'], c: ['pienoRosso', 'rosso'], m: ['pieno', 'viola'] };
  DATI.tredici.forEach(([sigla, fede], i) => {
    const x = 8 + i * 28;
    const y = 162;
    if (fede === 'm') {
      prims.push({ t: 'poly', punti: [P(x, y), P(x + 26, y), P(x, y + 26)], riempi: 'pieno', chiusa: true });
      prims.push({ t: 'poly', punti: [P(x + 26, y), P(x + 26, y + 26), P(x, y + 26)], riempi: 'pienoRosso', chiusa: true });
    } else {
      prims.push({ t: 'poly', punti: [P(x, y), P(x + 26, y), P(x + 26, y + 26), P(x, y + 26)], riempi: tinte[fede][0], chiusa: true });
    }
    prims.push({ t: 'poly', punti: [P(x, y), P(x + 26, y), P(x + 26, y + 26), P(x, y + 26)], bordo: tinte[fede][1], spessore: 1.4, chiusa: true });
    prims.push(L(x + 13, y + 13, sigla, { corpo: 9, tinta: 'base' }));
  });
  const conta = (f: 'r' | 'c' | 'm') => DATI.tredici.filter(([, q]) => q === f).length;
  const legenda: ['r' | 'c' | 'm', string, number][] = [['r', 'sto.riformati', 14], ['c', 'sto.cattolici', 140], ['m', 'sto.misti', 246]];
  for (const [f, chiave, x] of legenda) {
    prims.push(S(x, 206, chiave, { testo: String(conta(f)), corpo: 10, tinta: tinte[f][1], ancora: 'inizio' }));
  }
  registra('sto-riforma', fig(380, 218, prims, 'sto.riformaDid'));
}

// ---------------------------------------------------------------------------
// 14. La Rivoluzione francese: chi erano quanti, e chi decideva
// ---------------------------------------------------------------------------

// Sopra la popolazione (circa 28 milioni, di cui circa mezzo milione fra
// clero e nobiltà); sotto i deputati agli Stati generali. Votando per ordine,
// due ordini privilegiati battono il terzo stato; votando per testa, no.
{
  const d = DATI.stati1789;
  const x0 = 20;
  const w = 340;
  const prims: Prim[] = [S(x0, 14, 'sto.popolazione1789', { testo: '', corpo: 10, ancora: 'inizio' })];
  const quotaPriv = d.privilegiati / d.popolazione;
  const xPriv = arrotonda(x0 + w * quotaPriv);
  prims.push({ t: 'poly', punti: [P(x0, 26), P(xPriv, 26), P(xPriv, 46), P(x0, 46)], riempi: 'viola', bordo: 'viola', spessore: 1.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(xPriv, 26), P(x0 + w, 26), P(x0 + w, 46), P(xPriv, 46)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2, chiusa: true });
  prims.push(S((xPriv + x0 + w) / 2, 36, 'sto.terzoStatoQuota', { testo: `${Math.round((1 - quotaPriv) * 100)}%`, corpo: 10, tinta: 'verde' }));
  prims.push(R(xPriv - 2, 46, xPriv - 2, 56, 'viola', 1));
  prims.push(S(x0, 62, 'sto.privilegiatiQuota', { testo: `${Math.round(quotaPriv * 100)}%`, corpo: 9, tinta: 'viola', ancora: 'inizio' }));
  const tot = d.clero + d.nobilta + d.terzo;
  prims.push(S(x0, 86, 'sto.deputati', { testo: String(tot), corpo: 10, ancora: 'inizio' }));
  const parti: [number, string, Tinta, Tinta][] = [[d.clero, 'sto.clero', 'pienoViola', 'viola'], [d.nobilta, 'sto.nobilta', 'pienoRosso', 'rosso'], [d.terzo, 'sto.terzoStato', 'pienoVerde', 'verde']];
  let x = x0;
  for (const [n, chiave, riempi, bordo] of parti) {
    const wp = arrotonda((w * n) / tot);
    prims.push({ t: 'poly', punti: [P(arrotonda(x), 98), P(arrotonda(x + wp), 98), P(arrotonda(x + wp), 120), P(arrotonda(x), 120)], riempi, bordo, spessore: 1.4, chiusa: true });
    prims.push(S(arrotonda(x + wp / 2), 109, chiave, { testo: String(n), corpo: 9, tinta: bordo }));
    x += wp;
  }
  prims.push(R(20, 136, 360, 136, 'tenue', 1));
  prims.push(S(x0, 150, 'sto.perOrdine', { corpo: 10, ancora: 'inizio' }));
  prims.push(L(x0, 168, '1 + 1 > 1', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(S(110, 168, 'sto.vinconoPrivilegiati', { corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(S(x0, 192, 'sto.perTesta', { corpo: 10, ancora: 'inizio' }));
  prims.push(L(x0, 210, `${d.clero} + ${d.nobilta} = ${d.clero + d.nobilta} < ${d.terzo}`, { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
  prims.push(S(212, 210, 'sto.vinceTerzo', { corpo: 10, tinta: 'verde', ancora: 'inizio' }));
  registra('sto-francia', fig(380, 222, prims, 'sto.franciaDid'));
}

// ---------------------------------------------------------------------------
// 15. La Rivoluzione industriale
// ---------------------------------------------------------------------------

// L'esempio svolto: prima l'energia viene dall'acqua, e il lavoro sta vicino
// al fiume; col vapore l'energia si trasporta, e la fabbrica sta dove conviene.
{
  const prims: Prim[] = [S(95, 12, 'sto.primaVapore', { corpo: 10, tinta: 'blu' }), S(285, 12, 'sto.conVapore', { corpo: 10, tinta: 'rosso' })];
  // A sinistra: il fiume, la ruota del mulino, l'officina.
  prims.push({ t: 'path', d: 'M 14 26 Q 30 70 18 110 Q 8 150 24 176 L 46 176 Q 32 150 40 110 Q 52 70 36 26 Z', riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  const ruota = P(64, 120);
  prims.push({ t: 'cerchio', c: ruota, r: 22, riempi: 'chiaro', bordo: 'ocra', spessore: 2 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    prims.push(R(ruota.x, ruota.y, arrotonda(ruota.x + 22 * Math.cos(a)), arrotonda(ruota.y + 22 * Math.sin(a)), 'ocra', 1.4));
  }
  prims.push({ t: 'poly', punti: [P(88, 96), P(176, 96), P(176, 150), P(88, 150)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  prims.push({ t: 'poly', punti: [P(84, 96), P(132, 68), P(180, 96)], riempi: 'ocra', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push({ t: 'poly', punti: [P(124, 124), P(140, 124), P(140, 150), P(124, 150)], riempi: 'chiaro', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push(S(95, 194, 'sto.lavoroFiume', { corpo: 9, tinta: 'blu' }));
  // A destra: la fabbrica con il camino, il carbone che arriva in treno.
  prims.push({ t: 'poly', punti: [P(214, 96), P(240, 80), P(240, 96), P(266, 80), P(266, 96), P(292, 80), P(292, 150), P(214, 150)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6, chiusa: true });
  prims.push({ t: 'poly', punti: [P(300, 40), P(314, 40), P(314, 150), P(300, 150)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6, chiusa: true });
  for (const [cx, cy, r] of [[319, 34, 5], [330, 29, 6.5], [344, 27, 8]] as [number, number, number][]) prims.push({ t: 'cerchio', c: P(cx, cy), r, riempi: 'chiaro', bordo: 'grigio', spessore: 1.2 });
  for (const x of [222, 248, 274]) prims.push({ t: 'poly', punti: [P(x, 112), P(x + 12, 112), P(x + 12, 126), P(x, 126)], riempi: 'giallo', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push(R(200, 176, 372, 176, 'base', 2));
  prims.push({ t: 'poly', punti: [P(318, 156), P(366, 156), P(362, 172), P(322, 172)], riempi: 'grigio', bordo: 'base', spessore: 1.4, chiusa: true });
  prims.push({ t: 'path', d: 'M 324 156 Q 342 140 360 156 Z', riempi: 'base', bordo: 'base', spessore: 1 });
  for (const cx of [330, 354]) prims.push({ t: 'cerchio', c: P(cx, 174), r: 4, riempi: 'chiaro', bordo: 'base', spessore: 1.4 });
  prims.push(F(316, 164, 296, 164, 'base', 1.6));
  prims.push(S(285, 194, 'sto.doveConviene', { corpo: 9, tinta: 'rosso' }));
  prims.push(R(20, 208, 360, 208, 'tenue', 1));
  prims.push(S(190, 222, 'sto.vaporeTrasporta', { corpo: 10 }));
  registra('sto-industria', fig(380, 234, prims, 'sto.industriaDid'));
}

// ---------------------------------------------------------------------------
// 16. Dalla Repubblica elvetica allo Stato federale
// ---------------------------------------------------------------------------

// Le cinque tappe della lezione su una linea in scala dal 1798 al 1848.
{
  const X = scalaTempo(30, 350, 1796, 1850);
  const prims: Prim[] = [];
  const carte: [number, number, number, number, string, string, Tinta, Tinta][] = [
    [3, 8, 122, 1798, 'sto.repElvetica', 'sto.statoCentralizzato', 'pienoViola', 'viola'],
    [129, 8, 122, 1815, 'sto.vienna', 'sto.neutralitaConfini', 'pienoVerde', 'verde'],
    [255, 8, 122, 1848, 'sto.costituzione', 'sto.statoFederale', 'pieno', 'blu'],
    [3, 150, 150, 1803, 'sto.mediazione', 'sto.ticinoCantone', 'pienoOcra', 'ocra'],
    [227, 150, 150, 1847, 'sto.sonderbund', 'sto.guerraBreve', 'pienoRosso', 'rosso'],
  ];
  for (const [x, y, w, a, riga1, riga2, riempi, bordo] of carte) {
    prims.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + 56), P(x, y + 56)], riempi, bordo, spessore: 1.6, chiusa: true });
    prims.push(L(x + w / 2, y + 13, String(a), { corpo: 13, tinta: bordo }));
    prims.push(S(x + w / 2, y + 30, riga1, { corpo: 9, tinta: 'base' }));
    prims.push(S(x + w / 2, y + 44, riga2, { corpo: 9, tinta: 'base', peso: 'normale' }));
    const sopra = y < 100;
    prims.push(R(x + w / 2, sopra ? y + 56 : y, X(a), sopra ? 115 : 125, bordo, 1.2));
    prims.push({ t: 'cerchio', c: P(X(a), 120), r: 3, riempi: bordo, bordo, spessore: 1 });
  }
  prims.push(...asseTempo(X, 120, 1796, 1850, [1800, 1810, 1820, 1830, 1840, 1850], { sotto: 12, corpo: 8 }));
  registra('sto-stato-federale', fig(380, 214, prims, 'sto.statoFederaleDid'));
}

// ---------------------------------------------------------------------------
// 17. La Prima guerra mondiale
// ---------------------------------------------------------------------------

// I due schieramenti e la durata, con le date della lezione.
{
  const prims: Prim[] = [];
  prims.push(...scatola(20, 8, 150, 26, { chiave: 'sto.intesa', riempi: 'pieno', bordo: 'blu', corpo: 11 }));
  prims.push(...scatola(210, 8, 150, 26, { chiave: 'sto.imperiCentrali', riempi: 'pienoRosso', bordo: 'rosso', corpo: 11 }));
  prims.push(S(190, 21, 'sto.contro', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  const intesa = ['sto.francia', 'sto.granBretagna', 'sto.russia', 'sto.italia1915'];
  const centrali = ['sto.germania', 'sto.austriaUngheria', 'sto.imperoOttomano'];
  intesa.forEach((k, i) => prims.push(S(95, 50 + i * 16, k, { corpo: 10, tinta: 'blu' })));
  centrali.forEach((k, i) => prims.push(S(285, 50 + i * 16, k, { corpo: 10, tinta: 'rosso' })));
  // In scala, a giorni: dal 28 giugno 1914 all'11 novembre 1918.
  const giorno = (a: number, mese: number, g: number) => {
    const inizio = Date.UTC(a, 0, 1);
    const fine = Date.UTC(a + 1, 0, 1);
    return a + (Date.UTC(a, mese - 1, g) - inizio) / (fine - inizio);
  };
  const X = scalaTempo(30, 350, 1914, 1919);
  const sarajevo = giorno(1914, 6, 28);
  const armistizio = giorno(1918, 11, 11);
  prims.push(fascia(X, 150, 10, sarajevo, armistizio, 'pienoRosso', 'rosso'));
  prims.push(...asseTempo(X, 150, 1914, 1919, [1914, 1915, 1916, 1917, 1918, 1919], { sotto: 14 }));
  // Le date per esteso stanno nel dizionario: « 28 giugno 1914 », « 28 June 1914 ».
  prims.push(R(X(sarajevo), 144, X(sarajevo), 126, 'rosso', 1.2));
  prims.push(S(X(sarajevo) - 4, 120, 'sto.sarajevo', { corpo: 9, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(R(X(armistizio), 144, X(armistizio), 110, 'rosso', 1.2));
  prims.push(S(X(armistizio) + 4, 104, 'sto.armistizio', { corpo: 9, tinta: 'rosso', ancora: 'fine' }));
  prims.push(S(190, 186, 'sto.anni', { testo: '1918 − 1914 = 4', corpo: 12, tinta: 'rosso' }));
  registra('sto-prima-guerra', fig(380, 198, prims, 'sto.primaGuerraDid'));
}

// ---------------------------------------------------------------------------
// 18. La neutralità della Svizzera nella Prima guerra mondiale
// ---------------------------------------------------------------------------

// La Svizzera in mezzo, con i vicini dalla parte vera della rosa dei venti:
// la Germania a nord, la Francia a ovest, l'Austria-Ungheria e il
// Liechtenstein a est, l'Italia a sud.
{
  const prims: Prim[] = [];
  const centro = P(190, 112);
  const vicini: [Punto, string, Tinta, Tinta][] = [
    [P(190, 28), 'sto.germania', 'pienoRosso', 'rosso'],
    [P(64, 112), 'sto.francia', 'pieno', 'blu'],
    [P(318, 64), 'sto.liechtenstein', 'sfondo', 'grigio'],
    [P(318, 116), 'sto.austriaUngheria', 'pienoRosso', 'rosso'],
    [P(190, 196), 'sto.italia1915', 'pieno', 'blu'],
  ];
  for (const [p] of vicini) prims.push(R(centro.x, centro.y, p.x, p.y, 'tenue', 1.2));
  for (const [p, chiave, riempi, bordo] of vicini) prims.push(...scatola(p.x - 58, p.y - 13, 116, 26, { chiave, riempi, bordo, corpo: 10 }));
  prims.push({ t: 'poly', punti: [P(128, 90), P(252, 90), P(252, 134), P(128, 134)], riempi: 'sfondo', bordo: 'base', spessore: 2.2, chiusa: true });
  prims.push(S(190, 104, 'sto.svizzeraNeutrale', { corpo: 11 }));
  prims.push(S(190, 121, 'sto.esercitoMobilitato', { corpo: 9, tinta: 'base', peso: 'normale' }));
  prims.push(F(30, 206, 30, 172, 'base', 1.8));
  prims.push(L(30, 162, 'N', { corpo: 11 }));
  const legenda: [number, string, Tinta, Tinta][] = [[14, 'sto.intesa', 'pieno', 'blu'], [140, 'sto.imperiCentrali', 'pienoRosso', 'rosso'], [276, 'sto.neutrali', 'sfondo', 'grigio']];
  for (const [x, chiave, riempi, bordo] of legenda) {
    prims.push({ t: 'poly', punti: [P(x, 226), P(x + 12, 226), P(x + 12, 238), P(x, 238)], riempi, bordo, spessore: 1.2, chiusa: true });
    prims.push(S(x + 18, 232, chiave, { corpo: 10, tinta: bordo, ancora: 'inizio' }));
  }
  registra('sto-neutralita', fig(380, 246, prims, 'sto.neutralitaDid'));
}

// ---------------------------------------------------------------------------
// 19. I totalitarismi e la propaganda
// ---------------------------------------------------------------------------

// Gli elementi comuni della lezione attorno al regime, e i tre casi.
{
  const centro = P(190, 116);
  const prims: Prim[] = [];
  const elementi = ['sto.partitoUnico', 'sto.cultoCapo', 'sto.controlloInformazione', 'sto.poliziaPolitica', 'sto.scuolaGioventu', 'sto.nemicoInterno'];
  const posti: Punto[] = [P(190, 22), P(300, 66), P(300, 166), P(190, 210), P(80, 166), P(80, 66)];
  posti.forEach((p) => prims.push(R(centro.x, centro.y, p.x, p.y, 'rosso', 1.2)));
  elementi.forEach((k, i) => prims.push(...scatola(posti[i].x - 72, posti[i].y - 13, 144, 26, { chiave: k, riempi: 'pienoRosso', bordo: 'rosso', corpo: 9, tinta: 'base' })));
  prims.push({ t: 'cerchio', c: centro, r: 40, riempi: 'rosso', bordo: 'rosso', spessore: 1.6 });
  // « regime / totalitario », ma « totalitäres / Regime » e « totalitarian / regime ».
  prims.push(S(centro.x, centro.y - 7, 'sto.regimeRiga1', { corpo: 10, tinta: 'chiaro' }));
  prims.push(S(centro.x, centro.y + 8, 'sto.regimeRiga2', { corpo: 10, tinta: 'chiaro' }));
  prims.push(R(20, 236, 360, 236, 'tenue', 1));
  const casi: [number, string, string, string][] = [
    [14, 'sto.casoItalia', '1922', 'sto.fascismo'], [140, 'sto.casoGermania', '1933', 'sto.nazismo'], [266, 'sto.casoUrss', '', 'sto.stalinismo'],
  ];
  for (const [x, chiave, a, ideologia] of casi) {
    prims.push(S(x, 252, chiave, { testo: a, corpo: 9, ancora: 'inizio' }));
    prims.push(S(x, 268, ideologia, { corpo: 9, tinta: 'rosso', peso: 'normale', ancora: 'inizio' }));
  }
  registra('sto-totalitarismi', fig(380, 280, prims, 'sto.totalitarismiDid'));
}

// ---------------------------------------------------------------------------
// 20. La difesa spirituale
// ---------------------------------------------------------------------------

// Un tempio: quattro colonne, le quattro lingue, reggono l'unità del paese.
// Nel 1938 il romancio diventa lingua nazionale con il 91,6% di sì.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(52, 62), P(190, 18), P(328, 62)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.8, chiusa: true });
  prims.push(S(190, 48, 'sto.democraziaLiberta', { corpo: 10, tinta: 'rosso' }));
  prims.push({ t: 'poly', punti: [P(52, 62), P(328, 62), P(328, 84), P(52, 84)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  prims.push(S(190, 73, 'sto.unitaPaese', { corpo: 10, tinta: 'base' }));
  const lingue: [string, Tinta, Tinta][] = [['gfa.tedesco', 'pieno', 'blu'], ['gfa.francese', 'pienoVerde', 'verde'], ['gfa.italiano', 'pienoRosso', 'rosso'], ['gfa.romancio', 'pienoViola', 'viola']];
  lingue.forEach(([k, riempi, bordo], i) => {
    const x = 70 + i * 66;
    prims.push({ t: 'poly', punti: [P(x, 84), P(x + 42, 84), P(x + 42, 164), P(x, 164)], riempi, bordo, spessore: 1.6, chiusa: true });
    prims.push(S(x + 21, 178, k, { corpo: 9, tinta: bordo }));
  });
  prims.push({ t: 'poly', punti: [P(46, 164), P(334, 164), P(334, 170), P(46, 170)], riempi: 'ocra', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push(...scatola(30, 196, 320, 28, { chiave: 'sto.romancio1938', testo: '1938', riempi: 'pienoViola', bordo: 'viola', corpo: 9, tinta: 'base' }));
  prims.push(S(190, 238, 'sto.siRomancio', { corpo: 10, tinta: 'viola' }));
  registra('sto-difesa-spirituale', fig(380, 250, prims, 'sto.difesaDid'));
}

// ---------------------------------------------------------------------------
// 21. La Seconda guerra mondiale
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  prims.push(...scatola(20, 8, 150, 26, { chiave: 'sto.asse', riempi: 'pienoRosso', bordo: 'rosso', corpo: 11 }));
  prims.push(...scatola(210, 8, 150, 26, { chiave: 'sto.alleati', riempi: 'pieno', bordo: 'blu', corpo: 11 }));
  prims.push(S(190, 21, 'sto.contro', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  ['sto.germania', 'sto.italia', 'sto.giappone'].forEach((k, i) => prims.push(S(95, 50 + i * 16, k, { corpo: 10, tinta: 'rosso' })));
  ['sto.granBretagna', 'sto.unioneSovietica', 'sto.statiUniti', 'sto.altri'].forEach((k, i) => prims.push(S(285, 50 + i * 16, k, { corpo: 10, tinta: 'blu' })));
  const giorno = (a: number, mese: number, g: number) => a + (Date.UTC(a, mese - 1, g) - Date.UTC(a, 0, 1)) / (Date.UTC(a + 1, 0, 1) - Date.UTC(a, 0, 1));
  const X = scalaTempo(30, 350, 1939, 1946);
  const inizio = giorno(1939, 9, 1);
  const europa = giorno(1945, 5, 8);
  const giappone = giorno(1945, 9, 2);
  prims.push(fascia(X, 158, 10, inizio, giappone, 'pienoRosso', 'rosso'));
  prims.push(...asseTempo(X, 158, 1939, 1946, [1939, 1940, 1941, 1942, 1943, 1944, 1945, 1946], { sotto: 14 }));
  prims.push(R(X(europa), 152, X(europa), 124, 'rosso', 1.2));
  prims.push(S(X(europa) + 4, 118, 'sto.fineEuropa', { corpo: 9, tinta: 'rosso', ancora: 'fine' }));
  prims.push(R(X(inizio), 152, X(inizio), 140, 'rosso', 1.2));
  prims.push(S(X(inizio) - 4, 134, 'sto.polonia', { corpo: 9, tinta: 'rosso', ancora: 'inizio' }));
  // La resa del Giappone sotto l asse: sopra non c è posto.
  prims.push(R(X(giappone), 164, X(giappone), 182, 'rosso', 1.2));
  prims.push(S(X(giappone) + 4, 188, 'sto.resaGiappone', { corpo: 9, tinta: 'rosso', ancora: 'fine' }));
  prims.push(S(190, 212, 'sto.anni', { testo: '1945 − 1939 = 6', corpo: 12, tinta: 'rosso' }));
  registra('sto-seconda-guerra', fig(380, 226, prims, 'sto.secondaGuerraDid'));
}

// ---------------------------------------------------------------------------
// 22. La politica d'asilo durante la guerra
// ---------------------------------------------------------------------------

// Ventuno omini: ognuno vale 1000 rifugiati ebrei accolti, circa 21 000 in
// tutto. Poi la chiusura delle frontiere nel 1942. Quanti furono respinti è
// ancora discusso: la figura non lo inventa.
{
  const prims: Prim[] = [S(12, 14, 'sto.accolti', { corpo: 11, tinta: 'verde', ancora: 'inizio' })];
  const quanti = DATI.asilo.accolti / DATI.asilo.perOmino;
  if (!Number.isInteger(quanti)) throw new Error('gli omini si contano interi');
  for (let i = 0; i < quanti; i++) {
    const x = 22 + (i % 7) * 24;
    const y = 54 + Math.floor(i / 7) * 34;
    prims.push(...omino(x, y, 26, { riempi: 'pienoVerde', bordo: 'verde' }));
  }
  prims.push(...omino(22, 152, 18, { riempi: 'pienoVerde', bordo: 'verde' }));
  prims.push(S(36, 145, 'sto.ominoMille', { corpo: 9, tinta: 'verde', ancora: 'inizio' }));
  // La sbarra chiusa al confine.
  prims.push({ t: 'poly', punti: [P(226, 66), P(234, 66), P(234, 120), P(226, 120)], riempi: 'grigio', bordo: 'base', spessore: 1.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(234, 74), P(352, 74), P(352, 84), P(234, 84)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.4, chiusa: true });
  for (const x of [256, 288, 320]) prims.push({ t: 'poly', punti: [P(x, 74), P(x + 14, 74), P(x + 14, 84), P(x, 84)], riempi: 'rosso', bordo: 'rosso', spessore: 1, chiusa: true });
  prims.push(L(285, 32, '1942', { corpo: 14, tinta: 'rosso' }));
  prims.push(S(285, 50, 'sto.frontiereChiuse', { corpo: 9, tinta: 'rosso' }));
  prims.push(R(20, 172, 360, 172, 'tenue', 1));
  prims.push({ t: 'cerchio', c: P(30, 196), r: 11, riempi: 'chiaro', bordo: 'grigio', spessore: 1.6 });
  prims.push(L(30, 196, '?', { corpo: 13, tinta: 'grigio' }));
  prims.push(S(48, 190, 'sto.respinti', { corpo: 10, tinta: 'base', ancora: 'inizio' }));
  prims.push(S(48, 205, 'sto.numeroDiscusso', { corpo: 9, tinta: 'tenue', peso: 'normale', ancora: 'inizio' }));
  registra('sto-asilo', fig(380, 218, prims, 'sto.asiloDid'));
}

// ---------------------------------------------------------------------------
// 23. La Guerra fredda e la neutralità svizzera
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  prims.push(...scatola(10, 10, 130, 26, { chiave: 'sto.bloccoOvest', riempi: 'pieno', bordo: 'blu', corpo: 10 }));
  prims.push(S(75, 50, 'sto.statiUniti', { corpo: 10, tinta: 'blu' }));
  prims.push(S(75, 66, 'sto.nato', { corpo: 9, tinta: 'blu', peso: 'normale' }));
  prims.push(...scatola(240, 10, 130, 26, { chiave: 'sto.bloccoEst', riempi: 'pienoRosso', bordo: 'rosso', corpo: 10 }));
  prims.push(S(305, 50, 'sto.unioneSovietica', { corpo: 10, tinta: 'rosso' }));
  prims.push(S(305, 66, 'sto.varsavia', { corpo: 9, tinta: 'rosso', peso: 'normale' }));
  prims.push(...scatola(150, 30, 80, 40, { riempi: 'sfondo', bordo: 'base', spessore: 2 }));
  prims.push(S(190, 43, 'sto.svizzera', { corpo: 10 }));
  prims.push(S(190, 58, 'sto.neutrale', { corpo: 9, tinta: 'base', peso: 'normale' }));
  const X = scalaTempo(30, 350, 1945, 1995);
  prims.push(fascia(X, 130, 14, 1947, 1991, 'pienoViola', 'viola'));
  prims.push(S((X(1947) + X(1991)) / 2, 130, 'sto.guerraFreddaNome', { testo: '1947–1991', corpo: 9, tinta: 'viola' }));
  prims.push(fascia(X, 110, 10, 1961, 1989, 'grigio', 'base'));
  prims.push(S((X(1961) + X(1989)) / 2, 96, 'sto.muroBerlino', { testo: '1961–1989', corpo: 9, tinta: 'base' }));
  prims.push(...asseTempo(X, 150, 1945, 1995, [1947, 1955, 1965, 1975, 1985, 1991], { sotto: 14 }));
  prims.push(S(190, 184, 'sto.anni', { testo: '1991 − 1947 = 44', corpo: 12, tinta: 'viola' }));
  prims.push(S(190, 200, 'sto.nessunaGuerraDiretta', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  registra('sto-guerra-fredda', fig(380, 212, prims, 'sto.guerraFreddaDid'));
}

// ---------------------------------------------------------------------------
// 24. La decolonizzazione: l'Africa anno per anno
// ---------------------------------------------------------------------------

// Quanti paesi africani diventano indipendenti in ciascun anno dal 1945 al
// 1980 (Britannica). Il 1960 svetta: 17 in dodici mesi.
{
  const prims: Prim[] = [S(190, 12, 'sto.africaTitolo', { corpo: 10 })];
  const x0 = 46;
  const passo = 8.5;
  const y0 = 196;
  const unita = 8;
  const xAnno = (a: number) => arrotonda(x0 + (a - 1945) * passo);
  for (let n = 0; n <= 15; n += 5) {
    const y = y0 - n * unita;
    prims.push(R(x0 - 4, y, x0 + 36 * passo, y, 'tenue', 0.6, n > 0));
    prims.push(L(x0 - 8, y, String(n), { corpo: 9, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
  }
  for (const [a, n] of Object.entries(DATI.africa)) {
    const anno1 = Number(a);
    const x = xAnno(anno1);
    const top = y0 - n * unita;
    const evid = anno1 === 1960;
    prims.push({ t: 'poly', punti: [P(x, y0), P(x + passo - 1.5, y0), P(x + passo - 1.5, top), P(x, top)], riempi: evid ? 'rosso' : 'pieno', bordo: evid ? 'rosso' : 'blu', spessore: 1, chiusa: true });
  }
  prims.push(R(x0, y0, x0 + 36 * passo, y0, 'base', 1.6));
  for (let a = 1945; a <= 1980; a += 5) prims.push(L(xAnno(a) + passo / 2, y0 + 12, String(a), { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  const x60 = xAnno(1960) + passo / 2;
  prims.push(S(x60 + 10, y0 - 17 * unita + 6, 'sto.annoAfrica', { testo: '1960:', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(L(x60, y0 - 17 * unita - 8, '17', { corpo: 10, tinta: 'rosso' }));
  const x62 = xAnno(1962) + passo / 2;
  prims.push(R(x62, y0 - 4 * unita - 2, x62 + 18, y0 - 4 * unita - 24, 'blu', 1));
  prims.push(S(x62 + 20, y0 - 4 * unita - 28, 'sto.algeria', { testo: '1962', corpo: 9, tinta: 'blu', ancora: 'inizio' }));
  const x47 = xAnno(1947) + passo / 2;
  prims.push({ t: 'poly', punti: [P(x47, y0 - 3), P(x47 - 4, y0 - 11), P(x47 + 4, y0 - 11)], riempi: 'verde', bordo: 'verde', spessore: 1, chiusa: true });
  prims.push(S(x47 - 2, y0 - 22, 'sto.indiaAsia', { testo: '1947', corpo: 9, tinta: 'verde', ancora: 'inizio' }));
  registra('sto-decolonizzazione', fig(380, 222, prims, 'sto.decolonizzazioneDid'));
}

// ---------------------------------------------------------------------------
// 25. Le migrazioni e la Svizzera
// ---------------------------------------------------------------------------

// Le frecce puntano nella direzione vera, come su una carta: dal Ticino verso
// le mete dell'Ottocento; verso la Svizzera dai paesi del dopoguerra. Le
// distanze non sono in scala.
export const LUOGHI = {
  ticino: [46.2, 8.9] as [number, number],
  svizzera: [46.8, 8.2] as [number, number],
  partenze: [
    ['sto.italia', [41.9, 12.5]], ['sto.francia', [48.9, 2.35]], ['sto.russia', [55.75, 37.6]],
    ['sto.california', [37.8, -122.4]], ['sto.argentina', [-34.6, -58.4]], ['sto.australia', [-37.8, 145]],
  ] as [string, [number, number]][],
  arrivi: [
    ['sto.italia', [41.9, 12.5]], ['sto.spagnaPortogallo', [39.5, -6.4]], ['sto.jugoslavia', [44.8, 20.5]],
  ] as [string, [number, number]][],
};
// La direzione da un luogo all'altro su una carta con il nord in alto: un
// grado di longitudine vale cos(latitudine) gradi di latitudine.
export function direzione(da: [number, number], a: [number, number]): { dx: number; dy: number } {
  const dx = (a[1] - da[1]) * Math.cos((da[0] * Math.PI) / 180);
  const dy = a[0] - da[0];
  const l = Math.hypot(dx, dy);
  return { dx: dx / l, dy: -dy / l };
}
{
  const prims: Prim[] = [S(190, 12, 'sto.ottocentoParte', { corpo: 10, tinta: 'ocra' })];
  const c1 = P(190, 84);
  prims.push({ t: 'cerchio', c: c1, r: 20, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 });
  prims.push(S(c1.x, c1.y, 'gfa.ticino', { corpo: 9 }));
  // Ogni freccia va dal cerchio verso fuori lungo la direzione vera: la stessa
  // scala in orizzontale e in verticale, altrimenti la direzione si storce.
  for (const [chiave, luogo] of LUOGHI.partenze) {
    const v = direzione(LUOGHI.ticino, luogo);
    const da = P(arrotonda(c1.x + v.dx * 24), arrotonda(c1.y + v.dy * 24));
    const a = P(arrotonda(c1.x + v.dx * 58), arrotonda(c1.y + v.dy * 58));
    prims.push(F(da.x, da.y, a.x, a.y, 'ocra', 1.8));
    const etichetta = P(arrotonda(c1.x + v.dx * 66), arrotonda(c1.y + v.dy * 66));
    prims.push(S(etichetta.x, etichetta.y, chiave, { corpo: 9, tinta: 'ocra', ancora: v.dx > 0.3 ? 'inizio' : v.dx < -0.3 ? 'fine' : 'mezzo' }));
  }
  prims.push(R(20, 156, 360, 156, 'tenue', 1));
  prims.push(S(190, 170, 'sto.dopo1945Arriva', { corpo: 10, tinta: 'blu' }));
  // Il cerchio è più grande: « Switzerland » è più lungo di « Ticino ».
  const c2 = P(190, 214);
  prims.push({ t: 'cerchio', c: c2, r: 30, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  prims.push(S(c2.x, c2.y, 'sto.svizzera', { corpo: 9 }));
  for (const [chiave, luogo] of LUOGHI.arrivi) {
    const v = direzione(LUOGHI.svizzera, luogo);
    const da = P(arrotonda(c2.x + v.dx * 70), arrotonda(c2.y + v.dy * 70));
    const a = P(arrotonda(c2.x + v.dx * 34), arrotonda(c2.y + v.dy * 34));
    prims.push(F(da.x, da.y, a.x, a.y, 'blu', 1.8));
    const etichetta = P(arrotonda(c2.x + v.dx * 78), arrotonda(c2.y + v.dy * 78));
    prims.push(S(etichetta.x, etichetta.y, chiave, { corpo: 9, tinta: 'blu', ancora: v.dx > 0.3 ? 'inizio' : v.dx < -0.3 ? 'fine' : 'mezzo' }));
  }
  prims.push(S(190, 296, 'sto.direzioniVere', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  registra('sto-migrazioni', fig(380, 308, prims, 'sto.migrazioniDid'));
}

// ---------------------------------------------------------------------------
// 26. Il suffragio femminile: una corsa con arrivi diversi
// ---------------------------------------------------------------------------

{
  const X = scalaTempo(150, 360, 1890, 1990);
  const prims: Prim[] = [S(190, 12, 'sto.suffragioTitolo', { corpo: 10 })];
  DATI.suffragio.forEach(([chiave, a], i) => {
    const y = 34 + i * 18;
    const ch = chiave === 'sto.svizzera';
    prims.push(S(142, y, chiave, { corpo: 10, tinta: ch ? 'rosso' : 'base', ancora: 'fine' }));
    prims.push({ t: 'poly', punti: [P(X(1890), y - 4), P(X(a), y - 4), P(X(a), y + 4), P(X(1890), y + 4)], riempi: ch ? 'pienoRosso' : 'pieno', bordo: ch ? 'rosso' : 'blu', spessore: 1, chiusa: true });
    prims.push(L(X(a) + 4, y, String(a), { corpo: 9, tinta: ch ? 'rosso' : 'blu', ancora: 'inizio' }));
  });
  prims.push(...asseTempo(X, 214, 1890, 1990, [1890, 1910, 1930, 1950, 1970, 1990], { sotto: 13 }));
  registra('sto-suffragio-mondo', fig(380, 238, prims, 'sto.suffragioMondoDid'));
}

// ---------------------------------------------------------------------------
// 27. Il cammino del suffragio femminile in Svizzera
// ---------------------------------------------------------------------------

// Una linea del tempo in verticale, in scala dal 1900 al 2000: ogni tappa
// della lezione con le percentuali delle due votazioni federali.
{
  const Y = scalaTempo(20, 236, 1900, 2000);
  const prims: Prim[] = [];
  prims.push(R(60, Y(1900), 60, Y(2000), 'base', 1.8));
  for (const a of [1900, 1925, 1950, 1975, 2000]) {
    prims.push(R(56, Y(a), 64, Y(a), 'base', 1.2));
    prims.push(L(50, Y(a), String(a), { corpo: 9, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
  }
  const tappe: [number, string, string, Tinta][] = [
    [1909, 'sto.associazione', '1909', 'blu'],
    [1951, 'sto.prematuro', '1951', 'grigio'],
    [1959, 'sto.voto1959', '1959:', 'rosso'],
    [1971, 'sto.voto1971', '1971:', 'verde'],
    [1990, 'sto.ultimoCantone', '1990', 'viola'],
  ];
  for (const [a, chiave, testo, tinta] of tappe) {
    prims.push({ t: 'cerchio', c: P(60, Y(a)), r: 4.5, riempi: tinta, bordo: tinta, spessore: 1 });
    prims.push(R(66, Y(a), 76, Y(a), tinta, 1.2));
    prims.push(S(80, Y(a), chiave, { testo, corpo: 10, tinta, ancora: 'inizio' }));
  }
  registra('sto-suffragio-svizzera', fig(380, 250, prims, 'sto.suffragioSvizzeraDid'));
}

// ---------------------------------------------------------------------------
// 28. La Svizzera e le Nazioni Unite
// ---------------------------------------------------------------------------

{
  const v = DATI.voti;
  const X = scalaTempo(30, 350, 1940, 2010);
  const prims: Prim[] = [];
  const carte: [number, number, string, string, Tinta, Tinta][] = [
    [6, 1945, '1945', 'sto.nasceOnu', 'pieno', 'blu'],
    [130, 1986, '1986', 'sto.onu1986', 'pienoRosso', 'rosso'],
    [254, 2002, '2002', 'sto.onu2002', 'pienoVerde', 'verde'],
  ];
  for (const [x, a, scritta, chiave, riempi, bordo] of carte) {
    prims.push({ t: 'poly', punti: [P(x, 8), P(x + 120, 8), P(x + 120, 54), P(x, 54)], riempi, bordo, spessore: 1.6, chiusa: true });
    prims.push(L(x + 60, 22, scritta, { corpo: 13, tinta: bordo }));
    prims.push(S(x + 60, 40, chiave, { corpo: 9, tinta: 'base' }));
    prims.push(R(x + 60, 54, X(a), 82, bordo, 1.2));
    prims.push({ t: 'cerchio', c: P(X(a), 90), r: 4.5, riempi: bordo, bordo, spessore: 1 });
  }
  prims.push(...asseTempo(X, 90, 1940, 2010, [1940, 1960, 1980, 2000], { sotto: 14 }));
  // I due risultati, in barre da 100.
  const barra = (y: number, si: number, chiave: string, chiaveSi: string, chiaveNo: string) => {
    const xs = arrotonda(130 + 2.3 * si);
    prims.push({ t: 'poly', punti: [P(130, y - 8), P(xs, y - 8), P(xs, y + 8), P(130, y + 8)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2, chiusa: true });
    prims.push({ t: 'poly', punti: [P(xs, y - 8), P(360, y - 8), P(360, y + 8), P(xs, y + 8)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.2, chiusa: true });
    prims.push(S(122, y, chiave, { corpo: 9, ancora: 'fine' }));
    prims.push(S(arrotonda((130 + xs) / 2), y, chiaveSi, { corpo: 9, tinta: 'verde' }));
    prims.push(S(arrotonda((xs + 360) / 2), y, chiaveNo, { corpo: 9, tinta: 'rosso' }));
  };
  barra(134, arrotonda(100 - v.onu1986No), 'sto.votazione1986', 'sto.si1986', 'sto.no1986');
  barra(162, v.onu2002Si, 'sto.votazione2002', 'sto.si2002', 'sto.no2002');
  prims.push(S(190, 190, 'sto.cantoniOnu', { corpo: 10, tinta: 'verde' }));
  registra('sto-onu', fig(380, 202, prims, 'sto.onuDid'));
}

// ---------------------------------------------------------------------------
// 29. L'impatto umano sull'ambiente: la CO2 nell'aria
// ---------------------------------------------------------------------------

// I punti vuoti vengono dalle carote di ghiaccio, quelli pieni dalle misure
// dirette a Mauna Loa (dal 1959). Dal 1750 al 2024 la CO2 è salita da 278 a
// 425 parti per milione: più della metà in più.
{
  const X = scalaTempo(56, 350, 1750, 2025);
  const yP = (ppm: number) => arrotonda(200 - ((ppm - 260) / (440 - 260)) * 170);
  const prims: Prim[] = [S(190, 12, 'sto.co2Titolo', { corpo: 10 })];
  for (const ppm of [280, 320, 360, 400, 440]) {
    prims.push(R(56, yP(ppm), 350, yP(ppm), 'tenue', 0.6, true));
    prims.push(L(50, yP(ppm), String(ppm), { corpo: 9, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
  }
  prims.push(R(56, 200, 356, 200, 'base', 1.6));
  prims.push(R(56, 200, 56, yP(440) - 6, 'base', 1.6));
  for (const a of [1750, 1800, 1850, 1900, 1950, 2000]) {
    prims.push(R(X(a), 200, X(a), 204, 'base', 1.2));
    prims.push(L(X(a), 214, String(a), { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  }
  const tutti = [...DATI.co2Ghiaccio, ...DATI.co2MaunaLoa];
  prims.push({ t: 'poly', punti: tutti.map(([a, ppm]) => P(X(a), yP(ppm))), bordo: 'rosso', spessore: 2, chiusa: false });
  for (const [a, ppm] of DATI.co2Ghiaccio) prims.push({ t: 'cerchio', c: P(X(a), yP(ppm)), r: 3.2, riempi: 'chiaro', bordo: 'celeste', spessore: 1.6 });
  for (const [a, ppm] of DATI.co2MaunaLoa) prims.push({ t: 'cerchio', c: P(X(a), yP(ppm)), r: 2.6, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  const [a0, p0] = DATI.co2Ghiaccio[0];
  const [a1, p1] = DATI.co2MaunaLoa[DATI.co2MaunaLoa.length - 1];
  prims.push(L(X(a0) + 2, yP(p0) - 12, `${Math.round(p0)} ppm`, { corpo: 10, tinta: 'celeste', ancora: 'inizio' }));
  prims.push(L(X(a1) - 8, yP(p1) - 2, `${Math.round(p1)} ppm`, { corpo: 10, tinta: 'rosso', ancora: 'fine' }));
  prims.push(S(64, 48, 'sto.piuMeta', { testo: `+${Math.round((p1 / p0 - 1) * 100)}%`, corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push({ t: 'cerchio', c: P(70, 232), r: 3.2, riempi: 'chiaro', bordo: 'celeste', spessore: 1.6 });
  prims.push(S(80, 232, 'sto.caroteGhiaccio', { corpo: 9, tinta: 'celeste', ancora: 'inizio' }));
  prims.push({ t: 'cerchio', c: P(210, 232), r: 2.6, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(S(220, 232, 'sto.misureDirette', { corpo: 9, tinta: 'rosso', ancora: 'inizio' }));
  registra('sto-co2', fig(380, 244, prims, 'sto.co2Did'));
}
