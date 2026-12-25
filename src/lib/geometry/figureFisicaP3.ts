// Le figure del corso completo di fisica, parte 3 « Cinematica: lo studio del movimento »
// (fis-p3-* nelle lezioni, es-fis-p3-* negli esercizi).
//
// Stesse regole delle parti 1 e 2:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p3.*); numeri interi e simboli restano testo,
//    i numeri con la virgola stanno nelle chiavi, scritti come li scrive ogni lingua;
//  · le misure disegnate sono vere: le posizioni stanno sul loro punto dell'asse, i tratti del
//    percorso sono in scala;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P3A, così i test li rileggono.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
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

// I dati delle figure delle lezioni 1–5, riletti dai test.
export const DATI_P3A = {
  // Lezione 1: lo stesso carrello fotografato una volta al secondo; la sua distanza dall'albero cresce.
  moto: { tempi: [0, 1, 2, 3], distanze: [2, 6, 10, 14] },
  // Lezione 2: il treno va a 80 km/h rispetto ai binari, il passeggero cammina in avanti a 5 km/h rispetto al treno.
  treno: { treno: 80, passeggero: 5 },
  // Lezione 3: l'asse delle posizioni da −5 m a +5 m, con A a +3 m e B a −2 m.
  asse: { min: -5, max: 5, a: 3, b: -2 },
  // Lezione 5: da casa a scuola, 300 m verso est e poi 400 m verso nord; in linea d'aria 500 m.
  percorso: { est: 300, nord: 400 },
};

// Lezione 1: che cos'è il movimento. L'albero è il riferimento; il carrello cambia posizione nel tempo.
export const MOTO = { albero: 40, px: 20, strada: 130, largo: 30, alto: 16 };
{
  const { albero, px, strada, largo, alto } = MOTO;
  const { tempi, distanze } = DATI_P3A.moto;
  const prims: Prim[] = [];
  prims.push(segmento(P(14, strada), P(392, strada), 'base', 3));
  // L'albero: tronco e chioma.
  prims.push(segmento(P(albero, strada), P(albero, strada - 30), 'ocra', 4));
  prims.push({ t: 'cerchio', c: P(albero, strada - 44), r: 14, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 });
  prims.push(scritta(albero, strada - 72, '', { chiave: 'fis.p3.albero', corpo: 11 }));
  // Il metro sotto la strada: una tacca ogni 2 m, da 0 a 16 m.
  const metro = strada + 22;
  prims.push(segmento(P(albero, metro), P(albero + 16 * px, metro), 'tenue', 1.4));
  for (let m = 0; m <= 16; m += 2) prims.push(segmento(P(albero + m * px, metro - 4), P(albero + m * px, metro + 4), 'tenue', 1.4));
  prims.push(scritta(albero, metro + 16, '0 m', { corpo: 10, peso: 'normale' }));
  tempi.forEach((t, i) => {
    const x = albero + distanze[i] * px;
    const ultimo = i === tempi.length - 1;
    prims.push(rettangolo(x - largo / 2, strada - 8 - alto, largo, alto, ultimo ? 'pienoRosso' : 'pieno', ultimo ? 'rosso' : 'blu', 1.6));
    for (const dx of [-8, 8]) prims.push({ t: 'cerchio', c: P(x + dx, strada - 4), r: 4, riempi: 'grigio', bordo: 'base', spessore: 1 });
    prims.push(scritta(x, strada - 36, `t = ${t} s`, { corpo: 11 }));
    prims.push(segmento(P(x, metro - 6), P(x, metro + 6), 'rosso', 2));
    prims.push(scritta(x, metro + 16, `${distanze[i]} m`, { corpo: 10, tinta: 'rosso' }));
  });
  registra('fis-p3-moto', fig(400, 190, prims, 'fis.p3.motoDid'));
}

// Lezione 2: il sistema di riferimento. Lo stesso passeggero va a 5 km/h rispetto al treno e a 85 km/h
// rispetto ai binari.
export const TRENO = { binari: 172, vagone: [40, 100, 290, 56] as [number, number, number, number], omino: 80, freccia: [92, 132] as [number, number] };
{
  const { binari, vagone, omino, freccia } = TRENO;
  const [vx, vy, vw, vh] = vagone;
  const prims: Prim[] = [];
  prims.push(segmento(P(10, binari), P(390, binari), 'base', 3));
  prims.push(rettangolo(vx, vy, vw, vh, 'pieno', 'blu', 1.8));
  for (const x of [vx + 40, vx + vw - 40]) prims.push({ t: 'cerchio', c: P(x, binari - 8), r: 8, riempi: 'grigio', bordo: 'base', spessore: 1.2 });
  // Il passeggero: testa, corpo, gambe.
  const testa = vy + 16;
  prims.push({ t: 'cerchio', c: P(omino, testa), r: 6, riempi: 'pienoOcra', bordo: 'base', spessore: 1.4 });
  prims.push(segmento(P(omino, testa + 6), P(omino, testa + 24), 'base', 1.6));
  prims.push(segmento(P(omino, testa + 24), P(omino - 6, vy + vh - 2), 'base', 1.6));
  prims.push(segmento(P(omino, testa + 24), P(omino + 6, vy + vh - 2), 'base', 1.6));
  const yp = testa + 14;
  prims.push({ t: 'freccia', da: P(freccia[0], yp), a: P(freccia[1], yp), tinta: 'verde', spessore: 2 });
  prims.push(scritta(230, yp, '', { chiave: 'fis.p3.passeggeroV', corpo: 11, tinta: 'verde' }));
  // Il treno rispetto ai binari.
  prims.push({ t: 'freccia', da: P(vx + 20, vy - 16), a: P(vx + vw - 20, vy - 16), tinta: 'rosso', spessore: 2.2 });
  prims.push(scritta(vx + vw / 2, vy - 32, '', { chiave: 'fis.p3.trenoV', corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(200, binari + 24, '', { chiave: 'fis.p3.somma85', corpo: 12, tinta: 'blu' }));
  registra('fis-p3-treno', fig(400, 210, prims, 'fis.p3.trenoDid'));
}

// Lezione 3: la posizione su un asse orientato con l'origine O. A sta a +3 m, B a −2 m.
export const ASSE = { o: 200, px: 32, y: 84 };
export const xAsse = (m: number): number => ASSE.o + m * ASSE.px;
{
  const { o, y } = ASSE;
  const { min, max, a, b } = DATI_P3A.asse;
  const prims: Prim[] = [];
  prims.push({ t: 'freccia', da: P(xAsse(min - 0.5), y), a: P(xAsse(max + 0.6), y), tinta: 'base', spessore: 2 });
  for (let m = min; m <= max; m++) {
    prims.push(segmento(P(xAsse(m), y - 5), P(xAsse(m), y + 5), 'base', 1.6));
    prims.push(scritta(xAsse(m), y + 18, m < 0 ? `−${-m}` : String(m), { corpo: 11, peso: 'normale' }));
  }
  prims.push(scritta(xAsse(max + 0.6), y - 22, 'x (m)', { corpo: 11, ancora: 'fine' }));
  prims.push(scritta(o, y - 22, 'O', { corpo: 13 }));
  prims.push({ t: 'cerchio', c: P(xAsse(a), y), r: 5, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push({ t: 'cerchio', c: P(xAsse(b), y), r: 5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(scritta(xAsse(a), y - 22, `A: x = +${a} m`, { corpo: 12, tinta: 'blu' }));
  prims.push(scritta(xAsse(b), y - 22, `B: x = −${-b} m`, { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(200, y + 46, '', { chiave: 'fis.p3.versi', corpo: 11, peso: 'normale' }));
  registra('fis-p3-asse', fig(400, 150, prims, 'fis.p3.asseDid'));
}

// Lezione 4: tre traiettorie: rettilinea, circolare, curvilinea (una palla lanciata, un arco di parabola).
export const TRAIETTORIE = { centri: [70, 200, 330], cerchio: { cy: 96, r: 42 }, parabola: { x0: 272, x1: 388, y0: 150, controllo: 30 } };
{
  const { centri, cerchio, parabola } = TRAIETTORIE;
  const prims: Prim[] = [];
  // Rettilinea.
  prims.push(segmento(P(18, 146), P(122, 46), 'blu', 2, true));
  prims.push({ t: 'cerchio', c: P(70, 96), r: 7, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(80, 86.4), a: P(102, 65.2), tinta: 'blu', spessore: 2 });
  // Circolare.
  const cx = centri[1];
  prims.push({ t: 'cerchio', c: P(cx, cerchio.cy), r: cerchio.r, bordo: 'verde', spessore: 2, tratteggio: true });
  prims.push({ t: 'cerchio', c: P(cx, cerchio.cy - cerchio.r), r: 7, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(cx + 10, cerchio.cy - cerchio.r), a: P(cx + 34, cerchio.cy - cerchio.r), tinta: 'verde', spessore: 2 });
  // Curvilinea: arco di parabola, una curva quadratica con il punto di controllo dentro la figura.
  const { x0, x1, y0, controllo } = parabola;
  const xm = (x0 + x1) / 2;
  const cima = (y0 + controllo) / 2;
  prims.push({ t: 'path', d: `M${x0} ${y0}Q${xm} ${controllo} ${x1} ${y0}`, bordo: 'rosso', spessore: 2, tratteggio: true });
  prims.push({ t: 'cerchio', c: P(xm, cima), r: 7, riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(xm + 10, cima), a: P(xm + 34, cima), tinta: 'rosso', spessore: 2 });
  const nomi = ['fis.p3.rettilinea', 'fis.p3.circolare', 'fis.p3.curvilinea'];
  const esempi = ['fis.p3.esBinari', 'fis.p3.esGiostra', 'fis.p3.esPalla'];
  centri.forEach((x, i) => {
    prims.push(scritta(x, 176, '', { chiave: nomi[i], corpo: 12 }));
    prims.push(scritta(x, 194, '', { chiave: esempi[i], corpo: 10, peso: 'normale' }));
  });
  registra('fis-p3-traiettorie', fig(400, 210, prims, 'fis.p3.traiettorieDid'));
}

// Lezione 5: lo spazio percorso. Da casa a scuola: 300 m verso est e 400 m verso nord, cioè 700 m di strada;
// in linea d'aria sono 500 m (3 · 100, 4 · 100, 5 · 100: il triangolo rettangolo 3-4-5).
export const PERCORSO = { k: 0.4, partenza: [80, 210] as [number, number] };
{
  const { k, partenza } = PERCORSO;
  const { est, nord } = DATI_P3A.percorso;
  const [x0, y0] = partenza;
  const angolo = P(x0 + est * k, y0);
  const arrivo = P(x0 + est * k, y0 - nord * k);
  const prims: Prim[] = [];
  // La casa (a sinistra della partenza) e la scuola (sopra l'arrivo).
  prims.push(rettangolo(x0 - 34, y0 - 12, 24, 18, 'pienoOcra', 'ocra', 1.4));
  prims.push({ t: 'poly', punti: [P(x0 - 37, y0 - 12), P(x0 - 22, y0 - 24), P(x0 - 7, y0 - 12)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.4, chiusa: true });
  prims.push(scritta(x0 - 22, y0 + 20, '', { chiave: 'fis.p3.casa', corpo: 11 }));
  prims.push(rettangolo(arrivo.x - 14, arrivo.y - 32, 28, 22, 'pieno', 'blu', 1.4));
  prims.push(scritta(arrivo.x + 22, arrivo.y - 21, '', { chiave: 'fis.p3.scuola', corpo: 11, ancora: 'inizio' }));
  // La strada fatta, in rosso, e la linea d'aria, tratteggiata.
  prims.push({ t: 'freccia', da: P(x0, y0), a: angolo, tinta: 'rosso', spessore: 2.4 });
  prims.push({ t: 'freccia', da: angolo, a: arrivo, tinta: 'rosso', spessore: 2.4 });
  prims.push(segmento(P(x0, y0), arrivo, 'blu', 1.6, true));
  prims.push(scritta((x0 + angolo.x) / 2, y0 + 16, `${est} m`, { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(angolo.x + 12, (y0 + arrivo.y) / 2, `${nord} m`, { corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(96, 70, '', { chiave: 'fis.p3.lineaAria', corpo: 11, tinta: 'blu' }));
  // Il nord in alto: la prima parte della strada va verso est, la seconda verso nord.
  prims.push({ t: 'freccia', da: P(352, 128), a: P(352, 92), tinta: 'tenue', spessore: 2 });
  prims.push(scritta(352, 80, 'N', { corpo: 12 }));
  prims.push(scritta(200, 248, '', { chiave: 'fis.p3.somma700', corpo: 12, tinta: 'rosso' }));
  registra('fis-p3-percorso', fig(400, 262, prims, 'fis.p3.percorsoDid'));
}

// I dati delle figure delle lezioni 6–10, riletti dai test.
export const DATI_P3B = {
  // Lezione 6: si parte da x = 1 m, si va fino a 6 m e si torna a 3 m (andata e ritorno, come il professore di OpenStax).
  spostamento: { partenza: 1, svolta: 6, arrivo: 3 },
  // Lezione 7: un cronometro; la gara comincia all'istante 4 s e finisce all'istante 16 s.
  tempo: { inizio: 4, fine: 16, max: 20 },
  // Lezione 8: due corridori nello stesso tempo, 10 s: A fa 50 m, B ne fa 80.
  velocita: { tempo: 10, a: 50, b: 80 },
  // Lezione 9: una gita in bicicletta: 12 km in 60 min, una pausa di 30 min, 6 km in 30 min.
  media: { tratti: [{ km: 12, min: 60 }, { km: 0, min: 30 }, { km: 6, min: 30 }] },
  // Lezione 10: il tachimetro segna 50 km/h, il limite generale nelle località (ch.ch).
  tachimetro: { v: 50, max: 140 },
};

// Lezione 6: lo spostamento. Andata da 1 m a 6 m (5 m) e ritorno a 3 m (3 m): spazio percorso 8 m, spostamento +2 m.
export const SPOSTAMENTO = { o: 40, px: 40, asse: 152, andata: 58, ritorno: 84, delta: 120 };
export const xSpost = (m: number): number => SPOSTAMENTO.o + m * SPOSTAMENTO.px;
{
  const { asse, andata, ritorno, delta } = SPOSTAMENTO;
  const { partenza, svolta, arrivo } = DATI_P3B.spostamento;
  const prims: Prim[] = [];
  prims.push(scritta(200, 24, '', { chiave: 'fis.p3.somma8', corpo: 12, tinta: 'rosso' }));
  // La strada fatta, in rosso: andata e ritorno.
  prims.push({ t: 'freccia', da: P(xSpost(partenza), andata), a: P(xSpost(svolta), andata), tinta: 'rosso', spessore: 2.4 });
  prims.push(scritta((xSpost(partenza) + xSpost(svolta)) / 2, andata - 12, `${svolta - partenza} m`, { corpo: 11, tinta: 'rosso' }));
  prims.push(segmento(P(xSpost(svolta), andata), P(xSpost(svolta), ritorno), 'rosso', 1.4, true));
  prims.push({ t: 'freccia', da: P(xSpost(svolta), ritorno), a: P(xSpost(arrivo), ritorno), tinta: 'rosso', spessore: 2.4 });
  prims.push(scritta((xSpost(svolta) + xSpost(arrivo)) / 2, ritorno + 12, `${svolta - arrivo} m`, { corpo: 11, tinta: 'rosso' }));
  // Lo spostamento, in blu: dalla partenza all'arrivo.
  prims.push({ t: 'freccia', da: P(xSpost(partenza), delta), a: P(xSpost(arrivo), delta), tinta: 'blu', spessore: 2.8 });
  prims.push(scritta(xSpost(arrivo) + 10, delta, `Δx = +${arrivo - partenza} m`, { corpo: 12, tinta: 'blu', ancora: 'inizio' }));
  prims.push(segmento(P(xSpost(partenza), andata + 6), P(xSpost(partenza), asse - 6), 'tenue', 1, true));
  prims.push(segmento(P(xSpost(arrivo), ritorno + 6), P(xSpost(arrivo), asse - 6), 'tenue', 1, true));
  // L'asse delle posizioni.
  prims.push({ t: 'freccia', da: P(xSpost(-0.5), asse), a: P(xSpost(8.6), asse), tinta: 'base', spessore: 2 });
  for (let m = 0; m <= 8; m++) {
    prims.push(segmento(P(xSpost(m), asse - 5), P(xSpost(m), asse + 5), 'base', 1.6));
    prims.push(scritta(xSpost(m), asse + 17, String(m), { corpo: 11, peso: 'normale' }));
  }
  prims.push(scritta(xSpost(8.6), asse - 16, 'x (m)', { corpo: 11, ancora: 'fine' }));
  prims.push({ t: 'cerchio', c: P(xSpost(partenza), asse), r: 5, riempi: 'verde', bordo: 'verde', spessore: 1 });
  prims.push({ t: 'cerchio', c: P(xSpost(arrivo), asse), r: 5, riempi: 'blu', bordo: 'blu', spessore: 1 });
  prims.push(scritta(xSpost(partenza), asse + 33, '', { chiave: 'fis.p3.partenza', corpo: 11, tinta: 'verde' }));
  prims.push(scritta(xSpost(arrivo), asse + 33, '', { chiave: 'fis.p3.arrivo', corpo: 11, tinta: 'blu' }));
  prims.push(scritta(200, 212, '', { chiave: 'fis.p3.delta2', corpo: 12, tinta: 'blu' }));
  registra('fis-p3-spostamento', fig(400, 228, prims, 'fis.p3.spostamentoDid'));
}

// Lezione 7: il tempo. Gli istanti sono punti della linea del tempo; l'intervallo Δt è il tratto fra due istanti.
export const TEMPO = { o: 40, px: 16, asse: 92, quota: 50 };
export const xTempo = (s: number): number => TEMPO.o + s * TEMPO.px;
{
  const { asse, quota } = TEMPO;
  const { inizio, fine, max } = DATI_P3B.tempo;
  const prims: Prim[] = [];
  prims.push(scritta(200, 30, `Δt = ${fine} s − ${inizio} s = ${fine - inizio} s`, { corpo: 13, tinta: 'blu' }));
  prims.push(segmento(P(xTempo(inizio), quota), P(xTempo(fine), quota), 'blu', 1.6));
  for (const s of [inizio, fine]) prims.push(segmento(P(xTempo(s), quota - 6), P(xTempo(s), quota + 6), 'blu', 1.6));
  prims.push({ t: 'freccia', da: P(xTempo(-0.6), asse), a: P(xTempo(max + 0.9), asse), tinta: 'base', spessore: 2 });
  prims.push(segmento(P(xTempo(inizio), asse), P(xTempo(fine), asse), 'blu', 5));
  for (let s = 0; s <= max; s++) {
    const lunga = s % 2 === 0;
    prims.push(segmento(P(xTempo(s), asse - (lunga ? 5 : 3)), P(xTempo(s), asse + (lunga ? 5 : 3)), 'base', lunga ? 1.6 : 1));
    if (lunga) prims.push(scritta(xTempo(s), asse + 17, String(s), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xTempo(max + 0.9), asse - 16, 't (s)', { corpo: 11, ancora: 'fine' }));
  prims.push({ t: 'cerchio', c: P(xTempo(inizio), asse), r: 5, riempi: 'verde', bordo: 'verde', spessore: 1 });
  prims.push({ t: 'cerchio', c: P(xTempo(fine), asse), r: 5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(scritta(xTempo(inizio), 72, `t₀ = ${inizio} s`, { corpo: 11, tinta: 'verde' }));
  prims.push(scritta(xTempo(fine), 72, `t₁ = ${fine} s`, { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(200, 134, '', { chiave: 'fis.p3.istante', corpo: 11, peso: 'normale' }));
  prims.push(scritta(200, 154, '', { chiave: 'fis.p3.intervallo', corpo: 11, peso: 'normale', tinta: 'blu' }));
  registra('fis-p3-tempo', fig(400, 170, prims, 'fis.p3.tempoDid'));
}

// Lezione 8: la velocità. Nello stesso tempo, 10 s, A fa 50 m e B fa 80 m: B è più veloce.
export const VELOCITA = { o: 40, px: 3, corsie: [62, 112], righello: 142 };
export const xVel = (m: number): number => VELOCITA.o + m * VELOCITA.px;
{
  const { corsie, righello } = VELOCITA;
  const { a, b } = DATI_P3B.velocita;
  const prims: Prim[] = [];
  prims.push(segmento(P(xVel(0), 30), P(xVel(0), righello), 'tenue', 1.4, true));
  [a, b].forEach((m, i) => {
    const y = corsie[i];
    prims.push(segmento(P(xVel(0), y + 14), P(xVel(100), y + 14), 'tenue', 1));
    prims.push({ t: 'freccia', da: P(xVel(0), y), a: P(xVel(m), y), tinta: i === 0 ? 'blu' : 'rosso', spessore: 3 });
    prims.push({ t: 'cerchio', c: P(xVel(m), y), r: 5, riempi: i === 0 ? 'pieno' : 'pienoRosso', bordo: i === 0 ? 'blu' : 'rosso', spessore: 1.4 });
    prims.push(scritta(xVel(0) + 4, y - 16, '', { chiave: i === 0 ? 'fis.p3.velA' : 'fis.p3.velB', corpo: 11, tinta: i === 0 ? 'blu' : 'rosso', ancora: 'inizio' }));
  });
  prims.push(segmento(P(xVel(0), righello), P(xVel(100), righello), 'base', 1.6));
  for (let m = 0; m <= 100; m += 10) {
    prims.push(segmento(P(xVel(m), righello - 4), P(xVel(m), righello + 4), 'base', 1.4));
    if (m % 20 === 0) prims.push(scritta(xVel(m), righello + 16, String(m), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xVel(100) + 12, righello, 'm', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(200, 184, '', { chiave: 'fis.p3.stessoTempo', corpo: 11 }));
  registra('fis-p3-velocita', fig(400, 200, prims, 'fis.p3.velocitaDid'));
}

// Lezione 9: la velocità media di una gita in bicicletta: tutto lo spazio diviso tutto il tempo, pausa compresa.
export const MEDIA = { o: 40, pxMin: 160 / 60, barra: [50, 84] as [number, number] };
export const xMin = (min: number): number => MEDIA.o + min * MEDIA.pxMin;
{
  const { barra } = MEDIA;
  const [y0, y1] = barra;
  const { tratti } = DATI_P3B.media;
  const prims: Prim[] = [];
  prims.push(scritta(200, 26, '', { chiave: 'fis.p3.media18', corpo: 12, tinta: 'rosso' }));
  let t = 0;
  for (const tr of tratti) {
    const fermo = tr.km === 0;
    prims.push(rettangolo(xMin(t), y0, tr.min * MEDIA.pxMin, y1 - y0, fermo ? 'pienoOcra' : 'pieno', fermo ? 'ocra' : 'blu', 1.6));
    const cx = xMin(t + tr.min / 2);
    prims.push(fermo ? scritta(cx, (y0 + y1) / 2, '', { chiave: 'fis.p3.pausa', corpo: 11 }) : scritta(cx, (y0 + y1) / 2, `${tr.km} km`, { corpo: 12 }));
    t += tr.min;
  }
  for (let m = 0; m <= t; m += 30) {
    prims.push(segmento(P(xMin(m), y1), P(xMin(m), y1 + 7), 'base', 1.4));
    prims.push(scritta(xMin(m), y1 + 18, String(m), { corpo: 10, peso: 'normale' }));
  }
  prims.push(scritta(xMin(t) + 14, y1 + 18, 'min', { corpo: 10, ancora: 'inizio' }));
  prims.push(scritta(200, 130, '', { chiave: 'fis.p3.media2h', corpo: 11, peso: 'normale' }));
  prims.push(scritta(200, 154, '', { chiave: 'fis.p3.media9', corpo: 12, tinta: 'blu' }));
  registra('fis-p3-media', fig(400, 170, prims, 'fis.p3.mediaDid'));
}

// Lezione 10: il tachimetro mostra la velocità istantanea. Scala da 0 a 140 km/h su un arco di 270°.
export const TACHIMETRO = { c: P(200, 118), r: 84, inizio: 225, ampiezza: 270 };
export const angoloTachimetro = (v: number): number => TACHIMETRO.inizio - (v / DATI_P3B.tachimetro.max) * TACHIMETRO.ampiezza;
export const puntoTachimetro = (v: number, rr: number): Punto => {
  const a = (angoloTachimetro(v) * Math.PI) / 180;
  return P(d1(TACHIMETRO.c.x + rr * Math.cos(a)), d1(TACHIMETRO.c.y - rr * Math.sin(a)));
};
{
  const { c, r } = TACHIMETRO;
  const { v, max } = DATI_P3B.tachimetro;
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c, r, bordo: 'base', spessore: 2.2 });
  for (let k = 0; k <= max; k += 10) {
    const lunga = k % 20 === 0;
    prims.push(segmento(puntoTachimetro(k, r - (lunga ? 11 : 6)), puntoTachimetro(k, r - 1), 'base', lunga ? 2 : 1.2));
    if (lunga) prims.push(scritta(puntoTachimetro(k, r - 25).x, puntoTachimetro(k, r - 25).y, String(k), { corpo: 10, peso: 'normale' }));
  }
  prims.push(segmento(c, puntoTachimetro(v, r - 16), 'rosso', 3));
  prims.push({ t: 'cerchio', c, r: 5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  prims.push(scritta(c.x, c.y + 34, 'km/h', { corpo: 11 }));
  prims.push(scritta(200, 222, '', { chiave: 'fis.p3.istantanea50', corpo: 12, tinta: 'rosso' }));
  registra('fis-p3-tachimetro', fig(400, 236, prims, 'fis.p3.tachimetroDid'));
}

// I dati delle figure delle lezioni 11–15, riletti dai test.
export const DATI_P3C = {
  // Lezione 11: 1 km = 1000 m e 1 h = 3600 s, quindi 72 km/h = 72 000 m in 3600 s = 20 m/s.
  kmh: { kmh: 72, metri: 1000, secondi: 3600 },
  // Lezione 12: il righello doppio, da 0 a 30 m/s ogni 5 m/s; sotto gli stessi punti in km/h; in evidenza 10 m/s = 36 km/h.
  scala: { max: 30, passo: 5, evidenza: 10 },
  // Lezione 13: due corpi fotografati una volta al secondo per 4 s. Il primo fa 10 m ogni secondo; il secondo
  // fa 4, 8, 12 e 16 m. Tutti e due arrivano a 40 m in 4 s.
  uniforme: { tempi: [0, 1, 2, 3, 4], uniforme: [0, 10, 20, 30, 40], vario: [0, 4, 12, 24, 40] },
  // Lezione 14: legge oraria x = x0 + v · t con x0 = 10 m e v = 5 m/s, letta a 0, 2, 4 e 6 s.
  legge: { x0: 10, v: 5, tempi: [0, 2, 4, 6] },
  // Lezione 15: il grafico spazio-tempo di una corsa a tratti: A 5 m/s, B 10 m/s, C fermo, D indietro a 10 m/s.
  grafico: { punti: [[0, 0], [4, 20], [6, 40], [8, 40], [10, 20]] as [number, number][] },
};

// Lezione 11: da km/h a m/s. Un chilometro sono 1000 m e un'ora 3600 s: si divide per 3,6.
export const KMH = { fatti: 14, riga: [78, 116] as [number, number], sx: [30, 140] as [number, number], dx: [260, 370] as [number, number] };
{
  const { fatti, riga, sx, dx } = KMH;
  const { kmh, metri, secondi } = DATI_P3C.kmh;
  const ms = (kmh * metri) / secondi;
  const prims: Prim[] = [];
  prims.push(rettangolo(40, fatti, 150, 28, 'pieno', 'blu', 1.4));
  prims.push(scritta(115, fatti + 14, `1 km = ${metri} m`, { corpo: 12 }));
  prims.push(rettangolo(210, fatti, 150, 28, 'pienoOcra', 'ocra', 1.4));
  prims.push(scritta(285, fatti + 14, `1 h = ${secondi} s`, { corpo: 12 }));
  const [y0, y1] = riga;
  const ym = (y0 + y1) / 2;
  prims.push(rettangolo(sx[0], y0, sx[1] - sx[0], y1 - y0, 'pieno', 'blu', 1.8));
  prims.push(scritta((sx[0] + sx[1]) / 2, ym, `${kmh} km/h`, { corpo: 14 }));
  prims.push(rettangolo(dx[0], y0, dx[1] - dx[0], y1 - y0, 'pienoRosso', 'rosso', 1.8));
  prims.push(scritta((dx[0] + dx[1]) / 2, ym, `${ms} m/s`, { corpo: 14 }));
  prims.push({ t: 'freccia', da: P(sx[1] + 10, ym), a: P(dx[0] - 10, ym), tinta: 'rosso', spessore: 2.6 });
  prims.push(scritta(200, ym - 14, '', { chiave: 'fis.p3.diviso36', corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(200, 146, '', { chiave: 'fis.p3.kmh72', corpo: 12 }));
  prims.push(scritta(200, 172, '', { chiave: 'fis.p3.kmhRegola', corpo: 11, peso: 'normale' }));
  registra('fis-p3-kmh', fig(400, 190, prims, 'fis.p3.kmhDid'));
}

// Lezione 12: da m/s a km/h. Il righello doppio: sopra i m/s, sotto gli stessi punti in km/h (× 3,6).
export const SCALA = { o: 50, px: 10, sopra: 70, sotto: 130 };
export const xScala = (ms: number): number => SCALA.o + ms * SCALA.px;
{
  const { sopra, sotto } = SCALA;
  const { max, passo, evidenza } = DATI_P3C.scala;
  const prims: Prim[] = [];
  prims.push(scritta(200, 22, '', { chiave: 'fis.p3.ms1', corpo: 12 }));
  for (const y of [sopra, sotto]) prims.push(segmento(P(xScala(0), y), P(xScala(max), y), 'base', 1.8));
  for (let v = 0; v <= max; v += passo) {
    const x = xScala(v);
    for (const y of [sopra, sotto]) prims.push(segmento(P(x, y - 5), P(x, y + 5), 'base', 1.6));
    prims.push(scritta(x, sopra - 15, String(v), { corpo: 11, peso: 'normale' }));
    prims.push(scritta(x, sotto + 15, String(Math.round(v * 3.6)), { corpo: 11, peso: 'normale' }));
    if (v !== evidenza) prims.push(segmento(P(x, sopra + 8), P(x, sotto - 8), 'tenue', 1, true));
  }
  prims.push(scritta(xScala(max) + 12, sopra, 'm/s', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(xScala(max) + 12, sotto, 'km/h', { corpo: 11, ancora: 'inizio' }));
  prims.push({ t: 'freccia', da: P(xScala(evidenza), sopra + 8), a: P(xScala(evidenza), sotto - 8), tinta: 'rosso', spessore: 2.6 });
  prims.push(scritta(xScala(evidenza) + 9, (sopra + sotto) / 2, '', { chiave: 'fis.p3.per36', corpo: 12, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(200, 180, '', { chiave: 'fis.p3.ms10', corpo: 12, tinta: 'rosso' }));
  registra('fis-p3-scala', fig(400, 196, prims, 'fis.p3.scalaDid'));
}

// Lezione 13: il moto rettilineo uniforme. Due corpi fotografati ogni secondo: il primo fa spazi uguali in
// tempi uguali, il secondo spazi sempre più grandi. Tutti e due arrivano a 40 m in 4 s.
export const UNIFORME = { o: 46, px: 7, righe: [62, 162], r: 7 };
export const xUnif = (m: number): number => UNIFORME.o + m * UNIFORME.px;
{
  const { righe, r } = UNIFORME;
  const { tempi, uniforme, vario } = DATI_P3C.uniforme;
  const prims: Prim[] = [];
  const corpi = [
    { pos: uniforme, y: righe[0], chiave: 'fis.p3.uniforme10', riempi: 'pieno' as Tinta, tinta: 'blu' as Tinta },
    { pos: vario, y: righe[1], chiave: 'fis.p3.vario', riempi: 'pienoRosso' as Tinta, tinta: 'rosso' as Tinta },
  ];
  for (const c of corpi) {
    prims.push(scritta(200, c.y - 46, '', { chiave: c.chiave, corpo: 12, tinta: c.tinta }));
    prims.push(segmento(P(24, c.y), P(376, c.y), 'tenue', 1.2));
    c.pos.forEach((m, i) => {
      prims.push({ t: 'cerchio', c: P(xUnif(m), c.y), r, riempi: c.riempi, bordo: c.tinta, spessore: 1.6 });
      prims.push(scritta(xUnif(m), c.y - 20, `${tempi[i]} s`, { corpo: 10, peso: 'normale' }));
      if (i > 0) prims.push(scritta(xUnif((c.pos[i - 1] + m) / 2), c.y + 20, `${m - c.pos[i - 1]} m`, { corpo: 10, tinta: c.tinta }));
    });
  }
  prims.push(scritta(200, 210, '', { chiave: 'fis.p3.stessa40', corpo: 11, peso: 'normale' }));
  registra('fis-p3-uniforme', fig(400, 226, prims, 'fis.p3.uniformeDid'));
}

// Lezione 14: la legge oraria x = x0 + v · t. Si parte da x0 = 10 m e si va a 5 m/s; la tabella dà la posizione
// a 0, 2, 4 e 6 s.
export const LEGGE = { o: 50, px: 6, asse: 120, tabella: { x: 65, y: 160, testa: 70, col: 50, alta: 24 } };
export const xLegge = (m: number): number => LEGGE.o + m * LEGGE.px;
{
  const { asse, tabella } = LEGGE;
  const { x0, v, tempi } = DATI_P3C.legge;
  const prims: Prim[] = [];
  prims.push(scritta(200, 18, '', { chiave: 'fis.p3.leggeNome', corpo: 12 }));
  prims.push(scritta(200, 42, `x = ${x0} m + ${v} m/s · t`, { corpo: 12, tinta: 'blu' }));
  prims.push({ t: 'freccia', da: P(xLegge(-1.5), asse), a: P(xLegge(53.5), asse), tinta: 'base', spessore: 2 });
  for (let m = 0; m <= 50; m += 5) {
    const lunga = m % 10 === 0;
    prims.push(segmento(P(xLegge(m), asse - (lunga ? 5 : 3)), P(xLegge(m), asse + (lunga ? 5 : 3)), 'base', lunga ? 1.6 : 1));
    if (lunga) prims.push(scritta(xLegge(m), asse + 17, String(m), { corpo: 11, peso: 'normale' }));
  }
  prims.push(scritta(xLegge(53.5), asse - 16, 'x (m)', { corpo: 11, ancora: 'fine' }));
  tempi.forEach((t, i) => {
    const x = xLegge(x0 + v * t);
    prims.push({ t: 'cerchio', c: P(x, asse), r: 5, riempi: i === 0 ? 'verde' : 'blu', bordo: i === 0 ? 'verde' : 'blu', spessore: 1 });
    prims.push(scritta(x, asse - 20, `t = ${t} s`, { corpo: 10, peso: 'normale', tinta: i === 0 ? 'verde' : 'blu' }));
  });
  prims.push(scritta(xLegge(x0), asse - 40, `x₀ = ${x0} m`, { corpo: 11, tinta: 'verde' }));
  // La tabella: t (s) e x (m).
  const { x, y, testa, col, alta } = tabella;
  const righe: [string, number[]][] = [['t (s)', tempi], ['x (m)', tempi.map((t) => x0 + v * t)]];
  righe.forEach(([nome, valori], k) => {
    const yy = y + k * alta;
    prims.push(rettangolo(x, yy, testa, alta, 'pieno', 'blu', 1.2));
    prims.push(scritta(x + testa / 2, yy + alta / 2, nome, { corpo: 12 }));
    valori.forEach((n, j) => {
      prims.push(rettangolo(x + testa + j * col, yy, col, alta, undefined, 'base', 1.2));
      prims.push(scritta(x + testa + j * col + col / 2, yy + alta / 2, String(n), { corpo: 12, peso: 'normale' }));
    });
  });
  registra('fis-p3-legge', fig(400, 222, prims, 'fis.p3.leggeDid'));
}

// Lezione 15: il grafico spazio-tempo. A: 20 m in 4 s; B: 20 m in 2 s (più ripido, più veloce); C: fermo;
// D: torna indietro di 20 m in 2 s (la retta scende).
export const TRATTI_GRAFICO = [
  { lettera: 'A', tinta: 'blu' as Tinta, scritta: [1.3, 14] as [number, number] },
  { lettera: 'B', tinta: 'rosso' as Tinta, scritta: [4.4, 35] as [number, number] },
  { lettera: 'C', tinta: 'ocra' as Tinta, scritta: [7, 45] as [number, number] },
  { lettera: 'D', tinta: 'verde' as Tinta, scritta: [9.6, 37] as [number, number] },
];
{
  const pt = DATI_P3C.grafico.punti;
  const g = piano(400, 280, { xmin: 0, xmax: 10, ymin: 0, ymax: 50, passoX: 2, passoY: 10, nomeX: 't (s)', nomeY: 'x (m)', griglia: false, margine: { sx: 62, dx: 74 } });
  // Il triangolo della pendenza sul tratto B: 20 m in 2 s.
  g.segmento(pt[1][0], pt[1][1], pt[2][0], pt[1][1], { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  g.segmento(pt[2][0], pt[1][1], pt[2][0], pt[2][1], { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  TRATTI_GRAFICO.forEach((tr, i) => g.segmento(pt[i][0], pt[i][1], pt[i + 1][0], pt[i + 1][1], { tinta: tr.tinta, spessore: 3 }));
  for (const q of pt) g.punto(q[0], q[1], { tinta: 'base', r: 3.5 });
  const prims: Prim[] = [...g.prims];
  for (const tr of TRATTI_GRAFICO) {
    const p = g.P(tr.scritta[0], tr.scritta[1]);
    prims.push(scritta(p.x, p.y, tr.lettera, { corpo: 14, tinta: tr.tinta }));
  }
  const base = g.P((pt[1][0] + pt[2][0]) / 2, pt[1][1]);
  prims.push(scritta(base.x, base.y + 13, `${pt[2][0] - pt[1][0]} s`, { corpo: 11, tinta: 'tenue', peso: 'normale' }));
  const lato = g.P(pt[2][0], (pt[1][1] + pt[2][1]) / 2);
  prims.push(scritta(lato.x + 8, lato.y, `${pt[2][1] - pt[1][1]} m`, { corpo: 11, tinta: 'tenue', peso: 'normale', ancora: 'inizio' }));
  registra('fis-p3-grafico', fig(400, 280, prims, 'fis.p3.graficoDid'));
}

// I dati delle figure delle lezioni 16–20, riletti dai test.
export const DATI_P3D = {
  // Lezione 16: un corpo parte da fermo con a = 2 m/s²; foto ogni secondo. Posizioni a/2 · t² e velocità a · t;
  // gli spazi di ogni secondo sono 1, 3, 5, 7 m: i numeri dispari di Galileo.
  accelerato: { a: 2, tempi: [0, 1, 2, 3, 4] },
  // Lezione 17: il grafico velocità-tempo di un viaggio: accelera a 3 m/s², va costante a 12 m/s, frena a −6 m/s².
  vt: { punti: [[0, 0], [4, 12], [8, 12], [10, 0]] as [number, number][] },
  // Lezione 18: caduta libera da fermo con g arrotondato a 10 m/s²: d = 5 · t², v = 10 · t.
  caduta: { g: 10, tempi: [0, 1, 2, 3] },
  // Lezione 19: lancio verso l'alto a 20 m/s con g = 10 m/s²: h = 20 · t − 5 · t², v = 20 − 10 · t.
  lancio: { v0: 20, g: 10, tempi: [0, 1, 2, 3, 4] },
  // Lezione 20: una giostra di raggio 4 m fa un giro in 8 s: v = 2 · π · r : T ≈ 3,14 m/s, a = v² : r ≈ 2,47 m/s².
  circolare: { r: 4, T: 8 },
};

// Lezione 16: il moto uniformemente accelerato. Gli spazi crescono: 1, 3, 5, 7 m; la velocità cresce di 2 m/s al secondo.
export const ACCEL = { o: 50, px: 18, pista: 72, r: 6, tabella: { x: 40, y: 134, testa: 70, col: 50, alta: 24 } };
export const xAcc = (m: number): number => ACCEL.o + m * ACCEL.px;
{
  const { pista, r, tabella } = ACCEL;
  const { a, tempi } = DATI_P3D.accelerato;
  const pos = tempi.map((t) => (a / 2) * t * t);
  const prims: Prim[] = [];
  prims.push(scritta(200, 18, '', { chiave: 'fis.p3.accTitolo', corpo: 12, tinta: 'blu' }));
  prims.push(segmento(P(24, pista), P(376, pista), 'tenue', 1.2));
  pos.forEach((m, i) => {
    const x = xAcc(m);
    prims.push({ t: 'cerchio', c: P(x, pista), r, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
    // Le prime due foto sono vicine: la prima scritta va a sinistra del suo pallino, la seconda a destra.
    const ancora = i === 0 ? 'fine' : i === 1 ? 'inizio' : 'mezzo';
    const dx = i === 0 ? 5 : i === 1 ? -5 : 0;
    prims.push(scritta(x + dx, pista - 20, `${tempi[i]} s`, { corpo: 10, peso: 'normale', ancora }));
    if (i > 0) prims.push(scritta(xAcc((pos[i - 1] + m) / 2), pista + 20, `${m - pos[i - 1]} m`, { corpo: 10, tinta: 'rosso' }));
  });
  const { x, y, testa, col, alta } = tabella;
  const righe: [string, number[]][] = [['t (s)', tempi], ['v (m/s)', tempi.map((t) => a * t)]];
  righe.forEach(([nome, valori], k) => {
    const yy = y + k * alta;
    prims.push(rettangolo(x, yy, testa, alta, 'pieno', 'blu', 1.2));
    prims.push(scritta(x + testa / 2, yy + alta / 2, nome, { corpo: 12 }));
    valori.forEach((n, j) => {
      prims.push(rettangolo(x + testa + j * col, yy, col, alta, undefined, 'base', 1.2));
      prims.push(scritta(x + testa + j * col + col / 2, yy + alta / 2, String(n), { corpo: 12, peso: 'normale' }));
    });
  });
  prims.push(scritta(200, 210, '', { chiave: 'fis.p3.dispari', corpo: 11, tinta: 'rosso' }));
  registra('fis-p3-accelerato', fig(400, 226, prims, 'fis.p3.acceleratoDid'));
}

// Lezione 17: il grafico velocità-tempo. A: la velocità sale (accelera); B: resta 12 m/s; C: scende (frena).
export const TRATTI_VT = [
  { lettera: 'A', tinta: 'blu' as Tinta, scritta: [1.2, 8] as [number, number] },
  { lettera: 'B', tinta: 'ocra' as Tinta, scritta: [6, 13.8] as [number, number] },
  { lettera: 'C', tinta: 'rosso' as Tinta, scritta: [9.5, 8.5] as [number, number] },
];
{
  const pt = DATI_P3D.vt.punti;
  const g = piano(400, 280, { xmin: 0, xmax: 10, ymin: 0, ymax: 15, passoX: 2, passoY: 3, nomeX: 't (s)', nomeY: 'v (m/s)', griglia: false, margine: { sx: 74, dx: 74 } });
  // Il triangolo della pendenza sul tratto A: 6 m/s in 2 s.
  g.segmento(2, 6, 4, 6, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  g.segmento(4, 6, 4, 12, { tinta: 'tenue', spessore: 1.4, tratteggio: true });
  TRATTI_VT.forEach((tr, i) => g.segmento(pt[i][0], pt[i][1], pt[i + 1][0], pt[i + 1][1], { tinta: tr.tinta, spessore: 3 }));
  for (const q of pt) g.punto(q[0], q[1], { tinta: 'base', r: 3.5 });
  const prims: Prim[] = [...g.prims];
  for (const tr of TRATTI_VT) {
    const p = g.P(tr.scritta[0], tr.scritta[1]);
    prims.push(scritta(p.x, p.y, tr.lettera, { corpo: 14, tinta: tr.tinta }));
  }
  const base = g.P(3, 6);
  prims.push(scritta(base.x, base.y + 13, '2 s', { corpo: 11, tinta: 'tenue', peso: 'normale' }));
  const lato = g.P(4, 9);
  prims.push(scritta(lato.x + 8, lato.y, '6 m/s', { corpo: 11, tinta: 'tenue', peso: 'normale', ancora: 'inizio' }));
  registra('fis-p3-vt', fig(400, 280, prims, 'fis.p3.vtDid'));
}

// Lezione 18: la caduta libera. Un sasso lasciato cadere, fotografato ogni secondo: 5, 20, 45 m; 10, 20, 30 m/s.
export const CADUTA = { x: 150, y0: 44, px: 4, r: 9, metro: 96, freccia: 1.2 };
export const yCaduta = (m: number): number => CADUTA.y0 + m * CADUTA.px;
{
  const { x, r, metro, freccia } = CADUTA;
  const { g, tempi } = DATI_P3D.caduta;
  const prims: Prim[] = [];
  prims.push(scritta(200, 16, '', { chiave: 'fis.p3.cadutaTitolo', corpo: 12 }));
  prims.push(segmento(P(metro, yCaduta(0)), P(metro, yCaduta(45)), 'base', 1.6));
  for (let m = 0; m <= 45; m += 5) prims.push(segmento(P(metro - 4, yCaduta(m)), P(metro, yCaduta(m)), 'base', 1.2));
  tempi.forEach((t) => {
    const d = (g / 2) * t * t;
    const v = g * t;
    const y = yCaduta(d);
    prims.push(scritta(metro - 9, y, `${d} m`, { corpo: 11, peso: 'normale', ancora: 'fine' }));
    prims.push({ t: 'cerchio', c: P(x, y), r, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 });
    if (v > 0) prims.push({ t: 'freccia', da: P(x, y + r), a: P(x, d1(y + r + v * freccia)), tinta: 'rosso', spessore: 2.4 });
    prims.push(scritta(x + 22, y, `t = ${t} s, v = ${v} m/s`, { corpo: 11, ancora: 'inizio' }));
  });
  prims.push(scritta(330, 110, `v = ${g} · t`, { corpo: 12, tinta: 'rosso' }));
  prims.push(scritta(330, 134, `d = ${g / 2} · t²`, { corpo: 12, tinta: 'blu' }));
  registra('fis-p3-caduta', fig(400, 280, prims, 'fis.p3.cadutaDid'));
}

// Lezione 19: il lancio verso l'alto a 20 m/s. A sinistra la salita (0, 1, 2 s), a destra la discesa (2, 3, 4 s).
export const LANCIO = { suolo: 206, px: 8, colonne: [170, 250] as [number, number], r: 8, freccia: 2 };
export const yLancio = (h: number): number => LANCIO.suolo - h * LANCIO.px;
{
  const { suolo, colonne, r, freccia } = LANCIO;
  const { v0, g, tempi } = DATI_P3D.lancio;
  const prims: Prim[] = [];
  prims.push(scritta(210, 20, '', { chiave: 'fis.p3.cima', corpo: 12, tinta: 'verde' }));
  prims.push(segmento(P(40, suolo + r), P(360, suolo + r), 'base', 2.4));
  for (const h of [15, 20]) {
    prims.push(segmento(P(colonne[0] + r + 4, yLancio(h)), P(colonne[1] - r - 4, yLancio(h)), 'tenue', 1, true));
    prims.push(scritta(210, yLancio(h) - 11, `${h} m`, { corpo: 10, tinta: 'tenue', peso: 'normale' }));
  }
  tempi.forEach((t) => {
    const h = v0 * t - (g / 2) * t * t;
    const v = v0 - g * t;
    // In salita la foto sta a sinistra, in discesa a destra; in cima (t = 2 s) in tutte e due le colonne.
    const lato = t < 2 ? [0] : t > 2 ? [1] : [0, 1];
    for (const k of lato) {
      const x = colonne[k];
      const y = yLancio(h);
      prims.push({ t: 'cerchio', c: P(x, y), r, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.6 });
      const xf = k === 0 ? x - 20 : x + 20;
      if (v > 0) prims.push({ t: 'freccia', da: P(xf, y), a: P(xf, y - v * freccia), tinta: 'rosso', spessore: 2.4 });
      if (v < 0) prims.push({ t: 'freccia', da: P(xf, y + v * freccia), a: P(xf, y), tinta: 'rosso', spessore: 2.4 });
      const xs = k === 0 ? x - 34 : x + 34;
      const anc = k === 0 ? 'fine' : 'inizio';
      const segno = v > 0 ? '+' : v < 0 ? '−' : '';
      // Le palle a terra hanno le scritte più in alto, così non toccano il suolo.
      const dy = h === 0 ? -13 : 0;
      prims.push(scritta(xs, y - 7 + dy, `t = ${t} s`, { corpo: 10, peso: 'normale', ancora: anc }));
      prims.push(scritta(xs, y + 7 + dy, `v = ${segno}${Math.abs(v)} m/s`, { corpo: 10, tinta: 'rosso', ancora: anc }));
    }
  });
  prims.push(scritta(colonne[0], suolo + 28, '', { chiave: 'fis.p3.salita', corpo: 11, tinta: 'verde' }));
  prims.push(scritta(colonne[1], suolo + 28, '', { chiave: 'fis.p3.discesa', corpo: 11, tinta: 'verde' }));
  registra('fis-p3-lancio', fig(400, 250, prims, 'fis.p3.lancioDid'));
}

// Lezione 20: il moto circolare uniforme. La velocità è tangente alla circonferenza, l'accelerazione punta al centro.
export const CIRCOLARE = { c: P(200, 122), r: 82, lungV: 58, lungA: 40 };
{
  const { c, r, lungV, lungA } = CIRCOLARE;
  const { r: raggio } = DATI_P3D.circolare;
  const prims: Prim[] = [];
  prims.push({ t: 'cerchio', c, r, bordo: 'tenue', spessore: 1.6 });
  prims.push(segmento(c, P(c.x - r, c.y), 'base', 1.4));
  prims.push({ t: 'cerchio', c, r: 3, riempi: 'base', bordo: 'base', spessore: 1 });
  prims.push(scritta(c.x - r / 2, c.y - 12, `r = ${raggio} m`, { corpo: 11 }));
  // In alto: v verso destra, a verso il centro. A destra: v verso il basso, a verso il centro.
  const punti = [
    { p: P(c.x, c.y - r), v: P(1, 0), sv: P(14, -8), sa: P(14, 26) },
    { p: P(c.x + r, c.y), v: P(0, 1), sv: P(14, -8), sa: P(-28, -12) },
  ];
  for (const q of punti) {
    const verso = P((c.x - q.p.x) / r, (c.y - q.p.y) / r);
    prims.push({ t: 'freccia', da: q.p, a: P(q.p.x + q.v.x * lungV, q.p.y + q.v.y * lungV), tinta: 'blu', spessore: 2.6 });
    prims.push({ t: 'freccia', da: P(q.p.x + verso.x * 8, q.p.y + verso.y * 8), a: P(q.p.x + verso.x * (8 + lungA), q.p.y + verso.y * (8 + lungA)), tinta: 'rosso', spessore: 2.6 });
    prims.push({ t: 'cerchio', c: q.p, r: 7, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
    // La v accanto alla punta della sua freccia, la a accanto alla sua.
    prims.push(scritta(q.p.x + q.v.x * lungV + q.sv.x, q.p.y + q.v.y * lungV + q.sv.y, 'v', { corpo: 13, tinta: 'blu', corsivo: true }));
    prims.push(scritta(q.p.x + q.sa.x, q.p.y + q.sa.y, 'a', { corpo: 13, tinta: 'rosso', corsivo: true }));
  }
  prims.push(scritta(200, 228, '', { chiave: 'fis.p3.giro', corpo: 11, peso: 'normale' }));
  prims.push(scritta(200, 250, '', { chiave: 'fis.p3.centripeta', corpo: 11, tinta: 'rosso' }));
  registra('fis-p3-circolare', fig(400, 264, prims, 'fis.p3.circolareDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 3 (posizione 390): la mappa dei sei blocchi, come quelle delle parti 1 e 2 (riquadri larghi 176,
// perché il nome tedesco più lungo, « Zeit und Geschwindigkeit », ci stia con un po' d'aria).
// ---------------------------------------------------------------------------

export const MAPPA_P3 = {
  blocchi: [
    { chiave: 'fis.p3.bDescrivere', lezioni: 'fis.p3.lezDescrivere', numeri: [1, 2, 3, 4, 5], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p3.bVelocita', lezioni: 'fis.p3.lezVelocita', numeri: [6, 7, 8, 9, 10], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p3.bUniforme', lezioni: 'fis.p3.lezUniforme', numeri: [11, 12, 13, 14, 15], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p3.bAccelerato', lezioni: 'fis.p3.lezAccelerato', numeri: [16, 17], riempi: 'pienoRosso', bordo: 'rosso' },
    { chiave: 'fis.p3.bCaduta', lezioni: 'fis.p3.lezCaduta', numeri: [18, 19], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p3.bCircolare', lezioni: 'fis.p3.lezCircolare', numeri: [20], riempi: 'pieno', bordo: 'celeste' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P3;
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
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p3.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, largo, alto, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p3-mappa', fig(400, 340, prims, 'fis.p3.mappaDid'));
}
