// Le figure dei 26 cantoni: la carta delle grandi regioni, e per ogni cantone
// la carta della sua posizione e la carta del suo territorio.
//
// I confini non sono disegnati a mano: vengono dai dati UST GEOSTAT / swisstopo
// (cantoniGeo.ts) attraverso gli attrezzi di cantoni.ts. I nomi dei luoghi sono
// scritti nella lingua del posto, come sulle carte di swisstopo.
import { registra, type Ancora, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { NOMI_LAGHI, SIGLE, anelliCantone, baricentro, anelliLago, arrotonda, contornoGruppo, daGradi, incatena, lineeAttorno, lineeDiConfine, percorso, riquadro, ritaglia, ritagliaLinea, scalaCarta, type PuntoKm, type Scatola } from './cantoni';
import { LUOGHI, VETTE } from './cantoniLuoghi';
import { POSTI_CARTE } from './cantoniPosti';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// Le sette grandi regioni dell'UST (le « regioni NUTS 2 » della statistica
// europea), nell'ordine del comunicato UST 2026-0167. Cinque riempimenti chiari
// bastano: due regioni con lo stesso colore non si toccano mai (il Lemano e
// Zurigo, la Svizzera nordoccidentale e il Ticino).
export const REGIONI: { n: number; sigle: string[]; riempi: Tinta; bordo: Tinta; chiave: string }[] = [
  { n: 1, sigle: ['VD', 'VS', 'GE'], riempi: 'pienoVerde', bordo: 'verde', chiave: 'gfa.ct.reg1' },
  { n: 2, sigle: ['BE', 'FR', 'SO', 'NE', 'JU'], riempi: 'pieno', bordo: 'blu', chiave: 'gfa.ct.reg2' },
  { n: 3, sigle: ['BS', 'BL', 'AG'], riempi: 'pienoOcra', bordo: 'ocra', chiave: 'gfa.ct.reg3' },
  { n: 4, sigle: ['ZH'], riempi: 'pienoVerde', bordo: 'verde', chiave: 'gfa.ct.reg4' },
  { n: 5, sigle: ['GL', 'SH', 'AR', 'AI', 'SG', 'GR', 'TG'], riempi: 'pienoRosso', bordo: 'rosso', chiave: 'gfa.ct.reg5' },
  { n: 6, sigle: ['LU', 'UR', 'SZ', 'OW', 'NW', 'ZG'], riempi: 'pienoViola', bordo: 'viola', chiave: 'gfa.ct.reg6' },
  { n: 7, sigle: ['TI'], riempi: 'pienoOcra', bordo: 'ocra', chiave: 'gfa.ct.reg7' },
];

// Dove stanno le sigle sulla carta d'insieme. I posti sono stati trovati con
// posaScritta (cantoni.ts): il punto del cantone più lontano dai confini dove
// la sigla non ne tocca nessuno. Tre cantoni sono troppo piccoli o troppo sottili per la loro
// sigla a questa scala (Basilea Città, Appenzello Esterno, Ginevra): la sigla sta fuori, con una lineetta che porta dentro
// il cantone. Il test controlla di nuovo che ogni sigla stia nel suo cantone
// (o che la sua lineetta ci arrivi) e che nessuna tocchi un confine.
type Posto = Punto | { fuori: Punto; da: Punto; a: Punto };
export const SIGLE_PANORAMICA: Record<string, Posto> = {
  ZH: P(273, 54.5),
  BE: P(172.5, 127),
  LU: P(219.5, 105.5),
  UR: P(269, 146),
  SZ: P(279.5, 113.5),
  OW: P(228.5, 138.5),
  NW: P(247.9, 127.2),
  GL: P(313, 122.5),
  ZG: P(259.5, 96),
  FR: P(125, 164),
  SO: P(163.5, 86.5),
  BS: { fuori: P(168.5, 28), da: P(169.5, 34), a: P(170.8, 41.8) },
  BL: P(189, 60),
  SH: P(259.5, 18.5),
  AR: { fuori: P(375, 67.5), da: P(367.5, 67.5), a: P(327.8, 67.3) },
  AI: P(340.5, 73),
  SG: P(336, 100),
  GR: P(373.5, 158),
  AG: P(226, 55.5),
  TG: P(304.5, 36.5),
  TI: P(280.5, 204.5),
  VD: P(74, 165),
  VS: P(184.5, 230),
  NE: P(95, 115.5),
  GE: { fuori: P(29.5, 244.5), da: P(28, 238.5), a: P(25.8, 229.8) },
  JU: P(131, 68),
};
// Nidvaldo, tagliato dal Lago dei Quattro Cantoni, ha la sigla un poco più piccola.
export const CORPO_SIGLA: Record<string, number> = { NW: 8 };

// I laghi della carta d'insieme: i nove più grandi, da 39 km² in su (tutto il
// lago, anche la parte all'estero, ritagliata dalla cornice della carta).
export const LAGHI_PANORAMICA = ['Lac Léman', 'Bodensee', 'Lac de Neuchâtel', 'Lago Maggiore', 'Vierwaldstättersee', 'Zürichsee', 'Lago di Lugano', 'Thunersee', 'Bielersee / Lac de Bienne'];

// Le tolleranze della carta d'insieme: 2,2 km sono meno di 3 punti del disegno
// (1 km per i laghi, che sono stretti). Con meno punti il disegno resta
// sotto i 12000 caratteri.
export const TOL_PANORAMICA = 2.2;
export const TOL_LAGHI_PANORAMICA = 1.0;

// ---------------------------------------------------------------------------
// La carta delle grandi regioni con i 26 cantoni
// ---------------------------------------------------------------------------

// I pezzi della carta d'insieme, come sono disegnati (punti interi): servono
// alla figura e a chi controlla dove stanno le sigle.
export function panoramica() {
  const { px, pxKm } = scalaCarta(riquadro(SIGLE), 10, 6, 440, 274);
  const regione = (s: string) => REGIONI.find((g) => g.sigle.includes(s))!.n;
  // Fra due regioni il confine è il contorno delle regioni stesse; dentro una
  // regione si disegnano sottili i confini fra i suoi cantoni.
  const { interni } = lineeDiConfine(TOL_PANORAMICA, px, (a, b) => regione(a) === regione(b));
  const regioni = REGIONI.map((g) => arrotonda(contornoGruppo(g.sigle, TOL_PANORAMICA).map((r) => r.map(px))));
  const cantoni = Object.fromEntries(SIGLE.map((s) => [s, arrotonda(anelliCantone(s, TOL_PANORAMICA).map((r) => r.map(px)))]));
  const cornice = { x0: 2, x1: 458, y0: 2, y1: 284 };
  const laghi = LAGHI_PANORAMICA.map((n) => arrotonda(anelliLago(n, TOL_LAGHI_PANORAMICA).map((r) => ritaglia(r.map(px), cornice)).filter((r) => r.length > 2)));
  return { px, pxKm, regioni, interni: incatena(arrotonda(interni)), cantoni, laghi };
}

{
  const { regioni, interni, laghi } = panoramica();
  const prims: Prim[] = [];
  REGIONI.forEach((g, i) => prims.push({ t: 'path', d: percorso(regioni[i], true, 0), riempi: g.riempi, bordo: 'base', spessore: 1.4 }));
  prims.push({ t: 'path', d: percorso(interni, false, 0), bordo: 'base', spessore: 0.6 });
  // I laghi sopra i confini, come sulle carte: un confine che passa in mezzo
  // a un lago non si vede.
  prims.push({ t: 'path', d: percorso(laghi.flat(), true, 0), riempi: 'celeste' });
  for (const s of SIGLE) {
    const posto = SIGLE_PANORAMICA[s];
    if ('fuori' in posto) {
      prims.push({ t: 'linea', da: posto.da, a: posto.a, tinta: 'base', spessore: 0.8 });
      prims.push({ t: 'testo', p: posto.fuori, testo: s, corpo: 9, peso: 'forte', ancora: 'mezzo' });
    } else prims.push({ t: 'testo', p: posto, testo: s, corpo: CORPO_SIGLA[s] ?? 9, peso: 'forte', ancora: 'mezzo' });
  }
  REGIONI.forEach((g, i) => {
    const x = 10 + (i < 4 ? 0 : 226);
    const y = 296 + (i % 4) * 18;
    prims.push({ t: 'poly', punti: [P(x, y - 6), P(x + 12, y - 6), P(x + 12, y + 6), P(x, y + 6)], riempi: g.riempi, bordo: g.bordo, spessore: 1.2, chiusa: true });
    prims.push({ t: 'testo', p: P(x + 18, y), testo: '', chiave: g.chiave, corpo: 9, peso: 'forte', tinta: g.bordo, ancora: 'inizio' });
  });
  registra('gfa-cantoni-regioni', fig(460, 368, prims, 'gfa.ct.regioniDid'));
}

// ---------------------------------------------------------------------------
// La carta di ogni cantone
// ---------------------------------------------------------------------------
//
// Il cantone colorato come la sua grande regione, i confini dei cantoni vicini
// (sottili) e quello di Stato (tratteggiato), i laghi, il capoluogo (quadratino),
// alcune località (pallini), la vetta più alta (triangolo), le sigle dei vicini e
// i nomi dei paesi esteri. In un angolo, una piccola Svizzera con il cantone in
// rosso; sotto, la legenda, la scala e il nord.
//
// Dove scrivere ogni nome non si cerca mentre l'app si apre: l'ha trovato una
// volta per tutte scripts/posa-cantoni.cjs, che ha scritto cantoniPosti.ts.
// Il test rifà i controlli sul disegno: nessuna scritta tocca una linea o
// un'altra scritta, ogni sigla sta nel suo cantone, ogni paese fuori dalla Svizzera.

export const CORNICE_W = 448;
export const CORNICE_HMAX = 300;
export const INSERTO = { w: 92, h: 60 };
export const PAESI = ['FR', 'DE', 'IT', 'AT', 'LI'] as const;

export type PezziCarta = {
  w: number; h: number; cornice: Scatola; pxKm: number; px: (p: PuntoKm) => Punto;
  cantone: Punto[][]; interni: Punto[][]; esterni: Punto[][]; laghi: Punto[][];
  vicini: { sigla: string; anelli: Punto[][] }[];
  luoghi: { nome: string; p: Punto }[]; vetta: { nome: string; quota: number; p: Punto };
  inserto: { box: Scatola; svizzera: Punto[][]; cantone: Punto[][]; centro: Punto };
  scala: { km: number; px: number };
};

// La finestra della carta: il cantone con un margine, la stessa scala sui due
// assi; se il cantone è alto e stretto, la carta mostra più spazio ai lati.
function finestra(sigla: string) {
  const r = riquadro([sigla]);
  const de = r.e1 - r.e0;
  const dn = r.n1 - r.n0;
  const m = Math.max(4, 0.12 * Math.max(de, dn));
  const pxKm = Math.min(CORNICE_W / (de + 2 * m), CORNICE_HMAX / (dn + 2 * m));
  const H = Math.round(Math.min(CORNICE_HMAX, (dn + 2 * m) * pxKm));
  const ce = (r.e0 + r.e1) / 2;
  const cn = (r.n0 + r.n1) / 2;
  const e0 = ce - CORNICE_W / 2 / pxKm;
  const n1 = cn + H / 2 / pxKm;
  const t = (v: number) => Math.round(v * 10) / 10;
  const px = (p: PuntoKm): Punto => ({ x: t(6 + (p.e - e0) * pxKm), y: t(6 + (n1 - p.n) * pxKm) });
  return { px, pxKm, H, cornice: { x0: 6, x1: 6 + CORNICE_W, y0: 6, y1: 6 + H } };
}

// L'angolo della piccola Svizzera: 0 in alto a sinistra, 1 in alto a destra,
// 2 in basso a sinistra, 3 in basso a destra.
export function boxInserto(c: Scatola, angolo: number): Scatola {
  const x0 = angolo % 2 === 0 ? c.x0 + 4 : c.x1 - 4 - INSERTO.w;
  const y0 = angolo < 2 ? c.y0 + 4 : c.y1 - 4 - INSERTO.h;
  return { x0, x1: x0 + INSERTO.w, y0, y1: y0 + INSERTO.h };
}

export function pezziCarta(sigla: string, tol: number, angolo: number): PezziCarta {
  const { px, pxKm, H, cornice } = finestra(sigla);
  const poligoni = (anelli: PuntoKm[][]) => arrotonda(anelli.map((r) => ritaglia(r.map(px), cornice)).filter((r) => r.length > 2 && Math.abs(areaPx(r)) > 2));
  const linee = (l: Punto[][]) => arrotonda(l.flatMap((x) => ritagliaLinea(x, cornice)));
  const { interni, esterni } = lineeAttorno(sigla, tol, px);
  const laghi = NOMI_LAGHI.flatMap((n) => poligoni(anelliLago(n, tol)));
  const vicini = SIGLE.filter((s) => s !== sigla).map((s) => ({ sigla: s, anelli: poligoni(anelliCantone(s, tol)) })).filter((v) => v.anelli.length);
  const luoghi = LUOGHI[sigla].map((l) => ({ nome: l.nome, p: px(daGradi(l.lat, l.lon)) }));
  const v = VETTE[sigla];
  // La piccola Svizzera, con la sua scala.
  const box = boxInserto(cornice, angolo);
  const r = riquadro(SIGLE);
  const k = Math.min((INSERTO.w - 8) / (r.e1 - r.e0), (INSERTO.h - 8) / (r.n1 - r.n0));
  const ox = box.x0 + (INSERTO.w - (r.e1 - r.e0) * k) / 2;
  const oy = box.y0 + (INSERTO.h - (r.n1 - r.n0) * k) / 2;
  const pi = (p: PuntoKm): Punto => ({ x: Math.round((ox + (p.e - r.e0) * k) * 10) / 10, y: Math.round((oy + (r.n1 - p.n) * k) * 10) / 10 });
  // La scala: un numero tondo di km che misuri fra 40 e 90 punti.
  const km = [1, 2, 5, 10, 20, 50].find((x) => x * pxKm >= 40) ?? 50;
  return {
    w: W_CARTA, h: 6 + H + 34, cornice, pxKm, px,
    // I pezzetti di cantone più piccoli di 10 punti quadrati (enclavi di meno di
    // un paio di km²) non si disegnano: sulla carta sembrerebbero dei triangolini neri.
    cantone: poligoni(anelliCantone(sigla, tol)).filter((r) => Math.abs(areaPx(r)) >= 10),
    interni: linee(interni), esterni: linee(esterni), laghi, vicini, luoghi,
    vetta: { nome: v.nome, quota: v.quota, p: px(daGradi(v.lat, v.lon)) },
    // Nella piccola Svizzera un punto vale circa 4 km: bastano confini più grossolani.
    inserto: { box, svizzera: arrotonda(contornoGruppo(SIGLE, 6).map((x) => x.map(pi))), cantone: arrotonda(anelliCantone(sigla, 3).map((x) => x.map(pi))), centro: pi(baricentro(sigla)) },
    scala: { km, px: Math.round(km * pxKm * 10) / 10 },
  };
}

const areaPx = (r: Punto[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2;
export const W_CARTA = 460;

// I nomi dei paesi vicini e le parole della legenda, nel dizionario.
export const CHIAVE_PAESE: Record<string, string> = { FR: 'gfa.ct.FR', DE: 'gfa.ct.DE', IT: 'gfa.ct.IT', AT: 'gfa.ct.AT', LI: 'gfa.ct.LI' };

// La regione e quindi il colore di un cantone.
export const regioneDi = (s: string) => REGIONI.find((g) => g.sigle.includes(s))!;

// Le scritte della carta di un cantone, come le scrive la figura: servono
// anche a scripts/posa-cantoni.cjs per sapere quanto spazio prendono.
export const CORPO = { capoluogo: 10, luogo: 9, vetta: 8, vicino: 8, paese: 9 };
// La vetta si scrive su due righe, il nome e sotto la quota: più stretta, trova posto più facilmente.
export const righeVetta = (sigla: string) => [VETTE[sigla].nome, `${VETTE[sigla].quota} m`];
export const INTERLINEA_VETTA = CORPO.vetta * 1.05;

export function cartaCantone(sigla: string, posti: PostiCarta): Figura {
  const k = pezziCarta(sigla, posti.tol, posti.angolo);
  const g = regioneDi(sigla);
  const prims: Prim[] = [];
  prims.push({ t: 'path', d: percorso(k.cantone, true, 0), riempi: g.riempi });
  if (k.interni.length) prims.push({ t: 'path', d: percorso(incatena(k.interni), false, 0), bordo: 'tenue', spessore: 0.7 });
  if (k.esterni.length) prims.push({ t: 'path', d: percorso(incatena(k.esterni), false, 0), bordo: 'tenue', spessore: 1.4, tratteggio: true });
  prims.push({ t: 'path', d: percorso(k.cantone, true, 0), bordo: 'base', spessore: 1.6 });
  // I laghi sopra i confini, come sulla carta d'insieme: il confine in mezzo a un lago non si vede.
  if (k.laghi.length) prims.push({ t: 'path', d: percorso(k.laghi, true, 0), riempi: 'celeste' });
  // La piccola Svizzera.
  const b = k.inserto.box;
  prims.push({ t: 'poly', punti: [P(b.x0, b.y0), P(b.x1, b.y0), P(b.x1, b.y1), P(b.x0, b.y1)], riempi: 'sfondo', bordo: 'tenue', spessore: 0.8, chiusa: true });
  prims.push({ t: 'path', d: percorso(k.inserto.svizzera, true, 0), bordo: 'tenue', spessore: 0.8 });
  // Un cantone piccolo, nella piccola Svizzera, è un puntino rosso.
  const minuscolo = k.inserto.cantone.reduce((t, r) => t + Math.abs(areaPx(r)), 0) < 12;
  if (minuscolo) prims.push({ t: 'cerchio', c: k.inserto.centro, r: 2.2, riempi: 'rosso' });
  else prims.push({ t: 'path', d: percorso(k.inserto.cantone, true, 0), riempi: 'rosso' });
  // I simboli.
  const v = k.vetta.p;
  prims.push({ t: 'poly', punti: [P(v.x, v.y - 4), P(v.x + 4, v.y + 3), P(v.x - 4, v.y + 3)], riempi: 'base', chiusa: true });
  k.luoghi.forEach((l, i) => {
    if (!posti.luoghi[i]) return;
    if (i === 0) prims.push({ t: 'poly', punti: [P(l.p.x - 3, l.p.y - 3), P(l.p.x + 3, l.p.y - 3), P(l.p.x + 3, l.p.y + 3), P(l.p.x - 3, l.p.y + 3)], riempi: 'base', chiusa: true });
    else prims.push({ t: 'cerchio', c: l.p, r: 2.2, riempi: 'base' });
  });
  // Le scritte.
  for (const [s, p] of Object.entries(posti.vicini)) prims.push({ t: 'testo', p: P(p[0], p[1]), testo: s, corpo: CORPO.vicino, peso: 'forte', tinta: 'tenue', ancora: 'mezzo' });
  for (const [s, p] of Object.entries(posti.paesi)) prims.push({ t: 'testo', p: P(p[0], p[1]), testo: '', chiave: CHIAVE_PAESE[s], corpo: CORPO.paese, corsivo: true, tinta: 'tenue', ancora: 'mezzo' });
  k.luoghi.forEach((l, i) => {
    const q = posti.luoghi[i];
    if (!q) return;
    prims.push({ t: 'testo', p: P(q[0], q[1]), testo: l.nome, corpo: i === 0 ? CORPO.capoluogo : CORPO.luogo, peso: i === 0 ? 'forte' : undefined, ancora: q[2] });
  });
  // Le lineette di richiamo, prima delle scritte.
  const richiami = [...posti.luoghi.map((q) => (q && q.length === 7 ? (q.slice(3) as number[]) : null)), posti.vetta.length === 6 ? posti.vetta.slice(2) : null];
  for (const r of richiami) if (r) prims.push({ t: 'linea', da: P(r[0], r[1]), a: P(r[2], r[3]), tinta: 'base', spessore: 0.7 });
  const pv = posti.vetta;
  righeVetta(sigla).forEach((t, i) => prims.push({ t: 'testo', p: P(pv[0], Math.round((pv[1] + (i - 0.5) * INTERLINEA_VETTA) * 10) / 10), testo: t, corpo: CORPO.vetta, corsivo: true, ancora: 'mezzo' }));
  // La cornice, sopra a tutto: dove taglia un confine o un lago, la carta finisce.
  const c = k.cornice;
  prims.push({ t: 'poly', punti: [P(c.x0, c.y0), P(c.x1, c.y0), P(c.x1, c.y1), P(c.x0, c.y1)], bordo: 'tenue', spessore: 1, chiusa: true });
  // La legenda, la scala e il nord.
  const y = c.y1 + 17;
  prims.push({ t: 'poly', punti: [P(8, y - 3), P(14, y - 3), P(14, y + 3), P(8, y + 3)], riempi: 'base', chiusa: true });
  prims.push({ t: 'testo', p: P(19, y), testo: '', chiave: 'gfa.ct.capoluogo', corpo: 9, ancora: 'inizio' });
  prims.push({ t: 'cerchio', c: P(98, y), r: 2.2, riempi: 'base' });
  prims.push({ t: 'testo', p: P(104, y), testo: '', chiave: 'gfa.ct.localita', corpo: 9, ancora: 'inizio' });
  prims.push({ t: 'poly', punti: [P(188, y - 4), P(192, y + 3), P(184, y + 3)], riempi: 'base', chiusa: true });
  prims.push({ t: 'testo', p: P(197, y), testo: '', chiave: 'gfa.ct.vetta', corpo: 9, ancora: 'inizio' });
  const x0 = 300;
  const x1 = x0 + k.scala.px;
  prims.push({ t: 'path', d: `M ${x0} ${y - 3} V ${y + 2} H ${x1} V ${y - 3}`, bordo: 'base', spessore: 1.2 });
  prims.push({ t: 'testo', p: P(x1 + 5, y), testo: `${k.scala.km} km`, corpo: 9, ancora: 'inizio' });
  prims.push({ t: 'freccia', da: P(448, y + 8), a: P(448, y - 8), tinta: 'base', spessore: 1.2 });
  prims.push({ t: 'testo', p: P(439, y), testo: 'N', corpo: 9, peso: 'forte', ancora: 'mezzo' });
  return fig(k.w, k.h, prims, 'gfa.ct.cartaDid');
}

// La carta-quiz: la Svizzera con tutti i confini e un solo cantone in rosso.
export function cartaQuiz(sigla: string): Figura {
  const { px, laghi } = panoramica();
  const tondo = (a: PuntoKm[][]) => arrotonda(a.map((r) => r.map(px)));
  const prims: Prim[] = [
    { t: 'path', d: percorso(tondo(anelliCantone(sigla, TOL_PANORAMICA)), true, 0), riempi: 'rosso' },
    { t: 'path', d: percorso(laghi.flat(), true, 0), riempi: 'celeste' },
    { t: 'path', d: percorso(incatena(arrotonda(lineeDiConfine(TOL_PANORAMICA, px).interni)), false, 0), bordo: 'base', spessore: 0.7 },
    { t: 'path', d: percorso(tondo(contornoGruppo(SIGLE, TOL_PANORAMICA)), true, 0), bordo: 'base', spessore: 1.6 },
  ];
  return fig(460, 290, prims, 'gfa.ct.quizDid');
}

// Dove stanno le scritte della carta di un cantone (cantoniPosti.ts).
export type PostiCarta = {
  tol: number;
  angolo: number;
  // [x, y, ancora] e, se la scritta è lontana dal simbolo, la lineetta di richiamo (x1, y1, x2, y2)
  luoghi: ([number, number, Ancora] | [number, number, Ancora, number, number, number, number] | null)[];
  vetta: [number, number] | [number, number, number, number, number, number];
  vicini: Record<string, [number, number]>;
  paesi: Record<string, [number, number]>;
};

for (const s of SIGLE) {
  const posti = POSTI_CARTE[s];
  if (posti) registra(`gfa-ct-${s.toLowerCase()}`, cartaCantone(s, posti));
  registra(`gfa-ct-quiz-${s.toLowerCase()}`, cartaQuiz(s));
}
