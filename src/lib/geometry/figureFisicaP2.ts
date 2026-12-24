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
