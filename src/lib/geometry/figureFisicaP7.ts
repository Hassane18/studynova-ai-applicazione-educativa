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
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';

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
