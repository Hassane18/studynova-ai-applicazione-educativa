// Le figure dell'educazione civica.
//
// Tre regole. Primo: ogni numero viene da DATI, cioè dalla lezione o da una
// fonte ufficiale scritta accanto, e passa per un conto di civica.ts:
// l'emiciclo del Consiglio nazionale ha davvero 200 seggi, quello del
// Consiglio degli Stati 20 × 2 + 6 × 1 = 46, i voti cantonali sono 23 e la
// maggioranza ne chiede 12, i 10 seggi del sistema proporzionale si
// ripartiscono con il metodo vero. Secondo: ogni esempio è quello della sua
// lezione (il ministro davanti al giudice, il 30% di 10 seggi, i due paesi in
// guerra che non si parlano). Terzo: le parole sono quelle che la lezione usa
// in ciascuna lingua, e i numeri grandi stanno nel dizionario, scritti come
// li scrive ogni lingua (50 000 in italiano, 50,000 in inglese).
//
// Nessuna scritta sta sul bianco fisso (« chiaro »). Il punto di una scritta
// è il suo CENTRO: Figura.tsx mette la linea di base 0,35 · corpo più in basso.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { asseTempo, croce, omino, scalaTempo, spunta } from './storia';
import { albero } from './scienze';
import {
  CANTONI, attorno, bandierina, bilancia, corona, dividi, emiciclo, foglioFirme, frecciaCurva, libroLegge, parlamento,
  puntini, quadratini, quotaDiSeggi, ripartizione, scheda, seggiAgliStati, territorio, urna, votiCantonali, votiNecessari,
} from './civica';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave: string): Figura {
  return { w, h, prims, didascaliaChiave };
}
type OpScritta = { testo?: string; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora };
// Una parola del dizionario, con un eventuale testo davanti (« 5 » seggi).
function S(x: number, y: number, chiave: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(x, y), chiave, testo: op.testo ?? '', corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
// Una nota: più piccola e non in grassetto.
const N = (x: number, y: number, chiave: string, op: OpScritta = {}): Prim => S(x, y, chiave, { corpo: 8, peso: 'normale', ...op });
// Un testo che non si traduce: numeri e simboli.
function L(x: number, y: number, testo: string, op: Omit<OpScritta, 'testo'> = {}): Prim {
  return { t: 'testo', p: P(x, y), testo, corpo: op.corpo ?? 8, peso: op.peso ?? 'normale', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
const F = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'base', spessore = 1.6): Prim => ({ t: 'freccia', da: P(x1, y1), a: P(x2, y2), tinta, spessore });
const R = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'tenue', spessore = 1, tratteggio = false): Prim => ({ t: 'linea', da: P(x1, y1), a: P(x2, y2), tinta, spessore, tratteggio });
function box(x0: number, y0: number, x1: number, y1: number, riempi: Tinta | undefined, bordo?: Tinta, spessore = 1.2, tratteggio = false): Prim {
  return { t: 'poly', punti: [P(decimo(x0), y0), P(decimo(x1), y0), P(decimo(x1), y1), P(decimo(x0), y1)], riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true, tratteggio };
}
// Un pallino d'elenco.
const punto = (x: number, y: number, tinta: Tinta = 'base'): Prim => ({ t: 'cerchio', c: P(x, y), r: 1.5, riempi: tinta, bordo: tinta, spessore: 0.6 });
// Una fila di omini uguali, con i piedi alla stessa altezza.
function folla(xs: number[], piedi: number, alto: number, riempi: Tinta, bordo: Tinta): Prim[] {
  return xs.flatMap((x) => omino(x, piedi, alto, { riempi, bordo }));
}

// I dati. Quelli delle lezioni non hanno fonte accanto; gli altri sì.
export const DATI = {
  // Lezione 2.
  costituzioni: [1848, 1874, 1999] as const,
  inVigore: 2000,
  // Lezioni 2, 5 e 8. Costituzione federale, art. 142 cpv. 4 (sei cantoni con
  // mezzo voto) e art. 150 (46 deputati, uno per ciascuno di quei sei).
  cantoni: CANTONI,
  // Lezione 5. Seggi al Consiglio nazionale per le elezioni del 2023 e del
  // 2027: Zurigo 36, Ticino 8, Uri 1 (parlament.ch e admin.ch; per il 2027
  // cambiano solo Lucerna, Friburgo, Berna e Grigioni).
  nazionale: { seggi: 200, zurigo: 36, ticino: 8, uri: 1 },
  // Lezione 6.
  consiglioFederale: { membri: 7 },
  // Lezione 8. Costituzione federale, art. 141 (50 000 firme o 8 cantoni,
  // entro 100 giorni) e art. 139 (100 000 firme entro 18 mesi: la lezione non
  // dice il termine, la figura sì).
  referendum: { firme: 50000, giorni: 100, cantoni: 8 },
  iniziativa: { firme: 100000, mesi: 18 },
  // Lezione 9.
  voto: { eta: 18, donne: 1971 },
  // Lezione 9: il cantone dell'esempio ha 10 seggi e il partito B prende il
  // 30%; gli altri due partiti fanno il 50% e il 20%.
  proporzionale: { seggi: 10, voti: [50, 30, 20] },
  // Lezione 11.
  dirittiUmani: { croceRossa: 1863, dichiarazione: 1948, convenzione: 1974 },
  // Lezioni 13 e 14.
  neutralita: 1815,
  europa: { consiglioEuropa: 1963, see: 1992, onu: 2002, schengen: 2008 },
  // Lezione 15.
  italia: { referendum: 1946, inVigore: 1948 },
};

// ---------------------------------------------------------------------------
// 1. Che cos'è uno Stato
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'civ.treElementi', { corpo: 9 }));
  // Territorio, popolo, sovranità: tre pezzi che servono tutti.
  p.push(...territorio(66, 46, 88));
  // Monti e alberi: è una terra, non una nuvola.
  p.push({ t: 'poly', punti: [P(36, 60), P(50, 36), P(58, 48), P(66, 30), P(82, 60)], riempi: 'grigio', bordo: 'grigio', spessore: 1, chiusa: true });
  p.push(...albero(92, 62, 18), ...albero(102, 58, 14));
  p.push(...folla([168, 190, 212], 68, 40, 'pieno', 'blu'));
  p.push(...libroLegge(296, 22, 36, 46));
  p.push(L(129, 46, '+', { corpo: 16, peso: 'forte' }), L(253, 46, '+', { corpo: 16, peso: 'forte' }));
  p.push(S(66, 84, 'civ.territorio', { tinta: 'verde' }), S(190, 84, 'civ.popolo', { tinta: 'blu' }), S(314, 84, 'civ.sovranita', { tinta: 'viola' }));
  p.push(N(66, 97, 'civ.territorioSpiega'));
  p.push(N(190, 97, 'civ.popoloSpiega1'), N(190, 108, 'civ.popoloSpiega2'));
  p.push(N(314, 97, 'civ.sovranitaSpiega1'), N(314, 108, 'civ.sovranitaSpiega2'));
  p.push(N(190, 123, 'civ.mancaUno', { tinta: 'rosso' }));
  p.push(R(10, 134, 370, 134));
  p.push(R(190, 142, 190, 258));
  // Per secoli: il sovrano sopra la legge, gli altri sotto.
  p.push(S(98, 146, 'civ.perSecoli', { tinta: 'rosso', corpo: 9 }));
  p.push(...corona(98, 163, 12), ...omino(98, 194, 30, { riempi: 'pienoOcra', bordo: 'ocra' }));
  p.push(N(112, 180, 'civ.ilSovrano', { ancora: 'inizio', tinta: 'ocra' }));
  p.push(box(44, 198, 152, 212, 'pienoViola', 'viola'), S(98, 205, 'civ.legge', { tinta: 'viola', corpo: 8 }));
  p.push(...folla([74, 98, 122], 242, 26, 'pieno', 'blu'));
  p.push(N(98, 254, 'civ.sovranoSopra'));
  // Lo Stato di diritto: la legge sopra tutti, anche sopra chi governa.
  p.push(S(282, 146, 'civ.statoDiritto', { tinta: 'verde', corpo: 9 }));
  p.push(box(228, 160, 336, 174, 'pienoViola', 'viola'), S(282, 167, 'civ.legge', { tinta: 'viola', corpo: 8 }));
  p.push(...omino(232, 214, 30, { riempi: 'pienoOcra', bordo: 'ocra' }));
  p.push(...folla([296, 318, 340], 214, 30, 'pieno', 'blu'));
  p.push(N(232, 226, 'civ.chiGoverna', { tinta: 'ocra' }), N(318, 226, 'civ.tuttiGliAltri'));
  p.push(N(282, 254, 'civ.leggeAncheChiGoverna', { tinta: 'verde' }));
  registra('civ-che-cos-e-stato', fig(380, 262, p, 'civ.statoDid'));
}

// ---------------------------------------------------------------------------
// 2. La Costituzione federale
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const [c1848, c1874, c1999] = DATI.costituzioni;
  p.push(S(190, 10, 'civ.costituzioneTempo', { corpo: 9 }));
  // La linea del tempo in scala: 26 anni fra le prime due, 125 fra le altre.
  const X = scalaTempo(30, 340, 1840, 2010);
  p.push(...asseTempo(X, 30, 1840, 2010, [c1848, c1874, c1999], { corpo: 8 }));
  p.push(N(X(c1848) - 4, 56, 'civ.nasceStatoFederale', { ancora: 'inizio', tinta: 'verde' }));
  p.push(N(X(c1874) - 4, 68, 'civ.riscritta', { ancora: 'inizio' }));
  p.push(N(X(c1999) + 4, 56, 'civ.riscrittaInVigore', { ancora: 'fine' }));
  // La Costituzione sta sopra tutte le altre leggi.
  p.push(box(40, 82, 104, 104, 'pienoRosso', 'rosso'), S(72, 93, 'civ.costituzione', { tinta: 'rosso', corpo: 8 }));
  p.push(box(16, 106, 128, 146, 'pieno', 'blu'), N(72, 119, 'civ.altreLeggi'), N(72, 132, 'civ.devonoRispettarla'));
  // Che cosa contiene.
  p.push(S(150, 90, 'civ.contiene', { ancora: 'inizio', corpo: 9 }));
  const voci = ['civ.contieneDiritti', 'civ.contieneOrganizzazione', 'civ.contieneRegole'];
  voci.forEach((k, i) => p.push(punto(154, 106 + i * 14), N(160, 106 + i * 14, k, { ancora: 'inizio' })));
  p.push(R(10, 156, 370, 156));
  // La doppia maggioranza.
  p.push(S(190, 168, 'civ.doppiaMaggioranza', { tinta: 'viola', corpo: 9 }));
  p.push(box(12, 178, 184, 250, 'pieno', 'blu'), box(196, 178, 368, 250, 'pienoOcra', 'ocra'));
  p.push(S(98, 190, 'civ.ilPopolo', { tinta: 'blu', corpo: 9 }));
  p.push(...folla([63, 77, 91, 105, 119, 133], 226, 22, 'pieno', 'blu'));
  p.push(N(98, 238, 'civ.maggioranzaVotanti'));
  p.push(S(282, 190, 'civ.iCantoni', { tinta: 'ocra', corpo: 9 }));
  // 26 cantoni: 20 voti interi e 6 mezzi voti, in due file.
  const { interi, semicantoni } = DATI.cantoni;
  const fila1 = Array.from({ length: 13 }, (_, i) => P(216 + i * 11, 205));
  const fila2 = Array.from({ length: interi - 13 }, (_, i) => P(224 + i * 11, 217));
  const mezzi = Array.from({ length: semicantoni }, (_, i) => P(224 + (interi - 13) * 11 + i * 7 - 2, 217));
  p.push({ t: 'path', d: quadratini([...fila1, ...fila2], 8), riempi: 'ocra' });
  p.push({ t: 'path', d: quadratini(mezzi, 8, 4), riempi: 'ocra' });
  if (votiCantonali(interi, semicantoni) !== 23 || votiNecessari(23) !== 12) throw new Error('23 voti cantonali, maggioranza 12');
  p.push(N(282, 230, 'civ.ventitreVoti'), N(282, 242, 'civ.almeno12'));
  p.push(N(98, 262, 'civ.siSiAccettata', { tinta: 'verde' }), N(282, 262, 'civ.siNoRespinta', { tinta: 'rosso' }));
  p.push(N(190, 278, 'civ.anchePiccoli', { tinta: 'viola' }));
  registra('civ-costituzione-federale', fig(380, 288, p, 'civ.costituzioneFederaleDid'));
}

// ---------------------------------------------------------------------------
// 3. I tre poteri
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'civ.poteriDivisi', { corpo: 9 }));
  const colonne: [number, Tinta, Tinta][] = [[64, 'pienoVerde', 'verde'], [190, 'pieno', 'blu'], [316, 'pienoOcra', 'ocra']];
  for (const [x, riempi, bordo] of colonne) p.push(box(x - 54, 22, x + 54, 152, riempi, bordo));
  p.push(S(64, 34, 'civ.legislativo', { tinta: 'verde' }), S(190, 34, 'civ.esecutivo', { tinta: 'blu' }), S(316, 34, 'civ.giudiziario', { tinta: 'ocra' }));
  p.push(...parlamento(64, 92, 60));
  p.push(...folla([151, 164, 177, 190, 203, 216, 229], 92, 24, 'sfondo', 'blu'));
  p.push(...bilancia(316, 50, 50));
  p.push(S(64, 108, 'civ.faLeggi', { tinta: 'verde', corpo: 8 }));
  p.push(S(190, 108, 'civ.applicaLeggi', { tinta: 'blu', corpo: 8 }), N(190, 120, 'civ.eGoverna'));
  p.push(S(316, 108, 'civ.giudica', { tinta: 'ocra', corpo: 8 }), N(316, 120, 'civ.faRispettare'));
  p.push(N(64, 140, 'civ.parlamentoFederale'), N(190, 140, 'civ.consiglioFederale'), N(316, 140, 'civ.tribunaleFederale'));
  // Si controllano a vicenda: frecce doppie fra ogni coppia di poteri.
  p.push(...frecciaCurva(P(76, 158), P(178, 158), -14, 'viola', true));
  p.push(...frecciaCurva(P(202, 158), P(304, 158), -14, 'viola', true));
  p.push(...frecciaCurva(P(56, 158), P(324, 158), -40, 'viola', true));
  p.push(S(190, 196, 'civ.siControllano', { tinta: 'viola', corpo: 9 }));
  registra('civ-tre-poteri', fig(380, 206, p, 'civ.poteriDid'));
}

// ---------------------------------------------------------------------------
// 4. Il federalismo
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Tre livelli, dal più grande in alto al più vicino ai cittadini in basso.
  const livelli: [number, number, Tinta, Tinta, string, string[]][] = [
    [50, 10, 'pienoRosso', 'rosso', 'civ.confederazione', ['civ.compitiConfederazione1', 'civ.compitiConfederazione2', 'civ.compitiConfederazione3']],
    [32, 54, 'pienoOcra', 'ocra', 'civ.cantoni26', ['civ.compitiCantoni1', 'civ.compitiCantoni2', 'civ.compitiCantoni3']],
    [14, 98, 'pienoVerde', 'verde', 'civ.comuni2000', ['civ.compitiComuni1', 'civ.compitiComuni2', 'civ.compitiComuni3']],
  ];
  for (const [x0, y0, riempi, bordo, nome, compiti] of livelli) {
    p.push(box(x0, y0, 200 - x0, y0 + 40, riempi, bordo));
    p.push(S(100, y0 + 20, nome, { tinta: bordo, corpo: 9 }));
    // Una riga tratteggiata porta dal livello ai suoi compiti.
    p.push(R(200 - x0 + 2, y0 + 20, 208, y0 + 20, bordo, 1, true));
    compiti.forEach((k, i) => p.push(N(214, y0 + 9 + i * 11, k, { ancora: 'inizio' })));
  }
  // I cittadini in basso; la sussidiarietà sale da loro.
  p.push(...folla([60, 80, 100, 120, 140], 170, 24, 'pieno', 'blu'));
  p.push(N(100, 182, 'civ.iCittadini'));
  p.push(F(7, 174, 7, 12, 'viola', 1.6));
  p.push(S(190, 200, 'civ.sussidiarieta', { tinta: 'viola', corpo: 9 }));
  p.push(N(190, 214, 'civ.saleSolo'));
  p.push(N(190, 228, 'civ.ogniLivello'));
  registra('civ-federalismo', fig(380, 238, p, 'civ.federalismoDid'));
}

// ---------------------------------------------------------------------------
// 5. Il Parlamento federale: due camere
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const NZ = DATI.nazionale;
  const { interi, semicantoni } = DATI.cantoni;
  const stati = seggiAgliStati(interi, semicantoni);
  // Ogni seggio è un pallino: Zurigo in blu, il Ticino in rosso, Uri in
  // verde, gli altri cantoni in grigio. Al Consiglio degli Stati i tre hanno
  // due seggi ciascuno.
  const TINTE: Tinta[] = ['blu', 'rosso', 'verde', 'grigio'];
  const camera = (posti: Punto[], gruppi: number[]): void => {
    dividi(posti, gruppi).forEach((g, i) => p.push({ t: 'path', d: puntini(g), bordo: TINTE[i], spessore: 6 }));
  };
  camera(emiciclo(NZ.seggi, P(110, 124), 40, 100, 8), [NZ.zurigo, NZ.ticino, NZ.uri, NZ.seggi - NZ.zurigo - NZ.ticino - NZ.uri]);
  // Gli Stati in due file uguali, come nella sala vera: i due seggi di un
  // cantone stanno uno dietro l'altro allo stesso angolo.
  camera(emiciclo(stati, P(300, 124), 54, 66, 2, [stati / 2, stati / 2]), [2, 2, 2, stati - 6]);
  p.push(S(110, 10, 'civ.consiglioNazionale'), S(300, 10, 'civ.consiglioStati'));
  p.push(S(110, 114, 'civ.seggi200', { corpo: 8 }), S(300, 116, 'civ.seggi46', { corpo: 8 }));
  p.push(N(110, 138, 'civ.rappresentaPopolo', { tinta: 'viola' }), N(300, 138, 'civ.rappresentaCantoni', { tinta: 'viola' }));
  // La tabella dei tre cantoni: seggi al nazionale e agli Stati.
  const righe: [string, Tinta, number][] = [['civ.zurigo', 'blu', NZ.zurigo], ['civ.ticino', 'rosso', NZ.ticino], ['civ.uri', 'verde', NZ.uri]];
  righe.forEach(([k, tinta, seggi], i) => {
    const y = 158 + i * 14;
    p.push({ t: 'path', d: puntini([P(17.5, y)]), bordo: tinta, spessore: 6 }, N(28, y, k, { ancora: 'inizio' }));
    p.push(L(110, y, String(seggi), { peso: 'forte', tinta }), L(300, y, '2', { peso: 'forte', tinta }));
  });
  p.push(N(190, 208, 'civ.conto46'));
  p.push(N(190, 222, 'civ.dueCamere', { tinta: 'viola' }));
  registra('civ-parlamento', fig(380, 232, p, 'civ.parlamentoDid'));
}

// ---------------------------------------------------------------------------
// 6. Il Consiglio federale
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Il Parlamento riunito (200 + 46 membri) elegge i sette consiglieri.
  p.push(box(10, 40, 126, 108, 'pienoVerde', 'verde'));
  p.push(S(68, 53, 'civ.parlamentoRiunito1', { tinta: 'verde', corpo: 9 }), S(68, 65, 'civ.parlamentoRiunito2', { tinta: 'verde', corpo: 9 }));
  p.push(L(68, 82, `${DATI.nazionale.seggi} + ${seggiAgliStati(DATI.cantoni.interi, DATI.cantoni.semicantoni)} = 246`, { peso: 'forte', corpo: 9 }));
  p.push(N(68, 96, 'civ.membri'));
  p.push(F(132, 74, 196, 74, 'base', 1.6), N(164, 66, 'civ.elegge'));
  // Il tavolo rotondo: sette posti uguali, il presidente è uno di loro.
  const c = P(268, 94);
  p.push(S(268, 10, 'civ.consiglioFederale', { tinta: 'blu' }), N(268, 22, 'civ.setteMembri'));
  p.push({ t: 'cerchio', c, r: 26, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 });
  attorno(c, 44, DATI.consiglioFederale.membri).forEach((q, i) => {
    p.push({ t: 'cerchio', c: q, r: 9, riempi: i === 0 ? 'pienoRosso' : 'pieno', bordo: i === 0 ? 'rosso' : 'blu', spessore: 1.4 });
  });
  p.push(N(282, 50, 'civ.presidenteAnno', { ancora: 'inizio', tinta: 'rosso' }));
  p.push(S(190, 166, 'civ.collegio', { tinta: 'viola', corpo: 9 }));
  p.push(N(190, 180, 'civ.primoTraPari'));
  registra('civ-consiglio-federale', fig(380, 190, p, 'civ.consiglioFederaleDid'));
}

// ---------------------------------------------------------------------------
// 7. Il Tribunale federale
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Due gradini: prima il tribunale del cantone, poi, con un ricorso, il
  // Tribunale federale a Losanna.
  p.push(box(14, 124, 190, 176, 'pieno', 'blu'));
  p.push(S(102, 141, 'civ.tribunaleCantone', { tinta: 'blu', corpo: 9 }), N(102, 157, 'civ.siComincia'));
  p.push(...omino(38, 122, 28, { riempi: 'pienoViola', bordo: 'viola' }));
  p.push(...bilancia(278, 14, 44));
  p.push(box(190, 62, 366, 176, 'pienoOcra', 'ocra'));
  p.push(S(278, 80, 'civ.tribunaleFederale', { tinta: 'ocra', corpo: 9 }), N(278, 96, 'civ.sedeLosanna'), N(278, 110, 'civ.piuAltaIstanza'));
  p.push(S(278, 150, 'civ.ultimaParola', { tinta: 'viola', corpo: 9 }));
  p.push(...frecciaCurva(P(56, 100), P(184, 70), 16, 'rosso', false, 1.6));
  p.push(S(108, 64, 'civ.ricorso', { tinta: 'rosso', corpo: 9 }));
  registra('civ-tribunale-federale', fig(380, 184, p, 'civ.tribunaleDid'));
}

// ---------------------------------------------------------------------------
// 8. La democrazia diretta: referendum e iniziativa
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(R(190, 6, 190, 200));
  p.push(S(97, 12, 'civ.referendum', { tinta: 'blu' }), S(283, 12, 'civ.iniziativa', { tinta: 'verde' }));
  // Referendum: la legge c'è già, il popolo può chiedere di votarla.
  p.push(...parlamento(34, 62, 40));
  p.push(N(60, 40, 'civ.parlamentoApprova1', { ancora: 'inizio' }), N(60, 52, 'civ.parlamentoApprova2', { ancora: 'inizio' }));
  p.push(F(34, 70, 34, 84), ...foglioFirme(16, 88, 36, 40, 4, 'blu'));
  p.push(S(60, 98, 'civ.firme50', { tinta: 'blu', ancora: 'inizio' }), N(60, 112, 'civ.in100giorni', { ancora: 'inizio' }), N(60, 124, 'civ.oOttoCantoni', { ancora: 'inizio' }));
  p.push(F(34, 132, 34, 146), ...urna(34, 192, 36, 'blu'));
  p.push(S(60, 162, 'civ.siVota', { ancora: 'inizio' }), N(60, 176, 'civ.decidePopolo', { ancora: 'inizio' }), N(60, 188, 'civ.maggioranzaVotantiBreve', { ancora: 'inizio' }));
  // Iniziativa: sono i cittadini a proporre di cambiare la Costituzione.
  p.push(...folla([206, 220, 234], 64, 26, 'pienoVerde', 'verde'));
  p.push(N(246, 36, 'civ.cittadiniPropongono1', { ancora: 'inizio' }), N(246, 48, 'civ.cittadiniPropongono2', { ancora: 'inizio' }), N(246, 60, 'civ.cittadiniPropongono3', { ancora: 'inizio' }));
  p.push(F(220, 70, 220, 84), ...foglioFirme(202, 88, 36, 40, 4, 'verde'));
  p.push(S(246, 98, 'civ.firme100', { tinta: 'verde', ancora: 'inizio' }), N(246, 112, 'civ.in18mesi', { ancora: 'inizio' }));
  p.push(F(220, 132, 220, 146), ...urna(220, 192, 36, 'verde'));
  p.push(S(246, 162, 'civ.siVota', { ancora: 'inizio' }), N(246, 176, 'civ.popoloECantoni', { ancora: 'inizio' }), N(246, 188, 'civ.doppiaMaggioranzaBreve', { ancora: 'inizio' }));
  registra('civ-democrazia-diretta', fig(380, 204, p, 'civ.democraziaDid'));
}

// ---------------------------------------------------------------------------
// 9. Elezioni, votazioni e sistema proporzionale
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(R(190, 6, 190, 80));
  // Elezioni: si scelgono persone. Votazioni: si decide su un oggetto.
  p.push(S(97, 12, 'civ.elezioni', { tinta: 'blu' }));
  p.push(...scheda(16, 24, 44, 52, 4, 'blu'));
  p.push(N(68, 34, 'civ.scelgonoPersone', { ancora: 'inizio' }), N(68, 46, 'civ.chiRappresenta', { ancora: 'inizio' }));
  p.push(N(68, 62, 'civ.nazionaleOgni1', { ancora: 'inizio', tinta: 'blu' }), N(68, 73, 'civ.nazionaleOgni2', { ancora: 'inizio', tinta: 'blu' }));
  p.push(S(283, 12, 'civ.votazioni', { tinta: 'verde' }));
  p.push(box(200, 24, 248, 76, 'pieno', 'base'));
  p.push(box(206, 36, 213, 43, 'sfondo', 'base', 0.9), box(206, 55, 213, 62, 'sfondo', 'base', 0.9));
  p.push({ t: 'poly', punti: [P(206.5, 39.5), P(209, 42.3), P(213.5, 35.5)], bordo: 'verde', spessore: 1.6, chiusa: false });
  p.push(N(218, 39.5, 'civ.si', { ancora: 'inizio' }), N(218, 58.5, 'civ.no', { ancora: 'inizio' }));
  p.push(N(256, 34, 'civ.decideDirettamente', { ancora: 'inizio' }), N(256, 46, 'civ.suUnOggetto', { ancora: 'inizio' }));
  p.push(N(256, 62, 'civ.unaLegge', { ancora: 'inizio', tinta: 'verde' }), N(256, 73, 'civ.oLaCostituzione', { ancora: 'inizio', tinta: 'verde' }));
  p.push(R(10, 86, 370, 86));
  // Il sistema proporzionale: 10 seggi divisi come i voti.
  const { seggi, voti } = DATI.proporzionale;
  const presi = ripartizione(voti, seggi);
  p.push(S(190, 98, 'civ.sistemaProporzionale', { corpo: 9 }));
  const partiti: [string, Tinta][] = [['civ.partitoA', 'blu'], ['civ.partitoB', 'rosso'], ['civ.partitoC', 'verde']];
  partiti.forEach(([k, tinta], i) => {
    const y = 116 + i * 18;
    p.push(N(14, y, k, { ancora: 'inizio' }));
    p.push(box(64, y - 5, 64 + voti[i] * 2.4, y + 5, tinta));
    p.push(L(70 + voti[i] * 2.4, y, `${voti[i]}%`, { peso: 'forte', tinta, ancora: 'inizio' }));
    p.push(F(214, y, 238, y, 'tenue', 1.2));
    const centri = Array.from({ length: presi[i] }, (_, j) => P(250 + j * 12, y));
    p.push({ t: 'path', d: puntini(centri), bordo: tinta, spessore: 9 });
    p.push(S(250 + presi[i] * 12, y, 'civ.seggiParola', { testo: String(presi[i]), corpo: 8, tinta, ancora: 'inizio' }));
  });
  if (quotaDiSeggi(voti[1], seggi) !== presi[1]) throw new Error('il 30% di 10 seggi fa 3 seggi anche con il metodo vero');
  p.push(N(190, 172, 'civ.trentaPerCento', { tinta: 'rosso' }));
  p.push(N(190, 186, 'civ.arrotondamenti'));
  p.push(N(190, 204, 'civ.voto18', { tinta: 'viola' }));
  registra('civ-elezioni-partiti', fig(380, 214, p, 'civ.elezioniDid'));
}

// ---------------------------------------------------------------------------
// 10. Diritti e doveri
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // I diritti fondamentali per tutti; dentro, i diritti politici dei cittadini.
  p.push(box(6, 8, 214, 226, 'pieno', 'blu'));
  p.push(S(110, 20, 'civ.dirittiFondamentali', { tinta: 'blu', corpo: 9 }));
  p.push(N(110, 33, 'civ.perTutti1'), N(110, 44, 'civ.perTutti2'));
  ['civ.esempioUguaglianza', 'civ.esempioOpinione', 'civ.esempioRiunione'].forEach((k, i) => p.push(punto(20, 60 + i * 12, 'blu'), N(26, 60 + i * 12, k, { ancora: 'inizio' })));
  p.push(box(16, 100, 204, 216, 'pienoRosso', 'rosso'));
  p.push(S(110, 112, 'civ.dirittiPolitici', { tinta: 'rosso', corpo: 9 }));
  p.push(N(110, 125, 'civ.soloCittadini'));
  p.push(punto(24, 146, 'rosso'), N(30, 146, 'civ.esempioVotare', { ancora: 'inizio' }));
  p.push(punto(24, 160, 'rosso'), N(30, 160, 'civ.esempioFirmare', { ancora: 'inizio' }));
  p.push(...urna(110, 206, 30, 'rosso'));
  // I doveri.
  p.push(S(298, 20, 'civ.doveri', { tinta: 'ocra', corpo: 9 }));
  ['civ.dovereLeggi', 'civ.dovereImposte', 'civ.dovereScuola', 'civ.dovereServizio'].forEach((k, i) => p.push(punto(228, 36 + i * 14, 'ocra'), N(234, 36 + i * 14, k, { ancora: 'inizio' })));
  p.push(N(234, 89, 'civ.uominiSvizzeri', { ancora: 'inizio' }));
  p.push(R(222, 102, 374, 102));
  // Il limite: i diritti degli altri.
  p.push(S(298, 116, 'civ.limiteDiritti', { tinta: 'rosso', corpo: 9 }), N(298, 129, 'civ.dirittiAltri'));
  p.push(N(298, 148, 'civ.opinioneSi', { tinta: 'verde' }), N(298, 162, 'civ.diffamareNo', { tinta: 'rosso' }), N(298, 176, 'civ.odioNo', { tinta: 'rosso' }));
  p.push(N(298, 198, 'civ.liberta1', { tinta: 'viola' }), N(298, 210, 'civ.liberta2', { tinta: 'viola' }));
  registra('civ-diritti-doveri', fig(380, 232, p, 'civ.dirittiDoveriDid'));
}

// ---------------------------------------------------------------------------
// 11. I diritti umani
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const D = DATI.dirittiUmani;
  // Tre date, tre carte: la Croce Rossa, la Dichiarazione, la Convenzione.
  const carte: [number, number, Tinta, Tinta, string[]][] = [
    [66, D.croceRossa, 'pienoRosso', 'rosso', ['civ.croceRossa', 'civ.ginevraDunant', 'civ.regoleGuerra']],
    [190, D.dichiarazione, 'pieno', 'blu', ['civ.dichiarazione1', 'civ.dichiarazione2', 'civ.adottataOnu', 'civ.nessunTribunale']],
    [314, D.convenzione, 'pienoVerde', 'verde', ['civ.convenzione1', 'civ.convenzione2', 'civ.svizzeraAderisce', 'civ.conUnaCorte']],
  ];
  for (const [x, anno, riempi, bordo, chiavi] of carte) {
    p.push(box(x - 58, 8, x + 58, 94, riempi, bordo));
    p.push(L(x, 22, String(anno), { corpo: 12, peso: 'forte', tinta: bordo }));
    chiavi.forEach((k, i) => {
      const y = [38, 50, 66, 80][i];
      const ultima = i === 3;
      p.push(i === 0 ? S(x, y, k, { tinta: bordo, corpo: 8 }) : N(x, y, k, { tinta: ultima ? (bordo === 'blu' ? 'rosso' : bordo) : undefined }));
    });
  }
  // A chi ci si rivolge: prima i tribunali svizzeri, poi Strasburgo.
  p.push(S(190, 110, 'civ.seUnDiritto', { corpo: 9 }));
  p.push(box(8, 124, 98, 172, 'pieno', 'blu'), N(53, 142, 'civ.tribunale1'), N(53, 154, 'civ.tribunale2'));
  p.push(F(101, 148, 117, 148));
  p.push(box(120, 124, 230, 172, 'pienoOcra', 'ocra'), N(175, 148, 'civ.tribunaleFederale'));
  p.push(F(233, 148, 249, 148));
  p.push(box(252, 124, 372, 172, 'pienoVerde', 'verde'));
  p.push(S(312, 136, 'civ.corteEuropea1', { tinta: 'verde', corpo: 8 }), S(312, 148, 'civ.corteEuropea2', { tinta: 'verde', corpo: 8 }), N(312, 162, 'civ.strasburgo'));
  p.push(N(236, 186, 'civ.ricorsiEsauriti', { tinta: 'viola' }));
  registra('civ-diritti-umani', fig(380, 196, p, 'civ.dirittiUmaniDid'));
}

// ---------------------------------------------------------------------------
// 12. La sicurezza sociale: i tre pilastri
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Il tetto, l'architrave, i tre pilastri e la base: il tempio della
  // previdenza per la vecchiaia.
  p.push({ t: 'poly', punti: [P(20, 48), P(360, 48), P(190, 8)], riempi: 'pienoViola', bordo: 'viola', spessore: 1.2, chiusa: true });
  p.push(S(190, 36, 'civ.previdenzaVecchiaia', { tinta: 'viola', corpo: 9 }));
  p.push(box(26, 48, 354, 56, 'pienoViola', 'viola'));
  const pilastri: [number, Tinta, Tinta, string[]][] = [
    [81, 'pieno', 'blu', ['civ.pilastro1', 'civ.avs', 'civ.obbligatorio', 'civ.perTuttiBreve', 'civ.minimoVitale']],
    [190, 'pienoOcra', 'ocra', ['civ.pilastro2', 'civ.cassaPensione', 'civ.obbligatorio', 'civ.sopraSalario1', 'civ.sopraSalario2']],
    [299, 'pienoVerde', 'verde', ['civ.pilastro3', 'civ.risparmioPrivato', 'civ.volontario', 'civ.scontiFiscali']],
  ];
  for (const [x, riempi, bordo, chiavi] of pilastri) {
    p.push(box(x - 45, 56, x + 45, 150, riempi, bordo));
    chiavi.forEach((k, i) => {
      const y = [70, 84, 102, 114, 126][i];
      p.push(i < 2 ? S(x, y, k, { tinta: bordo, corpo: 9 }) : N(x, y, k));
    });
  }
  p.push(box(20, 150, 360, 158, 'pienoViola', 'viola'));
  p.push(N(190, 172, 'civ.avsGenerazioni', { tinta: 'blu' }));
  p.push(N(190, 186, 'civ.cassaPerSe', { tinta: 'ocra' }));
  p.push(N(190, 204, 'civ.cassaMalati', { tinta: 'rosso' }));
  registra('civ-sicurezza-sociale', fig(380, 214, p, 'civ.sicurezzaDid'));
}

// ---------------------------------------------------------------------------
// 13. La neutralità
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Tre no e due sì.
  p.push(S(104, 12, 'civ.neutralitaDal', { tinta: 'rosso', corpo: 9 }));
  p.push(N(10, 27, 'civ.diceNo', { ancora: 'inizio' }));
  p.push(...croce(P(18, 42), 3.5), N(28, 42, 'civ.noGuerre', { ancora: 'inizio' }));
  p.push(...croce(P(18, 57), 3.5), N(28, 57, 'civ.noAlleanze', { ancora: 'inizio' }));
  p.push(...croce(P(18, 72), 3.5), N(28, 72, 'civ.noTerritorio1', { ancora: 'inizio' }), N(28, 83, 'civ.noTerritorio2', { ancora: 'inizio' }));
  p.push(spunta(P(18, 106), 4), N(28, 106, 'civ.armata', { ancora: 'inizio' }));
  p.push(spunta(P(18, 122), 4), N(28, 122, 'civ.permanente', { ancora: 'inizio' }));
  p.push(R(208, 8, 208, 150));
  // I buoni uffici: due paesi che non si parlano si incontrano a Ginevra.
  p.push(S(294, 12, 'civ.buoniUffici', { tinta: 'verde', corpo: 9 }));
  p.push(...bandierina(224, 66, 22, 'arancio'), ...omino(246, 66, 26, { riempi: 'pienoOcra', bordo: 'arancio' }));
  p.push(...bandierina(352, 66, 22, 'viola'), ...omino(342, 66, 26, { riempi: 'pienoViola', bordo: 'viola' }));
  p.push(N(240, 78, 'civ.paeseA', { tinta: 'arancio' }), N(348, 78, 'civ.paeseB', { tinta: 'viola' }));
  p.push(R(262, 52, 326, 52, 'rosso', 1.2, true), ...croce(P(294, 52), 3.5));
  p.push(N(294, 29, 'civ.nonSiParlano', { tinta: 'rosso' }));
  p.push(F(252, 86, 280, 110, 'verde', 1.4), F(336, 86, 308, 110, 'verde', 1.4));
  p.push({ t: 'ellisse', c: P(294, 118), rx: 20, ry: 6, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 });
  p.push(S(294, 135, 'civ.ginevra', { tinta: 'verde', corpo: 9 }), N(294, 148, 'civ.luogoIncontro'));
  p.push(R(10, 160, 370, 160));
  p.push(N(190, 174, 'civ.nonIsolamento', { tinta: 'viola' }));
  registra('civ-neutralita', fig(380, 184, p, 'civ.neutralitaDid'));
}

// ---------------------------------------------------------------------------
// 14. La Svizzera, l'Europa e l'ONU
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const E = DATI.europa;
  p.push(S(190, 10, 'civ.tappeEuropa', { corpo: 9 }));
  // Le quattro tappe in scala sull'asse, spiegate nelle quattro carte.
  const X = scalaTempo(30, 350, 1955, 2015);
  const anni = [E.consiglioEuropa, E.see, E.onu, E.schengen];
  p.push(...asseTempo(X, 40, 1955, 2015, anni, { corpo: 8, sotto: -11 }));
  const carte: [boolean, string[]][] = [
    [true, ['civ.consiglioEuropa', 'civ.membro', 'civ.dirittiDemocrazia1', 'civ.dirittiDemocrazia2']],
    [false, ['civ.see1', 'civ.see2', 'civ.popoloNo']],
    [true, ['civ.onu', 'civ.membro', 'civ.dopoVoto1', 'civ.dopoVoto2']],
    [true, ['civ.schengen', 'civ.neFaParte', 'civ.senzaControlli1', 'civ.senzaControlli2']],
  ];
  carte.forEach(([si, chiavi], i) => {
    const x0 = 8 + i * 92;
    const cx = x0 + 44;
    const tinta: Tinta = si ? 'verde' : 'rosso';
    p.push(R(X(anni[i]), 46, cx, 62, 'tenue', 1));
    p.push(box(x0, 64, x0 + 88, 142, si ? 'pienoVerde' : 'pienoRosso', tinta));
    p.push(...(si ? [spunta(P(cx, 77), 4.5)] : croce(P(cx, 77), 4)));
    chiavi.forEach((k, j) => {
      const y = [94, 106, 122, 133][j];
      const titolo = j === 0 || (!si && j === 1);
      p.push(titolo ? S(cx, y, k, { tinta, corpo: 8 }) : N(cx, y, k));
    });
  });
  // Unione europea e Consiglio d'Europa: due cose diverse.
  p.push(box(8, 152, 182, 214, 'pienoRosso', 'rosso'), box(198, 152, 372, 214, 'pienoVerde', 'verde'));
  p.push(L(190, 183, '≠', { corpo: 12, peso: 'forte', tinta: 'viola' }));
  p.push(S(95, 165, 'civ.ue', { tinta: 'rosso', corpo: 9 }), N(95, 180, 'civ.nonMembro'), N(95, 194, 'civ.accordi'));
  p.push(S(285, 165, 'civ.consiglioEuropa', { tinta: 'verde', corpo: 9 }), N(285, 180, 'civ.membroDal1963'), N(285, 194, 'civ.organizzazioneDiversa'));
  p.push(N(190, 226, 'civ.dueCoseDiverse', { tinta: 'viola' }));
  registra('civ-svizzera-europa-onu', fig(380, 236, p, 'civ.europaDid'));
}

// ---------------------------------------------------------------------------
// 15. La Costituzione italiana
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Dal referendum del 1946 all'entrata in vigore il 1° gennaio 1948.
  p.push(box(10, 10, 170, 42, 'pieno', 'blu'), S(90, 20, 'civ.referendum1946', { tinta: 'blu', corpo: 9 }), N(90, 32, 'civ.sceltaRepubblica'));
  p.push(F(90, 45, 90, 59));
  p.push(box(10, 62, 170, 94, 'pienoOcra', 'ocra'), S(90, 72, 'civ.costituente', { tinta: 'ocra', corpo: 9 }), N(90, 84, 'civ.scriveCostituzione'));
  p.push(F(90, 97, 90, 111));
  p.push(box(10, 114, 170, 146, 'pienoRosso', 'rosso'), S(90, 124, 'civ.primoGennaio1948', { tinta: 'rosso', corpo: 9 }), N(90, 136, 'civ.entraInVigore'));
  // La legge delle leggi: la Costituzione sopra le leggi ordinarie.
  p.push(box(245, 10, 325, 40, 'pienoRosso', 'rosso'), S(285, 25, 'civ.costituzione', { tinta: 'rosso', corpo: 9 }));
  p.push(box(205, 42, 365, 84, 'pieno', 'blu'), S(285, 56, 'civ.leggiOrdinarie', { tinta: 'blu', corpo: 9 }), N(285, 71, 'civ.nonContraddire'));
  p.push(N(285, 98, 'civ.leggeDelleLeggi', { tinta: 'viola' }));
  p.push(box(196, 110, 374, 138, 'sfondo', 'base', 1));
  p.push(N(285, 119, 'civ.articolo1a'), N(285, 130, 'civ.articolo1b'));
  p.push(box(196, 144, 374, 172, 'sfondo', 'base', 1));
  p.push(N(285, 153, 'civ.articolo3a'), N(285, 164, 'civ.articolo3b'));
  registra('civ-costituzione', fig(380, 180, p, 'civ.costituzioneItDid'));
}

// ---------------------------------------------------------------------------
// 16. La Repubblica italiana
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'civ.repubblicaScelto', { corpo: 9 }));
  p.push(S(190, 26, 'civ.italiaParlamentare', { tinta: 'viola', corpo: 9 }));
  // In alto il capo dello Stato e il governo, in mezzo il Parlamento, in
  // basso i cittadini che lo eleggono.
  p.push(box(8, 38, 182, 76, 'pienoOcra', 'ocra'), S(95, 50, 'civ.presidenteRepubblica', { tinta: 'ocra', corpo: 9 }), N(95, 64, 'civ.capoStato'));
  p.push(box(198, 38, 372, 76, 'pieno', 'blu'), S(285, 50, 'civ.governo', { tinta: 'blu', corpo: 9 }), N(285, 64, 'civ.guidatoDa'));
  p.push(box(40, 112, 340, 158, 'pienoVerde', 'verde'), S(190, 121, 'civ.parlamento', { tinta: 'verde', corpo: 9 }));
  p.push(box(52, 130, 186, 152, 'sfondo', 'verde', 1), N(119, 141, 'civ.camera'));
  p.push(box(194, 130, 328, 152, 'sfondo', 'verde', 1), N(261, 141, 'civ.senato'));
  p.push(F(95, 110, 95, 80, 'ocra', 1.6));
  p.push(S(101, 89, 'civ.elegge', { ancora: 'inizio', tinta: 'ocra', corpo: 8 }), N(101, 100, 'civ.conRegioni', { ancora: 'inizio' }));
  p.push(F(285, 110, 285, 80, 'blu', 1.6));
  p.push(N(279, 89, 'civ.fiducia', { ancora: 'fine', tinta: 'blu' }));
  p.push(...folla([160, 174, 188], 204, 22, 'pieno', 'blu'));
  p.push(F(174, 180, 174, 162, 'base', 1.4), N(180, 171, 'civ.eleggono', { ancora: 'inizio' }));
  p.push(N(198, 198, 'civ.iCittadini', { ancora: 'inizio' }));
  p.push(N(190, 220, 'civ.usa1', { tinta: 'viola' }), N(190, 232, 'civ.usa2'));
  registra('civ-repubblica', fig(380, 240, p, 'civ.repubblicaDid'));
}
