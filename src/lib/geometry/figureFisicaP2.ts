// Le figure del corso completo di fisica, parte 2 « La materia e le sue proprietà »
// (fis-p2-* nelle lezioni, es-fis-p2-* negli esercizi).
//
// Stesse regole della parte 1:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p2.*); numeri interi e simboli restano testo,
//    i numeri con la virgola stanno nelle chiavi, scritti come li scrive ogni lingua;
//  · le misure disegnate sono vere: il livello dell'acqua sta sulla sua tacca, la molla si
//    allunga in proporzione al peso, le barre delle densità sono in scala;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P2, così i test li rileggono.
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
const rettangolo = (x: number, y: number, w: number, h: number, riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6): Prim =>
  ({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore, chiusa: true });

// I dati delle figure, riletti dai test.
export const DATI_P2 = {
  // OpenStax, Chemistry 2e, 1.2: un filo di ragnatela è largo circa 0,0001 cm, un atomo di carbonio
  // circa 0,000 000 015 cm, e ci vogliono circa 7000 atomi di carbonio per attraversare il filo.
  filo: { spessoreCm: 0.0001, atomoCm: 0.000000015, atomi: 7000 },
  // La mela sulla bilancia a due piatti: in equilibrio con 100 g + 50 g + 20 g + 5 g.
  bilancia: { pesi: [100, 50, 20, 5] },
  // Il sasso nel cilindro graduato: da 60 mL a 75 mL, quindi 15 cm³ (ACS, metodo dello spostamento d'acqua).
  immersione: { max: 100, passo: 5, ogni: 20, prima: 60, dopo: 75 },
  // L'esercizio: da 46 mL a 58 mL, una tacca ogni 2 mL.
  immersioneEs: { max: 80, passo: 2, ogni: 10, prima: 46, dopo: 58 },
  // OpenStax, College Physics 2e, tabella 11.1, in g/cm³ (acqua a 4 °C, ghiaccio a 0 °C).
  densita: [
    { nome: 'fis.p2.sughero', valore: 'fis.p2.vSughero', rho: 0.24 },
    { nome: 'fis.p2.ghiaccio', valore: 'fis.p2.vGhiaccio', rho: 0.917 },
    { nome: 'fis.p2.acqua', valore: 'fis.p2.vAcqua', rho: 1 },
    { nome: 'fis.p2.alluminio', valore: 'fis.p2.vAlluminio', rho: 2.7 },
    { nome: 'fis.p2.ferro', valore: 'fis.p2.vFerro', rho: 7.8 },
    { nome: 'fis.p2.oro', valore: 'fis.p2.vOro', rho: 19.32 },
  ],
  pxDensita: 11,
  // Gravità alla superficie: Terra circa 9,81 N/kg (valore normale 9,806 65, CGPM 1901; NASA dà 9,80),
  // Luna 1,62 N/kg (NASA, Moon Fact Sheet). La molla si allunga di pxNewton punti per newton.
  gravita: { terra: 9.81, luna: 1.62, massa: 1, pxNewton: 10, riposo: 30 },
};

// Lezione 1 della parte 2: quanto è piccolo un atomo. Un filo di ragnatela, e la lente che ne
// ingrandisce un pezzetto: dentro, gli atomi di carbonio in file ordinate.
export const LENTE = { c: P(290, 128), r: 92, passo: 17, raggioAtomo: 7, pezzo: { x: 128, y: 114, lato: 16 } };
{
  const { c, r, passo, raggioAtomo, pezzo } = LENTE;
  const prims: Prim[] = [];
  // Il filo, sottile, e il pezzetto che la lente ingrandisce.
  prims.push(rettangolo(14, 119, 146, 6, 'pieno', 'tenue', 1));
  prims.push(rettangolo(pezzo.x, pezzo.y, pezzo.lato, pezzo.lato, undefined, 'rosso', 1.4));
  // Le due linee dell'ingrandimento, dagli spigoli del pezzetto al bordo della lente.
  const alto = P(c.x - r * Math.cos(Math.PI / 4), c.y - r * Math.sin(Math.PI / 4));
  const basso = P(c.x - r * Math.cos(Math.PI / 4), c.y + r * Math.sin(Math.PI / 4));
  prims.push(segmento(P(pezzo.x + pezzo.lato, pezzo.y), alto, 'tenue', 1.2, true));
  prims.push(segmento(P(pezzo.x + pezzo.lato, pezzo.y + pezzo.lato), basso, 'tenue', 1.2, true));
  // La lente e, dentro, gli atomi: solo quelli che ci stanno interi.
  prims.push({ t: 'cerchio', c, r, riempi: 'sfondo', bordo: 'rosso', spessore: 2 });
  for (let y = c.y - r; y <= c.y + r; y += passo) {
    for (let x = c.x - r; x <= c.x + r; x += passo) {
      if (Math.hypot(x - c.x, y - c.y) <= r - raggioAtomo - 3) prims.push({ t: 'cerchio', c: P(d1(x), d1(y)), r: raggioAtomo, riempi: 'pienoVerde', bordo: 'verde', spessore: 1 });
    }
  }
  prims.push(scritta(84, 98, '', { chiave: 'fis.p2.filo', corpo: 11 }));
  prims.push(scritta(84, 160, '', { chiave: 'fis.p2.filoLargo', corpo: 11, peso: 'normale' }));
  prims.push(scritta(84, 200, '', { chiave: 'fis.p2.atomiFila', corpo: 12, tinta: 'verde' }));
  prims.push(scritta(84, 218, '', { chiave: 'fis.p2.atomiFila2', corpo: 11, peso: 'normale', tinta: 'verde' }));
  prims.push(scritta(c.x, c.y + r + 18, '', { chiave: 'fis.p2.atomiCarbonio', corpo: 12, tinta: 'verde' }));
  registra('fis-p2-particelle', fig(400, 250, prims, 'fis.p2.particelleDid'));
}

// Lezione 2: la bilancia a due piatti in equilibrio. A sinistra la mela, a destra i pesi campione:
// la mela ha la stessa massa dei pesi, 175 g. I piatti stanno sopra il giogo, sorretti da due aste.
export const BILANCIA_P2 = { giogo: 150, piatti: 122, centri: [90, 310], pesi: [{ g: 100, w: 32, h: 30 }, { g: 50, w: 26, h: 24 }, { g: 20, w: 22, h: 18 }, { g: 5, w: 16, h: 12 }] };
{
  const { giogo, piatti, centri, pesi } = BILANCIA_P2;
  const prims: Prim[] = [];
  const fulcro = P(200, giogo);
  prims.push({ t: 'poly', punti: [fulcro, P(176, 204), P(224, 204)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  prims.push(segmento(P(centri[0], giogo), P(centri[1], giogo), 'base', 3));
  prims.push({ t: 'cerchio', c: fulcro, r: 4, riempi: 'base', bordo: 'base', spessore: 1 });
  for (const cx of centri) {
    prims.push(segmento(P(cx, piatti), P(cx, giogo), 'base', 2.4));
    prims.push(segmento(P(cx - 60, piatti), P(cx + 60, piatti), 'base', 3));
  }
  // L'indice dell'equilibrio: dritto in alto, sullo zero.
  prims.push(segmento(fulcro, P(200, 108), 'rosso', 2));
  prims.push(scritta(200, 98, '0', { corpo: 11, tinta: 'rosso' }));
  // La mela, appoggiata sul piatto di sinistra.
  const mela = P(centri[0], piatti - 24);
  prims.push({ t: 'cerchio', c: mela, r: 22, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.8 });
  prims.push(segmento(P(mela.x, mela.y - 22), P(mela.x + 3, mela.y - 32), 'ocra', 2));
  prims.push(scritta(mela.x, mela.y - 46, '', { chiave: 'fis.p2.mela', corpo: 12 }));
  // I pesi campione, uno accanto all'altro, con il loro valore sopra.
  let x = 252;
  for (const p of pesi) {
    prims.push(rettangolo(x, piatti - 1.5 - p.h, p.w, p.h, 'pienoOcra', 'ocra', 1.4));
    prims.push(scritta(x + p.w / 2, piatti - 1.5 - p.h - 10, p.g + ' g', { corpo: 10, peso: 'normale' }));
    x += p.w + 6;
  }
  const somma = pesi.reduce((s, p) => s + p.g, 0);
  prims.push(scritta(200, 22, '', { chiave: 'fis.p2.equilibrio', corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(200, 226, 'm = ' + pesi.map((p) => p.g + ' g').join(' + ') + ' = ' + somma + ' g', { corpo: 13, tinta: 'blu' }));
  registra('fis-p2-bilancia', fig(400, 240, prims, 'fis.p2.bilanciaDid'));
}

// Un cilindro graduato, con l'acqua fino a « livello » e, se serve, un sasso sul fondo.
// Restituisce anche dove sta il livello, per le scritte di chi lo usa.
function cilindro(x: number, y0: number, pxMl: number, max: number, passo: number, ogni: number, livello: number, sasso: boolean): Prim[] {
  const larghezza = 64;
  const prims: Prim[] = [];
  const cima = y0 - max * pxMl;
  const ya = d1(y0 - livello * pxMl);
  prims.push({ t: 'path', d: `M${x} ${d1(ya - 3)}Q${x + larghezza / 2} ${d1(ya + 3)} ${x + larghezza} ${d1(ya - 3)}V${y0}H${x}Z`, riempi: 'pieno', bordo: 'celeste', spessore: 1.4 });
  if (sasso) prims.push({ t: 'poly', punti: [P(x + 14, y0 - 2), P(x + 10, y0 - 18), P(x + 22, y0 - 30), P(x + 40, y0 - 32), P(x + 54, y0 - 20), P(x + 50, y0 - 2)], riempi: 'grigio', bordo: 'base', spessore: 1.4, chiusa: true });
  prims.push(segmento(P(x, cima - 10), P(x, y0), 'base', 2));
  prims.push(segmento(P(x + larghezza, cima - 10), P(x + larghezza, y0), 'base', 2));
  prims.push(segmento(P(x - 14, y0 + 2), P(x + larghezza + 14, y0 + 2), 'base', 3));
  let d = '';
  for (let ml = passo; ml <= max; ml += passo) {
    const yy = d1(y0 - ml * pxMl);
    d += `M${x} ${yy}H${d1(x + (ml % ogni === 0 ? 16 : ml % (passo * 5) === 0 ? 11 : 7))}`;
  }
  prims.push({ t: 'path', d, bordo: 'base', spessore: 1 });
  for (let ml = ogni; ml <= max; ml += ogni) prims.push(scritta(x - 10, y0 - ml * pxMl, String(ml), { corpo: 12, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(x + larghezza + 20, cima, 'mL', { corpo: 12, ancora: 'inizio' }));
  return prims;
}

// Lezione 3: il volume di un sasso con il cilindro graduato. Prima 60 mL, dopo 75 mL: il sasso ha
// spostato 15 mL d'acqua, quindi il suo volume è 15 cm³.
export const IMMERSIONE = { y0: 292, pxMl: 2.3, x: [74, 250] };
{
  const { max, passo, ogni, prima, dopo } = DATI_P2.immersione;
  const { y0, pxMl, x } = IMMERSIONE;
  const prims: Prim[] = [];
  prims.push(...cilindro(x[0], y0, pxMl, max, passo, ogni, prima, false));
  prims.push(...cilindro(x[1], y0, pxMl, max, passo, ogni, dopo, true));
  const yPrima = y0 - prima * pxMl;
  const yDopo = y0 - dopo * pxMl;
  // Il livello di prima, tratteggiato dentro il secondo cilindro, e la graffa della differenza.
  prims.push(segmento(P(x[1], yPrima), P(x[1] + 64, yPrima), 'rosso', 1.2, true));
  const xg = x[1] + 76;
  prims.push(segmento(P(xg, yDopo), P(xg, yPrima), 'rosso', 1.6));
  prims.push(segmento(P(xg - 4, yDopo), P(xg + 4, yDopo), 'rosso', 1.6));
  prims.push(segmento(P(xg - 4, yPrima), P(xg + 4, yPrima), 'rosso', 1.6));
  prims.push(scritta(xg + 8, (yDopo + yPrima) / 2, (dopo - prima) + ' mL', { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(x[0] + 32, 14, '', { chiave: 'fis.p2.prima', corpo: 13 }));
  prims.push(scritta(x[1] + 32, 14, '', { chiave: 'fis.p2.dopo', corpo: 13 }));
  prims.push(scritta(200, 318, 'V = ' + dopo + ' mL − ' + prima + ' mL = ' + (dopo - prima) + ' cm³', { corpo: 13, tinta: 'blu' }));
  registra('fis-p2-immersione', fig(400, 330, prims, 'fis.p2.immersioneDid'));
}

// Esercizio della lezione 3: lo stesso metodo, con una tacca ogni 2 mL e senza la risposta scritta.
export const IMMERSIONE_ES = { y0: 300, pxMl: 3.2, x: [74, 250] };
{
  const { max, passo, ogni, prima, dopo } = DATI_P2.immersioneEs;
  const { y0, pxMl, x } = IMMERSIONE_ES;
  const prims: Prim[] = [];
  prims.push(...cilindro(x[0], y0, pxMl, max, passo, ogni, prima, false));
  prims.push(...cilindro(x[1], y0, pxMl, max, passo, ogni, dopo, true));
  prims.push(scritta(x[0] + 32, 14, '', { chiave: 'fis.p2.prima', corpo: 13 }));
  prims.push(scritta(x[1] + 32, 14, '', { chiave: 'fis.p2.dopo', corpo: 13 }));
  registra('es-fis-p2-immersione', fig(400, 320, prims));
}

// Lezione 4: le densità di sei sostanze, in g/cm³, con barre in scala. Verdi quelle meno dense
// dell'acqua, rosse quelle più dense, blu l'acqua.
export const BARRE = { x0: 118, y0: 30, passoY: 32, alta: 18, asse: 214 };
{
  const { densita, pxDensita } = DATI_P2;
  const { x0, y0, passoY, alta, asse } = BARRE;
  const prims: Prim[] = [];
  densita.forEach((s, i) => {
    const y = y0 + i * passoY;
    const tinta: Tinta = s.rho < 1 ? 'verde' : s.rho > 1 ? 'rosso' : 'blu';
    const riempi: Tinta = s.rho < 1 ? 'pienoVerde' : s.rho > 1 ? 'pienoRosso' : 'pieno';
    prims.push(rettangolo(x0, y, d1(s.rho * pxDensita), alta, riempi, tinta, 1.4));
    prims.push(scritta(x0 - 10, y + alta / 2, '', { chiave: s.nome, corpo: 12, ancora: 'fine' }));
    prims.push(scritta(x0 + s.rho * pxDensita + 8, y + alta / 2, '', { chiave: s.valore, corpo: 11, peso: 'normale', tinta, ancora: 'inizio' }));
  });
  // L'asse con le tacche ogni 5 g/cm³.
  prims.push(segmento(P(x0, y0 - 8), P(x0, asse), 'base', 1.4));
  prims.push(segmento(P(x0, asse), P(x0 + 20 * pxDensita + 12, asse), 'base', 1.4));
  for (let v = 0; v <= 20; v += 5) {
    prims.push(segmento(P(x0 + v * pxDensita, asse), P(x0 + v * pxDensita, asse + 5), 'base', 1.2));
    prims.push(scritta(x0 + v * pxDensita, asse + 16, String(v), { corpo: 11, peso: 'normale' }));
  }
  prims.push(scritta(x0 + 20 * pxDensita + 20, asse + 16, 'g/cm³', { corpo: 11, ancora: 'inizio' }));
  // La legenda.
  prims.push(rettangolo(30, 250, 12, 12, 'pienoVerde', 'verde', 1.2));
  prims.push(scritta(48, 256, '', { chiave: 'fis.p2.menoDensa', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  prims.push(rettangolo(214, 250, 12, 12, 'pienoRosso', 'rosso', 1.2));
  prims.push(scritta(232, 256, '', { chiave: 'fis.p2.piuDensa', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  registra('fis-p2-densita', fig(400, 274, prims, 'fis.p2.densitaDid'));
}

// Lezione 5: la stessa massa di 1 kg appesa a un dinamometro, sulla Terra e sulla Luna. La massa
// non cambia; il peso sì, e la molla si allunga in proporzione: 9,81 N contro 1,62 N.
export const DINAMOMETRO = { centri: [100, 300], attacco: 46, scala: 32 };
function molla(x: number, da: number, a: number): Prim {
  // Una molla a zig-zag fra da e a, con 12 denti: un tratto dritto all'inizio e alla fine.
  const punti: Punto[] = [P(x, da), P(x, da + 4)];
  const n = 12;
  const passo = (a - da - 8) / n;
  for (let i = 0; i < n; i++) punti.push(P(d1(x + (i % 2 === 0 ? 9 : -9)), d1(da + 4 + passo * (i + 0.5))));
  punti.push(P(x, d1(a - 4)), P(x, d1(a)));
  return { t: 'poly', punti, bordo: 'base', spessore: 1.6, chiusa: false };
}
{
  const { terra, luna, massa, pxNewton, riposo } = DATI_P2.gravita;
  const { centri, attacco, scala } = DINAMOMETRO;
  const prims: Prim[] = [];
  prims.push(segmento(P(200, 10), P(200, 290), 'tenue', 1.2, true));
  [[terra, 'fis.p2.terra', 'fis.p2.pesoTerra'], [luna, 'fis.p2.luna', 'fis.p2.pesoLuna']].forEach(([g, nome, peso], i) => {
    const cx = centri[i];
    const peso_n = (g as number) * massa;
    prims.push(scritta(cx, 20, '', { chiave: nome as string, corpo: 14 }));
    prims.push(rettangolo(cx - 44, attacco - 8, 88, 8, 'pienoOcra', 'ocra', 1.4));
    const fine = attacco + riposo + peso_n * pxNewton;
    prims.push(molla(cx, attacco, fine));
    // La scala del dinamometro: 0 dove finisce la molla scarica, una tacca ogni newton.
    const x = cx + scala;
    prims.push(segmento(P(x, attacco + riposo), P(x, attacco + riposo + 10 * pxNewton), 'base', 1.2));
    let d = '';
    for (let n = 0; n <= 10; n++) d += `M${x} ${d1(attacco + riposo + n * pxNewton)}H${x + (n % 5 === 0 ? 9 : 5)}`;
    prims.push({ t: 'path', d, bordo: 'base', spessore: 1 });
    for (const n of [0, 5, 10]) prims.push(scritta(x + 14, attacco + riposo + n * pxNewton, String(n), { corpo: 11, peso: 'normale', ancora: 'inizio' }));
    prims.push(scritta(x + 14, attacco + riposo - 14, 'N', { corpo: 11, ancora: 'inizio' }));
    // L'indice rosso alla fine della molla, e il blocco da 1 kg appeso sotto.
    prims.push(segmento(P(cx, fine), P(x, fine), 'rosso', 1.6));
    prims.push(rettangolo(cx - 22, fine, 44, 30, 'pieno', 'blu', 1.6));
    prims.push(scritta(cx, fine + 15, massa + ' kg', { corpo: 12 }));
    prims.push(scritta(cx, 250, '', { chiave: peso as string, corpo: 13, tinta: 'rosso' }));
    prims.push(scritta(cx, 274, 'm = ' + massa + ' kg', { corpo: 13, tinta: 'blu' }));
  });
  registra('fis-p2-terra-luna', fig(400, 290, prims, 'fis.p2.terraLunaDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 6–10 della parte 2: stati, compressione, passaggi di stato, scale di temperatura,
// pressione.
// ---------------------------------------------------------------------------

export const DATI_P2B = {
  // OpenStax, College Physics 2e, 11.1: nei solidi gli atomi sono a contatto e non cambiano vicini;
  // nei liquidi sono a contatto ma scorrono; nei gas sono lontani, molto più della loro grandezza.
  // Le stesse 12 particelle nei tre stati.
  particelle: 12,
  // La siringa chiusa: l'aria passa da 40 mL a 20 mL, l'acqua resta a 40 mL (11.1: i gas si
  // comprimono facilmente, i liquidi no).
  siringa: { prima: 40, dopoAria: 20, dopoAcqua: 40, max: 50 },
  // OpenStax 13.1: T(K) = T(°C) + 273,15; l'acqua gela a 0 °C e bolle a 100 °C; temperatura
  // normale del corpo 37,0 °C; lo zero assoluto è 0 K.
  temperature: [
    { c: 100, chiave: 'fis.p2.bolle', k: 'fis.p2.kBolle' },
    { c: 37, chiave: 'fis.p2.corpoUmano', k: 'fis.p2.kCorpo' },
    { c: 0, chiave: 'fis.p2.fonde', k: 'fis.p2.kFonde' },
    { c: -273.15, chiave: 'fis.p2.zeroAssoluto', k: 'fis.p2.kZero', cChiave: 'fis.p2.cZero' },
  ],
  zeroAssoluto: -273.15,
  // Lo stesso mattone di 20 cm × 10 cm × 5 cm, che pesa 20 N, appoggiato su tre facce.
  mattone: { forza: 20, lati: [20, 10, 5] },
};

// Lezione 6: le stesse 12 particelle in un solido, in un liquido e in un gas.
export const STATI = { x: [12, 144, 276], y: 30, lato: 112, alto: 120, r: 6, passo: 13 };
// Le posizioni del liquido (due file un po' disordinate) e del gas (sparse in tutta la scatola),
// rispetto all'angolo in alto a sinistra della scatola; le frecce del gas in gradi.
const LIQUIDO = [[11, 111], [31, 109], [47, 112], [67, 110], [83, 112], [101, 111],
  [20, 97], [39, 99], [57, 96], [75, 98], [90, 97], [104, 98]].map(([x, y]) => [x, y] as const);
const GAS = [[18, 14, 20], [54, 10, 160], [92, 18, 230], [34, 40, 300], [70, 36, 40], [100, 56, 200],
  [14, 66, 330], [48, 64, 100], [80, 80, 250], [26, 98, 45], [60, 104, 30], [96, 104, 135]] as const;
export function particelleStato(stato: 0 | 1 | 2): Punto[] {
  const { x, y, lato, alto, r, passo } = STATI;
  const x0 = x[stato];
  if (stato === 0) {
    const punti: Punto[] = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) punti.push(P(d1(x0 + lato / 2 + (i - 1.5) * passo), d1(y + alto - r - 2 - j * passo)));
    return punti;
  }
  if (stato === 1) return LIQUIDO.map(([a, b]) => P(x0 + a, y + b));
  return GAS.map(([a, b]) => P(x0 + a, y + b));
}
{
  const { x, y, lato, alto, r } = STATI;
  const prims: Prim[] = [];
  const nomi = ['fis.p2.solido', 'fis.p2.liquido', 'fis.p2.gas'];
  const forma = ['fis.p2.formaPropria', 'fis.p2.formaNo', 'fis.p2.formaNo'];
  const volume = ['fis.p2.volumeProprio', 'fis.p2.volumeProprio', 'fis.p2.volumeNo'];
  ([0, 1, 2] as const).forEach((s) => {
    const x0 = x[s];
    prims.push(rettangolo(x0, y, lato, alto, undefined, 'base', 1.6));
    if (s === 1) prims.push(segmento(P(x0 + 2, y + 86), P(x0 + lato - 2, y + 86), 'celeste', 1.4));
    for (const c of particelleStato(s)) prims.push({ t: 'cerchio', c, r, riempi: 'pieno', bordo: 'blu', spessore: 1.2 });
    if (s === 2) {
      GAS.forEach(([a, b, gradi]) => {
        const u = P(Math.cos((gradi * Math.PI) / 180), -Math.sin((gradi * Math.PI) / 180));
        const c = P(x0 + a, y + b);
        prims.push({ t: 'freccia', da: P(d1(c.x + u.x * (r + 1)), d1(c.y + u.y * (r + 1))), a: P(d1(c.x + u.x * (r + 13)), d1(c.y + u.y * (r + 13))), tinta: 'rosso', spessore: 1.2 });
      });
    }
    const cx = x0 + lato / 2;
    prims.push(scritta(cx, y + alto + 18, '', { chiave: nomi[s], corpo: 13 }));
    prims.push(scritta(cx, y + alto + 38, '', { chiave: forma[s], corpo: 10, peso: 'normale', tinta: s === 0 ? 'verde' : 'rosso' }));
    prims.push(scritta(cx, y + alto + 54, '', { chiave: volume[s], corpo: 10, peso: 'normale', tinta: s === 2 ? 'rosso' : 'verde' }));
  });
  registra('fis-p2-stati', fig(400, 220, prims, 'fis.p2.statiDid'));
}

// Lezione 7: due siringhe chiuse. Si spinge lo stantuffo: l'aria passa da 40 mL a 20 mL,
// l'acqua resta a 40 mL. Lo 0 della scala è all'ascissa x0, ogni millilitro vale px punti.
export const SIRINGHE = { x0: 80, px: 4, y: [48, 158], alto: 28, asta: 100, testa: 6 };
{
  const { prima, dopoAria, dopoAcqua, max } = DATI_P2B.siringa;
  const { x0, px, y, alto, asta, testa } = SIRINGHE;
  const prims: Prim[] = [];
  [[dopoAria, 'fis.p2.aria', 'fis.p2.siComprime'], [dopoAcqua, 'fis.p2.acqua', 'fis.p2.nonSiComprime']].forEach(([v, nome, esito], i) => {
    const yt = y[i];
    const yc = yt + alto / 2;
    const xt = x0 + (v as number) * px;
    // Il contenuto: l'acqua riempie fino allo stantuffo, l'aria è fatta di puntini.
    if (i === 1) prims.push(rettangolo(x0, yt + 2, xt - x0, alto - 4, 'pieno', 'celeste', 0.8));
    else {
      for (let xx = x0 + 6; xx < xt - 6; xx += 9) for (const yy of [yt + 7, yt + 14, yt + 21]) prims.push({ t: 'cerchio', c: P(d1(xx + (yy === yt + 14 ? 4 : 0)), yy), r: 2, riempi: 'verde', bordo: 'verde', spessore: 0.6 });
    }
    // Il cilindro, il beccuccio e il tappo.
    prims.push(rettangolo(x0, yt, max * px + 8, alto, undefined, 'base', 1.6));
    prims.push(rettangolo(x0 - 18, yc - 4, 18, 8, undefined, 'base', 1.4));
    prims.push(rettangolo(x0 - 26, yc - 6, 8, 12, 'grigio', 'base', 1.2));
    // La scala: una tacca ogni 5 mL, i numeri ogni 10.
    let d = '';
    for (let m = 0; m <= max; m += 5) d += `M${x0 + m * px} ${yt}V${yt + (m % 10 === 0 ? 7 : 4)}`;
    prims.push({ t: 'path', d, bordo: 'base', spessore: 1 });
    for (let m = 0; m <= max; m += 10) prims.push(scritta(x0 + m * px, yt - 9, String(m), { corpo: 10, peso: 'normale' }));
    prims.push(scritta(x0 + max * px + 22, yt - 9, 'mL', { corpo: 10, ancora: 'inizio' }));
    // Dove stava lo stantuffo prima (solo per l'aria, che si è mossa).
    if (i === 0) prims.push(segmento(P(x0 + prima * px, yt + 2), P(x0 + prima * px, yt + alto - 2), 'rosso', 1.4, true));
    // Lo stantuffo: la testa, l'asta, l'impugnatura e la forza che spinge.
    prims.push(rettangolo(xt, yt + 2, testa, alto - 4, 'grigio', 'base', 1.2));
    prims.push(segmento(P(xt + testa, yc), P(xt + asta, yc), 'base', 2.4));
    prims.push(rettangolo(xt + asta, yt - 6, 6, alto + 12, 'grigio', 'base', 1.2));
    prims.push({ t: 'freccia', da: P(xt + asta + 38, yc), a: P(xt + asta + 10, yc), tinta: 'rosso', spessore: 2 });
    prims.push(scritta(xt + asta + 44, yc, 'F', { corpo: 12, tinta: 'rosso', corsivo: true, ancora: 'inizio' }));
    // Il nome e che cosa succede.
    prims.push(scritta(18, yt - 24, '', { chiave: nome as string, corpo: 13, ancora: 'inizio' }));
    prims.push(scritta(18, yt + alto + 18, '', { chiave: esito as string, corpo: 11, peso: 'normale', ancora: 'inizio', tinta: i === 0 ? 'rosso' : 'blu' }));
  });
  registra('fis-p2-siringhe', fig(400, 222, prims, 'fis.p2.siringheDid'));
}

// Lezione 8: i sei passaggi di stato. Tre riquadri in fila; sopra le frecce verso il disordine
// (rosse, assorbono calore), sotto quelle verso l'ordine (blu, cedono calore); la sublimazione e
// il brinamento saltano il liquido con due archi.
export const PASSAGGI = { cx: [60, 200, 340], cy: 150, largo: 84, alto: 40, sopra: 140, sotto: 160 };
export const FRECCE_PASSAGGI = [
  { da: 0, a: 1, chiave: 'fis.p2.fusione' },
  { da: 1, a: 2, chiave: 'fis.p2.vaporizzazione' },
  { da: 0, a: 2, chiave: 'fis.p2.sublimazione' },
  { da: 1, a: 0, chiave: 'fis.p2.solidificazione' },
  { da: 2, a: 1, chiave: 'fis.p2.condensazione' },
  { da: 2, a: 0, chiave: 'fis.p2.brinamento' },
];
{
  const { cx, cy, largo, alto, sopra, sotto } = PASSAGGI;
  const prims: Prim[] = [];
  const nomi = ['fis.p2.solido', 'fis.p2.liquido', 'fis.p2.gas'];
  const pieni: Tinta[] = ['pienoOcra', 'pieno', 'pienoVerde'];
  cx.forEach((x, i) => {
    prims.push(rettangolo(x - largo / 2, cy - alto / 2, largo, alto, pieni[i], 'base', 1.6));
    prims.push(scritta(x, cy, '', { chiave: nomi[i], corpo: 13 }));
  });
  for (const f of FRECCE_PASSAGGI) {
    const verso = f.a > f.da ? 1 : -1;
    const rossa = verso === 1;
    const tinta: Tinta = rossa ? 'rosso' : 'blu';
    if (Math.abs(f.a - f.da) === 1) {
      const xa = cx[Math.min(f.da, f.a)] + largo / 2 + 4;
      const xb = cx[Math.max(f.da, f.a)] - largo / 2 - 4;
      const yy = rossa ? sopra : sotto;
      prims.push({ t: 'freccia', da: P(rossa ? xa : xb, yy), a: P(rossa ? xb : xa, yy), tinta, spessore: 2 });
      prims.push(scritta((xa + xb) / 2, rossa ? cy - alto / 2 - 14 : cy + alto / 2 + 14, '', { chiave: f.chiave, corpo: 11, tinta }));
    } else {
      // L'arco: sopra da sinistra a destra, sotto da destra a sinistra; la punta è una freccia corta.
      const y0 = rossa ? cy - alto / 2 : cy + alto / 2;
      const yc = rossa ? 10 : 290;
      const xs = rossa ? 30 : 370;
      const xe = rossa ? 370 : 30;
      prims.push({ t: 'path', d: `M${xs} ${y0}Q200 ${yc} ${xe} ${y0}`, bordo: tinta, spessore: 2 });
      const t = 0.9;
      const bx = (1 - t) * (1 - t) * xs + 2 * t * (1 - t) * 200 + t * t * xe;
      const by = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * yc + t * t * y0;
      prims.push({ t: 'freccia', da: P(d1(bx), d1(by)), a: P(xe, y0), tinta, spessore: 2 });
      const cima = y0 / 2 + yc / 2;
      prims.push(scritta(200, rossa ? cima - 16 : cima + 16, '', { chiave: f.chiave, corpo: 11, tinta }));
    }
  }
  prims.push(scritta(200, 268, '', { chiave: 'fis.p2.assorbe', corpo: 11, peso: 'normale', tinta: 'rosso' }));
  prims.push(scritta(200, 286, '', { chiave: 'fis.p2.cede', corpo: 11, peso: 'normale', tinta: 'blu' }));
  registra('fis-p2-passaggi', fig(400, 300, prims, 'fis.p2.passaggiDid'));
}

// Lezione 9: la scala Celsius e la scala Kelvin, in scala: un grado Celsius è lungo quanto un
// kelvin, e lo zero della scala Kelvin sta a −273,15 °C.
export const SCALE = { xC: 120, xK: 280, y0: 352, px: 0.8 };
export const altezzaScala = (celsius: number): number => d1(SCALE.y0 - (celsius - DATI_P2B.zeroAssoluto) * SCALE.px);
{
  const { xC, xK, y0 } = SCALE;
  const prims: Prim[] = [];
  const cima = altezzaScala(100) - 12;
  prims.push(scritta(xC, 22, 'Celsius (°C)', { corpo: 12 }));
  prims.push(scritta(xK, 22, 'Kelvin (K)', { corpo: 12 }));
  prims.push(segmento(P(xC, cima), P(xC, y0 + 8), 'base', 2));
  prims.push(segmento(P(xK, cima), P(xK, y0 + 8), 'base', 2));
  for (const t of DATI_P2B.temperature) {
    const yy = altezzaScala(t.c);
    prims.push(segmento(P(xC - 6, yy), P(xC + 6, yy), 'base', 2));
    prims.push(segmento(P(xK - 6, yy), P(xK + 6, yy), 'base', 2));
    prims.push(segmento(P(xC + 10, yy), P(xK - 10, yy), 'tenue', 1.2, true));
    prims.push(scritta(200, yy - 9, '', { chiave: t.chiave, corpo: 10, peso: 'normale' }));
    prims.push(scritta(xC - 12, yy, t.cChiave ? '' : `${t.c} °C`, { chiave: t.cChiave, corpo: 11, ancora: 'fine', tinta: 'blu' }));
    prims.push(scritta(xK + 12, yy, '', { chiave: t.k, corpo: 11, ancora: 'inizio', tinta: 'rosso' }));
  }
  prims.push(scritta(200, altezzaScala(-130), '', { chiave: 'fis.p2.formulaK', corpo: 12 }));
  registra('fis-p2-scale', fig(400, 372, prims, 'fis.p2.scaleDid'));
}

// Lezione 10: lo stesso mattone (20 cm × 10 cm × 5 cm, 20 N) su tre facce. Sopra il terreno il
// mattone in assonometria; sotto, l'impronta vista dall'alto, in vera grandezza nella stessa scala.
export const MATTONE = { cm: 3.2, terra: 150, impronta: 164, x: [24, 156, 300], k: 0.5 };
// Per ogni appoggio: larghezza davanti, altezza, profondità (in cm), e la chiave della superficie.
export const APPOGGI = [
  { largo: 20, alto: 5, fondo: 10, area: 'fis.p2.s200' },
  { largo: 20, alto: 10, fondo: 5, area: 'fis.p2.s100' },
  { largo: 10, alto: 20, fondo: 5, area: 'fis.p2.s50' },
];
export const pressioneMattone = (a: { largo: number; fondo: number }): number => DATI_P2B.mattone.forza / ((a.largo * a.fondo) / 10000);
{
  const { cm, terra, impronta, x, k } = MATTONE;
  const prims: Prim[] = [];
  prims.push(segmento(P(8, terra), P(392, terra), 'tenue', 1.6));
  APPOGGI.forEach((a, i) => {
    const w = a.largo * cm;
    const h = a.alto * cm;
    const dd = d1((a.fondo * cm * k) / Math.SQRT2);
    const x0 = x[i];
    // La faccia davanti, la faccia di sopra e il fianco destro.
    prims.push({ t: 'poly', punti: [P(x0, terra), P(x0 + w, terra), P(x0 + w, terra - h), P(x0, terra - h)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
    prims.push({ t: 'poly', punti: [P(x0, terra - h), P(x0 + w, terra - h), P(x0 + w + dd, terra - h - dd), P(x0 + dd, terra - h - dd)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
    prims.push({ t: 'poly', punti: [P(x0 + w, terra), P(x0 + w + dd, terra - dd), P(x0 + w + dd, terra - h - dd), P(x0 + w, terra - h)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
    // La forza peso, sempre 20 N, al centro della faccia di sopra.
    const xf = x0 + w / 2 + dd / 2;
    const yf = terra - h - dd / 2;
    prims.push({ t: 'freccia', da: P(d1(xf), d1(yf - 30)), a: P(d1(xf), d1(yf - 2)), tinta: 'rosso', spessore: 2 });
    prims.push(scritta(xf + 6, yf - 22, `${DATI_P2B.mattone.forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    // L'impronta, vista dall'alto, e i due numeri.
    const fondo = a.fondo * cm;
    prims.push(rettangolo(x0, impronta, w, fondo, 'pienoRosso', 'rosso', 1.4));
    const sotto = impronta + 10 * cm + 16;
    prims.push(scritta(x0 + w / 2, sotto, '', { chiave: a.area, corpo: 11, peso: 'normale' }));
    prims.push(scritta(x0 + w / 2, sotto + 18, `p = ${Math.round(pressioneMattone(a))} Pa`, { corpo: 12, tinta: 'rosso' }));
  });
  registra('fis-p2-mattone', fig(400, 250, prims, 'fis.p2.mattoneDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 11–15 della parte 2: pressione nei liquidi, Pascal, Stevino, Archimede, galleggiamento.
// ---------------------------------------------------------------------------

export const DATI_P2C = {
  // OpenStax, College Physics 2e, 11.4: la pressione dovuta al peso di un liquido a profondità h è
  // p = h · ρ · g. Acqua: ρ = 1000 kg/m³, g = 9,81 N/kg.
  acqua: 1000,
  g: 9.81,
  profondita: [1, 2, 3],
  // 11.5: con un'area cinque volte più grande, 100 N diventano 500 N.
  torchio: { f1: 100, s1: 10, s2: 50 },
  // La stessa altezza d'acqua, 1 m, in tre recipienti di forma diversa.
  stevino: { h: 1 },
  // Un sasso di 100 cm³ e densità 3 g/cm³, pesato in aria e in acqua.
  sasso: { volumeCm3: 100, densita: 3 },
};
export const pressioneAcqua = (h: number): number => DATI_P2C.acqua * DATI_P2C.g * h;

// Lezione 11: in un liquido la pressione spinge in tutte le direzioni e cresce con la profondità.
// Tre punti a 1, 2 e 3 m, con quattro frecce lunghe in proporzione alla pressione dell'acqua.
export const DIREZIONI = { x0: 40, x1: 300, superficie: 50, fondo: 290, pxMetro: 60, punti: [100, 170, 240], pxKPa: 1.6, r: 4 };
{
  const { x0, x1, superficie, fondo, pxMetro, punti, pxKPa, r } = DIREZIONI;
  const prims: Prim[] = [];
  prims.push(rettangolo(x0, superficie, x1 - x0, fondo - superficie, 'pieno', 'celeste', 0.8));
  prims.push({ t: 'poly', punti: [P(x0, superficie - 14), P(x0, fondo), P(x1, fondo), P(x1, superficie - 14)], bordo: 'base', spessore: 2, chiusa: false });
  const chiavi = ['fis.p2.k981', 'fis.p2.k1962', 'fis.p2.k2943'];
  DATI_P2C.profondita.forEach((h, i) => {
    const y = superficie + h * pxMetro;
    const x = punti[i];
    const lungo = d1((pressioneAcqua(h) / 1000) * pxKPa);
    prims.push(segmento(P(x0, y), P(d1(x - r - 6 - lungo), y), 'tenue', 1, true));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      prims.push({ t: 'freccia', da: P(x + dx * (r + 2), y + dy * (r + 2)), a: P(d1(x + dx * (r + 2 + lungo)), d1(y + dy * (r + 2 + lungo))), tinta: 'rosso', spessore: 1.6 });
    }
    prims.push({ t: 'cerchio', c: P(x, y), r, riempi: 'blu', bordo: 'blu', spessore: 1 });
    prims.push(scritta(x0 - 6, y, `${h} m`, { corpo: 11, ancora: 'fine' }));
    prims.push(scritta(x1 + 8, y, '', { chiave: chiavi[i], corpo: 11, ancora: 'inizio', tinta: 'rosso' }));
  });
  prims.push(scritta(x0 - 6, superficie, '0 m', { corpo: 11, ancora: 'fine' }));
  registra('fis-p2-direzioni', fig(400, 300, prims, 'fis.p2.direzioniDid'));
}

// Lezione 12: il torchio idraulico. Due pistoni alla stessa altezza; quello di destra ha una
// superficie 5 volte più grande, quindi la forza che riceve è 5 volte più grande.
export const TORCHIO = { xa: 60, xb: 230, pxCm2: 2.4, pistone: 112, canale: 220, fondo: 250 };
{
  const { f1, s1, s2 } = DATI_P2C.torchio;
  const { xa, xb, pxCm2, pistone, canale, fondo } = TORCHIO;
  const la = s1 * pxCm2;
  const lb = s2 * pxCm2;
  const prims: Prim[] = [];
  const liquido = [P(xa, pistone + 8), P(xa + la, pistone + 8), P(xa + la, canale), P(xb, canale), P(xb, pistone + 8), P(xb + lb, pistone + 8), P(xb + lb, fondo), P(xa, fondo)];
  prims.push({ t: 'poly', punti: liquido, riempi: 'pieno', bordo: 'celeste', spessore: 0.8, chiusa: true });
  prims.push({ t: 'path', d: `M${xa} ${pistone - 30}V${fondo}H${xb + lb}V${pistone - 30}M${xa + la} ${pistone - 30}V${canale}H${xb}V${pistone - 30}`, bordo: 'base', spessore: 2 });
  prims.push(rettangolo(xa, pistone, la, 8, 'grigio', 'base', 1.2));
  prims.push(rettangolo(xb, pistone, lb, 8, 'grigio', 'base', 1.2));
  const ca = xa + la / 2;
  const cb = xb + lb / 2;
  prims.push({ t: 'freccia', da: P(ca, pistone - 62), a: P(ca, pistone - 4), tinta: 'rosso', spessore: 2.4 });
  prims.push({ t: 'freccia', da: P(cb, pistone - 4), a: P(cb, pistone - 72), tinta: 'verde', spessore: 2.4 });
  prims.push(scritta(ca, pistone - 74, `F₁ = ${f1} N`, { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(cb, pistone - 84, `F₂ = ${f1 * (s2 / s1)} N`, { corpo: 12, tinta: 'verde' }));
  prims.push(scritta(ca, fondo + 16, '', { chiave: 'fis.p2.s1', corpo: 11, peso: 'normale' }));
  prims.push(scritta(cb, fondo + 16, '', { chiave: 'fis.p2.s2', corpo: 11, peso: 'normale' }));
  registra('fis-p2-torchio', fig(400, 280, prims, 'fis.p2.torchioDid'));
}

// Lezione 13: tre recipienti di forma diversa con la stessa altezza d'acqua: sul fondo la stessa
// pressione, p = ρ · g · h = 9,81 kPa (il paradosso idrostatico).
export const STEVINO = { fondo: 230, pxMetro: 120, bordoAlto: 70 };
export const RECIPIENTI = [
  { basso: [24, 124], alto: [24, 124] },
  { basso: [172, 194], alto: [172, 194] },
  { basso: [262, 318], alto: [232, 348] },
];
{
  const { fondo, pxMetro, bordoAlto } = STEVINO;
  const pelo = fondo - DATI_P2C.stevino.h * pxMetro;
  const prims: Prim[] = [];
  const xa = (r: { basso: number[]; alto: number[] }, y: number, i: number) => d1(r.basso[i] + ((r.alto[i] - r.basso[i]) * (fondo - y)) / (fondo - bordoAlto));
  RECIPIENTI.forEach((r) => {
    prims.push({ t: 'poly', punti: [P(xa(r, pelo, 0), pelo), P(xa(r, pelo, 1), pelo), P(r.basso[1], fondo), P(r.basso[0], fondo)], riempi: 'pieno', bordo: 'celeste', spessore: 0.8, chiusa: true });
    prims.push({ t: 'poly', punti: [P(r.alto[0], bordoAlto), P(r.basso[0], fondo), P(r.basso[1], fondo), P(r.alto[1], bordoAlto)], bordo: 'base', spessore: 2, chiusa: false });
    const c = (r.basso[0] + r.basso[1]) / 2;
    prims.push({ t: 'freccia', da: P(c, fondo - 26), a: P(c, fondo - 3), tinta: 'rosso', spessore: 2 });
    prims.push(scritta(c, fondo + 16, '', { chiave: 'fis.p2.p981', corpo: 11, tinta: 'rosso' }));
  });
  prims.push(segmento(P(8, pelo), P(392, pelo), 'rosso', 1.2, true));
  prims.push(scritta(200, 34, '', { chiave: 'fis.p2.stessaAltezza', corpo: 11 }));
  registra('fis-p2-stevino', fig(400, 260, prims, 'fis.p2.stevinoDid'));
}

// Lezione 14: lo stesso sasso appeso al dinamometro, in aria e in acqua. In acqua la molla si
// allunga meno: la differenza è la spinta di Archimede, uguale al peso dell'acqua spostata.
export const ARCHIMEDE = { centri: [100, 290], attacco: 30, riposo: 20, pxNewton: 30, sasso: [36, 30], pelo: 100, vasca: [240, 340, 90, 210] };
export const pesoSasso = (): number => (DATI_P2C.sasso.volumeCm3 * DATI_P2C.sasso.densita / 1000) * DATI_P2C.g;
export const spintaSasso = (): number => (DATI_P2C.sasso.volumeCm3 / 1000) * DATI_P2C.g;
{
  const { centri, attacco, riposo, pxNewton, sasso, pelo, vasca } = ARCHIMEDE;
  const prims: Prim[] = [];
  const [vx0, vx1, vy0, vy1] = vasca;
  prims.push(rettangolo(vx0, pelo, vx1 - vx0, vy1 - pelo, 'pieno', 'celeste', 0.8));
  prims.push({ t: 'poly', punti: [P(vx0, vy0), P(vx0, vy1), P(vx1, vy1), P(vx1, vy0)], bordo: 'base', spessore: 2, chiusa: false });
  const forze = [pesoSasso(), pesoSasso() - spintaSasso()];
  const letture = ['fis.p2.r2943', 'fis.p2.r1962'];
  const dove = ['fis.p2.inAria', 'fis.p2.inAcqua'];
  centri.forEach((cx, i) => {
    prims.push(rettangolo(cx - 40, attacco - 8, 80, 8, 'pienoOcra', 'ocra', 1.4));
    const fine = d1(attacco + riposo + forze[i] * pxNewton);
    prims.push(molla(cx, attacco, fine));
    prims.push(rettangolo(cx - sasso[0] / 2, fine, sasso[0], sasso[1], 'pienoOcra', 'ocra', 1.6));
    prims.push(scritta(cx, 228, '', { chiave: dove[i], corpo: 12 }));
    prims.push(scritta(cx, 246, '', { chiave: letture[i], corpo: 12, tinta: 'rosso' }));
  });
  prims.push(scritta(200, 280, '', { chiave: 'fis.p2.spinta', corpo: 11, tinta: 'verde' }));
  registra('fis-p2-archimede', fig(400, 300, prims, 'fis.p2.archimedeDid'));
}

// Lezione 15: sughero, ghiaccio e ferro nell'acqua. Un corpo pieno che galleggia ha sott'acqua la
// frazione ρ del corpo : ρ del liquido (OpenStax 11.7): 24 % il sughero, 91,7 % il ghiaccio; il ferro affonda.
export const GALLEGGIA = { x0: 20, x1: 380, pelo: 110, fondo: 230, lato: 60, x: [50, 170, 290] };
export const CORPI_GALLEGGIA = [
  { nome: 'fis.p2.sughero', valore: 'fis.p2.vSughero', rho: 0.24, sotto: 'fis.p2.sotto24', riempi: 'pienoOcra' as Tinta, bordo: 'ocra' as Tinta },
  { nome: 'fis.p2.ghiaccio', valore: 'fis.p2.vGhiaccio', rho: 0.917, sotto: 'fis.p2.sotto917', riempi: 'pienoViola' as Tinta, bordo: 'viola' as Tinta },
  { nome: 'fis.p2.ferro', valore: 'fis.p2.vFerro', rho: 7.8, sotto: 'fis.p2.affonda', riempi: 'pienoRosso' as Tinta, bordo: 'rosso' as Tinta },
];
{
  const { x0, x1, pelo, fondo, lato, x } = GALLEGGIA;
  const prims: Prim[] = [];
  prims.push(rettangolo(x0, pelo, x1 - x0, fondo - pelo, 'pieno', 'celeste', 0.8));
  prims.push({ t: 'poly', punti: [P(x0, pelo - 50), P(x0, fondo), P(x1, fondo), P(x1, pelo - 50)], bordo: 'base', spessore: 2, chiusa: false });
  CORPI_GALLEGGIA.forEach((c, i) => {
    const giu = c.rho < 1 ? d1(pelo + c.rho * lato) : fondo;
    prims.push(rettangolo(x[i], giu - lato, lato, lato, c.riempi, c.bordo, 1.6));
    const cx = x[i] + lato / 2;
    prims.push(scritta(cx, 20, '', { chiave: c.nome, corpo: 12 }));
    prims.push(scritta(cx, 37, '', { chiave: c.valore, corpo: 11, peso: 'normale' }));
    prims.push(scritta(cx, fondo + 16, '', { chiave: c.sotto, corpo: 11, peso: 'normale', tinta: c.rho < 1 ? 'verde' : 'rosso' }));
  });
  registra('fis-p2-galleggia', fig(400, 260, prims, 'fis.p2.galleggiaDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 2 (posizione 290): la mappa dei sei blocchi, come quella della parte 1. I riquadri laterali
// sono un po' più larghi (176 invece di 164), perché in francese e in tedesco i nomi dei blocchi sono più lunghi.
// ---------------------------------------------------------------------------

export const MAPPA_P2 = {
  blocchi: [
    { chiave: 'fis.p2.bMateria', lezioni: 'fis.p2.lezMateria', numeri: [1, 2, 3], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p2.bDensita', lezioni: 'fis.p2.lezDensita', numeri: [4, 5], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p2.bStati', lezioni: 'fis.p2.lezStati', numeri: [6, 7, 8], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p2.bCalore', lezioni: 'fis.p2.lezCalore', numeri: [9], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p2.bPressione', lezioni: 'fis.p2.lezPressione', numeri: [10, 11, 12, 13], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p2.bSpinta', lezioni: 'fis.p2.lezSpinta', numeri: [14, 15], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P2;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p2.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p2-mappa', fig(400, 340, prims, 'fis.p2.mappaDid'));
}
