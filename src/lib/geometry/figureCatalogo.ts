// Il catalogo delle figure di geometria.
//
// Due regole che valgono per tutte.
//
// 1) Le proporzioni sono vere. Se la figura dice che i cateti sono 3 e 4, sul
//    disegno stanno davvero come 3 sta a 4. Un disegno che mente insegna a
//    diffidare del disegno, ed è l'ultima cosa che serve in geometria.
// 2) Le parole passano dal dizionario (chiave), le lettere e i numeri no.
//    Così « cateto » diventa « Kathete » in tedesco senza ridisegnare niente.
import { registra, puntoSuCerchio, type Figura, type Prim, type Punto } from './figure';

// Scorciatoie, per tenere le figure corte e leggibili.
const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// Teorema di Pitagora
// ---------------------------------------------------------------------------

// Il triangolo di riferimento: cateti 3 e 4 unità, cioè 112,5 e 150 pixel.
// Le stesse coordinate servono alla figura delle lettere e a quella dell'esempio,
// quindi il 3-4-5 è esatto in tutte e due.
const PIT_C = P(95, 150); // il vertice dell'angolo retto
const PIT_A = P(95, 37.5); // in alto
const PIT_B = P(245, 150); // a destra

function triangoloPitagora(riempi: 'pieno' | 'verde'): Prim[] {
  return [
    { t: 'poly', punti: [PIT_A, PIT_C, PIT_B], riempi, bordo: 'base', spessore: 2, chiusa: true },
    { t: 'angoloRetto', v: PIT_C, a: PIT_A, b: PIT_B, lato: 13 },
  ];
}

registra(
  'pitagora',
  fig(300, 200, [
    ...triangoloPitagora('pieno'),
    // L'ipotenusa in rosso, come nel disegno di riferimento.
    { t: 'linea', da: PIT_A, a: PIT_B, tinta: 'rosso', spessore: 2.6 },
    { t: 'quota', da: PIT_C, a: PIT_A, scarto: -24, testo: 'a', chiave: 'fig.cateto', tinta: 'blu' },
    { t: 'quota', da: PIT_C, a: PIT_B, scarto: 26, testo: 'b', chiave: 'fig.cateto', tinta: 'verde' },
    { t: 'freccia', da: P(252, 58), a: P(182, 87), tinta: 'rosso' },
    { t: 'testo', p: P(296, 44), testo: 'c', chiave: 'fig.ipotenusa', tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'fine' },
    { t: 'testo', p: P(84, 32), testo: 'A', corpo: 13, peso: 'forte', corsivo: true, ancora: 'fine' },
    { t: 'testo', p: P(84, 164), testo: 'C', corpo: 13, peso: 'forte', corsivo: true, ancora: 'fine' },
    { t: 'testo', p: P(258, 162), testo: 'B', corpo: 13, peso: 'forte', corsivo: true, ancora: 'inizio' },
    { t: 'testo', p: P(120, 142), testo: '90°', corpo: 10, tinta: 'ocra', peso: 'forte', ancora: 'inizio' },
  ]),
);

registra(
  'pitagora-345',
  fig(300, 200, [
    ...triangoloPitagora('verde'),
    { t: 'quota', da: PIT_C, a: PIT_A, scarto: -24, testo: '3 cm', tinta: 'blu' },
    { t: 'quota', da: PIT_C, a: PIT_B, scarto: 26, testo: '4 cm', tinta: 'verde' },
    { t: 'testo', p: P(196, 72), testo: 'c = ?', tinta: 'rosso', corpo: 14, peso: 'forte', ancora: 'inizio' },
    { t: 'testo', p: P(84, 32), testo: 'A', corpo: 13, peso: 'forte', corsivo: true, ancora: 'fine' },
    { t: 'testo', p: P(84, 164), testo: 'C', corpo: 13, peso: 'forte', corsivo: true, ancora: 'fine' },
    { t: 'testo', p: P(258, 162), testo: 'B', corpo: 13, peso: 'forte', corsivo: true, ancora: 'inizio' },
  ]),
);

// L'esempio svolto della lezione: cateti 8 e 15, ipotenusa 17.
// Scala: 10 pixel per unità, quindi 80 e 150 pixel.
registra(
  'pitagora-8-15-17',
  fig(300, 200, (() => {
    const C = P(95, 150);
    const A = P(95, 70);
    const B = P(245, 150);
    return [
      { t: 'poly', punti: [A, C, B], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: C, a: A, b: B, lato: 13 },
      { t: 'linea', da: A, a: B, tinta: 'rosso', spessore: 2.6 },
      { t: 'quota', da: C, a: A, scarto: -24, testo: '8 cm', tinta: 'blu' },
      { t: 'quota', da: C, a: B, scarto: 26, testo: '15 cm', tinta: 'verde' },
      { t: 'testo', p: P(188, 92), testo: '17 cm', tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'inizio' },
      { t: 'testo', p: P(150, 24), testo: '8² + 15² = 289', corpo: 12, peso: 'forte', ancora: 'mezzo' },
    ];
  })()),
);

// ---------------------------------------------------------------------------
// Angoli
// ---------------------------------------------------------------------------

// Un angolo disegnato da solo: due lati dal vertice, l'archetto e il nome.
function angoloSingolo(cx: number, cy: number, gradi: number, chiave: string, raggio = 42): Prim[] {
  const v = P(cx, cy);
  const a = P(cx + raggio, cy);
  const b = puntoSuCerchio(v, raggio, gradi);
  const prims: Prim[] = [
    { t: 'linea', da: v, a, tinta: 'base', spessore: 2 },
    { t: 'linea', da: v, a: b, tinta: 'base', spessore: 2 },
    { t: 'angolo', v, a, b, r: 17, testo: `${gradi}°`, tinta: 'ocra' },
    { t: 'testo', p: P(cx, cy + 30), testo: '', chiave, corpo: 11, peso: 'forte', ancora: 'mezzo' },
  ];
  if (gradi === 90) prims.splice(2, 1, { t: 'angoloRetto', v, a, b, lato: 12, tinta: 'ocra' },
    { t: 'testo', p: P(cx + 26, cy - 22), testo: '90°', tinta: 'ocra', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  return prims;
}

registra(
  'angoli-tipi',
  fig(360, 130, [
    ...angoloSingolo(40, 80, 40, 'fig.acuto'),
    ...angoloSingolo(130, 80, 90, 'fig.retto'),
    ...angoloSingolo(230, 80, 130, 'fig.ottuso'),
    ...angoloSingolo(320, 80, 180, 'fig.piatto'),
  ]),
);

registra(
  'angoli-complementari',
  fig(300, 160, (() => {
    const v = P(60, 130);
    const orizz = P(200, 130);
    const vert = P(60, 20);
    const mezzo = puntoSuCerchio(v, 110, 65);
    return [
      { t: 'linea', da: v, a: orizz, tinta: 'base', spessore: 2 },
      { t: 'linea', da: v, a: vert, tinta: 'base', spessore: 2 },
      { t: 'linea', da: v, a: mezzo, tinta: 'viola', spessore: 2 },
      { t: 'angolo', v, a: orizz, b: mezzo, r: 34, testo: '25°', tinta: 'blu' },
      { t: 'angolo', v, a: mezzo, b: vert, r: 56, testo: '65°', tinta: 'verde' },
      { t: 'angoloRetto', v, a: orizz, b: vert, lato: 13, tinta: 'ocra' },
      { t: 'testo', p: P(210, 40), testo: '25° + 65° = 90°', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(210, 58), testo: '', chiave: 'fig.complementari', corpo: 11, tinta: 'viola', ancora: 'mezzo' },
    ];
  })()),
);

registra(
  'angoli-supplementari',
  fig(320, 150, (() => {
    const v = P(160, 115);
    const destra = P(300, 115);
    const sinistra = P(20, 115);
    const alto = puntoSuCerchio(v, 95, 130);
    return [
      { t: 'linea', da: sinistra, a: destra, tinta: 'base', spessore: 2 },
      { t: 'linea', da: v, a: alto, tinta: 'viola', spessore: 2 },
      { t: 'angolo', v, a: destra, b: alto, r: 38, testo: '130°', tinta: 'blu' },
      { t: 'angolo', v, a: alto, b: sinistra, r: 24, testo: '50°', tinta: 'verde' },
      { t: 'testo', p: P(160, 142), testo: '130° + 50° = 180°', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(160, 20), testo: '', chiave: 'fig.supplementari', corpo: 11, tinta: 'viola', ancora: 'mezzo' },
    ];
  })()),
);

// ---------------------------------------------------------------------------
// Poligoni
// ---------------------------------------------------------------------------

// Un poligono regolare di n lati, centrato, con il primo vertice in alto.
function poligonoRegolare(c: Punto, r: number, n: number, rotazione = 90): Punto[] {
  return Array.from({ length: n }, (_, i) => puntoSuCerchio(c, r, rotazione + (360 * i) / n));
}

// Perché la somma fa (n − 2) · 180°: dal primo vertice partono le diagonali e
// il poligono si spezza in n − 2 triangoli, ognuno da 180°.
registra(
  'poligono-triangoli',
  fig(320, 190, (() => {
    const c = P(110, 95);
    const v = poligonoRegolare(c, 78, 6, 90);
    const prims: Prim[] = [
      { t: 'poly', punti: v, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
    ];
    // Le diagonali dal primo vertice: tre triangoli... anzi quattro, per n = 6.
    for (let i = 2; i < v.length - 1; i++) {
      prims.push({ t: 'linea', da: v[0], a: v[i], tinta: 'viola', spessore: 1.6, tratteggio: true });
    }
    const centri = [
      { p: P(c.x + 44, c.y - 34), n: '1' },
      { p: P(c.x + 46, c.y + 20), n: '2' },
      { p: P(c.x - 4, c.y + 48), n: '3' },
      { p: P(c.x - 48, c.y + 16), n: '4' },
    ];
    for (const z of centri) {
      prims.push({ t: 'testo', p: z.p, testo: z.n, tinta: 'viola', corpo: 13, peso: 'forte', ancora: 'mezzo' });
    }
    prims.push({ t: 'testo', p: P(248, 76), testo: 'n = 6', corpo: 13, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(248, 98), testo: '(6 − 2) · 180°', corpo: 12, tinta: 'blu', peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(248, 120), testo: '= 720°', corpo: 13, tinta: 'rosso', peso: 'forte', ancora: 'mezzo' });
    return prims;
  })()),
);

// Gli angoli esterni, che insieme fanno un giro completo.
registra(
  'poligono-esterni',
  fig(300, 200, (() => {
    const c = P(130, 100);
    const r = 70;
    const v = poligonoRegolare(c, r, 8, 90);
    const prims: Prim[] = [
      { t: 'poly', punti: v, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
    ];
    // Il prolungamento di ogni lato, e l'angolo esterno che ne nasce.
    for (let i = 0; i < v.length; i++) {
      const a = v[i];
      const b = v[(i + 1) % v.length];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l = Math.hypot(dx, dy);
      const oltre = P(b.x + (dx / l) * 24, b.y + (dy / l) * 24);
      prims.push({ t: 'linea', da: b, a: oltre, tinta: 'tenue', spessore: 1.2, tratteggio: true });
      if (i === 0 || i === 1) {
        const dopo = v[(i + 2) % v.length];
        prims.push({ t: 'angolo', v: b, a: oltre, b: dopo, r: 15, testo: i === 0 ? '45°' : '', tinta: 'ocra' });
      }
    }
    prims.push({ t: 'testo', p: P(258, 86), testo: '360 : 8', corpo: 12, tinta: 'blu', peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(258, 108), testo: '= 45°', corpo: 13, tinta: 'rosso', peso: 'forte', ancora: 'mezzo' });
    return prims;
  })()),
);

// ---------------------------------------------------------------------------
// Quadrilateri
// ---------------------------------------------------------------------------

registra(
  'parallelogramma',
  fig(300, 170, (() => {
    const A = P(70, 30);
    const B = P(230, 30);
    const C = P(190, 125);
    const D = P(30, 125);
    return [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'segni', da: A, a: B, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: D, a: C, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: A, a: D, quanti: 2, tinta: 'verde' },
      { t: 'segni', da: B, a: C, quanti: 2, tinta: 'verde' },
      { t: 'angolo', v: A, a: B, b: D, r: 20, testo: '', tinta: 'ocra' },
      { t: 'angolo', v: C, a: D, b: B, r: 20, testo: '', tinta: 'ocra' },
      { t: 'testo', p: P(150, 152), testo: '', chiave: 'fig.latiOpposti', corpo: 11, tinta: 'viola', ancora: 'mezzo' },
      { t: 'testo', p: P(62, 24), testo: 'A', corpo: 12, peso: 'forte', corsivo: true, ancora: 'fine' },
      { t: 'testo', p: P(238, 24), testo: 'B', corpo: 12, peso: 'forte', corsivo: true, ancora: 'inizio' },
      { t: 'testo', p: P(198, 140), testo: 'C', corpo: 12, peso: 'forte', corsivo: true, ancora: 'inizio' },
      { t: 'testo', p: P(22, 140), testo: 'D', corpo: 12, peso: 'forte', corsivo: true, ancora: 'fine' },
    ];
  })()),
);

registra(
  'rombo-diagonali',
  fig(300, 215, (() => {
    const c = P(110, 100);
    const A = P(c.x, c.y - 76);
    const B = P(c.x + 58, c.y);
    const C = P(c.x, c.y + 76);
    const D = P(c.x - 58, c.y);
    return [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'linea', da: A, a: C, tinta: 'blu', spessore: 1.8, tratteggio: true },
      { t: 'linea', da: B, a: D, tinta: 'verde', spessore: 1.8, tratteggio: true },
      { t: 'angoloRetto', v: c, a: A, b: B, lato: 11, tinta: 'rosso' },
      { t: 'segni', da: A, a: B, quanti: 1, tinta: 'viola' },
      { t: 'segni', da: B, a: C, quanti: 1, tinta: 'viola' },
      { t: 'segni', da: C, a: D, quanti: 1, tinta: 'viola' },
      { t: 'segni', da: D, a: A, quanti: 1, tinta: 'viola' },
      { t: 'testo', p: P(294, 58), testo: '', chiave: 'fig.diagonaliPerp', corpo: 11, tinta: 'rosso', ancora: 'fine' },
      { t: 'testo', p: P(110, 200), testo: '', chiave: 'fig.quattroLatiUguali', corpo: 11, tinta: 'viola', ancora: 'mezzo' },
    ];
  })()),
);

registra(
  'quadrato-area',
  fig(260, 185, (() => {
    const A = P(60, 25);
    const B = P(180, 25);
    const C = P(180, 145);
    const D = P(60, 145);
    return [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: A, a: B, b: D, lato: 11, tinta: 'ocra' },
      { t: 'segni', da: A, a: B, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: B, a: C, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: C, a: D, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: D, a: A, quanti: 1, tinta: 'blu' },
      { t: 'quota', da: D, a: C, scarto: 24, testo: 'l', tinta: 'blu' },
      { t: 'quota', da: C, a: B, scarto: 24, testo: 'l', tinta: 'blu' },
      { t: 'testo', p: P(120, 80), testo: 'A = l · l', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
    ];
  })()),
);

registra(
  'rettangolo-area',
  fig(330, 185, (() => {
    const A = P(105, 30);
    const B = P(285, 30);
    const C = P(285, 140);
    const D = P(105, 140);
    return [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: A, a: B, b: D, lato: 11, tinta: 'ocra' },
      { t: 'quota', da: D, a: C, scarto: 24, testo: 'b', chiave: 'fig.base', tinta: 'verde' },
      { t: 'quota', da: D, a: A, scarto: -24, testo: 'h', chiave: 'fig.altezza', tinta: 'blu' },
      { t: 'testo', p: P(195, 80), testo: 'A = b · h', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
    ];
  })()),
);

registra(
  'trapezio',
  fig(300, 215, (() => {
    const A = P(100, 46);
    const B = P(200, 46);
    const C = P(250, 146);
    const D = P(40, 146);
    const piedeH = P(100, 146);
    return [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'linea', da: A, a: piedeH, tinta: 'blu', spessore: 1.8, tratteggio: true },
      { t: 'angoloRetto', v: piedeH, a: A, b: C, lato: 10, tinta: 'blu' },
      { t: 'quota', da: A, a: B, scarto: -22, testo: 'b', chiave: 'fig.baseMinore', tinta: 'verde' },
      { t: 'quota', da: D, a: C, scarto: 24, testo: 'B', chiave: 'fig.baseMaggiore', tinta: 'verde' },
      { t: 'testo', p: P(92, 100), testo: 'h', tinta: 'blu', corpo: 13, peso: 'forte', ancora: 'fine' },
      { t: 'testo', p: P(150, 203), testo: 'A = (B + b) · h : 2', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
    ];
  })()),
);

// ---------------------------------------------------------------------------
// Cerchio
// ---------------------------------------------------------------------------

registra(
  'cerchio',
  fig(300, 200, (() => {
    const c = P(130, 100);
    const r = 72;
    const bordoD = P(c.x + r, c.y);
    const bordoS = P(c.x - r, c.y);
    const alto = puntoSuCerchio(c, r, 58);
    return [
      { t: 'cerchio', c, r, riempi: 'pieno', bordo: 'base', spessore: 2.4 },
      { t: 'linea', da: bordoS, a: bordoD, tinta: 'verde', spessore: 2 },
      { t: 'linea', da: c, a: alto, tinta: 'blu', spessore: 2 },
      { t: 'cerchio', c, r: 3.2, riempi: 'base', bordo: 'base' },
      { t: 'testo', p: P(c.x - 8, c.y + 16), testo: 'O', corpo: 12, peso: 'forte', corsivo: true, ancora: 'mezzo' },
      { t: 'testo', p: P(c.x + 26, c.y - 30), testo: 'r', chiave: 'fig.raggio', tinta: 'blu', corpo: 12, peso: 'forte', ancora: 'inizio' },
      { t: 'testo', p: P(c.x, c.y + 18), testo: 'd', chiave: 'fig.diametro', tinta: 'verde', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(258, 58), testo: 'C = 2 · r · π', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(258, 80), testo: 'A = r² · π', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
      { t: 'testo', p: P(258, 128), testo: 'd = 2r', corpo: 11, tinta: 'verde', peso: 'forte', ancora: 'mezzo' },
    ];
  })()),
);

registra(
  'settore-circolare',
  fig(300, 200, (() => {
    const c = P(120, 105);
    const r = 76;
    const da = 30;
    const a = 150;
    return [
      { t: 'cerchio', c, r, riempi: 'pieno', bordo: 'base', spessore: 2 },
      // Il settore di 120°, pieno di colore.
      { t: 'path', d: settorePath(c, r, da, a), riempi: 'blu', bordo: 'blu', spessore: 2 },
      { t: 'linea', da: c, a: puntoSuCerchio(c, r, da), tinta: 'base', spessore: 1.6 },
      { t: 'linea', da: c, a: puntoSuCerchio(c, r, a), tinta: 'base', spessore: 1.6 },
      { t: 'angolo', v: c, a: puntoSuCerchio(c, r, da), b: puntoSuCerchio(c, r, a), r: 26, testo: '120°', tinta: 'ocra' },
      { t: 'testo', p: P(248, 78), testo: '120 : 360', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(248, 98), testo: '= 1/3', corpo: 13, tinta: 'rosso', peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(296, 126), testo: '', chiave: 'fig.terzoDelCerchio', corpo: 10, tinta: 'viola', ancora: 'fine' },
    ];
  })()),
);

// Il settore pieno: dal centro al bordo, l'arco, e ritorno.
function settorePath(c: Punto, r: number, da: number, a: number): string {
  const p1 = puntoSuCerchio(c, r, da);
  const p2 = puntoSuCerchio(c, r, a);
  const ampio = Math.abs(a - da) > 180 ? 1 : 0;
  const verso = a > da ? 0 : 1;
  const q = (v: number) => Math.round(v * 10) / 10;
  return `M ${q(c.x)} ${q(c.y)} L ${q(p1.x)} ${q(p1.y)} A ${q(r)} ${q(r)} 0 ${ampio} ${verso} ${q(p2.x)} ${q(p2.y)} Z`;
}

// ---------------------------------------------------------------------------
// Triangoli
// ---------------------------------------------------------------------------

registra(
  'triangoli-per-lati',
  fig(360, 150, (() => {
    const prims: Prim[] = [];
    // Equilatero: tre lati uguali.
    const e = [P(60, 115), P(20, 115), P(40, 80)];
    const eq = [P(20, 118), P(100, 118), P(60, 49)];
    prims.push({ t: 'poly', punti: eq, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'segni', da: eq[0], a: eq[1], quanti: 1, tinta: 'blu' });
    prims.push({ t: 'segni', da: eq[1], a: eq[2], quanti: 1, tinta: 'blu' });
    prims.push({ t: 'segni', da: eq[2], a: eq[0], quanti: 1, tinta: 'blu' });
    prims.push({ t: 'testo', p: P(60, 138), testo: '', chiave: 'fig.equilatero', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    // Isoscele: due lati uguali.
    const is = [P(140, 118), P(220, 118), P(180, 46)];
    prims.push({ t: 'poly', punti: is, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'segni', da: is[1], a: is[2], quanti: 2, tinta: 'verde' });
    prims.push({ t: 'segni', da: is[2], a: is[0], quanti: 2, tinta: 'verde' });
    prims.push({ t: 'testo', p: P(180, 138), testo: '', chiave: 'fig.isoscele', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    // Scaleno: tutti diversi.
    const sc = [P(258, 118), P(345, 118), P(300, 58)];
    prims.push({ t: 'poly', punti: sc, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'segni', da: sc[0], a: sc[1], quanti: 1, tinta: 'rosso' });
    prims.push({ t: 'segni', da: sc[1], a: sc[2], quanti: 2, tinta: 'rosso' });
    prims.push({ t: 'segni', da: sc[2], a: sc[0], quanti: 3, tinta: 'rosso' });
    prims.push({ t: 'testo', p: P(300, 138), testo: '', chiave: 'fig.scaleno', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    void e;
    return prims;
  })()),
);

registra(
  'triangoli-per-angoli',
  fig(360, 150, (() => {
    const prims: Prim[] = [];
    const ac = [P(20, 118), P(100, 118), P(66, 52)];
    prims.push({ t: 'poly', punti: ac, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'angolo', v: ac[0], a: ac[1], b: ac[2], r: 17, tinta: 'ocra' });
    prims.push({ t: 'angolo', v: ac[1], a: ac[2], b: ac[0], r: 17, tinta: 'ocra' });
    prims.push({ t: 'testo', p: P(60, 138), testo: '', chiave: 'fig.acutangolo', corpo: 11, peso: 'forte', ancora: 'mezzo' });

    const re = [P(140, 118), P(220, 118), P(140, 52)];
    prims.push({ t: 'poly', punti: re, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'angoloRetto', v: re[0], a: re[1], b: re[2], lato: 12, tinta: 'ocra' });
    prims.push({ t: 'testo', p: P(180, 138), testo: '', chiave: 'fig.rettangoloTri', corpo: 11, peso: 'forte', ancora: 'mezzo' });

    const ot = [P(255, 118), P(348, 118), P(290, 76)];
    prims.push({ t: 'poly', punti: ot, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true });
    prims.push({ t: 'angolo', v: ot[2], a: ot[0], b: ot[1], r: 19, tinta: 'rosso' });
    prims.push({ t: 'testo', p: P(300, 138), testo: '', chiave: 'fig.ottusangolo', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    return prims;
  })()),
);

// Il triangolo rettangolo isoscele: cateti uguali, angoli acuti di 45°.
registra(
  'triangolo-rettangolo-isoscele',
  fig(300, 190, (() => {
    const C = P(80, 140);
    const A = P(80, 40);
    const B = P(180, 140);
    return [
      { t: 'poly', punti: [A, C, B], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: C, a: A, b: B, lato: 13 },
      { t: 'segni', da: C, a: A, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: C, a: B, quanti: 1, tinta: 'blu' },
      { t: 'angolo', v: A, a: B, b: C, r: 22, testo: '45°', tinta: 'ocra' },
      { t: 'angolo', v: B, a: C, b: A, r: 22, testo: '45°', tinta: 'ocra' },
      { t: 'quota', da: C, a: A, scarto: -22, testo: 'c', tinta: 'blu' },
      { t: 'quota', da: C, a: B, scarto: 24, testo: 'c', tinta: 'blu' },
      { t: 'testo', p: P(224, 72), testo: 'c√2', tinta: 'rosso', corpo: 14, peso: 'forte', ancora: 'inizio' },
      { t: 'freccia', da: P(222, 78), a: P(144, 86), tinta: 'rosso' },
    ];
  })()),
);

// Due triangoli simili: stessi angoli, lati in rapporto 3.
registra(
  'triangoli-simili',
  fig(340, 205, (() => {
    const p1 = [P(20, 130), P(100, 130), P(60, 78)];
    const p2 = [P(150, 160), P(330, 160), P(240, 43)];
    return [
      { t: 'poly', punti: p1, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'poly', punti: p2, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angolo', v: p1[0], a: p1[1], b: p1[2], r: 15, tinta: 'ocra' },
      { t: 'angolo', v: p2[0], a: p2[1], b: p2[2], r: 24, tinta: 'ocra' },
      { t: 'quota', da: p1[0], a: p1[1], scarto: 20, testo: '4 cm', tinta: 'blu', corpo: 11 },
      { t: 'quota', da: p2[0], a: p2[1], scarto: 20, testo: '12 cm', tinta: 'verde', corpo: 11 },
      { t: 'testo', p: P(170, 30), testo: '12 : 4 = 3', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
      { t: 'testo', p: P(60, 60), testo: '', chiave: 'fig.stessiAngoli', corpo: 10, tinta: 'viola', ancora: 'mezzo' },
    ];
  })()),
);

// Seno, coseno e tangente: chi è l'opposto e chi l'adiacente.
registra(
  'trigonometria',
  fig(400, 200, (() => {
    const C = P(125, 150);
    const A = P(125, 70);
    const B = P(305, 150);
    return [
      { t: 'poly', punti: [A, C, B], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: C, a: A, b: B, lato: 13 },
      { t: 'angolo', v: B, a: C, b: A, r: 30, testo: 'θ', tinta: 'ocra' },
      { t: 'quota', da: C, a: A, scarto: -22, testo: '', chiave: 'fig.opposto', tinta: 'blu', corpo: 11 },
      { t: 'quota', da: C, a: B, scarto: 26, testo: '', chiave: 'fig.adiacente', tinta: 'verde', corpo: 11 },
      { t: 'testo', p: P(238, 92), testo: '', chiave: 'fig.ipotenusaSola', tinta: 'rosso', corpo: 11, peso: 'forte', ancora: 'mezzo' },
      { t: 'linea', da: A, a: B, tinta: 'rosso', spessore: 2.4 },
      { t: 'testo', p: P(392, 44), testo: 'sen θ = o/i', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'fine' },
      { t: 'testo', p: P(392, 62), testo: 'cos θ = a/i', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'fine' },
      { t: 'testo', p: P(392, 80), testo: 'tan θ = o/a', corpo: 11, peso: 'forte', tinta: 'ocra', ancora: 'fine' },
    ];
  })()),
);
