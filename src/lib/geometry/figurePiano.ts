// Le figure del capitolo « Piano cartesiano e funzioni ».
//
// Tre regole, le stesse del catalogo di geometria più una.
//
// 1) I numeri sono quelli della lezione. Se il testo parla del taxi che chiede
//    6 fr. e 2 fr. al km, il grafico disegna y = 2x + 6 e non una retta
//    qualsiasi che le somiglia.
// 2) Le parole passano dal dizionario (chiave), i numeri e le lettere no.
// 3) Niente pixel. Tutto si dice in coordinate matematiche e il generatore
//    calcola il disegno: così un punto dichiarato in (2; 3) cade davvero
//    sull'incrocio delle sue graduazioni, e non « quasi ».
import { registra, type Prim } from './figure';
import { numero, piano } from './piano';

// ---------------------------------------------------------------------------
// 1. Il piano cartesiano: assi, origine, quadranti
// ---------------------------------------------------------------------------

{
  const p = piano(360, 330, { xmin: -4, xmax: 4, ymin: -4, ymax: 4, scalaUguale: true });
  p.punto(0, 0, { tinta: 'ocra', etichetta: 'O', dove: 'sottoSinistra' });
  // I quadranti si numerano 1, 2, 3, 4 e non I, II, III, IV: in un carattere
  // senza grazie « II » si legge « 11 », ed è peggio di non scriverlo. Stanno
  // in mezzo al quadrato, dove nessun punto della lezione può cascare.
  p.etichetta(2.5, 2.5, '1', { dove: 'centro', tinta: 'tenue', corpo: 16 });
  p.etichetta(-2.5, 2.5, '2', { dove: 'centro', tinta: 'tenue', corpo: 16 });
  p.etichetta(-2.5, -2.5, '3', { dove: 'centro', tinta: 'tenue', corpo: 16 });
  p.etichetta(2.5, -2.5, '4', { dove: 'centro', tinta: 'tenue', corpo: 16 });
  registra('pc-assi', p.fine({ chiave: 'fig.pc.assi' }));
}

// Le coordinate di un punto: prima quanto a destra, poi quanto in su.
{
  const p = piano(360, 300, { xmin: -1, xmax: 5, ymin: -1, ymax: 4, scalaUguale: true });
  p.punto(3, 2, { tinta: 'rosso', guide: true, etichetta: 'P(3; 2)', dove: 'sopraDestra' });
  p.freccia(0, -0.55, 3, -0.55, { tinta: 'blu' });
  p.etichetta(1.5, -0.55, '3', { dove: 'sotto', tinta: 'blu' });
  p.freccia(-0.55, 0, -0.55, 2, { tinta: 'verde' });
  p.etichetta(-0.55, 1, '2', { dove: 'sinistra', tinta: 'verde' });
  registra('pc-coordinate', p.fine({ chiave: 'fig.pc.coordinate' }));
}

// Quattro punti nei quattro quadranti, con le guide: la figura di riferimento
// per imparare a leggere e a scrivere una coppia.
{
  const p = piano(380, 350, { xmin: -4, xmax: 4, ymin: -4, ymax: 4, scalaUguale: true });
  p.punto(2, 3, { tinta: 'verde', guide: true, etichetta: '(2; 3)', dove: 'sopraDestra' });
  p.punto(-3, 1, { tinta: 'rosso', guide: true, etichetta: '(−3; 1)', dove: 'sopraSinistra' });
  p.punto(-1, -2, { tinta: 'blu', guide: true, etichetta: '(−1; −2)', dove: 'sottoSinistra' });
  p.punto(0, 0, { tinta: 'ocra', etichetta: '(0; 0)', dove: 'sopraDestra' });
  registra('pc-quattro-punti', p.fine({ chiave: 'fig.pc.quattroPunti' }));
}

// Il rettangolo dell'esempio svolto: A(0;0) B(4;0) C(4;3) D(0;3), area 12.
{
  const p = piano(360, 300, { xmin: -0.8, xmax: 5, ymin: -0.8, ymax: 4, scalaUguale: true });
  p.spezzata([[0, 0], [4, 0], [4, 3], [0, 3]], { chiusa: true, riempi: 'pieno', tinta: 'base', spessore: 2.2 });
  p.punto(0, 0, { tinta: 'base', etichetta: 'A(0; 0)', dove: 'sottoSinistra', r: 3.5 });
  p.punto(4, 0, { tinta: 'base', etichetta: 'B(4; 0)', dove: 'sottoDestra', r: 3.5 });
  p.punto(4, 3, { tinta: 'base', etichetta: 'C(4; 3)', dove: 'sopraDestra', r: 3.5 });
  p.punto(0, 3, { tinta: 'base', etichetta: 'D(0; 3)', dove: 'sopraSinistra', r: 3.5 });
  p.etichetta(2, 0, '4', { dove: 'sopra', tinta: 'blu' });
  p.etichetta(4, 1.5, '3', { dove: 'sinistra', tinta: 'verde' });
  p.etichetta(2, 1.5, '12', { dove: 'centro', tinta: 'rosso', corpo: 14 });
  registra('pc-rettangolo', p.fine({ chiave: 'fig.pc.rettangolo' }));
}

// Dati che vengono da una formula: linea continua.
{
  const p = piano(340, 280, { xmin: -0.5, xmax: 5, ymin: -0.5, ymax: 5, passoX: 1, passoY: 1 });
  p.retta(1, 0, { tinta: 'blu', spessore: 2.6 });
  for (const x of [1, 2, 3, 4]) p.punto(x, x, { tinta: 'blu', r: 3.5 });
  registra('pc-linea-continua', p.fine({ chiave: 'fig.pc.continua' }));
}

// Dati che vengono da misure: punti separati, e in mezzo non si sa.
{
  const p = piano(340, 280, { xmin: -0.5, xmax: 5, ymin: -0.5, ymax: 5, passoX: 1, passoY: 1 });
  for (const [x, y] of [[1, 1.5], [2, 2.2], [3, 1.8], [4, 3.4]] as [number, number][]) {
    p.punto(x, y, { tinta: 'rosso', r: 4.5 });
  }
  registra('pc-punti-isolati', p.fine({ chiave: 'fig.pc.isolati' }));
}

// ---------------------------------------------------------------------------
// 2. Che cos'è una funzione
// ---------------------------------------------------------------------------

// La macchina: un ingresso, una sola uscita. Questa non vive nel piano, quindi
// è disegnata in pixel come le figure di geometria.
{
  const scatola: Prim[] = [
    { t: 'poly', punti: [{ x: 120, y: 40 }, { x: 240, y: 40 }, { x: 240, y: 130 }, { x: 120, y: 130 }], riempi: 'pieno', bordo: 'base', spessore: 2.2, chiusa: true },
    { t: 'testo', p: { x: 180, y: 80 }, testo: 'f', corpo: 26, corsivo: true, peso: 'forte', ancora: 'mezzo' },
    { t: 'testo', p: { x: 180, y: 108 }, chiave: 'fig.pc.macchina', testo: '', corpo: 11, tinta: 'tenue', ancora: 'mezzo' },
    { t: 'freccia', da: { x: 30, y: 85 }, a: { x: 112, y: 85 }, tinta: 'blu', spessore: 2 },
    { t: 'freccia', da: { x: 248, y: 85 }, a: { x: 330, y: 85 }, tinta: 'verde', spessore: 2 },
    { t: 'testo', p: { x: 70, y: 76 }, testo: 'x', corpo: 16, corsivo: true, peso: 'forte', tinta: 'blu', ancora: 'mezzo' },
    { t: 'testo', p: { x: 70, y: 108 }, chiave: 'fig.pc.ingresso', testo: '', corpo: 11, tinta: 'blu', ancora: 'mezzo' },
    { t: 'testo', p: { x: 292, y: 76 }, testo: 'y', corpo: 16, corsivo: true, peso: 'forte', tinta: 'verde', ancora: 'mezzo' },
    { t: 'testo', p: { x: 292, y: 108 }, chiave: 'fig.pc.uscita', testo: '', corpo: 11, tinta: 'verde', ancora: 'mezzo' },
    { t: 'testo', p: { x: 180, y: 160 }, chiave: 'fig.pc.unaSola', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' },
  ];
  registra('fz-macchina', { w: 360, h: 175, prims: scatola, didascaliaChiave: 'fig.pc.macchinaDid' });
}

// Perché « due uscite » è vietato: la prova della retta verticale.
{
  const p = piano(340, 290, { xmin: -0.5, xmax: 4, ymin: -0.5, ymax: 5, scalaUguale: true });
  p.rettaVerticale(2, { tinta: 'rosso', tratteggio: true, spessore: 1.8 });
  p.punto(2, 1.5, { tinta: 'rosso', r: 5 });
  p.punto(2, 4, { tinta: 'rosso', r: 5 });
  p.etichetta(2, 4, '?', { dove: 'sopraDestra', tinta: 'rosso', corpo: 15 });
  p.etichetta(2, 1.5, '?', { dove: 'sottoDestra', tinta: 'rosso', corpo: 15 });
  p.etichetta(2, -0.5, '2', { dove: 'sotto', tinta: 'rosso' });
  registra('fz-non-funzione', p.fine({ chiave: 'fig.pc.nonFunzione' }));
}

// ---------------------------------------------------------------------------
// 3. Il linguaggio: f(x) = 2x + 1
// ---------------------------------------------------------------------------

{
  const p = piano(360, 300, { xmin: -1, xmax: 4, ymin: -1, ymax: 8, passoY: 1, numeriY: [1, 3, 5, 7] });
  p.retta(2, 1, { tinta: 'blu', etichetta: 'y = 2x + 1', dovEtichetta: 0.55 });
  for (const [x, y] of [[0, 1], [1, 3], [2, 5], [3, 7]] as [number, number][]) {
    p.punto(x, y, { tinta: 'blu', r: 4, etichetta: `(${x}; ${y})`, dove: 'sottoDestra' });
  }
  registra('fz-quattro-modi', p.fine({ chiave: 'fig.pc.quattroModi' }));
}

// f(3) = 7 letto sul grafico: entro dalla x, esco dalla y.
{
  const p = piano(360, 300, { xmin: -1, xmax: 4, ymin: -1, ymax: 8, passoY: 1, numeriY: [1, 3, 5, 7] });
  p.retta(2, 1, { tinta: 'tenue', spessore: 2 });
  p.punto(3, 7, { tinta: 'rosso', guide: true, r: 5 });
  p.etichetta(3, -1, '3', { dove: 'sotto', tinta: 'blu' });
  p.etichetta(0, 7, '7', { dove: 'sinistra', tinta: 'verde' });
  p.etichetta(1.4, 7.4, 'f(3) = 7', { dove: 'sopra', tinta: 'rosso', corpo: 13 });
  registra('fz-fdix', p.fine({ chiave: 'fig.pc.fdix' }));
}

// ---------------------------------------------------------------------------
// 4. Successioni: la regola che porta da un termine al successivo
// ---------------------------------------------------------------------------

// I termini in fila, con il salto scritto sopra. Non è un piano cartesiano:
// qui si guarda il passaggio, non la coppia.
function successione(nome: string, termini: number[], salto: string, tinta: 'blu' | 'verde', did: string): void {
  const prims: Prim[] = [];
  const x0 = 34;
  const passo = (360 - 2 * x0) / (termini.length - 1);
  termini.forEach((v, i) => {
    const x = x0 + i * passo;
    prims.push({ t: 'testo', p: { x, y: 96 }, testo: numero(v), corpo: 19, peso: 'forte', ancora: 'mezzo' });
    if (i < termini.length - 1) {
      prims.push({ t: 'freccia', da: { x: x + 20, y: 62 }, a: { x: x + passo - 20, y: 62 }, tinta, spessore: 1.6 });
      prims.push({ t: 'testo', p: { x: x + passo / 2, y: 50 }, testo: salto, corpo: 12, peso: 'forte', tinta, ancora: 'mezzo' });
    }
  });
  prims.push({ t: 'testo', p: { x: 180, y: 128 }, testo: '...', corpo: 16, tinta: 'tenue', ancora: 'mezzo' });
  registra(nome, { w: 360, h: 145, prims, didascaliaChiave: did });
}

successione('succ-somma', [3, 7, 11, 15], '+4', 'blu', 'fig.pc.succSomma');
successione('succ-prodotto', [2, 6, 18, 54], '× 3', 'verde', 'fig.pc.succProdotto');

// La stessa successione vista come funzione: il posto sull'asse x, il termine
// sull'asse y. I punti restano separati, perché il posto 2,5 non esiste.
{
  const p = piano(340, 290, { xmin: -0.3, xmax: 5, ymin: -1.5, ymax: 18, passoX: 1, passoY: 2, numeriY: [4, 8, 12, 16] });
  for (const [x, y] of [[1, 3], [2, 7], [3, 11], [4, 15]] as [number, number][]) {
    p.punto(x, y, { tinta: 'blu', r: 4.5, etichetta: numero(y), dove: 'sopraSinistra' });
  }
  registra('succ-grafico', p.fine({ chiave: 'fig.pc.succGrafico' }));
}

// ---------------------------------------------------------------------------
// 5. La tabella dei valori
// ---------------------------------------------------------------------------

// Una tabella che viene da una regola: i punti stanno su una retta, e la
// tabella si completa con il calcolo.
{
  const p = piano(350, 300, { xmin: -0.4, xmax: 5, ymin: -1.5, ymax: 15, passoX: 1, passoY: 3 });
  p.retta(3, 0, { tinta: 'tenue', spessore: 1.8, tratteggio: true });
  for (const [x, y] of [[1, 3], [2, 6], [3, 9], [4, 12]] as [number, number][]) {
    p.punto(x, y, { tinta: 'blu', r: 4.5, etichetta: numero(y), dove: 'sopraSinistra' });
  }
  p.etichetta(4.1, 13.6, 'y = 3 · x', { dove: 'sinistra', tinta: 'blu', corpo: 13 });
  registra('tab-regola', p.fine({ chiave: 'fig.pc.tabRegola' }));
}

// Una tabella che viene da misure: fra una misura e l'altra non si calcola, si
// stima soltanto. Per questo in mezzo c'è un punto interrogativo e non un punto.
{
  const p = piano(350, 290, { xmin: 7, xmax: 13, ymin: 10, ymax: 20, passoX: 1, passoY: 2, nomeX: 'h', nomeY: '°C' });
  for (const [x, y] of [[8, 12], [10, 15], [12, 19]] as [number, number][]) {
    p.punto(x, y, { tinta: 'rosso', r: 4.5, etichetta: numero(y), dove: 'sopraSinistra' });
  }
  p.rettaVerticale(9, { tinta: 'tenue', tratteggio: true, spessore: 1.4 });
  p.etichetta(9, 16.5, '?', { dove: 'centro', tinta: 'ocra', corpo: 18 });
  registra('tab-misure', p.fine({ chiave: 'fig.pc.tabMisure' }));
}

// ---------------------------------------------------------------------------
// 6. Dalla situazione alla formula
// ---------------------------------------------------------------------------

// Il taxi: 6 fr. alla partenza, 2 fr. al km. La parte fissa si vede come il
// pezzo di asse y che la retta ha già percorso quando x vale zero.
{
  const p = piano(360, 300, { xmin: -0.6, xmax: 10, ymin: -2, ymax: 28, passoX: 2, passoY: 4, nomeX: 'km', nomeY: 'fr.' });
  p.retta(2, 6, { tinta: 'blu', etichetta: 'y = 2x + 6', dovEtichetta: 0.6 });
  p.segmento(0, 0, 0, 6, { tinta: 'rosso', spessore: 4 });
  p.punto(0, 6, { tinta: 'rosso', r: 4.5 });
  p.etichetta(0, 3, '6', { dove: 'sinistra', tinta: 'rosso', corpo: 13 });
  p.punto(10, 26, { tinta: 'verde', guide: true, r: 4.5, etichetta: '26', dove: 'sopraSinistra' });
  registra('fz-taxi', p.fine({ chiave: 'fig.pc.taxi' }));
}

// La piscina che perde acqua: la parte che cresce può anche far scendere.
{
  const p = piano(360, 300, { xmin: -1, xmax: 16, ymin: -30, ymax: 330, passoX: 5, passoY: 50, numeriY: [100, 200, 300], nomeX: 'min', nomeY: 'l' });
  p.retta(-20, 300, { tinta: 'blu', etichetta: 'y = 300 − 20x', dovEtichetta: 0.42 });
  p.punto(0, 300, { tinta: 'rosso', r: 4.5 });
  p.punto(5, 200, { tinta: 'verde', guide: true, r: 4.5, etichetta: '200', dove: 'sopraDestra' });
  p.punto(15, 0, { tinta: 'ocra', r: 4.5 });
  registra('fz-piscina', p.fine({ chiave: 'fig.pc.piscina' }));
}

// ---------------------------------------------------------------------------
// 7. Proporzionalità diretta e inversa
// ---------------------------------------------------------------------------

// y = 2,5 · x: i punti della tabella delle mele, e la retta che passa per
// l'origine perché per zero chili si pagano zero franchi.
{
  const p = piano(360, 300, { xmin: -0.6, xmax: 8, ymin: -2, ymax: 20, passoX: 1, passoY: 5, nomeX: 'kg', nomeY: 'fr.' });
  p.retta(2.5, 0, { tinta: 'blu', etichetta: 'y = 2,5 · x', dovEtichetta: 0.95 });
  for (const [x, y] of [[2, 5], [4, 10], [6, 15]] as [number, number][]) {
    p.punto(x, y, { tinta: 'verde', r: 4.5, etichetta: numero(y), dove: 'sopraSinistra' });
  }
  p.punto(0, 0, { tinta: 'rosso', r: 5.5 });
  p.etichetta(0, 0, '(0; 0)', { dove: 'sottoDestra', tinta: 'rosso' });
  registra('prop-diretta', p.fine({ chiave: 'fig.pc.propDiretta' }));
}

// Il confronto che chiarisce l'equivoco: due rette che salgono, una sola è una
// proporzionalità diretta. Quella del taxi parte da 6 e non dall'origine.
{
  const p = piano(380, 300, { xmin: -0.8, xmax: 8, ymin: -2.5, ymax: 24, passoX: 1, passoY: 5, numeriY: [5, 10, 15, 20] });
  p.retta(2.5, 0, { tinta: 'verde', etichetta: 'y = 2,5x', dovEtichetta: 0.78 });
  p.retta(2, 6, { tinta: 'rosso', etichetta: 'y = 2x + 6', dovEtichetta: 0.5 });
  p.punto(0, 0, { tinta: 'verde', r: 5 });
  p.punto(0, 6, { tinta: 'rosso', r: 5 });
  registra('prop-diretta-no', p.fine({ chiave: 'fig.pc.propDirettaNo' }));
}

// x · y = 120: la curva scende e si avvicina agli assi senza toccarli. Un muro
// non si dipinge in zero ore nemmeno con mille operai.
{
  const p = piano(370, 300, { xmin: -0.8, xmax: 13, ymin: -6, ymax: 72, passoX: 2, passoY: 10, numeriY: [20, 40, 60], nomeY: 'h' });
  p.curva((x) => 120 / x, { tinta: 'blu', da: 1.75, a: 13, etichetta: 'x · y = 120', dovEtichetta: 0.5 });
  for (const [x, y] of [[2, 60], [4, 30], [8, 15]] as [number, number][]) {
    p.punto(x, y, { tinta: 'verde', r: 4.5, etichetta: numero(y), dove: 'sopraDestra' });
  }
  registra('prop-inversa', p.fine({ chiave: 'fig.pc.propInversa' }));
}

// I tre casi messi in fila: rapporto costante, prodotto costante, nessuno dei
// due. Il terzo è una retta onesta che però non passa per l'origine.
{
  const p = piano(370, 300, { xmin: -0.6, xmax: 4, ymin: -2, ymax: 14, passoX: 1, passoY: 2, numeriY: [4, 8, 12] });
  p.retta(4, 0, { tinta: 'verde', etichetta: 'y = 4x', dovEtichetta: 0.8 });
  p.curva((x) => 12 / x, { tinta: 'rosso', da: 0.88, a: 4, etichetta: 'y = 12 : x', dovEtichetta: 0.62 });
  p.retta(2, 1, { tinta: 'blu', etichetta: 'y = 2x + 1', dovEtichetta: 0.9 });
  for (const [x, y, t] of [[1, 4, 'verde'], [2, 8, 'verde'], [1, 12, 'rosso'], [2, 6, 'rosso'], [3, 4, 'rosso'], [1, 3, 'blu'], [2, 5, 'blu']] as [number, number, 'verde' | 'rosso' | 'blu'][]) {
    p.punto(x, y, { tinta: t, r: 3.6 });
  }
  registra('legame-tre-casi', p.fine({ chiave: 'fig.pc.treCasi' }));
}

// ---------------------------------------------------------------------------
// 8. La funzione lineare y = m·x + q
// ---------------------------------------------------------------------------

// Che cosa sono m e q, visti sul disegno: q è dove la retta taglia l'asse y,
// m è di quanto sale la retta quando x avanza di uno.
{
  const p = piano(370, 310, { xmin: -1.2, xmax: 4, ymin: -2, ymax: 13, passoX: 1, passoY: 2, numeriY: [4, 6, 8, 10, 12] });
  p.retta(3, 2, { tinta: 'blu', etichetta: 'y = 3x + 2', dovEtichetta: 0.62 });
  p.punto(0, 2, { tinta: 'rosso', r: 5 });
  p.etichetta(0, 2, 'q = 2', { dove: 'sopraSinistra', tinta: 'rosso' });
  // Il triangolino della pendenza: un passo a destra, tre in su.
  p.segmento(0, 2, 1, 2, { tinta: 'verde', spessore: 2, tratteggio: true });
  p.segmento(1, 2, 1, 5, { tinta: 'verde', spessore: 2, tratteggio: true });
  p.etichetta(0.5, 2, '+1', { dove: 'sotto', tinta: 'verde', corpo: 11 });
  p.etichetta(1, 3.5, '+3', { dove: 'destra', tinta: 'verde', corpo: 11 });
  p.etichetta(2.1, 1.2, 'm = 3', { dove: 'centro', tinta: 'verde', corpo: 13 });
  registra('retta-m-q', p.fine({ chiave: 'fig.pc.rettaMQ' }));
}

// Che cosa cambia al cambiare di m: più m è grande, più la retta è ripida; se
// m è negativo la retta scende da sinistra a destra.
{
  const p = piano(370, 310, { xmin: -4, xmax: 4, ymin: -4, ymax: 4, scalaUguale: true, numeriX: [-3, -2, -1, 1, 2, 3], numeriY: [-3, -2, -1, 1, 2, 3] });
  p.retta(3, 0, { tinta: 'rosso', etichetta: 'm = 3', dovEtichetta: 0.97 });
  p.retta(1, 0, { tinta: 'blu', etichetta: 'm = 1', dovEtichetta: 0.96 });
  p.retta(0.5, 0, { tinta: 'verde', etichetta: 'm = 0,5', dovEtichetta: 0.96, sottoEtichetta: true });
  p.retta(-1, 0, { tinta: 'ocra', etichetta: 'm = −1', dovEtichetta: 0.1 });
  registra('pendenza-confronto', p.fine({ chiave: 'fig.pc.pendenza' }));
}

// Una retta che scende: y = −x + 4, l'esempio svolto della lezione.
{
  const p = piano(360, 300, { xmin: -1, xmax: 6, ymin: -2, ymax: 6, scalaUguale: true, numeriY: [-2, -1, 1, 2, 3, 5, 6] });
  p.retta(-1, 4, { tinta: 'blu', etichetta: 'y = −x + 4', dovEtichetta: 0.22 });
  p.punto(0, 4, { tinta: 'rosso', r: 4.5, etichetta: 'q = 4', dove: 'sopraSinistra' });
  p.punto(1, 3, { tinta: 'verde', guide: true, r: 4.5, etichetta: '(1; 3)', dove: 'sopraDestra' });
  registra('retta-m-negativo', p.fine({ chiave: 'fig.pc.rettaScende' }));
}

// Trovare un punto: scelgo la x, calcolo la y, e il punto sta sulla retta.
{
  const p = piano(360, 310, { xmin: -1, xmax: 5, ymin: -3, ymax: 13, passoX: 1, passoY: 2, numeriY: [2, 4, 6, 8, 10, 12] });
  p.retta(3, -1, { tinta: 'blu', etichetta: 'y = 3x − 1', dovEtichetta: 0.45 });
  p.punto(4, 11, { tinta: 'rosso', guide: true, r: 5, etichetta: '(4; 11)', dove: 'sopraSinistra' });
  p.etichetta(4, -3, '4', { dove: 'sotto', tinta: 'blu' });
  registra('retta-trova-punto', p.fine({ chiave: 'fig.pc.trovaPunto' }));
}

// ---------------------------------------------------------------------------
// 9. Due rette: incontro e parallele
// ---------------------------------------------------------------------------

{
  const p = piano(370, 310, { xmin: -1, xmax: 5, ymin: -2, ymax: 10, passoX: 1, passoY: 2, numeriY: [2, 4, 6, 8] });
  p.retta(2, 0, { tinta: 'blu', etichetta: 'y = 2x', dovEtichetta: 0.9 });
  p.retta(1, 3, { tinta: 'verde', etichetta: 'y = x + 3', dovEtichetta: 0.9 });
  p.punto(3, 6, { tinta: 'rosso', guide: true, r: 5.5, etichetta: '(3; 6)', dove: 'sopraSinistra' });
  registra('due-rette', p.fine({ chiave: 'fig.pc.dueRette' }));
}

// Stessa pendenza, nessun incontro: restano sempre alla stessa distanza.
{
  const p = piano(360, 300, { xmin: -1, xmax: 4, ymin: -2, ymax: 9, passoX: 1, passoY: 2, numeriY: [2, 4, 6, 8] });
  p.retta(2, 1, { tinta: 'verde', etichetta: 'y = 2x + 1', dovEtichetta: 0.5 });
  p.retta(2, 0, { tinta: 'blu', etichetta: 'y = 2x', dovEtichetta: 0.78 });
  registra('due-rette-parallele', p.fine({ chiave: 'fig.pc.parallele' }));
}

// Il punto di pareggio fra due offerte: prima dell'incrocio conviene una,
// dopo l'altra.
{
  const p = piano(380, 310, { xmin: -0.8, xmax: 12, ymin: -20, ymax: 220, passoX: 2, passoY: 40, nomeX: 'film', nomeY: 'fr.' });
  p.retta(18, 0, { tinta: 'blu', etichetta: 'y = 18x', dovEtichetta: 0.93 });
  p.retta(10, 60, { tinta: 'verde', etichetta: 'y = 10x + 60', dovEtichetta: 0.84 });
  p.punto(7.5, 135, { tinta: 'rosso', guide: true, r: 5.5 });
  p.etichetta(7.5, -20, '7,5', { dove: 'sotto', tinta: 'rosso' });
  p.punto(0, 60, { tinta: 'verde', r: 4 });
  registra('offerta-pareggio', p.fine({ chiave: 'fig.pc.pareggio' }));
}

// ---------------------------------------------------------------------------
// 10. La parabola y = a·x²
// ---------------------------------------------------------------------------

{
  const p = piano(380, 310, { xmin: -3.9, xmax: 3.9, ymin: -2.5, ymax: 21, passoX: 1, passoY: 4, numeriX: [-3, -2, -1, 1, 2, 3] });
  p.curva((x) => 2 * x * x, { tinta: 'verde', campioni: 220 });
  for (const [x, y] of [[-3, 18], [-1, 2], [0, 0], [1, 2], [3, 18]] as [number, number][]) {
    p.punto(x, y, { tinta: 'blu', r: 4.5, etichetta: `(${numero(x)}; ${y})`, dove: x > 0 ? 'sopraDestra' : x < 0 ? 'sopraSinistra' : 'sottoDestra' });
  }
  p.etichetta(1.9, 14, 'y = 2x²', { dove: 'centro', tinta: 'verde', corpo: 14 });
  registra('parabola', p.fine({ chiave: 'fig.pc.parabola' }));
}

// Due parabole a confronto: a più grande stringe la curva.
{
  const p = piano(360, 300, { xmin: -3.2, xmax: 3.2, ymin: -1.5, ymax: 10, passoX: 1, passoY: 2, numeriX: [-3, -2, -1, 1, 2, 3] });
  p.curva((x) => x * x, { tinta: 'blu', campioni: 220 });
  p.curva((x) => 2 * x * x, { tinta: 'verde', campioni: 220 });
  p.etichetta(3, 9, 'y = x²', { dove: 'sinistra', tinta: 'blu', corpo: 12 });
  p.etichetta(1.55, 5.6, 'y = 2x²', { dove: 'sinistra', tinta: 'verde', corpo: 12 });
  registra('parabola-confronto', p.fine({ chiave: 'fig.pc.parabolaConfronto' }));
}

// ---------------------------------------------------------------------------
// 11. Grafico spazio-tempo
// ---------------------------------------------------------------------------

// Il tratto in salita avanza, quello orizzontale è una sosta: la pendenza è la
// velocità, e qui si vede perché.
{
  const p = piano(370, 300, { xmin: -0.3, xmax: 4.5, ymin: -5, ymax: 55, passoX: 1, passoY: 10, nomeX: 'h', nomeY: 'km' });
  p.spezzata([[0, 0], [2, 30], [3, 30], [4, 48]], { tinta: 'blu', spessore: 2.8 });
  p.punto(0, 0, { tinta: 'blu', r: 4 });
  p.punto(2, 30, { tinta: 'blu', r: 4 });
  p.punto(3, 30, { tinta: 'blu', r: 4 });
  p.punto(4, 48, { tinta: 'blu', r: 4 });
  p.etichetta(2.5, 30, '', { chiave: 'fig.pc.fermo', dove: 'sopra', tinta: 'rosso', corpo: 11 });
  p.etichetta(1, 15, '', { chiave: 'fig.pc.avanza', dove: 'sottoDestra', tinta: 'verde', corpo: 11 });
  registra('spazio-tempo', p.fine({ chiave: 'fig.pc.spazioTempo' }));
}
