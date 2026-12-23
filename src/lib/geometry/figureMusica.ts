// Le figure della musica.
//
// Tre regole, le stesse delle altre materie. Primo: ogni numero viene da DATI
// o da un conto di musica.ts (le figure che dimezzano, i tempi di una battuta,
// i semitoni di una terza, gli anni fra Bach e Mozart), e ogni nota disegnata
// sta dove la sua chiave la mette: un La nel secondo spazio è un La perché lo
// dice la chiave di violino, non perché lo si è scritto sotto. Secondo: ogni
// esempio è quello della sua lezione (la minima con il punto, il tasto nero
// fra Do e Re, l'intervallo da Do a Sol, l'accordo La – Do – Mi). Terzo: le
// parole sono quelle che la lezione usa in ciascuna lingua, compresi i nomi
// delle note (Do, Ré, C, C … Si, Si, H, B).
//
// I segni musicali sono tracciati SVG veri (musica.ts), non caratteri: una
// semibreve è un ovale con un buco, una croma ha la sua codetta, la chiave di
// violino è un disegno di pubblico dominio. Nessuna scritta sta sul bianco
// fisso dei tasti se non in inchiostro. Il punto di una scritta è il suo
// CENTRO: Figura.tsx mette la linea di base 0,35 · corpo più in basso.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import {
  MEZZA_TESTA, NOMI_NOTE, VALORI, battuta, chiave, componi, distanze, gruppoConTravi, intervallo, nomeIntervallo, nota, ondaComposta, passi,
  pausa, pentagramma, posizione, quarti, scalaMaggiore, scriviNota, secondi, segnoAlterazione, semitoniFra, semitono, sinusoide, sopra,
  stanghetta, tastiera, testa, tempoInChiave, tipoDiTriade, triade, yDi, type Figurina, type Nota, type Rigo, type Segno, type Valore,
} from './musica';
import { asseTempo, fascia, omino, scalaTempo } from './storia';
import { fulmine } from './economia';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave: string): Figura {
  return { w, h, prims, didascaliaChiave };
}
type OpScritta = { testo?: string; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; ancora?: Ancora; corsivo?: boolean };
// Una parola del dizionario, con un eventuale testo davanti (« 4 » tempi).
function S(x: number, y: number, chiaveDiz: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(x, y), chiave: chiaveDiz, testo: op.testo ?? '', corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta, ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}
// Una nota: più piccola e non in grassetto.
const N = (x: number, y: number, chiaveDiz: string, op: OpScritta = {}): Prim => S(x, y, chiaveDiz, { corpo: 8, peso: 'normale', ...op });
// Un testo che non si traduce: numeri e simboli.
function L(x: number, y: number, testo: string, op: Omit<OpScritta, 'testo'> = {}): Prim {
  return { t: 'testo', p: P(x, y), testo, corpo: op.corpo ?? 8, peso: op.peso ?? 'normale', tinta: op.tinta, ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}
const F = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'base', spessore = 1.4): Prim => ({ t: 'freccia', da: P(x1, y1), a: P(x2, y2), tinta, spessore });
const R = (x1: number, y1: number, x2: number, y2: number, tinta: Tinta = 'tenue', spessore = 1, tratteggio = false): Prim => ({ t: 'linea', da: P(x1, y1), a: P(x2, y2), tinta, spessore, tratteggio });
function box(x0: number, y0: number, x1: number, y1: number, riempi: Tinta | undefined, bordo?: Tinta, spessore = 1.2, tratteggio = false): Prim {
  return { t: 'poly', punti: [P(decimo(x0), y0), P(decimo(x1), y0), P(decimo(x1), y1), P(decimo(x0), y1)], riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true, tratteggio };
}
// Il nome di una nota nella lingua di chi legge.
const nomeDi = (n: Nota): string => NOMI_NOTE[n.lettera];

// I dati. Quelli delle lezioni non hanno fonte accanto; gli altri sì.
export const DATI = {
  // Lezione 4: in 4/4 il quarto vale un tempo.
  figure: { semibreve: 4, minima: 2, semiminima: 1, croma: 0.5, semicroma: 0.25 },
  minimaConPunto: 3,
  // Lezione 7: la lezione non dà numeri; due velocità d'esempio, facili da
  // contare (un battito al secondo, due battiti al secondo).
  bpm: { ninnaNanna: 60, marcia: 120 },
  // Lezione 14: estensioni tipiche delle sei voci (Wikipedia, « Voice type »,
  // dal manuale di McKinney; le stesse su operavision.eu). Sono indicative:
  // ogni voce è diversa, come avverte la lezione.
  voci: {
    soprano: ['C4', 'C6'], mezzosoprano: ['A3', 'A5'], contralto: ['F3', 'F5'],
    tenore: ['C3', 'C5'], baritono: ['A2', 'A4'], basso: ['E2', 'E4'],
  } as Record<string, [string, string]>,
  // Lezioni 16 e 17: nascita e morte dei compositori (Encyclopaedia
  // Britannica). Mozart 1756–1791 e Beethoven 1770–1827 sono anche nel testo.
  compositori: {
    monteverdi: [1567, 1643], vivaldi: [1678, 1741], bach: [1685, 1750], handel: [1685, 1759], haydn: [1732, 1809],
    mozart: [1756, 1791], beethoven: [1770, 1827], chopin: [1810, 1849], schumann: [1810, 1856], liszt: [1811, 1886],
    verdi: [1813, 1901], wagner: [1813, 1883], debussy: [1862, 1918], schonberg: [1874, 1951], stravinskij: [1882, 1971],
  } as Record<string, [number, number]>,
  // Lezione 16: i periodi, « circa ».
  barocco: [1600, 1750] as [number, number],
  classicismo: [1750, 1820] as [number, number],
  orfeo: 1607,
};

// ---------------------------------------------------------------------------
// 1. Le quattro qualità del suono
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.quattroQualita', { corpo: 9 }));
  // Quattro riquadri, ognuno con due onde a confronto: cambia una sola
  // qualità alla volta, le altre restano uguali.
  type Riga = { chiave: string; destra?: string; onda: (x0: number, x1: number, y: number) => string; tinta: Tinta };
  const pannello = (x0: number, y0: number, titolo: string, tinta: Tinta, righe: [Riga, Riga], nota1: string, nota2?: string): void => {
    p.push(box(x0, y0, x0 + 176, y0 + 112, undefined, 'tenue', 0.8));
    p.push(S(x0 + 88, y0 + 10, titolo, { tinta, corpo: 9 }));
    righe.forEach((r, i) => {
      const yl = y0 + 24 + i * 38;
      const yo = yl + 16;
      p.push(S(x0 + 8, yl, r.chiave, { corpo: 8, ancora: 'inizio', tinta: r.tinta }));
      if (r.destra) p.push(N(x0 + 168, yl, r.destra, { corpo: 7, ancora: 'fine' }));
      p.push(R(x0 + 8, yo, x0 + 168, yo, 'tenue', 0.5));
      p.push({ t: 'path', d: r.onda(x0 + 8, x0 + 168, yo), bordo: r.tinta, spessore: 1.6 });
    });
    p.push(N(x0 + 88, y0 + 100, nota1, { corpo: 7 }));
    if (nota2) p.push(N(x0 + 88, y0 + 108, nota2, { corpo: 7 }));
  };
  // L'altezza: nello stesso tempo, 2 vibrazioni contro 4.
  pannello(10, 22, 'mus.altezza', 'blu', [
    { chiave: 'mus.grave', destra: 'mus.dueVibrazioni', onda: (a, b, y) => sinusoide(a, b, y, 9, 2), tinta: 'blu' },
    { chiave: 'mus.acuto', destra: 'mus.quattroVibrazioni', onda: (a, b, y) => sinusoide(a, b, y, 9, 4), tinta: 'blu' },
  ], 'mus.piuVibrazioni');
  // L'intensità: stessa nota (3 vibrazioni), ampiezza diversa.
  pannello(194, 22, 'mus.intensita', 'rosso', [
    { chiave: 'mus.piano', onda: (a, b, y) => sinusoide(a, b, y, 3.5, 3), tinta: 'rosso' },
    { chiave: 'mus.forte', onda: (a, b, y) => sinusoide(a, b, y, 11, 3), tinta: 'rosso' },
  ], 'mus.stessaNotaVolume');
  // Il timbro: stessa altezza e stessa intensità, forma diversa.
  pannello(10, 140, 'mus.timbro', 'verde', [
    { chiave: 'mus.unaVoce', onda: (a, b, y) => sinusoide(a, b, y, 9, 3), tinta: 'verde' },
    { chiave: 'mus.altraVoce', onda: (a, b, y) => ondaComposta(a, b, y, 9, 3, [[1, 1], [2, 0.5], [3, 0.35]]), tinta: 'verde' },
  ], 'mus.stessaAltezzaForma');
  // La durata: la stessa onda, che dura poco o a lungo.
  pannello(194, 140, 'mus.durata', 'viola', [
    { chiave: 'mus.breve', onda: (a, b, y) => sinusoide(a, a + (b - a) / 4, y, 9, 1.5), tinta: 'viola' },
    { chiave: 'mus.lunga', onda: (a, b, y) => sinusoide(a, b, y, 9, 6), tinta: 'viola' },
  ], 'mus.quantoDura');
  p.push(N(190, 264, 'mus.altoAcuto', { tinta: 'rosso' }));
  registra('mus-suono', fig(380, 272, p, 'mus.suonoDid'));
}

// ---------------------------------------------------------------------------
// 2. Il pentagramma e la chiave
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.cinqueRighe', { corpo: 9 }));
  // Il rigo senza chiave: le righe e gli spazi, contati dal basso.
  const A: Rigo = { x0: 74, x1: 300, y: 84, sp: 10, chiave: 'violino' };
  const notaA: Prim[] = [pentagramma(A)];
  // Una scala di note che sale: più in alto sul rigo, più acuto. La prima ha
  // bisogno di un taglio addizionale.
  for (let k = 0; k <= 10; k++) notaA.push(...scriviNota(A, 92 + k * 19.5, nota(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'][k]), 'semibreve'));
  p.push(...componi(notaA));
  p.push(S(316, 36, 'mus.righe', { corpo: 7, tinta: 'blu', ancora: 'inizio' }));
  for (let k = 1; k <= 5; k++) p.push(L(318, yDi(A, (k - 1) * 2), String(k), { tinta: 'blu', peso: 'forte', ancora: 'inizio' }));
  p.push(S(60, 36, 'mus.spazi', { corpo: 7, tinta: 'verde', ancora: 'fine' }));
  for (let k = 1; k <= 4; k++) p.push(L(58, yDi(A, k * 2 - 1), String(k), { tinta: 'verde', peso: 'forte', ancora: 'fine' }));
  p.push(F(352, 86, 352, 32, 'rosso'));
  p.push(N(352, 24, 'mus.piuAcuto', { tinta: 'rosso', corpo: 7 }), N(352, 94, 'mus.piuGrave', { tinta: 'rosso', corpo: 7 }));
  p.push(N(92, 108, 'mus.taglio', { corpo: 7 }));
  p.push(R(10, 122, 370, 122));
  p.push(S(190, 136, 'mus.chiaveDaNome', { corpo: 9 }));
  // Due righi: la stessa posizione, il secondo spazio, ha due nomi.
  const due: [Rigo, string, string, string, string][] = [
    [{ x0: 20, x1: 180, y: 210, sp: 9, chiave: 'violino' }, 'mus.chiaveViolino', 'mus.rigaSol', 'mus.spazioLa', 'A4'],
    [{ x0: 200, x1: 360, y: 210, sp: 9, chiave: 'basso' }, 'mus.chiaveBasso', 'mus.rigaFa', 'mus.spazioDo', 'C3'],
  ];
  for (const [r, nomeChiave, riga, risultato, n] of due) {
    const nn = nota(n);
    if (posizione(nn, r.chiave) !== 3) throw new Error('la nota dell’esempio sta nel secondo spazio');
    const xm = (r.x0 + r.x1) / 2;
    // La riga che la chiave nomina, in blu: la seconda o la quarta.
    const rif = r.chiave === 'violino' ? 2 : 6;
    p.push(pentagramma(r), { t: 'linea', da: P(r.x0, yDi(r, rif)), a: P(r.x1, yDi(r, rif)), tinta: 'blu', spessore: 1.8 });
    p.push(...chiave(r.x0 + 4, r));
    p.push(...scriviNota(r, xm + 24, nn, 'semibreve', { tinta: 'rosso' }));
    p.push(S(xm, 240, nomeChiave, { corpo: 8 }));
    p.push(N(xm, 253, riga, { tinta: 'blu', corpo: 8 }));
    p.push(S(xm, 268, risultato, { tinta: 'rosso', corpo: 10 }));
  }
  registra('mus-pentagramma', fig(380, 278, p, 'mus.pentagrammaDid'));
}

// ---------------------------------------------------------------------------
// 3. Le note
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.setteNote', { corpo: 9 }));
  // La scala di casa: ogni gradino una nota, alto quanto i semitoni che lo
  // separano dal precedente. Fra Mi e Fa e fra Si e Do il gradino è basso.
  const note = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map(nota);
  const largo = 40;
  const x0 = 30;
  const k = tastiera(x0, 152, largo, 74, note[0], note[7]);
  const yGradino = note.map((n) => 120 - 6 * semitoniFra(note[0], n));
  const scala: Punto[] = [P(x0, 128)];
  note.forEach((n, i) => { scala.push(P(x0 + i * largo, yGradino[i]), P(x0 + (i + 1) * largo, yGradino[i])); });
  scala.push(P(x0 + 8 * largo, 128));
  p.push({ t: 'poly', punti: scala, riempi: 'pieno', bordo: 'blu', spessore: 1.2, chiusa: true });
  // I due gradini bassi, in rosso.
  for (const i of [3, 7]) p.push({ t: 'linea', da: P(x0 + i * largo, yGradino[i - 1]), a: P(x0 + i * largo, yGradino[i]), tinta: 'rosso', spessore: 2.6 });
  note.forEach((n, i) => p.push(S(x0 + (i + 0.5) * largo, yGradino[i] - 7, nomeDi(n), { corpo: 9, tinta: 'blu' })));
  p.push(...k.prims);
  note.forEach((n) => p.push(S(k.tasto(n).cx, 216, nomeDi(n), { corpo: 9, tinta: 'inchiostro' })));
  for (const i of [3, 7]) {
    p.push(N(x0 + i * largo, 136, 'mus.nessunNero', { tinta: 'rosso', corpo: 7 }), N(x0 + i * largo, 144, 'mus.passoVicino', { tinta: 'rosso', corpo: 7 }));
  }
  // L'ottava: otto note, la prima e l'ultima con lo stesso nome.
  p.push(R(x0, 232, x0 + 8 * largo, 232, 'base', 1), R(x0, 228, x0, 236, 'base', 1), R(x0 + 8 * largo, 228, x0 + 8 * largo, 236, 'base', 1));
  p.push(N(190, 244, 'mus.ottavaStessa', { corpo: 8 }));
  registra('mus-note', fig(380, 252, p, 'mus.noteDid'));
}

// ---------------------------------------------------------------------------
// 4. Le figure musicali e le pause
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.ogniMeta', { corpo: 9 }));
  p.push(S(125, 28, 'mus.figureMusicali', { corpo: 8 }), S(240, 28, 'mus.durataInQuattro', { corpo: 8, ancora: 'inizio' }), S(356, 28, 'mus.pausa', { corpo: 8 }));
  const NOMI: Record<Valore, string> = {
    semibreve: 'mus.semibreve', minima: 'mus.minima', semiminima: 'mus.semiminima', croma: 'mus.croma', semicroma: 'mus.semicroma',
  };
  const VALORE: Record<Valore, [string, string]> = {
    semibreve: ['4', 'mus.tempi'], minima: ['2', 'mus.tempi'], semiminima: ['1', 'mus.tempo'], croma: ['', 'mus.mezzoTempo'], semicroma: ['', 'mus.quartoTempo'],
  };
  const sp = 5;
  const musica: Prim[] = [];
  const pause: Prim[] = [];
  VALORI.forEach((v, k) => {
    const y = 64 + 48 * k;
    const quante = 2 ** k;
    if (quarti(v) * quante !== 4) throw new Error('ogni riga dura quattro tempi');
    // Una fascia lunga quattro tempi, tagliata in parti uguali: la pizza.
    p.push(box(20, y + 9, 230, y + 13, 'pieno', 'blu', 0.6));
    for (let i = 1; i < quante; i++) p.push(R(20 + (210 * i) / quante, y + 9, 20 + (210 * i) / quante, y + 13, 'blu', 0.6));
    // Le note: sul Sol, senza rigo. Crome e semicrome legate a gruppi di
    // quattro, come si scrivono in 4/4.
    const r: Rigo = { x0: 0, x1: 1, y: y + sp, sp, chiave: 'violino' };
    const xs = Array.from({ length: quante }, (_, i) => decimo(20 + ((i + 0.5) * 210) / quante));
    if (v === 'croma' || v === 'semicroma') {
      for (let g = 0; g < quante; g += 4) musica.push(...gruppoConTravi(r, xs.slice(g, g + 4), xs.slice(g, g + 4).map(() => nota('G4')), v));
    } else {
      xs.forEach((x) => musica.push(...scriviNota(r, x, nota('G4'), v)));
    }
    p.push(S(240, y - 6, NOMI[v], { corpo: 8, ancora: 'inizio', tinta: 'blu' }));
    const [num, parola] = VALORE[v];
    p.push(N(240, y + 7, parola, { testo: num, corpo: 7.5, ancora: 'inizio' }));
    // La pausa che dura quanto la figura, su un pezzetto di rigo.
    const rp: Rigo = { x0: 340, x1: 372, y: y + 8, sp: 4, chiave: 'violino' };
    pause.push(pentagramma(rp), ...pausa(rp, 356, v));
  });
  p.push(...componi(musica), ...componi(pause));
  // La minima con il punto: 2 + 1 = 3 tempi.
  const rd: Rigo = { x0: 0, x1: 1, y: 310 + sp, sp, chiave: 'violino' };
  p.push(...scriviNota(rd, 40, nota('G4'), 'minima', { punto: true, tinta: 'rosso' }));
  p.push(S(58, 304, 'mus.minimaPunto', { corpo: 8, ancora: 'inizio', tinta: 'rosso' }));
  p.push(N(58, 317, 'mus.puntoMeta', { corpo: 7, ancora: 'inizio' }));
  registra('mus-figure', fig(380, 326, p, 'mus.figureDid'));
}

// ---------------------------------------------------------------------------
// 5. Battute e tempo
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.battuteTitolo', { corpo: 9 }));
  // Due righi, uno in 4/4 e uno in 3/4. Ogni nota sta sul suo tempo, e
  // battuta() rifiuta una battuta che non fa la somma scritta in alto.
  type Pezzo = { n: string; v: Valore };
  const righi: { y: number; tempo: [number, number]; battute: Pezzo[][]; sopra: string }[] = [
    { y: 92, tempo: [4, 4], battute: [[{ n: 'E4', v: 'semiminima' }, { n: 'F4', v: 'semiminima' }, { n: 'G4', v: 'semiminima' }, { n: 'E4', v: 'semiminima' }], [{ n: 'A4', v: 'minima' }, { n: 'G4', v: 'semiminima' }, { n: 'F4', v: 'semiminima' }]], sopra: 'mus.tempi' },
    { y: 196, tempo: [3, 4], battute: [[{ n: 'G4', v: 'semiminima' }, { n: 'F4', v: 'semiminima' }, { n: 'E4', v: 'semiminima' }], [{ n: 'F4', v: 'minima' }, { n: 'G4', v: 'semiminima' }]], sopra: 'mus.tempi' },
  ];
  const passo = 34;
  for (const rg of righi) {
    const r: Rigo = { x0: 10, x1: 70 + rg.battute.length * (rg.tempo[0] * passo + 12) + 4, y: rg.y, sp: 7, chiave: 'violino' };
    const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
    let x = 62;
    rg.battute.forEach((b, i) => {
      const inizi = battuta(b.map((q) => ({ v: q.v })), rg.tempo);
      b.forEach((q, j) => musica.push(...scriviNota(r, x + 16 + inizi[j] * passo, nota(q.n), q.v)));
      for (let t = 0; t < rg.tempo[0]; t++) {
        // Un tempo che la nota tiene senza ribatterlo è scritto più chiaro.
        const battuto = inizi.some((s) => Math.abs(s - t) < 1e-9);
        p.push(L(x + 16 + t * passo, rg.y + 16, String(t + 1), { tinta: battuto ? 'blu' : 'tenue', peso: 'forte', corpo: 8 }));
      }
      const fine = x + rg.tempo[0] * passo + 12;
      p.push(N((x + fine) / 2 + 4, rg.y - 44, rg.sopra, { testo: String(rg.tempo[0]), tinta: 'blu', corpo: 7.5 }));
      p.push(R(x + 6, rg.y - 37, fine - 4, rg.y - 37, 'blu', 0.8), R(x + 6, rg.y - 39.5, x + 6, rg.y - 34.5, 'blu', 0.8), R(fine - 4, rg.y - 39.5, fine - 4, rg.y - 34.5, 'blu', 0.8));
      musica.push(...stanghetta(fine, r, i === rg.battute.length - 1));
      x = fine;
    });
    p.push(...componi(musica));
    p.push(...tempoInChiave(46, r, rg.tempo[0], rg.tempo[1], ['blu', 'verde']));
  }
  // Che cosa dicono i due numeri del tempo.
  p.push(L(16, 124, '4', { tinta: 'blu', peso: 'forte', corpo: 9, ancora: 'inizio' }), N(28, 124, 'mus.numeroSopra', { tinta: 'blu', ancora: 'inizio' }));
  p.push(L(16, 137, '4', { tinta: 'verde', peso: 'forte', corpo: 9, ancora: 'inizio' }), N(28, 137, 'mus.numeroSotto', { tinta: 'verde', ancora: 'inizio' }));
  p.push(N(300, 196 - 44, 'mus.valzer', { corpo: 7.5, tinta: 'viola' }));
  p.push(N(190, 236, 'mus.quattroQuarti', { corpo: 8 }), N(190, 249, 'mus.minimaDueQuarti', { corpo: 8 }));
  registra('mus-battute', fig(380, 258, p, 'mus.battuteDid'));
}

// ---------------------------------------------------------------------------
// 6. Diesis, bemolle e bequadro
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.tonoSemitono', { corpo: 9 }));
  // La tastiera da Do a Sol: fra Do e Re c'è un tasto nero (un tono), fra Mi
  // e Fa no (un semitono solo).
  const k = tastiera(16, 52, 40, 96, nota('C4'), nota('G4'));
  p.push(...k.prims);
  ['C4', 'D4', 'E4', 'F4', 'G4'].forEach((n) => p.push(S(k.tasto(nota(n)).cx, 136, nomeDi(nota(n)), { corpo: 8.5, tinta: 'inchiostro' })));
  // I salti di un semitono, come archetti da un tasto al vicino.
  const salto = (da: string, a: string, tinta: Tinta): Prim => {
    const x1 = k.tasto(nota(da)).cx;
    const x2 = k.tasto(nota(a)).cx;
    return { t: 'path', d: `M${x1} 46Q${(x1 + x2) / 2} 34 ${x2} 46`, bordo: tinta, spessore: 1.4 };
  };
  p.push(salto('C4', 'C#4', 'blu'), salto('C#4', 'D4', 'blu'), salto('E4', 'F4', 'rosso'));
  if (semitoniFra(nota('C4'), nota('D4')) !== 2 || semitoniFra(nota('E4'), nota('F4')) !== 1) throw new Error('Do–Re è un tono, Mi–Fa un semitono');
  p.push(S(k.tasto(nota('C#4')).cx, 26, 'mus.unTono', { corpo: 8, tinta: 'blu' }), S(k.tasto(nota('E4')).x1, 26, 'mus.unSemitono', { corpo: 8, tinta: 'rosso' }));
  // L'esempio della lezione: il tasto nero fra Do e Re ha due nomi.
  const nero = k.tasto(nota('C#4'));
  if (k.tasto(nota('Db4')) !== nero) throw new Error('Do diesis e Re bemolle sono lo stesso tasto');
  p.push(F(nero.cx, 162, nero.cx, nero.y1 + 3, 'rosso', 1.2));
  p.push(S(nero.cx + 4, 168, 'mus.doDiesisReBemolle', { corpo: 8, tinta: 'rosso', ancora: 'inizio' }));
  p.push(N(nero.cx + 4, 180, 'mus.stessoTasto', { corpo: 7, ancora: 'inizio' }));
  // I tre segni, disegnati, con quello che fanno.
  const segni: [Segno, string, string, number][] = [['diesis', 'mus.diesis', 'mus.alza', 54], ['bemolle', 'mus.bemolle', 'mus.abbassa', 96], ['bequadro', 'mus.bequadro', 'mus.annulla', 138]];
  for (const [s, nome, fa, y] of segni) {
    p.push(...segnoAlterazione(P(246, s === 'bemolle' ? y + 3 : y), 8, s));
    p.push(S(262, y - 6, nome, { corpo: 8.5, ancora: 'inizio', tinta: 'viola' }), N(262, y + 7, fa, { corpo: 7.5, ancora: 'inizio' }));
  }
  p.push(R(10, 192, 370, 192));
  // Sul rigo: l'armatura vale per tutto il brano, un'alterazione accanto a
  // una nota vale per tutta la battuta, il bequadro la annulla.
  const r: Rigo = { x0: 10, x1: 370, y: 250, sp: 7, chiave: 'violino' };
  const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
  musica.push(...segnoAlterazione(P(44, yDi(r, posizione(nota('F5'), 'violino'))), 7, 'diesis'));
  const xs = [118, 184, 250, 316];
  const scritte: [string, boolean, string][] = [['C4', true, 'mus.do'], ['C#4', true, 'mus.doDiesis'], ['C#4', false, 'mus.doDiesis'], ['C4', false, 'mus.do']];
  scritte.forEach(([n, segno], i) => musica.push(...scriviNota(r, xs[i], nota(n), 'semiminima', { alterazione: segno })));
  musica.push(...segnoAlterazione(P(xs[3] - (MEZZA_TESTA.piena + 0.95) * r.sp, yDi(r, posizione(nota('C4'), 'violino'))), 7, 'bequadro'));
  musica.push(...stanghetta(354, r, true));
  battuta(scritte.map(() => ({ v: 'semiminima' as Valore })), [4, 4]);
  p.push(...componi(musica));
  p.push(N(44, 202, 'mus.armatura', { corpo: 7, tinta: 'viola', ancora: 'inizio' }));
  p.push(N((xs[1] + xs[2]) / 2, 214, 'mus.perLaBattuta', { corpo: 7, tinta: 'rosso' }));
  p.push(N(xs[3], 214, 'mus.bequadroAnnulla', { corpo: 7, tinta: 'verde' }));
  scritte.forEach(([, , nome], i) => p.push(S(xs[i], 274, nome, { corpo: 7.5, tinta: i === 1 || i === 2 ? 'rosso' : 'base' })));
  registra('mus-alterazioni', fig(380, 282, p, 'mus.alterazioniDid'));
}

// ---------------------------------------------------------------------------
// 7. Ritmo e pulsazione
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.pulsazioneRitmo', { corpo: 9 }));
  // Otto battiti, due battute di 4/4. Il primo tempo ha l'accento
  // principale, il terzo uno più leggero.
  const xb = (b: number): number => 72 + b * 36 + (b >= 4 ? 8 : 0);
  p.push(S(10, 30, 'mus.pulsazione', { corpo: 8, tinta: 'blu', ancora: 'inizio' }));
  for (let b = 0; b < 8; b++) {
    const peso = b % 4 === 0 ? 6 : b % 4 === 2 ? 4.4 : 2.8;
    p.push({ t: 'cerchio', c: P(xb(b), 40), r: peso, riempi: 'blu', bordo: 'blu', spessore: 0.6 });
    p.push(L(xb(b), 55, String((b % 4) + 1), { tinta: 'blu', peso: 'forte', corpo: 7.5 }));
  }
  p.push(N(xb(3.5) - 4, 67, 'mus.accenti', { corpo: 7 }));
  // Il ritmo: le durate appoggiate sui battiti, con un silenzio.
  p.push(S(10, 82, 'mus.ritmo', { corpo: 8, tinta: 'verde', ancora: 'inizio' }));
  const r: Rigo = { x0: 60, x1: 362, y: 118, sp: 7, chiave: 'violino' };
  const musica: Prim[] = [{ t: 'linea', da: P(60, yDi(r, 4)), a: P(362, yDi(r, 4)), tinta: 'base', spessore: 0.9 }];
  const B4 = nota('B4');
  const una: Figurina[] = [{ v: 'minima' }, { v: 'semiminima' }, { v: 'croma' }, { v: 'croma' }];
  const due: Figurina[] = [{ v: 'semiminima' }, { v: 'semiminima', pausa: true }, { v: 'minima' }];
  battuta(una, [4, 4]).forEach((t, i) => { if (una[i].v !== 'croma') musica.push(...scriviNota(r, xb(t), B4, una[i].v, { gambo: 'su', tinta: 'verde' })); });
  musica.push(...gruppoConTravi(r, [xb(3), xb(3.5)], [B4, B4], 'croma', 'verde', 'su'));
  battuta(due, [4, 4]).forEach((t, i) => {
    if (due[i].pausa) musica.push(...pausa(r, xb(4 + t), due[i].v, 'verde'));
    else musica.push(...scriviNota(r, xb(4 + t), B4, due[i].v, { gambo: 'su', tinta: 'verde' }));
  });
  p.push(...componi(musica));
  // La stanghetta fra le due battute, su entrambe le righe (non sulle scritte).
  const xs1 = (xb(3.5) + xb(4)) / 2;
  p.push(R(xs1, 30, xs1, 50, 'tenue', 0.8, true), R(xs1, 76, xs1, 126, 'tenue', 0.8, true));
  // La velocità: lo stesso 4/4, a 60 e a 120 battiti al minuto.
  p.push(S(10, 140, 'mus.velocitaBpm', { corpo: 8, tinta: 'rosso', ancora: 'inizio' }));
  const X = (s: number): number => 92 + s * 62;
  const corse: [string, number, number, string][] = [['mus.ninnaNanna', DATI.bpm.ninnaNanna, 164, 'mus.unBattitoAlSecondo'], ['mus.marcia', DATI.bpm.marcia, 194, 'mus.dueBattitiAlSecondo']];
  for (const [nome, bpm, y, spiega] of corse) {
    p.push(S(10, y - 4, nome, { corpo: 7.5, ancora: 'inizio' }), L(10, y + 7, `${bpm} BPM`, { corpo: 7, ancora: 'inizio', tinta: 'rosso' }));
    p.push(R(X(0), y, X(4), y, 'tenue', 0.6));
    for (let b = 0; secondi(b, bpm) < 4 - 1e-9; b++) {
      p.push({ t: 'cerchio', c: P(decimo(X(secondi(b, bpm))), y), r: b % 4 === 0 ? 4 : 2.6, riempi: 'rosso', bordo: 'rosso', spessore: 0.6 });
    }
    p.push(N((X(0) + X(4)) / 2, y - 11, spiega, { corpo: 7 }));
  }
  p.push(R(X(0), 212, X(4), 212, 'base', 0.8));
  for (let s = 0; s <= 4; s++) p.push(R(X(s), 209, X(s), 215, 'base', 0.8), L(X(s), 223, `${s} s`, { corpo: 7, tinta: 'tenue' }));
  p.push(N(190, 240, 'mus.stessoTempoVelocita', { corpo: 8 }));
  registra('mus-ritmo', fig(380, 248, p, 'mus.ritmoDid'));
}

// ---------------------------------------------------------------------------
// 8. La scala maggiore
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.ricetta', { corpo: 9 }));
  p.push(N(190, 24, 'mus.scalaDo', { corpo: 8 }));
  // La scala di Do maggiore, costruita con la ricetta: le distanze che si
  // scrivono sopra il rigo sono quelle contate fra le note, non copiate.
  const scala = scalaMaggiore(nota('C4'));
  if (scala.some((n) => n.alterazione !== 0)) throw new Error('la scala di Do maggiore non ha alterazioni');
  const salti = distanze(scala);
  const r: Rigo = { x0: 10, x1: 370, y: 96, sp: 8, chiave: 'violino' };
  const xs = scala.map((_, i) => 70 + 40 * i);
  const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
  scala.forEach((n, i) => musica.push(...scriviNota(r, xs[i], n, 'semibreve')));
  p.push(...componi(musica));
  salti.forEach((s, i) => {
    const tinta: Tinta = s === 1 ? 'rosso' : 'blu';
    p.push({ t: 'path', d: `M${xs[i] + 6} 50Q${xs[i] + 20} 42 ${xs[i + 1] - 6} 50`, bordo: tinta, spessore: 1.2 });
    p.push(N(xs[i] + 20, 36, s === 1 ? 'mus.semitono' : 'mus.tono', { corpo: 7, tinta, peso: s === 1 ? 'forte' : 'normale' }));
  });
  scala.forEach((_, i) => p.push(L(xs[i], 120, String(i + 1), { tinta: 'viola', peso: 'forte', corpo: 8 })));
  // Sotto, la tastiera: solo tasti bianchi, e i semitoni dove manca il nero.
  const k = tastiera(50, 132, 40, 80, scala[0], scala[7]);
  p.push(...k.prims);
  scala.forEach((n) => p.push(S(k.tasto(n).cx, 200, nomeDi(n), { corpo: 8.5, tinta: 'inchiostro' })));
  salti.forEach((s, i) => {
    if (s !== 1) return;
    const a = k.tasto(scala[i]).cx;
    const b = k.tasto(scala[i + 1]).cx;
    p.push(R(a, 218, b, 218, 'rosso', 1.4), R(a, 214, a, 222, 'rosso', 1.4), R(b, 214, b, 222, 'rosso', 1.4));
  });
  p.push(N(190, 236, 'mus.soloBianchi', { corpo: 8 }), N(190, 250, 'mus.doveSemitoni', { corpo: 8, tinta: 'rosso' }));
  registra('mus-scala-maggiore', fig(380, 258, p, 'mus.scalaDid'));
}

// ---------------------------------------------------------------------------
// 9. Gli intervalli
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.intervalloTitolo', { corpo: 9 }));
  p.push(N(190, 26, 'mus.armonici', { corpo: 8 }));
  // Gli otto intervalli dal Do, suonati insieme. Il numero sotto non è
  // scritto a mano: è intervallo(), che conta i nomi estremi compresi.
  const r: Rigo = { x0: 10, x1: 370, y: 84, sp: 8, chiave: 'violino' };
  const do4 = nota('C4');
  const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
  ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map(nota).forEach((n, i) => {
    const x = 66 + 42 * i;
    const numero = intervallo(do4, n);
    // Unisono e seconda: le due teste stanno una accanto all'altra.
    const scarto = numero <= 2 ? MEZZA_TESTA.intera * r.sp : 0;
    musica.push(...scriviNota(r, x - scarto, do4, 'semibreve'), ...scriviNota(r, x + scarto, n, 'semibreve', { tinta: 'blu' }));
    p.push(L(x, 108, String(numero), { tinta: 'viola', peso: 'forte', corpo: 8.5 }), N(x, 120, nomeIntervallo(numero), { corpo: 7 }));
  });
  p.push(...componi(musica));
  p.push(R(10, 132, 370, 132));
  // A sinistra: lo stesso intervallo Do – Sol, melodico e armonico.
  const r2: Rigo = { x0: 10, x1: 176, y: 200, sp: 7, chiave: 'violino' };
  const sol4 = nota('G4');
  const m2: Prim[] = [pentagramma(r2), ...chiave(14, r2)];
  m2.push(...scriviNota(r2, 60, do4, 'semibreve'), ...scriviNota(r2, 96, sol4, 'semibreve'), ...stanghetta(122, r2));
  m2.push(...scriviNota(r2, 150, do4, 'semibreve'), ...scriviNota(r2, 150, sol4, 'semibreve'), ...stanghetta(174, r2));
  p.push(...componi(m2));
  p.push(N(78, 224, 'mus.melodico', { corpo: 7.5, tinta: 'blu' }), N(150, 238, 'mus.armonico', { corpo: 7.5, tinta: 'blu' }));
  // A destra: si contano i nomi, non i passi.
  const nomi = ['C4', 'D4', 'E4', 'F4', 'G4'].map(nota);
  if (intervallo(nomi[0], nomi[4]) !== 5 || passi(nomi[0], nomi[4]) !== 4) throw new Error('da Do a Sol: cinque nomi, quattro passi');
  p.push(S(282, 142, 'mus.daDoASol', { corpo: 8.5 }));
  nomi.forEach((n, i) => {
    const x = 210 + 36 * i;
    p.push(box(x - 15, 166, x + 15, 184, 'pieno', 'blu', 1), S(x, 175, nomeDi(n), { corpo: 9, tinta: 'blu' }));
    p.push(L(x, 196, String(i + 1), { tinta: 'verde', peso: 'forte', corpo: 9 }));
    if (i < 4) {
      p.push({ t: 'path', d: `M${x + 5} 162Q${x + 18} 152 ${x + 31} 162`, bordo: 'rosso', spessore: 1.1 });
      p.push(L(x + 18, 151, String(i + 1), { tinta: 'rosso', corpo: 6.5 }));
    }
  });
  p.push(S(282, 212, 'mus.cinqueNomi', { corpo: 8, tinta: 'verde' }), N(282, 226, 'mus.quattroPassi', { corpo: 7.5, tinta: 'rosso' }));
  p.push(N(190, 256, 'mus.ottavaNome', { corpo: 8 }));
  registra('mus-intervalli', fig(380, 264, p, 'mus.intervalliDid'));
}

// ---------------------------------------------------------------------------
// 10. Gli accordi
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.accordoColonna', { corpo: 9 }));
  // Le due triadi della lezione, costruite a salti di terza e riconosciute
  // dai semitoni fra la prima e la terza nota.
  const maggiore = triade(nota('C4'), 'maggiore');
  const minore = triade(nota('A4'), 'minore');
  if (tipoDiTriade(maggiore) !== 'maggiore' || tipoDiTriade(minore) !== 'minore') throw new Error('Do – Mi – Sol è maggiore, La – Do – Mi minore');
  const r: Rigo = { x0: 10, x1: 370, y: 86, sp: 8, chiave: 'violino' };
  const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
  maggiore.forEach((n, i) => musica.push(...scriviNota(r, 72 + 30 * i, n, 'semibreve')));
  musica.push(...stanghetta(160, r));
  maggiore.forEach((n) => musica.push(...scriviNota(r, 214, n, 'semibreve', { tinta: 'blu' })));
  musica.push(...stanghetta(268, r));
  minore.forEach((n) => musica.push(...scriviNota(r, 316, n, 'semibreve', { tinta: 'rosso' })));
  musica.push(...stanghetta(352, r, true));
  p.push(...componi(musica));
  p.push(N(102, 32, 'mus.unaFila', { corpo: 7.5 }), N(265, 32, 'mus.unaColonna', { corpo: 7.5 }));
  p.push(S(102, 112, 'mus.melodia', { corpo: 8 }), S(214, 112, 'mus.doMaggiore', { corpo: 8, tinta: 'blu' }), S(316, 112, 'mus.laMinore', { corpo: 8, tinta: 'rosso' }));
  // Sotto, i semitoni dalla prima alla terza nota, contati tasto per tasto.
  const conta = (x0: number, accordo: Nota[], tinta: Tinta): number => {
    const k = tastiera(x0, 144, 30, 56, { ...accordo[0], alterazione: 0 }, sopra(accordo[0], 4, 7));
    p.push(...k.prims);
    for (const n of accordo) p.push({ t: 'cerchio', c: P(k.tasto(n).cx, 190), r: 5, riempi: tinta, bordo: tinta, spessore: 0.6 });
    const s0 = semitono(accordo[0]);
    const s1 = semitono(accordo[1]);
    const salti = [...k.tasti].filter((t) => semitono(t.nota) >= s0 && semitono(t.nota) <= s1).sort((a, b) => semitono(a.nota) - semitono(b.nota));
    for (let i = 0; i + 1 < salti.length; i++) {
      const xa = salti[i].cx;
      const xb = salti[i + 1].cx;
      p.push({ t: 'path', d: `M${xa} 140Q${decimo((xa + xb) / 2)} 130 ${xb} 140`, bordo: tinta, spessore: 1.2 });
      p.push(L(decimo((xa + xb) / 2), 127, String(i + 1), { tinta, corpo: 6.5 }));
    }
    return salti.length - 1;
  };
  if (conta(25, maggiore, 'blu') !== 4 || conta(215, minore, 'rosso') !== 3) throw new Error('la terza maggiore ha 4 semitoni, la minore 3');
  p.push(S(100, 214, 'mus.doMi', { corpo: 8, tinta: 'blu' }), N(100, 227, 'mus.dueToniMaggiore', { corpo: 8, tinta: 'blu' }));
  p.push(S(290, 214, 'mus.laDo', { corpo: 8, tinta: 'rosso' }), N(290, 227, 'mus.tonoEMezzoMinore', { corpo: 8, tinta: 'rosso' }));
  p.push(N(190, 250, 'mus.terzaDecide', { corpo: 8 }));
  registra('mus-accordi', fig(380, 258, p, 'mus.accordiDid'));
}

// ---------------------------------------------------------------------------
// 11. Dinamica e andamento
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.comeSuonare', { corpo: 9 }));
  // La dinamica: cinque gradini di volume, poi le forcelle.
  p.push(S(98, 30, 'mus.dinamica', { corpo: 9, tinta: 'rosso' }));
  ['pp', 'p', 'mf', 'f', 'ff'].forEach((s, i) => {
    const x = 34 + 32 * i;
    p.push(box(x - 9, 102 - (10 + 11 * i), x + 9, 102, 'pienoRosso', 'rosso', 1));
    p.push(L(x, 114, s, { corsivo: true, peso: 'forte', corpo: 10, tinta: 'rosso' }));
  });
  p.push(L(98, 128, 'pianissimo … fortissimo', { corpo: 7, corsivo: true }));
  p.push({ t: 'poly', punti: [P(150, 142), P(46, 148), P(150, 154)], bordo: 'rosso', spessore: 1.3, chiusa: false });
  p.push(N(98, 164, 'mus.crescendo', { corpo: 7 }));
  p.push({ t: 'poly', punti: [P(46, 176), P(150, 182), P(46, 188)], bordo: 'rosso', spessore: 1.3, chiusa: false });
  p.push(N(98, 198, 'mus.diminuendo', { corpo: 7 }));
  // L'andamento: lo stesso tratto di tempo, con più o meno battiti.
  p.push(S(285, 30, 'mus.andamento', { corpo: 9, tinta: 'blu' }));
  const andamenti: [string, string, number][] = [['adagio', 'mus.lento', 2], ['andante', 'mus.passoTranquillo', 3], ['moderato', 'mus.medio', 4], ['allegro', 'mus.vivace', 6], ['presto', 'mus.moltoVeloce', 8]];
  andamenti.forEach(([nome, spiega, battiti], i) => {
    const y = 50 + 26 * i;
    p.push(L(204, y - 5, nome, { corsivo: true, peso: 'forte', corpo: 8.5, ancora: 'inizio', tinta: 'blu' }), N(204, y + 6, spiega, { corpo: 6.5, ancora: 'inizio' }));
    p.push(R(298, y, 368, y, 'tenue', 0.5));
    for (let b = 0; b < battiti; b++) p.push({ t: 'cerchio', c: P(decimo(298 + ((b + 0.5) * 70) / battiti), y), r: 2.6, riempi: 'blu', bordo: 'blu', spessore: 0.5 });
  });
  p.push(N(290, 176, 'mus.piuBattiti', { corpo: 6.5 }));
  p.push(R(10, 208, 370, 208));
  // L'articolazione: legato e staccato, sul rigo.
  const r: Rigo = { x0: 10, x1: 370, y: 258, sp: 6, chiave: 'violino' };
  const frase = ['A4', 'B4', 'C5', 'B4'].map(nota);
  const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
  const xl = [64, 94, 124, 154];
  const xs = [234, 264, 294, 324];
  frase.forEach((n, i) => {
    musica.push(...scriviNota(r, xl[i], n, 'semiminima', { gambo: 'giu' }), ...scriviNota(r, xs[i], n, 'semiminima', { gambo: 'giu' }));
    musica.push({ t: 'cerchio', c: P(xs[i], decimo(yDi(r, posizione(n, 'violino')) - 6.5)), r: 1.4, riempi: 'base' });
  });
  const yAlto = Math.min(...frase.map((n) => yDi(r, posizione(n, 'violino')))) - 8;
  musica.push({ t: 'path', d: `M${xl[0]} ${decimo(yAlto + 3)}Q${(xl[0] + xl[3]) / 2} ${decimo(yAlto - 9)} ${xl[3]} ${decimo(yAlto + 3)}`, bordo: 'verde', spessore: 1.4 });
  musica.push(...stanghetta(194, r), ...stanghetta(354, r, true));
  p.push(...componi(musica));
  p.push(N(110, 220, 'mus.legato', { corpo: 7.5, tinta: 'verde' }), N(280, 220, 'mus.staccato', { corpo: 7.5, tinta: 'verde' }));
  registra('mus-dinamica', fig(380, 286, p, 'mus.dinamicaDid'));
}

// ---------------------------------------------------------------------------
// 12. Le famiglie dell'orchestra
// ---------------------------------------------------------------------------
// Uno spicchio di corona circolare, da a0 ad a1 gradi (0 a destra, 90 in
// basso, come in SVG): la parte alta va da 180 a 360.
function settore(c: Punto, r0: number, r1: number, a0: number, a1: number): string {
  const pt = (r: number, a: number): string => `${decimo(c.x + r * Math.cos((a * Math.PI) / 180))} ${decimo(c.y + r * Math.sin((a * Math.PI) / 180))}`;
  const grande = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(r1, a0)}A${r1} ${r1} 0 ${grande} 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 ${grande} 0 ${pt(r0, a0)}Z`;
}
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.quattroFamiglie', { corpo: 9 }));
  // Come nasce il suono in ogni famiglia, con i suoi strumenti.
  const famiglie: [string, Tinta, Tinta][] = [['mus.archiSuono', 'pieno', 'blu'], ['mus.legniSuono', 'pienoVerde', 'verde'], ['mus.ottoniSuono', 'pienoOcra', 'ocra'], ['mus.percussioniSuono', 'pienoRosso', 'rosso']];
  famiglie.forEach(([k, riempi, bordo], i) => {
    const y = 26 + 12 * i;
    p.push(box(14, y - 4, 22, y + 4, riempi, bordo, 1), N(28, y, k, { corpo: 7, ancora: 'inizio' }));
  });
  p.push(N(190, 76, 'mus.piuGrandeGrave', { corpo: 7.5, tinta: 'viola' }));
  // La pianta: il direttore al centro, poi archi, legni, ottoni e percussioni.
  const c = P(190, 268);
  p.push({ t: 'path', d: settore(c, 144, 178, 180, 360), riempi: 'pienoRosso', bordo: 'rosso', spessore: 1 });
  p.push({ t: 'path', d: settore(c, 112, 144, 180, 360), riempi: 'pienoOcra', bordo: 'ocra', spessore: 1 });
  p.push({ t: 'path', d: settore(c, 80, 112, 180, 330), riempi: 'pienoVerde', bordo: 'verde', spessore: 1 });
  p.push({ t: 'path', d: settore(c, 80, 112, 330, 360), riempi: 'pieno', bordo: 'blu', spessore: 1 });
  const archi: [string, number, number][] = [['mus.violiniPrimi', 180, 225], ['mus.violiniSecondi', 225, 270], ['mus.viole', 270, 315], ['mus.violoncelli', 315, 360]];
  for (const [, a0, a1] of archi) {
    p.push({ t: 'path', d: settore(c, 30, 80, a0, a1), riempi: 'pieno', bordo: 'blu', spessore: 1 });
  }
  for (const [k, a0, a1] of archi) {
    // Gli spicchi di lato sono bassi e larghi, quelli in mezzo alti e stretti:
    // la scritta sta più vicina al centro nei primi, più lontana nei secondi.
    const m = (((a0 + a1) / 2) * Math.PI) / 180;
    const r = a0 === 180 || a1 === 360 ? 54 : 62;
    p.push(N(decimo(c.x + r * Math.cos(m)), decimo(c.y + r * Math.sin(m)), k, { corpo: 6.5, tinta: 'blu' }));
  }
  p.push(S(190, c.y - 161, 'mus.percussioni', { corpo: 8, tinta: 'rosso' }), S(190, c.y - 128, 'mus.ottoni', { corpo: 8, tinta: 'ocra' }), S(190, c.y - 96, 'mus.legni', { corpo: 8, tinta: 'verde' }));
  // I contrabbassi, dietro i violoncelli: il nome sta fuori, con una linea.
  p.push(R(284, 247, 297, 276, 'blu', 0.8), N(300, 282, 'mus.contrabbassi', { corpo: 6.5, tinta: 'blu', ancora: 'inizio' }));
  p.push({ t: 'cerchio', c: P(190, 262), r: 5, riempi: 'ocra', bordo: 'ocra', spessore: 0.6 }, N(190, 282, 'mus.direttore', { corpo: 7 }));
  registra('mus-famiglie', fig(380, 290, p, 'mus.famiglieDid'));
}

// ---------------------------------------------------------------------------
// 13. Cordofoni, aerofoni, membranofoni, idiofoni (ed elettrofoni)
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 12, 'mus.cheCosaVibra', { corpo: 10.5 }));
  const y = 54;
  // Che cosa vibra, disegnato: una corda, l'aria in un tubo, una pelle tesa,
  // il corpo intero di un triangolo, un circuito.
  const corda = (x: number): Prim[] => [
    { t: 'path', d: `M${x - 26} ${y}Q${x} ${y - 13} ${x + 26} ${y}Q${x} ${y + 13} ${x - 26} ${y}Z`, bordo: 'blu', spessore: 0.8, tratteggio: true },
    R(x - 26, y, x + 26, y, 'blu', 1.6),
    { t: 'cerchio', c: P(x - 28, y), r: 2.6, riempi: 'blu' }, { t: 'cerchio', c: P(x + 28, y), r: 2.6, riempi: 'blu' },
  ];
  const tubo = (x: number): Prim[] => [
    R(x - 28, y - 9, x + 28, y - 9, 'verde', 1.6), R(x - 28, y + 9, x + 28, y + 9, 'verde', 1.6),
    { t: 'path', d: sinusoide(x - 24, x + 24, y, 4.5, 2), bordo: 'verde', spessore: 1.2 },
  ];
  const tamburo = (x: number): Prim[] => [
    { t: 'path', d: `M${x - 22} ${y - 4}V${y + 14}A22 6 0 0 0 ${x + 22} ${y + 14}V${y - 4}`, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 },
    { t: 'ellisse', c: P(x, y - 4), rx: 22, ry: 6, riempi: 'ocra', bordo: 'ocra', spessore: 1 },
    { t: 'path', d: `M${x - 10} ${y - 16}Q${x} ${y - 22} ${x + 10} ${y - 16}M${x - 17} ${y - 22}Q${x} ${y - 30} ${x + 17} ${y - 22}`, bordo: 'ocra', spessore: 1 },
  ];
  const triangolo = (x: number): Prim[] => [
    { t: 'poly', punti: [P(x - 3, y - 20), P(x - 18, y + 12), P(x + 18, y + 12), P(x + 4, y - 17)], bordo: 'viola', spessore: 2.4, chiusa: false },
    { t: 'path', d: `M${x - 25} ${y - 8}Q${x - 31} ${y} ${x - 25} ${y + 8}M${x + 25} ${y - 8}Q${x + 31} ${y} ${x + 25} ${y + 8}`, bordo: 'viola', spessore: 1 },
  ];
  const sintetizzatore = (x: number): Prim[] => [
    box(x - 28, y - 2, x + 28, y + 16, 'pienoRosso', 'rosso', 1.2),
    { t: 'path', d: `M${x - 28} ${y + 6}H${x + 28}` + [1, 2, 3, 4, 5, 6, 7].map((i) => `M${x - 28 + 7 * i} ${y + 6}V${y + 16}`).join(''), bordo: 'rosso', spessore: 0.7 },
    fulmine(P(x, y - 16), 18),
  ];
  const classi: [string, string, string, string, Tinta, (x: number) => Prim[]][] = [
    ['mus.cordofoni', 'mus.vibraCorda', 'mus.esCordofoni1', 'mus.esCordofoni2', 'blu', corda],
    ['mus.aerofoni', 'mus.vibraAria', 'mus.esAerofoni1', 'mus.esAerofoni2', 'verde', tubo],
    ['mus.membranofoni', 'mus.vibraMembrana', 'mus.esMembranofoni1', 'mus.esMembranofoni2', 'ocra', tamburo],
    ['mus.idiofoni', 'mus.vibraCorpo', 'mus.esIdiofoni1', 'mus.esIdiofoni2', 'viola', triangolo],
    ['mus.elettrofoni', 'mus.vibraElettronica', 'mus.esElettrofoni1', 'mus.esElettrofoni2', 'rosso', sintetizzatore],
  ];
  classi.forEach(([nome, vibra, es1, es2, tinta, icona], i) => {
    const x = 42 + 74 * i;
    p.push(...icona(x));
    p.push(S(x, 88, nome, { corpo: 8, tinta }), N(x, 100, vibra, { corpo: 7, tinta }));
    p.push(N(x, 114, es1, { corpo: 6.5 }), N(x, 124, es2, { corpo: 6.5 }));
  });
  // L'esempio della lezione: il pianoforte. I martelletti colpiscono, ma a
  // vibrare sono le corde.
  p.push(box(16, 138, 364, 198, 'pieno', 'blu', 1));
  p.push({ t: 'path', d: 'M28 152Q55 145 82 152Q55 159 28 152Z', bordo: 'blu', spessore: 0.7, tratteggio: true }, R(28, 152, 82, 152, 'blu', 1.6));
  p.push(box(48, 156, 62, 164, 'grigio', 'grigio', 1), R(55, 164, 55, 190, 'grigio', 2));
  p.push(N(96, 154, 'mus.pianoMartelletti', { corpo: 7.5, ancora: 'inizio' }));
  p.push(S(96, 168, 'mus.pianoCorde', { corpo: 8, ancora: 'inizio', tinta: 'blu' }));
  p.push(N(96, 186, 'mus.piattiDoppio', { corpo: 6.5, ancora: 'inizio' }));
  registra('mus-classificazione', fig(380, 206, p, 'mus.classificazioneDid'));
}

// ---------------------------------------------------------------------------
// 14. La voce e il coro
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.voceTitolo', { corpo: 9 }));
  // A sinistra, dal basso in alto: l'aria sale dai polmoni, fa vibrare le
  // corde vocali, e bocca, naso e gola fanno da cassa di risonanza.
  const xc = 80;
  p.push(box(14, 26, 146, 74, 'pieno', 'blu', 1));
  p.push(S(xc, 36, 'mus.boccaNasoGola', { corpo: 7.5, tinta: 'blu' }), N(xc, 49, 'mus.cassaRisonanza', { corpo: 7 }), N(xc, 63, 'mus.comeChitarra', { corpo: 6.5 }));
  p.push(F(xc, 100, xc, 78, 'base', 1.4));
  p.push(box(14, 102, 146, 134, 'pienoVerde', 'verde', 1));
  p.push(S(xc, 112, 'mus.cordeVocali', { corpo: 7.5, tinta: 'verde' }), N(xc, 125, 'mus.vibrano', { corpo: 7 }));
  p.push(F(xc, 160, xc, 138, 'base', 1.4));
  p.push(box(14, 162, 146, 236, 'pienoRosso', 'rosso', 1));
  p.push(S(xc, 172, 'mus.polmoni', { corpo: 7.5, tinta: 'rosso' }), N(xc, 185, 'mus.ariaSale', { corpo: 7 }));
  p.push({ t: 'path', d: `M${xc} 194V203M${xc} 203L${xc - 9} 208M${xc} 203L${xc + 9} 208`, bordo: 'rosso', spessore: 1.6 });
  p.push({ t: 'ellisse', c: P(xc - 16, 216), rx: 11, ry: 14, riempi: 'rosa', bordo: 'rosso', spessore: 1 }, { t: 'ellisse', c: P(xc + 16, 216), rx: 11, ry: 14, riempi: 'rosa', bordo: 'rosso', spessore: 1 });
  // A destra: dove canta ogni voce, sopra una tastiera vera (estensioni
  // tipiche). Le quattro voci del coro hanno il bordo più spesso.
  const k = tastiera(164, 198, 7.6, 34, nota('E2'), nota('C6'));
  const voci: [string, string, Tinta, Tinta, boolean][] = [
    ['mus.soprano', 'soprano', 'pienoRosso', 'rosso', true], ['mus.mezzosoprano', 'mezzosoprano', 'pienoRosso', 'rosso', false],
    ['mus.contralto', 'contralto', 'pienoRosso', 'rosso', true], ['mus.tenore', 'tenore', 'pieno', 'blu', true],
    ['mus.baritono', 'baritono', 'pieno', 'blu', false], ['mus.basso', 'basso', 'pieno', 'blu', true],
  ];
  voci.forEach(([nome, voce, riempi, bordo, coro], i) => {
    const [da, a] = DATI.voci[voce].map(nota);
    const y = 34 + 22 * i;
    const x0 = k.tasto(da).cx;
    const x1 = k.tasto(a).cx;
    p.push(box(x0, y - 8, x1, y + 8, riempi, bordo, coro ? 1.8 : 0.8), S((x0 + x1) / 2, y, nome, { corpo: 7.5, tinta: bordo, peso: coro ? 'forte' : 'normale' }));
  });
  p.push(N(267, 168, 'mus.coroQuattro', { corpo: 7 }), N(267, 182, 'mus.estensioniTipiche', { corpo: 6.5, corsivo: true }));
  p.push(...k.prims);
  p.push(N(164, 244, 'mus.piuGrave', { corpo: 7, ancora: 'inizio' }), N(369, 244, 'mus.piuAcuto', { corpo: 7, ancora: 'fine' }));
  registra('mus-voce', fig(380, 252, p, 'mus.voceDid'));
}

// ---------------------------------------------------------------------------
// 15. Dal Medioevo al Rinascimento
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.nomiDaInno', { corpo: 9 }));
  p.push(N(98, 26, 'mus.guidoArezzo', { corpo: 7 }));
  // Ogni verso dell'inno a san Giovanni comincia un gradino più su: le sei
  // prime sillabe danno il nome a sei note.
  const r: Rigo = { x0: 10, x1: 190, y: 90, sp: 7, chiave: 'violino' };
  const sillabe = ['UT', 'RE', 'MI', 'FA', 'SOL', 'LA'];
  const musica: Prim[] = [pentagramma(r), ...chiave(14, r)];
  ['C4', 'D4', 'E4', 'F4', 'G4', 'A4'].map(nota).forEach((n, i) => musica.push(...scriviNota(r, 56 + 24 * i, n, 'semibreve', { tinta: 'rosso' })));
  p.push(...componi(musica));
  sillabe.forEach((s, i) => p.push(L(56 + 24 * i, 112, s, { peso: 'forte', tinta: 'rosso', corpo: 8 })));
  const versi: [string, string][] = [['UT', 'Ut queant laxis'], ['RE', 'Resonare fibris'], ['MI', 'Mira gestorum'], ['FA', 'Famuli tuorum'], ['SOL', 'Solve polluti'], ['LA', 'Labii reatum'], ['SI', 'Sancte Iohannes']];
  versi.forEach(([s, v], i) => {
    const y = 30 + 12 * i;
    p.push(L(206, y, s, { peso: 'forte', tinta: i < 6 ? 'rosso' : 'viola', corpo: 7.5, ancora: 'inizio' }), L(232, y, v, { corsivo: true, corpo: 7.5, ancora: 'inizio' }));
  });
  p.push(N(286, 120, 'mus.utDo', { corpo: 6.5 }), N(286, 131, 'mus.siDopo', { corpo: 6.5, tinta: 'viola' }));
  p.push(R(10, 142, 370, 142));
  // In basso: la monodia del canto gregoriano, una sola linea senza gambi
  // come nelle trascrizioni, e la polifonia, due voci che vanno per conto loro.
  p.push(S(98, 154, 'mus.monodia', { corpo: 8, tinta: 'verde' }), N(98, 166, 'mus.unaLinea', { corpo: 6.5 }));
  const r1: Rigo = { x0: 10, x1: 186, y: 222, sp: 6, chiave: 'violino' };
  const m1: Prim[] = [pentagramma(r1), ...chiave(14, r1)];
  ['D4', 'F4', 'G4', 'A4', 'G4', 'F4', 'E4', 'D4'].map(nota).forEach((n, i) => m1.push(testa(P(52 + 17 * i, yDi(r1, posizione(n, 'violino'))), 6, 'piena', 'verde')));
  p.push(...componi(m1));
  p.push(S(284, 154, 'mus.polifonia', { corpo: 8, tinta: 'blu' }), N(284, 166, 'mus.piuLinee', { corpo: 6.5 }));
  const r2: Rigo = { x0: 196, x1: 372, y: 222, sp: 6, chiave: 'violino' };
  const m2: Prim[] = [pentagramma(r2), ...chiave(200, r2)];
  const alta: [string, Valore][] = [['C5', 'minima'], ['B4', 'semiminima'], ['A4', 'semiminima']];
  const bassa: [string, Valore][] = [['F4', 'semiminima'], ['E4', 'semiminima'], ['D4', 'minima']];
  const xt = (t: number): number => 240 + t * 30;
  battuta(alta.map(([, v]) => ({ v })), [4, 4]).forEach((t, i) => m2.push(...scriviNota(r2, xt(t), nota(alta[i][0]), alta[i][1], { gambo: 'su', tinta: 'blu' })));
  battuta(bassa.map(([, v]) => ({ v })), [4, 4]).forEach((t, i) => m2.push(...scriviNota(r2, xt(t), nota(bassa[i][0]), bassa[i][1], { gambo: 'giu', tinta: 'rosso' })));
  m2.push(...stanghetta(366, r2));
  p.push(...componi(m2));
  p.push(N(98, 258, 'mus.gregoriano', { corpo: 7 }), N(284, 258, 'mus.palestrina', { corpo: 7 }));
  p.push(N(190, 274, 'mus.armoniaNasce', { corpo: 7.5 }));
  registra('mus-medioevo-rinascimento', fig(380, 282, p, 'mus.medioevoDid'));
}

// ---------------------------------------------------------------------------
// 16. Barocco e Classicismo
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.baroccoClassicismo', { corpo: 9 }));
  // La linea del tempo in scala, con i due periodi e le vite dei compositori.
  const X = scalaTempo(40, 360, 1560, 1840);
  const [b0, b1] = DATI.barocco;
  const [c0, c1] = DATI.classicismo;
  p.push(fascia(X, 32, 16, b0, b1, 'pienoOcra', 'ocra'), S((X(b0) + X(b1)) / 2, 32, 'mus.barocco', { corpo: 8, tinta: 'ocra' }));
  p.push(fascia(X, 32, 16, c0, c1, 'pieno', 'blu'), S((X(c0) + X(c1)) / 2, 32, 'mus.classicismo', { corpo: 8, tinta: 'blu' }));
  const righe: [string, string, Tinta, boolean][] = [
    ['monteverdi', 'Monteverdi', 'ocra', true], ['vivaldi', 'Vivaldi', 'ocra', true], ['bach', 'Bach', 'ocra', true], ['handel', 'mus.handel', 'ocra', true],
    ['haydn', 'Haydn', 'blu', true], ['mozart', 'Mozart', 'blu', true], ['beethoven', 'Beethoven', 'viola', false],
  ];
  righe.forEach(([chiaveDati, nome, tinta, destra], i) => {
    const [n, m] = DATI.compositori[chiaveDati];
    const y = 60 + 18 * i;
    p.push(fascia(X, y, 9, n, m, tinta, tinta));
    const op: OpScritta = { corpo: 8, tinta, ancora: destra ? 'inizio' : 'fine' };
    const x = destra ? X(m) + 8 : X(n) - 8;
    p.push(nome.startsWith('mus.') ? S(x, y, nome, op) : L(x, y, nome, { ...op, peso: 'forte' }));
  });
  // L'Orfeo di Monteverdi, la prima grande opera.
  p.push({ t: 'cerchio', c: P(X(DATI.orfeo), 60), r: 3.2, riempi: 'rosso', bordo: 'rosso', spessore: 0.6 }, N(X(DATI.orfeo), 47, 'mus.orfeo', { corpo: 7, tinta: 'rosso' }));
  // Bach muore nel 1750, Mozart nasce nel 1756: sei anni.
  const morteBach = DATI.compositori.bach[1];
  const nascitaMozart = DATI.compositori.mozart[0];
  p.push({ t: 'cerchio', c: P(X(morteBach), 60 + 36), r: 3, riempi: 'rosso', bordo: 'rosso', spessore: 0.6 }, { t: 'cerchio', c: P(X(nascitaMozart), 60 + 90), r: 3, riempi: 'rosso', bordo: 'rosso', spessore: 0.6 });
  p.push(...asseTempo(X, 196, 1560, 1840, [1600, 1650, 1700, 1750, 1800], { corpo: 8 }));
  p.push(R(X(morteBach), 220, X(morteBach), 232, 'rosso', 1.2), R(X(nascitaMozart), 220, X(nascitaMozart), 232, 'rosso', 1.2), R(X(morteBach), 226, X(nascitaMozart), 226, 'rosso', 1.2));
  p.push(N(X(nascitaMozart) + 6, 226, 'mus.seiAnni', { corpo: 7.5, tinta: 'rosso', ancora: 'inizio' }));
  registra('mus-barocco-classicismo', fig(380, 240, p, 'mus.baroccoDid'));
}

// ---------------------------------------------------------------------------
// 17. Romanticismo e Novecento
// ---------------------------------------------------------------------------
{
  const p: Prim[] = [];
  p.push(S(190, 10, 'mus.romanticismoNovecento', { corpo: 9 }));
  const X = scalaTempo(40, 360, 1800, 2000);
  p.push(fascia(X, 32, 16, 1800, 1900, 'pienoOcra', 'ocra'), S(X(1850), 32, 'mus.ottocento', { corpo: 8, tinta: 'ocra' }));
  p.push(fascia(X, 32, 16, 1900, 2000, 'pienoViola', 'viola'), S(X(1950), 32, 'mus.novecento', { corpo: 8, tinta: 'viola' }));
  // Le vite, in scala. Tre gruppi: il pianoforte, l'opera, chi va oltre il
  // sistema delle tonalità.
  const righe: [string, string, Tinta][] = [
    ['chopin', 'Chopin', 'blu'], ['schumann', 'Schumann', 'blu'], ['liszt', 'Liszt', 'blu'], ['verdi', 'Verdi', 'rosso'], ['wagner', 'Wagner', 'rosso'],
    ['debussy', 'Debussy', 'viola'], ['schonberg', 'mus.schonberg', 'viola'], ['stravinskij', 'mus.stravinskij', 'viola'],
  ];
  righe.forEach(([chiaveDati, nome, tinta], i) => {
    const [n, m] = DATI.compositori[chiaveDati];
    const y = 56 + 15 * i;
    p.push(fascia(X, y, 8, n, m, tinta, tinta));
    const op: OpScritta = { corpo: 8, tinta, ancora: 'inizio' };
    p.push(nome.startsWith('mus.') ? S(X(m) + 5, y, nome, op) : L(X(m) + 5, y, nome, { ...op, peso: 'forte' }));
  });
  // Verdi e Wagner: nati nello stesso anno.
  const anno = DATI.compositori.verdi[0];
  if (DATI.compositori.wagner[0] !== anno) throw new Error('Verdi e Wagner nascono nello stesso anno');
  p.push(R(X(anno), 56 + 45 - 6, X(anno), 56 + 60 + 6, 'rosso', 1.2, true));
  p.push(...asseTempo(X, 186, 1800, 2000, [1800, 1850, 1900, 1950, 2000], { corpo: 8 }));
  const gruppi: [string, Tinta, number][] = [['mus.gruppoPiano', 'blu', 40], ['mus.gruppoOpera', 'rosso', 140], ['mus.gruppoOltre', 'viola', 240]];
  for (const [k, tinta, x] of gruppi) p.push(box(x, 210, x + 9, 218, tinta, tinta, 1), N(x + 14, 214, k, { corpo: 7, ancora: 'inizio', tinta }));
  p.push(N(190, 230, 'mus.nati1813', { corpo: 7.5, tinta: 'rosso' }));
  // La dodecafonia: le dodici note dell'ottava, tutte uguali.
  const k = tastiera(20, 240, 14, 30, nota('C4'), nota('B4'));
  p.push(...k.prims);
  for (const t of k.tasti) p.push({ t: 'cerchio', c: P(t.cx, t.nero ? t.y1 - 6 : t.y1 - 6), r: t.nero ? 2.2 : 2.8, riempi: t.nero ? 'chiaro' : 'viola', bordo: t.nero ? 'chiaro' : 'viola', spessore: 0.5 });
  if (k.tasti.length !== 12) throw new Error('un’ottava ha dodici tasti, sette bianchi e cinque neri');
  p.push(S(128, 249, 'mus.dodecafonia1', { corpo: 7.5, ancora: 'inizio', tinta: 'viola' }), N(128, 262, 'mus.dodecafonia2', { corpo: 7.5, ancora: 'inizio' }));
  registra('mus-romanticismo-novecento', fig(380, 278, p, 'mus.romanticismoDid'));
}
