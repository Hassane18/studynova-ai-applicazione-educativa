// Le figure dei capitoli « Rapporti, proporzioni e percentuali » e
// « Calcolo letterale ».
//
// Due cose da sapere leggendo questo file.
// Le tabelle di proporzionalità sono CONTROLLATE dall'attrezzo: se una coppia
// non rispetta la costante, la figura non si costruisce nemmeno.
// I tre capitoli sugli sconti si somigliano nei numeri ma non nell'idea, e
// ciascuna figura mostra la propria: lo sconto in avanti, il ritorno al
// listino, e la trappola di sommare la percentuale al prezzo scontato.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { barraPercentuale, costanteProporzionale, quadratoBinomio, rettangoloFattori, tabellaProporzionale, tagliaPercentuale, type Coppia } from './rapporti';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// 30. La proporzione: medi ed estremi
// ---------------------------------------------------------------------------

// 2 : 7 = x : 21. L'arco di sopra lega i medi, quello di sotto gli estremi:
// la regola dice che i due prodotti sono uguali.
{
  const prims: Prim[] = [];
  const y = 82;
  const termini: [number, string, Tinta][] = [[66, '2', 'ocra'], [138, '7', 'blu'], [228, 'x', 'blu'], [300, '21', 'ocra']];
  for (const [x, t, tinta] of termini) {
    prims.push({ t: 'testo', p: P(x, y), testo: t, corpo: 24, peso: 'forte', tinta, ancora: 'mezzo' });
  }
  prims.push({ t: 'testo', p: P(102, y), testo: ':', corpo: 24, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(183, y), testo: '=', corpo: 24, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(264, y), testo: ':', corpo: 24, peso: 'forte', ancora: 'mezzo' });
  // I medi, sopra.
  prims.push({ t: 'path', d: 'M 138 56 Q 183 18 228 56', bordo: 'blu', spessore: 2 });
  prims.push({ t: 'testo', p: P(183, 30), chiave: 'mat.medi', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  // Gli estremi, sotto.
  prims.push({ t: 'path', d: 'M 66 96 Q 183 146 300 96', bordo: 'ocra', spessore: 2 });
  prims.push({ t: 'testo', p: P(183, 136), chiave: 'mat.estremi', testo: '', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 156), a: P(336, 156), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(183, 182), testo: '7 · x = 2 · 21', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(183, 208), testo: 'x = 42 : 7 = 6', corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-proporzione', fig(366, 222, prims, 'mat.proporzioneDid'));
}

// ---------------------------------------------------------------------------
// 31. Proporzionalità diretta e inversa
// ---------------------------------------------------------------------------

// Due tabelle affiancate. Nella diretta resta uguale il RAPPORTO, nell'inversa
// resta uguale il PRODOTTO. I dati sono quelli della lezione, e l'attrezzo
// rifiuterebbe una coppia sbagliata.
{
  const prims: Prim[] = [];
  const diretta: Coppia[] = [[1, 3], [4, 12], [9, 27]];
  const inversa: Coppia[] = [[4, 30], [6, 20], [8, 15]];
  prims.push({ t: 'testo', p: P(92, 26), chiave: 'mat.diretta', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push(...tabellaProporzionale(28, 38, 128, ['', ''], diretta, 'diretta', {
    tinta: 'verde', chiaveIntestazioni: ['mat.quaderni', 'mat.franchi'], corpo: 11,
  }));
  // Le espressioni sono quelle della lezione, ricostruite dai dati della
  // tabella: un quaderno costa 12 : 4 = 3, e 4 · 30 = 120.
  prims.push({ t: 'testo', p: P(92, 166), testo: `${diretta[1][1]} : ${diretta[1][0]} = ${costanteProporzionale(diretta, 'diretta')}`, corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(92, 186), chiave: 'mat.rapportoFisso', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(184, 24), a: P(184, 194), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(276, 26), chiave: 'mat.inversa', testo: '', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push(...tabellaProporzionale(212, 38, 128, ['', ''], inversa, 'inversa', {
    tinta: 'viola', chiaveIntestazioni: ['mat.lavoratori', 'mat.ore'], corpo: 11,
  }));
  prims.push({ t: 'testo', p: P(276, 166), testo: `${inversa[0][0]} · ${inversa[0][1]} = ${costanteProporzionale(inversa, 'inversa')}`, corpo: 13, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(276, 186), chiave: 'mat.prodottoFisso', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('mat-proporzionalita', fig(368, 204, prims, 'mat.proporzionalitaDid'));
}

// ---------------------------------------------------------------------------
// 32. La regola del tre: persone e giorni
// ---------------------------------------------------------------------------

// Il lavoro totale è un'area: 5 persone per 6 giorni sono 30 caselle, e così
// 10 persone per 3 giorni. Le due figure hanno forma diversa e area uguale.
{
  const prims: Prim[] = [];
  const griglia = (x: number, y: number, colonne: number, righe: number, lato: number, riempi: Tinta) => {
    prims.push({ t: 'poly', punti: [P(x, y), P(x + colonne * lato, y), P(x + colonne * lato, y + righe * lato), P(x, y + righe * lato)], riempi, bordo: 'base', spessore: 1.8, chiusa: true });
    let d = '';
    for (let i = 1; i < colonne; i++) d += `M ${x + i * lato} ${y} L ${x + i * lato} ${y + righe * lato} `;
    for (let j = 1; j < righe; j++) d += `M ${x} ${y + j * lato} L ${x + colonne * lato} ${y + j * lato} `;
    if (d) prims.push({ t: 'path', d: d.trim(), bordo: 'tenue', spessore: 0.8 });
  };
  const lato = 16;
  // 5 persone (colonne) per 6 giorni (righe).
  griglia(44, 40, 5, 6, lato, 'pienoVerde');
  prims.push({ t: 'quota', da: P(44, 136), a: P(44 + 5 * lato, 136), testo: '5', tinta: 'verde', scarto: 14, corpo: 12 });
  prims.push({ t: 'quota', da: P(40, 40), a: P(40, 136), testo: '6', tinta: 'verde', scarto: 12, corpo: 12 });
  prims.push({ t: 'testo', p: P(84, 28), testo: '5 · 6 = 30', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // 10 persone per 3 giorni: stessa area.
  griglia(190, 88, 10, 3, lato, 'pienoViola');
  prims.push({ t: 'quota', da: P(190, 136), a: P(190 + 10 * lato, 136), testo: '10', tinta: 'viola', scarto: 14, corpo: 12 });
  prims.push({ t: 'quota', da: P(186, 88), a: P(186, 136), testo: '3', tinta: 'viola', scarto: 12, corpo: 12 });
  prims.push({ t: 'testo', p: P(270, 76), testo: '10 · 3 = 30', corpo: 13, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 168), a: P(372, 168), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(201, 192), chiave: 'mat.lavoroCostante', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-regola-tre', fig(400, 206, prims, 'mat.regolaTreDid'));
}

// ---------------------------------------------------------------------------
// 33. Il prezzo al chilo
// ---------------------------------------------------------------------------

// Le due offerte della lezione, portate alla stessa unità: solo così si
// possono confrontare. Vince il prezzo al chilo più basso.
{
  const prims: Prim[] = [];
  const offerta = (x: number, chiave: string, conto: string, alChilo: string, tinta: Tinta, vince: boolean) => {
    prims.push({ t: 'poly', punti: [P(x, 34), P(x + 150, 34), P(x + 150, 152), P(x, 152)], riempi: vince ? 'pienoVerde' : 'pieno', bordo: tinta, spessore: vince ? 2.6 : 1.6, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 75, 58), chiave, testo: '', corpo: 12, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 75, 92), testo: conto, corpo: 11, ancora: 'mezzo' });
    prims.push({ t: 'linea', da: P(x + 20, 106), a: P(x + 130, 106), tinta: 'tenue', spessore: 1 });
    prims.push({ t: 'testo', p: P(x + 75, 134), testo: alChilo, corpo: 17, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  offerta(28, 'mat.offertaA', '3 · 1000 : 500', '6 fr/kg', 'ocra', false);
  // La lezione: « 0,6 kg a 5 fr. al chilo costano 0,6 · 5 = 3 fr ». Quindi
  // l offerta B è 3 fr per 600 g, e si porta al chilo come la A, con lo
  // stesso calcolo: prima c era scritto « 0,6 kg · 5 fr », che dà 3 fr, non
  // il prezzo al chilo scritto sotto.
  offerta(198, 'mat.offertaB', '3 · 1000 : 600', '5 fr/kg', 'verde', true);
  prims.push({ t: 'testo', p: P(188, 96), testo: '>', corpo: 22, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(188, 182), chiave: 'mat.stessaUnita', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-prezzo-al-chilo', fig(376, 196, prims, 'mat.prezzoChiloDid'));
}

// ---------------------------------------------------------------------------
// 34. La variazione percentuale
// ---------------------------------------------------------------------------

// Il libro passa da 40 a 30 franchi. La diminuzione di 10 si confronta con
// il valore INIZIALE, cioè 40: 10 su 40 è il 25 %.
{
  const prims: Prim[] = [];
  const x = 56;
  const w = 260;
  // Prima: 40 fr, l'intera barra.
  prims.push({ t: 'testo', p: P(x - 10, 56), testo: '40', corpo: 15, peso: 'forte', ancora: 'fine' });
  prims.push(...barraPercentuale(x, 40, w, 26, 0, { resto: 'pieno' }));
  // Dopo: 30 fr, cioè tre quarti della barra; il quarto che manca è la
  // diminuzione.
  prims.push({ t: 'testo', p: P(x - 10, 106), testo: '30', corpo: 15, peso: 'forte', ancora: 'fine' });
  prims.push(...barraPercentuale(x, 90, w, 26, 75, { parte: 'pienoVerde', resto: 'pienoRosso' }));
  const taglio = tagliaPercentuale(x, w, 75);
  prims.push({ t: 'quota', da: P(taglio, 116), a: P(x + w, 116), testo: '−10', tinta: 'rosso', scarto: 16, corpo: 12 });
  prims.push({ t: 'linea', da: P(30, 160), a: P(342, 160), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 186), testo: '(30 − 40) : 40 · 100 = −25%', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(186, 210), chiave: 'mat.sulIniziale', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-variazione-percentuale', fig(372, 224, prims, 'mat.variazioneDid'));
}

// ---------------------------------------------------------------------------
// 35. Lo sconto
// ---------------------------------------------------------------------------

// Il giubbotto da 200 franchi con il 25 % di sconto: la barra si taglia al
// 75 %. A sinistra quello che paghi, a destra quello che risparmi.
{
  const prims: Prim[] = [];
  const x = 36;
  const w = 300;
  prims.push(...barraPercentuale(x, 52, w, 40, 75, { parte: 'pienoVerde', resto: 'pienoRosso' }));
  const taglio = tagliaPercentuale(x, w, 75);
  prims.push({ t: 'testo', p: P((x + taglio) / 2, 72), testo: '75%', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P((taglio + x + w) / 2, 72), testo: '25%', corpo: 13, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'quota', da: P(x, 52), a: P(x + w, 52), testo: '200 fr', tinta: 'blu', scarto: -18, corpo: 13 });
  prims.push({ t: 'quota', da: P(x, 92), a: P(taglio, 92), testo: '150 fr', tinta: 'verde', scarto: 18, corpo: 13 });
  prims.push({ t: 'quota', da: P(taglio, 92), a: P(x + w, 92), testo: '50 fr', tinta: 'rosso', scarto: 18, corpo: 12 });
  prims.push({ t: 'testo', p: P((x + taglio) / 2, 140), chiave: 'mat.paghi', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P((taglio + x + w) / 2, 140), chiave: 'mat.risparmi', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 156), a: P(342, 156), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 182), testo: '200 · 75 : 100 = 150 fr', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-sconto', fig(372, 196, prims, 'mat.scontoDid'));
}

// ---------------------------------------------------------------------------
// 36. Dal prezzo scontato al listino
// ---------------------------------------------------------------------------

// 72 franchi dopo il 20 % di sconto. Quello che si conosce è l'80 % della
// barra; l'intera barra è l'incognita.
{
  const prims: Prim[] = [];
  const x = 36;
  const w = 300;
  prims.push(...barraPercentuale(x, 52, w, 40, 80, { parte: 'pienoVerde', resto: 'pienoRosso' }));
  const taglio = tagliaPercentuale(x, w, 80);
  prims.push({ t: 'testo', p: P((x + taglio) / 2, 72), testo: '80% = 72 fr', corpo: 14, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P((taglio + x + w) / 2, 72), testo: '20%', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'quota', da: P(x, 52), a: P(x + w, 52), testo: '100% = ?', tinta: 'rosso', scarto: -18, corpo: 14 });
  prims.push({ t: 'linea', da: P(30, 118), a: P(342, 118), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 146), testo: '72 : 0,80 = 90 fr', corpo: 17, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(186, 172), chiave: 'mat.dividiNonMoltiplica', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-listino', fig(372, 186, prims, 'mat.listinoDid'));
}

// ---------------------------------------------------------------------------
// 37. La trappola: non si somma lo sconto al prezzo scontato
// ---------------------------------------------------------------------------

// 75 franchi dopo il 20 % di sconto. Sommare il 20 % di 75 dà 90: sbagliato,
// perché il 20 % era calcolato sul prezzo iniziale, più grande di 75. La via
// giusta dà 93,75, e la prova lo conferma.
{
  const prims: Prim[] = [];
  // La via sbagliata, barrata.
  prims.push({ t: 'poly', punti: [P(28, 34), P(176, 34), P(176, 132), P(28, 132)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(102, 56), chiave: 'mat.sbagliato', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(102, 88), testo: '75 + 15 = 90', corpo: 14, peso: 'forte', ancora: 'mezzo' });
  // La riga che barra la via sbagliata passa a metà delle cifre: il punto di
  // una scritta è il suo centro.
  prims.push({ t: 'linea', da: P(46, 88), a: P(158, 88), tinta: 'rosso', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(102, 116), testo: '90 − 18 = 72 ≠ 75', corpo: 11, tinta: 'rosso', ancora: 'mezzo' });
  // La via giusta.
  prims.push({ t: 'poly', punti: [P(196, 34), P(344, 34), P(344, 132), P(196, 132)], riempi: 'pienoVerde', bordo: 'verde', spessore: 2.4, chiusa: true });
  prims.push({ t: 'testo', p: P(270, 56), chiave: 'mat.giusto', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(270, 88), testo: '75 : 0,80 = 93,75', corpo: 13, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(270, 116), testo: '93,75 − 18,75 = 75', corpo: 11, tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(28, 150), a: P(344, 150), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 174), chiave: 'mat.quarantaSessanta', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-trappola-sconto', fig(372, 188, prims, 'mat.trappolaDid'));
}

// ---------------------------------------------------------------------------
// 38. Raccogliere i termini simili
// ---------------------------------------------------------------------------

// 3 + 2(a + 4) − a. Le a sono tessere lunghe, le unità tessere piccole: si
// mettono insieme quelle dello stesso tipo. Due a meno una a lascia una a;
// tre unità più otto fanno undici.
{
  const prims: Prim[] = [];
  const tesseraA = (x: number, y: number, meno: boolean) => {
    prims.push({ t: 'poly', punti: [P(x, y), P(x + 34, y), P(x + 34, y + 18), P(x, y + 18)], riempi: meno ? 'pienoRosso' : 'pieno', bordo: meno ? 'rosso' : 'blu', spessore: 1.6, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 17, y + 9), testo: meno ? '−a' : 'a', corpo: 12, peso: 'forte', tinta: meno ? 'rosso' : 'blu', ancora: 'mezzo' });
  };
  const unita = (x: number, y: number, n: number) => {
    for (let i = 0; i < n; i++) {
      prims.push({ t: 'poly', punti: [P(x + i * 13, y + 3), P(x + i * 13 + 11, y + 3), P(x + i * 13 + 11, y + 14), P(x + i * 13, y + 14)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2, chiusa: true });
    }
  };
  prims.push({ t: 'testo', p: P(186, 28), testo: '3 + 2 · (a + 4) − a', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  // Dopo aver tolto le parentesi: le tessere in disordine.
  prims.push({ t: 'testo', p: P(30, 66), testo: '=', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  unita(44, 54, 3);
  tesseraA(90, 54, false);
  tesseraA(128, 54, false);
  unita(170, 54, 8);
  tesseraA(278, 54, true);
  prims.push({ t: 'testo', p: P(186, 98), testo: '3 + 2a + 8 − a', corpo: 12, tinta: 'tenue', ancora: 'mezzo' });
  // Raccolte: le a con le a, le unità con le unità.
  prims.push({ t: 'testo', p: P(30, 134), testo: '=', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  tesseraA(44, 122, false);
  prims.push({ t: 'testo', p: P(92, 136), testo: '+', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  unita(104, 122, 11);
  prims.push({ t: 'linea', da: P(28, 160), a: P(344, 160), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 188), testo: 'a + 11', corpo: 19, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-termini-simili', fig(372, 204, prims, 'mat.terminiSimiliDid'));
}

// ---------------------------------------------------------------------------
// 39. Il quadrato di un binomio
// ---------------------------------------------------------------------------

// (a + b)² è l'area di un quadrato di lato a + b: dentro ci sono a², b² e
// DUE rettangoli ab. Il doppio prodotto si vede, non si memorizza.
{
  const prims: Prim[] = [];
  prims.push(...quadratoBinomio(46, 46, 150, 3, 2));
  prims.push({ t: 'testo', p: P(286, 84), testo: '(a + b)²', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(286, 112), testo: '=', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(286, 140), testo: 'a² + 2ab + b²', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(28, 212), a: P(352, 212), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(190, 238), testo: '(x + 5)² = x² + 10x + 25', corpo: 14, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-quadrato-binomio', fig(380, 252, prims, 'mat.binomioDid'));
}

// ---------------------------------------------------------------------------
// 40. Il raccoglimento a fattor comune
// ---------------------------------------------------------------------------

// y² + 4y è l'area di un rettangolo alto y e largo y + 4. Raccogliere vuol
// dire leggere l'area come prodotto dei due lati.
{
  const prims: Prim[] = [];
  prims.push(...rettangoloFattori(70, 50, 230, 90, [
    { testo: 'y²', parte: 5, riempi: 'pienoVerde' },
    { testo: '4y', parte: 4, riempi: 'pienoOcra' },
  ], 'y'));
  prims.push({ t: 'quota', da: P(70, 140), a: P(300, 140), testo: 'y + 4', tinta: 'viola', scarto: 18, corpo: 13 });
  prims.push({ t: 'linea', da: P(28, 186), a: P(344, 186), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(186, 212), testo: 'y² + 4y = y · (y + 4)', corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-raccoglimento', fig(372, 226, prims, 'mat.raccoglimentoDid'));
}

// ---------------------------------------------------------------------------
// 41. Ricavare una grandezza da una formula
// ---------------------------------------------------------------------------

// Il trapezio della lezione, disegnato in scala: basi 8 e 4, altezza 6.
// Accanto, i passi per isolare h con le operazioni inverse.
{
  const prims: Prim[] = [];
  const u = 15;
  const x0 = 34;
  const yb = 150;
  const B = 8 * u;
  const b = 4 * u;
  const h = 6 * u;
  const sx = x0 + (B - b) / 2;
  prims.push({ t: 'poly', punti: [P(x0, yb), P(x0 + B, yb), P(sx + b, yb - h), P(sx, yb - h)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'linea', da: P(sx + b / 2, yb), a: P(sx + b / 2, yb - h), tinta: 'rosso', spessore: 2, tratteggio: true });
  prims.push({ t: 'testo', p: P(sx + b / 2 + 8, yb - h / 2), testo: 'h = ?', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'quota', da: P(x0, yb), a: P(x0 + B, yb), testo: 'B = 8', tinta: 'blu', scarto: 16, corpo: 12 });
  prims.push({ t: 'quota', da: P(sx, yb - h), a: P(sx + b, yb - h), testo: 'b = 4', tinta: 'blu', scarto: -14, corpo: 12 });
  prims.push({ t: 'testo', p: P(196, 28), testo: 'A = 36', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  // I passi per isolare h.
  const passi: [string, Tinta][] = [
    ['A = (B + b) · h : 2', 'base'],
    ['2A = (B + b) · h', 'base'],
    ['h = 2A : (B + b)', 'blu'],
    ['h = 72 : 12 = 6', 'verde'],
  ];
  passi.forEach(([t, tinta], i) => {
    prims.push({ t: 'testo', p: P(196, 52 + i * 32), testo: t, corpo: 12, peso: i >= 2 ? 'forte' : 'normale', tinta, ancora: 'inizio' });
    if (i < passi.length - 1) prims.push({ t: 'freccia', da: P(188, 56 + i * 32), a: P(188, 74 + i * 32), tinta: 'tenue', spessore: 1.4 });
  });
  registra('mat-formula-inversa', fig(372, 196, prims, 'mat.formulaInversaDid'));
}
