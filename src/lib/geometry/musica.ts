// La musica: i suoni, le durate e i segni che li scrivono.
//
// Qui non si disegna « a occhio ». Una nota è un nome con un'ottava (C4 è il
// Do centrale), e dal nome si ricava tutto il resto: il gradino che occupa
// sul pentagramma, i semitoni che la separano da un'altra nota, l'intervallo
// che fa con lei. Così una figura non può mettere un La dove la chiave dice
// Do, contare una quinta di quattro note o dare a una battuta di 4/4 cinque
// tempi: gli attrezzi lo rifiutano invece di disegnarlo.
//
// I segni sono tracciati SVG veri, misurati in interlinee (lo spazio fra due
// righe del pentagramma). La chiave di violino è il disegno di pubblico
// dominio di Wikimedia Commons (File:GClef.svg, « ineligible for copyright »),
// riscritto in comandi assoluti e in interlinee; la chiave di basso, le teste,
// le codette, le pause e le alterazioni sono disegnate qui.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const d2 = (v: number): number => Math.round(v * 100) / 100;
const N1 = (v: number): string => String(d1(v));
const N2 = (v: number): string => String(d2(v));

// ---------------------------------------------------------------------------
// I suoni
// ---------------------------------------------------------------------------

export const LETTERE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Lettera = (typeof LETTERE)[number];
export type Nota = { lettera: Lettera; ottava: number; alterazione: -1 | 0 | 1 };
// I semitoni di ogni nota naturale sopra il Do: fra Mi e Fa e fra Si e Do il
// passo è di un semitono solo, perché lì la tastiera non ha tasti neri.
const SEMITONI_NATURALI = [0, 2, 4, 5, 7, 9, 11];
// Il nome di ogni nota nelle quattro lingue (Do, Do, C, C … Si, Si, H, B).
export const NOMI_NOTE: Record<Lettera, string> = {
  C: 'mus.do', D: 'mus.re', E: 'mus.mi', F: 'mus.fa', G: 'mus.sol', A: 'mus.la', B: 'mus.si',
};

// « C4 », « F#4 », « Bb3 »: la lettera, l'alterazione, l'ottava (C4 è il Do
// centrale del pianoforte).
export function nota(s: string): Nota {
  const m = /^([A-G])(#|b)?(\d)$/.exec(s);
  if (!m) throw new Error(`la nota « ${s} » si scrive come C4, F#4 o Bb3`);
  return { lettera: m[1] as Lettera, ottava: Number(m[3]), alterazione: m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0 };
}
export const scritta = (n: Nota): string => `${n.lettera}${n.alterazione === 1 ? '#' : n.alterazione === -1 ? 'b' : ''}${n.ottava}`;
// Il gradino: quante note naturali sopra il Do dell'ottava 0. Le alterazioni
// non cambiano il gradino (Do e Do diesis stanno sulla stessa riga).
export const gradino = (n: Nota): number => n.ottava * 7 + LETTERE.indexOf(n.lettera);
// Il semitono, contato come i tasti del pianoforte (C4 = 60).
export const semitono = (n: Nota): number => 12 * (n.ottava + 1) + SEMITONI_NATURALI[LETTERE.indexOf(n.lettera)] + n.alterazione;
export const semitoniFra = (a: Nota, b: Nota): number => semitono(b) - semitono(a);

// La nota che sta « lettere » nomi più su e « semitoni » semitoni più su:
// la terza di un accordo, il gradino dopo di una scala.
export function sopra(n: Nota, lettere: number, semitoni: number): Nota {
  const g = gradino(n) + lettere;
  const naturale: Nota = { lettera: LETTERE[g % 7], ottava: Math.floor(g / 7), alterazione: 0 };
  const alterazione = semitono(n) + semitoni - semitono(naturale);
  if (alterazione < -1 || alterazione > 1) {
    throw new Error(`da ${scritta(n)}, ${lettere} nomi e ${semitoni} semitoni più su chiedono un’alterazione doppia`);
  }
  return { ...naturale, alterazione: alterazione as -1 | 0 | 1 };
}

// L'intervallo: si contano i nomi delle note, quella di partenza e quella di
// arrivo comprese. Da Do a Sol: Do, Re, Mi, Fa, Sol = 5, una quinta. I passi
// invece sono 4: chi conta i passi sbaglia di uno, come avverte la lezione.
export const intervallo = (a: Nota, b: Nota): number => Math.abs(gradino(b) - gradino(a)) + 1;
export const passi = (a: Nota, b: Nota): number => Math.abs(gradino(b) - gradino(a));
export const NOMI_INTERVALLI = [
  'mus.unisono', 'mus.seconda', 'mus.terza', 'mus.quarta', 'mus.quinta', 'mus.sesta', 'mus.settima', 'mus.ottava',
] as const;
export function nomeIntervallo(numero: number): string {
  if (!Number.isInteger(numero) || numero < 1 || numero > 8) throw new Error(`un intervallo dentro l’ottava va da 1 a 8, non ${numero}`);
  return NOMI_INTERVALLI[numero - 1];
}

// La ricetta della scala maggiore, in semitoni: tono, tono, semitono, tono,
// tono, tono, semitono.
export const RICETTA_MAGGIORE = [2, 2, 1, 2, 2, 2, 1] as const;
export function scalaMaggiore(tonica: Nota): Nota[] {
  const out = [tonica];
  for (const passo of RICETTA_MAGGIORE) out.push(sopra(out[out.length - 1], 1, passo));
  return out;
}
// Le distanze fra una nota e la seguente, in semitoni.
export function distanze(note: Nota[]): number[] {
  return note.slice(1).map((n, i) => semitoniFra(note[i], n));
}

// La triade: primo, terzo e quinto grado, presi a salti di terza. La terza
// maggiore sta a 4 semitoni (due toni), la minore a 3 (un tono e mezzo); la
// quinta, in entrambe, a 7.
export function triade(fondamentale: Nota, tipo: 'maggiore' | 'minore'): Nota[] {
  return [fondamentale, sopra(fondamentale, 2, tipo === 'maggiore' ? 4 : 3), sopra(fondamentale, 4, 7)];
}
export function tipoDiTriade(note: Nota[]): 'maggiore' | 'minore' {
  if (note.length !== 3) throw new Error('una triade ha tre note');
  const [a, b, c] = note;
  if (intervallo(a, b) !== 3 || intervallo(a, c) !== 5 || semitoniFra(a, c) !== 7) {
    throw new Error(`${note.map(scritta).join(' ')} non è una triade a salti di terza`);
  }
  const t = semitoniFra(a, b);
  if (t === 4) return 'maggiore';
  if (t === 3) return 'minore';
  throw new Error(`una terza di ${t} semitoni non è né maggiore né minore`);
}

// ---------------------------------------------------------------------------
// Le durate
// ---------------------------------------------------------------------------

// Ogni figura vale la metà della precedente. In 4/4 il quarto vale un tempo.
export const VALORI = ['semibreve', 'minima', 'semiminima', 'croma', 'semicroma'] as const;
export type Valore = (typeof VALORI)[number];
export const quarti = (v: Valore, punto = false): number => (4 / 2 ** VALORI.indexOf(v)) * (punto ? 1.5 : 1);
export type Figurina = { v: Valore; punto?: boolean; pausa?: boolean };
// Dove comincia ogni figura di una battuta, in tempi. La somma deve fare
// esattamente il numero in alto del tempo: è la regola della lezione.
export function battuta(figure: Figurina[], tempo: [number, number]): number[] {
  const [sopraT, sotto] = tempo;
  if (sotto !== 4) throw new Error('qui i tempi sono in quarti: 2/4, 3/4, 4/4');
  const inizi: number[] = [];
  let t = 0;
  for (const f of figure) { inizi.push(t); t += quarti(f.v, f.punto); }
  if (Math.abs(t - sopraT) > 1e-9) throw new Error(`una battuta di ${sopraT}/${sotto} dura ${sopraT} tempi, non ${t}`);
  return inizi;
}
// I secondi che durano « battiti » battiti a una certa velocità (BPM).
export function secondi(battiti: number, bpm: number): number {
  if (!(bpm > 0)) throw new Error('i battiti al minuto sono più di zero');
  return (battiti * 60) / bpm;
}

// ---------------------------------------------------------------------------
// Il pentagramma
// ---------------------------------------------------------------------------

export type Chiave = 'violino' | 'basso';
// La nota sulla prima riga (quella in basso): Mi4 in chiave di violino, Sol2
// in chiave di basso. Da qui la seconda riga è il Sol in chiave di violino e
// la quarta il Fa in chiave di basso, come dice la lezione.
const PRIMA_RIGA: Record<Chiave, Nota> = { violino: nota('E4'), basso: nota('G2') };
// Un rigo: dove comincia e finisce, l'altezza della prima riga (in basso) e
// l'interlinea, cioè la distanza fra due righe.
export type Rigo = { x0: number; x1: number; y: number; sp: number; chiave: Chiave };

// La posizione di una nota: 0 = prima riga, 1 = primo spazio, 2 = seconda
// riga … 8 = quinta riga. Sotto lo zero e sopra l'otto servono i tagli.
export const posizione = (n: Nota, chiave: Chiave): number => gradino(n) - gradino(PRIMA_RIGA[chiave]);
export const yDi = (r: Rigo, pos: number): number => r.y - (pos * r.sp) / 2;
// Riga o spazio, contati dal basso come nella lezione; fuori dal rigo, null.
export function rigaOSpazio(pos: number): { tipo: 'riga' | 'spazio'; numero: number } | null {
  if (!Number.isInteger(pos) || pos < 0 || pos > 8) return null;
  return pos % 2 === 0 ? { tipo: 'riga', numero: pos / 2 + 1 } : { tipo: 'spazio', numero: (pos + 1) / 2 };
}
// La nota scritta in una posizione, con una chiave.
export function notaIn(pos: number, chiave: Chiave): Nota {
  const g = gradino(PRIMA_RIGA[chiave]) + pos;
  return { lettera: LETTERE[g % 7], ottava: Math.floor(g / 7), alterazione: 0 };
}
// Le posizioni dei tagli addizionali che servono a una nota.
export function tagli(pos: number): number[] {
  const out: number[] = [];
  for (let p = -2; p >= pos; p -= 2) out.push(p);
  for (let p = 10; p <= pos; p += 2) out.push(p);
  return out;
}

// Le cinque righe, in un tracciato solo.
export function pentagramma(r: Rigo, tinta: Tinta = 'base'): Prim {
  if (!(r.x1 > r.x0) || !(r.sp > 0)) throw new Error('un rigo va da sinistra a destra e ha un’interlinea positiva');
  const d = [0, 2, 4, 6, 8].map((pos) => `M${N1(r.x0)} ${N1(yDi(r, pos))}H${N1(r.x1)}`).join('');
  return { t: 'path', d, bordo: tinta, spessore: d2(Math.max(0.6, 0.12 * r.sp)) };
}

// La chiave di violino di Wikimedia Commons, in interlinee: x da sinistra,
// y dalla riga del Sol (positivo verso il basso). Quattro contorni: il pieno
// e tre buchi; il verso dei buchi è opposto, quindi il riempimento li lascia
// vuoti. Va da 4,39 interlinee sopra la riga del Sol a 2,63 sotto.
const CHIAVE_SOL: number[][] = [
  [2.076, -3.784, 2.129, -3.245, 1.728, -2.809, 1.373, -2.457, 1.212, -2.302, 1.347, -2.431, 1.263, -2.355, 1.245, -2.437, 1.211, -2.653, 1.214, -2.718, 1.237, -3.182, 1.614, -3.853, 1.944, -4.101, 1.998, -4.001, 2.041, -3.993, 2.076, -3.784],
  [2.188, -1.003, 1.976, -1.159, 1.697, -1.2, 1.441, -1.155, 1.409, -1.371, 1.376, -1.588, 1.343, -1.804, 1.748, -2.205, 2.188, -2.671, 2.211, -3.275, 2.221, -3.66, 2.163, -4.08, 1.922, -4.392, 1.629, -4.37, 1.422, -4.021, 1.267, -3.803, 1.01, -3.343, 1.07, -2.784, 1.169, -2.288, 1.029, -2.124, 0.836, -1.988, 0.699, -1.817, 0.293, -1.419, -0.061, -0.881, 0.009, -0.287, 0.04, 0.287, 0.455, 0.821, 1.02, 0.958, 1.235, 1.012, 1.462, 1.018, 1.679, 0.975, 1.717, 1.363, 1.856, 1.773, 1.695, 2.149, 1.574, 2.424, 1.215, 2.666, 0.949, 2.527, 0.845, 2.472, 0.929, 2.518, 0.866, 2.483, 1.051, 2.439, 1.211, 2.305, 1.256, 2.213, 1.4, 1.961, 1.187, 1.586, 0.884, 1.635, 0.494, 1.643, 0.335, 2.176, 0.585, 2.442, 0.817, 2.704, 1.246, 2.668, 1.521, 2.497, 1.833, 2.294, 1.872, 1.886, 1.836, 1.539, 1.824, 1.422, 1.767, 1.079, 1.76, 0.955, 1.88, 0.912, 1.796, 0.945, 1.966, 0.878, 2.424, 0.696, 2.716, 0.144, 2.585, -0.349, 2.53, -0.602, 2.405, -0.851, 2.188, -1.003],
  [2.285, -0.011, 2.322, 0.332, 2.103, 0.734, 1.754, 0.844, 1.731, 0.707, 1.725, 0.67, 1.709, 0.59, 1.626, 0.166, 1.581, -0.27, 1.517, -0.699, 1.797, -0.728, 2.112, -0.606, 2.21, -0.323, 2.252, -0.224, 2.269, -0.117, 2.285, -0.011],
  [1.398, 0.884, 0.959, 0.909, 0.536, 0.61, 0.427, 0.181, 0.298, -0.19, 0.336, -0.616, 0.568, -0.939, 0.76, -1.233, 1.017, -1.474, 1.262, -1.722, 1.294, -1.528, 1.326, -1.334, 1.357, -1.139, 0.842, -1.005, 0.495, -0.325, 0.803, 0.144, 0.895, 0.276, 1.144, 0.527, 1.28, 0.426, 1.09, 0.308, 0.934, 0.106, 0.968, -0.13, 0.954, -0.351, 1.204, -0.632, 1.425, -0.681, 1.5, -0.187, 1.587, 0.365, 1.662, 0.86, 1.575, 0.877, 1.486, 0.884, 1.398, 0.884],
];
export const LARGHEZZA_CHIAVE = { violino: 2.62, basso: 2.78 };
// Un contorno fatto di curve: punto di partenza, poi gruppi di sei numeri.
function curve(dati: number[], X: (v: number) => number, Y: (v: number) => number): string {
  let d = `M${N1(X(dati[0]))} ${N1(Y(dati[1]))}`;
  for (let i = 2; i < dati.length; i += 6) {
    d += `C${N1(X(dati[i]))} ${N1(Y(dati[i + 1]))} ${N1(X(dati[i + 2]))} ${N1(Y(dati[i + 3]))} ${N1(X(dati[i + 4]))} ${N1(Y(dati[i + 5]))}`;
  }
  return `${d}Z`;
}
export function chiaveDiViolino(x: number, r: Rigo, tinta: Tinta = 'base'): Prim {
  if (r.chiave !== 'violino') throw new Error('la chiave di violino va su un rigo in chiave di violino');
  const yG = yDi(r, 2);
  const d = CHIAVE_SOL.map((c) => curve(c, (v) => x + v * r.sp, (v) => yG + v * r.sp)).join('');
  return { t: 'path', d, riempi: tinta };
}

// La chiave di basso: il ricciolo nasce da un pallino sulla quarta riga, che
// diventa il Fa, e i due punti la abbracciano, uno sopra e uno sotto.
const CHIAVE_FA = [0.08, -0.12, 0.15, -0.72, 0.62, -1.02, 1.12, -1.02, 1.78, -1.02, 2.18, -0.55, 2.18, 0.08, 2.18, 1.25, 1.15, 2.05, 0.02, 2.55, 0.01, 2.5, 0.0, 2.46, 0.0, 2.42, 0.98, 1.88, 1.62, 1.15, 1.62, 0.08, 1.62, -0.55, 1.38, -0.86, 1.0, -0.86, 0.72, -0.86, 0.5, -0.72, 0.42, -0.42];
export function chiaveDiBasso(x: number, r: Rigo, tinta: Tinta = 'base'): Prim[] {
  if (r.chiave !== 'basso') throw new Error('la chiave di basso va su un rigo in chiave di basso');
  const yF = yDi(r, 6);
  const X = (v: number): number => x + v * r.sp;
  const Y = (v: number): number => yF + v * r.sp;
  const sp = r.sp;
  return [
    { t: 'path', d: curve(CHIAVE_FA, X, Y), riempi: tinta },
    { t: 'cerchio', c: P(d1(X(0.42)), d1(Y(0.02))), r: d2(0.42 * sp), riempi: tinta },
    { t: 'cerchio', c: P(d1(X(2.62)), d1(Y(-0.5))), r: d2(0.15 * sp), riempi: tinta },
    { t: 'cerchio', c: P(d1(X(2.62)), d1(Y(0.5))), r: d2(0.15 * sp), riempi: tinta },
  ];
}
export function chiave(x: number, r: Rigo, tinta: Tinta = 'base'): Prim[] {
  return r.chiave === 'violino' ? [chiaveDiViolino(x, r, tinta)] : chiaveDiBasso(x, r, tinta);
}

// Il tempo in chiave, come una frazione senza linea: il numero in alto sta
// fra la terza e la quinta riga, quello in basso fra la prima e la terza. Le
// cifre sono un po' più basse di due interlinee, così le due non si toccano.
export function tempoInChiave(x: number, r: Rigo, sopraT: number, sotto: number, tinte: [Tinta, Tinta] = ['base', 'base']): Prim[] {
  const corpo = d1(2.2 * r.sp);
  return [
    { t: 'testo', p: P(d1(x), d1(yDi(r, 6))), testo: String(sopraT), corpo, peso: 'forte', tinta: tinte[0], ancora: 'mezzo' },
    { t: 'testo', p: P(d1(x), d1(yDi(r, 2))), testo: String(sotto), corpo, peso: 'forte', tinta: tinte[1], ancora: 'mezzo' },
  ];
}

// La stanghetta che chiude una battuta; quella finale è doppia, sottile e spessa.
export function stanghetta(x: number, r: Rigo, finale = false, tinta: Tinta = 'base'): Prim[] {
  const y0 = d1(yDi(r, 8));
  const y1 = d1(yDi(r, 0));
  const sottile: Prim = { t: 'linea', da: P(d1(x), y0), a: P(d1(x), y1), tinta, spessore: d2(0.16 * r.sp) };
  if (!finale) return [sottile];
  const spessa = d2(0.5 * r.sp);
  const xs = d1(x + 0.45 * r.sp + spessa / 2);
  return [sottile, { t: 'poly', punti: [P(d1(xs - spessa / 2), y0), P(d1(xs + spessa / 2), y0), P(d1(xs + spessa / 2), y1), P(d1(xs - spessa / 2), y1)], riempi: tinta, chiusa: true, spessore: 0 }];
}

// ---------------------------------------------------------------------------
// Le note
// ---------------------------------------------------------------------------

// Un'ellisse inclinata, in due archi. Il verso decide se riempie o fa un buco:
// un contorno dentro un altro, girato al contrario, resta vuoto.
function ellisse(c: Punto, rx: number, ry: number, gradi: number, verso: 0 | 1): string {
  const a = (gradi * Math.PI) / 180;
  const vx = rx * Math.cos(a);
  const vy = rx * Math.sin(a);
  const arco = `A${N2(rx)} ${N2(ry)} ${gradi} 1 ${verso}`;
  return `M${N2(c.x + vx)} ${N2(c.y + vy)}${arco} ${N2(c.x - vx)} ${N2(c.y - vy)}${arco} ${N2(c.x + vx)} ${N2(c.y + vy)}Z`;
}
export type Testa = 'piena' | 'vuota' | 'intera';
export const testaDi = (v: Valore): Testa => (v === 'semibreve' ? 'intera' : v === 'minima' ? 'vuota' : 'piena');
// Mezza larghezza della testa, in interlinee: serve per i gambi e i tagli.
export const MEZZA_TESTA: Record<Testa, number> = { piena: 0.6, vuota: 0.6, intera: 0.79 };
// La testa: ovale pieno (semiminima e più brevi), ovale vuoto inclinato
// (minima), ovale vuoto più largo e diritto (semibreve).
export function testa(c: Punto, sp: number, tipo: Testa, tinta: Tinta = 'base'): Prim {
  let d: string;
  if (tipo === 'intera') d = ellisse(c, 0.79 * sp, 0.52 * sp, 0, 0) + ellisse(c, 0.38 * sp, 0.25 * sp, 55, 1);
  else if (tipo === 'vuota') d = ellisse(c, 0.62 * sp, 0.47 * sp, -20, 0) + ellisse(c, 0.47 * sp, 0.19 * sp, -32, 1);
  else d = ellisse(c, 0.62 * sp, 0.47 * sp, -20, 0);
  return { t: 'path', d, riempi: tinta };
}

// La codetta della croma, con il gambo in su: scende a destra dalla cima del
// gambo. Quella della semicroma è doppia e più corta.
const CODETTA_1 = [0, 0, 0.05, 0.7, 0.55, 0.95, 0.85, 1.55, 1.15, 2.15, 1.0, 2.75, 0.78, 3.1, 0.88, 2.6, 0.85, 2.15, 0.55, 1.85, 0.38, 1.68, 0.2, 1.6, 0, 1.55];
const CODETTA_2 = [0, 0, 0.05, 0.55, 0.5, 0.75, 0.8, 1.2, 1.05, 1.6, 1.0, 2.0, 0.85, 2.3, 0.85, 1.9, 0.75, 1.6, 0.5, 1.4, 0.35, 1.28, 0.18, 1.22, 0, 1.2];

export type OpNota = {
  tinta?: Tinta;
  punto?: boolean;
  // Il gambo: in su sotto la terza riga, in giù dalla terza in su, come si
  // usa scrivere; si può forzare.
  gambo?: 'su' | 'giu';
  alterazione?: boolean;
  // Per le note legate dalle travi: niente codette, e il gambo arriva fino
  // all'altezza della trave.
  codette?: boolean;
  fineGambo?: number;
};
// Una nota su un rigo, con la testa, il gambo, le codette, i tagli che le
// servono, il punto di valore e l'alterazione davanti.
export function scriviNota(r: Rigo, x: number, n: Nota, v: Valore, op: OpNota = {}): Prim[] {
  const tinta = op.tinta ?? 'base';
  const sp = r.sp;
  const pos = posizione(n, r.chiave);
  const y = yDi(r, pos);
  const tipo = testaDi(v);
  const out: Prim[] = [];
  const mezza = MEZZA_TESTA[tipo] * sp;
  for (const t of tagli(pos)) {
    out.push({ t: 'linea', da: P(d1(x - mezza - 0.4 * sp), d1(yDi(r, t))), a: P(d1(x + mezza + 0.4 * sp), d1(yDi(r, t))), tinta, spessore: d2(0.16 * sp) });
  }
  out.push(testa(P(x, y), sp, tipo, tinta));
  if (v !== 'semibreve') {
    const su = op.gambo ? op.gambo === 'su' : pos < 4;
    const lungo = (v === 'semicroma' ? 3.75 : 3.5) * sp;
    const gx = d1(su ? x + mezza - 0.06 * sp : x - mezza + 0.06 * sp);
    const y0 = d1(su ? y - 0.15 * sp : y + 0.15 * sp);
    const y1 = d1(op.fineGambo ?? (su ? y - lungo : y + lungo));
    out.push({ t: 'linea', da: P(gx, y0), a: P(gx, y1), tinta, spessore: d2(0.12 * sp) });
    const verso = su ? 1 : -1;
    const codetta = (dati: number[], scarto: number): string => curve(dati, (u) => gx + u * sp, (w) => y1 + verso * (w + scarto) * sp);
    if (v === 'croma' && op.codette !== false) out.push({ t: 'path', d: codetta(CODETTA_1, 0), riempi: tinta });
    if (v === 'semicroma' && op.codette !== false) out.push({ t: 'path', d: codetta(CODETTA_2, 0) + codetta(CODETTA_2, 0.9), riempi: tinta });
  }
  if (op.punto) {
    // Il punto sta in uno spazio: se la nota è su una riga, sale allo spazio sopra.
    const py = pos % 2 === 0 ? yDi(r, pos + 1) : y;
    out.push({ t: 'cerchio', c: P(d1(x + mezza + 0.55 * sp), d1(py)), r: d2(0.19 * sp), riempi: tinta });
  }
  if (op.alterazione !== false && n.alterazione !== 0) {
    out.push(...segnoAlterazione(P(x - mezza - 0.95 * sp, y), sp, n.alterazione === 1 ? 'diesis' : 'bemolle', tinta));
  }
  return out;
}

// Un gruppo di crome o di semicrome legate da travi, come si scrivono davvero:
// una trave per le crome, due per le semicrome, al posto delle codette. Le
// travi stanno in orizzontale, all'altezza del gambo più corto che serve.
export function gruppoConTravi(r: Rigo, xs: number[], note: Nota[], v: 'croma' | 'semicroma', tinta: Tinta = 'base', gambo?: 'su' | 'giu'): Prim[] {
  if (xs.length !== note.length || xs.length < 2) throw new Error('un gruppo con le travi ha almeno due note, una per ogni posto');
  const sp = r.sp;
  const pos = note.map((n) => posizione(n, r.chiave));
  const su = gambo ? gambo === 'su' : pos.reduce((a, b) => a + b, 0) / pos.length < 4;
  const ys = pos.map((q) => yDi(r, q));
  const lungo = (v === 'semicroma' ? 3.75 : 3.5) * sp;
  const yTrave = d1(su ? Math.min(...ys) - lungo : Math.max(...ys) + lungo);
  const out: Prim[] = [];
  note.forEach((n, i) => out.push(...scriviNota(r, xs[i], n, v, { tinta, gambo: su ? 'su' : 'giu', codette: false, fineGambo: yTrave })));
  const mezza = MEZZA_TESTA.piena * sp - 0.06 * sp;
  const xa = d1(xs[0] + (su ? mezza : -mezza) - 0.06 * sp);
  const xb = d1(xs[xs.length - 1] + (su ? mezza : -mezza) + 0.06 * sp);
  const spessa = 0.5 * sp;
  const travi = v === 'croma' ? 1 : 2;
  let d = '';
  for (let k = 0; k < travi; k++) {
    const y0 = yTrave + (su ? 1 : -1) * k * 0.75 * sp;
    const ya = d1(su ? y0 : y0 - spessa);
    const yb = d1(su ? y0 + spessa : y0);
    d += `M${xa} ${ya}H${xb}V${yb}H${xa}Z`;
  }
  out.push({ t: 'path', d, riempi: tinta });
  return out;
}

// Riunisce in un tracciato solo le linee dello stesso colore e spessore, e i
// tracciati dello stesso stile: una figura con trenta note resta leggera.
// Una testa vuota ha un buco, cioè un contorno girato al contrario: si riunisce
// solo con altre teste vuote che non tocca, perché il suo buco non buchi la
// testa vicina. Ogni gruppo prende il posto del suo primo pezzo.
type Gruppo = { t: 'path'; d: string; riempi?: Tinta; bordo?: Tinta; spessore?: number };
type Scatola = { x0: number; y0: number; x1: number; y1: number };
// L'ingombro di una testa: i punti dei suoi archi, allargati del raggio più
// grande. Si leggono i comandi uno per uno: un arco ha sette numeri, e solo
// gli ultimi due sono un punto.
function ingombroTesta(d: string): Scatola {
  const pezzi = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  const xs: number[] = [];
  const ys: number[] = [];
  let r = 0;
  for (let i = 0; i < pezzi.length;) {
    const cmd = pezzi[i++];
    if (cmd === 'M' || cmd === 'L') { xs.push(Number(pezzi[i])); ys.push(Number(pezzi[i + 1])); i += 2; }
    else if (cmd === 'A') {
      r = Math.max(r, Number(pezzi[i]), Number(pezzi[i + 1]));
      xs.push(Number(pezzi[i + 5])); ys.push(Number(pezzi[i + 6])); i += 7;
    } else if (cmd !== 'Z') throw new Error(`una testa si scrive con M, L, A e Z, non con « ${cmd} »`);
  }
  return { x0: Math.min(...xs) - r, y0: Math.min(...ys) - r, x1: Math.max(...xs) + r, y1: Math.max(...ys) + r };
}
const tocca = (a: Scatola, b: Scatola): boolean => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
export function componi(prims: Prim[]): Prim[] {
  const out: Prim[] = [];
  const gruppi = new Map<string, Gruppo>();
  const conBuchi: { stile: string; g: Gruppo; scatole: Scatola[] }[] = [];
  for (const q of prims) {
    if (q.t === 'path' && !q.tratteggio && / 1 1 /.test(q.d)) {
      const stile = `${q.riempi ?? ''}|${q.bordo ?? ''}|${q.bordo ? q.spessore ?? 1.6 : 0}`;
      const sc = ingombroTesta(q.d);
      const g = conBuchi.find((c) => c.stile === stile && !c.scatole.some((b) => tocca(b, sc)));
      if (g) { g.g.d += q.d; g.scatole.push(sc); continue; }
      const nuovo: Gruppo = { t: 'path', d: q.d, riempi: q.riempi, bordo: q.bordo, spessore: q.spessore };
      conBuchi.push({ stile, g: nuovo, scatole: [sc] });
      out.push(nuovo);
      continue;
    }
    let chiave = '';
    let d = '';
    let stile: { riempi?: Tinta; bordo?: Tinta; spessore?: number } = {};
    if (q.t === 'path' && !q.tratteggio) {
      chiave = `${q.riempi ?? ''}|${q.bordo ?? ''}|${q.bordo ? q.spessore ?? 1.6 : 0}`;
      d = q.d;
      stile = { riempi: q.riempi, bordo: q.bordo, spessore: q.spessore };
    } else if (q.t === 'linea' && !q.tratteggio) {
      chiave = `|${q.tinta ?? 'base'}|${q.spessore ?? 1.6}`;
      d = `M${q.da.x} ${q.da.y}L${q.a.x} ${q.a.y}`;
      stile = { bordo: q.tinta ?? 'base', spessore: q.spessore ?? 1.6 };
    } else {
      out.push(q);
      continue;
    }
    const g = gruppi.get(chiave);
    if (g) g.d += d;
    else {
      const nuovo: Gruppo = { t: 'path', d, ...stile };
      gruppi.set(chiave, nuovo);
      out.push(nuovo);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Le alterazioni
// ---------------------------------------------------------------------------

export type Segno = 'diesis' | 'bemolle' | 'bequadro';
// Un segno centrato in c (il centro del diesis e del bequadro; per il bemolle,
// il centro della pancia).
export function segnoAlterazione(c: Punto, sp: number, segno: Segno, tinta: Tinta = 'base'): Prim[] {
  const X = (u: number): number => d1(c.x + u * sp);
  const Y = (w: number): number => d1(c.y + w * sp);
  const sottile = d2(0.11 * sp);
  const asta = (u: number, w0: number, w1: number): Prim => ({ t: 'linea', da: P(X(u), Y(w0)), a: P(X(u), Y(w1)), tinta, spessore: sottile });
  // Una sbarra spessa e inclinata, da (u0, w0) a (u1, w1), alta « h ».
  const sbarra = (u0: number, w0: number, u1: number, w1: number, h: number): Prim => ({
    t: 'poly', punti: [P(X(u0), Y(w0 - h / 2)), P(X(u1), Y(w1 - h / 2)), P(X(u1), Y(w1 + h / 2)), P(X(u0), Y(w0 + h / 2))], riempi: tinta, chiusa: true, spessore: 0,
  });
  if (segno === 'diesis') {
    return [asta(-0.22, -1.25, 1.45), asta(0.22, -1.45, 1.25), sbarra(-0.52, -0.32, 0.52, -0.62, 0.3), sbarra(-0.52, 0.62, 0.52, 0.32, 0.3)];
  }
  if (segno === 'bequadro') {
    return [asta(-0.3, -1.45, 0.62), asta(0.3, -0.62, 1.45), sbarra(-0.3, -0.34, 0.3, -0.56, 0.28), sbarra(-0.3, 0.56, 0.3, 0.34, 0.28)];
  }
  // Il bemolle: un'asta e una pancia a destra, appuntita in basso. La pancia
  // è un contorno con un buco dentro, girato al contrario.
  const fuori = [-0.3, -0.3, 0.0, -0.62, 0.62, -0.58, 0.55, -0.12, 0.5, 0.2, 0.1, 0.38, -0.3, 0.56];
  const dentro = [-0.3, 0.36, 0.05, 0.18, 0.32, 0.0, 0.3, -0.2, 0.28, -0.38, 0.0, -0.38, -0.3, -0.12];
  const X1 = (u: number): number => c.x + u * sp;
  const Y1 = (w: number): number => c.y + w * sp;
  return [asta(-0.3, -1.85, 0.56), { t: 'path', d: curve(fuori, X1, Y1) + curve(dentro, X1, Y1), riempi: tinta }];
}

// ---------------------------------------------------------------------------
// Le pause
// ---------------------------------------------------------------------------

// La pausa di ogni figura, sul rigo, come si scrive: la semibreve appesa alla
// quarta riga, la minima appoggiata sulla terza, le altre al centro.
export function pausa(r: Rigo, x: number, v: Valore, tinta: Tinta = 'base'): Prim[] {
  const sp = r.sp;
  const X = (u: number): number => d1(x + u * sp);
  const ym = yDi(r, 4);
  const Y = (w: number): number => d1(ym + w * sp);
  const blocco = (w0: number, w1: number): Prim => ({ t: 'poly', punti: [P(X(-0.6), Y(w0)), P(X(0.6), Y(w0)), P(X(0.6), Y(w1)), P(X(-0.6), Y(w1))], riempi: tinta, chiusa: true, spessore: 0 });
  if (v === 'semibreve') return [blocco(-1, -0.5)];
  if (v === 'minima') return [blocco(-0.5, 0)];
  if (v === 'semiminima') {
    // Il ghirigoro: un tratto sottile che scende a destra, uno spesso che torna
    // a sinistra, ancora uno sottile a destra e in fondo un uncino a « c ».
    const u = (a: number, b: number): string => `${N1(X(a))} ${N1(Y(b))}`;
    const d = `M${u(-0.22, -1.52)}L${u(0.46, -0.66)}L${u(0.06, -0.04)}L${u(0.46, 0.62)}L${u(0.44, 0.78)}L${u(0.02, 0.74)}`
      + `C${u(-0.28, 0.75)} ${u(-0.3, 1.1)} ${u(0.02, 1.47)}C${u(-0.42, 1.3)} ${u(-0.62, 0.95)} ${u(-0.45, 0.68)}`
      + `C${u(-0.32, 0.5)} ${u(-0.05, 0.45)} ${u(0.12, 0.47)}L${u(-0.36, -0.12)}L${u(0.06, -0.78)}L${u(-0.32, -1.42)}Z`;
    return [{ t: 'path', d, riempi: tinta, bordo: tinta, spessore: d2(0.05 * sp) }];
  }
  // Croma e semicroma: un pallino e un braccio per ogni codetta, su un'asta obliqua.
  const bracci = v === 'croma' ? 1 : 2;
  const out: Prim[] = [];
  const fondo = v === 'croma' ? [-0.05, 1.0] : [-0.18, 2.0];
  let d = `M${N1(X(0.5))} ${N1(Y(-0.7))}L${N1(X(fondo[0]))} ${N1(Y(fondo[1]))}`;
  for (let k = 0; k < bracci; k++) {
    const [px, py] = [-0.3 - 0.25 * k, -0.5 + k];
    const [ex, ey] = [0.5 - 0.25 * k, -0.7 + k];
    out.push({ t: 'cerchio', c: P(X(px), Y(py)), r: d2(0.24 * sp), riempi: tinta });
    d += `M${N1(X(px))} ${N1(Y(py + 0.15))}Q${N1(X(px + 0.45))} ${N1(Y(py + 0.22))} ${N1(X(ex))} ${N1(Y(ey))}`;
  }
  out.push({ t: 'path', d, bordo: tinta, spessore: d2(0.13 * sp) });
  return out;
}

// ---------------------------------------------------------------------------
// La tastiera
// ---------------------------------------------------------------------------

export type Tasto = { nota: Nota; cx: number; x0: number; x1: number; y0: number; y1: number; nero: boolean };
// Una tastiera dai tasti bianchi « da » ad « a ». I tasti neri stanno fra due
// bianchi, tranne fra Mi e Fa e fra Si e Do. I tasti sono cose bianche e nere
// davvero: restano tali anche nel tema scuro (chiaro e inchiostro).
export function tastiera(x0: number, y0: number, largo: number, alto: number, da: Nota, a: Nota): { prims: Prim[]; tasti: Tasto[]; tasto: (n: Nota) => Tasto } {
  if (da.alterazione !== 0 || a.alterazione !== 0) throw new Error('una tastiera comincia e finisce su un tasto bianco');
  const g0 = gradino(da);
  const g1 = gradino(a);
  if (!(g1 > g0)) throw new Error('una tastiera va dal grave all’acuto');
  const tasti: Tasto[] = [];
  const bianchi: Tasto[] = [];
  for (let g = g0; g <= g1; g++) {
    const n: Nota = { lettera: LETTERE[g % 7], ottava: Math.floor(g / 7), alterazione: 0 };
    const x = x0 + (g - g0) * largo;
    bianchi.push({ nota: n, cx: d1(x + largo / 2), x0: d1(x), x1: d1(x + largo), y0, y1: d1(y0 + alto), nero: false });
  }
  const neri: Tasto[] = [];
  bianchi.slice(0, -1).forEach((b) => {
    if (b.nota.lettera === 'E' || b.nota.lettera === 'B') return;
    const cx = b.x1;
    const mezzo = 0.3 * largo;
    neri.push({ nota: { ...b.nota, alterazione: 1 }, cx: d1(cx), x0: d1(cx - mezzo), x1: d1(cx + mezzo), y0, y1: d1(y0 + 0.62 * alto), nero: true });
  });
  tasti.push(...bianchi, ...neri);
  const xa = d1(x0);
  const xb = d1(x0 + (g1 - g0 + 1) * largo);
  let dB = `M${xa} ${d1(y0)}H${xb}V${d1(y0 + alto)}H${xa}Z`;
  for (const b of bianchi.slice(1)) dB += `M${b.x0} ${d1(y0)}V${d1(y0 + alto)}`;
  const dN = neri.map((k) => `M${k.x0} ${d1(y0)}H${k.x1}V${k.y1}H${k.x0}Z`).join('');
  const prims: Prim[] = [{ t: 'path', d: dB, riempi: 'chiaro', bordo: 'inchiostro', spessore: 0.8 }];
  if (dN) prims.push({ t: 'path', d: dN, riempi: 'inchiostro', bordo: 'inchiostro', spessore: 0.6 });
  const tasto = (n: Nota): Tasto => {
    const k = tasti.find((t) => semitono(t.nota) === semitono(n));
    if (!k) throw new Error(`la nota ${scritta(n)} non sta su questa tastiera`);
    return k;
  };
  return { prims, tasti, tasto };
}

// ---------------------------------------------------------------------------
// Le onde
// ---------------------------------------------------------------------------

// Una sinusoide da x0 a x1, centrata sull'altezza y: « periodi » vibrazioni
// complete (anche a quarti). Ogni quarto è una curva di Bézier che segue il
// seno quasi alla perfezione.
export function sinusoide(x0: number, x1: number, y: number, ampiezza: number, periodi: number): string {
  const quarti4 = Math.round(periodi * 4);
  if (quarti4 < 1 || Math.abs(quarti4 - periodi * 4) > 1e-9) throw new Error('una sinusoide fa un numero di quarti di vibrazione intero');
  const L = (x1 - x0) / quarti4;
  const livello = [0, -1, 0, 1];
  let d = `M${N1(x0)} ${N1(y)}`;
  for (let q = 0; q < quarti4; q++) {
    const xa = x0 + q * L;
    const ya = y + livello[q % 4] * ampiezza;
    const yb = y + livello[(q + 1) % 4] * ampiezza;
    const dy = yb - ya;
    const [c1, c2] = q % 2 === 0
      ? [P(xa + 0.32614 * L, ya + 0.51229 * dy), P(xa + 0.6381 * L, yb)]
      : [P(xa + 0.3619 * L, ya), P(xa + 0.67386 * L, ya + 0.48771 * dy)];
    d += `C${N1(c1.x)} ${N1(c1.y)} ${N1(c2.x)} ${N1(c2.y)} ${N1(xa + L)} ${N1(yb)}`;
  }
  return d;
}
// Un'onda con le armoniche (il timbro): stessa altezza della sinusoide, cioè
// lo stesso numero di vibrazioni, ma un'altra forma. Le armoniche sono coppie
// [multiplo, peso]; la forma è scalata perché arrivi giusta all'ampiezza.
export function ondaComposta(x0: number, x1: number, y: number, ampiezza: number, periodi: number, armoniche: [number, number][]): string {
  const f = (t: number): number => armoniche.reduce((s, [k, w]) => s + w * Math.sin(k * t), 0);
  const punti = Math.max(24, Math.round(periodi * 28));
  let massimo = 0;
  for (let i = 0; i <= 2000; i++) massimo = Math.max(massimo, Math.abs(f((i / 2000) * 2 * Math.PI)));
  let d = '';
  for (let i = 0; i <= punti; i++) {
    const t = (i / punti) * periodi * 2 * Math.PI;
    d += `${i ? 'L' : 'M'}${N1(x0 + ((x1 - x0) * i) / punti)} ${N1(y - (ampiezza * f(t)) / massimo)}`;
  }
  return d;
}
