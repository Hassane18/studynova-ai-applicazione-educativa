// Le figure del corso completo di fisica, parte 4 « Dinamica: le forze e il movimento »
// (fis-p4-* nelle lezioni, es-fis-p4-* negli esercizi).
//
// Stesse regole delle parti 1, 2 e 3:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p4.*); numeri interi e simboli restano testo,
//    le formule con il segno di divisione stanno nelle chiavi (« : » in it/fr/de, « ÷ » in en);
//  · le misure disegnate sono vere: le frecce delle forze sono lunghe in proporzione ai newton,
//    i carrelli stanno nella posizione che dà la legge del moto;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P4A, così i test li rileggono.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { suolo } from './fisica';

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
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });

// Una molla orizzontale a zig-zag fra x0 e x1, all'altezza y: un tratto dritto all'inizio e alla fine.
export function molla(x0: number, x1: number, y: number, denti = 10, ampiezza = 7): Prim {
  const punti: Punto[] = [P(x0, y), P(x0 + 4, y)];
  const passo = (x1 - x0 - 8) / denti;
  for (let i = 0; i < denti; i++) punti.push(P(d1(x0 + 4 + passo * (i + 0.5)), d1(y + (i % 2 === 0 ? -ampiezza : ampiezza))));
  punti.push(P(x1 - 4, y), P(x1, y));
  return { t: 'poly', punti, bordo: 'base', spessore: 1.6, chiusa: false };
}

// I dati delle figure delle lezioni 1–5, riletti dai test.
export const DATI_P4A = {
  // Lezione 1: lo stesso carrello parte da fermo con a = 2 m/s². La cinematica lo descrive:
  // posizione x = ½ · a · t² (0, 1, 4 m) e velocità v = a · t (0, 2, 4 m/s). La dinamica ne cerca la
  // causa: una forza di 20 N su 10 kg dà proprio a = 20 : 10 = 2 m/s² (seconda legge, lezione 13).
  dinamica: { tempi: [0, 1, 2], a: 2, massa: 10, forza: 20 },
  // Lezione 2: un quadretto vale 10 N; F₁ = 40 N verso destra (il tiro di una corda), F₂ = 30 N verso l'alto.
  scala: { newtonQuadretto: 10, f1: 40, f2: 30 },
  // Lezione 3: una palla fotografata a intervalli uguali mentre una forza la spinge in avanti: le distanze fra
  // una foto e l'altra crescono sempre della stessa quantità (moto accelerato, parte 3).
  effetti: { foto: [16, 30, 52, 82, 120] },
  // Lezione 5: i luoghi sulla sezione della Terra, con la loro latitudine. Lugano: 46,008° N (swisstopo,
  // swissNAMES3D, in cantoniLuoghi.ts); l'equatore è preso dall'altra parte, sul meridiano opposto.
  peso: {
    luoghi: [
      { chiave: 'fis.p4.poloNord', lat: 90, lato: 1 },
      { testo: 'Lugano', lat: 46, lato: 1 },
      { chiave: 'fis.p4.equatore', lat: 0, lato: -1 },
      { chiave: 'fis.p4.poloSud', lat: -90, lato: 1 },
    ],
  },
};

// Lezione 1: che cos'è la dinamica. Sopra, la cinematica: dove si trova il carrello e quanto va veloce.
// Sotto, la dinamica: la forza che lo fa accelerare.
export const DINAMICA = { x0: 30, pxMetro: 60, strada: 92, largo: 36, alto: 18, pxV: 14, strada2: 222, largo2: 64, alto2: 32, pxN: 4 };
{
  const { x0, pxMetro, strada, largo, alto, pxV, strada2, largo2, alto2, pxN } = DINAMICA;
  const { tempi, a, massa, forza } = DATI_P4A.dinamica;
  const prims: Prim[] = [];
  prims.push(scritta(200, 16, '', { chiave: 'fis.p4.come', corpo: 12, tinta: 'blu' }));
  prims.push(segmento(P(12, strada), P(388, strada), 'base', 2.4));
  tempi.forEach((t) => {
    const metri = 0.5 * a * t * t;
    const v = a * t;
    const x = x0 + metri * pxMetro;
    const cima = strada - 6 - alto;
    prims.push(rettangolo(x - largo / 2, cima, largo, alto, t === tempi[tempi.length - 1] ? 'pienoRosso' : 'pieno', t === tempi[tempi.length - 1] ? 'rosso' : 'blu', 1.6));
    for (const dx of [-11, 11]) prims.push({ t: 'cerchio', c: P(x + dx, strada - 3), r: 3, riempi: 'grigio', bordo: 'base', spessore: 1 });
    prims.push(scritta(x, 36, `t = ${t} s`, { corpo: 11 }));
    prims.push(scritta(x, 52, `v = ${v} m/s`, { corpo: 11, tinta: 'verde' }));
    if (v > 0) prims.push(freccia(P(x + largo / 2, cima + alto / 2), P(x + largo / 2 + v * pxV, cima + alto / 2), 'verde', 2));
    prims.push(scritta(x, strada + 16, `${metri} m`, { corpo: 10, peso: 'normale' }));
  });
  prims.push(scritta(190, strada - 15, `a = ${a} m/s²`, { corpo: 12, tinta: 'blu' }));
  prims.push(segmento(P(10, 126), P(390, 126), 'tenue', 1.2, true));
  prims.push(scritta(200, 144, '', { chiave: 'fis.p4.perche', corpo: 12, tinta: 'rosso' }));
  prims.push(segmento(P(40, strada2), P(360, strada2), 'base', 2.4));
  const cima2 = strada2 - 6 - alto2;
  prims.push(rettangolo(200 - largo2 / 2, cima2, largo2, alto2, 'pieno', 'blu', 1.8));
  for (const dx of [-20, 20]) prims.push({ t: 'cerchio', c: P(200 + dx, strada2 - 3), r: 3, riempi: 'grigio', bordo: 'base', spessore: 1 });
  prims.push(scritta(200, cima2 + alto2 / 2, `${massa} kg`, { corpo: 12 }));
  const yF = cima2 + alto2 / 2;
  const coda = 200 - largo2 / 2 - forza * pxN;
  prims.push(freccia(P(coda, yF), P(200 - largo2 / 2, yF), 'rosso', 2.6));
  prims.push(scritta((coda + 200 - largo2 / 2) / 2, yF - 16, `F = ${forza} N`, { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(200, 240, '', { chiave: 'fis.p4.aDaF', corpo: 12, tinta: 'blu' }));
  registra('fis-p4-dinamica', fig(400, 254, prims, 'fis.p4.dinamicaDid'));
}

// Lezione 2: una forza disegnata in scala sulla carta a quadretti. Ogni quadretto vale 10 N: F₁ è
// lunga 4 quadretti, F₂ 3. Il pallino all'inizio di ogni freccia è il punto di applicazione.
export const SCALA = { x0: 20, y0: 14, lato: 30, colonne: 8, righe: 7, scatola: { x: 50, y: 134, lato: 60 } };
{
  const { x0, y0, lato, colonne, righe, scatola } = SCALA;
  const { newtonQuadretto, f1, f2 } = DATI_P4A.scala;
  const prims: Prim[] = [];
  let d = '';
  for (let i = 0; i <= colonne; i++) d += `M${x0 + i * lato} ${y0}V${y0 + righe * lato}`;
  for (let j = 0; j <= righe; j++) d += `M${x0} ${y0 + j * lato}H${x0 + colonne * lato}`;
  prims.push({ t: 'path', d, bordo: 'tenue', spessore: 0.8 });
  prims.push(rettangolo(scatola.x, scatola.y, scatola.lato, scatola.lato, 'pienoOcra', 'ocra', 1.8));
  // F₁: dal centro del lato destro della scatola, verso destra; F₂: dal centro del lato di sopra, verso l'alto.
  const c1 = P(scatola.x + scatola.lato, scatola.y + scatola.lato / 2);
  const c2 = P(scatola.x + scatola.lato / 2, scatola.y);
  prims.push(freccia(c1, P(c1.x + (f1 / newtonQuadretto) * lato, c1.y), 'rosso', 2.6));
  prims.push(freccia(c2, P(c2.x, c2.y - (f2 / newtonQuadretto) * lato), 'blu', 2.6));
  for (const [c, tinta] of [[c1, 'rosso'], [c2, 'blu']] as [Punto, Tinta][]) prims.push({ t: 'cerchio', c, r: 4, riempi: tinta, bordo: tinta, spessore: 1 });
  prims.push(scritta(282, c2.y - (f2 / newtonQuadretto) * lato, `F₂ = ${f2} N`, { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(282, c1.y, `F₁ = ${f1} N`, { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(282, 214, '', { chiave: 'fis.p4.quadretto', corpo: 11, ancora: 'inizio' }));
  // Il punto di applicazione: una linea di richiamo dal pallino rosso fino alla scritta sotto la carta.
  prims.push(segmento(P(c1.x, c1.y + 5), P(c1.x, 236), 'tenue', 1.2));
  prims.push(scritta(c1.x, 246, '', { chiave: 'fis.p4.applicazione', corpo: 11, tinta: 'rosso' }));
  registra('fis-p4-scala', fig(400, 258, prims, 'fis.p4.scalaDid'));
}

// Lezione 3: i tre effetti di una forza (LEIFIphysik): cambia la rapidità, cambia la direzione,
// cambia la forma.
export const EFFETTI = { titoli: 22, divisori: [133, 267], foto: { y: 110, r: 5 }, curva: { x0: 148, cx: 186, cy: 130, r: 60, passo: 22 }, muro: 282, riposo: 334, tesa: 366, yRiposo: 84, yTesa: 134 };
{
  const { titoli, divisori, foto, curva, muro, riposo, tesa, yRiposo, yTesa } = EFFETTI;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, 172), 'tenue', 1.2, true));
  prims.push(scritta(67, titoli, '', { chiave: 'fis.p4.effVeloce', corpo: 11 }));
  prims.push(scritta(200, titoli, '', { chiave: 'fis.p4.effDirezione', corpo: 11 }));
  prims.push(scritta(333, titoli, '', { chiave: 'fis.p4.effForma', corpo: 11 }));
  // 1. La palla spinta in avanti: le foto si allontanano sempre di più.
  prims.push(segmento(P(8, foto.y), P(128, foto.y), 'tenue', 1.2, true));
  for (const x of DATI_P4A.effetti.foto) prims.push({ t: 'cerchio', c: P(x, foto.y), r: foto.r, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  prims.push(freccia(P(40, 76), P(96, 76), 'rosso', 2.6));
  prims.push(scritta(68, 60, 'F', { corpo: 13, tinta: 'rosso' }));
  // 2. La palla va dritta, poi la forza verso il centro la fa curvare: le foto restano alla stessa distanza.
  const { x0, cx, cy, r, passo } = curva;
  prims.push({ t: 'path', d: `M${x0} ${cy - r}H${cx}A${r} ${r} 0 0 1 ${cx + r} ${cy}`, bordo: 'tenue', spessore: 1.2, tratteggio: true });
  const dritto = cx - x0;
  const puntoA = (s: number): Punto => {
    if (s <= dritto) return P(x0 + s, cy - r);
    const ang = Math.PI / 2 - (s - dritto) / r;
    return P(d1(cx + r * Math.cos(ang)), d1(cy - r * Math.sin(ang)));
  };
  const posti = [4, 26, 48, 70, 92, 114].map((s) => puntoA(s));
  for (const p of posti) prims.push({ t: 'cerchio', c: p, r: foto.r, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  const q = posti[4];
  const lungo = Math.hypot(cx - q.x, cy - q.y);
  prims.push(freccia(q, P(q.x + ((cx - q.x) / lungo) * 32, q.y + ((cy - q.y) / lungo) * 32), 'rosso', 2.6));
  prims.push(scritta(198, 132, 'F', { corpo: 13, tinta: 'rosso' }));
  // 3. La molla tirata si allunga: la linea tratteggiata segna la lunghezza a riposo.
  prims.push(segmento(P(muro, 54), P(muro, 164), 'base', 2.4));
  for (let y = 58; y < 160; y += 11) prims.push(segmento(P(muro, y), P(muro - 6, y + 6), 'tenue', 1.2));
  prims.push(molla(muro, riposo, yRiposo));
  prims.push(molla(muro, tesa, yTesa));
  prims.push(segmento(P(riposo, 66), P(riposo, 152), 'tenue', 1.2, true));
  prims.push(freccia(P(tesa, yTesa), P(394, yTesa), 'rosso', 2.6));
  prims.push(scritta(381, yTesa - 18, 'F', { corpo: 13, tinta: 'rosso' }));
  registra('fis-p4-effetti', fig(400, 180, prims, 'fis.p4.effettiDid'));
}

// Lezione 4: forze di contatto (a sinistra: la mano spinge, la corda tira) e forze a distanza
// (a destra: il magnete attira la pallina di ferro, la Terra attira la mela).
export const CONTATTO = { divisore: 200, cassa: [100, 85, 50, 40] as [number, number, number, number], terra1: 125, soffitto: 160, corda: [100, 204] as [number, number], magnete: [222, 72, 70, 26] as [number, number, number, number], pallina: { c: P(330, 85), r: 10 }, mela: { c: P(300, 186), r: 9 }, terra2: 242 };
{
  const { divisore, cassa, terra1, soffitto, corda, magnete, pallina, mela, terra2 } = CONTATTO;
  const prims: Prim[] = [];
  prims.push(segmento(P(divisore, 8), P(divisore, 264), 'tenue', 1.2, true));
  prims.push(scritta(100, 20, '', { chiave: 'fis.p4.contatto', corpo: 13, tinta: 'blu' }));
  prims.push(scritta(300, 20, '', { chiave: 'fis.p4.distanza', corpo: 13, tinta: 'verde' }));
  // La mano che spinge la cassa.
  prims.push(...suolo(14, 186, terra1));
  const [kx, ky, kw, kh] = cassa;
  prims.push(rettangolo(kx, ky, kw, kh, 'pienoOcra', 'ocra', 1.8));
  prims.push({ t: 'cerchio', c: P(66, 76), r: 7, riempi: 'pienoOcra', bordo: 'base', spessore: 1.4 });
  prims.push(segmento(P(66, 83), P(66, 106), 'base', 1.8));
  prims.push(segmento(P(66, 106), P(58, terra1), 'base', 1.8));
  prims.push(segmento(P(66, 106), P(74, terra1), 'base', 1.8));
  prims.push(segmento(P(66, 92), P(kx, 96), 'base', 1.8));
  prims.push(freccia(P(kx, 106), P(kx + 38, 106), 'rosso', 2.6));
  prims.push(scritta(100, 142, '', { chiave: 'fis.p4.spinta', corpo: 11, peso: 'normale' }));
  // La corda che tiene il blocco appeso al soffitto.
  prims.push(segmento(P(60, soffitto), P(140, soffitto), 'base', 2.4));
  for (let x = 65; x < 140; x += 11) prims.push(segmento(P(x, soffitto), P(x - 6, soffitto - 7), 'tenue', 1.2));
  prims.push(segmento(P(corda[0], soffitto), P(corda[0], corda[1]), 'base', 1.6));
  prims.push(rettangolo(corda[0] - 17, corda[1], 34, 26, 'pienoOcra', 'ocra', 1.8));
  prims.push(freccia(P(corda[0], corda[1]), P(corda[0], corda[1] - 32), 'rosso', 2.6));
  prims.push(scritta(100, 248, '', { chiave: 'fis.p4.tiro', corpo: 11, peso: 'normale' }));
  // Il magnete e la pallina di ferro, separati da un tratto d'aria.
  const [mx, my, mw, mh] = magnete;
  prims.push(rettangolo(mx, my, mw / 2, mh, 'pienoRosso', 'base', 1.8));
  prims.push(rettangolo(mx + mw / 2, my, mw / 2, mh, 'pieno', 'base', 1.8));
  prims.push(scritta(mx + mw / 4, my + mh / 2, 'N', { corpo: 14, tinta: 'rosso' }));
  prims.push(scritta(mx + (3 * mw) / 4, my + mh / 2, 'S', { corpo: 14, tinta: 'blu' }));
  prims.push({ t: 'cerchio', c: pallina.c, r: pallina.r, riempi: 'grigio', bordo: 'base', spessore: 1.4 });
  prims.push(freccia(pallina.c, P(mx + mw + 8, pallina.c.y), 'rosso', 2.6));
  prims.push(scritta(300, 124, '', { chiave: 'fis.p4.magnetica', corpo: 11, peso: 'normale' }));
  // La mela che cade dal ramo: nessuno la tocca, eppure la Terra la tira giù.
  prims.push(segmento(P(232, 150), P(330, 150), 'ocra', 4));
  prims.push(segmento(P(mela.c.x, 150), P(mela.c.x, mela.c.y - mela.r), 'tenue', 1.2, true));
  prims.push({ t: 'cerchio', c: mela.c, r: mela.r, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6 });
  prims.push(freccia(mela.c, P(mela.c.x, mela.c.y + 40), 'rosso', 2.6));
  prims.push(...suolo(214, 388, terra2));
  prims.push(scritta(300, 260, '', { chiave: 'fis.p4.pesoMela', corpo: 11, peso: 'normale' }));
  registra('fis-p4-contatto', fig(400, 272, prims, 'fis.p4.contattoDid'));
}

// Lezione 5: il peso punta sempre verso il centro della Terra. La sezione della Terra, con quattro
// corpi uguali appoggiati in quattro luoghi: le frecce del peso, prolungate, si incontrano nel centro.
export const TERRA = { c: P(200, 160), r: 100, pallina: 5, freccia: 34 };
export const angoloLuogo = (lat: number, lato: number): number => (lato > 0 ? lat : 180 - lat);
{
  const { c, r, pallina, freccia: lunga } = TERRA;
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c, r, riempi: 'pieno', bordo: 'blu', spessore: 2 });
  const punta = (gradi: number, raggio: number): Punto => {
    const a = (gradi * Math.PI) / 180;
    return P(d1(c.x + raggio * Math.cos(a)), d1(c.y - raggio * Math.sin(a)));
  };
  for (const l of DATI_P4A.peso.luoghi) {
    const ang = angoloLuogo(l.lat, l.lato);
    const corpo = punta(ang, r + pallina);
    const fine = punta(ang, r + pallina - lunga);
    prims.push(segmento(fine, c, 'tenue', 1.2, true));
    prims.push({ t: 'cerchio', c: corpo, r: pallina, riempi: 'pienoOcra', bordo: 'base', spessore: 1.4 });
    prims.push(freccia(corpo, fine, 'rosso', 2.6));
    const op = { chiave: l.chiave, corpo: 12 } as OpScritta;
    if (l.lat === 90) prims.push(scritta(c.x, c.y - r - 30, '', op));
    else if (l.lat === -90) prims.push(scritta(c.x + 12, c.y + r + pallina + 7, '', { ...op, ancora: 'inizio' }));
    else if (l.lato < 0) prims.push(scritta(corpo.x - 10, corpo.y, '', { ...op, ancora: 'fine' }));
    else prims.push(scritta(corpo.x + 10, corpo.y - 12, l.testo ?? '', { ...op, ancora: 'inizio' }));
  }
  prims.push({ t: 'cerchio', c, r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
  prims.push(scritta(c.x + 10, c.y + 16, '', { chiave: 'fis.p4.centro', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(200, 296, '', { chiave: 'fis.p4.giuCentro', corpo: 11, tinta: 'rosso' }));
  registra('fis-p4-peso', fig(400, 308, prims, 'fis.p4.pesoDid'));
}
