// Le figure del corso completo di fisica, parte 5 « Lavoro, energia e potenza »
// (fis-p5-* nelle lezioni, es-fis-p5-* negli esercizi).
//
// Stesse regole delle parti 1–4:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p5.*); numeri interi e simboli restano testo,
//    i numeri con la virgola e le formule con il simbolo del lavoro (L in italiano, W nelle altre
//    lingue) stanno nelle chiavi;
//  · le misure disegnate sono vere: le frecce delle forze sono lunghe in proporzione ai newton,
//    le barre in proporzione ai joule, la scala dell'energia va per potenze di dieci;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P5A, così i test li rileggono.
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
const rettangolo = (x: number, y: number, w: number, h: number, riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6, tratteggio = false): Prim =>
  ({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore, chiusa: true, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 501–505)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 7.1 (lavoro = componente della forza lungo lo spostamento per lo
// spostamento; nessun lavoro tenendo fermo un carico o portandolo in piano; 1 J alza una mela di 100 g di circa
// 1 m), 7.2 (Ec = ½ · m · v²; a 100 km/h un'auto ha quattro volte l'energia cinetica che ha a 50 km/h), 7.3
// (Ep = m · g · h; il livello zero si sceglie; conta solo il dislivello, non il percorso) e 7.6, tabella 7.1
// (energie di oggetti e fenomeni, in joule). La cassa, la slitta, l'auto a 10, 20 e 30 m/s e il pacco sullo
// scaffale sono conti nostri.
export const DATI_P5A = {
  lavoro: { forza: 50, spostamento: 4, pxN: 0.8, pxMetro: 18 },
  angolo: { forza: 50, orizzontale: 40, verticale: 30, spostamento: 10, pxN: 2, pxMetro: 25 },
  energie: {
    voci: [
      { chiave: 'fis.p5.eZanzara', joule: 1.3e-6 },
      { chiave: 'fis.p5.eMela', joule: 1 },
      { chiave: 'fis.p5.eTennis', joule: 22 },
      { chiave: 'fis.p5.eAuto', joule: 3.1e5 },
      { chiave: 'fis.p5.eCibo', joule: 1.2e7 },
      { chiave: 'fis.p5.eCasa', joule: 7e7 },
    ],
    min: -6,
    max: 8,
    pxDecade: 19,
  },
  cinetica: { massa: 1000, velocita: [10, 20, 30], pxKJ: 0.4 },
  potenziale: { massa: 10, g: 10, h: 2, pxMetro: 80 },
};

// Lezione 1: che cos'è il lavoro. Tre riquadri, come nella figura 7.2 di OpenStax: spingi la cassa lungo il
// pavimento (forza e spostamento nello stesso verso: L = F · s), la tieni ferma (s = 0) e la porti in piano
// (forza verticale, spostamento orizzontale). La forza (rosso) è in scala, 0,8 punti per newton; lo spostamento
// (verde) in scala, 18 punti per metro, con la cassa tratteggiata nella posizione finale.
export const LAVORO = { divisori: [133, 267], suolo: 140, largo: 36, alto: 28, centri: [32, 200, 297], aria: 60 };
{
  const { forza, spostamento, pxN, pxMetro } = DATI_P5A.lavoro;
  const { divisori, suolo, largo, alto, centri, aria } = LAVORO;
  const s = spostamento * pxMetro;
  const lungaF = forza * pxN;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, 196), 'tenue', 1.2, true));
  for (const [x0, x1] of [[4, 129], [137, 263], [271, 396]]) prims.push(segmento(P(x0, suolo), P(x1, suolo), 'base', 2.2));
  const titoli = ['fis.p5.spingi', 'fis.p5.tieni', 'fis.p5.porti'];
  titoli.forEach((k, i) => prims.push(scritta(67 + i * 133, 14, '', { chiave: k, corpo: 10 })));
  // 1 – spingi la cassa: forza e spostamento verso destra; la cassa tratteggiata è dove arriva.
  {
    const c = centri[0];
    const y = suolo - alto / 2;
    prims.push(rettangolo(c - largo / 2, suolo - alto, largo, alto, 'pienoOcra', 'ocra'));
    prims.push(rettangolo(c + s - largo / 2, suolo - alto, largo, alto, undefined, 'tenue', 1.2, true));
    prims.push(freccia(P(c, y), P(c + lungaF, y), 'rosso', 2.6));
    prims.push(scritta(c + lungaF / 2 + 4, suolo - alto - 12, `F = ${forza} N`, { corpo: 11, tinta: 'rosso' }));
    prims.push(freccia(P(c, suolo + 12), P(c + s, suolo + 12), 'verde', 2.2));
    prims.push(scritta(c + s / 2, suolo + 25, `s = ${spostamento} m`, { corpo: 11, tinta: 'verde' }));
    prims.push(scritta(67, 186, '', { chiave: 'fis.p5.calcoloLavoro', corpo: 11 }));
  }
  // 2 – tieni la cassa ferma: la forza della mano verso l'alto, nessuno spostamento.
  {
    const c = centri[1];
    const y = aria + alto / 2;
    prims.push(rettangolo(c - largo / 2, aria, largo, alto, 'pienoOcra', 'ocra'));
    prims.push(freccia(P(c, y), P(c, y - lungaF), 'rosso', 2.6));
    prims.push(scritta(c + 8, y - lungaF + 4, `F = ${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    prims.push(scritta(c, 112, 's = 0', { corpo: 11, tinta: 'verde' }));
    prims.push(scritta(c, 186, '', { chiave: 'fis.p5.lavoroZero', corpo: 11 }));
  }
  // 3 – la porti in piano: la forza verso l'alto, lo spostamento in orizzontale.
  {
    const c = centri[2];
    const y = aria + alto / 2;
    prims.push(rettangolo(c - largo / 2, aria, largo, alto, 'pienoOcra', 'ocra'));
    prims.push(rettangolo(c + s - largo / 2, aria, largo, alto, undefined, 'tenue', 1.2, true));
    prims.push(freccia(P(c, y), P(c, y - lungaF), 'rosso', 2.6));
    prims.push(scritta(c + 8, y - lungaF + 4, `F = ${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    prims.push(freccia(P(c, 104), P(c + s, 104), 'verde', 2.2));
    prims.push(scritta(c + s / 2, 117, `s = ${spostamento} m`, { corpo: 11, tinta: 'verde' }));
    prims.push(scritta(333, 160, 'F ⊥ s', { corpo: 11 }));
    prims.push(scritta(333, 186, '', { chiave: 'fis.p5.lavoroZero', corpo: 11 }));
  }
  registra('fis-p5-lavoro', fig(400, 200, prims, 'fis.p5.lavoroDid'));
}

// Lezione 2: forza e spostamento. La slitta è tirata da una fune obliqua con 50 N; la forza (rosso) si scompone
// (parte 4, lezione 16) in 40 N lungo lo spostamento (blu) e 30 N verso l'alto (viola): 30² + 40² = 50². Lavora solo
// la componente lungo lo spostamento: L = 40 · 10 = 400 J. Forze in scala, 2 punti per newton; spostamento in scala,
// 25 punti per metro.
export const ANGOLO = { suolo: 120, slitta: { x: 50, largo: 60, alto: 20 } };
{
  const { forza, orizzontale, verticale, spostamento, pxN, pxMetro } = DATI_P5A.angolo;
  const { suolo, slitta } = ANGOLO;
  const prims: Prim[] = [];
  prims.push(segmento(P(10, suolo), P(390, suolo), 'base', 2.2));
  const A = P(slitta.x + slitta.largo, suolo - slitta.alto / 2 - 5);
  const s = spostamento * pxMetro;
  prims.push(rettangolo(slitta.x, suolo - slitta.alto, slitta.largo, slitta.alto, 'pienoOcra', 'ocra'));
  prims.push(rettangolo(slitta.x + s, suolo - slitta.alto, slitta.largo, slitta.alto, undefined, 'tenue', 1.2, true));
  const H = P(A.x + orizzontale * pxN, A.y);
  const V = P(A.x, A.y - verticale * pxN);
  const T = P(H.x, V.y);
  prims.push(segmento(H, T, 'tenue', 1.2, true));
  prims.push(segmento(V, T, 'tenue', 1.2, true));
  prims.push(freccia(A, H, 'blu', 2.4));
  prims.push(freccia(A, V, 'viola', 2.4));
  prims.push(freccia(A, T, 'rosso', 2.6));
  prims.push(scritta(T.x + 6, T.y - 6, `${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta((A.x + H.x) / 2 + 14, A.y - 10, `${orizzontale} N`, { corpo: 11, tinta: 'blu' }));
  prims.push(scritta(A.x - 6, (A.y + V.y) / 2, `${verticale} N`, { corpo: 11, tinta: 'viola', ancora: 'fine' }));
  const c = slitta.x + slitta.largo / 2;
  prims.push(freccia(P(c, suolo + 14), P(c + s, suolo + 14), 'verde', 2.2));
  prims.push(scritta(c + s / 2, suolo + 28, `s = ${spostamento} m`, { corpo: 11, tinta: 'verde' }));
  prims.push(scritta(200, suolo + 50, '', { chiave: 'fis.p5.calcoloAngolo', corpo: 12 }));
  registra('fis-p5-angolo', fig(400, suolo + 62, prims, 'fis.p5.angoloDid'));
}

// Lezione 3: l'energia. Una scala per potenze di dieci (parte 1, lezioni 10 e 11), da 10⁻⁶ a 10⁸ joule, con sei
// energie della tabella 7.1 di OpenStax e la mela di 100 g alzata di 1 m della sezione 7.1. Ogni pallino sta
// all'altezza del logaritmo decimale della sua energia: 19 punti per ogni potenza di dieci.
export const ENERGIE = { asse: 70, basso: 286, testo: 90 };
export const yEnergia = (joule: number): number => d1(ENERGIE.basso - (Math.log10(joule) - DATI_P5A.energie.min) * DATI_P5A.energie.pxDecade);
{
  const { voci, min, max } = DATI_P5A.energie;
  const { asse, basso, testo } = ENERGIE;
  const prims: Prim[] = [];
  const alto = yEnergia(10 ** max);
  prims.push(freccia(P(asse, basso + 6), P(asse, alto - 12), 'base', 1.8));
  prims.push(scritta(asse + 12, alto - 10, 'J', { corpo: 11, ancora: 'inizio' }));
  const esponente = (e: number) => (e === 0 ? '1' : `10${String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])}`);
  for (let e = min; e <= max; e += 2) {
    const y = yEnergia(10 ** e);
    prims.push(segmento(P(asse - 5, y), P(asse + 5, y), 'base', 1.4));
    prims.push(scritta(asse - 10, y, esponente(e), { corpo: 11, peso: 'normale', ancora: 'fine' }));
  }
  voci.forEach((v) => {
    const y = yEnergia(v.joule);
    prims.push(segmento(P(asse, y), P(testo - 4, y), 'tenue', 1));
    prims.push({ t: 'cerchio', c: P(asse, y), r: 3.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
    prims.push(scritta(testo, y, '', { chiave: v.chiave, corpo: 11, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p5-energie', fig(400, basso + 14, prims, 'fis.p5.energieDid'));
}

// Lezione 4: l'energia cinetica. La stessa auto di 1000 kg a 10, 20 e 30 m/s: Ec = ½ · m · v² vale 50, 200 e
// 450 kJ. Con velocità doppia l'energia è quattro volte, con velocità tripla nove volte (OpenStax 7.2 fa lo stesso
// confronto fra 50 e 100 km/h). Barre in scala, 0,4 punti per kJ.
export const CINETICA = { base: 234, centri: [100, 200, 300], largo: 56 };
{
  const { massa, velocita, pxKJ } = DATI_P5A.cinetica;
  const { base, centri, largo } = CINETICA;
  const prims: Prim[] = [];
  prims.push(segmento(P(40, base), P(360, base), 'base', 2));
  prims.push(scritta(20, 16, '', { chiave: 'fis.p5.auto1000', corpo: 11, ancora: 'inizio' }));
  velocita.forEach((v, i) => {
    const kj = (massa * v * v) / 2 / 1000;
    const h = kj * pxKJ;
    const x = centri[i];
    prims.push(rettangolo(x - largo / 2, d1(base - h), largo, d1(h), 'pieno', 'blu', 1.6));
    prims.push(scritta(x, d1(base - h - 11), `${kj} kJ`, { corpo: 12, tinta: 'blu' }));
    prims.push(scritta(x, base + 14, `${v} m/s`, { corpo: 11 }));
    prims.push(scritta(x, base + 29, `${Math.round(v * 3.6)} km/h`, { corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-cinetica', fig(400, base + 40, prims, 'fis.p5.cineticaDid'));
}

// Lezione 5: l'energia potenziale gravitazionale. Un pacco di 10 kg va dal pavimento (il livello zero) alla terrazza,
// 2 m più in alto, per due strade: in verticale (verde) o sulla rampa (blu). Il dislivello è lo stesso, quindi
// l'energia potenziale guadagnata è la stessa: 10 · 10 · 2 = 200 J (OpenStax 7.3: conta solo l'altezza). In scala,
// 80 punti per metro.
export const POTENZIALE = { suolo: 222, terrazza: { x0: 210, x1: 320 }, rampa: 90, scatola: { largo: 36, alto: 28 }, partenza: 58, quota: 334 };
{
  const { massa, h, pxMetro } = DATI_P5A.potenziale;
  const { suolo, terrazza, rampa, scatola, partenza, quota } = POTENZIALE;
  const alto = suolo - h * pxMetro;
  const prims: Prim[] = [];
  prims.push(segmento(P(10, suolo), P(390, suolo), 'base', 2.2));
  prims.push({ t: 'poly', punti: [P(terrazza.x0, suolo), P(terrazza.x0, alto), P(terrazza.x1, alto), P(terrazza.x1, suolo)], bordo: 'ocra', spessore: 2, chiusa: false });
  prims.push({ t: 'poly', punti: [P(rampa, suolo), P(terrazza.x0, alto)], bordo: 'ocra', spessore: 2, chiusa: false });
  const arrivo = (terrazza.x0 + terrazza.x1) / 2;
  prims.push(rettangolo(partenza - scatola.largo / 2, suolo - scatola.alto, scatola.largo, scatola.alto, undefined, 'blu', 1.6));
  prims.push(scritta(partenza, suolo - scatola.alto / 2, `${massa} kg`, { corpo: 10, peso: 'normale' }));
  prims.push(rettangolo(arrivo - scatola.largo / 2, alto - scatola.alto, scatola.largo, scatola.alto, undefined, 'blu', 1.6));
  prims.push(scritta(arrivo, alto - scatola.alto / 2, `${massa} kg`, { corpo: 10, peso: 'normale' }));
  // Strada 1: in verticale, poi sulla terrazza.
  const yv = alto - scatola.alto / 2;
  prims.push(segmento(P(partenza, suolo - scatola.alto), P(partenza, yv), 'verde', 2, true));
  prims.push(freccia(P(partenza, yv), P(arrivo - scatola.largo / 2 - 2, yv), 'verde', 2));
  prims.push(scritta(partenza + 8, 100, '', { chiave: 'fis.p5.inVerticale', corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  // Strada 2: sulla rampa, una freccia parallela a lei, spostata di 10 punti dalla parte di fuori.
  const ux = (terrazza.x0 - rampa) / Math.hypot(terrazza.x0 - rampa, suolo - alto), uy = (alto - suolo) / Math.hypot(terrazza.x0 - rampa, suolo - alto);
  const nx = uy, ny = -ux;
  const off = 10;
  prims.push(freccia(P(rampa + ux * 20 + nx * off, suolo + uy * 20 + ny * off), P(terrazza.x0 - ux * 14 + nx * off, alto - uy * 14 + ny * off), 'blu', 2));
  // La scritta sta sotto la rampa, fra la rampa e la terrazza: a sinistra la tratteggiata verde lascerebbe troppo poco posto.
  prims.push(scritta(118, 200, '', { chiave: 'fis.p5.sullaRampa', corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  // Il dislivello.
  prims.push(segmento(P(quota, alto), P(quota, suolo), 'base', 1.2));
  prims.push(segmento(P(quota - 5, alto), P(quota + 5, alto), 'base', 1.2));
  prims.push(segmento(P(quota - 5, suolo), P(quota + 5, suolo), 'base', 1.2));
  prims.push(scritta(quota + 8, (alto + suolo) / 2, `h = ${h} m`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(150, suolo + 14, '', { chiave: 'fis.p5.livelloZero', corpo: 10, peso: 'normale' }));
  prims.push(scritta(20, 16, '', { chiave: 'fis.p5.calcoloPotenziale', corpo: 12, ancora: 'inizio' }));
  registra('fis-p5-potenziale', fig(400, suolo + 26, prims, 'fis.p5.potenzialeDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 506–510)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 7.4 (energia potenziale della molla ½kx², l'area sotto il grafico F-x; energia
// meccanica = cinetica + potenziale, che resta costante se agiscono solo forze conservative), 7.5 (l'attrito trasforma
// energia meccanica in energia termica), 7.6 (l'energia totale resta costante), 7.7 (P = W : t, il watt; una lampadina
// a incandescenza da 60 W ne trasforma in luce solo 5). La molla di 200 N/m, la palla di 1 kg, la bambina sullo scivolo,
// la centrale e Anna e Ben sulle scale sono conti nostri.
export const DATI_P5B = {
  elastica: { k: 200, allungamenti: [0.1, 0.2], pxCm: 12, pxN: 4 },
  meccanica: { massa: 1, g: 10, h0: 20, altezze: [20, 15, 10, 5, 0], pxJ: 0.8 },
  scivolo: { massa: 30, g: 10, h: 2.5, termica: 210, pxJ: 0.2 },
  potenza: { massa: 60, g: 10, h: 3, tempi: [3, 6], pxJ: 0.1, pxW: 0.3 },
};

// Una colonna di rettangoli impilati dal basso, alti in proporzione ai joule.
function pila(x: number, base: number, largo: number, pezzi: { joule: number; riempi: Tinta; bordo: Tinta }[], px: number): Prim[] {
  const out: Prim[] = [];
  let y = base;
  for (const p of pezzi) {
    const h = d1(p.joule * px);
    if (h > 0) out.push(rettangolo(x - largo / 2, d1(y - h), largo, h, p.riempi, p.bordo, 1.6));
    y = d1(y - h);
  }
  return out;
}

// Una legenda con un quadratino colorato e il nome: niente scritte sopra i colori pieni.
function legendaQuadrati(y: number, voci: [Tinta, Tinta, string][], x0: number, passo: number, corpo = 10): Prim[] {
  const out: Prim[] = [];
  voci.forEach(([riempi, bordo, chiave], i) => {
    const x = x0 + i * passo;
    out.push(rettangolo(x, y - 6, 12, 12, riempi, bordo, 1.2));
    out.push(scritta(x + 18, y, '', { chiave, corpo, peso: 'normale', ancora: 'inizio' }));
  });
  return out;
}

// Lezione 6: l'energia potenziale elastica. Il grafico F-Δl di una molla di 200 N/m (2 N per cm), disegnato a mano: 12
// punti per cm, 4 punti per newton. L'area del triangolo sotto la retta è il lavoro fatto per allungarla, cioè l'energia
// immagazzinata (OpenStax 7.4): fino a 10 cm 1 J (verde), fino a 20 cm 4 J (verde + giallo): allungamento doppio, energia
// quattro volte.
export const MOLLA = { o: { x: 60, y: 220 }, finoX: 20, finoY: 40, legenda: 252 };
{
  const { k, allungamenti, pxCm, pxN } = DATI_P5B.elastica;
  const { o, finoX, finoY, legenda } = MOLLA;
  const X = (cm: number) => o.x + cm * pxCm;
  const Y = (n: number) => o.y - n * pxN;
  const F = (cm: number) => (k * cm) / 100;
  const prims: Prim[] = [];
  const [a, b] = allungamenti.map((m) => m * 100);
  prims.push({ t: 'poly', punti: [P(X(a), o.y), P(X(b), o.y), P(X(b), Y(F(b))), P(X(a), Y(F(a)))], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(o.x, o.y), P(X(a), o.y), P(X(a), Y(F(a)))], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2, chiusa: true });
  prims.push(segmento(P(o.x, Y(F(a))), P(X(a), Y(F(a))), 'tenue', 1, true));
  prims.push(freccia(P(o.x, o.y), P(X(finoX) + 26, o.y), 'base', 1.6));
  prims.push(freccia(P(o.x, o.y), P(o.x, Y(finoY) - 20), 'base', 1.6));
  for (let cm = 5; cm <= finoX; cm += 5) {
    prims.push(segmento(P(X(cm), o.y - 4), P(X(cm), o.y + 4), 'base', 1.2));
    prims.push(scritta(X(cm), o.y + 14, String(cm), { corpo: 11, peso: 'normale' }));
  }
  for (let n = 10; n <= finoY; n += 10) {
    prims.push(segmento(P(o.x - 4, Y(n)), P(o.x + 4, Y(n)), 'base', 1.2));
    prims.push(scritta(o.x - 9, Y(n), String(n), { corpo: 11, peso: 'normale', ancora: 'fine' }));
  }
  prims.push(scritta(o.x - 9, o.y + 10, '0', { corpo: 11, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(X(finoX) + 32, o.y, 'Δl (cm)', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(o.x + 8, Y(finoY) - 18, 'F (N)', { corpo: 11, ancora: 'inizio' }));
  prims.push(segmento(P(o.x, o.y), P(X(finoX), Y(F(finoX))), 'blu', 2.2));
  prims.push(scritta(X(finoX) - 30, Y(F(finoX)) - 4, '', { chiave: 'fis.p5.kMolla', corpo: 11, tinta: 'blu', ancora: 'fine' }));
  prims.push(...legendaQuadrati(legenda, [['pienoVerde', 'verde', 'fis.p5.elaVerde']], 20, 0, 11));
  prims.push(...legendaQuadrati(legenda + 18, [['pienoOcra', 'ocra', 'fis.p5.elaGialla']], 20, 0, 11));
  prims.push(scritta(20, legenda + 38, '', { chiave: 'fis.p5.elaTotale', corpo: 11, ancora: 'inizio' }));
  registra('fis-p5-elastica', fig(400, legenda + 50, prims, 'fis.p5.elasticaDid'));
}

// Lezione 7: l'energia meccanica. Una palla di 1 kg cade da 20 m (g = 10 N/kg, senza aria): a 20, 15, 10, 5 e 0 m
// l'energia potenziale (blu) cala, quella cinetica (rosso) cresce, e la somma resta 200 J. Le barre sono in scala,
// 0,8 punti per joule; sotto ogni barra l'altezza e la velocità v = √(2 · g · (20 − h)).
export const MECCANICA = { base: 226, centri: [80, 150, 220, 290, 360], largo: 40 };
export const velocitaCaduta = (h: number): number => Math.sqrt(2 * DATI_P5B.meccanica.g * (DATI_P5B.meccanica.h0 - h));
{
  const { massa, g, h0, altezze, pxJ } = DATI_P5B.meccanica;
  const { base, centri, largo } = MECCANICA;
  const prims: Prim[] = [];
  const totale = massa * g * h0;
  prims.push(...legendaQuadrati(16, [['pieno', 'blu', 'fis.p5.legEp'], ['pienoRosso', 'rosso', 'fis.p5.legEc']], 20, 190));
  prims.push(segmento(P(40, d1(base - totale * pxJ)), P(395, d1(base - totale * pxJ)), 'tenue', 1.2, true));
  prims.push(scritta(200, d1(base - totale * pxJ) - 14, '', { chiave: 'fis.p5.emTotale', corpo: 11 }));
  prims.push(segmento(P(40, base), P(395, base), 'base', 2));
  altezze.forEach((h, i) => {
    const ep = massa * g * h;
    prims.push(...pila(centri[i], base, largo, [{ joule: ep, riempi: 'pieno', bordo: 'blu' }, { joule: totale - ep, riempi: 'pienoRosso', bordo: 'rosso' }], pxJ));
    prims.push(scritta(centri[i], base + 14, `h = ${h} m`, { corpo: 10 }));
    const v = velocitaCaduta(h);
    const intera = Math.abs(v - Math.round(v)) < 1e-9;
    prims.push(scritta(centri[i], base + 28, intera ? `v = ${Math.round(v)} m/s` : '', { chiave: intera ? undefined : `fis.p5.v${Math.round(v * 10)}`, corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-meccanica', fig(400, base + 40, prims, 'fis.p5.meccanicaDid'));
}

// Lezione 8: la conservazione dell'energia. Una bambina di 30 kg in cima a uno scivolo alto 2,5 m ha 750 J di energia
// potenziale. In fondo, senza attrito, sono 750 J di energia cinetica; con l'attrito 540 J cinetici (v = 6 m/s) e 210 J
// termici. Il totale è sempre 750 J. In scala, 0,2 punti per joule.
export const SCIVOLO = { base: 214, centri: [80, 200, 320], largo: 56 };
{
  const { massa, g, h, termica, pxJ } = DATI_P5B.scivolo;
  const { base, centri, largo } = SCIVOLO;
  const totale = massa * g * h;
  const prims: Prim[] = [];
  prims.push(...legendaQuadrati(16, [['pieno', 'blu', 'fis.p5.legEp'], ['pienoRosso', 'rosso', 'fis.p5.legEc'], ['pienoOcra', 'ocra', 'fis.p5.legTermica']], 8, 132));
  const colonne: { joule: number; riempi: Tinta; bordo: Tinta }[][] = [
    [{ joule: totale, riempi: 'pieno', bordo: 'blu' }],
    [{ joule: totale, riempi: 'pienoRosso', bordo: 'rosso' }],
    [{ joule: totale - termica, riempi: 'pienoRosso', bordo: 'rosso' }, { joule: termica, riempi: 'pienoOcra', bordo: 'ocra' }],
  ];
  const yTot = d1(base - totale * pxJ);
  prims.push(segmento(P(20, yTot), P(395, yTot), 'tenue', 1.2, true));
  prims.push(scritta(200, yTot - 14, '', { chiave: 'fis.p5.totaleScivolo', corpo: 11 }));
  prims.push(segmento(P(20, base), P(395, base), 'base', 2));
  colonne.forEach((pezzi, i) => {
    prims.push(...pila(centri[i], base, largo, pezzi, pxJ));
    let y = base;
    for (const p of pezzi) {
      const hh = p.joule * pxJ;
      prims.push(scritta(centri[i] + largo / 2 + 5, d1(y - hh / 2), `${p.joule} J`, { corpo: 10, ancora: 'inizio' }));
      y -= hh;
    }
  });
  const sotto: [string, string][] = [['fis.p5.inCima', 'fis.p5.scivoloAlto'], ['fis.p5.inFondo', 'fis.p5.senzaAttrito'], ['fis.p5.inFondo', 'fis.p5.conAttrito']];
  sotto.forEach(([k1, k2], i) => {
    prims.push(scritta(centri[i], base + 14, '', { chiave: k1, corpo: 10 }));
    prims.push(scritta(centri[i], base + 27, '', { chiave: k2, corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-scivolo', fig(400, base + 38, prims, 'fis.p5.scivoloDid'));
}

// Lezione 9: le trasformazioni dell'energia in una centrale idroelettrica, dall'acqua in alto alla luce di una lampadina.
// Ogni riquadro dice dove sta l'energia e in che forma; le frecce verso destra sono la parte che diventa calore a ogni
// passaggio (OpenStax 7.6: non tutta l'energia va nelle forme volute; 7.7: una lampadina da 60 W dà 5 W di luce).
export const CATENA = { x: 20, largo: 280, alto: 44, cime: [12, 90, 168, 246], perdite: [1, 2, 3] };
{
  const { x, largo, alto, cime, perdite } = CATENA;
  const colori: Tinta[] = ['blu', 'rosso', 'viola', 'ocra'];
  const prims: Prim[] = [];
  cime.forEach((y, i) => {
    prims.push(rettangolo(x, y, largo, alto, undefined, colori[i], 2));
    prims.push(scritta(x + largo / 2, y + 15, '', { chiave: `fis.p5.tr${i + 1}a`, corpo: 11 }));
    prims.push(scritta(x + largo / 2, y + 31, '', { chiave: `fis.p5.tr${i + 1}b`, corpo: 11, tinta: colori[i], peso: 'normale' }));
    if (i < cime.length - 1) prims.push(freccia(P(x + largo / 2, y + alto + 2), P(x + largo / 2, cime[i + 1] - 3), 'base', 2));
  });
  for (const i of perdite) {
    const y = cime[i] + alto / 2;
    prims.push(freccia(P(x + largo + 2, y), P(x + largo + 32, y), 'tenue', 1.6));
    prims.push(scritta(x + largo + 38, y, '', { chiave: 'fis.p5.calore', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  }
  registra('fis-p5-trasformazioni', fig(400, cime[cime.length - 1] + alto + 12, prims, 'fis.p5.trasformazioniDid'));
}

// Lezione 10: la potenza. Anna e Ben, 60 kg ciascuno, salgono le stesse scale alte 3 m: Anna in 3 s, Ben in 6 s. Il lavoro
// è lo stesso, m · g · h = 1800 J (barre verdi, 0,1 punti per joule); la potenza P = L : t è 600 W per Anna e 300 W per Ben
// (barre rosse, 0,3 punti per watt). La scala è disegnata a 40 punti per metro.
export const SCALE = { x0: 20, base: 150, gradini: 6, pedata: 18, pxMetro: 40, barre: { x: 128, righe: [192, 210, 246, 264], alto: 12 } };
{
  const { massa, g, h, tempi, pxJ, pxW } = DATI_P5B.potenza;
  const { x0, base, gradini, pedata, pxMetro, barre } = SCALE;
  const prims: Prim[] = [];
  const alzata = (h * pxMetro) / gradini;
  const punti: Punto[] = [P(x0 - 10, base)];
  for (let i = 0; i < gradini; i++) {
    punti.push(P(x0 + i * pedata, d1(base - i * alzata)), P(x0 + i * pedata, d1(base - (i + 1) * alzata)));
  }
  punti.push(P(x0 + gradini * pedata + 40, base - h * pxMetro));
  prims.push({ t: 'poly', punti, bordo: 'base', spessore: 2, chiusa: false });
  const xq = x0 + gradini * pedata + 54;
  prims.push(segmento(P(xq, base - h * pxMetro), P(xq, base), 'base', 1.2));
  prims.push(segmento(P(xq - 5, base - h * pxMetro), P(xq + 5, base - h * pxMetro), 'base', 1.2));
  prims.push(segmento(P(xq - 5, base), P(xq + 5, base), 'base', 1.2));
  prims.push(scritta(xq + 8, base - (h * pxMetro) / 2, `h = ${h} m`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(240, 40, '', { chiave: 'fis.p5.scaleDati', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(240, 60, '', { chiave: 'fis.p5.scaleAnna', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(240, 78, '', { chiave: 'fis.p5.scaleBen', corpo: 11, ancora: 'inizio' }));
  const lavoro = massa * g * h;
  tempi.forEach((t, i) => {
    const [yL, yP] = [barre.righe[2 * i], barre.righe[2 * i + 1]];
    const potenza = lavoro / t;
    prims.push(scritta(20, (yL + yP) / 2, '', { chiave: i === 0 ? 'fis.p5.anna' : 'fis.p5.ben', corpo: 11, ancora: 'inizio' }));
    prims.push(scritta(barre.x - 6, yL, '', { chiave: 'fis.p5.lavoroBreve', corpo: 10, peso: 'normale', ancora: 'fine' }));
    prims.push(scritta(barre.x - 6, yP, '', { chiave: 'fis.p5.potenzaBreve', corpo: 10, peso: 'normale', ancora: 'fine' }));
    prims.push(rettangolo(barre.x, yL - barre.alto / 2, d1(lavoro * pxJ), barre.alto, 'pienoVerde', 'verde', 1.2));
    prims.push(rettangolo(barre.x, yP - barre.alto / 2, d1(potenza * pxW), barre.alto, 'pienoRosso', 'rosso', 1.2));
    prims.push(scritta(barre.x + d1(lavoro * pxJ) + 6, yL, `${lavoro} J`, { corpo: 10, ancora: 'inizio' }));
    prims.push(scritta(barre.x + d1(potenza * pxW) + 6, yP, `${potenza} W`, { corpo: 10, ancora: 'inizio' }));
  });
  registra('fis-p5-potenza', fig(400, 280, prims, 'fis.p5.potenzaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 11–15 (posizioni 511–515)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 7.6 (rendimento = energia utile : energia ricevuta, tabella 7.2: in bici circa
// 20 %), 7.7 (una centrale a carbone dà 1000 MW elettrici consumando circa 2500 MW di energia chimica, 1500 MW vanno
// nell'ambiente come calore), 9.5 (le macchine semplici: leva, ruota con asse, carrucola, piano inclinato; MA = Fo : Fi)
// e OpenStax, Physics (scuola superiore), 9.3 (le sei macchine semplici; con una leva ideale lavoro in entrata = lavoro in
// uscita; una carrucola con n funi: per alzare il carico di 1 m si tirano n m di fune; rendimento = lavoro in uscita :
// lavoro in entrata). La leva di 10 e 40 cm, le carrucole con 400 N e la rampa di 5 m con 500 N sono conti nostri.
export const DATI_P5C = {
  flusso: [
    { chiave: 'fis.p5.flCentrale', entrata: 2500, utile: 1000, unita: 'MW', px: 0.02, sotto: 'fis.p5.flChimica', usa: 'fis.p5.tr3b' },
    { chiave: 'fis.p5.flCiclista', entrata: 100, utile: 20, unita: 'J', px: 0.5, sotto: 'fis.p5.flCibo', usa: 'fis.p5.flLavoro' },
  ],
  leva: { braccioCarico: 10, braccioForza: 40, carico: 40, forza: 10, sale: 2, pxCm: 6 },
  carrucole: { peso: 400, tratti: [1, 2, 4] },
  rampa: { peso: 500, h: 1, l: 5, spinta: 125, pxMetro: 60 },
};

// Lezione 11: il rendimento. Due diagrammi di flusso: un nastro arancione largo quanto l'energia che entra si divide in un
// nastro verde (la parte utile, con la punta) e in un nastro rosso che piega in basso (il calore). Le larghezze sono in
// scala in ogni diagramma, e verde + rosso = arancione.
export const FLUSSO = { cime: [10, 130], x0: 16, xDivide: 124, xPiega: 172, xFine: 258, punta: 20, scarto: 18 };
{
  const { cime, x0, xDivide, xPiega, xFine, punta, scarto } = FLUSSO;
  const prims: Prim[] = [];
  DATI_P5C.flusso.forEach((v, i) => {
    const cima = cime[i];
    const top = cima + 18;
    const H = d1(v.entrata * v.px);
    const Hu = d1(v.utile * v.px);
    const Hc = d1(H - Hu);
    prims.push(scritta(200, cima + 2, '', { chiave: v.chiave, corpo: 11 }));
    prims.push(rettangolo(x0, top, xDivide - x0, H, 'pienoOcra', 'ocra', 1.6));
    prims.push(scritta((x0 + xDivide) / 2, top + H / 2, `${v.entrata} ${v.unita}`, { corpo: 11 }));
    prims.push(scritta((x0 + xDivide) / 2, top + H + 12, '', { chiave: v.sotto, corpo: 10, peso: 'normale' }));
    const yu = d1(top + Hu);
    prims.push({ t: 'poly', punti: [P(xDivide, top), P(xFine, top), P(xFine + punta, d1(top + Hu / 2)), P(xFine, yu), P(xDivide, yu)], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6, chiusa: true });
    const yc = d1(yu + scarto);
    prims.push({
      t: 'poly',
      punti: [P(xDivide, yu), P(xPiega, yc), P(xFine, yc), P(xFine + punta, d1(yc + Hc / 2)), P(xFine, d1(yc + Hc)), P(xPiega, d1(yc + Hc)), P(xDivide, d1(yu + Hc))],
      riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6, chiusa: true,
    });
    const xs = xFine + punta + 6;
    const mu = top + Hu / 2;
    prims.push(scritta(xs, mu - 6.5, `${v.utile} ${v.unita}`, { corpo: 10, ancora: 'inizio' }));
    prims.push(scritta(xs, mu + 6.5, '', { chiave: v.usa, corpo: 9, peso: 'normale', ancora: 'inizio' }));
    const mc = yc + Hc / 2;
    prims.push(scritta(xs, mc - 6.5, `${v.entrata - v.utile} ${v.unita}`, { corpo: 10, ancora: 'inizio' }));
    prims.push(scritta(xs, mc + 6.5, '', { chiave: 'fis.p5.calore', corpo: 9, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p5-flusso', fig(400, 236, prims, 'fis.p5.flussoDid'));
}

// Lezione 12: le sei macchine semplici, ognuna nel suo riquadro con la forza che applichi tu in rosso: leva, verricello
// (ruota con asse), carrucola, piano inclinato, cuneo e vite (OpenStax, Physics 9.3).
export const MACCHINE = { centri: [67, 200, 333], cime: [6, 108], scritta: 86 };
{
  const { centri, cime, scritta: ys } = MACCHINE;
  const prims: Prim[] = [];
  for (const x of [133, 267]) prims.push(segmento(P(x, 6), P(x, 202), 'tenue', 1.2, true));
  prims.push(segmento(P(10, 103), P(390, 103), 'tenue', 1.2, true));
  const nomi = ['fis.p5.macLeva', 'fis.p5.macVerricello', 'fis.p5.macCarrucola', 'fis.p5.macPiano', 'fis.p5.macCuneo', 'fis.p5.macVite'];
  nomi.forEach((k, i) => prims.push(scritta(centri[i % 3], cime[Math.floor(i / 3)] + ys, '', { chiave: k, corpo: 10 })));
  // Leva: barra inclinata su un fulcro, il carico a sinistra, la forza a destra.
  {
    const a = P(22, 63);
    const b = P(120, 51);
    const yA = (x: number) => a.y + ((x - a.x) * (b.y - a.y)) / (b.x - a.x);
    prims.push({ t: 'poly', punti: [P(52, d1(yA(52) + 1.5)), P(44, 76), P(60, 76)], riempi: 'pieno', bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push(segmento(a, b, 'base', 3));
    prims.push({ t: 'poly', punti: [P(22, d1(yA(22) - 1.5)), P(36, d1(yA(36) - 1.5)), P(36, d1(yA(36) - 15)), P(22, d1(yA(22) - 15))], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
    prims.push(freccia(P(118, 18), P(118, 44), 'rosso'));
  }
  // Verricello: una ruota grande e un asse piccolo; la fune scende dall'asse al carico.
  {
    const c = P(200, 38);
    prims.push({ t: 'cerchio', c, r: 24, bordo: 'base', spessore: 2 });
    prims.push({ t: 'cerchio', c, r: 7, riempi: 'pieno', bordo: 'base', spessore: 1.6 });
    prims.push(segmento(P(207, 38), P(207, 62), 'base', 1.4));
    prims.push(rettangolo(201, 62, 12, 12, 'pienoOcra', 'ocra', 1.4));
    prims.push(freccia(P(168, 22), P(168, 54), 'rosso'));
  }
  // Carrucola: il soffitto, la ruota, il carico da una parte e la forza dall'altra.
  {
    prims.push(segmento(P(303, 10), P(363, 10), 'base', 3));
    prims.push(segmento(P(333, 10), P(333, 22), 'base', 1.4));
    prims.push({ t: 'cerchio', c: P(333, 34), r: 12, riempi: 'pieno', bordo: 'base', spessore: 1.6 });
    prims.push(segmento(P(321, 34), P(321, 62), 'base', 1.4));
    prims.push(rettangolo(314, 62, 14, 14, 'pienoOcra', 'ocra', 1.4));
    prims.push(segmento(P(345, 34), P(345, 48), 'base', 1.4));
    prims.push(freccia(P(345, 48), P(345, 76), 'rosso'));
  }
  // Piano inclinato: la cassa sale lungo la rampa, spinta parallela alla rampa.
  {
    const A = P(20, 180);
    const C = P(118, 145);
    prims.push({ t: 'poly', punti: [A, P(118, 180), C], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true });
    const lung = Math.hypot(C.x - A.x, C.y - A.y);
    const u = P((C.x - A.x) / lung, (C.y - A.y) / lung);
    const n = P(u.y, -u.x);
    const M = P(A.x + u.x * 38, A.y + u.y * 38);
    const q = (s: number, t: number) => P(d1(M.x + u.x * s + n.x * t), d1(M.y + u.y * s + n.y * t));
    prims.push({ t: 'poly', punti: [q(-8, 0), q(8, 0), q(8, 12), q(-8, 12)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
    prims.push(freccia(q(11, 6), q(36, 6), 'rosso'));
  }
  // Cuneo: entra fra due pezzi di legno e li allarga.
  {
    prims.push({ t: 'poly', punti: [P(158, 150), P(193, 150), P(198, 176), P(158, 176)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
    prims.push({ t: 'poly', punti: [P(207, 150), P(242, 150), P(242, 176), P(202, 176)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true });
    prims.push({ t: 'poly', punti: [P(190, 134), P(210, 134), P(200, 170)], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true });
    prims.push(freccia(P(200, 110), P(200, 131), 'rosso'));
  }
  // Vite: la testa, il gambo con il filetto e la punta; le frecce dicono che la fai girare.
  {
    prims.push(rettangolo(319, 132, 28, 8, 'pieno', 'base', 1.6));
    prims.push(rettangolo(327, 140, 12, 32, 'pieno', 'base', 1.4));
    for (let y = 146; y <= 170; y += 6) prims.push(segmento(P(323, y), P(343, y - 4), 'base', 1.2));
    prims.push({ t: 'poly', punti: [P(327, 172), P(339, 172), P(333, 182)], riempi: 'pieno', bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push(freccia(P(305, 120), P(305, 142), 'rosso'));
    prims.push(freccia(P(361, 142), P(361, 120), 'rosso'));
  }
  registra('fis-p5-macchine', fig(400, 208, prims, 'fis.p5.macchineDid'));
}

// Lezione 13: la leva come macchina. Bracci di 10 e 40 cm (6 punti per cm): 10 N alzano 40 N. Quando la leva gira
// (tratteggio), il carico sale di 2 cm e la mano scende di 8 cm: 40 N · 2 cm = 10 N · 8 cm, lo stesso lavoro, 0,8 J.
export const LEVA = { perno: { x: 120, y: 74 }, carico: { largo: 32, alto: 26, gancio: 12 }, righe: [150, 168] };
{
  const { braccioCarico, braccioForza, carico, forza, sale, pxCm } = DATI_P5C.leva;
  const { perno, carico: box, righe } = LEVA;
  const xs = perno.x - braccioCarico * pxCm;
  const xd = perno.x + braccioForza * pxCm;
  const su = sale * pxCm;
  const scende = (sale * braccioForza) / braccioCarico;
  const giu = scende * pxCm;
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(perno.x, perno.y + 2), P(perno.x - 14, perno.y + 22), P(perno.x + 14, perno.y + 22)], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true });
  prims.push(segmento(P(xs, perno.y - su), P(xd, perno.y + giu), 'tenue', 1.6, true));
  prims.push(segmento(P(xs, perno.y), P(xd, perno.y), 'base', 4));
  prims.push(segmento(P(xs, perno.y + 2), P(xs, perno.y + box.gancio), 'base', 1.6));
  prims.push(rettangolo(xs - box.largo / 2, perno.y + box.gancio, box.largo, box.alto, 'pienoOcra', 'ocra', 1.6));
  prims.push(scritta(xs, perno.y + box.gancio + box.alto / 2, `${carico} N`, { corpo: 11 }));
  prims.push(freccia(P(xd, perno.y - 54), P(xd, perno.y - 4), 'rosso'));
  prims.push(scritta(xd + 6, perno.y - 50, `${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(freccia(P(xs - 22, perno.y), P(xs - 22, perno.y - su), 'verde', 2));
  prims.push(scritta(xs - 28, perno.y - su / 2, `${sale} cm`, { corpo: 10, tinta: 'verde', ancora: 'fine' }));
  prims.push(freccia(P(xd + 16, perno.y), P(xd + 16, perno.y + giu), 'verde', 2));
  prims.push(scritta(xd + 10, perno.y + giu / 2, `${scende} cm`, { corpo: 10, tinta: 'verde', ancora: 'fine' }));
  prims.push(scritta(93, perno.y + 11, `${braccioCarico} cm`, { corpo: 10, peso: 'normale' }));
  prims.push(scritta((perno.x + xd) / 2, perno.y - 10, `${braccioForza} cm`, { corpo: 10, peso: 'normale' }));
  prims.push(scritta(perno.x, perno.y + 33, '', { chiave: 'fis.p5.levaFulcro', corpo: 10, peso: 'normale' }));
  prims.push(scritta(200, righe[0], `${carico} N · ${sale} cm = ${forza} N · ${scende} cm`, { corpo: 11 }));
  prims.push(scritta(200, righe[1], '', { chiave: 'fis.p5.levaLavoro', corpo: 10, peso: 'normale' }));
  registra('fis-p5-leva', fig(400, righe[1] + 12, prims, 'fis.p5.levaDid'));
}

// Lezione 14: tre carrucole con lo stesso carico di 400 N. Fissa: 1 fune lo tiene, tiri 400 N. Mobile: 2 funi, 200 N.
// Paranco a 4 funi: 100 N. Per alzare il carico di 1 m tiri 1, 2 e 4 m di fune: forza · fune tirata = 400 J ogni volta.
export const CARRUCOLE = { soffitto: 14, centri: [67, 200, 333], attacchi: [120, 108, 100], r: 14, cassa: { largo: 40, alto: 26 } };
{
  const { peso, tratti } = DATI_P5C.carrucole;
  const { soffitto, centri, attacchi, r, cassa } = CARRUCOLE;
  const prims: Prim[] = [];
  const corda = (x: number, y0: number, y1: number) => prims.push(segmento(P(x, y0), P(x, y1), 'base', 1.6));
  const ruota = (c: Punto) => prims.push({ t: 'cerchio', c, r, riempi: 'pieno', bordo: 'base', spessore: 1.8 });
  const libero = (x: number, y0: number) => {
    corda(x, y0, 96);
    prims.push(freccia(P(x, 96), P(x, 126), 'rosso'));
  };
  const scatola = (x: number, y: number) => {
    prims.push(rettangolo(x - cassa.largo / 2, y, cassa.largo, cassa.alto, 'pienoOcra', 'ocra', 1.6));
    prims.push(scritta(x, y + cassa.alto / 2, `${peso} N`, { corpo: 11 }));
  };
  for (const x of [133, 267]) prims.push(segmento(P(x, 6), P(x, 210), 'tenue', 1.2, true));
  for (const c of centri) prims.push(segmento(P(c - 52, soffitto), P(c + 52, soffitto), 'base', 3));
  const yf = soffitto + 20;
  // 1 – carrucola fissa
  {
    const c = centri[0];
    corda(c, soffitto, yf - r);
    ruota(P(c, yf));
    corda(c - r, yf, attacchi[0]);
    libero(c + r, yf);
    scatola(c - r, attacchi[0]);
  }
  // 2 – carrucola mobile: la fune parte dal soffitto, gira sotto la ruota mobile e sale alla ruota fissa.
  {
    const cm = centri[1] - r;
    const cf = cm + 2 * r;
    corda(cm - r, soffitto, attacchi[1]);
    ruota(P(cm, attacchi[1]));
    corda(cm + r, yf, attacchi[1]);
    corda(cf, soffitto, yf - r);
    ruota(P(cf, yf));
    libero(cf + r, yf);
    corda(cm, attacchi[1] + r, attacchi[1] + r + 6);
    scatola(cm, attacchi[1] + r + 6);
  }
  // 3 – paranco: un blocco fisso in alto, uno mobile in basso, 4 funi fra i due.
  {
    const c = centri[2];
    const sopra = 52;
    corda(c, soffitto, 30);
    prims.push(rettangolo(c - 24, 30, 48, sopra - 30, 'pieno', 'base', 1.8));
    prims.push(rettangolo(c - 24, attacchi[2], 48, 22, 'pieno', 'base', 1.8));
    for (const dx of [-18, -6, 6, 18]) corda(c + dx, sopra, attacchi[2]);
    prims.push(segmento(P(c + 24, 41), P(c + 29, 41), 'base', 1.6));
    libero(c + 29, 41);
    corda(c, attacchi[2] + 22, attacchi[2] + 28);
    scatola(c, attacchi[2] + 28);
  }
  const nomi = ['fis.p5.carrFissa', 'fis.p5.carrMobile', 'fis.p5.carrParanco'];
  tratti.forEach((n, i) => {
    prims.push(scritta(centri[i], 172, '', { chiave: nomi[i], corpo: 10 }));
    prims.push(scritta(centri[i], 188, `F = ${peso / n} N`, { corpo: 11, tinta: 'rosso' }));
    prims.push(scritta(centri[i], 204, '', { chiave: `fis.p5.tira${n}`, corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-carrucole', fig(400, 216, prims, 'fis.p5.carrucoleDid'));
}

// Lezione 15: il piano inclinato come macchina. Una rampa lunga 5 m e alta 1 m (60 punti per metro); una cassa di 500 N.
// Senza attrito basta F = P · h : l = 100 N; con l'attrito servono 125 N. Lavoro utile 500 N · 1 m = 500 J, lavoro
// fatto 125 N · 5 m = 625 J, rendimento 500 : 625 = 80 %.
export const RAMPA = { A: { x: 40, y: 210 }, testo: { x: 16, righe: [20, 38, 56, 74, 92] }, cassa: { largo: 34, alto: 24, t: 0.5 } };
{
  const { peso, h, l, spinta, pxMetro } = DATI_P5C.rampa;
  const { A, testo, cassa } = RAMPA;
  const prims: Prim[] = [];
  const base = Math.sqrt(l * l - h * h) * pxMetro;
  const B = P(d1(A.x + base), A.y);
  const C = P(B.x, A.y - h * pxMetro);
  prims.push({ t: 'poly', punti: [P(A.x, A.y), B, C], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
  const lung = Math.hypot(C.x - A.x, C.y - A.y);
  const u = P((C.x - A.x) / lung, (C.y - A.y) / lung);
  const n = P(u.y, -u.x);
  const M = P(A.x + u.x * lung * cassa.t, A.y + u.y * lung * cassa.t);
  const q = (s: number, t: number) => P(d1(M.x + u.x * s + n.x * t), d1(M.y + u.y * s + n.y * t));
  const mezza = cassa.largo / 2;
  prims.push({ t: 'poly', punti: [q(-mezza, 0), q(mezza, 0), q(mezza, cassa.alto), q(-mezza, cassa.alto)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  prims.push(scritta(q(0, cassa.alto).x, q(0, cassa.alto).y - 12, `${peso} N`, { corpo: 11 }));
  const da = q(mezza + 2, cassa.alto / 2);
  const a = q(mezza + 2 + spinta * 0.32, cassa.alto / 2);
  prims.push(freccia(da, a, 'rosso'));
  prims.push(scritta(a.x + 2, a.y - 16, `F = ${spinta} N`, { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(B.x + 8, (B.y + C.y) / 2, `h = ${h} m`, { corpo: 11, ancora: 'inizio' }));
  const ml = q(lung * 0.25, -16);
  prims.push(scritta(ml.x, ml.y, `l = ${l} m`, { corpo: 11 }));
  const chiavi = ['fis.p5.rampaIdeale', 'fis.p5.rampaReale', 'fis.p5.rampaUtile', 'fis.p5.rampaFatto', 'fis.p5.rampaRend'];
  chiavi.forEach((k, i) => prims.push(scritta(testo.x, testo.righe[i], '', { chiave: k, corpo: 11, peso: i === 4 ? 'forte' : 'normale', ancora: 'inizio' })));
  registra('fis-p5-rampa', fig(400, 226, prims, 'fis.p5.rampaDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 5 (posizione 590): la mappa dei sei blocchi, come quelle delle parti 1–4 (riquadri larghi 176;
// ogni nome di blocco ha al massimo 24 caratteri in ogni lingua).
// ---------------------------------------------------------------------------

export const MAPPA_P5 = {
  blocchi: [
    { chiave: 'fis.p5.bLavoro', lezioni: 'fis.p5.lezLavoro', numeri: [1, 2], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p5.bForme', lezioni: 'fis.p5.lezForme', numeri: [3, 4, 5, 6], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p5.bConservazione', lezioni: 'fis.p5.lezConservazione', numeri: [7, 8, 9], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p5.bPotenza', lezioni: 'fis.p5.lezPotenza', numeri: [10, 11], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p5.bMacchine', lezioni: 'fis.p5.lezMacchine', numeri: [12, 13], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p5.bCarrucole', lezioni: 'fis.p5.lezCarrucole', numeri: [14, 15], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P5;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p5.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p5-mappa', fig(400, 340, prims, 'fis.p5.mappaDid'));
}
