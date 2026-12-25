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
import { piano } from './piano';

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

// ---------------------------------------------------------------------------
// Lezioni 6–10 della parte 4: massa e peso, forza elastica, legge di Hooke, attrito, forza normale.
// ---------------------------------------------------------------------------

export const DATI_P4B = {
  // Lezione 6: lo stesso blocco di 10 kg, spinto con 50 N su una superficie senza attrito, sulla Terra e sulla Luna.
  // Peso m · g con g = 9,81 N/kg (Terra) e 1,62 N/kg (Luna), come nella parte 2, lezione 5; la spinta
  // dà a = 50 : 10 = 5 m/s² in tutti e due i luoghi, perché la massa (l'inerzia) è la stessa (OpenStax 4.2).
  inerzia: { massa: 10, forza: 50, gTerra: 9.81, gLuna: 1.62, pxN: 1.2 },
  // Lezione 7: una molla con k = 2 N/cm, tirata di 3 cm e compressa di 2 cm; la forza elastica è opposta alla
  // deformazione e vale 6 N e 4 N; la mano, in equilibrio, spinge o tira con la stessa forza.
  elastica: { k: 2, tirata: 3, compressa: 2 },
  // Lezione 8: due molle misurate con 2, 4, 6, 8 cm di allungamento: A con k = 1 N/cm, B con k = 0,5 N/cm.
  hooke: { molle: [{ nome: 'A', k: 1, tinta: 'blu' as Tinta }, { nome: 'B', k: 0.5, tinta: 'rosso' as Tinta }], misure: [2, 4, 6, 8] },
  // Lezione 9: una cassa di legno di 5 kg su un pavimento di legno, g ≈ 10 N/kg: forza normale 50 N; coefficienti
  // legno su legno 0,5 (statico) e 0,3 (dinamico), OpenStax, tabella 5.1: attrito massimo 25 N, poi 15 N.
  attrito: { massa: 5, g: 10, muS: 0.5, muD: 0.3, fMax: 40 },
  // Lezione 10: lo stesso blocco di 2 kg (peso 20 N con g ≈ 10 N/kg) fermo sul tavolo, spinto in giù con 10 N,
  // tirato in su con 10 N: la forza normale vale 20, 30 e 10 N.
  normale: { massa: 2, g: 10, extra: 10, casi: [0, 1, -1] },
};

// Una legenda in fondo alle figure delle forze: un trattino colorato e il nome della forza.
function legenda(y: number, voci: [Tinta, string][], x0 = 20, passo = 128): Prim[] {
  const out: Prim[] = [];
  voci.forEach(([tinta, chiave], i) => {
    const x = x0 + i * passo;
    out.push(freccia(P(x, y), P(x + 22, y), tinta, 2.4));
    out.push(scritta(x + 30, y, '', { chiave, corpo: 11, peso: 'normale', ancora: 'inizio' }));
  });
  return out;
}

// Lezione 6: massa e peso. Lo stesso blocco sulla Terra e sulla Luna, su una superficie senza attrito: il peso (blu)
// cambia, la spinta di 50 N (rosso) dà la stessa accelerazione, perché la massa (l'inerzia) è la stessa. Le frecce sono
// in scala, 1,2 punti per newton; il peso parte dal centro del blocco. La forza normale non c'è: arriva nella lezione 10.
export const INERZIA = { centri: [100, 300], y: 80, largo: 36, alto: 14, divisore: 200 };
{
  const { massa, forza, gTerra, gLuna, pxN } = DATI_P4B.inerzia;
  const { centri, y, largo, alto, divisore } = INERZIA;
  const prims: Prim[] = [];
  prims.push(segmento(P(divisore, 8), P(divisore, 236), 'tenue', 1.2, true));
  [[gTerra, 'fis.p2.terra'], [gLuna, 'fis.p2.luna']].forEach(([g, nome], i) => {
    const x = centri[i];
    const peso = (g as number) * massa;
    const sx = x - largo / 2;
    prims.push(scritta(x, 18, '', { chiave: nome as string, corpo: 13 }));
    prims.push(segmento(P(x - 84, y + alto / 2), P(x + 84, y + alto / 2), 'tenue', 2.4));
    prims.push(rettangolo(sx, y - alto / 2, largo, alto, 'pienoOcra', 'ocra', 1.6));
    prims.push(scritta(x, y - alto / 2 - 10, `${massa} kg`, { corpo: 11 }));
    prims.push(freccia(P(x, y), P(x, y + peso * pxN), 'blu', 2.6));
    prims.push(scritta(x + 8, y + peso * pxN, `≈ ${Math.round(peso)} N`, { corpo: 11, tinta: 'blu', ancora: 'inizio' }));
    prims.push(freccia(P(sx - forza * pxN, y), P(sx, y), 'rosso', 2.6));
    prims.push(scritta(sx - (forza * pxN) / 2, y - 12, `${forza} N`, { corpo: 11, tinta: 'rosso' }));
    prims.push(scritta(x, 226, '', { chiave: 'fis.p4.aInerzia', corpo: 11, tinta: 'rosso' }));
  });
  prims.push(...legenda(254, [['blu', 'fis.p4.legPeso'], ['rosso', 'fis.p4.legSpinta']], 60, 170));
  registra('fis-p4-inerzia', fig(400, 270, prims, 'fis.p4.inerziaDid'));
}

// Lezione 7: la forza elastica. La stessa molla a riposo, tirata di 3 cm e compressa di 2 cm: la forza elastica (blu)
// è sempre opposta alla deformazione e grande in proporzione; la mano (rosso) la equilibra. Il nome di ogni riga sta
// sopra a sinistra; un trattino tratteggiato segna in ogni riga dove sta il blocco a riposo.
export const ELASTICA = { muro: 40, riposo: 200, righe: [58, 144, 230], pxCm: 20, lato: 24, pxN: 8 };
{
  const { k, tirata, compressa } = DATI_P4B.elastica;
  const { muro, riposo, righe, pxCm, lato, pxN } = ELASTICA;
  const prims: Prim[] = [];
  prims.push(segmento(P(muro, righe[0] - 26), P(muro, righe[2] + 26), 'base', 2.4));
  for (let y = righe[0] - 22; y < righe[2] + 22; y += 11) prims.push(segmento(P(muro, y), P(muro - 6, y + 6), 'tenue', 1.2));
  const casi: [number, string][] = [[0, 'fis.p4.aRiposo'], [tirata, 'fis.p4.tirata'], [-compressa, 'fis.p4.compressa']];
  casi.forEach(([cm, chiave], i) => {
    const y = righe[i];
    const x = riposo + cm * pxCm;
    prims.push(scritta(muro + 12, y - 38, '', { chiave, corpo: 11, peso: 'normale', ancora: 'inizio' }));
    prims.push(segmento(P(riposo, y - 18), P(riposo, y + 18), 'tenue', 1.2, true));
    prims.push(molla(muro, x, y, 12, 7));
    prims.push(rettangolo(x, y - lato / 2, lato, lato, 'pieno', 'blu', 1.6));
    if (cm === 0) return;
    const forza = Math.abs(cm) * k;
    const verso = cm > 0 ? 1 : -1;
    // La mano tira (verso destra) o spinge (verso sinistra) sulla faccia destra del blocco.
    const faccia = x + lato;
    const lontano = faccia + forza * pxN;
    if (verso > 0) prims.push(freccia(P(faccia, y), P(lontano, y), 'rosso', 2.6));
    else prims.push(freccia(P(lontano, y), P(faccia, y), 'rosso', 2.6));
    prims.push(scritta(lontano + 6, y, `${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    // La forza elastica sul blocco, sopra la molla: verso il muro se tirata, via dal muro se compressa.
    const c = x + lato / 2;
    const yf = y - lato / 2 - 8;
    prims.push(freccia(P(c, yf), P(c - verso * forza * pxN, yf), 'blu', 2.6));
    prims.push(scritta(c - (verso * forza * pxN) / 2, yf - 12, `${forza} N`, { corpo: 11, tinta: 'blu' }));
    // La quota va sempre da sinistra a destra, così il numero sta sotto la riga e non dentro il blocco.
    const [q0, q1] = [Math.min(riposo, x), Math.max(riposo, x)];
    prims.push({ t: 'quota', da: P(q0, y + lato / 2 + 4), a: P(q1, y + lato / 2 + 4), testo: `${Math.abs(cm)} cm`, tinta: 'tenue', scarto: 10, corpo: 10 });
  });
  prims.push(...legenda(280, [['blu', 'fis.p4.legElastica'], ['rosso', 'fis.p4.legMano']], 40, 170));
  registra('fis-p4-elastica', fig(400, 294, prims, 'fis.p4.elasticaDid'));
}

// Lezione 8: la legge di Hooke. Le misure di due molle: forza in funzione dell'allungamento, due rette per l'origine.
// La pendenza è la costante elastica: A è più rigida di B. Le lettere stanno a destra della fine di ogni retta.
export const HOOKE_SCRITTE = [{ lettera: 'A', chiave: 'fis.p4.kA', posK: [3.2, 5.6] as [number, number], ancora: 'fine' as const }, { lettera: 'B', chiave: 'fis.p4.kB', posK: [6.6, 1.9] as [number, number], ancora: 'inizio' as const }];
{
  const { molle, misure } = DATI_P4B.hooke;
  const g = piano(400, 290, { xmin: 0, xmax: 10, ymin: 0, ymax: 10, passoX: 2, passoY: 2, nomeX: 'Δl (cm)', nomeY: 'F (N)', griglia: false, margine: { sx: 62, dx: 80 } });
  // Il triangolo della pendenza sulla molla A: 2 N in 2 cm.
  g.segmento(4, 4, 6, 4, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  g.segmento(6, 4, 6, 6, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  const fini: [number, number][] = [];
  for (const m of molle) {
    const fine = Math.min(10, 10 / m.k);
    fini.push([fine, m.k * fine]);
    g.segmento(0, 0, fine, m.k * fine, { tinta: m.tinta, spessore: 3 });
    for (const x of misure) g.punto(x, m.k * x, { tinta: m.tinta, r: 3.5 });
  }
  const prims: Prim[] = [...g.prims];
  HOOKE_SCRITTE.forEach((h, i) => {
    const p = g.P(fini[i][0], fini[i][1]);
    prims.push(scritta(p.x + 12, p.y, h.lettera, { corpo: 14, tinta: molle[i].tinta, ancora: 'inizio' }));
    const q = g.P(h.posK[0], h.posK[1]);
    prims.push(scritta(q.x, q.y, '', { chiave: h.chiave, corpo: 12, tinta: molle[i].tinta, ancora: h.ancora }));
  });
  const base = g.P(5, 4);
  prims.push(scritta(base.x, base.y + 12, '2 cm', { corpo: 11, tinta: 'tenue', peso: 'normale' }));
  const latoP = g.P(6, 5);
  prims.push(scritta(latoP.x + 8, latoP.y, '2 N', { corpo: 11, tinta: 'tenue', peso: 'normale', ancora: 'inizio' }));
  registra('fis-p4-hooke', fig(400, 290, prims, 'fis.p4.hookeDid'));
}

// Lezione 9: la forza di attrito. Si spinge una cassa ferma con una forza F che cresce: finché la cassa resta ferma
// l'attrito statico f è uguale a F, fino a 25 N (μs · N); poi la cassa parte e l'attrito dinamico resta 15 N (μd · N).
export const ATTRITO_SCRITTE = { statico: [2, 22] as [number, number], dinamico: [40, 11.5] as [number, number] };
{
  const { massa, g: gg, muS, muD, fMax } = DATI_P4B.attrito;
  const normale = massa * gg;
  const sMax = muS * normale;
  const din = muD * normale;
  const g = piano(400, 290, { xmin: 0, xmax: fMax, ymin: 0, ymax: 30, passoX: 10, passoY: 5, nomeX: 'F (N)', nomeY: 'f (N)', griglia: false, margine: { sx: 56, dx: 70 } });
  g.segmento(0, 0, sMax, sMax, { tinta: 'blu', spessore: 3 });
  g.segmento(sMax, sMax, sMax, din, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  g.segmento(sMax, din, fMax, din, { tinta: 'rosso', spessore: 3 });
  g.punto(sMax, sMax, { tinta: 'blu', r: 4 });
  const prims: Prim[] = [...g.prims];
  const st = g.P(ATTRITO_SCRITTE.statico[0], ATTRITO_SCRITTE.statico[1]);
  prims.push(scritta(st.x, st.y, '', { chiave: 'fis.p4.statico', corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  const di = g.P(ATTRITO_SCRITTE.dinamico[0], ATTRITO_SCRITTE.dinamico[1]);
  prims.push(scritta(di.x, di.y, '', { chiave: 'fis.p4.dinamico', corpo: 12, tinta: 'rosso', ancora: 'fine' }));
  const cima = g.P(sMax, sMax);
  prims.push(scritta(cima.x + 10, cima.y - 10, `${sMax} N`, { corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  const fondo = g.P(fMax, din);
  prims.push(scritta(fondo.x - 2, fondo.y - 12, `${din} N`, { corpo: 11, tinta: 'rosso', ancora: 'fine' }));
  registra('fis-p4-attrito', fig(400, 290, prims, 'fis.p4.attritoDid'));
}

// Lezione 10: la forza normale. Lo stesso blocco di 2 kg in tre casi: fermo sul tavolo, spinto in giù, tirato in su.
// La forza normale (verde) cambia: 20, 30 e 10 N; le frecce sono in scala (2,5 punti per newton).
export const NORMALE = { centri: [67, 200, 333], y: 130, largo: 30, alto: 20, pxN: 2.5, divisori: [133, 267], scarto: 9 };
{
  const { massa, g: gg, extra, casi } = DATI_P4B.normale;
  const { centri, y, largo, alto, pxN, divisori, scarto } = NORMALE;
  const peso = massa * gg;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, 232), 'tenue', 1.2, true));
  const titoli = ['fis.p4.sulTavolo', 'fis.p4.spinto', 'fis.p4.tirato'];
  casi.forEach((c, i) => {
    const x = centri[i];
    const n = peso + c * extra;
    prims.push(scritta(x, 18, '', { chiave: titoli[i], corpo: 11 }));
    prims.push(segmento(P(x - 50, y + alto / 2), P(x + 50, y + alto / 2), 'ocra', 3));
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, 'pienoOcra', 'ocra', 1.6));
    prims.push(freccia(P(x, y), P(x, y + peso * pxN), 'blu', 2.6));
    prims.push(freccia(P(x, y), P(x, y - n * pxN), 'verde', 2.6));
    prims.push(scritta(x - 8, y + peso * pxN - 4, `${peso} N`, { corpo: 11, tinta: 'blu', ancora: 'fine' }));
    prims.push(scritta(x - 8, y - n * pxN + 4, `${n} N`, { corpo: 11, tinta: 'verde', ancora: 'fine' }));
    if (c !== 0) {
      // La mano spinge in giù sulla faccia di sopra, oppure il filo tira in su: la freccia rossa tocca la faccia di sopra.
      const xr = x + scarto;
      const top = y - alto / 2;
      if (c > 0) prims.push(freccia(P(xr, top - extra * pxN), P(xr, top), 'rosso', 2.6));
      else {
        prims.push(segmento(P(xr, top), P(xr, top - extra * pxN - 18), 'base', 1.4));
        prims.push(freccia(P(xr, top), P(xr, top - extra * pxN), 'rosso', 2.6));
      }
      prims.push(scritta(xr + 8, top - extra * pxN / 2 - (c > 0 ? 0 : 0), `${extra} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    }
  });
  prims.push(...legenda(254, [['blu', 'fis.p4.legPeso'], ['verde', 'fis.p4.legNormale'], ['rosso', 'fis.p4.legManoFilo']]));
  registra('fis-p4-normale', fig(400, 270, prims, 'fis.p4.normaleDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 11–15 della parte 4: forze equilibrate, principio d'inerzia, secondo e terzo principio, le tre leggi.
// ---------------------------------------------------------------------------

export const DATI_P4C = {
  // Lezione 11: tre corpi con risultante zero, ognuno con la sua scala (punti per newton): due squadre che tirano la fune
  // con 300 N, una lampada di 20 N appesa a un filo, un'auto a velocità costante con forza motrice e resistenze di 500 N.
  equilibrio: { fune: 300, pxFune: 0.25, lampada: 20, pxLampada: 2, auto: 500, pxAuto: 0.12 },
  // Lezione 12: lo stesso disco lanciato a 4 m/s, fotografato a 0, 2 e 4 s. Sul ghiaccio liscio nessuna forza in
  // orizzontale: velocità costante, 8 m ogni 2 s. Sul tappeto l'attrito lo frena di 1 m/s²: x = 4t − t²/2, cioè 0, 6, 8 m,
  // e a 4 s è fermo (v = 4 − 4 = 0). Il principio d'inerzia: LEIFIphysik, OpenStax 4.2.
  inerzia: { v0: 4, frenata: 1, tempi: [0, 2, 4], pxMetro: 20, pxV: 6, pxAttrito: 24 },
  // Lezione 13: l'accelerazione in funzione della forza risultante per due masse, a = F : m (OpenStax 4.3, LEIFIphysik).
  secondo: { masse: [{ m: 2, tinta: 'blu' as Tinta }, { m: 4, tinta: 'rosso' as Tinta }], forze: [4, 8, 12, 16, 20], confronto: 12 },
  // Lezione 14: due pattinatori si spingono, A di 40 kg e B di 80 kg: forze di 120 N uguali e opposte, su corpi diversi
  // (LEIFIphysik, OpenStax 4.4); accelerazioni 120 : 40 = 3 m/s² e 120 : 80 = 1,5 m/s².
  terzo: { mA: 40, mB: 80, forza: 120, pxN: 0.8 },
};

// Lezione 11: le forze equilibrate. In ogni riquadro due forze uguali e opposte sullo stesso corpo: risultante zero.
export const EQUILIBRIO = { nodo: P(100, 80), lampada: P(300, 82), rLampada: 10, soffitto: 32, auto: { x: 150, y: 222, largo: 100, alto: 22 }, strada: 250, separa: 160 };
{
  const { fune, pxFune, lampada, pxLampada, auto, pxAuto } = DATI_P4C.equilibrio;
  const { nodo, lampada: L, rLampada, soffitto, auto: A, strada, separa } = EQUILIBRIO;
  const prims: Prim[] = [];
  prims.push(segmento(P(200, 8), P(200, separa - 8), 'tenue', 1.2, true));
  prims.push(segmento(P(10, separa), P(390, separa), 'tenue', 1.2, true));
  // Il tiro alla fune: la fune, il nodo e due forze di 300 N.
  prims.push(scritta(100, 16, '', { chiave: 'fis.p4.fune', corpo: 12 }));
  prims.push(segmento(P(14, nodo.y), P(186, nodo.y), 'ocra', 2));
  const sx = nodo.x - fune * pxFune;
  const dx = nodo.x + fune * pxFune;
  prims.push(freccia(nodo, P(sx, nodo.y), 'rosso', 2.6));
  prims.push(freccia(nodo, P(dx, nodo.y), 'blu', 2.6));
  prims.push({ t: 'cerchio', c: nodo, r: 4, riempi: 'base', bordo: 'base', spessore: 1 });
  prims.push(scritta((sx + nodo.x) / 2, nodo.y - 16, `${fune} N`, { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta((dx + nodo.x) / 2, nodo.y - 16, `${fune} N`, { corpo: 11, tinta: 'blu' }));
  prims.push(scritta(100, 128, '', { chiave: 'fis.p4.risZero', corpo: 11, tinta: 'verde' }));
  // La lampada appesa: il filo tira in su, il peso tira in giù.
  prims.push(scritta(300, 16, '', { chiave: 'fis.p4.lampada', corpo: 12 }));
  prims.push(segmento(P(262, soffitto), P(338, soffitto), 'base', 2.4));
  for (let x = 266; x < 338; x += 9) prims.push(segmento(P(x, soffitto), P(x + 6, soffitto - 6), 'tenue', 1.2));
  prims.push(segmento(P(L.x, soffitto), P(L.x, L.y - rLampada), 'base', 1.4));
  prims.push({ t: 'cerchio', c: L, r: rLampada, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 });
  const su = L.y - lampada * pxLampada;
  const giu = L.y + lampada * pxLampada;
  prims.push(freccia(P(L.x + 4, L.y), P(L.x + 4, su), 'verde', 2.6));
  prims.push(freccia(P(L.x - 4, L.y), P(L.x - 4, giu), 'blu', 2.6));
  prims.push(scritta(L.x + 14, su + 8, '', { chiave: 'fis.p4.filo', corpo: 11, tinta: 'verde', ancora: 'inizio', peso: 'normale' }));
  prims.push(scritta(L.x + 14, su + 22, `${lampada} N`, { corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(L.x - 14, giu - 22, '', { chiave: 'fis.p4.legPeso', corpo: 11, tinta: 'blu', ancora: 'fine', peso: 'normale' }));
  prims.push(scritta(L.x - 14, giu - 8, `${lampada} N`, { corpo: 11, tinta: 'blu', ancora: 'fine' }));
  prims.push(scritta(300, 142, '', { chiave: 'fis.p4.risZero', corpo: 11, tinta: 'verde' }));
  // L'auto a velocità costante: forza motrice in avanti, attrito e aria indietro.
  prims.push(scritta(200, 178, '', { chiave: 'fis.p4.autoCostante', corpo: 12 }));
  prims.push(segmento(P(30, strada), P(370, strada), 'base', 2.4));
  prims.push(rettangolo(A.x, A.y, A.largo, A.alto, 'pieno', 'blu', 1.6));
  prims.push(rettangolo(A.x + 22, A.y - 16, 56, 16, 'pieno', 'blu', 1.6));
  for (const x of [A.x + 22, A.x + A.largo - 22]) prims.push({ t: 'cerchio', c: P(x, strada - 6), r: 6, riempi: 'grigio', bordo: 'base', spessore: 1.2 });
  const yA = A.y + A.alto / 2;
  const avanti = A.x + A.largo + auto * pxAuto;
  const indietro = A.x - auto * pxAuto;
  prims.push(freccia(P(A.x + A.largo, yA), P(avanti, yA), 'rosso', 2.6));
  prims.push(freccia(P(A.x, yA), P(indietro, yA), 'ocra', 2.6));
  prims.push(scritta((A.x + A.largo + avanti) / 2, yA - 14, `${auto} N`, { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta((A.x + indietro) / 2, yA - 14, `${auto} N`, { corpo: 11, tinta: 'ocra' }));
  prims.push(scritta((A.x + A.largo + avanti) / 2, strada + 14, '', { chiave: 'fis.p4.forzaMotrice', corpo: 11, tinta: 'rosso', peso: 'normale' }));
  prims.push(scritta((A.x + indietro) / 2, strada + 14, '', { chiave: 'fis.p4.attritoAria', corpo: 11, tinta: 'ocra', peso: 'normale' }));
  prims.push(scritta(200, 290, '', { chiave: 'fis.p4.risZero', corpo: 11, tinta: 'verde' }));
  registra('fis-p4-equilibrio', fig(400, 304, prims, 'fis.p4.equilibrioDid'));
}

// Lezione 12: il principio d'inerzia. Lo stesso disco a 0, 2 e 4 s: sul ghiaccio tratti uguali (velocità costante),
// sul tappeto tratti sempre più corti finché si ferma. Velocità in verde, attrito in rosso.
export const GHIACCIO = { x0: 40, righe: [72, 182], r: 9, superficie: 11 };
{
  const { v0, frenata, tempi, pxMetro, pxV, pxAttrito } = DATI_P4C.inerzia;
  const { x0, righe, r, superficie } = GHIACCIO;
  const prims: Prim[] = [];
  const casi: [string, (t: number) => number, (t: number) => number, Tinta, Tinta][] = [
    ['fis.p4.ghiaccio', (t) => v0 * t, () => v0, 'pieno', 'blu'],
    ['fis.p4.tappeto', (t) => v0 * t - (frenata * t * t) / 2, (t) => v0 - frenata * t, 'pienoOcra', 'ocra'],
  ];
  casi.forEach(([chiave, x, v, riempi, bordo], i) => {
    const y = righe[i];
    prims.push(scritta(200, y - 54, '', { chiave, corpo: 12 }));
    prims.push(segmento(P(20, y + superficie), P(380, y + superficie), bordo, i === 0 ? 1.6 : 3));
    tempi.forEach((t, k) => {
      const cx = x0 + x(t) * pxMetro;
      prims.push(scritta(cx, y - 24, `${t} s`, { corpo: 11 }));
      prims.push({ t: 'cerchio', c: P(cx, y), r, riempi, bordo, spessore: 1.6 });
      const vel = v(t);
      if (vel > 0) prims.push(freccia(P(cx + r, y), P(cx + r + vel * pxV, y), 'verde', 2.2));
      if (i === 1 && vel > 0) prims.push(freccia(P(cx - r, y), P(cx - r - pxAttrito, y), 'rosso', 2.2));
      if (i === 1 && vel === 0) prims.push(scritta(cx + r + 6, y, '', { chiave: 'fis.p4.fermo', corpo: 11, ancora: 'inizio', peso: 'normale' }));
      if (k > 0) {
        const prima = x0 + x(tempi[k - 1]) * pxMetro;
        prims.push(scritta((prima + cx) / 2, y + superficie + 14, `${x(t) - x(tempi[k - 1])} m`, { corpo: 11, tinta: 'tenue', peso: 'normale' }));
      }
    });
  });
  prims.push(...legenda(242, [['verde', 'fis.p4.legVelocita'], ['rosso', 'fis.p4.legAttrito']], 60, 170));
  registra('fis-p4-ghiaccio', fig(400, 258, prims, 'fis.p4.ghiaccioDid'));
}

// Lezione 13: il secondo principio. a = F : m per 2 kg e 4 kg: rette per l'origine; con la stessa forza di 12 N la massa
// doppia prende metà accelerazione (6 e 3 m/s²).
{
  const { masse, forze, confronto } = DATI_P4C.secondo;
  const g = piano(400, 290, { xmin: 0, xmax: 20, ymin: 0, ymax: 10, passoX: 4, passoY: 2, nomeX: 'F (N)', nomeY: 'a (m/s²)', griglia: false, margine: { sx: 76, dx: 70 } });
  const alto = confronto / masse[0].m;
  const basso = confronto / masse[1].m;
  g.segmento(confronto, basso, confronto, alto, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  for (const { m, tinta } of masse) {
    g.segmento(0, 0, 20, 20 / m, { tinta, spessore: 3 });
    for (const f of forze) g.punto(f, f / m, { tinta, r: 3.5 });
  }
  const prims: Prim[] = [...g.prims];
  for (const { m, tinta } of masse) {
    const fine = g.P(20, 20 / m);
    prims.push(scritta(fine.x + 10, fine.y, `${m} kg`, { corpo: 12, tinta, ancora: 'inizio' }));
    const p = g.P(confronto, confronto / m);
    prims.push(scritta(p.x + 8, p.y + 11, `${confronto / m} m/s²`, { corpo: 11, tinta, ancora: 'inizio' }));
  }
  registra('fis-p4-secondo', fig(400, 290, prims, 'fis.p4.secondoDid'));
}

// Lezione 14: il terzo principio. A spinge B e B spinge A: due forze di 120 N uguali e opposte, ognuna su un corpo diverso,
// disegnate dal punto di contatto. Con masse diverse, accelerazioni diverse.
export const TERZO = { contatto: 160, suolo: 124, A: { largo: 50, alto: 60 }, B: { largo: 70, alto: 80 }, yF: 109 };
{
  const { mA, mB, forza, pxN } = DATI_P4C.terzo;
  const { contatto, suolo, A, B, yF } = TERZO;
  const prims: Prim[] = [];
  prims.push(segmento(P(20, suolo), P(380, suolo), 'tenue', 2.4));
  prims.push(rettangolo(contatto - A.largo, suolo - A.alto, A.largo, A.alto, undefined, 'rosso', 1.8));
  prims.push(rettangolo(contatto, suolo - B.alto, B.largo, B.alto, undefined, 'blu', 1.8));
  prims.push(scritta(contatto - A.largo / 2, suolo - A.alto + 14, 'A', { corpo: 13, tinta: 'rosso' }));
  prims.push(scritta(contatto - A.largo / 2, suolo - A.alto + 30, `${mA} kg`, { corpo: 11, peso: 'normale' }));
  prims.push(scritta(contatto + B.largo / 2, suolo - B.alto + 14, 'B', { corpo: 13, tinta: 'blu' }));
  prims.push(scritta(contatto + B.largo / 2, suolo - B.alto + 30, `${mB} kg`, { corpo: 11, peso: 'normale' }));
  const sx = contatto - forza * pxN;
  const dx = contatto + forza * pxN;
  // La forza di B su A agisce su A (rossa, verso sinistra); quella di A su B agisce su B (blu, verso destra).
  prims.push(freccia(P(contatto, yF), P(sx, yF), 'rosso', 2.6));
  prims.push(freccia(P(contatto, yF), P(dx, yF), 'blu', 2.6));
  prims.push(scritta(sx - 6, yF - 14, '', { chiave: 'fis.p4.bSuA', corpo: 11, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta(sx - 6, yF + 1, `${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta(dx + 6, yF - 14, '', { chiave: 'fis.p4.aSuB', corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(dx + 6, yF + 1, `${forza} N`, { corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  prims.push(scritta(100, suolo + 26, '', { chiave: 'fis.p4.accA', corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(300, suolo + 26, '', { chiave: 'fis.p4.accB', corpo: 11, tinta: 'blu' }));
  registra('fis-p4-terzo', fig(400, 168, prims, 'fis.p4.terzoDid'));
}

// Lezione 15: le tre leggi in tre riquadri: risultante zero e velocità costante; una forza e un'accelerazione nello stesso
// verso; due forze uguali e opposte su due corpi che si toccano.
export const LEGGI = { centri: [68, 200, 332], divisori: [134, 266], y: 86, largo: 34, alto: 24, lung: 30 };
{
  const { centri, divisori, y, largo, alto, lung } = LEGGI;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, 158), 'tenue', 1.2, true));
  ['fis.p4.legge1', 'fis.p4.legge2', 'fis.p4.legge3'].forEach((k, i) => prims.push(scritta(centri[i], 18, '', { chiave: k, corpo: 12 })));
  // 1: due forze uguali e opposte sullo stesso corpo.
  const c1 = centri[0];
  prims.push(rettangolo(c1 - largo / 2, y - alto / 2, largo, alto, 'pieno', 'blu', 1.6));
  prims.push(freccia(P(c1 - largo / 2, y), P(c1 - largo / 2 - lung, y), 'rosso', 2.4));
  prims.push(freccia(P(c1 + largo / 2, y), P(c1 + largo / 2 + lung, y), 'rosso', 2.4));
  prims.push(scritta(c1, 130, '', { chiave: 'fis.p4.risZero', corpo: 10, tinta: 'verde' }));
  prims.push(scritta(c1, 148, '', { chiave: 'fis.p4.vCostante', corpo: 10, peso: 'normale' }));
  // 2: una forza e l'accelerazione nello stesso verso.
  const c2 = centri[1];
  prims.push(rettangolo(c2 - largo / 2, y - alto / 2, largo, alto, 'pieno', 'blu', 1.6));
  prims.push(freccia(P(c2 + largo / 2, y), P(c2 + largo / 2 + lung + 10, y), 'rosso', 2.4));
  prims.push(freccia(P(c2 - 14, y - alto / 2 - 12), P(c2 + 18, y - alto / 2 - 12), 'verde', 1.8));
  prims.push(scritta(c2 + 32, y - alto / 2 - 12, 'a', { corpo: 12, tinta: 'verde', ancora: 'inizio', corsivo: true }));
  prims.push(scritta(c2 + largo / 2 + lung / 2 + 5, y + 14, 'F', { corpo: 12, tinta: 'rosso', corsivo: true }));
  prims.push(scritta(c2, 139, '', { chiave: 'fis.p4.aFm', corpo: 11, tinta: 'rosso' }));
  // 3: A e B si toccano; le due forze partono dal contatto, ognuna sul suo corpo.
  const c3 = centri[2];
  const yF = y + 6;
  prims.push(rettangolo(c3 - largo, y - alto / 2, largo, alto, undefined, 'rosso', 1.6));
  prims.push(rettangolo(c3, y - alto / 2, largo, alto, undefined, 'blu', 1.6));
  prims.push(scritta(c3 - largo / 2, y - 5, 'A', { corpo: 10, tinta: 'rosso' }));
  prims.push(scritta(c3 + largo / 2, y - 5, 'B', { corpo: 10, tinta: 'blu' }));
  prims.push(freccia(P(c3, yF), P(c3 - largo - 10, yF), 'rosso', 2.4));
  prims.push(freccia(P(c3, yF), P(c3 + largo + 10, yF), 'blu', 2.4));
  prims.push(scritta(c3, 139, '', { chiave: 'fis.p4.coppia', corpo: 10, peso: 'normale' }));
  registra('fis-p4-leggi', fig(400, 166, prims, 'fis.p4.leggiDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 16–20 della parte 4: la risultante, l'equilibrio dei corpi, il piano inclinato, la forza centripeta, le applicazioni.
// ---------------------------------------------------------------------------

export const DATI_P4D = {
  // Lezione 16: due forze perpendicolari di 30 N e 40 N danno 50 N (30² + 40² = 50²), con il parallelogramma e punta-coda
  // (LEIFIphysik « Kräfteaddition »; OpenStax 4.7, la chiatta spinta da due rimorchiatori).
  risultante: { f1: 30, f2: 40, pxN: 3 },
  // Lezione 17: un armadio alto il doppio della sua base si ribalta quando la verticale del baricentro esce dal punto di appoggio:
  // con base 40 e altezza 80 l'angolo limite è quello con tangente 40 : 80 (OpenStax 9.3).
  stabilita: { largo: 40, alto: 80, angoli: [15, (Math.atan(40 / 80) * 180) / Math.PI, 40] },
  // Lezione 18: un blocco di 10 kg su un piano lungo 5 m e alto 3 m (base 4 m): P = 100 N, componente parallela P · h : l = 60 N,
  // componente perpendicolare P · b : l = 80 N, uguale alla forza normale (LEIFIphysik « Kräfte an der schiefen Ebene »).
  piano: { massa: 10, g: 10, h: 3, b: 4, l: 5, pxMetro: 50, pxN: 0.8, t: 0.55 },
  // Lezione 19: una pallina di 0,5 kg gira a 4 m/s su una circonferenza di 2 m: F = m · v² : r = 4 N verso il centro
  // (LEIFIphysik « Zentripetalkraft », OpenStax 6.3).
  centripeta: { massa: 0.5, v: 4, r: 2, pxMetro: 50, pxN: 10, pxV: 12 },
  // Lezione 20: una ragazza di 50 kg su una bilancia in ascensore: Fₙ = m · (g + a) con a = +2, 0, −2 m/s² (OpenStax 4.7,
  // esempio della bilancia in ascensore, con g ≈ 10 N/kg).
  ascensore: { massa: 50, g: 10, a: 2, casi: [1, 0, -1], pxN: 0.07 },
};

// Lezione 16: la risultante di due forze perpendicolari, con la regola del parallelogramma e con il metodo punta-coda.
export const RISULTANTE = { origini: [P(40, 200), P(230, 200)], divisore: 200 };
{
  const { f1, f2, pxN } = DATI_P4D.risultante;
  const [o1, o2] = RISULTANTE.origini;
  const l1 = f1 * pxN;
  const l2 = f2 * pxN;
  const ris = Math.round(Math.hypot(f1, f2));
  const prims: Prim[] = [];
  prims.push(segmento(P(RISULTANTE.divisore, 8), P(RISULTANTE.divisore, 222), 'tenue', 1.2, true));
  prims.push(scritta(100, 16, '', { chiave: 'fis.p4.parallelogramma', corpo: 12 }));
  prims.push(scritta(300, 16, '', { chiave: 'fis.p4.puntaCoda', corpo: 12 }));
  // Il parallelogramma: le due forze partono dallo stesso punto, la diagonale è la risultante.
  prims.push(segmento(P(o1.x + l1, o1.y), P(o1.x + l1, o1.y - l2), 'tenue', 1.2, true));
  prims.push(segmento(P(o1.x, o1.y - l2), P(o1.x + l1, o1.y - l2), 'tenue', 1.2, true));
  prims.push(freccia(o1, P(o1.x + l1, o1.y), 'blu', 2.6));
  prims.push(freccia(o1, P(o1.x, o1.y - l2), 'verde', 2.6));
  prims.push(freccia(o1, P(o1.x + l1, o1.y - l2), 'rosso', 3));
  prims.push({ t: 'cerchio', c: o1, r: 3.5, riempi: 'base', bordo: 'base', spessore: 1 });
  prims.push(scritta(o1.x + l1 / 2, o1.y + 14, `${f1} N`, { corpo: 11, tinta: 'blu' }));
  prims.push(scritta(o1.x - 8, o1.y - l2 / 2, `${f2} N`, { corpo: 11, tinta: 'verde', ancora: 'fine' }));
  prims.push(scritta(o1.x + 30, o1.y - 72, `${ris} N`, { corpo: 11, tinta: 'rosso' }));
  // Punta-coda: la seconda forza parte dalla punta della prima; la risultante va dall'inizio della prima alla punta della seconda.
  const coda = P(o2.x + l1, o2.y);
  prims.push(freccia(o2, coda, 'blu', 2.6));
  prims.push(freccia(coda, P(coda.x, coda.y - l2), 'verde', 2.6));
  prims.push(freccia(o2, P(coda.x, coda.y - l2), 'rosso', 3));
  prims.push({ t: 'cerchio', c: o2, r: 3.5, riempi: 'base', bordo: 'base', spessore: 1 });
  prims.push(scritta(o2.x + l1 / 2, o2.y + 14, `${f1} N`, { corpo: 11, tinta: 'blu' }));
  prims.push(scritta(coda.x + 8, coda.y - l2 / 2, `${f2} N`, { corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(o2.x + 30, o2.y - 72, `${ris} N`, { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(200, 236, `${f1}² + ${f2}² = ${ris}²`, { corpo: 12 }));
  registra('fis-p4-risultante', fig(400, 250, prims, 'fis.p4.risultanteDid'));
}

// Lezione 17: lo stesso armadio inclinato di 15°, all'angolo limite e di 40°, attorno al suo spigolo in basso a destra.
// La verticale del baricentro (tratteggiata) cade a sinistra dello spigolo (torna diritto), sullo spigolo (al limite) o a destra
// (si ribalta).
export const STABILITA = { perni: [P(73, 140), P(206, 140), P(339, 140)], suolo: 140, divisori: [133, 267] };
export function ruotaAttorno(perno: Punto, dx: number, dy: number, gradi: number): Punto {
  const t = (gradi * Math.PI) / 180;
  return P(perno.x + dx * Math.cos(t) - dy * Math.sin(t), perno.y + dx * Math.sin(t) + dy * Math.cos(t));
}
{
  const { largo, alto, angoli } = DATI_P4D.stabilita;
  const { perni, suolo, divisori } = STABILITA;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, suolo + 30), 'tenue', 1.2, true));
  prims.push(segmento(P(10, suolo), P(390, suolo), 'base', 2.4));
  const chiavi = ['fis.p4.torna', 'fis.p4.limite', 'fis.p4.cade'];
  angoli.forEach((gradi, i) => {
    const perno = perni[i];
    const angoli4 = [[-largo, 0], [0, 0], [0, -alto], [-largo, -alto]].map(([dx, dy]) => ruotaAttorno(perno, dx, dy, gradi));
    prims.push({ t: 'poly', punti: angoli4.map((p) => P(d1(p.x), d1(p.y))), riempi: 'pieno', bordo: 'blu', spessore: 1.6, chiusa: true });
    const g = ruotaAttorno(perno, -largo / 2, -alto / 2, gradi);
    const gg = P(d1(g.x), d1(g.y));
    prims.push(segmento(gg, P(gg.x, suolo), 'rosso', 1.4, true));
    prims.push({ t: 'cerchio', c: gg, r: 4, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
    prims.push({ t: 'cerchio', c: perno, r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
    prims.push(scritta(perni[i].x - 6, suolo + 16, '', { chiave: chiavi[i], corpo: 11, tinta: i === 2 ? 'rosso' : 'base' }));
  });
  prims.push({ t: 'cerchio', c: P(150, suolo + 42), r: 4, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(scritta(160, suolo + 42, '', { chiave: 'fis.p4.baricentro', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  registra('fis-p4-stabilita', fig(400, 196, prims, 'fis.p4.stabilitaDid'));
}

// Lezione 18: il piano inclinato con base 4 m, altezza 3 m e lunghezza 5 m. Il peso del blocco (blu) si scompone in una componente
// parallela al piano (rossa) e una perpendicolare (viola); la forza normale (verde) è uguale e opposta a quest'ultima.
export const PIANO = { a: P(40, 230) };
{
  const { massa, g, h, b, l, pxMetro, pxN, t } = DATI_P4D.piano;
  const A = PIANO.a;
  const B = P(A.x + b * pxMetro, A.y);
  const C = P(B.x, A.y - h * pxMetro);
  const peso = massa * g;
  const par = (peso * h) / l;
  const perp = (peso * b) / l;
  const us = { x: b / l, y: -h / l };
  const n = { x: -h / l, y: -b / l };
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [A, B, C], bordo: 'ocra', spessore: 2, chiusa: true });
  prims.push({ t: 'angoloRetto', v: B, a: A, b: C, lato: 10, tinta: 'ocra' });
  const sul = P(A.x + t * (C.x - A.x), A.y + t * (C.y - A.y));
  const lato = 36;
  const Q = P(d1(sul.x + (n.x * lato) / 2), d1(sul.y + (n.y * lato) / 2));
  const v = (k1: number, k2: number) => P(d1(sul.x + us.x * k1 + n.x * k2), d1(sul.y + us.y * k1 + n.y * k2));
  prims.push({ t: 'poly', punti: [v(-lato / 2, 0), v(lato / 2, 0), v(lato / 2, lato), v(-lato / 2, lato)], riempi: 'pieno', bordo: 'blu', spessore: 1.6, chiusa: true });
  const tipP = P(Q.x, d1(Q.y + peso * pxN));
  const tipPar = P(d1(Q.x - us.x * par * pxN), d1(Q.y - us.y * par * pxN));
  const tipPerp = P(d1(Q.x - n.x * perp * pxN), d1(Q.y - n.y * perp * pxN));
  const tipN = P(d1(Q.x + n.x * perp * pxN), d1(Q.y + n.y * perp * pxN));
  prims.push(segmento(tipPar, tipP, 'tenue', 1.2, true));
  prims.push(segmento(tipPerp, tipP, 'tenue', 1.2, true));
  prims.push(freccia(Q, tipP, 'blu', 2.6));
  prims.push(freccia(Q, tipPar, 'rosso', 2.6));
  prims.push(freccia(Q, tipPerp, 'viola', 2.6));
  prims.push(freccia(Q, tipN, 'verde', 2.6));
  prims.push(scritta(tipP.x - 10, tipP.y + 6, `${peso} N`, { corpo: 11, tinta: 'blu', ancora: 'fine' }));
  prims.push(scritta(tipPar.x - 8, tipPar.y, `${par} N`, { corpo: 11, tinta: 'rosso', ancora: 'fine' }));
  prims.push(scritta(tipPerp.x + 8, tipPerp.y + 2, `${perp} N`, { corpo: 11, tinta: 'viola', ancora: 'inizio' }));
  prims.push(scritta(tipN.x - 8, tipN.y + 2, `${perp} N`, { corpo: 11, tinta: 'verde', ancora: 'fine' }));
  const lq = P(A.x + 0.8 * (C.x - A.x) + n.x * 24, A.y + 0.8 * (C.y - A.y) + n.y * 24);
  prims.push(scritta(lq.x, lq.y, `l = ${l} m`, { corpo: 11, tinta: 'ocra' }));
  prims.push(scritta(B.x + 8, (B.y + C.y) / 2, `h = ${h} m`, { corpo: 11, tinta: 'ocra', ancora: 'inizio' }));
  prims.push(scritta((A.x + B.x) / 2, A.y + 14, `b = ${b} m`, { corpo: 11, tinta: 'ocra' }));
  prims.push(...legenda(268, [['blu', 'fis.p4.legPeso'], ['rosso', 'fis.p4.legParallela']], 20, 190));
  prims.push(...legenda(288, [['verde', 'fis.p4.legNormale'], ['viola', 'fis.p4.legPerpendicolare']], 20, 190));
  registra('fis-p4-piano', fig(400, 300, prims, 'fis.p4.pianoDid'));
}

// Lezione 19: la forza centripeta. Vista dall'alto: la pallina gira in senso orario legata a un filo; in alto e a destra il filo
// la tira verso il centro (rosso) e la velocità è tangente (verde); a sinistra il filo è rotto e la pallina parte dritta.
export const GIRO = { centro: P(150, 150) };
{
  const { massa, v, r, pxMetro, pxN, pxV } = DATI_P4D.centripeta;
  const O = GIRO.centro;
  const R = r * pxMetro;
  const F = (massa * v * v) / r;
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c: O, r: R, bordo: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'cerchio', c: O, r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
  const posti: [Punto, { x: number; y: number }][] = [
    [P(O.x, O.y - R), { x: 1, y: 0 }],
    [P(O.x + R, O.y), { x: 0, y: 1 }],
  ];
  for (const [p, dir] of posti) {
    prims.push(segmento(O, p, 'base', 1.2));
    const verso = { x: (O.x - p.x) / R, y: (O.y - p.y) / R };
    prims.push(freccia(p, P(d1(p.x + verso.x * F * pxN), d1(p.y + verso.y * F * pxN)), 'rosso', 2.6));
    prims.push(freccia(p, P(d1(p.x + dir.x * v * pxV), d1(p.y + dir.y * v * pxV)), 'verde', 2.4));
    prims.push({ t: 'cerchio', c: p, r: 7, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 });
  }
  const sx = P(O.x - R, O.y);
  prims.push(segmento(sx, P(sx.x, 22), 'verde', 1.4, true));
  prims.push(freccia(P(sx.x, 60), P(sx.x, 40), 'verde', 2));
  prims.push({ t: 'cerchio', c: sx, r: 7, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 });
  prims.push(scritta(sx.x + 10, 30, '', { chiave: 'fis.p4.filoRotto', corpo: 11, ancora: 'inizio', peso: 'normale' }));
  const top = posti[0][0];
  prims.push(scritta(top.x + 10, top.y + 26, `${F} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(top.x + v * pxV + 6, top.y, `${v} m/s`, { corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  prims.push(scritta(top.x + 12, top.y - 16, '', { chiave: 'fis.p4.massa05', corpo: 11, ancora: 'inizio', peso: 'normale' }));
  prims.push(scritta((O.x + posti[1][0].x) / 2 + 10, O.y - 10, `r = ${r} m`, { corpo: 11 }));
  prims.push(scritta(330, 120, '', { chiave: 'fis.p4.calcoloCentripeta', corpo: 11, tinta: 'rosso' }));
  prims.push(...legenda(276, [['rosso', 'fis.p4.legForzaCentripeta'], ['verde', 'fis.p4.legVelocita']], 30, 190));
  registra('fis-p4-centripeta', fig(400, 290, prims, 'fis.p4.centripetaDid'));
}

// Lezione 20: una ragazza di 50 kg su una bilancia in ascensore. Il peso (blu) è sempre 500 N; la forza della bilancia (verde) vale
// 600 N quando l'ascensore accelera in su, 500 N a velocità costante e 400 N quando accelera in giù.
export const ASCENSORE = { centri: [67, 200, 333], divisori: [133, 267], cima: 42, fondo: 208, largo: 80, persona: { largo: 26, alto: 56 } };
{
  const { massa, g, a, casi, pxN } = DATI_P4D.ascensore;
  const { centri, divisori, cima, fondo, largo, persona } = ASCENSORE;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, fondo + 34), 'tenue', 1.2, true));
  const titoli = ['fis.p4.accSu', 'fis.p4.vCostante', 'fis.p4.accGiu'];
  casi.forEach((c, i) => {
    const x = centri[i];
    prims.push(scritta(x, 12, '', { chiave: titoli[i], corpo: 10, tinta: c === 0 ? 'base' : 'ocra' }));
    prims.push(scritta(x, 27, c === 0 ? 'a = 0' : `a = ${a} m/s²`, { corpo: 10, tinta: c === 0 ? 'base' : 'ocra', peso: 'normale' }));
    prims.push(rettangolo(x - largo / 2, cima, largo, fondo - cima, undefined, 'base', 2));
    prims.push(rettangolo(x - 20, fondo - 8, 40, 8, 'pienoVerde', 'verde', 1.4));
    const yP = fondo - 8 - persona.alto / 2;
    prims.push(rettangolo(x - persona.largo / 2, fondo - 8 - persona.alto, persona.largo, persona.alto, 'pieno', 'blu', 1.6));
    const peso = massa * g;
    const n = massa * (g + c * a);
    prims.push(freccia(P(x - 6, yP), P(x - 6, d1(yP + peso * pxN)), 'blu', 2.4));
    prims.push(freccia(P(x + 6, yP), P(x + 6, d1(yP - n * pxN)), 'verde', 2.4));
    if (c !== 0) {
      const ya = c > 0 ? 140 : 100;
      prims.push(freccia(P(x + largo / 2 + 8, ya), P(x + largo / 2 + 8, ya - c * 40), 'ocra', 2));
    }
    prims.push(scritta(x, fondo + 14, '', { chiave: 'fis.p4.bilancia', corpo: 10, peso: 'normale' }));
    prims.push(scritta(x, fondo + 28, `${n} N`, { corpo: 11, tinta: 'verde' }));
  });
  prims.push(...legenda(fondo + 50, [['blu', 'fis.p4.legPeso'], ['verde', 'fis.p4.legBilancia']], 40, 170));
  registra('fis-p4-ascensore', fig(400, fondo + 62, prims, 'fis.p4.ascensoreDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 4 (posizione 490): la mappa dei sei blocchi, come quelle delle parti 1, 2 e 3 (riquadri larghi 176;
// ogni nome di blocco ha al massimo 24 caratteri in ogni lingua).
// ---------------------------------------------------------------------------

export const MAPPA_P4 = {
  blocchi: [
    { chiave: 'fis.p4.bForze', lezioni: 'fis.p4.lezForze', numeri: [1, 2, 3, 4, 5], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p4.bMolle', lezioni: 'fis.p4.lezMolle', numeri: [6, 7, 8, 9, 10], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p4.bNewton', lezioni: 'fis.p4.lezNewton', numeri: [11, 12, 13, 14, 15], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p4.bEquilibrio', lezioni: 'fis.p4.lezEquilibrio', numeri: [16, 17], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p4.bPiano', lezioni: 'fis.p4.lezPiano', numeri: [18, 19], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p4.bApplicazioni', lezioni: 'fis.p4.lezApplicazioni', numeri: [20], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P4;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p4.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p4-mappa', fig(400, 340, prims, 'fis.p4.mappaDid'));
}
