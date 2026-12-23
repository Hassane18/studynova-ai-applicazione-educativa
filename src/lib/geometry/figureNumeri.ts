// Le figure del capitolo « Numeri e calcolo ».
//
// Ogni figura usa i numeri della SUA lezione, non numeri inventati: se la
// lezione spiega 1/2 + 1/3 = 5/6, il disegno mostra proprio quello. Così lo
// studente ritrova nel disegno le stesse cifre che ha appena letto, e il
// disegno diventa una seconda spiegazione invece di un ornamento.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { barraFrazione, bilancia, cerchioFrazione, fasciaInsieme, grigliaFrazioni, insiemiAnnidati, piattiBilancia, quadratoUnita, retta } from './numeri';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

void bilancia; void piattiBilancia; void cerchioFrazione;

// ---------------------------------------------------------------------------
// 1. I numeri interi e la regola dei segni
// ---------------------------------------------------------------------------

// La retta dei numeri rende visibile che cosa vuol dire « negativo »: sta a
// sinistra dello zero. E il salto mostra che sommare un negativo è andare
// indietro.
{
  const prims: Prim[] = [];
  const r = retta({ x0: 44, x1: 336, y: 70, da: -7, a: 7 });
  prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  prims.push({ t: 'testo', p: P(r.X(-3.5), 36), chiave: 'mat.negativi', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(r.X(3.5), 36), chiave: 'mat.positivi', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push(...r.punto(0, { tinta: 'blu' }));
  // La tabella dei segni: due righe, quattro casi.
  const y0 = 124;
  prims.push({ t: 'linea', da: P(44, y0 - 16), a: P(336, y0 - 16), tinta: 'tenue', spessore: 1 });
  const caso = (x: number, segni: string, esito: string, tinta: 'verde' | 'rosso') => {
    prims.push({ t: 'testo', p: P(x, y0 + 10), testo: segni, corpo: 14, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'freccia', da: P(x, y0 + 20), a: P(x, y0 + 38), tinta, spessore: 1.8 });
    prims.push({ t: 'testo', p: P(x, y0 + 56), testo: esito, corpo: 15, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  caso(84, '(+) · (+)', '+', 'verde');
  caso(164, '(−) · (−)', '+', 'verde');
  caso(244, '(+) · (−)', '−', 'rosso');
  caso(316, '(−) · (+)', '−', 'rosso');
  registra('mat-retta-interi', fig(370, 200, prims, 'mat.interiDid'));
}

// ---------------------------------------------------------------------------
// 2. Sommare frazioni: perché serve il denominatore comune
// ---------------------------------------------------------------------------

// Tre barre lunghe uguali. Le prime due hanno tagli diversi e non si possono
// mettere insieme; la terza mostra gli stessi pezzi ritagliati in sesti, e
// allora la somma si legge da sola: 3/6 + 2/6 = 5/6.
{
  const prims: Prim[] = [];
  const x = 70;
  const w = 220;
  const h = 30;
  prims.push(...barraFrazione(x, 30, w, h, 1, 2, { riempi: 'pieno', etichetta: '1/2' }));
  prims.push(...barraFrazione(x, 78, w, h, 1, 3, { riempi: 'pienoOcra', etichetta: '1/3' }));
  prims.push({ t: 'testo', p: P(x - 10, 68), testo: '+', corpo: 18, peso: 'forte', ancora: 'fine' });
  prims.push({ t: 'linea', da: P(40, 126), a: P(330, 126), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(x + w / 2, 150), chiave: 'mat.stessiPezzi', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  // In sesti: 3/6 di azzurro, poi 2/6 di ocra accanto.
  prims.push(...barraFrazione(x, 164, w, h, 3, 6, { riempi: 'pieno', etichetta: '3/6' }));
  prims.push(...barraFrazione(x, 212, w, h, 2, 6, { riempi: 'pienoOcra', etichetta: '2/6' }));
  prims.push({ t: 'testo', p: P(x - 10, 202), testo: '+', corpo: 18, peso: 'forte', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(x + w / 2, 276), testo: '3/6 + 2/6 = 5/6', corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-somma-frazioni', fig(360, 290, prims, 'mat.sommaFrazioniDid'));
}

// ---------------------------------------------------------------------------
// 3. Frazioni equivalenti
// ---------------------------------------------------------------------------

// Tre barre della stessa lunghezza, tagliate sempre più fine: la parte
// colorata resta identica. È questo che vuol dire « stesso numero ».
{
  const prims: Prim[] = [];
  const x = 56;
  const w = 212;
  [[3, 4], [6, 8], [9, 12]].forEach(([n, d], i) => {
    const y = 34 + i * 54;
    prims.push(...barraFrazione(x, y, w, 32, n, d, { riempi: 'pienoVerde', etichetta: `${n}/${d}` }));
  });
  // La linea tratteggiata che mostra che il bordo colorato cade sempre lì.
  prims.push({ t: 'linea', da: P(x + w * 0.75, 26), a: P(x + w * 0.75, 174), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push({ t: 'linea', da: P(40, 192), a: P(330, 192), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(185, 218), testo: '3/4 = 6/8 = 9/12 = 0,75', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-frazioni-equivalenti', fig(360, 232, prims, 'mat.equivalentiDid'));
}

// ---------------------------------------------------------------------------
// 4. La frazione di un numero
// ---------------------------------------------------------------------------

// 2/3 di 30. Trenta gettoni in tre gruppi da dieci: se ne prendono due gruppi.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(180, 28), testo: '2/3 di 30', corpo: 17, peso: 'forte', ancora: 'mezzo' });
  const gruppo = (x: number, preso: boolean) => {
    prims.push({
      t: 'poly', punti: [P(x, 48), P(x + 88, 48), P(x + 88, 146), P(x, 146)],
      riempi: preso ? 'pienoVerde' : 'chiaro', bordo: preso ? 'verde' : 'tenue', spessore: preso ? 2.2 : 1.4, chiusa: true,
    });
    for (let i = 0; i < 10; i++) {
      const cx = x + 18 + (i % 3) * 26;
      const cy = 66 + Math.floor(i / 3) * 22;
      prims.push({ t: 'cerchio', c: P(cx, cy), r: 7, riempi: preso ? 'pienoVerde' : 'chiaro', bordo: 'base', spessore: 1.3 });
    }
    prims.push({ t: 'testo', p: P(x + 44, 164), testo: '10', corpo: 13, peso: 'forte', tinta: preso ? 'verde' : 'tenue', ancora: 'mezzo' });
  };
  gruppo(32, true);
  gruppo(136, true);
  gruppo(240, false);
  prims.push({ t: 'linea', da: P(30, 182), a: P(338, 182), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(184, 206), testo: '30 : 3 = 10', corpo: 14, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(184, 230), testo: '10 · 2 = 20', corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-frazione-di-numero', fig(368, 246, prims, 'mat.frazioneDiDid'));
}

// ---------------------------------------------------------------------------
// 5. Da frazione a decimale e ritorno
// ---------------------------------------------------------------------------

// Lo stesso numero in tre vesti, sulla stessa retta: 0,15 cade dove cade
// 15/100, che è lo stesso posto di 3/20.
{
  const prims: Prim[] = [];
  const r = retta({ x0: 48, x1: 320, y: 86, da: 0, a: 0.5 });
  prims.push(...r.asse());
  prims.push(...r.tacche(0.05, { etichette: false }));
  for (const v of [0, 0.1, 0.2, 0.3, 0.4, 0.5]) {
    prims.push(r.scritta(v, v === 0 ? '0' : String(v).replace('.', ','), { tinta: 'tenue' }));
  }
  prims.push(...r.punto(0.15, { tinta: 'rosso', etichetta: '0,15', sopra: true }));
  prims.push({ t: 'linea', da: P(40, 124), a: P(330, 124), tinta: 'tenue', spessore: 1 });
  const passo = (x: number, testo: string, tinta: 'blu' | 'verde' | 'base') => {
    prims.push({ t: 'testo', p: P(x, 152), testo, corpo: 15, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  passo(78, '0,15', 'base');
  prims.push({ t: 'freccia', da: P(110, 146), a: P(140, 146), tinta: 'tenue', spessore: 1.6 });
  passo(180, '15/100', 'blu');
  prims.push({ t: 'freccia', da: P(220, 146), a: P(250, 146), tinta: 'tenue', spessore: 1.6 });
  passo(292, '3/20', 'verde');
  prims.push({ t: 'testo', p: P(180, 178), chiave: 'mat.duecifre', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('mat-frazione-decimale', fig(360, 192, prims, 'mat.decimaleDid'));
}

// ---------------------------------------------------------------------------
// 6. Quale frazione manca
// ---------------------------------------------------------------------------

// Una barra di otto parti: cinque colorate, tre vuote. Il pezzo mancante si
// vede, non si calcola a mente.
{
  const prims: Prim[] = [];
  const x = 48;
  const w = 264;
  prims.push({ t: 'testo', p: P(180, 32), testo: '5/8 + ___ = 1', corpo: 17, peso: 'forte', ancora: 'mezzo' });
  prims.push(...barraFrazione(x, 52, w, 44, 5, 8, { riempi: 'pienoVerde' }));
  // Il tratto che misura la parte già presente e quella che manca.
  prims.push({ t: 'quota', da: P(x, 96), a: P(x + w * 5 / 8, 96), testo: '5/8', tinta: 'verde', scarto: 18, corpo: 12 });
  prims.push({ t: 'quota', da: P(x + w * 5 / 8, 96), a: P(x + w, 96), testo: '?', tinta: 'rosso', scarto: 18, corpo: 14 });
  prims.push({ t: 'testo', p: P(x + w, 42), testo: '1 = 8/8', corpo: 11, tinta: 'tenue', ancora: 'fine' });
  prims.push({ t: 'linea', da: P(40, 146), a: P(330, 146), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 174), testo: '8/8 − 5/8 = 3/8', corpo: 17, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-frazione-manca', fig(360, 192, prims, 'mat.mancaDid'));
}

// ---------------------------------------------------------------------------
// 7. Dalla parte al totale
// ---------------------------------------------------------------------------

// Il libro: 1/5 letto, 4/5 che restano e valgono 160 pagine. La barra mostra
// che 160 non è il totale, ma quattro quinti di esso.
{
  const prims: Prim[] = [];
  const x = 50;
  const w = 264;
  prims.push(...barraFrazione(x, 48, w, 42, 1, 5, { riempi: 'pienoOcra' }));
  prims.push({ t: 'testo', p: P(x + w / 10, 74), chiave: 'mat.letto', testo: '', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'quota', da: P(x, 48), a: P(x + w / 5, 48), testo: '1/5', tinta: 'ocra', scarto: -18, corpo: 12 });
  prims.push({ t: 'quota', da: P(x + w / 5, 90), a: P(x + w, 90), testo: '4/5 = 160', tinta: 'verde', scarto: 20, corpo: 13 });
  prims.push({ t: 'quota', da: P(x, 132), a: P(x + w, 132), testo: '?', tinta: 'rosso', scarto: 18, corpo: 15 });
  prims.push({ t: 'linea', da: P(40, 180), a: P(330, 180), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 206), testo: '160 : 4 = 40', corpo: 14, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(180, 230), testo: '40 · 5 = 200', corpo: 16, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-parte-al-totale', fig(360, 246, prims, 'mat.totaleDid'));
}

// ---------------------------------------------------------------------------
// 8. Moltiplicare frazioni: il modello ad area
// ---------------------------------------------------------------------------

// 2/3 · 4/5. Il rettangolo è diviso in 3 colonne e 5 righe, cioè 15 caselle;
// la zona in comune ne occupa 2 · 4 = 8. Il prodotto si conta, non si crede.
{
  const prims: Prim[] = [];
  const x = 96;
  const y = 42;
  const w = 168;
  const h = 140;
  prims.push(...grigliaFrazioni(x, y, w, h, 2, 3, 4, 5));
  prims.push({ t: 'quota', da: P(x, y - 4), a: P(x + w * 2 / 3, y - 4), testo: '2/3', tinta: 'blu', scarto: -16, corpo: 12 });
  prims.push({ t: 'quota', da: P(x - 4, y), a: P(x - 4, y + h * 4 / 5), testo: '4/5', tinta: 'ocra', scarto: 16, corpo: 12 });
  // La zona comune è larga due colonne e alta quattro righe: il suo centro
  // cade proprio su un incrocio della griglia, e le righe attraverserebbero
  // il numero. Un tondino chiaro dietro lo rende leggibile.
  prims.push({ t: 'cerchio', c: P(x + w * 1 / 3, y + h * 2 / 5), r: 14, riempi: 'chiaro', bordo: 'verde', spessore: 1.6 });
  prims.push({ t: 'testo', p: P(x + w * 1 / 3, y + h * 2 / 5), testo: '8', corpo: 20, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(40, 202), a: P(330, 202), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 228), testo: '2/3 · 4/5 = 8/15', corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(180, 250), chiave: 'mat.quindiciCaselle', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('mat-moltiplica-frazioni', fig(360, 262, prims, 'mat.moltiplicaDid'));
}

// ---------------------------------------------------------------------------
// 9. Le proprietà delle potenze
// ---------------------------------------------------------------------------

// 2⁴ · 2³: quattro fattori accanto a tre fattori fanno sette fattori. Gli
// esponenti si sommano perché si contano i fattori, non perché è una regola.
{
  const prims: Prim[] = [];
  const due = (x: number, y: number, tinta: 'blu' | 'ocra') => {
    prims.push({ t: 'poly', punti: [P(x, y), P(x + 22, y), P(x + 22, y + 26), P(x, y + 26)], riempi: tinta === 'blu' ? 'pieno' : 'pienoOcra', bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 11, y + 13), testo: '2', corpo: 14, peso: 'forte', ancora: 'mezzo' });
  };
  prims.push({ t: 'testo', p: P(30, 37), testo: '2⁴', corpo: 16, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  for (let i = 0; i < 4; i++) due(62 + i * 28, 24, 'blu');
  prims.push({ t: 'testo', p: P(188, 35), testo: '·', corpo: 18, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(206, 37), testo: '2³', corpo: 16, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  for (let i = 0; i < 3; i++) due(238 + i * 28, 24, 'ocra');
  prims.push({ t: 'freccia', da: P(180, 74), a: P(180, 98), tinta: 'verde', spessore: 2 });
  for (let i = 0; i < 7; i++) due(62 + i * 28, 110, i < 4 ? 'blu' : 'ocra');
  prims.push({ t: 'quota', da: P(62, 136), a: P(62 + 7 * 28 - 6, 136), testo: '7', tinta: 'verde', scarto: 18, corpo: 13 });
  prims.push({ t: 'linea', da: P(40, 176), a: P(330, 176), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 202), testo: '2⁴ · 2³ = 2⁷', corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-potenze-regole', fig(372, 216, prims, 'mat.potenzeDid'));
}

// ---------------------------------------------------------------------------
// 10. Le potenze di 10
// ---------------------------------------------------------------------------

// La scala delle potenze di 10: a ogni gradino verso destra si moltiplica per
// 10, a ogni gradino verso sinistra si divide. L'esponente negativo sta a
// sinistra dell'uno, non sotto lo zero.
{
  const prims: Prim[] = [];
  const voci: [string, string][] = [
    ['10⁻³', '0,001'], ['10⁻²', '0,01'], ['10⁻¹', '0,1'],
    ['10⁰', '1'], ['10¹', '10'], ['10²', '100'], ['10³', '1000'],
  ];
  const x0 = 34;
  const passo = 50;
  voci.forEach(([pot, val], i) => {
    const x = x0 + i * passo;
    const neg = i < 3;
    prims.push({ t: 'testo', p: P(x, 60), testo: pot, corpo: 14, peso: 'forte', tinta: neg ? 'viola' : i === 3 ? 'base' : 'verde', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x, 92), testo: val, corpo: 11, tinta: 'tenue', ancora: 'mezzo' });
    if (i < voci.length - 1) {
      prims.push({ t: 'freccia', da: P(x + 14, 40), a: P(x + passo - 14, 40), tinta: 'verde', spessore: 1.6 });
      prims.push({ t: 'freccia', da: P(x + passo - 14, 116), a: P(x + 14, 116), tinta: 'viola', spessore: 1.6 });
    }
  });
  prims.push({ t: 'testo', p: P(186, 28), testo: '· 10', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(186, 136), testo: ': 10', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 154), a: P(348, 154), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 178), chiave: 'mat.nonNegativo', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-potenze-dieci', fig(376, 192, prims, 'mat.potenzeDieciDid'));
}

// ---------------------------------------------------------------------------
// 11. L'ordine delle operazioni
// ---------------------------------------------------------------------------

// Una scaletta: si scende un gradino alla volta, e il conto di sotto non si
// fa finché quello di sopra non è finito.
{
  const prims: Prim[] = [];
  const gradini: [string, Tinta][] = [
    ['( )', 'rosso'],
    ['[ ]', 'ocra'],
    ['· :', 'blu'],
    ['+ −', 'verde'],
  ];
  gradini.forEach(([testo, tinta], i) => {
    const x = 36 + i * 14;
    const y = 36 + i * 38;
    const w = 96;
    prims.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + 30), P(x, y + 30)], riempi: 'pieno', bordo: tinta, spessore: 2, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 22, y + 15), testo: String(i + 1), corpo: 14, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 64, y + 15), testo, corpo: 15, peso: 'forte', ancora: 'mezzo' });
    if (i < gradini.length - 1) {
      prims.push({ t: 'freccia', da: P(x + 22, y + 32), a: P(x + 36, y + 36), tinta: 'tenue', spessore: 1.6 });
    }
  });
  // L'esempio della lezione, risolto accanto alla scaletta.
  const passi = ['3 · [(10 − 4) + 2 · 3] − 8 : 2', '3 · [6 + 6] − 4', '3 · 12 − 4', '36 − 4 = 32'];
  passi.forEach((p, i) => {
    prims.push({ t: 'testo', p: P(198, 54 + i * 38), testo: p, corpo: i === passi.length - 1 ? 14 : 11, peso: i === passi.length - 1 ? 'forte' : 'normale', tinta: i === passi.length - 1 ? 'verde' : 'base', ancora: 'inizio' });
    if (i < passi.length - 1) prims.push({ t: 'freccia', da: P(206, 62 + i * 38), a: P(206, 80 + i * 38), tinta: 'tenue', spessore: 1.4 });
  });
  registra('mat-ordine-operazioni', fig(400, 212, prims, 'mat.ordineDid'));
}

// ---------------------------------------------------------------------------
// 12. La frazione di frazioni
// ---------------------------------------------------------------------------

// La linea principale è la più lunga: è lei a dire « diviso ». Sopra e sotto
// si calcolano separatamente, poi si divide.
{
  const prims: Prim[] = [];
  const cx = 110;
  // Il numeratore: 1/2 − 3/4.
  prims.push({ t: 'testo', p: P(cx, 54), testo: '1/2 − 3/4', corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  // La linea principale, lunga e spessa: è quella che conta.
  prims.push({ t: 'linea', da: P(cx - 64, 70), a: P(cx + 64, 70), tinta: 'base', spessore: 3.4 });
  prims.push({ t: 'testo', p: P(cx, 96), testo: '−1/2', corpo: 15, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(cx + 92, 70), a: P(cx + 70, 70), tinta: 'rosso', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(cx + 98, 74), chiave: 'mat.lineaPrincipale', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(30, 126), a: P(348, 126), tinta: 'tenue', spessore: 1 });
  // I tre passi.
  const passo = (i: number, chiave: string, conto: string, tinta: Tinta) => {
    const y = 152 + i * 34;
    prims.push({ t: 'cerchio', c: P(46, y - 1), r: 11, riempi: 'pieno', bordo: tinta, spessore: 1.8 });
    prims.push({ t: 'testo', p: P(46, y - 1), testo: String(i + 1), corpo: 12, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(66, y - 10), chiave, testo: '', corpo: 10, peso: 'forte', tinta, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(66, y + 8), testo: conto, corpo: 12, ancora: 'inizio' });
  };
  passo(0, 'mat.calcolaSopra', '1/2 − 3/4 = −1/4', 'blu');
  passo(1, 'mat.calcolaSotto', '−1/2', 'ocra');
  passo(2, 'mat.poiDividi', '(−1/4) · (−2/1) = 1/2', 'verde');
  registra('mat-frazione-di-frazioni', fig(368, 262, prims, 'mat.frazioneFrazioniDid'));
}

// ---------------------------------------------------------------------------
// 13. L'espressione completa, passo per passo
// ---------------------------------------------------------------------------

// Quattro passi, nello stesso ordine della lezione, con il « − 1 » che resta
// per ultimo: è lì che sbaglia quasi tutti.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(184, 32), testo: '(1/2 − 3/4) : (−1/2) · (1/6 − 1/3) : (−2/9) − 1', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 46), a: P(338, 46), tinta: 'tenue', spessore: 1 });
  const passi: [string, Tinta][] = [
    ['(−1/4) : (−1/2) = 1/2', 'blu'],
    ['(−1/6) : (−2/9) = 3/4', 'ocra'],
    ['1/2 · 3/4 = 3/8', 'viola'],
    ['3/8 − 8/8 = −5/8', 'verde'],
  ];
  passi.forEach(([conto, tinta], i) => {
    const y = 76 + i * 40;
    prims.push({ t: 'poly', punti: [P(34, y - 18), P(334, y - 18), P(334, y + 14), P(34, y + 14)], riempi: i === passi.length - 1 ? 'pienoVerde' : 'pieno', bordo: tinta, spessore: 1.6, chiusa: true });
    prims.push({ t: 'cerchio', c: P(54, y - 2), r: 11, riempi: 'chiaro', bordo: tinta, spessore: 1.8 });
    prims.push({ t: 'testo', p: P(54, y - 2), testo: String(i + 1), corpo: 12, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(76, y - 2), testo: conto, corpo: 13, peso: 'forte', ancora: 'inizio' });
  });
  prims.push({ t: 'testo', p: P(184, 252), chiave: 'mat.menoUnoUltimo', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-espressione-passi', fig(368, 266, prims, 'mat.espressioneDid'));
}

// ---------------------------------------------------------------------------
// 14. La radice quadrata
// ---------------------------------------------------------------------------

// Un quadrato di 9 caselline ha il lato di 3: la radice quadrata è il lato
// del quadrato di quell'area. A destra, un'area di 3 ha il lato fra 1 e 2, e
// non cade su nessuna tacca: ecco perché √3 non è un numero intero.
{
  const prims: Prim[] = [];
  prims.push(...quadratoUnita(48, 50, 96, 3, { riempi: 'pienoVerde', etichettaArea: '9', etichettaLato: '3' }));
  prims.push({ t: 'testo', p: P(96, 36), testo: '√9 = 3', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(186, 32), a: P(186, 196), tinta: 'tenue', spessore: 1 });
  // A destra il quadrato di area 3: lato circa 1,73.
  const lato = (96 / 3) * Math.sqrt(3);
  // La griglia di riferimento dietro, per far vedere che il lato non cade su
  // una tacca intera. Va disegnata PRIMA del quadrato: disegnata dopo gli
  // passava sopra, e una riga tagliava il « 3 » scritto dentro.
  for (let i = 0; i <= 3; i++) {
    prims.push({ t: 'linea', da: P(230 + (96 / 3) * i, 50), a: P(230 + (96 / 3) * i, 146), tinta: 'tenue', spessore: 0.8, tratteggio: true });
  }
  prims.push(...quadratoUnita(230, 50 + 96 - lato, lato, 1, { riempi: 'pienoOcra', etichettaArea: '3', etichettaLato: '≈ 1,73' }));
  prims.push({ t: 'testo', p: P(278, 36), testo: '√3 ≈ 1,73', corpo: 15, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  registra('mat-radice-quadrata', fig(368, 208, prims, 'mat.radiceDid'));
}

// ---------------------------------------------------------------------------
// 15. Gli insiemi numerici
// ---------------------------------------------------------------------------

// Uno dentro l'altro: ogni naturale è anche intero, ogni intero è anche
// razionale. Gli irrazionali stanno dentro R ma FUORI da Q: è lì che vivono
// √3 e π.
{
  const prims: Prim[] = [];
  const cy = 118;
  const h = 196;
  const sets: { sigla: string; tinta: Tinta }[] = [
    { sigla: 'R', tinta: 'viola' },
    { sigla: 'Q', tinta: 'verde' },
    { sigla: 'Z', tinta: 'blu' },
    { sigla: 'N', tinta: 'ocra' },
  ];
  prims.push(...insiemiAnnidati(184, cy, 312, h, sets));
  // Un esempio per insieme, scritto in mezzo alla sua fascia: così si vede a
  // colpo d'occhio a quale insieme appartiene ciascun numero.
  const esempi: [string, Tinta][] = [
    ['√3 π √5', 'rosso'],
    ['3/4 0,25', 'verde'],
    ['−5 −2', 'blu'],
    ['0 1 2 3', 'ocra'],
  ];
  esempi.forEach(([testo, tinta], i) => {
    prims.push({ t: 'testo', p: P(184, fasciaInsieme(cy, h, i, sets.length)), testo, corpo: 12, peso: 'forte', tinta, ancora: 'mezzo' });
  });
  prims.push({ t: 'testo', p: P(184, 240), chiave: 'mat.irrazionaliFuori', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-insiemi-numerici', fig(376, 254, prims, 'mat.insiemiDid'));
}
