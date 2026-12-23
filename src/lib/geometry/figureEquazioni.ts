// Le figure dei capitoli « Equazioni, disequazioni e sistemi » e « Problemi ».
//
// L'idea che le tiene insieme è la bilancia: un'equazione è un'uguaglianza
// che resta vera se si fa la stessa cosa a tutte e due le parti. Le bilance
// di queste figure SOMMANO i pesi e si inclinano da sole: se un conto della
// figura fosse sbagliato, la bilancia penderebbe e il test se ne accorgerebbe.
// Le soluzioni scritte sono calcolate dalle equazioni, non battute a mano.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { bilanciaPesi, classificaLineare, mcm, multipli, risolviLineare, scriviLineare, type Peso } from './equazioni';
import { numero, retta, type Retta } from './numeri';
import { piano } from './piano';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// Un peso con l'incognita, che vale quanto la soluzione.
const pesoX = (x: number): Peso => ({ testo: 'x', valore: x, incognita: true });
const pesoN = (n: number): Peso => ({ testo: numero(n), valore: n });

// Una semiretta sulla retta dei numeri: tratto spesso sull'asse fino al bordo,
// con la punta che dice « e così via ».
function semiretta(r: Retta, da: number, verso: 1 | -1, tinta: Tinta): Prim[] {
  const fine = verso > 0 ? r.a : r.da;
  const x0 = r.X(da);
  const x1 = r.X(fine) + verso * 10;
  return [
    { t: 'linea', da: P(x0, r.y), a: P(x1 - verso * 6, r.y), tinta, spessore: 5 },
    { t: 'freccia', da: P(x1 - verso * 12, r.y), a: P(x1 + verso * 2, r.y), tinta, spessore: 3 },
  ];
}

// ---------------------------------------------------------------------------
// 42. L'equazione è una bilancia in equilibrio
// ---------------------------------------------------------------------------

// 2x + 5 = 17. Tolti 5 da tutte e due le parti resta 2x = 12; divisi tutti e
// due i piatti a metà resta x = 6. La bilancia non pende mai, ed è proprio
// questo il punto: ogni passo lascia vera l'uguaglianza.
{
  const prims: Prim[] = [];
  const x = risolviLineare(2, 5, 17);
  const righe: { sx: Peso[]; dx: Peso[]; scritta: string; passo?: string }[] = [
    { sx: [pesoX(x), pesoX(x), pesoN(5)], dx: [pesoN(17)], scritta: scriviLineare(2, 5, 17) },
    { sx: [pesoX(x), pesoX(x)], dx: [pesoN(12)], scritta: scriviLineare(2, 0, 12), passo: '− 5' },
    { sx: [pesoX(x)], dx: [pesoN(x)], scritta: `x = ${numero(x)}`, passo: ': 2' },
  ];
  righe.forEach((r, i) => {
    const cy = 30 + i * 100;
    prims.push(...bilanciaPesi(96, cy, 96, r.sx, r.dx));
    prims.push({ t: 'testo', p: P(206, cy + 34), testo: r.scritta, corpo: 18, peso: 'forte', tinta: i === righe.length - 1 ? 'verde' : 'base', ancora: 'inizio' });
    if (r.passo) {
      // Il passo sta fra la riga di sopra e questa: vale per entrambi i piatti.
      prims.push({ t: 'testo', p: P(206, cy - 22), testo: r.passo, corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
      prims.push({ t: 'testo', p: P(246, cy - 22), chiave: 'mat.dueLati', testo: '', corpo: 10, tinta: 'rosso', ancora: 'inizio' });
    }
  });
  registra('mat-bilancia-equazione', fig(380, 304, prims, 'mat.bilanciaDid'));
}

// ---------------------------------------------------------------------------
// 43. I due principi: trasformare senza cambiare la soluzione
// ---------------------------------------------------------------------------

// x + 5 = 3x. Prima si toglie x da tutte e due le parti (primo principio),
// poi si divide tutto per 2 (secondo principio). Le operazioni stanno in rosso
// sotto ciascun lato: si vede che sono le stesse a sinistra e a destra.
{
  const prims: Prim[] = [];
  const uguale = 190;
  const riga = (y: number, sx: string, dx: string, tinta: Tinta, corpo: number, conUguale = true) => {
    prims.push({ t: 'testo', p: P(uguale - 14, y), testo: sx, corpo, peso: 'forte', tinta, ancora: 'fine' });
    // Nelle righe delle operazioni l uguale non c è: « − x = − x » sembrerebbe
    // un equazione, mentre dice solo « togli x da tutte e due le parti ».
    if (conUguale) prims.push({ t: 'testo', p: P(uguale, y), testo: '=', corpo, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(uguale + 14, y), testo: dx, corpo, peso: 'forte', tinta, ancora: 'inizio' });
  };
  const principio = (y: number, n: string) => {
    prims.push({ t: 'cerchio', c: P(44, y), r: 11, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6 });
    prims.push({ t: 'testo', p: P(44, y), testo: n, corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  };
  riga(42, 'x + 5', '3x', 'base', 18);
  riga(74, '− x', '− x', 'rosso', 14, false);
  principio(74, '1');
  riga(108, '5', '2x', 'base', 18);
  riga(140, ': 2', ': 2', 'rosso', 14, false);
  principio(140, '2');
  riga(176, '5/2', 'x', 'verde', 18);
  prims.push({ t: 'linea', da: P(28, 196), a: P(352, 196), tinta: 'tenue', spessore: 1 });
  principio(222, '1');
  prims.push({ t: 'testo', p: P(64, 222), chiave: 'mat.principio1', testo: '', corpo: 10, ancora: 'inizio' });
  principio(250, '2');
  prims.push({ t: 'testo', p: P(64, 250), chiave: 'mat.principio2', testo: '', corpo: 10, ancora: 'inizio' });
  registra('mat-due-principi', fig(380, 266, prims, 'mat.principiDid'));
}

// ---------------------------------------------------------------------------
// 44. Verificare: sostituire, calcolare, confrontare
// ---------------------------------------------------------------------------

// x = 4 in 3x − 5 = 7. Tre passi, sempre gli stessi.
{
  const prims: Prim[] = [];
  const x = 4;
  const sinistra = 3 * x - 5;
  prims.push({ t: 'testo', p: P(150, 30), testo: scriviLineare(3, -5, 7), corpo: 15, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(290, 30), testo: `x = ${x} ?`, corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  const passo = (i: number, chiave: string, conto: string, tinta: Tinta) => {
    const x0 = 18 + i * 120;
    prims.push({ t: 'poly', punti: [P(x0, 54), P(x0 + 104, 54), P(x0 + 104, 128), P(x0, 128)], riempi: i === 2 ? 'pienoVerde' : 'pieno', bordo: tinta, spessore: 1.8, chiusa: true });
    prims.push({ t: 'cerchio', c: P(x0 + 16, 70), r: 10, riempi: 'chiaro', bordo: tinta, spessore: 1.6 });
    prims.push({ t: 'testo', p: P(x0 + 16, 70), testo: String(i + 1), corpo: 11, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x0 + 32, 70), chiave, testo: '', corpo: 10, peso: 'forte', tinta, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(x0 + 52, 110), testo: conto, corpo: 13, peso: 'forte', ancora: 'mezzo' });
    if (i < 2) prims.push({ t: 'freccia', da: P(x0 + 106, 91), a: P(x0 + 118, 91), tinta: 'tenue', spessore: 1.6 });
  };
  passo(0, 'mat.sostituisci', `3 · ${x} − 5`, 'blu');
  passo(1, 'mat.calcola', `12 − 5 = ${sinistra}`, 'viola');
  passo(2, 'mat.confronta', `${sinistra} = 7`, 'verde');
  prims.push({ t: 'linea', da: P(28, 150), a: P(352, 150), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(190, 176), chiave: 'mat.latiUguali', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-verifica', fig(380, 190, prims, 'mat.verificaDid'));
}

// ---------------------------------------------------------------------------
// 45. Due candidati: uno equilibra, l'altro no
// ---------------------------------------------------------------------------

// 5x − 1 = 2x + 8. Con x = 3 i due piatti pesano 14 e 14; con x = 2 pesano 9
// e 12, e la bilancia pende. L'inclinazione è calcolata, non disegnata.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(190, 26), testo: '5x − 1 = 2x + 8', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  const candidato = (cx: number, x: number) => {
    const s = 5 * x - 1;
    const d = 2 * x + 8;
    const giusto = s === d;
    const tinta: Tinta = giusto ? 'verde' : 'rosso';
    prims.push({ t: 'testo', p: P(cx, 56), testo: `x = ${x}`, corpo: 15, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push(...bilanciaPesi(cx, 82, 96, [pesoN(s)], [pesoN(d)]));
    prims.push({ t: 'testo', p: P(cx - 48, 172), testo: `5 · ${x} − 1`, corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx + 48, 172), testo: `2 · ${x} + 8`, corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 200), testo: `${s} ${giusto ? '=' : '≠'} ${d}`, corpo: 15, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  candidato(98, 3);
  prims.push({ t: 'linea', da: P(190, 48), a: P(190, 208), tinta: 'tenue', spessore: 1 });
  candidato(284, 2);
  registra('mat-candidati', fig(380, 216, prims, 'mat.candidatiDid'));
}

// ---------------------------------------------------------------------------
// 46. Cambiare lato vuol dire cambiare segno
// ---------------------------------------------------------------------------

// 7x − 4 = 3x + 8. Il 3x passa a sinistra e diventa − 3x; il − 4 passa a
// destra e diventa + 4. Le due frecce si incrociano proprio sull'uguale.
{
  const prims: Prim[] = [];
  const pezzo = (x: number, y: number, t: string, tinta: Tinta = 'base') => {
    prims.push({ t: 'testo', p: P(x, y), testo: t, corpo: 18, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  // Prima.
  pezzo(76, 44, '7x');
  pezzo(126, 44, '− 4', 'ocra');
  pezzo(178, 44, '=');
  pezzo(226, 44, '3x', 'viola');
  pezzo(276, 44, '+ 8');
  // Dopo: ogni termine che ha attraversato l'uguale ha cambiato segno.
  pezzo(76, 132, '7x');
  pezzo(126, 132, '− 3x', 'viola');
  pezzo(178, 132, '=');
  pezzo(226, 132, '8');
  pezzo(276, 132, '+ 4', 'ocra');
  prims.push({ t: 'freccia', da: P(220, 56), a: P(140, 112), tinta: 'viola', spessore: 2 });
  prims.push({ t: 'freccia', da: P(132, 56), a: P(266, 112), tinta: 'ocra', spessore: 2 });
  prims.push({ t: 'testo', p: P(330, 88), chiave: 'mat.cambiaSegno', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(28, 154), a: P(352, 154), tinta: 'tenue', spessore: 1 });
  const x = risolviLineare(4, 0, 12);
  prims.push({ t: 'testo', p: P(178, 182), testo: '4x = 12', corpo: 17, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(178, 212), testo: `x = 12 : 4 = ${numero(x)}`, corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-cambio-lato', fig(380, 228, prims, 'mat.cambioLatoDid'));
}

// ---------------------------------------------------------------------------
// 47. Una soluzione negativa
// ---------------------------------------------------------------------------

// 6x + 4 = 2x − 8 dà x = −3: un risultato negativo non è un errore. Il punto
// sulla retta dei numeri lo colloca, la verifica lo conferma.
{
  const prims: Prim[] = [];
  const x = risolviLineare(4, 0, -12);
  prims.push({ t: 'testo', p: P(190, 30), testo: '6x + 4 = 2x − 8', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 58), testo: '4x = −12', corpo: 15, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 88), testo: `x = ${numero(x)}`, corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  const r = retta({ x0: 48, x1: 332, y: 140, da: -6, a: 2 });
  prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  prims.push(...r.punto(x, { tinta: 'rosso' }));
  prims.push({ t: 'linea', da: P(28, 180), a: P(352, 180), tinta: 'tenue', spessore: 1 });
  const s = 6 * x + 4;
  const d = 2 * x - 8;
  prims.push({ t: 'testo', p: P(106, 206), testo: `6 · (${numero(x)}) + 4 = ${numero(s)}`, corpo: 11, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(274, 206), testo: `2 · (${numero(x)}) − 8 = ${numero(d)}`, corpo: 11, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 232), chiave: 'mat.negativoVa', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-x-negativa', fig(380, 246, prims, 'mat.negativaDid'));
}

// ---------------------------------------------------------------------------
// 48. Determinata, impossibile, indeterminata
// ---------------------------------------------------------------------------

// Tre equazioni a · x = b, tre destini. Il disegno di ogni riga è scelto dal
// risultato di classificaLineare, non scritto a mano: un caso classificato
// male disegnerebbe la retta sbagliata.
{
  // Chiavi scritte per intero, non costruite al volo: così chi cerca nel
  // codice le chiavi del dizionario le trova tutte.
  const NOME_CASO = {
    determinata: 'mat.casoDeterminata',
    impossibile: 'mat.casoImpossibile',
    indeterminata: 'mat.casoIndeterminata',
  } as const;
  const prims: Prim[] = [];
  const casi: { a: number; b: number; scritta: string }[] = [
    { a: 3, b: 6, scritta: '3x = 6' },
    { a: 0, b: 5, scritta: '0 · x = 5' },
    { a: 0, b: 0, scritta: '0 · x = 0' },
  ];
  casi.forEach((c, i) => {
    const y = 48 + i * 78;
    const esito = classificaLineare(c.a, c.b);
    prims.push({ t: 'testo', p: P(24, y + 5), testo: c.scritta, corpo: 15, peso: 'forte', ancora: 'inizio' });
    const r = retta({ x0: 162, x1: 340, y, da: -1, a: 4 });
    prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
    if (esito.tipo === 'determinata') {
      prims.push(...r.punto(esito.x, { tinta: 'verde' }));
      prims.push({ t: 'testo', p: P(251, y + 46), chiave: 'mat.unaSoluzione', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
    } else if (esito.tipo === 'impossibile') {
      prims.push({ t: 'testo', p: P(251, y + 46), chiave: 'mat.nessunaSoluzione', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    } else {
      prims.push({ t: 'linea', da: P(r.x0 - 10, y), a: P(r.x1 + 10, y), tinta: 'viola', spessore: 5 });
      prims.push({ t: 'testo', p: P(251, y + 46), chiave: 'mat.ogniNumero', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
    }
    prims.push({ t: 'testo', p: P(24, y + 26), chiave: NOME_CASO[esito.tipo], testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  });
  registra('mat-tre-casi', fig(370, 268, prims, 'mat.treCasiDid'));
}

// ---------------------------------------------------------------------------
// 49. Le condizioni di esistenza
// ---------------------------------------------------------------------------

// 3/(x + 1) = 1. Il valore x = −1 annullerebbe il denominatore: è escluso
// prima ancora di cominciare. La soluzione x = 2 cade altrove ed è accettata.
{
  const prims: Prim[] = [];
  const escluso = -1;
  const x = risolviLineare(1, 1, 3);
  prims.push({ t: 'testo', p: P(190, 30), testo: '3 / (x + 1) = 1', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 58), testo: `x ≠ ${numero(escluso)}`, corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  const r = retta({ x0: 48, x1: 332, y: 112, da: -3, a: 4 });
  prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  // Il valore vietato: pallino vuoto e barrato.
  prims.push(...r.punto(escluso, { tinta: 'rosso', piena: false }));
  const ex = r.X(escluso);
  prims.push({ t: 'linea', da: P(ex - 8, r.y - 8), a: P(ex + 8, r.y + 8), tinta: 'rosso', spessore: 2.2 });
  prims.push({ t: 'linea', da: P(ex - 8, r.y + 8), a: P(ex + 8, r.y - 8), tinta: 'rosso', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(ex, r.y - 18), chiave: 'mat.vietato', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  // La soluzione, accettata.
  prims.push(...r.punto(x, { tinta: 'verde' }));
  prims.push({ t: 'testo', p: P(r.X(x), r.y - 18), testo: `x = ${numero(x)}`, corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(28, 156), a: P(352, 156), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(190, 182), testo: `3 / (${numero(x)} + 1) = 1`, corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 206), chiave: 'mat.primaCondizioni', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-condizione-esistenza', fig(380, 220, prims, 'mat.esistenzaDid'));
}

// ---------------------------------------------------------------------------
// 50. Le disequazioni sulla retta dei numeri
// ---------------------------------------------------------------------------

// Le tre disequazioni della lezione. Pallino vuoto quando il numero è escluso
// (> o <), pallino pieno quando è compreso (≥ o ≤). Nella terza si divide per
// un numero negativo, e il verso si capovolge.
{
  const prims: Prim[] = [];
  const caso = (y: number, disequazione: string, soluzione: string, da: number, a: number, confine: number, verso: 1 | -1, compreso: boolean, tinta: Tinta) => {
    // Disequazione, freccia e soluzione sono tre scritte separate: gli spazi
    // in più fra loro, in un disegno, sparirebbero e tutto si attaccherebbe.
    prims.push({ t: 'testo', p: P(174, y - 30), testo: disequazione, corpo: 14, peso: 'forte', tinta, ancora: 'fine' });
    prims.push({ t: 'testo', p: P(190, y - 30), testo: '→', corpo: 14, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(206, y - 30), testo: soluzione, corpo: 14, peso: 'forte', tinta, ancora: 'inizio' });
    const r = retta({ x0: 52, x1: 328, y, da, a });
    prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
    prims.push(...semiretta(r, confine, verso, tinta));
    prims.push(...r.punto(confine, { tinta, piena: compreso }));
  };
  caso(60, '3x − 1 > 8', 'x > 3', -1, 6, 3, 1, false, 'verde');
  caso(146, '4 − x ≥ 1', 'x ≤ 3', -1, 6, 3, -1, true, 'blu');
  caso(232, '−2x > 4', 'x < −2', -5, 2, -2, -1, false, 'viola');
  prims.push({ t: 'testo', p: P(190, 268), chiave: 'mat.versoCambia', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  // La legenda dei due pallini.
  prims.push({ t: 'cerchio', c: P(60, 296), r: 5, riempi: 'chiaro', bordo: 'base', spessore: 2 });
  prims.push({ t: 'testo', p: P(72, 296), chiave: 'mat.pallinoVuoto', testo: '', corpo: 10, ancora: 'inizio' });
  prims.push({ t: 'cerchio', c: P(214, 296), r: 5, riempi: 'base', bordo: 'base', spessore: 2 });
  prims.push({ t: 'testo', p: P(226, 296), chiave: 'mat.pallinoPieno', testo: '', corpo: 10, ancora: 'inizio' });
  registra('mat-disequazioni', fig(380, 312, prims, 'mat.disequazioniDid'));
}

// ---------------------------------------------------------------------------
// 51. Un sistema è l'incontro di due rette
// ---------------------------------------------------------------------------

// y = x + 1 e 2x + y = 10, cioè y = −2x + 10. La soluzione del sistema è il
// punto che sta su tutte e due le rette: (3; 4), calcolato e non piazzato a
// occhio, perché il piano disegna le rette dai loro numeri.
{
  const x = risolviLineare(3, 1, 10);
  const y = x + 1;
  const p = piano(300, 340, { xmin: -1, xmax: 6, ymin: -1, ymax: 11, passoY: 1, numeriY: [2, 4, 6, 8, 10], scalaUguale: true });
  p.retta(1, 1, { tinta: 'blu', etichetta: 'y = x + 1', dovEtichetta: 0.92 });
  p.retta(-2, 10, { tinta: 'viola', etichetta: 'y = −2x + 10', dovEtichetta: 0.18 });
  p.punto(x, y, { tinta: 'rosso', etichetta: `(${numero(x)}; ${numero(y)})`, dove: 'destra' });
  registra('mat-sistema-rette', p.fine({ chiave: 'mat.sistemaDid' }));
}

// ---------------------------------------------------------------------------
// 96. Il minimo comune multiplo: quando si ritrovano
// ---------------------------------------------------------------------------

// Due treni passano ogni 4 e ogni 6 minuti. I pallini segnano i passaggi;
// dove coincidono passano insieme. Il primo incontro è l'mcm, calcolato.
{
  const prims: Prim[] = [];
  const a = 4;
  const b = 6;
  const fino = 24;
  const m = mcm(a, b);
  const r = retta({ x0: 40, x1: 340, y: 112, da: 0, a: fino });
  prims.push(...r.asse(), ...r.tacche(2, { decimali: 0, corpo: 9 }));
  const mA = multipli(a, fino);
  const mB = multipli(b, fino);
  const insieme = mA.filter((v) => mB.includes(v));
  // Le colonne degli incontri, sotto ai pallini.
  // Le colonne degli incontri: sopra la retta fino ai pallini blu, sotto
  // fino ai verdi, lasciando libera la fascia dei numeri.
  for (const v of insieme) {
    prims.push({ t: 'linea', da: P(r.X(v), 58), a: P(r.X(v), 104), tinta: 'rosso', spessore: 1.6, tratteggio: true });
    prims.push({ t: 'linea', da: P(r.X(v), 144), a: P(r.X(v), 172), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  }
  for (const v of mA) prims.push({ t: 'cerchio', c: P(r.X(v), 84), r: 6, riempi: 'blu', bordo: 'blu', spessore: 1.8 });
  for (const v of mB) prims.push({ t: 'cerchio', c: P(r.X(v), 160), r: 6, riempi: 'verde', bordo: 'verde', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(36, 84), testo: `${a} min`, corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(36, 160), testo: `${b} min`, corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(r.X(m), 50), chiave: 'mat.insieme', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(28, 188), a: P(352, 188), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(190, 214), testo: `mcm(${a}, ${b}) = ${m} min`, corpo: 16, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-mcm-incontro', fig(372, 228, prims, 'mat.mcmDid'));
}

// ---------------------------------------------------------------------------
// 97. Dalla frase all'equazione
// ---------------------------------------------------------------------------

// Le tre frasi della lezione, ciascuna tradotta in equazione. Le soluzioni
// sono calcolate dalle equazioni: una traduzione sbagliata darebbe un numero
// che il test non riconoscerebbe.
{
  const prims: Prim[] = [];
  const frasi: { chiave: string; a: number; b: number; c: number }[] = [
    { chiave: 'mat.frase1', a: 1, b: 5, c: 12 },
    { chiave: 'mat.frase2', a: 2, b: -3, c: 11 },
    { chiave: 'mat.frase3', a: 1, b: -4, c: 10 },
  ];
  frasi.forEach((f, i) => {
    const y = 32 + i * 76;
    const x = risolviLineare(f.a, f.b, f.c);
    prims.push({ t: 'testo', p: P(190, y), chiave: f.chiave, testo: '', corpo: 11, ancora: 'mezzo' });
    prims.push({ t: 'freccia', da: P(190, y + 8), a: P(190, y + 24), tinta: 'tenue', spessore: 1.6 });
    prims.push({ t: 'testo', p: P(150, y + 44), testo: scriviLineare(f.a, f.b, f.c), corpo: 16, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(272, y + 44), testo: `x = ${numero(x)}`, corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  });
  registra('mat-frase-equazione', fig(380, 250, prims, 'mat.fraseDid'));
}
