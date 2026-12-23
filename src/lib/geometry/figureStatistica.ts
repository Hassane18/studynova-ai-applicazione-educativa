// Le figure di « Statistica e probabilità ».
//
// Ogni figura usa i numeri della sua lezione, e i conti scritti nel disegno
// sono calcolati dai dati, non battuti a mano: la media, la mediana, la moda,
// le frequenze relative, le percentuali, gli angoli della torta, le caselle
// dei due dadi, i rami dell'albero. Se un dato cambiasse, cambierebbe anche
// il disegno; se un dato fosse impossibile, l'attrezzo si rifiuterebbe.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { numero, retta } from './numeri';
import {
  asseVerticale, barre, barrePercento, campoVariazione, colonneMedia, contaCoppie, frazione,
  frequenzeRelative, grigliaDadi, istogramma, media, mediaPesata, mediana, moda, parolaValore,
  probabilita, puntiImpilati, sacchetto, scala, somma, torta,
} from './statistica';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// 82. La media aritmetica: pareggiare le colonne
// ---------------------------------------------------------------------------

// I numeri dell'esempio svolto: 4, 8, 6, 2. La parte che sporge sopra la
// media riempie esattamente i vuoti sotto: 3 + 1 sopra, 1 + 3 sotto.
{
  const valori = [4, 8, 6, 2];
  const yBasso = 196;
  const unita = 18;
  const { prims: colonne, m, yMedia, centri } = colonneMedia(70, yBasso, unita, valori, { larghezza: 40, distanza: 26 });
  const prims: Prim[] = [...colonne];
  valori.forEach((v, i) => {
    // Al centro della parte che sporge, o del vuoto da riempire.
    const y = (yMedia + (yBasso - v * unita)) / 2;
    if (v > m) prims.push({ t: 'testo', p: P(centri[i], y), testo: `+${numero(v - m)}`, corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    if (v < m) prims.push({ t: 'testo', p: P(centri[i], y), testo: `−${numero(m - v)}`, corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  });
  prims.push(...parolaValore(100, yMedia - 12, 'mat.media', numero(m), { tinta: 'rosso', corpo: 12 }));
  prims.push({ t: 'testo', p: P(189, 234), testo: `${valori.join(' + ')} = ${numero(somma(valori))}`, corpo: 14, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(189, 258), testo: `${numero(somma(valori))} : ${valori.length} = ${numero(m)}`, corpo: 16, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-media-livella', fig(378, 274, prims, 'mat.mediaDid'));
}

// ---------------------------------------------------------------------------
// 83. L'istogramma
// ---------------------------------------------------------------------------

// Le classi 0–5, 5–10, 10–15 con frequenze 3, 7 e 2. Le colonne sono
// attaccate: dove finisce una classe comincia la successiva.
{
  const classi: [number, number][] = [[0, 5], [5, 10], [10, 15]];
  const frequenze = [3, 7, 2];
  const piu = frequenze.indexOf(Math.max(...frequenze));
  const prims: Prim[] = istogramma(70, 200, 240, 144, classi, frequenze, { cima: 8, passo: 1, evidenzia: piu });
  const xPiu = 70 + ((classi[piu][0] + classi[piu][1]) / 2) * (240 / 15);
  prims.push({ t: 'testo', p: P(70, 36), chiave: 'mat.frequenza', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(xPiu, 44), chiave: 'mat.piuFrequente', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 232), chiave: 'mat.classi', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 256), chiave: 'mat.colonneAttaccate', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-istogramma', fig(380, 270, prims, 'mat.istogrammaDid'));
}

// ---------------------------------------------------------------------------
// 84. Il grafico a barre con le percentuali
// ---------------------------------------------------------------------------

// Su 300 studenti il 30% va in bici, il 20% in bus: il resto, il 50%, a
// piedi. Si legge la barra sulla scala, poi numero = totale · % : 100.
{
  const totale = 300;
  const voci: { percento: number; chiave: string; riempi: Tinta; bordo: Tinta }[] = [
    { percento: 50, chiave: 'mat.aPiedi', riempi: 'pieno', bordo: 'blu' },
    { percento: 20, chiave: 'mat.inBus', riempi: 'pienoVerde', bordo: 'verde' },
    // La bici per ultima, vicino alla scala: la riga che mostra come si legge
    // scende dritta fino alla scala senza passare sopra le altre scritte.
    { percento: 30, chiave: 'mat.inBici', riempi: 'pienoOcra', bordo: 'ocra' },
  ];
  if (somma(voci.map((v) => v.percento)) !== 100) throw new Error('le percentuali di una classe intera fanno 100');
  const x0 = 116;
  const larghezza = 230;
  const prims: Prim[] = [{ t: 'testo', p: P(190, 16), chiave: 'mat.trecentoStudenti', testo: '', corpo: 13, peso: 'forte', ancora: 'mezzo' }];
  prims.push(...barrePercento(x0, 40, larghezza, voci, { alto: 22, distanza: 12 }));
  // Come si legge la barra della bici: giù fino alla scala, dove si trova il
  // suo 30% fra il 20% e il 40%.
  const bici = voci[2];
  const xBici = x0 + (larghezza * bici.percento) / 100;
  prims.push({ t: 'linea', da: P(xBici, 40 + 2 * 34 + 22), a: P(xBici, 147), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push({ t: 'testo', p: P(xBici, 156), testo: `${bici.percento}%`, corpo: 9, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  const quanti = (totale * bici.percento) / 100;
  prims.push({ t: 'testo', p: P(190, 184), testo: `${totale} · ${bici.percento} : 100 = ${numero(quanti)}`, chiave: 'mat.studentiInBici', corpo: 13, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  const bus = voci[1];
  prims.push({ t: 'testo', p: P(190, 208), testo: `${bici.percento}% − ${bus.percento}% = ${bici.percento - bus.percento}`, chiave: 'mat.puntiPercentuali', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('mat-barre-percentuali', fig(380, 222, prims, 'mat.barrePercentoDid'));
}

// ---------------------------------------------------------------------------
// 85. La probabilità: due sacchetti
// ---------------------------------------------------------------------------

// Il primo sacchetto della lezione: 8 nere e 2 rosse. Quello dell'esempio
// svolto: 4 verdi e 6 gialle. Le biglie nere sono grigie, perché nel tema
// scuro il nero diventerebbe chiaro e sparirebbe la differenza.
{
  const prims: Prim[] = [];
  const caso = (cx: number, chiaveTitolo: string, biglie: { n: number; riempi: Tinta }[], favorevoli: number, chiaveEvento: string, tinta: Tinta) => {
    const possibili = somma(biglie.map((b) => b.n));
    const p = probabilita(favorevoli, possibili);
    prims.push({ t: 'testo', p: P(cx, 24), chiave: chiaveTitolo, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    prims.push(...sacchetto(cx, 62, biglie, { perRiga: 5, raggio: 8 }));
    prims.push({ t: 'testo', p: P(cx, 148), chiave: chiaveEvento, testo: '', corpo: 11, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 170), testo: `${favorevoli}/${possibili} = ${frazione(favorevoli, possibili)}`, corpo: 15, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 192), testo: `${numero(p)} = ${numero(p * 100)}%`, corpo: 15, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  caso(100, 'mat.ottoNereDueRosse', [{ n: 8, riempi: 'grigio' }, { n: 2, riempi: 'rosso' }], 2, 'mat.estrarreRossa', 'rosso');
  caso(280, 'mat.quattroVerdiSeiGialle', [{ n: 4, riempi: 'verde' }, { n: 6, riempi: 'giallo' }], 4, 'mat.estrarreVerde', 'verde');
  prims.push({ t: 'linea', da: P(190, 14), a: P(190, 204), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(190, 226), chiave: 'mat.favorevoliPossibili', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-sacchetti', fig(380, 240, prims, 'mat.sacchettiDid'));
}

// ---------------------------------------------------------------------------
// 86. La tabella delle frequenze
// ---------------------------------------------------------------------------

// La classe di 20 allievi: 8 a piedi, 6 in bus, 4 in bici, 2 in auto. Le
// frequenze relative e le percentuali sono calcolate, e i due controlli
// della lezione si fanno sui numeri calcolati, non su quelli scritti.
{
  const righe: { chiave: string; n: number }[] = [
    { chiave: 'mat.aPiedi', n: 8 }, { chiave: 'mat.inBus', n: 6 }, { chiave: 'mat.inBici', n: 4 }, { chiave: 'mat.inAuto', n: 2 },
  ];
  const assolute = righe.map((r) => r.n);
  const totale = somma(assolute);
  const relative = frequenzeRelative(assolute);
  const percenti = relative.map((f) => Math.round(f * 1000) / 10);
  if (Math.abs(somma(percenti) - 100) > 1e-9) throw new Error('le percentuali devono fare 100');
  const colonne = [14, 104, 204, 304, 370];
  const centro = (k: number) => (colonne[k] + colonne[k + 1]) / 2;
  const prims: Prim[] = [];
  const scritte: Prim[] = [];
  const riga = (y0: number, alto: number, riempi: Tinta, celle: { testo?: string; chiave?: string; corpo: number; peso?: 'forte' }[], tinta?: Tinta) => {
    for (let k = 0; k < 4; k++) {
      prims.push({ t: 'poly', punti: [P(colonne[k], y0), P(colonne[k + 1], y0), P(colonne[k + 1], y0 + alto), P(colonne[k], y0 + alto)], riempi, bordo: 'blu', spessore: 1.2, chiusa: true });
      const c = celle[k];
      // La prima colonna è scritta da sinistra, le altre al centro.
      scritte.push({
        t: 'testo', p: P(k === 0 ? colonne[0] + 8 : centro(k), y0 + alto / 2), testo: c.testo ?? '', chiave: c.chiave,
        corpo: c.corpo, peso: c.peso, tinta, ancora: k === 0 ? 'inizio' : 'mezzo',
      });
    }
  };
  riga(12, 28, 'pieno', [
    { chiave: 'mat.comeVengono', corpo: 9, peso: 'forte' }, { chiave: 'mat.freqAssoluta', corpo: 9, peso: 'forte' },
    { chiave: 'mat.freqRelativa', corpo: 9, peso: 'forte' }, { chiave: 'mat.percentuale', corpo: 9, peso: 'forte' },
  ], 'blu');
  righe.forEach((r, i) => {
    riga(40 + i * 22, 22, 'sfondo', [
      { chiave: r.chiave, corpo: 11 }, { testo: numero(r.n), corpo: 12, peso: 'forte' },
      { testo: `${r.n}/${totale} = ${numero(relative[i])}`, corpo: 11 }, { testo: `${numero(percenti[i])}%`, corpo: 12, peso: 'forte' },
    ]);
  });
  riga(40 + righe.length * 22, 22, 'pienoVerde', [
    { chiave: 'mat.totale', corpo: 11, peso: 'forte' }, { testo: numero(totale), corpo: 12, peso: 'forte' },
    { testo: `${totale}/${totale} = ${numero(somma(relative))}`, corpo: 11, peso: 'forte' }, { testo: `${numero(somma(percenti))}%`, corpo: 12, peso: 'forte' },
  ], 'verde');
  prims.push(...scritte);
  prims.push({ t: 'testo', p: P(192, 176), testo: `${assolute.join(' + ')} = ${numero(totale)} ✓`, corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(192, 200), testo: `${percenti.map((p) => `${numero(p)}%`).join(' + ')} = ${numero(somma(percenti))}% ✓`, corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-tabella-frequenze', fig(384, 214, prims, 'mat.frequenzeDid'));
}

// ---------------------------------------------------------------------------
// 87. Moda, mediana e media
// ---------------------------------------------------------------------------

// I voti 4, 5, 5, 6, 9. In alto la lista ordinata con il valore in mezzo:
// la mediana. Sotto i voti come pallini sulla retta: la pila più alta è la
// moda, e la media è il punto in cui la retta sta in equilibrio.
{
  const voti = [4, 5, 5, 6, 9];
  const ordinati = [...voti].sort((a, b) => a - b);
  const me = mediana(voti);
  const mo = moda(voti);
  const mm = media(voti);
  if (mo.length !== 1) throw new Error('qui la moda è un valore solo');
  const prims: Prim[] = [];
  const meta = Math.floor(ordinati.length / 2);
  ordinati.forEach((v, i) => {
    const x = 75 + i * 46;
    const centrale = i === meta;
    prims.push({ t: 'poly', punti: [P(x, 20), P(x + 40, 20), P(x + 40, 48), P(x, 48)], riempi: centrale ? 'pienoVerde' : 'pieno', bordo: centrale ? 'verde' : 'blu', spessore: centrale ? 2.2 : 1.4, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 20, 34), testo: numero(v), corpo: 14, peso: 'forte', tinta: centrale ? 'verde' : 'base', ancora: 'mezzo' });
  });
  prims.push(...parolaValore(75 + meta * 46 + 20, 64, 'mat.mediana', numero(me), { tinta: 'verde', corpo: 11 }));
  const r = retta({ x0: 50, x1: 330, y: 168, da: 3, a: 10 });
  prims.push(...r.asse(), ...r.tacche(1, { decimali: 0 }));
  prims.push(...puntiImpilati((v) => r.X(v), r.y, voti, { raggio: 6, passo: 14, primo: 12, riempi: 'blu', bordo: 'blu' }));
  const piuAlta = voti.filter((v) => v === mo[0]).length;
  prims.push(...parolaValore(r.X(mo[0]), r.y - 12 - (piuAlta - 1) * 14 - 20, 'mat.moda', numero(mo[0]), { tinta: 'blu', corpo: 11 }));
  // La media: il fulcro su cui la retta sta in equilibrio.
  const xm = r.X(mm);
  prims.push({ t: 'poly', punti: [P(xm, 170), P(xm - 7, 181), P(xm + 7, 181)], riempi: 'rosso', bordo: 'rosso', spessore: 1.2, chiusa: true });
  prims.push(...parolaValore(xm, 210, 'mat.media', numero(mm), { tinta: 'rosso', corpo: 12 }));
  prims.push({ t: 'testo', p: P(187, 236), testo: `(${voti.join(' + ')}) : ${voti.length} = ${numero(somma(voti))} : ${voti.length} = ${numero(mm)}`, corpo: 12, ancora: 'mezzo' });
  registra('mat-moda-mediana', fig(374, 250, prims, 'mat.modaMedianaDid'));
}

// ---------------------------------------------------------------------------
// 88. La media pesata: una sbarra in equilibrio
// ---------------------------------------------------------------------------

// Compito 4 con peso 1, esame 5,5 con peso 2: un blocco contro due. La
// sbarra sta in equilibrio sulla media pesata, 5, non sulla media normale,
// 4,75: dove sono più blocchi, il fulcro si sposta.
{
  const valori = [4, 5.5];
  const pesi = [1, 2];
  const mp = mediaPesata(valori, pesi);
  const mn = media(valori);
  const r = retta({ x0: 50, x1: 330, y: 84, da: 3.5, a: 6 });
  const prims: Prim[] = [...r.asse(), ...r.tacche(0.5, { decimali: 2 })];
  const tinte: [Tinta, Tinta][] = [['pieno', 'blu'], ['pienoOcra', 'ocra']];
  valori.forEach((v, i) => {
    const x = r.X(v);
    for (let k = 0; k < pesi[i]; k++) {
      const y = r.y - 2 - k * 18;
      prims.push({ t: 'poly', punti: [P(x - 13, y - 16), P(x + 13, y - 16), P(x + 13, y), P(x - 13, y)], riempi: tinte[i][0], bordo: tinte[i][1], spessore: 1.6, chiusa: true });
    }
  });
  prims.push({ t: 'testo', p: P(r.X(valori[0]), r.y - 2 - pesi[0] * 18 - 8), chiave: 'mat.compitoPeso', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(r.X(valori[1]), r.y - 2 - pesi[1] * 18 - 8), chiave: 'mat.esamePeso', testo: '', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  // Il fulcro sotto la media pesata; il segno vuoto sotto la media normale.
  prims.push({ t: 'poly', punti: [P(r.X(mp), r.y + 2), P(r.X(mp) - 9, r.y + 14), P(r.X(mp) + 9, r.y + 14)], riempi: 'rosso', bordo: 'rosso', spessore: 1.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(r.X(mn), r.y + 2), P(r.X(mn) - 7, r.y + 12), P(r.X(mn) + 7, r.y + 12)], riempi: 'chiaro', bordo: 'grigio', spessore: 1.4, chiusa: true });
  prims.push(...parolaValore(r.X(mp), r.y + 46, 'mat.mediaPesata', numero(mp), { tinta: 'rosso', corpo: 12 }));
  prims.push(...parolaValore(r.X(mn), r.y + 66, 'mat.mediaNormale', numero(mn), { tinta: 'grigio', corpo: 11 }));
  const prodotti = valori.map((v, i) => `${numero(v)} · ${pesi[i]}`).join(' + ');
  prims.push({
    t: 'testo', p: P(190, r.y + 94),
    testo: `(${prodotti}) : (${pesi.join(' + ')}) = ${numero(somma(valori.map((v, i) => v * pesi[i])))} : ${somma(pesi)} = ${numero(mp)}`,
    corpo: 13, peso: 'forte', ancora: 'mezzo',
  });
  registra('mat-media-pesata', fig(380, 192, prims, 'mat.mediaPesataDid'));
}

// ---------------------------------------------------------------------------
// 89. Il campo di variazione
// ---------------------------------------------------------------------------

// Gruppo A: 5, 5, 5, 5, 5. Gruppo B: 1, 3, 5, 7, 9. Stessa media, 5, ma il
// campo di variazione è 0 nel primo e 8 nel secondo.
{
  const A = [5, 5, 5, 5, 5];
  const B = [1, 3, 5, 7, 9];
  const mA = media(A);
  const mB = media(B);
  if (mA !== mB) throw new Error('i due gruppi della lezione hanno la stessa media');
  const rA = retta({ x0: 90, x1: 340, y: 104, da: 0, a: 10 });
  const rB = retta({ x0: 90, x1: 340, y: 210, da: 0, a: 10 });
  const prims: Prim[] = [];
  prims.push({ t: 'linea', da: P(rA.X(mA), 34), a: P(rA.X(mA), 108), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push({ t: 'linea', da: P(rB.X(mB), 188), a: P(rB.X(mB), 214), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push(...rA.asse(), ...rA.tacche(1, { decimali: 0, corpo: 10 }));
  prims.push(...rB.asse(), ...rB.tacche(1, { decimali: 0, corpo: 10 }));
  prims.push({ t: 'testo', p: P(16, rA.y), chiave: 'mat.gruppoA', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(16, rB.y), chiave: 'mat.gruppoB', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push(...puntiImpilati((v) => rA.X(v), rA.y, A, { raggio: 5, passo: 12, primo: 10 }));
  prims.push(...puntiImpilati((v) => rB.X(v), rB.y, B, { raggio: 5, passo: 12, primo: 10 }));
  prims.push(...parolaValore(rA.X(mA), 22, 'mat.media', numero(mA), { tinta: 'rosso', corpo: 11 }));
  const maxA = Math.max(...A);
  const minA = Math.min(...A);
  prims.push({ t: 'testo', p: P(rA.X(mA) + 18, 66), testo: `${numero(maxA)} − ${numero(minA)} = ${numero(campoVariazione(A))}`, corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  const maxB = Math.max(...B);
  const minB = Math.min(...B);
  prims.push({ t: 'quota', da: P(rB.X(minB), 192), a: P(rB.X(maxB), 192), testo: `${numero(maxB)} − ${numero(minB)} = ${numero(campoVariazione(B))}`, tinta: 'verde', scarto: -16, corpo: 12 });
  prims.push({ t: 'testo', p: P(190, 254), chiave: 'mat.campoDef', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-campo-variazione', fig(380, 268, prims, 'mat.campoDid'));
}

// ---------------------------------------------------------------------------
// 90. Scegliere il grafico giusto
// ---------------------------------------------------------------------------

// Tre grafici, tre domande. Le barre e la torta mostrano la stessa classe
// di 20 allievi (8, 6, 4, 2), con gli stessi colori; la linea è una
// giornata fra 18 e 22 gradi, come il lunedì della lezione sulla dispersione.
{
  const classe: { n: number; riempi: Tinta; bordo: Tinta }[] = [
    { n: 8, riempi: 'pieno', bordo: 'blu' }, { n: 6, riempi: 'pienoVerde', bordo: 'verde' },
    { n: 4, riempi: 'pienoOcra', bordo: 'ocra' }, { n: 2, riempi: 'pienoViola', bordo: 'viola' },
  ];
  const prims: Prim[] = [];
  const testoA = (y: number, chiaveTitolo: string, chiaveDomanda: string) => {
    prims.push({ t: 'testo', p: P(190, y), chiave: chiaveTitolo, testo: '', corpo: 12, peso: 'forte', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(190, y + 20), chiave: chiaveDomanda, testo: '', corpo: 11, tinta: 'blu', ancora: 'inizio' });
  };
  // Le barre: categorie separate.
  prims.push(...barre(40, 78, 120, 56, classe.map((c) => ({ valore: c.n, riempi: c.riempi, bordo: c.bordo })), { cima: 8, passo: 2, vuoto: 0.3, etichetteAsse: false }));
  testoA(38, 'mat.graficoBarre', 'mat.domandaBarre');
  prims.push({ t: 'linea', da: P(20, 96), a: P(360, 96), tinta: 'tenue', spessore: 1 });
  // La linea: il tempo scorre e i punti si collegano.
  const ore = [6, 9, 12, 15, 18, 21];
  const gradi = [18, 19, 21, 22, 20, 18];
  const Xo = scala(6, 21, 52, 156);
  const Yg = scala(16, 24, 176, 118);
  prims.push(...asseVerticale(40, 176, 118, 16, 24, 2, { xFine: 160, etichette: false }));
  prims.push({ t: 'linea', da: P(40, 176), a: P(166, 176), tinta: 'base', spessore: 1.6 });
  prims.push({ t: 'poly', punti: ore.map((o, i) => P(Xo(o), Yg(gradi[i]))), bordo: 'rosso', spessore: 2.2, chiusa: false });
  ore.forEach((o, i) => prims.push({ t: 'cerchio', c: P(Xo(o), Yg(gradi[i])), r: 3, riempi: 'rosso', bordo: 'rosso', spessore: 1 }));
  testoA(136, 'mat.graficoLinee', 'mat.domandaLinee');
  prims.push({ t: 'linea', da: P(20, 194), a: P(360, 194), tinta: 'tenue', spessore: 1 });
  // La torta: le parti di un intero che fa 100%.
  const totale = somma(classe.map((c) => c.n));
  const percenti = classe.map((c) => (100 * c.n) / totale);
  prims.push(...torta(100, 252, 46, classe.map((c, i) => ({ valore: percenti[i], riempi: c.riempi, bordo: c.bordo, testo: `${numero(percenti[i])}%` })), { totale: 100, corpo: 9 }));
  testoA(242, 'mat.graficoTorta', 'mat.domandaTorta');
  registra('mat-tre-grafici', fig(380, 308, prims, 'mat.treGraficiDid'));
}

// ---------------------------------------------------------------------------
// 91. Il grafico che inganna: l'asse tagliato
// ---------------------------------------------------------------------------

// Da 100 a 104 clienti. A sinistra l'asse parte da 0 e le colonne sono
// quasi uguali, come in effetti sono. A destra parte da 99, e la seconda
// colonna sembra cinque volte la prima. I dati sono gli stessi.
{
  const voci = (bordo: Tinta) => [
    { valore: 100, chiave: 'mat.prima', riempi: 'pieno' as Tinta, bordo },
    { valore: 104, chiave: 'mat.dopo', riempi: 'pieno' as Tinta, bordo },
  ];
  const prims: Prim[] = [];
  prims.push(...barre(50, 196, 120, 140, voci('blu'), { cima: 120, passo: 20, vuoto: 0.35, valori: true }));
  prims.push(...barre(240, 196, 120, 140, voci('rosso'), { base: 99, cima: 104, passo: 1, vuoto: 0.35, valori: true }));
  prims.push({ t: 'testo', p: P(110, 24), chiave: 'mat.asseDaZero', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(300, 24), chiave: 'mat.asseDa99', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  // Il numero da guardare per primo: da dove parte l'asse.
  prims.push({ t: 'ellisse', c: P(227, 196), rx: 13, ry: 9, bordo: 'rosso', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(190, 236), chiave: 'mat.crescitaVera', testo: '', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-asse-tagliato', fig(380, 250, prims, 'mat.asseDid'));
}

// ---------------------------------------------------------------------------
// 92. La scala della probabilità
// ---------------------------------------------------------------------------

// Sopra la scala il dado della lezione: il 7 a 0, un numero pari a 3/6, un
// numero da 1 a 6 a 1. Sotto la classe con 12 ragazze e 8 ragazzi.
{
  const x0 = 40;
  const x1 = 340;
  const y = 112;
  const X = scala(0, 1, x0, x1);
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(190, 16), chiave: 'mat.piuProbabile', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(70, 32), a: P(310, 32), tinta: 'blu', spessore: 2 });
  for (let k = 1; k < 10; k++) {
    if (k !== 5) prims.push({ t: 'linea', da: P(X(k / 10), y - 4), a: P(X(k / 10), y + 4), tinta: 'base', spessore: 1 });
  }
  prims.push({ t: 'linea', da: P(x0, y), a: P(x1, y), tinta: 'base', spessore: 3 });
  for (const [v, testo] of [[0, '0'], [0.5, '1/2'], [1, '1']] as [number, string][]) {
    prims.push({ t: 'linea', da: P(X(v), y - 8), a: P(X(v), y + 8), tinta: 'base', spessore: 2 });
    prims.push({ t: 'testo', p: P(X(v), y + 20), testo, corpo: 12, peso: 'forte', ancora: 'mezzo' });
  }
  prims.push({ t: 'testo', p: P(X(0), y + 38), chiave: 'mat.impossibile', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(X(1), y + 38), chiave: 'mat.certo', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(X(0.5), y + 38), testo: '50%', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  // Il dado: tre eventi, tre punti sopra la scala.
  const dado: [number, number, Tinta][] = [[0, 6, 'rosso'], [3, 6, 'blu'], [6, 6, 'verde']];
  for (const [fav, pos, tinta] of dado) {
    const p = probabilita(fav, pos);
    prims.push({ t: 'linea', da: P(X(p), y - 26), a: P(X(p), y - 8), tinta, spessore: 1 });
    prims.push({ t: 'cerchio', c: P(X(p), y), r: 6, riempi: tinta, bordo: tinta, spessore: 1.2 });
  }
  prims.push({ t: 'testo', p: P(X(0), y - 34), chiave: 'mat.esce7', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push(...parolaValore(X(probabilita(3, 6)), y - 34, 'mat.escePari', '3/6', { tinta: 'blu', corpo: 11 }));
  prims.push({ t: 'testo', p: P(X(1) + 12, y - 34), chiave: 'mat.esceDa1a6', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'fine' });
  // La classe: due punti sotto la scala, con le loro etichette più in basso.
  const classe: [number, string, number][] = [[8, 'mat.ragazzo', 178], [12, 'mat.ragazza', 198]];
  for (const [n, chiave, yt] of classe) {
    const p = probabilita(n, 20);
    prims.push({ t: 'linea', da: P(X(p), y + 6), a: P(X(p), yt - 8), tinta: 'viola', spessore: 1 });
    prims.push({ t: 'cerchio', c: P(X(p), y), r: 5, riempi: 'viola', bordo: 'viola', spessore: 1.2 });
    prims.push(...parolaValore(X(p), yt, chiave, `${n}/20`, { tinta: 'viola', corpo: 11 }));
  }
  registra('mat-scala-probabilita', fig(380, 214, prims, 'mat.scalaProbDid'));
}

// ---------------------------------------------------------------------------
// 93. La stessa probabilità in tre forme
// ---------------------------------------------------------------------------

// 3/4, 0,75 e 75% sono lo stesso punto su tre scale. Sotto, il confronto
// della lezione: 2/5 contro 45%, portando tutto alla stessa forma.
{
  const X = scala(0, 1, 130, 340);
  const quarti = [0, 0.25, 0.5, 0.75, 1];
  const punto = 0.75;
  const scale: [number, string, (v: number) => string][] = [
    [44, 'mat.frazione', (v) => (v === 0 ? '0' : v === 1 ? '1' : `${v * 4}/4`)],
    [104, 'mat.decimale', (v) => numero(v)],
    [164, 'mat.percentuale', (v) => `${numero(v * 100)}%`],
  ];
  const prims: Prim[] = [];
  // La riga rossa fra una scala e l'altra, lasciando libere le scritte.
  for (let i = 0; i < scale.length - 1; i++) {
    prims.push({ t: 'linea', da: P(X(punto), scale[i][0] + 26), a: P(X(punto), scale[i + 1][0] - 8), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  }
  for (const [y, chiave, scrivi] of scale) {
    prims.push({ t: 'testo', p: P(118, y), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'fine' });
    prims.push({ t: 'linea', da: P(X(0), y), a: P(X(1), y), tinta: 'base', spessore: 1.8 });
    for (const v of quarti) {
      const su = v === punto;
      prims.push({ t: 'linea', da: P(X(v), y - 5), a: P(X(v), y + 5), tinta: su ? 'rosso' : 'base', spessore: su ? 2 : 1.4 });
      prims.push({ t: 'testo', p: P(X(v), y + 17), testo: scrivi(v), corpo: su ? 12 : 11, peso: su ? 'forte' : 'normale', tinta: su ? 'rosso' : 'tenue', ancora: 'mezzo' });
    }
    prims.push({ t: 'cerchio', c: P(X(punto), y), r: 5, riempi: 'rosso', bordo: 'rosso', spessore: 1.2 });
  }
  const p = probabilita(2, 5);
  const confronto = 45;
  prims.push({ t: 'testo', p: P(190, 212), testo: `2/5 = ${numero(p)} = ${numero(p * 100)}% ${p * 100 < confronto ? '<' : '>'} ${confronto}%`, corpo: 14, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 236), chiave: 'mat.stessaForma', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-tre-forme', fig(380, 250, prims, 'mat.treFormeDid'));
}

// ---------------------------------------------------------------------------
// 94. L'evento contrario: almeno un 6 con due dadi
// ---------------------------------------------------------------------------

// Le 36 coppie: in verde le 11 con almeno un 6, in blu le 25 senza nessun
// 6. Contare le 25 è facile (5 × 5); le 11 si ottengono al rovescio.
{
  const almenoUn6 = (a: number, b: number) => a === 6 || b === 6;
  const tutte = contaCoppie(() => true);
  const nessuno = contaCoppie((a, b) => !almenoUn6(a, b));
  const almeno = contaCoppie(almenoUn6);
  if (nessuno !== 5 * 5 || nessuno + almeno !== tutte) throw new Error('i casi della lezione non tornano');
  const prims: Prim[] = [];
  prims.push(...grigliaDadi(110, 42, 21, almenoUn6, { si: ['pienoVerde', 'verde'], no: ['pieno', 'blu'], numeri: ['rosso', 'blu'] }));
  prims.push({ t: 'testo', p: P(173, 14), chiave: 'mat.primoDado', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(88, 105), chiave: 'mat.secondoDado', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  const legenda = (y: number, riempi: Tinta, bordo: Tinta, chiave: string, conto: string) => {
    prims.push({ t: 'poly', punti: [P(248, y - 7), P(262, y - 7), P(262, y + 7), P(248, y + 7)], riempi, bordo, spessore: 1.2, chiusa: true });
    prims.push({ t: 'testo', p: P(268, y), chiave, testo: '', corpo: 11, peso: 'forte', tinta: bordo, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(268, y + 20), testo: conto, corpo: 12, peso: 'forte', ancora: 'inizio' });
  };
  legenda(62, 'pieno', 'blu', 'mat.nessun6', `5 × 5 = ${nessuno}`);
  legenda(118, 'pienoVerde', 'verde', 'mat.almenoUn6', `${tutte} − ${nessuno} = ${almeno}`);
  prims.push({ t: 'testo', p: P(190, 196), testo: `P = 1 − ${nessuno}/${tutte} = ${almeno}/${tutte}`, corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('mat-evento-contrario', fig(380, 212, prims, 'mat.contrarioDid'));
}

// ---------------------------------------------------------------------------
// 95. Il diagramma ad albero: una moneta e poi un dado
// ---------------------------------------------------------------------------

// Due rami per la moneta, sei per ogni ramo del dado: 2 × 6 = 12 percorsi.
// In rosso il percorso testa-6: lungo il percorso le probabilità si
// moltiplicano, 1/2 · 1/6 = 1/12.
{
  const moneta: { chiave: string; y: number }[] = [{ chiave: 'mat.testa', y: 70 }, { chiave: 'mat.croce', y: 186 }];
  const facce = [1, 2, 3, 4, 5, 6];
  const radice = P(24, 128);
  const prims: Prim[] = [];
  const percorso = { moneta: 0, faccia: 6 };
  prims.push({ t: 'testo', p: P(112, 16), chiave: 'mat.moneta', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(232, 16), chiave: 'mat.dado', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  let foglie = 0;
  moneta.forEach((m, i) => {
    const suM = i === percorso.moneta;
    prims.push({ t: 'linea', da: radice, a: P(90, m.y), tinta: suM ? 'rosso' : 'base', spessore: suM ? 2.6 : 1.4 });
    facce.forEach((f, k) => {
      const yf = m.y + (k - 2.5) * 15;
      const su = suM && f === percorso.faccia;
      prims.push({ t: 'linea', da: P(134, m.y), a: P(222, yf), tinta: su ? 'rosso' : 'tenue', spessore: su ? 2.6 : 1.2 });
      prims.push({ t: 'testo', p: P(230, yf), testo: String(f), corpo: 10, peso: su ? 'forte' : 'normale', tinta: su ? 'rosso' : 'base', ancora: 'inizio' });
      foglie++;
    });
    prims.push({ t: 'testo', p: P(112, m.y), chiave: m.chiave, testo: '', corpo: 12, peso: 'forte', tinta: suM ? 'rosso' : 'base', ancora: 'mezzo' });
  });
  prims.push({ t: 'cerchio', c: radice, r: 4, riempi: 'base', bordo: 'base', spessore: 1 });
  const pMoneta = probabilita(1, moneta.length);
  const pDado = probabilita(1, facce.length);
  prims.push({ t: 'testo', p: P(50, 92), testo: frazione(1, moneta.length), corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(50, 166), testo: frazione(1, moneta.length), corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(170, 104), testo: frazione(1, facce.length), corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  const yFoglia = moneta[percorso.moneta].y + (facce.indexOf(percorso.faccia) - 2.5) * 15;
  const prodotto = pMoneta * pDado;
  const casi = moneta.length * facce.length;
  if (foglie !== casi || Math.abs(prodotto - 1 / casi) > 1e-12) throw new Error('l albero non torna');
  prims.push({ t: 'testo', p: P(246, yFoglia), testo: `${frazione(1, moneta.length)} · ${frazione(1, facce.length)} = ${frazione(1, casi)}`, corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(180, 250), testo: `${moneta.length} × ${facce.length} = ${casi}`, chiave: 'mat.casi', corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  registra('mat-albero', fig(360, 264, prims, 'mat.alberoDid'));
}
