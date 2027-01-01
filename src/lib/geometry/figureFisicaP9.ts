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
import { lampadina, interruttore, resistenza, onda } from './fisica';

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

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 906–910)
// ---------------------------------------------------------------------------
// Fonti: Wikipedia (English) « Lightning » (la parte alta della nube diventa positiva, la parte media e bassa negativa; il
// fulmine nube-terra scarica negativa verso il suolo), « Lightning rod » (asta di metallo collegata a terra con un filo),
// « Faraday cage » (le cariche del metallo si spostano e annullano il campo dentro), « Volt » (tensioni tipiche: cellula
// nervosa circa 75 mV, pila alcalina 1,5 V, batteria dell'auto 12 V, presa 230 V in Europa, linee da 110 kV in su, fulmine
// fino a circa 150 MV), « Capacitor » (due piastre separate da un isolante, + su una e − sull'altra, campo uniforme fra le
// piastre, C = Q : U, energia ½ · Q · U), « Electric current » (verso convenzionale = verso delle cariche positive; gli
// elettroni vanno al contrario; I = Q : t), « Circuit diagram » ed « Electronic symbol » (simboli IEC 60617: il resistore è un
// rettangolo, la pila ha una linea lunga, il polo +, e una corta; lo schema non copia la disposizione reale dei pezzi).

export const DATI_P9B = {
  // 906: la nube temporalesca (in alto 3 cariche +, in basso 5 cariche −), il terreno sotto la nube che si carica + per
  // induzione, la casa con il parafulmine: il fulmine arriva sulla punta e scende a terra lungo il filo.
  fulmine: {
    nube: { x0: 40, x1: 240, basso: 100, archi: [[72, 54, 30], [148, 36, 42], [212, 56, 36], [240, 100, 28]] as [number, number, number][] },
    piu: { y: 58, x: [115, 150, 185] }, meno: { y: 84, x: [75, 110, 145, 180, 215] },
    terreno: { y: 262, x0: 10, x1: 390, indotte: { y: 252, x: [60, 100, 140, 180, 220] } },
    casa: { x0: 270, x1: 350, gronda: 215, colmo: { x: 310, y: 180 } },
    asta: { x: 310, da: 180, a: 150 },
    calata: [[314, 176], [358, 214], [358, 262], [358, 282]] as [number, number][],
    terra: { x: 358, y: 282, larghezze: [20, 13, 6], passo: 5 },
    saetta: [[226, 100], [256, 116], [248, 122], [284, 136], [276, 140], [310, 150]] as [number, number][],
  },
  // 906: la gabbia di Faraday in un campo uniforme: le linee finiscono sulle cariche − della parete di sinistra e ripartono
  // dalle cariche + della parete di destra; dentro il campo è nullo.
  gabbia: { x0: 150, x1: 250, y0: 50, y1: 170, righe: [66, 88, 110, 132, 154], xInizio: 20, xFine: 380, aria: 3, rientro: 10 },
  // 907: la scala delle tensioni, una tacca per ogni potenza di 10 da 10⁻² V a 10⁹ V.
  tensioni: {
    x: 110, yBasso: 306, perDecade: 26, eMin: -2, eMax: 9, xScritte: 124,
    voci: [
      { v: 0.075, chiave: 'fis.p9.tNervo' }, { v: 1.5, chiave: 'fis.p9.tPila' }, { v: 12, chiave: 'fis.p9.tAuto' },
      { v: 230, chiave: 'fis.p9.tPresa' }, { v: 110000, chiave: 'fis.p9.tLinea' }, { v: 150000000, chiave: 'fis.p9.tFulmine' },
    ],
    tacche: [[0, '1 V'], [3, '1 kV'], [6, '1 MV'], [9, '1 GV']] as [number, string][],
  },
  // 908: il condensatore collegato a una pila (5 cariche + sulla piastra del polo +, 5 − sull'altra, 4 frecce del campo da +
  // a −) e il grafico Q-U: una retta dall'origine; l'area del triangolo è l'energia ½ · Q · U.
  condensatore: {
    piastre: { xPiu: 60, xMeno: 140, y0: 36, y1: 154 }, segni: [44, 70, 96, 122, 148], dentro: 8, frecce: [57, 83, 109, 135],
    pila: { x: 100, y: 200, mezzo: 4 },
    grafico: { o: { x: 240, y: 200 }, fine: { x: 385, y: 40 }, punto: { x: 360, y: 80 } },
  },
  // 909: un filo di rame percorso da corrente: il polo + a sinistra, il − a destra; gli elettroni vanno verso il +, la
  // corrente convenzionale I dal + al −.
  corrente: { filo: [40, 80, 360, 130], elettroni: [[70, 95], [120, 115], [170, 95], [230, 115], [280, 95], [330, 115]] as [number, number][], rElettrone: 7, sezione: 200, frecciaI: { y: 44, da: 110, a: 290 }, frecciaE: { y: 170, da: 290, a: 110 } },
  // 910: i simboli, uno per riga, e lo stesso circuito disegnato « dal vero » e come schema.
  simboli: { x: 60, y0: 24, passo: 38, xScritte: 110, nomi: ['fis.p9.simPila', 'fis.p9.simLampadina', 'fis.p9.simAperto', 'fis.p9.simChiuso', 'fis.p9.simResistore', 'fis.p9.simCondensatore', 'fis.p9.simFilo', 'fis.p9.simNodo'] },
  schema: { x0: 230, x1: 370, y0: 50, y1: 170, pila: { x: 300 }, interruttore: { x: 300 }, lampadina: { y: 110, r: 13 } },
};

// La pila come simbolo: linea lunga e sottile (polo +) e linea corta e spessa (polo −), su un filo orizzontale o verticale.
export function pilaSimbolo(c: Punto, verticale = false, filo = 0): Prim[] {
  const out: Prim[] = [];
  const barra = (off: number, mezzo: number, spessore: number) => out.push(verticale
    ? segmento(P(c.x - mezzo, c.y + off), P(c.x + mezzo, c.y + off), 'base', spessore)
    : segmento(P(c.x + off, c.y - mezzo), P(c.x + off, c.y + mezzo), 'base', spessore));
  barra(-4, 12, 2);
  barra(4, 6, 4.5);
  if (filo > 0) {
    if (verticale) out.push(segmento(P(c.x, c.y - 4 - filo), P(c.x, c.y - 4)), segmento(P(c.x, c.y + 4), P(c.x, c.y + 4 + filo)));
    else out.push(segmento(P(c.x - 4 - filo, c.y), P(c.x - 4, c.y)), segmento(P(c.x + 4, c.y), P(c.x + 4 + filo, c.y)));
  }
  out.push(...(verticale ? segno(P(c.x + 18, c.y - 8), '+', 4, 1.8) : segno(P(c.x - 12, c.y - 18), '+', 4, 1.8)));
  return out;
}

// Il fulmine e il parafulmine.
{
  const D = DATI_P9B.fulmine;
  const n = D.nube;
  const d = [`M ${n.x0} ${n.basso}`, ...n.archi.map(([x, y, r]) => `A ${r} ${r} 0 0 1 ${x} ${y}`), 'Z'].join(' ');
  const prims: Prim[] = [{ t: 'path', d, riempi: 'grigio', bordo: 'tenue', spessore: 1.4 }];
  for (const x of D.piu.x) prims.push(...segno(P(x, D.piu.y), '+', 5, 2.2));
  for (const x of D.meno.x) prims.push(...segno(P(x, D.meno.y), '−', 5, 2.2));
  const t = D.terreno;
  prims.push(segmento(P(t.x0, t.y), P(t.x1, t.y), 'ocra', 2.4));
  for (const x of t.indotte.x) prims.push(...segno(P(x, t.indotte.y), '+', 4, 1.8));
  const c = D.casa;
  prims.push({ t: 'poly', punti: [P(c.x0, t.y), P(c.x0, c.gronda), P(c.colmo.x, c.colmo.y), P(c.x1, c.gronda), P(c.x1, t.y)], riempi: 'sfondo', bordo: 'base', spessore: 1.6, chiusa: false });
  prims.push(segmento(P(D.asta.x, D.asta.da), P(D.asta.x, D.asta.a), 'ocra', 2.6));
  prims.push({ t: 'poly', punti: D.calata.map(([x, y]) => P(x, y)), bordo: 'ocra', spessore: 2, chiusa: false });
  D.terra.larghezze.forEach((w, i) => prims.push(segmento(P(D.terra.x - w / 2, D.terra.y + i * D.terra.passo), P(D.terra.x + w / 2, D.terra.y + i * D.terra.passo), 'ocra', 2)));
  prims.push({ t: 'poly', punti: D.saetta.map(([x, y]) => P(x, y)), bordo: 'giallo', spessore: 3.2, chiusa: false });
  prims.push(scritta(300, 56, '', { chiave: 'fis.p9.nube', corpo: 11 }));
  prims.push(scritta(236, 146, '', { chiave: 'fis.p9.fulmine', corpo: 11, ancora: 'fine' }));
  prims.push(scritta(320, 150, '', { chiave: 'fis.p9.parafulmine', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(340, 288, '', { chiave: 'fis.p9.terra', corpo: 11, ancora: 'fine' }));
  prims.push(scritta(140, 280, '', { chiave: 'fis.p9.terreno', corpo: 11 }));
  registra('fis-p9-fulmine', fig(400, 300, prims, 'fis.p9.fulmineDid'));
}

// La gabbia di Faraday.
{
  const D = DATI_P9B.gabbia;
  const prims: Prim[] = [rettangolo(D.x0, D.y0, D.x1, D.y1, undefined, 'base', 4)];
  for (const y of D.righe) {
    prims.push(freccia(P(D.xInizio, y), P(D.x0 - D.aria, y), 'arancio', 1.8));
    prims.push(freccia(P(D.x1 + D.aria, y), P(D.xFine, y), 'arancio', 1.8));
    prims.push(...segno(P(D.x0 + D.rientro, y), '−', 4, 2), ...segno(P(D.x1 - D.rientro, y), '+', 4, 2));
  }
  prims.push(scritta(200, 110, 'E = 0', { corpo: 14 }));
  prims.push(scritta(85, 36, '', { chiave: 'fis.p9.campoEsterno', corpo: 11 }));
  prims.push(scritta(315, 36, '', { chiave: 'fis.p9.campoEsterno', corpo: 11 }));
  prims.push(scritta(200, 192, '', { chiave: 'fis.p9.gabbia', corpo: 11 }));
  registra('fis-p9-gabbia', fig(400, 212, prims, 'fis.p9.gabbiaDid'));
}

// La scala delle tensioni: ogni tacca è una potenza di 10.
export function yTensione(v: number): number {
  const D = DATI_P9B.tensioni;
  return D.yBasso - (Math.log10(v) - D.eMin) * D.perDecade;
}
{
  const D = DATI_P9B.tensioni;
  const yTop = D.yBasso - (D.eMax - D.eMin) * D.perDecade;
  const prims: Prim[] = [freccia(P(D.x, D.yBasso + 8), P(D.x, yTop - 10), 'base', 1.8)];
  for (let e = D.eMin; e <= D.eMax; e++) {
    const y = D.yBasso - (e - D.eMin) * D.perDecade;
    prims.push(segmento(P(D.x - 5, y), P(D.x + 5, y), 'base', 1.4));
  }
  for (const [e, testo] of D.tacche) prims.push(scritta(D.x - 12, D.yBasso - (e - D.eMin) * D.perDecade, testo, { corpo: 11, ancora: 'fine' }));
  for (const { v, chiave } of D.voci) {
    const y = yTensione(v);
    prims.push(cerchio(P(D.x, y), 4, 'arancio', 'arancio', 1));
    prims.push(scritta(D.xScritte, y, '', { chiave, corpo: 11, ancora: 'inizio', peso: 'normale' }));
  }
  prims.push(scritta(D.x + 12, yTop - 8, 'U', { corpo: 13, ancora: 'inizio' }));
  prims.push(scritta(260, 318, '', { chiave: 'fis.p9.perDieci', corpo: 10, tinta: 'tenue', peso: 'normale' }));
  registra('fis-p9-tensioni', fig(400, 330, prims, 'fis.p9.tensioniDid'));
}

// Il condensatore e il suo grafico Q-U.
{
  const D = DATI_P9B.condensatore;
  const p = D.piastre;
  const g = D.grafico;
  const prims: Prim[] = [];
  prims.push(segmento(P(p.xPiu, p.y0), P(p.xPiu, p.y1), 'base', 4), segmento(P(p.xMeno, p.y0), P(p.xMeno, p.y1), 'base', 4));
  for (const y of D.segni) prims.push(...segno(P(p.xPiu + D.dentro, y), '+', 4, 2), ...segno(P(p.xMeno - D.dentro, y), '−', 4, 2));
  for (const y of D.frecce) prims.push(freccia(P(p.xPiu + 16, y), P(p.xMeno - 16, y), 'arancio', 1.6));
  const b = D.pila;
  prims.push({ t: 'poly', punti: [P(p.xPiu, p.y1), P(p.xPiu, b.y), P(b.x - b.mezzo, b.y)], bordo: 'base', spessore: 2, chiusa: false });
  prims.push({ t: 'poly', punti: [P(b.x + b.mezzo, b.y), P(p.xMeno, b.y), P(p.xMeno, p.y1)], bordo: 'base', spessore: 2, chiusa: false });
  prims.push(...pilaSimbolo(P(b.x, b.y)));
  prims.push(scritta(b.x, 228, 'U', { corpo: 13 }));
  prims.push(scritta(100, 18, '', { chiave: 'fis.p9.piastre', corpo: 11 }));
  // Il grafico: prima il triangolo (l'energia), poi gli assi e la retta.
  prims.push({ t: 'poly', punti: [P(g.o.x, g.o.y), P(g.punto.x, g.o.y), P(g.punto.x, g.punto.y)], riempi: 'pienoOcra', chiusa: true });
  prims.push(freccia(P(g.o.x, g.o.y), P(g.fine.x, g.o.y), 'base', 1.6), freccia(P(g.o.x, g.o.y), P(g.o.x, g.fine.y), 'base', 1.6));
  prims.push(segmento(P(g.o.x, g.o.y), P(g.punto.x, g.punto.y), 'blu', 2.4));
  prims.push(segmento(P(g.punto.x, g.punto.y), P(g.o.x, g.punto.y), 'tenue', 1.2, true));
  prims.push(segmento(P(g.punto.x, g.punto.y), P(g.punto.x, g.o.y), 'tenue', 1.2, true));
  prims.push(scritta(g.fine.x, g.o.y + 14, 'U', { corpo: 12 }));
  prims.push(scritta(g.o.x - 12, g.fine.y + 4, 'Q', { corpo: 12, ancora: 'fine' }));
  prims.push(scritta(250, 112, '', { chiave: 'fis.p9.capacita', corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  prims.push(segmento(P(320, 216), P(320, 178), 'tenue', 1));
  prims.push(scritta(320, 228, '', { chiave: 'fis.p9.area', corpo: 11 }));
  registra('fis-p9-condensatore', fig(400, 244, prims, 'fis.p9.condensatoreDid'));
}

// La corrente in un filo: elettroni verso il +, corrente convenzionale dal + al −.
{
  const D = DATI_P9B.corrente;
  const [x0, y0, x1, y1] = D.filo;
  const prims: Prim[] = [rettangolo(x0, y0, x1, y1, 'pienoOcra', 'ocra', 1.6)];
  prims.push(segmento(P(D.sezione, y0 - 10), P(D.sezione, y1 + 10), 'base', 1.4, true));
  for (const [x, y] of D.elettroni) {
    prims.push(...carica(P(x, y), D.rElettrone, '−'));
    prims.push(freccia(P(x - D.rElettrone - 3, y), P(x - D.rElettrone - 21, y), 'blu', 1.6));
  }
  prims.push(...segno(P(x0 - 18, (y0 + y1) / 2), '+', 7, 3), ...segno(P(x1 + 18, (y0 + y1) / 2), '−', 7, 3));
  prims.push(freccia(P(D.frecciaI.da, D.frecciaI.y), P(D.frecciaI.a, D.frecciaI.y), 'verde', 3));
  prims.push(scritta(200, 24, '', { chiave: 'fis.p9.convenzionale', corpo: 11, tinta: 'verde' }));
  prims.push(scritta(D.sezione + 8, 63, '', { chiave: 'fis.p9.sezione', corpo: 10, ancora: 'inizio', peso: 'normale' }));
  prims.push(freccia(P(D.frecciaE.da, D.frecciaE.y), P(D.frecciaE.a, D.frecciaE.y), 'blu', 2));
  prims.push(scritta(200, 154, '', { chiave: 'fis.p9.versoElettroni', corpo: 11, tinta: 'blu' }));
  prims.push(scritta(200, 196, '', { chiave: 'fis.p9.formulaI', corpo: 13 }));
  registra('fis-p9-corrente', fig(400, 210, prims, 'fis.p9.correnteDid'));
}

// I simboli dei circuiti, uno per riga, ognuno su un tratto di filo.
{
  const D = DATI_P9B.simboli;
  const prims: Prim[] = [];
  const filo = (y: number, gap: number) => [segmento(P(D.x - 30, y), P(D.x - gap, y)), segmento(P(D.x + gap, y), P(D.x + 30, y))];
  D.nomi.forEach((chiave, i) => {
    const y = D.y0 + i * D.passo;
    const c = P(D.x, y);
    if (i === 0) prims.push(...pilaSimbolo(c, false, 26));
    if (i === 1) prims.push(...filo(y, 13), ...lampadina(c, 13, true));
    if (i === 2) prims.push(...filo(y, 13), ...interruttore(c, true));
    if (i === 3) prims.push(...filo(y, 13), ...interruttore(c, false));
    if (i === 4) prims.push(...filo(y, 17), ...resistenza(c, 34, 14));
    if (i === 5) prims.push(...filo(y, 4), segmento(P(D.x - 4, y - 11), P(D.x - 4, y + 11), 'base', 2.4), segmento(P(D.x + 4, y - 11), P(D.x + 4, y + 11), 'base', 2.4));
    if (i === 6) prims.push(segmento(P(D.x - 30, y), P(D.x + 30, y)));
    if (i === 7) prims.push(segmento(P(D.x - 30, y), P(D.x + 30, y)), segmento(P(D.x, y), P(D.x, y + 14)), cerchio(c, 3.5, 'base', 'base', 1));
    prims.push(scritta(D.xScritte, y, '', { chiave, corpo: 11, ancora: 'inizio' }));
  });
  registra('fis-p9-simboli', fig(360, 320, prims, 'fis.p9.simboliDid'));
}

// Lo stesso circuito disegnato dal vero (a sinistra) e come schema (a destra).
{
  const D = DATI_P9B.schema;
  const prims: Prim[] = [];
  // Dal vero: la pila (corpo verde, polo + con il cappuccio a destra), l'interruttore chiuso, la lampadina accesa.
  prims.push(rettangolo(40, 150, 100, 176, 'pienoVerde', 'verde', 1.4), rettangolo(100, 157, 106, 169, 'grigio', 'grigio', 1));
  prims.push(...segno(P(90, 163), '+', 4, 1.8), ...segno(P(50, 163), '−', 4, 1.8));
  prims.push(rettangolo(30, 66, 74, 74, 'grigio', 'grigio', 1));
  prims.push(cerchio(P(36, 62), 3, 'base', 'base', 1), cerchio(P(68, 62), 3, 'base', 'base', 1), segmento(P(36, 62), P(68, 62), 'base', 2.6));
  prims.push(cerchio(P(150, 58), 16, 'giallo', 'ocra', 1.4), rettangolo(143, 74, 157, 88, 'grigio', 'grigio', 1));
  for (const a of [-150, -90, -30]) {
    const r = (a * Math.PI) / 180;
    prims.push(segmento(P(150 + 20 * Math.cos(r), 58 + 20 * Math.sin(r)), P(150 + 28 * Math.cos(r), 58 + 28 * Math.sin(r)), 'giallo', 1.6));
  }
  prims.push({ t: 'poly', punti: [P(106, 163), P(150, 160), P(150, 88)], bordo: 'base', spessore: 1.8, chiusa: false });
  prims.push({ t: 'poly', punti: [P(40, 163), P(18, 150), P(20, 80), P(36, 62)], bordo: 'base', spessore: 1.8, chiusa: false });
  prims.push({ t: 'poly', punti: [P(68, 62), P(100, 50), P(134, 58)], bordo: 'base', spessore: 1.8, chiusa: false });
  prims.push(freccia(P(180, 110), P(214, 110), 'tenue', 1.6));
  // Lo schema: un rettangolo di fili con la pila in basso, l'interruttore in alto, la lampadina a destra.
  const { x0, x1, y0, y1 } = D;
  const L = D.lampadina;
  prims.push(segmento(P(x0, y1), P(D.pila.x - 4, y1)), segmento(P(D.pila.x + 4, y1), P(x1, y1)));
  prims.push(segmento(P(x1, y1), P(x1, L.y + L.r)), segmento(P(x1, L.y - L.r), P(x1, y0)));
  prims.push(segmento(P(x1, y0), P(D.interruttore.x + 13, y0)), segmento(P(D.interruttore.x - 13, y0), P(x0, y0)));
  prims.push(segmento(P(x0, y0), P(x0, y1)));
  prims.push(...pilaSimbolo(P(D.pila.x, y1)), ...interruttore(P(D.interruttore.x, y0), false), ...lampadina(P(x1, L.y), L.r, true));
  prims.push(scritta(95, 206, '', { chiave: 'fis.p9.disegno', corpo: 11 }));
  prims.push(scritta(300, 206, '', { chiave: 'fis.p9.schema', corpo: 11 }));
  registra('fis-p9-schema', fig(400, 222, prims, 'fis.p9.schemaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 11–15 (posizioni 911–915)
// ---------------------------------------------------------------------------
// Fonti: Wikipedia (English) « Electrical resistance and conductance » (un filo lungo e sottile ha più resistenza di uno corto e
// grosso; R proporzionale alla lunghezza e inversamente alla sezione, R = ρ · ℓ : A), « Electrical resistivity and conductivity »
// (resistività a 20 °C: rame 1,68 · 10⁻⁸, nichelcromo 110 · 10⁻⁸, acqua di mare 2,1 · 10⁻¹, silicio 2,3 · 10³, gomma dura 10¹³,
// teflon da 10²³ a 10²⁵ Ω · m), « Ohm's law » (per un resistore il grafico è una retta che passa per l'origine), « Series and
// parallel circuits » (in serie stessa corrente, tensioni che si sommano, R = R₁ + R₂ + …; in parallelo stessa tensione, correnti
// che si sommano, 1 : R = 1 : R₁ + 1 : R₂ + …), « Internal resistance » ed « Electric battery » (una pila è una sorgente ideale in
// serie con una resistenza interna; con corrente la tensione ai morsetti è minore della tensione a vuoto). I numeri dei circuiti
// sono esempi nostri, scelti perché i conti tornino interi.

export const DATI_P9C = {
  // 911: tre strisce di rame: lunghezza L e sezione A (R), lunghezza 2L (2R), sezione 2A (R : 2).
  filo: { x0: 40, righe: [{ y: 50, lung: 140, alto: 12 }, { y: 120, lung: 280, alto: 12 }, { y: 190, lung: 140, alto: 24 }] },
  // 911: la resistività su una scala dove ogni tacca vale 10 000 volte la precedente.
  resistivita: {
    x: 120, yBasso: 312, perDecade: 8.5, eMin: -8, eMax: 24, passoTacche: 4, xScritte: 134,
    voci: [
      { rho: 1.68e-8, chiave: 'fis.p9.mRame' }, { rho: 1.1e-6, chiave: 'fis.p9.mNichelcromo' }, { rho: 0.21, chiave: 'fis.p9.mMare' },
      { rho: 2.3e3, chiave: 'fis.p9.mSilicio' }, { rho: 1e13, chiave: 'fis.p9.mGomma' }, { rho: 1e24, chiave: 'fis.p9.mTeflon' },
    ],
  },
  // 912: il grafico U-I di due resistori, 20 Ω e 40 Ω, da 0 a 12 V.
  ohm: { o: { x: 60, y: 240 }, pxV: 24, pxmA: 0.3, uMax: 12, resistenze: [20, 40], guida: 8 },
  // 913: tre resistori in serie con una pila da 12 V.
  serie: { x0: 50, x1: 350, y0: 60, y1: 170, u: 12, r: [2, 4, 6], xr: [125, 200, 275] },
  // 914: due resistori in parallelo con una pila da 12 V.
  parallelo: { x0: 50, y0: 50, y1: 200, u: 12, rami: [{ x: 170, r: 6 }, { x: 300, r: 12 }] },
  // 914: un resistore in serie con due in parallelo: 2 Ω + (6 Ω e 3 Ω in parallelo) con 12 V.
  misto: { u: 12, r1: 2, r2: 6, r3: 3, xPila: 40, yAlto: 50, yRamo: 110, yBasso: 210, xR1: 120, xNodo1: 200, xR23: 280, xNodo2: 360 },
  // 915: una pila vera (9 V e 1 Ω interna) con un resistore da 8 Ω, e il grafico U-I della pila.
  pila: { u0: 9, r: 1, R: 8, cassa: [20, 45, 130, 205], xSinistra: 40, xDestra: 190, yAlto: 60, yBasso: 190,
    grafico: { o: { x: 256, y: 210 }, pxA: 12, pxV: 18, iMax: 9 } },
};

// 911: le tre strisce di rame.
{
  const D = DATI_P9C.filo;
  const prims: Prim[] = [];
  const nomi = ['L, A', '2L, A', 'L, 2A'];
  D.righe.forEach(({ y, lung, alto }, i) => {
    prims.push(rettangolo(D.x0, y - alto / 2, D.x0 + lung, y + alto / 2, 'pienoOcra', 'ocra', 1.4));
    prims.push(scritta(D.x0 + lung / 2, y - alto / 2 - 11, nomi[i], { corpo: 11, peso: 'normale' }));
    const p = { ancora: 'inizio' as const, corpo: 13, tinta: 'rosso' as Tinta };
    prims.push(i === 2 ? scritta(D.x0 + lung + 14, y, '', { ...p, chiave: 'fis.p9.resMezza' }) : scritta(D.x0 + lung + 14, y, i === 0 ? 'R' : '2R', p));
  });
  registra('fis-p9-filo', fig(400, 220, prims, 'fis.p9.filoDid'));
}

// 911: la scala della resistività.
export function yResistivita(rho: number): number {
  const D = DATI_P9C.resistivita;
  return D.yBasso - (Math.log10(rho) - D.eMin) * D.perDecade;
}
{
  const D = DATI_P9C.resistivita;
  const yTop = D.yBasso - (D.eMax - D.eMin) * D.perDecade;
  const apici: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const potenza = (e: number) => (e === 0 ? '1' : '10' + String(e).split('').map((c) => apici[c]).join(''));
  const prims: Prim[] = [freccia(P(D.x, D.yBasso + 8), P(D.x, yTop - 10), 'base', 1.8)];
  for (let e = D.eMin; e <= D.eMax; e += D.passoTacche) {
    const y = D.yBasso - (e - D.eMin) * D.perDecade;
    prims.push(segmento(P(D.x - 5, y), P(D.x + 5, y), 'base', 1.4));
    prims.push(scritta(D.x - 12, y, potenza(e), { corpo: 11, ancora: 'fine' }));
  }
  for (const { rho, chiave } of D.voci) {
    const y = yResistivita(rho);
    prims.push(cerchio(P(D.x, y), 4, 'arancio', 'arancio', 1));
    prims.push(scritta(D.xScritte, y, '', { chiave, corpo: 11, ancora: 'inizio', peso: 'normale' }));
  }
  prims.push(scritta(345, 312, '', { chiave: 'fis.p9.gConduttori', corpo: 11, tinta: 'verde' }));
  prims.push(scritta(310, 90, '', { chiave: 'fis.p9.gIsolanti', corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(D.x + 12, yTop - 16, 'ρ (Ω · m)', { corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(290, 334, '', { chiave: 'fis.p9.perDiecimila', corpo: 10, tinta: 'tenue', peso: 'normale' }));
  registra('fis-p9-resistivita', fig(400, 344, prims, 'fis.p9.resistivitaDid'));
}

// 912: il grafico U-I di due resistori.
{
  const D = DATI_P9C.ohm;
  const X = (u: number) => D.o.x + u * D.pxV;
  const Y = (ma: number) => D.o.y - ma * D.pxmA;
  const prims: Prim[] = [];
  prims.push(freccia(P(D.o.x, D.o.y), P(X(D.uMax) + 32, D.o.y), 'base', 1.6), freccia(P(D.o.x, D.o.y), P(D.o.x, Y(700)), 'base', 1.6));
  for (const u of [4, 8, 12]) {
    prims.push(segmento(P(X(u), D.o.y - 4), P(X(u), D.o.y + 4), 'base', 1.4), scritta(X(u), D.o.y + 14, String(u), { corpo: 11 }));
  }
  for (const ma of [200, 400, 600]) {
    prims.push(segmento(P(D.o.x - 4, Y(ma)), P(D.o.x + 4, Y(ma)), 'base', 1.4), scritta(D.o.x - 10, Y(ma), String(ma), { corpo: 11, ancora: 'fine' }));
  }
  // Le guide tratteggiate a 8 V.
  const g = D.guida;
  prims.push(segmento(P(X(g), D.o.y), P(X(g), Y((1000 * g) / D.resistenze[0])), 'tenue', 1.2, true));
  for (const r of D.resistenze) prims.push(segmento(P(X(g), Y((1000 * g) / r)), P(D.o.x, Y((1000 * g) / r)), 'tenue', 1.2, true));
  const tinte: Tinta[] = ['blu', 'rosso'];
  D.resistenze.forEach((r, i) => prims.push(segmento(P(D.o.x, D.o.y), P(X(D.uMax), Y((1000 * D.uMax) / r)), tinte[i], 2.4)));
  prims.push(scritta(236, 90, 'R = 20 Ω', { corpo: 12, tinta: 'blu', ancora: 'fine' }));
  prims.push(scritta(300, 190, 'R = 40 Ω', { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(372, D.o.y - 14, 'U (V)', { corpo: 11 }));
  prims.push(scritta(D.o.x, 18, 'I (mA)', { corpo: 11 }));
  registra('fis-p9-ohm', fig(400, 262, prims, 'fis.p9.ohmDid'));
}

// 913: tre resistori in serie.
{
  const D = DATI_P9C.serie;
  const R = D.r.reduce((a, b) => a + b, 0);
  const I = D.u / R;
  const yPila = (D.y0 + D.y1) / 2;
  const prims: Prim[] = [];
  // Il filo di sopra con tre buchi per i resistori, il lato destro, il filo di sotto, il lato sinistro con la pila.
  const bordi = [D.x0, ...D.xr.flatMap((x) => [x - 17, x + 17]), D.x1];
  for (let k = 0; k < bordi.length; k += 2) prims.push(segmento(P(bordi[k], D.y0), P(bordi[k + 1], D.y0)));
  prims.push(segmento(P(D.x1, D.y0), P(D.x1, D.y1)), segmento(P(D.x1, D.y1), P(D.x0, D.y1)));
  prims.push(segmento(P(D.x0, D.y1), P(D.x0, yPila + 4)), segmento(P(D.x0, yPila - 4), P(D.x0, D.y0)));
  prims.push(...pilaSimbolo(P(D.x0, yPila), true));
  D.xr.forEach((x, i) => {
    prims.push(...resistenza(P(x, D.y0), 34, 14));
    prims.push(scritta(x, D.y0 - 20, `${D.r[i]} Ω`, { corpo: 12 }));
    prims.push(scritta(x, D.y0 + 24, `${D.r[i] * I} V`, { corpo: 12, tinta: 'blu' }));
  });
  prims.push(scritta(D.x0 - 18, yPila, `${D.u} V`, { corpo: 12, ancora: 'fine' }));
  prims.push(freccia(P(240, D.y1), P(160, D.y1), 'verde', 2.4));
  prims.push(scritta(200, D.y1 + 18, `I = ${I} A`, { corpo: 12, tinta: 'verde' }));
  prims.push(scritta(200, D.y1 + 44, `R = ${D.r.join(' Ω + ')} Ω = ${R} Ω`, { corpo: 12 }));
  registra('fis-p9-serie', fig(400, 228, prims, 'fis.p9.serieDid'));
}

// 914: due resistori in parallelo.
{
  const D = DATI_P9C.parallelo;
  const yPila = (D.y0 + D.y1) / 2;
  const xDestra = D.rami[D.rami.length - 1].x;
  const correnti = D.rami.map((b) => D.u / b.r);
  const prims: Prim[] = [];
  prims.push(segmento(P(D.x0, D.y0), P(xDestra, D.y0)), segmento(P(D.x0, D.y1), P(xDestra, D.y1)));
  prims.push(segmento(P(D.x0, D.y1), P(D.x0, yPila + 4)), segmento(P(D.x0, yPila - 4), P(D.x0, D.y0)));
  prims.push(...pilaSimbolo(P(D.x0, yPila), true));
  D.rami.forEach((b, i) => {
    const yR = (D.y0 + D.y1) / 2;
    prims.push(segmento(P(b.x, D.y0), P(b.x, yR - 17)), segmento(P(b.x, yR + 17), P(b.x, D.y1)));
    prims.push(...resistenza(P(b.x, yR), 14, 34));
    prims.push(scritta(b.x + 14, yR, `${b.r} Ω`, { corpo: 12, ancora: 'inizio' }));
    prims.push(freccia(P(b.x, D.y0 + 12), P(b.x, D.y0 + 44), 'verde', 2));
    prims.push(scritta(b.x + 10, D.y0 + 28, `I${i === 0 ? '₁' : '₂'} = ${correnti[i]} A`, { corpo: 12, tinta: 'verde', ancora: 'inizio' }));
    if (i > 0) prims.push(cerchio(P(D.rami[0].x, D.y0), 3.5, 'base', 'base', 1), cerchio(P(D.rami[0].x, D.y1), 3.5, 'base', 'base', 1));
  });
  prims.push(freccia(P(74, D.y0), P(140, D.y0), 'verde', 2.4));
  prims.push(scritta(107, D.y0 - 16, `I = ${correnti.reduce((a, b) => a + b, 0)} A`, { corpo: 12, tinta: 'verde' }));
  prims.push(scritta(D.x0 - 18, yPila, `${D.u} V`, { corpo: 12, ancora: 'fine' }));
  registra('fis-p9-parallelo', fig(400, 222, prims, 'fis.p9.paralleloDid'));
}

// 914: un circuito misto.
{
  const D = DATI_P9C.misto;
  const rPar = (D.r2 * D.r3) / (D.r2 + D.r3);
  const I = D.u / (D.r1 + rPar);
  const uPar = I * rPar;
  const yPila = (D.yAlto + D.yBasso) / 2;
  const prims: Prim[] = [];
  const w = 34;
  prims.push(segmento(P(D.xPila, D.yAlto), P(D.xR1 - w / 2, D.yAlto)), segmento(P(D.xR1 + w / 2, D.yAlto), P(D.xNodo1, D.yAlto)));
  prims.push(segmento(P(D.xNodo1, D.yAlto), P(D.xR23 - w / 2, D.yAlto)), segmento(P(D.xR23 + w / 2, D.yAlto), P(D.xNodo2, D.yAlto)));
  prims.push(segmento(P(D.xNodo1, D.yAlto), P(D.xNodo1, D.yRamo)), segmento(P(D.xNodo1, D.yRamo), P(D.xR23 - w / 2, D.yRamo)));
  prims.push(segmento(P(D.xR23 + w / 2, D.yRamo), P(D.xNodo2, D.yRamo)), segmento(P(D.xNodo2, D.yRamo), P(D.xNodo2, D.yAlto)));
  prims.push(segmento(P(D.xNodo2, D.yRamo), P(D.xNodo2, D.yBasso)), segmento(P(D.xNodo2, D.yBasso), P(D.xPila, D.yBasso)));
  prims.push(segmento(P(D.xPila, D.yBasso), P(D.xPila, yPila + 4)), segmento(P(D.xPila, yPila - 4), P(D.xPila, D.yAlto)));
  prims.push(...pilaSimbolo(P(D.xPila, yPila), true));
  prims.push(...resistenza(P(D.xR1, D.yAlto), w, 14), ...resistenza(P(D.xR23, D.yAlto), w, 14), ...resistenza(P(D.xR23, D.yRamo), w, 14));
  prims.push(cerchio(P(D.xNodo1, D.yAlto), 3.5, 'base', 'base', 1), cerchio(P(D.xNodo2, D.yRamo), 3.5, 'base', 'base', 1));
  prims.push(scritta(D.xR1, D.yAlto - 20, `R₁ = ${D.r1} Ω`, { corpo: 12 }), scritta(D.xR1, D.yAlto + 24, `${D.r1 * I} V`, { corpo: 12, tinta: 'blu' }));
  prims.push(scritta(D.xR23, D.yAlto - 20, `R₂ = ${D.r2} Ω`, { corpo: 12 }), scritta(D.xR23, D.yAlto + 22, `I₂ = ${uPar / D.r2} A`, { corpo: 11, tinta: 'verde' }));
  prims.push(scritta(D.xR23, D.yRamo + 22, `R₃ = ${D.r3} Ω`, { corpo: 12 }), scritta(D.xR23, D.yRamo + 42, `I₃ = ${uPar / D.r3} A`, { corpo: 11, tinta: 'verde' }));
  prims.push(freccia(P(210, D.yBasso), P(150, D.yBasso), 'verde', 2.4), scritta(180, D.yBasso + 16, `I = ${I} A`, { corpo: 12, tinta: 'verde' }));
  prims.push(scritta(D.xPila + 18, yPila + 26, `${D.u} V`, { corpo: 12, ancora: 'inizio' }));
  prims.push(scritta(280, 178, `R₂₃ = ${rPar} Ω`, { corpo: 12 }));
  registra('fis-p9-misto', fig(400, 236, prims, 'fis.p9.mistoDid'));
}

// 915: la pila vera e il suo grafico U-I.
{
  const D = DATI_P9C.pila;
  const I = D.u0 / (D.r + D.R);
  const U = D.u0 - D.r * I;
  const [c0, c1, c2, c3] = D.cassa;
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(c0, c1), P(c2, c1), P(c2, c3), P(c0, c3)], bordo: 'tenue', spessore: 1.4, chiusa: true, tratteggio: true });
  const yB = 95;
  const yr = 150;
  prims.push(segmento(P(D.xSinistra, D.yAlto), P(D.xSinistra, yB - 4)), segmento(P(D.xSinistra, yB + 4), P(D.xSinistra, yr - 15)));
  prims.push(segmento(P(D.xSinistra, yr + 15), P(D.xSinistra, D.yBasso)));
  prims.push(...pilaSimbolo(P(D.xSinistra, yB), true), ...resistenza(P(D.xSinistra, yr), 14, 30));
  const yR = (D.yAlto + D.yBasso) / 2;
  prims.push(segmento(P(D.xSinistra, D.yAlto), P(D.xDestra, D.yAlto)), segmento(P(D.xSinistra, D.yBasso), P(D.xDestra, D.yBasso)));
  prims.push(segmento(P(D.xDestra, D.yAlto), P(D.xDestra, yR - 17)), segmento(P(D.xDestra, yR + 17), P(D.xDestra, D.yBasso)));
  prims.push(...resistenza(P(D.xDestra, yR), 14, 34));
  for (const y of [D.yAlto, D.yBasso]) prims.push(cerchio(P(c2, y), 3.5, 'sfondo', 'base', 1.4));
  prims.push(scritta(66, yB, `U₀ = ${D.u0} V`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(54, yr, `r = ${D.r} Ω`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(D.xDestra + 14, yR, `R = ${D.R} Ω`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(157, yR, `U = ${U} V`, { corpo: 11, tinta: 'blu' }));
  prims.push(freccia(P(145, D.yAlto), P(178, D.yAlto), 'verde', 2.2), scritta(162, D.yAlto - 14, `I = ${I} A`, { corpo: 11, tinta: 'verde' }));
  prims.push(scritta((c0 + c2) / 2, c1 - 13, '', { chiave: 'fis.p9.pilaVera', corpo: 11 }));
  // Il grafico: U = U₀ − r · I, da I = 0 fino al cortocircuito.
  const g = D.grafico;
  const X = (i: number) => g.o.x + i * g.pxA;
  const Y = (u: number) => g.o.y - u * g.pxV;
  prims.push(freccia(P(g.o.x, g.o.y), P(X(g.iMax) + 18, g.o.y), 'base', 1.6), freccia(P(g.o.x, g.o.y), P(g.o.x, Y(D.u0) - 20), 'base', 1.6));
  for (const v of [3, 6, 9]) {
    prims.push(segmento(P(X(v), g.o.y - 4), P(X(v), g.o.y + 4), 'base', 1.4), scritta(X(v), g.o.y + 14, String(v), { corpo: 11 }));
    prims.push(segmento(P(g.o.x - 4, Y(v)), P(g.o.x + 4, Y(v)), 'base', 1.4), scritta(g.o.x - 10, Y(v), String(v), { corpo: 11, ancora: 'fine' }));
  }
  prims.push(segmento(P(X(0), Y(D.u0)), P(X(D.u0 / D.r), Y(0)), 'blu', 2.4));
  prims.push(cerchio(P(X(I), Y(U)), 4, 'verde', 'verde', 1));
  prims.push(scritta(380, g.o.y - 14, 'I (A)', { corpo: 11 }));
  prims.push(scritta(g.o.x, Y(D.u0) - 32, 'U (V)', { corpo: 11 }));
  prims.push(scritta(335, 76, 'U = U₀ − r · I', { corpo: 12, tinta: 'blu' }));
  registra('fis-p9-pila-interna', fig(400, 236, prims, 'fis.p9.pilaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 16–18 (posizioni 916–918)
// ---------------------------------------------------------------------------
// Fonti: Wikipedia (English) « Voltmeter » (in parallelo, resistenza alta) e « Ammeter » (in serie, resistenza bassa; in parallelo a
// una sorgente fa un cortocircuito), « Kilowatt-hour » (1 kWh = 3,6 MJ; kW è potenza, kWh è energia), « Alternating current »
// (Vrms = Vpeak : √2; il picco 325 V di 230 V efficaci è calcolato da noi), « Mains electricity » (230 V e 50 Hz in gran parte del
// mondo), « Residual-current device » (confronta la corrente del conduttore di fase e del neutro; se non sono uguali stacca;
// dispersioni tipiche 5–30 mA). I numeri dei circuiti sono esempi nostri.

export const DATI_P9D = {
  // 916: pila da 12 V, resistori da 2 Ω e 4 Ω in serie; amperometro sul filo di sotto, voltmetro sul resistore da 4 Ω.
  misure: { x0: 50, x1: 350, y0: 110, y1: 200, u: 12, r: [2, 4], xr: [150, 260], ra: 13, xA: 200, yV: 50, vDa: 225, vA: 295 },
  // 917: due grafici potenza-tempo con la stessa area: 2 kW per 3 h e 1 kW per 6 h.
  energia: { pannelli: [{ o: { x: 40, y: 200 }, kw: 2, h: 3 }, { o: { x: 228, y: 200 }, kw: 1, h: 6 }], pxH: 20, pxKw: 50, hMax: 7, kwMax: 3 },
  // 918: la pila (12 V costante) e la presa (230 V efficaci, 50 Hz): due periodi da 20 ms.
  alternata: { x0: 50, x1: 350, yDc: 80, yAc: 215, pxDc: 2.5, u: 12, efficace: 230, ampiezza: 60, periodoMs: 20, cicli: 2 },
  // 918: l'interruttore differenziale: 500 mA escono sulla fase, 470 mA tornano sul neutro, 30 mA vanno a terra.
  differenziale: { yL: 70, yN: 130, xSinistra: 40, xFi: 150, fi: [110, 45, 190, 155], app: [296, 50, 384, 150], iL: 500, iN: 470 },
};

const strumento = (c: Punto, r: number, lettera: string): Prim[] => [
  cerchio(c, r, 'sfondo', 'base', 2),
  scritta(c.x, c.y, lettera, { corpo: 13 }),
];

// 916: come si collegano amperometro e voltmetro.
{
  const D = DATI_P9D.misure;
  const R = D.r[0] + D.r[1];
  const I = D.u / R;
  const yPila = (D.y0 + D.y1) / 2;
  const w = 34;
  const prims: Prim[] = [];
  const [xa, xb] = D.xr;
  prims.push(segmento(P(D.x0, D.y0), P(xa - w / 2, D.y0)), segmento(P(xa + w / 2, D.y0), P(D.vDa, D.y0)));
  prims.push(segmento(P(D.vDa, D.y0), P(xb - w / 2, D.y0)), segmento(P(xb + w / 2, D.y0), P(D.vA, D.y0)), segmento(P(D.vA, D.y0), P(D.x1, D.y0)));
  prims.push(segmento(P(D.x1, D.y0), P(D.x1, D.y1)));
  prims.push(segmento(P(D.x1, D.y1), P(D.xA + D.ra, D.y1)), segmento(P(D.xA - D.ra, D.y1), P(D.x0, D.y1)));
  prims.push(segmento(P(D.x0, D.y1), P(D.x0, yPila + 4)), segmento(P(D.x0, yPila - 4), P(D.x0, D.y0)));
  prims.push(...pilaSimbolo(P(D.x0, yPila), true));
  prims.push(...resistenza(P(xa, D.y0), w, 14), ...resistenza(P(xb, D.y0), w, 14));
  // Il voltmetro: due fili che partono dai due capi del resistore da 4 Ω.
  prims.push(segmento(P(D.vDa, D.y0), P(D.vDa, D.yV)), segmento(P(D.vDa, D.yV), P(xb - D.ra, D.yV)));
  prims.push(segmento(P(xb + D.ra, D.yV), P(D.vA, D.yV)), segmento(P(D.vA, D.yV), P(D.vA, D.y0)));
  prims.push(cerchio(P(D.vDa, D.y0), 3.5, 'base', 'base', 1), cerchio(P(D.vA, D.y0), 3.5, 'base', 'base', 1));
  prims.push(...strumento(P(xb, D.yV), D.ra, 'V'), ...strumento(P(D.xA, D.y1), D.ra, 'A'));
  prims.push(scritta(xa, D.y0 - 20, `${D.r[0]} Ω`, { corpo: 12 }), scritta(xb, D.y0 + 22, `${D.r[1]} Ω`, { corpo: 12 }));
  prims.push(scritta(xb + D.ra + 12, D.yV - 16, `${D.r[1] * I} V`, { corpo: 13, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(D.xA, D.y1 - 24, `${I} A`, { corpo: 13, tinta: 'verde' }));
  prims.push(scritta(D.x0 - 18, yPila, `${D.u} V`, { corpo: 12, ancora: 'fine' }));
  prims.push(scritta(xb, 20, '', { chiave: 'fis.p9.voltmetroParallelo', corpo: 11, tinta: 'blu' }));
  prims.push(scritta(D.xA, D.y1 + 30, '', { chiave: 'fis.p9.amperometroSerie', corpo: 11, tinta: 'verde' }));
  registra('fis-p9-misure', fig(400, 248, prims, 'fis.p9.misureDid'));
}

// 917: l'energia è l'area sotto la potenza.
{
  const D = DATI_P9D.energia;
  const prims: Prim[] = [];
  D.pannelli.forEach(({ o, kw, h }, i) => {
    const X = (t: number) => o.x + t * D.pxH;
    const Y = (p: number) => o.y - p * D.pxKw;
    prims.push(rettangolo(X(0), Y(kw), X(h), Y(0), i === 0 ? 'pieno' : 'pienoVerde', i === 0 ? 'blu' : 'verde', 2));
    prims.push(freccia(P(o.x, o.y), P(X(D.hMax) + 12, o.y), 'base', 1.6), freccia(P(o.x, o.y), P(o.x, Y(D.kwMax) - 8), 'base', 1.6));
    for (const t of [3, 6]) prims.push(segmento(P(X(t), o.y - 4), P(X(t), o.y + 4), 'base', 1.4), scritta(X(t), o.y + 14, String(t), { corpo: 11 }));
    for (const p of [1, 2]) prims.push(segmento(P(o.x - 4, Y(p)), P(o.x + 4, Y(p)), 'base', 1.4), scritta(o.x - 10, Y(p), String(p), { corpo: 11, ancora: 'fine' }));
    prims.push(scritta((X(0) + X(h)) / 2, (Y(kw) + Y(0)) / 2, `${kw * h} kWh`, { corpo: 13, tinta: i === 0 ? 'blu' : 'verde' }));
    prims.push(scritta(Math.max((X(0) + X(h)) / 2, o.x + 46), Y(kw) - 14, `${kw} kW · ${h} h`, { corpo: 12 }));
    prims.push(scritta(o.x + 4, Y(D.kwMax) - 18, 'P (kW)', { corpo: 11, ancora: 'inizio' }));
    prims.push(scritta(X(D.hMax) + 8, o.y - 14, 't (h)', { corpo: 11 }));
  });
  prims.push(scritta(200, 236, '', { chiave: 'fis.p9.stessaEnergia', corpo: 11 }));
  registra('fis-p9-energia', fig(400, 248, prims, 'fis.p9.energiaDid'));
}

// 918: corrente continua e corrente alternata.
{
  const D = DATI_P9D.alternata;
  const picco = Math.round(D.efficace * Math.SQRT2);
  const largo = D.x1 - D.x0;
  const prims: Prim[] = [];
  // In alto la pila: una linea costante.
  const yU = D.yDc - D.u * D.pxDc;
  prims.push(freccia(P(D.x0, D.yDc), P(D.x1 + 20, D.yDc), 'base', 1.6), freccia(P(D.x0, D.yDc), P(D.x0, yU - 22), 'base', 1.6));
  prims.push(segmento(P(D.x0, yU), P(D.x1, yU), 'verde', 2.4));
  prims.push(segmento(P(D.x0 - 4, yU), P(D.x0 + 4, yU), 'base', 1.4), scritta(D.x0 - 10, yU, `${D.u} V`, { corpo: 11, ancora: 'fine' }));
  prims.push(scritta(210, yU - 16, '', { chiave: 'fis.p9.continua', corpo: 11, tinta: 'verde' }));
  prims.push(scritta(D.x1 + 22, D.yDc - 12, 't', { corpo: 11 }));
  // In basso la presa: due periodi di una sinusoide.
  const A = D.ampiezza;
  prims.push(freccia(P(D.x0, D.yAc), P(D.x1 + 20, D.yAc), 'base', 1.6), freccia(P(D.x0, D.yAc + A + 6), P(D.x0, D.yAc - A - 18), 'base', 1.6));
  prims.push(onda(D.x0, D.yAc, largo, A, D.cicli, { tinta: 'blu', spessore: 2.4 }));
  const yEff = D.yAc - (A * D.efficace) / picco;
  prims.push(segmento(P(D.x0, yEff), P(D.x1, yEff), 'rosso', 1.6, true));
  prims.push(scritta(D.x1 + 8, yEff, `${D.efficace} V`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  for (const [y, t] of [[D.yAc - A, `${picco} V`], [D.yAc + A, `−${picco} V`]] as const) {
    prims.push(segmento(P(D.x0 - 4, y), P(D.x0 + 4, y), 'base', 1.4), scritta(D.x0 - 10, y, t, { corpo: 11, ancora: 'fine' }));
  }
  const xT = D.x0 + largo / D.cicli;
  prims.push(...doppia(P(D.x0, D.yAc - A - 14), P(xT, D.yAc - A - 14), 'base'));
  prims.push(scritta((D.x0 + xT) / 2, D.yAc - A - 26, `T = ${D.periodoMs} ms`, { corpo: 11 }));
  prims.push(scritta(265, D.yAc - A - 26, '', { chiave: 'fis.p9.alternata', corpo: 11, tinta: 'blu' }));
  prims.push(scritta(D.x1 + 22, D.yAc - 12, 't', { corpo: 11 }));
  registra('fis-p9-alternata', fig(400, 290, prims, 'fis.p9.alternataDid'));
}

// 918: l'interruttore differenziale confronta la corrente che esce con quella che torna.
{
  const D = DATI_P9D.differenziale;
  const [f0, f1, f2, f3] = D.fi;
  const [a0, a1, a2, a3] = D.app;
  const prims: Prim[] = [];
  prims.push(segmento(P(D.xSinistra, D.yL), P(a0, D.yL), 'base', 2.4), segmento(P(a0, D.yN), P(D.xSinistra, D.yN), 'base', 2.4));
  prims.push({ t: 'poly', punti: [P(f0, f1), P(f2, f1), P(f2, f3), P(f0, f3)], bordo: 'tenue', spessore: 1.4, chiusa: true, tratteggio: true });
  prims.push({ t: 'ellisse', c: P(D.xFi, (D.yL + D.yN) / 2), rx: 12, ry: (D.yN - D.yL) / 2 + 14, bordo: 'viola', spessore: 2.4 });
  prims.push(rettangolo(a0, a1, a2, a3, undefined, 'base', 2));
  prims.push(scritta((a0 + a2) / 2, (a1 + a3) / 2, '', { chiave: 'fis.p9.apparecchio', corpo: 11 }));
  prims.push(scritta(D.xSinistra - 8, D.yL, 'L', { corpo: 13, ancora: 'fine' }), scritta(D.xSinistra - 8, D.yN, 'N', { corpo: 13, ancora: 'fine' }));
  prims.push(freccia(P(225, D.yL), P(275, D.yL), 'verde', 2.2), scritta(250, D.yL - 14, `${D.iL} mA`, { corpo: 12, tinta: 'verde' }));
  prims.push(freccia(P(275, D.yN), P(225, D.yN), 'verde', 2.2), scritta(250, D.yN + 16, `${D.iN} mA`, { corpo: 12, tinta: 'verde' }));
  // La dispersione: dal contenitore dell'apparecchio verso terra.
  const xT = (a0 + a2) / 2;
  const yT = 200;
  prims.push(freccia(P(xT, a3), P(xT, yT - 4), 'rosso', 2.2));
  [24, 16, 8].forEach((wt, i) => prims.push(segmento(P(xT - wt / 2, yT + i * 5), P(xT + wt / 2, yT + i * 5), 'base', 2)));
  prims.push(scritta(xT - 14, 176, `${D.iL - D.iN} mA`, { corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta((f0 + f2) / 2, f1 - 14, '', { chiave: 'fis.p9.fi', corpo: 11, tinta: 'viola' }));
  prims.push(scritta(180, 226, '', { chiave: 'fis.p9.differenza', corpo: 11 }));
  registra('fis-p9-differenziale', fig(400, 240, prims, 'fis.p9.differenzialeDid'));
}

// ---------------------------------------------------------------------------
// Ripasso 990: sei riquadri attorno all'ellisse « Parte 9 », come fis-p8-mappa: ogni blocco ha il suo nome e le sue lezioni.
export const MAPPA_P9 = {
  blocchi: [
    { chiave: 'fis.p9.bCariche', lezioni: 'fis.p9.lezCariche', numeri: [1, 2, 3, 4], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p9.bCampo', lezioni: 'fis.p9.lezCampo', numeri: [5, 6], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p9.bTensione', lezioni: 'fis.p9.lezTensione', numeri: [7, 8, 9, 10], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p9.bOhm', lezioni: 'fis.p9.lezOhm', numeri: [11, 12], riempi: 'pieno', bordo: 'celeste' },
    { chiave: 'fis.p9.bCircuiti', lezioni: 'fis.p9.lezCircuiti', numeri: [13, 14, 15], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p9.bMisure', lezioni: 'fis.p9.lezMisure', numeri: [16, 17, 18], riempi: 'pienoRosso', bordo: 'rosso' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P9;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p9.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, x + largo / 2, y + alto / 2, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p9-mappa', fig(400, 340, prims, 'fis.p9.mappaDid'));
}
