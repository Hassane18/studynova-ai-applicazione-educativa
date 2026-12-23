// Le figure dell'economia.
//
// Tre regole. Primo: ogni numero viene da DATI, cioè dalla lezione (o, per la
// cassa malati e l'IVA, da una fonte ufficiale scritta accanto), e passa per
// un conto di economia.ts: 900 franchi di ricavi sono lunghi quanto dice la
// scala, il punto di pareggio è dove le due rette si incontrano davvero, la
// curva dell'interesse composto è calcolata anno per anno. Secondo: ogni
// esempio è quello della sua lezione (lo zaino e l'autobus, il videogioco e
// il concerto, il caffè da 4 franchi, le 100 torte, il telefono a rate).
// Terzo: le parole sono quelle che la lezione usa in ciascuna lingua, e i
// numeri con la virgola o con il punto stanno nel dizionario, scritti come
// li scrive ogni lingua.
//
// Nessuna scritta sta sul bianco fisso (« chiaro »). Il punto di una scritta
// è il suo CENTRO: Figura.tsx mette la linea di base 0,35 · corpo più in basso.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { casetta, sole, albero } from './scienze';
import { croce, omino, spunta } from './storia';
import {
  autobus, banconota, bicchiere, capitaliComposti, capitaliSemplici, cartellino, cesto, controller, costoARate, costoMedio, costoTotale,
  equilibrio, fabbrica, fulmine, gelato, ingranaggio, interesseSemplice, letto, maglietta, negozio, netto, notaMusicale, offertaRidotta,
  orologio, palazzo, pallone, pane, pareggio, negozi, partecipazione, pesce, pilaMonete, pillola, prezzoAllaQuantita, profitto, quantitaAlPrezzo,
  sacco, salvadanaio, sasso, scala, scarpa, spiga, tazza, telefono, zaino, conAumento, bilancio, perAbitante, moneta, type Retta,
} from './economia';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave: string): Figura {
  return { w, h, prims, didascaliaChiave };
}
type OpScritta = { testo?: string; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora };
// Una parola del dizionario, con un eventuale testo davanti (« 50 » torte).
function S(x: number, y: number, chiave: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(x, y), chiave, testo: op.testo ?? '', corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
// Una nota: più piccola e non in grassetto.
const N = (x: number, y: number, chiave: string, op: OpScritta = {}): Prim => S(x, y, chiave, { corpo: 8, peso: 'normale', ...op });
// Un testo che non si traduce: numeri interi e simboli.
function L(x: number, y: number, testo: string, op: Omit<OpScritta, 'testo'> = {}): Prim {
  return { t: 'testo', p: P(x, y), testo, corpo: op.corpo ?? 8, peso: op.peso ?? 'normale', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
const F = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'base', spessore = 1.6): Prim => ({ t: 'freccia', da: P(x1, y1), a: P(x2, y2), tinta, spessore });
const R = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'tenue', spessore = 1, tratteggio = false): Prim => ({ t: 'linea', da: P(x1, y1), a: P(x2, y2), tinta, spessore, tratteggio });
function box(x0: number, y0: number, x1: number, y1: number, riempi: Tinta | undefined, bordo?: Tinta, spessore = 1.2, tratteggio = false): Prim {
  return { t: 'poly', punti: [P(decimo(x0), y0), P(decimo(x1), y0), P(decimo(x1), y1), P(decimo(x0), y1)], riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true, tratteggio };
}
// Un fiocco di neve: tre righe che si incrociano.
function fiocco(c: Punto, r: number): Prim[] {
  return [0, 60, 120].map((g) => {
    const a = (g * Math.PI) / 180;
    return R(decimo(c.x - r * Math.cos(a)), decimo(c.y - r * Math.sin(a)), decimo(c.x + r * Math.cos(a)), decimo(c.y + r * Math.sin(a)), 'celeste', 1.4);
  });
}
// Un cuore: salute e soddisfazione.
function cuore(c: Punto, r: number): Prim {
  const y = decimo(c.y - r * 0.25);
  return { t: 'path', d: `M ${c.x} ${decimo(c.y + r)} L ${decimo(c.x - r)} ${y} A ${decimo(r / 2)} ${decimo(r / 2)} 0 0 1 ${c.x} ${y} A ${decimo(r / 2)} ${decimo(r / 2)} 0 0 1 ${decimo(c.x + r)} ${y} Z`, riempi: 'rosa', bordo: 'rosa', spessore: 1 };
}
// Una nuvoletta del pensiero, con dentro il desiderio.
function pensiero(c: Punto, verso: -1 | 1): Prim[] {
  return [
    { t: 'cerchio', c: P(decimo(c.x + verso * 18), decimo(c.y + 16)), r: 2.2, bordo: 'tenue', spessore: 1 },
    { t: 'cerchio', c: P(decimo(c.x + verso * 13), decimo(c.y + 11)), r: 3, bordo: 'tenue', spessore: 1 },
    { t: 'ellisse', c, rx: 17, ry: 11, riempi: 'sfondo', bordo: 'tenue', spessore: 1 },
  ];
}

// I dati, presi dalle lezioni. Per la cassa malati e l'IVA le cifre ufficiali
// hanno la loro fonte accanto.
export const DATI = {
  // Lezione 2: l'esempio svolto della scelta.
  scelta: { franchi: 50 },
  // Lezione 5: la domanda e l'offerta come rette, in unità del disegno (la
  // lezione non dà cifre). Il prezzo troppo alto e quello troppo basso stanno
  // alla stessa distanza dall'equilibrio; il raccolto di patate è dimezzato,
  // cioè a ogni prezzo si offre la metà delle patate di prima.
  mercato: { domanda: { p0: 9, pendenza: -0.8 }, offerta: { p0: 1, pendenza: 0.8 }, alto: 7.4, basso: 2.6, raccolto: 0.5 },
  // Lezione 7.
  inflazione: { prezzo: 4, tasso: 0.05 },
  // Lezione 8. La lezione dice « euro » in tutte e quattro le lingue: la
  // figura scrive soltanto i numeri.
  profitto: [{ ricavi: 900, costi: 650 }, { ricavi: 300, costi: 380 }],
  // Lezione 9: 2000 franchi d'affitto al mese, 5 franchi di materiali per
  // torta, prezzo 25 franchi. I tre costi medi sono a 50, 100 e 200 torte.
  torte: { affitto: 2000, materiali: 5, prezzo: 25, medi: [50, 100, 200] },
  // Lezione 10.
  salario: { lordo: 5000, trattenute: 650 },
  // Lezione 12.
  risparmio: { reddito: 1000, spese: 800 },
  // Lezione 13.
  semplice: { capitale: 500, tasso: 0.04, anni: 2 },
  // Lezione 14.
  composto: { capitale: 1000, tasso: 0.05, anni: 30, primi: 3 },
  // Lezione 15.
  bilancio: { entrate: 2400, uscite: 2100 },
  // Lezione 16.
  rate: { contanti: 600, numero: 24, rata: 30 },
  // Lezione 17. IVA: aliquota normale 8,1% e ridotta 2,6%, in vigore dal
  // 1° gennaio 2024 (Amministrazione federale delle contribuzioni, AFC).
  // Cassa malati, adulti: franchigia ordinaria 300 franchi all'anno, poi
  // un'aliquota del 10% dei costi oltre la franchigia, al massimo 700 franchi
  // all'anno (Ufficio federale della sanità pubblica, UFSP). Le spese di 1300
  // franchi sono l'esempio della figura.
  iva: { normale: 0.081, ridotta: 0.026 },
  cassaMalati: { spese: 1300, franchigia: 300, quota: 0.1, tetto: 700 },
  // Lezione 18.
  pil: { pil: 60e9, abitanti: 3e6 },
};

// ---------------------------------------------------------------------------
// 1. Bisogni, beni e servizi
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Il bisogno in alto; sotto, il bene e il servizio che lo soddisfano.
  p.push(box(92, 4, 288, 26, 'pienoViola', 'viola', 1.2), S(190, 15, 'eco.bisognoScuola', { tinta: 'viola' }));
  p.push(F(150, 29, 116, 44, 'base', 1.4), F(230, 29, 264, 44, 'base', 1.4));
  p.push(...zaino(P(100, 70), 24));
  p.push(...autobus(248, 90, 64));
  p.push(S(100, 104, 'eco.beneZaino', { tinta: 'blu' }), N(100, 117, 'eco.beneSpiega'));
  p.push(S(280, 104, 'eco.servizioBus', { tinta: 'verde' }), N(280, 117, 'eco.servizioSpiega'));
  p.push(R(10, 132, 370, 132));
  // I bisogni primari e quelli secondari.
  p.push(S(100, 146, 'eco.primari', { tinta: 'rosso' }), N(100, 158, 'eco.primariSpiega'));
  p.push(S(290, 146, 'eco.secondari', { tinta: 'verde' }), N(290, 158, 'eco.secondariSpiega'));
  p.push(R(195, 140, 195, 214));
  p.push(...letto(26, 196, 42), ...bicchiere(100, 196, 26), ...casetta(160, 196, 26));
  p.push(N(47, 208, 'eco.dormire'), N(100, 208, 'eco.bere'), N(160, 208, 'eco.casa'));
  p.push(...pallone(P(256, 185), 10), ...notaMusicale(318, 196, 28));
  p.push(N(256, 208, 'eco.sport'), N(322, 208, 'eco.musica'));
  p.push(N(190, 228, 'eco.bisognoNota', { tinta: 'viola' }));
  registra('eco-bisogni-beni', fig(380, 236, p, 'eco.bisogniDid'));
}

// ---------------------------------------------------------------------------
// 2. Scarsità e costo opportunità
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // A sinistra la scarsità: una lista lunga di bisogni, poche monete.
  p.push(S(86, 14, 'eco.scarsita', { tinta: 'rosso' }));
  p.push(box(20, 28, 68, 104, 'pieno', 'base', 1.2));
  for (let i = 0; i < 7; i++) p.push(R(28, 38 + i * 9.5, 60, 38 + i * 9.5, 'tenue', 1.2));
  p.push(...pilaMonete(132, 104, 3, 24));
  p.push(N(44, 116, 'eco.bisogniParola'), N(44, 127, 'eco.bisogniQuanti'), N(132, 116, 'eco.risorseParola'), N(132, 127, 'eco.risorseQuante'));
  p.push(S(86, 144, 'eco.scegliere', { tinta: 'rosso', corpo: 9 }));
  p.push(R(176, 8, 176, 150));
  // A destra l'esempio svolto: 50 franchi e il sabato libero, due strade.
  p.push(S(278, 14, 'eco.hai50', { corpo: 9 }));
  p.push(F(266, 24, 238, 44, 'base', 1.4), F(290, 24, 318, 44, 'base', 1.4));
  p.push(...controller(P(228, 62), 40), spunta(P(260, 50), 6));
  p.push(...notaMusicale(318, 76, 26, 'grigio'), ...notaMusicale(338, 72, 22, 'grigio'));
  p.push(S(228, 90, 'eco.videogioco', { tinta: 'blu' }), N(228, 102, 'eco.loScegli'));
  p.push(S(328, 90, 'eco.concerto', { tinta: 'grigio' }), N(328, 102, 'eco.ciRinunci'));
  // Il conto del costo vero.
  p.push(R(10, 156, 370, 156));
  p.push(S(190, 170, 'eco.costoVero', { corpo: 9, tinta: 'viola' }));
  p.push(N(190, 184, 'eco.costoOpportunita'));
  p.push(N(190, 198, 'eco.stessoPrezzo'));
  registra('eco-scarsita-scelta', fig(380, 208, p, 'eco.scarsitaDid'));
}

// ---------------------------------------------------------------------------
// 3. Famiglie, imprese e Stato: il flusso circolare
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Lo Stato in alto, con i servizi per tutti.
  p.push(box(12, 6, 368, 52, 'pieno', 'base', 1.2));
  p.push(...palazzo(33, 46, 26));
  p.push(S(206, 20, 'eco.stato'), N(206, 38, 'eco.statoServizi'));
  // Famiglie a sinistra, imprese a destra.
  p.push(box(12, 142, 108, 226, 'pienoViola', 'viola', 1.2), box(272, 142, 368, 226, 'pienoOcra', 'ocra', 1.2));
  p.push(S(60, 154, 'eco.famiglie', { tinta: 'viola' }), S(320, 154, 'eco.imprese', { tinta: 'ocra' }));
  p.push(...casetta(44, 216, 30), ...omino(82, 218, 34, { riempi: 'pieno', bordo: 'viola' }));
  p.push(...fabbrica(320, 218, 58));
  // I quattro flussi fra famiglie e imprese: verde le cose, blu il denaro.
  const flusso = (y: number, versoDestra: boolean, tinta: Tinta, chiave: string): void => {
    p.push(versoDestra ? F(114, y, 266, y, tinta, 1.6) : F(266, y, 114, y, tinta, 1.6));
    p.push(N(190, y - 7, chiave, { tinta }));
  };
  flusso(162, true, 'verde', 'eco.lavoro');
  flusso(182, false, 'blu', 'eco.salari');
  flusso(202, false, 'verde', 'eco.beniServizi');
  flusso(222, true, 'blu', 'eco.spesa');
  // Lo Stato: imposte in su, servizi in giù, da entrambe le parti.
  p.push(F(40, 140, 40, 56, 'blu', 1.6), F(78, 56, 78, 140, 'verde', 1.6));
  p.push(N(35, 98, 'eco.imposte', { ancora: 'fine', tinta: 'blu' }), N(83, 98, 'eco.servizi', { ancora: 'inizio', tinta: 'verde' }));
  p.push(F(302, 56, 302, 140, 'verde', 1.6), F(340, 140, 340, 56, 'blu', 1.6));
  p.push(N(297, 98, 'eco.servizi', { ancora: 'fine', tinta: 'verde' }), N(345, 98, 'eco.imposte', { ancora: 'inizio', tinta: 'blu' }));
  // La legenda dei colori.
  p.push(R(76, 244, 96, 244, 'blu', 2), N(101, 244, 'eco.legDenaro', { ancora: 'inizio' }));
  p.push(R(184, 244, 204, 244, 'verde', 2), N(209, 244, 'eco.legBeni', { ancora: 'inizio' }));
  p.push(S(190, 262, 'eco.flussoCircolare', { corpo: 9 }));
  registra('eco-sistema-economico', fig(380, 272, p, 'eco.sistemaDid'));
}

// ---------------------------------------------------------------------------
// 4. Domanda e offerta: il gelato d'estate e d'inverno
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // L'estate: tanta gente in fila, pochi gelati.
  p.push(S(95, 12, 'eco.estate', { tinta: 'arancio' }));
  p.push(...sole(P(26, 30), 7));
  for (let i = 0; i < 5; i++) p.push(...omino(52 + i * 16, 74, 26, { riempi: 'pieno', bordo: 'blu' }));
  p.push(box(136, 52, 176, 74, 'pienoOcra', 'ocra', 1.2), ...gelato(148, 50, 22), ...gelato(164, 50, 22));
  p.push(N(95, 90, 'eco.tantiVogliono'), N(95, 102, 'eco.domandaSupera'));
  p.push(...cartellino(50, 116, 44, 20), L(76, 126, 'CHF', { peso: 'forte', tinta: 'ocra' }), F(112, 138, 112, 114, 'rosso', 2));
  p.push(S(95, 154, 'eco.prezzoSale', { tinta: 'rosso' }));
  p.push(R(190, 8, 190, 162));
  // L'inverno: una persona sola, tanti gelati invenduti.
  p.push(S(285, 12, 'eco.inverno', { tinta: 'blu' }));
  p.push(...fiocco(P(216, 30), 7));
  p.push(...omino(232, 74, 26, { riempi: 'pieno', bordo: 'blu' }));
  p.push(box(258, 52, 366, 74, 'pienoOcra', 'ocra', 1.2));
  for (let i = 0; i < 6; i++) p.push(...gelato(270 + i * 17, 50, 22));
  p.push(N(285, 90, 'eco.invenduti'), N(285, 102, 'eco.offertaSupera'));
  p.push(...cartellino(240, 116, 44, 20), L(266, 126, 'CHF', { peso: 'forte', tinta: 'ocra' }), F(302, 114, 302, 138, 'verde', 2));
  p.push(S(285, 154, 'eco.prezzoScende', { tinta: 'verde' }));
  p.push(N(190, 180, 'eco.tendenza', { tinta: 'viola' }));
  registra('eco-domanda-offerta', fig(380, 190, p, 'eco.domandaDid'));
}

// ---------------------------------------------------------------------------
// 5. Il prezzo di equilibrio
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const M = DATI.mercato;
  const Y = scala(0, 10, 196, 46);
  // Gli assi di un grafico prezzo-quantità, con l'origine in (x0, 196).
  const assi = (x0: number): ((q: number) => number) => {
    p.push(F(x0, 196, x0, 36, 'base', 1.4), F(x0, 196, x0 + 152, 196, 'base', 1.4));
    p.push(N(x0 + 4, 28, 'eco.prezzo', { ancora: 'inizio' }), N(x0 + 152, 206, 'eco.quantita', { ancora: 'fine' }));
    return scala(0, 10, x0, x0 + 140);
  };
  const retta = (X: (q: number) => number, r: Retta, q0: number, q1: number, tinta: Tinta, tratteggio = false): void => {
    p.push(R(X(q0), Y(prezzoAllaQuantita(r, q0)), X(q1), Y(prezzoAllaQuantita(r, q1)), tinta, 2, tratteggio));
  };
  // A sinistra: un prezzo troppo alto lascia un'eccedenza, uno troppo basso
  // una penuria; il mercato spinge verso l'equilibrio.
  p.push(S(96, 12, 'eco.versoEquilibrio', { corpo: 9 }));
  const X1 = assi(26);
  const E = equilibrio(M.domanda, M.offerta);
  retta(X1, M.domanda, 0, 10, 'blu');
  retta(X1, M.offerta, 0, 10, 'arancio');
  p.push(R(26, Y(E.p), X1(E.q), Y(E.p), 'verde', 1, true), R(X1(E.q), Y(E.p), X1(E.q), 196, 'verde', 1, true));
  p.push({ t: 'cerchio', c: P(X1(E.q), Y(E.p)), r: 3.5, riempi: 'verde', bordo: 'verde', spessore: 1 });
  p.push(N(X1(E.q) + 14, Y(E.p), 'eco.equilibrio', { ancora: 'inizio', tinta: 'verde' }));
  for (const [prezzo, tinta, chiave, sotto] of [[M.alto, 'viola', 'eco.eccedenza', -8], [M.basso, 'rosso', 'eco.penuria', 8]] as const) {
    const qa = Math.min(quantitaAlPrezzo(M.domanda, prezzo), quantitaAlPrezzo(M.offerta, prezzo));
    const qb = Math.max(quantitaAlPrezzo(M.domanda, prezzo), quantitaAlPrezzo(M.offerta, prezzo));
    p.push(R(26, Y(prezzo), X1(qa), Y(prezzo), 'tenue', 1, true), R(X1(qa), Y(prezzo), X1(qb), Y(prezzo), tinta, 3));
    // « penuria » sta sotto il prezzo basso, dove scende la guida tratteggiata
    // dell'equilibrio: la scritta va a destra della guida, non sopra.
    p.push(N(sotto > 0 ? (X1(E.q) + X1(qb)) / 2 + 2 : (X1(qa) + X1(qb)) / 2, Y(prezzo) + sotto, chiave, { tinta }));
    // La freccia accanto all'asse: il prezzo torna verso l'equilibrio.
    const verso = prezzo > E.p ? 1 : -1;
    p.push(F(34, Y(prezzo) + verso * 5, 34, Y(E.p) - verso * 5, tinta, 1.4));
  }
  p.push(N(X1(9.6), Y(prezzoAllaQuantita(M.domanda, 9.6)) + 11, 'eco.domanda', { ancora: 'fine', tinta: 'blu' }));
  p.push(N(X1(9.8), Y(prezzoAllaQuantita(M.offerta, 9.8)) - 9, 'eco.offerta', { ancora: 'fine', tinta: 'arancio' }));
  p.push(N(96, 216, 'eco.eccedenzaGiu', { tinta: 'viola' }), N(96, 228, 'eco.penuriaSu', { tinta: 'rosso' }));
  // A destra: il raccolto di patate è dimezzato, l'offerta si sposta e il
  // prezzo di equilibrio sale.
  p.push(S(286, 12, 'eco.patate', { corpo: 9 }));
  const X2 = assi(216);
  const O2 = offertaRidotta(M.offerta, M.raccolto);
  const E2 = equilibrio(M.domanda, O2);
  retta(X2, M.domanda, 0, 10, 'blu');
  retta(X2, M.offerta, 0, 10, 'arancio', true);
  retta(X2, O2, 0, (9 - O2.p0) / O2.pendenza, 'arancio');
  p.push(R(216, Y(E.p), X2(E.q), Y(E.p), 'tenue', 1, true));
  p.push(R(216, Y(E2.p), X2(E2.q), Y(E2.p), 'verde', 1, true), R(X2(E2.q), Y(E2.p), X2(E2.q), 196, 'verde', 1, true));
  p.push({ t: 'cerchio', c: P(X2(E.q), Y(E.p)), r: 3, riempi: 'sfondo', bordo: 'verde', spessore: 1.2 });
  p.push({ t: 'cerchio', c: P(X2(E2.q), Y(E2.p)), r: 3.5, riempi: 'verde', bordo: 'verde', spessore: 1 });
  p.push(F(222, Y(E.p) - 3, 222, Y(E2.p) + 4, 'rosso', 1.4));
  p.push(N(X2(9.8) - 2, Y(prezzoAllaQuantita(M.offerta, 9.8)) - 9, 'eco.prima', { ancora: 'fine', tinta: 'arancio' }));
  p.push(N(X2((9 - O2.p0) / O2.pendenza) - 4, Y(9) - 9, 'eco.dopo', { ancora: 'fine', tinta: 'arancio' }));
  p.push(N(X2(9.6), Y(prezzoAllaQuantita(M.domanda, 9.6)) + 11, 'eco.domanda', { ancora: 'fine', tinta: 'blu' }));
  p.push(N(286, 216, 'eco.menoPatate', { tinta: 'rosso' }), N(286, 228, 'eco.domandaUguale'));
  registra('eco-prezzo-equilibrio', fig(380, 236, p, 'eco.equilibrioDid'));
}

// ---------------------------------------------------------------------------
// 6. Concorrenza, oligopolio e monopolio
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(64, 12, 'eco.concorrenza', { tinta: 'verde' }), S(190, 12, 'eco.oligopolio', { tinta: 'ocra' }), S(316, 12, 'eco.monopolio', { tinta: 'rosso' }));
  p.push(R(127, 6, 127, 170), R(253, 6, 253, 170));
  // Sei negozi piccoli, tre grandi, uno solo.
  p.push(...negozi(Array.from({ length: 6 }, (_, i) => P(30 + (i % 3) * 34, 48 + Math.floor(i / 3) * 28)), 24, 'verde'));
  p.push(...negozi([0, 1, 2].map((i) => P(152 + i * 38, 72)), 30, 'ocra'));
  p.push(...negozio(316, 76, 46, 'rosso'));
  // Il cliente: tante strade, poche, una sola.
  const cliente = (x: number): Prim[] => omino(x, 124, 22, { riempi: 'pieno', bordo: 'blu' });
  p.push(...cliente(64), F(58, 100, 34, 84, 'blu', 1.2), F(64, 99, 64, 84, 'blu', 1.2), F(70, 100, 94, 84, 'blu', 1.2));
  p.push(...cliente(190), F(184, 100, 158, 80, 'blu', 1.2), F(190, 99, 190, 80, 'blu', 1.2), F(196, 100, 222, 80, 'blu', 1.2));
  p.push(...cliente(316), F(316, 99, 316, 84, 'blu', 1.2));
  p.push(N(64, 136, 'eco.molti'), N(190, 136, 'eco.pochi'), N(316, 136, 'eco.unoSolo'));
  p.push(S(64, 151, 'eco.prezziBassi', { tinta: 'verde', corpo: 9 }), S(190, 151, 'eco.cartelli', { tinta: 'rosso', corpo: 9 }), S(316, 151, 'eco.prezzoAlto', { tinta: 'rosso', corpo: 9 }));
  p.push(N(64, 164, 'eco.clienteSceglie'), N(190, 164, 'eco.accordiPrezzi'), N(316, 164, 'eco.nessunaAlternativa'));
  p.push(N(190, 186, 'eco.monopolioNaturale', { tinta: 'viola' }));
  registra('eco-concorrenza-monopolio', fig(380, 196, p, 'eco.concorrenzaDid'));
}

// ---------------------------------------------------------------------------
// 7. L'inflazione: il caffè da 4 franchi
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const I = DATI.inflazione;
  const dopo = conAumento(I.prezzo, I.tasso);
  if (dopo !== 4.2) throw new Error('il caffè della lezione costa 4,20 dopo il 5% di inflazione');
  p.push(S(190, 12, 'eco.stessoDenaro', { corpo: 9 }));
  // Il caffè prima e dopo.
  p.push(...tazza(52, 72, 28), N(52, 88, 'eco.quattroFranchi'));
  p.push(F(84, 60, 150, 60, 'rosso', 1.6), L(117, 51, `+ ${Math.round(I.tasso * 100)}%`, { peso: 'forte', tinta: 'rosso' }), N(117, 70, 'eco.piu020', { tinta: 'rosso' }));
  p.push(...tazza(186, 72, 28), N(186, 88, 'eco.quattroVenti', { tinta: 'rosso' }));
  p.push(R(244, 26, 244, 90));
  // Con gli stessi 4 franchi (quattro monete da un franco) il caffè non basta più.
  p.push(...pilaMonete(310, 72, I.prezzo, 22));
  p.push(N(310, 88, 'eco.inTasca'), N(310, 100, 'eco.mancano020', { tinta: 'rosso' }));
  // Il paniere: si misurano i prezzi di tutto un insieme fisso.
  p.push(R(10, 112, 370, 112));
  p.push(...cesto(54, 176, 60));
  p.push(S(222, 126, 'eco.paniere', { tinta: 'ocra', corpo: 9 }));
  p.push(...pane(P(148, 160), 26), ...casetta(214, 164, 24), ...autobus(262, 164, 48));
  p.push(N(148, 178, 'eco.cibo'), N(214, 178, 'eco.affitto'), N(286, 178, 'eco.trasporti'));
  p.push(N(190, 200, 'eco.prezziGenerale', { tinta: 'viola' }));
  registra('eco-inflazione', fig(380, 210, p, 'eco.inflazioneDid'));
}

// ---------------------------------------------------------------------------
// 8. Ricavi, costi e profitto
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const [a, b] = DATI.profitto;
  const X = scala(0, 900, 86, 356);
  p.push(S(190, 12, 'eco.limonata', { corpo: 9 }));
  // Una riga: la barra dei ricavi, quella dei costi, e la differenza.
  const caso = (y: number, c: { ricavi: number; costi: number }, chiaveConto: string): void => {
    const diff = profitto(c.ricavi, c.costi);
    const tinta: Tinta = diff >= 0 ? 'verde' : 'rosso';
    p.push(N(80, y + 8, 'eco.ricavi', { ancora: 'fine', tinta: 'blu' }), box(86, y, X(c.ricavi), y + 16, 'pieno', 'blu', 1.2));
    p.push(L(X(c.ricavi) - 4, y + 8, String(c.ricavi), { ancora: 'fine', peso: 'forte', tinta: 'blu' }));
    p.push(N(80, y + 28, 'eco.costi', { ancora: 'fine', tinta: 'arancio' }), box(86, y + 20, X(c.costi), y + 36, 'pienoOcra', 'arancio', 1.2));
    p.push(L(Math.min(X(c.costi), X(c.ricavi)) - 4, y + 28, String(c.costi), { ancora: 'fine', peso: 'forte', tinta: 'arancio' }));
    // La differenza, tratteggiata sulla riga dei costi: il profitto che avanza
    // o il pezzo di costi che i ricavi non coprono.
    const x0 = Math.min(X(c.costi), X(c.ricavi));
    const x1 = Math.max(X(c.costi), X(c.ricavi));
    p.push(box(x0, y + 20, x1, y + 36, diff >= 0 ? 'pienoVerde' : 'pienoRosso', tinta, 1.2, true));
    p.push(L((x0 + x1) / 2, y + 28, diff >= 0 ? String(diff) : `−${-diff}`, { peso: 'forte', tinta }));
    p.push(N(190, y + 48, chiaveConto, { tinta }));
  };
  caso(26, a, 'eco.profittoConto');
  caso(96, b, 'eco.perditaConto');
  p.push(S(190, 172, 'eco.formulaProfitto', { tinta: 'verde', corpo: 9 }));
  registra('eco-profitto', fig(380, 182, p, 'eco.profittoDid'));
}

// ---------------------------------------------------------------------------
// 9. Costi fissi e variabili: il punto di pareggio delle torte
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const T = DATI.torte;
  const q0 = pareggio(T.affitto, T.materiali, T.prezzo);
  const qMax = 150;
  const X = scala(0, qMax, 52, 322);
  const Y = scala(0, 4000, 212, 32);
  const ct = (q: number): number => costoTotale(T.affitto, T.materiali, q);
  const ricavo = (q: number): number => T.prezzo * q;
  // Le zone: perdita prima del pareggio, guadagno dopo.
  p.push({ t: 'poly', punti: [P(X(0), Y(ct(0))), P(X(q0), Y(ct(q0))), P(X(0), Y(ricavo(0)))], riempi: 'pienoRosso', chiusa: true });
  p.push({ t: 'poly', punti: [P(X(q0), Y(ct(q0))), P(X(qMax), Y(ricavo(qMax))), P(X(qMax), Y(ct(qMax)))], riempi: 'pienoVerde', chiusa: true });
  // Gli assi, con le tacche.
  p.push(F(52, 212, 52, 24, 'base', 1.4), F(52, 212, 336, 212, 'base', 1.4));
  for (const q of [0, 50, 100, 150]) p.push(R(X(q), 212, X(q), 216, 'base', 1), L(X(q), 223, String(q), { tinta: 'tenue' }));
  for (const v of [1000, 2000, 3000, 4000]) p.push(R(48, Y(v), 52, Y(v), 'base', 1), L(45, Y(v), String(v), { ancora: 'fine', tinta: 'tenue' }));
  p.push(N(56, 18, 'eco.franchi', { ancora: 'inizio' }), N(336, 234, 'eco.torteMese', { ancora: 'fine' }));
  // Le tre linee.
  p.push(R(X(0), Y(T.affitto), X(qMax), Y(T.affitto), 'tenue', 1.4, true));
  p.push(R(X(0), Y(ct(0)), X(qMax), Y(ct(qMax)), 'arancio', 2));
  p.push(R(X(0), Y(0), X(qMax), Y(ricavo(qMax)), 'blu', 2));
  p.push(N(X(qMax) + 4, Y(ricavo(qMax)), 'eco.ricavi', { ancora: 'inizio', tinta: 'blu' }));
  p.push(N(X(qMax) + 4, Y(ct(qMax)), 'eco.costoTotale', { ancora: 'inizio', tinta: 'arancio' }));
  p.push(N(60, Y(T.affitto) + 9, 'eco.costiFissi', { ancora: 'inizio', testo: '', tinta: 'base' }));
  // Il pareggio: dove i ricavi raggiungono il costo totale.
  p.push(R(X(q0), Y(ct(q0)), X(q0), 212, 'viola', 1, true));
  p.push({ t: 'cerchio', c: P(X(q0), Y(ct(q0))), r: 3.5, riempi: 'viola', bordo: 'viola', spessore: 1 });
  p.push(N(X(q0) - 6, Y(ct(q0)) - 12, 'eco.pareggio', { ancora: 'fine', tinta: 'viola' }));
  p.push(N(112, 146, 'eco.perdita', { tinta: 'rosso' }), N(302, 76, 'eco.guadagno', { tinta: 'verde' }));
  // Il costo medio per torta: più torte, costo più basso.
  p.push(R(10, 242, 370, 242));
  p.push(S(190, 254, 'eco.costoMedio', { corpo: 9 }));
  T.medi.forEach((q, i) => {
    const x = 110 + i * 80;
    const cm = costoMedio(T.affitto, T.materiali, q);
    const alto = cm * 0.55;
    p.push(box(x - 12, 300 - alto, x + 12, 300, 'pienoViola', 'viola', 1.2));
    p.push(L(x, 300 - alto - 7, String(cm), { peso: 'forte', tinta: 'viola' }));
    p.push(N(x, 310, 'eco.torte', { testo: String(q) }));
  });
  registra('eco-costi-fissi-variabili', fig(380, 318, p, 'eco.costiDid'));
}

// ---------------------------------------------------------------------------
// 10. Lavoro, salario e disoccupazione
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const Sa = DATI.salario;
  const n = netto(Sa.lordo, Sa.trattenute);
  const X = scala(0, Sa.lordo, 20, 186);
  // Il salario lordo diviso in netto e trattenute, in scala.
  p.push(S(103, 14, 'eco.lordo', { corpo: 9 }));
  p.push(box(20, 26, X(n), 46, 'pienoVerde', 'verde', 1.2), box(X(n), 26, X(Sa.lordo), 46, 'pienoOcra', 'arancio', 1.2));
  p.push(N(84, 58, 'eco.nettoConto', { tinta: 'verde' }), N(186, 58, 'eco.trattenuteConto', { ancora: 'fine', tinta: 'arancio' }));
  p.push(N(103, 76, 'eco.trattenute1'), N(103, 88, 'eco.trattenute2'));
  p.push(R(198, 6, 198, 98));
  // Chi è disoccupato: tre condizioni insieme.
  p.push(S(288, 14, 'eco.disoccupatoChi', { tinta: 'rosso', corpo: 9 }));
  ['eco.senzaLavoro', 'eco.puoLavorare', 'eco.cercaLavoro'].forEach((k, i) => {
    p.push(spunta(P(214, 30 + i * 15), 5), N(224, 30 + i * 15, k, { ancora: 'inizio' }));
  });
  p.push(...croce(P(214, 80), 4), N(224, 80, 'eco.nonContano1', { ancora: 'inizio' }), N(224, 91, 'eco.nonContano2', { ancora: 'inizio' }));
  // Il tasso e le due cause.
  p.push(R(10, 106, 370, 106));
  p.push(S(190, 120, 'eco.tasso', { corpo: 9 }));
  p.push(box(10, 134, 186, 194, 'pieno', 'blu', 1.2), box(194, 134, 370, 194, 'pienoViola', 'viola', 1.2));
  p.push(S(98, 146, 'eco.congiunturale', { tinta: 'blu', corpo: 9 }), N(98, 161, 'eco.congiunturale1'), N(98, 174, 'eco.congiunturale2'));
  p.push(S(282, 146, 'eco.strutturale', { tinta: 'viola', corpo: 9 }), N(282, 161, 'eco.strutturale1'), N(282, 174, 'eco.strutturale2'));
  registra('eco-lavoro-salario', fig(380, 202, p, 'eco.lavoroDid'));
}

// ---------------------------------------------------------------------------
// 11. A che cosa serve la moneta
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Il baratto: chi ha grano vuole scarpe, ma chi ha scarpe vuole pesce.
  p.push(S(190, 12, 'eco.baratto', { corpo: 9 }));
  p.push(...omino(60, 90, 30, { riempi: 'pieno', bordo: 'blu' }), ...spiga(32, 90, 30));
  p.push(...pensiero(P(98, 40), -1), ...scarpa(86, 46, 24));
  p.push(...omino(320, 90, 30, { riempi: 'pienoRosso', bordo: 'rosso' }), ...scarpa(336, 90, 24));
  p.push(...pensiero(P(282, 40), 1), ...pesce(P(282, 40), 24));
  p.push(...croce(P(190, 58), 6));
  p.push(N(190, 80, 'eco.nonCoincidono', { tinta: 'rosso' }));
  // Con la moneta: tutti accettano i franchi.
  p.push(R(10, 100, 370, 100));
  p.push(S(190, 112, 'eco.conMoneta', { corpo: 9, tinta: 'verde' }));
  p.push(...omino(70, 172, 30, { riempi: 'pieno', bordo: 'blu' }), ...omino(310, 172, 30, { riempi: 'pienoRosso', bordo: 'rosso' }));
  // La freccia del denaro si interrompe dove passa la banconota.
  p.push(R(96, 134, 168, 134, 'verde', 1.4), F(212, 134, 284, 134, 'verde', 1.4), ...banconota(172, 122, 36, 18, '50'));
  p.push(F(284, 158, 96, 158, 'ocra', 1.4), ...scarpa(178, 155, 24));
  p.push(spunta(P(236, 150), 6));
  p.push(N(190, 180, 'eco.prendeFranchi'));
  // Le tre funzioni della moneta.
  p.push(R(10, 192, 370, 192));
  p.push(F(40, 205, 88, 205, 'verde', 1.4), F(88, 229, 40, 229, 'verde', 1.4), ...moneta(P(64, 217), 6));
  p.push(...cartellino(150, 202, 36, 14), L(172, 209, 'CHF', { peso: 'forte', tinta: 'ocra', corpo: 7 }));
  p.push(...cartellino(196, 210, 36, 14), L(218, 217, 'CHF', { peso: 'forte', tinta: 'ocra', corpo: 7 }));
  p.push(...salvadanaio(P(316, 214), 34));
  p.push(S(64, 242, 'eco.mezzoScambio', { tinta: 'verde', corpo: 9 }), N(64, 255, 'eco.mezzoScambio2'));
  p.push(S(190, 242, 'eco.unitaConto', { tinta: 'ocra', corpo: 9 }), N(190, 255, 'eco.unitaConto2'));
  p.push(S(316, 242, 'eco.riservaValore', { tinta: 'rosa', corpo: 9 }), N(316, 255, 'eco.riservaValore2'));
  registra('eco-moneta', fig(380, 264, p, 'eco.monetaDid'));
}

// ---------------------------------------------------------------------------
// 12. Il risparmio e la banca
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const Rs = DATI.risparmio;
  const risparmio = Rs.reddito - Rs.spese;
  const X = scala(0, Rs.reddito, 40, 340);
  p.push(S(190, 12, 'eco.reddito1000', { corpo: 9 }));
  p.push(box(40, 22, X(Rs.spese), 42, 'pienoOcra', 'arancio', 1.2), box(X(Rs.spese), 22, X(Rs.reddito), 42, 'pienoVerde', 'verde', 1.2));
  p.push(N(X(Rs.spese / 2), 32, 'eco.spese800', { tinta: 'arancio' }));
  p.push(N((X(Rs.spese) + X(Rs.reddito)) / 2, 54, 'eco.risparmio200', { tinta: 'verde' }));
  p.push(N(130, 54, 'eco.formulaRisparmio'));
  if (risparmio !== 200) throw new Error('il risparmio della lezione è 200 franchi');
  // La banca: chi risparmia deposita, la banca presta, l'interesse torna indietro.
  p.push(R(10, 68, 370, 68));
  p.push(...omino(40, 152, 34, { riempi: 'pienoVerde', bordo: 'verde' }), ...salvadanaio(P(40, 102), 26));
  p.push(...palazzo(190, 152, 52));
  p.push(...casetta(304, 152, 24), ...fabbrica(342, 152, 30));
  p.push(F(66, 116, 158, 116, 'blu', 1.6), N(112, 108, 'eco.deposito', { tinta: 'blu' }));
  p.push(F(222, 116, 286, 116, 'blu', 1.6), N(254, 108, 'eco.prestiti', { tinta: 'blu' }));
  p.push(F(158, 136, 66, 136, 'verde', 1.6), N(112, 144, 'eco.interesse', { tinta: 'verde' }));
  p.push(N(40, 164, 'eco.risparmiatore'), N(190, 164, 'eco.banca'), N(322, 164, 'eco.prenditori'));
  p.push(N(190, 184, 'eco.interesseCompenso', { tinta: 'verde' }));
  registra('eco-risparmio-banca', fig(380, 194, p, 'eco.risparmioDid'));
}

// ---------------------------------------------------------------------------
// 13. L'interesse semplice
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const Sm = DATI.semplice;
  const capitali = capitaliSemplici(Sm.capitale, Sm.tasso, Sm.anni);
  const annuo = interesseSemplice(Sm.capitale, Sm.tasso, 1);
  const X = scala(0, capitali[capitali.length - 1], 90, 350);
  const chiavi = ['eco.allInizio', 'eco.dopo1', 'eco.dopo2'];
  capitali.forEach((c, t) => {
    const y = 22 + t * 34;
    p.push(N(84, y + 9, chiavi[t], { ancora: 'fine' }));
    p.push(box(90, y, X(Sm.capitale), y + 18, 'pieno', 'blu', 1.2), L(X(Sm.capitale / 2), y + 9, String(Sm.capitale), { peso: 'forte', tinta: 'blu' }));
    for (let k = 1; k <= t; k++) p.push(box(X(Sm.capitale + annuo * (k - 1)), y, X(Sm.capitale + annuo * k), y + 18, 'pienoVerde', 'verde', 1));
    p.push(L(X(c) + 4, y + 9, String(c), { ancora: 'inizio', peso: 'forte', tinta: t ? 'verde' : 'blu' }));
    if (t) p.push(L((X(Sm.capitale) + X(c)) / 2, y - 6, Array(t).fill(`+${annuo}`).join(' '), { peso: 'forte', tinta: 'verde', corpo: 7 }));
  });
  p.push(N(190, 122, 'eco.ogniAnno20', { tinta: 'verde' }));
  p.push(S(190, 142, 'eco.formulaSemplice', { corpo: 9 }));
  p.push(S(190, 158, 'eco.capitaleFinale', { corpo: 9, tinta: 'verde' }));
  registra('eco-interesse-semplice', fig(380, 168, p, 'eco.sempliceDid'));
}

// ---------------------------------------------------------------------------
// 14. L'interesse composto
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const Cp = DATI.composto;
  const sempl = capitaliSemplici(Cp.capitale, Cp.tasso, Cp.anni);
  const comp = capitaliComposti(Cp.capitale, Cp.tasso, Cp.anni);
  const X = scala(0, Cp.anni, 56, 316);
  const Y = scala(0, 5000, 212, 32);
  p.push(F(56, 212, 56, 24, 'base', 1.4), F(56, 212, 330, 212, 'base', 1.4));
  for (const t of [0, 10, 20, 30]) p.push(R(X(t), 212, X(t), 216, 'base', 1), L(X(t), 223, String(t), { tinta: 'tenue' }));
  for (const v of [1000, 2000, 3000, 4000, 5000]) p.push(R(52, Y(v), 56, Y(v), 'base', 1), L(49, Y(v), String(v), { ancora: 'fine', tinta: 'tenue' }));
  p.push(N(60, 18, 'eco.franchi', { ancora: 'inizio' }), N(330, 234, 'eco.anni', { ancora: 'fine' }));
  p.push(R(X(0), Y(sempl[0]), X(Cp.anni), Y(sempl[Cp.anni]), 'blu', 2));
  p.push({ t: 'path', d: comp.map((v, t) => `${t ? 'L' : 'M'} ${X(t)} ${Y(v)}`).join(' '), bordo: 'rosso', spessore: 2 });
  p.push(L(X(Cp.anni) + 6, Y(sempl[Cp.anni]), String(sempl[Cp.anni]), { ancora: 'inizio', peso: 'forte', tinta: 'blu' }));
  p.push(N(X(Cp.anni) + 6, Y(comp[Cp.anni]), 'eco.oltre4300', { ancora: 'inizio', tinta: 'rosso', peso: 'forte' }));
  p.push(S(66, 44, 'eco.semplice', { ancora: 'inizio', tinta: 'blu', corpo: 9 }), S(66, 60, 'eco.composto', { ancora: 'inizio', tinta: 'rosso', corpo: 9 }));
  p.push(N(X(Cp.primi), 196, 'eco.dopo3', { ancora: 'inizio' }));
  p.push(S(190, 252, 'eco.ancheDebiti', { tinta: 'rosso', corpo: 9 }));
  registra('eco-interesse-composto', fig(380, 262, p, 'eco.compostoDid'));
}

// ---------------------------------------------------------------------------
// 15. Il bilancio familiare
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const B = DATI.bilancio;
  const saldo = bilancio(B.entrate, B.uscite);
  const X = scala(0, B.entrate, 120, 336);
  p.push(S(112, 24, 'eco.entrate', { ancora: 'fine', tinta: 'verde' }), box(120, 14, X(B.entrate), 34, 'pienoVerde', 'verde', 1.2));
  p.push(L(X(B.entrate) - 4, 24, String(B.entrate), { ancora: 'fine', peso: 'forte', tinta: 'verde' }));
  p.push(N(120, 44, 'eco.entrateEsempi', { ancora: 'inizio' }));
  p.push(S(112, 64, 'eco.uscite', { ancora: 'fine', tinta: 'arancio' }), box(120, 54, X(B.uscite), 74, 'pienoOcra', 'arancio', 1.2));
  p.push(L(X(B.uscite) - 4, 64, String(B.uscite), { ancora: 'fine', peso: 'forte', tinta: 'arancio' }));
  p.push(box(X(B.uscite), 54, X(B.entrate), 74, undefined, 'verde', 1.2, true), L((X(B.uscite) + X(B.entrate)) / 2, 64, `+${saldo}`, { peso: 'forte', tinta: 'verde' }));
  p.push(N(120, 84, 'eco.usciteEsempi', { ancora: 'inizio' }));
  p.push(S(190, 106, 'eco.bilancio300', { tinta: 'verde', corpo: 9 }), N(190, 120, 'eco.siRisparmia', { tinta: 'verde' }));
  p.push(N(190, 140, 'eco.passivo', { tinta: 'rosso' }));
  registra('eco-bilancio-familiare', fig(380, 150, p, 'eco.bilancioDid'));
}

// ---------------------------------------------------------------------------
// 16. Prestiti, leasing e debiti: il telefono a rate
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const Rt = DATI.rate;
  const totale = costoARate(Rt.numero, Rt.rata);
  const X = scala(0, totale, 70, 358);
  p.push(...telefono(18, 24, 24, 40));
  p.push(N(70, 14, 'eco.rate24', { ancora: 'inizio', tinta: 'blu' }), L(358, 14, String(totale), { ancora: 'fine', peso: 'forte', tinta: 'blu' }));
  for (let i = 0; i < Rt.numero; i++) {
    const oltre = (i + 1) * Rt.rata > Rt.contanti;
    p.push(box(X(i * Rt.rata), 24, X((i + 1) * Rt.rata), 40, oltre ? 'pienoRosso' : 'pieno', oltre ? 'rosso' : 'blu', 1));
  }
  p.push(N(70, 52, 'eco.contanti600', { ancora: 'inizio', tinta: 'verde' }));
  p.push(box(70, 60, X(Rt.contanti), 76, 'pienoVerde', 'verde', 1.2), box(X(Rt.contanti), 60, X(totale), 76, undefined, 'rosso', 1, true));
  p.push(L((X(Rt.contanti) + X(totale)) / 2, 68, `+${totale - Rt.contanti}`, { peso: 'forte', tinta: 'rosso' }));
  p.push(S(190, 98, 'eco.ventiPerCento', { tinta: 'rosso', corpo: 9 }), N(190, 112, 'eco.costoSubito'));
  p.push(S(190, 132, 'eco.guardaTotale', { tinta: 'viola', corpo: 9 }), N(190, 146, 'eco.leasing'));
  registra('eco-debito-credito', fig(380, 156, p, 'eco.debitoDid'));
}

// ---------------------------------------------------------------------------
// 17. Imposte e assicurazioni in Svizzera
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  // Tre livelli di imposte sullo stesso reddito.
  p.push(S(97, 12, 'eco.treLivelli', { corpo: 9 }));
  p.push(...omino(38, 80, 34, { riempi: 'pieno', bordo: 'blu' }), N(38, 92, 'eco.tuoReddito'));
  ['eco.confederazione', 'eco.cantone', 'eco.comune'].forEach((k, i) => {
    const y = 24 + i * 26;
    p.push(box(90, y, 184, y + 20, 'pieno', 'base', 1.2), S(137, y + 10, k, { corpo: 9 }));
    p.push(F(62, 58 + (i - 1) * 3, 87, y + 10, 'blu', 1.2));
  });
  p.push(N(97, 112, 'eco.aliquote1'), N(97, 123, 'eco.aliquote2'));
  p.push(R(192, 6, 192, 132));
  // L'IVA, compresa nel prezzo.
  p.push(S(284, 12, 'eco.iva', { corpo: 9 }));
  p.push(...cartellino(202, 26, 56, 24), S(234, 38, 'eco.ivaNormaleTasso', { tinta: 'ocra' }), N(264, 38, 'eco.ivaNormale', { ancora: 'inizio' }));
  p.push(...cartellino(202, 60, 56, 24), S(234, 72, 'eco.ivaRidottaTasso', { tinta: 'ocra' }), N(264, 72, 'eco.ivaRidotta', { ancora: 'inizio' }));
  p.push(N(284, 96, 'eco.primaNecessita'), N(284, 108, 'eco.primaNecessitaEs'));
  p.push(N(284, 124, 'eco.ivaDal2024', { tinta: 'tenue' }));
  // La cassa malati: chi paga 1300 franchi di spese mediche in un anno.
  const C = DATI.cassaMalati;
  const parti = partecipazione(C.spese, C.franchigia, C.quota, C.tetto);
  const X = scala(0, C.spese, 20, 360);
  p.push(R(10, 140, 370, 140));
  p.push(S(190, 152, 'eco.cassaMalati', { corpo: 9 }));
  const x1 = X(parti.franchigia);
  const x2 = X(parti.franchigia + parti.quota);
  p.push(box(20, 164, x1, 184, 'pienoOcra', 'arancio', 1.2), box(x1, 164, x2, 184, 'pienoRosso', 'rosso', 1.2), box(x2, 164, X(C.spese), 184, 'pienoVerde', 'verde', 1.2));
  p.push(L((20 + x1) / 2, 174, String(parti.franchigia), { peso: 'forte', tinta: 'arancio' }), L((x1 + x2) / 2, 174, String(parti.quota), { peso: 'forte', tinta: 'rosso' }), L((x2 + X(C.spese)) / 2, 174, String(parti.cassa), { peso: 'forte', tinta: 'verde' }));
  p.push(N((20 + x1) / 2, 196, 'eco.franchigiaParte', { tinta: 'arancio' }), N(x2 - 4, 208, 'eco.quotaParte', { ancora: 'fine', tinta: 'rosso' }), N((x2 + X(C.spese)) / 2 + 20, 196, 'eco.cassaParte', { tinta: 'verde' }));
  p.push(S(190, 228, 'eco.paghiTu', { tinta: 'rosso', corpo: 9 }));
  p.push(N(190, 244, 'eco.tetto700'), N(190, 258, 'eco.premio'));
  p.push(N(190, 274, 'eco.fonteUfsp', { tinta: 'tenue' }));
  registra('eco-imposte-assicurazioni', fig(380, 284, p, 'eco.imposteDid'));
}

// ---------------------------------------------------------------------------
// 18. Il PIL e la crescita
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  const Pl = DATI.pil;
  if (perAbitante(Pl.pil, Pl.abitanti) !== 20000) throw new Error('il PIL per abitante della lezione è 20 000');
  // Grano, farina, pane: si conta solo il prodotto finale.
  p.push(S(190, 12, 'eco.soloFinali', { corpo: 9 }));
  p.push(box(18, 24, 196, 100, undefined, 'tenue', 1, true), box(222, 24, 330, 100, 'pienoVerde', 'verde', 1.2));
  p.push(...spiga(62, 70, 34), ...sacco(152, 70, 28), ...pane(P(276, 58), 44));
  p.push(F(86, 52, 126, 52, 'tenue', 1.4), F(176, 52, 240, 52, 'base', 1.4));
  p.push(N(62, 80, 'eco.grano'), N(152, 80, 'eco.farina'), S(276, 80, 'eco.pane', { tinta: 'verde', corpo: 9 }));
  p.push(N(107, 90, 'eco.intermedi', { tinta: 'tenue' }), N(276, 90, 'eco.finale', { tinta: 'verde' }));
  p.push(N(190, 112, 'eco.doppio'));
  // Il PIL per abitante dell'esempio svolto.
  p.push(R(10, 122, 370, 122));
  p.push(S(190, 134, 'eco.perAbitanteTitolo', { corpo: 9 }));
  p.push(...pilaMonete(34, 172, 4, 22), ...omino(332, 172, 22, { riempi: 'pieno', bordo: 'blu' }), ...omino(346, 172, 22, { riempi: 'pieno', bordo: 'blu' }), ...omino(360, 172, 22, { riempi: 'pieno', bordo: 'blu' }));
  p.push(N(190, 160, 'eco.conto60', { tinta: 'blu', peso: 'forte' }));
  // Che cosa il PIL non misura.
  p.push(R(10, 186, 370, 186));
  p.push(S(190, 198, 'eco.nonMisura', { tinta: 'rosso', corpo: 9 }));
  p.push(...pilaMonete(40, 236, 1, 16), ...pilaMonete(62, 236, 6, 16));
  p.push(...casetta(142, 236, 24));
  p.push(...albero(236, 236, 26));
  p.push(cuore(P(326, 222), 11));
  ([['eco.nonMisura1a', 'eco.nonMisura1b', 52], ['eco.nonMisura2a', 'eco.nonMisura2b', 142], ['eco.nonMisura3a', 'eco.nonMisura3b', 236], ['eco.nonMisura4a', 'eco.nonMisura4b', 326]] as const).forEach(([a, b, x]) => {
    p.push(N(x, 248, a), N(x, 259, b));
  });
  registra('eco-pil', fig(380, 268, p, 'eco.pilDid'));
}

// ---------------------------------------------------------------------------
// 19. Commercio estero: che cosa entra e che cosa esce dalla Svizzera
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 12, 'eco.importazioni', { tinta: 'blu' }));
  p.push(sasso(P(70, 34), 26), fulmine(P(190, 34), 26), ...telefono(296, 22, 14, 24), maglietta(P(326, 34), 24));
  p.push(N(70, 56, 'eco.materiePrime'), N(190, 56, 'eco.energia'), N(310, 56, 'eco.beniConsumo'));
  p.push(F(84, 64, 150, 88, 'blu', 1.6), F(190, 64, 190, 88, 'blu', 1.6), F(296, 64, 230, 88, 'blu', 1.6));
  p.push(box(70, 92, 310, 134, 'pieno', 'base', 1.4), S(190, 104, 'eco.svizzera'), N(190, 121, 'eco.svizzeraNota'));
  p.push(F(150, 138, 84, 162, 'verde', 1.6), F(190, 138, 190, 162, 'verde', 1.6), F(230, 138, 296, 162, 'verde', 1.6));
  p.push(...pillola(P(70, 180), 30), ...ingranaggio(P(190, 180), 11), ...orologio(P(310, 180), 9));
  p.push(N(70, 204, 'eco.medicinali1'), N(70, 215, 'eco.medicinali2'));
  p.push(N(190, 204, 'eco.macchinari1'), N(190, 215, 'eco.macchinari2'));
  p.push(N(310, 204, 'eco.orologi'));
  p.push(S(190, 234, 'eco.esportazioni', { tinta: 'verde' }));
  p.push(N(190, 250, 'eco.bilancia', { peso: 'forte' }), N(190, 263, 'eco.bilanciaSegno'));
  registra('eco-commercio-estero', fig(380, 272, p, 'eco.commercioDid'));
}
