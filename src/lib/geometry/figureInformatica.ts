// Le figure dell'informatica.
//
// Tre regole. Primo: ogni numero è calcolato, non copiato. Le cifre binarie
// vengono da binario(), i resti da divisioniSuccessive(), i codici delle
// lettere da codiceAscii(), i giri dei cicli da contaGiri(): un disegno che
// dicesse altro dal conto non si potrebbe nemmeno scrivere. Secondo: ogni
// esempio è quello della sua lezione, con i nomi che la lezione usa in
// ciascuna lingua (foto.jpg e photo.jpg, Giulia2011! e Julie2011!). Terzo: i
// simboli dei diagrammi di flusso sono quelli della lezione 9, ciascuno con il
// suo colore in tutte le figure: ovale verde, parallelogramma ocra, rettangolo
// blu, rombo viola, e dal rombo escono sempre due frecce.
//
// Nessuna scritta sta sul bianco fisso (« chiaro »): nel tema scuro le
// scritte diventano chiare e sul bianco sparirebbero. Il bianco serve solo per
// le cose bianche davvero, come la carta di una foto o un pixel bianco.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { orologino } from './geografia';
import { croce, spunta } from './storia';
import {
  binario, codiceAscii, combinazioni, contaGiri, decimale, divisioniSuccessive, foglio, lampadina, massimoPassoPasso,
  ovale, parallelogramma, percorso, pesi, pixel, rettangolo, rombo,
} from './informatica';

const P = (x: number, y: number): Punto => ({ x, y });
const tondo = (v: number): number => Math.round(v * 100) / 100;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave: string): Figura {
  return { w, h, prims, didascaliaChiave };
}
type OpScritta = { testo?: string; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora };
// Una parola del dizionario, con un eventuale testo davanti.
function S(x: number, y: number, chiave: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(x, y), chiave, testo: op.testo ?? '', corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
// Un testo che non si traduce: numeri, codice, formule.
function L(x: number, y: number, testo: string, op: Omit<OpScritta, 'testo'> = {}): Prim {
  return { t: 'testo', p: P(x, y), testo, corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo' };
}
const F = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'base', spessore = 1.6): Prim => ({ t: 'freccia', da: P(x1, y1), a: P(x2, y2), tinta, spessore });
const R = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'tenue', spessore = 1, tratteggio = false): Prim => ({ t: 'linea', da: P(x1, y1), a: P(x2, y2), tinta, spessore, tratteggio });
function box(x0: number, y0: number, x1: number, y1: number, riempi: Tinta | undefined, bordo: Tinta, spessore = 1.4, tratteggio = false): Prim {
  return { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], riempi, bordo, spessore, chiusa: true, tratteggio };
}

// ---------------------------------------------------------------------------
// I dati, con la lezione da cui vengono
// ---------------------------------------------------------------------------

export const DATI = {
  // Lezione 2: un byte di 8 bit. Il disegno usa 01000001, che è anche la
  // lettera A (65) della lezione 7.
  byte: '01000001',
  // Lezione 5: l'esempio svolto, 1001110 = 78.
  binario: '1001110',
  // Lezione 6: l'esempio svolto, 13 in binario.
  daConvertire: 13,
  // Lezione 7: A, B, C, D sono 65, 66, 67, 68 nella tabella ASCII.
  lettere: ['A', 'B', 'C', 'D'],
  // Lezione 8: un cuore di 8 × 8 pixel; l'esempio svolto è un'immagine di
  // 100 × 100. I colori-luce: ogni pixel ha tre numeri da 0 a 255.
  cuore: ['.RR..RR.', 'RRRRRRRR', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...', '........'],
  pixelInLente: [1, 7] as [number, number],
  lato: 100,
  rgb: [
    ['inf.rosso', 'rosso', [255, 0, 0]], ['inf.verde', 'verde', [0, 255, 0]], ['inf.blu', 'blu', [0, 0, 255]],
    ['inf.giallo', 'giallo', [255, 255, 0]], ['inf.bianco', 'chiaro', [255, 255, 255]],
  ] as [string, Tinta, [number, number, number]][],
  // Lezione 9: il massimo fra 3, 8 e 5.
  numeriMassimo: [3, 8, 5],
  // Lezione 10: saldo = 100 e se ne ricevono 20; punti = 3 e se ne ottengono 2.
  saldo: { prima: 100, aggiunta: 20 },
  punti: { prima: 3, aggiunta: 2 },
  // Lezione 11: temperatura 25, regola « più di 30 ».
  temperatura: { valore: 25, soglia: 30 },
  // Lezione 12: « ripeti 5 volte: batti le mani »; e « ripeti 4 volte: avanza
  // di 1 passo », qui scritto con un ciclo « mentre ».
  battiti: 5,
  passiMassimi: 4,
  // Lezione 13: la media di 10 e 20; un programma che conta da 1 a 10.
  media: [10, 20] as [number, number],
  contaFino: 10,
  // Lezione 14: indirizzi di una rete di casa, nel blocco privato 192.168.0.0/16
  // (RFC 1918) che i router di casa usano: 192.168.1.10 è l'esempio della lezione.
  ip: { router: '192.168.1.1', dispositivi: ['192.168.1.10', '192.168.1.11', '192.168.1.12'] },
  // Lezione 16: quattro pacchetti che arrivano in disordine. L'ordine non è
  // scelto a caso: è quello che danno le strade disegnate (vedi RETE).
  arrivo: [2, 1, 4, 3],
  // Lezione 17: « un programma può provare milioni di combinazioni al
  // secondo ». Il disegno prende 10 milioni e password di sole lettere
  // minuscole (26); le lettere nei quadratini sono un esempio qualsiasi.
  password: { simboli: 26, alSecondo: 1e7, lunghezze: [8, 12, 16], lettere: 'kmqrxbtwlpzfhdsv' },
  // Lezione 18: corri ogni mattina, a che ora (6.30), dove, per quanto (45 minuti).
  corsa: { ore: 6, minuti: 30, durata: 45 },
};

// Lezione 16: la rete dei router fra il server e il client. Ogni pacchetto
// sta a metà di un collegamento e ha davanti la sua strada fino al client: chi
// ha meno strada arriva prima, e così l'ordine di arrivo viene dal disegno.
export const RETE = {
  nodi: {
    s1: P(62, 80), s2: P(62, 112),
    r0: P(110, 66), r1: P(110, 126), r2: P(186, 96), r3: P(262, 66), r4: P(262, 126),
    c1: P(316, 88), c2: P(316, 98),
  } as Record<string, Punto>,
  router: ['r0', 'r1', 'r2', 'r3', 'r4'],
  collegamenti: [
    ['s1', 'r0'], ['s2', 'r1'], ['r0', 'r2'], ['r1', 'r2'], ['r0', 'r3'],
    ['r1', 'r4'], ['r2', 'r3'], ['r2', 'r4'], ['r3', 'c1'], ['r4', 'c2'],
  ] as [string, string][],
  interrotto: ['r0', 'r3'] as [string, string],
  pacchetti: [
    { numero: 1, tratto: ['r1', 'r4'], poi: ['c2'] },
    { numero: 2, tratto: ['r2', 'r3'], poi: ['c1'] },
    { numero: 3, tratto: ['s2', 'r1'], poi: ['r4', 'c2'] },
    { numero: 4, tratto: ['r0', 'r2'], poi: ['r3', 'c1'] },
  ] as { numero: number; tratto: [string, string]; poi: string[] }[],
};

// Lezione 9: il diagramma come grafo. Serve al test per controllare che ogni
// rombo abbia due uscite, sì e no, e che dall'inizio si arrivi alla fine.
export const FLUSSO = {
  forme: {
    inizio: 'ovale', leggi: 'parallelogramma', primo: 'rettangolo', altro: 'rombo',
    maggiore: 'rombo', aggiorna: 'rettangolo', scrivi: 'parallelogramma', fine: 'ovale',
  } as Record<string, string>,
  frecce: [
    ['inizio', 'leggi', ''], ['leggi', 'primo', ''], ['primo', 'altro', ''],
    ['altro', 'maggiore', 'si'], ['altro', 'scrivi', 'no'],
    ['maggiore', 'aggiorna', 'si'], ['maggiore', 'altro', 'no'],
    ['aggiorna', 'altro', ''], ['scrivi', 'fine', ''],
  ] as [string, string, '' | 'si' | 'no'][],
};

// ---------------------------------------------------------------------------
// 1. Hardware e software: dentro il computer
// ---------------------------------------------------------------------------

// Le periferiche di entrata portano i dati al processore, quelle di uscita li
// mostrano. La RAM è il tavolo di lavoro, veloce e temporanea; la memoria di
// massa è lo scaffale, lenta e permanente. Salvare è la freccia dalla prima
// alla seconda.
{
  const prims: Prim[] = [];
  prims.push(S(55, 12, 'inf.entrata', { tinta: 'blu' }));
  prims.push(S(190, 12, 'inf.dentro'));
  prims.push(S(322, 12, 'inf.uscita', { tinta: 'verde' }));
  const blocchi: [number, number, string, string, string | null, Tinta, Tinta][] = [
    [26, 62, 'inf.cpu', 'inf.calcola', null, 'pienoViola', 'viola'],
    [82, 134, 'inf.ram', 'inf.ramSotto', 'inf.tavolo', 'pieno', 'blu'],
    [166, 218, 'inf.disco', 'inf.discoSotto', 'inf.scaffale', 'pienoOcra', 'ocra'],
  ];
  for (const [y0, y1, k1, k2, k3, riempi, bordo] of blocchi) {
    prims.push(box(125, y0, 255, y1, riempi, bordo, 1.6));
    prims.push(S(190, y0 + 12, k1, { tinta: bordo }));
    prims.push(S(190, y0 + 26, k2, { corpo: 9, peso: 'normale' }));
    if (k3) prims.push(S(190, y0 + 40, k3, { corpo: 9, peso: 'normale', tinta: 'tenue' }));
  }
  prims.push(F(182, 64, 182, 80, 'viola', 1.4));
  prims.push(F(198, 80, 198, 64, 'blu', 1.4));
  prims.push(F(190, 136, 190, 164, 'verde', 2));
  prims.push(S(198, 150, 'inf.salva', { corpo: 9, tinta: 'verde', ancora: 'inizio' }));
  // L'entrata: tastiera, mouse, microfono.
  prims.push(box(24, 30, 86, 54, 'chiaro', 'base', 1.4));
  for (const y of [36, 42]) prims.push(R(29, y, 81, y, 'grigio', 3.2, true));
  prims.push(R(40, 48, 70, 48, 'grigio', 3.2));
  prims.push(S(55, 64, 'inf.tastiera', { corpo: 9, peso: 'normale' }));
  prims.push({ t: 'ellisse', c: P(55, 92), rx: 9, ry: 13, riempi: 'chiaro', bordo: 'base', spessore: 1.4 });
  prims.push(R(46, 88, 64, 88, 'inchiostro', 1));
  prims.push(R(55, 79, 55, 88, 'inchiostro', 1));
  prims.push({ t: 'path', d: 'M 55 79 Q 55 72 62 70', bordo: 'base', spessore: 1.2 });
  prims.push(S(55, 115, 'inf.mouse', { corpo: 9, peso: 'normale' }));
  prims.push({ t: 'ellisse', c: P(55, 136), rx: 7, ry: 11, riempi: 'pieno', bordo: 'base', spessore: 1.4 });
  prims.push({ t: 'path', d: 'M 45 138 Q 45 152 55 152 Q 65 152 65 138', bordo: 'base', spessore: 1.4 });
  prims.push(R(55, 152, 55, 159, 'base', 1.4));
  prims.push(R(47, 159, 63, 159, 'base', 1.6));
  prims.push(S(55, 172, 'inf.microfono', { corpo: 9, peso: 'normale' }));
  prims.push(F(88, 42, 122, 42, 'blu', 1.4));
  prims.push(F(66, 86, 122, 52, 'blu', 1.4));
  prims.push(F(64, 130, 122, 58, 'blu', 1.4));
  // L'uscita: schermo, altoparlante, stampante.
  prims.push(box(294, 28, 350, 60, 'pieno', 'base', 1.6));
  prims.push(R(322, 60, 322, 66, 'base', 1.6));
  prims.push(R(310, 67, 334, 67, 'base', 1.8));
  prims.push(S(322, 78, 'inf.schermo', { corpo: 9, peso: 'normale' }));
  prims.push(box(306, 96, 316, 110, 'grigio', 'base', 1.2));
  prims.push({ t: 'poly', punti: [P(316, 96), P(328, 88), P(328, 118), P(316, 110)], riempi: 'grigio', bordo: 'base', spessore: 1.2, chiusa: true });
  prims.push({ t: 'path', d: 'M 333 96 Q 338 103 333 110', bordo: 'base', spessore: 1.2 });
  prims.push({ t: 'path', d: 'M 338 91 Q 346 103 338 115', bordo: 'base', spessore: 1.2 });
  prims.push(S(322, 128, 'inf.altoparlanti', { corpo: 9, peso: 'normale' }));
  prims.push(box(310, 142, 334, 152, 'chiaro', 'base', 1.2));
  prims.push(box(298, 150, 346, 170, 'grigio', 'base', 1.4));
  prims.push(box(310, 168, 334, 180, 'chiaro', 'base', 1.2));
  prims.push(S(322, 190, 'inf.stampante', { corpo: 9, peso: 'normale' }));
  prims.push(F(258, 42, 290, 44, 'verde', 1.4));
  prims.push(F(258, 52, 302, 98, 'verde', 1.4));
  prims.push(F(258, 58, 296, 156, 'verde', 1.4));
  prims.push(S(190, 238, 'inf.senzaCorrente', { tinta: 'rosso' }));
  registra('inf-computer', fig(380, 252, prims, 'inf.computerDid'));
}

// ---------------------------------------------------------------------------
// 2. Bit e byte
// ---------------------------------------------------------------------------

// Otto lampadine fanno un byte. Sotto, l'esempio svolto: con 2 bit le
// combinazioni sono 4; ogni bit in più le raddoppia, fino a 256.
{
  const prims: Prim[] = [S(190, 12, 'inf.unByte')];
  [...DATI.byte].forEach((b, i) => {
    const x = 50 + i * 40;
    prims.push(...lampadina(P(x, 42), 11, b === '1'));
    prims.push(L(x, 72, b, { corpo: 14, tinta: b === '1' ? 'ocra' : 'grigio' }));
  });
  prims.push(...lampadina(P(92, 98), 6, true));
  prims.push(S(104, 98, 'inf.accesa1', { corpo: 9, ancora: 'inizio' }));
  prims.push(...lampadina(P(222, 98), 6, false));
  prims.push(S(234, 98, 'inf.spenta0', { corpo: 9, ancora: 'inizio' }));
  prims.push(R(20, 116, 360, 116));
  prims.push(S(20, 134, 'inf.dueBit', { ancora: 'inizio' }));
  for (let k = 0; k < combinazioni(2); k++) {
    const coppia = binario(k, 2);
    const x = 196 + k * 46;
    [...coppia].forEach((b, j) => prims.push(...lampadina(P(x - 10 + j * 20, 130), 6, b === '1')));
    prims.push(L(x, 150, coppia));
  }
  prims.push(S(20, 178, 'inf.bit', { corpo: 9, ancora: 'inizio', tinta: 'tenue' }));
  prims.push(S(20, 198, 'inf.combinazioni', { corpo: 9, ancora: 'inizio', tinta: 'tenue' }));
  for (let n = 1; n <= 8; n++) {
    const x = 116 + (n - 1) * 35;
    prims.push(L(x, 178, String(n), { tinta: 'blu' }));
    prims.push(L(x, 198, String(combinazioni(n)), { tinta: n === 8 ? 'rosso' : 'base' }));
    if (n < 8) prims.push(L(x + 17.5, 212, '×2', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  }
  registra('inf-bit-byte', fig(380, 222, prims, 'inf.bitByteDid'));
}

// ---------------------------------------------------------------------------
// 3. Il sistema operativo e i file
// ---------------------------------------------------------------------------

// In alto i tre strati: i programmi chiedono al sistema operativo, che parla
// con l'hardware e dà il processore a turno a ciascuno. In basso l'esempio
// svolto: cambiare l'estensione cambia l'etichetta, non i dati.
{
  const prims: Prim[] = [];
  prims.push(box(14, 8, 230, 44, 'pienoViola', 'viola', 1.4));
  prims.push(S(70, 26, 'inf.programmi', { tinta: 'viola' }));
  const app: [string, Tinta, Tinta][] = [['A', 'pienoViola', 'viola'], ['B', 'pienoVerde', 'verde'], ['C', 'pienoOcra', 'ocra']];
  app.forEach(([lettera, fondo, tinta], i) => {
    const x = 146 + i * 28;
    prims.push(box(x - 10, 16, x + 10, 36, fondo, tinta, 1.4));
    prims.push(L(x, 26, lettera, { tinta }));
  });
  prims.push(box(14, 62, 230, 96, 'pieno', 'blu', 2));
  prims.push(S(122, 79, 'inf.sistemaOperativo', { corpo: 11, tinta: 'blu' }));
  prims.push(box(14, 114, 230, 148, 'pienoOcra', 'ocra', 1.4));
  prims.push(S(122, 131, 'inf.hardware', { tinta: 'ocra' }));
  for (const [ya, yb] of [[44, 62], [96, 114]]) {
    prims.push(F(104, ya + 2, 104, yb - 2, 'base', 1.4));
    prims.push(F(140, yb - 2, 140, ya + 2, 'base', 1.4));
    prims.push(S(98, (ya + yb) / 2, 'inf.chiede', { corpo: 8, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
    prims.push(S(146, (ya + yb) / 2, 'inf.risponde', { corpo: 8, tinta: 'tenue', peso: 'normale', ancora: 'inizio' }));
  }
  // Il processore a turno: una fetta di tempo per ciascun programma.
  prims.push(S(309, 64, 'inf.aTurno', { corpo: 9, tinta: 'blu' }));
  for (let k = 0; k < 9; k++) {
    const x = 246 + k * 14;
    const [lettera, fondo, tinta] = app[k % 3];
    prims.push(box(x, 74, x + 14, 92, fondo, tinta, 1));
    prims.push(L(x + 7, 83, lettera, { corpo: 8, tinta }));
  }
  prims.push(F(246, 102, 370, 102, 'tenue', 1.2));
  prims.push(S(308, 112, 'inf.tempo', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  prims.push(R(230, 79, 244, 83, 'blu', 1, true));
  // Rinominare un file.
  prims.push(R(14, 160, 366, 160));
  prims.push(S(190, 174, 'inf.stessiDati'));
  const immagine = (x: number, y: number): Prim[] => [
    { t: 'poly', punti: [P(x + 6, y + 40), P(x + 16, y + 26), P(x + 23, y + 34), P(x + 30, y + 28), P(x + 38, y + 40)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1, chiusa: true },
    { t: 'cerchio', c: P(x + 32, y + 18), r: 4, riempi: 'giallo', bordo: 'ocra', spessore: 1 },
  ];
  prims.push(...foglio(30, 186, 46, 56));
  prims.push(...immagine(30, 192));
  prims.push(S(53, 254, 'inf.fotoJpg', { tinta: 'verde' }));
  prims.push(F(84, 214, 128, 214, 'base', 1.6));
  prims.push(S(106, 204, 'inf.rinomina', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  prims.push(...foglio(136, 186, 46, 56));
  prims.push(...immagine(136, 192));
  prims.push(S(159, 254, 'inf.fotoTxt', { tinta: 'rosso' }));
  prims.push(F(190, 214, 228, 214, 'base', 1.6));
  prims.push(S(209, 204, 'inf.apri', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  // L'inizio vero di un file JPEG letto come testo: i byte FF D8 FF E0
  // diventano « ÿØÿà », e poco dopo c'è la parola JFIF. La seconda riga è un
  // esempio dei segni senza senso che seguono.
  prims.push(box(234, 186, 370, 238, 'pienoRosso', 'rosso', 1.4));
  prims.push(L(302, 202, 'ÿØÿà JFIF', { corpo: 11, tinta: 'rosso' }));
  prims.push(L(302, 222, '¶Ç×ò~#@¥', { corpo: 11, tinta: 'rosso' }));
  prims.push(S(302, 254, 'inf.senzaSenso', { corpo: 9, tinta: 'rosso' }));
  registra('inf-sistema-operativo', fig(380, 266, prims, 'inf.sistemaDid'));
}

// ---------------------------------------------------------------------------
// 4. Che cos'è un algoritmo
// ---------------------------------------------------------------------------

// A sinistra la pasta della lezione, quattro passi chiari, in ordine e
// finiti. A destra il passo che non è un algoritmo: gira senza fine.
{
  const prims: Prim[] = [];
  const cx = 116;
  prims.push(...ovale(P(cx, 20), 96, 26, { chiave: 'inf.inizio', corpo: 10, tinta: 'verde' }));
  ['inf.pasta1', 'inf.pasta2', 'inf.pasta3', 'inf.pasta4'].forEach((k, i) => {
    const y = 62 + i * 44;
    prims.push(F(cx, y - 28, cx, y - 16, 'base', 1.4));
    prims.push(...rettangolo(P(cx, y), 224, 30, { chiave: k, corpo: 9 }));
  });
  prims.push(F(cx, 210, cx, 224, 'base', 1.4));
  prims.push(...ovale(P(cx, 238), 96, 26, { chiave: 'inf.fine', corpo: 10, riempi: 'pienoRosso', bordo: 'rosso', tinta: 'rosso' }));
  prims.push(S(cx, 268, 'inf.passiFiniti', { corpo: 9, tinta: 'verde' }));
  const rx = 310;
  prims.push(S(rx, 74, 'inf.passoSenzaFine', { corpo: 9, tinta: 'rosso' }));
  prims.push(box(250, 88, 370, 132, 'pienoRosso', 'rosso', 1.6));
  prims.push(S(rx, 102, 'inf.mescola1', { corpo: 9 }));
  prims.push(S(rx, 118, 'inf.mescola2', { corpo: 9 }));
  prims.push(...percorso([P(rx, 132), P(rx, 152), P(240, 152), P(240, 110), P(249, 110)], 'rosso', 1.6));
  prims.push(...croce(P(275, 152), 5));
  prims.push(S(rx, 172, 'inf.maiFine', { tinta: 'rosso' }));
  prims.push(S(rx, 188, 'inf.nonAlgoritmo', { corpo: 9 }));
  registra('inf-algoritmo', fig(380, 280, prims, 'inf.algoritmoDid'));
}

// ---------------------------------------------------------------------------
// 5. Dal binario al decimale
// ---------------------------------------------------------------------------

// La tabella dei valori: ogni posizione vale il doppio di quella alla sua
// destra. Le lampadine accese sono le cifre 1, e i loro valori si sommano.
{
  const bin = DATI.binario;
  const w = pesi(bin.length);
  const xc = (i: number) => 116 + i * 40;
  const prims: Prim[] = [];
  prims.push(S(236, 10, 'inf.doppio', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  prims.push(F(xc(bin.length - 1) + 8, 22, xc(0) - 8, 22, 'tenue', 1.2));
  prims.push(S(92, 44, 'inf.valore', { corpo: 8.5, tinta: 'tenue', ancora: 'fine' }));
  prims.push(S(92, 112, 'inf.cifra', { corpo: 8.5, tinta: 'tenue', ancora: 'fine' }));
  prims.push(S(92, 142, 'inf.cifraPerValore', { corpo: 8.5, tinta: 'tenue', ancora: 'fine' }));
  [...bin].forEach((c, i) => {
    const x = xc(i);
    const uno = c === '1';
    prims.push(box(x - 18, 34, x + 18, 54, 'pieno', 'blu', 1.2));
    prims.push(L(x, 44, String(w[i]), { corpo: 11, tinta: 'blu' }));
    prims.push(...lampadina(P(x, 80), 9, uno));
    prims.push(L(x, 112, c, { corpo: 16, tinta: uno ? 'ocra' : 'grigio' }));
    prims.push(L(x, 142, String(uno ? w[i] : 0), { corpo: 11, tinta: uno ? 'base' : 'grigio', peso: uno ? 'forte' : 'normale' }));
  });
  const addendi = w.filter((_, i) => bin[i] === '1');
  prims.push(L(236, 176, `${bin} = ${addendi.join(' + ')} = ${decimale(bin)}`, { corpo: 14, tinta: 'rosso' }));
  prims.push(S(190, 202, 'inf.zeriSaltati', { corpo: 9, tinta: 'tenue' }));
  registra('inf-binario', fig(380, 216, prims, 'inf.binarioDid'));
}

// ---------------------------------------------------------------------------
// 6. Dal decimale al binario: divisioni successive
// ---------------------------------------------------------------------------

{
  const n = DATI.daConvertire;
  const passi = divisioniSuccessive(n);
  const prims: Prim[] = [];
  prims.push(S(96, 14, 'inf.divisionePer2', { corpo: 9, tinta: 'tenue' }));
  prims.push(S(196, 14, 'inf.restoTitolo', { corpo: 9, tinta: 'tenue' }));
  passi.forEach((p, i) => {
    const y = 40 + i * 30;
    prims.push(L(96, y, `${p.dividendo} : 2 = ${p.quoziente}`, { corpo: 13 }));
    prims.push(box(182, y - 12, 210, y + 12, 'pienoRosso', 'rosso', 1.4));
    prims.push(L(196, y, String(p.resto), { corpo: 14, tinta: 'rosso' }));
  });
  const yUltimo = 40 + (passi.length - 1) * 30;
  prims.push(F(226, yUltimo + 10, 226, 30, 'verde', 2.2));
  prims.push(S(236, (40 + yUltimo) / 2, 'inf.leggiDalBasso', { ancora: 'inizio', tinta: 'verde' }));
  const risultato = passi.map((p) => p.resto).reverse().join('');
  prims.push(L(190, 172, `${n} → ${risultato}`, { corpo: 18, tinta: 'verde' }));
  prims.push(R(20, 192, 360, 192));
  prims.push(S(20, 215, 'inf.verifica', { corpo: 9, tinta: 'tenue', ancora: 'inizio' }));
  const pw = pesi(risultato.length);
  [...risultato].forEach((c, i) => {
    const x = 124 + i * 30;
    prims.push(L(x, 206, String(pw[i]), { corpo: 9, tinta: 'blu', peso: 'normale' }));
    prims.push(L(x, 224, c, { corpo: 13 }));
  });
  const somma = [...risultato].map((c, i) => (c === '1' ? pw[i] : 0));
  prims.push(L(222, 224, `= ${somma.join(' + ')} = ${decimale(risultato)}`, { corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  registra('inf-divisioni', fig(380, 238, prims, 'inf.divisioniDid'));
}

// ---------------------------------------------------------------------------
// 7. Come il computer scrive le lettere
// ---------------------------------------------------------------------------

// A, B, C, D in fila con i loro numeri ASCII: ogni lettera è la precedente
// più uno. In mezzo la parola della lezione, con la maiuscola e senza: per il
// computer sono numeri diversi.
{
  const prims: Prim[] = [S(190, 12, 'inf.ogniCarattere')];
  const lettere = DATI.lettere;
  lettere.forEach((ch, i) => {
    const x = 70 + i * 74;
    const ultima = i === lettere.length - 1;
    const tinta: Tinta = ultima ? 'rosso' : 'blu';
    prims.push(box(x - 22, 26, x + 22, 70, ultima ? 'pienoRosso' : 'pieno', tinta, 1.6));
    prims.push(L(x, 48, ch, { corpo: 22, tinta }));
    prims.push(L(x, 84, String(codiceAscii(ch)), { corpo: 12, tinta: ultima ? 'rosso' : 'base' }));
    prims.push(L(x, 100, binario(codiceAscii(ch), 7), { corpo: 9, tinta: 'tenue', peso: 'normale' }));
    if (i > 0) {
      prims.push(F(x - 50, 48, x - 24, 48, 'tenue', 1.2));
      prims.push(L(x - 37, 38, '+1', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
    }
  });
  const a = codiceAscii(lettere[0]);
  const d = codiceAscii(lettere[lettere.length - 1]);
  prims.push(L(181, 122, `${a} + ${d - a} = ${d}`, { corpo: 12, tinta: 'rosso' }));
  prims.push(S(181, 138, 'inf.treAvanti', { corpo: 9, tinta: 'rosso' }));
  prims.push(R(20, 152, 360, 152));
  prims.push(S(80, 170, 'inf.parolaMaiuscola', { corpo: 16, tinta: 'blu' }));
  prims.push(L(140, 170, '≠', { corpo: 16, tinta: 'rosso' }));
  prims.push(S(200, 170, 'inf.parolaMinuscola', { corpo: 16, tinta: 'viola' }));
  prims.push(S(80, 191, 'inf.codiceMaiuscola', { tinta: 'blu', peso: 'normale' }));
  prims.push(S(200, 191, 'inf.codiceMinuscola', { tinta: 'viola', peso: 'normale' }));
  prims.push(L(310, 170, 'A ≠ a', { corpo: 14 }));
  prims.push(L(310, 191, `${codiceAscii('A')} ≠ ${codiceAscii('a')}`, { peso: 'normale' }));
  prims.push(S(190, 212, 'inf.maiuscoleDiverse', { corpo: 9, tinta: 'tenue' }));
  prims.push(R(20, 226, 360, 226));
  prims.push(S(100, 242, 'inf.ascii128', { corpo: 9, tinta: 'blu' }));
  prims.push(S(282, 242, 'inf.unicode', { corpo: 9, tinta: 'verde' }));
  prims.push(L(282, 258, 'é ü ñ α ж', { corpo: 11, tinta: 'verde' }));
  registra('inf-ascii', fig(380, 268, prims, 'inf.asciiDid'));
}

// ---------------------------------------------------------------------------
// 8. Come il computer memorizza le immagini
// ---------------------------------------------------------------------------

// Un cuore di 8 × 8 pixel. Un pixel sotto la lente: per il computer è tre
// numeri, quanto rosso, quanto verde, quanto blu. Accanto la tabella dei
// colori-luce, e sotto il conto dell'esempio svolto.
{
  const mappa = DATI.cuore;
  const lato = 18;
  const x0 = 20;
  const y0 = 22;
  const prims: Prim[] = [...pixel(x0, y0, lato, mappa, { R: 'rosso' })];
  const [ri, ci] = DATI.pixelInLente;
  const px = x0 + ci * lato;
  const py = y0 + ri * lato;
  prims.push(box(px, py, px + lato, py + lato, undefined, 'blu', 2.4));
  prims.push(R(px + lato + 1, py + lato / 2, 184, 54, 'blu', 1.2, true));
  // Le iniziali dei tre colori-luce: in francese il verde è « vert », RVB.
  const canali: [string, Tinta][] = [['inf.canaleR', 'rosso'], ['inf.canaleG', 'verde'], ['inf.canaleB', 'blu']];
  canali.forEach(([k, tinta], j) => prims.push(S(274 + j * 40, 26, k, { corpo: 11, tinta })));
  DATI.rgb.forEach(([chiave, tinta, valori], i) => {
    const y = 54 + i * 24;
    prims.push(box(186, y - 8, 206, y + 8, tinta, 'base', 1));
    prims.push(S(212, y, chiave, { corpo: 9, ancora: 'inizio', peso: 'normale' }));
    valori.forEach((v, j) => prims.push(L(274 + j * 40, y, String(v))));
  });
  const righe = mappa.length;
  const colonne = mappa[0].length;
  prims.push(S(92, 180, 'inf.pixelParola', { testo: `${colonne} × ${righe} = ${righe * colonne}`, corpo: 9, tinta: 'tenue' }));
  prims.push(S(278, 176, 'inf.treNumeri', { corpo: 9, tinta: 'tenue' }));
  prims.push(R(20, 196, 360, 196));
  prims.push(S(190, 214, 'inf.contoPixel', { corpo: 11 }));
  prims.push(S(190, 234, 'inf.contoNumeri', { corpo: 11, tinta: 'rosso' }));
  registra('inf-pixel', fig(380, 248, prims, 'inf.pixelDid'));
}

// ---------------------------------------------------------------------------
// 9. I diagrammi di flusso: il massimo fra 3, 8 e 5
// ---------------------------------------------------------------------------

// Il diagramma dell'esempio svolto (FLUSSO), con i suoi due rombi da cui
// escono due frecce ciascuno. A destra i confronti passo per passo, calcolati,
// e la legenda dei simboli.
{
  const cx = 110;
  const prims: Prim[] = [];
  prims.push(...ovale(P(cx, 16), 84, 22, { chiave: 'inf.inizio', corpo: 9, tinta: 'verde' }));
  prims.push(F(cx, 28, cx, 36, 'base', 1.4));
  prims.push(...parallelogramma(P(cx, 50), 168, 26, { chiave: 'inf.leggiNumeri' }, 10));
  prims.push(F(cx, 64, cx, 70, 'base', 1.4));
  prims.push(...rettangolo(P(cx, 84), 176, 26, { chiave: 'inf.maxPrimo' }));
  prims.push(F(cx, 98, cx, 107, 'base', 1.4));
  prims.push(...rombo(P(cx, 134), 176, 52, { chiave: 'inf.altroNumero' }));
  prims.push(F(cx, 161, cx, 179, 'verde', 1.4));
  prims.push(S(cx + 10, 170, 'inf.si', { corpo: 9, tinta: 'verde', ancora: 'inizio' }));
  prims.push(...rombo(P(cx, 206), 176, 52, { chiave: 'inf.piuGrande' }));
  prims.push(F(cx, 233, cx, 252, 'verde', 1.4));
  prims.push(S(cx + 10, 243, 'inf.si', { corpo: 9, tinta: 'verde', ancora: 'inizio' }));
  prims.push(...rettangolo(P(cx, 266), 160, 26, { chiave: 'inf.maxNumero' }));
  // Il ritorno alla domanda: da « massimo = numero » e dal « no » del secondo rombo.
  prims.push(...percorso([P(cx + 80, 266), P(226, 266), P(226, 102), P(cx + 2, 102)], 'base', 1.4));
  prims.push(R(cx + 88, 206, 226, 206, 'rosso', 1.4));
  prims.push(S(212, 197, 'inf.no', { corpo: 9, tinta: 'rosso' }));
  // Il « no » del primo rombo: i numeri sono finiti.
  prims.push(...percorso([P(cx - 88, 134), P(10, 134), P(10, 314), P(38, 314)], 'rosso', 1.4));
  prims.push(S(16, 124, 'inf.no', { corpo: 9, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(...parallelogramma(P(cx, 314), 150, 26, { chiave: 'inf.scriviMax' }, 10));
  prims.push(F(cx, 328, cx, 342, 'base', 1.4));
  prims.push(...ovale(P(cx, 354), 84, 22, { chiave: 'inf.fine', corpo: 9, riempi: 'pienoRosso', bordo: 'rosso', tinta: 'rosso' }));
  // I confronti, passo per passo.
  const { confronti, massimo } = massimoPassoPasso(DATI.numeriMassimo);
  prims.push(box(244, 8, 372, 140, undefined, 'tenue', 1));
  prims.push(S(308, 20, 'inf.passoPasso'));
  prims.push(S(364, 36, 'inf.massimoFinora', { corpo: 8, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
  prims.push(S(252, 54, 'inf.primoNumero', { corpo: 9, ancora: 'inizio', peso: 'normale' }));
  prims.push(L(364, 54, `→ ${DATI.numeriMassimo[0]}`, { ancora: 'fine' }));
  confronti.forEach((c, i) => {
    const y = 76 + i * 22;
    prims.push(S(252, y, c.piuGrande ? 'inf.si' : 'inf.no', { testo: `${c.numero} > ${c.prima}?`, corpo: 9, ancora: 'inizio', tinta: c.piuGrande ? 'verde' : 'rosso' }));
    prims.push(L(364, y, `→ ${c.dopo}`, { ancora: 'fine' }));
  });
  prims.push(S(316, 124, 'inf.risultato', { ancora: 'fine', tinta: 'rosso' }));
  prims.push(L(322, 124, String(massimo), { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  // La legenda dei simboli, con i colori di ogni forma.
  prims.push(S(308, 160, 'inf.simboli', { corpo: 9, tinta: 'tenue' }));
  const legenda: [string, (c: Punto) => Prim[]][] = [
    ['inf.legOvale', (c) => ovale(c, 34, 16)],
    ['inf.legParall', (c) => parallelogramma(c, 34, 16, {}, 6)],
    ['inf.legRett', (c) => rettangolo(c, 32, 16)],
    ['inf.legRombo', (c) => rombo(c, 36, 22)],
  ];
  legenda.forEach(([k, forma], i) => {
    const y = 184 + i * 32;
    prims.push(...forma(P(266, y)));
    prims.push(S(290, y, k, { corpo: 9, ancora: 'inizio', peso: 'normale' }));
  });
  registra('inf-diagramma', fig(380, 372, prims, 'inf.diagrammaDid'));
}

// ---------------------------------------------------------------------------
// 10. Variabili: contenitori per i dati
// ---------------------------------------------------------------------------

// saldo = saldo + 20: si prende il valore, si fa il conto, lo si rimette nel
// contenitore. Il vecchio valore sparisce.
{
  const { prima, aggiunta } = DATI.saldo;
  const dopo = prima + aggiunta;
  const prims: Prim[] = [S(190, 14, 'inf.saldoIstruzione', { corpo: 11, tinta: 'blu' })];
  const contenitore = (x: number, valore: string, fondo: Tinta, tinta: Tinta): Prim[] => [
    box(x, 50, x + 76, 100, fondo, tinta, 1.8),
    box(x + 10, 34, x + 66, 50, fondo, tinta, 1.2),
    S(x + 38, 42, 'inf.saldo', { corpo: 9, tinta }),
    L(x + 38, 75, valore, { corpo: 18, tinta }),
  ];
  prims.push(...contenitore(16, String(prima), 'pieno', 'blu'));
  prims.push(F(94, 75, 136, 75, 'base', 1.6));
  prims.push(S(116, 64, 'inf.prendi', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  prims.push(box(140, 58, 240, 92, 'pienoOcra', 'ocra', 1.4));
  prims.push(L(190, 75, `${prima} + ${aggiunta} = ${dopo}`, { corpo: 11, tinta: 'ocra' }));
  prims.push(F(244, 75, 286, 75, 'base', 1.6));
  prims.push(S(264, 64, 'inf.rimetti', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  prims.push(...contenitore(288, String(dopo), 'pienoVerde', 'verde'));
  prims.push(L(326, 116, String(prima), { corpo: 11, tinta: 'grigio' }));
  prims.push(R(314, 116, 338, 116, 'rosso', 1.8));
  prims.push(S(368, 134, 'inf.vecchioSparisce', { corpo: 9, tinta: 'tenue', ancora: 'fine' }));
  prims.push(R(14, 150, 366, 150));
  prims.push(S(18, 172, 'inf.puntiPrima', { ancora: 'inizio' }));
  prims.push(F(86, 172, 104, 172, 'base', 1.4));
  prims.push(S(188, 172, 'inf.puntiIstruzione', { tinta: 'blu' }));
  prims.push(F(272, 172, 290, 172, 'base', 1.4));
  prims.push(S(296, 172, 'inf.puntiDopo', { ancora: 'inizio', tinta: 'verde' }));
  prims.push(S(190, 202, 'inf.ugualeMette', { corpo: 9 }));
  prims.push(S(190, 220, 'inf.nonEquazione', { corpo: 9, tinta: 'rosso' }));
  registra('inf-variabile', fig(380, 232, prims, 'inf.variabileDid'));
}

// ---------------------------------------------------------------------------
// 11. Istruzioni condizionali: se... altrimenti
// ---------------------------------------------------------------------------

// L'esempio svolto: 25 > 30 è falso, quindi il programma prende il ramo
// « altrimenti ». Il ramo è scelto dal conto, non a mano: la strada presa è
// verde e spessa, l'altra grigia e tratteggiata. Scrivere un risultato è un
// parallelogramma, come dice la lezione 9.
{
  const { valore, soglia } = DATI.temperatura;
  const vera = valore > soglia;
  const prims: Prim[] = [];
  prims.push(...parallelogramma(P(190, 20), 180, 26, { chiave: 'inf.temperaturaValore', corpo: 10 }, 10));
  prims.push(F(190, 34, 190, 54, 'base', 1.4));
  prims.push(...rombo(P(190, 88), 220, 64, { chiave: 'inf.temperaturaDomanda', corpo: 10 }));
  const ramoSi: Tinta = vera ? 'verde' : 'grigio';
  const ramoNo: Tinta = vera ? 'grigio' : 'verde';
  prims.push(...percorso([P(80, 88), P(52, 88), P(52, 150)], ramoSi, vera ? 2.2 : 1.2));
  prims.push(...percorso([P(300, 88), P(328, 88), P(328, 150)], ramoNo, vera ? 1.2 : 2.2));
  prims.push(S(66, 78, 'inf.si', { corpo: 9, tinta: ramoSi }));
  prims.push(S(314, 78, 'inf.no', { corpo: 9, tinta: ramoNo }));
  const esito = (x: number, chiave: string, scelto: boolean): Prim[] => parallelogramma(P(x, 166), 124, 30, scelto
    ? { chiave, corpo: 11, spessore: 2.2 }
    : { chiave, corpo: 11, vuoto: true, bordo: 'grigio', tinta: 'grigio', tratteggio: true, peso: 'normale' }, 10);
  prims.push(...esito(66, 'inf.caldo', vera));
  prims.push(...esito(314, 'inf.fresco', !vera));
  prims.push(S(190, 138, vera ? 'inf.vero' : 'inf.falso', { testo: `${valore} > ${soglia}`, tinta: 'rosso' }));
  prims.push(R(20, 196, 360, 196));
  prims.push(S(190, 214, 'inf.schemaSe', { corpo: 11 }));
  prims.push(S(190, 232, 'inf.veroFalso', { corpo: 9, tinta: 'tenue' }));
  registra('inf-se-altrimenti', fig(380, 244, prims, 'inf.seDid'));
}

// ---------------------------------------------------------------------------
// 12. Cicli: ripetere un'azione
// ---------------------------------------------------------------------------

// In alto « ripeti 5 volte »: cinque battiti, un numero fisso. Sotto il ciclo
// « mentre »: si ripete finché la risposta è sì, e passi = passi + 1 cambia la
// risposta a ogni giro; quando diventa no il ciclo finisce. I valori di passi
// vengono dal ciclo eseguito davvero (contaGiri).
{
  const prims: Prim[] = [S(190, 14, 'inf.ripetiCinque', { tinta: 'viola' })];
  const n = DATI.battiti;
  for (let i = 1; i <= n; i++) {
    const x = 110 + (i - 1) * 40;
    prims.push({ t: 'cerchio', c: P(x, 48), r: 13, riempi: 'pienoViola', bordo: 'viola', spessore: 1.6 });
    prims.push(L(x, 48, String(i), { corpo: 11, tinta: 'viola' }));
    if (i < n) prims.push(F(x + 14, 48, x + 25, 48, 'viola', 1.2));
  }
  prims.push(S(190, 80, 'inf.cinqueVolte', { corpo: 9, tinta: 'tenue' }));
  prims.push(R(20, 98, 360, 98));
  const m = DATI.passiMassimi;
  prims.push(S(190, 114, 'inf.mentreTitolo', { tinta: 'blu' }));
  prims.push(...rettangolo(P(190, 140), 120, 24, { chiave: 'inf.passiZero', corpo: 10 }));
  prims.push(F(190, 152, 190, 170, 'base', 1.4));
  prims.push(...rombo(P(190, 196), 160, 52, { chiave: 'inf.passiDomanda', corpo: 10 }));
  prims.push(F(190, 222, 190, 236, 'verde', 1.4));
  prims.push(S(200, 229, 'inf.si', { corpo: 9, tinta: 'verde', ancora: 'inizio' }));
  prims.push(box(105, 238, 275, 274, 'pieno', 'blu', 1.6));
  prims.push(S(190, 249, 'inf.avanza', { corpo: 9 }));
  prims.push(S(190, 264, 'inf.passiPiu1', { corpo: 9, peso: 'normale' }));
  prims.push(...percorso([P(275, 256), P(300, 256), P(300, 160), P(192, 160)], 'verde', 1.4));
  prims.push(...percorso([P(110, 196), P(52, 196), P(52, 235)], 'rosso', 1.4));
  prims.push(S(82, 186, 'inf.no', { corpo: 9, tinta: 'rosso' }));
  prims.push(...ovale(P(52, 248), 64, 22, { chiave: 'inf.fine', corpo: 9, riempi: 'pienoRosso', bordo: 'rosso', tinta: 'rosso' }));
  const giri = contaGiri(0, (p) => p < m);
  prims.push(S(150, 290, 'inf.valoriPassi', { corpo: 9, ancora: 'fine' }));
  prims.push(L(156, 290, Array.from({ length: giri + 1 }, (_, i) => i).join(' → '), { ancora: 'inizio' }));
  prims.push(S(190, 308, 'inf.rispostaNo', { corpo: 9 }));
  prims.push(S(190, 326, 'inf.cicloInfinito', { corpo: 9, tinta: 'rosso' }));
  registra('inf-cicli', fig(380, 338, prims, 'inf.cicliDid'));
}

// ---------------------------------------------------------------------------
// 13. Errori e debug
// ---------------------------------------------------------------------------

// I tre tipi di errore, ciascuno con il suo esempio. Sotto l'esempio svolto:
// « finché i < 10 » si ferma a 9, « finché i ≤ 10 » arriva a 10. I numeri
// stampati vengono dai due cicli eseguiti davvero.
{
  const prims: Prim[] = [];
  const carte: [number, string, string, Tinta, Tinta][] = [
    [6, 'inf.erroreSintassi', 'inf.nonParte', 'pienoRosso', 'rosso'],
    [131, 'inf.erroreEsecuzione', 'inf.siBlocca', 'pienoOcra', 'arancio'],
    [256, 'inf.erroreLogica', 'inf.risultatoSbagliato', 'pienoViola', 'viola'],
  ];
  for (const [x, titolo, sotto, riempi, bordo] of carte) {
    prims.push(box(x, 8, x + 118, 138, riempi, bordo, 1.6));
    prims.push(S(x + 59, 22, titolo, { tinta: bordo }));
    prims.push(S(x + 59, 38, sotto, { corpo: 9, peso: 'normale' }));
  }
  // Sintassi: manca la parentesi che chiude.
  prims.push(L(65, 74, 'print(5', { corpo: 14 }));
  prims.push(L(97, 92, '^', { corpo: 14, tinta: 'rosso' }));
  prims.push(S(65, 120, 'inf.parentesi', { corpo: 8, tinta: 'rosso' }));
  // Esecuzione: una divisione per zero.
  prims.push(L(190, 72, '10 : 0', { corpo: 16 }));
  prims.push({ t: 'path', d: 'M 196 84 L 186 98 L 194 98 L 184 112', bordo: 'arancio', spessore: 2.2 });
  prims.push(S(190, 124, 'inf.diviseZero', { corpo: 8, tinta: 'arancio' }));
  // Logica: la media di 10 e 20 data come 30, cioè la somma.
  const [a, b] = DATI.media;
  prims.push(S(315, 58, 'inf.mediaDi', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  prims.push(L(305, 80, `→ ${a + b}`, { corpo: 14, tinta: 'rosso' }));
  prims.push(...croce(P(345, 80), 5));
  prims.push(S(315, 104, 'inf.atteso', { tinta: 'verde' }));
  prims.push(S(315, 122, 'inf.haSommato', { corpo: 8, tinta: 'tenue', peso: 'normale' }));
  // Sbagliare di uno.
  const fino = DATI.contaFino;
  prims.push(S(190, 160, 'inf.sbagliareUno'));
  prims.push(S(372, 174, 'inf.stampati', { corpo: 8, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
  const righe: [string, number, number][] = [
    ['inf.minoreDi', contaGiri(1, (i) => i < fino), 190],
    ['inf.minoreUgualeDi', contaGiri(1, (i) => i <= fino), 220],
  ];
  for (const [chiave, stampati, y] of righe) {
    const giusto = stampati === fino;
    prims.push(S(12, y, chiave, { corpo: 9, ancora: 'inizio', tinta: giusto ? 'verde' : 'rosso' }));
    for (let k = 1; k <= fino; k++) {
      const x = 118 + (k - 1) * 23;
      const fatto = k <= stampati;
      prims.push(box(x - 10, y - 10, x + 10, y + 10, fatto ? 'pienoVerde' : undefined, fatto ? 'verde' : 'rosso', 1.2, !fatto));
      prims.push(L(x, y, String(k), { corpo: 9, tinta: fatto ? 'verde' : 'rosso' }));
    }
    prims.push(L(362, y, String(stampati), { corpo: 12, tinta: giusto ? 'verde' : 'rosso' }));
  }
  prims.push(S(190, 250, 'inf.casiLimite', { corpo: 8.5, tinta: 'tenue' }));
  registra('inf-errori', fig(380, 262, prims, 'inf.erroriDid'));
}

// ---------------------------------------------------------------------------
// 14. Reti e indirizzi
// ---------------------------------------------------------------------------

// La rete di casa: il router collega i dispositivi fra loro e con internet.
// Stessa rete, ma ognuno ha il suo numero.
{
  const prims: Prim[] = [];
  prims.push({ t: 'path', d: 'M 150 50 Q 136 50 138 38 Q 140 26 154 28 Q 160 14 178 18 Q 192 8 206 18 Q 224 14 228 30 Q 244 32 240 44 Q 238 52 226 50 Z', riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  prims.push(S(190, 36, 'inf.internet', { tinta: 'blu' }));
  prims.push(R(190, 52, 190, 96, 'blu', 2));
  prims.push(box(10, 78, 370, 246, undefined, 'grigio', 1.2, true));
  prims.push(S(18, 92, 'inf.reteCasa', { corpo: 9, tinta: 'grigio', ancora: 'inizio' }));
  const dispositivi: [number, string, string][] = [
    [70, 'inf.computer', DATI.ip.dispositivi[0]], [190, 'inf.stampante', DATI.ip.dispositivi[1]], [310, 'inf.telefono', DATI.ip.dispositivi[2]],
  ];
  for (const [x, chiave, ip] of dispositivi) {
    prims.push(R(190, 124, x, 166, 'grigio', 1.4));
    prims.push(S(x, 220, chiave, { corpo: 9 }));
    prims.push(L(x, 234, ip, { corpo: 9, tinta: 'blu' }));
  }
  prims.push(box(150, 98, 230, 124, 'pienoViola', 'viola', 1.6));
  prims.push(R(160, 98, 154, 84, 'viola', 1.8));
  prims.push(R(220, 98, 226, 84, 'viola', 1.8));
  prims.push(S(190, 111, 'inf.router', { tinta: 'viola' }));
  prims.push(L(238, 111, DATI.ip.router, { corpo: 9, tinta: 'viola', ancora: 'inizio' }));
  // Il portatile.
  prims.push(box(48, 168, 92, 196, 'pieno', 'base', 1.4));
  prims.push({ t: 'poly', punti: [P(40, 196), P(100, 196), P(104, 204), P(36, 204)], riempi: 'grigio', bordo: 'base', spessore: 1.2, chiusa: true });
  // La stampante.
  prims.push(box(178, 166, 202, 176, 'chiaro', 'base', 1.2));
  prims.push(box(166, 174, 214, 196, 'grigio', 'base', 1.4));
  prims.push(box(178, 194, 202, 206, 'chiaro', 'base', 1.2));
  // Il telefono.
  prims.push(box(296, 166, 324, 206, 'pieno', 'base', 1.6));
  prims.push(R(306, 200, 314, 200, 'base', 1.6));
  prims.push(S(190, 258, 'inf.stessaRete', { corpo: 9, tinta: 'verde' }));
  registra('inf-rete-casa', fig(380, 270, prims, 'inf.reteDid'));
}

// ---------------------------------------------------------------------------
// 15. Internet e web non sono la stessa cosa
// ---------------------------------------------------------------------------

// In alto internet, la rete; sopra ci viaggiano molti servizi, e il web è uno
// di questi. In basso un indirizzo web smontato pezzo per pezzo.
{
  const prims: Prim[] = [S(190, 12, 'inf.internetRete', { tinta: 'blu' })];
  const nodi: Punto[] = [P(30, 64), P(92, 40), P(168, 62), P(240, 38), P(312, 60), P(352, 96), P(128, 96), P(270, 98)];
  const archi: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [6, 2], [2, 7], [7, 4], [6, 7], [5, 7], [1, 6]];
  for (const [a, b] of archi) prims.push(R(nodi[a].x, nodi[a].y, nodi[b].x, nodi[b].y, 'blu', 1.4));
  for (const p of nodi) prims.push({ t: 'cerchio', c: p, r: 5, riempi: 'pieno', bordo: 'blu', spessore: 1.4 });
  const servizi = ['inf.web', 'inf.posta', 'inf.videochiamate', 'inf.messaggi', 'inf.giochi'];
  servizi.forEach((k, i) => {
    const x = 42 + i * 74;
    const web = i === 0;
    prims.push(R(x, 114, x, 104, 'grigio', 1, true));
    prims.push(box(x - 34, 114, x + 34, 138, web ? 'pienoVerde' : undefined, web ? 'verde' : 'grigio', web ? 2 : 1.2));
    prims.push(S(x, 126, k, { corpo: 8.5, tinta: web ? 'verde' : 'base' }));
  });
  prims.push(S(190, 154, 'inf.webUnoDeiServizi', { corpo: 9 }));
  prims.push(R(14, 170, 366, 170));
  prims.push(S(190, 186, 'inf.indirizzoWeb'));
  const pezzi: [number, number, string | null, string, Tinta | undefined, Tinta][] = [
    [24, 74, null, 'www.', undefined, 'grigio'],
    [78, 170, 'inf.urlNome', '', 'pieno', 'blu'],
    [174, 220, null, '.ch', 'pienoRosso', 'rosso'],
    [224, 338, 'inf.urlPagina', '', 'pienoVerde', 'verde'],
  ];
  for (const [x0, x1, chiave, testo, fondo, tinta] of pezzi) {
    prims.push(box(x0, 200, x1, 228, fondo, tinta, 1.6));
    prims.push(chiave ? S((x0 + x1) / 2, 214, chiave, { corpo: 13, tinta }) : L((x0 + x1) / 2, 214, testo, { corpo: 13, tinta }));
  }
  prims.push(S(124, 242, 'inf.urlNomeSpiega', { corpo: 8.5, tinta: 'blu', peso: 'normale' }));
  prims.push(S(197, 256, 'inf.urlChSpiega', { corpo: 8.5, tinta: 'rosso', peso: 'normale' }));
  prims.push(S(281, 242, 'inf.urlPaginaSpiega', { corpo: 8.5, tinta: 'verde', peso: 'normale' }));
  prims.push(S(190, 276, 'inf.web1989', { corpo: 9, tinta: 'tenue' }));
  registra('inf-internet-web', fig(380, 288, prims, 'inf.internetWebDid'));
}

// ---------------------------------------------------------------------------
// 16. Pacchetti, client e server
// ---------------------------------------------------------------------------

// Il client chiede, il server risponde a pacchetti numerati che prendono
// strade diverse; una strada è interrotta e si passa da un'altra. Arrivano
// in disordine e vengono rimessi in fila con i numeri.
{
  const N = RETE.nodi;
  const prims: Prim[] = [];
  prims.push(S(190, 14, 'inf.richiesta', { corpo: 9, tinta: 'tenue' }));
  prims.push(F(318, 26, 66, 26, 'tenue', 1.2));
  // Il server: un armadio di computer, sempre acceso.
  prims.push(box(14, 52, 62, 136, 'pieno', 'base', 1.6));
  for (const y of [64, 86, 108]) {
    prims.push(box(20, y, 56, y + 16, 'chiaro', 'base', 1));
    prims.push({ t: 'cerchio', c: P(50, y + 8), r: 2, riempi: 'verde', bordo: 'verde', spessore: 1 });
  }
  prims.push(S(38, 150, 'inf.server'));
  prims.push(S(38, 164, 'inf.risponde', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  // Il client: un portatile con il browser.
  prims.push(box(322, 74, 366, 102, 'pieno', 'base', 1.4));
  prims.push({ t: 'poly', punti: [P(314, 102), P(374, 102), P(378, 110), P(310, 110)], riempi: 'grigio', bordo: 'base', spessore: 1.2, chiusa: true });
  prims.push(S(344, 150, 'inf.client'));
  prims.push(S(344, 164, 'inf.chiede', { corpo: 9, tinta: 'tenue', peso: 'normale' }));
  // I collegamenti; uno è interrotto.
  const [ia, ib] = RETE.interrotto;
  const rotto = (a: string, b: string) => (a === ia && b === ib) || (a === ib && b === ia);
  for (const [a, b] of RETE.collegamenti) prims.push(R(N[a].x, N[a].y, N[b].x, N[b].y, rotto(a, b) ? 'rosso' : 'grigio', 1.4, rotto(a, b)));
  for (const r of RETE.router) prims.push({ t: 'cerchio', c: N[r], r: 7, riempi: 'pieno', bordo: 'grigio', spessore: 1.4 });
  const meta = P((N[ia].x + N[ib].x) / 2, (N[ia].y + N[ib].y) / 2);
  prims.push(...croce(meta, 5));
  prims.push(S(meta.x, meta.y - 15, 'inf.stradaInterrotta', { corpo: 8, tinta: 'rosso', peso: 'normale' }));
  for (const pk of RETE.pacchetti) {
    const [a, b] = pk.tratto;
    const c = P((N[a].x + N[b].x) / 2, (N[a].y + N[b].y) / 2);
    prims.push(box(c.x - 8, c.y - 7, c.x + 8, c.y + 7, 'pieno', 'blu', 1.4));
    prims.push(L(c.x, c.y, String(pk.numero), { corpo: 9, tinta: 'blu' }));
  }
  prims.push(R(14, 182, 366, 182));
  const arrivo = DATI.arrivo;
  const fila = (y: number, numeri: number[], riempi: Tinta, tinta: Tinta) => numeri.forEach((num, i) => {
    const x = 172 + i * 22;
    prims.push(box(x - 8, y - 8, x + 8, y + 8, riempi, tinta, 1.2));
    prims.push(L(x, y, String(num), { corpo: 9, tinta }));
  });
  prims.push(S(150, 202, 'inf.arrivano', { corpo: 9, ancora: 'fine' }));
  fila(202, arrivo, 'pieno', 'blu');
  prims.push(F(254, 202, 254, 228, 'verde', 1.4));
  prims.push(S(150, 232, 'inf.rimessiInFila', { corpo: 9, ancora: 'fine', tinta: 'verde' }));
  fila(232, [...arrivo].sort((x, y) => x - y), 'pienoVerde', 'verde');
  prims.push(S(190, 256, 'inf.ogniPacchetto', { corpo: 9, tinta: 'tenue' }));
  registra('inf-pacchetti', fig(380, 268, prims, 'inf.pacchettiDid'));
}

// ---------------------------------------------------------------------------
// 17. Password e autenticazione
// ---------------------------------------------------------------------------

// Quanto tempo serve a provare TUTTE le password di sole lettere minuscole, a
// 10 milioni di tentativi al secondo: ogni lettera in più moltiplica per 26.
// I tempi scritti nelle quattro lingue sono controllati dal test con
// secondiPerProvarle(). Sotto i due esempi della lezione, nella lingua di chi
// legge.
{
  const { lunghezze, lettere } = DATI.password;
  const prims: Prim[] = [S(190, 12, 'inf.provareTutte'), S(190, 28, 'inf.alSecondo', { corpo: 9, tinta: 'tenue', peso: 'normale' })];
  const tinte: [Tinta, Tinta][] = [['pienoRosso', 'rosso'], ['pienoOcra', 'ocra'], ['pienoVerde', 'verde']];
  lunghezze.forEach((n, i) => {
    const y = 54 + i * 32;
    const [riempi, bordo] = tinte[i];
    prims.push(L(20, y, String(n), { corpo: 12, tinta: bordo }));
    for (let k = 0; k < n; k++) {
      const x = 36 + k * 11;
      prims.push(box(x, y - 7, x + 10, y + 7, riempi, bordo, 1));
      prims.push(L(x + 5, y, lettere[k], { corpo: 8, tinta: bordo, peso: 'normale' }));
    }
    prims.push(S(222, y, `inf.tempo${n}`, { corpo: 9, tinta: bordo, ancora: 'inizio' }));
  });
  prims.push(S(190, 150, 'inf.per26', { corpo: 9, tinta: 'tenue' }));
  prims.push(R(14, 166, 366, 166));
  const carta = (x0: number, x1: number, chiavi: [string, string, string, string], riempi: Tinta, tinta: Tinta, corpoPw: number) => {
    const cx = (x0 + x1) / 2;
    prims.push(box(x0, 178, x1, 256, riempi, tinta, 1.4));
    prims.push(S(cx, 190, chiavi[0], { corpo: 8.5, tinta }));
    prims.push(S(cx, 208, chiavi[1], { corpo: corpoPw, tinta }));
    prims.push(S(cx, 226, chiavi[2], { corpo: 9, peso: 'normale' }));
    prims.push(S(cx, 242, chiavi[3], { corpo: 9, peso: 'normale' }));
  };
  carta(8, 186, ['inf.debole', 'inf.pwDebole', 'inf.debole1', 'inf.debole2'], 'pienoRosso', 'rosso', 12);
  carta(194, 372, ['inf.forte', 'inf.pwForte', 'inf.forte1', 'inf.forte2'], 'pienoVerde', 'verde', 10);
  registra('inf-password', fig(380, 266, prims, 'inf.passwordDid'));
}

// ---------------------------------------------------------------------------
// 18. Dati personali e impronta digitale
// ---------------------------------------------------------------------------

// Quattro dati innocui, messi insieme, dicono dove abiti e quando la casa è
// vuota. Sotto l'esempio svolto: una torcia che chiede permessi che non le
// servono.
{
  const { ore, minuti, durata } = DATI.corsa;
  const prims: Prim[] = [S(190, 12, 'inf.datiInsieme')];
  const carte: [number, string][] = [[49, 'inf.ogniMattina'], [143, 'inf.aCheOra'], [237, 'inf.dove'], [331, 'inf.perQuanto']];
  carte.forEach(([x, k], i) => {
    prims.push(box(x - 43, 24, x + 43, 84, 'pieno', 'blu', 1.2));
    prims.push(S(x, 74, k, { corpo: 8.5, tinta: 'blu' }));
    prims.push(F(x, 86, 190 + (i - 1.5) * 14, 102, 'tenue', 1.2));
  });
  // Ogni mattina: una settimana, con il sole ogni giorno.
  for (let g = 0; g < 7; g++) {
    const x = 22 + g * 9;
    prims.push(box(x - 4, 38, x + 4, 56, 'chiaro', 'blu', 1));
    prims.push({ t: 'cerchio', c: P(x, 47), r: 2.4, riempi: 'giallo', bordo: 'ocra', spessore: 0.8 });
  }
  // A che ora: l'orologio segna l'ora della corsa.
  prims.push(...orologino(P(143, 46), 14, ore, minuti));
  // Dove: lo spillo della carta.
  prims.push({ t: 'path', d: 'M 237 62 Q 225 48 225 42 Q 225 30 237 30 Q 249 30 249 42 Q 249 48 237 62 Z', riempi: 'rosso', bordo: 'rosso', spessore: 1.2 });
  prims.push({ t: 'cerchio', c: P(237, 42), r: 4, riempi: 'chiaro', bordo: 'chiaro', spessore: 1 });
  // Per quanto: il cronometro, con lo spicchio dei minuti passati, in senso
  // orario dalle 12 (45 minuti sono tre quarti di giro).
  const cr = P(331, 47);
  prims.push(box(327, 29, 335, 33, 'grigio', 'base', 1));
  prims.push({ t: 'cerchio', c: cr, r: 13, riempi: 'chiaro', bordo: 'base', spessore: 1.6 });
  const giro = durata * 6;
  const spicchio: Punto[] = [cr];
  for (let g = 0; g <= giro; g += 15) spicchio.push(P(tondo(cr.x + 11 * Math.sin((g * Math.PI) / 180)), tondo(cr.y - 11 * Math.cos((g * Math.PI) / 180))));
  prims.push({ t: 'poly', punti: spicchio, riempi: 'pienoRosso', bordo: 'rosso', spessore: 0.8, chiusa: true });
  prims.push(R(cr.x, cr.y, tondo(cr.x + 11 * Math.sin((giro * Math.PI) / 180)), tondo(cr.y - 11 * Math.cos((giro * Math.PI) / 180)), 'rosso', 1.8));
  // La casa.
  prims.push({ t: 'poly', punti: [P(166, 126), P(190, 106), P(214, 126)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6, chiusa: true });
  prims.push(box(172, 126, 208, 152, 'pienoRosso', 'rosso', 1.6));
  prims.push(box(185, 136, 195, 152, 'chiaro', 'rosso', 1.2));
  prims.push(S(190, 166, 'inf.doveAbiti', { corpo: 9, tinta: 'rosso' }));
  prims.push(R(14, 180, 366, 180));
  // La torcia nel telefono.
  prims.push(box(24, 192, 64, 254, 'pieno', 'base', 1.6));
  prims.push({ t: 'poly', punti: [P(38, 214), P(50, 214), P(48, 236), P(40, 236)], riempi: 'grigio', bordo: 'base', spessore: 1, chiusa: true });
  prims.push({ t: 'poly', punti: [P(36, 206), P(52, 206), P(50, 214), P(38, 214)], riempi: 'giallo', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push(S(80, 196, 'inf.appTorcia', { corpo: 9, ancora: 'inizio' }));
  const permessi: [string, boolean][] = [['inf.permFlash', true], ['inf.permContatti', false], ['inf.permPosizione', false]];
  permessi.forEach(([k, serve], i) => {
    const y = 216 + i * 18;
    if (serve) prims.push(spunta(P(92, y), 5));
    else prims.push(...croce(P(92, y), 4.5));
    prims.push(S(104, y, k, { corpo: 9, ancora: 'inizio', tinta: serve ? 'verde' : 'rosso' }));
  });
  prims.push(S(292, 222, 'inf.scopoDati1', { corpo: 9 }));
  prims.push(S(292, 238, 'inf.scopoDati2', { corpo: 9, tinta: 'rosso' }));
  registra('inf-impronta', fig(380, 262, prims, 'inf.improntaDid'));
}

// ---------------------------------------------------------------------------
// 19. Valutare una fonte online
// ---------------------------------------------------------------------------

// Le quattro domande puntano ai pezzi della pagina dove si trova la
// risposta: l'autore, le fonti citate, la data, chi vende qualcosa. Sotto la
// tecnica del confronto: fonti indipendenti dicono la stessa cosa con parole
// diverse; lo stesso testo copiato ovunque è un segnale d'allarme.
{
  const prims: Prim[] = [];
  prims.push(box(120, 10, 260, 186, undefined, 'base', 1.6));
  prims.push(box(120, 10, 260, 26, 'pieno', 'base', 1.2));
  for (const x of [128, 136, 144]) prims.push({ t: 'cerchio', c: P(x, 18), r: 2.5, riempi: 'grigio', bordo: 'grigio', spessore: 1 });
  prims.push(box(152, 14, 252, 22, undefined, 'grigio', 1));
  prims.push(box(130, 36, 236, 46, 'blu', 'blu', 1));
  prims.push({ t: 'cerchio', c: P(134, 59), r: 4, riempi: 'grigio', bordo: 'grigio', spessore: 1 });
  prims.push({ t: 'path', d: 'M 127 71 Q 134 62 141 71 Z', riempi: 'grigio', bordo: 'grigio', spessore: 1 });
  prims.push(R(146, 64, 196, 64, 'grigio', 2.4));
  prims.push(box(224, 56, 244, 74, undefined, 'base', 1.2));
  prims.push(box(224, 56, 244, 61, 'rosso', 'rosso', 1));
  for (const y of [86, 96, 106, 116, 126]) prims.push(R(130, y, y === 126 ? 200 : 250, y, 'tenue', 2.2));
  prims.push(L(138, 144, '[1]', { corpo: 9, tinta: 'verde' }));
  prims.push(R(152, 144, 230, 144, 'verde', 1.6, true));
  prims.push(box(200, 156, 250, 178, 'pienoRosso', 'rosso', 1.4));
  prims.push(L(225, 167, '%', { corpo: 12, tinta: 'rosso' }));
  const domande: [string, number, number, Punto, Tinta, Ancora][] = [
    ['inf.chiLoDice', 108, 62, P(124, 62), 'blu', 'fine'],
    ['inf.comeLoSa', 108, 144, P(128, 144), 'verde', 'fine'],
    ['inf.quandoLoDice', 272, 65, P(247, 65), 'ocra', 'inizio'],
    ['inf.percheLoDice', 272, 167, P(253, 167), 'rosso', 'inizio'],
  ];
  for (const [k, x, y, verso, tinta, ancora] of domande) {
    prims.push(S(x, y, k, { corpo: 9, tinta, ancora }));
    prims.push(R(ancora === 'fine' ? x + 2 : x - 2, y, verso.x, verso.y, tinta, 1.2));
  }
  prims.push(R(14, 200, 366, 200));
  // Tre fonti indipendenti: righe diverse, cioè parole diverse.
  const righeDiverse: number[][] = [[18, 12, 16], [14, 18, 10], [16, 10, 18]];
  righeDiverse.forEach((lunghe, i) => {
    const x = 22 + i * 36;
    prims.push(...foglio(x, 210, 26, 34, { riempi: 'pienoVerde', bordo: 'verde' }));
    lunghe.forEach((l, j) => prims.push(R(x + 4, 222 + j * 7, x + 4 + l, 222 + j * 7, 'verde', 1.4)));
  });
  prims.push(spunta(P(146, 226), 6));
  prims.push(S(96, 260, 'inf.fontiIndipendenti', { corpo: 9, tinta: 'verde' }));
  // Lo stesso testo copiato ovunque: righe identiche.
  for (let i = 0; i < 5; i++) {
    const x = 208 + i * 30;
    prims.push(...foglio(x, 210, 24, 34, { riempi: 'pienoRosso', bordo: 'rosso' }));
    [16, 10, 14].forEach((l, j) => prims.push(R(x + 4, 222 + j * 7, x + 4 + l, 222 + j * 7, 'rosso', 1.4)));
  }
  prims.push({ t: 'cerchio', c: P(366, 226), r: 7, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.2 });
  prims.push(L(366, 226, '!', { tinta: 'rosso' }));
  prims.push(S(282, 260, 'inf.testoCopiato', { corpo: 9, tinta: 'rosso' }));
  registra('inf-fonti', fig(380, 272, prims, 'inf.fontiDid'));
}

// ---------------------------------------------------------------------------
// 20. Che cos'è l'intelligenza artificiale
// ---------------------------------------------------------------------------

// In alto il programma tradizionale: le regole le scrive il programmatore. In
// basso l'apprendimento automatico: dagli esempi etichettati il programma
// ricava le regole da sé, e risponde con un « forse », non con una certezza.
// In fondo i tre limiti della lezione. Le foto sono cartoncini bianchi: dentro
// solo disegni, nessuna scritta.
{
  const gatto = (cx: number, cy: number): Prim[] => [
    { t: 'poly', punti: [P(cx - 9, cy - 3), P(cx - 8, cy - 14), P(cx - 2, cy - 8)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2, chiusa: true },
    { t: 'poly', punti: [P(cx + 9, cy - 3), P(cx + 8, cy - 14), P(cx + 2, cy - 8)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2, chiusa: true },
    { t: 'cerchio', c: P(cx, cy), r: 9, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 },
    { t: 'cerchio', c: P(cx - 3.5, cy - 1.5), r: 1.3, riempi: 'base', bordo: 'base', spessore: 0.6 },
    { t: 'cerchio', c: P(cx + 3.5, cy - 1.5), r: 1.3, riempi: 'base', bordo: 'base', spessore: 0.6 },
    R(cx - 2, cy + 3, cx - 10, cy + 2, 'ocra', 0.8),
    R(cx + 2, cy + 3, cx + 10, cy + 2, 'ocra', 0.8),
  ];
  // Il cane: orecchie lunghe e cadenti invece che a punta.
  const cane = (cx: number, cy: number): Prim[] => [
    { t: 'cerchio', c: P(cx, cy), r: 9, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 },
    { t: 'ellisse', c: P(cx - 9, cy + 1), rx: 3.5, ry: 7, riempi: 'ocra', bordo: 'ocra', spessore: 1 },
    { t: 'ellisse', c: P(cx + 9, cy + 1), rx: 3.5, ry: 7, riempi: 'ocra', bordo: 'ocra', spessore: 1 },
    { t: 'cerchio', c: P(cx - 3.5, cy - 2), r: 1.3, riempi: 'base', bordo: 'base', spessore: 0.6 },
    { t: 'cerchio', c: P(cx + 3.5, cy - 2), r: 1.3, riempi: 'base', bordo: 'base', spessore: 0.6 },
    { t: 'cerchio', c: P(cx, cy + 3.5), r: 2, riempi: 'base', bordo: 'base', spessore: 0.6 },
  ];
  const prims: Prim[] = [S(14, 14, 'inf.programmaClassico', { ancora: 'inizio', tinta: 'blu' })];
  prims.push(...rettangolo(P(64, 38), 100, 22, { chiave: 'inf.regole', corpo: 9 }));
  prims.push(...rettangolo(P(64, 66), 100, 22, { chiave: 'inf.dati', corpo: 9, riempi: 'pienoOcra', bordo: 'ocra' }));
  prims.push(F(116, 40, 146, 49, 'blu', 1.4));
  prims.push(F(116, 64, 146, 55, 'blu', 1.4));
  prims.push(...rettangolo(P(196, 52), 96, 30, { chiave: 'inf.programma', corpo: 10, tinta: 'blu' }));
  prims.push(F(246, 52, 276, 52, 'blu', 1.4));
  prims.push(...rettangolo(P(322, 52), 88, 30, { chiave: 'inf.risposte', corpo: 10, riempi: 'pienoVerde', bordo: 'verde' }));
  prims.push(S(190, 92, 'inf.regoleUomo', { corpo: 8.5, tinta: 'tenue', peso: 'normale' }));
  prims.push(R(14, 106, 366, 106));
  prims.push(S(14, 120, 'inf.apprendimento', { ancora: 'inizio', tinta: 'viola' }));
  const esempi: [number, boolean][] = [[34, true], [76, true], [124, false], [166, false]];
  for (const [x, eGatto] of esempi) {
    prims.push(box(x - 18, 134, x + 18, 166, 'chiaro', eGatto ? 'verde' : 'rosso', 1.4));
    prims.push(...(eGatto ? gatto(x, 152) : cane(x, 151)));
  }
  prims.push(S(55, 180, 'inf.gatto', { corpo: 8.5, tinta: 'verde' }));
  prims.push(S(145, 180, 'inf.nonGatto', { corpo: 8.5, tinta: 'rosso' }));
  prims.push(F(190, 150, 206, 150, 'viola', 1.6));
  prims.push(box(208, 132, 298, 168, 'pienoViola', 'viola', 1.4));
  prims.push(S(253, 144, 'inf.ricava1', { corpo: 9, tinta: 'viola' }));
  prims.push(S(253, 158, 'inf.ricava2', { corpo: 9, tinta: 'viola' }));
  prims.push(F(300, 150, 316, 150, 'viola', 1.6));
  prims.push(box(320, 134, 364, 166, 'chiaro', 'viola', 1.4, true));
  prims.push(...gatto(342, 152));
  prims.push(S(330, 180, 'inf.gattoForse', { corpo: 8.5, tinta: 'viola' }));
  ['inf.limiteEsempi', 'inf.limiteSignificato', 'inf.limiteSicuro'].forEach((k, i) => {
    const y = 206 + i * 20;
    prims.push({ t: 'cerchio', c: P(22, y), r: 7, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.2 });
    prims.push(L(22, y, '!', { tinta: 'rosso' }));
    prims.push(S(36, y, k, { corpo: 9, ancora: 'inizio' }));
  });
  registra('inf-ia', fig(380, 260, prims, 'inf.iaDid'));
}
