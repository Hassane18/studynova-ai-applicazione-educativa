// Le figure delle scienze.
//
// Tre regole. Primo: ogni numero viene da DATI, con la fonte accanto, oppure
// da un conto degli attrezzi di scienze.ts: le percentuali diventano
// quadretti contati, le profondità della Terra diventano raggi in scala, la
// crescita di una popolazione è calcolata anno per anno. Secondo: ogni
// esempio è quello della sua lezione (il granito, l'arenaria e il marmo; la
// tazza di caffè; il serbatoio sulla collina; la bibita da mezzo litro).
// Terzo: le parole sono quelle che la lezione usa in ciascuna lingua.
//
// Nessuna scritta sta sul bianco fisso (« chiaro »). Il punto di una scritta
// è il suo CENTRO: Figura.tsx mette la linea di base 0,35 · corpo più in basso.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { onda } from './fisica';
import { lampadina } from './informatica';
import { croce, spunta } from './storia';
import {
  albero, arcoOre, casetta, crescitaFrenata, crescitaLibera, fiamma, frecciaOndulata, goccia, kWhAlGiorno, nuvola, quadretti, raggioAProfondita, sole, suQuadrante24, termometro,
} from './scienze';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave: string): Figura {
  return { w, h, prims, didascaliaChiave };
}
type OpScritta = { testo?: string; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora };
// Una parola del dizionario, con un eventuale testo davanti.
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
  return { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true, tratteggio };
}
const poly = (punti: [number, number][], riempi: Tinta | undefined, bordo?: Tinta, spessore = 1.2): Prim =>
  ({ t: 'poly', punti: punti.map(([x, y]) => P(x, y)), riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true });
// Una stella a otto punte: l'epicentro di un terremoto.
function stella(c: Punto, r: number, tinta: Tinta = 'rosso'): Prim {
  const punti: Punto[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    punti.push(P(decimo(c.x + rr * Math.cos(a)), decimo(c.y + rr * Math.sin(a))));
  }
  return { t: 'poly', punti, riempi: tinta, bordo: tinta, spessore: 1, chiusa: true };
}
// Un fiocco di neve: tre righe che si incrociano.
function fiocco(c: Punto, r: number): Prim[] {
  return [0, 60, 120].map((g) => {
    const a = (g * Math.PI) / 180;
    return R(decimo(c.x - r * Math.cos(a)), decimo(c.y - r * Math.sin(a)), decimo(c.x + r * Math.cos(a)), decimo(c.y + r * Math.sin(a)), 'celeste', 1.4);
  });
}

// ---------------------------------------------------------------------------
// I dati, con la fonte
// ---------------------------------------------------------------------------

export const DATI = {
  // Lezione 3. Profondità dei confini, verificate a dicembre 2026 su
  // Treccani e su fonti universitarie italiane (modello PREM): mantello fino a
  // circa 2900 km, nucleo esterno fino a circa 5150 km, raggio 6371 km. La
  // crosta, dalla lezione: da 5 a 70 km.
  terra: { mantello: 2900, nucleoEsterno: 5150, crostaMin: 5, crostaMax: 70 },
  // Lezione 5. L'aria secca dalla lezione: 78 azoto, 21 ossigeno, 1 argon e il
  // resto. Gli strati, in km (NASA e UCAR): troposfera fino a circa 12 (la
  // lezione), stratosfera fino a circa 50, mesosfera fino a circa 85. Lo
  // strato di ozono sta nella stratosfera (WMO: fra 10 e 50 km, più denso
  // intorno ai 30-35 km, NASA): disegnato intorno al massimo, senza numeri.
  aria: [78, 21, 1],
  strati: { troposfera: 12, stratosfera: 50, mesosfera: 85, cima: 100, ozono: [25, 35] as [number, number] },
  // Lezione 7. USGS (Water Science School): 2,5% dell'acqua della Terra è
  // dolce, il resto salata; dell'acqua dolce 68,7% è ghiaccio, 30,1% sta
  // sotto terra, 1,2% è in superficie (fiumi, laghi e il resto). In decimi di
  // punto, così le somme si controllano senza arrotondamenti.
  acquaDecimi: { salata: 975, dolce: 25 },
  dolceDecimi: { ghiaccio: 687, sottoterra: 301, superficie: 12 },
  // Water Footprint Network: una tazza di caffè da 125 ml richiede circa
  // 132 litri d'acqua (la stima più vecchia era 140). Disegnati come 13
  // secchi da 10 litri: « circa 130 ».
  caffe: { litri: 130, secchio: 10 },
  // Lezione 9. UFAM/BAFU: falde e sorgenti danno « ben oltre l'80% »
  // dell'acqua potabile svizzera, i laghi « poco meno del 20% ».
  potabile: { falde: 80, laghi: 20 },
  // Lezione 10. UFAM/BAFU, rifiuti urbani 2023: 6 027 000 t in tutto,
  // 3 136 000 t raccolte separatamente e riciclate (52%), 2 891 000 t
  // bruciate negli impianti che recuperano il calore (48%).
  rifiuti2023: { totale: 6027000, riciclati: 3136000, bruciati: 2891000 },
  // Lezione 11. Un pannello solare comune trasforma in elettricità circa il
  // 20% della luce che riceve (moduli 2025: 20-23%); il resto diventa calore.
  pannello: { luce: 100, elettricita: 20 },
  // Lezione 12. L'obiettivo della società a 2000 watt. Il valore di oggi
  // dipende da come si conta: 4400 W a persona nel 2019 (UFE/BFE), meno di
  // 5500 W per la Fachstelle 2000-Watt-Gesellschaft. Entrambi sono più del
  // doppio: la figura dice solo questo. Le lampadine: EnergieSvizzera, una
  // LED da 8 W fa la luce di una vecchia lampadina a incandescenza da 60 W.
  watt: { obiettivo: 2000, oggiAlmeno: 4000, incandescenza: 60, led: 8 },
  // Lezione 15. Lo stesso tasso di crescita (la popolazione raddoppia ogni
  // anno), con e senza il freno dei nemici naturali: un modello, non dati.
  invasive: { iniziale: 10, anni: 6, tasso: 1, tetto: 80 },
  // Lezione 16. Temperatura media della Terra senza e con l'effetto serra
  // naturale, dalla lezione (circa −18 °C e circa +15 °C).
  serra: { senza: -18, con: 15 },
  // Lezione 17. CO₂ nell'aria, medie annuali di Mauna Loa (NOAA GML,
  // co2_annmean_mlo.txt, scaricato a dicembre 2026), arrotondate all'intero;
  // prima della rivoluzione industriale circa 280 ppm (NOAA).
  co2: [[1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414], [2025, 427]] as [number, number][],
  co2Preindustriale: 280,
  // Lezione 19. La bibita da mezzo litro con circa 50 g di zucchero, « una
  // decina di cucchiaini »: dieci cucchiaini da 5 g.
  bibita: { ml: 500, zucchero: 50, cucchiaino: 5 },
  // Lezione 20. Sonno 8-10 ore (American Academy of Sleep Medicine, 13-18
  // anni), movimento almeno 60 minuti al giorno (OMS). Sul quadrante: una
  // notte dalle 22 alle 7, un'ora di movimento dalle 16 alle 17.
  sonno: { minimo: 8, massimo: 10, da: 22, a: 7 },
  movimento: { minuti: 60, da: 16, a: 17 },
  // Lezione 21. Limiti di età in Svizzera (lezione; UFSP e UDSC): birra e
  // vino 16 anni, superalcolici 18; tabacco e sigarette elettroniche 18 in
  // tutta la Svizzera dal 1° ottobre 2024. In Ticino la vendita di tutte le
  // bevande alcoliche è vietata sotto i 18 anni (UFSP). Il cervello matura
  // fino a circa 25 anni (lezione).
  eta: { birraVino: 16, superalcolici: 18, tabacco: 18, ticino: 18, cervello: 25 },
  // Lezione 22. L'esempio svolto: due gruppi di piante uguali in tutto
  // tranne il fertilizzante.
  esperimento: {
    controllo: { specie: 'stessa', dimensione: 'stessa', terreno: 'stesso', acqua: 'stessa', luce: 'stessa', fertilizzante: 'no' },
    prova: { specie: 'stessa', dimensione: 'stessa', terreno: 'stesso', acqua: 'stessa', luce: 'stessa', fertilizzante: 'sì' },
  },
  // Lezione 23. Tre modelli dell'atomo, nell'ordine della lezione: sfera
  // piena (Dalton, 1808), nucleo con gli elettroni in orbita (Bohr, 1913),
  // nuvola di elettroni (meccanica quantistica, dal 1926).
  atomi: [1808, 1913, 1926],
};

// ---------------------------------------------------------------------------
// 1. Il ciclo dell'acqua
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // Il mare a sinistra, la terra che sale fino alla montagna a destra.
  p.push(box(6, 196, 150, 250, 'pieno'));
  p.push(onda(6, 196, 144, 2, 6, { tinta: 'celeste', spessore: 1.6 }));
  p.push(poly([[150, 196], [190, 186], [240, 166], [300, 126], [340, 150], [374, 170], [374, 250], [150, 250]], 'pienoVerde', 'verde', 1.4));
  // Il sole e il suo calore.
  p.push(...sole(P(34, 34), 13));
  p.push(N(8, 66, 'sci.caloreSole', { ancora: 'inizio', corpo: 9 }));
  // Evaporazione: il vapore sale dal mare.
  for (const x of [40, 75, 110]) p.push(...frecciaOndulata(P(x, 190), P(x, 124), { tinta: 'celeste', ampiezza: 3 }));
  p.push(S(75, 94, 'sci.evaporazione', { tinta: 'celeste' }));
  p.push(N(75, 106, 'sci.evapora'));
  // Condensazione: le nuvole, che il vento porta sopra la terra.
  p.push(...nuvola(P(130, 66), 76));
  p.push(S(130, 22, 'sci.condensazione', { tinta: 'blu' }));
  p.push(N(130, 34, 'sci.condensa'));
  p.push(F(168, 70, 250, 70, 'grigio', 1.4));
  // Precipitazione: pioggia sul pendio, neve sulla cima.
  p.push(...nuvola(P(292, 66), 90));
  p.push(S(292, 18, 'sci.precipitazione', { tinta: 'blu' }));
  p.push(N(292, 30, 'sci.pioggiaNeve'));
  for (const x of [266, 280, 294]) p.push(R(x, 92, x - 4, 102, 'celeste', 1.6));
  for (const x of [272, 286]) p.push(R(x, 108, x - 4, 118, 'celeste', 1.6));
  p.push(...fiocco(P(314, 98), 4), ...fiocco(P(327, 110), 4));
  // Il fiume riporta l'acqua al mare: il ciclo ricomincia.
  p.push({ t: 'path', d: 'M 290 134 Q 262 172 214 180 Q 178 186 160 194', bordo: 'celeste', spessore: 3 });
  p.push(F(166, 191, 151, 197, 'celeste', 2));
  p.push(N(256, 222, 'sci.fiumeMare', { corpo: 9 }));
  p.push(S(60, 230, 'sci.mare', { tinta: 'blu' }));
  registra('sci-ciclo-acqua', fig(380, 256, p, 'sci.cicloAcquaDid'));
}

// ---------------------------------------------------------------------------
// 2. I tre tipi di roccia
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  const cx = [64, 190, 316];
  p.push(R(127, 8, 127, 210), R(253, 8, 253, 210));
  p.push(S(cx[0], 14, 'sci.ignee', { tinta: 'rosso' }), S(cx[1], 14, 'sci.sedimentarie', { tinta: 'ocra' }), S(cx[2], 14, 'sci.metamorfiche', { tinta: 'viola' }));
  // Da dove partono: il magma, la sabbia che si deposita nell'acqua, il calcare.
  p.push({ t: 'ellisse', c: P(cx[0], 48), rx: 34, ry: 15, riempi: 'arancio', bordo: 'rosso', spessore: 1.4 });
  p.push(box(150, 28, 230, 70, 'pieno', 'celeste', 1));
  for (const [x, y] of [[165, 36], [180, 43], [196, 34], [210, 44], [172, 50], [202, 51], [188, 52]]) p.push({ t: 'cerchio', c: P(x, y), r: 1.6, riempi: 'ocra' });
  p.push(box(150, 58, 230, 64, 'pienoOcra', 'ocra', 0.8), box(150, 64, 230, 70, 'ocra', 'ocra', 0.8));
  p.push(box(290, 32, 342, 66, 'pieno', 'grigio', 1.4), R(290, 43, 342, 43, 'grigio', 1), R(290, 55, 342, 55, 'grigio', 1));
  p.push(N(cx[0], 80, 'sci.magma', { corpo: 9 }), N(cx[1], 80, 'sci.sabbia', { corpo: 9 }), N(cx[2], 80, 'sci.calcare', { corpo: 9 }));
  // Che cosa succede.
  for (const x of cx) p.push(F(x, 90, x, 112));
  p.push(S(cx[0], 124, 'sci.raffreddamento', { tinta: 'rosso', corpo: 9 }), N(cx[0], 135, 'sci.delMagma'));
  p.push(S(cx[1], 124, 'sci.accumulo', { tinta: 'ocra', corpo: 9 }), N(cx[1], 135, 'sci.eCompressione'));
  p.push(S(cx[2], 124, 'sci.caloreEPressione', { tinta: 'viola', corpo: 9 }), N(cx[2], 135, 'sci.senzaFondere'));
  // Le rocce che ne escono: il granito a macchie, l'arenaria a strati, il marmo venato.
  p.push(box(cx[0] - 32, 146, cx[0] + 32, 186, 'pienoRosso', 'base', 1.2));
  [[40, 152], [52, 160], [66, 151], [80, 158], [92, 150], [44, 170], [58, 178], [72, 168], [86, 176], [38, 181], [64, 162], [90, 168], [50, 150], [78, 180]]
    .forEach(([x, y], i) => p.push({ t: 'cerchio', c: P(x, y), r: 1.8, riempi: i % 2 ? 'grigio' : 'base' }));
  p.push(box(cx[1] - 32, 146, cx[1] + 32, 186, 'pienoOcra', 'ocra', 1.2));
  for (const y of [156, 166, 176]) p.push(R(cx[1] - 32, y, cx[1] + 32, y, 'ocra', 1));
  p.push(box(cx[2] - 32, 146, cx[2] + 32, 186, 'pienoViola', 'viola', 1.2));
  p.push({ t: 'path', d: 'M 288 158 Q 300 150 312 160 Q 326 170 344 162', bordo: 'viola', spessore: 1 });
  p.push({ t: 'path', d: 'M 288 176 Q 304 168 318 178 Q 330 184 344 178', bordo: 'viola', spessore: 1 });
  p.push(S(cx[0], 200, 'sci.granito'), S(cx[1], 200, 'sci.arenaria'), S(cx[2], 200, 'sci.marmo'));
  p.push(N(190, 226, 'sci.lavaIgnea'));
  registra('sci-rocce', fig(380, 236, p, 'sci.rocceDid'));
}

// ---------------------------------------------------------------------------
// 3. La struttura interna della Terra, in scala
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  const c = P(190, 206);
  const R0 = 170;
  const rM = decimo(raggioAProfondita(DATI.terra.mantello, R0));
  const rN = decimo(raggioAProfondita(DATI.terra.nucleoEsterno, R0));
  const cupola = (r: number, riempi: Tinta): Prim => ({ t: 'path', d: `M ${c.x - r} ${c.y} A ${r} ${r} 0 0 1 ${c.x + r} ${c.y} Z`, riempi });
  p.push(cupola(R0, 'pienoRosso'), cupola(rM, 'pienoOcra'), cupola(rN, 'giallo'));
  // La crosta è il bordo: in scala, 70 km sono meno dello spessore di questa linea.
  p.push({ t: 'path', d: `M ${c.x - R0} ${c.y} A ${R0} ${R0} 0 0 1 ${c.x + R0} ${c.y}`, bordo: 'ocra', spessore: 2 });
  p.push({ t: 'path', d: `M ${c.x - rM} ${c.y} A ${rM} ${rM} 0 0 1 ${c.x + rM} ${c.y}`, bordo: 'arancio', spessore: 1 });
  p.push(R(c.x - R0 - 4, c.y, c.x + R0 + 4, c.y, 'base', 1.2));
  p.push(S(c.x, 62, 'sci.mantello'), N(c.x, 76, 'sci.mantelloSotto'));
  p.push(S(c.x, 134, 'sci.nucleoEsterno'), N(c.x, 147, 'sci.nucleoEsternoSotto'));
  // La crosta, con un richiamo dal bordo.
  const a = (125 * Math.PI) / 180;
  p.push(R(60, 33, decimo(c.x + R0 * Math.cos(a)), decimo(c.y - R0 * Math.sin(a)), 'tenue', 1));
  p.push(S(8, 14, 'sci.crosta', { ancora: 'inizio', corpo: 9, tinta: 'ocra' }), N(8, 27, 'sci.crostaSotto', { ancora: 'inizio' }));
  // La profondità lungo il raggio di destra.
  for (const [r, km] of [[R0, 0], [rM, DATI.terra.mantello], [rN, DATI.terra.nucleoEsterno]] as [number, number][]) {
    p.push(R(c.x + r, c.y, c.x + r, c.y + 6, 'base', 1.2));
    p.push(L(c.x + r, 220, `${km} km`));
  }
  p.push(N(291, 234, 'sci.profondita', { tinta: 'tenue' }));
  // Il nucleo interno, con un richiamo verso la nota sotto.
  p.push(R(c.x, 196, c.x, 244, 'tenue', 1));
  p.push(N(c.x, 252, 'sci.nucleoInterno'));
  p.push(N(c.x, 266, 'sci.raggioTerra', { tinta: 'tenue' }));
  registra('sci-struttura-terra', fig(380, 274, p, 'sci.strutturaTerraDid'));
}

// ---------------------------------------------------------------------------
// 4. Placche, terremoti e vulcani
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  p.push(R(190, 6, 190, 294), R(6, 150, 374, 150));
  // A. Si allontanano: il magma risale e fa crosta nuova.
  p.push(S(95, 14, 'sci.siAllontanano', { tinta: 'blu' }), N(95, 27, 'sci.pochiCm'));
  p.push(box(14, 38, 176, 52, 'pieno'), box(14, 76, 176, 108, 'pienoRosso'));
  p.push(box(14, 52, 88, 76, 'pienoOcra', 'ocra'), box(102, 52, 176, 76, 'pienoOcra', 'ocra'));
  p.push(poly([[88, 49], [102, 49], [102, 76], [112, 108], [78, 108], [88, 76]], 'arancio', 'rosso', 1));
  p.push(F(70, 64, 30, 64, 'blu'), F(120, 64, 160, 64, 'blu'));
  p.push(N(95, 122, 'sci.magmaRisale'), N(95, 136, 'sci.nuovaCrosta', { tinta: 'rosso' }));
  // B. Si scontrano: una placca scende sotto l'altra e nascono i vulcani.
  p.push(S(285, 14, 'sci.siScontrano', { tinta: 'rosso' }));
  p.push(box(198, 66, 372, 112, 'pienoRosso'), box(198, 42, 266, 54, 'pieno'));
  p.push(poly([[198, 54], [264, 54], [322, 98], [310, 106], [258, 66], [198, 66]], 'pienoOcra', 'ocra'));
  p.push(poly([[266, 46], [372, 46], [372, 80], [318, 80], [276, 54]], 'pienoOcra', 'ocra'));
  p.push({ t: 'path', d: 'M 314 92 Q 318 66 320 44', bordo: 'arancio', spessore: 2.2 });
  p.push(poly([[304, 46], [336, 46], [322, 28], [318, 28]], 'grigio', 'base', 1), { t: 'cerchio', c: P(320, 26), r: 3, riempi: 'arancio' });
  p.push(F(214, 60, 244, 60, 'rosso'), F(366, 60, 342, 60, 'rosso'));
  p.push(N(285, 122, 'sci.nasconoVulcani'), N(285, 136, 'sci.montagneAlpi'));
  // C. Scivolano una accanto all'altra: l'attrito si libera in un terremoto.
  p.push(S(95, 164, 'sci.scivolano', { tinta: 'viola' }));
  p.push(box(20, 178, 94, 262, 'pienoOcra', 'ocra'), box(96, 178, 170, 262, 'pienoOcra', 'ocra'));
  p.push(R(95, 174, 95, 266, 'base', 2));
  p.push(F(52, 248, 52, 194, 'viola', 2), F(138, 194, 138, 248, 'viola', 2));
  p.push(stella(P(95, 220), 9));
  p.push(N(95, 276, 'sci.attrito'), S(95, 289, 'sci.terremoto', { tinta: 'rosso', corpo: 9 }));
  // D. Magnitudo e intensità: la stessa energia, danni diversi da luogo a luogo.
  // Le onde partono dall'epicentro: la casa vicina ha molti danni, quella
  // lontana pochi. I cerchi restano lontani dalle scritte.
  p.push(S(285, 164, 'sci.magnitudoIntensita'));
  for (const r of [10, 18]) p.push({ t: 'cerchio', c: P(212, 214), r, bordo: 'tenue', spessore: 1, tratteggio: true });
  p.push(R(196, 214, 372, 214, 'base', 1.4));
  p.push(stella(P(212, 214), 8));
  p.push(...casetta(272, 214, 22), ...casetta(346, 214, 22, { tetto: 'verde' }));
  p.push({ t: 'poly', punti: [P(268, 201), P(273, 205), P(269, 209), P(274, 213)], bordo: 'rosso', spessore: 1.4, chiusa: false });
  p.push(N(272, 228, 'sci.moltiDanni', { tinta: 'rosso' }), N(346, 228, 'sci.pochiDanni', { tinta: 'verde' }));
  p.push(N(285, 256, 'sci.magnitudoUna'), N(285, 270, 'sci.intensitaCambia'));
  registra('sci-tettonica', fig(380, 300, p, 'sci.tettonicaDid'));
}

// ---------------------------------------------------------------------------
// 5. L'atmosfera
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // Cento quadretti d'aria secca, contati: 78, 21, 1.
  const colori: Tinta[] = ['blu', 'verde', 'grigio'];
  const gruppi = quadretti(DATI.aria, 10);
  p.push(S(86, 16, 'sci.ariaSecca'));
  // Un tracciato per gruppo, un quadretto per parte: cento poligoni separati
  // pesavano più di quindicimila caratteri nel disegno per la carta.
  const tracciati = colori.map(() => [] as string[]);
  gruppi.forEach((g, i) => {
    const x = 16 + (i % 10) * 14;
    const y = 30 + Math.floor(i / 10) * 14;
    tracciati[g].push(`M ${x} ${y} H ${decimo(x + 12.6)} V ${decimo(y + 12.6)} H ${x} Z`);
  });
  tracciati.forEach((d, g) => p.push({ t: 'path', d: d.join(' '), riempi: colori[g] }));
  ['sci.azoto78', 'sci.ossigeno21', 'sci.argon1'].forEach((k, i) => {
    const y = 192 + i * 15;
    p.push(box(16, y - 6, 28, y + 6, colori[i]), S(34, y, k, { ancora: 'inizio', corpo: 9, peso: 'normale' }));
  });
  // Gli strati in scala: 2,5 unità per chilometro, da 0 a 100 km.
  const S0 = DATI.strati;
  const y = (km: number) => 276 - km * 2.5;
  const strati: [number, number, Tinta][] = [[0, S0.troposfera, 'pieno'], [S0.troposfera, S0.stratosfera, 'pienoVerde'], [S0.stratosfera, S0.mesosfera, 'pienoViola'], [S0.mesosfera, S0.cima, 'pienoRosso']];
  for (const [da, a, t] of strati) p.push(box(206, y(a), 262, y(da), t, 'tenue', 1));
  p.push(box(206, y(S0.ozono[1]), 262, y(S0.ozono[0]), 'pieno', 'blu', 1.4, true));
  p.push(...nuvola(P(234, 262), 26));
  for (const km of [0, S0.troposfera, S0.stratosfera, S0.mesosfera]) p.push(L(200, y(km), `${km} km`, { ancora: 'fine' }));
  p.push(S(268, 256, 'sci.troposfera', { ancora: 'inizio', corpo: 9, tinta: 'blu' }), N(268, 268, 'sci.tempo', { ancora: 'inizio' }));
  p.push(S(268, 166, 'sci.stratosfera', { ancora: 'inizio', corpo: 9, tinta: 'verde' }));
  p.push(S(268, 196, 'sci.ozono', { ancora: 'inizio', corpo: 9, tinta: 'blu' }), N(268, 208, 'sci.filtraUV', { ancora: 'inizio' }));
  p.push(S(268, 100, 'sci.mesosfera', { ancora: 'inizio', corpo: 9, tinta: 'viola' }), N(268, 112, 'sci.rarefatta', { ancora: 'inizio' }), N(268, 123, 'sci.nonRespirabile', { ancora: 'inizio' }));
  p.push(S(268, 45, 'sci.termosfera', { ancora: 'inizio', corpo: 9, tinta: 'rosso' }));
  registra('sci-atmosfera', fig(380, 286, p, 'sci.atmosferaDid'));
}

// ---------------------------------------------------------------------------
// 6. Il suolo e l'erosione
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // Il profilo del suolo, dall'erba alla roccia.
  for (let x = 20; x <= 76; x += 7) p.push(R(x, 40, x + 2, 33, 'verde', 1.4));
  p.push(box(16, 40, 80, 60, 'ocra'), box(16, 60, 80, 112, 'pienoOcra'), box(16, 112, 80, 170, 'pieno'), box(16, 170, 80, 232, 'grigio'));
  for (const [x, y] of [[26, 76], [44, 90], [62, 72], [34, 100], [70, 96], [54, 104]]) p.push({ t: 'cerchio', c: P(x, y), r: 1.4, riempi: 'ocra' });
  for (const [x, y, w] of [[22, 124, 14], [44, 120, 18], [30, 142, 16], [56, 140, 14], [24, 158, 18], [52, 156, 20]] as [number, number, number][]) {
    p.push(poly([[x, y], [x + w, y + 2], [x + w - 3, y + 9], [x + 2, y + 8]], 'grigio', 'grigio', 1));
  }
  p.push(box(16, 40, 80, 232, undefined, 'base', 1));
  p.push(S(88, 46, 'sci.humus', { ancora: 'inizio', corpo: 9, tinta: 'ocra' }), N(88, 57, 'sci.humusSotto', { ancora: 'inizio' }));
  p.push(S(88, 86, 'sci.suoloFertile', { ancora: 'inizio', corpo: 9 }));
  p.push(S(88, 141, 'sci.rocciaSgretola', { ancora: 'inizio', corpo: 9 }));
  p.push(S(88, 201, 'sci.roccia', { ancora: 'inizio', corpo: 9 }));
  p.push(S(16, 252, 'sci.unCentimetro', { ancora: 'inizio', corpo: 9, tinta: 'ocra' }), S(16, 265, 'sci.secoli', { ancora: 'inizio', corpo: 9 }));
  // L'erosione: le radici trattengono, la pioggia porta via.
  p.push(S(290, 14, 'sci.erosione'));
  p.push(N(247, 30, 'sci.conBosco', { tinta: 'verde' }), N(333, 30, 'sci.senzaBosco', { tinta: 'rosso' }));
  p.push(poly([[210, 120], [284, 60], [284, 124], [210, 124]], 'pienoOcra', 'ocra'));
  for (const x of [232, 254, 274]) {
    const yy = decimo(120 - (x - 210) * (60 / 74));
    p.push(R(x, yy, x - 4, yy + 8, 'ocra', 1), R(x, yy, x + 4, yy + 9, 'ocra', 1), ...albero(x, yy, 22));
  }
  p.push(poly([[296, 120], [370, 60], [370, 124], [296, 124]], 'pienoOcra', 'ocra'));
  for (const [x, yy] of [[318, 42], [332, 46], [346, 40], [360, 44]]) p.push(R(x, yy, x - 3, yy + 8, 'celeste', 1.6));
  p.push(F(352, 80, 312, 113, 'ocra', 2));
  p.push({ t: 'ellisse', c: P(300, 122), rx: 9, ry: 3, riempi: 'ocra' });
  p.push(N(247, 136, 'sci.radici1', { tinta: 'verde' }), N(247, 147, 'sci.radici2', { tinta: 'verde' }));
  p.push(N(333, 136, 'sci.pioggia1', { tinta: 'rosso' }), N(333, 147, 'sci.pioggia2', { tinta: 'rosso' }));
  // L'impermeabilizzazione: sul prato l'acqua entra, sull'asfalto scorre via.
  p.push(S(290, 170, 'sci.impermeabilizzazione'));
  for (const x of [220, 236, 252, 268, 304, 320, 336, 352]) p.push(R(x, 184, x - 3, 192, 'celeste', 1.6));
  p.push(box(212, 210, 284, 250, 'pienoOcra', 'ocra', 1), box(212, 203, 284, 210, 'verde'));
  p.push(F(230, 212, 230, 242, 'celeste'), F(266, 212, 266, 242, 'celeste'));
  p.push(box(296, 210, 368, 250, 'pienoOcra', 'ocra', 1), box(296, 203, 368, 210, 'grigio'));
  p.push(F(306, 198, 374, 198, 'celeste'));
  p.push(N(248, 262, 'sci.prato1'), N(248, 273, 'sci.prato2', { tinta: 'verde' }));
  p.push(N(332, 262, 'sci.asfalto1'), N(332, 273, 'sci.asfalto2', { tinta: 'rosso' }));
  registra('sci-suolo', fig(380, 284, p, 'sci.suoloDid'));
}

// ---------------------------------------------------------------------------
// 7. L'acqua è vita
// ---------------------------------------------------------------------------

// Un secchio da 10 litri, con i piedi in (x, y).
function secchio(x: number, y: number): Prim[] {
  return [
    poly([[x - 7, y - 16], [x + 7, y - 16], [x + 5, y], [x - 5, y]], 'pieno', 'celeste', 1.2),
    { t: 'path', d: `M ${x - 6} ${y - 16} Q ${x} ${y - 26} ${x + 6} ${y - 16}`, bordo: 'grigio', spessore: 1 },
  ];
}
{
  const p: Prim[] = [];
  const A = DATI.acquaDecimi;
  const W = 340;
  // Tutta l'acqua della Terra in una barra: la parte dolce è una fettina.
  const xS = decimo(20 + (W * A.salata) / (A.salata + A.dolce));
  p.push(S(20, 16, 'sci.tuttaAcqua', { ancora: 'inizio' }));
  p.push(S(360, 18, 'sci.dolce25', { ancora: 'fine', corpo: 9, tinta: 'celeste' }));
  p.push(box(20, 30, xS, 52, 'blu'), box(xS, 30, 360, 52, 'celeste'));
  p.push(S(20, 64, 'sci.salata975', { ancora: 'inizio', corpo: 9, tinta: 'blu' }));
  // La fettina ingrandita: dove sta l'acqua dolce.
  p.push(R(xS, 52, 20, 96, 'tenue', 1, true), R(360, 52, 360, 96, 'tenue', 1, true));
  const D2 = DATI.dolceDecimi;
  const tot = D2.ghiaccio + D2.sottoterra + D2.superficie;
  const x1 = decimo(20 + (W * D2.ghiaccio) / tot);
  const x2 = decimo(x1 + (W * D2.sottoterra) / tot);
  p.push(box(20, 96, x1, 118, 'pieno', 'celeste', 1), box(x1, 96, x2, 118, 'pienoOcra', 'ocra', 1), box(x2, 96, 360, 118, 'blu'));
  p.push(N(decimo((20 + x1) / 2), 107, 'sci.ghiaccio687'), N(decimo((x1 + x2) / 2), 107, 'sci.sottoterra301'));
  p.push(R(358, 118, 358, 124, 'tenue', 1), N(360, 131, 'sci.superficie12', { ancora: 'fine' }));
  // L'acqua virtuale di una tazza di caffè: tredici secchi da dieci litri.
  p.push(S(20, 156, 'sci.acquaVirtuale', { ancora: 'inizio' }));
  p.push(poly([[28, 186], [60, 186], [56, 214], [32, 214]], 'sfondo', 'base', 1.4));
  p.push({ t: 'ellisse', c: P(44, 188), rx: 14, ry: 3, riempi: 'ocra' });
  p.push({ t: 'path', d: 'M 59 192 Q 70 194 66 202 Q 63 208 57 207', bordo: 'base', spessore: 1.4 });
  p.push(R(22, 218, 66, 218, 'base', 1.6));
  p.push(L(80, 202, '≈', { corpo: 16, peso: 'forte' }));
  const n = DATI.caffe.litri / DATI.caffe.secchio;
  for (let i = 0; i < n; i++) p.push(...secchio(98 + i * 20, 214));
  p.push(S(222, 232, 'sci.secchi', { corpo: 9 }), N(222, 245, 'sci.caffeCampo'));
  registra('sci-acqua-risorse', fig(380, 252, p, 'sci.acquaRisorseDid'));
}

// ---------------------------------------------------------------------------
// 8. Materie prime e risorse non illimitate
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // La miniera: una collina con la galleria e il minerale di ferro.
  p.push({ t: 'path', d: 'M 10 90 Q 44 30 78 90 Z', riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 });
  p.push({ t: 'path', d: 'M 36 90 L 36 79 Q 44 69 52 79 L 52 90 Z', riempi: 'grigio', bordo: 'base', spessore: 1 });
  for (const [x, y] of [[24, 82], [64, 82], [44, 62]]) p.push({ t: 'cerchio', c: P(x, y), r: 2.4, riempi: 'rosso' });
  // L'acciaieria: capannone, tetto a denti di sega, camino e fuoco.
  p.push(box(112, 62, 168, 90, 'pieno', 'base', 1.2));
  p.push(poly([[112, 62], [126, 50], [126, 62], [140, 50], [140, 62], [154, 50], [154, 62]], 'grigio', 'base', 1));
  p.push(box(158, 34, 166, 62, 'grigio', 'base', 1));
  p.push({ t: 'cerchio', c: P(168, 28), r: 4, riempi: 'tenue' }, { t: 'cerchio', c: P(175, 20), r: 5, riempi: 'tenue' });
  p.push(box(122, 76, 134, 90, 'arancio', 'base', 1));
  // Il ponte: un arco sotto l'impalcato.
  p.push(box(204, 60, 212, 90, 'grigio', 'base', 1), box(268, 60, 276, 90, 'grigio', 'base', 1));
  p.push({ t: 'path', d: 'M 212 90 Q 240 34 268 90', bordo: 'grigio', spessore: 2.4 });
  for (const x of [224, 232, 248, 256]) p.push(R(x, 60, x, x < 240 ? 74 - (232 - x) : 74 - (x - 248), 'tenue', 1));
  p.push(R(200, 60, 280, 60, 'base', 2.4));
  // I rottami: travi ammucchiate.
  p.push({ t: 'path', d: 'M 302 90 Q 330 70 358 90 Z', riempi: 'pienoOcra', bordo: 'ocra', spessore: 1 });
  p.push(R(308, 84, 336, 70, 'grigio', 3), R(322, 86, 352, 76, 'ocra', 3), R(314, 74, 342, 88, 'grigio', 3));
  p.push(N(44, 104, 'sci.miniera', { corpo: 9 }), N(140, 104, 'sci.acciaieria', { corpo: 9 }), N(240, 104, 'sci.ponte', { corpo: 9 }), N(330, 104, 'sci.rottami', { corpo: 9 }));
  p.push(F(82, 76, 106, 76), F(174, 76, 198, 76), F(282, 76, 300, 76));
  // Il riciclo riporta il ferro in fabbrica; la scritta sta sotto la freccia,
  // perché in tedesco è troppo lunga per starci dentro.
  p.push({ t: 'path', d: 'M 330 112 Q 330 146 296 146 L 176 146 Q 140 146 140 124', bordo: 'verde', spessore: 2.4 });
  p.push(F(140, 126, 140, 113, 'verde', 2.4));
  p.push(S(236, 157, 'sci.ricicloFerro', { tinta: 'verde', corpo: 8 }));
  p.push(N(190, 170, 'sci.miniera1'), N(190, 182, 'sci.miniera2'));
  p.push(S(190, 202, 'sci.ricicloMeno', { tinta: 'verde', corpo: 9 }));
  registra('sci-materie-prime', fig(380, 212, p, 'sci.materiePrimeDid'));
}

// ---------------------------------------------------------------------------
// 9. Da dove viene l'acqua del rubinetto
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // La falda sotto la valle, la collina con il serbatoio, il paese, il depuratore, il fiume.
  p.push(poly([[6, 150], [60, 146], [100, 84], [130, 52], [170, 52], [200, 84], [236, 120], [374, 124], [374, 180], [6, 180]], 'pienoVerde', 'verde', 1.4));
  p.push(box(8, 156, 100, 176, 'pieno', 'celeste', 1, true), N(66, 166, 'sci.falda', { tinta: 'blu' }));
  // Il pozzo nella falda e la sorgente sul fianco della collina.
  p.push(R(30, 148, 30, 170, 'grigio', 3), box(22, 134, 38, 148, 'pieno', 'base', 1), N(30, 126, 'sci.pozzo'));
  p.push(goccia(P(94, 96), 4), N(80, 80, 'sci.sorgente', { ancora: 'fine' }));
  // Le condotte fino al serbatoio in alto, e giù fino al paese.
  p.push({ t: 'path', d: 'M 38 141 L 70 141 Q 104 104 134 48', bordo: 'celeste', spessore: 2 });
  p.push(R(98, 90, 130, 52, 'celeste', 2));
  p.push(box(134, 36, 166, 52, 'pieno', 'base', 1.2), R(136, 41, 164, 41, 'celeste', 1.4));
  p.push(S(150, 26, 'sci.serbatoio', { corpo: 9 }));
  p.push({ t: 'path', d: 'M 166 48 Q 206 102 262 128', bordo: 'celeste', spessore: 2 });
  // Il dislivello fra l'acqua del serbatoio e le case: è lui che dà la pressione.
  p.push(R(166, 41, 236, 41, 'tenue', 1, true));
  p.push(F(232, 78, 232, 43, 'blu', 1.4), F(232, 78, 232, 115, 'blu', 1.4));
  p.push(S(238, 72, 'sci.dislivello', { ancora: 'inizio', corpo: 9, tinta: 'blu' }), N(238, 84, 'sci.daPressione', { ancora: 'inizio' }));
  p.push(...casetta(270, 121, 18), ...casetta(296, 122, 18));
  // Dopo l'uso: fognatura, depuratore, fiume.
  p.push(R(296, 130, 322, 126, 'ocra', 1.6, true), N(290, 144, 'sci.fognatura'));
  p.push(box(322, 112, 350, 124, 'pieno', 'base', 1), R(324, 116, 348, 116, 'celeste', 1.2), N(336, 95, 'sci.depuratore'));
  p.push(box(354, 124, 374, 138, 'pieno', 'celeste', 1), F(350, 120, 360, 128, 'celeste', 1.4), N(370, 154, 'sci.fiume', { ancora: 'fine' }));
  // Da dove viene, in Svizzera.
  const Pt = DATI.potabile;
  const xF = 20 + (340 * Pt.falde) / (Pt.falde + Pt.laghi);
  p.push(S(20, 192, 'sci.provenienza', { ancora: 'inizio', corpo: 9 }));
  p.push(box(20, 202, xF, 216, 'pieno', 'celeste', 1), box(xF, 202, 360, 216, 'pienoViola', 'viola', 1));
  p.push(N((20 + xF) / 2, 228, 'sci.falde80', { tinta: 'blu' }), N((xF + 360) / 2, 228, 'sci.laghi20', { tinta: 'viola' }));
  registra('sci-acqua-potabile', fig(380, 236, p, 'sci.acquaPotabileDid'));
}

// ---------------------------------------------------------------------------
// 10. Rifiuti e riciclaggio
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // La gerarchia come piramide rovesciata: in alto la scelta migliore.
  const livelli: [string, Tinta, Tinta][] = [
    ['sci.evitare', 'pienoVerde', 'verde'], ['sci.riutilizzare', 'pieno', 'blu'], ['sci.riciclare', 'pienoOcra', 'ocra'],
    ['sci.recuperare', 'pienoViola', 'viola'], ['sci.smaltire', 'pienoRosso', 'rosso'],
  ];
  const y0 = 22;
  const alto = 30;
  const mezza = (y: number) => decimo(150 - ((y - y0) * 100) / (alto * livelli.length));
  livelli.forEach(([k, r, b], i) => {
    const ya = y0 + i * alto;
    const yb = ya + alto;
    p.push(poly([[190 - mezza(ya), ya], [190 + mezza(ya), ya], [190 + mezza(yb), yb], [190 - mezza(yb), yb]], r, b, 1.2));
    p.push(S(190, ya + alto / 2, k, { testo: `${i + 1}.`, tinta: b }));
  });
  p.push(F(26, 160, 26, 32, 'verde', 2));
  p.push(N(26, 14, 'sci.meglio', { tinta: 'verde' }), N(26, 176, 'sci.peggio', { tinta: 'rosso' }));
  // In Svizzera, i rifiuti urbani del 2023.
  const Rf = DATI.rifiuti2023;
  const xR = decimo(20 + (340 * Rf.riciclati) / Rf.totale);
  p.push(N(20, 190, 'sci.svizzera2023', { ancora: 'inizio', corpo: 9 }));
  p.push(box(20, 200, xR, 216, 'verde'), box(xR, 200, 360, 216, 'arancio'));
  p.push(N(20, 228, 'sci.riciclati52', { ancora: 'inizio', tinta: 'verde', corpo: 9 }), N(360, 228, 'sci.bruciati48', { ancora: 'fine', tinta: 'arancio', corpo: 9 }));
  registra('sci-rifiuti-riciclo', fig(380, 238, p, 'sci.rifiutiDid'));
}

// ---------------------------------------------------------------------------
// 11. Vettori energetici rinnovabili e non rinnovabili
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  p.push(R(190, 8, 190, 176));
  p.push(S(95, 14, 'sci.rinnovabili', { tinta: 'verde' }), S(285, 14, 'sci.nonRinnovabili', { tinta: 'rosso' }));
  // Sole, vento, acqua che scorre, calore della Terra, biomassa.
  p.push(...sole(P(36, 46), 10));
  p.push(R(95, 44, 95, 68, 'base', 2));
  for (const g of [-90, 30, 150]) {
    const a = (g * Math.PI) / 180;
    p.push(R(95, 44, decimo(95 + 17 * Math.cos(a)), decimo(44 + 17 * Math.sin(a)), 'base', 2));
  }
  p.push(onda(138, 40, 32, 3, 2, { tinta: 'celeste', spessore: 2 }), onda(138, 50, 32, 3, 2, { tinta: 'celeste', spessore: 2 }), F(140, 60, 170, 60, 'celeste', 1.6));
  p.push(N(36, 78, 'sci.sole'), N(95, 78, 'sci.vento'), N(154, 76, 'sci.acquaScorre1'), N(154, 87, 'sci.acquaScorre2'));
  p.push(R(40, 116, 80, 116, 'ocra', 2.4));
  for (const x of [48, 60, 72]) p.push(...frecciaOndulata(P(x, 136), P(x, 104), { tinta: 'rosso', ampiezza: 2 }));
  p.push({ t: 'path', d: 'M 116 126 Q 118 102 146 100 Q 144 126 116 126 Z', riempi: 'verde', bordo: 'verde', spessore: 1 }, R(118, 124, 142, 103, 'pienoVerde', 1));
  p.push(N(60, 150, 'sci.caloreTerra'), N(131, 150, 'sci.biomassa'));
  // Petrolio, gas naturale, carbone, uranio.
  p.push(goccia(P(240, 56), 10, 'grigio'));
  p.push({ t: 'path', d: 'M 330 62 Q 318 50 330 28 Q 342 50 330 62 Z', riempi: 'blu', bordo: 'blu', spessore: 1 }, { t: 'path', d: 'M 330 62 Q 324 54 330 42 Q 336 54 330 62 Z', riempi: 'celeste', bordo: 'celeste', spessore: 1 });
  p.push(poly([[226, 124], [232, 110], [244, 106], [254, 114], [252, 126]], 'grigio', 'base', 1.2), poly([[240, 128], [246, 118], [258, 118], [262, 128]], 'grigio', 'base', 1.2));
  p.push({ t: 'ellisse', c: P(330, 116), rx: 15, ry: 5, bordo: 'viola', spessore: 1.4 }, { t: 'ellisse', c: P(330, 116), rx: 5, ry: 15, bordo: 'viola', spessore: 1.4 }, { t: 'cerchio', c: P(330, 116), r: 3, riempi: 'viola' });
  p.push(N(240, 78, 'sci.petrolio'), N(330, 78, 'sci.gasNaturale'), N(244, 150, 'sci.carbone'), N(330, 150, 'sci.uranio'));
  p.push(N(95, 168, 'sci.siRigenerano', { tinta: 'verde' }), N(285, 168, 'sci.siEsauriscono', { tinta: 'rosso' }));
  // Un pannello solare: la luce si trasforma, e una parte diventa calore.
  const Pn = DATI.pannello;
  const k = 0.4;
  const hL = Pn.luce * k;
  const hE = Pn.elettricita * k;
  const yA = 206;
  p.push(S(190, 186, 'sci.pannelloTitolo', { corpo: 9 }));
  p.push(poly([[20, yA], [120, yA], [120, yA + hL], [20, yA + hL]], 'pienoOcra', 'giallo', 1.2), N(70, yA + hL / 2, 'sci.luce100'));
  p.push(poly([[120, yA - 4], [138, yA - 4], [138, yA + hL + 4], [120, yA + hL + 4]], 'pieno', 'blu', 1.4), R(129, yA - 4, 129, yA + hL + 4, 'blu', 1));
  p.push(poly([[138, yA], [300, yA], [300, yA - 4], [314, yA + hE / 2], [300, yA + hE + 4], [300, yA + hE], [138, yA + hE]], 'pieno', 'blu', 1.2));
  p.push(poly([[138, yA + hE], [250, yA + hE], [250, yA + hE - 4], [266, yA + (hE + hL) / 2], [250, yA + hL + 4], [250, yA + hL], [138, yA + hL]], 'pienoRosso', 'rosso', 1.2));
  p.push(N(224, 196, 'sci.elettricita20', { tinta: 'blu' }), N(194, yA + (hE + hL) / 2, 'sci.calore80'));
  p.push(N(190, 262, 'sci.siTrasforma'));
  registra('sci-vettori-energia', fig(380, 270, p, 'sci.vettoriDid'));
}

// ---------------------------------------------------------------------------
// 12. Strategia energetica e società a 2000 watt
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  const Wt = DATI.watt;
  const k = 0.032;
  p.push(R(200, 8, 200, 226));
  p.push(S(100, 16, 'sci.potenzaPersona'));
  // L'obiettivo e il valore di oggi, che è più del doppio.
  p.push(box(20, 36, 20 + Wt.obiettivo * k, 52, 'verde'), S(92, 44, 'sci.obiettivo2000', { ancora: 'inizio', corpo: 9, tinta: 'verde' }));
  const b = Wt.obiettivo * k;
  p.push(L(20 + b / 2, 66, `${Wt.obiettivo} W`), L(20 + b * 1.5, 66, `${Wt.obiettivo} W`));
  p.push(box(20, 74, 20 + b, 90, 'rosso'), box(20 + b, 74, 20 + Wt.oggiAlmeno * k, 90, 'rosso'), R(20 + b, 74, 20 + b, 90, 'sfondo', 1.4));
  p.push(F(20 + Wt.oggiAlmeno * k + 2, 82, 190, 82, 'rosso', 2));
  p.push(S(20, 104, 'sci.oggiDoppio', { ancora: 'inizio', corpo: 9, tinta: 'rosso' }));
  // Potenza ed energia: watt per ore.
  p.push(N(100, 136, 'sci.wattPotenza'), N(100, 148, 'sci.wattSecondo'));
  p.push(S(100, 172, 'sci.kwhGiorno', { corpo: 9 }), N(100, 185, 'sci.alGiorno'));
  // Stessa luce: la lampadina a incandescenza e la LED, con le loro potenze.
  p.push(S(287, 16, 'sci.stessaLuce'));
  p.push(...lampadina(P(246, 48), 13, true), ...lampadina(P(330, 48), 13, true));
  const kL = 1.6;
  const base = 190;
  p.push(box(232, base - Wt.incandescenza * kL, 260, base, 'rosso'), box(316, base - Wt.led * kL, 344, base, 'verde'));
  p.push(L(246, base - Wt.incandescenza * kL - 8, `${Wt.incandescenza} W`, { corpo: 9, peso: 'forte' }), L(330, base - Wt.led * kL - 8, `${Wt.led} W`, { corpo: 9, peso: 'forte' }));
  p.push(R(220, base, 356, base, 'base', 1.2));
  p.push(N(246, 202, 'sci.incandescenza', { corpo: 9 }), N(330, 202, 'sci.led', { corpo: 9 }));
  registra('sci-strategia-energetica', fig(380, 232, p, 'sci.strategiaDid'));
}

// ---------------------------------------------------------------------------
// 13. Che cos'è la biodiversità
// ---------------------------------------------------------------------------

// Una coccinella: guscio rotondo, testa, macchie.
function coccinella(c: Punto, guscio: Tinta, macchie: Tinta, posti: [number, number][]): Prim[] {
  const out: Prim[] = [
    { t: 'cerchio', c: P(c.x, c.y - 9), r: 4, riempi: 'grigio' },
    { t: 'cerchio', c, r: 9, riempi: guscio, bordo: 'grigio', spessore: 1 },
    R(c.x, c.y - 9, c.x, c.y + 9, 'grigio', 1),
  ];
  for (const [dx, dy] of posti) out.push({ t: 'cerchio', c: P(c.x + dx, c.y + dy), r: 1.8, riempi: macchie });
  return out;
}
{
  const p: Prim[] = [];
  p.push(S(190, 14, 'sci.treLivelli'));
  // Tre riquadri larghi 120, centrati sulle scritte: « verschiedene Ökosysteme »,
  // la parola della lezione tedesca, è la più lunga e deve starci con aria ai lati.
  for (const x of [66, 190, 314]) p.push(box(x - 60, 24, x + 60, 118, undefined, 'tenue', 1));
  // Geni: la stessa specie con disegni diversi.
  coccinella(P(36, 52), 'rosso', 'grigio', [[-4, -2], [4, -2]]).forEach((q) => p.push(q));
  coccinella(P(66, 52), 'rosso', 'grigio', [[-4, -3], [4, -3], [-4, 4], [4, 4]]).forEach((q) => p.push(q));
  coccinella(P(96, 52), 'grigio', 'rosso', [[-4, -2], [4, -2]]).forEach((q) => p.push(q));
  p.push(S(66, 84, 'sci.geni', { corpo: 9, tinta: 'rosso' }), N(66, 97, 'sci.geniSotto'));
  // Specie: una pianta, un fungo, un insetto, un pesce.
  p.push({ t: 'path', d: 'M 152 64 Q 154 42 172 40 Q 170 62 152 64 Z', riempi: 'verde', bordo: 'verde', spessore: 1 });
  p.push({ t: 'path', d: 'M 182 52 Q 192 34 202 52 Z', riempi: 'rosso', bordo: 'rosso', spessore: 1 }, box(189, 52, 195, 64, 'pienoOcra', 'ocra', 1));
  p.push({ t: 'ellisse', c: P(212, 48), rx: 8, ry: 5, riempi: 'giallo', bordo: 'grigio', spessore: 1 }, R(210, 43, 210, 53, 'grigio', 1.4), R(214, 43, 214, 53, 'grigio', 1.4));
  p.push({ t: 'ellisse', c: P(228, 64), rx: 8, ry: 4, riempi: 'celeste' }, poly([[235, 64], [241, 59], [241, 69]], 'celeste'));
  p.push(S(190, 84, 'sci.specie', { corpo: 9, tinta: 'verde' }), N(190, 97, 'sci.specieSotto1'), N(190, 108, 'sci.specieSotto2'));
  // Ecosistemi: bosco, prato, lago.
  p.push(...albero(272, 66, 24), ...albero(286, 66, 28));
  for (const x of [306, 312, 318]) p.push(R(x, 66, x - 2, 56, 'verde', 1.4));
  p.push({ t: 'cerchio', c: P(312, 52), r: 3, riempi: 'giallo' });
  p.push({ t: 'ellisse', c: P(345, 60), rx: 14, ry: 6, riempi: 'pieno', bordo: 'celeste', spessore: 1.2 });
  p.push(S(314, 84, 'sci.ecosistemi', { corpo: 9, tinta: 'blu' }), N(314, 97, 'sci.ecosistemiSotto'));
  // Le cause del declino.
  p.push(S(190, 136, 'sci.cause'));
  // Perdita di habitat: il prato diventa un parcheggio.
  p.push(box(18, 156, 44, 176, 'pienoVerde', 'verde', 1), F(47, 166, 59, 166, 'base', 1.4), box(62, 156, 88, 176, 'grigio', 'base', 1));
  for (const x of [68, 75, 82]) p.push(R(x, 156, x, 176, 'sfondo', 1));
  // Cambiamenti climatici: il termometro sale.
  p.push(...termometro(146, 148, 176, 25, -10, 30));
  // Inquinamento: un camino che fuma.
  p.push(box(226, 158, 250, 180, 'pieno', 'base', 1), box(242, 144, 248, 158, 'grigio', 'base', 1));
  p.push({ t: 'cerchio', c: P(255, 140), r: 4, riempi: 'grigio' }, { t: 'cerchio', c: P(264, 134), r: 5, riempi: 'grigio' });
  // Specie invasive: arrivano da fuori e si moltiplicano.
  p.push(box(318, 152, 362, 180, 'pienoVerde', 'verde', 1), F(296, 166, 316, 166, 'rosso', 1.6));
  for (const [x, y] of [[326, 160], [336, 170], [346, 158], [354, 172], [344, 166]]) p.push({ t: 'cerchio', c: P(x, y), r: 2.6, riempi: 'rosso' });
  p.push(N(53, 194, 'sci.perditaHabitat'), N(146, 206, 'sci.clima'), N(240, 194, 'sci.inquinamento'), N(330, 194, 'sci.invasive'));
  p.push(N(53, 206, 'sci.pratoParcheggio', { tinta: 'tenue' }));
  p.push(S(190, 232, 'sci.piuVarieta', { tinta: 'verde', corpo: 9 }));
  registra('sci-biodiversita-cause', fig(380, 242, p, 'sci.biodiversitaDid'));
}

// ---------------------------------------------------------------------------
// 14. La biodiversità in Svizzera
// ---------------------------------------------------------------------------

// Un capriolo stilizzato, di profilo, con i piedi in (x, y).
function capriolo(x: number, y: number): Prim[] {
  return [
    { t: 'ellisse', c: P(x, y - 10), rx: 9, ry: 5, riempi: 'ocra' },
    R(x - 6, y - 8, x - 6, y, 'ocra', 1.6), R(x + 6, y - 8, x + 6, y, 'ocra', 1.6),
    R(x + 7, y - 13, x + 11, y - 19, 'ocra', 2), { t: 'cerchio', c: P(x + 12, y - 20), r: 3, riempi: 'ocra' },
  ];
}
// Un bosco visto dall'alto: una macchia verde con le chiome.
function boscoDallAlto(x0: number, y0: number, w: number, h: number): Prim[] {
  const out: Prim[] = [{ t: 'path', d: `M ${x0} ${y0 + h / 2} Q ${x0} ${y0} ${x0 + w / 2} ${y0} Q ${x0 + w} ${y0} ${x0 + w} ${y0 + h / 2} Q ${x0 + w} ${y0 + h} ${x0 + w / 2} ${y0 + h} Q ${x0} ${y0 + h} ${x0} ${y0 + h / 2} Z`, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2 }];
  for (const [fx, fy] of [[0.25, 0.35], [0.5, 0.28], [0.75, 0.4], [0.35, 0.68], [0.62, 0.7]]) out.push({ t: 'cerchio', c: P(decimo(x0 + w * fx), decimo(y0 + h * fy)), r: 5, riempi: 'verde' });
  return out;
}
{
  const p: Prim[] = [];
  p.push(R(190, 8, 190, 182));
  for (const x0 of [8, 198]) {
    p.push(...boscoDallAlto(x0 + 20, 26, 134, 46), ...boscoDallAlto(x0 + 20, 128, 134, 46));
    p.push(box(x0, 84, x0 + 174, 112, 'grigio'), R(x0 + 4, 98, x0 + 170, 98, 'sfondo', 1.4, true));
  }
  // Isolati: il capriolo non può passare.
  p.push(...capriolo(80, 82), ...croce(P(97, 98), 8));
  p.push(S(95, 14, 'sci.isolati', { tinta: 'rosso', corpo: 9 }));
  // Collegati: un ponte verde sopra l'autostrada, il corridoio ecologico.
  p.push(box(262, 72, 306, 124, 'verde', 'verde', 1));
  for (const y of [80, 92, 104, 116]) for (const x of [266, 302]) p.push({ t: 'cerchio', c: P(x, y), r: 3, riempi: 'pienoVerde' });
  p.push(...capriolo(278, 106), spunta(P(326, 98), 8));
  p.push(S(285, 14, 'sci.collegati', { tinta: 'verde', corpo: 9 }));
  p.push(N(95, 190, 'sci.autostrada'), N(285, 190, 'sci.corridoio', { tinta: 'verde' }));
  p.push(N(190, 210, 'sci.piuMinacciati'), N(190, 222, 'sci.zoneUmide'));
  p.push(S(190, 240, 'sci.habitatCollegati', { tinta: 'verde', corpo: 9 }));
  registra('sci-biodiversita-svizzera', fig(380, 250, p, 'sci.biodiversitaSvizzeraDid'));
}

// ---------------------------------------------------------------------------
// 15. Specie invasive ed equilibri
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  const I = DATI.invasive;
  const libera = crescitaLibera(I.iniziale, I.anni, I.tasso);
  const frenata = crescitaFrenata(I.iniziale, I.anni, I.tasso, I.tetto);
  const X = (anno: number) => 44 + anno * 34;
  const Y = (n: number) => decimo(206 - n * 0.24);
  p.push(S(190, 14, 'sci.stessaCrescita', { corpo: 9 }));
  // Gli assi.
  p.push(R(X(0), 206, X(I.anni) + 10, 206, 'base', 1.4), R(X(0), 206, X(0), 40, 'base', 1.4));
  for (let a = 0; a <= I.anni; a++) p.push(R(X(a), 206, X(a), 210, 'base', 1), L(X(a), 218, String(a)));
  for (const n of [0, 200, 400, 600]) p.push(R(X(0) - 4, Y(n), X(0), Y(n), 'base', 1), L(X(0) - 7, Y(n), String(n), { ancora: 'fine' }));
  p.push(N(X(I.anni) + 6, 230, 'sci.anni', { ancora: 'fine' }), N(X(0) - 4, 30, 'sci.individui', { ancora: 'inizio' }));
  // Le due popolazioni, anno per anno.
  const linea = (valori: number[], tinta: Tinta): Prim[] => [
    { t: 'poly', punti: valori.map((v, a) => P(X(a), Y(v))), bordo: tinta, spessore: 2.2, chiusa: false },
    ...valori.map((v, a): Prim => ({ t: 'cerchio', c: P(X(a), Y(v)), r: 2.6, riempi: tinta })),
  ];
  p.push(...linea(frenata, 'verde'), ...linea(libera, 'rosso'));
  // La legenda a destra.
  p.push(R(262, 58, 280, 58, 'rosso', 2.2), S(286, 58, 'sci.senzaNemici', { ancora: 'inizio', corpo: 9, tinta: 'rosso' }), N(286, 70, 'sci.senzaFreni', { ancora: 'inizio' }));
  p.push(R(262, 102, 280, 102, 'verde', 2.2), S(286, 102, 'sci.conNemici', { ancora: 'inizio', corpo: 9, tinta: 'verde' }), N(286, 114, 'sci.equilibrio', { ancora: 'inizio' }));
  p.push(N(262, 146, 'sci.raddoppia', { ancora: 'inizio', tinta: 'rosso' }));
  p.push(N(190, 240, 'sci.esempiSvizzera1'), N(190, 252, 'sci.esempiSvizzera2'));
  registra('sci-specie-invasive', fig(380, 260, p, 'sci.invasiveDid'));
}

// ---------------------------------------------------------------------------
// 16. Come funziona l'effetto serra
// ---------------------------------------------------------------------------

// Un numero dentro un cerchietto: il passo della lezione.
function passo(c: Punto, n: number, tinta: Tinta): Prim[] {
  return [{ t: 'cerchio', c, r: 7.5, riempi: 'sfondo', bordo: tinta, spessore: 1.6 }, { t: 'testo', p: c, testo: String(n), corpo: 9, peso: 'forte', tinta, ancora: 'mezzo' }];
}
// Una molecola di CO₂ in miniatura: carbonio al centro, due ossigeni.
function co2(c: Punto): Prim[] {
  return [
    { t: 'cerchio', c: P(c.x - 5, c.y), r: 2.6, riempi: 'rosso' },
    { t: 'cerchio', c: P(c.x + 5, c.y), r: 2.6, riempi: 'rosso' },
    { t: 'cerchio', c, r: 3, riempi: 'grigio' },
  ];
}
{
  const p: Prim[] = [];
  // Il cielo con il Sole, la fascia dei gas serra, il suolo.
  p.push(...sole(P(28, 28), 12));
  p.push(box(6, 70, 250, 120, 'pieno'));
  for (const c of [[34, 110], [104, 112], [204, 108]]) p.push(...co2(P(c[0], c[1])));
  p.push(S(130, 84, 'sci.gasSerra', { corpo: 9, tinta: 'blu' }), N(130, 96, 'sci.gasSerraSotto'));
  p.push(box(6, 214, 250, 236, 'pienoVerde', 'verde', 1));
  // 1. La luce attraversa l'aria e scalda il suolo.
  p.push(F(40, 44, 60, 210, 'giallo', 2.6), F(56, 42, 90, 210, 'giallo', 2.6));
  p.push(...passo(P(22, 130), 1, 'giallo'));
  // 2. Il suolo emette infrarosso: una parte esce, una parte resta nei gas.
  p.push(...frecciaOndulata(P(150, 210), P(150, 112), { tinta: 'rosso', ampiezza: 3 }));
  p.push(...frecciaOndulata(P(226, 210), P(240, 14), { tinta: 'rosso', ampiezza: 3 }));
  p.push(...passo(P(134, 176), 2, 'rosso'), N(216, 46, 'sci.unaParteEsce', { ancora: 'fine', tinta: 'rosso' }));
  // 3. I gas lo riemettono in tutte le direzioni, anche verso il basso.
  p.push(...frecciaOndulata(P(174, 112), P(186, 208), { tinta: 'arancio', ampiezza: 3 }));
  p.push(...passo(P(204, 166), 3, 'arancio'));
  // A destra: la temperatura media senza e con l'effetto serra naturale.
  p.push(R(256, 8, 256, 236));
  const Sr = DATI.serra;
  p.push(S(318, 14, 'sci.temperaturaMedia', { corpo: 9 }), N(318, 27, 'sci.effettoSerraParola'));
  p.push(S(284, 42, 'sci.senzaSerra', { corpo: 9, tinta: 'blu' }), S(352, 42, 'sci.conSerra', { corpo: 9, tinta: 'rosso' }));
  p.push(...termometro(284, 56, 176, Sr.senza, -30, 30), ...termometro(352, 56, 176, Sr.con, -30, 30));
  const y0 = decimo(176 + ((0 + 30) / 60) * (56 - 176));
  p.push(R(266, y0, 372, y0, 'tenue', 1, true), L(318, y0 - 6, '0 °C'));
  p.push(L(284, 212, `−${-Sr.senza} °C`, { corpo: 10, peso: 'forte', tinta: 'blu' }), L(352, 212, `+${Sr.con} °C`, { corpo: 10, peso: 'forte', tinta: 'rosso' }));
  // La legenda dei tre passi, e la frase che evita l'errore più comune.
  const tinte: Tinta[] = ['giallo', 'rosso', 'arancio'];
  ['sci.passo1', 'sci.passo2', 'sci.passo3'].forEach((k, n) => {
    const y = 252 + n * 15;
    p.push(...passo(P(16, y), n + 1, tinte[n]), N(28, y, k, { ancora: 'inizio' }));
  });
  p.push(S(190, 304, 'sci.effettoNaturale1', { corpo: 9, tinta: 'verde' }), S(190, 317, 'sci.effettoNaturale2', { corpo: 9, tinta: 'rosso' }));
  registra('sci-effetto-serra', fig(380, 326, p, 'sci.effettoSerraDid'));
}

// ---------------------------------------------------------------------------
// 17. Riscaldamento globale e attività umane
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // La catena: combustibili fossili → si bruciano → CO₂ nell'aria → più calore trattenuto.
  p.push(poly([[16, 52], [22, 40], [34, 36], [42, 44], [40, 54]], 'grigio', 'base', 1.2), goccia(P(56, 50), 7, 'grigio'));
  p.push(...fiamma(140, 56, 28));
  p.push(...co2(P(236, 42)), ...co2(P(226, 54)), ...co2(P(246, 54)));
  p.push(...termometro(332, 22, 48, 24, -10, 30));
  p.push(F(76, 44, 118, 44), F(162, 44, 206, 44), F(266, 44, 310, 44));
  p.push(N(42, 74, 'sci.fossili1'), N(42, 86, 'sci.fossili2'), N(140, 74, 'sci.siBruciano'), N(236, 74, 'sci.co2Aria'), N(332, 80, 'sci.piuCalore1'), N(332, 92, 'sci.piuCalore2'));
  // La CO₂ misurata dal 1960: sale, e parte già sopra il livello di prima dell'industria.
  const X = (anno: number) => decimo(58 + (anno - 1960) * 4.6);
  const Y = (ppm: number) => decimo(256 - ppm * 0.3);
  p.push(S(190, 112, 'sci.co2Misurata', { corpo: 9 }));
  p.push(R(X(1960) - 6, Y(0), X(2025) + 8, Y(0), 'base', 1.4), R(X(1960) - 6, Y(0), X(1960) - 6, Y(450), 'base', 1.4));
  for (const v of [0, 100, 200, 300, 400]) p.push(R(X(1960) - 10, Y(v), X(1960) - 6, Y(v), 'base', 1), L(X(1960) - 12, Y(v), String(v), { ancora: 'fine' }));
  for (const a of [1960, 1980, 2000, 2020]) p.push(R(X(a), Y(0), X(a), Y(0) + 4, 'base', 1), L(X(a), Y(0) + 12, String(a)));
  p.push(L(X(1960) - 12, Y(450) - 4, 'ppm', { ancora: 'fine' }));
  const pre = DATI.co2Preindustriale;
  p.push(R(X(1960) - 6, Y(pre), X(2025) + 8, Y(pre), 'grigio', 1.4, true), N(X(2025) + 8, Y(pre) + 9, 'sci.primaIndustria', { ancora: 'fine', tinta: 'grigio' }));
  const punti = DATI.co2.map(([a, v]) => P(X(a), Y(v)));
  p.push({ t: 'poly', punti, bordo: 'rosso', spessore: 2.4, chiusa: false });
  for (const q of punti) p.push({ t: 'cerchio', c: q, r: 2.6, riempi: 'rosso' });
  const [aPrimo, vPrimo] = DATI.co2[0];
  const [aUltimo, vUltimo] = DATI.co2[DATI.co2.length - 1];
  p.push(L(X(aPrimo) + 4, Y(vPrimo) - 9, String(vPrimo), { corpo: 9, peso: 'forte', tinta: 'rosso', ancora: 'inizio' }), L(X(aUltimo), Y(vUltimo) - 9, String(vUltimo), { corpo: 9, peso: 'forte', tinta: 'rosso' }));
  p.push(N(190, 284, 'sci.fonteNoaa', { tinta: 'tenue' }));
  registra('sci-clima-cause', fig(380, 292, p, 'sci.climaCauseDid'));
}

// ---------------------------------------------------------------------------
// 18. Le emissioni di CO2 e le generazioni future
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // La vasca: il rubinetto sono le emissioni, lo scarico è la natura che ne
  // toglie solo una parte, il livello è la CO₂ nell'aria.
  p.push(R(10, 30, 70, 30, 'grigio', 5), R(70, 30, 70, 44, 'grigio', 5));
  p.push(box(66, 46, 74, 110, 'celeste'));
  p.push({ t: 'path', d: 'M 41 110 L 41 170 Q 41 185 56 185 L 224 185 Q 239 185 239 170 L 239 110 Z', riempi: 'pieno' });
  p.push(R(41, 150, 239, 150, 'grigio', 1.4, true), N(150, 160, 'sci.primaIndustria2', { tinta: 'grigio' }));
  p.push(R(41, 110, 239, 110, 'blu', 2), N(150, 100, 'sci.oggi', { tinta: 'blu' }));
  p.push(F(200, 146, 200, 116, 'blu', 1.6));
  p.push({ t: 'path', d: 'M 40 70 L 40 170 Q 40 186 56 186 L 224 186 Q 240 186 240 170 L 240 70', bordo: 'base', spessore: 2.4 });
  p.push(R(212, 187, 212, 200, 'base', 2.4), goccia(P(212, 210), 2.6));
  p.push(S(250, 34, 'sci.rubinetto', { ancora: 'inizio', corpo: 9 }), N(250, 46, 'sci.rubinettoSotto', { ancora: 'inizio' }));
  p.push(S(250, 104, 'sci.livello', { ancora: 'inizio', corpo: 9, tinta: 'blu' }), N(250, 116, 'sci.livelloSotto', { ancora: 'inizio' }));
  p.push(S(224, 206, 'sci.scarico', { ancora: 'inizio', corpo: 9 }), N(224, 218, 'sci.scaricoSotto', { ancora: 'inizio' }));
  p.push(S(190, 240, 'sci.entraEsce', { corpo: 9 }), N(190, 254, 'sci.restaSecoli'));
  registra('sci-clima-co2-futuro', fig(380, 262, p, 'sci.co2FuturoDid'));
}

// ---------------------------------------------------------------------------
// 19. Alimentazione equilibrata
// ---------------------------------------------------------------------------

// Un cucchiaino di zucchero: la coppa con il mucchietto e il manico.
function cucchiaino(x: number, y: number): Prim[] {
  return [
    R(x, y + 5, x, y + 22, 'grigio', 2),
    { t: 'ellisse', c: P(x, y), rx: 7, ry: 5, riempi: 'sfondo', bordo: 'grigio', spessore: 1.4 },
    { t: 'path', d: `M ${x - 5} ${y} Q ${x} ${y - 6} ${x + 5} ${y} Z`, riempi: 'tenue' },
  ];
}
{
  const p: Prim[] = [];
  p.push(R(200, 8, 200, 206));
  // A che cosa servono i nutrienti.
  p.push(S(100, 14, 'sci.nutrienti'));
  p.push({ t: 'ellisse', c: P(24, 40), rx: 14, ry: 8, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 });
  for (const x of [18, 24, 30]) p.push(R(x - 2, 36, x + 2, 42, 'ocra', 1.2));
  p.push({ t: 'ellisse', c: P(24, 82), rx: 8, ry: 11, riempi: 'sfondo', bordo: 'base', spessore: 1.4 });
  p.push(goccia(P(24, 128), 7, 'giallo'));
  p.push({ t: 'cerchio', c: P(24, 164), r: 9, riempi: 'rosso' }, R(24, 155, 26, 149, 'ocra', 1.6), { t: 'ellisse', c: P(30, 151), rx: 4, ry: 2, riempi: 'verde' });
  const voci: [string, string, Tinta][] = [['sci.carboidrati', 'sci.energia', 'ocra'], ['sci.proteine', 'sci.costruire', 'rosso'], ['sci.grassi', 'sci.riserva', 'giallo'], ['sci.vitamine', 'sci.regolare', 'verde']];
  voci.forEach(([nome, ruolo, t], i) => {
    const y = 36 + i * 42;
    p.push(S(46, y, nome, { ancora: 'inizio', corpo: 9, tinta: t }), N(46, y + 12, ruolo, { ancora: 'inizio' }));
  });
  p.push(N(100, 192, 'sci.cinquePorzioni1'), N(100, 204, 'sci.cinquePorzioni2'));
  // La bibita da mezzo litro: dieci cucchiaini di zucchero.
  const B = DATI.bibita;
  p.push(S(290, 14, 'sci.bibita'));
  p.push(box(228, 36, 240, 42, 'rosso'), box(230, 42, 238, 58, 'pienoRosso', 'base', 1), box(222, 58, 246, 136, 'pienoRosso', 'base', 1.2));
  p.push(L(234, 148, `${B.ml} ml`, { corpo: 9, peso: 'forte' }));
  p.push(L(262, 96, '≈', { corpo: 16, peso: 'forte' }));
  const n = B.zucchero / B.cucchiaino;
  for (let i = 0; i < n; i++) p.push(...cucchiaino(284 + (i % 5) * 18, 64 + Math.floor(i / 5) * 40));
  p.push(S(320, 142, 'sci.zucchero50', { corpo: 9 }), N(320, 154, 'sci.cucchiaini10'));
  p.push(N(290, 180, 'sci.frutta1'), N(290, 192, 'sci.frutta2'));
  p.push(S(190, 224, 'sci.settimana', { corpo: 9, tinta: 'verde' }));
  registra('sci-alimentazione', fig(380, 234, p, 'sci.alimentazioneDid'));
}

// ---------------------------------------------------------------------------
// 20. Sonno e movimento
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  // Il quadrante di 24 ore: la notte di sonno e l'ora di movimento.
  const c = P(100, 118);
  const r = 74;
  p.push({ t: 'cerchio', c, r, bordo: 'base', spessore: 1.4 });
  for (let h = 0; h < 24; h++) {
    const lungo = h % 6 === 0;
    const a = suQuadrante24(c, r, h);
    const b = suQuadrante24(c, r - (lungo ? 9 : 5), h);
    p.push(R(a.x, a.y, b.x, b.y, 'base', lungo ? 1.6 : 1));
  }
  for (const h of [0, 6, 12, 18]) {
    const q = suQuadrante24(c, r - 20, h);
    p.push(L(q.x, q.y, String(h), { corpo: 9, peso: 'forte' }));
  }
  const Sn = DATI.sonno;
  const Mv = DATI.movimento;
  p.push({ t: 'path', d: arcoOre(c, r - 32, Sn.da, Sn.a), bordo: 'viola', spessore: 9 });
  p.push({ t: 'path', d: arcoOre(c, r - 32, Mv.da, Mv.a), bordo: 'verde', spessore: 9 });
  p.push(S(c.x, c.y, 'sci.ventiquattroOre', { corpo: 9 }));
  p.push(S(8, 16, 'sci.sonnoOre', { ancora: 'inizio', corpo: 9, tinta: 'viola' }));
  p.push(S(8, 212, 'sci.movimentoMinuti', { ancora: 'inizio', corpo: 9, tinta: 'verde' }));
  // Il circolo virtuoso: muoversi fa dormire meglio, dormire dà energia.
  p.push(R(200, 8, 200, 220));
  const passi: [string, Tinta, Tinta][] = [['sci.muoversi', 'pienoVerde', 'verde'], ['sci.dormireMeglio', 'pienoViola', 'viola'], ['sci.piuEnergia', 'pienoOcra', 'ocra']];
  passi.forEach(([k, riempi, bordo], i) => {
    const y = 30 + i * 46;
    p.push(box(212, y - 13, 354, y + 13, riempi, bordo, 1.4), S(283, y, k, { corpo: 9 }));
    if (i < 2) p.push(F(283, y + 15, 283, y + 31, 'base', 1.6));
  });
  p.push(R(354, 122, 370, 122, 'base', 1.6), R(370, 122, 370, 30, 'base', 1.6), F(370, 30, 356, 30, 'base', 1.6));
  p.push(N(283, 170, 'sci.schermi1'), N(283, 182, 'sci.schermi2'));
  p.push(S(190, 236, 'sci.memoria', { corpo: 9, tinta: 'viola' }));
  registra('sci-sonno-movimento', fig(380, 246, p, 'sci.sonnoDid'));
}

// ---------------------------------------------------------------------------
// 21. Sostanze e dipendenze
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  const E = DATI.eta;
  // La linea dell'età, dai 10 ai 30 anni.
  const X = (anni: number) => 30 + (anni - 10) * 16;
  p.push(box(X(10), 34, X(E.cervello), 52, 'pienoViola', 'viola', 1.2), N((X(10) + X(E.cervello)) / 2, 43, 'sci.cervelloMatura'));
  p.push(R(X(E.cervello), 30, X(E.cervello), 70, 'viola', 1.4, true));
  p.push(R(X(10), 70, X(30), 70, 'base', 1.6));
  for (let a = 10; a <= 30; a++) p.push(R(X(a), 70, X(a), a % 5 === 0 ? 76 : 73, 'base', 1));
  for (const a of [10, 15, 20, 25, 30]) p.push(L(X(a), 84, String(a)));
  p.push(N(X(30), 96, 'sci.eta', { ancora: 'fine' }));
  // I limiti di legge.
  p.push(F(X(E.birraVino), 106, X(E.birraVino), 72, 'ocra', 1.6), F(X(E.superalcolici), 106, X(E.superalcolici), 72, 'rosso', 1.6));
  p.push(S(X(E.birraVino) - 4, 112, 'sci.limite16', { ancora: 'fine', corpo: 8, tinta: 'ocra' }));
  p.push(S(X(E.superalcolici) + 4, 112, 'sci.limite18a', { ancora: 'inizio', corpo: 8, tinta: 'rosso' }), N(X(E.superalcolici) + 4, 124, 'sci.limite18b', { ancora: 'inizio' }));
  p.push(S(X(E.superalcolici) + 4, 140, 'sci.ticino', { ancora: 'inizio', corpo: 8, tinta: 'rosso' }));
  // Il segnale della dopamina: una sostanza lo accende molto più forte.
  p.push(S(190, 166, 'sci.dopamina', { corpo: 9 }));
  p.push(R(30, 236, 170, 236, 'base', 1.4));
  p.push(box(52, 214, 82, 236, 'pienoVerde', 'verde', 1.2), box(118, 180, 148, 236, 'pienoRosso', 'rosso', 1.2));
  p.push(N(67, 246, 'sci.naturale'), N(133, 246, 'sci.sostanza'));
  p.push(S(206, 192, 'sci.siAdatta1', { ancora: 'inizio', corpo: 8, tinta: 'rosso' }), N(206, 204, 'sci.siAdatta2', { ancora: 'inizio' }), N(206, 216, 'sci.siAdatta3', { ancora: 'inizio' }));
  registra('sci-dipendenze', fig(380, 256, p, 'sci.dipendenzeDid'));
}

// ---------------------------------------------------------------------------
// 22. Come lavora la scienza
// ---------------------------------------------------------------------------

// Un vaso con una pianta alta « alto », il vaso con la base in (x, y).
function pianta(x: number, y: number, alto: number): Prim[] {
  const out: Prim[] = [poly([[x - 14, y - 24], [x + 14, y - 24], [x + 10, y], [x - 10, y]], 'pienoOcra', 'ocra', 1.2)];
  const cima = y - 24 - alto;
  out.push(R(x, y - 24, x, cima, 'verde', 2));
  for (let k = 1; k <= 3; k++) {
    const yy = decimo(y - 24 - (alto * k) / 4);
    const l = decimo(4 + alto * 0.1);
    out.push({ t: 'ellisse', c: P(decimo(x - l), yy), rx: l, ry: 3, riempi: 'verde' }, { t: 'ellisse', c: P(decimo(x + l), decimo(yy - 4)), rx: l, ry: 3, riempi: 'verde' });
  }
  return out;
}
{
  const p: Prim[] = [];
  // I sette passi, dall'alto in basso; dalla conclusione si può tornare all'ipotesi.
  const chiavi = ['sci.osservazione', 'sci.domanda', 'sci.ipotesi', 'sci.esperimento', 'sci.dati', 'sci.conclusione', 'sci.pubblicazione'];
  chiavi.forEach((k, i) => {
    const y = 20 + i * 28;
    p.push(...passo(P(26, y), i + 1, 'blu'), S(40, y, k, { ancora: 'inizio', corpo: 9 }));
    if (i < chiavi.length - 1) p.push(F(26, y + 9, 26, y + 19, 'blu', 1.4));
  });
  const y3 = 20 + 2 * 28;
  const y6 = 20 + 5 * 28;
  p.push({ t: 'path', d: `M 17 ${y6} L 8 ${y6} L 8 ${y3}`, bordo: 'arancio', spessore: 1.4, tratteggio: true }, F(8, y3, 16, y3, 'arancio', 1.4));
  p.push(N(40, y6 + 12, 'sci.reggeCorretta', { ancora: 'inizio', tinta: 'arancio' }));
  // L'esperimento controllato dell'esempio svolto: cambia solo il fertilizzante.
  p.push(R(192, 8, 192, 218));
  p.push(S(288, 14, 'sci.esperimentoControllato'));
  p.push(N(288, 30, 'sci.ugualeTutti'), N(288, 42, 'sci.ugualeElenco'));
  p.push(...sole(P(288, 72), 9));
  p.push(...pianta(244, 170, 46), ...pianta(334, 170, 74));
  for (const [x, y] of [[326, 150], [334, 154], [342, 150], [330, 158], [338, 158]]) p.push({ t: 'cerchio', c: P(x, y), r: 1.6, riempi: 'blu' });
  p.push(S(244, 184, 'sci.controllo', { corpo: 9 }), N(244, 196, 'sci.senzaFertilizzante'));
  p.push(S(334, 184, 'sci.prova', { corpo: 9 }), N(334, 196, 'sci.conFertilizzante', { tinta: 'blu' }));
  p.push(S(288, 214, 'sci.unaVariabile', { corpo: 8, tinta: 'verde' }));
  p.push(S(190, 238, 'sci.requisiti', { corpo: 9 }));
  registra('sci-metodo-scientifico', fig(380, 248, p, 'sci.metodoDid'));
}

// ---------------------------------------------------------------------------
// 23. Modelli e realtà
// ---------------------------------------------------------------------------

{
  const p: Prim[] = [];
  const [a1, a2, a3] = DATI.atomi;
  p.push(S(190, 14, 'sci.modelliAtomo'));
  // Sfera piena.
  p.push({ t: 'cerchio', c: P(64, 56), r: 22, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  // Nucleo ed elettroni in orbita.
  for (const r of [14, 25]) p.push({ t: 'cerchio', c: P(190, 56), r, bordo: 'arancio', spessore: 1.2, tratteggio: true });
  p.push({ t: 'cerchio', c: P(190, 56), r: 5, riempi: 'rosso' });
  for (const [r, g] of [[14, 30], [14, 210], [25, 100], [25, 280]] as [number, number][]) {
    const a = (g * Math.PI) / 180;
    p.push({ t: 'cerchio', c: P(decimo(190 + r * Math.cos(a)), decimo(56 + r * Math.sin(a))), r: 3, riempi: 'arancio' });
  }
  // Nuvola di elettroni: più fitta vicino al nucleo.
  for (let i = 1; i <= 40; i++) {
    const r = 25 * Math.pow(i / 40, 0.8);
    const a = (i * 137.5 * Math.PI) / 180;
    p.push({ t: 'cerchio', c: P(decimo(316 + r * Math.cos(a)), decimo(56 + r * Math.sin(a))), r: 1.3, riempi: 'viola' });
  }
  p.push({ t: 'cerchio', c: P(316, 56), r: 4, riempi: 'rosso' });
  p.push(F(98, 56, 152, 56, 'base', 1.6), F(228, 56, 278, 56, 'base', 1.6));
  p.push(N(125, 46, 'sci.piuFatti'), N(253, 46, 'sci.piuFatti'));
  p.push(S(64, 96, 'sci.sferaPiena', { corpo: 9, tinta: 'blu' }), L(64, 108, `Dalton, ${a1}`));
  p.push(S(190, 96, 'sci.orbite', { corpo: 9, tinta: 'arancio' }), L(190, 108, `Bohr, ${a2}`));
  p.push(S(316, 96, 'sci.nuvolaElettroni', { corpo: 9, tinta: 'viola' }), N(316, 108, 'sci.dal1926'));
  // Una carta: semplifica per servire. E una previsione: vale entro un limite.
  p.push(R(6, 124, 374, 124));
  p.push(S(98, 140, 'sci.cartaSemplifica', { corpo: 9 }));
  p.push(box(16, 152, 86, 210, 'pienoVerde', 'verde', 1));
  for (const [x, y] of [[24, 160], [40, 172], [58, 158], [72, 176], [30, 196], [52, 190], [78, 200], [64, 166], [36, 184], [70, 190]]) p.push({ t: 'cerchio', c: P(x, y), r: 2.4, riempi: 'verde' });
  p.push({ t: 'path', d: 'M 16 182 Q 40 170 52 186 Q 64 200 86 192', bordo: 'celeste', spessore: 2 }, R(36, 152, 56, 210, 'grigio', 2.4));
  p.push(box(110, 152, 180, 210, 'sfondo', 'base', 1), { t: 'path', d: 'M 110 182 Q 134 170 146 186 Q 158 200 180 192', bordo: 'blu', spessore: 1.6 }, R(130, 152, 150, 210, 'rosso', 1.4));
  p.push(N(51, 222, 'sci.territorio'), N(145, 222, 'sci.carta'));
  p.push(N(98, 236, 'sci.unoAUno'));
  // La previsione del tempo: affidabile a 3 giorni, non a 20. La curva è un
  // andamento indicativo, senza numeri sull'asse: dice solo che l'affidabilità
  // cala con i giorni, come la lezione.
  p.push(R(196, 132, 196, 244));
  p.push(S(288, 140, 'sci.previsione', { corpo: 9 }));
  const gx = (g: number) => 214 + g * 7.5;
  const gy = (q: number) => decimo(214 - q * 56);
  const curva: Punto[] = [];
  for (let g = 0; g <= 20; g++) curva.push(P(gx(g), gy(Math.exp(-g / 6))));
  p.push(R(gx(0), 214, gx(20) + 6, 214, 'base', 1.4), R(gx(0), 214, gx(0), 152, 'base', 1.4));
  p.push({ t: 'poly', punti: curva, bordo: 'blu', spessore: 2, chiusa: false });
  for (const g of [0, 3, 7, 14, 20]) p.push(R(gx(g), 214, gx(g), 218, 'base', 1), L(gx(g), 226, String(g)));
  p.push(N(gx(20) + 6, 238, 'sci.giorni', { ancora: 'fine' }), N(gx(0) + 4, 152, 'sci.affidabilita', { ancora: 'inizio' }));
  p.push(spunta(P(gx(3) + 4, gy(Math.exp(-3 / 6)) - 12), 5), ...croce(P(gx(20), gy(Math.exp(-20 / 6)) - 12), 4));
  registra('sci-modelli', fig(380, 248, p, 'sci.modelliDid'));
}
