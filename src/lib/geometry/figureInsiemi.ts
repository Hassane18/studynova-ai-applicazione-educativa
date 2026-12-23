// Le figure del capitolo « Insiemi e logica » (liceo, primo anno): diagrammi
// di Eulero-Venn, le quattro operazioni, un problema con i conteggi, una
// tavola di verità, l'implicazione come inclusione e lo schema di una
// dimostrazione.
//
// Gli elementi e i numeri vengono da insiemi.ts: un elemento scritto nella
// regione sbagliata, o una casella della tavola che dice il contrario del
// connettivo, non è nemmeno esprimibile. I test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { contaEntrambi, contaRegioni, e, insieme, non, o, regioniVenn, RIGHE, type Insieme } from './insiemi';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}

// L'insieme universo: un rettangolo con la sua « U ».
function universo(x0: number, y0: number, x1: number, y1: number): Prim[] {
  return [
    { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], bordo: 'base', spessore: 1.6, chiusa: true },
    scritta(x0 + 12, y0 + 13, 'U', { corpo: 13 }),
  ];
}

// Un arco di circonferenza come elenco di punti, dall'angolo a0 all'angolo a1
// (radianti, nel verso di SVG: y verso il basso).
function arco(c: Punto, r: number, a0: number, a1: number, passi: number): Punto[] {
  const out: Punto[] = [];
  for (let i = 0; i <= passi; i++) {
    const a = a0 + ((a1 - a0) * i) / passi;
    out.push(P(d1(c.x + r * Math.cos(a)), d1(c.y + r * Math.sin(a))));
  }
  return out;
}

// Due cerchi uguali affiancati (A a sinistra, B a destra) e le loro regioni
// come poligoni: la lente A ∩ B e la luna A \ B. θ è l'angolo, visto dal
// centro di A, dei due punti in cui le circonferenze si tagliano.
export type DueCerchi = { a: Punto; b: Punto; r: number };
function regioni(c: DueCerchi): { lente: Punto[]; soloA: Punto[] } {
  const dist = c.b.x - c.a.x;
  if (c.a.y !== c.b.y || dist <= 0 || dist >= 2 * c.r) throw new Error('i cerchi devono sovrapporsi in orizzontale');
  const th = Math.acos(dist / 2 / c.r);
  const lente = [...arco(c.a, c.r, -th, th, 24), ...arco(c.b, c.r, Math.PI - th, Math.PI + th, 24)];
  const soloA = [...arco(c.a, c.r, th, 2 * Math.PI - th, 60), ...arco(c.b, c.r, Math.PI + th, Math.PI - th, 24)];
  return { lente, soloA };
}

// Gli elementi di un insieme, scritti nei punti dati (uno per elemento).
function elementi(es: Insieme, posti: Punto[], tinta?: Tinta): Prim[] {
  if (es.length !== posti.length) throw new Error(`servono ${es.length} posti, ce ne sono ${posti.length}`);
  return es.map((x, i) => scritta(posti[i].x, posti[i].y, String(x), { corpo: 15, tinta }));
}

// ---------------------------------------------------------------------------
// I dati delle lezioni, scritti una volta sola
// ---------------------------------------------------------------------------

export const U9 = insieme(1, 2, 3, 4, 5, 6, 7, 8, 9);
export const PARI = insieme(2, 4, 6, 8);
export const SOTTO = { A: insieme(1, 2, 3, 4, 5, 6), B: insieme(2, 4, 6), U: insieme(1, 2, 3, 4, 5, 6, 7, 8) };
// La classe: 25 allievi, 15 giocano a calcio, 12 suonano, 7 fanno tutte e due le cose.
export const CLASSE = { n: 25, calcio: 15, musica: 12, entrambi: 7 };
// L'esercizio: U = {1; …; 9}, A = {1; 2; 3; 5; 8}, B = {2; 4; 6; 8}.
export const ESERCIZIO = { U: U9, A: insieme(1, 2, 3, 5, 8), B: insieme(2, 4, 6, 8) };
// Il problema dell'esercizio: 30 allievi, 18 a tennis, 14 a nuoto, 4 a nessuno dei due.
export const SPORT = { n: 30, tennis: 18, nuoto: 14, fuori: 4 };

// ---------------------------------------------------------------------------
// 134. Insiemi ed elementi
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [...universo(20, 30, 300, 210)];
  prims.push({ t: 'ellisse', c: P(150, 125), rx: 85, ry: 62, riempi: 'pieno', bordo: 'blu', spessore: 2 });
  prims.push(scritta(150, 48, 'A', { corpo: 15, tinta: 'blu' }));
  prims.push(...elementi(PARI, [P(118, 105), P(182, 105), P(118, 147), P(182, 147)]));
  const fuori = U9.filter((x) => !PARI.includes(x));
  prims.push(...elementi(fuori, [P(42, 95), P(42, 165), P(268, 75), P(268, 127), P(268, 180)], 'tenue'));
  prims.push(scritta(328, 95, '2 ∈ A', { corpo: 16, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(328, 135, '3 ∉ A', { corpo: 16, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(328, 175, '|A| = 4', { corpo: 16, tinta: 'blu', ancora: 'inizio' }));
  registra('mat-ins-insiemi', fig(440, 230, prims, 'mat.ins.insiemiDid'));
}

// ---------------------------------------------------------------------------
// 135. Sottoinsiemi e inclusione
// ---------------------------------------------------------------------------

{
  const { A, B, U } = SOTTO;
  const prims: Prim[] = [...universo(20, 30, 310, 214)];
  prims.push({ t: 'ellisse', c: P(160, 124), rx: 118, ry: 80, riempi: 'pieno', bordo: 'blu', spessore: 2 });
  prims.push({ t: 'ellisse', c: P(195, 130), rx: 52, ry: 46, riempi: 'pienoVerde', bordo: 'verde', spessore: 2 });
  prims.push(scritta(160, 58, 'A', { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(195, 98, 'B', { corpo: 14, tinta: 'verde' }));
  prims.push(...elementi(B, [P(177, 124), P(213, 124), P(195, 156)]));
  prims.push(...elementi(A.filter((x) => !B.includes(x)), [P(88, 98), P(70, 132), P(98, 164)]));
  prims.push(...elementi(U.filter((x) => !A.includes(x)), [P(290, 62), P(290, 186)], 'tenue'));
  prims.push(scritta(332, 100, 'B ⊂ A', { corpo: 16, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(332, 145, 'A ⊄ B', { corpo: 16, tinta: 'rosso', ancora: 'inizio' }));
  registra('mat-ins-sottoinsiemi', fig(440, 230, prims, 'mat.ins.sottoinsiemiDid'));
}

// ---------------------------------------------------------------------------
// 136. Le quattro operazioni
// ---------------------------------------------------------------------------

// Un pannello: l'universo, i due cerchi e la regione dell'operazione in ocra.
export const OPERAZIONI: { simbolo: string; chiave: string; tipo: 'unione' | 'intersezione' | 'differenza' | 'complementare' }[] = [
  { simbolo: 'A ∪ B', chiave: 'mat.ins.unione', tipo: 'unione' },
  { simbolo: 'A ∩ B', chiave: 'mat.ins.intersezione', tipo: 'intersezione' },
  { simbolo: 'A \\ B', chiave: 'mat.ins.differenza', tipo: 'differenza' },
  { simbolo: 'Ā', chiave: 'mat.ins.complementare', tipo: 'complementare' },
];
export function cerchiPannello(x: number, y: number): DueCerchi {
  return { a: P(x + 98, y + 64), b: P(x + 146, y + 64), r: 38 };
}
{
  const prims: Prim[] = [];
  OPERAZIONI.forEach((op, i) => {
    const x = (i % 2) * 240;
    const y = Math.floor(i / 2) * 160;
    const c = cerchiPannello(x, y);
    const x0 = x + 16;
    const x1 = x + 224;
    const y0 = y + 12;
    const y1 = y + 116;
    const { lente, soloA } = regioni(c);
    // Prima i riempimenti, poi i contorni sopra.
    if (op.tipo === 'complementare') {
      prims.push({ t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], riempi: 'pienoOcra', chiusa: true });
      prims.push({ t: 'cerchio', c: c.a, r: c.r, riempi: 'sfondo' });
    } else if (op.tipo === 'unione') {
      prims.push({ t: 'cerchio', c: c.a, r: c.r, riempi: 'pienoOcra' });
      prims.push({ t: 'cerchio', c: c.b, r: c.r, riempi: 'pienoOcra' });
    } else {
      prims.push({ t: 'poly', punti: op.tipo === 'intersezione' ? lente : soloA, riempi: 'pienoOcra', chiusa: true });
    }
    prims.push({ t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push({ t: 'cerchio', c: c.a, r: c.r, bordo: 'blu', spessore: 2 });
    prims.push({ t: 'cerchio', c: c.b, r: c.r, bordo: 'verde', spessore: 2 });
    prims.push(scritta(x + 42, y + 40, 'A', { corpo: 14, tinta: 'blu' }));
    prims.push(scritta(x + 202, y + 40, 'B', { corpo: 14, tinta: 'verde' }));
    prims.push(scritta(x + 120, y + 132, op.simbolo, { corpo: 15 }));
    prims.push(scritta(x + 120, y + 150, '', { chiave: op.chiave, corpo: 11, peso: 'normale' }));
  });
  registra('mat-ins-operazioni', fig(480, 320, prims, 'mat.ins.operazioniDid'));
}

// ---------------------------------------------------------------------------
// 137. Problemi con i diagrammi di Venn
// ---------------------------------------------------------------------------

{
  const { n, calcio, musica, entrambi } = CLASSE;
  const r = contaRegioni(n, calcio, musica, entrambi);
  const c: DueCerchi = { a: P(150, 135), b: P(248, 135), r: 76 };
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: regioni(c).lente, riempi: 'pienoOcra', chiusa: true });
  prims.push(...universo(20, 36, 400, 228));
  prims.push({ t: 'cerchio', c: c.a, r: c.r, bordo: 'blu', spessore: 2 });
  prims.push({ t: 'cerchio', c: c.b, r: c.r, bordo: 'verde', spessore: 2 });
  prims.push(scritta(100, 22, '', { chiave: 'mat.ins.calcioTot', corpo: 13, tinta: 'blu' }));
  prims.push(scritta(300, 22, '', { chiave: 'mat.ins.musicaTot', corpo: 13, tinta: 'verde' }));
  prims.push(scritta(392, 60, '', { chiave: 'mat.ins.classeTot', corpo: 12, ancora: 'fine' }));
  prims.push(scritta(112, 135, String(r.soloA), { corpo: 18, tinta: 'blu' }));
  prims.push(scritta(199, 135, String(r.entrambi), { corpo: 18 }));
  prims.push(scritta(287, 135, String(r.soloB), { corpo: 18, tinta: 'verde' }));
  prims.push(scritta(370, 205, String(r.fuori), { corpo: 18, tinta: 'tenue' }));
  prims.push(scritta(210, 252, `|A ∪ B| = ${calcio} + ${musica} − ${entrambi} = ${calcio + musica - entrambi}`, { corpo: 13, tinta: 'rosso' }));
  registra('mat-ins-problemi', fig(420, 268, prims, 'mat.ins.problemiDid'));
}

// ---------------------------------------------------------------------------
// 138. Proposizioni e connettivi: la tavola di verità
// ---------------------------------------------------------------------------

export const COLONNE: { simbolo: string; chiave?: string; valore: (p: boolean, q: boolean) => boolean }[] = [
  { simbolo: 'p', valore: (p) => p },
  { simbolo: 'q', valore: (_p, q) => q },
  { simbolo: '¬p', chiave: 'mat.ins.nonP', valore: (p) => non(p) },
  { simbolo: 'p ∧ q', chiave: 'mat.ins.pEq', valore: (p, q) => e(p, q) },
  { simbolo: 'p ∨ q', chiave: 'mat.ins.pOq', valore: (p, q) => o(p, q) },
];
export const X_COLONNE = [44, 110, 200, 300, 400];
export const Y_RIGHE = [82, 122, 162, 202];
{
  const prims: Prim[] = [];
  // Le righe sottili fra una riga e l'altra, la riga forte sotto l'intestazione
  // e quella che separa i dati (p, q) dai risultati.
  prims.push({ t: 'linea', da: P(12, 58), a: P(448, 58), tinta: 'base', spessore: 1.6 });
  for (const y of [102, 142, 182]) prims.push({ t: 'linea', da: P(12, y), a: P(448, y), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'linea', da: P(150, 8), a: P(150, 220), tinta: 'base', spessore: 1.6 });
  COLONNE.forEach((col, j) => {
    prims.push(scritta(X_COLONNE[j], 22, col.simbolo, { corpo: 15 }));
    if (col.chiave) prims.push(scritta(X_COLONNE[j], 42, '', { chiave: col.chiave, corpo: 11, peso: 'normale', tinta: 'viola' }));
    RIGHE.forEach(([p, q], i) => {
      const v = col.valore(p, q);
      prims.push(scritta(X_COLONNE[j], Y_RIGHE[i], '', { chiave: v ? 'mat.ins.V' : 'mat.ins.F', corpo: 16, tinta: v ? 'verde' : 'rosso' }));
    });
  });
  registra('mat-log-proposizioni', fig(460, 226, prims, 'mat.ins.proposizioniDid'));
}

// ---------------------------------------------------------------------------
// 139. Implicazione: un'inclusione fra insiemi
// ---------------------------------------------------------------------------

export const RETTANGOLI = { c: P(220, 146), rx: 192, ry: 94 };
export const QUADRATI = { c: P(292, 152), rx: 92, ry: 60 };
{
  const prims: Prim[] = [];
  prims.push({ t: 'ellisse', c: RETTANGOLI.c, rx: RETTANGOLI.rx, ry: RETTANGOLI.ry, riempi: 'pieno', bordo: 'blu', spessore: 2 });
  prims.push({ t: 'ellisse', c: QUADRATI.c, rx: QUADRATI.rx, ry: QUADRATI.ry, riempi: 'pienoVerde', bordo: 'verde', spessore: 2 });
  prims.push(scritta(220, 22, '', { chiave: 'mat.ins.quadratoRettangolo', corpo: 13, tinta: 'viola' }));
  prims.push(scritta(112, 112, '', { chiave: 'mat.ins.rettangoli', corpo: 13, tinta: 'blu' }));
  prims.push(scritta(292, 114, '', { chiave: 'mat.ins.quadrati', corpo: 13, tinta: 'verde' }));
  // Un rettangolo che non è un quadrato, fuori dal cerchio verde; un quadrato dentro.
  prims.push({ t: 'poly', punti: [P(70, 142), P(154, 142), P(154, 180), P(70, 180)], bordo: 'blu', spessore: 2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(272, 142), P(312, 142), P(312, 182), P(272, 182)], bordo: 'verde', spessore: 2, chiusa: true });
  registra('mat-log-implicazione', fig(440, 250, prims, 'mat.ins.implicazioneDid'));
}

// ---------------------------------------------------------------------------
// 140. Lo schema di una dimostrazione
// ---------------------------------------------------------------------------

export const SCATOLE: { x: number; chiave: string; riempi: Tinta; bordo: Tinta; righe: { testo: string; chiave?: string }[] }[] = [
  { x: 10, chiave: 'mat.ins.ipotesi', riempi: 'pieno', bordo: 'blu', righe: [{ testo: '', chiave: 'mat.ins.nPari' }, { testo: 'n = 2k' }] },
  { x: 170, chiave: 'mat.ins.dimostrazione', riempi: 'pienoViola', bordo: 'viola', righe: [{ testo: 'n² = (2k)² = 4k²' }, { testo: '= 2 · (2k²)' }] },
  { x: 330, chiave: 'mat.ins.tesi', riempi: 'pienoVerde', bordo: 'verde', righe: [{ testo: '', chiave: 'mat.ins.n2Pari' }, { testo: 'n² = 2 · m' }] },
];
{
  const prims: Prim[] = [];
  const y0 = 20;
  const h = 120;
  for (const s of SCATOLE) {
    prims.push({ t: 'poly', punti: [P(s.x, y0), P(s.x + 140, y0), P(s.x + 140, y0 + h), P(s.x, y0 + h)], riempi: s.riempi, bordo: s.bordo, spessore: 2, chiusa: true });
    prims.push(scritta(s.x + 70, y0 + 22, '', { chiave: s.chiave, corpo: 14, tinta: s.bordo }));
    s.righe.forEach((r, i) => prims.push(scritta(s.x + 70, y0 + 62 + i * 26, r.testo, { chiave: r.chiave, corpo: 12, peso: 'normale' })));
  }
  for (const x of [150, 310]) prims.push({ t: 'freccia', da: P(x + 2, y0 + h / 2), a: P(x + 18, y0 + h / 2), tinta: 'base', spessore: 2 });
  registra('mat-log-dimostrazioni', fig(480, 160, prims, 'mat.ins.dimostrazioniDid'));
}

// ---------------------------------------------------------------------------
// Le figure degli esercizi
// ---------------------------------------------------------------------------

// Un diagramma da leggere: quali elementi stanno in A ∩ B, in A ∪ B, fuori.
export const POSTI_ESERCIZIO = {
  soloA: [P(105, 92), P(96, 156), P(132, 124)],
  entrambi: [P(203, 104), P(203, 146)],
  soloB: [P(292, 100), P(292, 150)],
  fuori: [P(40, 202), P(378, 202)],
};
{
  const { U, A, B } = ESERCIZIO;
  const reg = regioniVenn(A, B, U);
  const c: DueCerchi = { a: P(150, 125), b: P(256, 125), r: 80 };
  const prims: Prim[] = [...universo(20, 30, 400, 222)];
  prims.push({ t: 'cerchio', c: c.a, r: c.r, riempi: 'pieno', bordo: 'blu', spessore: 2 });
  prims.push({ t: 'cerchio', c: c.b, r: c.r, bordo: 'verde', spessore: 2 });
  prims.push(scritta(62, 60, 'A', { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(346, 60, 'B', { corpo: 15, tinta: 'verde' }));
  for (const k of ['soloA', 'entrambi', 'soloB', 'fuori'] as const) prims.push(...elementi(reg[k], POSTI_ESERCIZIO[k], k === 'fuori' ? 'tenue' : undefined));
  registra('es-mat-ins-venn', fig(420, 232, prims));
}

// Un problema da risolvere: quanti fanno tutte e due le cose (il « ? »).
{
  const { n, tennis, nuoto, fuori } = SPORT;
  contaEntrambi(n, tennis, nuoto, fuori); // i dati devono essere possibili
  const c: DueCerchi = { a: P(150, 135), b: P(248, 135), r: 76 };
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: regioni(c).lente, riempi: 'pienoOcra', chiusa: true });
  prims.push(...universo(20, 36, 400, 228));
  prims.push({ t: 'cerchio', c: c.a, r: c.r, bordo: 'blu', spessore: 2 });
  prims.push({ t: 'cerchio', c: c.b, r: c.r, bordo: 'verde', spessore: 2 });
  prims.push(scritta(100, 22, '', { chiave: 'mat.ins.tennisTot', corpo: 13, tinta: 'blu' }));
  prims.push(scritta(300, 22, '', { chiave: 'mat.ins.nuotoTot', corpo: 13, tinta: 'verde' }));
  prims.push(scritta(392, 60, '', { chiave: 'mat.ins.classe30', corpo: 12, ancora: 'fine' }));
  prims.push(scritta(199, 135, '?', { corpo: 22, tinta: 'rosso' }));
  prims.push(scritta(370, 205, String(fuori), { corpo: 18, tinta: 'tenue' }));
  registra('es-mat-ins-problema', fig(420, 240, prims));
}
