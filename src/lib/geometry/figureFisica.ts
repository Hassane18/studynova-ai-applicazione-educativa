// Le figure di fisica.
//
// La regola che conta qui: dove ci sono numeri, il disegno li rispetta. Due
// forze di 400 e 450 N hanno frecce lunghe 400 e 450 unità, non « una un po'
// più dell'altra »; un braccio di leva tre volte più lungo è disegnato tre
// volte più lungo. Un disegno fuori scala insegna a non fidarsi del disegno.
import { registra, type Figura, type Prim, type Punto } from './figure';
import { blocco, bobina, fili, interruttore, lampadina, lente, magnete, onda, pila, raggio, resistenza, specchio, suolo, vettore } from './fisica';
import { piano } from './piano';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// ---------------------------------------------------------------------------
// 1. Il moto
// ---------------------------------------------------------------------------

// Nel grafico spazio-tempo la pendenza È la velocità: più ripida, più veloce.
{
  const p = piano(380, 290, { xmin: 0, xmax: 6, ymin: 0, ymax: 60, passoX: 1, passoY: 10, nomeX: 't (s)', nomeY: 's (m)' });
  p.retta(10, 0, { tinta: 'rosso', etichetta: '10 m/s', dovEtichetta: 0.78 });
  p.retta(5, 0, { tinta: 'blu', etichetta: '5 m/s', dovEtichetta: 0.86, sottoEtichetta: true });
  p.retta(0, 30, { tinta: 'verde', etichetta: '0 m/s', dovEtichetta: 0.5 });
  registra('fis-grafico-st', p.fine({ chiave: 'fis.graficoStDid' }));
}

// Nel grafico velocità-tempo lo stesso moto è una retta orizzontale: la
// velocità non cambia. È il confronto che chiarisce i due grafici.
{
  const p = piano(370, 270, { xmin: 0, xmax: 6, ymin: 0, ymax: 14, passoX: 1, passoY: 2, nomeX: 't (s)', nomeY: 'v (m/s)' });
  p.retta(0, 10, { tinta: 'rosso', etichetta: '10 m/s', dovEtichetta: 0.62 });
  p.retta(0, 5, { tinta: 'blu', etichetta: '5 m/s', dovEtichetta: 0.62 });
  registra('fis-grafico-vt', p.fine({ chiave: 'fis.graficoVtDid' }));
}

// L'esempio svolto: da 0 a 20 m/s in 5 secondi, cioè 4 m/s ogni secondo.
{
  const p = piano(370, 280, { xmin: 0, xmax: 6, ymin: 0, ymax: 24, passoX: 1, passoY: 4, nomeX: 't (s)', nomeY: 'v (m/s)' });
  p.retta(4, 0, { tinta: 'rosso', etichetta: 'a = 4 m/s²', dovEtichetta: 0.5, sottoEtichetta: true });
  p.punto(5, 20, { tinta: 'verde', guide: true, r: 5, etichetta: '20', dove: 'sopraSinistra' });
  p.punto(0, 0, { tinta: 'verde', r: 4 });
  registra('fis-accelerazione', p.fine({ chiave: 'fis.accelerazioneDid' }));
}

// ---------------------------------------------------------------------------
// 2. Le forze
// ---------------------------------------------------------------------------

// Che cosa serve per descrivere una forza: tre informazioni, non una.
{
  const prims: Prim[] = [...blocco(P(78, 128), 62, 54, { chiave: 'fis.corpo' })];
  prims.push(...vettore(P(110, 128), 0, 110, { scala: 1, tinta: 'rosso' }));
  prims.push({ t: 'linea', da: P(96, 128), a: P(320, 128), tinta: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'testo', p: P(300, 120), chiave: 'fis.direzione', testo: '', corpo: 10, tinta: 'tenue', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(116, 86), a: P(214, 86), tinta: 'blu', spessore: 1.6 });
  prims.push({ t: 'testo', p: P(165, 76), chiave: 'fis.intensita', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(236, 158), chiave: 'fis.verso', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(176, 194), testo: 'F = 110 N', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('fis-vettore-forza', fig(340, 212, prims, 'fis.vettoreDid'));
}

// Il tiro alla fune dell'esempio svolto: 450 N contro 400 N. Le due frecce
// sono lunghe davvero in quella proporzione, e la differenza si vede.
{
  const prims: Prim[] = [];
  const scala = 0.2;
  prims.push(...blocco(P(185, 86), 30, 26, {}));
  prims.push(...vettore(P(170, 86), 180, 400, { scala, tinta: 'blu', etichetta: '400 N' }));
  prims.push(...vettore(P(200, 86), 0, 450, { scala, tinta: 'rosso', etichetta: '450 N' }));
  prims.push({ t: 'linea', da: P(40, 140), a: P(330, 140), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(70, 166), chiave: 'fis.risultante', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push(...vettore(P(176, 190), 0, 50, { scala: 0.9, tinta: 'verde', etichetta: '50 N' }));
  prims.push({ t: 'testo', p: P(70, 190), testo: '450 − 400 =', corpo: 12, ancora: 'inizio' });
  registra('fis-risultante', fig(360, 212, prims, 'fis.risultanteDid'));
}

// Massa e peso: la stessa cosa pesata sulla Terra. 3 kg danno 30 N.
{
  const prims: Prim[] = [...blocco(P(96, 76), 70, 52, { testo: '3 kg' })];
  prims.push(...vettore(P(96, 102), -90, 60, { scala: 1, tinta: 'rosso', etichetta: 'P = 30 N' }));
  prims.push(...suolo(26, 320, 196));
  prims.push({ t: 'linea', da: P(200, 46), a: P(200, 196), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(222, 76), testo: 'P = m · g', corpo: 15, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(222, 104), testo: 'P = 3 · 10', corpo: 13, tinta: 'tenue', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(222, 130), testo: 'P = 30 N', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(222, 158), chiave: 'fis.gVale', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  registra('fis-forza-peso', fig(360, 212, prims, 'fis.pesoDid'));
}

// Due carrelli, stessa forza: quello pieno accelera meno. Le due frecce
// dell'accelerazione sono in rapporto 3 a 1, come le masse.
{
  const prims: Prim[] = [];
  const riga = (y: number, massa: string, larghezzaCarrello: number, acc: number, chiave: string) => {
    prims.push(...blocco(P(110, y), larghezzaCarrello, 44, { testo: massa }));
    prims.push({ t: 'cerchio', c: P(110 - larghezzaCarrello / 3, y + 30), r: 8, riempi: 'grigio', bordo: 'base', spessore: 1.4 });
    prims.push({ t: 'cerchio', c: P(110 + larghezzaCarrello / 3, y + 30), r: 8, riempi: 'grigio', bordo: 'base', spessore: 1.4 });
    // La forza sta tutta a sinistra del carrello più largo (bordo a x = 64),
    // e la sua lettera va sopra l'asta, non oltre la punta: lì c'è il carrello.
    prims.push(...vettore(P(14, y), 0, 38, { scala: 1, tinta: 'rosso' }));
    prims.push({ t: 'testo', p: P(33, y - 12), testo: 'F', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    prims.push(...vettore(P(200, y), 0, acc, { scala: 1, tinta: 'verde' }));
    prims.push({ t: 'testo', p: P(200 + acc + 12, y + 5), chiave, testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'inizio' });
  };
  riga(62, '1 kg', 54, 96, 'fis.accelerazioneGrande');
  riga(164, '3 kg', 92, 32, 'fis.accelerazionePiccola');
  prims.push({ t: 'linea', da: P(20, 112), a: P(380, 112), tinta: 'tenue', spessore: 1 });
  registra('fis-seconda-newton', fig(400, 224, prims, 'fis.secondaDid'));
}

// L'inerzia: l'autobus frena, il corpo continua ad andare avanti.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(40, 56), P(260, 56), P(260, 136), P(40, 136)], riempi: 'pieno', bordo: 'base', spessore: 2.4, chiusa: true });
  prims.push({ t: 'cerchio', c: P(84, 148), r: 13, riempi: 'grigio', bordo: 'base', spessore: 1.6 });
  prims.push({ t: 'cerchio', c: P(216, 148), r: 13, riempi: 'grigio', bordo: 'base', spessore: 1.6 });
  // Il passeggero, inclinato in avanti.
  prims.push({ t: 'cerchio', c: P(152, 76), r: 12, riempi: 'pienoOcra', bordo: 'base', spessore: 1.8 });
  prims.push({ t: 'linea', da: P(152, 88), a: P(168, 124), tinta: 'base', spessore: 4 });
  prims.push(...vettore(P(176, 76), 0, 56, { scala: 1, tinta: 'verde' }));
  prims.push({ t: 'testo', p: P(206, 64), chiave: 'fis.continua', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push(...vettore(P(104, 112), 180, 44, { scala: 1, tinta: 'rosso' }));
  prims.push({ t: 'testo', p: P(82, 100), chiave: 'fis.frena', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push(...suolo(20, 340, 162));
  registra('fis-inerzia', fig(360, 186, prims, 'fis.inerziaDid'));
}

// Azione e reazione: il razzo spinge i gas giù, i gas spingono il razzo su.
// Le due frecce sono uguali e opposte, e agiscono su corpi diversi.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(150, 30), P(172, 76), P(172, 150), P(128, 150), P(128, 76)], riempi: 'pienoRosso', bordo: 'rosso', spessore: 2.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(128, 120), P(108, 152), P(128, 150)], riempi: 'rosso', bordo: 'rosso', spessore: 1.4, chiusa: true });
  prims.push({ t: 'poly', punti: [P(172, 120), P(192, 152), P(172, 150)], riempi: 'rosso', bordo: 'rosso', spessore: 1.4, chiusa: true });
  // I gas che escono.
  for (const [x, r] of [[138, 9], [150, 12], [162, 9]] as [number, number][]) {
    prims.push({ t: 'cerchio', c: P(x, 170 + r), r, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 });
  }
  prims.push(...vettore(P(150, 150), -90, 54, { scala: 1, tinta: 'blu', chiave: 'fis.azione', corpo: 10 }));
  prims.push(...vettore(P(216, 110), 90, 54, { scala: 1, tinta: 'verde', chiave: 'fis.reazione', corpo: 10 }));
  prims.push({ t: 'linea', da: P(176, 110), a: P(212, 110), tinta: 'tenue', spessore: 1, tratteggio: true });
  prims.push({ t: 'testo', p: P(310, 118), chiave: 'fis.corpiDiversi', testo: '', corpo: 10, tinta: 'tenue', ancora: 'fine' });
  registra('fis-azione-reazione', fig(340, 238, prims, 'fis.azioneReazioneDid'));
}

// I tre tipi di attrito, e il fatto che rotolare costa molto meno.
{
  const prims: Prim[] = [];
  const pannello = (x: number, chiave: string, nota: string, dis: Prim[]) => {
    prims.push({ t: 'testo', p: P(x + 54, 24), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    prims.push(...dis);
    prims.push({ t: 'testo', p: P(x + 54, 140), chiave: nota, testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  };
  // Radente: la cassa striscia.
  const radente: Prim[] = [...blocco(P(66, 76), 54, 36, {}), ...suolo(12, 120, 96)];
  radente.push(...vettore(P(93, 70), 0, 30, { scala: 1, tinta: 'verde' }));
  radente.push(...vettore(P(39, 86), 180, 26, { scala: 1, tinta: 'rosso' }));
  pannello(12, 'fis.radente', 'fis.ilPiuIntenso', radente);
  // Volvente: la ruota rotola.
  const volvente: Prim[] = [{ t: 'cerchio', c: P(178, 70), r: 25, riempi: 'pienoOcra', bordo: 'base', spessore: 2.4 },
    { t: 'cerchio', c: P(178, 70), r: 6, riempi: 'base', bordo: 'base', spessore: 1 }, ...suolo(124, 232, 96)];
  volvente.push(...vettore(P(205, 64), 0, 30, { scala: 1, tinta: 'verde' }));
  volvente.push(...vettore(P(160, 92), 180, 11, { scala: 1, tinta: 'rosso' }));
  pannello(124, 'fis.volvente', 'fis.moltoMinore', volvente);
  // Viscoso: il corpo si muove in un fluido.
  const viscoso: Prim[] = [{ t: 'poly', punti: [P(236, 44), P(344, 44), P(344, 110), P(236, 110)], riempi: 'pieno', bordo: 'celeste', spessore: 2, chiusa: true },
    { t: 'cerchio', c: P(282, 76), r: 15, riempi: 'pienoOcra', bordo: 'base', spessore: 2 }];
  viscoso.push(...vettore(P(297, 70), 0, 30, { scala: 1, tinta: 'verde' }));
  viscoso.push(...vettore(P(267, 86), 180, 18, { scala: 1, tinta: 'rosso' }));
  pannello(236, 'fis.viscoso', 'fis.nelFluido', viscoso);
  registra('fis-attrito-tipi', fig(360, 154, prims, 'fis.attritoDid'));
}

// I tre generi di leva: si riconoscono da che cosa sta in mezzo.
{
  const prims: Prim[] = [];
  const leva = (y: number, posFulcro: number, posResistenza: number, posPotenza: number, chiave: string, esempio: string) => {
    const x0 = 100;
    const lung = 190;
    const px = (t: number) => x0 + t * lung;
    prims.push({ t: 'linea', da: P(x0, y), a: P(x0 + lung, y), spessore: 4.4 });
    // Il fulcro è un triangolo, come sui libri.
    prims.push({ t: 'poly', punti: [P(px(posFulcro), y + 3), P(px(posFulcro) - 11, y + 22), P(px(posFulcro) + 11, y + 22)], riempi: 'grigio', bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push({ t: 'freccia', da: P(px(posResistenza), y - 30), a: P(px(posResistenza), y - 6), tinta: 'rosso', spessore: 2.2 });
    prims.push({ t: 'testo', p: P(px(posResistenza), y - 36), testo: 'R', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    prims.push({ t: 'freccia', da: P(px(posPotenza), y - 30), a: P(px(posPotenza), y - 6), tinta: 'verde', spessore: 2.2 });
    prims.push({ t: 'testo', p: P(px(posPotenza), y - 36), testo: 'P', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(90, y + 6), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
    prims.push({ t: 'testo', p: P(x0 + lung + 12, y + 6), chiave: esempio, testo: '', corpo: 9, tinta: 'tenue', ancora: 'inizio' });
  };
  leva(60, 0.5, 0.1, 0.9, 'fis.primoGenere', 'fis.altalena');
  leva(144, 0.02, 0.45, 0.95, 'fis.secondoGenere', 'fis.carriola');
  leva(228, 0.02, 0.95, 0.42, 'fis.terzoGenere', 'fis.pinzette');
  registra('fis-leve-generi', fig(420, 262, prims, 'fis.leveDid'));
}

// L'esempio svolto della leva: braccio tre volte più lungo, forza un terzo.
// I due bracci sono disegnati davvero in rapporto 1 a 3.
{
  const prims: Prim[] = [];
  const fulcro = 232;
  const y = 104;
  // 20 cm e 60 cm: 2,4 pixel per centimetro.
  const k = 2.4;
  prims.push({ t: 'linea', da: P(fulcro - 60 * k, y), a: P(fulcro + 20 * k, y), spessore: 4.4 });
  prims.push({ t: 'poly', punti: [P(fulcro, y + 3), P(fulcro - 12, y + 26), P(fulcro + 12, y + 26)], riempi: 'grigio', bordo: 'base', spessore: 1.6, chiusa: true });
  prims.push(...vettore(P(fulcro + 20 * k, y - 6), 90, 46, { scala: 1, tinta: 'rosso', etichetta: '600 N' }));
  prims.push(...vettore(P(fulcro - 60 * k, y - 6), 90, 46, { scala: 1, tinta: 'verde', etichetta: '200 N' }));
  prims.push({ t: 'quota', da: P(fulcro, y + 34), a: P(fulcro + 20 * k, y + 34), testo: '20 cm', tinta: 'rosso', scarto: 12, corpo: 10 });
  prims.push({ t: 'quota', da: P(fulcro - 60 * k, y + 34), a: P(fulcro, y + 34), testo: '60 cm', tinta: 'verde', scarto: 12, corpo: 10 });
  prims.push({ t: 'testo', p: P(200, 196), testo: '200 · 60 = 600 · 20', corpo: 13, peso: 'forte', ancora: 'mezzo' });
  registra('fis-leva-equilibrio', fig(400, 212, prims, 'fis.levaEquilibrioDid'));
}

// ---------------------------------------------------------------------------
// 3. Pressione e fluidi
// ---------------------------------------------------------------------------

// Stessa forza, superficie diversa: la pressione cambia. È il motivo per cui
// l'ago buca e le racchette da neve no.
{
  const prims: Prim[] = [];
  const caso = (x: number, largo: number, chiave: string, nota: string, tinta: 'rosso' | 'verde') => {
    prims.push(...vettore(P(x + 54, 34), -90, 40, { scala: 1, tinta: 'blu' }));
    prims.push({ t: 'testo', p: P(x + 66, 58), testo: 'F', corpo: 13, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
    prims.push({ t: 'poly', punti: [P(x + 54 - largo / 2, 82), P(x + 54 + largo / 2, 82), P(x + 54 + largo / 2, 94), P(x + 54 - largo / 2, 94)], riempi: 'pienoOcra', bordo: 'base', spessore: 2, chiusa: true });
    // Le frecce della pressione sotto: tante e fitte se la superficie è
    // piccola, poche e sparse se è grande. A parità di forza totale.
    const quante = largo < 30 ? 2 : 7;
    for (let i = 0; i < quante; i++) {
      const px = x + 54 - largo / 2 + (largo * (i + 0.5)) / quante;
      prims.push({ t: 'freccia', da: P(px, 96), a: P(px, 96 + (largo < 30 ? 34 : 13)), tinta, spessore: 2 });
    }
    prims.push({ t: 'testo', p: P(x + 54, 152), chiave, testo: '', corpo: 11, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x + 54, 168), chiave: nota, testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  };
  caso(18, 22, 'fis.superficiePiccola', 'fis.pressioneGrande', 'rosso');
  caso(198, 92, 'fis.superficieGrande', 'fis.pressionePiccola', 'verde');
  prims.push({ t: 'linea', da: P(176, 20), a: P(176, 176), tinta: 'tenue', spessore: 1 });
  registra('fis-pressione', fig(360, 184, prims, 'fis.pressioneDid'));
}

// La pressione cresce con la profondità: per questo la diga è spessa in basso.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(224, 44), P(252, 44), P(290, 196), P(224, 196)], riempi: 'pienoOcra', bordo: 'base', spessore: 2.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(40, 60), P(224, 60), P(224, 196), P(40, 196)], riempi: 'pieno', bordo: 'celeste', spessore: 2, chiusa: true });
  // Le frecce crescono con la profondità, in proporzione: a 4 volte la
  // profondità, 4 volte la lunghezza.
  for (let i = 1; i <= 4; i++) {
    const y = 60 + i * 30;
    const lung = i * 24;
    prims.push({ t: 'freccia', da: P(222 - lung, y), a: P(222, y), tinta: 'rosso', spessore: 2.2 });
  }
  prims.push({ t: 'testo', p: P(120, 216), chiave: 'fis.piuProfondo', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(300, 120), chiave: 'fis.diga', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  registra('fis-pressione-profondita', fig(340, 232, prims, 'fis.profonditaDid'));
}

// I vasi comunicanti: forme diverse, stesso livello. Conta l'altezza, non la
// quantità di liquido né la forma del recipiente.
{
  const prims: Prim[] = [];
  const livello = 86;
  const base = 174;
  prims.push({ t: 'poly', punti: [P(30, base), P(320, base), P(320, base + 16), P(30, base + 16)], riempi: 'pieno', bordo: 'celeste', spessore: 2, chiusa: true });
  const tubo = (x: number, largo: number, altezza: number) => {
    prims.push({ t: 'poly', punti: [P(x - largo / 2, base - altezza), P(x + largo / 2, base - altezza), P(x + largo / 2, base), P(x - largo / 2, base)], bordo: 'base', spessore: 2.2, chiusa: false });
    prims.push({ t: 'poly', punti: [P(x - largo / 2 + 2, livello), P(x + largo / 2 - 2, livello), P(x + largo / 2 - 2, base), P(x - largo / 2 + 2, base)], riempi: 'pieno', bordo: 'celeste', spessore: 0, chiusa: true });
  };
  tubo(66, 20, 120);
  tubo(136, 50, 120);
  tubo(212, 14, 120);
  tubo(286, 36, 120);
  prims.push({ t: 'linea', da: P(24, livello), a: P(326, livello), tinta: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push({ t: 'testo', p: P(175, 42), chiave: 'fis.stessoLivello', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('fis-vasi-comunicanti', fig(350, 206, prims, 'fis.vasiDid'));
}

// Il principio di Pascal: premi poco su poco e ottieni molto su molto.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(44, 110), P(104, 110), P(104, 170), P(256, 170), P(256, 96), P(316, 96), P(316, 186), P(44, 186)], riempi: 'pieno', bordo: 'celeste', spessore: 2.4, chiusa: true });
  // I due pistoni: quello stretto a sinistra, quello largo a destra.
  prims.push({ t: 'poly', punti: [P(44, 104), P(104, 104), P(104, 114), P(44, 114)], riempi: 'grigio', bordo: 'base', spessore: 1.8, chiusa: true });
  prims.push({ t: 'poly', punti: [P(256, 90), P(316, 90), P(316, 100), P(256, 100)], riempi: 'grigio', bordo: 'base', spessore: 1.8, chiusa: true });
  prims.push(...vettore(P(74, 54), -90, 40, { scala: 1, tinta: 'rosso', etichetta: 'F' }));
  prims.push(...vettore(P(286, 76), 90, 54, { scala: 1, tinta: 'verde', chiave: 'fis.forzaGrande', corpo: 10 }));
  prims.push({ t: 'testo', p: P(74, 206), chiave: 'fis.superficiePiccola', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(286, 206), chiave: 'fis.superficieGrande', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('fis-pascal', fig(360, 222, prims, 'fis.pascalDid'));
}

// Archimede: galleggia o affonda secondo il confronto fra le densità.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(30, 54), P(320, 54), P(320, 192), P(30, 192)], bordo: 'base', spessore: 2.4, chiusa: false });
  prims.push({ t: 'poly', punti: [P(32, 82), P(318, 82), P(318, 190), P(32, 190)], riempi: 'pieno', bordo: 'celeste', spessore: 0, chiusa: true });
  prims.push({ t: 'linea', da: P(32, 82), a: P(318, 82), tinta: 'celeste', spessore: 2 });
  prims.push({ t: 'testo', p: P(300, 74), testo: '1 g/cm³', corpo: 10, tinta: 'celeste', ancora: 'fine' });
  // Il legno galleggia: metà fuori. La sua densità è minore di quella dell'acqua.
  // Immerso per il 60 % della sua altezza, quanto dice la sua densità:
  // 40 · 0,6 = 24 sotto il pelo dell'acqua (y = 82) e 16 sopra.
  prims.push(...blocco(P(104, 86), 56, 40, { riempi: 'pienoOcra' }));
  prims.push({ t: 'testo', p: P(104, 98), testo: '0,6', corpo: 13, peso: 'forte', ancora: 'mezzo' });
  prims.push(...vettore(P(104, 60), 90, 30, { scala: 1, tinta: 'verde', chiave: 'fis.galleggia', corpo: 10 }));
  // Il sasso affonda.
  prims.push(...blocco(P(244, 170), 48, 38, { riempi: 'pienoViola', testo: '2,5' }));
  prims.push(...vettore(P(244, 110), -90, 26, { scala: 1, tinta: 'rosso' }));
  prims.push({ t: 'testo', p: P(276, 174), chiave: 'fis.affonda', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  registra('fis-archimede', fig(350, 212, prims, 'fis.archimedeDid'));
}

// ---------------------------------------------------------------------------
// 4. Energia, lavoro, calore
// ---------------------------------------------------------------------------

// L'altalena: l'energia cambia forma ma la somma resta la stessa. Le barre
// sono calcolate, non disegnate a occhio: in ogni posizione il totale è 100.
{
  const prims: Prim[] = [];
  const perno = P(176, 34);
  const lung = 84;
  prims.push({ t: 'cerchio', c: perno, r: 5, riempi: 'base', bordo: 'base', spessore: 1 });
  // Tre posizioni: in alto a sinistra, in basso, in alto a destra.
  // Ep cresce come (1 - cos): a 28 gradi vale il 27 % di quella a 56.
  const posizioni: [number, number][] = [[-56, 100], [-28, 27], [0, 0], [28, 27], [56, 100]];
  posizioni.forEach(([gradi, ep], i) => {
    const r = ((gradi - 90) * Math.PI) / 180;
    const p = P(perno.x + Math.cos(r) * lung, perno.y - Math.sin(r) * lung);
    prims.push({ t: 'linea', da: perno, a: p, tinta: i === 2 ? 'base' : 'tenue', spessore: i === 2 ? 2.4 : 1.4, tratteggio: i !== 2 });
    prims.push({ t: 'cerchio', c: p, r: 11, riempi: i === 2 ? 'pienoRosso' : 'pieno', bordo: 'base', spessore: 1.8 });
    // La barra dell'energia sotto ogni posizione: potenziale sopra, cinetica
    // sotto, e la somma è sempre la stessa altezza.
    const bx = p.x;
    const by = 186;
    const alt = 52;
    void alt;
    const hEp = (alt * ep) / 100;
    prims.push({ t: 'poly', punti: [P(bx - 10, by - alt), P(bx + 10, by - alt), P(bx + 10, by - alt + hEp), P(bx - 10, by - alt + hEp)], riempi: 'pienoViola', bordo: 'viola', spessore: 1.2, chiusa: true });
    prims.push({ t: 'poly', punti: [P(bx - 10, by - alt + hEp), P(bx + 10, by - alt + hEp), P(bx + 10, by), P(bx - 10, by)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2, chiusa: true });
  });
  prims.push({ t: 'poly', punti: [P(50, 200), P(66, 200), P(66, 212), P(50, 212)], riempi: 'pienoViola', bordo: 'viola', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(72, 211), chiave: 'fis.potenziale', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'inizio' });
  prims.push({ t: 'poly', punti: [P(192, 200), P(208, 200), P(208, 212), P(192, 212)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(214, 211), chiave: 'fis.cinetica', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'inizio' });
  registra('fis-altalena-energia', fig(360, 226, prims, 'fis.energiaDid'));
}

// Quando c'è lavoro e quando no: serve uno spostamento NELLA direzione della
// forza. La valigia tenuta ferma non compie lavoro.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(92, 24), chiave: 'fis.ceLavoro', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push(...blocco(P(60, 84), 44, 36, {}));
  prims.push(...vettore(P(84, 84), 0, 46, { scala: 1, tinta: 'rosso', etichetta: 'F' }));
  prims.push({ t: 'quota', da: P(60, 118), a: P(150, 118), testo: 's', tinta: 'verde', scarto: 14, corpo: 11 });
  prims.push(...suolo(20, 170, 104));
  prims.push({ t: 'testo', p: P(92, 162), testo: 'L = F · s', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(188, 16), a: P(188, 176), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(284, 24), chiave: 'fis.nonCeLavoro', testo: '', corpo: 11, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'cerchio', c: P(284, 56), r: 12, riempi: 'pienoOcra', bordo: 'base', spessore: 1.8 });
  prims.push({ t: 'linea', da: P(284, 68), a: P(284, 104), tinta: 'base', spessore: 4 });
  prims.push(...blocco(P(316, 92), 30, 26, {}));
  prims.push({ t: 'linea', da: P(296, 78), a: P(316, 80), tinta: 'base', spessore: 3 });
  prims.push(...suolo(230, 340, 128));
  prims.push({ t: 'testo', p: P(284, 150), testo: 's = 0', corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(284, 168), testo: 'L = 0', corpo: 12, tinta: 'rosso', ancora: 'mezzo' });
  registra('fis-lavoro', fig(360, 186, prims, 'fis.lavoroDid'));
}

// Calore e temperatura non sono la stessa cosa: stessa temperatura, quantità
// di calore molto diverse.
{
  const prims: Prim[] = [];
  const recipiente = (x: number, largo: number, alto: number, chiave: string, quante: number) => {
    const y = 150;
    prims.push({ t: 'poly', punti: [P(x - largo / 2, y - alto), P(x + largo / 2, y - alto), P(x + largo / 2 - 5, y), P(x - largo / 2 + 5, y)], riempi: 'pienoRosso', bordo: 'base', spessore: 2.2, chiusa: true });
    prims.push({ t: 'testo', p: P(x, y - alto - 12), testo: '80 °C', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(x, 172), chiave, testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
    // Le fiammelle del calore cedibile: poche o tante.
    for (let i = 0; i < quante; i++) {
      prims.push({ t: 'freccia', da: P(x - (quante - 1) * 9 + i * 18, 196), a: P(x - (quante - 1) * 9 + i * 18, 184), tinta: 'ocra', spessore: 2 });
    }
  };
  recipiente(86, 44, 40, 'fis.tazzina', 2);
  recipiente(258, 108, 72, 'fis.pentola', 6);
  prims.push({ t: 'linea', da: P(172, 24), a: P(172, 204), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(172, 36), chiave: 'fis.stessaTemperatura', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(172, 218), chiave: 'fis.caloreDiverso', testo: '', corpo: 10, peso: 'forte', tinta: 'ocra', ancora: 'mezzo' });
  registra('fis-calore-temperatura', fig(360, 232, prims, 'fis.caloreDid'));
}

// I tre modi in cui il calore si sposta.
{
  const prims: Prim[] = [];
  const pannello = (x: number, chiave: string, nota: string, dis: Prim[]) => {
    prims.push({ t: 'testo', p: P(x + 56, 24), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    prims.push(...dis);
    prims.push({ t: 'testo', p: P(x + 56, 150), chiave: nota, testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  };
  // Conduzione: il calore passa lungo la sbarra, la materia resta ferma.
  const cond: Prim[] = [{ t: 'poly', punti: [P(22, 76), P(134, 76), P(134, 100), P(22, 100)], riempi: 'pienoOcra', bordo: 'base', spessore: 2, chiusa: true }];
  for (let i = 0; i < 4; i++) cond.push({ t: 'freccia', da: P(34 + i * 24, 88), a: P(52 + i * 24, 88), tinta: 'rosso', spessore: 1.8 });
  cond.push({ t: 'poly', punti: [P(22, 104), P(34, 118), P(10, 118)], riempi: 'rosso', bordo: 'rosso', spessore: 1, chiusa: true });
  pannello(22, 'fis.conduzione', 'fis.neiSolidi', cond);
  // Convezione: il fluido caldo sale, il freddo scende.
  const conv: Prim[] = [{ t: 'poly', punti: [P(146, 60), P(254, 60), P(254, 118), P(146, 118)], riempi: 'pieno', bordo: 'celeste', spessore: 2, chiusa: true }];
  conv.push({ t: 'freccia', da: P(172, 112), a: P(172, 68), tinta: 'rosso', spessore: 2 });
  conv.push({ t: 'freccia', da: P(228, 68), a: P(228, 112), tinta: 'blu', spessore: 2 });
  conv.push({ t: 'linea', da: P(152, 122), a: P(248, 122), tinta: 'rosso', spessore: 3 });
  pannello(146, 'fis.convezione', 'fis.neiFluidi', conv);
  // Irraggiamento: onde, anche nel vuoto.
  const irr: Prim[] = [{ t: 'cerchio', c: P(292, 88), r: 18, riempi: 'giallo', bordo: 'ocra', spessore: 1.8 }];
  for (let i = 1; i <= 3; i++) irr.push(onda(312, 70 + i * 12, 58, 4, 2.2, { tinta: 'ocra', spessore: 1.6 }));
  irr.push({ t: 'poly', punti: [P(378, 62), P(390, 62), P(390, 114), P(378, 114)], riempi: 'pienoOcra', bordo: 'base', spessore: 1.6, chiusa: true });
  pannello(270, 'fis.irraggiamento', 'fis.ancheNelVuoto', irr);
  registra('fis-propagazione', fig(410, 164, prims, 'fis.propagazioneDid'));
}

// ---------------------------------------------------------------------------
// 5. Luce e suono
// ---------------------------------------------------------------------------

// La legge della riflessione: i due angoli sono uguali. Qui non sono « quasi »
// uguali: sono costruiti entrambi a 40 gradi dalla normale.
{
  const prims: Prim[] = [];
  const O = P(180, 152);
  const gradi = 40;
  const r = (gradi * Math.PI) / 180;
  const lung = 104;
  const incidente = P(O.x - lung * Math.sin(r), O.y - lung * Math.cos(r));
  const riflesso = P(O.x + lung * Math.sin(r), O.y - lung * Math.cos(r));
  const normale = P(O.x, O.y - 118);
  prims.push(...specchio(P(44, 152), P(316, 152), 1));
  prims.push({ t: 'linea', da: O, a: normale, tinta: 'tenue', spessore: 1.4, tratteggio: true });
  prims.push({ t: 'testo', p: P(O.x + 6, 42), chiave: 'fis.normale', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  prims.push(...raggio(incidente, O));
  prims.push(...raggio(O, riflesso));
  prims.push({ t: 'angolo', v: O, a: incidente, b: normale, r: 36, testo: '40°', tinta: 'blu' });
  prims.push({ t: 'angolo', v: O, a: normale, b: riflesso, r: 36, testo: '40°', tinta: 'rosso' });
  prims.push({ t: 'testo', p: P(36, 110), chiave: 'fis.incidenza', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(324, 110), chiave: 'fis.riflessione', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  registra('fis-riflessione', fig(360, 186, prims, 'fis.riflessioneDid'));
}

// Specchio contro muro: la stessa luce, due risultati diversi.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(92, 24), chiave: 'fis.superficieLiscia', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push(...specchio(P(26, 128), P(158, 128), 1));
  for (let i = 0; i < 4; i++) {
    const x = 44 + i * 30;
    prims.push(...raggio(P(x - 34, 54), P(x, 128)));
    prims.push(...raggio(P(x, 128), P(x + 34, 54)));
  }
  prims.push({ t: 'testo', p: P(92, 166), chiave: 'fis.raggiOrdinati', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(188, 16), a: P(188, 176), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(284, 24), chiave: 'fis.superficieRuvida', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  // Il muro: una spezzata irregolare, e i raggi partono in tutte le direzioni.
  const muro: Punto[] = [];
  for (let i = 0; i <= 10; i++) muro.push(P(220 + i * 13, 128 + (i % 2 === 0 ? -4 : 4)));
  prims.push({ t: 'poly', punti: muro, bordo: 'base', spessore: 2.6, chiusa: false });
  const uscite = [-62, -28, 14, 48, 78];
  for (let i = 0; i < 4; i++) {
    const x = 240 + i * 28;
    prims.push(...raggio(P(x - 30, 54), P(x, 126)));
    const g = ((uscite[i] + 90) * Math.PI) / 180;
    prims.push(...raggio(P(x, 126), P(x + Math.cos(g) * 60, 126 - Math.sin(g) * 60)));
  }
  prims.push({ t: 'testo', p: P(284, 166), chiave: 'fis.raggiSparsi', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('fis-riflessione-diffusa', fig(380, 180, prims, 'fis.diffusaDid'));
}

// La rifrazione: passando nell'acqua la luce rallenta e piega verso la normale.
{
  const prims: Prim[] = [];
  const O = P(180, 120);
  prims.push({ t: 'poly', punti: [P(30, 120), P(330, 120), P(330, 210), P(30, 210)], riempi: 'pieno', bordo: 'celeste', spessore: 0, chiusa: true });
  prims.push({ t: 'linea', da: P(30, 120), a: P(330, 120), tinta: 'celeste', spessore: 2.4 });
  prims.push({ t: 'linea', da: P(O.x, 36), a: P(O.x, 204), tinta: 'tenue', spessore: 1.4, tratteggio: true });
  // Entra a 45 gradi dalla normale, prosegue a 32: piega verso la normale.
  const gIn = (45 * Math.PI) / 180;
  const gOut = (32 * Math.PI) / 180;
  prims.push(...raggio(P(O.x - 80 * Math.sin(gIn), O.y - 80 * Math.cos(gIn)), O));
  prims.push(...raggio(O, P(O.x + 80 * Math.sin(gOut), O.y + 80 * Math.cos(gOut)), { tinta: 'ocra' }));
  // La direzione che avrebbe tenuto senza rifrazione: il confronto si vede.
  prims.push({ t: 'linea', da: O, a: P(O.x + 80 * Math.sin(gIn), O.y + 80 * Math.cos(gIn)), tinta: 'tenue', spessore: 1.2, tratteggio: true });
  prims.push({ t: 'testo', p: P(62, 54), chiave: 'fis.aria', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(62, 190), chiave: 'fis.acqua', testo: '', corpo: 10, tinta: 'celeste', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(286, 196), chiave: 'fis.piegaVerso', testo: '', corpo: 9, tinta: 'ocra', ancora: 'fine' });
  registra('fis-rifrazione', fig(360, 216, prims, 'fis.rifrazioneDid'));
}

// Le due lenti: una raccoglie i raggi in un punto, l'altra li allarga.
{
  const prims: Prim[] = [];
  const met = (x0: number, convergente: boolean, chiave: string) => {
    const cx = x0 + 84;
    prims.push(...lente(P(cx, 96), 92, convergente));
    prims.push({ t: 'linea', da: P(x0 + 4, 96), a: P(x0 + 164, 96), tinta: 'tenue', spessore: 1, tratteggio: true });
    const fuoco = convergente ? P(cx + 54, 96) : P(cx - 54, 96);
    for (const dy of [-30, 0, 30]) {
      prims.push(...raggio(P(x0 + 8, 96 + dy), P(cx, 96 + dy)));
      if (convergente) {
        prims.push(...raggio(P(cx, 96 + dy), P(fuoco.x, 96), { tinta: 'ocra' }));
        if (dy !== 0) prims.push(...raggio(P(fuoco.x, 96), P(x0 + 162, 96 - dy * 0.8), { tinta: 'ocra' }));
      } else {
        const sparpaglia = dy === 0 ? 0 : dy * 2.1;
        prims.push(...raggio(P(cx, 96 + dy), P(x0 + 162, 96 + sparpaglia), { tinta: 'ocra' }));
      }
    }
    if (convergente) prims.push({ t: 'cerchio', c: fuoco, r: 4, riempi: 'rosso', bordo: 'base', spessore: 1 });
    prims.push({ t: 'testo', p: P(cx, 186), chiave, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  };
  met(10, true, 'fis.convergente');
  met(190, false, 'fis.divergente');
  prims.push({ t: 'linea', da: P(182, 20), a: P(182, 196), tinta: 'tenue', spessore: 1 });
  registra('fis-lenti', fig(370, 202, prims, 'fis.lentiDid'));
}

// Il prisma: la luce bianca era già la somma di tutti i colori.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(170, 42), P(224, 142), P(116, 142)], riempi: 'pieno', bordo: 'celeste', spessore: 2.2, chiusa: true });
  prims.push(...raggio(P(26, 78), P(146, 96), { tinta: 'tenue' }));
  prims.push({ t: 'testo', p: P(24, 68), chiave: 'fis.luceBianca', testo: '', corpo: 10, peso: 'forte', tinta: 'tenue', ancora: 'inizio' });
  const colori: ('rosso' | 'arancio' | 'giallo' | 'verde' | 'celeste' | 'blu' | 'viola')[] = ['rosso', 'arancio', 'giallo', 'verde', 'celeste', 'blu', 'viola'];
  colori.forEach((c, i) => {
    const y = 96 + i * 7;
    prims.push({ t: 'linea', da: P(194, y), a: P(336, 72 + i * 13), tinta: c, spessore: 2.4 });
  });
  prims.push({ t: 'testo', p: P(300, 184), chiave: 'fis.setteColori', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  registra('fis-prisma', fig(350, 198, prims, 'fis.prismaDid'));
}

// L'onda sonora: la frequenza fa acuto o grave, l'ampiezza fa il volume.
{
  const prims: Prim[] = [];
  prims.push(onda(40, 68, 280, 26, 2, { tinta: 'blu', spessore: 2.6 }));
  prims.push({ t: 'testo', p: P(24, 44), chiave: 'fis.grave', testo: '', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  prims.push(onda(40, 158, 280, 26, 6, { tinta: 'rosso', spessore: 2.6 }));
  prims.push({ t: 'testo', p: P(24, 134), chiave: 'fis.acuto', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  prims.push({ t: 'quota', da: P(336, 42), a: P(336, 68), testo: '', chiave: 'fis.ampiezza', tinta: 'verde', scarto: 0, corpo: 9 });
  prims.push({ t: 'testo', p: P(180, 206), chiave: 'fis.frequenzaAltezza', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('fis-onda-suono', fig(370, 220, prims, 'fis.suonoDid'));
}

// ---------------------------------------------------------------------------
// 6. Elettricità e magnetismo
// ---------------------------------------------------------------------------

// Il circuito chiuso, con i suoi quattro elementi.
{
  const prims: Prim[] = [];
  prims.push(fili([[70, 62], [290, 62], [290, 170], [70, 170], [70, 62]]));
  prims.push({ t: 'poly', punti: [P(146, 56), P(214, 56), P(214, 68), P(146, 68)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...pila(P(180, 62)));
  prims.push({ t: 'poly', punti: [P(262, 100), P(318, 100), P(318, 132), P(262, 132)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...lampadina(P(290, 116), 14, true));
  prims.push({ t: 'poly', punti: [P(150, 162), P(212, 162), P(212, 178), P(150, 178)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...interruttore(P(180, 170), false));
  prims.push({ t: 'testo', p: P(180, 26), chiave: 'fis.generatore', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(336, 84), chiave: 'fis.utilizzatore', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(180, 200), chiave: 'fis.interruttore', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(64, 116), chiave: 'fis.conduttori', testo: '', corpo: 10, peso: 'forte', ancora: 'fine' });
  registra('fis-circuito', fig(360, 214, prims, 'fis.circuitoDid'));
}

// Serie e parallelo: una via sola contro vie separate.
{
  const prims: Prim[] = [];
  prims.push({ t: 'testo', p: P(92, 24), chiave: 'fis.serie', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push(fili([[30, 56], [154, 56], [154, 140], [30, 140], [30, 56]]));
  prims.push({ t: 'poly', punti: [P(72, 50), P(114, 50), P(114, 62), P(72, 62)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...pila(P(92, 56)));
  // Due lampadine sulla STESSA via: se una si guasta, l'altra si spegne.
  prims.push({ t: 'poly', punti: [P(138, 78), P(170, 78), P(170, 118), P(138, 118)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...lampadina(P(154, 86), 12, true));
  prims.push(...lampadina(P(154, 116), 12, true));
  prims.push({ t: 'testo', p: P(92, 164), chiave: 'fis.unaViaSola', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(194, 16), a: P(194, 178), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(290, 24), chiave: 'fis.parallelo', testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
  prims.push(fili([[228, 56], [352, 56], [352, 140], [228, 140], [228, 56]]));
  prims.push(fili([[290, 56], [290, 140]]));
  prims.push({ t: 'poly', punti: [P(250, 50), P(270, 50), P(270, 62), P(250, 62)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...pila(P(260, 56)));
  // Ognuna sulla propria via: sono indipendenti.
  prims.push({ t: 'poly', punti: [P(276, 84), P(304, 84), P(304, 112), P(276, 112)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...lampadina(P(290, 98), 12, true));
  prims.push({ t: 'poly', punti: [P(338, 84), P(366, 84), P(366, 112), P(338, 112)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...lampadina(P(352, 98), 12, true));
  prims.push({ t: 'testo', p: P(290, 164), chiave: 'fis.vieSeparate', testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  registra('fis-serie-parallelo', fig(380, 180, prims, 'fis.serieParalleloDid'));
}

// La legge di Ohm con l'analogia dell'acqua: dislivello, strettoia, flusso.
{
  const prims: Prim[] = [];
  prims.push(fili([[60, 70], [300, 70], [300, 160], [60, 160], [60, 70]]));
  prims.push({ t: 'poly', punti: [P(152, 64), P(208, 64), P(208, 76), P(152, 76)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...pila(P(180, 70)));
  prims.push({ t: 'poly', punti: [P(282, 98), P(318, 98), P(318, 132), P(282, 132)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...resistenza(P(300, 115), 34, 16));
  prims.push({ t: 'testo', p: P(180, 34), testo: 'V', corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(332, 119), testo: 'R', corpo: 15, peso: 'forte', tinta: 'blu', ancora: 'fine' });
  prims.push({ t: 'freccia', da: P(96, 160), a: P(150, 160), tinta: 'verde', spessore: 2.2 });
  prims.push({ t: 'testo', p: P(123, 182), testo: 'I', corpo: 15, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 200), a: P(330, 200), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 226), testo: 'I = V : R', corpo: 18, peso: 'forte', ancora: 'mezzo' });
  registra('fis-ohm', fig(360, 240, prims, 'fis.ohmDid'));
}

// I poli: uguali si respingono, diversi si attraggono.
{
  const prims: Prim[] = [];
  // Sopra: poli DIVERSI affacciati. Il magnete di sinistra mostra il sud a
  // destra, quello di destra il nord a sinistra: si attraggono, e le due
  // frecce vanno l'una verso l'altra.
  prims.push({ t: 'testo', p: P(140, 24), chiave: 'fis.siAttraggono', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'freccia', da: P(64, 44), a: P(104, 44), tinta: 'verde', spessore: 2.2 });
  prims.push({ t: 'freccia', da: P(216, 44), a: P(176, 44), tinta: 'verde', spessore: 2.2 });
  prims.push(...magnete(P(84, 72), 90, 30));
  prims.push(...magnete(P(196, 72), 90, 30));
  prims.push({ t: 'linea', da: P(30, 104), a: P(330, 104), tinta: 'tenue', spessore: 1 });
  // Sotto: poli UGUALI affacciati. Il magnete di destra ha i poli scambiati,
  // così si affacciano due sud: si respingono, e le frecce vanno all'infuori.
  prims.push({ t: 'freccia', da: P(104, 128), a: P(64, 128), tinta: 'rosso', spessore: 2.2 });
  prims.push({ t: 'freccia', da: P(176, 128), a: P(216, 128), tinta: 'rosso', spessore: 2.2 });
  prims.push(...magnete(P(84, 156), 90, 30));
  prims.push(...magnete(P(196, 156), 90, 30, { scambia: true }));
  prims.push({ t: 'testo', p: P(140, 196), chiave: 'fis.siRespingono', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  registra('fis-magnete-poli', fig(340, 206, prims, 'fis.poliDid'));
}

// Spezzando un magnete non si ottiene un polo solo: due magneti completi.
{
  const prims: Prim[] = [];
  prims.push(...magnete(P(90, 56), 120, 32));
  prims.push({ t: 'freccia', da: P(90, 86), a: P(90, 110), tinta: 'tenue', spessore: 1.8 });
  prims.push({ t: 'testo', p: P(118, 104), chiave: 'fis.spezzi', testo: '', corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  prims.push(...magnete(P(62, 150), 86, 32));
  prims.push(...magnete(P(180, 150), 86, 32));
  prims.push({ t: 'testo', p: P(121, 198), chiave: 'fis.dueMagnetiCompleti', testo: '', corpo: 10, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  registra('fis-magnete-spezzato', fig(300, 214, prims, 'fis.spezzatoDid'));
}

// L'elettromagnete: filo avvolto su un chiodo, e una pila. Si accende e si
// spegne a comando: è il suo vantaggio sul magnete normale.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(96, 86), P(248, 86), P(248, 112), P(96, 112)], riempi: 'grigio', bordo: 'base', spessore: 2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(248, 86), P(272, 99), P(248, 112)], riempi: 'grigio', bordo: 'base', spessore: 2, chiusa: true });
  prims.push(...bobina(104, 99, 136, 46, 6));
  prims.push(fili([[104, 128], [72, 128], [72, 168], [176, 168]]));
  prims.push(fili([[240, 128], [288, 128], [288, 168], [196, 168]]));
  prims.push({ t: 'poly', punti: [P(160, 162), P(212, 162), P(212, 176), P(160, 176)], riempi: 'sfondo', bordo: 'sfondo', spessore: 0, chiusa: true });
  prims.push(...pila(P(186, 168)));
  prims.push({ t: 'testo', p: P(172, 56), chiave: 'fis.chiodoFerro', testo: '', corpo: 10, peso: 'forte', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(300, 99), testo: 'N', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  prims.push({ t: 'testo', p: P(76, 99), testo: 'S', corpo: 14, peso: 'forte', tinta: 'blu', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(186, 202), chiave: 'fis.siSpegne', testo: '', corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  registra('fis-elettromagnete', fig(340, 216, prims, 'fis.elettromagneteDid'));
}

// ---------------------------------------------------------------------------
// Le cinque figure delle lezioni che ne erano rimaste prive: grandezze del
// Sistema internazionale, errori di misura, velocità media, densità e le due
// forme di energia meccanica.
// ---------------------------------------------------------------------------

// Le sette grandezze fondamentali, con la loro unità e il loro simbolo.
{
  const prims: Prim[] = [];
  const righe: [string, string, string][] = [
    ['fis.lunghezza', 'fis.metro', 'm'],
    ['fis.massaG', 'fis.chilogrammo', 'kg'],
    ['fis.tempo', 'fis.secondo', 's'],
    ['fis.correnteG', 'fis.ampere', 'A'],
    ['fis.temperaturaG', 'fis.kelvin', 'K'],
    ['fis.sostanza', 'fis.mole', 'mol'],
    ['fis.luceG', 'fis.candela', 'cd'],
  ];
  const y0 = 42;
  const alt = 24;
  const colonne = [20, 150, 280];
  // L'intestazione, su sfondo pieno per staccarla dalle righe.
  prims.push({ t: 'poly', punti: [P(12, y0 - 20), P(348, y0 - 20), P(348, y0 + 2), P(12, y0 + 2)], riempi: 'pieno', bordo: 'tenue', spessore: 1, chiusa: true });
  prims.push({ t: 'testo', p: P(colonne[0], y0 - 4), chiave: 'fis.grandezzaCol', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(colonne[1], y0 - 4), chiave: 'fis.unitaCol', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(colonne[2], y0 - 4), chiave: 'fis.simboloCol', testo: '', corpo: 11, peso: 'forte', ancora: 'inizio' });
  righe.forEach(([grandezza, unita, simbolo], i) => {
    const y = y0 + alt * (i + 1) - 6;
    if (i % 2 === 1) {
      prims.push({ t: 'poly', punti: [P(12, y - 15), P(348, y - 15), P(348, y + 6), P(12, y + 6)], riempi: 'pieno', bordo: 'pieno', spessore: 0, chiusa: true });
    }
    prims.push({ t: 'testo', p: P(colonne[0], y), chiave: grandezza, testo: '', corpo: 11, ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(colonne[1], y), chiave: unita, testo: '', corpo: 11, tinta: 'blu', ancora: 'inizio' });
    prims.push({ t: 'testo', p: P(colonne[2], y), testo: simbolo, corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'inizio' });
  });
  prims.push({ t: 'linea', da: P(12, y0 + alt * 7 + 4), a: P(348, y0 + alt * 7 + 4), tinta: 'tenue', spessore: 1 });
  registra('fis-unita-si', fig(360, 232, prims, 'fis.unitaSiDid'));
}

// Errori casuali ed errori sistematici, visti come tiri a segno: i casuali
// stanno sparsi intorno al centro, i sistematici sono raccolti ma spostati.
{
  const prims: Prim[] = [];
  const bersaglio = (cx: number, tiri: [number, number][], chiave: string, nota: string, tinta: 'verde' | 'rosso') => {
    const cy = 96;
    for (const r of [46, 31, 16]) {
      prims.push({ t: 'cerchio', c: P(cx, cy), r, riempi: r === 16 ? 'pieno' : undefined, bordo: 'tenue', spessore: 1.4 });
    }
    prims.push({ t: 'linea', da: P(cx - 5, cy), a: P(cx + 5, cy), tinta: 'tenue', spessore: 1 });
    prims.push({ t: 'linea', da: P(cx, cy - 5), a: P(cx, cy + 5), tinta: 'tenue', spessore: 1 });
    for (const [dx, dy] of tiri) {
      prims.push({ t: 'cerchio', c: P(cx + dx, cy + dy), r: 4.5, riempi: tinta === 'verde' ? 'pienoVerde' : 'pienoRosso', bordo: tinta, spessore: 1.4 });
    }
    prims.push({ t: 'testo', p: P(cx, 166), chiave, testo: '', corpo: 11, peso: 'forte', tinta, ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 184), chiave: nota, testo: '', corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  };
  // Sparsi in ogni direzione: la loro media cade sul centro.
  bersaglio(92, [[-26, -14], [18, -22], [-8, 26], [27, 12], [-20, 8], [9, -4]], 'fis.erroriCasuali', 'fis.mediaSalva', 'verde');
  // Raccolti ma tutti dalla stessa parte: la media resta sbagliata.
  bersaglio(268, [[26, -20], [33, -11], [22, -26], [30, -4], [38, -18], [27, -13]], 'fis.erroriSistematici', 'fis.mediaNonSalva', 'rosso');
  prims.push({ t: 'linea', da: P(180, 36), a: P(180, 156), tinta: 'tenue', spessore: 1 });
  registra('fis-errori', fig(360, 198, prims, 'fis.erroriDid'));
}

// La velocità media: lo spazio percorso diviso il tempo impiegato.
{
  const prims: Prim[] = [];
  prims.push({ t: 'poly', punti: [P(30, 86), P(330, 86), P(330, 100), P(30, 100)], riempi: 'pieno', bordo: 'tenue', spessore: 1, chiusa: true });
  for (let x = 46; x < 326; x += 36) {
    prims.push({ t: 'linea', da: P(x, 93), a: P(x + 16, 93), tinta: 'tenue', spessore: 1.6 });
  }
  // L'automobile alla partenza.
  prims.push(...blocco(P(54, 70), 40, 20, { riempi: 'pienoOcra' }));
  prims.push({ t: 'cerchio', c: P(44, 82), r: 6, riempi: 'grigio', bordo: 'base', spessore: 1.2 });
  prims.push({ t: 'cerchio', c: P(64, 82), r: 6, riempi: 'grigio', bordo: 'base', spessore: 1.2 });
  prims.push({ t: 'testo', p: P(54, 48), chiave: 'fis.partenza', testo: '', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  // Il traguardo.
  prims.push({ t: 'linea', da: P(306, 54), a: P(306, 86), tinta: 'base', spessore: 2.2 });
  prims.push({ t: 'poly', punti: [P(306, 54), P(332, 54), P(332, 68), P(306, 68)], riempi: 'pienoRosso', bordo: 'base', spessore: 1.4, chiusa: true });
  prims.push({ t: 'testo', p: P(306, 48), chiave: 'fis.arrivo', testo: '', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'fine' });
  prims.push({ t: 'quota', da: P(54, 112), a: P(306, 112), testo: '120 km', tinta: 'blu', scarto: 16, corpo: 12 });
  prims.push({ t: 'testo', p: P(180, 160), testo: '2 h', corpo: 14, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(30, 176), a: P(330, 176), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 202), testo: 'v = 120 : 2 = 60 km/h', corpo: 16, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('fis-velocita-media', fig(360, 216, prims, 'fis.velocitaMediaDid'));
}

// La densità: stesso volume, massa diversa. È il rapporto fra le due.
{
  const prims: Prim[] = [];
  const cubo = (cx: number, riempi: 'pienoOcra' | 'pienoViola', materiale: string, massa: string, densita: string) => {
    const lato = 56;
    const sfalso = 16;
    const y = 92;
    // La faccia davanti, più il tetto e il fianco: così si legge come cubo.
    prims.push({ t: 'poly', punti: [P(cx - lato / 2, y - lato / 2), P(cx + lato / 2, y - lato / 2), P(cx + lato / 2, y + lato / 2), P(cx - lato / 2, y + lato / 2)], riempi, bordo: 'base', spessore: 1.8, chiusa: true });
    prims.push({ t: 'poly', punti: [P(cx - lato / 2, y - lato / 2), P(cx - lato / 2 + sfalso, y - lato / 2 - sfalso), P(cx + lato / 2 + sfalso, y - lato / 2 - sfalso), P(cx + lato / 2, y - lato / 2)], riempi: 'pieno', bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push({ t: 'poly', punti: [P(cx + lato / 2, y - lato / 2), P(cx + lato / 2 + sfalso, y - lato / 2 - sfalso), P(cx + lato / 2 + sfalso, y + lato / 2 - sfalso), P(cx + lato / 2, y + lato / 2)], riempi: 'pieno', bordo: 'base', spessore: 1.4, chiusa: true });
    prims.push({ t: 'testo', p: P(cx, 38), chiave: materiale, testo: '', corpo: 11, peso: 'forte', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 142), testo: massa, corpo: 13, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    prims.push({ t: 'testo', p: P(cx, 162), testo: densita, corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  };
  cubo(94, 'pienoOcra', 'fis.legno', '12 g', '0,6 g/cm³');
  cubo(266, 'pienoViola', 'fis.ferro', '158 g', '7,9 g/cm³');
  prims.push({ t: 'linea', da: P(180, 30), a: P(180, 172), tinta: 'tenue', spessore: 1 });
  prims.push({ t: 'testo', p: P(180, 196), chiave: 'fis.stessoVolume', testo: '', corpo: 11, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(180, 216), testo: 'ρ = m : V', corpo: 15, peso: 'forte', ancora: 'mezzo' });
  registra('fis-densita', fig(360, 230, prims, 'fis.densitaDid'));
}

// Le due energie della meccanica: quella del movimento e quella della
// posizione in alto.
{
  const prims: Prim[] = [];
  // A sinistra: la palla che corre. L'energia sta nella sua velocità.
  prims.push(...suolo(20, 160, 130));
  prims.push({ t: 'cerchio', c: P(62, 116), r: 14, riempi: 'pienoOcra', bordo: 'base', spessore: 1.8 });
  prims.push(...vettore(P(80, 116), 0, 44, { scala: 1, tinta: 'verde' }));
  prims.push({ t: 'testo', p: P(102, 104), testo: 'v', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(90, 40), chiave: 'fis.inMovimento', testo: '', corpo: 11, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(90, 164), testo: 'Ec = ½ · m · v²', corpo: 13, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  prims.push({ t: 'linea', da: P(186, 30), a: P(186, 176), tinta: 'tenue', spessore: 1 });
  // A destra: la palla ferma su un ripiano. L'energia sta nella sua altezza.
  prims.push(...suolo(212, 348, 130));
  prims.push({ t: 'linea', da: P(240, 76), a: P(300, 76), tinta: 'base', spessore: 3 });
  prims.push({ t: 'cerchio', c: P(270, 62), r: 14, riempi: 'pienoViola', bordo: 'base', spessore: 1.8 });
  prims.push({ t: 'quota', da: P(316, 76), a: P(316, 130), testo: 'h', tinta: 'viola', scarto: 12, corpo: 13 });
  prims.push({ t: 'testo', p: P(264, 40), chiave: 'fis.inAlto', testo: '', corpo: 11, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(270, 164), testo: 'Ep = m · g · h', corpo: 13, peso: 'forte', tinta: 'viola', ancora: 'mezzo' });
  registra('fis-due-energie', fig(368, 184, prims, 'fis.dueEnergieDid'));
}
