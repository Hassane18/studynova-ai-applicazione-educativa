// I controlli delle carte dei 26 cantoni.
//
// Primo: i dati dei confini (cantoniGeo.ts), confrontati con numeri scritti
// qui a parte, da altre fonti: le superfici ufficiali dell'UST, i vicini di
// alcuni cantoni, i cantoni senza confine con l'estero, i due buchi veri
// della Svizzera (Büsingen e Campione d'Italia), le superfici dei laghi.
// Secondo: gli attrezzi (cantoni.ts), rifatti per un'altra strada.
// Terzo: la carta d'insieme, riletta dal disegno.
// Quarto: le parole e le scritte nelle quattro lingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const C = require(path.join(dir, 'geometry', 'cantoni.js'));
const FC = require(path.join(dir, 'geometry', 'figureCantoni.js'));
const S = require(path.join(dir, 'geometry', 'figureSvg.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const scritta = A.scrittaDi(DICT);
const grezze = (nome) => F.figura(nome).prims;

// L'ordine della Costituzione federale (art. 1), con le sigle ufficiali.
const ORDINE = ['ZH', 'BE', 'LU', 'UR', 'SZ', 'OW', 'NW', 'GL', 'ZG', 'FR', 'SO', 'BS', 'BL', 'SH', 'AR', 'AI', 'SG', 'GR', 'AG', 'TG', 'TI', 'VD', 'VS', 'NE', 'GE', 'JU'];

// Le superfici ufficiali in km², UST (ripresa dalla tabella « Cantons of
// Switzerland » di Wikipedia), con i confini di prima del 2026. Dal 1º gennaio
// 2026 Moutier (19,6 km²) è passato da Berna al Giura, e i dati dei confini
// sono già quelli nuovi.
const UST = { ZH: 1729, BE: 5960, LU: 1494, UR: 1077, SZ: 908, OW: 491, NW: 276, GL: 685, ZG: 239, FR: 1671, SO: 790, BS: 37, BL: 518, SH: 298, AR: 243, AI: 172, SG: 2031, GR: 7105, AG: 1404, TG: 992, TI: 2812, VD: 3212, VS: 5224, NE: 802, GE: 282, JU: 839 };
const MOUTIER = 19.6;

// Un poligono come anelli di punti, letto da un percorso « M x y x y … Z ».
function anelliDa(d) {
  return d.split('M').map((t) => t.replace('Z', '').trim()).filter(Boolean).map((t) => {
    const n = t.split(/\s+/).map(Number);
    const out = [];
    for (let i = 0; i < n.length; i += 2) out.push({ x: n[i], y: n[i + 1] });
    return out;
  });
}
const areaPx = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
const areaFirmata = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2;
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// ---------------------------------------------------------------------------
// 1. I dati dei confini
// ---------------------------------------------------------------------------

test('i 26 cantoni ci sono tutti, nell’ordine della Costituzione', () => {
  assert.deepEqual(C.SIGLE, ORDINE);
});

test('le superfici calcolate dai confini sono quelle ufficiali dell’UST', () => {
  const attesa = { ...UST, BE: UST.BE - MOUTIER, JU: UST.JU + MOUTIER };
  // Tre eccezioni spiegate: Basilea Città è piccola (0,6 km² sono pochi punti
  // della generalizzazione), Friburgo perde circa 40 km² nei dati generalizzati
  // dei laghi di Neuchâtel e di Morat, che l'UST gli attribuisce.
  const tolleranza = { BS: 0.02, FR: 0.03 };
  for (const s of ORDINE) {
    const a = C.superficieKm2(s);
    const scarto = Math.abs(a / attesa[s] - 1);
    assert.ok(scarto <= (tolleranza[s] ?? 0.006), `${s}: ${a.toFixed(1)} km² invece di ${attesa[s]}`);
  }
  const tot = ORDINE.reduce((t, s) => t + C.superficieKm2(s), 0);
  assert.ok(Math.abs(tot / 41285 - 1) < 0.002, `Svizzera: ${tot.toFixed(0)} km²`);
});

test('i due buchi della Svizzera sono Büsingen e Campione d’Italia', () => {
  const buchi = C.contornoGruppo(ORDINE).filter((r) => C.areaAnello(r) > 0);
  assert.equal(buchi.length, 2);
  const nord = buchi.find((r) => r[0].n > 1270);
  const sud = buchi.find((r) => r[0].n < 1110);
  // Büsingen am Hochrhein 7,62 km², vicino a Sciaffusa; Campione d'Italia 2,68 km², sul lago di Lugano.
  assert.ok(nord && Math.abs(C.areaAnello(nord) - 7.62) < 0.5, 'Büsingen');
  assert.ok(sud && Math.abs(C.areaAnello(sud) - 2.68) < 0.3, 'Campione d’Italia');
});

test('i vicini: simmetrici, e quelli noti di alcuni cantoni', () => {
  for (const s of ORDINE) for (const v of C.vicini(s)) assert.ok(C.vicini(v).includes(s), `${s} tocca ${v} ma non viceversa`);
  const noti = {
    BS: ['BL'], GE: ['VD'], TI: ['UR', 'GR', 'VS'], AI: ['AR', 'SG'], AR: ['AI', 'SG'], SH: ['ZH', 'TG'], FR: ['BE', 'VD', 'NE'],
    // Uri: gli otto vicini elencati da it.wikipedia « Canton Uri ».
    UR: ['BE', 'SZ', 'OW', 'NW', 'GL', 'GR', 'TI', 'VS'],
    GR: ['UR', 'GL', 'SG', 'TI'], VS: ['BE', 'UR', 'TI', 'VD'], GL: ['UR', 'SZ', 'SG', 'GR'],
  };
  for (const [s, v] of Object.entries(noti)) assert.deepEqual([...C.vicini(s)].sort(), [...v].sort(), s);
});

test('undici cantoni non toccano l’estero (Berna da quando il Laufental è passato a Basilea Campagna, 1994)', () => {
  const interni = ORDINE.filter((s) => C.confineEsteroKm(s) === 0);
  assert.deepEqual(interni.sort(), ['AI', 'AR', 'BE', 'FR', 'GL', 'LU', 'NW', 'OW', 'SZ', 'UR', 'ZG']);
  // I Grigioni hanno il confine estero più lungo (Italia, Austria, Liechtenstein).
  const piuLungo = ORDINE.reduce((m, s) => (C.confineEsteroKm(s) > C.confineEsteroKm(m) ? s : m));
  assert.equal(piuLungo, 'GR');
});

test('i laghi grandi hanno la loro superficie', () => {
  // km², superfici totali (anche la parte all'estero), da Wikipedia.
  const noti = { 'Lac Léman': 580, Bodensee: 536, 'Lac de Neuchâtel': 215, 'Lago Maggiore': 212, 'Vierwaldstättersee': 114, 'Zürichsee': 88, 'Lago di Lugano': 49 };
  for (const [n, a] of Object.entries(noti)) {
    const calc = C.anelliLago(n).reduce((t, r) => t + Math.abs(C.areaAnello(r)), 0);
    assert.ok(Math.abs(calc / a - 1) < 0.02, `${n}: ${calc.toFixed(1)} km²`);
  }
});

// ---------------------------------------------------------------------------
// 2. Gli attrezzi
// ---------------------------------------------------------------------------

test('semplificare tiene gli estremi e non si allontana più della tolleranza', () => {
  const distanza = (p, a, b) => {
    const dx = b.e - a.e; const dy = b.n - a.n; const l = dx * dx + dy * dy;
    const t = l ? Math.max(0, Math.min(1, ((p.e - a.e) * dx + (p.n - a.n) * dy) / l)) : 0;
    return Math.hypot(p.e - a.e - t * dx, p.n - a.n - t * dy);
  };
  for (let i = 0; i < 125; i += 7) {
    const pieno = C.tratto(i);
    const s = C.trattoSemplice(i, 1);
    assert.deepEqual(s[0], pieno[0]);
    assert.deepEqual(s[s.length - 1], pieno[pieno.length - 1]);
    for (const p of pieno) {
      const d = Math.min(...s.slice(1).map((q, k) => distanza(p, s[k], q)));
      assert.ok(d <= 1 + 1e-9, `tratto ${i}: un punto è a ${d.toFixed(2)} km`);
    }
    // Un confine comune è uguale letto dai due lati.
    assert.deepEqual(C.trattoSemplice(~i, 1), [...s].reverse());
  }
});

test('dentro o fuori: la regola pari-dispari, controllata con il numero di giri', () => {
  const giri = (p, r) => {
    let w = 0;
    for (let i = 0; i < r.length; i++) {
      const a = r[i]; const b = r[(i + 1) % r.length];
      if (a.y <= p.y) { if (b.y > p.y && (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y) > 0) w++; }
      else if (b.y <= p.y && (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y) < 0) w--;
    }
    return w;
  };
  const { cantoni } = FC.panoramica();
  const caso = casuale(7);
  for (const s of ['GE', 'SO', 'AI', 'BE']) {
    for (let k = 0; k < 400; k++) {
      const p = { x: caso() * 460, y: caso() * 290 };
      const atteso = cantoni[s].reduce((t, r) => t + Math.abs(giri(p, r)), 0) % 2 === 1;
      assert.equal(C.dentroAnelli(p, cantoni[s]), atteso, `${s} ${p.x} ${p.y}`);
    }
  }
});

test('un segmento entra in una scatola: lo stesso che camminarci sopra a piccoli passi', () => {
  const caso = casuale(11);
  const s = { x0: 40, x1: 60, y0: 40, y1: 55 };
  for (let k = 0; k < 2000; k++) {
    const a = { x: caso() * 100, y: caso() * 100 };
    const b = { x: caso() * 100, y: caso() * 100 };
    let atteso = false;
    for (let t = 0; t <= 1; t += 1 / 4000) {
      const x = a.x + t * (b.x - a.x); const y = a.y + t * (b.y - a.y);
      if (x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1) { atteso = true; break; }
    }
    // Il campionamento può mancare solo uno spigolo appena sfiorato.
    if (atteso) assert.ok(C.segmentoInScatola(s, a, b));
  }
  assert.ok(!C.segmentoInScatola(s, { x: 0, y: 0 }, { x: 39, y: 100 }));
  assert.ok(C.segmentoInScatola(s, { x: 0, y: 47 }, { x: 100, y: 47 }));
});

test('ritagliare: resta dentro la cornice, e l’area è quella attesa', () => {
  const quadrato = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
  const r = C.ritaglia(quadrato, { x0: 5, x1: 20, y0: -5, y1: 8 });
  assert.equal(areaPx(r), 5 * 8);
  for (const p of r) assert.ok(p.x >= 5 && p.x <= 20 && p.y >= -5 && p.y <= 8);
  // Un triangolo tagliato da un lato: l'area si calcola a mano.
  const t = C.ritaglia([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }], { x0: -1, x1: 11, y0: -1, y1: 5 });
  assert.equal(areaPx(t), 50 - 12.5);
  assert.deepEqual(C.ritaglia(quadrato, { x0: 20, x1: 30, y0: 0, y1: 10 }), []);
});

test('incatenare non perde e non aggiunge pezzi di confine', () => {
  const { interni } = FC.panoramica();
  const chiave = ([a, b]) => [`${a.x},${a.y}`, `${b.x},${b.y}`].sort().join(' ');
  const pezzi = (linee) => C.segmenti(linee, false).filter(([a, b]) => a.x !== b.x || a.y !== b.y).map(chiave).sort();
  const sciolte = C.arrotonda(C.lineeDiConfine(FC.TOL_PANORAMICA, FC.panoramica().px, (a, b) => {
    const g = (s) => FC.REGIONI.find((r) => r.sigle.includes(s)).n;
    return g(a) === g(b);
  }).interni);
  assert.deepEqual(pezzi(interni), pezzi(sciolte));
  assert.ok(interni.length < sciolte.length);
});

test('posaScritta trova un posto dentro, lontano dalle linee, o dice che non c’è', () => {
  // In un quadrato il punto più lontano dai lati è il centro.
  const quadrato = [[{ x: 0, y: 0 }, { x: 30, y: 0 }, { x: 30, y: 30 }, { x: 0, y: 30 }]];
  const linee = C.segmenti(quadrato, true);
  assert.deepEqual(C.posaScritta(quadrato, linee, 10, 6, 2, 0.5), { x: 15, y: 15 });
  // Una scritta larga 25 con 2 d'aria per parte ne vuole 29: ci sta; larga 27 no.
  assert.ok(C.posaScritta(quadrato, linee, 25, 6, 2, 0.5));
  assert.equal(C.posaScritta(quadrato, linee, 27, 6, 2, 0.5), null);
  // In una L il posto scelto non è nel buco della L.
  const elle = [[{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 40 }, { x: 0, y: 40 }]];
  const q = C.posaScritta(elle, C.segmenti(elle, true), 4, 3, 1, 0.5);
  assert.ok(q && C.dentroAnelli(q, elle));
});

// ---------------------------------------------------------------------------
// 3. La carta d'insieme
// ---------------------------------------------------------------------------

const NOME = 'gfa-cantoni-regioni';
const prims = () => grezze(NOME);
const regioniDisegnate = () => prims().filter((q) => q.t === 'path' && q.riempi && q.riempi !== 'celeste');

test('la carta d’insieme: sette regioni, ognuna fatta esattamente dei suoi cantoni', () => {
  const reg = regioniDisegnate();
  assert.equal(reg.length, 7);
  const { cantoni } = FC.panoramica();
  FC.REGIONI.forEach((g, i) => {
    assert.equal(reg[i].riempi, g.riempi);
    const disegnata = anelliDa(reg[i].d).reduce((t, r) => t + areaFirmata(r), 0);
    const somma = g.sigle.reduce((t, s) => t + cantoni[s].reduce((u, r) => u + areaFirmata(r), 0), 0);
    assert.ok(Math.abs(Math.abs(disegnata) / Math.abs(somma) - 1) < 0.01, `regione ${g.n}: ${disegnata} invece di ${somma}`);
  });
  // Le regioni sono quelle dell'UST: ogni cantone in una e una sola.
  assert.deepEqual(FC.REGIONI.flatMap((g) => g.sigle).sort(), [...ORDINE].sort());
  assert.deepEqual(FC.REGIONI.find((g) => g.n === 2).sigle, ['BE', 'FR', 'SO', 'NE', 'JU']);
  assert.deepEqual(FC.REGIONI.find((g) => g.n === 5).sigle, ['GL', 'SH', 'AR', 'AI', 'SG', 'GR', 'TG']);
});

test('due regioni dello stesso colore non si toccano', () => {
  const reg = regioniDisegnate();
  for (let i = 0; i < reg.length; i++) {
    for (let j = i + 1; j < reg.length; j++) {
      if (reg[i].riempi !== reg[j].riempi) continue;
      const a = anelliDa(reg[i].d).flat();
      const b = anelliDa(reg[j].d).flat();
      const d = Math.min(...a.map((p) => Math.min(...b.map((q) => Math.hypot(p.x - q.x, p.y - q.y)))));
      assert.ok(d > 20, `regioni ${i + 1} e ${j + 1}: ${d.toFixed(1)}`);
    }
  }
});

test('il nord è in alto e l’est a destra', () => {
  const { px } = FC.panoramica();
  for (const a of ORDINE) {
    for (const b of ORDINE) {
      const pa = C.baricentro(a); const pb = C.baricentro(b);
      if (pa.e < pb.e - 1) assert.ok(px(pa).x < px(pb).x, `${a} a ovest di ${b}`);
      if (pa.n < pb.n - 1) assert.ok(px(pa).y > px(pb).y, `${a} a sud di ${b}`);
    }
  }
});

test('ogni sigla una volta sola, dentro il suo cantone (o con la lineetta che ci arriva)', () => {
  const { cantoni } = FC.panoramica();
  const p = prims();
  const testi = p.filter((q) => q.t === 'testo' && !q.chiave);
  assert.deepEqual(testi.map((q) => q.testo).sort(), [...ORDINE].sort());
  const lineette = p.filter((q) => q.t === 'linea');
  for (const q of testi) {
    const s = q.testo;
    const altri = ORDINE.filter((o) => o !== s && C.dentroAnelli(q.p, cantoni[o]));
    assert.deepEqual(altri, [], `${s} sta in ${altri}`);
    if (C.dentroAnelli(q.p, cantoni[s])) continue;
    // Fuori: una lineetta parte vicino alla scritta e arriva nel cantone.
    const l = lineette.find((x) => Math.hypot(x.da.x - q.p.x, x.da.y - q.p.y) < 12);
    assert.ok(l, `${s}: fuori dal cantone e senza lineetta`);
    assert.ok(C.dentroAnelli(l.a, cantoni[s]), `${s}: la lineetta non arriva nel cantone`);
    assert.ok(!C.dentroAnelli(q.p, cantoni[s]) && !ORDINE.some((o) => C.dentroAnelli(q.p, cantoni[o])), `${s}: la sigla fuori deve stare fuori dalla Svizzera`);
  }
  assert.equal(lineette.length, testi.filter((q) => !C.dentroAnelli(q.p, cantoni[q.testo])).length);
});

test('nessuna scritta della carta tocca un confine, un lago o un’altra scritta', () => {
  assert.deepEqual(A.scritteSuiContorni([NOME], (n) => F.espandi(grezze(n)), scritta), []);
  assert.deepEqual(A.scritteSovrapposte([NOME], (n) => F.espandi(grezze(n)), scritta), []);
});

test('i laghi: un solo tracciato azzurro, dentro la cornice della carta', () => {
  const laghi = prims().filter((q) => q.t === 'path' && q.riempi === 'celeste');
  assert.equal(laghi.length, 1);
  assert.ok(!laghi[0].bordo);
  const anelli = anelliDa(laghi[0].d);
  assert.ok(anelli.length >= FC.LAGHI_PANORAMICA.length);
  for (const r of anelli) for (const q of r) assert.ok(q.x >= 2 && q.x <= 458 && q.y >= 2 && q.y <= 284);
  // I laghi vengono dopo le regioni: un confine in mezzo al lago non si vede.
  const i = prims().indexOf(laghi[0]);
  assert.ok(prims().slice(i + 1).every((q) => q.t !== 'path'));
});

test('la legenda: un quadratino per regione, con il colore della regione', () => {
  const quadri = prims().filter((q) => q.t === 'poly');
  const voci = prims().filter((q) => q.t === 'testo' && q.chiave);
  assert.equal(quadri.length, 7);
  FC.REGIONI.forEach((g, i) => {
    assert.equal(quadri[i].riempi, g.riempi);
    assert.equal(voci[i].chiave, `gfa.ct.reg${g.n}`);
    assert.equal(voci[i].tinta, g.bordo);
    assert.ok(Math.abs(voci[i].p.y - (quadri[i].punti[0].y + 6)) < 1e-9, 'la voce sta all’altezza del suo quadratino');
  });
});

// ---------------------------------------------------------------------------
// 4. Le parole nelle quattro lingue
// ---------------------------------------------------------------------------

test('le parole delle carte dei cantoni ci sono nelle quattro lingue', () => {
  const chiavi = new Set(prims().filter((q) => q.chiave).map((q) => q.chiave));
  chiavi.add(F.figura(NOME).didascaliaChiave);
  for (const k of chiavi) for (const l of LINGUE) assert.ok(DICT[l][k], `${k} (${l})`);
  // I nomi ufficiali delle grandi regioni (UST).
  assert.equal(DICT.it['gfa.ct.reg1'], 'Regione del Lemano');
  assert.equal(DICT.fr['gfa.ct.reg3'], 'Suisse du Nord-Ouest');
  assert.equal(DICT.de['gfa.ct.reg5'], 'Ostschweiz');
  assert.equal(DICT.en['gfa.ct.reg6'], 'Central Switzerland');
});

test('la legenda sta nella figura in tutte le lingue, e il disegno resta sotto i 12000 caratteri', () => {
  const w = F.figura(NOME).w;
  for (const l of LINGUE) {
    for (const q of prims().filter((x) => x.t === 'testo' && x.chiave)) {
      const r = A.riquadro(q, scritta(q, l), 0.45);
      assert.ok(r.x1 <= w - 4, `${l}: « ${scritta(q, l)} » esce a destra`);
    }
    const svg = S.figuraSvg(NOME, (k) => DICT[l][k]);
    assert.ok(svg.length < 12000, `${l}: ${svg.length} caratteri`);
  }
});

// ---------------------------------------------------------------------------
// 5. La carta di ogni cantone e la carta-quiz
// ---------------------------------------------------------------------------

const LU = require(path.join(dir, 'geometry', 'cantoniLuoghi.js'));
const { POSTI_CARTE } = require(path.join(dir, 'geometry', 'cantoniPosti.js'));
const carta = (s) => `gfa-ct-${s.toLowerCase()}`;
const PAESI_CONFINANTI = { ZH: ['DE'], SO: ['FR'], BS: ['DE', 'FR'], BL: ['FR', 'DE'], SH: ['DE'], SG: ['AT', 'LI'], GR: ['IT', 'AT', 'LI'], AG: ['DE'], TG: ['DE'], TI: ['IT'], VD: ['FR'], VS: ['FR', 'IT'], NE: ['FR'], GE: ['FR'], JU: ['FR'] };

test('ci sono le 26 carte dei cantoni e le 26 carte-quiz', () => {
  for (const s of ORDINE) {
    assert.ok(F.figura(carta(s)), carta(s));
    assert.ok(F.figura(`gfa-ct-quiz-${s.toLowerCase()}`), s);
    assert.ok(POSTI_CARTE[s], `${s}: mancano i posti delle scritte`);
  }
});

test('la carta di un cantone: il cantone con il suo colore e la sua superficie', () => {
  for (const s of ORDINE) {
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    const fill = grezze(carta(s)).find((q) => q.t === 'path' && q.riempi && q.riempi !== 'celeste');
    assert.equal(fill.riempi, FC.regioneDi(s).riempi, s);
    const area = anelliDa(fill.d).reduce((t, r) => t + areaFirmata(r), 0);
    // la superficie disegnata, riportata in km², è quella del cantone (le enclavi minuscole si tralasciano)
    const km2 = Math.abs(area) / (k.pxKm * k.pxKm);
    assert.ok(Math.abs(km2 / C.superficieKm2(s) - 1) < 0.03, `${s}: ${km2.toFixed(0)} km² invece di ${C.superficieKm2(s).toFixed(0)}`);
  }
});

test('capoluogo, località e vetta stanno dove dicono le loro coordinate, con il loro nome', () => {
  for (const s of ORDINE) {
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    const p = grezze(carta(s));
    const testi = p.filter((q) => q.t === 'testo').map((q) => q.testo);
    LU.LUOGHI[s].forEach((l, i) => {
      const q = k.px(C.daGradi(l.lat, l.lon));
      if (i === 0) {
        // il capoluogo: un quadratino pieno centrato sul punto, e il nome in grassetto
        assert.ok(p.some((x) => x.t === 'poly' && x.riempi === 'base' && x.punti.length === 4 && Math.abs((x.punti[0].x + x.punti[2].x) / 2 - q.x) < 1e-6 && Math.abs((x.punti[0].y + x.punti[2].y) / 2 - q.y) < 1e-6), `${s}: il capoluogo ${l.nome}`);
        assert.ok(p.some((x) => x.t === 'testo' && x.testo === l.nome && x.peso === 'forte'), `${s}: il nome del capoluogo`);
      } else {
        assert.ok(p.some((x) => x.t === 'cerchio' && Math.abs(x.c.x - q.x) < 1e-6 && Math.abs(x.c.y - q.y) < 1e-6), `${s}: ${l.nome}`);
        assert.equal(testi.filter((t) => t === l.nome).length, 1, `${s}: ${l.nome}`);
      }
      // ogni località sta nel suo cantone (Moutier compreso: è del Giura dal 2026)
      assert.ok(C.dentroAnelli(q, k.cantone), `${s}: ${l.nome} non sta nel cantone`);
    });
    const v = LU.VETTE[s];
    const pv = k.px(C.daGradi(v.lat, v.lon));
    assert.ok(p.some((x) => x.t === 'poly' && x.punti.length === 3 && Math.abs(x.punti[0].x - pv.x) < 1e-6 && Math.abs(x.punti[0].y - (pv.y - 4)) < 1e-6), `${s}: la vetta`);
    assert.ok(testi.includes(v.nome) && testi.includes(`${v.quota} m`), `${s}: il nome e la quota della vetta`);
  }
});

test('una scritta lontana dal suo simbolo ha la lineetta che li unisce', () => {
  for (const s of ORDINE) {
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    const simboli = [...k.luoghi.map((l) => l.p), k.vetta.p];
    const posti = [...P.luoghi, P.vetta];
    posti.forEach((q, i) => {
      const lontano = Math.hypot(q[0] - simboli[i].x, q[1] - simboli[i].y);
      const lineetta = q.length === 7 ? q.slice(3) : q.length === 6 ? q.slice(2) : null;
      if (!lineetta) { assert.ok(lontano < 60, `${s}: scritta ${i} lontana senza lineetta`); return; }
      // parte vicino al simbolo e arriva vicino alla scritta
      assert.ok(Math.hypot(lineetta[0] - simboli[i].x, lineetta[1] - simboli[i].y) < 6, `${s}: lineetta ${i}`);
      assert.ok(Math.hypot(lineetta[2] - q[0], lineetta[3] - q[1]) < lontano, `${s}: lineetta ${i}`);
    });
  }
});

test('le sigle dei vicini stanno nel loro cantone, e sono davvero vicini', () => {
  for (const s of ORDINE) {
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    for (const [v, [x, y]] of Object.entries(P.vicini)) {
      assert.ok(C.vicini(s).includes(v), `${s}: ${v} non confina`);
      const an = k.vicini.find((w) => w.sigla === v).anelli;
      assert.ok(C.dentroAnelli({ x, y }, an), `${s}: la sigla ${v} non sta in ${v}`);
    }
    // almeno metà dei vicini ha la sua sigla sulla carta
    assert.ok(Object.keys(P.vicini).length * 2 >= C.vicini(s).length, s);
  }
});

test('i nomi dei paesi esteri stanno fuori dalla Svizzera, nel paese giusto', () => {
  const ancore = LU.ANCORE_ESTERE.map((a) => ({ ...a, p: C.daGradi(a.lat, a.lon) }));
  for (const s of ORDINE) {
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    const o = k.px({ e: 0, n: 0 });
    for (const [paese, [x, y]] of Object.entries(P.paesi)) {
      assert.ok(!ORDINE.some((c) => C.dentroAnelli({ x, y }, k.vicini.find((w) => w.sigla === c)?.anelli ?? (c === s ? k.cantone : []))), `${s}: ${paese} sta in Svizzera`);
      const km = { e: (x - o.x) / k.pxKm, n: -(y - o.y) / k.pxKm };
      const d = (a) => Math.hypot(a.p.e - km.e, a.p.n - km.n);
      const mio = Math.min(...ancore.filter((a) => a.paese === paese).map(d));
      const altro = Math.min(...ancore.filter((a) => a.paese !== paese).map(d));
      assert.ok(mio * 1.5 <= altro, `${s}: ${paese} è troppo vicino a un altro paese`);
    }
  }
  // un cantone che confina con l'estero ha sulla sua carta almeno uno dei suoi paesi
  for (const [s, paesi] of Object.entries(PAESI_CONFINANTI)) {
    assert.ok(paesi.some((p) => POSTI_CARTE[s].paesi[p]), `${s}: nessun paese confinante sulla carta`);
  }
});

test('la scala misura quei km, il nord è in alto, la piccola Svizzera sta nel suo angolo', () => {
  for (const s of ORDINE) {
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    const p = grezze(carta(s));
    const barra = p.find((q) => q.t === 'path' && /^M \d+ [\d.]+ V/.test(q.d));
    const n = barra.d.match(/-?\d+(\.\d+)?/g).map(Number);
    // « M x0 y V y H x1 V y »: i numeri sono x0, y, y, x1, y
    const lungo = n[3] - n[0];
    assert.ok(Math.abs(lungo - k.scala.km * k.pxKm) < 0.06, `${s}: barra di ${lungo} per ${k.scala.km} km`);
    assert.ok(lungo >= 40 && lungo <= 100, s);
    assert.ok(p.some((q) => q.t === 'testo' && q.testo === `${k.scala.km} km`), s);
    const freccia = p.find((q) => q.t === 'freccia');
    assert.ok(freccia.a.y < freccia.da.y && freccia.a.x === freccia.da.x, `${s}: il nord`);
    const b = k.inserto.box;
    const rosso = p.filter((q) => q.riempi === 'rosso');
    assert.equal(rosso.length, 1, s);
    const punti = rosso[0].t === 'cerchio' ? [rosso[0].c] : anelliDa(rosso[0].d).flat();
    for (const q of punti) assert.ok(q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1, `${s}: il cantone esce dalla piccola Svizzera`);
  }
});

test('nessuna scritta delle carte dei cantoni tocca una linea o un’altra scritta, in nessuna lingua', () => {
  const nomi = ORDINE.map(carta);
  assert.deepEqual(A.scritteSuiContorni(nomi, (n) => F.espandi(grezze(n)), scritta), []);
  assert.deepEqual(A.scritteSovrapposte(nomi, (n) => F.espandi(grezze(n)), scritta), []);
  for (const l of LINGUE) {
    for (const n of nomi) {
      const svg = S.figuraSvg(n, (k) => DICT[l][k]);
      assert.ok(svg.length < 12000, `${n} (${l}): ${svg.length} caratteri`);
      const f = F.figura(n);
      for (const q of grezze(n).filter((x) => x.t === 'testo')) {
        const r = A.riquadro(q, scritta(q, l), 0.45);
        assert.ok(r.x0 >= 0 && r.x1 <= f.w && r.y0 >= 0 && r.y1 <= f.h, `${n} (${l}): « ${scritta(q, l)} » esce dalla figura`);
      }
    }
  }
});

test('la carta-quiz: un solo cantone in rosso, quello giusto, e nessuna scritta', () => {
  const { px } = FC.panoramica();
  for (const s of ORDINE) {
    const p = grezze(`gfa-ct-quiz-${s.toLowerCase()}`);
    assert.ok(!p.some((q) => q.t === 'testo'), s);
    const rossi = p.filter((q) => q.riempi === 'rosso');
    assert.equal(rossi.length, 1);
    // la parte rossa è il cantone: quasi tutti i suoi punti stanno nel cantone
    // vero, coi confini non semplificati
    const rosso = anelliDa(rossi[0].d);
    const vero = C.anelliCantone(s).map((r) => r.map(px));
    let dentro = 0;
    let tutti = 0;
    for (let x = 0; x < 460; x += 0.5) {
      for (let y = 0; y < 290; y += 0.5) {
        if (!C.dentroAnelli({ x, y }, rosso)) continue;
        tutti++;
        if (C.dentroAnelli({ x, y }, vero)) dentro++;
      }
    }
    // (i cantoni piccoli, semplificati di 2,2 km, sbordano un poco: Nidvaldo 85 %)
    assert.ok(tutti > 0 && dentro / tutti > 0.75, `${s}: ${dentro} su ${tutti}`);
    const area = Math.abs(anelliDa(rossi[0].d).reduce((t, r) => t + areaFirmata(r), 0));
    const attesa = C.superficieKm2(s) * FC.panoramica().pxKm ** 2;
    assert.ok(Math.abs(area / attesa - 1) < 0.1, `${s}: ${area} invece di ${attesa}`);
  }
});

// I luoghi delle carte (swisstopo) confrontati con GeoNames, una fonte indipendente
// (estratto « CH » del 17.12.2026, CC BY 4.0): nome, latitudine, longitudine.
const GEONAMES = {
  ZH: [['Zürich', 47.36667, 8.55], ['Winterthur', 47.50564, 8.72413], ['Uster', 47.34713, 8.72091], ['Dietikon', 47.40165, 8.40015], ['Wetzikon', 47.3264, 8.79779]],
  BE: [['Bern', 46.94809, 7.44744], ['Biel/Bienne', 47.13713, 7.24608], ['Thun', 46.75118, 7.62166], ['Burgdorf', 47.05901, 7.62786], ['Interlaken', 46.68387, 7.86638]],
  LU: [['Luzern', 47.05048, 8.30635], ['Sursee', 47.17088, 8.11113], ['Willisau', 47.12183, 7.99418], ['Hochdorf', 47.16841, 8.29179]],
  UR: [['Altdorf', 46.88042, 8.64441], ['Erstfeld', 46.81885, 8.65052], ['Andermatt', 46.63565, 8.59388]],
  SZ: [['Schwyz', 47.02076, 8.65414], ['Einsiedeln', 47.12849, 8.74735], ['Küssnacht', 47.08557, 8.44206], ['Pfäffikon SZ', 47.20109, 8.77816]],
  OW: [['Sarnen', 46.89611, 8.24531], ['Alpnach', 46.94227, 8.2718], ['Engelberg', 46.82107, 8.40133]],
  NW: [['Stans', 46.95805, 8.36609], ['Hergiswil', 46.98429, 8.30944], ['Beckenried', 46.96653, 8.47575]],
  GL: [['Glarus', 47.04057, 9.06804], ['Näfels', 47.09775, 9.06361], ['Linthal', 46.92127, 8.99799]],
  ZG: [['Zug', 47.17242, 8.51745], ['Baar', 47.19625, 8.52954], ['Cham', 47.18213, 8.46358], ['Unterägeri', 47.13645, 8.5853]],
  FR: [['Fribourg', 46.80237, 7.15128], ['Bulle', 46.61797, 7.0569], ['Murten/Morat', 46.92827, 7.11715], ['Estavayer', 46.84876, 6.8465]],
  SO: [['Solothurn', 47.20791, 7.53714], ['Olten', 47.34999, 7.90329], ['Grenchen', 47.1921, 7.39586], ['Dornach', 47.48038, 7.61644]],
  BS: [['Basel', 47.55839, 7.57327], ['Riehen', 47.57884, 7.64683], ['Bettingen', 47.57039, 7.66425]],
  BL: [['Liestal', 47.48455, 7.73446], ['Allschwil', 47.55074, 7.53599], ['Reinach', 47.49702, 7.59172], ['Muttenz', 47.52271, 7.64511], ['Laufen', 47.42193, 7.49946]],
  SH: [['Schaffhausen', 47.69732, 8.63493], ['Neuhausen am Rheinfall', 47.68579, 8.61474], ['Stein am Rhein', 47.65933, 8.85964], ['Thayngen', 47.74717, 8.70724]],
  AR: [['Herisau', 47.38615, 9.27916], ['Teufen', 47.3908, 9.38644], ['Heiden', 47.44255, 9.53293], ['Urnäsch', 47.31669, 9.2795]],
  AI: [['Appenzell', 47.33103, 9.40996], ['Gonten', 47.32725, 9.34705], ['Oberegg', 47.42531, 9.55134]],
  SG: [['St. Gallen', 47.42391, 9.37477], ['Rapperswil-Jona', 47.22557, 8.82228], ['Wil', 47.46152, 9.04552], ['Gossau', 47.41551, 9.25482], ['Buchs', 47.16743, 9.47794]],
  GR: [['Chur', 46.84986, 9.53287], ['Davos', 46.80429, 9.83723], ['St. Moritz', 46.49937, 9.84327], ['Scuol', 46.79671, 10.29804], ['Poschiavo', 46.32441, 10.05823], ['Ilanz/Glion', 46.77413, 9.20461]],
  AG: [['Aarau', 47.39254, 8.04422], ['Baden', 47.47333, 8.30592], ['Wohlen', 47.35066, 8.27517], ['Zofingen', 47.28779, 7.94586], ['Rheinfelden', 47.55437, 7.79403]],
  TG: [['Frauenfeld', 47.55776, 8.89893], ['Kreuzlingen', 47.65051, 9.17504], ['Arbon', 47.51667, 9.43333], ['Amriswil', 47.54699, 9.29586], ['Weinfelden', 47.56667, 9.1]],
  TI: [['Bellinzona', 46.19278, 9.01703], ['Lugano', 46.01008, 8.96004], ['Locarno', 46.17086, 8.79953], ['Mendrisio', 45.87019, 8.9816], ['Biasca', 46.35972, 8.96965], ['Airolo', 46.52855, 8.61189]],
  VD: [['Lausanne', 46.516, 6.63282], ['Yverdon-les-Bains', 46.77852, 6.64115], ['Montreux', 46.43301, 6.91143], ['Nyon', 46.38318, 6.23955], ['Payerne', 46.82192, 6.93817]],
  VS: [['Sion', 46.22739, 7.35559], ['Martigny', 46.10276, 7.07245], ['Monthey', 46.25451, 6.95406], ['Sierre', 46.29192, 7.53559], ['Brig', 46.31667, 7.98333], ['Zermatt', 46.01998, 7.74863]],
  NE: [['Neuchâtel', 46.99179, 6.931], ['La Chaux-de-Fonds', 47.09993, 6.82586], ['Le Locle', 47.05619, 6.74913], ['Fleurier', 46.90224, 6.58253]],
  GE: [['Genève', 46.20222, 6.14569], ['Meyrin', 46.23424, 6.08025], ['Carouge', 46.18096, 6.13921], ['Versoix', 46.28382, 6.16214]],
  JU: [['Delémont', 47.36493, 7.34453], ['Porrentruy', 47.41728, 7.07573], ['Moutier', 47.27818, 7.36951], ['Saignelégier', 47.25619, 6.99648]],
};
// Le vette più alte dei cantoni, copiate qui dalla tabella « List of Swiss cantons by
// elevation » di Wikipedia (17.12.2026): una quota cambiata per sbaglio nei dati si vede.
const VETTE_FONTE = { VS: 4634, BE: 4274, GR: 4049, UR: 3630, GL: 3614, TI: 3402, SG: 3248, OW: 3238, VD: 3210, NW: 2901, SZ: 2802, AR: 2502, AI: 2502, FR: 2389, LU: 2350, ZG: 1580, NE: 1552, SO: 1445, JU: 1302, ZH: 1292, BL: 1169, TG: 991, SH: 912, AG: 908, BS: 522, GE: 516 };

test('i luoghi delle carte stanno dove li mette anche GeoNames (a meno di 1,5 km)', () => {
  // Zurigo e Davos: GeoNames mette il punto altrove nella stessa località (Seefeld, Davos Dorf).
  const largo = { 'Zürich': 2.5, Davos: 2 };
  for (const [s, lista] of Object.entries(GEONAMES)) {
    assert.equal(LU.LUOGHI[s].length, lista.length, s);
    lista.forEach(([nome, lat, lon], i) => {
      const l = LU.LUOGHI[s][i];
      assert.equal(l.nome, nome);
      const a = C.daGradi(l.lat, l.lon);
      const b = C.daGradi(lat, lon);
      const km = Math.hypot(a.e - b.e, a.n - b.n);
      assert.ok(km < (largo[nome] ?? 1.5), `${s} ${nome}: ${km.toFixed(2)} km fra swisstopo e GeoNames`);
    });
  }
});

test('le vette dei cantoni hanno la quota della fonte, e stanno nel loro cantone o sul suo confine', () => {
  for (const s of ORDINE) {
    assert.equal(LU.VETTE[s].quota, VETTE_FONTE[s], s);
    const P = POSTI_CARTE[s];
    const k = FC.pezziCarta(s, P.tol, P.angolo);
    const v = k.px(C.daGradi(LU.VETTE[s].lat, LU.VETTE[s].lon));
    const vicino = C.dentroAnelli(v, k.cantone) || C.segmenti(k.cantone, true).some(([a, b]) => C.distanzaSegmento(v, a, b) < 1.5 * k.pxKm);
    assert.ok(vicino, `${s}: la vetta è lontana dal cantone`);
  }
});

test('ritagliare dal lato destro e da quello in basso', () => {
  const quadrato = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
  assert.equal(areaPx(C.ritaglia(quadrato, { x0: -5, x1: 6, y0: -5, y1: 20 })), 60);
  assert.equal(areaPx(C.ritaglia(quadrato, { x0: -5, x1: 20, y0: -5, y1: 3 })), 30);
  assert.equal(areaPx(C.ritaglia(quadrato, { x0: 2, x1: 20, y0: -5, y1: 20 })), 80);
  assert.equal(areaPx(C.ritaglia(quadrato, { x0: -5, x1: 20, y0: 4, y1: 20 })), 60);
});
