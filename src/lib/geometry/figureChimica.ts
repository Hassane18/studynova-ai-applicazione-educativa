// Le figure di chimica.
//
// Le stesse regole del catalogo di geometria, più una che in chimica conta più
// di tutte: il disegno deve essere scientificamente corretto. Un nucleo con
// sette protoni se il testo dice azoto, sei se dice carbonio; un'equazione
// disegnata bilanciata se il testo la dice bilanciata. Un disegno che sbaglia
// il numero di protoni insegna una cosa falsa, e la insegna meglio del testo,
// perché le immagini si ricordano.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { atomo, casella, frecciaReazione, molecola, nucleo, pallina, scatolaParticelle, superficieTagliata, tavolaPeriodica } from './chimica';
import { piano } from './piano';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// Un'intestazione sopra un riquadro.
function titolo(x: number, y: number, chiave: string, testo = ''): Prim {
  return { t: 'testo', p: P(x, y), testo, chiave, corpo: 12, peso: 'forte', ancora: 'mezzo' };
}

// ---------------------------------------------------------------------------
// 1. I tre stati della materia
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const lato = 112;
  const y = 36;
  const stati: ['solido' | 'liquido' | 'gas', string, number][] = [
    ['solido', 'chi.solido', 14],
    ['liquido', 'chi.liquido', 134],
    ['gas', 'chi.gas', 254],
  ];
  for (const [stato, chiave, x] of stati) {
    prims.push(...scatolaParticelle(x, y, lato, lato, stato, { tinta: stato === 'solido' ? 'blu' : stato === 'liquido' ? 'celeste' : 'verde' }));
    prims.push(titolo(x + lato / 2, 24, chiave));
  }
  prims.push({ t: 'testo', p: P(70, 172), chiave: 'chi.formaVolume', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 172), chiave: 'chi.soloVolume', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(310, 172), chiave: 'chi.nessunoDeiDue', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('chi-stati', fig(380, 186, prims, 'chi.statiDid'));
}

// Sostanza pura contro miscuglio, visto da vicino.
{
  const prims: Prim[] = [];
  const lato = 118;
  prims.push(titolo(80, 24, 'chi.sostanzaPura'));
  prims.push(titolo(260, 24, 'chi.miscuglio'));
  prims.push(...scatolaParticelle(21, 34, lato, lato, 'solido', { tinta: 'blu' }));
  // Il miscuglio ha due tipi di particelle: si vede a occhio che non è puro.
  prims.push(...scatolaParticelle(201, 34, lato, lato, 'solido', { tinta: 'blu' }));
  const diversi: [number, number][] = [[0, 1], [1, 0], [1, 3], [2, 2], [3, 1], [0, 3], [3, 3]];
  const passo = 7 * 2.3;
  const x0 = 201 + (lato - 3 * passo) / 2;
  const y0 = 34 + (lato - 3 * passo) / 2;
  for (const [i, j] of diversi) {
    prims.push({ t: 'cerchio', c: P(x0 + j * passo, y0 + i * passo), r: 7, riempi: 'ocra', bordo: 'base', spessore: 0.8 });
  }
  registra('chi-sostanza-pura', fig(340, 168, prims, 'chi.puraDid'));
}

// ---------------------------------------------------------------------------
// 2. I sei passaggi di stato
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const S = P(62, 214);
  const L = P(300, 214);
  const G = P(181, 52);
  const scatola = (c: Punto, chiave: string, tinta: 'blu' | 'celeste' | 'verde') => {
    prims.push({ t: 'cerchio', c, r: 38, riempi: tinta === 'blu' ? 'pieno' : tinta === 'celeste' ? 'pieno' : 'pienoVerde', bordo: 'base', spessore: 1.8 });
    prims.push({ t: 'testo', p: P(c.x, c.y + 4), chiave, testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  };
  // Le frecce partono e arrivano fuori dai cerchi, sfalsate di lato per non
  // sovrapporsi: andata e ritorno sono due passaggi diversi.
  const coppia = (a: Punto, b: Punto, verso: string, ritorno: string, scarto: number) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l = Math.hypot(dx, dy);
    const u = { x: dx / l, y: dy / l };
    const perp = { x: -u.y, y: u.x };
    const sp = (p: Punto, k: number, s: number) => P(p.x + u.x * k + perp.x * s, p.y + u.y * k + perp.y * s);
    prims.push({ t: 'freccia', da: sp(a, 42, scarto), a: sp(b, -42, scarto), tinta: 'rosso', spessore: 1.8 });
    prims.push({ t: 'freccia', da: sp(b, -42, -scarto), a: sp(a, 42, -scarto), tinta: 'celeste', spessore: 1.8 });
    const m = P((a.x + b.x) / 2, (a.y + b.y) / 2);
    prims.push({ t: 'testo', p: P(m.x + perp.x * (scarto + 13), m.y + perp.y * (scarto + 13)), chiave: verso, testo: '', corpo: 10, tinta: 'rosso', peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(m.x - perp.x * (scarto + 13), m.y - perp.y * (scarto + 13)), chiave: ritorno, testo: '', corpo: 10, tinta: 'celeste', peso: 'forte', ancora: 'mezzo' });
  };
  coppia(S, L, 'chi.fusione', 'chi.solidificazione', 11);
  coppia(L, G, 'chi.vaporizzazione', 'chi.condensazione', 11);
  coppia(S, G, 'chi.sublimazione', 'chi.brinamento', 11);
  scatola(S, 'chi.solido', 'blu');
  scatola(L, 'chi.liquido', 'celeste');
  scatola(G, 'chi.aeriforme', 'verde');
  prims.push({ t: 'testo', p: P(190, 268), chiave: 'chi.rossoAssorbe', testo: '', corpo: 10, tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 284), chiave: 'chi.celesteLibera', testo: '', corpo: 10, tinta: 'celeste', ancora: 'mezzo' });
  registra('chi-passaggi', fig(380, 296, prims, 'chi.passaggiDid'));
}

// Perché durante un passaggio di stato la temperatura non sale: il gradino.
{
  const p = piano(380, 300, { xmin: 0, xmax: 10, ymin: -25, ymax: 130, passoX: 2, passoY: 25, numeriY: [0, 25, 50, 75, 100], nomeX: 't', nomeY: '°C', numeriX: false });
  p.spezzata([[0, -20], [1.6, 0], [3.6, 0], [6, 100], [8, 100], [9.6, 125]], { tinta: 'rosso', spessore: 2.8 });
  p.segmento(1.6, 0, 3.6, 0, { tinta: 'blu', spessore: 4 });
  p.segmento(6, 100, 8, 100, { tinta: 'blu', spessore: 4 });
  p.etichetta(2.6, 0, '', { chiave: 'chi.fusione', dove: 'sotto', tinta: 'blu', corpo: 10 });
  p.etichetta(7, 100, '', { chiave: 'chi.ebollizione', dove: 'sotto', tinta: 'blu', corpo: 10 });
  registra('chi-curva-riscaldamento', p.fine({ chiave: 'chi.curvaDid' }));
}

// ---------------------------------------------------------------------------
// 3. Fisica, chimica, nucleare
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const colonna = (x: number, chiave: string, dis: Prim[], nota: string) => {
    prims.push(titolo(x + 58, 22, chiave));
    prims.push({ t: 'poly', punti: [P(x, 32), P(x + 116, 32), P(x + 116, 134), P(x, 134)], bordo: 'tenue', spessore: 1.2, chiusa: true });
    prims.push(...dis);
    prims.push({ t: 'testo', p: P(x + 58, 152), chiave: nota, testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  };
  // Fisica: le stesse particelle, disposte diversamente.
  const fisica: Prim[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) fisica.push({ t: 'cerchio', c: P(30 + j * 17, 54 + i * 17), r: 7, riempi: 'blu', bordo: 'base', spessore: 0.8 });
  fisica.push(...frecciaReazione(P(68, 83), 28));
  for (const [a, b] of [[98, 52], [113, 62], [96, 74], [112, 85], [99, 97], [114, 106]] as [number, number][]) {
    fisica.push({ t: 'cerchio', c: P(a, b), r: 7, riempi: 'blu', bordo: 'base', spessore: 0.8 });
  }
  colonna(14, 'chi.fisica', fisica, 'chi.stessaSostanza');
  // Chimica: le particelle si ricombinano in una sostanza nuova.
  const chimica: Prim[] = [];
  chimica.push(...molecola([{ el: 'H', x: 162, y: 58 }, { el: 'H', x: 162, y: 84 }], [[0, 1]], 0.8));
  chimica.push(...molecola([{ el: 'O', x: 162, y: 112 }], [], 0.8));
  chimica.push(...frecciaReazione(P(188, 85), 28));
  chimica.push(...molecola([{ el: 'O', x: 232, y: 85 }, { el: 'H', x: 212, y: 66 }, { el: 'H', x: 252, y: 66 }], [[0, 1], [0, 2]], 0.8));
  colonna(154, 'chi.chimica', chimica, 'chi.sostanzeNuove');
  // Nucleare: cambia il nucleo, quindi l'elemento.
  const nucleare: Prim[] = [];
  nucleare.push(...nucleo(P(326, 72), 3, 4, 6));
  nucleare.push(...frecciaReazione(P(300, 104), 52));
  nucleare.push(...nucleo(P(326, 120), 2, 2, 6));
  colonna(294, 'chi.nucleare', nucleare, 'chi.elementoDiverso');
  registra('chi-trasformazioni', fig(424, 166, prims, 'chi.trasformazioniDid'));
}

// I pittogrammi di pericolo: la losanga rossa con il simbolo nero.
{
  const prims: Prim[] = [];
  const losanga = (cx: number, cy: number, lato: number): Prim => ({
    t: 'poly',
    punti: [P(cx, cy - lato), P(cx + lato, cy), P(cx, cy + lato), P(cx - lato, cy)],
    riempi: 'chiaro',
    bordo: 'rosso',
    spessore: 3.4,
    chiusa: true,
  });
  const l = 36;
  const cy = 52;
  // Fiamma: un poligono, non una curva, così resta leggera e misurabile.
  prims.push(losanga(60, cy, l));
  prims.push({
    t: 'poly',
    punti: [P(60, cy + 16), P(50, cy + 6), P(53, cy - 4), P(58, cy + 1), P(59, cy - 16), P(68, cy - 3), P(70, cy + 6)],
    riempi: 'inchiostro',
    bordo: 'inchiostro',
    spessore: 1,
    chiusa: true,
  });
  prims.push({ t: 'testo', p: P(60, cy + l + 20), chiave: 'chi.infiammabile', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  // Punto esclamativo: irritante o nocivo.
  prims.push(losanga(182, cy, l));
  prims.push({ t: 'testo', p: P(182, cy + 14), testo: '!', corpo: 42, peso: 'forte', tinta: 'inchiostro', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(182, cy + l + 20), chiave: 'chi.irritante', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  // Corrosivo: la goccia che intacca la superficie.
  prims.push(losanga(304, cy, l));
  prims.push({ t: 'poly', punti: [P(296, cy - 20), P(300, cy - 8), P(292, cy - 8)], riempi: 'inchiostro', bordo: 'inchiostro', spessore: 1, chiusa: true });
  prims.push({ t: 'linea', da: P(280, cy + 4), a: P(328, cy + 4), tinta: 'inchiostro', spessore: 3 });
  prims.push({ t: 'poly', punti: [P(290, cy + 4), P(296, cy + 14), P(302, cy + 4)], riempi: 'chiaro', bordo: 'inchiostro', spessore: 1.6, chiusa: true });
  prims.push({ t: 'poly', punti: [P(312, cy - 20), P(316, cy - 8), P(308, cy - 8)], riempi: 'inchiostro', bordo: 'inchiostro', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(304, cy + l + 20), chiave: 'chi.corrosivo', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  registra('chi-pittogrammi', fig(364, 124, prims, 'chi.pittogrammiDid'));
}

// ---------------------------------------------------------------------------
// 4. L'atomo: protoni, neutroni, elettroni
// ---------------------------------------------------------------------------

// La figura di riferimento, con la legenda. Il carbonio: 6 protoni, 6 neutroni,
// 6 elettroni disposti 2 + 4.
{
  const prims: Prim[] = [...atomo(P(112, 112), { protoni: 6, neutroni: 6, elettroni: 6, r0: 46, passo: 30 })];
  prims.push({ t: 'freccia', da: P(196, 60), a: P(130, 98), tinta: 'rosso', spessore: 1.4 });
  prims.push({ t: 'freccia', da: P(196, 164), a: P(146, 142), tinta: 'arancio', spessore: 1.4 });
  // La legenda: una pallina campione accanto al suo nome.
  const voce = (y: number, riempi: 'rosso' | 'celeste' | 'arancio', chiave: string, sigla: string) => {
    prims.push({ t: 'cerchio', c: P(212, y - 4), r: 7, riempi, bordo: 'base', spessore: 0.9 });
    prims.push({ t: 'testo', p: P(226, y), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(226, y + 14), testo: sigla, corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  };
  voce(46, 'rosso', 'chi.protoni', 'p⁺');
  voce(102, 'celeste', 'chi.neutroni', 'n');
  voce(158, 'arancio', 'chi.elettroni', 'e⁻');
  prims.push({ t: 'testo', p: P(212, 206), chiave: 'chi.nucleoCentro', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  registra('chi-atomo', fig(400, 224, prims, 'chi.atomoDid'));
}

// L'azoto dell'esempio svolto: Z = 7, quindi 7 protoni e 7 elettroni.
{
  const prims: Prim[] = [...atomo(P(110, 112), { protoni: 7, neutroni: 7, elettroni: 7, r0: 48, passo: 30 })];
  prims.push({ t: 'testo', p: P(248, 76), testo: 'N', corpo: 30, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(248, 100), chiave: 'chi.azoto', testo: '', corpo: 11, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(248, 132), testo: 'Z = 7', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(248, 154), testo: '7 p⁺', corpo: 12, tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(248, 172), testo: '7 e⁻', corpo: 12, tinta: 'arancio', ancora: 'mezzo' });
  registra('chi-atomo-azoto', fig(320, 224, prims, 'chi.azotoDid'));
}

// Z e A: la scrittura con i due numeri, e il conto dei neutroni.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(118, 92), testo: 'Na', corpo: 46, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(72, 62), testo: '23', corpo: 20, peso: 'forte', tinta: 'verde', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(72, 98), testo: '11', corpo: 20, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(116, 36), a: P(58, 52), tinta: 'verde', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(120, 32), chiave: 'chi.numeroMassa', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(116, 128), a: P(58, 106), tinta: 'rosso', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(120, 132), chiave: 'chi.numeroAtomico', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(286, 36), a: P(286, 148), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(306, 60), testo: 'A = 23', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(306, 84), testo: 'Z = 11', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(300, 96), a: P(414, 96), spessore: 1.6 });
  prims.push({ t: 'testo', p: P(306, 120), testo: '23 − 11 = 12', corpo: 14, peso: 'forte', tinta: 'celeste', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(306, 140), chiave: 'chi.neutroni', testo: '', corpo: 11, tinta: 'celeste', ancora: 'inizio' });
  registra('chi-numero-massa', fig(436, 164, prims, 'chi.numeroMassaDid'));
}

// Gli isotopi del carbonio: stessi protoni, neutroni diversi.
{
  const prims: Prim[] = [];
  const uno = (cx: number, protoni: number, neutroni: number, nome: string) => {
    prims.push(...nucleo(P(cx, 92), protoni, neutroni, 8));
    prims.push({ t: 'testo', p: P(cx, 30), testo: nome, corpo: 15, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 164), testo: `${protoni} p⁺`, corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 184), testo: `${neutroni} n`, corpo: 12, peso: 'forte', tinta: 'celeste', ancora: 'mezzo' });
  };
  uno(96, 6, 6, 'carbonio-12');
  uno(276, 6, 8, 'carbonio-14');
  prims.push({ t: 'linea', da: P(186, 30), a: P(186, 192), tinta: 'tenue', spessore: 1, tratteggio: true });
  registra('chi-isotopi', fig(372, 204, prims, 'chi.isotopiDid'));
}

// ---------------------------------------------------------------------------
// 5. Molecole e formule
// ---------------------------------------------------------------------------

// I tre modelli molecolari che tornano sempre: acqua, anidride carbonica,
// metano. L'angolo dell'acqua è piegato, non diritto: è così davvero.
{
  const prims: Prim[] = [];
  // Acqua: i due idrogeni formano un angolo di circa 105 gradi con l'ossigeno.
  prims.push(...molecola(
    [{ el: 'O', x: 62, y: 76 }, { el: 'H', x: 29, y: 102 }, { el: 'H', x: 95, y: 102 }],
    [[0, 1], [0, 2]],
  ));
  prims.push({ t: 'testo', p: P(62, 142), testo: 'H₂O', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(62, 160), chiave: 'chi.acqua', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  // Anidride carbonica: diritta, con due doppi legami.
  prims.push(...molecola(
    [{ el: 'C', x: 190, y: 88 }, { el: 'O', x: 146, y: 88 }, { el: 'O', x: 234, y: 88 }],
    [[0, 1, 2], [0, 2, 2]],
  ));
  prims.push({ t: 'testo', p: P(190, 142), testo: 'CO₂', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 160), chiave: 'chi.anidride', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  // Metano: un carbonio con quattro idrogeni intorno.
  prims.push(...molecola(
    [{ el: 'C', x: 322, y: 88 }, { el: 'H', x: 322, y: 50 }, { el: 'H', x: 288, y: 108 }, { el: 'H', x: 356, y: 108 }, { el: 'H', x: 322, y: 124 }],
    [[0, 1], [0, 2], [0, 3], [0, 4]],
  ));
  prims.push({ t: 'testo', p: P(322, 142), testo: 'CH₄', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(322, 160), chiave: 'chi.metano', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('chi-molecole', fig(390, 174, prims, 'chi.molecoleDid'));
}

// Come si legge una formula: CH4 vuol dire 1 carbonio e 4 idrogeni.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(76, 68), testo: 'CH₄', corpo: 44, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(44, 112), a: P(52, 84), tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(42, 130), testo: '1 C', corpo: 13, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(112, 112), a: P(102, 84), tinta: 'rosso', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(116, 130), testo: '4 H', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(166, 36), a: P(166, 140), tinta: 'tenue', spessore: 1 });
  prims.push(...molecola(
    [{ el: 'C', x: 256, y: 78 }, { el: 'H', x: 256, y: 42 }, { el: 'H', x: 224, y: 96 }, { el: 'H', x: 288, y: 96 }, { el: 'H', x: 256, y: 114 }],
    [[0, 1], [0, 2], [0, 3], [0, 4]],
    0.85,
  ));
  prims.push({ t: 'testo', p: P(256, 142), testo: '1 + 4 = 5', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('chi-formula-ch4', fig(330, 158, prims, 'chi.formulaDid'));
}

// ---------------------------------------------------------------------------
// 6. La tavola periodica
// ---------------------------------------------------------------------------

// A quale zona appartiene la casella (gruppo; periodo). I semimetalli sono
// quelli veri: boro, silicio, germanio, arsenico, antimonio, tellurio,
// polonio e astato. Non una fascia diagonale disegnata a occhio.
type Zona = 'metallo' | 'nonMetallo' | 'semimetallo';

const SEMIMETALLI = new Set(['13:2', '14:3', '14:4', '15:4', '15:5', '16:5', '16:6', '17:6']);
const NON_METALLI = new Set(['1:1', '14:2', '15:2', '16:2', '17:2', '15:3', '16:3', '17:3', '16:4', '17:4', '17:5']);

export function zonaDi(gruppo: number, periodo: number): Zona {
  const k = `${gruppo}:${periodo}`;
  if (SEMIMETALLI.has(k)) return 'semimetallo';
  if (gruppo === 18 || NON_METALLI.has(k)) return 'nonMetallo';
  return 'metallo';
}

// La forma della tavola: 7 periodi (righe) e 18 gruppi (colonne).
{
  const prims: Prim[] = [];
  const lato = 17;
  const x0 = 34;
  const y0 = 34;
  prims.push(...tavolaPeriodica(x0, y0, lato, () => 'pieno'));
  // I numeri dei gruppi sopra, quelli dei periodi a sinistra.
  for (let g = 1; g <= 18; g++) {
    prims.push({ t: 'testo', p: P(x0 + (g - 1) * (lato + 1.5) + lato / 2, y0 - 6), testo: String(g), corpo: 8, tinta: 'tenue', ancora: 'mezzo' });
  }
  for (let p = 1; p <= 7; p++) {
    prims.push({ t: 'testo', p: P(x0 - 7, y0 + (p - 1) * (lato + 1.5) + lato * 0.72), testo: String(p), corpo: 9, tinta: 'tenue', ancora: 'fine' });
  }
  prims.push({ t: 'testo', p: P(x0 + 150, 20), chiave: 'chi.gruppi', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(4, y0 + 72), chiave: 'chi.periodi', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(x0, 26), a: P(x0 + 300, 26), tinta: 'blu', spessore: 1.4 });
  prims.push({ t: 'freccia', da: P(22, y0), a: P(22, y0 + 122), tinta: 'verde', spessore: 1.4 });
  registra('chi-tavola', fig(370, 182, prims, 'chi.tavolaDid'));
}

// Le tre zone, con la legenda.
{
  const prims: Prim[] = [];
  const lato = 15;
  const x0 = 16;
  const y0 = 18;
  prims.push(...tavolaPeriodica(x0, y0, lato, (g, p) => {
    const z = zonaDi(g, p);
    return z === 'metallo' ? 'pienoOcra' : z === 'nonMetallo' ? 'pienoVerde' : 'pienoViola';
  }));
  const voce = (x: number, riempi: 'pienoOcra' | 'pienoVerde' | 'pienoViola', chiave: string) => {
    prims.push({ t: 'poly', punti: [P(x, 146), P(x + 13, 146), P(x + 13, 159), P(x, 159)], riempi, bordo: 'base', spessore: 1, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 18, 157), chiave, testo: '', corpo: 10, ancora: 'inizio' });
  };
  voce(16, 'pienoOcra', 'chi.metalli');
  voce(116, 'pienoVerde', 'chi.nonMetalli');
  voce(232, 'pienoViola', 'chi.semimetalli');
  registra('chi-tavola-zone', fig(336, 170, prims, 'chi.zoneDid'));
}

// I tre gruppi notevoli: alcalini, alogeni, gas nobili.
{
  const prims: Prim[] = [];
  const lato = 15;
  const x0 = 24;
  const y0 = 30;
  prims.push(...tavolaPeriodica(x0, y0, lato, (g, p) => {
    if (g === 1 && p > 1) return 'pienoRosso';
    if (g === 17) return 'pienoVerde';
    if (g === 18) return 'pieno';
    return undefined;
  }));
  const colonna = (g: number, chiave: string, tinta: 'rosso' | 'verde' | 'blu', su: boolean) => {
    const x = x0 + (g - 1) * (lato + 1.5) + lato / 2;
    prims.push({ t: 'testo', p: P(x, su ? 22 : 142), chiave, testo: '', corpo: 10, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  colonna(1, 'chi.alcalini', 'rosso', true);
  colonna(17, 'chi.alogeni', 'verde', false);
  colonna(18, 'chi.gasNobili', 'blu', true);
  registra('chi-gruppi-notevoli', fig(342, 156, prims, 'chi.gruppiDid'));
}

// Che cosa c'è scritto in una casella.
{
  const prims: Prim[] = [...casella(24, 30, 92, 92, { z: 11, simbolo: 'Na', chiaveNome: 'chi.sodio' }, { riempi: 'pienoOcra', corpoSimbolo: 36 })];
  prims.push({ t: 'freccia', da: P(176, 32), a: P(122, 40), tinta: 'rosso', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(182, 36), chiave: 'chi.numeroAtomico', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(176, 76), a: P(122, 76), tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(182, 80), chiave: 'chi.simbolo', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(176, 118), a: P(122, 114), tinta: 'tenue', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(182, 122), chiave: 'chi.nome', testo: '', corpo: 11, peso: 'forte', tinta: 'tenue', ancora: 'inizio' });
  registra('chi-casella', fig(330, 142, prims, 'chi.casellaDid'));
}

// ---------------------------------------------------------------------------
// 7. I legami chimici
// ---------------------------------------------------------------------------

// Un atomo visto « da fuori »: il simbolo con i suoi elettroni esterni intorno,
// come si disegna sui libri per spiegare i legami.
function gusciEsterni(c: Punto, simbolo: string, quanti: number, op: { r?: number; carica?: string; tinta?: 'rosso' | 'verde' | 'blu' | 'base' } = {}): Prim[] {
  const r = op.r ?? 26;
  const out: Prim[] = [
    { t: 'cerchio', c, r, bordo: 'tenue', spessore: 1.2, tratteggio: true },
    { t: 'testo', p: P(c.x, c.y + 7), testo: simbolo, corpo: 20, peso: 'forte', tinta: op.tinta ?? 'base', ancora: 'mezzo' },
  ];
  for (let i = 0; i < quanti; i++) {
    const ang = (2 * Math.PI * i) / Math.max(quanti, 1) - Math.PI / 2;
    out.push({ t: 'cerchio', c: P(c.x + r * Math.cos(ang), c.y + r * Math.sin(ang)), r: 4.5, riempi: 'arancio', bordo: 'base', spessore: 0.8 });
  }
  if (op.carica) out.push({ t: 'testo', p: P(c.x + r + 6, c.y - r + 2), testo: op.carica, corpo: 15, peso: 'forte', tinta: op.carica.includes('+') ? 'rosso' : 'blu', ancora: 'inizio' });
  return out;
}

// Il legame ionico: il sodio cede il suo unico elettrone esterno al cloro.
{
  const prims: Prim[] = [];
  prims.push(...gusciEsterni(P(54, 66), 'Na', 1));
  prims.push(...gusciEsterni(P(166, 66), 'Cl', 7));
  prims.push({ t: 'freccia', da: P(64, 34), a: P(146, 34), tinta: 'arancio', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(105, 24), chiave: 'chi.cede', testo: '', corpo: 10, peso: 'forte', tinta: 'arancio', ancora: 'mezzo' });
  prims.push(...frecciaReazione(P(202, 66), 48));
  prims.push(...gusciEsterni(P(282, 66), 'Na', 0, { carica: '+' }));
  prims.push(...gusciEsterni(P(372, 66), 'Cl', 8, { carica: '−' }));
  prims.push({ t: 'testo', p: P(282, 122), chiave: 'chi.catione', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(372, 122), chiave: 'chi.anione', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(327, 142), testo: 'NaCl', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  registra('chi-legame-ionico', fig(420, 156, prims, 'chi.ionicoDid'));
}

// Il legame covalente: due atomi uguali mettono in comune una coppia.
{
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c: P(96, 80), r: 32, bordo: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'cerchio', c: P(164, 80), r: 32, bordo: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'testo', p: P(74, 88), testo: 'O', corpo: 22, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(186, 88), testo: 'O', corpo: 22, peso: 'forte', ancora: 'mezzo' });
  // La coppia condivisa sta in mezzo, dove i due gusci si sovrappongono.
  for (const dy of [-7, 7]) {
    prims.push({ t: 'cerchio', c: P(130, 80 + dy), r: 5, riempi: 'arancio', bordo: 'base', spessore: 0.9 });
  }
  prims.push({ t: 'freccia', da: P(130, 136), a: P(130, 96), tinta: 'arancio', spessore: 1.6 });
  prims.push({ t: 'testo', p: P(130, 154), chiave: 'chi.coppiaCondivisa', testo: '', corpo: 11, peso: 'forte', tinta: 'arancio', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(130, 36), testo: 'O₂', corpo: 16, peso: 'forte', ancora: 'mezzo' });
  registra('chi-legame-covalente', fig(260, 170, prims, 'chi.covalenteDid'));
}

// Covalente polare: nell'acqua l'ossigeno tira di più, e la carica si sbilancia.
{
  const prims: Prim[] = [];
  prims.push(...molecola(
    [{ el: 'O', x: 130, y: 72 }, { el: 'H', x: 88, y: 106 }, { el: 'H', x: 172, y: 106 }],
    [[0, 1], [0, 2]],
    1.15,
  ));
  prims.push({ t: 'testo', p: P(130, 36), testo: 'δ−', corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(70, 134), testo: 'δ+', corpo: 14, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(190, 134), testo: 'δ+', corpo: 14, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(104, 94), a: P(118, 84), tinta: 'rosso', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(156, 94), a: P(142, 84), tinta: 'rosso', spessore: 1.6 });
  prims.push({ t: 'testo', p: P(130, 160), chiave: 'chi.ossigenoTira', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('chi-covalente-polare', fig(260, 176, prims, 'chi.polareDid'));
}

// ---------------------------------------------------------------------------
// 8. Le reazioni chimiche
// ---------------------------------------------------------------------------

// La combustione del metano, disegnata con le molecole vere e bilanciata:
// CH4 + 2 O2 -> CO2 + 2 H2O.
{
  const prims: Prim[] = [];
  const s = 0.62;
  prims.push(...molecola(
    [{ el: 'C', x: 40, y: 72 }, { el: 'H', x: 40, y: 48 }, { el: 'H', x: 40, y: 96 }, { el: 'H', x: 19, y: 84 }, { el: 'H', x: 61, y: 84 }],
    [[0, 1], [0, 2], [0, 3], [0, 4]], s,
  ));
  prims.push({ t: 'testo', p: P(82, 78), testo: '+', corpo: 18, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(100, 44), testo: '2', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push(...molecola([{ el: 'O', x: 112, y: 58 }, { el: 'O', x: 138, y: 58 }], [[0, 1, 2]], s));
  prims.push(...molecola([{ el: 'O', x: 112, y: 96 }, { el: 'O', x: 138, y: 96 }], [[0, 1, 2]], s));
  prims.push(...frecciaReazione(P(160, 76), 48));
  prims.push(...molecola([{ el: 'C', x: 242, y: 58 }, { el: 'O', x: 216, y: 58 }, { el: 'O', x: 268, y: 58 }], [[0, 1, 2], [0, 2, 2]], s));
  prims.push({ t: 'testo', p: P(290, 78), testo: '+', corpo: 18, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(306, 44), testo: '2', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push(...molecola([{ el: 'O', x: 332, y: 56 }, { el: 'H', x: 316, y: 70 }, { el: 'H', x: 348, y: 70 }], [[0, 1], [0, 2]], s));
  prims.push(...molecola([{ el: 'O', x: 332, y: 98 }, { el: 'H', x: 316, y: 112 }, { el: 'H', x: 348, y: 112 }], [[0, 1], [0, 2]], s));
  prims.push({ t: 'testo', p: P(92, 140), chiave: 'chi.reagenti', testo: '', corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(290, 140), chiave: 'chi.prodotti', testo: '', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('chi-reagenti-prodotti', fig(380, 154, prims, 'chi.reazioneDid'));
}

// Il bilanciamento: a sinistra e a destra lo stesso numero di atomi.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(96, 48), testo: '2 H₂ + O₂', corpo: 19, peso: 'forte', ancora: 'mezzo' });
  prims.push(...frecciaReazione(P(152, 42), 72));
  prims.push({ t: 'testo', p: P(258, 48), testo: '2 H₂O', corpo: 19, peso: 'forte', ancora: 'mezzo' });
  // Il conto degli atomi, una riga per elemento.
  const riga = (y: number, el: string, sx: number, dx: number, tinta: 'blu' | 'rosso') => {
    prims.push({ t: 'cerchio', c: P(60, y - 4), r: 7, riempi: tinta === 'blu' ? 'chiaro' : 'rosso', bordo: 'base', spessore: 1 });
    prims.push({ t: 'testo', p: P(60, y), testo: el, corpo: 9, peso: 'forte', tinta: tinta === 'blu' ? 'inchiostro' : 'chiaro', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(118, y), testo: String(sx), corpo: 15, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(184, y), testo: '=', corpo: 15, tinta: 'verde', peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(250, y), testo: String(dx), corpo: 15, peso: 'forte', ancora: 'mezzo' });
  };
  prims.push({ t: 'linea', da: P(40, 72), a: P(290, 72), tinta: 'tenue', spessore: 1 });
  riga(100, 'H', 4, 4, 'blu');
  riga(130, 'O', 2, 2, 'rosso');
  prims.push({ t: 'testo', p: P(118, 88), chiave: 'chi.aSinistra', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(250, 88), chiave: 'chi.aDestra', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('chi-bilanciamento', fig(330, 146, prims, 'chi.bilanciamentoDid'));
}

// Il triangolo del fuoco: togline uno e il fuoco si spegne.
{
  const prims: Prim[] = [];
  const A = P(150, 36);
  const B = P(44, 158);
  const C = P(256, 158);
  prims.push({ t: 'poly', punti: [A, B, C], riempi: 'pienoRosso', bordo: 'rosso', spessore: 2.6, chiusa: true });
  prims.push({ t: 'testo', p: P(150, 24), chiave: 'chi.ossigeno', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(44, 176), chiave: 'chi.combustibile', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(256, 176), chiave: 'chi.innesco', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({
    t: 'poly',
    punti: [P(150, 136), P(134, 118), P(139, 102), P(147, 112), P(149, 84), P(163, 106), P(166, 120)],
    riempi: 'arancio', bordo: 'ocra', spessore: 1.2, chiusa: true,
  });
  registra('chi-triangolo-fuoco', fig(300, 190, prims, 'chi.fuocoDid'));
}

// Ossidazione e riduzione: gli elettroni passano da uno all'altro, insieme.
{
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c: P(76, 80), r: 34, riempi: 'pienoOcra', bordo: 'base', spessore: 1.6 });
  prims.push({ t: 'cerchio', c: P(254, 80), r: 34, riempi: 'pienoVerde', bordo: 'base', spessore: 1.6 });
  prims.push({ t: 'testo', p: P(76, 86), chiave: 'chi.chiCede', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(254, 86), chiave: 'chi.chiPrende', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(114, 62), a: P(216, 62), tinta: 'arancio', spessore: 2 });
  prims.push({ t: 'cerchio', c: P(165, 62), r: 6, riempi: 'arancio', bordo: 'base', spessore: 0.9 });
  prims.push({ t: 'testo', p: P(165, 44), testo: 'e⁻', corpo: 13, peso: 'forte', tinta: 'arancio', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(76, 138), chiave: 'chi.ossidazione', testo: '', corpo: 12, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(254, 138), chiave: 'chi.riduzione', testo: '', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(165, 162), chiave: 'chi.sempreInsieme', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('chi-redox', fig(330, 178, prims, 'chi.redoxDid'));
}

// ---------------------------------------------------------------------------
// 9. Soluzioni, acidi e basi
// ---------------------------------------------------------------------------

// Omogeneo contro eterogeneo.
{
  const prims: Prim[] = [];
  const lato = 110;
  prims.push({ t: 'testo', p: P(74, 24), chiave: 'chi.omogeneo', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(244, 24), chiave: 'chi.eterogeneo', testo: '', corpo: 12, peso: 'forte', ancora: 'mezzo' });
  // Omogeneo: un solo aspetto, e il soluto sparso in modo uniforme in tutto il
  // recipiente. Se si depositasse sul fondo non sarebbe più omogeneo.
  prims.push({ t: 'poly', punti: [P(19, 34), P(19 + lato, 34), P(19 + lato, 34 + lato), P(19, 34 + lato)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      prims.push({ t: 'cerchio', c: P(38 + j * 36 + (i % 2) * 18, 52 + i * 26), r: 5.5, riempi: 'ocra', bordo: 'base', spessore: 0.8 });
    }
  }
  // Eterogeneo: due strati separati, si vedono a occhio.
  prims.push({ t: 'poly', punti: [P(189, 34), P(299, 34), P(299, 86), P(189, 86)], riempi: 'pienoOcra', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(189, 86), P(299, 86), P(299, 144), P(189, 144)], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'linea', da: P(189, 86), a: P(299, 86), spessore: 2.4 });
  prims.push({ t: 'testo', p: P(244, 64), chiave: 'chi.olio', testo: '', corpo: 10, tinta: 'ocra', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(244, 120), chiave: 'chi.aceto', testo: '', corpo: 10, tinta: 'blu', ancora: 'mezzo' });
  registra('chi-miscugli', fig(320, 160, prims, 'chi.miscugliDid'));
}

// Soluto, solvente, soluzione.
{
  const prims: Prim[] = [];
  const bicchiere = (x: number, chiave: string) => {
    prims.push({ t: 'poly', punti: [P(x, 40), P(x + 72, 40), P(x + 64, 124), P(x + 8, 124)], bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 36, 144), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  };
  bicchiere(20, 'chi.solvente');
  prims.push({ t: 'poly', punti: [P(24, 66), P(88, 66), P(84, 124), P(28, 124)], riempi: 'pieno', bordo: 'base', spessore: 0, chiusa: true });
  prims.push({ t: 'testo', p: P(118, 86), testo: '+', corpo: 20, peso: 'forte', ancora: 'mezzo' });
  for (let i = 0; i < 6; i++) {
    prims.push({ t: 'cerchio', c: P(144 + (i % 3) * 13, 72 + Math.floor(i / 3) * 13), r: 5.5, riempi: 'ocra', bordo: 'base', spessore: 0.8 });
  }
  prims.push({ t: 'testo', p: P(157, 144), chiave: 'chi.soluto', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push(...frecciaReazione(P(190, 86), 42));
  bicchiere(242, 'chi.soluzione');
  prims.push({ t: 'poly', punti: [P(246, 66), P(310, 66), P(306, 124), P(250, 124)], riempi: 'pieno', bordo: 'base', spessore: 0, chiusa: true });
  for (const [a, b] of [[262, 80], [288, 74], [274, 100], [296, 104], [256, 112]] as [number, number][]) {
    prims.push({ t: 'cerchio', c: P(a, b), r: 4.5, riempi: 'ocra', bordo: 'base', spessore: 0.7 });
  }
  registra('chi-soluto-solvente', fig(340, 160, prims, 'chi.soluzioneDid'));
}

// Soluzione satura: oltre il limite, il soluto in più resta sul fondo.
{
  const prims: Prim[] = [];
  const bicchiere = (x: number, chiave: string) => {
    prims.push({ t: 'poly', punti: [P(x, 40), P(x + 80, 40), P(x + 72, 136), P(x + 8, 136)], bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'poly', punti: [P(x + 4, 62), P(x + 76, 62), P(x + 70, 136), P(x + 10, 136)], riempi: 'pieno', bordo: 'base', spessore: 0, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 40, 156), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  };
  bicchiere(26, 'chi.nonSatura');
  for (const [a, b] of [[48, 80], [78, 74], [62, 100], [88, 106], [44, 118]] as [number, number][]) {
    prims.push({ t: 'cerchio', c: P(a, b), r: 5, riempi: 'ocra', bordo: 'base', spessore: 0.8 });
  }
  bicchiere(214, 'chi.satura');
  for (const [a, b] of [[236, 78], [266, 72], [250, 96], [276, 102], [232, 110], [262, 116], [246, 86]] as [number, number][]) {
    prims.push({ t: 'cerchio', c: P(a, b), r: 5, riempi: 'ocra', bordo: 'base', spessore: 0.8 });
  }
  // Il soluto in eccesso, depositato sul fondo: è il segno che si è al limite.
  for (let i = 0; i < 7; i++) {
    prims.push({ t: 'cerchio', c: P(230 + i * 8.5, 130), r: 5, riempi: 'ocra', bordo: 'base', spessore: 0.8 });
  }
  prims.push({ t: 'freccia', da: P(330, 112), a: P(296, 128), tinta: 'rosso', spessore: 1.4 });
  prims.push({ t: 'testo', p: P(334, 108), chiave: 'chi.inEccesso', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  registra('chi-solubilita', fig(350, 172, prims, 'chi.saturaDid'));
}

// La scala del pH, dal rosso al viola, con le sostanze della lezione.
{
  const prims: Prim[] = [];
  const x0 = 20;
  const lato = 22;
  const y = 54;
  const TINTE_PH: ('rosso' | 'arancio' | 'giallo' | 'verde' | 'celeste' | 'blu' | 'viola')[] =
    ['rosso', 'rosso', 'arancio', 'arancio', 'giallo', 'giallo', 'verde', 'verde', 'celeste', 'celeste', 'blu', 'blu', 'viola', 'viola', 'viola'];
  for (let n = 0; n <= 14; n++) {
    const x = x0 + n * lato;
    prims.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + 30), P(x, y + 30)], riempi: TINTE_PH[n], bordo: 'base', spessore: 0.6, chiusa: true });
    prims.push({ t: 'testo', p: P(x + lato / 2, y + 46), testo: String(n), corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  }
  const segna = (ph: number, chiave: string) => {
    const x = x0 + ph * lato + lato / 2;
    prims.push({ t: 'freccia', da: P(x, 34), a: P(x, y - 3), tinta: 'base', spessore: 1.2 });
    prims.push({ t: 'testo', p: P(x, 28), chiave, testo: '', corpo: 9, ancora: 'mezzo' });
  };
  segna(2, 'chi.limone');
  segna(7, 'chi.acquaPura');
  segna(12, 'chi.candeggina');
  prims.push({ t: 'testo', p: P(x0 + 34, y + 68), chiave: 'chi.acido', testo: '', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(x0 + 7 * lato + lato / 2, y + 68), chiave: 'chi.neutro', testo: '', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(x0 + 12 * lato, y + 68), chiave: 'chi.basico', testo: '', corpo: 12, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  registra('chi-ph', fig(372, 138, prims, 'chi.phDid'));
}

// La neutralizzazione: acido più base danno sale e acqua.
{
  const prims: Prim[] = [];
  const boccia = (x: number, riempi: 'pienoRosso' | 'pienoViola' | 'pieno', chiave: string, ph: string, tinta: 'rosso' | 'viola' | 'verde') => {
    prims.push({ t: 'poly', punti: [P(x, 42), P(x + 62, 42), P(x + 56, 112), P(x + 6, 112)], riempi, bordo: 'base', spessore: 1.8, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 31, 82), testo: ph, corpo: 13, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 31, 132), chiave, testo: '', corpo: 11, peso: 'forte', tinta, ancora: 'mezzo' });
  };
  boccia(20, 'pienoRosso', 'chi.acido', 'pH 2', 'rosso');
  prims.push({ t: 'testo', p: P(104, 82), testo: '+', corpo: 20, peso: 'forte', ancora: 'mezzo' });
  boccia(124, 'pienoViola', 'chi.base', 'pH 12', 'viola');
  prims.push(...frecciaReazione(P(202, 78), 46));
  boccia(258, 'pieno', 'chi.saleAcqua', 'pH 7', 'verde');
  registra('chi-neutralizzazione', fig(350, 148, prims, 'chi.neutraDid'));
}

// ---------------------------------------------------------------------------
// 10. Le figure degli esercizi
// ---------------------------------------------------------------------------
//
// In chimica molte domande sono di memoria, e una figura darebbe via la
// risposta. Qui ci sono solo quelle che aiutano davvero: mostrano i dati della
// domanda e lasciano l'incognita in rosso con un « ? », come in geometria.

// Z e A dati, i neutroni da trovare.
function esNeutroni(nome: string, simbolo: string, z: number, a: number): Prim[] {
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(104, 86), testo: simbolo, corpo: 40, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(70, 60), testo: String(a), corpo: 18, peso: 'forte', tinta: 'verde', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(70, 94), testo: String(z), corpo: 18, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  prims.push({ t: 'linea', da: P(160, 32), a: P(160, 136), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 56), testo: `A = ${a}`, corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(180, 80), testo: `Z = ${z}`, corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'linea', da: P(180, 92), a: P(286, 92), spessore: 1.4 });
  prims.push({ t: 'testo', p: P(180, 116), testo: '?', corpo: 20, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(206, 116), chiave: 'chi.neutroni', testo: '', corpo: 11, tinta: 'celeste', ancora: 'inizio' });
  registra(nome, fig(320, 150, prims));
  return prims;
}

esNeutroni('es-chi-neutroni-16', 'O', 8, 16);

// Il nucleo del carbonio-14: i protoni si vedono, i neutroni si cercano.
{
  const prims: Prim[] = [...nucleo(P(92, 88), 6, 0, 8)];
  prims.push({ t: 'testo', p: P(92, 30), testo: 'carbonio-14', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(92, 150), testo: '6 p⁺', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(176, 40), a: P(176, 156), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(200, 72), testo: 'A = 14', corpo: 14, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(200, 100), testo: 'Z = 6', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(200, 134), testo: '? n', corpo: 18, peso: 'forte', tinta: 'celeste', ancora: 'inizio' });
  registra('es-chi-c14', fig(310, 170, prims));
}

// Contare gli atomi di una molecola.
function esConta(nome: string, atomi: { el: string; x: number; y: number }[], legami: ([number, number] | [number, number, number])[], formula: string): void {
  const prims: Prim[] = [...molecola(atomi, legami, 0.95)];
  prims.push({ t: 'testo', p: P(130, 160), testo: formula, corpo: 20, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(224, 160), testo: '?', corpo: 24, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra(nome, fig(260, 176, prims));
}

esConta('es-chi-h2o-conta', [{ el: 'O', x: 130, y: 76 }, { el: 'H', x: 92, y: 108 }, { el: 'H', x: 168, y: 108 }], [[0, 1], [0, 2]], 'H₂O');
esConta('es-chi-co2-conta', [{ el: 'C', x: 130, y: 88 }, { el: 'O', x: 82, y: 88 }, { el: 'O', x: 178, y: 88 }], [[0, 1, 2], [0, 2, 2]], 'CO₂');

// La concentrazione percentuale: il soluto, il solvente e la soluzione, con la
// massa totale che è la somma. L'incognita è la percentuale.
function esConcentrazione(nome: string, soluto: number, solvente: number): void {
  const prims: Prim[] = [];
  const colonna = (x: number, grammi: string, chiave: string, tinta: 'ocra' | 'blu' | 'verde') => {
    prims.push({ t: 'poly', punti: [P(x, 44), P(x + 64, 44), P(x + 58, 112), P(x + 6, 112)], riempi: tinta === 'ocra' ? 'pienoOcra' : 'pieno', bordo: 'base', spessore: 1.8, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 32, 84), testo: grammi, corpo: 14, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 32, 132), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  };
  colonna(20, `${soluto} g`, 'chi.soluto', 'ocra');
  prims.push({ t: 'testo', p: P(104, 84), testo: '+', corpo: 20, peso: 'forte', ancora: 'mezzo' });
  colonna(124, `${solvente} g`, 'chi.solvente', 'blu');
  prims.push(...frecciaReazione(P(208, 80), 42));
  colonna(262, `${soluto + solvente} g`, 'chi.soluzione', 'verde');
  prims.push({ t: 'testo', p: P(294, 156), testo: '? %', corpo: 16, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra(nome, fig(350, 170, prims));
}

esConcentrazione('es-chi-conc-10-90', 10, 90);
esConcentrazione('es-chi-conc-20-180', 20, 180);

// Perché la segatura brucia più in fretta di un tronco: la superficie di
// contatto. Stessa legna, tanti più punti dove il fuoco può attaccare.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(24, 50), P(124, 50), P(124, 110), P(24, 110)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 2, chiusa: true });
  prims.push({ t: 'testo', p: P(74, 132), chiave: 'chi.tronco', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 9; j++) {
      prims.push({ t: 'cerchio', c: P(200 + j * 11, 54 + i * 11), r: 4, riempi: 'pienoOcra', bordo: 'ocra', spessore: 0.9 });
    }
  }
  prims.push({ t: 'testo', p: P(244, 132), chiave: 'chi.segatura', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(160, 86), testo: '?', corpo: 24, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('es-chi-superficie', fig(320, 148, prims));
}

// ---------------------------------------------------------------------------
// Che cosa rende una reazione più rapida
// ---------------------------------------------------------------------------

// I quattro fattori della lezione, uno per riquadro, ciascuno con il suo
// confronto fra lento e veloce e con gli esempi del testo: il frigorifero, il
// tronco e la segatura, il soffio sulla brace, la strada più bassa del
// catalizzatore. Questa figura è nata dopo la regola del centro: il punto di
// ogni scritta è il suo CENTRO, come nelle figure di matematica.
export const VELOCITA = {
  // Le stesse sei particelle nei due riquadri, con la stessa direzione: cambia
  // solo quanto corrono (posizione nel riquadro e angolo della freccia).
  particelle: [[18, 18, 40], [50, 12, 150], [66, 34, 250], [32, 42, 330], [14, 64, 0], [54, 62, 200]] as [number, number, number][],
  freccia: { freddo: 9, caldo: 15 },
  // Il tronco tagliato in 4 parti per spigolo.
  taglio: 4,
  // Le molecole di ossigeno nello stesso spazio, prima e dopo il soffio.
  ossigenoPoco: [[20, 16], [56, 22], [36, 44]] as [number, number][],
  ossigenoTanto: [[14, 12], [40, 10], [64, 16], [24, 28], [50, 26], [66, 36], [12, 44], [36, 44], [58, 50]] as [number, number][],
  // Il cammino dell'energia: stessa partenza, stesso arrivo, cima più bassa
  // con il catalizzatore.
  energia: { x0: 230, x1: 340, partenza: 262, arrivo: 274, cimaSenza: 204, cimaCon: 236 },
};
{
  const V = VELOCITA;
  const prims: Prim[] = [];
  const S = (x: number, y: number, chiave: string, corpo: number, tinta?: Tinta, ancora: 'inizio' | 'mezzo' | 'fine' = 'mezzo', peso: 'forte' | 'normale' = 'forte'): Prim =>
    ({ t: 'testo', p: P(x, y), testo: '', chiave, corpo, peso, tinta, ancora });
  prims.push({ t: 'linea', da: P(190, 6), a: P(190, 350), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'linea', da: P(6, 172), a: P(374, 172), tinta: 'tenue', spessore: 1 });

  // Temperatura: le stesse particelle, a freddo e a caldo.
  prims.push(S(95, 14, 'chi.velTemperatura', 10));
  // Le frecce delle particelle hanno la stessa forma delle frecce del motore
  // (la linea si ferma 5 prima della punta, la punta è lunga 7 e larga
  // 2 × 2,66), ma con le coordinate al decimo: con tutte le cifre, le dodici
  // frecce in obliquo pesavano più di mille caratteri nel disegno per la carta.
  const decimo = (v: number) => Math.round(v * 10) / 10;
  const frecciaLeggera = (da: Punto, a: Punto, tinta: Tinta) => {
    const l = Math.hypot(a.x - da.x, a.y - da.y);
    const d = { x: (a.x - da.x) / l, y: (a.y - da.y) / l };
    const base = { x: a.x - 7 * d.x, y: a.y - 7 * d.y };
    const fianco = (s: number) => P(decimo(base.x - s * 2.66 * d.y), decimo(base.y + s * 2.66 * d.x));
    prims.push({ t: 'linea', da, a: P(decimo(a.x - 5 * d.x), decimo(a.y - 5 * d.y)), tinta, spessore: 1.2 });
    prims.push({ t: 'poly', punti: [a, fianco(1), fianco(-1)], riempi: tinta });
  };
  const scatola = (x0: number, caldo: boolean) => {
    const tinta = caldo ? 'rosso' : 'blu';
    prims.push({ t: 'poly', punti: [P(x0, 28), P(x0 + 80, 28), P(x0 + 80, 108), P(x0, 108)], riempi: caldo ? 'pienoRosso' : 'pieno', bordo: tinta, spessore: 1.4, chiusa: true });
    const lungo = caldo ? V.freccia.caldo : V.freccia.freddo;
    for (const [px, py, g] of V.particelle) {
      const c = P(x0 + px, 28 + py);
      const u = { x: Math.cos((g * Math.PI) / 180), y: Math.sin((g * Math.PI) / 180) };
      prims.push({ t: 'cerchio', c, r: 5, riempi: tinta, bordo: tinta, spessore: 1 });
      frecciaLeggera(P(decimo(c.x + 6 * u.x), decimo(c.y + 6 * u.y)), P(decimo(c.x + (6 + lungo) * u.x), decimo(c.y + (6 + lungo) * u.y)), tinta);
    }
  };
  scatola(12, false);
  scatola(100, true);
  prims.push(S(52, 120, 'chi.velFreddo', 9, 'blu'));
  prims.push(S(140, 120, 'chi.velCaldo', 9, 'rosso'));
  prims.push(S(95, 140, 'chi.velFrigo1', 8, 'tenue', 'mezzo', 'normale'));
  prims.push(S(95, 154, 'chi.velFrigo2', 8, 'tenue', 'mezzo', 'normale'));

  // Superficie: la stessa legna, intera e tagliata. Il bordo arancione è la
  // superficie, dove la reazione può cominciare.
  prims.push(S(285, 14, 'chi.velSuperficie', 10));
  const lato = 44;
  prims.push({ t: 'poly', punti: [P(212, 36), P(212 + lato, 36), P(212 + lato, 36 + lato), P(212, 36 + lato)], riempi: 'pienoOcra', bordo: 'arancio', spessore: 2, chiusa: true });
  // I pezzetti, staccati di 3 l'uno dall'altro, sono un solo tracciato: sedici
  // poligoni separati pesavano più di duemila caratteri nel disegno per la carta.
  const n = V.taglio;
  const piccolo = lato / n;
  const pezzetti: string[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = 296 + j * (piccolo + 3);
      const y = 33 + i * (piccolo + 3);
      pezzetti.push(`M ${x} ${y} H ${x + piccolo} V ${y + piccolo} H ${x} Z`);
    }
  }
  prims.push({ t: 'path', d: pezzetti.join(' '), riempi: 'pienoOcra', bordo: 'arancio', spessore: 1.4 });
  prims.push({ t: 'freccia', da: P(262, 58), a: P(288, 58), tinta: 'base', spessore: 1.4 });
  prims.push(S(234, 102, 'chi.velTronco', 9, 'ocra'));
  prims.push(S(330, 102, 'chi.velSegatura', 9, 'ocra'));
  if (superficieTagliata(lato, n).volte !== n) throw new Error('la superficie del tronco tagliato non torna');
  prims.push(S(285, 124, 'chi.velStessaLegna', 9));
  prims.push(S(285, 142, 'chi.velPiuPunti', 8, 'tenue', 'mezzo', 'normale'));

  // Concentrazione: la brace con poco ossigeno e, dopo il soffio, con tanto,
  // nello stesso spazio.
  prims.push(S(95, 186, 'chi.velConcentrazione', 10));
  const brace = (x0: number, molecole: [number, number][]) => {
    prims.push({ t: 'poly', punti: [P(x0, 200), P(x0 + 80, 200), P(x0 + 80, 280), P(x0, 280)], riempi: 'pieno', bordo: 'blu', spessore: 1.2, chiusa: true });
    prims.push({ t: 'ellisse', c: P(x0 + 40, 266), rx: 20, ry: 7, riempi: 'arancio', bordo: 'rosso', spessore: 1.4 });
    for (const [mx, my] of molecole) {
      for (const d of [-3.5, 3.5]) prims.push({ t: 'cerchio', c: P(x0 + mx + d, 200 + my), r: 3.5, riempi: 'rosso', bordo: 'rosso', spessore: 0.8 });
    }
  };
  brace(12, V.ossigenoPoco);
  brace(100, V.ossigenoTanto);
  prims.push(S(52, 292, 'chi.velPocoOssigeno', 9));
  prims.push(S(140, 292, 'chi.velPiuOssigeno', 9, 'rosso'));
  prims.push(S(95, 312, 'chi.velPiuUrti', 9));
  prims.push(S(95, 328, 'chi.velSoffio', 8, 'tenue', 'mezzo', 'normale'));

  // Catalizzatori: due strade dalla stessa partenza allo stesso arrivo; con il
  // catalizzatore la salita è più bassa. La cima di una curva di Bézier
  // quadratica sta a metà fra gli estremi e il punto di controllo, perciò il
  // controllo si ricava dalla cima voluta.
  prims.push(S(285, 186, 'chi.velCatalizzatori', 10));
  const E = V.energia;
  const controllo = (cima: number) => 2 * cima - (E.partenza + E.arrivo) / 2;
  const cx = (E.x0 + E.x1) / 2;
  prims.push({ t: 'linea', da: P(204, E.partenza), a: P(E.x0, E.partenza), spessore: 2 });
  prims.push({ t: 'linea', da: P(E.x1, E.arrivo), a: P(368, E.arrivo), spessore: 2 });
  prims.push({ t: 'path', d: `M ${E.x0} ${E.partenza} Q ${cx} ${controllo(E.cimaSenza)} ${E.x1} ${E.arrivo}`, bordo: 'grigio', spessore: 2, tratteggio: true });
  prims.push({ t: 'path', d: `M ${E.x0} ${E.partenza} Q ${cx} ${controllo(E.cimaCon)} ${E.x1} ${E.arrivo}`, bordo: 'verde', spessore: 2.4 });
  // Una chiave sua: la lezione tedesca dice « Ausgangsstoff », mentre la chiave
  // comune delle altre figure di chimica dice « Edukte ». Allineata a sinistra,
  // perché la parola tedesca, più lunga, non tocchi la riga di separazione.
  prims.push(S(200, 274, 'chi.velReagenti', 8, 'base', 'inizio', 'normale'));
  prims.push(S(354, 286, 'chi.prodotti', 8, 'base', 'mezzo', 'normale'));
  prims.push({ t: 'linea', da: P(204, 300), a: P(222, 300), tinta: 'grigio', spessore: 2, tratteggio: true });
  prims.push(S(228, 300, 'chi.velSenza', 8, 'grigio', 'inizio'));
  prims.push({ t: 'linea', da: P(204, 314), a: P(222, 314), tinta: 'verde', spessore: 2.4 });
  prims.push(S(228, 314, 'chi.velCon', 8, 'verde', 'inizio'));
  prims.push(S(285, 330, 'chi.velStessoRisultato', 8));
  prims.push(S(285, 346, 'chi.velEnzimi', 8, 'tenue', 'mezzo', 'normale'));
  registra('chi-velocita', fig(380, 356, prims, 'chi.velocitaDid'));
}
