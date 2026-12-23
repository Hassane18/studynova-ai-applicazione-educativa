// Le figure del capitolo « Grandezze e misure ».
//
// Il filo che le lega: quasi ogni errore in questo capitolo nasce dal
// confondere i salti delle scale — dieci per le lunghezze, cento per le
// superfici, mille per i volumi, sessanta per il tempo. Le figure mostrano
// da dove vengono quei numeri, invece di chiedere di impararli a memoria.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { cuboDiviso, goniometro, orologio, quadratoDiviso, righello, scalaUnita } from './misure';
import { retta } from './numeri';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// 16. Che cos'è una grandezza: il numero da solo non dice niente
// ---------------------------------------------------------------------------

// La stessa stanza misurata con due unità diverse dà due numeri diversi.
// « La stanza misura 4 » non significa nulla finché non si dice 4 di che cosa.
{
  const prims: Prim[] = [];
  const x = 42;
  const w = 268;
  // La stanza, sempre la stessa.
  prims.push({ t: 'poly', punti: [P(x, 44), P(x + w, 44), P(x + w, 86), P(x, 86)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(x + w / 2, 70), chiave: 'mat.laStanza', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  // Misurata in metri: quattro passi lunghi.
  prims.push(...righello(x, 102, w, 18, 0, 4, 1, { numeriOgni: 1, unita: 'm' }));
  prims.push({ t: 'testo', p: P(x + w / 2, 152), testo: '4 m', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // Misurata in passi: la stessa stanza, un numero diverso.
  prims.push(...righello(x, 176, w, 18, 0, 6, 1, { numeriOgni: 1, unita: 'passi' }));
  prims.push({ t: 'testo', p: P(x + w / 2, 226), testo: '6 passi', corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 244), a: P(336, 244), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(183, 268), chiave: 'mat.numeroPiuUnita', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-grandezza-misura', fig(366, 282, prims, 'mat.grandezzaDid'));
}

// ---------------------------------------------------------------------------
// 17. Il campione: perché serve accordarsi
// ---------------------------------------------------------------------------

// Tre piedi di tre persone: tutti diversi. Un metro campione: uguale per
// tutti. È la differenza fra una misura e un'opinione.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(92, 30), chiave: 'mat.ilPiede', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  // Tre piedi di lunghezza diversa, con la loro misura.
  ([[52, 1], [66, 2], [44, 3]] as [number, number][]).forEach(([lungo, i]) => {
    const y = 52 + (i - 1) * 42;
    prims.push({ t: 'poly', punti: [P(28, y), P(28 + lungo, y), P(28 + lungo, y + 16), P(28, y + 16)], riempi: 'pienoOcra', bordo: 'base', spessore: 1.6, chiusa: true });
    prims.push({ t: 'testo', p: P(28 + lungo + 10, y + 13), testo: `${lungo} ?`, corpo: 11, tinta: 'rosso', ancora: 'inizio' });
  });
  prims.push({ t: 'linea', da: P(186, 24), a: P(186, 182), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(272, 30), chiave: 'mat.ilMetro', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // Tre metri campione: identici.
  for (let i = 0; i < 3; i++) {
    const y = 52 + i * 42;
    prims.push({ t: 'poly', punti: [P(212, y), P(292, y), P(292, y + 16), P(212, y + 16)], riempi: 'pienoVerde', bordo: 'base', spessore: 1.6, chiusa: true });
    prims.push({ t: 'testo', p: P(302, y + 13), testo: '1 m', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  }
  prims.push({ t: 'linea', da: P(30, 198), a: P(336, 198), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(183, 222), chiave: 'mat.stessoCampione', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-campione', fig(366, 236, prims, 'mat.campioneDid'));
}

// ---------------------------------------------------------------------------
// 18. La scala delle lunghezze
// ---------------------------------------------------------------------------

// Sette gradini, ognuno dieci volte il successivo. Il salto da km a m vale
// tre gradini, cioè mille: è per questo che 3,5 km fanno 3500 m.
{
  const prims: Prim[] = [];
  prims.push(...scalaUnita(44, 72, 282, ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], {
    fattore: 10, base: 'm', salto: ['km', 'm'],
  }));
  prims.push({ t: 'linea', da: P(30, 178), a: P(340, 178), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(185, 204), testo: '3,5 km = 3500 m', corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-scala-lunghezza', fig(370, 218, prims, 'mat.scalaLunghezzaDid'));
}

// ---------------------------------------------------------------------------
// 19. La scala delle masse
// ---------------------------------------------------------------------------

// Come quella delle lunghezze, ma con un gradino vuoto fra la tonnellata e
// il chilogrammo: è la trappola che fa sbagliare le conversioni.
{
  const prims: Prim[] = [];
  prims.push(...scalaUnita(40, 72, 294, ['t', '', 'kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'], {
    fattore: 10, base: 'kg', salto: ['kg', 'g'], vuoto: 1,
  }));
  prims.push({ t: 'testo', p: P(40 + 294 / 8, 32), chiave: 'mat.gradinoVuoto', testo: '', corpo: 9, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(28, 178), a: P(344, 178), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 204), testo: '2,5 kg = 2500 g', corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-scala-massa', fig(374, 218, prims, 'mat.scalaMassaDid'));
}

// ---------------------------------------------------------------------------
// 20. Il litro e il decimetro cubo
// ---------------------------------------------------------------------------

// Un cubo di 10 cm di lato contiene esattamente un litro: capacità e volume
// misurano la stessa cosa, guardata da due parti diverse.
{
  const prims: Prim[] = [];
  prims.push(...cuboDiviso(48, 72, 104, 10, { riempi: 'pieno' }));
  prims.push({ t: 'quota', da: P(48, 176), a: P(152, 176), testo: '10 cm', tinta: 'blu', scarto: 12, corpo: 12 });
  prims.push({ t: 'testo', p: P(100, 28), testo: '1 dm³', corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(214, 118), testo: '=', corpo: 22, peso: 'forte', ancora: 'mezzo' });
  // La bottiglia da un litro.
  prims.push({ t: 'poly', punti: [P(268, 84), P(300, 84), P(300, 170), P(268, 170)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(278, 64), P(290, 64), P(290, 84), P(278, 84)], bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(284, 132), testo: '1 l', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 212), a: P(340, 212), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(108, 234), testo: '1 l = 1 dm³', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(262, 234), testo: '1 ml = 1 cm³', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-litro-dm3', fig(370, 250, prims, 'mat.litroDid'));
}

// ---------------------------------------------------------------------------
// 21. Perché le superfici saltano di cento
// ---------------------------------------------------------------------------

// Un decimetro quadrato è un quadrato di 10 cm di lato: dentro ci stanno
// 10 × 10 = 100 centimetri quadrati. Il cento non è una regola da imparare,
// è quello che si conta guardando.
{
  const prims: Prim[] = [];
  prims.push(...quadratoDiviso(60, 46, 128, 10, { riempi: 'pienoVerde' }));
  prims.push({ t: 'quota', da: P(60, 174), a: P(188, 174), testo: '10 cm', tinta: 'blu', scarto: 12, corpo: 11 });
  prims.push({ t: 'linea', da: P(50, 46), a: P(50, 174), tinta: 'blu', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(44, 114), testo: '10 cm', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(124, 30), testo: '1 dm²', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // Una casellina sola, ingrandita accanto.
  prims.push({ t: 'poly', punti: [P(248, 92), P(261, 92), P(261, 105), P(248, 105)], riempi: 'pienoOcra', bordo: 'base', spessore: 1.6, chiusa: true });
  prims.push({ t: 'testo', p: P(254, 124), testo: '1 cm²', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(286, 60), testo: '10 × 10', corpo: 14, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(286, 160), testo: '= 100', corpo: 17, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 208), a: P(340, 208), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(185, 230), testo: '1 dm² = 100 cm²', corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-scala-superficie', fig(370, 246, prims, 'mat.superficieDid'));
}

// ---------------------------------------------------------------------------
// 22. Perché i volumi saltano di mille
// ---------------------------------------------------------------------------

// Stessa idea, una dimensione in più: 10 × 10 × 10 = 1000.
{
  const prims: Prim[] = [];
  prims.push(...cuboDiviso(56, 76, 112, 10, { riempi: 'pieno' }));
  prims.push({ t: 'quota', da: P(56, 188), a: P(168, 188), testo: '10 cm', tinta: 'blu', scarto: 12, corpo: 11 });
  prims.push({ t: 'testo', p: P(112, 30), testo: '1 dm³', corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(282, 76), testo: '10 × 10 × 10', corpo: 13, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(282, 118), testo: '= 1000', corpo: 18, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'poly', punti: [P(268, 142), P(280, 142), P(280, 154), P(268, 154)], riempi: 'pienoOcra', bordo: 'base', spessore: 1.4, chiusa: true });
  prims.push({ t: 'testo', p: P(290, 148), testo: '1 cm³', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(30, 222), a: P(344, 222), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(187, 244), testo: '1 dm³ = 1000 cm³ = 1 l', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-scala-volume', fig(374, 258, prims, 'mat.volumeDid'));
}

// ---------------------------------------------------------------------------
// 23. Il tempo va di sessanta in sessanta
// ---------------------------------------------------------------------------

// La trappola: 1,5 h non è 1 h 50 min. Mezz'ora è metà di sessanta, cioè
// trenta. L'orologio lo mostra senza bisogno di spiegarlo.
{
  const prims: Prim[] = [];
  prims.push(...orologio(P(94, 102), 62, 1, 30));
  prims.push({ t: 'testo', p: P(94, 196), testo: '1,5 h', corpo: 16, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(188, 34), a: P(188, 208), tinta: 'tenue', spessore: 1 });
  // I due modi di scriverla: uno giusto, uno sbagliato.
  prims.push({ t: 'poly', punti: [P(206, 62), P(346, 62), P(346, 100), P(206, 100)], riempi: 'pienoVerde', bordo: 'verde', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(276, 81), testo: '1 h 30 min', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'poly', punti: [P(206, 126), P(346, 126), P(346, 164), P(206, 164)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(276, 145), testo: '1 h 50 min', corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(214, 145), a: P(338, 145), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(276, 188), chiave: 'mat.mezzOra', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-sessagesimale', fig(368, 220, prims, 'mat.tempoDid'));
}

// ---------------------------------------------------------------------------
// 24. Stima e ordine di grandezza
// ---------------------------------------------------------------------------

// I riferimenti che la lezione elenca, messi in fila su una scala: stimare
// vuol dire appoggiarsi a questi, non tirare a indovinare.
{
  const prims: Prim[] = [];
  const voci: [string, string, Tinta][] = [
    ['mat.unPasso', '70 cm', 'blu'],
    ['mat.laManiglia', '1 m', 'verde'],
    ['mat.unaBottiglia', '1,5 l', 'viola'],
    ['mat.unaMela', '150 g', 'ocra'],
  ];
  voci.forEach(([chiave, valore, tinta], i) => {
    const y = 40 + i * 38;
    prims.push({ t: 'poly', punti: [P(34, y), P(336, y), P(336, y + 28), P(34, y + 28)], riempi: i % 2 === 0 ? 'pieno' : 'sfondo', bordo: tinta, spessore: 1.6, chiusa: true });
    prims.push({ t: 'testo', p: P(48, y + 14), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(322, y + 14), testo: valore, corpo: 14, peso: 'forte', tinta, ancora: 'fine' });
  });
  prims.push({ t: 'linea', da: P(30, 202), a: P(340, 202), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(185, 226), testo: '4700 = 4,7 × 1000', corpo: 13, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(185, 250), chiave: 'mat.ordineMille', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-ordine-grandezza', fig(370, 264, prims, 'mat.stimaDid'));
}

// ---------------------------------------------------------------------------
// 25. La notazione scientifica
// ---------------------------------------------------------------------------

// La virgola che salta: ogni posto che attraversa vale un'unità di
// esponente. Otto posti a sinistra, esponente 8.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(184, 46), testo: '150 000 000', corpo: 20, peso: 'forte', ancora: 'mezzo' });
  // L'arco che mostra il salto della virgola.
  prims.push({ t: 'path', d: 'M 252 56 Q 196 92 124 56', bordo: 'rosso', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(136, 62), a: P(124, 56), tinta: 'rosso', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(188, 96), chiave: 'mat.ottoPosti', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(184, 110), a: P(184, 132), tinta: 'tenue', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(184, 164), testo: '1,5 × 10⁸', corpo: 22, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 186), a: P(340, 186), tinta: 'tenue', spessore: 1 });
  // La regola: il primo numero sta fra 1 e 10.
  prims.push({ t: 'testo', p: P(185, 212), chiave: 'mat.fraUnoEDieci', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(108, 240), testo: '12 × 10³', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(72, 240), a: P(144, 240), tinta: 'rosso', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(262, 240), testo: '1,2 × 10⁴', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-notazione-scientifica', fig(370, 254, prims, 'mat.notazioneDid'));
}

// ---------------------------------------------------------------------------
// 26. Le grandezze derivate
// ---------------------------------------------------------------------------

// Tre rapporti, con la barra che si legge « per ogni ». Sotto, il conto
// della lezione: 120 km in 2 h fanno 60 km/h.
{
  const prims: Prim[] = [];
  const voce = (i: number, chiave: string, formula: string, unita: string, tinta: Tinta) => {
    const y = 40 + i * 46;
    prims.push({ t: 'poly', punti: [P(34, y), P(336, y), P(336, y + 34), P(34, y + 34)], riempi: 'pieno', bordo: tinta, spessore: 1.8, chiusa: true });
    prims.push({ t: 'testo', p: P(48, y + 17), chiave, testo: '', corpo: 11, peso: 'forte', tinta, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(176, y + 17), testo: formula, corpo: 13, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(322, y + 17), testo: unita, corpo: 12, peso: 'forte', tinta, ancora: 'fine' });
  };
  voce(0, 'mat.velocita', 'spazio : tempo', 'km/h', 'verde');
  voce(1, 'mat.densita', 'massa : volume', 'kg/m³', 'viola');
  voce(2, 'mat.portata', 'volume : tempo', 'l/s', 'blu');
  prims.push({ t: 'linea', da: P(30, 190), a: P(340, 190), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(185, 214), chiave: 'mat.perOgni', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(185, 242), testo: '120 km : 2 h = 60 km/h', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-grandezze-derivate', fig(370, 256, prims, 'mat.derivateDid'));
}

// ---------------------------------------------------------------------------
// 27. La sensibilità dello strumento
// ---------------------------------------------------------------------------

// Due righelli sullo stesso oggetto: uno con le tacche ogni centimetro, uno
// ogni millimetro. Con il primo non puoi scrivere i decimi, con il secondo sì.
{
  const prims: Prim[] = [];
  const x = 44;
  const w = 268;
  prims.push({ t: 'testo', p: P(x + w / 2, 30), chiave: 'mat.stessoOggetto', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  // L'oggetto misurato, lungo 7,3 cm: la stessa barra sopra i due righelli.
  for (const y of [44, 148]) {
    prims.push({ t: 'poly', punti: [P(x, y), P(x + w * 0.73, y), P(x + w * 0.73, y + 14), P(x, y + 14)], riempi: 'pienoVerde', bordo: 'base', spessore: 1.6, chiusa: true });
  }
  prims.push(...righello(x, 62, w, 16, 0, 10, 1, { numeriOgni: 1, unita: 'cm' }));
  prims.push({ t: 'testo', p: P(x + w / 2, 122), chiave: 'mat.circaSette', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push(...righello(x, 166, w, 16, 0, 10, 0.1, { numeriOgni: 1, unita: 'cm' }));
  prims.push({ t: 'testo', p: P(x + w / 2, 226), testo: '7,3 cm', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 242), a: P(340, 242), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(185, 266), chiave: 'mat.nonPuoiScrivere', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-sensibilita', fig(370, 280, prims, 'mat.sensibilitaDid'));
}

// ---------------------------------------------------------------------------
// 28. L'arrotondamento ai 5 centesimi
// ---------------------------------------------------------------------------

// La retta dei centesimi, con i due conti della lezione: 7.23 sale a 7.25,
// 7.22 scende a 7.20. Si guarda chi è più vicino.
{
  const prims: Prim[] = [];
  const r = retta({ x0: 54, x1: 322, y: 86, da: 7.15, a: 7.3 });
  prims.push(...r.asse(), ...r.tacche(0.01, { etichette: false }));
  for (const v of [7.15, 7.2, 7.25, 7.3]) {
    prims.push({ t: 'linea', da: P(r.X(v), 76), a: P(r.X(v), 96), tinta: 'base', spessore: 2 });
    prims.push(r.scritta(v, v.toFixed(2), { tinta: 'tenue', corpo: 10 }));
  }
  // I due conti, con la freccia verso il centesimo più vicino.
  prims.push(...r.punto(7.23, { tinta: 'rosso', etichetta: '7.23', sopra: true }));
  prims.push({ t: 'freccia', da: P(r.X(7.23), 52), a: P(r.X(7.25) - 3, 52), tinta: 'verde', spessore: 2 });
  prims.push(...r.punto(7.22, { tinta: 'viola', etichetta: '7.22', corpo: 11 }));
  prims.push({ t: 'freccia', da: P(r.X(7.22), 128), a: P(r.X(7.2) + 3, 128), tinta: 'viola', spessore: 2 });
  prims.push({ t: 'linea', da: P(30, 152), a: P(340, 152), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(112, 178), testo: '7.23 → 7.25', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(262, 178), testo: '7.22 → 7.20', corpo: 14, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(185, 204), chiave: 'mat.piuVicino', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-arrotondamento', fig(370, 218, prims, 'mat.denaroDid'));
}

// ---------------------------------------------------------------------------
// 29. L'ampiezza degli angoli
// ---------------------------------------------------------------------------

// Il goniometro appoggiato sul vertice, con l'angolo di 30 gradi e mezzo
// della lezione. A destra i tre angoli da ricordare.
{
  const prims: Prim[] = [];
  // L angolo disegnato è proprio quello della lezione: 30,5 gradi.
  prims.push(...goniometro(P(104, 148), 76, { angolo: 30.5, numeriOgni: 60 }));
  prims.push({ t: 'testo', p: P(104, 186), chiave: 'mat.ilVertice', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(216, 32), a: P(216, 192), tinta: 'tenue', spessore: 1 });
  // I tre angoli notevoli, come frazioni del giro.
  const notevole = (i: number, gradi: string, chiave: string, tinta: Tinta) => {
    // L etichetta va SOTTO i gradi, non di fianco: in tedesco
    // « gestreckter Winkel » è molto più lungo di « angolo piatto » e di
    // fianco uscirebbe dal riquadro.
    const y = 50 + i * 50;
    prims.push({ t: 'testo', p: P(244, y), testo: gradi, corpo: 17, peso: 'forte', tinta, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(244, y + 17), chiave, testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  };
  notevole(0, '360°', 'mat.giro', 'viola');
  notevole(1, '180°', 'mat.piatto', 'blu');
  notevole(2, '90°', 'mat.retto', 'verde');
  prims.push({ t: 'linea', da: P(30, 206), a: P(344, 206), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(187, 232), testo: '30,5° = 30° 30′', corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-goniometro', fig(374, 246, prims, 'mat.angoliDid'));
}
