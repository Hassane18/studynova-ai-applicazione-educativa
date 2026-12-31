// Le figure del corso completo di fisica, parte 9 « Elettricità » (fis-p9-*, es-fis-p9-*).
// Disegnate con la regola del centro: il punto p di una scritta è il suo centro visivo.
// I segni + e − sono linee disegnate, non scritte: così stanno anche dentro i cerchi colorati.
// Fonti: Wikipedia (English) « Electric charge » (cariche uguali si respingono, opposte si attraggono; elettroni −, protoni +,
// neutroni senza carica; il vetro strofinato con la seta diventa positivo), « Electrostatic induction » ed « Electroscope »
// (le foglie si caricano con lo stesso segno e si allontanano), « Electrical conductor » e « Insulator (electricity) » (nei metalli
// gli elettroni si muovono, negli isolanti sono legati agli atomi; rame e alluminio nei fili, plastica come isolante),
// « Coulomb's law » (forza proporzionale al prodotto delle cariche e inversamente al quadrato della distanza), « Electric field »
// e « Field line » (le linee escono dalle cariche positive ed entrano nelle negative, non si incrociano, sono tangenti al campo).
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';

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
const doppia = (a: Punto, b: Punto, tinta: Tinta, spessore = 1.4): Prim[] => {
  const m = P((a.x + b.x) / 2, (a.y + b.y) / 2);
  return [freccia(m, a, tinta, spessore), freccia(m, b, tinta, spessore)];
};
const cerchio = (c: Punto, r: number, riempi: Tinta | undefined, bordo: Tinta, spessore = 1.4): Prim =>
  ({ t: 'cerchio', c: P(d1(c.x), d1(c.y)), r, riempi, bordo, spessore });
const rettangolo = (x0: number, y0: number, x1: number, y1: number, riempi?: Tinta, bordo?: Tinta, spessore = 1.2): Prim =>
  ({ t: 'poly', punti: [P(d1(x0), d1(y0)), P(d1(x1), d1(y0)), P(d1(x1), d1(y1)), P(d1(x0), d1(y1))], riempi, bordo, spessore, chiusa: true });

export type Segno = '+' | '−' | '0';
// Il segno + (due linee rosse) o − (una linea blu), di mezza larghezza s, centrato in c.
export function segno(c: Punto, s: Segno, mezzo = 4, spessore = 2): Prim[] {
  if (s === '0') return [];
  const tinta: Tinta = s === '+' ? 'rosso' : 'blu';
  const out: Prim[] = [segmento(P(c.x - mezzo, c.y), P(c.x + mezzo, c.y), tinta, spessore)];
  if (s === '+') out.push(segmento(P(c.x, c.y - mezzo), P(c.x, c.y + mezzo), tinta, spessore));
  return out;
}
// Una carica: un cerchio rosso chiaro con il + o blu chiaro con il −; grigio senza segno se è neutra.
export function carica(c: Punto, r: number, s: Segno): Prim[] {
  const riempi: Tinta = s === '+' ? 'pienoRosso' : s === '−' ? 'pieno' : 'grigio';
  const bordo: Tinta = s === '+' ? 'rosso' : s === '−' ? 'blu' : 'grigio';
  return [cerchio(c, r, riempi, bordo), ...segno(c, s, Math.round(r * 0.5 * 10) / 10)];
}

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 901–905)
// ---------------------------------------------------------------------------

export const DATI_P9A = {
  // 901: tre coppie di cariche (uguali si respingono, opposte si attraggono) e un atomo di elio: 2 protoni, 2 neutroni,
  // 2 elettroni, quindi neutro.
  cariche: {
    r: 13, forza: 30,
    coppie: [
      { y: 40, a: { x: 70, s: '+' as Segno }, b: { x: 170, s: '+' as Segno } },
      { y: 96, a: { x: 70, s: '−' as Segno }, b: { x: 170, s: '−' as Segno } },
      { y: 152, a: { x: 55, s: '+' as Segno }, b: { x: 185, s: '−' as Segno } },
    ],
    xScritte: 236,
    atomo: { c: { x: 110, y: 252 }, orbita: 48, rNucleo: 8, rElettrone: 6, protoni: 2, neutroni: 2, elettroni: 2 },
    legenda: { x: 200, y: [214, 242, 270], xTesto: 214 },
  },
  // 902: il vetro strofinato con la seta. Prima: 5 + e 5 − in ciascuno (neutri). Dopo: 2 elettroni sono passati dal vetro
  // alla seta: il vetro ha 5 + e 3 − (positivo, +2), la seta 5 + e 7 − (negativa, −2). La carica totale resta 0.
  strofinio: {
    sinistra: { vetro: [30, 50, 54, 196], seta: [110, 60, 170, 180] },
    destra: { vetro: [220, 50, 244, 196], seta: [320, 60, 380, 180] },
    vetroPrima: ['+', '−', '+', '−', '+', '−', '+', '−', '+', '−'] as Segno[],
    setaPrima: ['+', '−', '+', '−', '+', '−', '+', '−', '+', '−'] as Segno[],
    vetroDopo: ['+', '−', '+', '−', '+', '−', '+', '+'] as Segno[],
    setaDopo: ['+', '−', '+', '−', '+', '−', '+', '−', '+', '−', '−', '−'] as Segno[],
    elettroni: 2, freccia: { y: 120, da: 250, a: 312 }, xSeparatore: 196,
  },
  // 902: l'elettroscopio scarico e quello con una bacchetta negativa vicina: il pomello diventa positivo,
  // le foglioline negative, e si allontanano. Nessuna carica è entrata: l'elettroscopio resta neutro in tutto.
  elettroscopio: {
    sinistra: { x: 110 }, destra: { x: 300 }, yPomello: 66, rPomello: 13, yAsta: 160, yFoglie: 212, aperte: 20,
    cassa: { mezzaLarghezza: 38, alto: 110, basso: 236 },
    bacchetta: [300, 22, 376, 38], xSeparatore: 200,
  },
  // 903: un metallo (ioni + fermi ed elettroni liberi) e un isolante (ogni elettrone legato al suo atomo); sotto, un filo
  // con l'anima di rame e la guaina di plastica.
  conduttori: {
    ioniX: [40, 90, 140], ioniY: [40, 80, 120], rIone: 8, rElettrone: 4,
    liberi: [{ x: 65, y: 60, dx: 1, dy: -0.6 }, { x: 115, y: 100, dx: -1, dy: 0 }, { x: 115, y: 60, dx: 0, dy: 1 }, { x: 65, y: 100, dx: 0.7, dy: 0.7 }, { x: 165, y: 100, dx: 0.3, dy: -1 }],
    spostamentoIsolante: 180, legame: { dx: 9, dy: -9 },
    guaina: [30, 190, 320, 226], anima: [30, 200, 370, 216], xSeparatore: 200,
  },
  // 904: la legge di Coulomb vista con le frecce: la forza è proporzionale a q₁ · q₂ e inversamente a r².
  // Riga 1: q e q a distanza r (freccia 48). Riga 2: q e q a distanza 2r (48 : 4 = 12). Riga 3: 2q e q a distanza r (96).
  coulomb: {
    r: 80, rCarica: 13, forzaBase: 48,
    righe: [
      { y: 46, xa: 120, qa: 1, qb: 1, d: 1 },
      { y: 136, xa: 80, qa: 1, qb: 1, d: 2 },
      { y: 226, xa: 150, qa: 2, qb: 1, d: 1 },
    ],
  },
  // 905: le linee di campo di una carica positiva (escono) e di una negativa (entrano); sotto, una carica positiva e una
  // negativa: ogni linea è tangente al campo, parte dal + e arriva al −, o esce dalla figura.
  linee: {
    piu: { x: 100, y: 82 }, meno: { x: 300, y: 82 }, rCarica: 13, interno: 18, esterno: 58, raggi: 8,
    dipolo: { piu: { x: 130, y: 262 }, meno: { x: 270, y: 262 } },
    partenze: [0, 30, -30, 60, -60, 90, -90, 120, -120, 180],
    riquadro: { x0: 6, y0: 190, x1: 394, y1: 334 }, passo: 1.5,
  },
};

// Le cariche: uguali si respingono, opposte si attraggono; l'atomo di elio è neutro.
{
  const { r, forza, coppie, xScritte, atomo, legenda } = DATI_P9A.cariche;
  const prims: Prim[] = [];
  for (const { y, a, b } of coppie) {
    prims.push(...carica(P(a.x, y), r, a.s), ...carica(P(b.x, y), r, b.s));
    const uguali = a.s === b.s;
    if (uguali) {
      prims.push(freccia(P(a.x - r - 4, y), P(a.x - r - 4 - forza, y), 'verde'));
      prims.push(freccia(P(b.x + r + 4, y), P(b.x + r + 4 + forza, y), 'verde'));
    } else {
      prims.push(freccia(P(a.x + r + 4, y), P(a.x + r + 4 + forza, y), 'verde'));
      prims.push(freccia(P(b.x - r - 4, y), P(b.x - r - 4 - forza, y), 'verde'));
    }
    prims.push(scritta(xScritte, y, '', { chiave: uguali ? 'fis.p9.respingono' : 'fis.p9.attraggono', ancora: 'inizio', corpo: 12 }));
  }
  // L'atomo: l'orbita tratteggiata, gli elettroni sopra e sotto, il nucleo con protoni e neutroni a scacchiera.
  const c = atomo.c;
  prims.push({ t: 'cerchio', c, r: atomo.orbita, bordo: 'tenue', spessore: 1.2, tratteggio: true });
  const n = atomo.rNucleo;
  prims.push(...carica(P(c.x - n, c.y - n), n, '+'), ...carica(P(c.x + n, c.y + n), n, '+'));
  prims.push(...carica(P(c.x + n, c.y - n), n, '0'), ...carica(P(c.x - n, c.y + n), n, '0'));
  prims.push(...carica(P(c.x - atomo.orbita, c.y), atomo.rElettrone, '−'), ...carica(P(c.x + atomo.orbita, c.y), atomo.rElettrone, '−'));
  prims.push(scritta(c.x, c.y + atomo.orbita + 16, '', { chiave: 'fis.p9.elio', corpo: 11 }));
  const voci: [Segno, number, string][] = [['+', n, 'fis.p9.protone'], ['0', n, 'fis.p9.neutrone'], ['−', atomo.rElettrone, 'fis.p9.elettrone']];
  voci.forEach(([s, rr, chiave], i) => {
    prims.push(...carica(P(legenda.x, legenda.y[i]), rr, s));
    prims.push(scritta(legenda.xTesto, legenda.y[i], '', { chiave, ancora: 'inizio', corpo: 11, peso: 'normale' }));
  });
  registra('fis-p9-cariche', fig(400, 322, prims, 'fis.p9.caricheDid'));
}

// Lo strofinio: il vetro cede 2 elettroni alla seta; la carica totale non cambia.
{
  const D = DATI_P9A.strofinio;
  const prims: Prim[] = [];
  const colonnaVetro = (rett: number[], segni: Segno[]) => {
    const [x0, y0, x1] = rett;
    segni.forEach((s, i) => prims.push(...segno(P((x0 + x1) / 2, y0 + 12 + 14 * i), s)));
  };
  const grigliaSeta = (rett: number[], segni: Segno[]) => {
    const [x0, y0] = rett;
    segni.forEach((s, i) => prims.push(...segno(P(x0 + 12 + 18 * (i % 3), y0 + 20 + 28 * Math.floor(i / 3)), s)));
  };
  for (const lato of [D.sinistra, D.destra]) {
    prims.push(rettangolo(lato.vetro[0], lato.vetro[1], lato.vetro[2], lato.vetro[3], 'pienoOcra', 'ocra', 1.4));
    prims.push(rettangolo(lato.seta[0], lato.seta[1], lato.seta[2], lato.seta[3], 'pienoViola', 'viola', 1.4));
  }
  colonnaVetro(D.sinistra.vetro, D.vetroPrima);
  grigliaSeta(D.sinistra.seta, D.setaPrima);
  colonnaVetro(D.destra.vetro, D.vetroDopo);
  grigliaSeta(D.destra.seta, D.setaDopo);
  prims.push(freccia(P(D.freccia.da, D.freccia.y), P(D.freccia.a, D.freccia.y), 'blu', 2.2));
  prims.push(scritta((D.freccia.da + D.freccia.a) / 2, D.freccia.y - 16, '', { chiave: 'fis.p9.dueElettroni', corpo: 10 }));
  prims.push(segmento(P(D.xSeparatore, 34), P(D.xSeparatore, 236), 'tenue', 1.2, true));
  prims.push(scritta(98, 20, '', { chiave: 'fis.p9.prima', corpo: 12 }));
  prims.push(scritta(300, 20, '', { chiave: 'fis.p9.dopo', corpo: 12 }));
  const sotto = (x: number, nome: string, stato: string) => {
    prims.push(scritta(x, 212, '', { chiave: nome, corpo: 11 }));
    prims.push(scritta(x, 230, '', { chiave: stato, corpo: 11, peso: 'normale' }));
  };
  sotto((D.sinistra.vetro[0] + D.sinistra.vetro[2]) / 2, 'fis.p9.vetro', 'fis.p9.neutro');
  sotto((D.sinistra.seta[0] + D.sinistra.seta[2]) / 2, 'fis.p9.seta', 'fis.p9.neutra');
  sotto((D.destra.vetro[0] + D.destra.vetro[2]) / 2, 'fis.p9.vetro', 'fis.p9.positivo');
  sotto((D.destra.seta[0] + D.destra.seta[2]) / 2, 'fis.p9.seta', 'fis.p9.negativa');
  registra('fis-p9-strofinio', fig(400, 244, prims, 'fis.p9.strofinioDid'));
}

// L'elettroscopio: scarico, e per induzione con una bacchetta negativa vicina.
{
  const D = DATI_P9A.elettroscopio;
  const prims: Prim[] = [];
  const strumento = (x: number, aperte: number) => {
    const { mezzaLarghezza: m, alto, basso } = D.cassa;
    prims.push(rettangolo(x - m, alto, x + m, basso, undefined, 'tenue', 1.4));
    prims.push(segmento(P(x, D.yPomello + D.rPomello), P(x, D.yAsta), 'base', 2.4));
    prims.push(rettangolo(x - 7, alto - 6, x + 7, alto + 6, 'grigio', 'grigio', 1));
    prims.push(cerchio(P(x, D.yPomello), D.rPomello, 'pienoOcra', 'ocra'));
    const g = aperte === 0 ? 2 : 0;
    prims.push(segmento(P(x - g, D.yAsta), P(x - 2 * g - aperte, D.yFoglie - (aperte ? 6 : 0)), 'ocra', 2.2));
    prims.push(segmento(P(x + g, D.yAsta), P(x + 2 * g + aperte, D.yFoglie - (aperte ? 6 : 0)), 'ocra', 2.2));
  };
  const xs = D.sinistra.x;
  const xd = D.destra.x;
  strumento(xs, 0);
  strumento(xd, D.aperte);
  // Le parti, a sinistra: il pomello e le foglioline.
  prims.push(scritta(xs - D.rPomello - 7, D.yPomello, '', { chiave: 'fis.p9.pomello', ancora: 'fine', corpo: 11, peso: 'normale' }));
  prims.push(scritta(64, 186, '', { chiave: 'fis.p9.foglioline', ancora: 'fine', corpo: 11, peso: 'normale' }));
  prims.push(segmento(P(68, 186), P(xs - 4, 186), 'tenue', 1));
  // La bacchetta negativa e le cariche spostate per induzione: + nel pomello, − sulle foglioline.
  const [bx0, by0, bx1, by1] = D.bacchetta;
  prims.push(rettangolo(bx0, by0, bx1, by1, 'pieno', 'blu', 1.4));
  for (let i = 0; i < 4; i++) prims.push(...segno(P(bx0 + 12 + 16 * i, (by0 + by1) / 2), '−'));
  prims.push(scritta(bx0 - 6, (by0 + by1) / 2, '', { chiave: 'fis.p9.bacchetta', ancora: 'fine', corpo: 10 }));
  prims.push(...segno(P(xd - 5, D.yPomello), '+', 3.5), ...segno(P(xd + 5, D.yPomello), '+', 3.5));
  prims.push(...segno(P(xd - D.aperte - 4, 180), '−'), ...segno(P(xd + D.aperte + 4, 180), '−'));
  prims.push(segmento(P(D.xSeparatore, 48), P(D.xSeparatore, 250), 'tenue', 1.2, true));
  prims.push(scritta(xs, 256, '', { chiave: 'fis.p9.scarico', corpo: 10 }));
  prims.push(scritta(xd, 256, '', { chiave: 'fis.p9.induzione', corpo: 10 }));
  registra('fis-p9-elettroscopio', fig(400, 266, prims, 'fis.p9.elettroscopioDid'));
}

// Conduttori e isolanti: elettroni liberi ed elettroni legati; il filo di rame con la guaina di plastica.
{
  const D = DATI_P9A.conduttori;
  const prims: Prim[] = [];
  for (const x of D.ioniX) for (const y of D.ioniY) prims.push(...carica(P(x, y), D.rIone, '+'));
  for (const e of D.liberi) {
    prims.push(...carica(P(e.x, e.y), D.rElettrone, '−'));
    const l = Math.hypot(e.dx, e.dy);
    const ux = e.dx / l;
    const uy = e.dy / l;
    prims.push(freccia(P(e.x + ux * 6, e.y + uy * 6), P(e.x + ux * 19, e.y + uy * 19), 'blu', 1.4));
  }
  for (const x of D.ioniX) for (const y of D.ioniY) {
    const xi = x + D.spostamentoIsolante;
    prims.push(...carica(P(xi, y), D.rIone, '+'));
    prims.push(...carica(P(xi + D.legame.dx, y + D.legame.dy), D.rElettrone, '−'));
  }
  prims.push(segmento(P(D.xSeparatore, 20), P(D.xSeparatore, 164), 'tenue', 1.2, true));
  prims.push(scritta(100, 152, '', { chiave: 'fis.p9.conduttore', corpo: 11 }));
  prims.push(scritta(300, 152, '', { chiave: 'fis.p9.isolante', corpo: 11 }));
  const [gx0, gy0, gx1, gy1] = D.guaina;
  const [ax0, ay0, ax1, ay1] = D.anima;
  prims.push(rettangolo(gx0, gy0, gx1, gy1, 'pienoVerde', 'verde', 1.4));
  prims.push(rettangolo(ax0, ay0, ax1, ay1, 'pienoOcra', 'ocra', 1.4));
  const xPlastica = 150;
  const xRame = (gx1 + ax1) / 2;
  prims.push(segmento(P(xPlastica, 239), P(xPlastica, gy1 + 1), 'tenue', 1));
  prims.push(segmento(P(xRame, 239), P(xRame, ay1 + 1), 'tenue', 1));
  prims.push(scritta(xPlastica, 248, '', { chiave: 'fis.p9.plastica', corpo: 10 }));
  prims.push(scritta(xRame, 248, '', { chiave: 'fis.p9.rame', corpo: 10 }));
  registra('fis-p9-conduttori', fig(400, 260, prims, 'fis.p9.conduttoriDid'));
}

// La legge di Coulomb: le frecce della forza seguono q₁ · q₂ : r².
{
  const D = DATI_P9A.coulomb;
  const prims: Prim[] = [];
  const etichette = ['F', '', '2 F'];
  D.righe.forEach((riga, i) => {
    const { y, xa, qa, qb, d } = riga;
    const xb = xa + D.r * d;
    const f = (D.forzaBase * qa * qb) / (d * d);
    prims.push(...carica(P(xa, y), D.rCarica, '+'), ...carica(P(xb, y), D.rCarica, '+'));
    prims.push(freccia(P(xa - D.rCarica - 3, y), P(xa - D.rCarica - 3 - f, y), 'verde'));
    prims.push(freccia(P(xb + D.rCarica + 3, y), P(xb + D.rCarica + 3 + f, y), 'verde'));
    prims.push(scritta(xa, y - 24, qa === 1 ? 'q' : `${qa}q`, { corpo: 12 }));
    prims.push(scritta(xb, y - 24, 'q', { corpo: 12 }));
    prims.push(...doppia(P(xa, y + 24), P(xb, y + 24), 'base'));
    prims.push(scritta((xa + xb) / 2, y + 37, d === 1 ? 'r' : `${d}r`, { corpo: 12 }));
    const xF = xb + D.rCarica + 3 + f + 10;
    if (etichette[i]) prims.push(scritta(xF, y, etichette[i], { ancora: 'inizio', corpo: 12, tinta: 'verde' }));
    else prims.push(scritta(xF, y, '', { chiave: 'fis.p9.quarto', ancora: 'inizio', corpo: 12, tinta: 'verde' }));
  });
  registra('fis-p9-coulomb', fig(400, 274, prims, 'fis.p9.coulombDid'));
}

// Le linee di campo: il campo elettrico in un punto, somma dei campi delle cariche (k · q : r², verso l'esterno se q > 0).
export function campo(cariche: { c: Punto; q: number }[], p: Punto): Punto {
  let ex = 0;
  let ey = 0;
  for (const { c, q } of cariche) {
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const r3 = Math.pow(dx * dx + dy * dy, 1.5);
    ex += (q * dx) / r3;
    ey += (q * dy) / r3;
  }
  return P(ex, ey);
}
// Segue una linea di campo partendo dal + con l'angolo dato (in gradi, verso destra = 0, verso il basso positivo come
// nell'SVG), a passi piccoli lungo il campo, finché arriva vicino al − o esce dal riquadro.
export function lineaDiCampo(piu: Punto, meno: Punto, angolo: number, rPartenza: number, rArrivo: number, riquadro: { x0: number; y0: number; x1: number; y1: number }, passo: number): Punto[] {
  const cariche = [{ c: piu, q: 1 }, { c: meno, q: -1 }];
  const a = (angolo * Math.PI) / 180;
  let p = P(piu.x + rPartenza * Math.cos(a), piu.y + rPartenza * Math.sin(a));
  const punti: Punto[] = [p];
  for (let i = 0; i < 4000; i++) {
    // Un passo di Runge-Kutta del secondo ordine lungo la direzione del campo.
    const dir = (q: Punto) => { const e = campo(cariche, q); const l = Math.hypot(e.x, e.y); return P(e.x / l, e.y / l); };
    const k1 = dir(p);
    const k2 = dir(P(p.x + (k1.x * passo) / 2, p.y + (k1.y * passo) / 2));
    p = P(p.x + k2.x * passo, p.y + k2.y * passo);
    const fuori = p.x < riquadro.x0 || p.x > riquadro.x1 || p.y < riquadro.y0 || p.y > riquadro.y1;
    if (fuori) {
      // L'ultimo punto sul bordo del riquadro.
      const q = punti[punti.length - 1];
      let t = 1;
      if (p.x < riquadro.x0) t = Math.min(t, (riquadro.x0 - q.x) / (p.x - q.x));
      if (p.x > riquadro.x1) t = Math.min(t, (riquadro.x1 - q.x) / (p.x - q.x));
      if (p.y < riquadro.y0) t = Math.min(t, (riquadro.y0 - q.y) / (p.y - q.y));
      if (p.y > riquadro.y1) t = Math.min(t, (riquadro.y1 - q.y) / (p.y - q.y));
      punti.push(P(q.x + (p.x - q.x) * t, q.y + (p.y - q.y) * t));
      break;
    }
    punti.push(p);
    if (Math.hypot(p.x - meno.x, p.y - meno.y) <= rArrivo) break;
  }
  return punti;
}
// Tiene un punto ogni tanto, ma sempre il primo e l'ultimo, arrotondati al decimo.
function diradato(punti: Punto[], ogni: number): Punto[] {
  const out = punti.filter((_, i) => i % ogni === 0);
  if (out[out.length - 1] !== punti[punti.length - 1]) out.push(punti[punti.length - 1]);
  return out.map((p) => P(d1(p.x), d1(p.y)));
}
{
  const D = DATI_P9A.linee;
  const prims: Prim[] = [];
  for (let k = 0; k < D.raggi; k++) {
    const a = (k * 2 * Math.PI) / D.raggi;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    prims.push(freccia(P(D.piu.x + ux * D.interno, D.piu.y + uy * D.interno), P(D.piu.x + ux * D.esterno, D.piu.y + uy * D.esterno), 'arancio', 1.6));
    prims.push(freccia(P(D.meno.x + ux * D.esterno, D.meno.y + uy * D.esterno), P(D.meno.x + ux * D.interno, D.meno.y + uy * D.interno), 'arancio', 1.6));
  }
  prims.push(...carica(P(D.piu.x, D.piu.y), D.rCarica, '+'), ...carica(P(D.meno.x, D.meno.y), D.rCarica, '−'));
  prims.push(scritta(D.piu.x, 158, '', { chiave: 'fis.p9.uscenti', corpo: 11 }));
  prims.push(scritta(D.meno.x, 158, '', { chiave: 'fis.p9.entranti', corpo: 11 }));
  const { piu, meno } = D.dipolo;
  for (const angolo of D.partenze) {
    const punti = lineaDiCampo(piu, meno, angolo, D.rCarica + 1, D.rCarica + 1, D.riquadro, D.passo);
    prims.push({ t: 'poly', punti: diradato(punti, 6), bordo: 'arancio', spessore: 1.4, chiusa: false });
    // Una punta di freccia a metà della linea, nella direzione del campo.
    const m = Math.floor(punti.length / 2);
    const a = punti[m];
    const b = punti[Math.min(m + 6, punti.length - 1)];
    prims.push(freccia(P(a.x, a.y), P(b.x, b.y), 'arancio', 1.4));
  }
  prims.push(...carica(piu, D.rCarica, '+'), ...carica(meno, D.rCarica, '−'));
  prims.push(scritta(200, 178, '', { chiave: 'fis.p9.dipolo', corpo: 11 }));
  registra('fis-p9-linee', fig(400, 340, prims, 'fis.p9.lineeDid'));
}
