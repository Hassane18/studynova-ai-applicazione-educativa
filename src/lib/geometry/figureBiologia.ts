// Le figure di biologia.
//
// Le solite regole, più quella che in biologia conta: il disegno deve dire il
// vero. Una cellula animale con la parete, un insetto con otto zampe o un
// rapporto 3:1 disegnato 2:2 sarebbero errori che lo studente si porta dietro
// per anni, perché l'immagine resta più del testo.
import { registra, type Figura, type Prim, type Punto } from './figure';
import {
  basiAppaiate, catena, cloroplasto, corpoCellula, doppiaElica, mitocondrio,
  neurone, nucleoCellula, piramideEnergia, punnett, richiamo, vacuolo,
} from './biologia';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// 1. La cellula
// ---------------------------------------------------------------------------

// La cellula animale, con gli organuli nominati: è la figura di riferimento
// del capitolo.
{
  const prims: Prim[] = [];
  const C = P(224, 126);
  prims.push(...corpoCellula(C, 100, 82, false));
  prims.push(...nucleoCellula(P(192, 110), 34));
  prims.push(...mitocondrio(P(276, 82), 19, 10, -0.4));
  prims.push(...mitocondrio(P(176, 180), 19, 10, 0.25));
  prims.push(...mitocondrio(P(272, 168), 17, 9, 0.5));
  // I nomi stanno sui due lati: così nessuna linea di richiamo deve
  // attraversare la cellula passando sopra un altro organulo.
  prims.push(...richiamo(P(192, 110), P(110, 86), 'bio.nucleo', 'sinistra', 'viola'));
  prims.push(...richiamo(P(160, 142), P(110, 148), 'bio.citoplasma', 'sinistra', 'ocra'));
  prims.push(...richiamo(P(276, 82), P(338, 64), 'bio.mitocondri', 'destra', 'rosso'));
  prims.push(...richiamo(P(318, 152), P(338, 164), 'bio.membrana', 'destra'));
  registra('bio-cellula-animale', fig(450, 232, prims, 'bio.cellulaAnimaleDid'));
}

// La cellula vegetale: tutto quello di prima, più parete, cloroplasti e il
// grande vacuolo. La forma è squadrata proprio per via della parete.
{
  const prims: Prim[] = [];
  const C = P(224, 126);
  prims.push(...corpoCellula(C, 96, 80, true));
  prims.push(...vacuolo(P(248, 138), 52, 44));
  prims.push(...nucleoCellula(P(178, 90), 26));
  prims.push(...cloroplasto(P(176, 174), 18, 10));
  prims.push(...cloroplasto(P(272, 66), 18, 10));
  prims.push(...mitocondrio(P(196, 196), 16, 9, -0.3));
  prims.push(...richiamo(P(134, 66), P(110, 58), 'bio.parete', 'sinistra', 'verde'));
  prims.push(...richiamo(P(178, 90), P(110, 112), 'bio.nucleo', 'sinistra', 'viola'));
  prims.push(...richiamo(P(272, 66), P(338, 58), 'bio.cloroplasti', 'destra', 'verde'));
  prims.push(...richiamo(P(294, 138), P(338, 140), 'bio.vacuolo', 'destra', 'celeste'));
  registra('bio-cellula-vegetale', fig(450, 232, prims, 'bio.cellulaVegetaleDid'));
}

// Le due a confronto: che cosa hanno in comune e che cosa no.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(104, 24), chiave: 'bio.animale', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(302, 24), chiave: 'bio.vegetale', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  prims.push(...corpoCellula(P(104, 110), 78, 62, false));
  prims.push(...nucleoCellula(P(92, 100), 26));
  prims.push(...mitocondrio(P(148, 142), 16, 9, -0.3));
  prims.push(...corpoCellula(P(302, 110), 78, 62, true));
  prims.push(...vacuolo(P(318, 116), 44, 36));
  prims.push(...nucleoCellula(P(254, 84), 21));
  prims.push(...cloroplasto(P(258, 150), 16, 9));
  prims.push(...mitocondrio(P(338, 68), 14, 8, 0.2));
  // L'elenco sotto: a sinistra quello che hanno in comune, a destra il di più.
  prims.push({ t: 'testo', p: P(104, 196), chiave: 'bio.inComune', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(104, 212), chiave: 'bio.membranaNucleoMito', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(302, 196), chiave: 'bio.soloPiante', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(302, 212), chiave: 'bio.pareteCloroVacuolo', testo: '', corpo: 10, tinta: 'verde', ancora: 'mezzo' });
  registra('bio-animale-vegetale', fig(420, 226, prims, 'bio.confrontoDid'));
}

// Procariote contro eucariote: la differenza è il nucleo separato.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(92, 24), chiave: 'bio.procariote', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(282, 24), chiave: 'bio.eucariote', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  // Il batterio: piccolo, senza nucleo. Il DNA sta libero nel citoplasma.
  prims.push({ t: 'ellisse', c: P(92, 110), rx: 64, ry: 40, riempi: 'pienoOcra', bordo: 'base', spessore: 2.4 });
  prims.push({ t: 'poly', punti: [P(70, 104), P(80, 96), P(94, 112), P(108, 100), P(116, 108)], bordo: 'viola', spessore: 2.2, chiusa: false });
  prims.push({ t: 'testo', p: P(92, 168), chiave: 'bio.dnaLibero', testo: '', corpo: 10, tinta: 'viola', ancora: 'mezzo' });
  // La cellula eucariote: più grande, con il nucleo ben separato.
  prims.push(...corpoCellula(P(282, 110), 78, 62, false));
  prims.push(...nucleoCellula(P(270, 102), 28));
  prims.push(...mitocondrio(P(328, 142), 16, 9, -0.3));
  prims.push({ t: 'testo', p: P(282, 190), chiave: 'bio.nucleoSeparato', testo: '', corpo: 10, tinta: 'viola', ancora: 'mezzo' });
  registra('bio-procariote-eucariote', fig(400, 206, prims, 'bio.procarioteDid'));
}

// ---------------------------------------------------------------------------
// 2. Il DNA
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [...doppiaElica(60, 34, 150, 220, ['A', 'T', 'C', 'G', 'A', 'G', 'T', 'C'])];
  prims.push({ t: 'testo', p: P(258, 92), chiave: 'bio.doppiaElica', testo: '', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(258, 176), testo: 'A – T', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(258, 200), testo: 'C – G', corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  registra('bio-dna-elica', fig(380, 286, prims, 'bio.dnaDid'));
}

// La complementarità, con la sequenza dell'esempio svolto: T A C G sopra,
// A T G C sotto. Le coppie non sono scritte a mano: sono calcolate.
{
  const prims: Prim[] = [...basiAppaiate(82, 52, 62, ['T', 'A', 'C', 'G'])];
  prims.push({ t: 'testo', p: P(56, 58), chiave: 'bio.catena1', testo: '', corpo: 10, tinta: 'tenue', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(56, 116), chiave: 'bio.catena2', testo: '', corpo: 10, tinta: 'tenue', ancora: 'fine' });
  registra('bio-dna-complementarita', fig(356, 152, prims, 'bio.complementaritaDid'));
}

// ---------------------------------------------------------------------------
// 3. Diffusione e osmosi
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const scatola = (x: number) => prims.push({ t: 'poly', punti: [P(x, 40), P(x + 120, 40), P(x + 120, 136), P(x, 136)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  scatola(20);
  // All'inizio il colore è tutto da una parte.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    prims.push({ t: 'cerchio', c: P(32 + j * 12, 52 + i * 12), r: 5, riempi: 'viola', bordo: 'base', spessore: 0.6 });
  }
  prims.push({ t: 'freccia', da: P(152, 88), a: P(196, 88), tinta: 'base', spessore: 1.8 });
  scatola(214);
  // Dopo un po' si è distribuito in modo uniforme. Stesso numero di particelle.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    prims.push({ t: 'cerchio', c: P(236 + j * 28 + (i % 2) * 14, 56 + i * 24), r: 5, riempi: 'viola', bordo: 'base', spessore: 0.6 });
  }
  prims.push({ t: 'testo', p: P(80, 158), chiave: 'bio.concentrato', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(274, 158), chiave: 'bio.uniforme', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-diffusione', fig(354, 174, prims, 'bio.diffusioneDid'));
}

// L'osmosi: passa solo l'acqua, e va verso la parte più concentrata.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(24, 40), P(300, 40), P(300, 150), P(24, 150)], bordo: 'base', spessore: 2.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(24, 62), P(162, 62), P(162, 150), P(24, 150)], riempi: 'pieno', bordo: 'base', spessore: 0, chiusa: true });
  prims.push({ t: 'poly', punti: [P(162, 80), P(300, 80), P(300, 150), P(162, 150)], riempi: 'pienoOcra', bordo: 'base', spessore: 0, chiusa: true });
  // La membrana semipermeabile, al centro.
  prims.push({ t: 'linea', da: P(162, 40), a: P(162, 150), tinta: 'viola', spessore: 3, tratteggio: true });
  prims.push({ t: 'testo', p: P(162, 30), chiave: 'bio.membranaSemi', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  for (const [a, b] of [[62, 118], [100, 96], [128, 132]] as [number, number][]) {
    prims.push({ t: 'cerchio', c: P(a, b), r: 5, riempi: 'ocra', bordo: 'base', spessore: 0.6 });
  }
  for (const [a, b] of [[184, 100], [214, 128], [244, 98], [272, 126], [200, 140], [258, 142], [228, 108]] as [number, number][]) {
    prims.push({ t: 'cerchio', c: P(a, b), r: 5, riempi: 'ocra', bordo: 'base', spessore: 0.6 });
  }
  // L'acqua va verso la soluzione più concentrata, cioè verso destra.
  prims.push({ t: 'freccia', da: P(124, 66), a: P(206, 66), tinta: 'celeste', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(165, 174), chiave: 'bio.acquaVerso', testo: '', corpo: 10, peso: 'forte', tinta: 'celeste', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(92, 166), chiave: 'bio.menoConcentrata', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(240, 166), chiave: 'bio.piuConcentrata', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-osmosi', fig(330, 190, prims, 'bio.osmosiDid'));
}

// ---------------------------------------------------------------------------
// 4. Fotosintesi e respirazione cellulare
// ---------------------------------------------------------------------------

// Che cosa entra e che cosa esce dalla pianta. L'anidride carbonica dall'aria,
// l'acqua dalle radici, la luce dal Sole; escono glucosio e ossigeno.
{
  const prims: Prim[] = [];
  // Il Sole.
  prims.push({ t: 'cerchio', c: P(48, 54), r: 20, riempi: 'giallo', bordo: 'ocra', spessore: 1.6 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    prims.push({ t: 'linea', da: P(48 + 25 * Math.cos(a), 54 + 25 * Math.sin(a)), a: P(48 + 32 * Math.cos(a), 54 + 32 * Math.sin(a)), tinta: 'giallo', spessore: 2 });
  }
  // La pianta: fusto, due foglie, radici.
  prims.push({ t: 'linea', da: P(196, 206), a: P(196, 110), tinta: 'verde', spessore: 4 });
  prims.push({ t: 'ellisse', c: P(158, 118), rx: 34, ry: 17, riempi: 'pienoVerde', bordo: 'verde', spessore: 2 });
  prims.push({ t: 'ellisse', c: P(234, 132), rx: 34, ry: 17, riempi: 'pienoVerde', bordo: 'verde', spessore: 2 });
  prims.push({ t: 'linea', da: P(196, 206), a: P(196, 226), tinta: 'ocra', spessore: 3.4 });
  prims.push({ t: 'linea', da: P(196, 212), a: P(170, 232), tinta: 'ocra', spessore: 2.2 });
  prims.push({ t: 'linea', da: P(196, 212), a: P(222, 232), tinta: 'ocra', spessore: 2.2 });
  prims.push({ t: 'linea', da: P(110, 206), a: P(286, 206), tinta: 'ocra', spessore: 1.6 });
  // Quello che entra.
  prims.push({ t: 'freccia', da: P(78, 72), a: P(136, 108), tinta: 'giallo', spessore: 2 });
  prims.push({ t: 'testo', p: P(84, 96), chiave: 'bio.luce', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(316, 90), a: P(262, 122), tinta: 'grigio', spessore: 2 });
  prims.push({ t: 'testo', p: P(320, 86), testo: 'CO₂', corpo: 12, peso: 'forte', tinta: 'grigio', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(148, 244), a: P(186, 222), tinta: 'celeste', spessore: 2 });
  prims.push({ t: 'testo', p: P(144, 248), testo: 'H₂O', corpo: 12, peso: 'forte', tinta: 'celeste', ancora: 'fine' });
  // Quello che esce.
  prims.push({ t: 'freccia', da: P(132, 134), a: P(72, 164), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(68, 170), testo: 'O₂', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(258, 148), a: P(316, 176), tinta: 'ocra', spessore: 2 });
  prims.push({ t: 'testo', p: P(320, 182), chiave: 'bio.glucosio', testo: '', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'fine' });
  registra('bio-fotosintesi', fig(400, 266, prims, 'bio.fotosintesiDid'));
}

// L'equazione della fotosintesi, scritta e con i colori che richiamano la
// figura di prima.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(30, 58), testo: 'CO₂', corpo: 17, peso: 'forte', tinta: 'grigio', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(72, 58), testo: '+', corpo: 15, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(90, 58), testo: 'H₂O', corpo: 17, peso: 'forte', tinta: 'celeste', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(146, 52), a: P(206, 52), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(176, 40), chiave: 'bio.luce', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(216, 58), chiave: 'bio.glucosio', testo: '', corpo: 13, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(296, 58), testo: '+', corpo: 15, ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(314, 58), testo: 'O₂', corpo: 17, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(24, 78), a: P(352, 78), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(188, 100), chiave: 'bio.avvieneNeiCloroplasti', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-equazione-fotosintesi', fig(376, 124, prims, 'bio.equazioneDid'));
}

// La respirazione cellulare: il percorso inverso, dentro il mitocondrio.
{
  const prims: Prim[] = [];
  prims.push(...mitocondrio(P(180, 104), 64, 36, 0));
  prims.push({ t: 'testo', p: P(180, 162), chiave: 'bio.mitocondrio', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(58, 70), a: P(118, 88), tinta: 'ocra', spessore: 2 });
  prims.push({ t: 'testo', p: P(54, 62), chiave: 'bio.glucosio', testo: '', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(34, 140), a: P(118, 120), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(30, 146), testo: 'O₂', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(244, 86), a: P(326, 64), tinta: 'grigio', spessore: 2 });
  prims.push({ t: 'testo', p: P(330, 58), testo: 'CO₂', corpo: 13, peso: 'forte', tinta: 'grigio', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(244, 106), a: P(326, 106), tinta: 'celeste', spessore: 2 });
  prims.push({ t: 'testo', p: P(330, 110), testo: 'H₂O', corpo: 13, peso: 'forte', tinta: 'celeste', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(244, 126), a: P(326, 148), tinta: 'giallo', spessore: 2.4 });
  prims.push({ t: 'testo', p: P(330, 154), chiave: 'bio.energia', testo: '', corpo: 12, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  registra('bio-respirazione-cellulare', fig(420, 180, prims, 'bio.respirazioneDid'));
}

// I due processi si incastrano: quello che esce da uno entra nell'altro.
{
  const prims: Prim[] = [];
  prims.push({ t: 'ellisse', c: P(94, 92), rx: 64, ry: 38, riempi: 'pienoVerde', bordo: 'verde', spessore: 2 });
  prims.push({ t: 'testo', p: P(94, 90), chiave: 'bio.fotosintesi', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'ellisse', c: P(286, 92), rx: 64, ry: 38, riempi: 'pienoRosso', bordo: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(286, 90), chiave: 'bio.respirazione', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(160, 66), a: P(220, 66), tinta: 'ocra', spessore: 2 });
  prims.push({ t: 'testo', p: P(190, 50), chiave: 'bio.glucosioOssigeno', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(220, 118), a: P(160, 118), tinta: 'grigio', spessore: 2 });
  prims.push({ t: 'testo', p: P(190, 140), chiave: 'bio.co2Acqua', testo: '', corpo: 10, peso: 'forte', tinta: 'grigio', ancora: 'mezzo' });
  registra('bio-fotosintesi-respirazione', fig(380, 164, prims, 'bio.incastroDid'));
}

// ---------------------------------------------------------------------------
// 5. Mitosi e meiosi
// ---------------------------------------------------------------------------

// La differenza che conta: la mitosi fa due cellule identiche con 46
// cromosomi, la meiosi ne fa quattro con 23.
{
  const prims: Prim[] = [];
  const cellula = (c: Punto, r: number, numero: string, tinta: 'blu' | 'verde') => {
    prims.push({ t: 'cerchio', c, r, riempi: tinta === 'blu' ? 'pieno' : 'pienoVerde', bordo: tinta, spessore: 1.8 });
    prims.push({ t: 'testo', p: P(c.x, c.y + 5), testo: numero, corpo: Math.round(r * 0.62), peso: 'forte', tinta, ancora: 'mezzo' });
  };
  prims.push({ t: 'testo', p: P(96, 24), chiave: 'bio.mitosi', testo: '', corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  cellula(P(42, 78), 24, '46', 'blu');
  prims.push({ t: 'freccia', da: P(72, 78), a: P(112, 78), tinta: 'base', spessore: 1.6 });
  cellula(P(142, 54), 20, '46', 'blu');
  cellula(P(142, 104), 20, '46', 'blu');
  prims.push({ t: 'testo', p: P(96, 142), chiave: 'bio.dueIdentiche', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(196, 20), a: P(196, 190), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(300, 24), chiave: 'bio.meiosi', testo: '', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  cellula(P(240, 78), 24, '46', 'verde');
  prims.push({ t: 'freccia', da: P(270, 78), a: P(310, 78), tinta: 'base', spessore: 1.6 });
  cellula(P(340, 42), 17, '23', 'verde');
  cellula(P(340, 82), 17, '23', 'verde');
  cellula(P(378, 42), 17, '23', 'verde');
  cellula(P(378, 82), 17, '23', 'verde');
  prims.push({ t: 'testo', p: P(310, 142), chiave: 'bio.quattroMeta', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(206, 176), chiave: 'bio.perche23', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  registra('bio-mitosi-meiosi', fig(410, 192, prims, 'bio.divisioneDid'));
}

// Dal cromosoma al gene agli alleli.
{
  const prims: Prim[] = [];
  const cromosoma = (x: number, tinta: 'blu' | 'rosa', etichetta: string) => {
    prims.push({ t: 'poly', punti: [P(x - 9, 46), P(x + 9, 46), P(x + 9, 170), P(x - 9, 170)], riempi: tinta === 'blu' ? 'pieno' : 'pienoViola', bordo: tinta, spessore: 2, chiusa: true });
    prims.push({ t: 'testo', p: P(x, 190), chiave: etichetta, testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  };
  cromosoma(60, 'blu', 'bio.dalPadre');
  cromosoma(104, 'rosa', 'bio.dallaMadre');
  // Lo stesso gene, nello stesso punto dei due cromosomi: sono i due alleli.
  prims.push({ t: 'poly', punti: [P(51, 96), P(69, 96), P(69, 120), P(51, 120)], riempi: 'verde', bordo: 'base', spessore: 1.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(95, 96), P(113, 96), P(113, 120), P(95, 120)], riempi: 'ocra', bordo: 'base', spessore: 1.2, chiusa: true });
  prims.push({ t: 'freccia', da: P(176, 108), a: P(124, 108), tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(182, 98), chiave: 'bio.stessoGene', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(182, 118), chiave: 'bio.dueAlleli', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  prims.push({ t: 'poly', punti: [P(186, 142), P(204, 142), P(204, 162), P(186, 162)], riempi: 'verde', bordo: 'base', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(212, 157), chiave: 'bio.dominante', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'poly', punti: [P(186, 170), P(204, 170), P(204, 190), P(186, 190)], riempi: 'ocra', bordo: 'base', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(212, 185), chiave: 'bio.recessivo', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  registra('bio-cromosomi-geni', fig(360, 208, prims, 'bio.geniDid'));
}

// ---------------------------------------------------------------------------
// 6. Le leggi di Mendel
// ---------------------------------------------------------------------------

// Prima legge: linea pura x linea pura, tutti i figli uguali.
{
  const prims: Prim[] = [...punnett(60, 40, 52, ['A', 'A'], ['a', 'a'])];
  prims.push({ t: 'testo', p: P(112, 26), testo: 'AA', corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(42, 118), testo: 'aa', corpo: 12, peso: 'forte', tinta: 'rosa', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(238, 80), chiave: 'bio.tuttiUguali', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(238, 104), testo: '4 × Aa', corpo: 13, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(238, 128), chiave: 'bio.fenotipoDominante', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  registra('bio-mendel-f1', fig(470, 214, prims, 'bio.f1Did'));
}

// Seconda legge: i figli F1 incrociati fra loro danno 3 a 1.
{
  const prims: Prim[] = [...punnett(60, 40, 52, ['A', 'a'], ['A', 'a'])];
  prims.push({ t: 'testo', p: P(112, 26), testo: 'Aa', corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(42, 118), testo: 'Aa', corpo: 12, peso: 'forte', tinta: 'rosa', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(238, 74), testo: '3 : 1', corpo: 20, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(238, 100), chiave: 'bio.treDominanti', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(238, 122), chiave: 'bio.unoRecessivo', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  registra('bio-mendel-f2', fig(470, 214, prims, 'bio.f2Did'));
}

// Una mutazione: una sola base cambiata nella sequenza.
{
  const prims: Prim[] = [];
  const fila = (y: number, sequenza: string[], diversa: number) => {
    sequenza.forEach((b, i) => {
      const x = 56 + i * 40;
      const cambiata = i === diversa;
      prims.push({ t: 'poly', punti: [P(x - 15, y - 15), P(x + 15, y - 15), P(x + 15, y + 15), P(x - 15, y + 15)], riempi: cambiata ? 'pienoRosso' : undefined, bordo: cambiata ? 'rosso' : 'tenue', spessore: cambiata ? 2.4 : 1.4, chiusa: true });
      prims.push({ t: 'testo', p: P(x, y + 6), testo: b, corpo: 16, peso: 'forte', tinta: cambiata ? 'rosso' : 'base', ancora: 'mezzo' });
    });
  };
  fila(50, ['A', 'T', 'C', 'G', 'A', 'T'], -1);
  prims.push({ t: 'freccia', da: P(176, 76), a: P(176, 104), tinta: 'rosso', spessore: 1.8 });
  fila(136, ['A', 'T', 'G', 'G', 'A', 'T'], 2);
  prims.push({ t: 'testo', p: P(38, 56), chiave: 'bio.prima', testo: '', corpo: 10, tinta: 'tenue', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(38, 142), chiave: 'bio.dopo', testo: '', corpo: 10, tinta: 'tenue', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(176, 182), chiave: 'bio.unaBaseCambiata', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('bio-mutazione', fig(340, 198, prims, 'bio.mutazioneDid'));
}

// ---------------------------------------------------------------------------
// 7. Classificazione ed evoluzione
// ---------------------------------------------------------------------------

// I livelli come scatole dentro scatole: ogni livello contiene il successivo.
{
  const prims: Prim[] = [];
  const livelli = ['bio.regno', 'bio.phylum', 'bio.classe', 'bio.ordine', 'bio.famiglia', 'bio.genere', 'bio.specie'];
  const tinte = ['pienoViola', 'pieno', 'pienoVerde', 'pienoOcra', 'pienoRosso', 'pienoViola', 'pieno'] as const;
  livelli.forEach((chiave, i) => {
    const d = i * 11;
    const x0 = 24 + d;
    const y0 = 26 + i * 20;
    const w = 296 - 2 * d;
    prims.push({ t: 'poly', punti: [P(x0, y0), P(x0 + w, y0), P(x0 + w, y0 + 158 - i * 20), P(x0, y0 + 158 - i * 20)], riempi: tinte[i], bordo: 'base', spessore: 1.2, chiusa: true });
    prims.push({ t: 'testo', p: P(x0 + w / 2, y0 + 14), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  });
  prims.push({ t: 'testo', p: P(172, 200), testo: 'Homo sapiens', corpo: 12, peso: 'forte', corsivo: true, ancora: 'mezzo' });
  registra('bio-classificazione', fig(344, 216, prims, 'bio.classificazioneDid'));
}

// Insetto e aracnide: la differenza si conta, non si indovina.
{
  const prims: Prim[] = [];
  // L'insetto: corpo in tre parti, sei zampe.
  prims.push({ t: 'testo', p: P(96, 24), chiave: 'bio.insetto', testo: '', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'ellisse', c: P(96, 54), rx: 16, ry: 13, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.8 });
  prims.push({ t: 'ellisse', c: P(96, 86), rx: 19, ry: 17, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.8 });
  prims.push({ t: 'ellisse', c: P(96, 128), rx: 17, ry: 26, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.8 });
  for (let i = 0; i < 3; i++) {
    const y = 74 + i * 13;
    prims.push({ t: 'linea', da: P(78, y), a: P(44, y - 8 + i * 7), tinta: 'verde', spessore: 2.2 });
    prims.push({ t: 'linea', da: P(114, y), a: P(148, y - 8 + i * 7), tinta: 'verde', spessore: 2.2 });
  }
  prims.push({ t: 'testo', p: P(96, 176), chiave: 'bio.seiZampe', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(96, 192), chiave: 'bio.treParti', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(196, 20), a: P(196, 200), tinta: 'tenue', spessore: 1 });
  // L'aracnide: corpo in due parti, otto zampe.
  prims.push({ t: 'testo', p: P(296, 24), chiave: 'bio.aracnide', testo: '', corpo: 12, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'ellisse', c: P(296, 68), rx: 21, ry: 18, riempi: 'pienoViola', bordo: 'viola', spessore: 1.8 });
  prims.push({ t: 'ellisse', c: P(296, 114), rx: 25, ry: 28, riempi: 'pienoViola', bordo: 'viola', spessore: 1.8 });
  for (let i = 0; i < 4; i++) {
    const y = 56 + i * 11;
    prims.push({ t: 'linea', da: P(276, y), a: P(240, y - 10 + i * 9), tinta: 'viola', spessore: 2.2 });
    prims.push({ t: 'linea', da: P(316, y), a: P(352, y - 10 + i * 9), tinta: 'viola', spessore: 2.2 });
  }
  prims.push({ t: 'testo', p: P(296, 176), chiave: 'bio.ottoZampe', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(296, 192), chiave: 'bio.dueParti', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-insetto-aracnide', fig(400, 208, prims, 'bio.artropodiDid'));
}

// La selezione naturale, con l'esempio degli orsi: la popolazione di partenza
// è varia, l'ambiente favorisce i chiari, e dopo molte generazioni i chiari
// sono la maggioranza. Nessuno è diventato bianco: sono cambiate le quote.
{
  const prims: Prim[] = [];
  const orso = (x: number, y: number, chiaro: boolean) => {
    prims.push({ t: 'ellisse', c: P(x, y), rx: 13, ry: 10, riempi: chiaro ? 'chiaro' : 'grigio', bordo: 'base', spessore: 1.3 });
    prims.push({ t: 'cerchio', c: P(x + 12, y - 6), r: 5.5, riempi: chiaro ? 'chiaro' : 'grigio', bordo: 'base', spessore: 1.1 });
  };
  prims.push({ t: 'testo', p: P(74, 24), chiave: 'bio.primaGenerazione', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  const prima = [true, false, false, true, false, false];
  prima.forEach((c, i) => orso(36 + (i % 3) * 40, 56 + Math.floor(i / 3) * 34, c));
  prims.push({ t: 'freccia', da: P(166, 78), a: P(216, 78), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(191, 58), chiave: 'bio.selezione', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(318, 24), chiave: 'bio.dopoGenerazioni', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  const dopo = [true, true, true, true, true, false];
  dopo.forEach((c, i) => orso(280 + (i % 3) * 40, 56 + Math.floor(i / 3) * 34, c));
  prims.push({ t: 'testo', p: P(196, 144), chiave: 'bio.nonDiventano', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-selezione-naturale', fig(400, 160, prims, 'bio.selezioneDid'));
}

// ---------------------------------------------------------------------------
// 8. Il corpo umano
// ---------------------------------------------------------------------------

// Il percorso del cibo, in ordine.
{
  const prims: Prim[] = [];
  const tappa = (x: number, y: number, rx: number, ry: number, chiave: string, tinta: 'rosso' | 'ocra' | 'celeste' | 'verde', doveTesto: 'destra' | 'sinistra') => {
    prims.push({ t: 'ellisse', c: P(x, y), rx, ry, riempi: 'pienoOcra', bordo: tinta, spessore: 2 });
    prims.push({
      t: 'testo', p: P(doveTesto === 'destra' ? x + rx + 10 : x - rx - 10, y + 4), chiave, testo: '',
      corpo: 11, peso: 'forte', tinta, ancora: doveTesto === 'destra' ? 'inizio' : 'fine',
    });
  };
  tappa(130, 42, 26, 15, 'bio.bocca', 'rosso', 'sinistra');
  prims.push({ t: 'poly', punti: [P(123, 56), P(137, 56), P(137, 104), P(123, 104)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(112, 84), chiave: 'bio.esofago', testo: '', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'fine' });
  tappa(130, 128, 32, 24, 'bio.stomaco', 'rosso', 'destra');
  // L'intestino tenue: un tubo ripiegato, dove avviene l'assorbimento.
  const tenue: Punto[] = [];
  for (let i = 0; i <= 10; i++) {
    tenue.push(P(96 + (i % 2) * 66, 164 + i * 7.6));
  }
  prims.push({ t: 'poly', punti: tenue, bordo: 'celeste', spessore: 6, chiusa: false });
  prims.push({ t: 'testo', p: P(182, 196), chiave: 'bio.tenue', testo: '', corpo: 11, peso: 'forte', tinta: 'celeste', ancora: 'inizio' });
  prims.push({ t: 'poly', punti: [P(78, 160), P(78, 254), P(186, 254), P(186, 160)], bordo: 'verde', spessore: 7, chiusa: false });
  prims.push({ t: 'testo', p: P(196, 250), chiave: 'bio.crasso', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  registra('bio-digerente', fig(330, 274, prims, 'bio.digerenteDid'));
}

// Il cuore a quattro cavità, con le arterie che escono e le vene che entrano.
{
  const prims: Prim[] = [];
  const cavita = (x: number, y: number, chiave: string, tinta: 'blu' | 'rosso') => {
    prims.push({ t: 'poly', punti: [P(x, y), P(x + 60, y), P(x + 60, y + 52), P(x, y + 52)], riempi: tinta === 'blu' ? 'pieno' : 'pienoRosso', bordo: tinta, spessore: 2, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 30, y + 30), chiave, testo: '', corpo: 10, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  cavita(120, 48, 'bio.atrio', 'blu');
  cavita(182, 48, 'bio.atrio', 'rosso');
  cavita(120, 102, 'bio.ventricolo', 'blu');
  cavita(182, 102, 'bio.ventricolo', 'rosso');
  prims.push({ t: 'linea', da: P(181, 44), a: P(181, 158), tinta: 'base', spessore: 2.6 });
  // Le vene portano al cuore, le arterie portano via dal cuore.
  prims.push({ t: 'freccia', da: P(56, 62), a: P(114, 62), tinta: 'blu', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(52, 58), chiave: 'bio.vene', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(248, 118), a: P(306, 118), tinta: 'rosso', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(310, 114), chiave: 'bio.arterie', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(181, 184), chiave: 'bio.cuorePompa', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-circolatorio', fig(400, 200, prims, 'bio.cuoreDid'));
}

// L'apparato respiratorio e lo scambio di gas nei polmoni.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(168, 34), P(186, 34), P(186, 96), P(168, 96)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(196, 56), chiave: 'bio.trachea', testo: '', corpo: 10, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(177, 96), a: P(128, 128), tinta: 'base', spessore: 5 });
  prims.push({ t: 'linea', da: P(177, 96), a: P(226, 128), tinta: 'base', spessore: 5 });
  prims.push({ t: 'testo', p: P(118, 112), chiave: 'bio.bronchi', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  prims.push({ t: 'ellisse', c: P(112, 176), rx: 42, ry: 52, riempi: 'pienoRosso', bordo: 'rosso', spessore: 2.2 });
  prims.push({ t: 'ellisse', c: P(242, 176), rx: 42, ry: 52, riempi: 'pienoRosso', bordo: 'rosso', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(177, 244), chiave: 'bio.polmoni', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(30, 150), a: P(74, 162), tinta: 'celeste', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(26, 146), testo: 'O₂', corpo: 13, peso: 'forte', tinta: 'celeste', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(282, 190), a: P(326, 202), tinta: 'grigio', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(330, 208), testo: 'CO₂', corpo: 13, peso: 'forte', tinta: 'grigio', ancora: 'inizio' });
  registra('bio-respiratorio', fig(380, 262, prims, 'bio.respiratorioDid'));
}

// Il neurone, con la forma che spiega il mestiere.
{
  const prims: Prim[] = [...neurone(P(96, 96), 234)];
  prims.push({ t: 'testo', p: P(42, 36), chiave: 'bio.dendriti', testo: '', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(48, 44), a: P(62, 62), tinta: 'viola', spessore: 1.3 });
  prims.push({ t: 'testo', p: P(206, 60), chiave: 'bio.assone', testo: '', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(206, 68), a: P(206, 88), tinta: 'viola', spessore: 1.3 });
  prims.push({ t: 'testo', p: P(306, 134), chiave: 'bio.sinapsi', testo: '', corpo: 11, peso: 'forte', tinta: 'rosa', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(306, 126), a: P(318, 106), tinta: 'rosa', spessore: 1.3 });
  prims.push({ t: 'cerchio', c: P(330, 96), r: 6, riempi: 'rosa', bordo: 'base', spessore: 1 });
  prims.push({ t: 'freccia', da: P(120, 150), a: P(300, 150), tinta: 'giallo', spessore: 2 });
  prims.push({ t: 'testo', p: P(210, 170), chiave: 'bio.versoSegnale', testo: '', corpo: 10, tinta: 'ocra', ancora: 'mezzo' });
  registra('bio-neurone', fig(360, 184, prims, 'bio.neuroneDid'));
}

// L'arco riflesso: la via breve passa dal midollo, non dall'encefalo.
{
  const prims: Prim[] = [];
  prims.push({ t: 'ellisse', c: P(66, 102), rx: 30, ry: 22, riempi: 'pienoRosso', bordo: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(66, 70), chiave: 'bio.mano', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'poly', punti: [P(246, 66), P(276, 66), P(276, 196), P(246, 196)], riempi: 'pienoViola', bordo: 'viola', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(290, 140), chiave: 'bio.midollo', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'inizio' });
  prims.push({ t: 'ellisse', c: P(261, 28), rx: 36, ry: 17, riempi: 'pieno', bordo: 'blu', spessore: 2 });
  prims.push({ t: 'testo', p: P(261, 32), chiave: 'bio.encefalo', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(98, 94), a: P(240, 94), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(168, 84), chiave: 'bio.segnaleArriva', testo: '', corpo: 10, tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(240, 150), a: P(98, 150), tinta: 'verde', spessore: 2 });
  prims.push({ t: 'testo', p: P(168, 170), chiave: 'bio.ordineTorna', testo: '', corpo: 10, tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(261, 46), a: P(261, 62), tinta: 'tenue', spessore: 1.4, tratteggio: true });
  prims.push({ t: 'testo', p: P(150, 186), chiave: 'bio.doloreDopo', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-arco-riflesso', fig(380, 222, prims, 'bio.riflessoDid'));
}

// I muscoli lavorano a coppie: uno tira, l'altro si rilassa.
{
  const prims: Prim[] = [];
  const braccio = (x0: number, piegato: boolean, chiave: string) => {
    const spalla = P(x0, 56);
    const gomito = P(x0 + 10, 132);
    const mano = piegato ? P(x0 + 72, 96) : P(x0 + 24, 206);
    prims.push({ t: 'linea', da: spalla, a: gomito, tinta: 'base', spessore: 7 });
    prims.push({ t: 'linea', da: gomito, a: mano, tinta: 'base', spessore: 7 });
    // Il muscolo contratto è corto e gonfio, quello rilassato lungo e sottile.
    const bicipite = P((spalla.x + gomito.x) / 2 - 14, (spalla.y + gomito.y) / 2);
    prims.push({ t: 'ellisse', c: bicipite, rx: piegato ? 15 : 9, ry: piegato ? 26 : 34, riempi: piegato ? 'rosso' : 'pienoRosso', bordo: 'rosso', spessore: 1.8 });
    const tricipite = P((spalla.x + gomito.x) / 2 + 14, (spalla.y + gomito.y) / 2);
    prims.push({ t: 'ellisse', c: tricipite, rx: piegato ? 9 : 15, ry: piegato ? 34 : 26, riempi: piegato ? 'pieno' : 'blu', bordo: 'blu', spessore: 1.8 });
    prims.push({ t: 'testo', p: P(x0 + 26, 228), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  };
  braccio(76, true, 'bio.bracciPiegato');
  braccio(254, false, 'bio.bracciDisteso');
  prims.push({ t: 'ellisse', c: P(46, 252), rx: 9, ry: 7, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push({ t: 'testo', p: P(60, 256), chiave: 'bio.bicipite', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'ellisse', c: P(204, 252), rx: 9, ry: 7, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push({ t: 'testo', p: P(218, 256), chiave: 'bio.tricipite', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  registra('bio-muscoli-antagonisti', fig(380, 270, prims, 'bio.muscoliDid'));
}

// Le tre linee di difesa, una dentro l'altra.
{
  const prims: Prim[] = [];
  const riga = (y: number, chiave: string, nota: string, tinta: 'verde' | 'ocra' | 'viola', riempi: 'pienoVerde' | 'pienoOcra' | 'pienoViola') => {
    prims.push({ t: 'poly', punti: [P(24, y), P(330, y), P(330, y + 48), P(24, y + 48)], riempi, bordo: tinta, spessore: 2, chiusa: true });
    prims.push({ t: 'testo', p: P(40, y + 22), chiave, testo: '', corpo: 11, peso: 'forte', tinta, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(40, y + 38), chiave: nota, testo: '', corpo: 9, tinta: 'tenue', ancora: 'inizio' });
  };
  riga(32, 'bio.barriere', 'bio.barriereNota', 'verde', 'pienoVerde');
  riga(88, 'bio.generiche', 'bio.genericheNota', 'ocra', 'pienoOcra');
  riga(144, 'bio.specifiche', 'bio.specificheNota', 'viola', 'pienoViola');
  prims.push({ t: 'freccia', da: P(176, 24), a: P(176, 18), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(176, 14), chiave: 'bio.intruso', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('bio-difese', fig(354, 208, prims, 'bio.difeseDid'));
}

// ---------------------------------------------------------------------------
// 9. Ecosistemi
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [...catena(48, 70, 76, ['bio.erba', 'bio.cavalletta', 'bio.rana', 'bio.serpente', 'bio.falco'], 24)];
  prims.push({ t: 'testo', p: P(200, 128), chiave: 'bio.frecciaMangiato', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('bio-catena-alimentare', fig(400, 144, prims, 'bio.catenaDid'));
}

// La piramide dell'energia: a ogni passo ne resta circa un decimo, e per
// questo i predatori in cima sono pochi.
{
  const prims: Prim[] = [...piramideEnergia(150, 196, 240, 160, 4)];
  const voce = (y: number, chiave: string, quota: string) => {
    prims.push({ t: 'testo', p: P(286, y), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(286, y + 14), testo: quota, corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  };
  voce(54, 'bio.carnivori2', '0,1 %');
  voce(96, 'bio.carnivori1', '1 %');
  voce(138, 'bio.erbivori', '10 %');
  voce(180, 'bio.produttori', '100 %');
  prims.push({ t: 'freccia', da: P(30, 190), a: P(30, 50), tinta: 'rosso', spessore: 2 });
  prims.push({ t: 'testo', p: P(150, 208), chiave: 'bio.energiaCala', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('bio-piramide-energia', fig(400, 220, prims, 'bio.piramideDid'));
}

// La materia gira in cerchio, l'energia entra dal Sole e se ne va come calore.
{
  const prims: Prim[] = [];
  const nodo = (c: Punto, chiave: string, tinta: 'verde' | 'ocra' | 'grigio' | 'celeste', riempi: 'pienoVerde' | 'pienoOcra' | 'pieno') => {
    prims.push({ t: 'cerchio', c, r: 38, riempi, bordo: tinta, spessore: 2 });
    prims.push({ t: 'testo', p: P(c.x, c.y + 4), chiave, testo: '', corpo: 10, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  nodo(P(172, 62), 'bio.piante', 'verde', 'pienoVerde');
  nodo(P(272, 150), 'bio.animali', 'ocra', 'pienoOcra');
  nodo(P(72, 150), 'bio.decompositori', 'grigio', 'pieno');
  // Il ciclo chiuso: ogni freccia torna al punto di partenza.
  prims.push({ t: 'freccia', da: P(206, 86), a: P(240, 122), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(236, 168), a: P(110, 168), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'freccia', da: P(104, 122), a: P(138, 86), tinta: 'base', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(172, 212), chiave: 'bio.materiaGira', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  // L'energia invece attraversa e se ne va.
  prims.push({ t: 'cerchio', c: P(348, 36), r: 15, riempi: 'giallo', bordo: 'ocra', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(332, 48), a: P(206, 48), tinta: 'giallo', spessore: 2.2 });
  prims.push({ t: 'freccia', da: P(300, 176), a: P(348, 204), tinta: 'tenue', spessore: 2 });
  prims.push({ t: 'testo', p: P(352, 210), chiave: 'bio.calore', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'fine' });
  registra('bio-ciclo-materia', fig(380, 228, prims, 'bio.cicloDid'));
}
