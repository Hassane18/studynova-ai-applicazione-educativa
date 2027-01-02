// Le figure del corso completo di fisica, parte 11 « Fisica moderna » (fis-p11-*, es-fis-p11-*).
// Disegnate con la regola del centro: il punto p di una scritta è il suo centro visivo.
// Fonti (lette per intero): Wikipedia (English) « Michelson–Morley experiment » (1887, nessuna differenza di velocità della luce),
// « Wilhelm Röntgen » (raggi X, 8 novembre 1895), « Henri Becquerel » (1896, la radiazione viene dall'uranio stesso), « J. J. Thomson »
// (1897, l'elettrone), « Planck constant » (h postulata nel 1900), « Annus mirabilis papers » (1905, Berna), « Rutherford model »
// (1911, un nucleo compatto), « Bohr model » (1913), « Plum pudding model » (1904), « Geiger–Marsden experiments » (1909, qualche alfa
// deviata oltre 90°, circa 1 su 8000 torna indietro), « Atomic nucleus » (il nucleo è da 27 000 a 60 000 volte più piccolo dell'atomo),
// « Black-body radiation », « Wien's displacement law » (b = 2,898 · 10⁻³ m · K), « Rayleigh–Jeans law », « Photoelectric effect »,
// « Work function » (potassio 2,29 eV), « Balmer series » (656, 486, 434, 410 nm); NIST CODATA 2022 per h, c, e, k e l'energia di
// Rydberg 13,605 693 eV.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { carica, segno } from './figureFisicaP9';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}
type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });
const cerchio = (c: Punto, r: number, riempi: Tinta | undefined, bordo: Tinta, spessore = 1.4, tratteggio = false): Prim =>
  ({ t: 'cerchio', c: P(d1(c.x), d1(c.y)), r, riempi, bordo, spessore, tratteggio: tratteggio || undefined });
const rettangolo = (x0: number, y0: number, x1: number, y1: number, riempi?: Tinta, bordo?: Tinta, spessore = 1.2): Prim =>
  ({ t: 'poly', punti: [P(d1(x0), d1(y0)), P(d1(x1), d1(y0)), P(d1(x1), d1(y1)), P(d1(x0), d1(y1))], riempi, bordo, spessore, chiusa: true });
const linea = (punti: Punto[], tinta: Tinta, spessore = 2, tratteggio = false): Prim =>
  ({ t: 'poly', punti: punti.map((p) => P(d1(p.x), d1(p.y))), bordo: tinta, spessore, chiusa: false, tratteggio: tratteggio || undefined });

// Le costanti fisiche (NIST CODATA 2022; h, c, e e k sono esatte dal 2019).
export const COSTANTI = {
  h: 6.62607015e-34, // J · s
  c: 299792458, // m/s
  e: 1.602176634e-19, // C, e anche J per eV
  k: 1.380649e-23, // J/K
  rydbergEV: 13.605693122990, // eV
  wien: 2.897771955e-3, // m · K
};
// Energia di un fotone in eV dalla lunghezza d'onda in nm: E = h · c : λ.
export const energiaFotoneEV = (lambdaNm: number): number => (COSTANTI.h * COSTANTI.c) / (lambdaNm * 1e-9) / COSTANTI.e;
// Frequenza in unità di 10¹⁴ Hz dalla lunghezza d'onda in nm: f = c : λ.
export const frequenza14 = (lambdaNm: number): number => COSTANTI.c / (lambdaNm * 1e-9) / 1e14;
// La legge di Planck per unità di lunghezza d'onda, senza le costanti davanti (bastano i rapporti): 1 : (λ⁵ · (e^x − 1)), x = h · c : (λ · k · T).
export function planck(lambdaNm: number, T: number): number {
  const l = lambdaNm * 1e-9;
  const x = (COSTANTI.h * COSTANTI.c) / (l * COSTANTI.k * T);
  return 1 / (l ** 5 * (Math.exp(x) - 1));
}
// La previsione classica (Rayleigh e Jeans) con la stessa scala di planck: per λ grande le due curve coincidono.
export function rayleighJeans(lambdaNm: number, T: number): number {
  const l = lambdaNm * 1e-9;
  return (COSTANTI.k * T) / (COSTANTI.h * COSTANTI.c * l ** 4);
}
// Il livello n dell'atomo di idrogeno secondo Bohr, in eV: E = −13,6 eV : n².
export const livelloBohr = (n: number): number => -COSTANTI.rydbergEV / (n * n);

// Un fotone disegnato come un'onda: mezze onde di Bézier quadratiche (cresta alta « ampiezza ») lungo una retta orizzontale, poi
// una punta di freccia. La lunghezza d'onda disegnata è lambdaPx; le mezze onde sono intere, quindi la fine cade dove finisce l'ultima.
export function ondaFotone(x0: number, x1: number, y: number, lambdaPx: number, ampiezza: number, tinta: Tinta): Prim[] {
  const mezza = lambdaPx / 2;
  const n = Math.floor((x1 - x0) / mezza);
  let d = `M${d1(x0)} ${d1(y)}`;
  for (let i = 0; i < n; i++) {
    const s = i % 2 === 0 ? -1 : 1;
    d += ` Q${d1(x0 + mezza * i + mezza / 2)} ${d1(y + s * 2 * ampiezza)} ${d1(x0 + mezza * (i + 1))} ${d1(y)}`;
  }
  const fine = x0 + mezza * n;
  return [{ t: 'path', d, bordo: tinta, spessore: 1.8 }, freccia(P(fine - 1, y), P(fine + 9, y), tinta, 1.8)];
}

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 1101–1105)
// ---------------------------------------------------------------------------

export const DATI_P11A = {
  // 1101: le scoperte dal 1887 al 1913 su un asse del tempo verticale, 9 punti per anno; a destra un'etichetta per scoperta, a passo
  // costante, collegata all'anno da una linea.
  cronologia: {
    anno0: 1885, anno1: 1915, x: 60, y0: 44, perAnno: 9, yPrimo: 56, yUltimo: 302, xScritte: 126, xNome: 160,
    eventi: [
      { anno: 1887, nome: '', chiaveNome: 'fis.p11.nomeMM', chiave: 'fis.p11.ev1887' },
      { anno: 1895, nome: 'Röntgen', chiaveNome: '', chiave: 'fis.p11.ev1895' },
      { anno: 1896, nome: 'Becquerel', chiaveNome: '', chiave: 'fis.p11.ev1896' },
      { anno: 1897, nome: 'Thomson', chiaveNome: '', chiave: 'fis.p11.ev1897' },
      { anno: 1900, nome: 'Planck', chiaveNome: '', chiave: 'fis.p11.ev1900' },
      { anno: 1905, nome: '', chiaveNome: 'fis.p11.nomeEinstein', chiave: 'fis.p11.ev1905' },
      { anno: 1911, nome: 'Rutherford', chiaveNome: '', chiave: 'fis.p11.ev1911' },
      { anno: 1913, nome: 'Bohr', chiaveNome: '', chiave: 'fis.p11.ev1913' },
    ],
  },
  // 1102: il « panettone » di Thomson (carica positiva ovunque, elettroni dentro) e l'atomo di Rutherford (nucleo piccolo al centro,
  // elettroni intorno, quasi tutto vuoto). Il nucleo è ingrandito: vero sarebbe da 27 000 a 60 000 volte più piccolo dell'atomo.
  modelli: {
    r: 66, centri: [P(100, 100), P(300, 100)], rElettrone: 8, rNucleo: 7,
    elettroniThomson: [P(0, 0), P(36, 0), P(18, 31), P(-18, 31), P(-36, 0), P(-18, -31), P(18, -31)],
    piuThomson: [P(20, 14), P(-20, 14), P(0, -22), P(0, 46), P(38, -28), P(-38, -28), P(48, 24), P(-48, 24)],
    elettroniRutherford: [P(44, -24), P(-30, -44), P(-50, 16), P(8, 52), P(36, 34)],
  },
  // 1102: particelle alfa verso un nucleo d'oro (ingrandito, non in scala). d = distanza minima di un urto frontale; b = distanza della
  // retta di arrivo dal nucleo. La deviazione vale 2 · arctan(d : (2 · b)): piccola per b grande, oltre 90° per b molto piccolo.
  lamina: { nucleo: P(250, 124), rNucleo: 6, d: 10, b: [-92, -62, -32, -10, 1, 26, 58, 90], x0: 12, passo: 0.25 },
  // 1103: le curve del corpo nero (legge di Planck) a 6000, 5000 e 4000 K e la previsione classica a 6000 K; la banda visibile 380–760 nm.
  corponero: {
    x0: 56, x1: 366, y0: 214, yCima: 56, lMax: 2000, temperature: [6000, 5000, 4000], tinte: ['blu', 'verde', 'rosso'] as Tinta[],
    visibile: [380, 760] as [number, number], passoNm: 20, yTaglio: 36,
  },
  // 1104: tre fotoni sul potassio (W = 2,29 eV): rosso 700 nm (1,77 eV: nessun elettrone), verde 500 nm (2,48 eV: Kmax = 0,19 eV),
  // viola 400 nm (3,10 eV: Kmax = 0,81 eV). Sotto, il grafico Kmax = h · f − W.
  fotoelettrico: {
    W: 2.29, lastra: [236, 22, 248, 132] as [number, number, number, number], xPartenza: 34, angoloElettrone: 20, fotoni: [
      { lambda: 700, y: 40, tinta: 'rosso' as Tinta, chiave: 'fis.p11.fotRosso', esito: 'fis.p11.nessunElettrone' },
      { lambda: 500, y: 80, tinta: 'verde' as Tinta, chiave: 'fis.p11.fotVerde', esito: 'fis.p11.k019' },
      { lambda: 400, y: 120, tinta: 'viola' as Tinta, chiave: 'fis.p11.fotViola', esito: 'fis.p11.k081' },
    ],
    pxPerNm: 1 / 25, ampiezza: 5, pxPerEV: 42,
    grafico: { x0: 62, y0: 306, pxF: 29, pxK: 56, fMax: 10, kMax: 2 },
  },
  // 1105: i livelli dell'idrogeno secondo Bohr (E = −13,6 eV : n², in scala) e le quattro cadute su n = 2 che danno le righe visibili di
  // Balmer; a destra lo spettro con le righe alle lunghezze d'onda della tabella di Wikipedia (in aria).
  bohr: {
    y0: 30, pxPerEV: 17.8, xLivelli: [30, 180], n: [1, 2, 3, 4, 5, 6], xFrecce: [64, 92, 120, 148],
    balmer: [
      { n: 3, lambda: 656.279, tinta: 'rosso' as Tinta },
      { n: 4, lambda: 486.135, tinta: 'celeste' as Tinta },
      { n: 5, lambda: 434.0472, tinta: 'blu' as Tinta },
      { n: 6, lambda: 410.1734, tinta: 'viola' as Tinta },
    ],
    spettro: { x0: 212, x1: 392, l0: 380, l1: 680, y0: 176, y1: 206 },
  },
};

// Lezione 1 — dal 1887 al 1913: le scoperte che aprono la fisica moderna.
{
  const D = DATI_P11A.cronologia;
  const prims: Prim[] = [];
  const yAnno = (a: number) => D.y0 + (a - D.anno0) * D.perAnno;
  prims.push(scritta(200, 16, '', { chiave: 'fis.p11.cronologiaTitolo', corpo: 12 }));
  prims.push(segmento(P(D.x, yAnno(D.anno0)), P(D.x, yAnno(D.anno1)), 'base', 2));
  for (let a = D.anno0; a <= D.anno1; a += 5) {
    prims.push(segmento(P(D.x - 5, yAnno(a)), P(D.x + 5, yAnno(a)), 'base', 1.4));
    prims.push(scritta(D.x - 28, yAnno(a), String(a), { corpo: 10, peso: 'normale' }));
  }
  const passo = (D.yUltimo - D.yPrimo) / (D.eventi.length - 1);
  D.eventi.forEach((ev, i) => {
    const ya = yAnno(ev.anno);
    const ys = D.yPrimo + i * passo;
    prims.push(segmento(P(D.x + 5, ya), P(D.xScritte - 8, ys), 'tenue', 1.2));
    prims.push(cerchio(P(D.x, ya), 3.5, 'rosso', 'rosso', 1));
    prims.push(scritta(D.xScritte, ys - 8, String(ev.anno), { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    prims.push(scritta(D.xNome, ys - 8, ev.nome, { chiave: ev.chiaveNome || undefined, corpo: 11, ancora: 'inizio' }));
    prims.push(scritta(D.xScritte, ys + 8, '', { chiave: ev.chiave, corpo: 10.5, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p11-cronologia', fig(400, 320, prims, 'fis.p11.cronologiaDid'));
}

// Lezione 2 — i modelli dell'atomo di Thomson (1904) e di Rutherford (1911).
{
  const D = DATI_P11A.modelli;
  const prims: Prim[] = [];
  const [cT, cR] = D.centri;
  prims.push(cerchio(cT, D.r, 'pienoRosso', 'rosso', 1.6));
  for (const p of D.piuThomson) prims.push(...segno(P(cT.x + p.x, cT.y + p.y), '+', 4, 1.8));
  for (const p of D.elettroniThomson) prims.push(...carica(P(cT.x + p.x, cT.y + p.y), D.rElettrone, '−'));
  prims.push(cerchio(cR, D.r, undefined, 'tenue', 1.4, true));
  prims.push(...carica(cR, D.rNucleo, '+'));
  for (const p of D.elettroniRutherford) prims.push(...carica(P(cR.x + p.x, cR.y + p.y), D.rElettrone, '−'));
  prims.push(scritta(cT.x, 186, 'Thomson, 1904', { corpo: 12 }));
  prims.push(scritta(cT.x, 204, '', { chiave: 'fis.p11.thomsonNota', corpo: 10.5, peso: 'normale' }));
  prims.push(scritta(cR.x, 186, 'Rutherford, 1911', { corpo: 12 }));
  prims.push(scritta(cR.x, 204, '', { chiave: 'fis.p11.rutherfordNota', corpo: 10.5, peso: 'normale' }));
  prims.push(scritta(200, 226, '', { chiave: 'fis.p11.nonInScala', corpo: 10, peso: 'normale', tinta: 'viola' }));
  registra('fis-p11-modelli', fig(400, 238, prims, 'fis.p11.modelliDid'));
}

// La traiettoria di una particella alfa respinta dal nucleo (forza ∝ 1 : r²): velocità 1, costante K = d : 2, così un urto frontale si
// ferma a distanza d. Passi di Runge-Kutta; la traccia esce dal riquadro.
export function traiettoriaAlfa(nucleo: Punto, d: number, b: number, x0: number, passo: number, riquadro = { x0: 4, y0: 4, x1: 396, y1: 226 }): Punto[] {
  const K = d / 2;
  const acc = (p: Punto): Punto => {
    const dx = p.x - nucleo.x, dy = p.y - nucleo.y, r3 = (dx * dx + dy * dy) ** 1.5;
    return P((K * dx) / r3, (K * dy) / r3);
  };
  let p = P(x0, nucleo.y + b);
  let v = P(1, 0);
  const punti: Punto[] = [p];
  for (let i = 0; i < 20000; i++) {
    // Runge-Kutta 4 per il sistema (p, v).
    const a1 = acc(p);
    const p2 = P(p.x + (v.x * passo) / 2, p.y + (v.y * passo) / 2), v2 = P(v.x + (a1.x * passo) / 2, v.y + (a1.y * passo) / 2);
    const a2 = acc(p2);
    const p3 = P(p.x + (v2.x * passo) / 2, p.y + (v2.y * passo) / 2), v3 = P(v.x + (a2.x * passo) / 2, v.y + (a2.y * passo) / 2);
    const a3 = acc(p3);
    const p4 = P(p.x + v3.x * passo, p.y + v3.y * passo), v4 = P(v.x + a3.x * passo, v.y + a3.y * passo);
    const a4 = acc(p4);
    p = P(p.x + (passo / 6) * (v.x + 2 * v2.x + 2 * v3.x + v4.x), p.y + (passo / 6) * (v.y + 2 * v2.y + 2 * v3.y + v4.y));
    v = P(v.x + (passo / 6) * (a1.x + 2 * a2.x + 2 * a3.x + a4.x), v.y + (passo / 6) * (a1.y + 2 * a2.y + 2 * a3.y + a4.y));
    punti.push(p);
    if (p.x < riquadro.x0 || p.x > riquadro.x1 || p.y < riquadro.y0 || p.y > riquadro.y1) break;
  }
  return punti;
}
// Tiene un punto solo quando la direzione cambia abbastanza o ogni 24 unità, più il primo e l'ultimo: la curva resta fedele e corta.
function semplifica(punti: Punto[]): Punto[] {
  const out: Punto[] = [punti[0]];
  let ultimo = punti[0];
  let dirUltima = Math.atan2(punti[1].y - punti[0].y, punti[1].x - punti[0].x);
  for (let i = 1; i < punti.length - 1; i++) {
    const dir = Math.atan2(punti[i + 1].y - punti[i].y, punti[i + 1].x - punti[i].x);
    const lontano = Math.hypot(punti[i].x - ultimo.x, punti[i].y - ultimo.y);
    if (Math.abs(dir - dirUltima) > 0.05 || lontano > 24) { out.push(punti[i]); ultimo = punti[i]; dirUltima = dir; }
  }
  // Un punto 5 unità prima della fine: l'ultimo tratto (e la freccia) segue davvero la direzione finale.
  const z = punti[punti.length - 1];
  let j = punti.length - 2;
  while (j > 0 && Math.hypot(z.x - punti[j].x, z.y - punti[j].y) < 5) j--;
  if (out[out.length - 1] !== punti[j]) out.push(punti[j]);
  out.push(z);
  return out;
}

// Lezione 2 — l'esperimento di Geiger e Marsden visto da vicino: alfa verso un nucleo d'oro.
{
  const D = DATI_P11A.lamina;
  const prims: Prim[] = [];
  for (const b of D.b) {
    const tr = semplifica(traiettoriaAlfa(D.nucleo, D.d, b, D.x0, D.passo));
    prims.push(linea(tr, 'verde', 1.6));
    const a = tr[tr.length - 2], z = tr[tr.length - 1];
    const l = Math.hypot(z.x - a.x, z.y - a.y);
    prims.push(freccia(P(z.x - ((z.x - a.x) / l) * 10, z.y - ((z.y - a.y) / l) * 10), z, 'verde', 1.6));
  }
  prims.push(...carica(D.nucleo, D.rNucleo, '+'));
  prims.push(segmento(P(D.nucleo.x + 9, D.nucleo.y), P(D.nucleo.x + 36, D.nucleo.y), 'tenue', 1.2));
  prims.push(scritta(D.nucleo.x + 42, D.nucleo.y, '', { chiave: 'fis.p11.nucleoOro', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(14, 16, '', { chiave: 'fis.p11.alfa', corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(200, 238, '', { chiave: 'fis.p11.laminaNota', corpo: 10.5, peso: 'normale' }));
  registra('fis-p11-lamina', fig(400, 250, prims, 'fis.p11.laminaDid'));
}

// Lezione 3 — le curve del corpo nero e la « catastrofe ultravioletta » della fisica classica.
{
  const D = DATI_P11A.corponero;
  const prims: Prim[] = [];
  const xL = (l: number) => D.x0 + (l / D.lMax) * (D.x1 - D.x0);
  const picco = planck(COSTANTI.wien / D.temperature[0] * 1e9, D.temperature[0]);
  const yI = (v: number) => D.y0 - (v / picco) * (D.y0 - D.yCima);
  prims.push(rettangolo(xL(D.visibile[0]), D.yCima - 8, xL(D.visibile[1]), D.y0, 'pienoOcra', undefined, 0));
  prims.push(scritta((xL(D.visibile[0]) + xL(D.visibile[1])) / 2, D.yCima - 18, '', { chiave: 'fis.p11.visibile', corpo: 10.5, tinta: 'ocra' }));
  prims.push(freccia(P(D.x0, D.y0), P(D.x1 + 18, D.y0), 'base', 1.6));
  prims.push(freccia(P(D.x0, D.y0), P(D.x0, D.yCima - 22), 'base', 1.6));
  for (let l = 0; l <= D.lMax; l += 500) {
    prims.push(segmento(P(xL(l), D.y0), P(xL(l), D.y0 + 5), 'base', 1.4));
    prims.push(scritta(xL(l), D.y0 + 15, String(l), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta((D.x0 + D.x1) / 2, D.y0 + 34, '', { chiave: 'fis.p11.lunghezzaOnda', corpo: 10.5, peso: 'normale' }));
  prims.push(scritta(D.x0 + 8, D.yCima - 40, '', { chiave: 'fis.p11.intensita', corpo: 10.5, peso: 'normale', ancora: 'inizio' }));
  // La previsione classica a 6000 K, tratteggiata, tagliata dove esce in alto.
  const rj: Punto[] = [];
  for (let l = D.lMax; l >= D.passoNm; l -= D.passoNm) {
    const y = yI(rayleighJeans(l, D.temperature[0]));
    if (y < D.yTaglio) {
      // Ultimo tratto fino al bordo in alto, per bisezione sulla lunghezza d'onda.
      let lo = l, hi = l + D.passoNm;
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (yI(rayleighJeans(m, D.temperature[0])) < D.yTaglio) lo = m; else hi = m; }
      rj.push(P(xL(hi), D.yTaglio));
      break;
    }
    rj.push(P(xL(l), y));
  }
  prims.push(linea(rj, 'blu', 1.6, true));
  D.temperature.forEach((T, i) => {
    const pp: Punto[] = [];
    for (let l = D.passoNm; l <= D.lMax; l += D.passoNm) pp.push(P(xL(l), yI(planck(l, T))));
    prims.push(linea([P(D.x0, D.y0), ...pp], D.tinte[i], 2));
  });
  // La legenda in alto a destra.
  const leg = [...D.temperature.map((T, i) => ({ tinta: D.tinte[i], testo: `${T} K`, chiave: '', tratteggio: false })),
    { tinta: 'blu' as Tinta, testo: '', chiave: 'fis.p11.classica', tratteggio: true }];
  leg.forEach((r, i) => {
    const y = 70 + i * 18;
    prims.push(segmento(P(270, y), P(286, y), r.tinta, 2, r.tratteggio));
    prims.push(scritta(292, y, r.testo, { chiave: r.chiave || undefined, corpo: 10, tinta: r.tinta, ancora: 'inizio' }));
  });
  registra('fis-p11-corponero', fig(400, 262, prims, 'fis.p11.corponeroDid'));
}

// Lezione 4 — l'effetto fotoelettrico sul potassio: tre colori, e sotto il grafico dell'energia degli elettroni.
{
  const D = DATI_P11A.fotoelettrico;
  const prims: Prim[] = [];
  const [lx0, ly0, lx1, ly1] = D.lastra;
  prims.push(rettangolo(lx0, ly0, lx1, ly1, 'grigio', 'base', 1.4));
  prims.push(scritta((lx0 + lx1) / 2, ly1 + 12, '', { chiave: 'fis.p11.potassio', corpo: 10.5 }));
  for (const f of D.fotoni) {
    prims.push(...ondaFotone(D.xPartenza, lx0 - 12, f.y, f.lambda * D.pxPerNm, D.ampiezza, f.tinta));
    prims.push(scritta(D.xPartenza, f.y - 15, '', { chiave: f.chiave, corpo: 10, peso: 'normale', tinta: f.tinta, ancora: 'inizio' }));
    const K = energiaFotoneEV(f.lambda) - D.W;
    if (K > 0) {
      // Un elettrone esce dalla faccia illuminata, in su e verso sinistra (20° sopra l'orizzontale), con una freccia lunga Kmax · 42.
      const p = P(lx0 - 8, f.y - 14);
      const a = (D.angoloElettrone * Math.PI) / 180;
      const inizio = P(p.x - 6, p.y - 2);
      const l = K * D.pxPerEV;
      prims.push(...carica(p, 4.5, '−'));
      prims.push(freccia(inizio, P(inizio.x - l * Math.cos(a), inizio.y - l * Math.sin(a)), 'blu', 1.6));
    }
    prims.push(scritta(lx1 + 8, f.y, '', { chiave: f.esito, corpo: 10, peso: 'normale', ancora: 'inizio' }));
  }
  // Il grafico Kmax (eV) in funzione di f (in 10¹⁴ Hz): Kmax = h · f − W, zero fino alla frequenza di soglia f₀ = W : h.
  const G = D.grafico;
  const xF = (f: number) => G.x0 + f * G.pxF;
  const yK = (k: number) => G.y0 - k * G.pxK;
  prims.push(scritta(200, 162, '', { chiave: 'fis.p11.graficoTitolo', corpo: 10.5 }));
  prims.push(freccia(P(G.x0, G.y0), P(xF(G.fMax) + 20, G.y0), 'base', 1.6));
  prims.push(freccia(P(G.x0, G.y0), P(G.x0, yK(G.kMax) - 16), 'base', 1.6));
  for (let f = 0; f <= G.fMax; f += 2) {
    prims.push(segmento(P(xF(f), G.y0), P(xF(f), G.y0 + 5), 'base', 1.4));
    prims.push(scritta(xF(f), G.y0 + 14, String(f), { corpo: 10, peso: 'normale' }));
  }
  for (let k = 1; k <= G.kMax; k++) {
    prims.push(segmento(P(G.x0 - 5, yK(k)), P(G.x0, yK(k)), 'base', 1.4));
    prims.push(scritta(G.x0 - 12, yK(k), String(k), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xF(G.fMax) + 4, G.y0 - 14, '', { chiave: 'fis.p11.asseF', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(G.x0 + 10, yK(G.kMax) - 12, '', { chiave: 'fis.p11.asseK', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  const hEV = COSTANTI.h / COSTANTI.e * 1e14; // eV per 10¹⁴ Hz
  const f0 = D.W / hEV;
  prims.push(segmento(P(xF(f0), G.y0), P(xF(G.fMax), yK(hEV * G.fMax - D.W)), 'rosso', 2));
  prims.push(scritta(xF(f0), G.y0 + 14, 'f₀', { corpo: 11, tinta: 'rosso' }));
  for (const f of D.fotoni) {
    const fr = frequenza14(f.lambda);
    const K = Math.max(0, hEV * fr - D.W);
    prims.push(cerchio(P(xF(fr), yK(K)), 4, f.tinta, 'base', 1));
  }
  registra('fis-p11-fotoelettrico', fig(400, 330, prims, 'fis.p11.fotoelettricoDid'));
}

// Lezione 5 — i livelli dell'idrogeno secondo Bohr e le righe di Balmer.
{
  const D = DATI_P11A.bohr;
  const prims: Prim[] = [];
  const yE = (E: number) => D.y0 - E * D.pxPerEV;
  const [xa, xb] = D.xLivelli;
  prims.push(segmento(P(xa, yE(0)), P(xb, yE(0)), 'tenue', 1.2, true));
  for (const n of D.n) prims.push(segmento(P(xa, yE(livelloBohr(n))), P(xb, yE(livelloBohr(n))), 'base', n <= 3 ? 2 : 1.2));
  prims.push(scritta(xb + 8, yE(livelloBohr(1)), 'n = 1', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(xb + 8, yE(livelloBohr(1)) - 16, '', { chiave: 'fis.p11.e1', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(xb + 8, yE(livelloBohr(2)), 'n = 2', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(xb + 56, yE(livelloBohr(2)), '', { chiave: 'fis.p11.e2', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(xb + 8, yE(livelloBohr(3)), 'n = 3', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(xb + 56, yE(livelloBohr(3)), '', { chiave: 'fis.p11.e3', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(xb + 8, yE(0) + 4, 'n = 4, 5, 6 … ∞', { corpo: 10, ancora: 'inizio' }));
  D.balmer.forEach((r, i) => {
    prims.push(freccia(P(D.xFrecce[i], yE(livelloBohr(r.n))), P(D.xFrecce[i], yE(livelloBohr(2))), r.tinta, 2));
  });
  prims.push(scritta((xa + xb) / 2, yE(livelloBohr(2)) + 16, '', { chiave: 'fis.p11.caduteSu2', corpo: 10, peso: 'normale' }));
  // Lo spettro: una striscia scura con le quattro righe colorate; i numeri dei nanometri sopra e sotto, alternati.
  const S = D.spettro;
  const xS = (l: number) => S.x0 + ((l - S.l0) / (S.l1 - S.l0)) * (S.x1 - S.x0);
  prims.push(rettangolo(S.x0, S.y0, S.x1, S.y1, 'inchiostro', 'base', 1));
  D.balmer.forEach((r, i) => {
    const x = xS(r.lambda);
    prims.push(segmento(P(x, S.y0 + 2), P(x, S.y1 - 2), r.tinta, 3));
    const sopra = i % 2 === 1;
    prims.push(scritta(x, sopra ? S.y0 - 9 : S.y1 + 10, String(Math.round(r.lambda)), { corpo: 10, tinta: r.tinta }));
  });
  prims.push(scritta((S.x0 + S.x1) / 2, S.y1 + 28, '', { chiave: 'fis.p11.nm', corpo: 10, peso: 'normale' }));
  prims.push(scritta((S.x0 + S.x1) / 2, S.y0 - 30, '', { chiave: 'fis.p11.balmer', corpo: 10.5 }));
  registra('fis-p11-bohr', fig(400, 300, prims, 'fis.p11.bohrDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 1106–1110)
// Fonti (lette per intero): Wikipedia (English) « Double-slit experiment » (Young 1801; elettroni uno alla volta: le frange si
// formano poco a poco), « Laser » (luce coerente, emissione stimolata), « Light-emitting diode » (un solo colore, dato dal band gap),
// « Special relativity » (i due postulati del 1905: la luce ha la stessa velocità per tutti), « Time dilation » (l'orologio a luce,
// Δt′ = γ · Δt), « Lorentz factor » (tabella: 0,6 → 1,25; 0,866 → 2; 0,98 → 5), « Mass–energy equivalence » (E = m · c²; 1 kg ↔
// 25,0 miliardi di kWh; nella fissione dell'uranio si perde circa lo 0,1 % della massa); ElCom (economia domestica tipica 4500 kWh).
// ---------------------------------------------------------------------------

// Il fattore di Lorentz γ = 1 : √(1 − β²), con β = v : c.
export const gammaLorentz = (beta: number): number => 1 / Math.sqrt(1 - beta * beta);
// L'intensità sullo schermo di due fenditure puntiformi: cos²(π · Δ : λ), con Δ la differenza dei due percorsi (calcolata esatta).
export function intensitaDueFenditure(y: number, fenditure: [number, number], xBarriera: number, xSchermo: number, lambda: number): number {
  const L = xSchermo - xBarriera;
  const delta = Math.hypot(L, y - fenditure[0]) - Math.hypot(L, y - fenditure[1]);
  return Math.cos((Math.PI * delta) / lambda) ** 2;
}
// Numeri a caso ripetibili (mulberry32), per i puntini degli elettroni.
function casuale(seme: number): () => number {
  let a = seme >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Le posizioni y di n elettroni che arrivano sullo schermo: scelte a caso con probabilità proporzionale all'intensità (rigetto).
export function elettroniSulloSchermo(n: number, seme: number, y0: number, y1: number, I: (y: number) => number): number[] {
  const r = casuale(seme);
  const out: number[] = [];
  while (out.length < n) {
    const y = y0 + r() * (y1 - y0);
    if (r() < I(y)) out.push(y);
  }
  return out;
}
function arco(c: Punto, raggio: number, da: number, a: number): string {
  const p = (g: number) => P(c.x + raggio * Math.cos((g * Math.PI) / 180), c.y + raggio * Math.sin((g * Math.PI) / 180));
  const A = p(da), B = p(a);
  return `M${d1(A.x)} ${d1(A.y)} A${raggio} ${raggio} 0 0 1 ${d1(B.x)} ${d1(B.y)}`;
}

export const DATI_P11B = {
  fenditure: {
    sorgente: P(30, 90), xBarriera: 110, fenditure: [72, 108] as [number, number], mezzaApertura: 3, xSchermo: 238,
    yAlto: 30, yBasso: 150, lambda: 6, ondeSorgente: 13, angoloSorgente: 38, ondeFenditure: 9, angoloFenditure: 55,
    xCurva: 242, larghezzaCurva: 46,
    strisce: [{ x: 300, n: 25, seme: 11 }, { x: 332, n: 100, seme: 22 }, { x: 364, n: 400, seme: 33 }], larghezzaStriscia: 26,
  },
  luci: {
    x0: 52, x1: 388, pxPerNm: 1 / 20, ampiezza: 5,
    righe: [
      { y0: 8, chiave: 'fis.p11.lampadina', nm: [700, 530, 450], tinte: ['rosso', 'verde', 'blu'] as Tinta[], inizi: [0, 9, 4] },
      { y0: 90, chiave: 'fis.p11.led', nm: [530, 530, 530], tinte: ['verde', 'verde', 'verde'] as Tinta[], inizi: [0, 9, 17] },
      { y0: 172, chiave: 'fis.p11.laser', nm: [650, 650, 650], tinte: ['rosso', 'rosso', 'rosso'] as Tinta[], inizi: [0, 0, 0] },
    ],
  },
  velocita: { pxPerMs: 4, treno: 30, palla: 10, xTreno: [30, 280] as [number, number], xPalla: 50 },
  orologio: { L: 120, beta: 0.6, yBasso: 170, xFermo: 60, xMoto: [150, 240, 330], mezzoSpecchio: 20 },
  gamma: { x0: 62, pxBeta: 290, y0: 222, pxGamma: 28, gammaMax: 7, punti: [0.6, 0.866, 0.98] },
  equivalenza: { colonne: 50, righe: 20, lato: 6, x0: 50, y0: 122, rossa: [37, 8] as [number, number], massaKg: 0.001, kWhCasa: 4500 },
};

// Lezione 6 — la doppia fenditura: onde dalla sorgente e dalle due fenditure, l'intensità sullo schermo (calcolata esatta con la
// differenza dei percorsi) e, a destra, tre schermi visti di fronte dove arrivano 25, 100 e 400 elettroni uno alla volta.
{
  const D = DATI_P11B.fenditure;
  const prims: Prim[] = [];
  let onde = '';
  for (let k = 1; k <= D.ondeSorgente; k++) onde += ' ' + arco(D.sorgente, k * D.lambda, -D.angoloSorgente, D.angoloSorgente);
  for (const yF of D.fenditure)
    for (let k = 1; k <= D.ondeFenditure; k++) onde += ' ' + arco(P(D.xBarriera, yF), k * D.lambda, -D.angoloFenditure, D.angoloFenditure);
  prims.push({ t: 'path', d: onde.trim(), bordo: 'celeste', spessore: 1 });
  prims.push(cerchio(D.sorgente, 4, 'giallo', 'base', 1.2));
  // La barriera con le due aperture.
  const [yA, yB] = D.fenditure;
  prims.push(segmento(P(D.xBarriera, D.yAlto), P(D.xBarriera, yA - D.mezzaApertura), 'base', 3));
  prims.push(segmento(P(D.xBarriera, yA + D.mezzaApertura), P(D.xBarriera, yB - D.mezzaApertura), 'base', 3));
  prims.push(segmento(P(D.xBarriera, yB + D.mezzaApertura), P(D.xBarriera, D.yBasso), 'base', 3));
  prims.push(segmento(P(D.xSchermo, D.yAlto), P(D.xSchermo, D.yBasso), 'base', 3));
  // L'intensità, a destra dello schermo.
  const curva: Punto[] = [];
  for (let y = D.yAlto; y <= D.yBasso + 0.01; y += 1.5)
    curva.push(P(D.xCurva + D.larghezzaCurva * intensitaDueFenditure(y, D.fenditure, D.xBarriera, D.xSchermo, D.lambda), y));
  prims.push(linea(curva, 'rosso', 1.6));
  // I tre schermi visti di fronte, con gli elettroni come puntini (un tratto corto e spesso ciascuno).
  const I = (y: number) => intensitaDueFenditure(y, D.fenditure, D.xBarriera, D.xSchermo, D.lambda);
  for (const s of D.strisce) {
    prims.push(rettangolo(s.x, D.yAlto, s.x + D.larghezzaStriscia, D.yBasso, undefined, 'base', 1.2));
    const ys = elettroniSulloSchermo(s.n, s.seme, D.yAlto + 2, D.yBasso - 2, I);
    const rx = casuale(s.seme + 1000);
    let d = '';
    for (const y of ys) {
      const x = Math.round(s.x + 3 + rx() * (D.larghezzaStriscia - 8));
      d += `M${x} ${Math.round(y)}H${x + 2}`;
    }
    prims.push({ t: 'path', d, bordo: 'blu', spessore: 2 });
    prims.push(scritta(s.x + D.larghezzaStriscia / 2, D.yBasso + 12, String(s.n), { corpo: 10.5 }));
  }
  prims.push(scritta(D.sorgente.x, D.yBasso + 12, '', { chiave: 'fis.p11.sorgente', corpo: 10, peso: 'normale' }));
  prims.push(scritta(D.xBarriera, D.yBasso + 12, '', { chiave: 'fis.p11.dueFenditure', corpo: 10, peso: 'normale' }));
  prims.push(scritta(D.xSchermo, D.yBasso + 12, '', { chiave: 'fis.p11.schermo', corpo: 10, peso: 'normale' }));
  prims.push(scritta(D.xCurva + 20, D.yAlto - 14, '', { chiave: 'fis.p11.intensita', corpo: 10, peso: 'normale', tinta: 'rosso' }));
  prims.push(scritta(342, D.yAlto - 14, '', { chiave: 'fis.p11.elettroniUno', corpo: 10, peso: 'normale', tinta: 'blu' }));
  prims.push(scritta(200, D.yBasso + 34, '', { chiave: 'fis.p11.fenditureNota', corpo: 10, peso: 'normale' }));
  registra('fis-p11-fenditure', fig(400, 196, prims, 'fis.p11.fenditureDid'));
}

// Lezione 7 — tre sorgenti di luce: la lampadina (colori diversi, partenze a caso), il LED (un colore, partenze a caso) e il laser
// (un colore, tutte le onde in fase). Le onde sono disegnate con λ : 20.
{
  const D = DATI_P11B.luci;
  const prims: Prim[] = [];
  for (const r of D.righe) {
    prims.push(scritta(14, r.y0 + 10, '', { chiave: r.chiave, corpo: 11, ancora: 'inizio' }));
    for (let i = 0; i < 3; i++) {
      const y = r.y0 + 32 + 16 * i;
      prims.push(...ondaFotone(D.x0 + r.inizi[i], D.x1 - 12, y, r.nm[i] * D.pxPerNm, D.ampiezza, r.tinte[i]));
    }
  }
  // Le icone delle sorgenti, a sinistra della riga di mezzo.
  const yL = D.righe[0].y0 + 48, yE = D.righe[1].y0 + 48, yS = D.righe[2].y0 + 48;
  prims.push(cerchio(P(28, yL), 11, 'giallo', 'base', 1.4));
  prims.push({ t: 'path', d: `M${20} ${yE + 10}V${yE - 2}A8 8 0 0 1 36 ${yE - 2}V${yE + 10}Z`, riempi: 'verde', bordo: 'base', spessore: 1.2 });
  prims.push(rettangolo(14, yS - 8, 42, yS + 8, 'grigio', 'base', 1.2));
  registra('fis-p11-luci', fig(400, 254, prims, 'fis.p11.luciDid'));
}

// Lezione 8 — le velocità si sommano per una palla, non per la luce. Frecce in scala: 4 unità per m/s.
{
  const D = DATI_P11B.velocita;
  const prims: Prim[] = [];
  const [xa, xb] = D.xTreno;
  const treno = (yT: number) => {
    prims.push(rettangolo(xa, yT, xb, yT + 40, undefined, 'base', 1.6));
    for (const x of [xa + 30, xb - 30]) prims.push(cerchio(P(x, yT + 45), 6, 'grigio', 'base', 1.2));
    prims.push(segmento(P(10, yT + 52), P(390, yT + 52), 'tenue', 2));
    prims.push(freccia(P(xa, yT - 10), P(xa + D.treno * D.pxPerMs, yT - 10), 'verde', 2.2));
    prims.push(scritta(xa + D.treno * D.pxPerMs + 10, yT - 10, '', { chiave: 'fis.p11.treno30', corpo: 10, peso: 'normale', tinta: 'verde', ancora: 'inizio' }));
  };
  // In alto: la palla lanciata in avanti dentro il treno.
  prims.push(scritta(200, 10, '', { chiave: 'fis.p11.pallaTitolo', corpo: 11 }));
  treno(42);
  prims.push(cerchio(P(D.xPalla, 62), 6, 'arancio', 'base', 1.2));
  prims.push(freccia(P(D.xPalla + 8, 62), P(D.xPalla + 8 + D.palla * D.pxPerMs, 62), 'arancio', 2.2));
  prims.push(scritta(D.xPalla + 8 + D.palla * D.pxPerMs + 8, 62, '', { chiave: 'fis.p11.palla10', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(freccia(P(D.xPalla, 110), P(D.xPalla + (D.treno + D.palla) * D.pxPerMs, 110), 'rosso', 2.4));
  prims.push(scritta(D.xPalla + (D.treno + D.palla) * D.pxPerMs + 8, 110, '', { chiave: 'fis.p11.fermo40', corpo: 10, peso: 'normale', tinta: 'rosso', ancora: 'inizio' }));
  // In basso: la luce del faro.
  prims.push(scritta(200, 136, '', { chiave: 'fis.p11.luceTitolo', corpo: 11 }));
  treno(168);
  prims.push(cerchio(P(xb + 4, 188), 5, 'giallo', 'base', 1.2));
  prims.push(freccia(P(xb + 12, 188), P(392, 188), 'giallo', 2.6));
  prims.push(scritta((xb + 12 + 392) / 2, 176, '', { chiave: 'fis.p11.luceTreno', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  prims.push(scritta((xb + 12 + 392) / 2, 200, '', { chiave: 'fis.p11.luceFermo', corpo: 10, peso: 'normale', ancora: 'mezzo' }));
  prims.push(scritta(200, 240, '', { chiave: 'fis.p11.velocitaNota', corpo: 10, peso: 'normale' }));
  registra('fis-p11-velocita', fig(400, 252, prims, 'fis.p11.velocitaDid'));
}

// Lezione 9 — l'orologio a luce: fermo, il lampo fa su e giù (L = 120); in moto a 0,6 · c, fa la diagonale (150), perché nel
// frattempo l'orologio avanza di 90. Triangolo 90-120-150: un tic dura 150 : 120 = 1,25 volte di più, proprio γ(0,6).
{
  const D = DATI_P11B.orologio;
  const prims: Prim[] = [];
  const yA = D.yBasso - D.L;
  const specchi = (x: number, tinta: Tinta) => {
    prims.push(segmento(P(x - D.mezzoSpecchio, yA), P(x + D.mezzoSpecchio, yA), tinta, 3));
    prims.push(segmento(P(x - D.mezzoSpecchio, D.yBasso), P(x + D.mezzoSpecchio, D.yBasso), tinta, 3));
  };
  specchi(D.xFermo, 'base');
  prims.push(freccia(P(D.xFermo, D.yBasso - 3), P(D.xFermo, yA + 3), 'giallo', 2.2));
  prims.push(scritta(D.xFermo + 14, (yA + D.yBasso) / 2, 'L', { corpo: 12, ancora: 'inizio' }));
  for (const x of D.xMoto) specchi(x, x === D.xMoto[0] ? 'tenue' : x === D.xMoto[1] ? 'tenue' : 'base');
  const [x0, x1, x2] = D.xMoto;
  prims.push(freccia(P(x0, D.yBasso - 3), P(x1, yA + 3), 'giallo', 2.2));
  prims.push(freccia(P(x1, yA + 3), P(x2, D.yBasso - 3), 'giallo', 2.2));
  prims.push(segmento(P(x1, yA + 6), P(x1, D.yBasso), 'tenue', 1.2, true));
  prims.push(scritta(x1 + 10, (yA + D.yBasso) / 2 + 24, 'L', { corpo: 12, ancora: 'inizio' }));
  prims.push(scritta((x0 + x1) / 2 - 30, (yA + D.yBasso) / 2 - 8, 'c · t', { corpo: 11, ancora: 'mezzo' }));
  prims.push(freccia(P(x0, D.yBasso + 14), P(x1, D.yBasso + 14), 'verde', 1.8));
  prims.push(scritta((x0 + x1) / 2, D.yBasso + 26, 'v · t', { corpo: 11, tinta: 'verde' }));
  prims.push(scritta(D.xFermo, 18, '', { chiave: 'fis.p11.orologioFermo', corpo: 10.5 }));
  prims.push(scritta((x0 + x2) / 2, 18, '', { chiave: 'fis.p11.orologioMoto', corpo: 10.5 }));
  prims.push(scritta(200, D.yBasso + 50, '', { chiave: 'fis.p11.orologioNota', corpo: 10, peso: 'normale' }));
  registra('fis-p11-orologio', fig(400, 232, prims, 'fis.p11.orologioDid'));
}

// Lezione 9 — il fattore γ in funzione di v : c, con tre punti della tabella di Wikipedia « Lorentz factor ».
{
  const D = DATI_P11B.gamma;
  const prims: Prim[] = [];
  const xB = (b: number) => D.x0 + b * D.pxBeta;
  const yG = (g: number) => D.y0 - (g - 1) * D.pxGamma;
  prims.push(freccia(P(D.x0, D.y0), P(xB(1) + 22, D.y0), 'base', 1.6));
  prims.push(freccia(P(D.x0, D.y0), P(D.x0, yG(D.gammaMax) - 18), 'base', 1.6));
  for (let i = 0; i <= 10; i++) prims.push(segmento(P(xB(i / 10), D.y0), P(xB(i / 10), D.y0 + (i % 5 === 0 ? 6 : 3)), 'base', 1.2));
  prims.push(scritta(xB(0), D.y0 + 15, '0', { corpo: 10, peso: 'normale' }));
  prims.push(scritta(xB(0.5), D.y0 + 15, '', { chiave: 'fis.p11.d05', corpo: 10, peso: 'normale' }));
  prims.push(scritta(xB(1), D.y0 + 15, '1', { corpo: 10, peso: 'normale' }));
  for (let g = 1; g <= D.gammaMax; g++) {
    prims.push(segmento(P(D.x0 - 5, yG(g)), P(D.x0, yG(g)), 'base', 1.2));
    prims.push(scritta(D.x0 - 13, yG(g), String(g), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xB(1) + 36, D.y0 - 12, 'v : c', { corpo: 10.5, ancora: 'fine' }));
  prims.push(scritta(D.x0 + 12, yG(D.gammaMax) - 14, 'γ', { corpo: 12, ancora: 'inizio' }));
  prims.push(segmento(P(xB(1), D.y0), P(xB(1), yG(D.gammaMax) - 6), 'viola', 1.4, true));
  prims.push(scritta(xB(1) - 8, yG(D.gammaMax) - 14, '', { chiave: 'fis.p11.limiteLuce', corpo: 10, peso: 'normale', tinta: 'viola', ancora: 'fine' }));
  // La curva, più fitta dove sale in fretta.
  const curva: Punto[] = [];
  const bMax = Math.sqrt(1 - 1 / (D.gammaMax * D.gammaMax));
  for (let i = 0; i <= 60; i++) {
    const b = bMax * Math.sin((i / 60) * (Math.PI / 2));
    curva.push(P(xB(b), yG(gammaLorentz(b))));
  }
  prims.push(linea(curva, 'rosso', 2));
  const chiavi = ['fis.p11.puntoOrologio', 'fis.p11.punto2', 'fis.p11.puntoMuoni'];
  D.punti.forEach((b, i) => {
    const p = P(xB(b), yG(gammaLorentz(b)));
    prims.push(cerchio(p, 4, 'blu', 'base', 1));
    prims.push(scritta(p.x - 10, p.y - 14, '', { chiave: chiavi[i], corpo: 10, peso: 'normale', tinta: 'blu', ancora: 'fine' }));
  });
  registra('fis-p11-gamma', fig(400, 252, prims, 'fis.p11.gammaDid'));
}

// Lezione 10 — E = m · c²: 1 g di massa vale circa 9 · 10¹³ J, cioè 25 milioni di kWh; sotto, la fissione dell'uranio, dove
// solo circa lo 0,1 % della massa (1 casella su 1000) diventa energia.
{
  const D = DATI_P11B.equivalenza;
  const prims: Prim[] = [];
  prims.push(scritta(200, 12, 'E = m · c²', { corpo: 13 }));
  const box = (x0: number, x1: number, chiave: string, testo = '') => {
    prims.push(rettangolo(x0, 28, x1, 62, undefined, 'base', 1.4));
    prims.push(scritta((x0 + x1) / 2, 45, testo, { chiave: chiave || undefined, corpo: 11 }));
  };
  box(10, 100, 'fis.p11.unGrammo');
  prims.push(freccia(P(104, 45), P(122, 45), 'arancio', 2));
  box(126, 236, '', '9 · 10¹³ J');
  prims.push(freccia(P(240, 45), P(258, 45), 'arancio', 2));
  box(262, 392, 'fis.p11.kWh25');
  prims.push(scritta(200, 80, '', { chiave: 'fis.p11.case', corpo: 10, peso: 'normale' }));
  // La griglia di 1000 caselle e la casella rossa.
  prims.push(scritta(200, D.y0 - 14, '', { chiave: 'fis.p11.fissioneNota', corpo: 10, peso: 'normale' }));
  const xF = D.x0 + D.colonne * D.lato, yF = D.y0 + D.righe * D.lato;
  const [cx, cy] = D.rossa;
  prims.push(rettangolo(D.x0 + cx * D.lato, D.y0 + cy * D.lato, D.x0 + (cx + 1) * D.lato, D.y0 + (cy + 1) * D.lato, 'rosso', 'rosso', 0.6));
  let griglia = '';
  for (let i = 0; i <= D.colonne; i++) griglia += `M${D.x0 + i * D.lato} ${D.y0}V${yF}`;
  for (let j = 0; j <= D.righe; j++) griglia += `M${D.x0} ${D.y0 + j * D.lato}H${xF}`;
  prims.push({ t: 'path', d: griglia, bordo: 'tenue', spessore: 0.6 });
  prims.push(scritta(200, yF + 12, '', { chiave: 'fis.p11.unaSuMille', corpo: 10, peso: 'normale', tinta: 'rosso' }));
  registra('fis-p11-equivalenza', fig(400, 262, prims, 'fis.p11.equivalenzaDid'));
}

// ---------------------------------------------------------------------------
// Blocco C (lezioni 1111–1115): il nucleo.
// Fonti (lette per intero): NIST « Atomic Weights and Isotopic Compositions » (masse degli isotopi) e CODATA 2022 (massa del
// neutrone 1,008 664 916 06 u, 1 u = 931,494 103 72 MeV); Wikipedia (English) « Nuclear binding energy » (il ferro 56 è il nucleo
// più stabile, il nichel 62 ha la massima energia per nucleone; fusione dei leggeri e fissione dei pesanti liberano energia),
// « Ionizing radiation » (alfa fermati da un foglio di carta, beta da una lastra di alluminio, gamma assorbiti a poco a poco in un
// materiale denso), UFSP « Esposizione della popolazione svizzera alle radiazioni » (media circa 6 mSv/anno; esami medici 1,69 mSv
// in media; una TC dell'addome circa 12 mSv), « Radiocarbon dating » (tempo di dimezzamento circa 5730 anni), « Ötzi » (morto verso
// il 3230 a.C.), « Nuclear fission » (in media 2,5 neutroni per fissione), UFE, comunicato del 18.6.2026 (produzione di elettricità
// 2025: idroelettrico 55,5 %, nucleare 27,2 %, fotovoltaico 11,8 %, termico 5,3 %, eolico 0,2 %), « Quark » / « Elementary particle »
// (protone = due up e un down, neutrone = un up e due down; cariche +2/3 e −1/3).

export const MASSE = {
  H1: 1.00782503223, n: 1.00866491606, uMeV: 931.49410372,
  // [simbolo per la figura, Z, A, massa atomica in u]
  nuclidi: [['²H', 1, 2, 2.01410177812], ['⁴He', 2, 4, 4.00260325413], ['¹²C', 6, 12, 12], ['⁵⁶Fe', 26, 56, 55.93493633],
    ['²³⁵U', 92, 235, 235.0439301]] as [string, number, number, number][],
};
/** L'energia di legame per nucleone, in MeV, da una massa atomica (gli elettroni si cancellano con quelli dell'idrogeno 1). */
export function legamePerNucleone(Z: number, A: number, massa: number): number {
  return ((Z * MASSE.H1 + (A - Z) * MASSE.n - massa) * MASSE.uMeV) / A;
}
/** La frazione che resta dopo un tempo t, con tempo di dimezzamento T. */
export const rimasto = (t: number, T: number): number => Math.pow(0.5, t / T);

export const DATI_P11C = {
  nucleo: { x0: 58, y0: 236, pxA: 1.34, pxMeV: 19, Amax: 240, MeVmax: 9, freccia: { y: 3, fusione: [6, 52], fissione: [232, 150] } },
  radiazioni: { xSorgente: [16, 40], yBarriere: [30, 178], carta: [128, 132], alluminio: [214, 222], piombo: [300, 318],
    raggi: [{ nome: 'α', y: 60, tinta: 'rosso' as Tinta, fine: 124 }, { nome: 'β', y: 104, tinta: 'blu' as Tinta, fine: 210 },
      { nome: 'γ', y: 148, tinta: 'viola' as Tinta, fine: 390 }] },
  dosi: { x0: 20, pxMSv: 30, righe: [{ mSv: 1.69, chiave: 'fis.p11.doseMedici', riempi: 'pienoVerde' as Tinta, bordo: 'verde' as Tinta },
    { mSv: 6, chiave: 'fis.p11.doseMedia', riempi: 'pieno' as Tinta, bordo: 'blu' as Tinta },
    { mSv: 12, chiave: 'fis.p11.doseTC', riempi: 'pienoRosso' as Tinta, bordo: 'rosso' as Tinta }], y0: 40, passo: 46, alto: 14 },
  dimezzamento: { x0: 56, y0: 196, pxT: 60, px100: 150, T: 5730, nT: 5, otziAnni: 3230 + 2027 - 1 },
  fissione: { x: [56, 156, 256], yCentro: 116, ampiezze: [0, 52, 26], xFine: 350 },
  produzione: { x0: 128, pxPerc: 4, y0: 40, passo: 26,
    fonti: [['fis.p11.idro', 55.5, 'pieno', 'blu'], ['fis.p11.nucleare', 27.2, 'pienoViola', 'viola'], ['fis.p11.fotovoltaico', 11.8, 'pienoOcra', 'ocra'],
      ['fis.p11.termico', 5.3, 'pienoRosso', 'rosso'], ['fis.p11.eolico', 0.2, 'pienoVerde', 'verde']] as [string, number, Tinta, Tinta][] },
  quark: { centri: [110, 290], y: 104, r: 68, particelle: [['u', 'u', 'd'], ['u', 'd', 'd']] as string[][] },
};
const CARICA_QUARK: Record<string, string> = { u: '+2/3', d: '−1/3' };

// Lezione 11 — l'energia di legame per nucleone, calcolata da noi con le masse del NIST, e il verso di fusione e fissione.
{
  const D = DATI_P11C.nucleo;
  const prims: Prim[] = [];
  const xA = (a: number) => D.x0 + a * D.pxA;
  const yE = (e: number) => D.y0 - e * D.pxMeV;
  prims.push(freccia(P(D.x0, D.y0), P(xA(D.Amax) + 14, D.y0), 'base', 1.6));
  prims.push(freccia(P(D.x0, D.y0), P(D.x0, yE(D.MeVmax) - 16), 'base', 1.6));
  for (let a = 0; a <= 200; a += 50) {
    prims.push(segmento(P(xA(a), D.y0), P(xA(a), D.y0 + 5), 'base', 1.2));
    prims.push(scritta(xA(a), D.y0 + 14, String(a), { corpo: 10, peso: 'normale' }));
  }
  for (let e = 0; e <= 8; e += 2) {
    prims.push(segmento(P(D.x0 - 5, yE(e)), P(D.x0, yE(e)), 'base', 1.2));
    prims.push(scritta(D.x0 - 13, yE(e), String(e), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xA(D.Amax) + 8, D.y0 - 14, '', { chiave: 'fis.p11.numeroMassa', corpo: 10, ancora: 'fine' }));
  prims.push(scritta(D.x0 + 8, yE(D.MeVmax) - 30, '', { chiave: 'fis.p11.energiaNucleone', corpo: 10, ancora: 'inizio' }));
  const sposta: Record<string, [number, number, 'inizio' | 'mezzo' | 'fine']> = {
    '²H': [12, 0, 'inizio'], '⁴He': [12, 0, 'inizio'], '¹²C': [0, -14, 'mezzo'], '⁵⁶Fe': [0, -14, 'mezzo'], '²³⁵U': [0, -14, 'mezzo'],
  };
  for (const [nome, Z, A, m] of MASSE.nuclidi) {
    const p = P(xA(A), yE(legamePerNucleone(Z, A, m)));
    prims.push(cerchio(p, 4, 'blu', 'base', 1));
    const [dx, dy, anc] = sposta[nome];
    prims.push(scritta(p.x + dx, p.y + dy, nome, { corpo: 10.5, tinta: 'blu', ancora: anc }));
  }
  const yF = yE(D.freccia.y);
  prims.push(freccia(P(xA(D.freccia.fusione[0]), yF), P(xA(D.freccia.fusione[1]), yF), 'rosso', 2.2));
  prims.push(scritta(xA(D.freccia.fusione[0]), yF - 12, '', { chiave: 'fis.p11.fusione', corpo: 10.5, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(freccia(P(xA(D.freccia.fissione[0]), yF), P(xA(D.freccia.fissione[1]), yF), 'verde', 2.2));
  prims.push(scritta(xA(D.freccia.fissione[0]), yF - 12, '', { chiave: 'fis.p11.fissione', corpo: 10.5, tinta: 'verde', ancora: 'fine' }));
  registra('fis-p11-nucleo', fig(400, 256, prims, 'fis.p11.nucleoDid'));
}

// Lezione 12 — che cosa ferma alfa, beta e gamma.
{
  const D = DATI_P11C.radiazioni;
  const [yA, yB] = D.yBarriere;
  const prims: Prim[] = [];
  prims.push(rettangolo(D.xSorgente[0], 40, D.xSorgente[1], 168, 'pienoOcra', 'ocra', 1.4));
  prims.push(scritta((D.xSorgente[0] + D.xSorgente[1]) / 2, 184, '', { chiave: 'fis.p11.sorgente', corpo: 10, peso: 'normale' }));
  prims.push(rettangolo(D.carta[0], yA, D.carta[1], yB, 'chiaro', 'inchiostroTenue', 1));
  prims.push(rettangolo(D.alluminio[0], yA, D.alluminio[1], yB, 'grigio', 'grigio', 1));
  prims.push(rettangolo(D.piombo[0], yA, D.piombo[1], yB, 'inchiostro', 'inchiostro', 1));
  const sotto = yB + 14;
  prims.push(scritta((D.carta[0] + D.carta[1]) / 2, sotto, '', { chiave: 'fis.p11.carta', corpo: 10, peso: 'normale' }));
  prims.push(scritta((D.alluminio[0] + D.alluminio[1]) / 2, sotto, '', { chiave: 'fis.p11.alluminio', corpo: 10, peso: 'normale' }));
  prims.push(scritta((D.piombo[0] + D.piombo[1]) / 2, sotto, '', { chiave: 'fis.p11.piombo', corpo: 10, peso: 'normale' }));
  const x0 = D.xSorgente[1] + 4;
  for (const r of D.raggi) {
    if (r.nome === 'γ') {
      // Il gamma attraversa carta e alluminio, il piombo lo indebolisce: dopo, una freccia sottile.
      prims.push(segmento(P(x0, r.y), P(D.piombo[0] - 1, r.y), r.tinta, 2.6));
      prims.push(freccia(P(D.piombo[1] + 1, r.y), P(r.fine, r.y), r.tinta, 1.2));
    } else {
      prims.push(freccia(P(x0, r.y), P(r.fine, r.y), r.tinta, 2.6));
    }
    prims.push(scritta(x0 + 14, r.y - 12, r.nome, { corpo: 13, tinta: r.tinta }));
  }
  registra('fis-p11-radiazioni', fig(400, 204, prims, 'fis.p11.radiazioniDid'));
}

// Lezione 12 — tre dosi svizzere in millisievert (UFSP), in scala.
{
  const D = DATI_P11C.dosi;
  const prims: Prim[] = [];
  const xD = (d: number) => D.x0 + d * D.pxMSv;
  D.righe.forEach((r, i) => {
    const y = D.y0 + i * D.passo;
    prims.push(scritta(D.x0, y - 13, '', { chiave: r.chiave, corpo: 10.5, ancora: 'inizio' }));
    prims.push(rettangolo(D.x0, y, xD(r.mSv), y + D.alto, r.riempi, r.bordo, 1.2));
  });
  const yAsse = D.y0 + D.righe.length * D.passo - 14;
  prims.push(segmento(P(D.x0, yAsse), P(xD(12), yAsse), 'base', 1.4));
  for (let d = 0; d <= 12; d += 2) {
    prims.push(segmento(P(xD(d), yAsse), P(xD(d), yAsse + 5), 'base', 1.2));
    prims.push(scritta(xD(d), yAsse + 14, String(d), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xD(12), yAsse + 30, '', { chiave: 'fis.p11.mSvAsse', corpo: 10, peso: 'normale', ancora: 'fine' }));
  registra('fis-p11-dosi', fig(400, yAsse + 42, prims, 'fis.p11.dosiDid'));
}

// Lezione 13 — il carbonio 14 che resta, in funzione dei tempi di dimezzamento, e Ötzi.
{
  const D = DATI_P11C.dimezzamento;
  const prims: Prim[] = [];
  const xT = (n: number) => D.x0 + n * D.pxT;
  const yP = (p: number) => D.y0 - (p / 100) * D.px100;
  prims.push(freccia(P(D.x0, D.y0), P(xT(D.nT) + 20, D.y0), 'base', 1.6));
  prims.push(freccia(P(D.x0, D.y0), P(D.x0, yP(100) - 18), 'base', 1.6));
  for (let n = 0; n <= D.nT; n++) {
    prims.push(segmento(P(xT(n), D.y0), P(xT(n), D.y0 + 5), 'base', 1.2));
    prims.push(scritta(xT(n), D.y0 + 14, String(n), { corpo: 10, peso: 'normale' }));
  }
  for (let p = 0; p <= 100; p += 25) {
    prims.push(segmento(P(D.x0 - 5, yP(p)), P(D.x0, yP(p)), 'base', 1.2));
    prims.push(scritta(D.x0 - 15, yP(p), String(p), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xT(D.nT) + 20, D.y0 + 30, '', { chiave: 'fis.p11.tempiDimezzamento', corpo: 10, ancora: 'fine' }));
  prims.push(scritta(D.x0 + 10, yP(100) - 14, '', { chiave: 'fis.p11.percentualeC14', corpo: 10, ancora: 'inizio' }));
  const curva: Punto[] = [];
  for (let i = 0; i <= 50; i++) curva.push(P(xT((i / 50) * D.nT), yP(100 * rimasto(i / 10, 1))));
  prims.push(linea(curva, 'rosso', 2));
  // I punti dopo 2, 3 e 4 tempi (25 %, 12,5 %, 6,25 %); quello dopo 1 tempo starebbe sopra Ötzi.
  for (let n = 2; n <= 4; n++) prims.push(cerchio(P(xT(n), yP(100 * rimasto(n, 1))), 3.5, 'rosso', 'base', 1));
  // Ötzi: morto verso il 3230 a.C., cioè 5256 anni prima del 2027 (senza anno zero).
  const nO = D.otziAnni / D.T;
  const pO = P(xT(nO), yP(100 * rimasto(D.otziAnni, D.T)));
  prims.push(segmento(P(pO.x, D.y0), P(pO.x, pO.y), 'verde', 1.2, true));
  prims.push(segmento(P(D.x0, pO.y), P(pO.x, pO.y), 'verde', 1.2, true));
  prims.push(cerchio(pO, 4.5, 'verde', 'base', 1));
  prims.push(scritta(pO.x + 10, pO.y - 12, '', { chiave: 'fis.p11.otzi', corpo: 10.5, tinta: 'verde', ancora: 'inizio' }));
  registra('fis-p11-dimezzamento', fig(400, 240, prims, 'fis.p11.dimezzamentoDid'));
}

// Lezione 14 — la reazione a catena: ogni fissione dà due frammenti e (nel disegno) due neutroni; in media sono 2,5.
{
  const D = DATI_P11C.fissione;
  const prims: Prim[] = [];
  const posti: Punto[][] = [[P(D.x[0], D.yCentro)]];
  for (let g = 1; g < D.x.length; g++) {
    const prec = posti[g - 1];
    posti.push(prec.flatMap((p) => [P(D.x[g], p.y - D.ampiezze[g]), P(D.x[g], p.y + D.ampiezze[g])]));
  }
  const neutrone = (a: Punto, b: Punto) => {
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    const u = P((b.x - a.x) / L, (b.y - a.y) / L);
    prims.push(freccia(P(a.x + u.x * 11, a.y + u.y * 11), P(b.x - u.x * 11, b.y - u.y * 11), 'grigio', 1.6));
  };
  // Il primo neutrone arriva da sinistra.
  prims.push(freccia(P(8, D.yCentro), P(D.x[0] - 11, D.yCentro), 'grigio', 1.6));
  posti.forEach((riga, g) => {
    for (const p of riga) {
      // I due frammenti del nucleo spaccato.
      prims.push(cerchio(P(p.x - 4, p.y), 4.5, 'pienoRosso', 'rosso', 1.2));
      prims.push(cerchio(P(p.x + 4, p.y), 4.5, 'pienoOcra', 'ocra', 1.2));
      if (g + 1 < posti.length) {
        const figli = posti[g + 1].filter((q) => Math.abs(q.y - p.y) <= D.ampiezze[g + 1] + 0.01);
        for (const q of figli) neutrone(p, q);
      } else {
        neutrone(p, P(D.xFine, p.y - 10));
        neutrone(p, P(D.xFine, p.y + 10));
      }
    }
  });
  prims.push(scritta(D.xFine + 6, 20, '', { chiave: 'fis.p11.altreFissioni', corpo: 10, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(200, 222, '', { chiave: 'fis.p11.mediaNeutroni', corpo: 10, peso: 'normale' }));
  prims.push(freccia(P(8, 242), P(30, 242), 'grigio', 1.6));
  prims.push(scritta(36, 242, '', { chiave: 'fis.p11.neutrone', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(cerchio(P(200, 242), 4.5, 'pienoRosso', 'rosso', 1.2));
  prims.push(cerchio(P(208, 242), 4.5, 'pienoOcra', 'ocra', 1.2));
  prims.push(scritta(218, 242, '', { chiave: 'fis.p11.frammenti', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  registra('fis-p11-fissione', fig(400, 256, prims, 'fis.p11.fissioneDid'));
}

// Lezione 14 — la produzione di elettricità in Svizzera nel 2025 (UFE), barre in scala.
{
  const D = DATI_P11C.produzione;
  const prims: Prim[] = [];
  prims.push(scritta(200, 12, '', { chiave: 'fis.p11.produzioneTitolo', corpo: 11 }));
  D.fonti.forEach(([chiave, perc, riempi, bordo], i) => {
    const y = D.y0 + i * D.passo;
    prims.push(scritta(D.x0 - 8, y, '', { chiave, corpo: 10, peso: 'normale', ancora: 'fine' }));
    const x1 = D.x0 + Math.max(perc * D.pxPerc, 1.5);
    prims.push(rettangolo(D.x0, y - 7, x1, y + 7, riempi, bordo, 1.2));
    prims.push(scritta(x1 + 6, y, '', { chiave: chiave + 'P', corpo: 10, tinta: bordo, ancora: 'inizio' }));
  });
  prims.push(segmento(P(D.x0, D.y0 - 12), P(D.x0, D.y0 + (D.fonti.length - 1) * D.passo + 12), 'base', 1.4));
  registra('fis-p11-produzione', fig(400, D.y0 + D.fonti.length * D.passo, prims, 'fis.p11.produzioneDid'));
}

// Lezione 15 — i quark del protone (u u d) e del neutrone (u d d), con le loro cariche.
{
  const D = DATI_P11C.quark;
  const prims: Prim[] = [];
  const posto = [P(-22, -16), P(22, -16), P(0, 22)];
  const chiavi = ['fis.p11.protone', 'fis.p11.neutrone'];
  D.centri.forEach((cx, k) => {
    prims.push(cerchio(P(cx, D.y), D.r, undefined, 'base', 1.6));
    prims.push(scritta(cx, D.y - D.r - 12, '', { chiave: chiavi[k], corpo: 11.5 }));
    D.particelle[k].forEach((q, i) => {
      const c = P(cx + posto[i].x, D.y + posto[i].y);
      prims.push(cerchio(c, 13, q === 'u' ? 'pienoRosso' : 'pieno', q === 'u' ? 'rosso' : 'blu', 1.4));
      prims.push(scritta(c.x, c.y, q, { corpo: 13, tinta: q === 'u' ? 'rosso' : 'blu' }));
      const sopra = posto[i].y < 0;
      prims.push(scritta(c.x, c.y + (sopra ? -22 : 22), CARICA_QUARK[q], { corpo: 10, peso: 'normale' }));
    });
    const somma = D.particelle[k].map((q) => CARICA_QUARK[q]).join(' ').replace(/ \+/g, ' + ').replace(/ −/g, ' − ');
    const totale = D.particelle[k].reduce((s, q) => s + (q === 'u' ? 2 : -1), 0) / 3;
    prims.push(scritta(cx, D.y + D.r + 14, `${somma} = ${totale > 0 ? '+' : ''}${totale}`, { corpo: 10.5 }));
  });
  registra('fis-p11-quark', fig(400, D.y + D.r + 26, prims, 'fis.p11.quarkDid'));
}
