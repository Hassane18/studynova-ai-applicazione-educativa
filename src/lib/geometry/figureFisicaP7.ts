// Le figure del corso completo di fisica, parte 7 « Onde e suono »
// (fis-p7-* nelle lezioni, es-fis-p7-* negli esercizi).
//
// Stesse regole delle parti 1–6:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo);
//  · le parole passano dal dizionario (chiavi fis.p7.*); numeri interi e simboli restano testo,
//    i numeri con la virgola stanno nelle chiavi;
//  · le misure disegnate sono vere: le curve seguono le loro formule, le distanze sono in scala;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P7A, così i test li rileggono.
import { arcoPath, registra, type Figura, type Prim, type Punto, type Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });
// Una misura con due punte: due frecce che partono dal mezzo e vanno ai due estremi.
const doppia = (a: Punto, b: Punto, tinta: Tinta, spessore = 1.6): Prim[] => {
  const m = P((a.x + b.x) / 2, (a.y + b.y) / 2);
  return [freccia(m, a, tinta, spessore), freccia(m, b, tinta, spessore)];
};
const pallino = (c: Punto, r: number, riempi: Tinta, bordo: Tinta): Prim =>
  ({ t: 'cerchio', c: P(d1(c.x), d1(c.y)), r, riempi, bordo, spessore: 1.2 });
const curva = (punti: Punto[], bordo: Tinta, spessore = 2.2): Prim =>
  ({ t: 'poly', punti: punti.map((p) => P(d1(p.x), d1(p.y))), bordo, spessore, chiusa: false });

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 701–705)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 16.2 (periodo T, frequenza f = 1 : T, hertz), 16.3 (moto armonico semplice:
// T = 2π · √(m : k), il periodo non dipende dall'ampiezza; la velocità più grande passando per l'equilibrio), 16.4 (pendolo
// semplice: T = 2π · √(L : g) per angoli sotto circa 15°, il periodo non dipende dalla massa) e 16.9 (l'onda è un disturbo che
// si propaga; il gabbiano va su e giù mentre l'onda passa; onde trasversali e longitudinali; v = f · λ; esempio 16.8 con creste
// a 10,0 m e il gabbiano che va su e giù in 5,00 s: 2,00 m/s). L'oscillazione di 2 cm ogni 2 s, il pendolo di 1 m a 12°, la
// molla, il tappo e la corda sono disegni nostri.
export const DATI_P7A = {
  periodo: { A: 2, T: 2, durata: 5, x0: 56, pxS: 50, yc: 110, pxCm: 28, asse: 196 },
  pendolo: { L: 1, g: 9.81, angolo: 12, perno: { x: 100, y: 30 }, px: 130 },
  molla: { m: 1, k: 100, muro: 212, pavimento: 140, xe: 300, pxA: 50, largo: 36, alto: 34 },
  onda: { lambda: 160, A: 16, righe: [62, 140, 218], tappo: 100, cresta: 260, spostamento: 40, da: 20, a: 380 },
  trasversale: { lambda: 120, A: 18, yc: 62, da: 20, a: 340, particella: 50 },
  longitudinale: { lambda: 120, U: 6, passo: 10, da: 20, spire: 33, su: 158, giu: 190 },
  lunghezza: { lambda: 10, T: 5, metri: 30, x0: 50, pxM: 10, yc: 110, pxA: 30, asse: 170 },
};

// Il moto oscillatorio: la posizione di un corpo che oscilla con ampiezza 2 cm e periodo 2 s, per 5 s. Sotto, l'asse del
// tempo; la linea tratteggiata è la posizione di equilibrio. Fra due creste passa un periodo T; f = 1 : T = 0,5 Hz.
export function posizioneOscillazione(t: number): number {
  const { A, T } = DATI_P7A.periodo;
  return A * Math.cos((2 * Math.PI * t) / T);
}
{
  const { A, T, durata, x0, pxS, yc, pxCm, asse } = DATI_P7A.periodo;
  const X = (t: number): number => x0 + t * pxS;
  const Y = (x: number): number => yc - x * pxCm;
  const fine = X(durata);
  const prims: Prim[] = [];
  prims.push(freccia(P(x0, asse), P(fine + 24, asse), 'base', 1.4));
  prims.push(freccia(P(x0, asse), P(x0, 16), 'base', 1.4));
  for (let t = 0; t <= durata; t++) {
    prims.push(segmento(P(X(t), asse), P(X(t), asse + 4), 'base', 1.2));
    prims.push(scritta(X(t), asse + 13, String(t), { corpo: 10, peso: 'normale' }));
  }
  for (const x of [A, 0, -A]) {
    prims.push(segmento(P(x0 - 4, Y(x)), P(x0, Y(x)), 'base', 1.2));
    prims.push(scritta(x0 - 8, Y(x), x < 0 ? `−${-x}` : String(x), { corpo: 10, peso: 'normale', ancora: 'fine' }));
  }
  prims.push(scritta(x0 + 8, 12, '', { chiave: 'fis.p7.posizioneCm', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(fine + 24, asse + 28, '', { chiave: 'fis.p7.tempoS', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(x0, yc), P(fine, yc), 'tenue', 1, true));
  prims.push(scritta(fine + 18, yc + 10, '', { chiave: 'fis.p7.equilibrio', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  const punti: Punto[] = [];
  for (let i = 0; i <= durata * 20; i++) punti.push(P(X(i / 20), Y(posizioneOscillazione(i / 20))));
  prims.push(curva(punti, 'rosso'));
  // Il periodo: fra la cresta di t = 2 s e quella di t = 4 s.
  const yq = Y(A) - 22;
  prims.push(segmento(P(X(T), Y(A) - 4), P(X(T), yq - 4), 'tenue', 0.8, true));
  prims.push(segmento(P(X(2 * T), Y(A) - 4), P(X(2 * T), yq - 4), 'tenue', 0.8, true));
  prims.push(...doppia(P(X(T), yq), P(X(2 * T), yq), 'blu'));
  prims.push(scritta((X(T) + X(2 * T)) / 2, yq - 12, `T = ${T} s`, { corpo: 11, tinta: 'blu' }));
  // L'ampiezza: dall'equilibrio alla cresta, a destra della curva.
  const xa = fine + 10;
  prims.push(segmento(P(X(2 * T), Y(A)), P(xa + 4, Y(A)), 'tenue', 0.8, true));
  prims.push(...doppia(P(xa, yc), P(xa, Y(A)), 'ocra'));
  prims.push(scritta(xa + 8, (yc + Y(A)) / 2, `A = ${A} cm`, { corpo: 11, tinta: 'ocra', ancora: 'inizio' }));
  prims.push(scritta(392, 20, '', { chiave: 'fis.p7.f05', corpo: 11, ancora: 'fine' }));
  registra('fis-p7-periodo', fig(400, 234, prims, 'fis.p7.periodoDid'));
}

// Il pendolo e la molla. A sinistra un pendolo lungo 1 m spostato di 12° (meno di 15°): T = 2π · √(L : g) ≈ 2,0 s, qualunque
// sia la massa. A destra un corpo attaccato a una molla, spostato di +A: la forza di richiamo lo spinge verso 0, dove passa
// con la velocità più grande.
export function periodoPendolo(L: number, g = DATI_P7A.pendolo.g): number {
  return 2 * Math.PI * Math.sqrt(L / g);
}
export function periodoMolla(m: number, k: number): number {
  return 2 * Math.PI * Math.sqrt(m / k);
}
export function zigzag(da: Punto, a: Punto, giri: number, ampiezza: number): Punto[] {
  const L = a.x - da.x;
  const out: Punto[] = [da, P(da.x + 6, da.y)];
  const passo = (L - 12) / (2 * giri);
  for (let i = 1; i < 2 * giri; i++) out.push(P(da.x + 6 + i * passo, da.y + (i % 2 ? -ampiezza : ampiezza)));
  out.push(P(a.x - 6, a.y), a);
  return out;
}
{
  const { L, angolo, perno, px } = DATI_P7A.pendolo;
  const { muro, pavimento, xe, pxA, largo, alto } = DATI_P7A.molla;
  const prims: Prim[] = [];
  // Il pendolo.
  const rad = (angolo * Math.PI) / 180;
  const pallina = P(perno.x + px * L * Math.sin(rad), perno.y + px * L * Math.cos(rad));
  prims.push(segmento(P(perno.x - 34, perno.y), P(perno.x + 34, perno.y), 'base', 3));
  prims.push(segmento(perno, P(perno.x, perno.y + px * L + 12), 'tenue', 1, true));
  const arco: Punto[] = [];
  for (let g = -angolo; g <= angolo; g += 2) {
    const r = (g * Math.PI) / 180;
    arco.push(P(perno.x + px * L * Math.sin(r), perno.y + px * L * Math.cos(r)));
  }
  prims.push({ t: 'poly', punti: arco.map((p) => P(d1(p.x), d1(p.y))), bordo: 'tenue', spessore: 1, chiusa: false, tratteggio: true });
  prims.push(segmento(perno, pallina, 'base', 1.6));
  prims.push(pallino(pallina, 9, 'pieno', 'blu'));
  // L'arco dell'angolo, e il numero a destra del filo: dentro uno spicchio di 12° non ci starebbe.
  prims.push({ t: 'angolo', v: perno, a: P(perno.x, perno.y + 60), b: pallina, r: 44 });
  prims.push(scritta(perno.x + 28, perno.y + 40, `${angolo}°`, { corpo: 11, tinta: 'ocra', ancora: 'inizio' }));
  prims.push(scritta(perno.x - 10, perno.y + 70, `L = ${L} m`, { corpo: 11, ancora: 'fine' }));
  prims.push(scritta(perno.x, 190, '', { chiave: 'fis.p7.tPendolo', corpo: 10 }));
  prims.push(scritta(perno.x, 208, '', { chiave: 'fis.p7.massaNo', corpo: 10, peso: 'normale' }));
  // La molla.
  const xc = xe + pxA;
  const yc = pavimento - alto / 2;
  prims.push(segmento(P(muro, pavimento - 60), P(muro, pavimento), 'base', 3));
  prims.push(segmento(P(muro, pavimento), P(392, pavimento), 'base', 1.6));
  prims.push(curva(zigzag(P(muro, yc), P(xc - largo / 2, yc), 8, 7), 'base', 1.4));
  prims.push({ t: 'poly', punti: [P(xc - largo / 2, yc - alto / 2), P(xc + largo / 2, yc - alto / 2), P(xc + largo / 2, pavimento), P(xc - largo / 2, pavimento)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
  for (const [x, t] of [[xe - pxA, '−A'], [xe, '0'], [xe + pxA, '+A']] as [number, string][]) {
    prims.push(segmento(P(x, pavimento), P(x, pavimento + 5), 'base', 1.2));
    prims.push(scritta(x, pavimento + 14, t, { corpo: 10, peso: 'normale' }));
  }
  prims.push(segmento(P(xe, pavimento - alto - 12), P(xe, pavimento), 'tenue', 1, true));
  prims.push(freccia(P(xc, yc - alto / 2 - 10), P(xe + 6, yc - alto / 2 - 10), 'rosso'));
  prims.push(scritta(xc - 14, yc - alto / 2 - 24, '', { chiave: 'fis.p7.richiamo', corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(xe, 172, '', { chiave: 'fis.p7.vMax', corpo: 10, peso: 'normale' }));
  prims.push(scritta(xe, 190, '', { chiave: 'fis.p7.tMolla', corpo: 10 }));
  prims.push(scritta(xe, 208, '', { chiave: 'fis.p7.ampiezzaNo', corpo: 10, peso: 'normale' }));
  registra('fis-p7-pendolo-molla', fig(400, 220, prims, 'fis.p7.pendoloMollaDid'));
}

// Che cos'è un'onda: la stessa onda sull'acqua in tre istanti, a un quarto di periodo l'uno dall'altro. La cresta segnata in
// blu va avanti di un quarto di lunghezza d'onda ogni volta; il tappo (in ocra) resta allo stesso posto e va solo su e giù:
// prima in cresta, poi all'equilibrio, poi in fondo alla valle.
export function quotaOnda(x: number, riga: number): number {
  const { lambda, A, righe, tappo, spostamento } = DATI_P7A.onda;
  return righe[riga] - A * Math.cos((2 * Math.PI * (x - tappo - riga * spostamento)) / lambda);
}
{
  const { righe, tappo, cresta, spostamento, da, a, A } = DATI_P7A.onda;
  const prims: Prim[] = [];
  const chiavi = ['fis.p7.inizio', 'fis.p7.quarto', 'fis.p7.mezzo'];
  prims.push(segmento(P(tappo, righe[0] - A - 10), P(tappo, righe[2] + A + 10), 'tenue', 1, true));
  righe.forEach((yc, i) => {
    prims.push(segmento(P(da, yc), P(a, yc), 'tenue', 0.8, true));
    const punti: Punto[] = [];
    for (let x = da; x <= a; x += 4) punti.push(P(x, quotaOnda(x, i)));
    prims.push(curva(punti, 'blu'));
    prims.push(pallino(P(cresta + i * spostamento, quotaOnda(cresta + i * spostamento, i)), 5, 'blu', 'blu'));
    prims.push(pallino(P(tappo, quotaOnda(tappo, i)), 6, 'pienoOcra', 'ocra'));
    prims.push(scritta(a, yc - A - 14, '', { chiave: chiavi[i], corpo: 10, peso: 'normale', ancora: 'fine' }));
  });
  prims.push(pallino(P(30, 252), 6, 'pienoOcra', 'ocra'));
  prims.push(scritta(42, 252, '', { chiave: 'fis.p7.tappo', corpo: 10, ancora: 'inizio' }));
  prims.push(pallino(P(220, 252), 5, 'blu', 'blu'));
  prims.push(scritta(232, 252, '', { chiave: 'fis.p7.cresta', corpo: 10, ancora: 'inizio' }));
  registra('fis-p7-onda', fig(400, 264, prims, 'fis.p7.ondaDid'));
}

// Onde trasversali e longitudinali. Sopra, una corda: le particelle vanno su e giù, l'onda va verso destra (di traverso).
// Sotto, una molla: le spire vanno avanti e indietro nella stessa direzione dell'onda, e formano compressioni e rarefazioni.
export function puntoCorda(x: number): number {
  const { lambda, A, yc, da } = DATI_P7A.trasversale;
  return yc - A * Math.sin((2 * Math.PI * (x - da)) / lambda);
}
export function spire(): number[] {
  const { lambda, U, passo, da, spire: n } = DATI_P7A.longitudinale;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = da + i * passo;
    out.push(x + U * Math.sin((2 * Math.PI * (x - da)) / lambda));
  }
  return out;
}
{
  const { A, yc, da, a, particella } = DATI_P7A.trasversale;
  const { su, giu } = DATI_P7A.longitudinale;
  const prims: Prim[] = [];
  prims.push(scritta(da, 14, '', { chiave: 'fis.p7.trasversale', corpo: 11, ancora: 'inizio' }));
  const punti: Punto[] = [];
  for (let x = da; x <= a; x += 4) punti.push(P(x, puntoCorda(x)));
  prims.push(curva(punti, 'blu'));
  for (let x = da; x <= a; x += 20) prims.push(pallino(P(x, puntoCorda(x)), 2.5, 'base', 'base'));
  prims.push(...doppia(P(particella, yc - A - 8), P(particella, yc + A + 8), 'rosso'));
  prims.push(pallino(P(particella, puntoCorda(particella)), 4, 'rosso', 'rosso'));
  prims.push(scritta(da, 100, '', { chiave: 'fis.p7.suGiu', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(freccia(P(232, 100), P(332, 100), 'verde'));
  prims.push(scritta(282, 113, '', { chiave: 'fis.p7.direzione', corpo: 10, tinta: 'verde' }));
  prims.push(scritta(da, 140, '', { chiave: 'fis.p7.longitudinale', corpo: 11, ancora: 'inizio' }));
  for (const x of spire()) prims.push(segmento(P(x, su), P(x, giu), 'blu', 1.6));
  // Le spire sono più vicine dove lo spostamento scende (x = 80, 200, 320) e più lontane dove sale (x = 20, 140, 260).
  prims.push(scritta(80, 203, '', { chiave: 'fis.p7.compressione', corpo: 10, peso: 'normale' }));
  prims.push(scritta(260, 203, '', { chiave: 'fis.p7.rarefazione', corpo: 10, peso: 'normale' }));
  prims.push(...doppia(P(128, 216), P(172, 216), 'rosso'));
  prims.push(scritta(150, 230, '', { chiave: 'fis.p7.avantiIndietro', corpo: 10, tinta: 'rosso' }));
  prims.push(freccia(P(290, 216), P(370, 216), 'verde'));
  prims.push(scritta(330, 230, '', { chiave: 'fis.p7.direzione', corpo: 10, tinta: 'verde' }));
  registra('fis-p7-trasversale', fig(400, 240, prims, 'fis.p7.trasversaleDid'));
}

// Lunghezza d'onda, frequenza e velocità: l'onda dell'esempio di OpenStax, con le creste a 10 m l'una dall'altra e il gabbiano
// che va su e giù in 5 s: v = λ : T = 2 m/s. L'altezza dell'onda (A) è disegnata in un'altra scala.
export function quotaGabbiano(d: number): number {
  const { lambda, yc, pxA } = DATI_P7A.lunghezza;
  return yc - pxA * Math.cos((2 * Math.PI * d) / lambda);
}
{
  const { lambda, metri, x0, pxM, yc, pxA, asse } = DATI_P7A.lunghezza;
  const X = (d: number): number => x0 + d * pxM;
  const prims: Prim[] = [];
  prims.push(freccia(P(x0, asse), P(X(metri) + 22, asse), 'base', 1.4));
  for (let d = 0; d <= metri; d += 5) {
    prims.push(segmento(P(X(d), asse), P(X(d), asse + 4), 'base', 1.2));
    prims.push(scritta(X(d), asse + 13, String(d), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(X(metri) + 22, asse + 28, '', { chiave: 'fis.p7.distanzaM', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(x0, yc), P(X(metri), yc), 'tenue', 1, true));
  const punti: Punto[] = [];
  for (let i = 0; i <= metri * 4; i++) punti.push(P(X(i / 4), quotaGabbiano(i / 4)));
  prims.push(curva(punti, 'blu'));
  const yq = yc - pxA - 18;
  prims.push(segmento(P(X(lambda), yc - pxA - 4), P(X(lambda), yq - 4), 'tenue', 0.8, true));
  prims.push(segmento(P(X(2 * lambda), yc - pxA - 4), P(X(2 * lambda), yq - 4), 'tenue', 0.8, true));
  prims.push(...doppia(P(X(lambda), yq), P(X(2 * lambda), yq), 'rosso'));
  prims.push(scritta((X(lambda) + X(2 * lambda)) / 2, yq - 12, `λ = ${lambda} m`, { corpo: 11, tinta: 'rosso' }));
  prims.push(segmento(P(x0 - 16, yc - pxA), P(x0 - 2, yc - pxA), 'tenue', 0.8, true));
  prims.push(...doppia(P(x0 - 12, yc), P(x0 - 12, yc - pxA), 'ocra'));
  prims.push(scritta(x0 - 20, yc - pxA / 2, 'A', { corpo: 11, tinta: 'ocra', ancora: 'fine' }));
  prims.push(pallino(P(X(2 * lambda), quotaGabbiano(2 * lambda)), 6, 'pienoOcra', 'ocra'));
  prims.push(scritta(x0, 20, '', { chiave: 'fis.p7.vOnda', corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  // La freccia verde dopo la formula: l'onda va verso destra con questa velocità.
  prims.push(freccia(P(244, 20), P(300, 20), 'verde'));
  prims.push(scritta(392, 36, '', { chiave: 'fis.p7.gabbiano', corpo: 10, tinta: 'ocra', ancora: 'fine' }));
  registra('fis-p7-lunghezza', fig(400, 206, prims, 'fis.p7.lunghezzaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 706–710)
// ---------------------------------------------------------------------------

// I dati delle figure del blocco B. Le misure sono in punti del disegno; dove c'è una scala, è scritta qui.
export const DATI_P7B = {
  interferenza: { colonne: [20, 210], largo: 170, lambda: 85, a: 14, righe: [64, 114, 180] },
  diffrazione: { lambda: 16, centro: 122, alto: 160, pannelli: [{ x0: 12, muro: 80, fessura: 16, archi: 5 }, { x0: 212, muro: 280, fessura: 80, archi: 5 }] },
  stazionarie: { x0: 40, L: 260, righe: [56, 128, 200], a: 18 },
  pressione: { x0: 72, passo: 10, quante: 31, lambda: 100, u: 4, righe: [60, 75, 90], asse: 170, pxP: 25 },
  // Riflessione su una corda con l'estremo fisso (OpenStax Physics 13.3: l'impulso torna capovolto) e rifrazione delle onde
  // sull'acqua che passano da acqua profonda ad acqua bassa (rallentano, λ si accorcia, la direzione si avvicina alla
  // perpendicolare). Le due lunghezze d'onda e l'angolo sono nostri; la frequenza resta la stessa.
  riflessione: { muro: 330, da: 20, righe: [46, 96], centro: 220, h: 20, w: 14 },
  rifrazione: { x0: 20, x1: 380, y0: 152, y1: 248, confine: 200, lambda1: 28, lambda2: 17, angolo1: 40, raggio: 200 },
  // OpenStax, College Physics 2e, tabella 17.1: velocità del suono in m/s (gas a 0 °C, liquidi a 20 °C, solidi senza
  // temperatura). Sette righe delle diciassette, in ordine di velocità.
  velocita: {
    righe: [
      { chiave: 'fis.p7.gomma', v: 54, stato: 2 }, { chiave: 'fis.p7.aria0', v: 331, stato: 0 }, { chiave: 'fis.p7.elio0', v: 965, stato: 0 },
      { chiave: 'fis.p7.acquaDolce', v: 1480, stato: 1 }, { chiave: 'fis.p7.piombo', v: 1960, stato: 2 },
      { chiave: 'fis.p7.alluminio', v: 5120, stato: 2 }, { chiave: 'fis.p7.acciaio', v: 5960, stato: 2 },
    ],
    x0: 132, pxV: 0.04, y0: 44, passo: 26, alto: 16, asse: 232,
  },
};

// Interferenza: due onde uguali che si sommano punto per punto. A sinistra sono in fase (le creste coincidono) e la somma ha
// ampiezza doppia; a destra sono in opposizione (cresta contro valle) e la somma è una linea piatta.
export function ondaInterferenza(x: number, colonna: number, riga: number): number {
  const { colonne, lambda, a } = DATI_P7B.interferenza;
  const fase = (2 * Math.PI * (x - colonne[colonna])) / lambda;
  const s1 = a * Math.sin(fase);
  const s2 = colonna === 0 ? a * Math.sin(fase) : a * Math.sin(fase + Math.PI);
  return riga === 0 ? s1 : riga === 1 ? s2 : s1 + s2;
}
{
  const { colonne, largo, righe } = DATI_P7B.interferenza;
  const prims: Prim[] = [];
  const tinte: Tinta[] = ['blu', 'verde', 'rosso'];
  const titoli = ['fis.p7.costruttiva', 'fis.p7.distruttiva'];
  const sotto = ['fis.p7.sommaDoppia', 'fis.p7.sommaZero'];
  colonne.forEach((x0, c) => {
    prims.push(scritta(x0 + largo / 2, 22, '', { chiave: titoli[c], corpo: 11 }));
    righe.forEach((yc, r) => {
      prims.push(segmento(P(x0, yc), P(x0 + largo, yc), 'tenue', 0.8, true));
      const punti: Punto[] = [];
      for (let x = x0; x <= x0 + largo + 1e-9; x += 2.5) punti.push(P(x, yc - ondaInterferenza(x, c, r)));
      prims.push(curva(punti, tinte[r], r === 2 ? 2.6 : 2));
    });
    prims.push(scritta(x0 + largo / 2, (righe[0] + righe[1]) / 2, '+', { corpo: 14 }));
    prims.push(scritta(x0 + largo / 2, (righe[1] + righe[2]) / 2 - 6, '=', { corpo: 14 }));
    prims.push(scritta(x0 + largo / 2, 222, '', { chiave: sotto[c], corpo: 10, tinta: 'rosso' }));
  });
  registra('fis-p7-interferenza', fig(400, 234, prims, 'fis.p7.interferenzaDid'));
}

// Diffrazione: onde piane che arrivano da sinistra su un muro con una fessura. Con una fessura larga circa quanto λ
// (a sinistra) dietro il muro l'onda si allarga in semicerchi; con una fessura larga 5 · λ (a destra) passa quasi dritta e
// si piega solo ai bordi. I fronti d'onda sono a λ l'uno dall'altro da tutte e due le parti del muro.
export function frontiDiffrazione(pannello: number): { prima: number[]; dopo: number[] } {
  const { lambda, pannelli } = DATI_P7B.diffrazione;
  const { x0, muro, archi } = pannelli[pannello];
  const prima: number[] = [];
  for (let x = muro - lambda; x > x0; x -= lambda) prima.unshift(x);
  return { prima, dopo: Array.from({ length: archi }, (_, k) => (k + 1) * lambda) };
}
{
  const { lambda, centro, alto, pannelli } = DATI_P7B.diffrazione;
  const prims: Prim[] = [];
  const sopra = ['fis.p7.fessuraStretta', 'fis.p7.fessuraLarga'];
  const sotto = ['fis.p7.siAllarga', 'fis.p7.quasiDritta'];
  const y0 = centro - alto / 2, y1 = centro + alto / 2;
  pannelli.forEach(({ muro, fessura }, i) => {
    const { prima, dopo } = frontiDiffrazione(i);
    for (const x of prima) prims.push(segmento(P(x, y0 + 10), P(x, y1 - 10), 'blu', 1.6));
    prims.push(segmento(P(muro, y0), P(muro, centro - fessura / 2), 'base', 4));
    prims.push(segmento(P(muro, centro + fessura / 2), P(muro, y1), 'base', 4));
    if (i === 0) {
      // Fessura stretta: semicerchi con il centro nella fessura.
      for (const r of dopo) prims.push({ t: 'path', d: arcoPath(P(muro, centro), r, -90, 90), bordo: 'blu', spessore: 1.6 });
    } else {
      // Fessura larga: fronti dritti larghi come la fessura, con un pezzetto d'arco a ogni bordo.
      for (const r of dopo) {
        prims.push(segmento(P(muro + r, centro - fessura / 2), P(muro + r, centro + fessura / 2), 'blu', 1.6));
        prims.push({ t: 'path', d: arcoPath(P(muro, centro - fessura / 2), r, 0, 30), bordo: 'blu', spessore: 1.6 });
        prims.push({ t: 'path', d: arcoPath(P(muro, centro + fessura / 2), r, -30, 0), bordo: 'blu', spessore: 1.6 });
      }
    }
    const mezzo = i === 0 ? 100 : 300;
    prims.push(scritta(mezzo, 18, '', { chiave: sopra[i], corpo: 11 }));
    prims.push(scritta(mezzo, y1 + 14, '', { chiave: sotto[i], corpo: 10, tinta: 'blu' }));
  });
  void lambda;
  registra('fis-p7-diffrazione', fig(400, 222, prims, 'fis.p7.diffrazioneDid'));
}

// Onde stazionarie su una corda fissata ai due capi, lunga L: le prime tre armoniche. Ogni riga mostra le due posizioni
// estreme della corda; i nodi (rossi) stanno fermi, i ventri (ocra) oscillano di più. Con n ventri λ = 2 · L : n e f = n · f₁.
export function corda(x: number, n: number): number {
  const { x0, L, a } = DATI_P7B.stazionarie;
  return a * Math.sin((n * Math.PI * (x - x0)) / L);
}
{
  const { x0, L, righe } = DATI_P7B.stazionarie;
  const prims: Prim[] = [];
  prims.push(segmento(P(x0, 30), P(x0, 226), 'base', 4));
  prims.push(segmento(P(x0 + L, 30), P(x0 + L, 226), 'base', 4));
  const lambde = ['λ = 2 · L', 'λ = L', ''];
  righe.forEach((yc, i) => {
    const n = i + 1;
    prims.push(segmento(P(x0, yc), P(x0 + L, yc), 'tenue', 0.8, true));
    const su: Punto[] = [], giu: Punto[] = [];
    for (let x = x0; x <= x0 + L + 1e-9; x += 2.5) {
      su.push(P(x, yc - corda(x, n)));
      giu.push(P(x, yc + corda(x, n)));
    }
    prims.push(curva(su, 'blu', 2.2));
    prims.push({ t: 'poly', punti: giu.map((p) => P(d1(p.x), d1(p.y))), bordo: 'blu', spessore: 1.4, chiusa: false, tratteggio: true });
    for (let k = 0; k <= n; k++) prims.push(pallino(P(x0 + (k * L) / n, yc), 4, 'rosso', 'rosso'));
    for (let k = 0; k < n; k++) prims.push(pallino(P(x0 + ((k + 0.5) * L) / n, yc - corda(x0 + ((k + 0.5) * L) / n, n)), 4, 'ocra', 'ocra'));
    prims.push(scritta(20, yc, `n = ${n}`, { corpo: 10, peso: 'normale', ancora: 'mezzo' }));
    if (lambde[i]) prims.push(scritta(x0 + L + 12, yc - 8, lambde[i], { corpo: 10, ancora: 'inizio' }));
    else prims.push(scritta(x0 + L + 12, yc - 8, '', { chiave: 'fis.p7.lambda3', corpo: 10, ancora: 'inizio' }));
    prims.push(scritta(x0 + L + 12, yc + 9, n === 1 ? 'f₁' : `f = ${n} · f₁`, { corpo: 10, peso: 'normale', ancora: 'inizio' }));
  });
  prims.push(pallino(P(46, 244), 4, 'rosso', 'rosso'));
  prims.push(scritta(56, 244, '', { chiave: 'fis.p7.nodo', corpo: 10, ancora: 'inizio' }));
  prims.push(pallino(P(236, 244), 4, 'ocra', 'ocra'));
  prims.push(scritta(246, 244, '', { chiave: 'fis.p7.ventre', corpo: 10, ancora: 'inizio' }));
  registra('fis-p7-stazionarie', fig(400, 256, prims, 'fis.p7.stazionarieDid'));
}

// Il suono è un'onda di pressione: la membrana di un altoparlante spinge e tira l'aria. Sopra, le particelle d'aria, più fitte
// nelle compressioni e più rade nelle rarefazioni; sotto, la pressione lungo la stessa linea: è più alta proprio dove le
// particelle sono più fitte. Fra due compressioni c'è una lunghezza d'onda.
export function particelleAria(): number[] {
  const { x0, passo, quante, lambda, u } = DATI_P7B.pressione;
  return Array.from({ length: quante }, (_, i) => {
    const x = x0 + i * passo;
    return x + u * Math.sin((2 * Math.PI * (x - x0)) / lambda);
  });
}
export function pressioneAria(x: number): number {
  const { x0, lambda } = DATI_P7B.pressione;
  return -Math.cos((2 * Math.PI * (x - x0)) / lambda);
}
{
  const { x0, quante, passo, lambda, righe, asse, pxP } = DATI_P7B.pressione;
  const fine = x0 + (quante - 1) * passo;
  const prims: Prim[] = [];
  // L'altoparlante: il magnete e il cono.
  prims.push({ t: 'poly', punti: [P(26, 64), P(44, 64), P(44, 86), P(26, 86)], riempi: 'pieno', bordo: 'base', spessore: 1.4, chiusa: true });
  prims.push({ t: 'poly', punti: [P(44, 60), P(58, 40), P(58, 110), P(44, 90)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
  prims.push(scritta(44, 26, '', { chiave: 'fis.p7.altoparlante', corpo: 10, ancora: 'mezzo' }));
  for (const y of righe) for (const x of particelleAria()) prims.push(pallino(P(x, y), 2.2, 'base', 'base'));
  prims.push(scritta(x0 + lambda / 2, 40, '', { chiave: 'fis.p7.compressione', corpo: 10, peso: 'normale' }));
  prims.push(scritta(x0 + lambda, 106, '', { chiave: 'fis.p7.rarefazione', corpo: 10, peso: 'normale' }));
  // Lunghezza d'onda fra due compressioni, sopra le particelle.
  prims.push(...doppia(P(x0 + lambda / 2, 24), P(x0 + (3 * lambda) / 2, 24), 'rosso'));
  prims.push(scritta(x0 + lambda, 12, 'λ', { corpo: 12, tinta: 'rosso' }));
  prims.push(freccia(P(290, 24), P(372, 24), 'verde'));
  // Il grafico della pressione.
  prims.push(freccia(P(x0, asse + 36), P(x0, 120), 'base', 1.4));
  prims.push(freccia(P(x0, asse), P(fine + 14, asse), 'base', 1.4));
  prims.push(scritta(x0 - 6, 128, '', { chiave: 'fis.p7.pressioneAria', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(x0 - 6, asse, 'p₀', { corpo: 10, peso: 'normale', ancora: 'fine' }));
  const punti: Punto[] = [];
  for (let x = x0; x <= fine + 1e-9; x += 5) punti.push(P(x, asse - pxP * pressioneAria(x)));
  prims.push(curva(punti, 'rosso', 2.2));
  prims.push(scritta(x0 + (3 * lambda) / 2, asse - pxP - 9, '', { chiave: 'fis.p7.pressioneAlta', corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(x0 + lambda, asse + pxP + 12, '', { chiave: 'fis.p7.pressioneBassa', corpo: 10, tinta: 'rosso' }));
  // Le guide tratteggiate: ogni compressione sopra un massimo della pressione.
  for (let x = x0 + lambda / 2; x <= fine; x += lambda) prims.push(segmento(P(x, righe[2] + 6), P(x, asse - pxP - 18), 'tenue', 0.8, true));
  registra('fis-p7-pressione', fig(400, 230, prims, 'fis.p7.pressioneDid'));
}

// La riflessione e la rifrazione. Sopra, un impulso su una corda arriva al muro, dove la corda è fissata, e torna indietro
// capovolto. Sotto, le onde passano dall'acqua profonda all'acqua bassa: i fronti d'onda (blu) si avvicinano, λ si accorcia,
// e il raggio (rosso, perpendicolare ai fronti) si piega verso la perpendicolare al confine. Lungo il confine i fronti delle due
// parti si toccano, perché la frequenza è la stessa: λ1 : sin θ1 = λ2 : sin θ2.
export function impulso(x: number, riga: number): number {
  const { centro, h, w } = DATI_P7B.riflessione;
  const forma = h * Math.exp(-(((x - centro) / w) ** 2));
  return riga === 0 ? forma : -forma;
}
export function angoliRifrazione(): { theta1: number; theta2: number; passo: number } {
  const { lambda1, lambda2, angolo1 } = DATI_P7B.rifrazione;
  const theta1 = (angolo1 * Math.PI) / 180;
  const theta2 = Math.asin((lambda2 / lambda1) * Math.sin(theta1));
  return { theta1, theta2, passo: lambda1 / Math.sin(theta1) };
}
// Il pezzo di una retta (punto p, direzione d) che sta nel rettangolo, oppure null.
function taglia(p: Punto, d: Punto, x0: number, x1: number, y0: number, y1: number): [Punto, Punto] | null {
  let t0 = -Infinity, t1 = Infinity;
  for (const [pp, dd, lo, hi] of [[p.x, d.x, x0, x1], [p.y, d.y, y0, y1]] as [number, number, number, number][]) {
    if (Math.abs(dd) < 1e-12) { if (pp < lo || pp > hi) return null; continue; }
    const a = (lo - pp) / dd, b = (hi - pp) / dd;
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
  }
  if (t1 - t0 < 1) return null;
  return [P(p.x + t0 * d.x, p.y + t0 * d.y), P(p.x + t1 * d.x, p.y + t1 * d.y)];
}
export function frontiRifrazione(): { sinistra: [Punto, Punto][]; destra: [Punto, Punto][] } {
  const { x0, x1, y0, y1, confine } = DATI_P7B.rifrazione;
  const { theta1, theta2, passo } = angoliRifrazione();
  const sinistra: [Punto, Punto][] = [], destra: [Punto, Punto][] = [];
  // Ogni fronte attraversa il confine in un punto; a sinistra scende verso sinistra, a destra sale verso destra.
  for (let k = -12; k <= 12; k++) {
    const b = P(confine, (y0 + y1) / 2 + k * passo);
    const s = taglia(b, P(-Math.sin(theta1), Math.cos(theta1)), x0, confine, y0, y1);
    const d = taglia(b, P(Math.sin(theta2), -Math.cos(theta2)), confine, x1, y0, y1);
    if (s) sinistra.push(s);
    if (d) destra.push(d);
  }
  return { sinistra, destra };
}
{
  const { muro, da, righe } = DATI_P7B.riflessione;
  const { x0, x1, y0, y1, confine, raggio } = DATI_P7B.rifrazione;
  const prims: Prim[] = [];
  // La corda e il muro.
  prims.push(segmento(P(muro, 26), P(muro, 116), 'base', 4));
  prims.push(scritta(muro, 16, '', { chiave: 'fis.p7.estremoFisso', corpo: 10 }));
  righe.forEach((yc, r) => {
    const punti: Punto[] = [];
    for (let x = da; x <= muro + 1e-9; x += 2.5) punti.push(P(x, yc - impulso(x, r)));
    prims.push(curva(punti, 'blu', 2));
    prims.push(scritta(da, yc - 14, '', { chiave: r === 0 ? 'fis.p7.prima' : 'fis.p7.dopo', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  });
  prims.push(freccia(P(232, righe[0] - 28), P(284, righe[0] - 28), 'rosso'));
  prims.push(freccia(P(300, righe[1] + 28), P(240, righe[1] + 28), 'rosso'));
  prims.push(scritta(da + 4, righe[1] + 24, '', { chiave: 'fis.p7.capovolto', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  // La vasca: confine, fronti d'onda e raggio.
  prims.push(rettangoloVasca(x0, y0, x1, y1));
  prims.push(segmento(P(confine, y0), P(confine, y1), 'tenue', 1.2, true));
  const { sinistra, destra } = frontiRifrazione();
  for (const [a, b] of [...sinistra, ...destra]) prims.push(segmento(a, b, 'blu', 1.4));
  const { theta1, theta2 } = angoliRifrazione();
  const b = P(confine, raggio);
  prims.push(segmento(P(confine - 40, raggio), P(confine + 40, raggio), 'tenue', 0.8, true));
  prims.push(segmento(P(confine - 64 * Math.cos(theta1), raggio - 64 * Math.sin(theta1)), b, 'rosso', 2.2));
  prims.push(freccia(b, P(confine + 76 * Math.cos(theta2), raggio + 76 * Math.sin(theta2)), 'rosso', 2.2));
  prims.push(scritta((x0 + confine) / 2, 140, '', { chiave: 'fis.p7.profonda', corpo: 10 }));
  prims.push(scritta((confine + x1) / 2, 140, '', { chiave: 'fis.p7.bassa', corpo: 10 }));
  prims.push(scritta((x0 + confine) / 2, y1 + 13, '', { chiave: 'fis.p7.piuVeloce', corpo: 10, peso: 'normale' }));
  prims.push(scritta((confine + x1) / 2, y1 + 13, '', { chiave: 'fis.p7.piuLenta', corpo: 10, peso: 'normale' }));
  registra('fis-p7-riflessione', fig(400, 268, prims, 'fis.p7.riflessioneDid'));
}
function rettangoloVasca(x0: number, y0: number, x1: number, y1: number): Prim {
  return { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], bordo: 'tenue', spessore: 1, chiusa: true };
}

// La velocità del suono in sette materiali della tabella 17.1 di OpenStax: barre in scala (0,04 punti per m/s), ocra i gas,
// blu i liquidi, verdi i solidi. La gomma è un solido molto lento; nell'acciaio il suono è circa 18 volte più veloce che
// nell'aria a 0 °C.
{
  const { righe, x0, pxV, y0, passo, alto, asse } = DATI_P7B.velocita;
  const riempi: Tinta[] = ['pienoOcra', 'pieno', 'pienoVerde'];
  const bordo: Tinta[] = ['ocra', 'blu', 'verde'];
  const prims: Prim[] = [];
  righe.forEach(({ chiave, v, stato }, i) => {
    const yc = y0 + i * passo;
    const fine = x0 + v * pxV;
    prims.push({ t: 'poly', punti: [P(x0, yc - alto / 2), P(d1(fine), yc - alto / 2), P(d1(fine), yc + alto / 2), P(x0, yc + alto / 2)], riempi: riempi[stato], bordo: bordo[stato], spessore: 1.2, chiusa: true });
    prims.push(scritta(x0 - 8, yc, '', { chiave, corpo: 10, peso: 'normale', ancora: 'fine' }));
    prims.push(scritta(fine + 6, yc, String(v), { corpo: 10, ancora: 'inizio' }));
  });
  prims.push(freccia(P(x0, asse), P(396, asse), 'base', 1.4));
  prims.push(segmento(P(x0, y0 - passo / 2 - 4), P(x0, asse), 'base', 1.4));
  for (const v of [0, 2000, 4000, 6000]) {
    prims.push(segmento(P(x0 + v * pxV, asse), P(x0 + v * pxV, asse + 4), 'base', 1.2));
    prims.push(scritta(x0 + v * pxV, asse + 13, String(v), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(396, asse + 28, '', { chiave: 'fis.p7.velocitaMs', corpo: 10, peso: 'normale', ancora: 'fine' }));
  const voci = ['fis.p7.gas', 'fis.p7.liquidi', 'fis.p7.solidi'];
  voci.forEach((k, i) => {
    const x = [132, 200, 300][i];
    prims.push({ t: 'poly', punti: [P(x, 12), P(x + 12, 12), P(x + 12, 24), P(x, 24)], riempi: riempi[i], bordo: bordo[i], spessore: 1.2, chiusa: true });
    prims.push(scritta(x + 18, 18, '', { chiave: k, corpo: 10, ancora: 'inizio' }));
  });
  registra('fis-p7-velocita-suono', fig(400, 272, prims, 'fis.p7.velocitaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 11–14 (posizioni 711–714)
// ---------------------------------------------------------------------------

// Altezza, intensità e timbro: sei onde disegnate da noi. Altezza: stessa ampiezza, 2 oppure 4 periodi nella stessa
// larghezza (frequenza doppia). Intensità: stessi 3 periodi, ampiezza piccola o grande. Timbro: stesso periodo, una
// sinusoide pura e un'onda con armoniche, sin θ + 0,5 · sin 2θ + 0,3 · sin 3θ, riportata alla stessa ampiezza.
// Eco: la sorgente a 340 m da una parete di roccia, v = 340 m/s, l'eco arriva dopo 2 · d : v = 2 s.
// Doppler: una sorgente che va a destra con 0,4 volte la velocità del suono; i fronti partiti 4, 3, 2 e 1 periodi fa sono
// cerchi con il centro dove stava la sorgente quando sono partiti. Davanti la distanza fra i fronti è (1 − 0,4) · λ, dietro
// (1 + 0,4) · λ.
export const DATI_P7C = {
  timbro: { colonne: [25, 215], largo: 160, righe: [54, 136, 218], a: 16, periodi: [[2, 4], [3, 3], [2, 2]], piccola: 7, armoniche: [1, 0.5, 0.3] },
  eco: { x0: 40, parete: 330, suolo: 124, d: 340, v: 340, asse: 206, pxS: 120 },
  doppler: { x0: 170, yc: 140, lambda: 30, rapporto: 0.4, fronti: 4, ascoltatori: [28, 330] },
  // La scala dei decibel. A destra otto righe della tabella 17.2 di OpenStax (College Physics 2e, 17.3); a sinistra i limiti
  // svizzeri in dB(A): 85 dalla Suva (« Ab einem Lärmexpositionspegel LEX ≥ 85 dB(A) ist das Gehör gefährdet »), 93 per le
  // manifestazioni per ragazzi fino a 16 anni (V-NISSG, art. 19 cpv. 2, volantino dell'UFSP), 100 il livello orario più alto
  // ammesso e 125 il livello che non va mai superato, nemmeno per un istante (UFSP, « Anforderungen gemäss V-NISSG »).
  decibel: {
    esempi: [[0, 'fis.p7.db0'], [20, 'fis.p7.db20'], [40, 'fis.p7.db40'], [60, 'fis.p7.db60'], [80, 'fis.p7.db80'], [100, 'fis.p7.db100'], [120, 'fis.p7.db120'], [140, 'fis.p7.db140']] as [number, string][],
    limiti: [[85, 'fis.p7.lim85'], [93, 'fis.p7.lim93'], [100, 'fis.p7.lim100'], [125, 'fis.p7.lim125']] as [number, string][],
    asse: 150, y0: 308, pxDb: 2,
  },
};

export function ondaTimbro(x: number, colonna: number, riga: number): number {
  const { colonne, largo, a, periodi, piccola, armoniche } = DATI_P7C.timbro;
  const theta = (2 * Math.PI * periodi[riga][colonna] * (x - colonne[colonna])) / largo;
  if (riga === 1) return (colonna === 0 ? piccola : a) * Math.sin(theta);
  if (riga === 2 && colonna === 1) return (a * armoniche.reduce((s, c, k) => s + c * Math.sin((k + 1) * theta), 0)) / massimoArmoniche();
  return a * Math.sin(theta);
}
// Il massimo di sin θ + 0,5 · sin 2θ + 0,3 · sin 3θ su un periodo, cercato a passi di un millesimo di periodo.
export function massimoArmoniche(): number {
  const { armoniche } = DATI_P7C.timbro;
  let m = 0;
  for (let i = 0; i < 1000; i++) {
    const t = (2 * Math.PI * i) / 1000;
    m = Math.max(m, Math.abs(armoniche.reduce((s, c, k) => s + c * Math.sin((k + 1) * t), 0)));
  }
  return m;
}
{
  const { colonne, largo, righe, a } = DATI_P7C.timbro;
  const prims: Prim[] = [];
  const titoli = ['fis.p7.altezza', 'fis.p7.intensita', 'fis.p7.timbro'];
  const sotto = [['fis.p7.grave', 'fis.p7.acuto'], ['fis.p7.piano', 'fis.p7.forte'], ['fis.p7.puro', 'fis.p7.conArmoniche']];
  const tinte: Tinta[][] = [['blu', 'rosso'], ['blu', 'rosso'], ['blu', 'verde']];
  righe.forEach((yc, r) => {
    prims.push(scritta(200, yc - a - 14, '', { chiave: titoli[r], corpo: 11 }));
    colonne.forEach((x0, c) => {
      prims.push(segmento(P(x0, yc), P(x0 + largo, yc), 'tenue', 0.8, true));
      const punti: Punto[] = [];
      for (let x = x0; x <= x0 + largo + 1e-9; x += 2) punti.push(P(x, yc - ondaTimbro(x, c, r)));
      prims.push(curva(punti, tinte[r][c], 2));
      prims.push(scritta(x0 + largo / 2, yc + a + 11, '', { chiave: sotto[r][c], corpo: 10, peso: 'normale' }));
    });
  });
  registra('fis-p7-timbro', fig(400, 252, prims, 'fis.p7.timbroDid'));
}

// L'eco: il suono va dalla sorgente alla parete (d) e torna (d); sotto, l'asse del tempo con il grido a 0 s e l'eco a 2 s.
export function tempoEco(): number {
  const { d, v } = DATI_P7C.eco;
  return (2 * d) / v;
}
{
  const { x0, parete, suolo, d, v, asse, pxS } = DATI_P7C.eco;
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(parete, suolo), P(parete, 34), P(parete + 22, 22), P(parete + 48, 30), P(parete + 56, suolo)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
  prims.push(scritta(396, 10, '', { chiave: 'fis.p7.roccia', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(20, suolo), P(parete, suolo), 'base', 1.4));
  prims.push(pallino(P(x0, suolo - 16), 7, 'rosso', 'rosso'));
  prims.push(scritta(x0 + 12, suolo - 16, '', { chiave: 'fis.p7.sorgente', corpo: 10, ancora: 'inizio' }));
  prims.push(freccia(P(x0 + 16, 58), P(parete - 8, 58), 'rosso'));
  prims.push(scritta((x0 + parete) / 2, 46, '', { chiave: 'fis.p7.andata', corpo: 10, tinta: 'rosso' }));
  prims.push(freccia(P(parete - 8, 84), P(x0 + 16, 84), 'blu'));
  prims.push(scritta((x0 + parete) / 2, 96, '', { chiave: 'fis.p7.ritorno', corpo: 10, tinta: 'blu' }));
  prims.push(...doppia(P(x0, suolo + 12), P(parete, suolo + 12), 'base', 1.2));
  prims.push(scritta((x0 + parete) / 2, suolo + 24, `d = ${d} m`, { corpo: 10 }));
  // L'asse del tempo.
  const X = (t: number): number => x0 + t * pxS;
  const fine = X(tempoEco()) + 70;
  prims.push(freccia(P(x0, asse), P(fine, asse), 'base', 1.4));
  for (let t = 0; t <= tempoEco(); t++) {
    prims.push(segmento(P(X(t), asse), P(X(t), asse + 4), 'base', 1.2));
    prims.push(scritta(X(t), asse + 13, String(t), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(fine, asse + 13, '', { chiave: 'fis.p7.tempoS', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(segmento(P(X(0), asse - 22), P(X(0), asse), 'rosso', 3));
  prims.push(scritta(X(0) + 6, asse - 26, '', { chiave: 'fis.p7.grido', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(segmento(P(X(tempoEco()), asse - 22), P(X(tempoEco()), asse), 'blu', 3));
  prims.push(scritta(X(tempoEco()) - 6, asse - 26, '', { chiave: 'fis.p7.eco', corpo: 10, tinta: 'blu', ancora: 'fine' }));
  prims.push(scritta(X(1), asse - 36, '', { chiave: 'fis.p7.tempoEco', corpo: 10 }));
  prims.push(scritta(parete + 30, asse - 36, `v = ${v} m/s`, { corpo: 10, peso: 'normale' }));
  registra('fis-p7-eco', fig(400, 232, prims, 'fis.p7.ecoDid'));
}

// L'effetto Doppler: i fronti d'onda di una sorgente in moto. Il fronte k è partito k periodi prima della fine (k = 1 … 4),
// quando la sorgente stava k periodi più indietro; il suo raggio è k · λ.
export function frontiDoppler(): { c: Punto; r: number }[] {
  const { x0, yc, lambda, rapporto, fronti } = DATI_P7C.doppler;
  const out: { c: Punto; r: number }[] = [];
  for (let i = 0; i < fronti; i++) out.push({ c: P(x0 + i * rapporto * lambda, yc), r: (fronti - i) * lambda });
  return out;
}
{
  const { x0, yc, lambda, rapporto, fronti, ascoltatori } = DATI_P7C.doppler;
  const prims: Prim[] = [];
  for (const { c, r } of frontiDoppler()) prims.push({ t: 'cerchio', c, r, bordo: 'blu', spessore: 1.6 });
  const sorgente = P(x0 + fronti * rapporto * lambda, yc);
  prims.push(pallino(sorgente, 5, 'rosso', 'rosso'));
  prims.push(freccia(P(sorgente.x - 30, 10), P(sorgente.x + 30, 10), 'rosso', 2));
  prims.push(scritta(sorgente.x + 38, 10, '', { chiave: 'fis.p7.sorgenteMoto', corpo: 10, tinta: 'rosso', ancora: 'inizio' }));
  for (const x of ascoltatori) prims.push(pallino(P(x, yc), 5, 'verde', 'verde'));
  prims.push(scritta(100, 278, '', { chiave: 'fis.p7.dietro1', corpo: 10 }));
  prims.push(scritta(100, 292, '', { chiave: 'fis.p7.dietro2', corpo: 10, peso: 'normale' }));
  prims.push(scritta(300, 278, '', { chiave: 'fis.p7.davanti1', corpo: 10 }));
  prims.push(scritta(300, 292, '', { chiave: 'fis.p7.davanti2', corpo: 10, peso: 'normale' }));
  registra('fis-p7-doppler', fig(400, 302, prims, 'fis.p7.dopplerDid'));
}

// La scala dei decibel: un asse verticale da 0 a 140 dB, due punti per decibel. A destra gli esempi di OpenStax ogni 20 dB, a
// sinistra, in rosso, i limiti svizzeri.
{
  const { esempi, limiti, asse, y0, pxDb } = DATI_P7C.decibel;
  const Y = (db: number): number => y0 - db * pxDb;
  const prims: Prim[] = [];
  prims.push(freccia(P(asse, y0), P(asse, 8), 'base', 1.6));
  prims.push(scritta(asse - 8, 12, 'dB', { corpo: 10, ancora: 'fine' }));
  prims.push(scritta(70, 12, '', { chiave: 'fis.p7.svizzera', corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(275, 12, '', { chiave: 'fis.p7.esempiDb', corpo: 10 }));
  for (const [db, chiave] of esempi) {
    prims.push(segmento(P(asse, Y(db)), P(asse + 4, Y(db)), 'base', 1.2));
    prims.push(scritta(asse + 8, Y(db), String(db), { corpo: 10, ancora: 'inizio' }));
    prims.push(scritta(asse + 32, Y(db), '', { chiave, corpo: 10, peso: 'normale', ancora: 'inizio' }));
  }
  for (const [db, chiave] of limiti) {
    prims.push(segmento(P(asse - 8, Y(db)), P(asse, Y(db)), 'rosso', 2));
    prims.push(scritta(asse - 12, Y(db), '', { chiave, corpo: 10, tinta: 'rosso', ancora: 'fine' }));
  }
  registra('fis-p7-decibel', fig(400, 320, prims, 'fis.p7.decibelDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 7 (posizione 790): la mappa dei sei blocchi
// ---------------------------------------------------------------------------

// Sei riquadri attorno all'ellisse « Parte 7 », come fis-p6-mappa: ogni blocco ha il suo nome e le sue lezioni.
const rettangolo = (x: number, y: number, w: number, h: number, riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6): Prim =>
  ({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore, chiusa: true });

export const MAPPA_P7 = {
  blocchi: [
    { chiave: 'fis.p7.bOscillazioni', lezioni: 'fis.p7.lezOscillazioni', numeri: [1, 2], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p7.bOnde', lezioni: 'fis.p7.lezOnde', numeri: [3, 4, 5], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p7.bFenomeni', lezioni: 'fis.p7.lezFenomeni', numeri: [6, 7, 8], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p7.bSuono', lezioni: 'fis.p7.lezSuono', numeri: [9, 10], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p7.bAscolto', lezioni: 'fis.p7.lezAscolto', numeri: [11, 12], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p7.bEcoDoppler', lezioni: 'fis.p7.lezEcoDoppler', numeri: [13, 14], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P7;
  const prims: Prim[] = [];
  centri.forEach((c) => {
    const l = Math.hypot(c[0] - centro.x, c[1] - centro.y);
    const v = P((c[0] - centro.x) / l, (c[1] - centro.y) / l);
    // Dal bordo dell'ellisse al bordo del riquadro.
    const te = 1 / Math.hypot(v.x / centro.rx, v.y / centro.ry);
    const tr = Math.min(largo / 2 / Math.abs(v.x || 1e-9), alto / 2 / Math.abs(v.y || 1e-9));
    prims.push(segmento(P(centro.x + v.x * te, centro.y + v.y * te), P(c[0] - v.x * tr, c[1] - v.y * tr), 'tenue', 1.6));
  });
  prims.push({ t: 'ellisse', c: P(centro.x, centro.y), rx: centro.rx, ry: centro.ry, riempi: 'pieno', bordo: 'base', spessore: 1.8 });
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p7.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p7-mappa', fig(400, 340, prims, 'fis.p7.mappaDid'));
}
